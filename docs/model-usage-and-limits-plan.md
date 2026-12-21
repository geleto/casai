# Model usage and limits

**Proposal · December 21, 2026.** [Roadmap](plan.md#phase-dependencies-and-implementation-order) · [SDK and provider findings](model-usage-and-limits-review.md) · [Shared-store experiments](browser-model-access-review.md#quotas-across-sessions)

An account with one request left can spend it in the browser, a server task or a background job. Give all three the same rules and store. Only one request may start, even on different workers.

**First milestone.** Count calls to the registered model and server-created sessions. Reserve before dispatch and settle once. Track missing usage from the start. Offer hard token or spend limits only for [routes that can bound the charge](#what-a-route-can-guarantee).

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

Supply a fixed array of rules or a synchronous or asynchronous `rules(user, call)`. The handler passes the same verified identity and [validated call](browser-model-access-plan.md#operation-identifiers) as `authorize`. A failed lookup or unavailable store stops the call. Constructing a handle or setup URL consumes no quota. Enforce limits on the server even when callers skip the browser helper. `viaBackend()` takes no budget.

### Direct server calls

Move `{ rules, store }` into a shared `budget`. For a server job, wrap its language model once and take the identity from trusted job context.

```ts
import { withQuotas } from 'casai/server';
import { openai } from '@ai-sdk/openai';

const writer = withQuotas(openai.chat('gpt-4o-mini'), budget, { identity: job.owner });
```

**Decision.** `withQuotas(model, budget, { identity })` wraps an SDK language model. Each `doGenerate` or `doStream` call gets its own attempt. Use `language` or `streamLanguage` and the supplied model's provider and ID. Direct jobs have no `requestedModel`. Keep the wrapper scoped to the verified identity. Share the underlying model and budget across jobs.

**Count at the model boundary.** Use SDK language model middleware. Reserve before invoking the supplied model, then read normalized usage from its result or the stream's finish part. Observe the stream in one pass with cancellation and backpressure intact. Preserve existing middleware and transport settings. Keep admission errors non-retryable when a quota is exhausted.

**What counts as one attempt?** The position of the wrapper determines what it can observe. Here the cache and any extra middleware are inside the wrapped model.

| One job asks for a reply | Model attempts | HTTP requests to the provider |
| --- | --- | --- |
| Ordinary generation | 1 | 1 |
| SDK retries a 429 once | 2 | 2 |
| Middleware serves a cached reply | 1 | 0 |
| Middleware makes two calls and returns the second reply | 1 | 2 |

The [offline checks](model-usage-and-limits-review.md#what-the-sdk-actually-reported) found the same visible token total for a cached result and two internal calls. Treat a result's usage as evidence about that result. For a quota on cache misses, place the cache outside `withQuotas` so a hit skips the wrapped model entirely.

**Why wrap the model?** One wrapper works across SDK language providers and uses the same unit as the browser backend. The alternative, `createOpenAI(withQuotas(budget, { identity }))`, could stop a second HTTP submission inside the model. It needs provider-specific checks for URLs, payloads and streams. It still cannot see retries inside a remote gateway. Keep transport checks for specific guarantees that need them. Require proof of effective settings and a bound on all underlying charges before promising a hard spend limit.

Use one admission owner. `modelBackend()` applies the same checks to the registered model or voice backend. Pass the original model there, without `withQuotas`. A tool that starts independent work needs fresh admission. Start the job wrapper with V4 language models. Add other model and session interfaces only after verifying their start, result and cancellation paths.

## Rules and periods

Each rule has the shape `{ key, metric, limit, period: { start, end } }`. The application derives a stable key from trusted context and supplies the calendar boundaries in its billing time zone. Include the start and exclude the end. A single request can count towards daily and weekly account limits and a monthly organization limit. Return all applicable rules together.

Seed each period's opening balance once in the shared store. All workers and sessions use the same settled and reserved amounts. Keep those records when a limit or alias target changes. Only split usage by model if the application chooses a model-specific key. For spend limits, keep the price and units used to admit each attempt so a later configuration change cannot reprice unfinished work.

Define what each metric counts. For example, `requests` counts admitted model attempts, `sessionStarts` counts provider sessions the server creates and `grants` counts credentials issued. A request to a gateway counts once here even if the gateway tries multiple providers. A job submission, status check and download have different purposes. Classify them before counting. Check the full scope of grants across operations. Reject any route that could bypass a mandatory limit, including a separate grant that permits additional sessions.

**By default, let an admitted request finish.** After validation, reserve the full enforceable maximum against all applicable hard limits in one transaction. If a reply may use 500 output tokens and only 300 remain, decline before dispatch. Check the effective provider fields, choices and possible routes. Decline if the store is unavailable or the required maximum is unknown. A soft threshold can allow the last request to exceed it.

Start with fixed periods expressed as `Date` values. Key balances by application namespace, key, metric, unit and both period boundaries. Distinguish account keys from organization keys. Load current policy and reject conflicting versions. Use integer quantities and fixed currency units. Concurrency needs a separate active count that survives midnight. Rolling windows and soft alerts can follow.

## Store contract

Casai computes the amounts and owns the attempt lifecycle. The application supplies one transactional store shared by every worker. The proposed asynchronous interface has three operations.

| Method | Result and guarantees |
| --- | --- |
| `reserve({ attemptId, call, holds })` | Return `'admitted'`, `'denied'` or `'duplicate'`. Check every balance and persist the decision and any holds in one transaction. Only the first `'admitted'` permits dispatch. |
| `settle(attemptId, actuals, options?)` | Replace each supplied hold with its trusted final amount in the original period, releasing any unused remainder. Keep omitted holds reserved. Return `'pending'`, `'unresolved'` or `'settled'`. |
| `release(attemptId)` | Only the exclusive owner with proof of no dispatch can cancel the attempt. Atomically release its untouched holds and record cancellation, even if the reservation has not arrived. Return `'released'`. |

Each hold is `{ id, rule, amount }` with a unique ID within its attempt. Persist only the accounting fields of `call`, including route, target, payer, effective bounds and applicable tariff version. Exclude prompts, media and credentials. Each actual is `{ id, amount }`. Zero must be explicit. For example, settle the request count at dispatch and leave a 500-token hold pending until a trusted receipt reports 75. If a verified charge exceeds its hold, record the full charge, flag the violated bound and block further work that depends on it.

Use a server-generated attempt ID and one dispatch owner. Commit each write atomically. Identical replays never change balances. Reject conflicting amounts, unknown holds and impossible transitions. A repeated `reserve` for an admitted or cancelled ID returns `'duplicate'` and cannot authorize dispatch. A denied ID stays denied. A release after a lost denial is a no-op.

- **Before dispatch.** If the reservation acknowledgement is lost, stop. The exclusive owner that knows no worker has dispatched or can still dispatch calls `release(attemptId)`. Retry a lost release acknowledgement. The cancellation record must prevent a delayed `reserve` for that ID from creating a hold or allowing dispatch. Keep deduplication records through the full retry and recovery window. If another worker may have dispatched, reconcile instead.
- **After dispatch.** Omitted holds are `'pending'` while work is active. The optional `finished` flag defaults to `false`. At local completion, cancellation or failure, call `settle(id, actuals, { finished: true })` even if `actuals` is empty. Missing receipts now leave the attempt `'unresolved'`. A timeout or expired worker lease cannot prove that work stopped or cost zero. A late replay without `finished` cannot move an unresolved attempt back to pending. Retain all uncertain capacity, including a concurrent session slot until trusted closure.
- **Late evidence.** Settle each missing hold once in its original period. An attempt is `'settled'` when all holds have final amounts. Never reopen a finished attempt on replay. A [billing correction](browser-model-access-review.md#reconciling-usage) to a final amount belongs in a separate, audited adjustment keyed by source, scope, period and report revision. Apply the verified difference once. Never resubmit a different amount to `settle`.

Give a retry or later model call a new admission. Count a relay connection once across setup and upgrade. Settle on confirmed completion, even after midnight. Reconcile abandoned work after worker failure.

When the app withdraws access, refuse new requests, grants and connections. Reject unused application tickets at redemption. An existing socket can still carry new messages. A raw relay can cap connections, bytes and duration. A turn limit needs control of every way a new turn can start, including automatic replies. See [admission and revocation](browser-model-access-review.md#admission-and-revocation).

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

1. Reproduce the [concurrent admission and period checks](browser-model-access-review.md#quotas-across-sessions) across workers. Test overlapping rules, opening balances, limit changes, short days, boundary instants and a full organization allowance. A denial changes no balance.
2. Compete for one allowance through a browser request and a direct server job. Verify one admission per controlled model attempt, including SDK retries. Count independent tool calls separately and each relay once. Exercise an inner retry and a cache hit. Refuse hard upstream limits that neither the model nor a trusted transport can enforce. Check the original period and target after alias changes. Withdrawing access stops new work while an admitted reply finishes.
3. Lose the reserve acknowledgement. Race release against a late reserve and replay both. Verify no dispatch and no orphaned hold. Repeat after possible dispatch and retain the hold. Test partial settlement, lost replies, worker failure and a stream ending without usage. Verify `pending` → `unresolved` → `settled` with a late receipt. Reject conflicting settlements. Replay [overlapping and corrected reports](browser-model-access-review.md#reconciling-usage) and apply one adjustment. No stale report or unverified disconnect may release capacity.
4. Run the [usage probe](model-usage-and-limits-review.md#reproduction) on each candidate SDK stack. Cover a missing step, a missing stream receipt, an explicit zero and an unpriced charge. Disabling telemetry or forging browser totals must leave enforcement intact.
5. Test gateway retries, payer changes, simultaneous grants, use across a period boundary and automatic turns. Refuse unbounded routes before dispatch. Require [provider verification](browser-model-access-review.md#before-shipping) for each advertised hard limit.
