# OpenAI Responses streaming returns commentary in `elementStream` and rejects the final answer

**December 28, 2026** · The [standalone 7.1.21 example](ai-sdk/08-responses-commentary/README.md) uses `@ai-sdk/openai@4.0.145`. The ZIP includes the answer-only control and the failing commentary case. The earlier comparison follows.

`streamText` with `Output.array` can emit a valid draft element that an application acts on before the answer arrives. This happens when the Responses API returns two assistant messages in one request and both contain JSON that matches the schema.

## Observed and expected behavior

The `commentary` message contains `{"elements":["draft"]}`. The `final_answer` message contains `{"elements":["answer"]}`.

| Result | Observed | Expected |
| --- | --- | --- |
| `elementStream` | Emits `"draft"` | Emits `"answer"` |
| `partialOutputStream` | Last snapshot is `["draft"]` | Last snapshot is `["answer"]` |
| `output` | Rejects with `NoObjectGeneratedError` when parsing the two JSON objects together | Resolves to `["answer"]` |
| `text` and `responseMessages` | Preserve both messages' text | Preserve both messages' text |

When the provider labels the answer at `response.output_item.added`, the first complete answer element should be available while the answer is still streaming. When the label first arrives at `response.output_item.done`, a structured reader can wait until that event.

## Versions tested

Verified on December 5, 2026 with Node.js 24.14.1. The OpenAI and Azure metadata namespaces of the shared Responses adapter both reproduced the bug with the phase on item start and on item completion.

| AI SDK core | OpenAI adapter | Result |
| --- | --- | --- |
| `ai@7.1.1` (npm `latest`) | `@ai-sdk/openai@4.0.130` (npm `latest`) | All four cases emitted `draft` first |
| Clean source build of upstream `main` | Same commit | All four cases emitted `draft` first |
| `ai@7.0.183` | `@ai-sdk/openai@4.0.125` | All four cases emitted `draft` first |

Upstream `HEAD` was `768cd3ac4d4940cfe989a32d48dd3701d2ab835e`. The four-case fixture used two elements in the final answer. On that build, removing commentary made every structured view return both elements in all four cases. [Tested upstream commit](https://github.com/vercel/ai/commit/768cd3ac4d4940cfe989a32d48dd3701d2ab835e)

## Reproduction

Save the JavaScript below as `repro.mjs` in an empty directory and run these commands. The example uses the real OpenAI Responses adapter with a mocked HTTP response.

```sh
npm install ai@7.1.1 @ai-sdk/openai@4.0.130
node repro.mjs
```

```js
import { createOpenAI } from '@ai-sdk/openai';
import { jsonSchema, Output, streamText } from 'ai';

const body = [
  { type: 'response.output_item.added', output_index: 0, item: { type: 'message', id: 'draft', phase: 'commentary' } },
  { type: 'response.output_text.delta', item_id: 'draft', delta: '{"elements":["draft"]}' },
  { type: 'response.output_item.added', output_index: 1, item: { type: 'message', id: 'answer', phase: 'final_answer' } },
  { type: 'response.output_text.delta', item_id: 'answer', delta: '{"elements":["answer"]}' },
  { type: 'response.completed', response: {} },
].map(event => `data: ${JSON.stringify(event)}\n\n`).join('');

const openai = createOpenAI({
  apiKey: 'unused',
  fetch: async () => new Response(body, { headers: { 'content-type': 'text/event-stream' } }),
});
const result = streamText({
  model: openai.responses('gpt-5.4'),
  prompt: 'Return a list.',
  output: Output.array({ element: jsonSchema({ type: 'string' }) }),
});
console.log('elements', await Array.fromAsync(result.elementStream));
console.log('output', await result.output);
```

The four message events alone reproduce the failure. The fifth event, `response.completed`, gives the SDK a normal `stop` finish. Adding `response.output_item.done` after each message also reproduces the failure.

For the control, remove the two `draft` events and set the answer's `output_index` to `0`. Both reads then return `["answer"]`.

PR #23895 fixed this parsing failure in non-streaming `generateText` by selecting the last `final_answer` message for structured output. With the same messages and schema, `generateText` returns `["answer"]`. The PR flagged streaming as follow-up work, and `streamText` still emits `"draft"` and rejects `output`. [Original issue #23832](https://github.com/vercel/ai/issues/23832) · [Merged fix #23895](https://github.com/vercel/ai/pull/23895)
