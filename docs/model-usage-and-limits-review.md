# Model usage and limits

**Feasibility review · December 20–27, 2026** · [Usage and limits plan](model-usage-and-limits-plan.md) · [Browser access](browser-model-access-plan.md) · [Experiments](#what-the-sdk-actually-reported) · [AI SDK outlook](#what-to-wait-for) · [Provider support](#where-provider-support-pays-off) · [Pricing](#how-to-get-prices)

**Use one quota system across providers. Promise exact figures only for work the server controls or can verify.** Casai can enforce an account's daily request allowance and an organization's monthly allowance together. It cannot promise an exact bill or a strict dollar ceiling for every model and route.

Suppose two users each receive a temporary credential. One never connects. The other opens several sessions. If the provider allows reuse and supplies no trusted redemption record, both leave the same evidence on the application server. The server cannot rely on either browser to report what happened. Moving **only the individual model request** to the server often solves the observation problem while leaving the workflow in the browser.

## Multiple logins and routing

**December 22, 2026 · [Allowance ownership](model-usage-and-limits-plan.md#who-shares-an-allowance).** Two logins for the same member shared one remaining allowance. Run `node tests/fixtures/relay-access-probe.mjs` to reproduce the browser case. A downgrade was visible to both contexts. After restoring access, exactly one concurrent operation consumed the last slot. Revoking the phone login left the laptop active without granting another allowance.

The [two-worker trial](browser-model-access-review.md#login-and-relay-routing) repeated the last-slot race with different workers asking a common application authority for admission. One succeeded. No ticket was involved in that admission. The in-memory authority serialized the decisions. It did not test a distributed database, worker loss, provider receipts or the proposed transactional store.

**Before enforcing shared limits**, use a production store to race two logins and a job for one slot with and without session affinity. Change an alias, revoke one device, renew the other login and verify the original account's balance. Include a pre-dispatch authorization refusal and a middleware rejection inside the registered model. The latter counts one request even if no provider request was sent.

## Independent usage and session records

**December 22, 2026 · Follow-up to the contract review.** The [revised plan](model-usage-and-limits-plan.md#optional-usage-and-session-records) keeps the three balance operations independent. Request and start counts need only `{ store, rules }`. The experiment simulated an application that saves observations and manages WebRTC ownership independently. See the [subsequent callback decision](#consumption-callback). Require a [stable binding](browser-model-access-plan.md#stable-model-bindings) wherever the exact target and account must survive a handoff.

A local Node 24.14.1 experiment used two connections to the same SQLite file, one event loop, a one-request account and mock V4 language middleware. Two concurrent `LLMAgent` invocations representing a named call and a job reached one unique account reservation. One model ran, the other call was refused and the request count became final without either optional callback.

1. Append an observation with a missing token count and then a late receipt with a reported zero. Close and reopen the database. Repeat the receipt and try changing the amount or account under its ID. Two distinct observations remained. Both conflicts were rejected and the request stayed counted once.
2. Save an unmetered session with an owner, account, binding, deadline and empty periods. Reopen the database. The owner retrieved the original record. A different user or account saw no record. A repeated save preserved the original. Attempts to change the owner or binding were refused.

This was a feasibility check with a uniqueness constraint, projected callbacks and a simulated session. It exercised no browser transport, provider, recovery worker or production quota store. The [SDK probe](#reproduction) also passed on the installed stack. The December 21 findings below refer to the earlier draft.

## Statistics and limits together

**December 22 · Local prototypes.** The [counting rules](model-usage-and-limits-plan.md#counting-attempts-and-reporting-usage) distinguish HTTP delivery, admission, dispatch, a provider charge and a user's result. These checks used simulated stores or SDK responses. The proposed public helpers remain unimplemented.

### Duplicate delivery with a shared allowance

Run two Node workers on separate SQLite connections. Use separate local sets or a unique row per application owner and HTTP key. After a successful claim, use one conditional update to increment the held count only while settled plus held is below the limit. Give each mock dispatch a server attempt ID and move its hold to the settled count. Append missing usage, then an eight-token receipt and the same receipt again. Give observations a unique key on attempt and evidence ID.

| Competing deliveries for one account | Outcome | Model attempts | Known tokens |
| --- | --- | ---: | ---: |
| Same ID, local caches, two left | Both ran | 2 | 16 |
| Same ID, local caches, one left | One ran, one quota denial | 1 | 8 |
| Same ID, shared claim, one or two left | One ran, one duplicate | 1 | 8 |
| Distinct IDs, two left | Both ran | 2 | 16 |
| Job and browser, one left | One ran, one quota denial | 1 | 8 |
| Same ID, shared claim, zero left | One denial, one duplicate | 0 | 0 |
| First delivery cancelled after the claim and before reservation | One cancellation, one duplicate | 0 | 0 |

All 11 cases passed 16 times each. The remaining cases changed the alias, changed the login within the same account or disabled recording. The last case settled one request with zero observation rows. No held amounts remained. The [browser checks](browser-model-access-review.md#request-id-checks) exercised actual HTTP redelivery separately. Neither experiment supplies a production store or a cross-region guarantee.

### Accounting failure and SDK retries

Run the [usage probe](#reproduction) on both SDK versions with one SDK retry allowed. The test accepts the first accounting write and then throws a retryable 503 `APICallError`. Test the point after generation, after the provider opens a stream and while forwarding its finish part.

| Recovery | Generation or stream setup | After a text delta |
| --- | --- | --- |
| Let the SDK see the retryable write failure | Two provider calls and two records. The caller saw success. | One provider call. The iterator rejected after delivering text. |
| Surface a non-retryable accounting error | One provider call. The caller saw a failure. | One provider call. The iterator rejected after delivering text. |
| Retry only the original write under the same ID | One provider call, two writes, one record and a complete result. | The same counts and a complete stream. |

The probe simulates acknowledgement loss with an in-memory set. For **required** quota writes, test failure before persistence, delayed commits and recovery after a crash. For **optional** consumption reporting, the application owns any retry. The callback check below isolates its errors so they cannot trigger SDK retries.

### Reporting checks

- **Overlapping limits.** In SQLite, join three one-unit holds for the same attempt to two observations, first missing and then eight tokens. Summing the joined rows reported six requests and 24 tokens. Grouping by attempt and reconciling observations first gave one request and eight tokens.
- **Distinct balances.** In SQLite, key counts by owner key, metric, unit and period. Alternate 20 calls between writing and streaming with the same key. Changing only the rule label gave 21. A scoped transcription key started at one. Reject a different cap under the writing key for that same period.
- **Late observations.** Persist three charged attempts and reopen the database before appending observations. Record one missing measurement. Save two eight-token receipts for retry and deliver each twice across another reopen. A join to the original attempts gave three requests, 16 known tokens and one missing report. A later reported zero removed the gap. Four observations now described three requests. Grouping by observation time would move all three to the next day. Preserve the original owner, configuration and periods.
- **Successful model, failed workflow.** Use a real `LLMAgent` with `Output.object` requiring a numeric field. Mock the adapter with a number, then a string. Both model results reported eight tokens and `stop`. The string produced `AI_NoObjectGeneratedError` in the caller. A separate refusal in inner model middleware consumed an attempt with zero provider calls.
- **Snapshots and increments.** Reports of three and five seconds total eight if they cover disjoint intervals and five if the second replaces the first. Distinct evidence IDs alone cannot tell which. Require trusted source semantics, scope, order and revision before combining. Leave ambiguous observations separate.
- **Policy change.** With two SQLite connections, read empty rules for two exempt accounts sharing a provider payer, then cap one at zero. Checking just the holds missed the change. Using the verified `user` to find the owner in `reserve` gave `stale` for the changed account, `admitted` for the other and `denied` after refreshing the first account's rules. Replays kept the stale result or returned `duplicate` for the admission. Repeat with the real store.
- **Calendar boundary.** Simulate three pre-midnight admissions with post-midnight confirmations plus three admissions and confirmations on the new day. Each allowance period contained three admissions. Counting confirmations alone showed six on day two. The [application clock](model-usage-and-limits-plan.md#rules-and-periods) and provider timestamps answer different questions.

### Consumption callback

**December 23, 2026 · Decision.** The [server callback](model-usage-and-limits-plan.md#usage-observations) reports consumption independently of limits. The earlier budget-level `recordUsage` proposal coupled reporting to a store and treated acknowledgement as durable persistence. Replace it with `onUsage(user, event)` on the handler or job options. The application decides whether to persist, enqueue or discard an observation. Usage delivery alone cannot enforce a quota or guarantee a complete ledger after a crash. Timing, outcome and workflow reporting remain [separate telemetry work](future.md).

**Why await it?** Casai's [existing observer policy](plan.md#sdk-callback-and-control-policies) waits for observers and isolates their errors. A detached write can outlive the request. Awaiting at finalization gives the application a completion boundary without holding back early stream output. The callback can delay completion and should return promptly. The app must handle any write failure that matters to it.

**Offline checks.** Run the [usage probe](#reproduction) against both SDK versions. A local V4 middleware prototype observed generation and streaming with and without a simulated allowance. These checks do not execute the proposed public exports or a production quota store.

| Check | Result |
| --- | --- |
| Synchronous exception and rejected promise from the observer, with retryable 503 errors | One invocation and one observation per dispatched attempt. No additional provider request. Generation and streaming returned the original text. |
| Withhold usage until the first text is read | Both versions delivered text before the callback. Reading the final text and finish reason did not report again. |
| Five input and three output tokens, missing usage, then a reported zero in separate cases | The observer distinguished known amounts, missing amounts and explicit zeros. |
| Registered model failure and quota denial | The original provider error survived the callback failure. The dispatched attempt reported missing usage. The denial produced zero calls and zero usage observations. |
| Stream setup failure, read error, EOF without finish, reader cancellation or SDK abort after a delta | One observation per attempt with a missing token count. Both kinds of cancellation reached the upstream reader once. |
| Cancel after receiving `finish` while the observer is pending | Upstream cancellation ran immediately. The observer retained the eight tokens once. |
| Provider HTTP 429 followed by success on a direct SDK stream | Two attempts and two observations. Only the second had a receipt for eight tokens. |
| Retryable error part before any text | SDK 7.0.183 stopped after one attempt. SDK 7.1.15 retried once. Each attempt reported five fixed credits, including the failed one. |

Two additional probes used Casai source, SDK 7.0.183 and local middleware. Hold callback promises open for one ordinary `LLMAgent` and one concurrent `LLMAgent.asStream` with different owners. The streaming caller received text while the first callback was pending. Both calls awaited finalization until their callbacks rejected with a retryable 503. Each caller got its original result, with one observation for its own owner. In a separate run, abort after the first delta. A reader wrapper finalized once across error and cancellation paths. It recorded one attempt with missing tokens. The caller saw `abort` even though the observer rejected.

**Wrapper order.** On both SDK stacks, mark the result of `wrapLanguageModel` with an internal symbol. A local guard rejected both accounting wrapper types inside either wrapper or a backend registration, with and without `{ model }`. All 12 combinations failed before entry. Ordinary SDK middleware inside each wrapper counted once. Moving that middleware outside hid the marker.

### Quota balance callback

**December 23, 2026 · [Decision](model-usage-and-limits-plan.md#quota-balances).** Keep `onUsage` for consumption and give the budget one optional `onBalance` callback. A denial or a cancelled hold can update a display without a model attempt. A single status field lets an app handle denials separately. Separate reservation, settlement, release and refusal handlers would all pass the same rows to the display. A completion-only report would hide capacity reserved by a running stream.

**Comparison.** [Mastra streams](https://mastra.ai/docs/guides/streaming) expose token usage. [Mastra Gateway](https://mastra.ai/docs/mastra-platform/gateway/usage-and-limits) separately reads credit after outstanding holds. LangChain separates its [usage handler](https://reference.langchain.com/python/langchain-core/callbacks/usage/UsageMetadataCallbackHandler) from [model call limits](https://docs.langchain.com/oss/python/langchain/middleware/built-in#model-call-limit). [Pydantic AI](https://pydantic.dev/docs/ai/api/pydantic-ai/usage/) checks limits against run usage. [LiteLLM's request callbacks](https://docs.litellm.ai/docs/observability/custom_callback) and [budget alerts](https://docs.litellm.ai/docs/proxy/budget_alerts) serve different needs. These mechanisms cover different scopes from Casai's shared account and organization allowances.

[Bucket4j](https://bucket4j.com/8.14.0/toc.html) has separate listeners for consumed and rejected tokens, useful for counting outcomes. Its `tryConsumeAndReturnRemaining` reports availability with the decision. [Upstash](https://upstash.com/docs/redis/sdks/ratelimit-ts/methods) also returns the decision and remaining amount together. The latter pattern lets an app replace a displayed balance without reconstructing it from events.

**Two-connection check.** Use two SQLite connections to one file and interleave transactions on one event loop. Start the member at 98 of 100 daily requests and the organization at 995 of 1,000 monthly requests. In each `BEGIN IMMEDIATE` transaction check both counters, record the attempt decision, read both balances and commit before notifying. The table shows available requests.

| Decision | Member today | Organization this month |
| --- | ---: | ---: |
| A reserves one | 1 | 4 |
| B reserves one | 0 | 3 |
| C is denied | 0 | 3 |
| A dispatches and settles one | 0 | 3 |
| B cancels before dispatch | 1 | 4 |

Reading A's balances separately after B reserved returned 0 and 3. Replaying B's release restored nothing further. Delaying B's reservation callback until after its release overwrote 1 with 0 in a naive display. Comparing versions per balance preserved 1 and 4. Lowering the daily limit to 80 left 99 settled and zero available. The next day's balance started at 80 independently. This was a controlled interleaving, with simulated callbacks and no distributed store.

**Observer check.** With SDK 7.0.183, wrap a V4 model using local responses and a simulated last request. Run generation, streaming, provider failure, insufficient allowance and pre-dispatch cancellation with consumption reporting on and off. Reject the admission callback with a retryable 503 and throw the same error on settlement. In the streaming case, hold the admission callback open until after the first text and settlement. All ten combinations preserved the result or original error. The stream delivered text before the callback finished and awaited it at finalization. Each dispatch ran once. Refusal and cancellation ran no model and reported no consumption. This used prototype middleware, separate from the SQLite experiment.

**Type check.** TypeScript 6.0.3 checked 24 example blocks across the access, limits and voice plans in both optional-property modes. With projected server exports, callbacks inferred the verified identity and exposed read-only measurements and balances with optional rule names. `reserve` required `user` even without holds. All methods returned objects. A `stale` decision type-checked. Bare status strings, empty blocking lists, private keys on the public error and stores without snapshots paired with `onBalance` failed. A store with snapshots worked with or without the observer. The same `kind: 'language'` registration worked on the backend and both job wrappers. The projections rejected incompatible identities, a speech job registration, observer decisions, overlapping prices, empty limits, invalid names and the earlier `{ metric, limit }` configuration. Recheck against the real public declarations at implementation.

### Refusals on the operation

**December 23, 2026.** A bare denial cannot explain which allowance failed when an account and its organization share a call. A second read can see different usage. Return the blocking hold IDs from the original transaction. The [caller error](model-usage-and-limits-plan.md#quota-refusals) can then describe the requested units and period ends without requiring balance reporting. [LiteLLM's budget errors](https://docs.litellm.ai/docs/proxy/budget_exceeded_errors) illustrate identifying the exhausted budget. Casai keeps private identifiers and balances out of the default response.

The [probe](#reproduction) injected a simulated quota error blocking one request and 100 credits during generation, stream setup and the first stream part. Both SDK versions preserved the required credit amount without a further attempt, including after a prior retryable failure. Generation rejects. For streaming, `onError` and `fullStream` carried the same failure. After an earlier retry, the SDK can preserve the error in `RetryError.lastError`. A separate check through Casai's current `LLMAgent` and `LLMAgent.asStream` confirmed these paths on the installed stack. [Native voice setup](browser-model-access-review.md#native-voice-refusals) discarded the quota error body. The browser relay fixture distinguished a quota frame from denied access after upgrade. The named handler and public quota error still need integration tests.

A local projection of one and two blocked rules reproduced the JSON example, kept rule order, omitted an unset label and excluded private keys and hold IDs. Empty, duplicate or unknown IDs failed. At implementation, verify the store's atomic result and public error together across concurrent requests. Check policy revocation, redaction, request deduplication and opaque transport failures separately.

### Token details and missing values

The [SDK](https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-text) exposes input and output breakdowns. In the probe, the Anthropic stream yielded 5 input tokens including 2 cache reads, 1 cache write and 2 uncached tokens. The OpenAI result's 5 input and 3 output included 2 cached and 1 reasoning token. The total is 8 in both cases. Treat details as subsets, as in [Pydantic AI usage](https://pydantic.dev/docs/ai/api/pydantic-ai/usage/).

With OpenAI Chat, omitting cache reads and reasoning gave the same normalized fields as explicit zeros, including 5 uncached input and 3 text output tokens. Supplying only `{ total_tokens: 8 }` yielded **zero for both primary counts** on both stacks in generation and streaming. The fixture preserved the verified eight, left the split and split-priced credits missing and computed 16 credits at two per total token. An output-only receipt of three tokens yielded six credits at two per output token. Total-token pricing still lacked a count. With five input and three output tokens and no total, the fixture computed eight.

**December 27 · Contradictory counts.** Five input and three output tokens with a reported total of zero previously gave zero credits at two per total token or 17 at the split rates. Both SDK stacks passed that receipt through. The probe now withholds conflicting counts and dependent credits while preserving one request and its fixed price. It also checks a nonzero total with two zero parts and a total smaller than the only known part.

Verify field presence for [totals and details](model-usage-and-limits-plan.md#usage-observations) per adapter version. Do not copy raw usage into observations. Repeat against middleware and gateways that may omit that evidence.

### Weighted credits

**December 23, 2026 · Recommendation.** Keep the [credit calculation](model-usage-and-limits-plan.md#weighted-credits) internal. A public `calculateCredits` helper could process saved observations, but a credit cap also needs the rates before dispatch. Putting them in the trusted model registration lets reporting and enforcement use one calculation and the same rate snapshot. Both job wrappers can reuse that registration. The app still chooses rates and owns any saved evidence.

**One name per metric.** Key both `event.measurements` and `limits` by metric. This removes a search through an array for a single count and lets several caps share an owner and period. Expand the rule into separate holds inside one transaction. Keep a list for `onBalance` and `error.blocked` because two periods can have the same metric. Each entry identifies which balance it describes.

**Offline SDK checks.** The [consumption probe](#consumption-callback) ran on both stacks with and without a simulated allowance. A fixed `requests: 5` rate gave five credits per attempt even with zero or missing tokens or provider failure. A denial had no attempt. At input and output rates of 1 and 4, five input and three output tokens gave 17 credits. Missing usage preserved the request and left the weighted total missing. Reported zeros gave zero. A separate prototype gave identical results before and after a JSON round trip.

**Two-connection check.** Use two SQLite connections to a temporary database. Simulate an atomic reservation with `BEGIN IMMEDIATE`, check all applicable balances, and update them only if every quantity fits. This exercise used controlled interleavings, local rates and assumed bounds. It did not contact a provider or run the proposed public API.

| Scenario | Observed result |
| --- | --- |
| Caps of 100 requests, 50,000 tokens and 5,000 credits. Require 1, 1,500 and 3,000 respectively. Set every nonempty subset of the balances one unit short in turn. | All seven refusals identified exactly the insufficient metrics and left all balances unchanged. |
| Admit that call with full allowances, settle the request and withhold the other receipts. Then confirm 1,120 tokens and 1,480 credits. | Both holds survived request settlement. The final balances had 99 requests, 48,880 tokens and 3,520 credits available. |
| Two models consume 5 and 1 credits from an allowance of 6. Cancel the first before dispatch. | The next request was refused while both holds were active. Cancellation restored 5 and a new attempt used them. |
| Reserve 3,000 of 3,200 credits, then attempt an output-only call requiring 240. Change the first model's output rate from 4 to 9 before settlement. | The second call was refused. The first settled at the original 1,480. A fresh call then consumed 240, leaving 1,480. |
| Supply input and output in separate receipts. Later supply a trusted reconciled result and replay it. | Neither fragment alone released the hold. The complete result settled once and restored 1,520 credits. |

**At implementation.** Repeat with both job wrappers, the named backend and the real store. Cover immutable rate snapshots, rate changes before admission, caller cancellation, reported zeros, estimated amounts, unknown rates and integer overflow. Verify the same metric on its own and alongside other caps. Run the [provider gates](browser-model-access-review.md#before-shipping) before supporting token-based hard limits.

## Contract review of 4702e44

**December 21, 2026 · Recommendations for the proposal.** Keep model-level `withQuotas` and give each model attempt one admission owner. The [browser review](browser-model-access-review.md#contract-review-of-4702e44) identifies places where the SDK, the application and the provider observe different outcomes. The period check below uses a minimal SQLite counter. Neither that check nor the earlier prototype implements the proposed store.

### High priority

1. **Separate a final balance from a complete usage record.** Follow the [100-request example](model-usage-and-limits-plan.md#server-setup). Reserve one request and settle it at dispatch. Every hold is final before a provider ID or usage arrives. The proposed [store](model-usage-and-limits-plan.md#store-contract) accepts only a hold ID and an amount at settlement. No operation records a later receipt, missing coverage or a WebRTC session binding. A crash after returning the SDP answer can leave the next worker unable to find the call. Keep the count final. Give observations their own idempotent write keyed by attempt and evidence ID, or explicitly assign them to an application-owned record with a defined handoff. Persist the session ID, owner and attempt before returning the answer. Test a restart, a repeated final event, a missing receipt and a report that corrects the charge without reopening the request count.

2. **Make the store check the admission period and policy atomically.** Compute `dayFor(user)` just before midnight, hold the asynchronous rules lookup and admit another request just after midnight. Then release the old lookup. Without a transaction-time period check a one-per-day account can get two new admissions on the second day. A delayed worker can also present yesterday's higher limit. Specify a trusted admission clock, period containment and a policy revision or equivalent store-owned check. On stale policy stop before dispatch. A fresh admission must recompute all applicable rules together. Keep already admitted work in its original periods. In a single-connection in-memory SQLite check, replay a delayed rule one millisecond after a current admission. Repeat with a stale limit of two after a downgrade to one. Trusting the supplied rules admitted both requests in both cases. Checking the injected clock, revision and limit inside the write transaction returned `admitted → stale → denied` after refreshing the stale rule. Repeat across workers with real store time and a changed billing zone before accepting the store.

3. **Supply a stable binding for tickets and charge attribution.** In a local OpenAI mock, two different account configurations and a wrapped model all exposed `v4`, `openai.chat` and `gpt-4o-mini`. The wrapper changed an output cap from 10 to 50. A provider label and ID cannot establish which account, middleware or cap is in effect. The [ticket contract](browser-model-access-plan.md#websocket-relays) requires the same target, issuer and policy across workers. No registration field or resolver supplies that identity. Allow a trusted opaque binding and revision for routes needing those guarantees. Require the application to change the revision when the underlying account or policy changes. Recheck it at redemption. Keep simple registrations for ordinary named calls. A binding identifies a configuration. Hard spend limits still need evidence of the effective bound.

### Medium priority

- **Define what consumes each count.** The [rules](model-usage-and-limits-plan.md#rules-and-periods) refer to admitted requests, the store example settles at dispatch, and a pre-dispatch cancellation can release a hold. Prefer counting a request at entry into the registered model. Cancelling while awaiting admission costs zero if dispatch is provably impossible. A cache hit, a synchronous model failure and a separately retried model invocation each cost one attempt. For `sessionStarts` and `grants`, distinguish confirmed creation, confirmed non-creation and ambiguous failure. Keep uncertain capacity reserved. Define how to recover a slot independently of a fixed calendar period.
- **Keep job authorization current.** The [job wrapper](model-usage-and-limits-plan.md#direct-server-calls) captures `job.owner`. A fixed rule array cannot observe a revoked entitlement between two tool-loop steps. Document when the job has durable authority and when a per-attempt `rules` callback must reload current access by stable identity and refuse. Test revocation in a tool before the next model step.
- **Check the retry owner after dispatch.** With a mock Chat endpoint returning 307, a provider Fetch hook using `redirect: 'error'` prevented forwarding. AI SDK 7.0.183 classified the failure as retryable. `LLMAgent` made one original POST with `maxRetries: 0` and two with `maxRetries: 1`. Show zero retries on a server job for which a duplicate is unacceptable. On the named route turn ambiguous dispatch into a non-retryable error before it reaches the browser. A second reservation alone cannot make a replay safe.

### Simplest first milestone

Ship fixed-period `requests` and fixed credits per attempt across the browser and a server job, with an optional consumption callback that also works on its own. Use namespaced keys and record each balance's metric, unit, period, policy revision and amount. Run the one-remaining-request race through the actual handler and job wrapper. Add `sessionStarts` with the WebRTC binding and recovery tests. Keep concurrency, per-grant rules and any hard token or price guarantee behind separate acceptance checks. This preserves a shared store without making a basic text integration implement session control or a billing system.

## What to build

1. **One server admission path.** Use [the same rules and store](model-usage-and-limits-plan.md#server-setup) for browser endpoints, jobs and sessions. The local browser quota experiment could avoid a request but could never enforce the shared budget. Keep it out of the initial API.
2. **Consumption per dispatched attempt.** Observe provider usage at the most reliable available point. Report known quantities and gaps to the application. An account can have a known request count, a partial token total and unknown spend on the same run.
3. **Small integrations for missing facts.** Use the AI SDK for inference and normalization. Add code for a protocol or billing product when Casai needs a particular restriction, receipt or recovery operation. Keep model limits and rates in versioned data where possible. Expose support per operation and route.
4. **Two separate totals.** The application may sell three sessions, 100 requests or a fixed number of credits per job. Those can be exact even when supplier costs vary. Show supplier usage separately. When selling actual provider usage, offer only routes with adequate attribution and a policy for missing charges.

| Question | Reliable answer |
| --- | --- |
| How much work consumed an allowance? | Count dispatched model attempts, issued grants and confirmed session starts in their own units. |
| What did it consume? | Report the quantity, unit, source and coverage. For example, **8 known tokens across 2 steps, 1 step missing usage**. Keep text, audio, images, characters, seconds and provider credits distinct. |
| What did it cost? | Prefer a matched provider or gateway charge. Otherwise show a priced estimate with the model, tariff and date. Reconcile against billing reports when available. |
| May we start the next call? | Check every mandatory rule atomically against settled amounts and outstanding reservations. If no permitted route can bound the next call, decline it. |

**Choose the clock for each measure.** Daily and monthly allowances use the application's calendar. A rolling last-minute limit needs timestamps or time buckets in the shared store. Concurrency counts active work across resets. Provider rate limits may count tokens differently and can reject an otherwise authorized request.

### Where to measure

The [proposed job wrappers](model-usage-and-limits-plan.md#direct-server-calls) can use [SDK middleware](https://ai-sdk.dev/docs/ai-sdk-core/middleware) to count `doGenerate` and `doStream` calls and observe the normalized result. This avoids reproducing each provider's HTTP, SSE and WebSocket formats in a general-purpose quota hook. The [retry and nested-call checks](#what-the-sdk-actually-reported) show why the guarantee stops at the wrapped model.

A transport can inspect effective HTTP submissions or socket connections. Use it where a reviewed hard limit requires that evidence. A middleware override, gateway or hidden retry can change final settings and costs. Choose one admission owner and link any additional observations to that attempt. A count of model calls cannot establish a count of provider requests or a complete bill.

| Browser path | Recommended handling |
| --- | --- |
| `models.languageModel('writer')` or `models.chat('writer')` | The server invokes the registered model. Read usage from its normalized result or stream before returning approved parts to the browser. See the [comparison below](#a-shared-path-for-browser-text). |
| `models.speechModel('narrator')` | Resolve the [actual route](browser-model-access-plan.md#how-casai-chooses-a-route) before admission. A complete file can yield server-side usage. For a live connection apply the appropriate relay or credential rules below. |
| Relayed WebSocket | Reserve once per relay operation, including when a separate ticket is redeemed. For suitable realtime models, reuse the SDK's per-connection event parser on **provider-to-server** messages. Control messages and automatic turn creation separately. Other speech protocols may need their own decoder. |
| Server-created WebRTC | Admit the offer. For managed sessions, persist the provider session ID and verified owner before returning the answer. Media can flow directly. Use a trusted side connection, signed provider event or lookup if available. Setup alone supplies no duration or token count. |
| Direct temporary credential | Charge issuance against a grant allowance. For stronger rules, cover every permitted session, model, tool, update, reconnect and overlap with earlier grants. A one-use application relay ticket authorizes one upgrade only. |
| User's own key used entirely in the browser | Offer local statistics and warnings. An application server cannot enforce a budget on traffic that bypasses it. |

### A shared path for browser text

The [revised proposal](browser-model-access-plan.md#browser) starts with a thin implementation of the SDK's [language model interface](https://github.com/vercel/ai/blob/ai@7.1.15/packages/provider/src/language-model/v4/language-model-v4.ts). The browser still runs `LLMAgent`, scripts, tool execution and streaming UI. Only a prepared model call crosses the boundary. The backend resolves a permitted name, validates the request, reserves capacity, invokes the registered AI SDK model once and reads its normalized result or `finish` part. The browser receives deltas immediately.

The [offline probe](#reproduction) exercised this approach with three adapters and a text-only JSON boundary. It needed one observer and no provider-specific response parser in Casai. A [Chrome trial](#browser-trial) then kept the same browser agent across all three adapters.

**Why use named models only?** Server execution preserves the registered model's middleware and gives the backend a shared observation point for normalized usage. [Native forwarding](browser-model-access-review.md#native-forwarding-experiments) left normalization in the browser. Trusted usage would require parsing each provider's responses again or obtaining an independent receipt. The named protocol still needs versioned results, and direct media still needs separate evidence.

Limit the first trial to text. Validate allowed options, prompts, tool definitions and provider-hosted features. Never deserialize executable tools or accept arbitrary destinations, secrets or headers. Handle protocol versions, media references, errors, cancellation, backpressure and request IDs explicitly. A single pass over the stream should observe usage without buffering the answer or draining an abandoned response. Direct access to such an endpoint still grants an authorized user access to the permitted model.

### Routing and billing

- **A changed alias** selects a new target for later calls. Pin the actual model, route, payer, units and rate version on each admitted attempt. Recheck provider-specific overrides. In a [local test](browser-model-access-review.md#quotas-across-sessions), `maxOutputTokens: 512` became `max_completion_tokens: 768`. Inspect choices, batch size, hosted tools, server-side state and automatic follow-ups as well.
- **A retry or fallback controlled by Casai** needs a new reservation before dispatch. A timeout after dispatch can leave the first charge outstanding. Give the new attempt its own ID, linked to the same operation. Disable or account for nested retries.
- **A gateway can make hidden attempts.** If only one route can charge, reserve the maximum across eligible routes. If several may charge, reserve the maximum combined cost of an allowed sequence. For example, a 4-credit primary and a 7-credit fallback require 7 credits if billing is exclusive and up to 11 if both can charge once. With 8 left, the latter route is unsafe. Restrict the route or refuse it if the maximum is unknown.
- **A grant can cross midnight.** Three grants issued yesterday and three today can permit six starts today. Align opening windows with the period, account for outstanding grants, or enforce actual starts at redemption. Expiry of the opening window alone cannot free a concurrency slot for an active session.

Keep an internal attempt ID even before the provider assigns an ID. Bind the authenticated account, operation, rule windows and reservation before sending. Store provider IDs on receipt, scoped to the issuer and account. Deduplicate by charge or event identity. Apply increments once, replace cumulative snapshots, and let corrections revise earlier entries. A replayed grant request, retransmitted receipt and deliberate new model call need different treatment. A retry of a local database transaction must never repeat a provider call.

After a crash or lost stream, keep the uncertain amount reserved. Seek a trusted final receipt. If it never arrives, a conservative policy can consume the reserved maximum for **allowance** purposes while leaving the supplier charge unknown. Never invoice a user for a guessed actual charge. Keep unresolved work visible for review. A strict monetary ceiling also needs reliable upper prices for every charge, including minimums, rounding and surcharges. Use exact decimal or scaled integer accounting with explicit currency.

Use the [reconciliation example](browser-model-access-review.md#reconciling-usage) when importing totals. The last reported balance plus an estimate is useful for forecasting only when their coverage is disjoint. A delayed key total cannot safely release a reservation or attribute a shared bill to one user.

### Remote model transport

The [usage probe](#reproduction) exercised real `createGateway` clients against local responses on both stacks. The installed `@ai-sdk/gateway` posts V4 call options as JSON to `/language-model`. The headers `ai-language-model-specification-version`, `ai-language-model-id` and `ai-language-model-streaming` select version 4, the target and streaming mode. The probe recovered text and a `Date` from server-sent events. A stream ending after `text-end` without `finish` closed normally.

The client's source also rewrites file parts with `Buffer.from`, accepts caller headers, parses permissive response shapes and maps failures to Gateway errors. [Named calls](browser-model-access-plan.md#what-crosses-the-network) can reuse the normalized shapes and SDK parsers while retaining application authentication, bounded validation, public IDs and retry rules. Providing a hosted Gateway account is a separate integration.

| `@ai-sdk/provider-utils` check | Observation on both stacks |
| --- | --- |
| `parseJsonEventStream` with a strict schema | Valid data passed. An unknown key produced an unsuccessful parse. `[DONE]` yielded no part. A terminal SDK event must be checked separately. |
| `maxEventSize: 64` | An unfinished oversized event failed. The same event completed in one chunk passed with more than 100 characters. Limit complete events independently before parsing. |
| `experimental_parseSpeechStreamClientFrame` and `experimental_parseTranscriptionStreamClientFrame` | Recognized start and input completion, invalid speech deltas and unknown transcription frames. The speech parser discarded an extra start field. Validate the raw message first. |
| SDK stream part serializers and parsers | Timestamps round-tripped. Speech bytes and base64 both parsed as base64. The transcription finish part retained its text and segments. |

These are SDK checks. The [Chrome trial](#browser-trial) used newline-delimited JSON. The proposed HTTP and duplex transports still need end-to-end tests.

## What the SDK actually reported

**Reproduced locally with mocked provider traffic** using the installed AI SDK 7.0.183 and an isolated 7.1.15 installation. The same tests passed on both unless a version is identified. No paid calls or account data were used.

| Probe | Observation | Consequence |
| --- | --- | --- |
| `generateText` with one HTTP 429 then success | 2 fetches, 2 model middleware calls and 2 telemetry execution wrappers. One start callback, one end callback and one SDK step. Throwing from the start callback did not block dispatch. | Enforce in a mandatory call path. Counters at different layers measure different events. |
| One outer model call with SDK retries disabled. Inner middleware calls `doGenerate` twice. | 1 outer admission, 2 mock HTTP requests and only the last 8-token receipt in the result. | Count one wrapped attempt. Require evidence covering both calls for a hard provider limit. |
| Repeat the same call with an inner cache hit | 1 new outer admission, 0 new fetches, the same 8-token usage as the original result. | A cached result can repeat historical usage. Put a cache outside the wrapper to exempt hits from the model allowance. |
| Per-call telemetry disabled or replaced | Both paths bypassed the global execution wrapper. | Use [telemetry](https://ai-sdk.dev/docs/ai-sdk-core/telemetry) for diagnostics. A global subscriber cannot protect a shared budget. |
| Streaming provider error before output, one retry allowed | 7.0.183 surfaced the error after one attempt. 7.1.15 retried and returned text. The `wrapStream` count matched attempts on both versions. | Recheck attempts on upgrade, even with unchanged SDK options. |
| Ambiguous dispatch, `APICallError` with `statusCode: 502` and `isRetryable: false` | Throw during setup or return an error as the first stream part. Both versions surfaced the error with one attempt in each case. | The named client must classify loss locally because it may never receive a status. Retain unresolved holds. |
| Duplicate request (409), unconfirmed rate limit (429) or uncertain claim (503), explicit `isRetryable: false` | With two retries allowed, both SDK versions made one attempt for generation, stream setup failure and an error in the first stream part. Each stream exposed one error. | A [repeated HTTP delivery](browser-model-access-review.md#request-id-checks) must stop before reservation. A fresh SDK attempt would have a different request ID and its own admission. |
| Two-step tool loop | Step totals were `undefined` and 8. The SDK showed 8 overall. In a separate response 5 input tokens included 2 cached tokens and 3 output tokens included 1 reasoning token. | Track completeness per step. Count 8 once. Adding the details would give 11. |
| Stream with and without a usage event | Both returned the same text and stopped normally. Totals were 8 and `undefined`. In 7.1.15, recording each result twice with `tokenUsage()` yielded 16 and 0 respectively. | A normal finish can lack a receipt. The [helper](https://github.com/vercel/ai/blob/ai@7.1.15/packages/ai/src/messages/token-usage.ts#L119-L148) accumulates observations and fills missing counts with zero. |
| `embedMany` with two one-item batches | One reported 3 tokens, the other omitted usage. The result was `NaN`. | Keep batch observations. Reject nonfinite counts before storing or pricing them. |
| File transcription and speech | Mock OpenAI transcription exposed 7 seconds and raw usage in the telemetry end event. ElevenLabs returned `character-cost` in the headers. Neither public result had `.usage`. | Read the appropriate layer and unit. Audio duration, input characters and billable credits may differ. |
| Server SDK text trial | OpenAI, Anthropic and Google each delivered text while the final event was withheld. The same observer saw 5 input and 3 output tokens in each final part. | One normalized text path is feasible. This tested adapters and serialization in process, without HTTP deployment or real billing. |
| Realtime event parsing | OpenAI exposed reply tokens and separate transcription seconds. Live retained the activity split in raw data. Google associated usage with a turn only when completion shared the frame. | Keep session, turn and transcription records distinct. Never sum unassociated [realtime snapshots](https://github.com/vercel/ai/blob/ai@7.1.15/packages/provider/src/realtime-model/v4/realtime-model-v4-usage.ts). |
| Credential requests | Google sent `uses: 0`. Gateway sent the model and expiry only, even when the supplied session options included user and quota IDs. | Verify the issued grant's restrictions separately from later session settings. |

### Browser trial

**Chrome 158, Node 24.14.1, Casai source and AI SDK 7.0.183.** A local development fixture used real HTTP with mock provider responses. An unchanged `LLMAgent` sent a prepared prompt to the server. The server ran the chosen SDK adapter and forwarded normalized parts as newline-delimited JSON. An in-memory counter controlled admissions. This was a feasibility check of a separate model interface, outside the current `viaBackend()` transport prototype.

1. Hold back the provider's final event until Chrome reads text. Repeat with OpenAI, Anthropic and Google behind the same browser model. All three delivered early text. The server recorded 8 tokens each time and rejected another request when no allowance remained.
2. Abort after dispatch, first before any text and then after the first delta. Both disconnected the upstream mock and retained an unresolved attempt. A third stream finished normally without usage and also stayed unresolved.
3. Allow two calls. A browser tool ran once between them, its result reached the second call and the server recorded 16 tokens. With only one admission left, the browser tool still ran and the follow-up received HTTP 403. **Authorize consequential tools independently.** If a workflow requires capacity for a following step, reserve it before the tool changes anything.

Six of the nine admitted attempts produced usage reports. The other three remained unresolved. The trial did not implement production authorization, storage, other media or a stable wire protocol.

### What to aggregate

- **Text, structured output and agents.** Use the individual attempts and step usage for attribution. The [text aggregate](https://github.com/vercel/ai/blob/ai@7.1.15/packages/ai/src/types/usage.ts) and the steps describe overlapping work. A model call triggered by a tool is separate. Provider-hosted tools may add charges outside the model's token count. A refusal or invalid structured output can still consume resources.
- **Embeddings, images, decisions, extraction and reranking.** Capture the number of inputs, batches and outputs separately from provider usage. Price by the actual contract, which can depend on size, quality, tokens or units processed. Optional usage and refusal paths require operation-specific tests. No common cost field covers these operations.
- **Speech, translation and video.** Streaming speech and translation have their own optional usage fields. Measure forwarded bytes independently of provider-reported seconds or characters. Track long-running jobs by job ID until terminal status. Polling or downloading a completed job does not create another generation. Check for separately billed storage and delivery.
- **Repeated totals.** Keep per-attempt usage distinct from overlapping step and workflow totals. Reading a second result view cannot create another charge. Keep workflow grouping in the [telemetry proposal](future.md).

## Where provider support pays off

Use [account reports](browser-model-access-review.md#provider-usage-reports) for reconciliation. These additions are worthwhile only for applications using the corresponding product.

| Product | Useful extra work | Remaining limit |
| --- | --- | --- |
| OpenAI text | [Count prepared Responses input](https://developers.openai.com/api/reference/resources/responses/subresources/input_tokens/methods/count) when useful. Capture request and response IDs. Recover [retrievable responses](https://developers.openai.com/api/reference/resources/responses/methods/retrieve) when storage policy permits. Inspect separate hosted tool usage. | Chat Completions can [lose the usage chunk](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create) on interruption. Do not enable storage merely to recover billing data. [Monthly limits on eligible keys, projects and organizations](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform) can lag. |
| OpenAI voice | Prefer [server-created WebRTC](browser-model-access-review.md#webrtc-with-direct-media) for controlled starts. A trusted [Live sideband](https://developers.openai.com/api/docs/guides/voice-server-controls) can receive usage and request closure. Price startup, active and standby time correctly. On Realtime, distinguish reply usage from [input transcription](https://developers.openai.com/api/docs/guides/voice-latency-cost?voice-api=realtime). | [Realtime client secrets](https://developers.openai.com/api/reference/resources/realtime/subresources/client_secrets/methods/create) can open several sessions, which can outlive the secret. Live sideband receives audio copies. A delayed stop is a soft deadline. |
| Anthropic | [Count tokens](https://platform.claude.com/docs/en/build-with-claude/token-counting) for planning. Merge initial usage with [cumulative streaming updates](https://platform.claude.com/docs/en/build-with-claude/streaming), preserving cache writes, reads and tool usage. | Counting is an estimate. [Workspace caps](https://platform.claude.com/docs/en/manage-claude/workspaces#workspace-limits) apply to a workspace. The [Enterprise Spend Limits API](https://platform.claude.com/docs/en/manage-claude/spend-limits-api) targets members of an Enterprise organization. |
| Gemini | Use [native input counting](https://aistudio.google.com/docs/tokens) for estimates. For restricted Live grants use [Google's issuer](https://aistudio.google.com/docs/live-api/ephemeral-tokens) with explicit `uses: 1`, opening and expiry windows, model and locked settings. | The [AI SDK adapter](https://github.com/vercel/ai/blob/@ai-sdk/google@4.0.146/packages/google/src/realtime/google-realtime-model.ts#L93-L125) requests unlimited starts during the opening window and sets expiry 30 minutes beyond it. [Resumption is distinct from a new use](https://googleapis.github.io/js-genai/release_docs/interfaces/types.CreateAuthTokenConfig.html#uses). Neither grant supplies a total token budget. |
| ElevenLabs | Read [HTTP character cost and request ID](https://elevenlabs.io/docs/api-reference/introduction/). [Single-use tokens](https://elevenlabs.io/docs/api-reference/tokens/create) can limit realtime Scribe session duration with `max_session_duration_seconds`. | The duration setting is specific to Scribe. Streaming TTS needs a separate control for the amount of text accepted. |
| Other providers | Adopt the same checks as needed. [Bedrock CountTokens](https://docs.aws.amazon.com/bedrock/latest/userguide/count-tokens.html) depends on model and endpoint. [Deepgram request lookup](https://developers.deepgram.com/reference/manage/requests/get) can help if the server has a trusted request ID. | A [Deepgram token](https://developers.deepgram.com/guides/fundamentals/token-based-authentication) need only be valid when the socket opens. Key expiry cannot stand in for a session timer. |

Use an optional server-side vendor client for supported issuance, control, lookup or reporting APIs. A small authenticated HTTP request can be sufficient. Keep administration credentials separate from inference keys. Check retry defaults, including the [OpenAI Node client's own retries](https://github.com/openai/openai-node/blob/main/docs/configuration.md). Never mint a second grant on an ambiguous failure without accounting for the possible first grant.

### How to get prices

**Start with an optional price import.** Vercel publishes [model and provider endpoint prices](https://vercel.com/docs/ai-gateway/sdks-and-apis/rest-api) without requiring an account or routing inference through the Gateway. For Gateway estimates, match the actual model, serving provider, region, tier and effective date. For direct traffic, prefer the application's contracted rates. A public list price can be a clearly labelled fallback estimate. [Models.dev](https://github.com/anomalyco/models.dev) is a community source for additional models.

**Live catalogue check, December 20.** An unauthenticated read of [`GET /v1/models`](https://ai-gateway.vercel.sh/v1/models) returned 549 entries. All 324 language models had base input and output prices. Of these, 181 had other pricing fields beyond base and cache token rates, excluding the provider variation flag. Another count found 48 models with provider-dependent pricing. These groups overlap.

- The 14 realtime entries included seven with session-duration rates and seven with audio token rates. The catalogue also included speech priced per character and transcription priced per second. Avoid counting a generic price and a more specific price for the same unit twice.
- Fourteen entries had no listed prices, including `elevenlabs/scribe-v2-realtime`. Missing rates must remain unknown. Both SDK versions exposed only base and cache rates in a mock `getAvailableModels()` result that also contained audio and search rates. Use the full REST data for richer estimates.

To repeat the count, group `data` by `type` and inspect the keys of each `pricing` object. For the 181 figure, count language entries with any key outside `input`, `output`, `input_cache_read`, `input_cache_write` and `varies_by_provider`. Validate units before using a new field. Persist a dated price snapshot with priced work and refresh it in the background. A new rate in a public catalogue must never silently change a settled amount or authorize an unbounded call.

### Would a gateway solve this?

A gateway can replace many price integrations if the application already routes all relevant calls through it. It cannot account for direct calls elsewhere. A gateway credential handed to the browser also needs enforceable scope.

- **Vercel AI Gateway.** Set the user and tags on the server. Capture the [generation ID and routing attempts](https://vercel.com/docs/ai-gateway/observability-and-spend/usage). [`gateway.cost`](https://vercel.com/docs/ai-gateway/models-and-providers/provider-filtering-and-ordering) can omit surcharges. Reconcile with [`total_cost`](https://vercel.com/docs/ai-gateway/sdks-and-apis/rest-api) after ingestion. For your own provider key, the upstream list price is an estimate of a separate bill. [Fallback to Vercel keys](https://vercel.com/docs/ai-gateway/pricing) can change who charges you. Restrict eligible providers with `only` when necessary. Ordering is a preference.
- **Limits of Gateway controls.** [Budgets](https://vercel.com/docs/ai-gateway/observability-and-spend/budgets) are soft, scoped to Vercel entities and generally exclude charges against your own provider key. Do not assume that an application user tag creates a budget. The [SDK's realtime issuer](https://github.com/vercel/ai/blob/@ai-sdk/gateway@4.0.176/packages/gateway/src/gateway-realtime-model.ts#L61-L78) leaves session configuration for later. [Issue #25782](https://github.com/vercel/ai/issues/25782) reports missing billing references for four streaming transcription models. We did not reproduce that live.
- **Alternatives.** [OpenRouter](https://openrouter.ai/blog/tutorials/llm-cost-per-customer/) documents per-response charges, a [generation lookup](https://openrouter.ai/docs/api/api-reference/generations/get-generation) and key-level limits. Its own tests found lag in key totals. [LiteLLM](browser-model-access-review.md#litellm-implementation) offers shared budget windows and reservations for proxied traffic. Check whether unpriced work can pass. Keep either integration optional.

## What to wait for

The [roadmap](plan.md#design-status) targets the first public AI SDK 8 beta. March or April 2027 is a planning estimate. [Vercel's release schedule](https://vercel.com/blog/ai-sdk-7-1) places the next stable major in June 2027. No beta date was announced as of December 21, 2026. The [npm publication history](https://registry.npmjs.org/ai) shows the first [AI SDK 7 beta](https://github.com/vercel/ai/blob/ai@7.0.0-beta.0/packages/ai/package.json) on March 5, 2026, 112 days before the [June 25 stable release](https://vercel.com/blog/ai-sdk-7).

Check the actual version before installing. On December 21, `ai@beta` still pointed to `7.0.0-beta.187`. When an `8.0.0-beta.*` build appears, pin it and compatible provider packages in an isolated installation. Rerun the [comparison](#reproduction) against the stable stack, then check again at stable release. Treat issues and unmerged changes as possibilities. No published commitment to universal billing, credential revocation or hard cross-provider limits was found.

| Upstream work | Impact on Casai |
| --- | --- |
| **Shipped** in [7.1.3 and 7.1.5](https://github.com/vercel/ai/blob/ai@7.1.15/packages/ai/CHANGELOG.md) | `tokenUsage()` helps display known usage. Early stream retries make dispatch-level checks more important. Neither removes the need for trusted reservations. |
| **Tracked** [provider-aware input counting #19376](https://github.com/vercel/ai/issues/19376), [confirmed by a maintainer](https://github.com/vercel/ai/pull/12176#issuecomment-5736956620) | Defer building a general tokenizer registry. Prefer counting the complete prepared input including tools and media. Reuse a future SDK hook where available. Counts can differ from billed usage. |
| **Open** [provisional usage #21792](https://github.com/vercel/ai/pull/21792), [completed steps on abort #21778](https://github.com/vercel/ai/pull/21778), [partial step #25279](https://github.com/vercel/ai/issues/25279) | Better partial results could reduce unknowns. A provider that never delivered final usage still leaves an unresolved charge. |
| **Open** [raw usage #21780](https://github.com/vercel/ai/pull/21780), [transcription #23542](https://github.com/vercel/ai/pull/23542), [decision refusals #25621](https://github.com/vercel/ai/pull/25621) | Remove extraction code after verifying the replacement against the actual adapters. The earlier [proposal to flag incomplete totals](https://github.com/vercel/ai/pull/23034) closed without merging. |
| **Proposed** [retry controls #25721](https://github.com/vercel/ai/pull/25721), [Gateway token binding #16284](https://github.com/vercel/ai/pull/16284), [typed provider options for v8 #26157](https://github.com/vercel/ai/issues/26157) | Revisit route selection, attribution and configuration validation. Server policy must still validate untrusted requests and cover any hidden attempts. |

**Proceed with admission, reporting coverage and reconciliation independently of the SDK roadmap.** Import prices where useful. Proceed with [named text calls](browser-model-access-plan.md#implementation-order) first. Defer a general remote interface for every model type, a price catalogue and custom tokenizers. A [maintainer's earlier pricing rationale](https://github.com/vercel/ai/issues/3932#issuecomment-2514160933) also explains why rates should be versioned outside SDK releases.

## Reproduction

Run the [manual probe](../tests/fixtures/model-usage-probe.mjs) from the repository root in a fresh Node process. It supplies all responses locally and checks the observed behavior. Revisit any changed assertion before adopting a new version.

| Stack | `ai` | `@ai-sdk/openai` | `anthropic` | `google` | `elevenlabs` | `gateway` | `provider-utils` | `zod` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Casai | 7.0.183 | 4.0.125 | 4.0.110 | 4.0.128 | 3.0.90 | 4.0.156 | 5.0.85 | 4.6.5 |
| Isolated comparison | 7.1.15 | 4.0.141 | 4.0.125 | 4.0.146 | 3.0.101 | 4.0.176 | 5.0.96 | 4.6.7 |

Adapter packages and `provider-utils` use the `@ai-sdk/` scope. With Node 24.14.1, run `node tests/fixtures/model-usage-probe.mjs`. To compare, install the second row under an isolated prefix and pass its directory as the sole argument. Production dependencies and the lockfile are unchanged.

The separate [browser trial](#browser-trial) used local files under `.cache/model-routing`, excluded from Git. With those files present, set `CASAI_RECORDER_BROWSER=chrome` and run `node --import tsx/esm --conditions=casai-source .cache/model-routing/rpc-usage-final.mjs`. The versioned probe needs no browser.

**At implementation.** Repeat the [consumption](#consumption-callback) and [balance checks](#quota-balance-callback) with the real named HTTP handler, `withUsage` and `withQuotas`. Run with reporting alone, limits alone and both. Verify identity isolation, partial stream cleanup, late observations, callback failure and valid results under cancellation. A failing observer must never retry provider work or change a balance. Return balances in the same transaction. Verify no callback for replayed writes or unknown outcomes, no unhandled rejections and correct display after delayed notifications. Race two workers for the last request. Test the store's trusted clock and revision, lost acknowledgements and delayed reservations. Verify starts-only WebRTC and managed sessions independently. A failed ownership write cannot deliver an SDP answer. Repeat the [combined checks](#statistics-and-limits-together), including application-owned persistence, after a restart.

**Before adoption.** Retest the chosen SDK versions. Exercise the proposed job wrappers with cache hits, SDK and hidden retries, cancellation and missing receipts. Race delayed reservations against cancellation in the real store. Verify active and unresolved holds separately and deduplicate corrections by report revision. Before enabling named text, port the Chrome cases to integration tests and verify backpressure, bounded memory, malformed input, cancellation races and authorization. For each advertised hard cap, run the [shared-store and live-provider gates](browser-model-access-review.md#before-shipping) with an authorized test account. Include competing grant redemptions, resumption, model switching, lost receipts, provider-side charges and invoice reconciliation. Local fixtures establish SDK and routing behavior only.
