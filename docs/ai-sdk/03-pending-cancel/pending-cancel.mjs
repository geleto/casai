import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium, firefox } from 'playwright';

const bundle = await build({
  stdin: {
    contents: 'export { experimental_streamSpeech, streamTranscription, streamSpeechTranslation } from "ai";',
    resolveDir: process.cwd(),
  },
  bundle: true, write: false, platform: 'browser', globalName: 'sdk',
});
const useFirefox = process.argv.includes('--firefox');
const browser = await (useFirefox ? firefox.launch() : chromium.launch({ channel: 'chrome' }));
try {
  console.log(await browser.version());
  const page = await browser.newPage();
  await page.route('**/*', route => route.abort());
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const rows = await page.evaluate(async () => {
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const timeout = async promise => Promise.race([
      promise, delay(5000).then(() => { throw Error('Setup or cleanup stalled'); }),
    ]);
    async function check(kind, method) {
      const app = new AbortController();
      const started = Promise.withResolvers();
      const reason = Error('stop');
      let signal, cancelledWith, cancels = 0, metadata = 'pending';
      const speech = kind.startsWith('speech');
      const input = new ReadableStream({
        start(c) { c.enqueue(speech ? 'hello' : Uint8Array.of(1, 0)); },
        cancel(error) { cancelledWith = error; cancels++; },
      }, { highWaterMark: 0 });
      const model = {
        specificationVersion: 'v4', provider: 'test', modelId: 'local',
        async doStream({ text, audio, abortSignal }) {
          signal = abortSignal;
          const reader = (text ?? audio).getReader();
          try {
            await reader.read();
            const stopped = new Promise(resolve => signal.addEventListener('abort', resolve, { once: true }));
            started.resolve();
            await stopped;
            await reader.cancel(signal.reason).catch(() => {});
            throw signal.reason;
          } finally { reader.releaseLock(); }
        },
      };
      const options = { model, abortSignal: app.signal };
      const audio = { ...options, audio: input, inputAudioFormat: { type: 'audio/pcm', rate: 16000 } };
      const result = speech ? sdk.experimental_streamSpeech({ ...options, text: input })
        : kind === 'transcribe' ? sdk.streamTranscription(audio)
        : sdk.streamSpeechTranslation({ ...audio, targetLanguage: 'fr' });
      const reader = (kind === 'speech-audio' ? result.audioStream : result.fullStream).getReader();
      const read = reader.read().catch(() => {});
      const final = Promise.resolve(speech ? result.usage : result.durationInSeconds).then(
        () => { metadata = 'success'; },
        error => { metadata = error === reason ? 'same reason' : String(error); },
      );
      await timeout(started.promise);
      const stop = method === 'signal' ? app.abort(reason) : reader.cancel(reason).catch(() => {});
      await delay(500);
      const outcome = { kind, method, aborted: signal.reason === reason,
        cancelled: cancelledWith === reason, cancels, locked: input.locked, metadata };
      // Cleanup only after recording all observations.
      app.abort(reason);
      await timeout(Promise.allSettled([read, final, stop]));
      reader.releaseLock();
      return outcome;
    }
    const rows = [];
    for (const kind of ['speech', 'speech-audio', 'transcribe', 'translate']) {
      for (const method of ['signal', 'cancel']) rows.push(await check(kind, method));
    }
    return rows;
  });
  console.table(rows);
  for (const row of rows) assert.deepEqual(row, {
    kind: row.kind, method: row.method, aborted: true, cancelled: true,
    cancels: 1, locked: false, metadata: 'same reason',
  });
} finally { await browser.close(); }
