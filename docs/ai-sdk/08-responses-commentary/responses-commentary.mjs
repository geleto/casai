import assert from 'node:assert/strict';
import { createOpenAI } from '@ai-sdk/openai';
import { jsonSchema, Output, streamText } from 'ai';

async function run(includeDraft) {
  const phases = includeDraft ? ['commentary', 'final_answer'] : ['final_answer'];
  const events = phases.flatMap((phase, output_index) => {
    const id = phase === 'commentary' ? 'draft' : 'answer';
    return [
      { type: 'response.output_item.added', output_index, item: { type: 'message', id, phase } },
      { type: 'response.output_text.delta', item_id: id, delta: JSON.stringify({ elements: [id] }) },
    ];
  });
  events.push({ type: 'response.completed', response: {} });
  const body = events.map(event => 'data: ' + JSON.stringify(event) + '\n\n').join('');
  const openai = createOpenAI({
    apiKey: 'unused',
    fetch: async () => new Response(body, { headers: { 'content-type': 'text/event-stream' } }),
  });
  const result = streamText({
    model: openai.responses('gpt-5.4'), prompt: 'Return a list.',
    output: Output.array({ element: jsonSchema({ type: 'string' }) }),
  });
  const elements = await Array.fromAsync(result.elementStream);
  const partial = (await Array.fromAsync(result.partialOutputStream)).at(-1);
  const output = await result.output.catch(error => error.name);
  console.log({ includeDraft, elements, partial, output });
  assert.deepEqual({ elements, partial, output }, {
    elements: ['answer'], partial: ['answer'], output: ['answer'],
  });
}
await run(false);
await run(true);
