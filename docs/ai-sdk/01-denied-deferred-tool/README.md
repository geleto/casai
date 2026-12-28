# Denying a deferred provider tool makes generateText and streamText keep calling the model

My agent denies a provider tool and receives a complete answer. The response history contains an `execution-denied` result for that call ID. Every subsequent response contains only text and finishes with `stop`. **The default ToolLoopAgent still makes 20 model requests.** Applications can incur extra charges.

### How to reproduce

Extract `denied-deferred-tool.zip`. Run `npm ci --ignore-scripts` and `npm test`. The mock emits one provider-executed call on step one. Both generation modes use `maxRetries: 0`. The test counts requests and checks the denial in the history. It makes no network requests after installation.

| Case | Requests on 7.1.16 | Requests on 7.1.17 and 7.1.21 |
| --- | ---: | ---: |
| Ordinary provider tool, denied | 1 | 1 |
| Deferred tool, denied, four-step limit | 1 | **4** |
| Deferred tool, denied, default agent | 1 | **20** |
| Deferred tool, explicit stop on denial | 1 | 1 |

I tested every release from 7.0.183 through 7.0.189 and 7.1.0 through 7.1.21 with Zod 4.6.6. **7.1.17 is the first version in that range to keep polling after a single denial.** For comparison, run `npm install --ignore-scripts --no-save ai@7.1.16` after `npm ci --ignore-scripts` in a second copy, then rerun the tests.

### Expected behavior

A denial should settle just that call. Other approved calls may still need a result.

Run `node other-call.mjs` in the same directory. The model requests a write and a read together. The write is denied. The result of the approved read is available on request two.

| Call history | Requests | Approved result received | `stoppedBy` |
| --- | ---: | --- | --- |
| Approved read alone, all tested releases | 2 | Yes | `model` |
| Both calls through 7.1.16 | 1 | **No** | `tool-without-execute` |
| Both calls from 7.1.17 | **4** | Yes, on request two | `stop-condition` |

Stopping on every denial loses the read result. The example checks both modes and expects two requests, one denial and one read result.

### Where I looked

[Issue #11996](https://github.com/vercel/ai/issues/11996) involved a provider tool returning an error. Here the SDK records a denial. The [generateText](https://github.com/vercel/ai/pull/26480) and [streamText](https://github.com/vercel/ai/pull/26481) continuation checks and [shared tracking helpers](https://github.com/vercel/ai/pull/26595) changed in 7.1.17. In 7.1.21, `updatePendingDeferredToolCalls` checks provider results and errors. Denial decisions reach `decideNextStep` separately, leaving the denied ID pending.

Removing just the denied IDs before that decision in a diagnostic run let both examples finish as expected. The ZIP uses the unmodified SDK. I also reproduced the extra requests through the OpenAI Responses and Anthropic Messages adapters with local mock responses. These checks demonstrate repeated requests. They establish neither execution of the denied operation nor a live charge.

_AI SDK 7.1.21 · Node 24.14.1 on Windows 11 x64 · Written and tested with the help of an AI assistant._
