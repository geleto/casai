import assert from 'node:assert/strict';
import { generateText, isStepCount, streamText, tool, ToolLoopAgent } from 'ai';
import { convertArrayToReadableStream, MockLanguageModelV4 } from 'ai/test';
import { z } from 'zod';

const usage = { inputTokens: { total: 1 }, outputTokens: { total: 1 } };
const finishReason = { unified: 'stop', raw: 'stop' };
const limit = 4;

async function check(stream, deferred, stopOnDenial, agent = false) {
  let calls = 0;
  const lookup = tool({
    type: 'provider', id: 'test.lookup', args: {}, isProviderExecuted: true,
    supportsDeferredResults: deferred, inputSchema: z.object({}), outputSchema: z.unknown(),
  });
  // Later responses have no tool calls. There is no work left to poll.
  const first = () => ++calls === 1 ? [{
    type: 'tool-call', toolName: 'lookup', toolCallId: 'a', input: '{}', providerExecuted: true,
  }] : [];
  const model = new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [...first(), { type: 'text', text: 'answer' }], finishReason, usage, warnings: [],
    }),
    doStream: async () => ({
      stream: convertArrayToReadableStream([
        { type: 'stream-start', warnings: [] }, ...first(),
        { type: 'text-start', id: 't' }, { type: 'text-delta', id: 't', delta: 'answer' },
        { type: 'text-end', id: 't' }, { type: 'finish', finishReason, usage },
      ]),
    }),
  });
  const denied = ({ steps }) => steps.at(-1).content.some(
    part => part.type === 'tool-approval-response' && part.approved === false,
  );
  const options = { model, tools: { lookup }, toolApproval: { lookup: 'denied' }, maxRetries: 0 };
  const prompt = 'Look this up.';
  // No custom stop condition on the agent. It defaults to twenty steps.
  const result = agent
    ? await new ToolLoopAgent(options)[stream ? 'stream' : 'generate']({ prompt })
    : await (stream ? streamText : generateText)({
        ...options, prompt, stopWhen: stopOnDenial ? [denied, isStepCount(limit)] : isStepCount(limit),
      });
  const steps = await result.steps;
  const firstParts = steps[0].response.messages.flatMap(m => m.content);
  assert.ok(firstParts.some(p => p.type === 'tool-result' && p.toolCallId === 'a'
    && p.output.type === 'execution-denied'));
  console.log({ agent, stream, deferred, stopOnDenial, calls, stoppedBy: await result.stoppedBy });
  return calls;
}

const counts = [];
for (const stream of [false, true]) {
  assert.equal(await check(stream, false, false), 1);
  assert.equal(await check(stream, true, true), 1);
  counts.push(await check(stream, true, false), await check(stream, true, false, true));
}
assert.deepEqual(counts, [1, 1, 1, 1], 'A denial should settle this deferred provider call');
