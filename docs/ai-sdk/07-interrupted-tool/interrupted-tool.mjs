import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium, firefox } from 'playwright';

const bundle = await build({
  stdin: {
    contents: 'export { Experimental_AbstractRealtimeSession } from "ai";',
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
  const counts = await page.evaluate(async () => {
    class Session extends sdk.Experimental_AbstractRealtimeSession {
      setState() {}
      getSnapshot() { return this.state; }
    }
    async function waitFor(test) {
      for (let i = 0; i < 500; i++) {
        if (test()) return;
        await new Promise(resolve => setTimeout(resolve, 10));
      }
      throw Error('Timed out waiting for ' + test);
    }
    async function run(turn) {
      const sent = [], seen = [], errors = [];
      let socket, calls = 0;
      const tool = Promise.withResolvers();
      const emit = event => socket.onmessage({
        data: JSON.stringify({ responseId: 'first', raw: {}, ...event }),
      });
      window.WebSocket = class {
        static OPEN = 1;
        readyState = 1;
        constructor() { socket = this; queueMicrotask(() => this.onopen()); }
        send(data) {
          const event = JSON.parse(data);
          sent.push(event);
          if (event.type === 'session-update') {
            queueMicrotask(() => emit({ type: 'session-created', sessionId: 'local' }));
          }
        }
        close() { this.readyState = 3; }
      };
      const session = new Session({
        model: {
          specificationVersion: 'v4', provider: 'test', modelId: 'voice',
          capabilities: { connections: ['server-websocket'] },
          serializeClientEvent: event => JSON.stringify(event), parseServerEvent: event => event,
        },
        api: { websocket: 'wss://example.invalid/voice' }, sampleRate: 24000,
        onToolCall() { calls++; return tool.promise; },
        onEvent(event) { seen.push(event.type); },
        onError(error) { errors.push(error.message); },
      });
      try {
        await session.connect({ capture: false });
        await waitFor(() => session.getSnapshot().status === 'connected');
        emit({ type: 'response-created' });
        emit({ type: 'function-call-arguments-done', itemId: 'tool-item',
          callId: 'lookup-1', name: 'lookup', arguments: '{}' });
        await waitFor(() => calls === 1);
        emit({ type: 'response-done', status: 'completed' });
        await waitFor(() => seen.includes('response-done'));
        if (turn !== 'same') {
          emit({ type: 'speech-started', itemId: 'new-turn' });
          await waitFor(() => seen.includes('speech-started'));
        }
        if (turn === 'new reply') {
          emit({ type: 'speech-stopped', itemId: 'new-turn' });
          emit({ type: 'input-transcription-completed', itemId: 'new-turn', transcript: 'What time is it?' });
          emit({ type: 'response-created', responseId: 'second' });
          emit({ type: 'text-delta', responseId: 'second', itemId: 'clock', delta: 'The time is' });
          await waitFor(() => seen.includes('text-delta'));
        }
        const count = type => sent.filter(event => event.type === type).length;
        if (count('response-create')) throw Error('Unexpected early continuation');
        tool.resolve({ found: true });
        const outputs = () => sent.filter(e => e.item?.type === 'function-call-output');
        await waitFor(() => outputs().length === 1);
        session.sendEvent({ type: 'input-audio-clear' });
        await waitFor(() => count('input-audio-clear') === 1);
        return { turn, calls, outputs: outputs().length, id: outputs()[0].item.callId,
          continuations: count('response-create'), errors };
      } finally { session.dispose(); }
    }
    return [await run('same'), await run('interrupted'), await run('new reply')];
  });
  console.table(counts);
  for (const row of counts) {
    assert.equal(row.calls, 1);
    assert.equal(row.outputs, 1);
    assert.equal(row.id, 'lookup-1');
    assert.deepEqual(row.errors, []);
  }
  assert.deepEqual(counts.map(row => row.continuations), [1, 0, 0]);
} finally { await browser.close(); }
