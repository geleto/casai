# Model usage and limits

**Proposal · December 22, 2026.** [Roadmap](plan.md#phase-dependencies-and-implementation-order) · [SDK and provider findings](model-usage-and-limits-review.md) · [Shared-store experiments](browser-model-access-review.md#quotas-across-sessions)

An account with one request left can spend it in the browser, a server task or a background job. Give all three the same rules and store. Only one request may start, even on different workers.

**First milestone.** Share a fixed-period request count across browser and job calls with just `{ store, rules }`. Reserve before dispatch, settle once and preserve unknown usage. Add `sessionStarts` alongside WebRTC setup. Verify grants, concurrency and [hard token or spend limits](#what-a-route-can-guarantee) separately. Neither session management nor a usage database is required to count requests.

## Server setup

Set `quotas` on [`modelBackend()`](browser-model-access-plan.md#per-user-models-and-aliases). Here each account gets 100 language model attempts (including streams) and three server-created WebRTC sessions a day. The app supplies the verified identity, the billing day and a shared store.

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
        return [{ key, metric: 'requests', limit: 100, period }];
      }
      if (operation === 'webrtc') {
        return [{ key, metric: 'sessionStarts', limit: 3, period }];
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

Use the [configured `VoiceAgentBackend`](browser-model-access-plan.md#controlling-a-call-without-relaying-audio) as `voice`. The handler calls its `.createWebRTCSession()` after admission, preserving server instructions and data channel permissions. The example refuses unclassified operations. Return `[]` only to leave an operation intentionally unmetered.

Supply a fixed array of rules or a synchronous or asynchronous `rules(user, call)`. The handler passes the same verified identity and [validated call](browser-model-access-plan.md#operation-identifiers) as `authorize`. A failed lookup or unavailable store stops the call. Constructing a handle or setup URL consumes no quota. Enforce limits on the server even when callers skip the browser helper. `viaBackend()` takes no budget. Both fields are sufficient for request or start counts. [Usage recording and managed sessions](#optional-usage-and-session-records) are independent opt-ins.

### Direct server calls

Move `{ rules, store }` into a shared `budget`. For a server job, wrap its language model once and take the identity from trusted job context.

```ts
import { withQuotas } from 'casai/server';
import { openai } from '@ai-sdk/openai';

const writer = withQuotas(openai.chat('gpt-4o-mini'), budget, { identity: job.owner });
```

**Decision.** `withQuotas(model, budget, { identity })` wraps an SDK language model. Each `doGenerate` or `doStream` call gets its own attempt. Use `language` or `streamLanguage` and the supplied model's provider and ID. Direct jobs have no `requestedModel`. Keep the wrapper scoped to the verified identity. Share the underlying model and budget across jobs. For charges that require stable attribution, supply the same [server binding](browser-model-access-plan.md#stable-model-bindings) alongside `identity` in the third argument.

A job may carry independent authority, or it may depend on the user's current permissions. For revocable jobs, reload current access by stable user and account ID in the asynchronous `rules` callback on each attempt. Throw on revocation or lookup failure. An empty rule list would permit unmetered work. A static rule or a captured `job.owner` snapshot cannot detect a change between agent steps.

**Count at the model boundary.** Use SDK language model middleware. Reserve before invoking the supplied model, then read normalized usage from its result or the stream's finish part. Observe the stream in one pass with cancellation and backpressure intact. Preserve existing middleware and transport settings. Keep admission errors non-retryable when a quota is exhausted.

**What counts as one attempt?** The position of the wrapper determines what it can observe. Here the cache and any extra middleware are inside the wrapped model.

| One job asks for a reply | Model attempts | HTTP requests to the provider |
| --- | --- | --- |
| Ordinary generation | 1 | 1 |
| SDK retries a 429 once | 2 | 2 |
| Middleware serves a cached reply | 1 | 0 |
| Middleware makes two calls and returns the second reply | 1 | 2 |

The [offline checks](model-usage-and-limits-review.md#what-the-sdk-actually-reported) found the same visible token total for a cached result and two internal calls. Treat a result's usage as evidence about that result. For a quota on cache misses, place the cache outside `withQuotas` so a hit skips the wrapped model entirely. For jobs where replay is unsafe use `LLMAgent({ model: writer, maxRetries: 0 })` and check nested transports independently. Even a provider Fetch hook that rejects a redirect can surface a retryable SDK error. Another reservation cannot make duplicate work safe.

**Why wrap the model?** One wrapper works across SDK language providers and uses the same unit as the browser backend. The alternative, `createOpenAI(withQuotas(budget, { identity }))`, could stop a second HTTP submission inside the model. It needs provider-specific checks for URLs, payloads and streams. It still cannot see retries inside a remote gateway. Keep transport checks for specific guarantees that need them. Require proof of effective settings and a bound on all underlying charges before promising a hard spend limit.

Use one admission owner. `modelBackend()` applies the same checks to the registered model or voice backend. Pass the original model there, without `withQuotas`. A tool that starts independent work needs fresh admission. Start the job wrapper with V4 language models. Add other model and session interfaces only after verifying their start, result and cancellation paths.

## Rules and periods

Each rule has the shape `{ key, metric, limit, period: { start, end }, policyRevision? }`. The application derives a stable key from trusted context and supplies the calendar boundaries in its billing time zone. Include the start and exclude the end. A single request can count towards daily and weekly account limits and a monthly organization limit. Return all applicable rules together.

Seed each period's opening balance once in the shared store. All workers and sessions use the same settled and reserved amounts. Keep those records when a limit or alias target changes. Only split usage by model if the application chooses a model-specific key. For spend limits, keep the price and units used to admit each attempt so a later configuration change cannot reprice unfinished work.

| Metric | When it counts |
| --- | --- |
| `requests` | Count once on entry to the registered model's `doGenerate` or `doStream`, including a synchronous failure or cache hit inside the wrapper. A proven cancellation before dispatch costs zero. An SDK retry is a new attempt. A gateway's internal requests are outside this count. |
| `sessionStarts` | Count a confirmed provider-created session even if the answer never reaches the browser. |
| `grants` | Count confirmed credential issuance even if the application discards the result. A grant can allow several sessions. |

For a confirmed non-creation after dispatch, settle the relevant start or grant hold at zero. Retain the hold for uncertain outcomes. Separate job submission, polling and downloads. Check the full scope of grants across operations. Reject any route that could bypass a mandatory limit.

**By default, let an admitted request finish.** After validation, reserve the full enforceable maximum against all applicable hard limits in one transaction. If a reply may use 500 output tokens and only 300 remain, decline before dispatch. Check the effective provider fields, choices and possible routes. Decline if the store is unavailable or the required maximum is unknown. A soft threshold can allow the last request to exceed it.

Use fixed periods expressed as `Date` values. Key balances by application namespace, key, metric, unit and both period boundaries. Distinguish account keys from organization keys. Use integer quantities and fixed currency units. Concurrency needs an active count that survives midnight. Rolling windows and alerts can follow.

**Check time and policy inside the reservation transaction.** Use one trusted store clock for the instant of admission. Check `start <= now < end` on every hold and verify each limit and applicable policy revision against current policy. For fixed allowances the store can use its own configured limits. For changing allowances compare an opaque `policyRevision` string or validate against the current policy in the store. Cover the complete set of applicable rules, including a newly added organization limit. A rule revision identifies the allowance policy, independently of the model binding. Never use a revision as a fresh balance key. If a changed billing zone or rule reshapes a period, migrate its balance and outstanding holds before admitting against the replacement.

Deny stale or unverifiable rules without reserving or dispatching. Only after definite non-admission may a new attempt refresh identity and recompute the entire rule set together. A lost acknowledgement follows [reservation recovery](#store-contract). Existing attempts keep their original binding, tariff and periods.

## Store contract

Casai computes the amounts and owns the attempt lifecycle. The application supplies one transactional store shared by every worker. The proposed asynchronous interface has three operations.

| Method | Result and guarantees |
| --- | --- |
| `reserve({ attemptId, call, holds })` | Return `'admitted'`, `'denied'` or `'duplicate'`. Check every balance and persist the decision and any holds in one transaction. Only the first `'admitted'` permits dispatch. |
| `settle(attemptId, actuals, options?)` | Replace each supplied hold with its trusted final amount in the original period, releasing any unused remainder. Keep omitted holds reserved. Return `'pending'`, `'unresolved'` or `'settled'`. |
| `release(attemptId)` | Only the exclusive owner with proof of no dispatch can cancel the attempt. Atomically release its untouched holds and record cancellation, even if the reservation has not arrived. Return `'released'`. |

Each hold is `{ id, rule, amount }` with a unique ID within its attempt. Give the store only the accounting fields of the validated call, including any stable `binding`, route, target, payer, effective bounds and applicable tariff version. Exclude prompts, media and credentials. Each actual is `{ id, amount }`. Zero must be explicit. For example, settle the request count at dispatch and leave a 500-token hold pending until a trusted receipt reports 75. If a verified charge exceeds its hold, record the full charge, flag the violated bound and block further work that depends on it.

Use a server-generated attempt ID and one dispatch owner. Commit each write atomically. Identical replays never change balances. Reject conflicting amounts, unknown holds and impossible transitions. A repeated `reserve` for an admitted or cancelled ID returns `'duplicate'` and cannot authorize dispatch. A denied ID stays denied. A release after a lost denial is a no-op.

- **Before dispatch.** If the reservation acknowledgement is lost, stop. The exclusive owner that knows no worker has dispatched or can still dispatch calls `release(attemptId)`. Retry a lost release acknowledgement. The cancellation record must prevent a delayed `reserve` for that ID from creating a hold or allowing dispatch. Keep deduplication records through the full retry and recovery window. If another worker may have dispatched, reconcile instead.
- **After dispatch.** Omitted holds are `'pending'` while work is active. The optional `finished` flag defaults to `false`. At local completion, cancellation or failure, call `settle(id, actuals, { finished: true })` even if `actuals` is empty. Missing receipts now leave the attempt `'unresolved'`. A timeout or expired worker lease cannot prove that work stopped or cost zero. A late replay without `finished` cannot move an unresolved attempt back to pending. Retain all uncertain capacity, including a concurrent session slot until trusted closure.
- **Late evidence.** Settle each missing hold once in its original period. An attempt is `'settled'` when all holds have final amounts. Never reopen a finished attempt on replay. A [billing correction](browser-model-access-review.md#reconciling-usage) to a final amount belongs in a separate, audited adjustment keyed by source, scope, period and report revision. Apply the verified difference once. Never resubmit a different amount to `settle`.

Give a retry or later model call a new admission. Count a relay connection once across setup and upgrade. Settle on confirmed completion, even after midnight. Reconcile abandoned work after worker failure.

When the app withdraws access, refuse new requests, grants and connections. Reject unused application tickets at redemption. An existing socket can still carry new messages. A raw relay can cap connections, bytes and duration. A turn limit needs control of every way a new turn can start, including automatic replies. See [admission and revocation](browser-model-access-review.md#admission-and-revocation).

## Optional usage and session records

**A final count can precede a receipt.** Keep the three balance operations independent of evidence and session management. An application can implement all of them in one database. Generate an unambiguous server attempt ID even when only a session record is needed.

| Application needs | Proposed configuration |
| --- | --- |
| Request or session-start limits | `quotas: { store, rules }` |
| Durable per-attempt observations or reconciliation | Add `recordUsage` to the shared budget. Jobs and browser calls use the same callback. |
| Managed WebRTC ownership, stop, recovery or concurrency | Supply `sessions` on `modelBackend()`. Require a [stable binding](browser-model-access-plan.md#stable-model-bindings) on the managed registration. |
| Both advanced capabilities | Configure both independently. Each requires only its own records. |

Check dependencies before any provider work. Reject incompatible fixed settings at configuration. For a per-user entry or dynamic rule, check at resolution. For example, a concurrent WebRTC limit requires session recovery, while a daily start limit works without it. A session repository can also be used without quotas.

### Usage observations

`recordUsage(user, event): Promise<void>` acknowledges a durable append. Use the verified identity to scope the record. Browser requests and jobs write through the same budget, for example `const budget = { store, rules, recordUsage }`. Pass only accounting data. Exclude credentials, prompts, media and raw provider payloads.

| Event fields | Required meaning |
| --- | --- |
| `attemptId`, `evidenceId` | Server-owned string IDs. Reuse both on redelivery of the same evidence. |
| `operation`, `route`, `provider`, `model`, `requestedModel?`, `binding?` | Original [call identity](browser-model-access-plan.md#operation-identifiers). Jobs have no public name. Require a binding if later attribution depends on the configuration. |
| `source`, `observedAt`, `requestId?`, `sessionId?` | Trusted source identifier, observation time as a `Date` and available provider IDs. |
| `measurements` | List of `{ unit, coverage, amount? }`. Use a defined unit and `reported`, `estimated` or `missing` coverage. Supply the amount for reported and estimated values. Omit it for missing ones. A reported zero is explicit. |

When configured, call `recordUsage` for each dispatched attempt using this budget. At local completion report known quantities and gaps, including cancellation or an interrupted stream. A later receipt gets a new evidence ID for the same attempt. Deduplicate identical writes by attempt and evidence ID and reject conflicting reuse. Match the source, covered requests or session and unit before aggregation. Keep evidence separate when its overlap is unknown. Record [adjustments](#store-contract) separately. Never reopen a settled count or add successive cumulative reports together.

For a feature requiring this record, refuse missing configuration before work starts. Await durable acknowledgement or a transactional outbox before confirming that accounting is complete. On write failure retain uncertain holds, flag the gap and retry the same evidence only. Never replay a model request to reconstruct a receipt. Without the callback, use available observations for current settlement and leave gaps unknown. No historical reporting is implied.

### Managed WebRTC sessions

A starts-only limit needs no later lookup. Use `modelBackend({ authenticate, models, sessions })` to manage WebRTC setups on that handler. Each WebRTC entry then needs a stable binding. Other operations need no session records. Add `quotas: budget` when applying limits.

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
| Named duplex stream | Count one admission across setup and upgrade. The server runs the registered model and can observe bytes, time and available SDK usage. For a voice relay, enforce any turn limit at every point that can start work. |
| Direct credential or WebRTC | Limit issuance or server-created sessions. Require a verified provider restriction for any further hard limit, or cover every possible use in the reservation. Browser reports are advisory. |
| Gateway or fallback | Apply the checks to every allowed route and payer. If several attempts can incur charges, cover their combined exposure. See [routing and billing](model-usage-and-limits-review.md#routing-and-billing). |

Use the [same public name](browser-model-access-plan.md#how-casai-chooses-a-route) for a live operation. Choose an eligible server route when a direct grant is too broad. `forceProxy` keeps traffic on the server but supplies no token or price guarantee on its own. Never weaken a required rule, change an explicitly selected voice transport or replay work already sent. If no eligible route can enforce the rule, explain which metric and operation are unsupported.

Keep application allowances and provider charges separate. An app can promise three server-created voice sessions per day on any supported provider. Charging for the exact audio seconds inside each session requires reliable session usage. Where only the first guarantee is available, show the number of starts and mark the duration unknown.

## Provider usage and estimates

Record coverage per unit. Keep known quantities, estimates and missing reports distinct, even when the SDK supplies a numeric total. Count each underlying charge once across steps, streams, callbacks, session updates and later reports. Keep the original target, billing source and provider IDs where available. Use the [SDK findings](model-usage-and-limits-review.md#what-the-sdk-actually-reported) when selecting a trusted observation point. Workflow telemetry can group these records later. Admission must still work when telemetry is disabled.

Use [provider reports](browser-model-access-review.md#provider-usage-reports) to check the application ledger in the background. The AI SDK reports usage for supported calls. The installed providers have no common API for looking up a key's spending. Make historical reporting optional and specific to the provider and product. Keep administrative credentials on the server.

Use a dedicated key where separate billing justifies it. A shared key can cover several customers, other applications and simultaneous sessions. A key report alone cannot tell which customer used those resources. Even a dedicated key can have unreported charges. Never use a delayed total to approve the next request or release an active WebRTC slot.

- **Estimated usage** equals a reconciled opening amount plus completed charges outside that amount plus estimated consumption on unfinished work. Add only amounts known to be missing from the report.
- **Available for new work** equals the limit less settled usage and outstanding reservations. A reservation already covers the estimate for that work. Never deduct both.

Match the same scope, unit, currency and period. Replace overlapping reports when their coverage is known. If the provider cannot identify included requests or a reliable cutoff, compare totals separately and investigate discrepancies. The time of the last poll says nothing about which charges have arrived. Strict limits require control of every charge in scope. See the [worked example](browser-model-access-review.md#reconciling-usage) and [LiteLLM findings](browser-model-access-review.md#litellm-implementation).

## Acceptance criteria

1. Reproduce the [concurrent admission and period checks](browser-model-access-review.md#quotas-across-sessions) across workers. Test overlapping rules, opening balances, limit changes, short days, boundary instants and a full organization allowance. A denial changes no balance. Delay one rules lookup past midnight or a downgrade and admit a competing request. Reject the old period or revision atomically. Repeat with a changed billing zone.
2. Compete for one allowance through a browser request and a direct server job. Verify one admission per controlled model attempt, including SDK retries. Count independent tool calls separately and each relay once. Exercise an inner retry and a cache hit. Refuse hard upstream limits that neither the model nor a trusted transport can enforce. Check the original period and target after alias changes. Withdrawing access stops new work while an admitted reply finishes. Check a proven pre-dispatch cancellation, a synchronous failure, revocation between steps, redirect refusal with retries on and off, and a late grant after abort.
3. Lose the reserve acknowledgement. Race release against a late reserve and replay both. Verify no dispatch and no orphaned hold. Repeat after possible dispatch and retain the hold. Test partial settlement, lost replies, worker failure and a stream ending without usage. Verify `pending` → `unresolved` → `settled` with a late receipt. Reject conflicting settlements. Replay [overlapping and corrected reports](browser-model-access-review.md#reconciling-usage) and apply one adjustment. No stale report or unverified disconnect may release capacity.
4. Run the [usage probe](model-usage-and-limits-review.md#reproduction) on each candidate SDK stack. Cover a missing step, a missing stream receipt, an explicit zero and an unpriced charge. Disabling telemetry or forging browser totals must leave enforcement intact.
5. Test gateway retries, payer changes, simultaneous grants, use across a period boundary and automatic turns. Refuse unbounded routes before dispatch. Require [provider verification](browser-model-access-review.md#before-shipping) for each advertised hard limit.
6. Run count-only browser and server calls without either advanced interface. Test a managed session without quotas. Enable each interface alone and then together. Finalize a request count before its usage arrives. Retry lost evidence writes, restore a managed session after restart and refuse a different account. Test changed bindings, failed saves, simultaneous stops and late closure without reopening a finalized count. No dependent capability may start without its required integration.
