# AI SDK 7.1.21 reports

**Local drafts and reproduction cases. Nothing here has been submitted.** Checked December 28, 2026 on Windows 11 with Node 24.14.1, Chrome 159.0.8154.113 and Firefox 151.0. Start with [01](01-denied-deferred-tool/README.md) and [13](13-pending-deferred-approval/README.md) for extra model requests, then [02](02-transform-error/README.md) for lost errors. The two approval reports distinguish a recorded denial from a decision still owed by the user.

## How to reproduce

Use a fresh directory per ZIP. Run `npm ci --ignore-scripts` to install its locked dependencies, then `npm test`. Chrome is the default for 03 and 07. For Firefox, install the matching Playwright browser and run `npm test -- --firefox`. All inputs are local after installation. No API keys, microphone, Casai package or SDK checkout are required.

Each example checks the expected behavior. A failing assertion or type check on the recorded version reproduces the problem. Compare the actual failure against the report. An installation or browser launch failure is inconclusive.

For 01, also run `node other-call.mjs` from the extracted folder. It checks that a denial leaves an unrelated approved call able to finish. The three reports use the published SDK without patches.

### Comparing SDK releases

We tested the three Node reproductions with Zod 4.6.6 against 29 published SDK versions. To repeat a comparison, extract the same ZIP in another directory, run `npm ci --ignore-scripts`, then `npm install --ignore-scripts --no-save ai@7.1.16` and repeat the commands above.

| Scenario | 7.0.183–7.0.189 and 7.1.0–7.1.16 | 7.1.17–7.1.21 |
| --- | --- | --- |
| 01 · Denied deferred call alone | 1 request | 20 requests with the default agent |
| 01 · Denied write and approved read | Stops after one request and loses the read result | Receives the read result on request two, then continues to the four-step cap |
| 13 · Unanswered approval | 20 requests with the default agent | Same |
| 02 · Throw on `start` | All three readers receive the original error | Only the stream receives the original error |

A version that restores the single-call count can still lose an approved result. Check both examples when testing a fix.

## Preparing a report

Before filing, check the [latest version](https://www.npmjs.com/package/ai), [existing reports](https://github.com/vercel/ai/issues) and [contribution guidelines](https://github.com/vercel/ai/blob/main/CONTRIBUTING.md). Use the heading as the title and the remainder as the description. Attach the matching ZIP. Keep the disclosure. The maintainer will review and submit the reports.

## Drafts

| Draft | What the reviewer can verify | Run with | Attach |
| --- | --- | --- | --- |
| [01 Denied deferred tool](01-denied-deferred-tool/README.md) | Both generation modes keep calling the model after denial, up to four calls in the capped example and 20 with the default `ToolLoopAgent`. [#18970](https://github.com/vercel/ai/issues/18970) concerns a different approval failure. | Node | [denied-deferred-tool.zip](01-denied-deferred-tool/denied-deferred-tool.zip) |
| [02 Lost transform error](02-transform-error/README.md) | The stream preserves the exception. Two result promises replace it with a closed-controller error. [#25361](https://github.com/vercel/ai/issues/25361) and [#24744](https://github.com/vercel/ai/issues/24744) involve `stopStream()` at the start and end. This case never calls it. | Node | [transform-error.zip](02-transform-error/transform-error.zip) |
| [03 Pending cancellation](03-pending-cancel/README.md) | Cancelling an output reader leaves four audio paths running. Application abort works. | Chrome or Firefox | [pending-cancel.zip](03-pending-cancel/pending-cancel.zip) |
| [04 Early speech finish](04-early-speech-finish/README.md) | Successful audio leaves open text locked. Compare EOF and explicit provider cancellation. | Node | [early-speech-finish.zip](04-early-speech-finish/early-speech-finish.zip) |
| [05 Speech listeners](05-speech-listeners/README.md) | Twelve settled calls leave twelve listeners on the same application signal. | Node | [speech-listeners.zip](05-speech-listeners/speech-listeners.zip) |
| [07 Interrupted realtime tool](07-interrupted-tool/README.md) | Output for a late tool is delivered once, then the old turn requests a response even after a new reply starts. | Chrome or Firefox | [interrupted-tool.zip](07-interrupted-tool/interrupted-tool.zip) |
| [11 Missing JSON Schema types](11-json-schema-types/README.md) | A clean provider type import fails with TS7016. Installing `@types/json-schema` resolves it. | TypeScript | [json-schema-types.zip](11-json-schema-types/json-schema-types.zip) |
| [12 Exact optional properties](12-exact-optional-types/README.md) | Re-exporting one model type with strict library checking reports 19 SDK errors. The ordinary strict control passes. | TypeScript | [exact-optional-types.zip](12-exact-optional-types/exact-optional-types.zip) |
| [13 Unanswered approval](13-pending-deferred-approval/README.md) | The unanswered provider approval reaches four requests under a cap and 20 with the default agent. Compare [#18970](https://github.com/vercel/ai/issues/18970), which involved a second, client-executed tool. | Node | [pending-deferred-approval.zip](13-pending-deferred-approval/pending-deferred-approval.zip) |

## Existing reports and compatibility checks

| Case | Where it belongs | Attach |
| --- | --- | --- |
| [06 Transcription telemetry](06-transcription-telemetry/README.md) | Reproduces despite the closure of [#23137](https://github.com/vercel/ai/issues/23137). [PR #23158](https://github.com/vercel/ai/pull/23158) closed without merging. Follow up there first. | [transcription-telemetry.zip](06-transcription-telemetry/transcription-telemetry.zip) |
| [08 Responses commentary](08-responses-commentary/README.md) | [PR #23895](https://github.com/vercel/ai/pull/23895) covered non-streaming output. The [four-case streaming check](../ai-sdk-responses-streaming-issue.md) includes Azure and late labels. | [responses-commentary.zip](08-responses-commentary/responses-commentary.zip) |
| [09 Browser declarations](09-browser-types/README.md) | Ask whether Node ambient types are required for a browser type import. Explicit `--types node` works with strict library checking. | [browser-types.zip](09-browser-types/browser-types.zip) |
| [10 CR-only events](10-sse-carriage-return/README.md) | The SDK uses `eventsource-parser` 3.x. 3.1.1 and 3.1.2 hold the event. 4.1.4 passes in isolation. Track SDK adoption and avoid a duplicate against the current parser. | [sse-carriage-return.zip](10-sse-carriage-return/sse-carriage-return.zip) |

## What to keep out of bug reports

- The SDK [changed array handling across steps](https://github.com/vercel/ai/pull/26519). One reader can receive an element and its later revision. Use `output` for the final list.
- The [speech read-ahead example](../phase6-ai-sdk-bugs.md#5-cancelling-speech-output-after-read-ahead-can-skip-the-provider-streams-cancellation) now passes on Node. The current Deepgram adapter also finalizes the latest raw Flux update after an orderly close.
- Streaming an encoded file, retaining an authored multipart filename and accepting encoded recorder input through a live adapter need additional SDK and provider capabilities. The [experimental recording patch](../phase6-implementation.md#native-file-and-recorder-sdk-candidate) explored these alongside fixes. Casai uses the published SDK. Track [file streaming work](https://github.com/vercel/ai/pull/23544) separately.
- The [Casai verification record](../phase6-implementation.md#outstanding-release-gates) covers mitigations and remaining release gates. The [older audio examples](../phase6-ai-sdk-bugs.md) retain their original versions for comparison.
