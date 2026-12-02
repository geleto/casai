// Dated plan-review characterizations, not Phase 6D implementation acceptance.
// Run from the repository root with:
// node --import tsx/esm --conditions=casai-source tests/fixtures/phase6d-plan-review.mjs
// The known-failure assertions must change with the owning implementation fixes.
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { generateText, isStepCount, tool, experimental_streamTranscribe as streamTranscribe } from 'ai';
import { MockLanguageModelV4, MockTranscriptionModelV4, convertArrayToReadableStream } from 'ai/test';
import { z } from 'zod';
import { LLMAgent, Transcriber, toReadableStream } from 'casai';
const usage = { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 1, text: 1, reasoning: 0 } };

for (const owner of ['native', 'casai']) {
  for (const representation of ['bytes', 'base64']) {
    const bytes = new TextEncoder().encode('%PDF-A');
    let reads = 0;
    const selectedFile = { mediaType: 'application/pdf', get uint8Array() { reads++; return bytes; } };
    const materialized = selectedFile.uint8Array;
    const data = representation === 'bytes' ? materialized : Buffer.from(materialized).toString('base64');
    const seen = [];
    const model = new MockLanguageModelV4({ doGenerate: async request => {
      const file = request.prompt.flatMap(m => Array.isArray(m.content) ? m.content : []).find(p => p.type === 'file');
      seen.push(typeof file.data.data === 'string' ? Buffer.from(file.data.data, 'base64').toString() : Buffer.from(file.data.data).toString());
      return { content: seen.length === 1 ? [{ type: 'tool-call', toolCallId: 'call-1', toolName: 'advance', input: '{}' }] : [{ type: 'text', text: 'done' }],
        finishReason: { unified: seen.length === 1 ? 'tool-calls' : 'stop', raw: 'fixture' }, usage, warnings: [] };
    } });
    const request = { model, messages: [{ role: 'user', content: [{ type: 'file', mediaType: 'application/pdf', data: { type: 'data', data } }] }],
      stopWhen: isStepCount(3), tools: { advance: tool({ inputSchema: z.object({}), execute: () => { bytes[5] = 66; return 'done'; } }) } };
    const result = owner === 'native' ? await generateText(request) : await LLMAgent({ model, tools: request.tools, stopWhen: request.stopWhen }).generate({ messages: request.messages });
    assert.deepEqual(seen, representation === 'bytes' ? ['%PDF-A', '%PDF-B'] : ['%PDF-A', '%PDF-A']);
    assert.equal(reads, 1);
    console.log(JSON.stringify({ probe: 'materialized-attachment', owner, representation, reads, seen, text: result.text }));
  }
}

{
  let pulls = 0, cancellations = 0;
  const audio = new ReadableStream({ pull(c) { pulls++; c.enqueue(new Uint8Array([0, 0])); c.close(); }, cancel() { cancellations++; } }, { highWaterMark: 0 });
  const unavailable = { specificationVersion: 'v3', provider: 'fixture', modelId: 'no-live', doGenerate: async () => ({ text: 'file', segments: [], warnings: [] }) };
  const format = { type: 'audio/pcm', rate: 24000 };
  const first = await Transcriber({ model: unavailable, inputAudioFormat: format })(audio).then(() => 'unexpected success', error => error.message);
  const beforeRetry = { pulls, cancellations, locked: audio.locked };
  const available = new MockTranscriptionModelV4({ doStream: async ({ audio }) => {
    const reader = audio.getReader(); await reader.read(); await reader.cancel(); reader.releaseLock();
    return { stream: convertArrayToReadableStream([{ type: 'finish', text: 'ok', segments: [] }]) };
  } });
  const second = await Transcriber({ model: available, inputAudioFormat: format })(audio).then(result => result.text, error => error.message);
  assert.equal(beforeRetry.pulls, 0); assert.match(second, /already been handed off/);
  const nativeRetry = await streamTranscribe({ model: available, audio, inputAudioFormat: format }).text;
  assert.equal(nativeRetry, 'ok');
  assert.equal((await Transcriber({ model: available, inputAudioFormat: format })(new Uint8Array([0, 0]))).text, 'ok');
  console.log(JSON.stringify({ probe: 'raw-native-rejection-and-reuse', first, beforeRetry, second, nativeRetry }));
}

{
  const next = Promise.withResolvers();
  const producerStarted = Promise.withResolvers();
  let returned = false;
  async function* producer() { try { producerStarted.resolve(); yield await next.promise; } finally { returned = true; } }
  const iterator = producer();
  const output = toReadableStream(iterator);
  const reader = output.getReader();
  const reading = reader.read();
  await producerStarted.promise;
  let cancelled = false;
  const cancelling = reader.cancel('stop').then(() => { cancelled = true; });
  await delay(25);
  console.log(JSON.stringify({ probe: 'cooperative-return', beforeNextSettles: { cancelled, returned }, pendingRead: await reading }));
  assert.equal(cancelled, false); assert.equal(returned, false);
  next.resolve(new Uint8Array([1])); await cancelling; reader.releaseLock();
  assert.equal(returned, true);
}
for (const ownsCleanup of [false, true]) {
  const pending = Promise.withResolvers(), started = Promise.withResolvers();
  let released = false, settled = false;
  async function* frames() { try { started.resolve(); yield await pending.promise; } finally { released = true; } }
  const source = frames(), audio = toReadableStream(source);
  const abort = new AbortController(), reason = new Error('review abort');
  const model = new MockTranscriptionModelV4({ doStream: async ({ audio, abortSignal }) => {
    const reader = audio.getReader();
    void reader.read().catch(() => {});
    await new Promise((_, reject) => { abortSignal.addEventListener('abort', () => { reader.releaseLock(); reject(abortSignal.reason); }, { once: true }); });
    throw new Error('unreachable');
  } });
  const config = { model, inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
    ...(ownsCleanup ? { sourceFormat: { encoding: 'pcm_s16le', channels: 1, sampleRate: 48000 } } : {}) };
  const call = Transcriber(config).run({ audio, abortSignal: abort.signal }).then(() => 'unexpected', error => { settled = true; return error; });
  const timeout = setTimeout(() => { console.error('audio producer did not start'); process.exitCode = 1; abort.abort(reason); pending.resolve(Uint8Array.of(0, 0)); }, 5000);
  await Promise.race([started.promise, call.then(error => { throw error; })]);
  clearTimeout(timeout);
  abort.abort(reason); await delay(50);
  const held = { settled, released };
  pending.resolve(Uint8Array.of(0, 0));
  const error = await call;
  if (!ownsCleanup) await source.return();
  console.log(JSON.stringify({ probe: 'completed-call-abort-settlement', ownsCleanup, held, sameReason: error === reason, released }));
  assert.equal(held.settled, !ownsCleanup);
  assert.equal(error, reason);
}
console.log('PHASE6D_PROBES_COMPLETED');
