# Browser model access

**Proposal · Updated December 21, 2026.** [Roadmap](plan.md#phase-dependencies-and-implementation-order) · [Prototype results and open checks](browser-model-access-review.md) · [Usage and limits review](model-usage-and-limits-review.md)

Configure browser access once and keep using the AI SDK's provider factories. Chat, file transcription and complete speech go through the application server. For supported live connections, the server can issue a short-lived credential or relay the stream. It can also [require the proxy](#require-the-proxy). If no permitted route is available, the operation stops.

The server can [give models stable names](#model-aliases) and [set quotas](#quotas-and-work-in-progress) on the same handler. Changing a name's target affects new requests. [Native voice sessions](#voice-sessions) select their transport explicitly. With [server-created WebRTC](#server-created-webrtc), the application can limit new sessions while audio flows directly between the browser and provider.

## What browser access exposes

An authorized user can call the endpoint outside the app's UI and spend the app's provider budget. Treat every accepted field as user-controlled, including system messages, tool definitions and generation settings. Keep private instructions and privileged tool execution in server-side components. Authorize each tool action independently.

The server can limit how often it issues credentials. Once a browser connects directly, the provider controls what that credential can do. For example, an [OpenAI client secret](https://developers.openai.com/api/reference/resources/realtime/subresources/client_secrets/methods/create) for voice or transcription can start multiple sessions before expiry. Sessions can outlive the secret and the client can change settings. A single-use speech token also provides no application-enforced limit on text sent over the open socket. If a limit is mandatory, use a route that can enforce it or decline the operation.

## Application code

`modelBackend()` creates an HTTP handler. `viaBackend()` supplies browser settings to provider factories. The helpers and import paths below are proposed. No implementation phase has been assigned. See the [review](browser-model-access-review.md#aliases-and-backend-quotas) for the scope of the type checks and local experiments.

### Server

Mount one POST handler at `/api/ai`. The application supplies `authorize(request, operation)` and keeps provider keys such as `OPENAI_API_KEY` and `ELEVENLABS_API_KEY` on the server. The callback authenticates the user and returns `true` only for permitted operations.

```ts
import { modelBackend } from 'casai/server';
import { authorize } from './access.js';

export const POST = modelBackend({
  authorize,
  openai: { chat: ['gpt-4o-mini'] },
  elevenlabs: { speech: true },
});
```

This enables `openai.chat('gpt-4o-mini')`. The default `openai('gpt-4o-mini')` uses the separate Responses API. Leave it disabled until the server can check ownership of [stored context](https://developers.openai.com/api/docs/guides/conversation-state) such as `previous_response_id`. Omitted operations are unavailable.

The server checks each operation separately. These proposed settings define the maximum access. The application can narrow it in `authorize`. Each model list accepts plain IDs and optional [aliases](#model-aliases). The two transcription keys are provisional.

| Server setting | Operations and accepted values | Browser credential eligibility |
| --- | --- | --- |
| `openai.chat` | Chat Completions for a list of model IDs, including streamed replies | None. HTTP proxy only. |
| `openai.transcription` | [File transcription](https://developers.openai.com/api/docs/guides/speech-to-text) for a list of model IDs | None. HTTP proxy only. |
| `openai.streamTranscription` | [Live transcription](https://developers.openai.com/api/docs/guides/realtime-transcription) for a list of models or `true` for all models | Only `true` can qualify for the current client secret. A model list requires a relay that checks session updates. |
| `elevenlabs.speech` | Complete and streaming text-to-speech for a list of models or `true` for all models | Complete speech always uses HTTP. Only streaming speech with `true` can qualify for the [single-use token](https://elevenlabs.io/docs/api-reference/tokens/create). |
| `openai.realtime` | Voice token setup with an initial model ID or a configured `VoiceAgentBackend`. | Token mode requires approval of the full client secret scope. **The starting model is not a restriction.** |
| `openai.webrtc` | [WebRTC setup](#server-created-webrtc) for a list of compatible Live models. The handler authorizes each offer and uses `VoiceAgentBackend.createWebRTCSession()`. | None. Return the answer for this offer. Reject direct media under `forceProxy`. |

**A speech model list requires a relay for live speech.** With `speech: ['eleven_flash_v2_5']`, an HTTP-only host can still serve complete files. Check voice and format separately in `authorize` using the validated settings. Never issue a token that could bypass these restrictions.

**Open decision.** The prototype treats broad permission such as `speech: true` as consent to issue eligible credentials. Given the [limits on provider credentials](browser-model-access-review.md#admission-and-revocation), the recommendation is a separate server opt-in per live operation. Check the full scope before issuance. `forceProxy: true` always prevents issuance.

For a Node relay, call `POST.attachUpgrades(server, publicOrigin)` once at startup. Here `publicOrigin` identifies the public API, for example `https://api.example.com:8443`. The page opening the socket might be served from `https://app.example.com`. The host checks the [page origin](#websocket-relays) before dispatching matching upgrades. Leave other WebSocket routes with their owners.

### Browser

```ts
import { viaBackend } from 'casai/client';
import { createOpenAI } from '@ai-sdk/openai';
import { createElevenLabs } from '@ai-sdk/elevenlabs';
import { LLMAgent, SpeechGenerator } from 'casai';

const access = viaBackend();
const openai = createOpenAI(access);
const elevenlabs = createElevenLabs(access);

const writer = LLMAgent.asStream({ model: openai.chat('gpt-4o-mini') });
const voice = elevenlabs.speech('eleven_flash_v2_5');
const speak = SpeechGenerator.asStream({ model: voice });
const save = SpeechGenerator({ model: voice });

const reply = await writer('Describe the view from a mountain trail.');
const spoken = await speak(reply.textStream);
```

Play chunks from `spoken.audioStream` as they arrive. For a complete file, call `await save('Your report is ready.')`. The application never chooses a token type or copies credentials between calls. Direct calls, `.run()` and components invoked from Cascada all use the configured model.

### Model aliases

**Proposed example.** The browser requests `writer` and `support`. The backend chooses both models and allows each account 100 chat attempts and three WebRTC sessions per day. The app provides a shared store and looks up the account and its current day on the server.

```ts
import { modelBackend } from 'casai/server';
import { authorize, accountFor, store } from './access.js';

export const POST = modelBackend({
  authorize,
  quotas: {
    store,
    rules(request, { operation }) {
      const { accountId, today } = accountFor(request);
      return operation === 'webrtc'
        ? [{ key: accountId, metric: 'sessionStarts', limit: 3, period: today }]
        : [{ key: accountId, metric: 'requests', limit: 100, period: today }];
    },
  },
  openai: {
    chat: [{ alias: 'writer', model: 'gpt-4o-mini' }],
    webrtc: [{ alias: 'support', model: 'gpt-live-1' }],
  },
});
```

Use the imports from the [browser example](#browser). Pass `voiceOptions` to the native session or the planned `VoiceAgentClient`. Specify `api: 'live'` so the OpenAI adapter chooses the WebRTC-capable protocol for the name `support`.

```ts
const access = viaBackend();
const openai = createOpenAI(access);
const writer = LLMAgent.asStream({ model: openai.chat('writer') });
const voiceModel = openai.experimental_realtime('support', { api: 'live' });
const voiceOptions = { model: voiceModel, api: access.webrtc(voiceModel.modelId) };
```

Changing `writer` to target `gpt-4.1-mini` only requires a server configuration change. An existing stream finishes on its original model. A later attempt resolves the current target and checks authorization and quotas again. Changing targets preserves the account's usage. No automatic fallback or replay is implied.

- **Names are scoped to a provider and operation.** A string exposes that ID. An `{ alias, model }` entry exposes only the alias. Mix both forms when desired. Resolve exact names in one step. Reject duplicate public names at configuration time and unknown names before dispatch. Never accept a client-supplied destination or a second model selector.
- **Check the actual model.** Pass both `requestedModel` (public name) and `model` (resolved ID) to authorization and quota rules. Validate capabilities, options, grants and pricing against the resolved target. Keep that binding through setup, upgrade, streaming and settlement. Record the provider-reported model separately. Native response metadata may reveal the target.
- **Switch only between compatible models.** The SDK chooses instruction roles, output fields, streaming support and protocols before the transport sees a request. For example, the tested `writer` request used `max_tokens`, while `o3-mini` used `max_completion_tokens`. Reject an incompatible target before provider contact. A change of provider, operation or wire protocol requires an explicit client change.

**When the SDK requires a known ID**, it can reject an alias before Casai sees a request. For example, OpenAI live transcription rejects `transcription('dictation')`. The proposed optional `aliases` setting lets the SDK build the request with a recognized ID.

```ts
const access = viaBackend({ aliases: { 'gpt-transcribe': 'dictation' } });
const model = createOpenAI(access).transcription('gpt-transcribe');
```

The transport sends `dictation` to the backend. Configure `openai.streamTranscription: [{ alias: 'dictation', model: 'gpt-transcribe' }]` there and use a [relay that checks the model](#one-provider-two-transports). The browser mapping grants no access. A file transcription needs its own permission. To avoid a browser mapping altogether, the server can also use the SDK's recognized ID as the public name for a compatible replacement.

### Endpoint and authentication

For chat with an existing same-origin session, start with `createOpenAI(viaBackend())`. Use one of three forms to connect to the application server.

| Form | When to use it |
| --- | --- |
| `viaBackend()` | Use the default endpoint and same-origin session. |
| `viaBackend(endpoint)` | Change the path with `viaBackend('/api/models')` or supply a full URL such as `viaBackend('https://api.example.com:8443/ai')`. |
| `viaBackend(settings)` | Configure authentication, model aliases or local quotas, with or without a custom endpoint. |

The endpoint is the only positional argument. Include a custom port in the URL. All settings are optional.

| Setting | Default | Meaning |
| --- | --- | --- |
| `endpoint` | `'/api/ai'` | A path or absolute URL string for the application handler. |
| `headers` | No extra headers | A `HeadersInit` value or a zero-argument function that returns one synchronously or asynchronously. |
| `credentials` | `'same-origin'` | The browser's Fetch credentials mode. Use `'include'` for eligible cross-origin cookies or `'omit'` to leave cookies out. |
| `aliases` | Keep SDK IDs | A `Readonly<Record<string, string>>` from SDK ID to public name. Apply one exact lookup on supported model selectors, including `access.webrtc(id)`. Use separate settings if the same ID needs different names. |
| `quotas` | No local checks | Optional [local budget](#quotas-and-work-in-progress) for calls the helper handles. Server quotas apply independently. |

For bearer authentication, replace the `access` line in the browser example. The app's `getAccessToken()` function supplies the current user's token.

```ts
const access = viaBackend({
  endpoint: 'https://api.example.com:8443/ai',
  headers: async () => ({
    Authorization: `Bearer ${await getAccessToken()}`,
  }),
});
```

Resolve `headers` for each setup or proxy request Casai sends to the application. This lets the app refresh a token without recreating providers. If the callback fails, stop before sending the request. Keep these headers private to the backend transport. Exposing them as `access.headers` could send the user's token to a provider.

Add `X-Casai-Request: 1` to every setup and proxy POST made by `viaBackend()`. Require this header on those routes before reading the body, including multipart uploads. An ordinary cross-site form can submit `multipart/form-data` without a preflight. The [custom header](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#employing-custom-request-headers-for-ajaxapi) prevents that form from satisfying the route. Still authenticate the user, check the page origin and authorize the operation. Strip the marker before forwarding.

A different port is a different origin. The application handles [CORS preflights](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) for exact trusted page origins, POST and the required headers, including the marker. For cross-origin cookies, use `credentials: 'include'` and allow credentials for that exact origin. [Browser cookie rules](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch#including_credentials) still apply.

For a bearer-only app, the authenticated POST can also request a [single-use relay ticket](#websocket-relays). [Native voice sessions](#voice-sessions) handle transport selection explicitly.

### Require the proxy

Set `forceProxy: true` when provider traffic must pass through the application server. The host can measure bytes and duration there. Provider usage accounting is a separate concern.

```ts
export const POST = modelBackend({
  authorize,
  forceProxy: true,
  openai: { chat: ['gpt-4o-mini'] },
  elevenlabs: { speech: true },
});
```

Keep the browser example unchanged. The server proxies chat and complete speech over HTTP and needs the [upgrade handler](#server) for live speech. Relaying media increases server bandwidth and can add latency.

`forceProxy` defaults to `false`. It applies to every operation on the handler. Browser settings cannot override it. When enabled, never request or return a provider credential or direct URL for the browser. Proxy every step, including uploads, streams, polling, downloads and gateway requests. If any step is unavailable, stop. Changing the setting cannot revoke credentials already issued.

### Quotas and work in progress

**Start the AI SDK 8 integration with the first public beta.** Test it alongside the current stable stack using the [usage probe](model-usage-and-limits-review.md#reproduction). Check which counting, streaming and retry features have shipped before adding provider-specific code. [Timing and upstream work](model-usage-and-limits-review.md#what-to-wait-for)

**Set `quotas` on `modelBackend()`** to cover the handler's HTTP calls, grant issuance, relay admissions and [WebRTC setup](#server-created-webrtc). The [example](#model-aliases) uses `{ rules, store }`. Supply fixed rules or resolve them per call from the authenticated request and validated operation. Support synchronous and asynchronous resolution. The application owns the store and account lookup. A boolean authorization alone supplies no account identity.

| Where the budget is set | What it controls |
| --- | --- |
| `modelBackend({ authorize, quotas: budget, openai: models })` | Enforce the shared budget for work the handler admits. |
| `withQuotas(budget)` | Apply the same rules and store to direct server calls. For a background job, take the account from trusted job context. |
| `viaBackend({ quotas: localBudget })` | Optionally stop a call in the browser before sending it. Use a separate local store and the same rule shape. Never send local rules, balances or decisions to the server. |

Browser checks cover only operations that pass through the helper's transport hooks. They cannot measure later use of a direct credential. The SDK also posts native voice offers itself. Constructing `access.webrtc(id)` consumes no quota. Enforce the session limit at the setup endpoint even if the client skips every local check.

**Reserve each attempt once.** When the handler calls a provider or `VoiceAgentBackend`, it owns admission. Give it a transport without a second quota check for the same attempt. Independent calls through `createOpenAI()` or `createElevenLabs()` can use `withQuotas` against the same store. Compose existing transport hooks explicitly. Spreading two settings objects with `fetch` hooks would discard one. A model call made by a tool is new work.

Each rule has the shape `{ key, metric, limit, period: { start, end } }`. The application derives a stable key from trusted context and supplies the calendar boundaries in its billing time zone. Include the start and exclude the end. A single request can count towards daily and weekly account limits and a monthly organization limit. Return all applicable rules together.

Seed each period's opening balance once in the shared store. All workers and sessions use the same settled and reserved amounts. Keep those records when a limit or alias target changes. Only split usage by model if the application chooses a model-specific key. For spend limits, keep the price and units used to admit each attempt so a later configuration change cannot reprice unfinished work.

Define what each metric counts. For example, `requests` counts upstream attempts admitted by this server, `sessionStarts` counts provider sessions the server creates and `grants` counts credentials issued. A request to a gateway counts once here even if the gateway tries multiple providers. A job submission, status check and download have different purposes. Classify them before counting. Check the full scope of grants across operations. Reject any route that could bypass a mandatory limit, including a separate grant that permits additional sessions.

**By default, let an admitted request finish.** After validation, reserve the full enforceable maximum against all applicable hard limits in one transaction. If a reply may use 500 output tokens and only 300 remain, decline before dispatch. Check the effective provider fields, choices and possible routes. Decline if the store is unavailable or the required maximum is unknown. A soft threshold can allow the last request to exceed it.

Give every upstream attempt a server-owned ID. Retries and later model calls in an agent run need fresh admission. Count a relay connection once across setup and upgrade. Settle once against the original periods, even after midnight. Release unused capacity on confirmed completion or a known failure before dispatch. A lost connection after dispatch leaves the charge unresolved. Keep long-running reservations alive and reconcile abandoned work after worker failure. A timeout alone cannot prove the work was free.

When the app withdraws access, refuse new requests, grants and connections. Reject unused application tickets at redemption. An existing socket can still carry new messages. A raw relay can cap connections, bytes and duration. A turn limit needs control of every way a new turn can start, including automatic replies. See [admission and revocation](browser-model-access-review.md#admission-and-revocation).

#### What a route can guarantee

Use one store and one admission check across routes. For each required metric, establish **who can enforce a maximum before work starts** and **what trusted evidence can settle it afterward**. These answers depend on the operation, route, credential and actual target. A precise receipt can arrive too late to enforce a limit. Conversely, a server can enforce a start limit without ever learning the final bill.

| Route | What the server can count or limit |
| --- | --- |
| Server SDK call | Admit each controlled attempt. Collect provider usage from the individual result or stream. Check the effective provider limits before dispatch. |
| HTTP through `viaBackend()` | Count allowed submissions. The SDK normally parses the response in the browser. For trusted usage, read the necessary provider fields on the server or use a trusted receipt lookup. |
| WebSocket relay | Count admissions, bytes and time connected to the relay. Use provider events for turns and usage. Enforcing turn limits also requires control over new work on the open socket. |
| Direct credential or WebRTC | Limit issuance or server-created sessions. Require a verified provider restriction for any further hard limit, or cover every possible use in the reservation. Browser reports are advisory. |
| Gateway or fallback | Apply the checks to every allowed route and payer. If several attempts can incur charges, cover their combined exposure. See [routing and billing](model-usage-and-limits-review.md#routing-and-billing). |

Prefer a compatible controlled route when a direct grant is too broad. `forceProxy` keeps traffic on the server but supplies no token or price guarantee on its own. Never weaken a required rule, change an explicitly selected voice transport or replay work already sent. If no eligible route can enforce the rule, explain which metric and operation are unsupported.

Keep application allowances and provider charges separate. An app can promise three server-created voice sessions per day on any supported provider. Charging for the exact audio seconds inside each session requires reliable session usage. Where only the first guarantee is available, show the number of starts and mark the duration unknown.

#### Provider usage and estimates

Record coverage per unit. Keep known quantities, estimates and missing reports distinct, even when the SDK supplies a numeric total. Count each underlying charge once across steps, streams, callbacks, session updates and later reports. Keep the original target, billing source and provider IDs where available. Use the [SDK findings](model-usage-and-limits-review.md#what-the-sdk-actually-reported) when selecting a trusted observation point. Workflow telemetry can group these records later. Admission must still work when telemetry is disabled.

Use [provider reports](browser-model-access-review.md#provider-usage-reports) to check the application ledger in the background. The AI SDK reports usage for supported calls. The installed providers have no common API for looking up a key's spending. Make historical reporting optional and specific to the provider and product. Keep administrative credentials on the server.

Use a dedicated key where separate billing justifies it. A shared key can cover several customers, other applications and simultaneous sessions. A key report alone cannot tell which customer used those resources. Even a dedicated key can have unreported charges. Never use a delayed total to approve the next request or release an active WebRTC slot.

- **Estimated usage** equals a reconciled opening amount plus completed charges outside that amount plus estimated consumption on unfinished work. Add only amounts known to be missing from the report.
- **Available for new work** equals the limit less settled usage and outstanding reservations. A reservation already covers the estimate for that work. Never deduct both.

Match the same scope, unit, currency and period. Replace overlapping reports when their coverage is known. If the provider cannot identify included requests or a reliable cutoff, compare totals separately and investigate discrepancies. The time of the last poll says nothing about which charges have arrived. Strict limits require control of every charge in scope. See the [worked example](browser-model-access-review.md#reconciling-usage) and [LiteLLM findings](browser-model-access-review.md#litellm-implementation).

## How Casai chooses a route

**The unit of support is a provider operation.** The model name alone cannot distinguish complete speech from streaming speech. Even an ordinary `SpeechGenerator` call can use the streaming operation when given a text stream. Casai routes the operation the SDK actually selected. The table below applies to provider hooks. Native voice uses the transport chosen when constructing the session.

The [OpenAI adapter's `apiKey` callback](https://ai-sdk.dev/providers/ai-sdk-providers/openai) takes no arguments. A shared callback cannot identify the operation, rewrite its destination or change how a WebSocket authenticates. The `fetch` and `webSocket` hooks supplied by `viaBackend()` see the request or connection as the SDK creates it. Each call carries its own routing information, so overlapping requests can share the settings safely.

| Condition, evaluated in order | Action |
| --- | --- |
| Unknown operation, invalid setup or denied access | Stop before contacting the provider. |
| `forceProxy: true` | Use an authorized HTTP proxy or relay for the entire operation. If unavailable, stop here. |
| A model alias needs translation or a mandatory restriction exceeds the credential's guarantees | Use a proxy or relay that can perform the translation and enforce the restriction. Refuse if unavailable. |
| Direct access is enabled for this operation, the adapter supports the credential type and the server approves everything it grants | Issue a fresh credential and connect directly. A model list rules out any grant that could select another model. |
| Direct access is unavailable or too broad, and the host has a compatible proxy that can enforce policy | Forward HTTP or relay a WebSocket through the backend. |
| Neither path can satisfy the operation | Report the missing capability before consuming the payload where possible. |

**Choose once per attempt.** An authorization refusal, failed token exchange, timeout or interrupted connection ends that attempt. Casai must never respond by replaying the operation over the other route. The provider may already have accepted data or charged for work. Preserve native SDK error and retry behavior without adding a second retry loop. A new connection needs its own authorization and fresh credential.

### One provider, two transports

To handle a recording and a live audio stream with the same model, enable both operations on the server. For example, `openai: { transcription: ['gpt-transcribe'], streamTranscription: true }` restricts the file model and allows live transcription across models. Use a model list for both when the live restriction must also hold.

```ts
import { Transcriber } from 'casai';

const model = openai.transcription('gpt-transcribe');
const file = Transcriber({ model });
const live = Transcriber.asStream({
  model,
  inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
});
```

For `file(recording)`, the SDK calls `fetch` with a multipart upload. Casai sends it through the proxy. For `live(samples)`, the SDK opens a WebSocket. Casai requests a temporary credential for a direct connection when policy allows it. Otherwise the backend can select a relay for that same call. Each concurrent connection gets its own setup. See the [Chrome checks](browser-model-access-review.md#browser-settings-and-openai-transcription).

The OpenAI transcription socket identifies the operation in its URL. The SDK sends the model later in a `session.update` message. With an allowlist or alias, accept only the application socket at first. Resolve and authorize the model in that message, reserve quota and open the provider connection once approved. Forward the update with the resolved ID. Bound any queued audio during setup and refuse later attempts to change the model. A ticket issued before the model is known can authorize only this initial application connection.

### What crosses the network

For HTTP operations, send the SDK request directly to the application endpoint. For example, the prototype sends chat JSON to `POST /api/ai?op=chat`. The server resolves the public name, checks the model and fields, adds its own provider key, forwards to a fixed endpoint and streams the response back to the SDK. Rewrite only the operation's model selector, such as OpenAI's `model` or ElevenLabs' `model_id` in the body or socket query. Never substitute names inside prompts, tools or media.

When the route depends on server policy, send only the operation and public settings needed for the decision. Keep prompts, recordings and live input at the caller until the route is selected.

For example, the ElevenLabs streaming path has three steps.

1. The SDK requests a speech socket. The browser helper calls `POST /api/ai?op=streamSpeech` and keeps the socket in its connecting state.
2. The server authorizes the caller and checks the requested model, voice and format. For approved direct access it requests a `tts_websocket` token and returns `{ token }`. If policy requires a relay, it checks availability and returns `{ relay: true }` for a session cookie or `{ relay: { ticket } }` for bearer authentication.
3. The helper opens the [provider socket](https://elevenlabs.io/docs/api-reference/text-to-speech/v-1-text-to-speech-voice-id-stream-input) with `single_use_token` or authenticates the upgrade to the [application relay](#websocket-relays). It removes the SDK's placeholder key from the opening message. The SDK sends text frames and parses audio events as usual.

## Responsibilities

### Browser and provider adapters

Resolve the endpoint once from trusted application settings. Preserve its host, port and path for setup, proxy requests and relay upgrades. Reject embedded credentials, query strings and fragments. Casai adds the operation identifier. Never follow a redirect with application credentials.

The browser bundle contains public provider code and routing rules. Keep Node proxy code, secret resolution and tool executors in the server entry. A factory can accept the settings before Casai sees an operation. At the first unrecognized request or socket, report the unsupported provider or operation before sending content. Only support adapters whose hooks cover every required step. A factory that ignores the hooks is outside this guarantee.

Some adapters require a nonempty key even to invoke their hooks. Use a public placeholder and remove it before transmission. For direct OpenAI transcription, replace the placeholder in `openai-insecure-api-key.<placeholder>` with the approved client secret and keep the `realtime` subprotocol. Omit the provider credential subprotocol entirely on the application relay.

ElevenLabs text-to-speech uses `xi-api-key` in its opening frame. The separate `/v1/text-to-dialogue/stream-input` protocol for `eleven_v3` and `eleven_v4` uses `xi_api_key`. Reject dialogue under the speech rule. Verify its credential scope and framing independently before adding support.

For each supported operation, record how to recognize the SDK request, which public fields select the model, which credentials and transports work, and how to preserve the provider protocol. Prefer the SDK's native setup method. Add a provider-specific translation only for a demonstrated gap such as the speech socket above. The adapter owns authentication details. The AI SDK still builds model requests, parses responses and manages generation.

The routing rules belong in Casai. The application's allowlist determines which of those operations it exposes. Supporting another model on a known route should usually be a configuration change. A new protocol needs its own tests. Never infer support from the existence of an `apiKey` setting.

### Application and server

- **Authorize every entry.** Invoke `authorize(request, operation)` for each setup, proxy request and cookie-authenticated upgrade. Supply the validated provider, operation, route, settings and any proposed credential scope. Include `requestedModel` and `model` when known. If the model arrives later, require authorization for that binding before dispatch. The callback can return a boolean or a promise. Only `true` permits access. For a ticket upgrade, redeem the earlier authorization as described [below](#websocket-relays). Never read the request body twice.
- **Bound the work.** Apply [quotas](#quotas-and-work-in-progress) and rate limits before issuing credentials or forwarding data. Cap request bytes, including uploads without a declared length. Bound chat output tokens and choice count (`n`), and allow only approved service tiers and tools. Enforce speech input limits and cap relay bytes and duration. Account for provider defaults when fields are omitted. Reject a route that cannot enforce a required limit.
- **Check the request shape.** Accept only reviewed fields and values for the operation. If a newer SDK sends an unknown field, report the field and operation without its value. Upgrade the server's validation before deploying the newer browser adapter. Never silently drop the field or pass it through.
- **Bound the destination.** Map a known operation to a fixed upstream host, method and allowed path. Validate model IDs, query parameters, body fields and resource references. Send only selected headers. Keep application cookies and authorization local, and exclude upstream cookies and private diagnostics from replies. Reject arbitrary target URLs and automatic redirect replay. Follow the [OWASP request destination guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).
- **Limit what a credential grants.** A short lifetime alone does not constrain the model, cost or number of sessions. Evaluate what the provider actually permits. A raw socket relay can restrict the destination but cannot enforce individual frame contents. If the required restriction needs message inspection, use a protocol-aware handler or decline that operation.
- **Protect credentials.** Use HTTPS and WSS in production. Return only the approved setup fields with `Cache-Control: no-store`. Keep temporary credentials in memory for a single attempt. Redact secrets and token-bearing URLs from logs, errors, telemetry and SDK request metadata. Never pool single-use tokens or share pending issuance across callers.

### Proxy and stream ownership

Use [httpxy](https://github.com/unjs/httpxy) as the Node proxy candidate. Its `proxyFetch` can forward web streams and its WebSocket support handles upgrades and bidirectional forwarding. Casai supplies approved destinations and credentials, filters headers and carries cancellation through the host. The application retains ownership of its HTTP server and upgrade router.

Preserve input and output streaming independently. Validate small, bounded JSON inputs before forwarding. Keep decoding, track selection and conversion in Casai's existing [media preparation](matrix/documentation.md#guide-recorded-audio-and-optional-codecs) path.

For OpenAI multipart transcription, the installed adapter sends `model`, then `file`, then options such as `language`, `prompt`, `include[]` and `chunking_strategy`. Parse incrementally. Require an authorized model before the file. Replace an alias in the model part and omit or recompute the outgoing content length. Preserve the media bytes, boundaries and content type. Validate each bounded option before forwarding it and reject unexpected parts or duplicate single-value fields.

Abort both sides on a late error. Cancellation cannot retract bytes already sent or guarantee that the provider did no work. If a trailing field determines whether the recording may leave the server, require that decision before forwarding the file or reject that upload shape. Never buffer an entire recording silently.

Each invocation owns its setup request, socket and streams. Constructors perform no network I/O. Honor the caller's cancellation signal, cancel pending setup, discard late credentials, propagate backpressure and close both relay connections on disconnect. Forward each available text or audio chunk without waiting for completion. Preserve provider response formats and the SDK's existing result views.

## Transport and session requirements

### WebSocket relays

The [browser WebSocket constructor](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/WebSocket) accepts a URL and subprotocols. It cannot attach application headers or apply Fetch's `credentials` mode. Before accepting any upgrade, check the page's [`Origin`](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html#origin-header-validation) against the same exact origins the application trusts for HTTP. Reject a missing, opaque or untrusted origin. CORS does not authorize a socket.

- **Session cookie.** Authenticate the upgrade and call `authorize` again with the checked operation and settings. A cookie setup POST selects the route only. Resolve and reserve for the actual upgrade, or for the first model-bearing message when the model arrives later.
- **Bearer token.** Authenticate and authorize the setup POST using the application header. Return a short-lived, single-use opaque ticket. Store its authenticated user and account, page origin, endpoint, operation, validated settings and expiry on the server. The application's authentication middleware must supply the identity to the ticket issuer. A boolean permission alone cannot identify a user.

For a ticket, offer `casai-relay` and `ticket.<opaque-value>` as WebSocket subprotocols. Select only `casai-relay` in the response. Verify the origin, route and stored permissions and atomically consume the ticket before accepting the upgrade or contacting the provider. Use the stored identity and settings. Reject an invalid, expired or reused ticket without falling back to cookies. The same rule applies when different server instances handle setup and upgrade.

When setup has already authorized a model, keep its public name and resolved target with the ticket. At redemption use that binding only if it is still permitted. Otherwise refuse and require fresh setup. A configuration change must never silently redirect an existing authorization.

Keep tickets and application credentials out of URLs, logs and upstream headers. Redact the offered protocols at the host and any intermediary. Every reconnect requires fresh authorization. A relay ticket works only at the application and is compatible with `forceProxy`.

### Voice sessions

**Choose the transport when creating the session.** The SDK accepts one of `token`, `websocket`, `session` or `provider`. The server cannot switch a token session to a relay. This applies to the SDK session and the [planned VoiceAgentClient](voice-agent-client-plan.md#backend-pairing-transports-and-tools).

| Browser session option | Setup and authentication |
| --- | --- |
| `api: access.realtime` | OpenAI voice only. This supplies `{ token: endpoint }`. The server returns `{ token, url, expiresAt, tools }`. With `forceProxy: true`, reject before requesting a client secret. |
| `api: access.webrtc('support')` | Explicit [WebRTC setup](#server-created-webrtc) through `modelBackend()`. Returns the SDK's `{ session: url }` setting for a public name. The handler's authorization, quotas and forced routing policy apply. |
| `api: { session: '/api/voice' }` | An application-owned endpoint. It must apply the same controls itself to participate in a shared budget. |
| `api: { websocket: relayUrl }` | Authenticate the application socket using the session cookie. Use a compatible relay when the server requires proxying. |
| `api: { websocket: relayUrl, protocols }` | For bearer-only access, first request a [relay ticket](#websocket-relays) over authenticated HTTP. Supply its protocol pair for this attempt only. |
| `api: { provider: url }` | The model owns its transport. Verify the setup route, credentials and controls separately before enabling any quota. |

For example, use a configured [VoiceAgentBackend](matrix/documentation.md#guide-voiceagentbackend) for OpenAI token setup on the server. Here `openai` is the server's provider and `authorize` is the application's callback.

```ts
const support = VoiceAgentBackend({
  model: openai.experimental_realtime('gpt-realtime'),
  instructions: 'Keep replies brief.',
});
const POST = modelBackend({ authorize, openai: { realtime: support } });
```

Pass only permitted preferences to `.run()` or `.createWebRTCSession()`. Authorize private tools separately. Native token and WebRTC setup bypass `viaBackend` headers, marker and credentials mode. Require a same-origin JSON POST, an exact origin check and an authenticated session on both routes. Reject incompatible authentication. Keep the marker mandatory on helper POST routes.

#### Server-created WebRTC

**The server can limit session starts without relaying media.** Prefer `modelBackend()` for the [native session option](voice-agent-client-plan.md#backend-pairing-transports-and-tools). The installed OpenAI adapter supports this path with GPT-Live. OpenAI's separate Realtime API has a different call protocol.

With the default endpoint, `access.webrtc('support')` builds `{ session: '/api/ai?op=webrtc&model=support' }` without making a request. The SDK posts the offer itself. Its JSON body contains no model selector, so the helper encodes the public name in the URL. Accept one operation and one name. The server resolves it only against `openai.webrtc`. Keep credentials, private settings and SDP out of the URL.

1. Authenticate the caller, validate the SDK's `{ sdp, sessionConfig }`, authorize the resolved model and reserve a session before contacting the provider. Reject a second model selector or a request to override server settings. Allow only approved public preferences.
2. Select a `VoiceAgentBackend` configured for the resolved target and call `.createWebRTCSession({ sdp })`. Bind the provider's session ID to the application identity, attempt, public name, target and original quota periods. Return only `{ sessionId, sdp }` with `Cache-Control: no-store`. A replacement session needs fresh admission. Account for [startup charges](browser-model-access-review.md#webrtc-with-direct-media) even when the browser fails to connect.
3. Choose the [least server traffic the policy needs](#controlling-a-call-without-relaying-audio). Bind any deadline to the original attempt. A browser can request an early stop for its own call. Resolve the session from authenticated server state. Confirm closure before freeing a concurrent slot. Retain unresolved charges and refuse further starts that depend on them.

| Required limit | What this route can guarantee |
| --- | --- |
| Session starts | Enforce before setup if every way to start a session uses the same admission check. Issuing reusable provider credentials would defeat this limit. |
| Concurrent sessions | Reserve a slot before setup and retain it across period changes until a trusted end signal or a verified provider-enforced expiry. |
| Model and tool calls handled by the application | Authorize and reserve each call on the backend. A strict request count is possible even when media bypasses the server. Account separately for any provider-hosted work. |
| Voice duration, tokens or spend | A monitoring connection can report and request a stop. Reporting and shutdown take time. Require a provider-enforced cap or reserve a verified worst case for a hard limit. Otherwise decline that route for a hard quota. |

With `forceProxy: true`, block direct WebRTC before provider contact. Signaling and monitoring alone cannot satisfy forced proxying.

An independent `/api/voice` route bypasses `modelBackend()`. Use the same authorization, alias bindings, quota store and routing policy in that route or disable it. A setup limit on one route cannot cover additional routes, provider credentials or sessions created elsewhere.

#### Controlling a call without relaying audio

**Keep audio between the browser and provider.** The application server can own authorization, a session record and a deadline without joining the media connection. The browser remains the WebRTC peer. A control socket cannot guarantee the call survives loss of that peer.

| Application need | Proposed handling |
| --- | --- |
| Limit session starts only | Count starts at setup. No persistent server connection or audio copies are needed. |
| Stop a GPT-Live call after a set time | If brief audio copies are acceptable, try [attaching only to close](browser-model-access-review.md#attaching-only-to-close). This is a soft deadline and needs live verification. |
| Follow usage, handle private delegations or observe an early end | Attach a server WebSocket to GPT-Live promptly. Expect audio copies in both directions and a short replay on reconnect. No usage-only subscription is documented. |
| Stop calls with zero audio reaching the application server | Require a provider-side limit or a separate HTTP end-call operation. [OpenAI Realtime](browser-model-access-review.md#other-ways-to-control-a-call) supports HTTP hangup for WebRTC. Its installed AI SDK adapter lacks WebRTC setup. |

**Restrict the browser at creation.** The [data channel permissions](https://developers.openai.com/api/reference/resources/live/methods/create) default to allowing all events. For a simple GPT-Live conversation, the proposed handler should set an explicit policy on the server. This example uses the existing `VoiceAgentBackend` with a server-side OpenAI provider.

```ts
const dataChannel = {
  allowedClientEvents: ['session.close'],
  allowedServerEvents: [
    { type: 'session.started' },
    { type: 'session.closed' },
    { type: 'error' },
  ],
};

const voice = VoiceAgentBackend({
  model: openai.experimental_realtime('gpt-live-1', { api: 'live' }),
  providerOptions: { openai: { client: { dataChannel } } },
});
```

Call `voice.createWebRTCSession({ sdp })` after admission. The browser can exchange audio and end the call. These permissions leave the server's connection unaffected. Speech can still trigger billable work. This minimal example omits captions and delegation handling. Grant additional events only for features the application needs.

**For a soft deadline**, persist the stop time and arrange server-side execution before returning the SDP answer. On an early stop, revocation or timeout, have one worker attach to the stored session, listen for the final event, send `session.close` and wait for `session.closed`. Use this path only when no ongoing server action is needed.

For an ordinary hangup, ask the backend to close first and keep the browser connected until confirmation or a timeout. A browser can still disconnect at any time. If it closes first, a later attachment may miss the final report. Retry transient failures within a bounded window and retain the reservation if the outcome remains unknown.

When the server gets cumulative usage, replace the running total. Settle final usage once, including any applicable pricing split for active and standby time. Count backend model and tool usage separately. A client message, elapsed time or successful stop request alone cannot establish the final charge.

### Hosted gateways

Treat [Vercel AI Gateway](https://ai-sdk.dev/providers/ai-sdk-providers/ai-gateway) as a separate, explicit integration. The [server probe](browser-model-access-review.md#what-ran) calls `gateway.experimental_speech.getToken({ model: 'elevenlabs/eleven-flash-v2.5', expiresAfterSeconds: 60 })` on a configured Gateway provider. Speech, transcription and realtime use different socket paths. The probe verifies the SDK calls only. No Gateway setting on `modelBackend()` is specified yet. With `forceProxy: true`, only the backend may connect to the gateway.

### Video generation

The planned [VideoGenerator](plan.md#phase-8-videogenerator) can use the same authorization and routing rules for job submission, polling and downloads. Check job ownership on every follow-up request. Defer a separate `VideoAgentBackend` until a live video session needs its own setup or server-side actions.

## Acceptance criteria

1. **One browser configuration.** Pass the same object to both provider factories. Type-check ordinary, `.run()` and streaming calls. Verify browser and Cascada composition, no server dependencies or durable keys in the browser bundle, and zero network calls during construction.
2. **Routing and isolation.** Exercise every row in the operation table. Change only the server's permitted scope and repeat the same streaming call. Run a file request and two live streams concurrently. Require distinct grants for direct connections, correct account isolation and one provider execution per attempt.
3. **Authorization and failure.** Test missing and denied sessions, malformed settings, unregistered models, unavailable transports, refused grants, expiry and disconnects. Check every upgrade independently. Verify that no failed request changes route or reuses a consumed stream.
4. **Streaming and cleanup.** Hold back the input tail, then the response tail. Verify early delivery in each direction, byte preservation, bounded buffering, cancellation during setup and transfer, and closure of both sockets. Check relay headers and credential redaction.
5. **Endpoint and authentication.** Test all three forms with default and custom paths, a separate port, static and rotating headers, and each credentials mode. Verify CORS, cookie handling, rejected header callbacks and separate voice and relay authentication. Confirm application credentials never reach a provider. Reject unsupported combinations before transmitting protected data.
6. **Forced proxy.** Repeat a direct-capable call with the setting omitted, `true` and `false`. Keep the provider's grant service available. In forced mode the browser must receive no provider credential and make no direct provider connection, including on follow-up requests. Test a client override attempt, a missing relay, a failed upgrade and token-only voice setup. Verify ordinary HTTP calls still work.
7. **Extend by operation.** Start with the operations in the table. Apply the same checks as support expands to translation, embeddings, reranking, decisions, images and video. Cover uploads, polling and downloads separately where applicable. Document support only for verified combinations.
8. **Relay authentication.** Verify cookie and bearer-only setups separately. A ticket can open at most one connection for its authorized scope, even under concurrent upgrades. No application credential, marker or ticket reaches the provider. Native voice uses the caller's explicit transport.
9. **Quotas and revocation.** Share overlapping rules across concurrent direct server calls and browser requests. A stricter local quota must stop a call before sending it. Removing client checks must leave server limits intact. Withdraw access during a streamed reply and verify that it finishes while the next attempt is denied. Verify every advertised limit at its stated boundary, including retries and automatic turns.
10. **Direct WebRTC.** Admit one session through `modelBackend()` and reject another while the first keeps carrying audio. Verify the binding to the provider session, browser permissions, independent enforcement on backend calls and confirmed closure. Test setup alone, delayed attachment and continuous monitoring separately. Cover concurrent stops, early departure, missing final events and replay. If a custom setup route is also enabled, verify the same store and limits across both. Both must reject forced-proxy violations before provider contact.
11. **Usage reconciliation.** Replay overlapping reports, late corrections and repeated completions. Each charge must count once. A stale, incomplete or unrelated report must never free an active reservation.
12. **Model aliases.** Check plain IDs, aliases, mixed lists and optional SDK ID mappings. Reject duplicate names, unlisted raw targets, conflicting selectors and incompatible protocols. Switch a target during a stream, between setup and upgrade and before a retry. Verify authorization, pricing, response metadata, settlement and shared usage for each attempt. Test multipart bytes, delayed socket selection, later model changes and refusal of overbroad credentials.
13. **Accounting coverage.** Run the [usage probe](model-usage-and-limits-review.md#reproduction) on each candidate SDK stack. Exercise a missing step, a missing stream receipt, an explicit zero and an unpriced charge. Disabling telemetry or forging browser usage must leave enforcement intact. Test a gateway retry, a change of payer, an overlapping grant and a grant usable across a period boundary. Refuse unbounded routes before dispatch. Preserve partial totals and unresolved reservations after cancellation or worker failure.

Keep the helpers marked as proposed until the [implementation and release checks](browser-model-access-review.md#before-shipping) pass. When the public contract is accepted, update the component matrix and guide together. Show the shared setup once and keep component examples focused on their ordinary calls.
