import assert from 'node:assert/strict';
import { generateText, isStepCount, streamText, tool, ToolLoopAgent } from 'ai';
import { convertArrayToReadableStream, MockLanguageModelV4 } from 'ai/test';
import { z } from 'zod';

async function check(streaming, deferred, request, policy = 'capped') {
  const usage = { inputTokens: { total: 1 }, outputTokens: { total: 1 } };
  const finishReason = { unified: 'stop', raw: 'stop' };
  const lookup = tool({
    type: 'provider', id: 'test.lookup', args: {}, isProviderExecuted: true,
    supportsDeferredResults: deferred, inputSchema: z.object({}), outputSchema: z.unknown(),
  });
  let calls = 0;
  function step() {
    if (++calls === 1) return [
      { type: 'tool-call', toolCallId: 'a', toolName: 'lookup', input: '{}', providerExecuted: true },
      ...(request === 'provider' ? [{ type: 'tool-approval-request', approvalId: 'p', toolCallId: 'a' }] : []),
    ];
    if (calls === 2 && request === 'approved') return [
      { type: 'tool-result', toolCallId: 'a', toolName: 'lookup', result: 'done', providerExecuted: true },
    ];
    return [];
  }
  const model = new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [...step(), { type: 'text', text: 'Reply.' }], finishReason, usage, warnings: [],
    }),
    doStream: async () => ({
      stream: convertArrayToReadableStream([
        { type: 'stream-start', warnings: [] }, ...step(),
        { type: 'text-start', id: 't' }, { type: 'text-delta', id: 't', delta: 'Reply.' },
        { type: 'text-end', id: 't' }, { type: 'finish', finishReason, usage },
      ]),
    }),
  });

  const waiting = ({ steps }) => steps.at(-1).content.some(
    p => p.type === 'tool-approval-request' && !p.isAutomatic,
  );
  const options = {
    model, maxRetries: 0, tools: { lookup },
    ...(request === 'provider' ? {} : { toolApproval: { lookup: request } }),
  };
  const prompt = 'Look this up.';
  const result = policy === 'agent'
    ? await new ToolLoopAgent(options)[streaming ? 'stream' : 'generate']({ prompt })
    : await (streaming ? streamText : generateText)({
        ...options, prompt, stopWhen: policy === 'stop-on-request' ? [waiting, isStepCount(4)] : isStepCount(4),
      });
  const parts = (await result.responseMessages).flatMap(message => message.content);
  if (request === 'approved') {
    assert.ok(parts.some(p => p.type === 'tool-result' && p.toolCallId === 'a'));
  } else {
    assert.ok(parts.some(p => p.type === 'tool-approval-request' && p.toolCallId === 'a'));
    assert.ok(!parts.some(p => p.type === 'tool-approval-response' || p.type === 'tool-result'));
  }
  const stoppedBy = await result.stoppedBy;
  console.log({ streaming, deferred, request, policy, calls, stoppedBy });
  return [calls, stoppedBy];
}

const actual = [];
for (const stream of [false, true]) {
  assert.deepEqual(await check(stream, false, 'user-approval'), [1, 'approval']);
  assert.deepEqual(await check(stream, true, 'approved'), [2, 'model']);
  assert.deepEqual(await check(stream, true, 'user-approval', 'stop-on-request'), [1, 'stop-condition']);
  actual.push(await check(stream, true, 'user-approval'), await check(stream, true, 'provider'));
  actual.push(await check(stream, true, 'user-approval', 'agent'));
}
assert.deepEqual(actual, Array.from({ length: 6 }, () => [1, 'approval']));
