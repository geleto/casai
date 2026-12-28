import assert from 'node:assert/strict';
import { isStepCount, tool, ToolLoopAgent } from 'ai';
import { convertArrayToReadableStream, MockLanguageModelV4 } from 'ai/test';
import { z } from 'zod';

const usage = { inputTokens: { total: 1 }, outputTokens: { total: 1 } };
const finishReason = { unified: 'stop', raw: 'stop' };
const deferred = name => tool({
  type: 'provider', id: 'test.' + name, args: {}, isProviderExecuted: true,
  supportsDeferredResults: true, inputSchema: z.object({}), outputSchema: z.unknown(),
});
const call = (toolName, toolCallId) => ({
  type: 'tool-call', toolName, toolCallId, input: '{}', providerExecuted: true,
});

async function check(mode, withDenial) {
  let calls = 0;
  function parts() {
    // 'a' is denied. The result for 'b' is ready on the next request.
    if (++calls === 1) return withDenial ? [call('write', 'a'), call('read', 'b')] : [call('read', 'b')];
    if (calls === 2) return [{
      type: 'tool-result', toolName: 'read', toolCallId: 'b', result: 'OK', providerExecuted: true,
    }];
    return [];
  }
  const model = new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [...parts(), { type: 'text', text: 'Done' }], finishReason, usage, warnings: [],
    }),
    doStream: async () => ({
      stream: convertArrayToReadableStream([
        { type: 'stream-start', warnings: [] }, ...parts(),
        { type: 'text-start', id: 't' }, { type: 'text-delta', id: 't', delta: 'Done' },
        { type: 'text-end', id: 't' }, { type: 'finish', finishReason, usage },
      ]),
    }),
  });
  const agent = new ToolLoopAgent({
    model, tools: { write: deferred('write'), read: deferred('read') },
    toolApproval: { write: 'denied', read: 'approved' }, maxRetries: 0, stopWhen: isStepCount(4),
  });
  const result = await agent[mode]({ prompt: 'Check the record.' });
  const history = (await result.responseMessages).flatMap(m => m.content);
  const outputs = history.filter(p => p.type === 'tool-result');
  assert.equal(outputs.filter(p => p.toolCallId === 'a' && p.output.type === 'execution-denied').length,
    Number(withDenial));
  const received = outputs.filter(p => p.toolCallId === 'b' && p.output.type === 'text' && p.output.value === 'OK').length;
  const stoppedBy = await result.stoppedBy;
  console.log({ mode, withDenial, calls, stoppedBy, received });
  return { calls, stoppedBy, received };
}

const expected = { calls: 2, stoppedBy: 'model', received: 1 };
const mixed = [];
for (const mode of ['generate', 'stream']) {
  assert.deepEqual(await check(mode, false), expected);
  mixed.push(await check(mode, true));
}
assert.deepEqual(mixed, [expected, expected], 'Keep the approved call and stop once its result arrives');
