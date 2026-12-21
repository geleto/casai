# Model usage and limits

**Feasibility review · December 20–21, 2026** · [Browser access plan](browser-model-access-plan.md#quotas-and-work-in-progress) · [Experiments](#what-the-sdk-actually-reported) · [AI SDK outlook](#what-to-wait-for) · [Provider support](#where-provider-support-pays-off) · [Pricing](#how-to-get-prices)

**Use one quota system across providers. Promise exact figures only for work the server controls or can verify.** Casai can enforce an account's daily request allowance and an organization's monthly allowance together. It cannot promise an exact bill or a strict dollar ceiling for every model and route.

Suppose two users each receive a temporary credential. One never connects. The other opens several sessions. If the provider allows reuse and supplies no trusted redemption record, both leave the same evidence on the application server. The server cannot rely on either browser to report what happened. Moving **only the individual model request** to the server often solves the observation problem while leaving the workflow in the browser.

## What to build

1. **One server admission path.** Keep the planned `{ rules, store }` on `modelBackend()` and `withQuotas()`. Share it across servers, jobs and sessions. Keep `viaBackend({ quotas })` local and advisory. Use the [same rule shape](browser-model-access-plan.md#quotas-and-work-in-progress) for daily, weekly and monthly windows and any account or organization key.
2. **One record per admitted attempt.** Observe provider usage at the most reliable available point. Preserve partial results. An account can have a known request count, a partial token total and unknown spend on the same run.
3. **Small integrations for missing facts.** Use the AI SDK for inference and normalization. Add code for a protocol or billing product when Casai needs a particular restriction, receipt or recovery operation. Keep model limits and rates in versioned data where possible. Expose support per operation and route.
4. **Two separate totals.** The application may sell three sessions, 100 requests or a fixed number of credits per job. Those can be exact even when supplier costs vary. Show supplier usage separately. When selling actual provider usage, offer only routes with adequate attribution and a policy for missing charges.

| Question | Reliable answer |
| --- | --- |
| How much work did we allow? | Count controlled admissions, grants, sessions and tool calls by their own units. Distinguish accepted, failed and completed work. |
| What did it consume? | Report the quantity, unit, source and coverage. For example, **8 known tokens across 2 steps, 1 step missing usage**. Keep text, audio, images, characters, seconds and provider credits distinct. |
| What did it cost? | Prefer a matched provider or gateway charge. Otherwise show a priced estimate with the model, tariff and date. Reconcile against billing reports when available. |
| May we start the next call? | Check every mandatory rule atomically against settled amounts and outstanding reservations. If no permitted route can bound the next call, decline it. |

**Choose the clock for each measure.** Daily and monthly allowances use the application's calendar. A rolling last-minute limit needs timestamps or time buckets in the shared store. Concurrency counts active work across resets. Provider rate limits may count tokens differently and can reject an otherwise authorized request. For latency, distinguish the server's dispatch to first provider output from the user's wait for text or playable audio. A direct media session exposes neither playback nor first audio to a setup-only server.

### Where to measure

For server-side model calls, use [SDK middleware](https://ai-sdk.dev/docs/ai-sdk-core/middleware) where supported and the actual dispatch path for enforcement. A hook around `doGenerate` or `doStream` sees a model attempt. A transport sees HTTP submissions or socket connections. Neither alone identifies every charge. Choose one admission owner, link subsequent observations to it and avoid a second reservation in a nested hook. Enforce the final settings after model selection and option overrides.

| Browser path | Recommended handling |
| --- | --- |
| `createOpenAI(viaBackend()).chat('writer')` | Keep the proposed transparent proxy. Count attempts on the backend. For trusted token counts read the provider's final JSON or streaming usage there, or look up a provider receipt. The normalized SDK result exists in the browser. |
| Many providers need trusted text usage | Consider running the AI SDK provider adapter on the backend. Send one allowed model call at a time and stream normalized parts back. See the [comparison below](#a-shared-path-for-browser-text). |
| Relayed WebSocket | Count one connection across setup and upgrade. For suitable realtime models, reuse the SDK's per-connection event parser on **provider-to-server** messages. Control messages and automatic turn creation separately. Other speech protocols may need their own decoder. |
| Server-created WebRTC | Admit the offer and record the provider session ID. Media can flow directly. Use a trusted side connection, signed provider event or lookup if available. Setup alone supplies no duration or token count. |
| Direct temporary credential | Charge issuance against a grant allowance. For stronger rules, cover every permitted session, model, tool, update, reconnect and overlap with earlier grants. A one-use application relay ticket authorizes one upgrade only. |
| User's own key used entirely in the browser | Offer local statistics and warnings. An application server cannot enforce a budget on traffic that bypasses it. |

### A shared path for browser text

**Keep the existing proxy for the first supported endpoints.** For broad, trusted text statistics, the most promising additional route is a thin implementation of the SDK's [language model interface](https://github.com/vercel/ai/blob/ai@7.1.15/packages/provider/src/language-model/v4/language-model-v4.ts). The browser still runs `LLMAgent`, scripts, tool execution and streaming UI. Only a prepared model call crosses the boundary. The backend resolves a permitted alias, validates the request, reserves capacity, invokes the corresponding AI SDK adapter once and reads its normalized result or `finish` part. The browser receives deltas immediately.

The [offline probe](#reproduction) exercised this approach with three adapters and a text-only JSON boundary. It needed one observer and no provider-specific response parser in Casai. A [Chrome trial](#browser-trial) then kept the same browser agent across all three adapters. The transparent proxy preserves native provider requests, headers and media streaming. Its backend would need to understand each response protocol or obtain an independent receipt.

**Decision for implementation.** A caller who needs a particular provider's options can keep `openai.chat('writer')`. A caller who wants the server to switch between incompatible providers could choose a server-resolved model such as `access.languageModel('writer')`. The latter is an illustration for discussion. It would add a wire protocol and a public method. Neither is required for basic quotas. Revisit this option when a second provider needs trusted streaming text statistics.

Limit the first trial to text. Validate allowed options, prompts, tool definitions and provider-hosted features. Never deserialize executable tools or accept arbitrary destinations, secrets or headers. Handle protocol versions, media references, errors, cancellation, backpressure and request IDs explicitly. A single pass over the stream should observe usage without buffering the answer or draining an abandoned response. Direct access to such an endpoint still grants an authorized user access to the permitted model.

### Routing and billing

- **A changed alias** selects a new target for later calls. Pin the actual model, route, payer, units and rate version on each admitted attempt. Recheck provider-specific overrides. In a [local test](browser-model-access-review.md#quotas-across-sessions), `maxOutputTokens: 512` became `max_completion_tokens: 768`. Inspect choices, batch size, hosted tools, server-side state and automatic follow-ups as well.
- **A retry or fallback controlled by Casai** needs a new reservation before dispatch. A timeout after dispatch can leave the first charge outstanding. Give the new attempt its own ID, linked to the same operation. Disable or account for nested retries.
- **A gateway can make hidden attempts.** If only one route can charge, reserve the maximum across eligible routes. If several may charge, reserve the maximum combined cost of an allowed sequence. For example, a 4-credit primary and a 7-credit fallback require 7 credits if billing is exclusive and up to 11 if both can charge once. With 8 left, the latter route is unsafe. Restrict the route or refuse it if the maximum is unknown.
- **A grant can cross midnight.** Three grants issued yesterday and three today can permit six starts today. Align opening windows with the period, account for outstanding grants, or enforce actual starts at redemption. Expiry of the opening window alone cannot free a concurrency slot for an active session.

Keep an internal attempt ID even before the provider assigns an ID. Bind the authenticated account, operation, rule windows and reservation before sending. Store provider IDs on receipt, scoped to the issuer and account. Deduplicate by charge or event identity. Apply increments once, replace cumulative snapshots, and let corrections revise earlier entries. A replayed grant request, retransmitted receipt and deliberate new model call need different treatment. A retry of a local database transaction must never repeat a provider call.

After a crash or lost stream, keep the uncertain amount reserved. Seek a trusted final receipt. If it never arrives, a conservative policy can consume the reserved maximum for **allowance** purposes while leaving the supplier charge unknown. Never invoice a user for a guessed actual charge. Keep unresolved work visible for review. A strict monetary ceiling also needs reliable upper prices for every charge, including minimums, rounding and surcharges. Use exact decimal or scaled integer accounting with explicit currency.

Use the [reconciliation example](browser-model-access-review.md#reconciling-usage) when importing totals. The last reported balance plus an estimate is useful for forecasting only when their coverage is disjoint. A delayed key total cannot safely release a reservation or attribute a shared bill to one user.

## What the SDK actually reported

**Reproduced locally with mocked provider traffic** using the installed AI SDK 7.0.183 and an isolated 7.1.15 installation. The same tests passed on both unless a version is identified. No paid calls or account data were used.

| Probe | Observation | Consequence |
| --- | --- | --- |
| `generateText` with one HTTP 429 then success | 2 fetches, 2 model middleware calls and 2 telemetry execution wrappers. One start callback, one end callback and one SDK step. Throwing from the start callback did not block dispatch. | Enforce in a mandatory call path. Counters at different layers measure different events. |
| Per-call telemetry disabled or replaced | Both paths bypassed the global execution wrapper. | Use [telemetry](https://ai-sdk.dev/docs/ai-sdk-core/telemetry) for diagnostics. A global subscriber cannot protect a shared budget. |
| Streaming provider error before output, one retry allowed | 7.0.183 surfaced the error after one attempt. 7.1.15 retried and returned text. | Recheck attempts on upgrade, even with unchanged SDK options. |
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
- **Workflow statistics.** Join by trusted operation and attempt IDs. Use [Cascada call ancestry](plan.md#phase-10-async-call-context-and-deadlines) for grouping when available. Out-of-order scatter results can acquire a position later. Neither the position nor reading a second result view should create a charge. As in [OpenTelemetry's aggregation guidance](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/README.md#how-to-aggregate-token-usage), avoid adding parent totals to the same child usage. Keep counts, timing and opaque IDs by default. Exclude prompts, media, credentials and unrestricted provider payloads.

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

**Start with the first public AI SDK 8 beta.** March or April 2027 is a planning estimate. [Vercel's release schedule](https://vercel.com/blog/ai-sdk-7-1) places the next stable major in June 2027. No beta date was announced as of December 21, 2026. The [npm publication history](https://registry.npmjs.org/ai) shows the first [AI SDK 7 beta](https://github.com/vercel/ai/blob/ai@7.0.0-beta.0/packages/ai/package.json) on March 5, 2026, 112 days before the [June 25 stable release](https://vercel.com/blog/ai-sdk-7).

Check the actual version before installing. On December 21, `ai@beta` still pointed to `7.0.0-beta.187`. When an `8.0.0-beta.*` build appears, pin it and compatible provider packages in an isolated installation. Rerun the [comparison](#reproduction) against the stable stack, then check again at stable release. Treat issues and unmerged changes as possibilities. No published commitment to universal billing, credential revocation or hard cross-provider limits was found.

| Upstream work | Impact on Casai |
| --- | --- |
| **Shipped** in [7.1.3 and 7.1.5](https://github.com/vercel/ai/blob/ai@7.1.15/packages/ai/CHANGELOG.md) | `tokenUsage()` helps display known usage. Early stream retries make dispatch-level checks more important. Neither removes the need for trusted reservations. |
| **Tracked** [provider-aware input counting #19376](https://github.com/vercel/ai/issues/19376), [confirmed by a maintainer](https://github.com/vercel/ai/pull/12176#issuecomment-5736956620) | Defer building a general tokenizer registry. Prefer counting the complete prepared input including tools and media. Reuse a future SDK hook where available. Counts can differ from billed usage. |
| **Open** [provisional usage #21792](https://github.com/vercel/ai/pull/21792), [completed steps on abort #21778](https://github.com/vercel/ai/pull/21778), [partial step #25279](https://github.com/vercel/ai/issues/25279) | Better partial results could reduce unknowns. A provider that never delivered final usage still leaves an unresolved charge. |
| **Open** [raw usage #21780](https://github.com/vercel/ai/pull/21780), [transcription #23542](https://github.com/vercel/ai/pull/23542), [decision refusals #25621](https://github.com/vercel/ai/pull/25621) | Remove extraction code after verifying the replacement against the actual adapters. The earlier [proposal to flag incomplete totals](https://github.com/vercel/ai/pull/23034) closed without merging. |
| **Proposed** [retry controls #25721](https://github.com/vercel/ai/pull/25721), [Gateway token binding #16284](https://github.com/vercel/ai/pull/16284), [typed provider options for v8 #26157](https://github.com/vercel/ai/issues/26157) | Revisit route selection, attribution and configuration validation. Server policy must still validate untrusted requests and cover any hidden attempts. |

**Proceed with admission, reporting coverage and reconciliation independently of the SDK roadmap.** Import prices where useful. Defer maintaining a catalogue, writing tokenizers and committing to a remote model API. A [maintainer's earlier pricing rationale](https://github.com/vercel/ai/issues/3932#issuecomment-2514160933) also explains why rates should be versioned outside SDK releases.

## Reproduction

Run the [manual probe](../tests/fixtures/model-usage-probe.mjs) from the repository root in a fresh Node process. It supplies all responses locally and checks the observed behavior. Revisit any changed assertion before adopting a new version.

| Stack | `ai` | `@ai-sdk/openai` | `anthropic` | `google` | `elevenlabs` | `gateway` |
| --- | --- | --- | --- | --- | --- | --- |
| Casai | 7.0.183 | 4.0.125 | 4.0.110 | 4.0.128 | 3.0.90 | 4.0.156 |
| Isolated comparison | 7.1.15 | 4.0.141 | 4.0.125 | 4.0.146 | 3.0.101 | 4.0.176 |

All adapter packages use the `@ai-sdk/` scope. With Node 24.14.1, run `node tests/fixtures/model-usage-probe.mjs`. To compare, install the second row under an isolated prefix and pass its directory as the sole argument. Production dependencies and the lockfile are unchanged.

The separate [browser trial](#browser-trial) used local files under `.cache/model-routing`, excluded from Git. With those files present, set `CASAI_RECORDER_BROWSER=chrome` and run `node --import tsx/esm --conditions=casai-source .cache/model-routing/rpc-usage-final.mjs`. The versioned probe needs no browser.

**Before adoption.** Retest the chosen SDK versions. If the remote model path is selected, port the Chrome cases to integration tests and verify backpressure, bounded memory, malformed input, cancellation races and authorization. For each advertised hard cap, run the [shared-store and live-provider gates](browser-model-access-review.md#before-shipping) with an authorized test account. Include competing grant redemptions, resumption, model switching, lost receipts, provider-side charges and invoice reconciliation. Local fixtures establish SDK and routing behavior only.
