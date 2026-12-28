import assert from 'node:assert/strict'
import { streamTranscription } from 'ai'
import { MockTranscriptionModelV4, convertArrayToReadableStream } from 'ai/test'

const lockedAfterEnd = []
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
    const result = streamTranscription({
      model, audio: original, inputAudioFormat: { type: 'audio/pcm', rate: 16000 },
      telemetry: { integrations: enabled ? [{
        experimental_onStreamTranscriptionEnd(e) { reportedBytes = e.audio.byteLength }
      }] : [] }
    })
    const text = await result.text
    const locked = original.locked
    let cancelError
    if (!finite) await original.cancel('stop capture').catch(e => { cancelError = e.name })
    assert.equal(text, 'heard')
    if (enabled) assert.equal(reportedBytes, 2)
    if (locked) lockedAfterEnd.push({ enabled, finite })
    console.log({ enabled, finite, text, reportedBytes, locked, pulls, cancels, cancelError })
  }
}
assert.deepEqual(lockedAfterEnd, [], 'Settlement should release the input reader')
