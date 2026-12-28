# AI SDK audio streaming bug reports

**Current reproductions** · See [AI SDK 7.1.21 reports](ai-sdk/README.md) for independent examples and ZIPs. The read-ahead example below now passes. The other four still reproduce on the published SDK in their respective environments.

These reports use the public AI SDK directly. They require no Casai installation, credentials, network requests to a model, or changes to an SDK checkout. The observed versions were `ai@7.0.183`, `@ai-sdk/provider@4.0.39`, and `@ai-sdk/provider-utils@5.0.85` on Windows with Node 24.14.1. The original browser comparison used Chromium 149.0.7827.55. The standalone cancellation example also reproduced on Chrome 158.0.8127.89. The examples below have been run on Node 24.14.1. The fourth example also ran on Chrome 158.0.8127.89.

In an empty directory, install the tested dependencies with `npm install --save-exact ai@7.0.183 @ai-sdk/provider@4.0.39 @ai-sdk/provider-utils@5.0.85`. Save each example in its own file.

## 1. Transcription telemetry retains the original audio reader

**Impact.** Enabling a transcription telemetry integration locks an input after EOF. When a provider reads one chunk and finishes, a pending lookahead read can also keep the microphone open and prevent the caller from cancelling it.

Run `node telemetry.mjs`.

```js
import { experimental_streamTranscribe as transcribe } from 'ai'
import { MockTranscriptionModelV4, convertArrayToReadableStream } from 'ai/test'

for (const enabled of [false, true]) {
  for (const finite of [true, false]) {
    let pulls = 0, cancels = 0, reportedBytes
    const original = new ReadableStream({
      pull(c) {
        if (++pulls === 1) c.enqueue(Uint8Array.of(1, 0))
        if (finite) c.close()
      },
      cancel() { cancels++ }
    }, { highWaterMark: 0 })
    const model = new MockTranscriptionModelV4({
      async doStream({ audio }) {
        const reader = audio.getReader()
        try {
          await reader.read()
          if (finite) await reader.read()
        } finally { reader.releaseLock() }
        return { stream: convertArrayToReadableStream([
          { type: 'finish', text: 'heard', segments: [], durationInSeconds: 1 }
        ]) }
      }
    })
    const result = transcribe({
      model, audio: original, inputAudioFormat: { type: 'audio/pcm', rate: 16000 },
      telemetry: { integrations: enabled ? [{
        experimental_onStreamTranscriptionEnd(e) { reportedBytes = e.audio.byteLength }
      }] : [] }
    })
    const text = await result.text
    const locked = original.locked
    let cancelError
    if (!finite) await original.cancel('stop capture').catch(e => { cancelError = e.name })
    console.log({ enabled, finite, text, reportedBytes, locked, pulls, cancels, cancelError })
  }
}
```

**Expected.** The finite original is unlocked at EOF. Once the provider relinquishes a still-open source, it can be cancelled exactly once. The telemetry callback reports the two received bytes.

**Observed.** Both cases produced `heard`. With telemetry enabled the finite original remained locked after a correct two-byte report. The open original received a second pull, remained locked, and rejected host cancellation with `TypeError` and zero producer cancellations. Disabling telemetry unlocked the finite stream and let the host cancel the open stream. Explicit cancellation by the provider propagated its original reason and waited for an asynchronous producer cleanup.

**Likely owner and regression test.** In the SDK's `src/transcribe/stream-transcribe.ts`, the counting stream takes an original reader in `pull`. Dispose of that reader on EOF, error, cancellation and when the operation finishes while a read is outstanding. Keep one native result consumer. Assert the count, original lock, exact reason and completion of delayed producer cleanup with telemetry both enabled and disabled.

## 2. Cancelling an audio result before the provider responds leaves the Chromium invocation running

**Impact.** Dismissing a pending stream view in Chromium can leave the provider working, the input locked and final result promises pending. The affected APIs are `experimental_streamTranscribe`, `experimental_streamTranslate` and `experimental_streamSpeech`. Speech exposes the issue through both `fullStream` and `audioStream`.

Save this as `cancel.mjs`. Run it with Node for the passing control. To run it in Chromium, install `esbuild@0.28.2`, run `npx esbuild cancel.mjs --bundle --platform=browser --format=esm --outfile=cancel.js`, and serve an HTML file containing `<script type="module" src="./cancel.js"></script>` from the same directory (for example, `python -m http.server 8000 --bind 127.0.0.1`). Open the page and inspect its console.

```js
import { experimental_streamSpeech as speech } from 'ai'

const app = new AbortController()
const entered = Promise.withResolvers()
const stop = new Error('user stopped playback')
let providerSignal, cancelledWith, final = 'pending'
const text = new ReadableStream({
  start(c) { c.enqueue('first') },
  cancel(reason) { cancelledWith = reason }
}, { highWaterMark: 0 })
const model = {
  provider: 'test', modelId: 'speech', specificationVersion: 'v4',
  async doStream({ text, abortSignal }) {
    providerSignal = abortSignal
    const reader = text.getReader()
    try {
      await reader.read()
      const stopped = new Promise(r => abortSignal.addEventListener('abort', r, { once: true }))
      entered.resolve()
      await stopped
      await reader.cancel(abortSignal.reason)
      throw abortSignal.reason
    } finally { reader.releaseLock() }
  }
}
const result = speech({ model, text, abortSignal: app.signal })
const reader = result.fullStream.getReader()
const read = reader.read().catch(() => {})
const metadata = Promise.resolve(result.usage).then(
  () => { final = 'success' }, e => { final = e === stop ? 'stop' : e.message }
)
await entered.promise
const cancel = reader.cancel(stop).catch(() => {})
await new Promise(r => setTimeout(r, 300))
console.log({ providerAborted: providerSignal.aborted, sameReason: cancelledWith === stop,
  originalLocked: text.locked, final })
app.abort(stop) // Release any blocked invocation after measurement.
await Promise.all([read, cancel, metadata])
reader.releaseLock()
```

**Expected.** Once the output consumer cancels, the provider's signal aborts with the same reason, the cooperative provider releases the original, and the final result rejects.

**Observed.** Before the provider returned a stream, eight Chromium comparisons across the three APIs and their Casai callers closed the output read. None signalled the provider. All original sources stayed locked and all observed final promises stayed pending. In Node, output cancellation worked. Explicit application abort worked on both hosts with the original reason. Cancelling in Chromium after the provider had emitted its first output also worked.

**Likely owner and regression test.** Exercise cancellation of an already-selected native output view before the provider response is connected to its pipe. The SDK's transform cancellation hook did not reach the invocation controller on the tested Chromium implementation. An isolated SDK trial that connected view cancellation to that controller passed the same Chromium and Node probes. Verify both speech views, the two recording APIs, no extra reads, and the opposite ordering with an established pipe. Applications can pass and abort their own per-call controller on the affected SDK.

## 3. Streaming speech retains one application abort listener per settled call

**Impact.** Reusing a session signal across speech calls retains completed invocations until the application aborts. Aborting later performs work on each settled output.

Run `node speech-listeners.mjs`.

```js
import { getEventListeners } from 'node:events'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { experimental_streamSpeech as speech } from 'ai'
import { convertArrayToReadableStream } from 'ai/test'

const session = new AbortController()
let calls = 0
const model = {
  provider: 'test', modelId: 'speech', specificationVersion: 'v4',
  async doStream() {
    if (++calls % 3 === 0) throw Error('provider failure')
    return { stream: convertArrayToReadableStream([
      { type: 'audio', audio: Uint8Array.of(1, 2), audioFormat: { type: 'audio/pcm', rate: 16000 } },
      { type: 'finish' }
    ]) }
  }
}
for (let i = 0; i < 12; i++) {
  const text = new ReadableStream({ start(c) { c.enqueue('hello'); c.close() } })
  const result = speech({ model, text, abortSignal: session.signal })
  try { for await (const _ of result.fullStream) {} } catch {}
  try { await result.usage } catch {}
  await nextTurn()
  console.log(getEventListeners(session.signal, 'abort').length)
}
session.abort()
```

**Expected.** After each completed or failed call the listener count returns to the starting value. One active call still observes the session abort.

**Observed.** The counts increased from 1 to 12 across eight successes and four provider failures. In a separate control, the thirteenth active call raised the count to 13. A single abort caused 14 writable abort attempts while preserving the active call's error identity. An isolated SDK trial detached the handler on settlement, producing zero listeners between calls, one while active and two writable abort attempts on session abort.

**Likely owner and regression test.** In `src/generate-speech/stream-speech.ts`, retain the reference to the application abort handler and remove it when the native pipe settles or the result is cancelled. Repeat the loop with successful completion, provider failure and early cancellation, then abort a still-pending provider and check the original error identity.

## 4. Successful streaming speech can leave the original text producer open

**Impact.** A speech provider can read enough text to produce its answer, release its input reader and finish successfully. When the original text stream is still open, the SDK keeps its reader locked. An async iterable supplying text also misses its `return()` call. A producer using that hook to close a file can keep the descriptor open after the caller has consumed all audio.

Save the example as `speech-input.mjs` and run `node speech-input.mjs`. The browser procedure in report 2 also works with this filename.

```js
import { experimental_streamSpeech as speech } from 'ai'

for (const mode of ['early finish', 'provider cancels', 'input EOF']) {
  let cancels = 0, owner, reason
  const input = new ReadableStream({
    start(c) {
      owner = c
      c.enqueue('first')
      if (mode === 'input EOF') c.close()
    },
    cancel(value) { cancels++; reason = value }
  }, { highWaterMark: 0 })
  const format = { type: 'audio/pcm', rate: 16000 }
  const model = {
    provider: 'test', modelId: 'speech', specificationVersion: 'v4',
    async doStream({ text }) {
      const reader = text.getReader()
      try {
        await reader.read()
        if (mode === 'provider cancels') await reader.cancel('enough text')
      } finally { reader.releaseLock() }
      return { stream: new ReadableStream({ start(c) {
        c.enqueue({ type: 'audio', audio: Uint8Array.of(1, 2), audioFormat: format })
        c.enqueue({ type: 'finish', usage: { outputTokens: 1 } })
        c.close()
      } }) }
    }
  }
  const result = speech({ model, text: input, outputFormat: format })
  const bytes = []
  for await (const part of result.audioStream) bytes.push(...part)
  const usage = await result.usage
  await new Promise(resolve => setTimeout(resolve, 0))
  console.log({ mode, bytes, outputTokens: usage.outputTokens, locked: input.locked, cancels, reason })
  if (mode === 'early finish' && input.locked) owner.close() // Release the test source.
}
```

**Expected.** Once the provider has released its input and its output pipe has finished, a still-open original receives one cancellation. The caller receives the completed audio even if producer cleanup is delayed or rejects. While output is still live the provider can continue reading text.

**Observed.** All three calls returned bytes `1,2` and one output token. Early finish left the original locked with zero cancellations. Explicit provider cancellation unlocked the original and delivered `enough text` once. Natural text EOF unlocked the original with zero cancellations. A separate 24-case test on each host varied Web input or iterator, native SDK or Casai result consumption, and immediate, delayed or rejecting cleanup. All 24 original file descriptors stayed open on Node. All 24 browser producers stayed open.

**Likely owner and regression test.** In `src/generate-speech/stream-speech.ts`, `toTextStream` pipes the original through a normalizing transform. Releasing the provider reader leaves that pipe active. The SDK already cancels the normalized input when the output pipe fails. A private trial also started `textStream.cancel()` when the provider-output `pipeTo` fulfilled, and handled cleanup rejection independently of the completed output. It released every original exactly once on both hosts. Keep a duplex control that emits first audio, consumes later text, then cancels with the provider's own reason. Also check successful output with held and rejecting cleanup.

## 5. Cancelling speech output after read-ahead can skip the provider stream's cancellation

**Impact.** A provider that releases its source in `ReadableStream.cancel()` can leave that source running when the application stops playback. The provider's abort signal does receive the caller's reason. This reproduces on Node 24.14.1 with the versions above.

Run `node speech-read-ahead.mjs`. The source stays open and the second case waits for the third provider pull before cancelling.

```js
import assert from 'node:assert/strict'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { experimental_streamSpeech as speech } from 'ai'
import { Experimental_MockStreamingSpeechModelV4 } from 'ai/test'

for (const ahead of [false, true]) {
  const third = Promise.withResolvers()
  let source, providerSignal, pulls = 0, cancels = 0
  const model = new Experimental_MockStreamingSpeechModelV4({ doStream: async ({ abortSignal }) => {
    providerSignal = abortSignal
    source = new ReadableStream({
      pull(c) {
        c.enqueue({ type: 'audio', audio: Uint8Array.of(1, 0), audioFormat: { type: 'audio/pcm', rate: 24000 } })
        if (++pulls === 3) third.resolve()
      },
      cancel() { cancels++ },
    }, { highWaterMark: 0 })
    return { stream: source }
  } })
  const result = speech({ model, text: 'test', outputFormat: { type: 'audio/pcm', rate: 24000 } })
  const reader = result.audioStream.getReader()
  await reader.read()
  if (ahead) await third.promise
  const reason = Error('stop')
  await reader.cancel(reason)
  reader.releaseLock()
  await nextTurn()
  console.log({ ahead, pulls, cancels, locked: source.locked, aborted: providerSignal.reason === reason })
  assert.equal(providerSignal.reason, reason)
}
```

**Observed.** Immediate cancellation produced one pull and one source cancellation. After three pulls the source received zero cancellations. Both cases unlocked the source and aborted the provider signal with the exact reason.

**Expected and upstream check.** Cancelling an unfinished speech view should release the open provider source, including after a buffered write. Keep both cases in an SDK regression test. Inspect the provider-output `pipeTo(transform.writable, { signal })` and the cancellation of the audio view in `src/generate-speech/stream-speech.ts`. Compare a bare Web Streams pipe on the same runtime to determine where cancellation is lost. Providers can use the supplied abort signal to release resources today.

## Browser-only declarations depend on Node types

A browser project importing only `TranscriptionModel` from the pinned AI SDK needs Node ambient declarations to check the installed declaration graph. Casai's emitted stream-ownership declaration passes the same check by itself.

With the packages listed above, install `typescript@7.0.2`. Save `export type { TranscriptionModel } from 'ai'` in `browser.mts` and the following in `tsconfig.json`. Run `npx tsc -p tsconfig.json`.

```json
{
  "compilerOptions": {
    "strict": true, "noEmit": true, "skipLibCheck": false, "types": [],
    "module": "NodeNext", "target": "ES2022", "lib": ["ES2022", "DOM"]
  },
  "files": ["browser.mts"]
}
```

TypeScript reports four TS2591 errors. The provider-utils declaration refers to `Buffer` and `node:http`, and the AI SDK declaration imports `http`. A browser entry that can type-check with DOM libraries alone would remove this dependency. An upstream maintainer can also confirm a documented requirement for Node types.

## Released SDK replay on December 15, 2026

The same five examples reproduced on Node 24.14.1 and Chrome 158.0.8127.108 in the environments indicated below. The isolated installation used `ai@7.1.6`, `@ai-sdk/provider@4.0.41`, `@ai-sdk/provider-utils@5.0.93` and `zod@4.6.5`.

| Example | Result |
| --- | --- |
| 1. Transcription telemetry, Node | With telemetry enabled both the finite and open input stayed locked. Without it both unlocked. Replacing the deprecated alias with `streamTranscription` gave the same result. |
| 2. Cancellation before a provider response | After 300 ms Chrome still held the reader, metadata was pending and the provider signal was active. Node propagated the original reason and unlocked the input. |
| 3. Listener retention, Node | Twelve settled calls left twelve abort listeners on the application signal. |
| 4. Early speech completion, Node and Chrome | Both returned the expected audio. The early-finish input stayed locked with no cancellation. Explicit provider cancellation and EOF both released it. |
| 5. Speech read-ahead, Node | Both runs aborted the provider and unlocked its stream. The first-pull case invoked cancellation once. The third-pull case never invoked it. |
| Browser declarations, TypeScript 7.0.2 | The DOM-only check still produced four TS2591 errors for `Buffer` (twice), `node:http` and `http`. |

Rerun these controls on the next SDK candidate. Casai's ownership controls remain necessary for the tested versions. [Phase 6 integration](phase6-implementation.md#phase-6-completion)
