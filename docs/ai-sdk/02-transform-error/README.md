# streamText can replace a transform error with “Controller is already closed”

I throw a specific error from `experimental_transform` so the caller can identify a bad payload. On Node, **both `result.output` and `result.responseMessages` reject with `ERR_INVALID_STATE`**. The original exception is lost to those readers.

### How to reproduce

Unzip `transform-error.zip`. Run `npm ci --ignore-scripts` and `npm test`. One mock sends valid JSON. The transform throws on the first `start` part or on `text-delta` while the provider remains open. The script prints the results for `stream`, `output` and `responseMessages` in that order. Reading the stream directly still surfaces the original exception. The table shows what the two result promises report on Node 24.14.1.

| Failure site | AI SDK 7.1.16 | AI SDK 7.1.17 and 7.1.21 |
| --- | --- | --- |
| Partial output parser | Original error | Original error |
| Transform throws on `start` | Original error | `TypeError: Invalid state: Controller is already closed` |
| Transform throws on `text-delta`, provider open | Original error | Same `TypeError` |

**7.1.17 is the first affected version in the range I tested.** I ran the same example on Node 24.14.1 with Zod 4.6.6 on all 29 releases from 7.0.183 through 7.0.189 and 7.1.0 through 7.1.21. Both transform cases preserved the original exception through 7.1.16 and failed from 7.1.17. For comparison, run `npm install --ignore-scripts --no-save ai@7.1.16` after `npm ci --ignore-scripts` in a second copy, then rerun `npm test`.

### Expected behavior

Both result promises should reject with the same object thrown by the transform. The replacement error originates in the SDK’s stream pull handler at `controller.close()`. The example never calls `stopStream()`. If the provider queues every event and closes immediately, a failure on `text-delta` can still preserve the original error. Holding the provider open reproduces the second case on Node 24.14.1.

The runtime matters. I repeated each case 25 times on Windows with Zod 4.6.6 and another 25 times with 4.6.7. **A throw on `start` lost its identity on every run** on Node 24.14.1, 24.24.0 and 26.15.1. The open-provider `text-delta` case failed all 50 times on 24.14.1 and preserved the original error all 50 times on each newer runtime. The parser and success controls passed throughout.

Aborting with the original error before throwing preserves it, but reports cancellation to `onAbort`. A parser failure should remain distinguishable from a caller cancelling a request.

In separate browser checks on Windows, Chrome, Firefox, Edge, Chromium and Playwright WebKit all lost the exception on the promises when the transform threw at `start`. They preserved the original exception on `text-delta` and `finish-step` in the same setup.

### Where I looked

[PR #26576](https://github.com/vercel/ai/pull/26576) changed how `streamText` settles result promises in 7.1.17. In `stream-text.ts`, cancellation of the source behind the transforms calls `reader.cancel(reason)` while `pull` is awaiting `reader.read()`. That read can resume with `done: true` after cancellation has already closed the controller. Calling `controller.close()` again throws. The catch block then rejects result promises with this second error.

In a diagnostic run I marked that source as cancelled in its `cancel` callback and returned from the pending pull immediately after the read if the flag was set. The attached cases then preserved the original object without calling `onAbort` for a thrown transform. This change was in memory only. The ZIP uses the published package unchanged.

_AI SDK 7.1.21 · Node 24.14.1 on Windows 11 · Written and tested with the help of an AI assistant._
