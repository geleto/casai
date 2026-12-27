# Model usage and limits

**Proposal · Updated December 27, 2026.** [Roadmap](plan.md#phase-dependencies-and-implementation-order) · [SDK and provider findings](model-usage-and-limits-review.md) · [Shared-store experiments](browser-model-access-review.md#quotas-across-sessions)

**Report consumption, enforce limits or use both.** Supply [`onUsage`](#usage-observations) to see what each server-side attempt consumed. The application decides whether to save it. To enforce a shared allowance, give browser requests and server jobs the same rules and quota store. With one request left, only one may start. A [quota refusal](#quota-refusals) identifies the blocking limits on jobs and Casai transports. Use [`quotas.onBalance`](#quota-balances) to show how much each allowance has left.

**First milestone.** Support language generation and streaming with optional consumption reporting. Share fixed-period request counts and fixed credits per attempt with `{ store, rules }`. Reserve before dispatch, settle once and preserve unknown usage. Add `sessionStarts` alongside WebRTC setup. Verify grants, concurrency and [hard token or spend limits](#what-a-route-can-guarantee) separately.

## Server setup

Set `quotas` on [`modelBackend()`](browser-model-access-plan.md#per-user-models-and-aliases). Here each account gets 100 language model attempts (including streams) and three server-created WebRTC sessions a day. The app supplies [its own identity](browser-model-access-plan.md#application-identity-and-access-changes), a billing day and a store. Here the verified membership includes an `accountId`.

```ts
import { modelBackend } from 'casai/server';
import { openai } from '@ai-sdk/openai';
import { authenticate, dayFor, store } from './access.js';
import { voice } from './voice.js';

export const POST = modelBackend({
  authenticate,
  quotas: {
    store,
    rules(user, { operation }) {
      const key = user.accountId;
      const period = dayFor(user);
      if (operation === 'language' || operation === 'streamLanguage') {
        return [{ key, name: 'daily-writing', period, limits: { requests: 100 } }];
      }
      if (operation === 'webrtc') {
        return [{ key, period, limits: { sessionStarts: 3 } }];
      }
      throw new Error('No quota policy for this operation');
    },
  },
  models: {
    writer: openai.chat('gpt-4o-mini'),
    support: { backend: voice, webrtc: true },
  },
});
```

Use the [configured `VoiceAgentBackend`](browser-model-access-plan.md#controlling-a-call-without-relaying-audio) as `voice`. The handler calls its `.createWebRTCSession()` after admission, preserving server instructions and data channel permissions. The example refuses unclassified operations. Return `[]` only to exempt an operation intentionally from quotas. Dispatched calls can still report consumption.

Supply a fixed array of rules or a synchronous or asynchronous `rules(user, call)`. The handler passes the same verified identity and [validated call](browser-model-access-plan.md#operation-identifiers) as `authorize`. A failed lookup or unavailable store stops the call. Constructing a handle or setup URL consumes no quota. Enforce limits on the server even when callers skip the browser helper. `viaBackend()` takes no budget. `{ store, rules }` is sufficient for request or start counts. [Consumption, balance updates and managed sessions](#optional-usage-and-session-records) are independent opt-ins.

### Who shares an allowance

The application chooses the owner of each limit through the rule's `key`. Casai has no required identity fields. In the example, two devices signed in to the same account share one allowance. A new login, a change of server or a switch from `writer` to another alias cannot reset it.

**Reuse a key to share a balance.** The same key, metric and period share one balance across operations. A different `name` changes the public label only. For separate daily request allowances, use stable keys such as `JSON.stringify([accountId, 'writing'])` for 100 writing attempts and `JSON.stringify([accountId, 'transcription'])` for 20 transcriptions. Checking one call's rules cannot detect accidental key reuse on another call. Conflicting caps for the same balance must fail the current policy check.

| Intended allowance | Example rule key from trusted application data |
| --- | --- |
| Per member across devices | `member.billingMemberKey`, stable for that member in the intended tenant |
| Per organization across members and jobs | `member.accountId`, also used by the job owner in that account |
| Both limits | Return both rules with distinct key namespaces. Admit all of them together. |

Use a login reference only for a deliberately per-login rule. If the framework supplies just a login reference, resolve the owner before constructing a per-user or per-account rule. Refuse when the required owner cannot be established. Keep cookies, bearer tokens and raw session secrets out of keys, receipts and logs.

For example, after a laptop has used 60 requests and a phone has used 39, a background job and the phone can compete for the last request. The store admits one. This holds for round-robin routing, per-login affinity and per-user affinity alike. See the [two-worker check](model-usage-and-limits-review.md#multiple-logins-and-routing).

### Direct server calls

Wrap an SDK language model once for each trusted job identity. The application supplies `job`, [`onUsage`](#usage-observations) and, when enforcing limits, the same `budget` used by the browser backend. Choose one of these forms.

```ts
import { withUsage, withQuotas } from 'casai/server';
import { openai } from '@ai-sdk/openai';

const model = openai.chat('gpt-4o-mini');
const identity = job.owner;

const reported = withUsage(model, { identity, onUsage });
const limited = withQuotas(model, budget, { identity });
const both = withQuotas(model, budget, { identity, onUsage });
```

`withUsage` requires the callback and never contacts a quota store. `withQuotas` requires the budget and accepts the callback independently. Reuse a plain model or the backend's language registration, `{ model, kind?: 'language', binding?, creditsScale? }`. Follow the [same kind checks](browser-model-access-plan.md#operations-and-credentials). Keep the [binding](browser-model-access-plan.md#stable-model-bindings) and [credit rates](#weighted-credits) with the model and `identity` with the job.

Each `doGenerate` or `doStream` call gets its own attempt. Use `language` or `streamLanguage` and the supplied model's provider and ID. Jobs have no `requestedModel`.

A job may carry independent authority, or it may depend on the user's current permissions. Reporting alone grants no authority. For revocable jobs with quotas, reload current access by stable user and account ID in the asynchronous `rules` callback on each attempt. Throw on revocation or lookup failure. An empty rule list would exempt the work from quotas. A static rule or a captured `job.owner` snapshot cannot detect a change between agent steps.

**Count at the model boundary.** Use SDK language model middleware. When quotas apply, reserve before invoking the supplied model. Verify [what the adapter actually observed](#usage-observations) on each result or stream. Observe the stream in one pass with cancellation and backpressure intact. Preserve existing middleware and transport settings. Keep admission errors non-retryable when a quota is exhausted.

**What counts as one attempt?** The position of the wrapper determines what it can observe. Here the cache and any extra middleware are inside the wrapped model.

| One job asks for a reply | Model attempts | HTTP requests to the provider |
| --- | --- | --- |
| Ordinary generation | 1 | 1 |
| Direct SDK job retries a provider 429 once | 2 | 2 |
| Middleware serves a cached reply | 1 | 0 |
| Middleware makes two calls and returns the second reply | 1 | 2 |

The [named browser path](browser-model-access-plan.md#errors-and-retries) does not automatically retry a provider 429 after dispatch. The first attempt already counts.

The [offline checks](model-usage-and-limits-review.md#what-the-sdk-actually-reported) found the same visible token total for a cached result and two internal calls. Treat a result's usage as evidence about that result. For a quota on cache misses, place the cache outside `withQuotas` so a hit skips the wrapped model entirely. For jobs where replay is unsafe use `LLMAgent({ model: writer, maxRetries: 0 })` and check nested transports independently. Even a provider Fetch hook that rejects a redirect can surface a retryable SDK error. Another reservation cannot make duplicate work safe.

**Why wrap the model?** One wrapper works across SDK language providers and uses the same unit as the browser backend. The alternative, `createOpenAI(withQuotas(budget, { identity }))`, could stop a second HTTP submission inside the model. It needs provider-specific checks for URLs, payloads and streams. It still cannot see retries inside a remote gateway. Keep transport checks for specific guarantees that need them. Require proof of effective settings and a bound on all underlying charges before promising a hard spend limit.

**Use one accounting owner.** Mark the model returned by either wrapper internally. Reject wrapping an already marked model, or registering one on `modelBackend()`, with `ConfigError` before admission. Check both direct entries and `{ model }` at configuration or dynamic resolution. Apply ordinary SDK middleware first. An outer [SDK wrapper can hide the marker](model-usage-and-limits-review.md#consumption-callback). A denial by `authorize` costs no model attempt. A check inside the registered model, including [prompt middleware](browser-model-access-plan.md#where-middleware-runs), runs after entry and counts even when it prevents a provider call. A tool that starts independent work needs fresh admission. Start the job wrappers with V4 language models. Add other model and session interfaces only after verifying their start, result and cancellation paths.

## Rules and periods

**Use the same names for [measurements](#usage-observations) and limits.** Define the supported consumption metrics once. Each metric is a valid key in both `event.measurements` and `limits`. Each rule has `{ key, period: { start, end }, limits, name?, policyRevision? }`. Group limits for the same owner and period. For example, `limits: { requests: 100, credits: 5000 }` caps both. Add `tokens: 50000` to cap total tokens too. Omit a metric to leave it uncapped. Reporting works with any combination of limits or none.

The application derives a stable `key` from trusted context and supplies calendar boundaries in its billing time zone. Include the start and exclude the end. Use a short public `name` such as `daily-writing` to distinguish rules in a [refusal](#quota-refusals). Keep private identifiers in `key`. Renaming a rule never resets usage. Use separate rules for distinct allowances. Return all applicable rules together.

Validate the complete set before reserving. Require a nonempty `limits` object, nonnegative safe integer caps and finite dates in increasing order. Zero means no allowance. Reject unknown metrics, duplicate caps on the same balance and unsupported combinations. Keep `[]` as the explicit exemption. A metric can be reported on any route that can measure it. A hard limit also requires a [verified maximum and settlement evidence](#what-a-route-can-guarantee). Reject an unsupported limit before dispatch. Never silently drop it or turn it into an alert.

Seed each period's opening balance once in the shared store. All workers and sessions use the same settled and reserved amounts. Keep those records when a limit or alias target changes. Only split usage by model if the application chooses a model-specific key. For spend limits, keep the price and units used to admit each attempt so a later configuration change cannot reprice unfinished work.

| Metric | When it counts |
| --- | --- |
| `requests` | Count once on entry to the registered model's `doGenerate` or `doStream`, including a synchronous failure or cache hit inside the wrapper. A pre-dispatch refusal or cancellation costs zero. An SDK retry counts only when it enters the model. A gateway's internal requests are outside this count. |
| `tokens`, `inputTokens`, `outputTokens` and supported breakdowns | Count the selected quantity once per attempt. Total and subset caps can coexist. Each has an independent balance. |
| `credits` | Apply the model's [`creditsScale`](#weighted-credits) once. A fixed price per request uses the dispatch count. Token-based caps follow the same guarantees as the underlying metrics. |
| `sessionStarts` | Count a confirmed provider-created session even if the answer never reaches the browser. |
| `grants` | Count confirmed credential issuance even if the application discards the result. A grant can allow several sessions. |

For a confirmed non-creation after dispatch, settle the relevant start or grant hold at zero. Retain the hold for uncertain outcomes. Separate job submission, polling and downloads. Check the full scope of grants across operations. Reject any route that could bypass a mandatory limit.

**Match the rule to the route.** For example, a relayed `streamSpeech` invokes the registered model once. Direct `streamSpeech` issues a grant. A limit on grants alone leaves relay calls outside that count. A limit on model invocations cannot count what the browser does with a grant. If every synthesis must count against one application allowance, require a controlled route or refuse the operation. Changing the browser's advertised adapters must never bypass a required limit. Reject incompatible rules before work starts.

**By default, let an admitted request finish.** After validation, reserve the full enforceable maximum against all applicable hard limits in one transaction. If a reply may use 500 output tokens and only 300 remain, decline before dispatch. Check the effective provider fields, choices and possible routes. Decline if the store is unavailable or the required maximum is unknown. A soft threshold can allow the last request to exceed it.

Use fixed periods expressed as `Date` values. Within one store, identify balances by `key`, metric, unit and both period boundaries. Put application and owner namespaces in `key` when sharing a store. Use integer quantities and fixed currency units. Concurrency needs an active count that survives midnight. Rolling windows and alerts can follow.

Use the store's admission time to select the allowance period. Confirmed starts and grants settle against that original period. Three offers admitted before midnight and three after can all be confirmed on the second day. A limit on admissions per day cannot guarantee a cap by provider creation time. Show the admission period separately from the times of dispatch, confirmation and reporting.

**Check time and policy inside the reservation transaction.** Use one trusted store clock for the instant of admission. Check `start <= now < end` on every hold and verify each limit and applicable policy revision against current policy. For fixed allowances the store can use its own configured limits. For changing allowances compare an opaque `policyRevision` string or validate against the current policy in the store. Cover the complete set of applicable rules, including a newly added organization limit. A rule revision identifies the allowance policy, independently of the model binding. Never use a revision as a fresh balance key. If a changed billing zone or rule reshapes a period, migrate its balance and outstanding holds before admitting against the replacement.

**Check changing exemptions.** Call `reserve` even for `rules` returning `[]`. The app's adapter receives `user`, the verified caller or trusted job identity, independently of `holds`. Resolve the current account and organization from that identity in the admission transaction. A member can lose an exemption during the lookup. Compare the complete applicable policy even if there are no holds. A permanently exempt policy can admit an empty set directly. It still creates no balance or observer event for the reservation.

**Distinguish a stale policy from an uncertain write.** Return `{ status: 'stale' }` only for confirmed non-admission due to an expired period or changed policy. No hold, dispatch or balance notification follows. Recheck identity, authorization and the entire rule set on a fresh attempt. Refuse configuration that cannot check changing policies. An unavailable store, unverifiable state or lost acknowledgement must stop dispatch and follow [reservation recovery](#store-contract). Existing attempts keep their original binding, tariff and periods.

### Quota refusals

**Explain the refusal on the failed operation by default.** On server jobs and Casai-owned transports a verified shortage raises a `QuotaExceededError` with `isRetryable: false`, `code: 'quota_exceeded'`, a safe message and a read-only, nonempty `blocked` list. Neither callback is required. Each entry describes one insufficient balance. Two caps in the same rule can both block a request. For example, a daily writing limit can block the next request while the monthly account allowance still has room.

```json
{
  "error": {
    "code": "quota_exceeded",
    "message": "Daily writing quota exceeded.",
    "blocked": [
      { "name": "daily-writing", "metric": "requests", "required": 1, "resetsAt": "2026-12-24T00:00:00.000Z" }
    ]
  }
}
```

Derive `name` from the optional public rule label, `metric` from the key in `limits` and `resetsAt` from the exclusive period end in UTC. Omit an unset name. An earlier release may free capacity and another limit may still apply after reset.

Return `required` for every blocked metric, including credits. It shows the full amount needed for admission. A request for 500 units with 300 available reports 500. For fixed credits this exposes the application price. For token pricing it shows the maximum reservation. A quota denial consumes no allowance. Keep rate configuration, provider costs, store keys, hold IDs, policy revisions, limits and balances private.

Throw at job admission. Return the envelope above with HTTP 403. The [Casai HTTP adapter](browser-model-access-plan.md#errors-and-retries) and an authorized [`casai-live` socket](browser-model-access-plan.md#one-operation-on-one-socket) validate the safe fields and reconstruct `QuotaExceededError` from `casai`. Streams use `onError` and the error part of `fullStream`. After a prior retry, the SDK can put the refusal in [`RetryError.lastError`](https://ai-sdk.dev/docs/reference/ai-sdk-errors/ai-retry-error).

**Native voice exception.** The SDK owns the token and WebRTC setup POSTs. Its [current clients](browser-model-access-review.md#native-voice-refusals) discard the response body on failure. Expect a generic status error in the browser. The server can still notify [`onBalance`](#quota-balances). Never infer exhaustion from a status alone, an opaque upgrade failure or a missing response.

## Store contract

Casai computes the amounts and owns the attempt lifecycle. The app supplies the transactional store only when enabling quotas. A database, framework integration or accounting service can provide the operations below. Workers, devices and jobs competing for the same hard allowance must all use one authoritative decision. A routing preference alone cannot enforce that limit. The store is independent of [relay tickets](browser-model-access-plan.md#ticket-stores). All methods return an object with `status`. Only [balance reporting](#quota-balances) requires `balances`.

| Method | Result and guarantees |
| --- | --- |
| `reserve({ attemptId, user, call, holds })` | Check every balance and commit the decision and any holds atomically. Return `{ status: 'admitted' }`, `{ status: 'denied', blocked: [holdId, …] }`, `{ status: 'stale' }` or `{ status: 'duplicate' }`. Only the first admission permits dispatch. |
| `settle(attemptId, actuals, options?)` | Replace each supplied hold with its trusted final amount in the original period, releasing any unused remainder. Keep omitted holds reserved. Return `{ status }` with `'pending'`, `'unresolved'` or `'settled'`. |
| `release(attemptId)` | Only the exclusive owner with proof of no dispatch can cancel the attempt. Atomically release untouched holds and record cancellation, even before reservation arrives. Return `{ status: 'released' }`. |

Expand each entry in `limits` into one hold with a single-metric `rule` containing the shared rule fields and that entry's `metric` and `limit`. Reserve every hold across all rules atomically. Each hold is `{ id, rule, amount }` with a unique ID within its attempt. Use `user` only within the trusted app adapter. Forward only stable owner references to storage. Never serialize the login. Project `call` to the accounting fields, including any stable `binding`, route, target, payer, effective bounds, applicable tariff version and any credit rates used for admission. Exclude prompts, media and credentials. Each actual is `{ id, amount }`. Zero must be explicit. For example, settle the request count at dispatch and leave a 500-token hold pending until a trusted receipt reports 75. If a verified charge exceeds its hold, record the full charge, flag the violated bound and block further work that depends on it.

**On insufficient allowance**, return one ID for each hold that would exceed its limit in that transaction. Exclude holds that fit. Reserve nothing. Casai maps the IDs back to the original holds in rule order and then `limits` key order to build the [public error](#quota-refusals) without a second read. Require a nonempty list of distinct IDs, each belonging to this attempt. A malformed decision stops dispatch and reports a store failure. Reject stale policy or unverifiable balances separately.

Use a server-generated attempt ID and one dispatch owner. Commit each write atomically. Identical replays never change balances. Reject conflicting amounts, unknown holds and impossible transitions. A repeated `reserve` for an admitted or cancelled ID returns `{ status: 'duplicate' }` and cannot authorize dispatch. A denied ID returns the original blocking IDs on replay without another notification. A stale ID stays stale. A release after either refusal is a no-op.

- **Before dispatch.** If the reservation acknowledgement is lost, stop. The exclusive owner that knows no worker has dispatched or can still dispatch calls `release(attemptId)`. Retry a lost release acknowledgement. The cancellation record must prevent a delayed `reserve` for that ID from creating a hold or allowing dispatch. Keep deduplication records through the full retry and recovery window. If another worker may have dispatched, reconcile instead.
- **After dispatch.** Omitted holds are `'pending'` while work is active. The optional `finished` flag defaults to `false`. At local completion, cancellation or failure, call `settle(id, actuals, { finished: true })` even if `actuals` is empty. Missing receipts now leave the attempt `'unresolved'`. A timeout or expired worker lease cannot prove that work stopped or cost zero. A late replay without `finished` cannot move an unresolved attempt back to pending. Retain all uncertain capacity, including a concurrent session slot until trusted closure.
- **Stop after dispatch.** Settle the request and any fixed attempt price. Cancel provider work promptly. If a 3,000-credit token reservation lacks trusted usage, retain it against its original period. A later receipt for 1,480 restores 1,520 there. An estimate can inform a display but cannot release a hard limit. New periods have independent allowances.
- **Late evidence.** Settle each missing hold once in its original period. An attempt is `'settled'` when all holds have final amounts. Never reopen a finished attempt on replay. A [billing correction](browser-model-access-review.md#reconciling-usage) to a final amount belongs in a separate, audited adjustment keyed by source, scope, period and report revision. Apply the verified difference once. Never resubmit a different amount to `settle`.

Give a retry or later model call a new admission. Reserve once per relay operation when the server is ready to authorize the stream. [Learning the transport](browser-model-access-plan.md#learning-the-transport), opening a socket and issuing a handoff ticket cost no model attempts. Apply the [counting rules](#rules-and-periods) at dispatch. Settle on confirmed completion, even after midnight. Reconcile abandoned work after worker failure.

A [request ID](browser-model-access-plan.md#duplicate-http-requests) identifies a delivery before a server attempt exists. Check for duplicate delivery before reserving. On refusal, create no hold and make no change to the original attempt. A quota denial or a pre-dispatch release does not erase the request ID. A new, permitted SDK attempt gets a new request ID and a new server attempt ID. Idempotent writes for one attempt ID cannot recognize a second request assigned a fresh ID. A shared quota store alone cannot prevent redelivery on another worker. Count every actual dispatch, including repeats admitted by independent caches or after expiry.

**Never let an accounting failure trigger model execution.** Keep errors from the quota store and session repository outside the provider retry path. After possible dispatch, retry only the same accounting write with its original IDs and values. Any failure exposed to an SDK caller must be sanitized and explicitly non-retryable. Preserve cancellation and close a stream the caller cannot receive. Isolate [usage](#usage-observations) and [balance](#quota-balances) callback failures separately. The [lost acknowledgement check](model-usage-and-limits-review.md#accounting-failure-and-sdk-retries) reproduces a second provider call when an accounting error escapes unchanged.

Once a change is visible to the authorization layer, refuse new work that no longer qualifies. Revoking one device login need not affect other logins. Changing account rights applies to all of them. Reject unused application tickets at redemption. For immediate termination the app needs a way to reach the running operation or stop it at the provider. An existing socket can still carry new messages. A raw relay can cap connections, bytes and duration. A turn limit needs control of every way a new turn can start, including automatic replies. See [admission and revocation](browser-model-access-review.md#admission-and-revocation).

## Optional usage and session records

Select each capability independently. Each enabled feature needs only its own dependencies.

| Application needs | Proposed backend configuration |
| --- | --- |
| Consumption only | `modelBackend({ authenticate, models, onUsage })` |
| Request or session-start limits only | `modelBackend({ authenticate, models, quotas: budget })` |
| Limits and consumption | `modelBackend({ authenticate, models, quotas: budget, onUsage })` |
| Show remaining allowances | Add [`onBalance`](#quota-balances) to the budget with a store that returns balances. |
| Managed WebRTC ownership, stop, recovery or concurrency | Supply `sessions` on `modelBackend()`. Require a [stable binding](browser-model-access-plan.md#stable-model-bindings) on the managed registration. |

Check dependencies before any provider work. Reject incompatible fixed settings at configuration. For a per-user entry or dynamic rule, check at resolution. For example, a concurrent WebRTC limit requires session recovery, while a daily start limit works without it. A session repository can also be used without quotas. Generate a server attempt ID whenever a quota, callback or session record needs one.

### Usage observations

**Casai reports consumption. The application decides what to keep.** Pass the same optional `onUsage` callback to a backend and any jobs that need reporting. No quota store, rules, session repository or telemetry setup is required.

```ts
import { modelBackend } from 'casai/server';
import { openai } from '@ai-sdk/openai';
import { authenticate, saveUsage } from './access.js';

export const POST = modelBackend({
  authenticate,
  models: { writer: openai.chat('gpt-4o-mini') },
  onUsage(user, event) {
    return saveUsage(user.accountId, event);
  },
});
```

Here `saveUsage` is application code. It can update an in-memory total, enqueue work or write to a database. The callback receives the verified identity from `authenticate` or the job's `identity`. Infer that type without requiring specific fields. Save only the owner references the application needs. Never copy an entire login into a usage record. The browser cannot supply or override the callback.

**Contract.** `onUsage(user, event): void | Promise<void>` receives a read-only observation. Give the app an independent snapshot of accounting data. Exclude prompts, media, credentials, raw provider payloads and references to mutable quota state. Its return value has no effect on authorization or settlement.

| Event fields | Required meaning |
| --- | --- |
| `attemptId`, `evidenceId` | Server-owned string IDs for the dispatched attempt and the distinct observation. Allocate them even without quotas. |
| `operation`, `route`, `provider`, `model`, `requestedModel?`, `binding?` | Original [call identity](browser-model-access-plan.md#operation-identifiers). Jobs have no public name. Require a binding if later attribution depends on the configuration. |
| `source`, `observedAt`, `requestId?`, `sessionId?` | Trusted source, observation time as a `Date` and available provider IDs. Here `requestId` identifies provider work. Keep the browser delivery key separate. |
| `measurements` | Read-only object keyed by metric name. Each value has `{ coverage, amount? }`. Use `reported` or `estimated` with a finite, nonnegative amount. For `missing`, omit the amount. Preserve a reported zero. An absent key has no update in this observation. |

For language generation and streaming, report `requests` with amount `1` for the [model attempt](#rules-and-periods). Report `inputTokens`, `outputTokens` and their combined `tokens` once. For example, `event.measurements.inputTokens` can be `{ coverage: 'reported', amount: 5 }` while `outputTokens` is `{ coverage: 'missing' }`. Use a trusted complete total or sum the two complete counts for this attempt. A partial sum cannot establish the total. Cached model results can repeat historical usage. These figures describe the observation at the registered model boundary.

For `sessionStarts` and `grants`, report the relevant metric as `1` on confirmed creation or issuance, `0` on confirmed non-creation and `missing` on an uncertain outcome. A failed delivery after creation still counts. Neither metric measures later provider use.

**Token details.** Use the [SDK names](https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-text) as independent measurement keys so a breakdown can have its own coverage and limit.

| Total | Optional measurements included in the total | Example |
| --- | --- | --- |
| `inputTokens` | `noCacheTokens`, `cacheReadTokens`, `cacheWriteTokens` | Of 1,000 input tokens, 800 came from cache. |
| `outputTokens` | `textTokens`, `reasoningTokens` | Of 120 output tokens, 20 were reasoning tokens. |

The example used 1,120 tokens in total. Details describe portions of that usage. Never add them to the totals. At the V4 model boundary, read `inputTokens.{noCache,cacheRead,cacheWrite}` and `outputTokens.{text,reasoning}` on the individual result or stream finish. Include only verified, nonnegative integer counts. Keep an explicit zero and omit unknown fields and empty objects. A verified breakdown may be available even when the total is unknown. Do not reconstruct a total from an incomplete breakdown.

Verify field presence for primary counts and breakdowns against trusted evidence. Some [adapters fill absent fields with zeros](model-usage-and-limits-review.md#token-details-and-missing-values). With only `total_tokens: 8` from OpenAI Chat, report eight total tokens and missing input and output. A rate on total tokens works. A price requiring the split stays unknown. Omit ambiguous breakdowns and keep raw receipts out of callbacks and browser responses.

Check consistency only where the adapter establishes that the counts cover the same work and add up. If the total disagrees with the complete split or falls below a known part, mark the conflicting counts and dependent credits missing until reconciled. Settle independent request counts and fixed prices as usual.

**When to notify**

- Give each dispatched attempt one finalizer, including each SDK retry. Run it on completion, setup failure, stream error, EOF or cancellation. Share the same pending completion across racing cleanup paths. A duplicate, failed admission or cancellation before dispatch produces no observation.
- Forward chunks on the existing consumer's path. Use `finish` as evidence when available. Never drain an abandoned stream to obtain a receipt. A [bounded check](browser-model-access-plan.md#errors-and-retries) after a provider error is possible only while the server still owns an active stream. Reading another result view adds no event.
- A distinct late receipt uses the same `attemptId` and a new `evidenceId`. Send absolute replacements for affected metrics only. Never count another request or add a replacement to the old amount. Browser claims cannot settle a hard limit.

**Out-of-order evidence.** For each attempt and metric, a confirmed amount supersedes an estimate or a missing value. Omission leaves it unchanged. Only publish final confirmed replacements after the initial observation. Collapse equal reports and deduplicate replays by evidence ID. A conflicting confirmation requires [reconciliation](#store-contract). Never decide by arrival time or sort opaque IDs.

**Callback failures.** Follow the existing [observer convention](plan.md#sdk-callback-and-control-policies). Contain throws and rejections. Start settlement, cancellation and cleanup independently. Await observer promises at local finalization before sending the normal terminal SSE `finish` or closing a successful response. Never hold back early chunks. Keep original errors and propagate cancellation promptly even if a callback is pending. A slow observer delays completion. Queue slow work in the app.

The application owns error handling, storage, retries and reconciliation. Casai provides no built-in observation storage, retries or delivery guarantee after a crash. An app retrying a write can deduplicate by `attemptId` and `evidenceId`. Never rerun the model to reconstruct usage. Enforce [quota reservations and settlement](#store-contract) independently, even if the callback is missing or fails.

### Counting attempts and reporting usage

| Question | Count or report |
| --- | --- |
| How much allowance remains? | Read `remaining` on each [balance snapshot](#quota-balances). One dispatched request subject to three request limits uses one unit in each balance. |
| How many model attempts ran? | Count distinct dispatched attempts for model invocations. Count grants and session starts separately. An authorization denial, an identified duplicate and a proven cancellation before dispatch each count zero. A cache hit or refusal inside the registered model counts once. |
| How much did the provider report? | Reconcile measurements for the same underlying work and unit. Preserve estimates, missing quantities and confirmed zeros separately. A credential issuance supplies no evidence of subsequent use. |
| How much did a direct connection consume? | Count confirmed grants or session starts separately. Include seconds, tokens or other quantities only with trusted evidence. |

**Example.** One reply uses eight tokens. It matches daily and weekly account limits and a monthly organization limit. The first observation has no token count. A late receipt reports eight. Joining three holds to two observations yields six rows. Count one dispatched attempt, apply one unit to each balance and report eight tokens once. Reconcile evidence before grouping by account or period. Do not sum holds, result views or parent and child totals to reconstruct consumption.

When saving observations, keep enough trusted context to match them to the original owner, account, binding and applicable periods by `attemptId`. Never infer the payer from today's login or put a late receipt into today's allowance using `observedAt`. Compare the source, scope, unit and revision before combining measurements. Replace cumulative snapshots, keep unknown overlap separate and record [billing corrections](#store-contract) independently.

This feature covers consumption. Timing, outcomes and workflow aggregation belong to [separate telemetry work](future.md). See the [consumption checks](model-usage-and-limits-review.md#statistics-and-limits-together).

### Weighted credits

**Set the rates on the model once.** Adding `creditsScale` makes `credits` available alongside the other [measurements](#usage-observations). Set `limits.credits` only when the application wants a cap. Use the same registration for a browser backend and a server job.

```ts
import { modelBackend, withQuotas } from 'casai/server';
import { openai } from '@ai-sdk/openai';
import { authenticate, dayFor, store, onUsage, type Member } from './access.js';

const writer = {
  model: openai.chat('gpt-4o-mini'),
  creditsScale: { requests: 5 },
};
const editor = {
  model: openai.chat('gpt-4.1-mini'),
  creditsScale: { requests: 100 },
};
const budget = {
  store,
  rules(user: Member) {
    return [{
      key: user.accountId,
      period: dayFor(user),
      limits: { requests: 100, credits: 5000 },
    }];
  },
};

export const POST = modelBackend({ authenticate, models: { writer, editor }, quotas: budget, onUsage });
export function jobWriter(identity: Member) {
  return withQuotas(writer, budget, { identity, onUsage });
}
```

A call to `writer` consumes one request and five credits. With only writer calls, the request limit stops call 101. With only editor calls, the credit limit stops call 51. The browser sees `metric: 'credits'` and `required: 100` on that [refusal](#quota-refusals). The rate configuration stays on the server.

For reporting alone, omit `quotas` and use `withUsage(writer, { identity, onUsage })` for jobs. For enforcement alone, omit `onUsage`.

| Example `creditsScale` | Credits for 1,000 input and 120 output tokens |
| --- | --- |
| `{ requests: 5 }` | 5 per dispatched attempt, even if the model fails |
| `{ tokens: 2 }` | 2,240 |
| `{ inputTokens: 1, outputTokens: 4 }` | 1,480 |
| `{ outputTokens: 2 }` | 240 even if input is unknown |

**One calculation for reporting and enforcement.** Multiply each selected quantity by its rate and sum once per attempt. Start with `requests` and either `tokens` or separate `inputTokens` and `outputTokens`. Omitted rates default to zero. Validate at registration or dynamic resolution. Require at least one positive rate when `creditsScale` is present. Reject unknown rates, self-reference and pricing both a total and its parts. Use nonnegative safe integers and check products and sums for overflow. Use smaller credit units for fractional pricing. Keep application credits distinct from provider charges.

**Report independently.** Omit `measurements.credits` when there is no scale. With a scale, mark the amount `reported` when all positively weighted counts are confirmed. If any is missing, mark credits `missing`. Otherwise an estimate makes the result `estimated`. An unpriced count needs no evidence. Credit calculations never replace or change the original counts.

For example, the server can report a completed call with `creditsScale: { inputTokens: 1, outputTokens: 4 }` as follows. The application reads `event.measurements.credits.amount` for the confirmed total.

```json
{
  "measurements": {
    "requests": { "coverage": "reported", "amount": 1 },
    "inputTokens": { "coverage": "reported", "amount": 1000 },
    "outputTokens": { "coverage": "reported", "amount": 120 },
    "tokens": { "coverage": "reported", "amount": 1120 },
    "credits": { "coverage": "reported", "amount": 1480 }
  }
}
```

**Enforce independently.** A credit limit requires a configured scale. A fixed request price uses the existing dispatch count. For token pricing, require verified bounds and settlement evidence for each positively weighted count before offering a hard limit. Apply the same calculation to trusted upper bounds for admission and confirmed amounts for settlement. With rates of 1 and 4 and maxima of 1,000 input and 500 output tokens, reserve 3,000 credits. A final total of 1,480 releases 1,520.

Pin rates for the attempt. With a credit cap, include them in the trusted policy check and retain them with the hold for recovery. A change applies to new attempts and never resets an allowance. For split receipts, [reconcile](#counting-attempts-and-reporting-usage) the same attempt before computing the completed total. Without a complete snapshot, a late observation reports only the affected measurements. Reporting alone needs no repository. The application can combine saved observations using the original registration. Keep a credit hold unresolved until a trusted complete result is available. Settle other confirmed metrics independently. A later credit total replaces an incomplete observation. Never add it again on replay. See the [two-connection check](model-usage-and-limits-review.md#weighted-credits).

### Quota balances

**Show what remains in each applicable quota.** Add `onBalance` to the budget used by `modelBackend` or `withQuotas`. Use it alone or alongside `onUsage`. With one request left, reserving it reports zero available. Cancelling before dispatch restores one. Neither step reports consumption.

```ts
import { modelBackend } from 'casai/server';
import { openai } from '@ai-sdk/openai';
import { authenticate, reportingStore, rules, updateBalances, onUsage } from './access.js';

export const POST = modelBackend({
  authenticate,
  models: { writer: openai.chat('gpt-4o-mini') },
  quotas: {
    store: reportingStore,
    rules,
    onBalance(user, { balances }) {
      return updateBalances(user, balances);
    },
  },
  onUsage,
});
```

**Contract.** `onBalance(user, { attemptId, status, balances }): void | Promise<void>` receives the verified caller or trusted job identity. Send one read-only snapshot per confirmed decision, with all applicable balances for that attempt together. Copy the rows and their dates so application edits cannot affect accounting. Use the same server `attemptId` as consumption. An app interested only in refusals can check `status === 'denied'`.

| Store result | When to notify |
| --- | --- |
| `admitted` | After the store reserves the allowance, before dispatch. |
| `denied` | On a fresh refusal for insufficient allowance. Report unchanged balances. A request for 500 units can be refused with 300 left. |
| `pending`, `unresolved`, `settled` | After a confirmed partial or final settlement or a change to unresolved status. Include outstanding holds. Moving a unit from reserved to settled can leave availability unchanged. |
| `released` | After returning reserved capacity on a proven cancellation before dispatch. |

Each entry has `{ key, name?, metric, unit, period: { start, end }, limit, settled, reserved, remaining, version }`. Casai copies `name` from the matched rule on this attempt. A label never determines balance identity. Start with [fixed periods](#rules-and-periods). Use the metric name as the unit for each listed metric. Keep balances as a list because different owners and periods can limit the same metric. Include opening usage in `settled` and every outstanding hold in `reserved`, including other calls and unresolved work. Casai computes **`remaining = max(0, limit - settled - reserved)`**. Preserve the actual totals even if the limit drops below them.

**Store support.** Only budgets with `onBalance` require [store methods](#store-contract) to include `balances` in each result. Add `balances` to the normal result. A denial still needs `blocked`. Keep the blocking IDs private. Capture all balance fields except `remaining` and `name` inside the same transaction as the decision. No separate read method is required. A later read can include another call. Return `balances: []` for replays, no-ops, stale policies and empty holds. Skip empty lists, exempt work, authorization failures and unconfirmed writes. Keep the existing recovery rules for uncertain writes. If a valid decision arrives with malformed balance data, preserve the decision and suppress the snapshot.

**Delivery.** Invoke the observer after commit and outside store locks. Handle throws and attach rejection handlers immediately. Await outstanding callbacks at local finalization, independently of `onUsage`. Dispatch, early stream output, settlement, release and cleanup must proceed while observer promises are pending. Apply the same [failure and delivery rules](#usage-observations). The app handles changes made outside Casai, including manual adjustments.

**Overlapping calls.** Use a nonnegative safe integer `version` per balance. The store increments it atomically whenever the limit, settled total or reserved total changes. Compare versions per key, metric, unit and period. In `updateBalances`, insert a missing row or atomically replace an older version. A denial can repeat the current version. Handle its `status` independently of a display update. Use the store for admission and refreshes after missed updates. Keep keys and shared balances on the server and expose only the figures a caller may see. See the [two-connection check](model-usage-and-limits-review.md#quota-balance-callback).

### Managed WebRTC sessions

The `sessions` option manages provider conversations. The application or its framework owns login sessions, including any limit on signed-in devices. A starts-only limit needs no later lookup. Use `modelBackend({ authenticate, models, sessions })` to manage WebRTC setups on that handler. Each WebRTC entry then needs a stable binding. Other operations need no session records. Add `quotas: budget` when applying limits.

| Asynchronous method | Required contract |
| --- | --- |
| `sessions.save(user, record): Promise<void>` | Before returning SDP, durably associate the verified owner and account with `attemptId`, provider `sessionId`, public name, provider, target ID, binding, any original quota periods and any deadline. Acknowledge identical writes once. Reject conflicting ownership or target changes. |
| `sessions.get(user, sessionId): Promise<SessionRecord \| null>` | Return the original record for the authenticated owner and account or `null`. Reject ambiguous matches. Check current authority before any action. Never resolve a later command through a remapped alias. |

`SessionRecord` carries `attemptId`, `sessionId`, `requestedModel`, `provider`, `model`, `binding`, `periods` (an empty array without period limits) and an optional `deadline` as a `Date`. The app uses the verified `user` to persist stable owner and account references alongside the record. Retain the original configuration for recovery or refuse an action that can no longer target it safely.

The app owns durable scheduling, single-worker stop claims, closure evidence and recovery by attempt ID. Arrange required deadlines before returning the answer. If persistence fails after creation, withhold the answer, try controlled cleanup where supported, count a confirmed start and preserve unresolved capacity. A failed delivery, an elapsed deadline or a stop request alone cannot release an active slot. Store neither SDP nor credentials. See [session control](browser-model-access-plan.md#controlling-a-call-without-relaying-audio).

## What a route can guarantee

Use one store and one admission check across routes. For each required metric, establish **who can enforce a maximum before work starts** and **what trusted evidence can settle it afterward**. These answers depend on the operation, route, credential and actual target. A precise receipt can arrive too late to enforce a limit. Conversely, a server can enforce a start limit without ever learning the final bill.

| Route | What the server can count or limit |
| --- | --- |
| Server SDK call, including `models.chat(...)` | Admit each controlled model attempt. Collect reported usage from the individual result or stream. Establish what that receipt covers. Check the effective provider limits before dispatch. |
| Named duplex stream | Admit once per operation, whether it starts on the socket or redeems an HTTP ticket. The server runs the registered model and can observe bytes, time and available SDK usage. For a voice relay, enforce any turn limit at every point that can start work. |
| Direct credential or WebRTC | Limit issuance or server-created sessions. Require a verified provider restriction for any further hard limit, or cover every possible use in the reservation. Browser reports are advisory. |
| Gateway or fallback | Apply the checks to every allowed route and payer. If several attempts can incur charges, cover their combined exposure. See [routing and billing](model-usage-and-limits-review.md#routing-and-billing). |

Use the [same public name](browser-model-access-plan.md#how-casai-chooses-a-route) for a live operation. Choose an eligible server route when a direct grant is too broad. `forceProxy` keeps traffic on the server but supplies no token or price guarantee on its own. Never weaken a required rule, change an explicitly selected voice transport or replay work already sent. If no eligible route can enforce the rule, explain which metric and operation are unsupported.

Keep application allowances and provider charges separate. An app can promise three server-created voice sessions per day on any supported provider. Charging for the exact audio seconds inside each session requires reliable session usage. Where only the first guarantee is available, show the number of starts and mark the duration unknown.

## Provider usage and estimates

Record coverage per unit. Keep known quantities, estimates and missing reports distinct, even when the SDK supplies a numeric total. Count each underlying charge once across steps, streams, callbacks, session updates and later reports. Keep the original target, billing source and provider IDs where available. Use the [SDK findings](model-usage-and-limits-review.md#what-the-sdk-actually-reported) when selecting a trusted observation point. Reporting and admission both work with telemetry disabled.

Use [provider reports](browser-model-access-review.md#provider-usage-reports) to check the application ledger in the background. The AI SDK reports usage for supported calls. The installed providers have no common API for looking up a key's spending. Make historical reporting optional and specific to the provider and product. Keep administrative credentials on the server.

Use a dedicated key where separate billing justifies it. A shared key can cover several customers, other applications and simultaneous sessions. A key report alone cannot tell which customer used those resources. Even a dedicated key can have unreported charges. Never use a delayed total to approve the next request or release an active WebRTC slot.

- **Estimated usage** equals a reconciled opening amount plus completed charges outside that amount plus estimated consumption on unfinished work. Add only amounts known to be missing from the report.
- **Available for new work** equals the limit less settled usage and outstanding reservations, floored at zero. A reservation already covers the estimate for that work. Never deduct both.

Match the same scope, unit, currency and period. Replace overlapping reports when their coverage is known. If the provider cannot identify included requests or a reliable cutoff, compare totals separately and investigate discrepancies. The time of the last poll says nothing about which charges have arrived. Strict limits require control of every charge in scope. See the [worked example](browser-model-access-review.md#reconciling-usage) and [LiteLLM findings](browser-model-access-review.md#litellm-implementation).

## Acceptance criteria

1. Reproduce the [concurrent admission and period checks](browser-model-access-review.md#quotas-across-sessions) across workers. Test overlapping rules, opening balances, limit changes, short days, boundary instants and a full organization allowance. A denial changes no balance. Delay one rules lookup past midnight or a downgrade and admit a competing request. Reject the old period or revision atomically. Repeat with a changed billing zone. Race a delayed exemption against a newly imposed cap. With empty holds and the same provider payer, require `stale` for the changed owner and admission for an unchanged exempt owner. Verify independent operations with distinct keys and intentional sharing under one key. Reject duplicate balance keys and invalid limits. Cross midnight between reservation and provider confirmation.
2. Compete for one allowance through a browser request and a direct server job. Verify one admission per controlled model attempt, including SDK retries. Count independent tool calls separately and each relay once. Exercise an inner retry and a cache hit. Refuse hard upstream limits that neither the model nor a trusted transport can enforce. Check the original period and target after alias changes. Withdrawing access stops new work while an admitted reply finishes. Check a proven pre-dispatch cancellation, a synchronous failure, revocation between steps, redirect refusal with retries on and off, and a late grant after abort. Repeat across two logins under round-robin, per-login and per-user routing. Revoke one login, change the shared plan and verify the original owner retains the same balance. With a shared request ID check, repeat a browser POST on another worker during the first reservation and after settlement. Check one reservation, no second dispatch and no release by the losing worker. Repeat with quotas disabled to verify that HTTP duplicate rejection works independently. With independent caches and enough allowance, verify that two admitted deliveries count twice.
3. Lose the reserve acknowledgement. Race release against a late reserve and replay both. Verify no dispatch and no orphaned hold. Repeat after possible dispatch and retain the hold. Test partial settlement, lost replies, worker failure and a stream ending without usage. Verify `pending` → `unresolved` → `settled` with a late receipt. Reject conflicting settlements. Replay [overlapping and corrected reports](browser-model-access-review.md#reconciling-usage) and apply one adjustment. No stale report or unverified disconnect may release capacity.
4. Run the [usage probe](model-usage-and-limits-review.md#reproduction) on each candidate SDK stack. Cover a missing step, a missing stream receipt, partial and total-only usage, contradictory counts, an explicit zero and an unpriced charge. Disabling telemetry or forging browser totals must leave enforcement intact.
5. Test gateway retries, payer changes, simultaneous grants, use across a period boundary and automatic turns. Refuse unbounded routes before dispatch. Require [provider verification](browser-model-access-review.md#before-shipping) for each advertised hard limit.
6. Test reporting alone, quotas alone and both on browser requests and jobs. Require no quota store or rules for reporting alone. Verify one `onUsage` completion notification per dispatched attempt across retries, overlapping rules, cancellation, multiple result views and interrupted streams. Reject a call before dispatch and expect no `onUsage` callback. Check the original identity, missing and zero amounts, safe event fields and late evidence in both delivery orders. Reject all directly detectable wrapper combinations and backend rewrapping before admission. Accept ordinary model middleware.
7. Hold an async callback pending. Check early text and finalization separately. Throw synchronously and reject asynchronously with a retryable SDK error. Preserve the original result, error or cancellation, with no callback retry or extra provider call. Prove quota settlement and unresolved holds survive callback failure. Fail the quota store independently and require the [store recovery rules](#store-contract).
8. Verify the [worked example](#counting-attempts-and-reporting-usage) with an application that saves observations across restarts, account changes and alias changes. Test managed sessions with and without quotas or reporting. Cover changed bindings, failed saves, simultaneous stops and late closure without reopening a finalized count.
9. Test [balance snapshots](#quota-balances) with and without consumption on the backend and jobs. Require a compatible store only when observing balances. Race two calls across daily and monthly limits. Check optional rule labels, stale policy, refusal, pre-dispatch release, partial and late settlement, out-of-order delivery, replays, a limit cut and rollover. Require one transaction per decision with no follow-up balance read. A failed or pending observer must leave admission and the first chunk unaffected.
10. Refuse one of several rules and then two together. Verify the [default error](#quota-refusals) on jobs, Casai HTTP generation, streaming and post-upgrade socket setup, with both observers off and on. Check the required fixed credit price and token-based reservation, unnamed rules, reset instants across time zones, replay, SDK retries and malformed responses. Require no provider call, extra read or leaked key. Distinguish other 403s. Verify native voice loses the error body while the server retains the denial.
11. Verify token details on individual results, stream finishes and late receipts. Cover cache reads, cache writes, reasoning, unsupported fields, adapter defaults, confirmed zeros and missing totals. Never count a subset twice or expose raw receipts.
12. Check [weighted credits](#weighted-credits) with reporting alone, limits alone and both. Share the same registration across the backend and jobs. Cover fixed prices, priced totals, different input and output rates, omitted rates, empty and all-zero scales, invalid keys, overlapping price inputs, missing and estimated counts, overflow and late receipts after a price change. Verify all original measurements remain available and one credit total is settled.
13. Apply `limits: { requests: 100, tokens: 50000, credits: 5000 }`. Exhaust each allowance separately and then several at once. Check atomic refusals, selective settlement, unchanged unpriced metrics and independent daily and monthly balances. Verify a breakdown cap, an unsupported bound, a zero cap, empty limits and a duplicate metric across rules for the same balance.
