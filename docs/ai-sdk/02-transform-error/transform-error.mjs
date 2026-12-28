import assert from 'node:assert/strict';
import { Output, streamText } from 'ai';
import { convertArrayToReadableStream, MockLanguageModelV4 } from 'ai/test';
import { z } from 'zod';

async function check(mode) {
  const original = new Error('bad payload');
  const controller = new AbortController();
  const parts = [
    { type: 'stream-start', warnings: [] },
    { type: 'text-start', id: 'a' },
    { type: 'text-delta', id: 'a', delta: '{"n":1}' },
    { type: 'text-end', id: 'a' },
    { type: 'finish', finishReason: { unified: 'stop', raw: 'stop' },
      usage: { inputTokens: { total: 1 }, outputTokens: { total: 1 } } },
  ];
  const model = new MockLanguageModelV4({
    doStream: async () => ({
      // For the delta case the provider is still waiting for more text.
      stream: mode === 'delta'
        ? new ReadableStream({ start(c) { for (const part of parts.slice(0, 3)) c.enqueue(part); } })
        : convertArrayToReadableStream(parts),
    }),
  });
  const options = mode === 'parser'
    ? { output: { ...Output.object({ schema: z.object({ n: z.number() }) }),
      parsePartialOutput() { throw original; } } }
    : { experimental_transform: () => new TransformStream({
      transform(part, sink) {
        if (mode === 'abort') controller.abort(original);
        if (mode === 'delta' ? part.type === 'text-delta' : mode !== 'success') throw original;
        sink.enqueue(part);
      },
    }) };
  const result = streamText({ model, prompt: '.', abortSignal: controller.signal, ...options });
  if (mode === 'success') return (await result.output) === '{"n":1}';
  const outcomes = await Promise.allSettled([Array.fromAsync(result.stream), result.output, result.responseMessages]);
  const names = outcomes.map(({ reason }) => reason === original ? 'original' : reason?.message);
  console.log(mode, names);
  assert.equal(outcomes[0].reason, original, 'The stream should surface the original exception');
  return outcomes.every(r => r.status === 'rejected' && r.reason === original);
}

assert.ok(await check('success'));
assert.ok(await check('parser'));
assert.ok(await check('abort'));
const start = await check('start');
const delta = await check('delta');
assert.deepEqual({ start, delta }, { start: true, delta: true },
  'Both result promises should reject with the transform error');
