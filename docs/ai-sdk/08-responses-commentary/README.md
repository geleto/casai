# OpenAI Responses emits draft JSON in elementStream and rejects the final answer

I stream a list of suggestions into a UI. Responses can send a `commentary` message followed by a `final_answer` in the same step. When the draft also matches the schema, **the UI gets the draft instead of the answer**.

### How to reproduce

Unzip `responses-commentary.zip`. Run `npm ci --ignore-scripts` and `npm test`. The real OpenAI Responses adapter reads mocked HTTP events. Only the second run includes a draft.

| Structured view | Answer only | Commentary and answer |
| --- | --- | --- |
| `elementStream` | `"answer"` | **`"draft"`** |
| Last `partialOutputStream` snapshot | `["answer"]` | **`["draft"]`** |
| `output` | `["answer"]` | **`AI_NoObjectGeneratedError`** |

### Expected behavior

Structured readers should ignore explicitly marked commentary and parse the final answer. The raw text and response history should retain both messages. When the phase is available on item creation, an answer element can arrive before the response finishes.

[PR #23895](https://github.com/vercel/ai/pull/23895) addressed the non-streaming case in [#23832](https://github.com/vercel/ai/issues/23832). This example uses `streamText`.

_AI SDK 7.1.21 · @ai-sdk/openai 4.0.145 · Node 24.14.1 on Windows 11 · Written and tested with the help of an AI assistant._
