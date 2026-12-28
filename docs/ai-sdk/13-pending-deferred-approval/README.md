# The tool loop keeps calling the model while a deferred provider tool awaits approval

My agent asks a person to approve a provider tool. **The SDK makes 20 model requests before the person answers.** The unanswered approval remains in the first step. The agent stops because it reached its step limit.

### How to reproduce

Extract `pending-deferred-approval.zip`. Run `npm ci --ignore-scripts` and `npm test`. The mock emits a single provider-executed call on step one, then text alone while it waits. There is no approval response, denial or tool result in the waiting cases. The approved control returns its result on step two. Both ordinary and streaming calls give the same results.

| Case | Model requests | `stoppedBy` |
| --- | ---: | --- |
| Ordinary provider tool requiring a decision | 1 | `approval` |
| Deferred tool approved in advance | 2 | `model` |
| Deferred tool with `toolApproval: { lookup: 'user-approval' }` | **4** | `stop-condition` |
| Deferred tool with a provider-issued approval request | **4** | `stop-condition` |
| Deferred tool with a custom stop on the unanswered request | 1 | `stop-condition` |
| Default `ToolLoopAgent` with `user-approval` | **20** | `stop-condition` |

The first five cases use a four-step cap with `generateText` and `streamText`. The last case uses the agent’s default limit. I observed the same results on all 29 releases from 7.0.183 through 7.0.189 and 7.1.0 through 7.1.21 with Zod 4.6.6.

### Expected behavior

When the only outstanding call needs a human decision, stop after one request with `stoppedBy: 'approval'`. Wait for a decision before polling that provider call. An approved deferred call awaiting a result can still need another step.

[Issue #18970](https://github.com/vercel/ai/issues/18970) involved a second, client-executed tool waiting for approval. Here the deferred provider tool itself needs approval. There is no client tool or missing-results exception.

### Where I looked

In 7.1.21, `decideNextStep` checks unanswered client calls. The provider call stays in `pendingDeferredToolCalls`, so the SDK never reaches the branch that would return `approval` for an otherwise finished step.

In a separate control an approved second call returned its result on step two, but polling continued to step four. Stopping on every approval request would have lost that result. A decision sent through `prepareStep` matters too. Approving the waiting call on step two allowed the provider to return its result on step three.

I also observed the extra requests with the OpenAI Responses and Anthropic Messages adapters using local mock responses. Neither service was contacted.

_AI SDK 7.1.21 · Node 24.14.1 on Windows 11 x64 · Written and tested with the help of an AI assistant._
