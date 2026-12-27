# Browser model access

**Proposal · Updated December 27, 2026.** [Roadmap](plan.md#phase-dependencies-and-implementation-order) · [Prototype results and open checks](browser-model-access-review.md) · [Usage and limits plan](model-usage-and-limits-plan.md)

**Decision · Named models only.** Register SDK models under public names on the server. Browser code calls `models.chat('writer')` or `models.speechModel('narrator')`. The app can [choose targets per user](#per-user-models-and-aliases), [share quotas with server jobs](model-usage-and-limits-plan.md) and [require the proxy](#require-the-proxy). All helper signatures are proposed.

**First milestone.** Generate and stream text over authenticated HTTP. Keep the agent loop in the browser and the provider, keys and required middleware on the server. [Media and voice](#implementation-order) follow. An eligible live media call may later use a [direct connection](#direct-credentials) behind the same name. See [why native forwarding is deferred](#native-forwarding-alternative).

## What browser access exposes

An authorized user can call the endpoint outside the app's UI and spend the app's provider budget. Treat every accepted field as user-controlled, including system messages, tool definitions and generation settings. Keep private instructions and privileged tool execution in server-side components. Authorize each tool action independently.

The server can limit how often it issues credentials. Once a browser connects directly, the provider controls what that credential can do. [OpenAI client secrets](https://developers.openai.com/api/reference/resources/realtime/subresources/client_secrets/methods/create) support separate `transcription` and `realtime` session configurations. A secret can start multiple sessions before expiry, sessions can outlive the secret and some settings can change. Verify which type and model restrictions the provider actually enforces for each grant. A single-use speech token also provides no application-enforced limit on text sent over the open socket. If a limit is mandatory, use a route that can enforce it or decline the operation.

## Application code

See the [review](browser-model-access-review.md#named-models) for the scope of the experiments. No implementation phase has been assigned.

### Server

**Sign in once through the app.** Mount the POST handler at `/api/ai`. The browser sends its existing session cookie or app token. The server calls `authenticate(request)` before reading the body and keeps provider keys private. Ordinary calls need no separate Casai login or discovery request.

This setup handles HTTP. To run the streaming speech call below, also [enable the relay](#websocket-relays) or configure [direct speech](#direct-speech-example) for an eligible user.

```ts
import { modelBackend } from 'casai/server';
import { openai } from '@ai-sdk/openai';
import { elevenLabs } from '@ai-sdk/elevenlabs';
import { authenticate } from './access.js';

export const POST = modelBackend({
  authenticate,
  models: {
    writer: openai.chat('gpt-4o-mini'),
    narrator: elevenLabs.speech('eleven_flash_v2_5'),
    'gpt-4o-mini': openai.chat('gpt-4o-mini'),
  },
});
```

The key is the exact name the browser may request. Here `writer` and `gpt-4o-mini` both work. Remove the last line to expose only the alias for that model. The value selects the SDK adapter and operation once. For example, `openai.chat(...)` chooses Chat Completions. The [OpenAI provider](https://ai-sdk.dev/providers/ai-sdk-providers/openai) uses Responses for `openai(...)`, which needs its own [request checks](#provider-request-fields).

### Browser

```ts
import { viaBackend } from 'casai/client';
import { LLMAgent, SpeechGenerator } from 'casai';

const models = viaBackend();
const writer = LLMAgent.asStream({ model: models.chat('writer') });
const voice = models.speechModel('narrator');
const speak = SpeechGenerator.asStream({ model: voice });
const save = SpeechGenerator({ model: voice });

const turn = new AbortController();
const { signal: abortSignal } = turn;
try {
  const reply = await writer.run({ prompt: 'Describe a mountain trail.', abortSignal });
  const spoken = await speak.run({ text: spokenText(reply.fullStream, abortSignal), abortSignal });
  await play(spoken, abortSignal);
} finally {
  turn.abort();
}
```

Here the writer exists only to feed speech. The app supplies `spokenText` and `play`. Follow the [shared signal example](examples/streaming-voice.mjs#L10) to forward text deltas and propagate errors, aborts and interrupted replies. Have `play` consume `spoken.fullStream`, surface speech errors and resolve when playback ends. If playback stops early or speech is refused, abort both calls. Use separate signals when the text is independently useful. A text-only projection can end normally after an [interruption](#errors-and-retries).

For a complete file, call `await save('Your report is ready.')`. Streaming speech requires a streaming-capable model and a connection that carries text and audio incrementally. For an exact ID, use `models.chat('gpt-4o-mini')`. Direct calls, `.run()` and Cascada use the same models.

`models.chat(name)` is shorthand for `models.languageModel(name)`. Use `models.speechModel(name)` for speech and `models.transcriptionModel(name)` for transcription. The server checks the requested interface and mode. Constructing a model handle performs no I/O and grants no access. Use `models.realtime(name)` for a [named token voice session](#token-voice) with `VoiceAgentClient`. A plain string in `LLMAgent({ model: 'writer' })` still follows the SDK's default provider.

### Optional TypeScript checks

To catch a wrong name or model type in the editor, import the handler **as a type**. The server example already supplies the model types.

```ts
import type { POST } from './backend.js';
import { viaBackend } from 'casai/client';

const models = viaBackend<typeof POST>();
const writer = models.chat('writer');
const narrator = models.speechModel('narrator');
```

With this map, `models.transcriptionModel('narrator')` is a type error. The [type check](browser-model-access-review.md#typed-names) emitted just `viaBackend()` for the setup. No provider import, request or runtime tag is added. Plain `viaBackend()` works without shared types.

Carry only public names and their allowed interfaces on the handler type. Keep the server identity and private configuration out of the browser type. For `models(user)`, suggest the union of possible names by interface, including names available only on certain plans. A dynamic string map may lose these suggestions. Neither the type nor the selected browser method proves access. Keep [runtime checks](#operations-and-credentials) on the server.

### Where middleware runs

For chat, the backend invokes the registered language model. If redaction is required, use the wrapped model under every exposed name. Registering an unwrapped copy under the exact ID would let a caller bypass the check.

```ts
import { wrapLanguageModel } from 'ai';
import { redactEmails } from './redaction.js';

const writer = wrapLanguageModel({
  model: openai.chat('gpt-4o-mini'),
  middleware: redactEmails,
});

export const POST = modelBackend({
  authenticate,
  models: { writer, 'gpt-4o-mini': writer },
});
```

The browser can also wrap `models.chat('writer')` with [AI SDK middleware](https://ai-sdk.dev/docs/ai-sdk-core/middleware). During generation and streaming, browser middleware runs before the request reaches Casai. The server invokes the wrapped model after authentication, authorization and admission. An SDK provider's server-side `fetch` hook can inspect the final provider request. Enforce mandatory checks on the server even if the browser wrapper is absent.

**Example.** A support assistant can inspect the prepared conversation in the registered model's `transformParams` hook. It runs for generation and streaming. Here `isSupportRequest` is the application's policy.

```ts
import { wrapLanguageModel } from 'ai';
import { isSupportRequest } from './access.js';

const support = wrapLanguageModel({
  model: openai.chat('gpt-4o-mini'),
  middleware: {
    specificationVersion: 'v4',
    async transformParams({ params }) {
      if (!await isSupportRequest(params.prompt)) {
        throw new Error('Unsupported request');
      }
      return params;
    },
  },
});
```

Expose only the wrapped registration to those users. Refusal here prevents the underlying provider call but still counts as a [model attempt](model-usage-and-limits-plan.md#rules-and-periods). Treat an ordinary middleware exception as a private model failure. The browser receives a generic, non-retryable `model_failed` error without the thrown message or stack. Use `authorize` for a pre-admission `access_denied`. An application that only allows replies to existing support cases can instead accept a case ID, check ownership and load the case on the server before invoking the agent. Prompt screening cannot establish ownership or reliably determine intent. Enforce [tool permissions](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) independently.

The browser can still supply permitted provider options. A [mock call](browser-model-access-review.md#named-models) passed `providerOptions.openai.logprobs` through the named model. Keep provider-specific settings on the server when names need to move between providers. Changing providers requires compatible options and conversation history.

### Application identity and access changes

**Use the application's login.** Mount `modelBackend()` as a standard `Request` → `Response` handler. A framework can supply its verified principal through `authenticate(request)`. Accept synchronous and asynchronous results. Infer the application identity type from that callback and use it in `models`, `authorize`, `onUsage`, quota rules, `quotas.onBalance` and any enabled session callbacks. Return `null` for no authenticated caller. Missing identity or an exception stops the request before reading its body.

Casai requires no specific `userId`, `sessionId`, login cookie format or session repository. A verified subject string, a tenant membership or a nonsecret login reference can work. Where an operation needs ownership or billing, the app must be able to resolve the appropriate stable owner from that value. Keep the identity on the server. For a [ticket handoff](#http-to-websocket-handoff), supply a reference that can be stored and verified again. Ordinary HTTP calls and single-socket relays need no Casai login record.

| App concern | What to use |
| --- | --- |
| Sign in, renew, sign out, revoke one device or limit concurrent logins | The existing framework or identity service. Casai creates no second login or reusable access key. |
| Change a user's plan on every device | Refresh the current entitlement used to select models. Cache model objects freely. Invalidate cached permissions on changes. |
| Share one allowance across logins and jobs | Choose a stable [user or account key](model-usage-and-limits-plan.md#who-shares-an-allowance) in the app's quota rules. |
| Stop a running stream or voice conversation | Signal the operation owner or use verified provider controls. The optional [WebRTC records](model-usage-and-limits-plan.md#managed-webrtc-sessions) identify provider calls separately from logins. |

For example, a laptop and phone can both be signed in as the same member. Downgrading that member changes both devices' next calls. Signing out the phone alone leaves the laptop working. A browser can keep its existing `viaBackend()` handles in both cases.

**Check current access when starting work.** A verified token can contain an old plan. Use a current lookup or an application-managed cache with invalidation when immediate changes matter. If the framework cannot report revocation until expiry, document that window or require a current check for operations that need it. Never promise that a new login cancels running work or revokes provider credentials. By default an admitted operation may finish. A reconnect, retry, new tool action or subsequent model step needs its own permission check.

### Per-user models and aliases

Create `modelBackend()` once. The `models` setting accepts either a fixed map or a synchronous or asynchronous function. Use `models: getModels` for an application function. It returns the complete map available to the verified caller. Here the app supplies the member's current plan. Both plans can request `writer`. Only Pro members can request `editor`.

```ts
const basic = { writer: openai.chat('gpt-4o-mini') };
const pro = {
  writer: openai.chat('gpt-4.1-mini'),
  editor: openai.chat('gpt-4o-mini'),
};

function getModels(member: { plan: string }) {
  return member.plan === 'pro' ? pro : basic;
}

export const POST = modelBackend({ authenticate, models: getModels });
```

The example constructs each provider model once. Selecting a map reuses the same objects. An empty map or a missing entry grants nothing. A failed lookup stops the operation. Keep models, keys and functions out of serialized sessions and browser state.

Resolve the map once for each authorization decision. Keep the selected registration for the operation, including every chunk of a stream. An HTTP decision handed to a separate socket needs a fresh check when the ticket is redeemed. Refuse a changed target. Keep the shared handler free of any current user, active operation or cached per-login model selection.

**Use `authorize(user, call)` only for additional restrictions.** For example, check ownership of a requested voice or file. The callback sees the public name and actual target after resolution. It can only narrow access. The UI can display public names from the same policy. The server still checks [each request](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request). Keep the two-argument contract. Use [server middleware](#where-middleware-runs) for content checks. When a refusal must precede the request count, enforce it in an application endpoint before calling the model.

- **Resolve one exact name.** A public name is unique within the user's map. Look up own entries only. Never follow a second alias, search by target ID or fall back to a default provider. An ID works only when explicitly registered as a key. Reject an unknown name or incompatible request before provider contact.
- **Pin the target for one attempt.** Check capabilities, limits and price against the resolved model. Keep its identity through streaming and [settlement](model-usage-and-limits-plan.md#store-contract). Changing `writer` affects later attempts. Its account keeps the same usage.
- **Check history as well as options.** Provider-specific data can persist in previous messages, including signed thinking blocks, file references and tool IDs. Validate the entire conversation for the new target. Reject incompatible history before dispatch and let the app convert it explicitly or start a new conversation. Never silently discard context or replay the call.
- **Keep public and billing IDs distinct.** Server-mediated results use the public name for `modelId` and any `response.modelId`, including stream metadata. Record the requested name, resolved target and provider-reported ID separately on the server. Direct connections can reveal the provider and real ID. In particular, the [OpenAI token session](#voice-sessions) needs the real ID in its browser adapter. Require the proxy when either must stay private.

#### Stable model bindings

Keep ordinary entries such as `writer: openai.chat('gpt-4o-mini')`. A single operation that keeps its actual registration throughout needs no extra identifier, even when the next call reaches another worker. When a different worker or a later job must recognize the exact configuration, add a server-owned `binding` beside `model` or `backend`. For example, a relay with a shared ticket store can register the following entry.

```ts
const serverModels = {
  narrator: {
    model: elevenLabs.speech('eleven_flash_v2_5'),
    binding: { id: 'eu-narration', revision: '4' },
  },
};
```

Both fields are nonempty strings. Use a stable, opaque ID for the trusted configuration and payer. Change the revision when the target, account, endpoint, issuer, middleware, credit rates or relevant policy changes. Compare both fields exactly. Never derive them from a secret, the browser, a provider label or a model ID. Keep the binding on the server. It identifies the configuration. Hard limits still require independent evidence that the route can enforce them.

Require a binding for cross-worker ticket redemption, managed session recovery and any accounting that depends on reproducing the configuration. If all registrations share a release version, the application may supply that value as `revision` wherever it reliably tracks relevant changes. Retain the distinct configuration IDs. Renewing a login cannot identify a previous payer or endpoint.

For a ticket issued and redeemed within one handler, a local identity tied to the exact unchanged, immutable registration suffices. If the app rebuilds that registration at redemption, supply a binding. Refuse before issuing a ticket or dispatching work when required evidence is missing. Always recheck current permissions. A new revision cannot redirect a pending ticket or reprice an earlier attempt.

### Operations and credentials

**Declare each model once.** The server fixes the interface when resolving the trusted map. The browser method states which operation the caller wants. If they differ, return `422` before invoking the adapter. Never try the call to discover its type. A [miswired JavaScript call](browser-model-access-review.md#wrong-models) reached a speech endpoint with no text.

- For standard adapters, support bare models through tested registration rules. Check the SDK version, required public fields and methods, and an exact recognized adapter label. For example, OpenAI and ElevenLabs expose distinct speech and transcription labels. A V4 language model also requires `supportedUrls`. Check streaming capability separately.
- For an ambiguous or unrecognized model, require an explicit declaration such as `narrator: { kind: 'speech', model: customVoice }`. Allowed kinds are `language`, `speech` and `transcription`. Gateway speech and transcription can both report `gateway` with the same public methods. A custom or renamed model can need the same help. Reject missing or conflicting declarations at startup for fixed maps and on resolution for per-user maps.
- These conventions apply only to trusted server registrations. A provider label is descriptive. It cannot prove the implementation, account or middleware. Never use a browser label, alias or model ID to infer an interface. Type-check custom registrations and verify each supported adapter on upgrade.

| Server entry | Browser call | Permission |
| --- | --- | --- |
| `writer: openai.chat('gpt-4o-mini')` | `models.chat('writer')` | Generate or stream through the server. |
| `narrator: elevenLabs.speech('eleven_flash_v2_5')` | `models.speechModel('narrator')` | Complete speech and supported streaming speech through the server by default. |
| `dictation: openai.transcription('gpt-transcribe')` | `models.transcriptionModel('dictation')` | [File transcription](https://developers.openai.com/api/docs/guides/speech-to-text) through the server. |
| `dictation: { model: openai.transcription('gpt-transcribe'), live: true }` | Same model with `Transcriber.asStream` | Also permit [live transcription](https://developers.openai.com/api/docs/guides/realtime-transcription). Add `file: false` for live only. |
| `support: { backend: support, direct: { grant: 'openai.realtime' } }` | `VoiceAgentClient({ model: models.realtime('support') })` | Resolve the name and issue a [voice credential](#token-voice) when connecting. |
| `support: { backend: voice, webrtc: true }` | `api: models.webrtc('support')` | Authorize one [WebRTC offer](#server-created-webrtc). Return the answer. Media connects directly. |

The two `support` rows are alternative registrations. A `VoiceAgentBackend` always exposes `.run()` and `.createWebRTCSession()`. On the server, check its fixed `backend.config.model` for `doCreateClientSecret` or `doCreateWebRTCSession` respectively. Refuse an unsupported operation. Never serialize the backend configuration.

### Operation identifiers

`authorize(user, call)` and [`rules(user, call)`](model-usage-and-limits-plan.md#server-setup) receive the same read-only description of the proposed work. Use `call.operation` for policy. Keep prompts, message history, media, credentials and executable objects out of this description. A protocol path or a query parameter such as `op=speak` is a transport detail.

| `call.operation` | Work selected by the SDK |
| --- | --- |
| `language`, `streamLanguage` | One language generation or streaming attempt |
| `speech`, `streamSpeech` | Complete or live speech synthesis |
| `transcription`, `streamTranscription` | File or live transcription |
| `realtime` | Issue a voice credential or authorize a voice relay |
| `webrtc` | One server-created WebRTC session |

`call.requestedModel` is the public name, `call.model` the resolved ID and `call.provider` the server-selected provider. `call.route` is `server` for ordinary server execution, `relay` for a server-mediated live socket, `grant` for credential issuance or `webrtc` for direct media setup. Include only validated public control `settings` such as a selected voice, the trusted `binding` when present and the full `scope` for a grant. Exclude secrets. Resolve the target before admission.

### Direct credentials

**Allow a direct connection only when the browser may use everything the credential grants.** Ordinary registrations keep execution on the server. An explicit `direct` setting on a live operation lets the backend choose a short-lived credential. It never changes text generation, complete speech or file transcription.

In this proposed server example, users allowed the full ElevenLabs speech grant can stream directly. Other users can stream through the registered model when the host also [enables a relay](#websocket-relays). Both call `models.speechModel('narrator')`.

```ts
import { createElevenLabs } from '@ai-sdk/elevenlabs';
import { speechKey, canUseSpeechGrant } from './access.js';

const account = { apiKey: speechKey };
const speech = createElevenLabs(account);
const narrator = speech.speech('eleven_flash_v2_5');
const serverModels = {
  narrator: {
    model: narrator,
    direct: { grant: 'elevenlabs.tts_websocket', ...account },
  },
} as const;

export const POST = modelBackend({
  authenticate,
  models: user => canUseSpeechGrant(user) ? serverModels : { narrator },
});
```

**Use the same account for execution and issuance.** Define `account` once. If the app uses a custom HTTP transport, share `{ apiKey: speechKey, fetch: checkedFetch }`. The ElevenLabs issuer accepts only `apiKey` and optional `fetch` alongside `grant`. Keep both server-side. Never read private SDK fields. Different credentials, header overrides or a custom transport can change the billed account. Casai cannot infer equivalence from the model object. Use server execution if the account, endpoint or required behavior cannot be matched. An HTTP hook cannot inspect the browser's direct socket.

### Grant and protocol identifiers

Omit `direct` for server execution. Token-only setup then fails. To permit issuance, name one reviewed grant. Reject booleans, unknown identifiers and mismatched operations. Use the same identifier for the matching browser protocol.

| `direct.grant` and browser protocol | Operation | Server issuer and permitted scope | Optional browser import |
| --- | --- | --- | --- |
| `elevenlabs.tts_websocket` | `streamSpeech` | The server uses `direct.apiKey` for one socket token. Allow all accessible models, voices, formats and continued text on that socket. | `elevenLabsSpeech` from `casai/client/elevenlabs` |
| `openai.realtime` | `realtime` | The registered `VoiceAgentBackend` issues the secret. Allow multiple sessions, permitted settings changes and sessions that outlive the secret. | `openAIRealtime` from `casai/client/openai` |

`webrtc: true` authorizes a server-created WebRTC session. It issues no browser credential and uses the SDK's Live adapter directly.

A named grant is an explicit additional permission for this user. It may cover more than the registered model. See the [ElevenLabs token request](https://elevenlabs.io/docs/api-reference/tokens/create), [speech socket selectors](https://elevenlabs.io/docs/api-reference/text-to-speech/v-1-text-to-speech-voice-id-stream-input) and [OpenAI client secret](https://developers.openai.com/api/reference/resources/realtime/subresources/client_secrets/methods/create). A single-model permission alone cannot cover these grants.

Require a verified scope for the exact issuer, account and operation. Deny unknown or expanded scopes until reviewed. Pass the entire grant to authorization and [quota checks](model-usage-and-limits-plan.md#what-a-route-can-guarantee). A named grant never overrides ownership checks, mandatory limits, an authorization denial or `forceProxy`. When a grant cannot enforce a required restriction, choose a permitted relay before dispatch or decline. A token-only voice session must decline when the grant is ineligible. Issued credentials can outlive an access change.

**Direct traffic bypasses server processing of the media.** Grant issuance can be authorized and counted. Server model middleware cannot redact text sent afterward or meter each frame. Keep the call on the server when any required behavior depends on observing or transforming that traffic. Never infer direct permission from the apparent absence of middleware.

### Endpoint and authentication

For an existing same-origin session, start with `viaBackend().chat('writer')`. Use one of three forms to connect to the application server.

| Form | When to use it |
| --- | --- |
| `viaBackend()` | Use the default endpoint and same-origin session. |
| `viaBackend(endpoint)` | Change the path with `viaBackend('/api/models')` or supply a full URL such as `viaBackend('https://api.example.com:8443/ai')`. |
| `viaBackend(settings)` | Configure authentication or opt in to direct media adapters. |

The endpoint is the only positional argument. Include a custom port in the URL. All settings are optional.

| Setting | Default | Meaning |
| --- | --- | --- |
| `endpoint` | `'/api/ai'` | A path or absolute URL string for the application handler. |
| `headers` | No extra headers | A `HeadersInit` value or a zero-argument function that returns one synchronously or asynchronously. |
| `credentials` | `'same-origin'` | The browser's Fetch credentials mode. Use `'include'` for eligible cross-origin cookies or `'omit'` to leave cookies out. |
| `adapters` | `[]` | Local [protocol adapters](#grant-and-protocol-identifiers) for direct connections. Server-mediated calls need none. |

For bearer authentication, replace `const models = viaBackend()` in the [browser example](#browser). The app's `getAccessToken()` function supplies the current user's token.

```ts
const models = viaBackend({
  endpoint: 'https://api.example.com:8443/ai',
  headers: async () => ({
    Authorization: `Bearer ${await getAccessToken()}`,
  }),
});
```

Resolve `headers` for each HTTP request Casai sends to the application. This lets the app refresh a token without recreating handles. If the callback fails, stop before sending the request. Keep these headers private to the application transport. Do not copy headers into a WebSocket URL, subprotocol or message. An existing app bearer token is sufficient for HTTP authentication. A [provider grant](#direct-credentials) authorizes a different connection to a different recipient.

Add `X-Casai-Request: <uuid>` to every HTTP POST sent by the `viaBackend()` helper, including setup and multipart uploads. Use a fresh lowercase UUID v4 from [`crypto.randomUUID()`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID) for each submission. If unavailable, a conforming [UUID v4](https://www.rfc-editor.org/rfc/rfc9562.html#name-uuid-version-4) using [`crypto.getRandomValues()`](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues) is sufficient. Fail locally without secure randomness. This same marker identifies [duplicate HTTP requests](#duplicate-http-requests). Require exactly one valid value on those routes before reading the body. Reserve this header case-insensitively and reject overrides in `headers`. An ordinary cross-site form can submit `multipart/form-data` without a preflight. The [custom header](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#employing-custom-request-headers-for-ajaxapi) prevents that form from satisfying the route. Still authenticate the user, check the page origin and authorize the operation. Consume the marker at the application endpoint. Never copy application headers to a provider.

**Trust page origins explicitly.** By default, require the public API origin. For a separate frontend use `modelBackend({ authenticate, models: serverModels, trustedOrigins: ['https://app.example.com'] })`. This list replaces the default for helper POSTs and [socket upgrades](#websocket-relays). Match scheme, host and port exactly. Reject wildcards and missing, opaque or untrusted origins. Derive the external API origin from trusted host configuration. Never trust an unchecked `Host`, forwarded header or the caller's `Origin` to define it. The public endpoint passed to `attachUpgrades` identifies the API origin and exact path, independently of the page allowlist. SDK voice setup additionally requires same-origin access.

A different port is a different origin. The application handles [CORS preflights](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) using the same allowlist of page origins, POST and the required headers, including the marker. For cross-origin cookies, use `credentials: 'include'` and allow credentials for that exact origin. [Browser cookie rules](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch#including_credentials) still apply.

A [live relay](#websocket-relays) can authorize a call entirely on its socket. To carry an earlier HTTP approval into a separate WebSocket handshake, use a one-use ticket. Never exchange an application credential for a reusable Casai login key or substitute provider keys in browser-supplied requests. [Native voice sessions](#voice-sessions) select their own transport.

### Require the proxy

Set `forceProxy: true` when provider traffic must pass through the application server. The host can measure bytes and duration there. Provider usage accounting is a separate concern.

```ts
const POST = modelBackend({ authenticate, models: serverModels, forceProxy: true });
```

Even if `serverModels` permits direct speech, the browser now needs a [relay host](#websocket-relays) for a live connection. A separate HTTP handoff also needs a ticket store. Relaying media increases server bandwidth and can add latency.

`forceProxy` defaults to `false`. It applies to every operation on the handler. Browser settings cannot override it. When enabled, never request or return a provider credential or direct URL for the browser. Proxy every step, including uploads, streams, polling, downloads and gateway requests. If any step is unavailable, stop. Changing the setting cannot revoke credentials already issued.

### Shared quotas

To receive consumption without enforcing limits, use `modelBackend({ authenticate, models, onUsage })`. The server calls [`onUsage(user, event)`](model-usage-and-limits-plan.md#usage-observations) with the verified caller and available quantities. The app handles storage. Browser code is unchanged.

To enforce limits, add `quotas: budget` with or without `onUsage`. The [usage and limits plan](model-usage-and-limits-plan.md#server-setup) shows a daily allowance of 100 language model attempts and three WebRTC starts per account. Share the rules and store with direct server calls and jobs. Check every route, including grants and relay admissions. A relay has one admission regardless of the number of setup messages. Enforce limits on the server even when a caller bypasses the UI. Basic limits need only `{ store, rules }`. Enable [session storage](model-usage-and-limits-plan.md#managed-webrtc-sessions) only when needed.

Group caps by metric in each rule, for example `limits: { requests: 100, credits: 5000 }`. Set [`creditsScale`](model-usage-and-limits-plan.md#weighted-credits) on a trusted language model registration to report credits alongside the original counts. The same registration works in server jobs. Keep the rate configuration, provider costs, ownership and limits on the server. Include the [required amount](model-usage-and-limits-plan.md#quota-refusals) for every blocked metric. A fixed credit price is visible to the caller.

To show remaining allowances, add [`onBalance(user, event)`](model-usage-and-limits-plan.md#quota-balances) to the budget. A reservation, settlement, release or insufficient allowance can each produce a snapshot. A refusal before dispatch reports no consumption. The application chooses which numbers to share with the browser.

A [model attempt](model-usage-and-limits-plan.md#counting-attempts-and-reporting-usage) can produce several observations and affect several balances. A rejected duplicate creates no second attempt. If both deliveries reach the registered model, both count. When a live call can use either route, check that the required limit applies to the actual work. A cap on grants alone cannot cap relay calls.

## How Casai chooses a route

The named handle tells Casai the operation before any provider request exists. Choose the route for that operation on each attempt. For example, `SpeechGenerator` with a text stream can require live synthesis even when it returns a complete file. Handle creation makes no routing decision.

| Requested work | Route |
| --- | --- |
| Language generation or streaming | Invoke the registered server language model, including its middleware. |
| Completed speech or file transcription | Invoke the registered server media model. Preserve accepted bytes. |
| Live speech or transcription | Prefer a permitted, enforceable direct connection when the browser supports it. Otherwise run the registered model over a named WebSocket connection. |
| Realtime voice or WebRTC setup | Honor the [session transport](#voice-sessions) selected at construction. Reject any conflict with permissions or `forceProxy`. |

**Start setup at invocation.** Begin [live setup](#live-setup) as soon as the named model enters `doStream` with valid settings and a live signal. If the client needs a [transport lookup](#learning-the-transport), start it immediately. Otherwise start authorization on the selected connection. Do not wait for the first input chunk, an output reader, playback or a final result promise. Do not contact the server on handle creation, during component construction or for an already cancelled call. For voice sessions, the invocation boundary for setup is [`connect()`](#token-voice).

For live speech and transcription, the helper sends the public name, operation, setup options and a list of supported direct protocols to the authenticated application endpoint. Advertise only registered, compatible adapters for that operation. An empty list requires a relay. Keep text and audio out of setup. Browser capabilities can narrow the routes considered. They cannot grant permission, choose an account or supply a destination.

**No live payload before admission.** The SDK may prefetch local input while setup is pending. Withhold all speech text and audio from the relay or provider and start no upstream work for this operation until authorization and quota admission succeed. Do not acquire another reader merely to wait for setup. On refusal or cancellation, cancel the pending attempt and release the source through its owner. Never replay a prefetched chunk on another route. If acquisition itself requires consent, obtain it before opening the source. [SDK timing check](browser-model-access-review.md#eager-setup-and-relay-tickets)

1. Resolve the name in the current user's map. Validate the operation, options, resource ownership and provider capabilities. Check `forceProxy`, the actual grant scope and required controls. If no eligible route exists, refuse without transmitting the live payload.
2. Apply authorization and [budget rules](model-usage-and-limits-plan.md#what-a-route-can-guarantee) to the proposed route. If a grant cannot meet a mandatory bound, consider a compatible server route before any reservation or provider contact. A failed authorization or exhausted budget ends the attempt.
3. For a direct connection, reserve once and issue a fresh, operation-specific grant. Load only the approved browser adapter. For a relay, [admit one operation](#websocket-relays) on the authenticated socket or at redemption of a ticket. Reserve only there. Wait for approval before sending media.
4. Start the selected stream once. Keep text, audio, cancellation and completion available through the same SDK result views. Casai must never switch transports or replay a call after a failed exchange, adapter load, upgrade or stream. A new attempt needs fresh authorization.

### Live setup

**The backend advertises how to start. It checks access on every call.** An optional browser [adapter](#direct-speech-example) implements the provider's protocol for direct connections. There is no browser transport setting. The same browser code works on a host that issues credentials over HTTP and one that can also relay media.

For example, the response from `writer` can tell the browser to start live calls on a socket. When the browser asks for `narrator`, the server can stream speech for a Basic member on that socket or send a Pro member a permitted grant and close the setup socket. A downgrade changes the next decision without changing the advertised transport.

| Named live speech or transcription, in order | How to start |
| --- | --- |
| Cross-origin endpoint, `credentials: 'omit'` or any configured `headers`, including a callback | Use the authenticated HTTP POST. Skip transport discovery. |
| Same-origin endpoint, cookies allowed, no custom headers, no compatible direct adapter | Skip discovery. With a fresh `http-v1` hint, start over HTTP. Otherwise open one [authenticated socket](#one-operation-on-one-socket). |
| Same-origin endpoint, cookies allowed, no custom headers, compatible direct adapter | Use the [endpoint's advertised transport](#learning-the-transport). Authorize the operation there. |

A socket start needs no ticket. HTTP setup returns an approved grant or a [one-use relay ticket](#http-to-websocket-handoff). Refuse a required relay if the host cannot supply it. Even an empty headers callback selects HTTP. A [browser socket](https://websockets.spec.whatwg.org/#opening-handshake) can supply cookies independently of HTTP `credentials`. Never move application headers into a socket or use those cookies to replace HTTP authorization. Keep native [token voice and WebRTC](#voice-sessions) on their own SDK paths.

#### Learning the transport

1. **Advertise one endpoint capability.** On successful helper HTTP responses, including streaming response headers, the host can send `X-Casai-Live: ws-v1` or `X-Casai-Live: http-v1`. Use the same canonical endpoint for both transports. A hint can never supply a URL or change credentials. The mounted host adapter advertises `ws-v1` only when the public endpoint supports authenticated `casai-live` setup for both grants and relays across its workers. Otherwise advertise `http-v1`. This says nothing about a particular user's entitlements, the existence of a model or the availability of a grant.
2. **Ask only if needed.** With no fresh answer in the last row above, POST `{"version":1,"operation":"transport"}` to the same endpoint. Return only `{"transport":"ws-v1"}` or `{"transport":"http-v1"}`. Use the usual origin, marker, login and rate checks, a bounded schema and `Cache-Control: no-store`. Reject extra fields and unknown versions. This read-only exchange carries no model name, settings or media. It never runs `models`, `authorize`, quota admission or provider work. It cannot issue a ticket or credential. Keep it separate from a [potentially replayed setup POST](browser-model-access-review.md#lost-http-responses).
3. **Remember only the transport.** Keep only a recognized value and its expiry in memory on the `viaBackend()` instance, scoped to the exact endpoint and protocol version. Use a proposed maximum lifetime of 60 seconds. Read headers without waiting for the response body. Ignore missing or unrecognized hints on ordinary responses. Never cache decisions about users, aliases, grants or quotas. Concurrent calls may each ask. Keep cancellation and results independent.
4. **Start once.** Check cancellation again. Authenticate the actual request or socket with the current login. On an invalid lookup or failed connection, discard the suspect hint and end the attempt. A later call can ask again. Never try the other transport on failure. A lookup establishes no login continuity. Apps switching accounts should cancel outstanding calls before switching.

Only mixed calls without a fresh answer need a discovery POST. A known `http-v1` host can still issue a relay ticket. A host without a relay returns `422 relay_unavailable`. A stale hint can fail a call during a rollout. See the [browser comparison](browser-model-access-review.md#automatic-transport-selection).

### Direct speech example

To allow direct speech, install `@ai-sdk/elevenlabs` in the browser project and opt in once. The call to `SpeechGenerator` stays the same.

```ts
import { viaBackend } from 'casai/client';
import { elevenLabsSpeech } from 'casai/client/elevenlabs';

const models = viaBackend({ adapters: [elevenLabsSpeech] });
const speak = SpeechGenerator.asStream({ model: models.speechModel('narrator') });
```

- **Relay.** Plain `viaBackend()`, `forceProxy: true` or missing grant permission keeps the call on the server. The browser sends bounded text frames to Casai and receives normalized audio parts. If no relay is available, refuse without sending text or minting a provider credential.
- **Direct.** The [setup response](#how-casai-chooses-a-route) selects an advertised protocol. Supply only approved connection parameters, including the resolved ID when required, and a short-lived credential. Load that adapter from local code. Reject a protocol outside the advertised set. Never import a server-supplied module or accept an arbitrary destination.

Keep the adapter list local to each `viaBackend` instance. Reject duplicate IDs. Only the chosen package subpath references its optional provider dependency through a lazy import. Never import or re-export these modules from `casai/client`. The bundler must resolve each opted-in dependency even when that route is never selected. See the [bundle and routing checks](browser-model-access-review.md#named-live-media).

For [ElevenLabs speech](https://elevenlabs.io/docs/api-reference/text-to-speech/v-1-text-to-speech-voice-id-stream-input), use the SDK for framing and result parsing. The internal adapter validates the SDK's speech socket destination and selectors, adds `single_use_token` to a private copy of the URL and removes the SDK's placeholder `xi-api-key` from the opening frame. Keep the credential out of request metadata, event targets, errors and logs. Reject dialogue, which uses a different path and authentication frame. Treat these details as release checks for this adapter alone.

### Duplicate HTTP requests

**One browser call can arrive twice.** If the connection closes after a provider credential was issued, the browser can resend the POST before JavaScript sees a response. While the server remembers the request, decline the repeat without issuing another credential. Two deliberate calls with identical inputs should both run. [Browser and worker experiments](browser-model-access-review.md#request-id-checks)

#### Identifying a submission

| Request | Key used by the server |
| --- | --- |
| Helper POST for a model, upload, live grant or relay ticket | `post:<uuid>` from the [request header](#endpoint-and-authentication). Generate once for the Fetch call. The same delivery retried by the network carries the same value. |
| Named token voice | `voice:<uuid>` from exactly one `requestId` query parameter, using the same lowercase UUID v4 format. [Prepare the URL at connection time](#token-voice). The SDK owns the headers and can send identical empty bodies for different conversations. |
| Named WebRTC | `webrtc:<digest>` of the exact validated SDP offer. Use the lowercase hexadecimal SHA-256 digest of its UTF-8 bytes. A new connection supplies a new offer. Keep the [native setup URL](#server-created-webrtc) unchanged. |
| Read-only transport lookup, CORS preflight or socket frame | No HTTP claim. A relay ticket has its own [atomic redemption](#http-to-websocket-handoff). |

Give each new model invocation, agent step and permitted SDK retry a fresh ID. Keep IDs off reusable components, models and settings. Reject malformed or repeated selectors and attempts to override reserved headers. Keep the keys private to the application transport. A request ID authorizes nothing. Keep it separate from quota attempt IDs, provider identifiers, access tokens and relay tickets.

#### Rejecting repeats

1. **Check the caller.** Validate the helper marker and authenticate before reading the body. Apply origin, size and rate checks. Handle a validated transport lookup here. Resolve the model and check permissions on every operation delivery. For an upload, validate the bounded metadata first. Never send provider bytes before the claim and admission succeed.
2. **Claim once.** Atomically record the key after authorization and before quota reservation, ticket creation, credential issuance or model dispatch. Recheck cancellation before proceeding. Finishing, cancellation, quota refusal or a lost response must never clear the claim. An uncertain write cannot authorize work.
3. **Refuse a remembered key.** Return `409 duplicate_request` whether the original is running, finished or uncertain. Reject changed prompts, names, options or media under the same key too. This avoids reading an entire upload to compare it or retaining any earlier result. Never replay a credential, ticket, stream or response. A conflict reveals no outcome of the first call.
4. **Stop on failure.** Return `503 request_check_unavailable` for an unavailable or full application store, invalid result or lost acknowledgement. Send only a safe error with `Cache-Control: no-store`. Mark both errors explicitly [non-retryable](#errors-and-retries). Never create a fresh ID automatically to escape a conflict or uncertain outcome.

#### Local and shared protection

**Default.** `modelBackend({ authenticate, models })` keeps a bounded cache per handler. Create the handler once and reuse it across requests. Check and insert the transport key synchronously, without inspecting or serializing the identity. Store only the key and expiry. Start with 16,384 entries and five minutes from first insertion on a monotonic clock. Expire old entries before checking capacity. When full, evict the oldest insertion to admit new work. A repeat never refreshes its entry.

This is best-effort protection. If server A starts a request and its repeat reaches B, both can run. Even two workers on one machine have independent caches. Restarts, eviction and expiry also allow repeats. At 1,000 new IDs per second the cache holds about 16 seconds of history. Sticky routing can help while a worker is alive. The protocol works with either sticky or round-robin routing.

**Shared protection.** For operations where a second dispatch matters, use `modelBackend({ authenticate, models, claimRequestId })`. This optional callback replaces the cache. All workers serving the endpoint must consult the same store. Only the claim needs to be shared. The app keeps its existing login, routing and stream ownership.

- `claimRequestId(user, key): boolean | Promise<boolean>` receives the verified caller and the opaque key above. Return `true` only for a successful first insertion, `false` for an existing unexpired key. Throw on failure or uncertainty. Never fall back to a local check.
- Use one atomic insert-if-absent with expiry in the application's database or shared store. A separate read followed by a write can let two workers win. Scope keys to the application endpoint. If an app partitions claims by tenant or account, use a stable identifier from the verified caller. Protection then applies within that partition only. Keep worker, session, model name and configuration revision out of the key.
- Persist only the scoped key and expiry. Use the store's clock. Retain the claim through the longest relevant operation and redelivery delay. To cover failover, the store must preserve acknowledged writes when it changes leaders.

A shared atomic claim allows at most one admitted server operation for that key within the retention window and scope. The first call may never reach the provider, or its outcome may remain unknown. A new ID, a provider's internal retry or another endpoint needs its own [admission and accounting](model-usage-and-limits-plan.md#store-contract). Application-owned SDK endpoints are outside this contract.

### Errors and retries

Return a stable code and safe explanation for refusals. For example, `422` with `{ error: { code: 'relay_unavailable', message: 'Streaming speech requires a relay.' } }` tells the caller what to change. Keep diagnostics, request content and credentials private.

| Outcome | Handling |
| --- | --- |
| Bad input, missing identity, denied access or unknown operation | Use `400`, `401`, `403` or `404` respectively. Reject oversized input with `413`. |
| Required transport unavailable, incompatible model or unsupported options | Use `422`. Detect missing server configuration at startup where possible. |
| Insufficient allowance | Return `403 quota_exceeded` with [public refusal details](model-usage-and-limits-plan.md#quota-refusals). Casai-owned clients surface `QuotaExceededError` with `isRetryable: false`. [Native voice](#voice-sessions) only exposes the status. |
| [Duplicate delivery or uncertain claim](#rejecting-repeats) | Map `409 duplicate_request` and `503 request_check_unavailable` to sanitized `APICallError` instances with `isRetryable: false`. Both statuses are retryable by default in the tested SDK. |
| Proven transient refusal before dispatch | Only a verified `429` or `503` with `error.code: 'retry_before_dispatch'` can request an SDK retry on a replayable named call. Repeat authentication, authorization and admission with fresh IDs. |
| Outcome unknown after dispatch | Preserve the unresolved reservation. Surface a non-retryable error through the adapter for work that cannot safely be repeated. Never assume cancellation revoked work. |
| Stale allowance policy or period | Return `409 quota_policy_changed` after a confirmed [stale decision](model-usage-and-limits-plan.md#store-contract). Make it non-retryable. An uncertain store outcome is a separate non-retryable failure. |
| Unclassified model or middleware exception | Return a generic `model_failed` error, HTTP 502 before streaming, with `isRetryable: false`. Never forward an exception's diagnostics. |
| Quota or required session write failed after dispatch | Follow the [store recovery rules](model-usage-and-limits-plan.md#store-contract). Never expose a retryable database error to the model caller. |
| Optional `onUsage` or `quotas.onBalance` threw or rejected | Preserve the result or original failure. Never retry the callback or the model because of an observer error. |

**A lost response can hide the refusal or the charge.** The named browser model must convert ambiguous network failures and premature EOF into a sanitized SDK `APICallError` with `isRetryable: false`. Cover setup throws, stream error parts and reader failures, even before the first delta. Respect caller cancellation. Require one terminal outcome on the application wire.

**A status alone cannot authorize a retry.** Suppose server A starts work, its reply is lost and a rate limiter returns 429 on the second delivery before checking the ID. A fresh SDK attempt would bypass the original claim. Treat a bare 429 or 5xx as non-retryable. Only the handler that claimed the ID may issue `retry_before_dispatch`, after ruling out work by any delivery and safely releasing any reservation. A miss in one worker's cache cannot prove this. Require a claim covering all deliveries through the retry window. The adapter can set `isRetryable: true` only before any output for replayable input. Respect `maxRetries` and cancellation. Never accept this signal from client input or pass through an upstream error unchecked. [Browser reproduction](browser-model-access-review.md#request-id-checks)

**After dispatch.** The handler calls the registered model once. Never request an automatic retry after entry, even for a confirmed provider refusal before the first token. A provider 429 consumes one model attempt and any fixed credits. A deliberate new call needs fresh admission. A direct SDK call can retry the same provider error and spend another attempt.

[Browsers can repeat a POST](browser-model-access-review.md#lost-http-responses) below the SDK. Handle those repeats at the [application endpoint](#duplicate-http-requests). Keep permission checks, duplicate detection and quota accounting independent. Do not rely on the client to classify a duplicate.

The [browser WebSocket API](https://websockets.spec.whatwg.org/#feedback-from-the-protocol) can hide an upgrade refusal. For an opaque handshake failure, report a connection error such as “Live connection failed. Check sign-in and WebSocket relay support at the endpoint.” Never guess a status, change identity or try another transport. After upgrade, support a [structured refusal](#one-operation-on-one-socket).

**A finish event can describe an interrupted reply.** Preserve the SDK's normalized reason and any delivered prefix. A valid `finish(interrupted)` is incomplete. A provider error followed by `text-end` and `finish(error)` produces one public failure. Never emit a second terminal frame or a successful finish. While the server still owns an active stream after a provider error, it may check for a trailing receipt within a bounded time and byte budget. Stop on disconnect, cancellation or abandonment. Never start a second reader or drain a stopped stream. Separate provider receipts follow [late usage](model-usage-and-limits-plan.md#usage-observations). Missing usage stays unknown even for a normal stop. Distinguish provider interruption from losing the terminal event between Casai and the browser. Preserve native SDK result views. Applications that need a complete answer must check the finish reason and error events.

The [SDK checks](browser-model-access-review.md#adapter-contracts-and-retries) found retries on `408`, `409`, `429` and `5xx`, including `501`. [Early stream retries](model-usage-and-limits-review.md#what-the-sdk-actually-reported) also vary by version. Where the SDK controls retries, disable them at the call site or require verified idempotency if replay could duplicate charges. Use `redirect: 'error'` on Casai-owned requests. A redirect refusal alone may be retryable. Review provider Fetch hooks separately. Require direct, nonredirecting setup routes including login failures and path normalization. Native SDK token and SDP requests use [Fetch defaults](https://fetch.spec.whatwg.org/#concept-request-redirect-mode). A login challenge should return a JSON 401 at the original endpoint.

### One provider, two transports

Register `dictation: { model: openai.transcription('gpt-transcribe'), live: true }` on the server. The browser can reuse one handle.

```ts
import { Transcriber } from 'casai';

const model = models.transcriptionModel('dictation');
const file = Transcriber({ model });
const live = Transcriber.asStream({
  model,
  inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
});
```

For `file(recording)`, send the original accepted audio bytes to the backend. For `live(samples)`, start setup immediately and send samples incrementally after admission. The server knows `dictation` at setup. It need not wait for a provider's first `session.update` to discover the name.

Direct transcription needs a verified transcription-specific grant and an adapter that can apply it. The [tested voice helper](browser-model-access-review.md#adapter-contracts-and-retries) creates a `realtime` session even with transcription enabled. Use server execution or refuse until the appropriate grant and scope are verified.

### What crosses the network

**Server execution.** Send one prepared model call. Keep the agent loop, scripts, tool execution and result views in the browser. The server authenticates, resolves the public name, validates the request, checks for duplicate delivery and invokes the registered model's `doGenerate` or `doStream` once. Observe usage and forward approved parts in one pass. Propagate backpressure and cancellation in both directions.

**Reuse the SDK wire conventions.** Follow [Gateway's V4 model exchange](model-usage-and-limits-review.md#remote-model-transport) for supported values. Use Casai's own endpoint, version, public name and operation, with application authentication, policy and error handling. Do not delegate the boundary to `createGateway` or promise Gateway compatibility.

- **Text over HTTP.** POST a bounded JSON envelope containing the protocol version, public name, operation and approved V4 call options. Return normalized JSON for generation or server-sent events for streaming. Bound the bytes per event before JSON parsing, including complete events in a single read. Use `parseJsonEventStream` from `@ai-sdk/provider-utils` with a strict schema and a separate cap on unfinished data. Validate part order, timestamps and IDs. Require one terminal finish or failure, reject premature EOF and disallow data after a terminal event.
- **Complete media over HTTP.** Send validated options and original audio bytes for a file, or text and settings for speech. Use explicit media types and bounded representations. Never convert accepted bytes just to fit JSON.
- **Duplex media over WebSocket.** Bind the version, operation and name during authenticated setup. Reuse the SDK's speech and transcription frame helpers for supported payloads. Validate raw fields before a parser can discard them. Enforce start, data, input-done and terminal event order. Carry audio incrementally and preserve the agreed encoding. Ending input leaves output open. [Browser Fetch](https://developer.chrome.com/docs/capabilities/web-apis/fetch-streaming-requests#half_duplex) cannot supply portable full duplex.

**First milestone.** Rebuild generation results and stream parts from approved fields. Use [public names](#per-user-models-and-aliases) throughout. Omit `providerMetadata` at every level, provider warnings (send `warnings: []` where required), raw usage, raw finish reasons, upstream IDs, headers, requests, bodies and diagnostics. Preserve verified normalized usage and finish reasons. Strip [synthesized zeros](model-usage-and-limits-plan.md#usage-observations) and splits derived from them. Keep a separately verified total in server observations if V4 has no field for it. Restore required SDK fields whose values are missing, including `finishReason.raw` and absent token breakdown fields as `undefined`, after JSON decoding. Never replace missing usage with zero. Map failures to safe application errors. Admit further fields only after individual review, including metadata inside content and stream parts.

#### Text exchange example

A minimal call to `writer('Hello')` sends the following proposed envelope. Only selected V4 options cross the boundary. Keep the SDK-generated user-agent header, local callbacks and abort signal in the browser. With no tools, omit the SDK's implicit automatic tool choice. Reject explicit tools and unsupported choices until the route supports them. Propagate cancellation by ending the request. Rebuild the provider's abort signal and trusted credentials on the server.

```json
{"version":1,"name":"writer","operation":"language","options":{"prompt":[{"role":"user","content":[{"type":"text","text":"Hello"}]}]}}
```

A complete reply with no reported counts preserves the unknown amounts.

```json
{"content":[{"type":"text","text":"Hi"}],"finishReason":{"unified":"stop"},"usage":{"inputTokens":{},"outputTokens":{}},"warnings":[],"response":{"modelId":"writer"}}
```

With `operation: 'streamLanguage'`, the same prompt can yield these server-sent events. Stream-local part IDs match only within this attempt. Each event ends with a blank line.

```text
data: {"type":"stream-start","warnings":[]}

data: {"type":"response-metadata","modelId":"writer"}

data: {"type":"text-start","id":"0"}

data: {"type":"text-delta","id":"0","delta":"Hi"}

data: {"type":"text-end","id":"0"}

data: {"type":"finish","finishReason":{"unified":"stop"},"usage":{"inputTokens":{},"outputTokens":{}}}

```

For an unauthorized operation, return HTTP 403 with `{"error":{"code":"access_denied","message":"Operation denied."}}`. Allow `blocked` only for a verified [quota refusal](model-usage-and-limits-plan.md#quota-refusals). Project only its public fields. After streaming starts, use one terminal `error` part carrying the same safe error fields. For normal completion, await [server observers](model-usage-and-limits-plan.md#usage-observations) before the terminal `finish`. Forward earlier chunks immediately. Validate before projecting. Reject unsupported fields, raw provider output and events after the terminal one.

## Responsibilities

### Browser client

`viaBackend()` returns an AI SDK model provider with named selectors. It supplies no provider key, `fetch` hook, socket constructor or client-side alias table. Resolve the application endpoint once. Reject embedded credentials, query strings and fragments. Keep its host, port and path for requests and upgrades. Never follow a redirect with application credentials.

Preserve `languageModel` for [provider registries](https://ai-sdk.dev/docs/ai-sdk-core/provider-management). Let `chat` reference the same function. Unsupported required methods such as `imageModel` and `embeddingModel` must raise the SDK's unsupported-model error locally. Keep the base client independent of target-provider packages, Node, secret resolution and privileged tool executors. Verify the actual bundle, including the SDK's Gateway dependency and optional media chunks.

For text-only apps, validate untrusted history before SDK prompt preparation. With `supportedUrls: {}` the SDK may download a URL locally before reaching the named model. A restrictive `experimental_download` callback can return `[]` for an empty list and reject every attempted download. Retain the server's own [request checks](#provider-request-fields) for callers outside the app.

### Application and server

- **Authenticate before reading.** Check the route, method, origin, content type, applicable marker and declared size. Call `authenticate(request)` using headers or trusted session state before any body parser or upload reader. It returns the verified application identity or `null` for an unauthenticated caller. Use the same identity for authorization, quotas and ownership. Authenticate a standalone socket at upgrade. A [ticket handoff](#http-to-websocket-handoff) also requires verifying continuity with the original identity.
- **Resolve and authorize.** Select the fixed map or call [`models(user)`](#per-user-models-and-aliases). Parse bounded inputs once. Validate the operation and ownership against the actual target. If configured, `authorize(user, call)` must resolve to `true` for the [proposed route](#operation-identifiers). Fail closed on errors. Never derive identity or billing accounts from a client field.
- **Check HTTP delivery.** Apply the [request ID rules](#duplicate-http-requests) before reservation or dispatch. Keep the read-only [transport lookup](#learning-the-transport) outside model resolution, authorization, duplicate storage and quotas.
- **Bound the work.** Apply [quotas](#shared-quotas) and rate limits before issuing credentials or starting provider work. Cap request bytes, including uploads without a declared length. Bound chat output tokens and choice count (`n`), and allow only approved service tiers and tools. Enforce speech input limits and cap relay bytes and duration. Account for provider defaults when fields are omitted. Reject a route that cannot enforce a required limit.
- **Check the request shape.** Accept only reviewed fields and values for the operation. If a newer SDK sends an unknown field, report the field and operation without its value. Upgrade the server's validation before upgrading clients. Never silently drop the field or execute it unchecked.
- **Bound the destination.** The registered SDK model builds its own provider request. Validate caller-controlled resource references and options before invoking it. For Casai-managed grant requests and direct adapters, pin the reviewed host, method and path and check every selector. Never relay arbitrary URLs, application cookies or authorization headers. Exclude provider cookies and diagnostics from replies. Reject automatic redirect replay. Follow the [OWASP request destination guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).
- **Limit what a credential grants.** A short lifetime alone does not constrain the model, cost or number of sessions. Evaluate what the provider actually permits. A raw socket relay can restrict the destination but cannot enforce individual frame contents. If the required restriction needs message inspection, use a protocol-aware handler or decline that operation.
- **Protect credentials.** Use HTTPS and WSS in production. Return only approved setup fields. Use `Cache-Control: no-store` on HTTP setup responses. Exclude socket messages containing credentials from traces. Keep temporary credentials in memory for a single attempt. Redact secrets and token-bearing URLs from logs, errors, telemetry and SDK request metadata. Never pool single-use tokens or share pending issuance across callers.

### Provider request fields

Treat each request as untrusted, including calls made without the SDK. Accept only the named protocol. Reject raw provider bodies, paths and headers. Apply one reviewed field policy per operation. Check resource ownership, persistence, tools, destinations and effective cost controls explicitly.

**Validate the full named prompt.** Start text-only. The browser's `supportedUrls: {}` offers no protection against a hand-built request. Reject remote URLs in media parts, provider file IDs and `type: 'reference'` inputs, including nested tool results. Future support needs a separate bounded loader or an ownership-checked application reference. Never dereference caller-selected destinations. Reject unapproved headers and settings. Check `providerOptions` at call, message, content-part and tool level, including tool outputs, nested parts and history. Allow only reviewed metadata and data-only tool definitions. Validate later socket frames with the same policy.

For [Chat Completions](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create), start with bounded text messages and approved generation options. Disable storage on the server. Require separate support for file references, image URLs, search, audio output, premium service tiers and tools. Check every nested content part. A model may reject function tools over Chat. Never switch APIs implicitly.

A future stateless Responses route can require `store: false`, reject [stored context](https://developers.openai.com/api/docs/guides/conversation-state) such as `previous_response_id` and `conversation`, and exclude unapproved resources and provider-executed tools. Test its own field policy, costs, retries and streaming before enabling it. Supporting stored state later also requires ownership checks.

Asset downloads can reach a provider's configured `fetch` hook. Restrict destinations on the server. A future asset loader needs its own authorization. Never turn the endpoint into a general URL fetcher.

### Media and stream ownership

Preserve input and output streaming independently. Keep decoding, track selection and conversion in Casai's [media preparation](matrix/documentation.md#guide-recorded-audio-and-optional-codecs) path. Forward original recordings when the operation accepts them.

For file uploads, send the name and bounded options before the media. Check authorization, media type and limits before provider dispatch. Stream when the host and receiving SDK model permit it. If the model needs the complete file, stage it within an explicit size limit or refuse. Reject duplicate selectors and trailing fields. A late error cannot undo an upstream charge. Let the server's SDK build the provider request.

Each invocation owns its setup, socket and streams. Honor cancellation during setup and transfer. Discard late credentials, stop readers and close both ends on failure. Forward available text or audio without waiting for completion.

**Bound each direction separately.** For the first relay protocol, limit a data frame to 64 KiB and each outstanding application payload window to 256 KiB per direction, or lower negotiated limits. Measure encoded bytes. Split only where the negotiated format permits it. The receiving peer grants byte credit and replenishes it as data leaves its bounded queue. Refuse excess, invalid or overflowing credit. Stop pulling while credit is unavailable. Also bound control messages, socket send queues and idle time. If an SDK or microphone source cannot pause and its queue reaches the cap, terminate with a safe overflow error. Never drop media silently. [Browser WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) cannot apply receive backpressure. These limits cover Casai-controlled traffic and queues, independent of SDK replay, browser internals and direct provider sockets.

## Transport and session requirements

### WebSocket relays

**Keep the operation on one connection whenever authorization can happen there.** A ticket is needed only to carry authorization from a separate HTTP request. One login can start many operations, each with its own connection and, if needed, its own ticket. Never reserve or charge once per frame.

#### Hosting

The base handler accepts a web `Request` and returns a `Response`. Ordinary chat, HTTP streaming, complete media, eligible direct credentials and WebRTC setup require no WebSocket host. A relay needs a host adapter that authenticates a connection and retains one operation's state. Never buffer a live upload to fit the host.

The host adapter declares one capability for the [response header and discovery reply](#learning-the-transport). Default to `http-v1`. Declare `ws-v1` only when the public route supports authenticated upgrades across workers. The application must ensure its proxy and workers agree. A listener on one worker cannot verify this.

On Node, mounting `attachUpgrades` declares that the public route supports `ws-v1`. A framework adapter can make the same declaration when mounting its own socket handler. This example uses a same-origin login with plain `viaBackend()`. The framework provides `authenticate`. No ticket store is needed for this path.

```ts
import { modelBackend } from 'casai/server';

const POST = modelBackend({
  authenticate,
  models: { narrator: elevenLabs.speech('eleven_flash_v2_5') },
});
POST.attachUpgrades(server, 'https://app.example.com/api/ai');
```

`attachUpgrades` is a Node convenience. Keep the protocol and authorization independent of Node. Other adapters can use a framework's socket lifecycle or a dedicated relay service. Every adapter needs a trusted public origin and exact path, the verified request or ticket, ordered frames, a bounded send queue and cancellation on close. Use a canonical endpoint without credentials, query or fragment. Leave unrelated routes to their owners. Reject missing or untrusted page origins before taking a ticket or opening a stream.

Support round-robin, per-user and per-login routing. Never depend on consecutive requests reaching the same worker. If the host [dispatches individual messages separately](https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api-overview.html), its adapter must direct them to the live operation owner. If it cannot, decline relaying there. A shared ticket store alone cannot resume a running provider stream. [Routing experiments](browser-model-access-review.md#login-and-relay-routing)

#### One operation on one socket

1. **Authenticate.** Use the exact same-origin application endpoint and the `casai-live` subprotocol. Check the trusted origin, path, protocol, connection limits and application login during upgrade. A socket opened with a different login must never inherit an earlier HTTP decision.
2. **Authorize one start.** Accept only one bounded setup message carrying [live metadata](#how-casai-chooses-a-route). Enforce a short start timeout and an in-flight connection limit. Validate current permissions and settings against the selected registration. Reject missing, repeated or conflicting setup and unknown controls. While deciding, allow only cancellation. Reject early media without queuing it for later. No provider work can start before approval.
3. **Choose one result.** Apply the [same grant, proxy and budget rules](#how-casai-chooses-a-route) as on HTTP. Reserve once and check cancellation before dispatch. Choose exactly one outcome.
   - **Direct.** Send the approved credential and validated connection parameters once, then close the application socket. Only the chosen provider connection carries the live payload. Never accept media on the setup socket or retry issuance after a lost reply.
   - **Relay.** Send `ready`. Only then may the browser send payload. Retain the approved registration for this connection. Use the same [duplex framing and limits](#media-and-stream-ownership) as a ticketed relay. Closing the socket cancels outstanding relay work. Reconnecting requires fresh authorization. No durable binding is needed solely because the next operation could reach another worker.
   - **Refusal.** After upgrade send one bounded JSON frame `{"type":"error","error":{"code":"access_denied","message":"Operation denied."}}` for denied access. Use the same validated error object as HTTP, including `blocked` on a verified quota denial. Then close without a grant or `ready`. Treat a missing or invalid frame as a connection failure. Never infer a quota denial from the close code.

#### HTTP to WebSocket handoff

When HTTP setup approves a relay, exchange that approval for one socket attempt. A preceding transport lookup gives no approval and requires no ticket. Use the same ticket rules for cookie and bearer callers. A host that cannot redeem tickets must refuse this handoff. HTTP-only operations and direct grants are unaffected.

For this path, return a small, nonsecret, data-only application identity from `authenticate(request)`, for example `{ subject, account, loginRef }`. The app chooses the fields. Use an opaque reference if the framework's user object contains private data or methods. Do not serialize an entire framework session. The app must be able to check the original subject's current access through `models`, `authorize` or its ticket store. Refuse the handoff if continuity cannot be established.

1. **Issue.** After authenticating, authorizing and checking the metadata POST for duplicate delivery, return a fresh opaque ticket in the same response with `Cache-Control: no-store`. Use 32 random bytes from a secure platform generator, in unpadded base64url. Limit the lifetime to 30 seconds or the remaining login validity, whichever is shorter. Apply per-identity setup rate limits. A ticket authorizes one attempt to upgrade. No model quota is reserved yet.
2. **Bind.** Store the verified identity reference, page origin, public endpoint, operation, public name, approved settings, route, resolved target, [binding](#stable-model-bindings), applicable policy revision and expiry. Use a bounded data-only snapshot. Exclude credentials, executable objects and media. Never accept issuer identity, policy or destinations from the browser.
3. **Redeem.** Offer exactly `casai-relay` and `ticket.<value>` as [subprotocols](https://datatracker.ietf.org/doc/html/rfc6455#section-4.1). Reject extra protocols and duplicate selectors. Atomically consume the ticket before asynchronous reauthorization. Verify any additional application credentials against the original identity. Reject conflicting or ambiguous identities. Never accept a missing or invalid ticket through the standalone socket path.
4. **Recheck.** Require current authority for the original subject and account. Revoke outstanding tickets on logout or verify current validity at redemption. Resolve `models(user)` again. Repeat authorization and quota checks against the saved settings and current policy. Reject stale bindings, route changes, revocation or expiry. Reserve once immediately before accepting the upgrade. Check expiry and cancellation again after the reservation. On failure release only proven undispatched holds. A taken ticket stays consumed.
5. **Stream.** Select only `casai-relay` in the response. The accepted upgrade confirms approval. Validate bounded frames, then run the registered server model. Reject changes to approved selectors or settings. Redact ticket-bearing subprotocols at every hop. Keep the ticket out of URLs, logs and upstream headers. A relay ticket never grants provider access and works with `forceProxy`.

For both paths, check each new operation independently. The [connection limits](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html) and any required active-session termination apply even after a successful start.

#### Ticket stores

For a ticket handoff on one long-lived process and event loop, import `memoryTickets` from `casai/server` and configure `tickets: memoryTickets()` once on the handler. Proposed default capacity is 1,024 entries. Use `memoryTickets({ maxEntries: 128 })` for a smaller bound. Require a positive safe integer. Bound the snapshot to 16 KiB of validated UTF-8 JSON. Check expiry on access as well as during timed cleanup. Refuse overflow without evicting valid entries. Restart invalidates outstanding tickets. The application still owns session revocation. See the [local prototype](browser-model-access-review.md#eager-setup-and-relay-tickets).

When issuance and redemption can reach different workers, replicas or hosts, use `tickets: sharedTickets`. Every issuer and redeemer must see one app-provided atomic store. Do not assume a sticky routing policy guarantees this across restarts or failover. A local Map cannot provide this across [Node workers](https://nodejs.org/api/cluster.html). A distributed store can implement creation with a conditional insert plus expiry and consumption with an atomic operation such as [Redis GETDEL](https://redis.io/docs/latest/commands/getdel/). Check durability and failover for the promised single-use behavior.

| Asynchronous method | Required contract |
| --- | --- |
| `putIfAbsent(ticket, record): Promise<boolean>` | Store the snapshot with its absolute `expiresAt` in Unix milliseconds. Return `true` only after successful creation. A collision, expired record or full store returns `false`. Never overwrite. |
| `take(ticket): Promise<TicketRecord \| null>` | Atomically remove and return one matching unexpired snapshot, or `null`. Reject missing, expired, revoked or consumed tickets. A separate read and delete can admit twice. |

`TicketRecord` is the versioned data-only snapshot from step 2. The store can treat it as opaque apart from `expiresAt`. Fail closed on storage errors, uncertain writes or unavailable capacity. Apply the same expiry check after a slow authorization. Never return an unusable ticket, reissue automatically or choose a different route on failure.

### Voice sessions

**Choose the transport when creating the session.** A named token voice handle supplies the transport to `VoiceAgentClient`. WebRTC needs only a setup URL alongside a compatible browser model. The following table also shows independent application integrations outside `viaBackend()`. The SDK accepts one of `token`, `websocket`, `session` or `provider`. The server cannot switch a token session to a relay. This applies to the SDK session and the [planned VoiceAgentClient](voice-agent-client-plan.md#backend-pairing-transports-and-tools).

| Browser session option | Setup and authentication |
| --- | --- |
| `model: models.realtime('support')` | The planned `VoiceAgentClient` owns token setup for this handle. Reject a separate `api` and refuse direct setup with `forceProxy: true`. |
| `api: models.webrtc('support')` | Explicit [WebRTC setup](#server-created-webrtc) through `modelBackend()`. Returns the SDK's `{ session: url }` setting for a public name. The handler's authorization, quotas and forced routing policy apply. |
| `api: { session: '/api/voice' }` | An application-owned endpoint. It must apply the same controls itself to participate in a shared budget. |
| `api: { websocket: relayUrl }` | An independently secured application-owned relay. Its model-specific voice protocol is separate from Casai's live speech and transcription setup. |
| `api: { websocket: relayUrl, protocols }` | For a compatible voice relay using an [HTTP handoff](#http-to-websocket-handoff), obtain a single-use ticket first. Use the protocol pair for this attempt only. |
| `api: { provider: url }` | The model owns its transport. Verify the setup route, credentials and controls separately before enabling any quota. |

**Use a same-origin session for named token and WebRTC setup.** Reject a cross-origin endpoint, custom headers or `credentials: 'omit'` locally, before calling any header function or starting setup. Same-origin `'include'` also works. The SDK sends JSON POSTs with the session cookie and no helper marker. Require an exact origin check, JSON content type and authentication before reading each request. Only the SDK's `op=voice` and `op=webrtc` POSTs are exempt from the marker. Encode each name once. Reject duplicate or conflicting selectors. Use the [native setup keys](#identifying-a-submission). Never copy a request identifier into a provider URL. The native SDK omits an undefined `sessionConfig`. Accept `{}` for token setup and `{ sdp }` for WebRTC. Do not redirect these routes.

**Setup errors.** Return the usual safe HTTP response. Native SDK clients discard non-success bodies on both routes. A 403 alone cannot distinguish permission denial from a full allowance. Preserve the SDK's error callback, leave [balance reporting](model-usage-and-limits-plan.md#quota-balances) on the server and never repeat setup to diagnose the failure. [Browser checks](browser-model-access-review.md#native-voice-refusals)

#### Token voice

**Decision · Resolve the name on `connect()`.** The browser and server use one authenticated setup POST per connection. The backend can choose a different model for each user. Start with OpenAI Realtime conversations over a token WebSocket.

For example, use a configured [VoiceAgentBackend](matrix/documentation.md#guide-voiceagentbackend) for OpenAI token setup on the server. Here `openai` is the server's provider. The app supplies `authenticate` and a voice-specific `authorize` callback. Enable this [broader grant](#direct-credentials) only for users allowed its entire scope.

**Treat direct-session instructions and tool descriptions as visible to the user.** Filtering the setup response protects only that response. [OpenAI session events](https://developers.openai.com/api/reference/resources/realtime/server-events) can expose configuration, and the client can [change many settings](https://developers.openai.com/api/reference/resources/realtime/client-events). Keep confidential context and mandatory decisions inside independently authorized server actions. Refuse direct access if disclosure is unacceptable.

```ts
const support = VoiceAgentBackend({
  model: openai.experimental_realtime('gpt-realtime'),
  instructions: 'Keep replies brief.',
});
const POST = modelBackend({
  authenticate,
  authorize,
  models: { support: { backend: support, direct: { grant: 'openai.realtime' } } },
});
```

In the browser, install `@ai-sdk/openai` and register the optional adapter. This planned form extends [VoiceAgentClient](voice-agent-client-plan.md#backend-pairing-transports-and-tools) when named voice access is available.

```ts
import { viaBackend, VoiceAgentClient } from 'casai/client';
import { openAIRealtime } from 'casai/client/openai';

const models = viaBackend({ adapters: [openAIRealtime] });
const support = VoiceAgentClient({ model: models.realtime('support') });

const session = await support(); // or await support.run()
await session.connect();
```

With a regular browser model, pass `VoiceAgentClient({ model: browserModel, api: { token: '/api/voice/setup' } })`. Both forms create the same session and use the same two awaits. Wait for `status === 'connected'` before sending commands.

1. **Configure.** `models.realtime('support')` returns a reusable handle immediately, with no I/O. It carries the name, application endpoint and adapter selection. The handle supplies `api.token`. Reject a missing adapter or a separate `api` at construction, through inheritance or in `.run()`.
2. **Create a session.** `await support()` or `await support.run()` loads the optional browser code and creates a disconnected SDK session with a private adapter. No model lookup, secret request or microphone access occurs. The adapter advertises the known turn-based WebSocket capabilities. Keep all connection state out of reusable settings.
3. **Connect.** For each `connect()`, prepare a fresh session-local `api.token` URL such as `/api/ai?op=voice&model=support&requestId=<uuid>`. Only the nonsecret request ID changes on reconnect. Keep the reusable handle unchanged. The SDK posts `{ sessionConfig }`. Authenticate, resolve the name once, validate preferences and check `forceProxy`, authorization and the full grant scope. Check for duplicate delivery and reserve once before calling the registered `VoiceAgentBackend.run()` with approved preferences. Verify the returned URL against the provider endpoint and resolved ID. Return only `{ token, url, expiresAt, tools }` with `Cache-Control: no-store`. Authorize private tool execution separately.
4. **Bind before sending.** The [tested SDK](browser-model-access-review.md#token-voice-model-ids) calls `getWebSocketConfig({ token, url })` before opening the socket. Validate the approved WSS origin, path and exactly one nonempty `model` selector. For `gpt-realtime`, build `openai.experimental_realtime('gpt-realtime', { api: 'realtime' })` synchronously. Delegate socket configuration, event parsing and serialization to that model. The SDK now puts the actual ID in every `session.update`. Never send `support` to the provider.

Each connection resolves the current target and obtains its own secret. Fail closed on invalid setup, serialization before binding or incompatible capabilities. Discard stale responses. Never replay or switch routes after issuance. A reconnect can select a new model without changing another active session. Follow native readiness and [cleanup rules](voice-agent-client-plan.md#state-and-lifecycle). Check cancellation immediately before issuance. The tested issuer can still finish after a disconnect. Never deliver a late secret. Record confirmed issuance once and retain uncertain capacity until reconciled.

The named handle requires Casai to allocate one adapter per session. For an independent native SDK session, keep using a concrete browser model and an application-owned `api.token` endpoint. If the SDK changes the URL format or hook order, disable this integration until it is verified again. See the [other approaches considered](browser-model-access-review.md#token-voice-model-ids).

#### Server-created WebRTC

**The server can limit session starts without relaying media.** Prefer `modelBackend()` for the [native session option](voice-agent-client-plan.md#backend-pairing-transports-and-tools). The installed OpenAI adapter supports this path with GPT-Live. OpenAI's separate Realtime API has a different call protocol.

Register `support: { backend: voice, webrtc: true }` with the [configured voice backend](#controlling-a-call-without-relaying-audio). See the [full registration with quotas](model-usage-and-limits-plan.md#server-setup). The browser's Live adapter can use the public name. The [tested SDK](browser-model-access-review.md#webrtc-with-direct-media) waits for the provider's startup event over WebRTC.

```ts
import { openai } from '@ai-sdk/openai';

const models = viaBackend();
const voiceModel = openai.experimental_realtime('support', { api: 'live' });
const voiceOptions = { model: voiceModel, api: models.webrtc('support') };
```

`models.webrtc('support')` returns `{ session: '/api/ai?op=webrtc&model=support' }` synchronously. Resolve only entries with `webrtc: true` and a compatible Live backend. Keep credentials, private settings and SDP out of the URL.

1. Authenticate the caller, validate the SDK's `{ sdp, sessionConfig? }`, authorize the resolved model, check the [offer key](#identifying-a-submission) and reserve a session before contacting the provider. Reject a second model selector and attempts to override server policy. Approve only supported public preferences.
2. Call the registered `VoiceAgentBackend.createWebRTCSession` with the SDP and cancellation signal. For an approved voice, pass `{ sdp, voice: approvedVoice, abortSignal }`. Omit missing preferences so server defaults survive. Never spread a browser configuration. Keep server instructions and data channel restrictions. The tested Live adapter rejects ordinary function tools. Use the [Live client delegation flow](matrix/documentation.md#guide-voiceagentbackend) where required.
3. For managed sessions, [save the binding](model-usage-and-limits-plan.md#optional-usage-and-session-records) to the authenticated owner, provider session, attempt, original target, periods and deadline before returning the answer. A starts-only counter needs no session store. Return only `{ sessionId, sdp }` with `Cache-Control: no-store`. Count a confirmed start even if the browser fails to connect. Retain uncertain starts.
4. Choose the [least server traffic the policy needs](#controlling-a-call-without-relaying-audio). For an early stop, resolve the caller's own session from trusted server state. Confirm closure before freeing a concurrent slot. A replacement needs new admission.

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

export const voice = VoiceAgentBackend({
  model: openai.experimental_realtime('gpt-live-1', { api: 'live' }),
  instructions: 'Keep replies brief.',
  providerOptions: { openai: { client: { dataChannel } } },
});
```

The handler calls `voice.createWebRTCSession({ sdp })` after admission. The browser can exchange audio and end the call. These permissions leave the server's connection unaffected. Speech can still trigger billable work. This minimal example omits captions and delegation handling. Grant additional events only for features the application needs.

**For a soft deadline**, persist the stop time and arrange server-side execution before returning the SDP answer. On an early stop, revocation or timeout, have one worker attach to the stored session, listen for the final event, send `session.close` and wait for `session.closed`. Use this path only when no ongoing server action is needed.

For an ordinary hangup, ask the backend to close first and keep the browser connected until confirmation or a timeout. A browser can still disconnect at any time. If it closes first, a later attachment may miss the final report. Retry transient failures within a bounded window and retain the reservation if the outcome remains unknown.

When the server gets cumulative usage, replace the running total. Settle final usage once, including any applicable pricing split for active and standby time. Count backend model and tool usage separately. A client message, elapsed time or successful stop request alone cannot establish the final charge.

### Hosted gateways

Treat [Vercel AI Gateway](https://ai-sdk.dev/providers/ai-sdk-providers/ai-gateway) as a separate, explicit integration. The [server probe](browser-model-access-review.md#what-ran) calls `gateway.experimental_speech.getToken({ model: 'elevenlabs/eleven-flash-v2.5', expiresAfterSeconds: 60 })` on a configured Gateway provider. Speech, transcription and realtime use different socket paths. The probe verifies the SDK calls only. No Gateway setting on `modelBackend()` is specified yet. With `forceProxy: true`, only the backend may connect to the gateway.

### Video generation

The planned [VideoGenerator](plan.md#phase-8-videogenerator) can use the same authorization and routing rules for job submission, polling and downloads. Check job ownership on every follow-up request. Defer a separate `VideoAgentBackend` until a live video session needs its own setup or server-side actions.

## Native forwarding alternative

**Deferred.** The alternative let the browser use `createOpenAI(models).chat('writer')`. Its OpenAI adapter built the provider request and Casai forwarded it through the backend. It could reuse provider-specific factories and existing browser code. For ordinary Casai calls, named models preserve the SDK model interface, support approved provider options and run the server's middleware without another protocol to maintain. They do require a versioned representation for calls, results and streams.

| Problem with native forwarding | Possible remedy and remaining cost |
| --- | --- |
| A raw request bypasses a registered model's middleware, even when the provider and model IDs match. | Share an outbound HTTP hook for protocol-specific checks, or translate requests and results to run the actual SDK middleware. Translation needs coverage in both directions for each supported protocol. |
| An SDK object cannot establish the intended upstream key, account or custom endpoint. | Require an explicit server binding and allowlist for each protocol. A boolean opt-in cannot supply that information. |
| The browser has already chosen an API and encoded model-specific options before the proxy sees the request. | Restrict replacements to compatible targets. Check each field, upload and socket message. Provider factories also need browser code and lose the named client's type checks. |
| The browser holds the SDK's normalized result. | Parse provider usage again on the server or fetch a trusted receipt. Cover retries and lost streaming responses independently. |

Do not switch protocols based on middleware detection. A wrapper can preserve the original model's public fields. A browser `fetch` hook sees an already serialized request. A separate middleware setting would duplicate SDK configuration and would miss models wrapped elsewhere.

Reconsider only for a concrete integration that requires an unchanged provider factory or wire protocol. Start with one explicit protocol, prove account and middleware behavior and pass the [compatibility checks](browser-model-access-review.md#native-forwarding-experiments). A direct speech socket alone does not justify general HTTP forwarding.

## Implementation order

1. **Named text over HTTP.** Run a registered language model with strict request and result checks, bounded JSON and SSE, cancellation, [duplicate detection](#duplicate-http-requests) and safe retries. Keep `casai/client` independent of target-provider packages, Node, server dependencies and the recording worker. Share the entry with the [planned voice client](voice-agent-client-plan.md).
2. **Complete media over HTTP.** Add named speech generation and file transcription. Preserve supported recordings. Verify headers, upload limits, authorization and cancellation.
3. **Duplex transport.** Run named live speech and transcription through an optional host adapter. Verify a standalone authenticated socket first, then the ticket handoff for separate requests. Test both with bounded queues and frame validation. Verify local and shared stores for ticketed operation. An HTTP-only deployment must decline unsupported relay calls.
4. **Direct media behind a name.** Start with the [speech experiment](browser-model-access-review.md#named-live-media). Verify the issuer, full grant, optional browser adapter, automatic transport selection and route decision before enabling each operation. A relay-only deployment must work without that adapter.
5. **Voice and WebRTC.** Verify named setup, session control and deployment requirements independently. Track hosted gateways separately.

## Acceptance criteria

1. **Named client.** Run `LLMAgent` with no target-provider import. Switch providers on the server without changing the browser. Check ordinary, `.run()`, streaming and Cascada calls. Test static and per-user maps, typed names, type-only imports, registry use and no construction-time I/O. Inspect the published bundle and lazy media chunks. Verify the text envelope, reply, stream, refusal and cancellation on two approved adapters. Check generated headers, automatic tool choice and the text-only download policy.
2. **Routing and isolation.** Exercise every row in the operation table. Change only the server's permitted scope and repeat the same streaming call. Run a file request and two live streams concurrently. Require distinct grants for direct connections, correct account isolation and one provider execution per controlled attempt.
3. **Authorization and failure.** Refuse unauthenticated uploads before reading the body. Test a fixed map, synchronous and asynchronous callbacks, opaque subject strings and typed memberships with no prescribed ID fields. Check one map resolution per authorization decision, optional narrowing by `authorize`, and the same verified owner for quotas and tickets. Test invalid input, unsupported routes, refused grants, expiry and disconnects. Check every upgrade independently. Permanent refusals must not retry. Verify that no failed attempt changes route or reuses a consumed stream.
4. **Streaming and cleanup.** Hold setup without reading the result or supplying a first input. Require immediate setup at model invocation, zero payload sent and zero upstream work for a denied operation. Measure local source pulls separately. Check early text and audio, cancellation and ownership in both directions. Pause playback and flood a bounded test producer. Check queue ceilings, explicit overflow, half-close and both sockets' cleanup. Deny speech with and without another consumer of the writer.
5. **Endpoint and authentication.** Test all three forms with default and custom paths, a separate port, static and rotating headers, and each credentials mode. Verify CORS, cookie handling, rejected header callbacks and separate voice and relay authentication. Confirm application credentials never reach a provider. Reject unsupported combinations before transmitting protected data. Test a custom path next to an unrelated upgrade listener. Check token and SDP requests without preferences, 307 and 308 redirects, login failures and independent retry counts.
6. **Forced proxy.** Repeat a direct-capable call with the setting omitted, `true` and `false`. Keep the provider's grant service available. In forced mode the browser must receive no provider credential and make no direct provider connection, including on follow-up requests. Test a client override attempt, a missing relay, a failed upgrade and token-only voice setup. Verify ordinary HTTP calls still work.
7. **Extend by operation.** Start with the operations in the table. Apply the same checks as support expands to translation, embeddings, reranking, decisions, images and video. Cover uploads, polling and downloads separately where applicable. Document support only for verified combinations.
8. **Relay authentication.** Admit one operation on a cookie-authenticated socket without a setup POST or ticket store. Withhold setup, send early data, duplicate the start and drop the connection around approval. Test both login and user affinity and round-robin routing. For an HTTP handoff, check capacity, oversized records, expiry during reservation, logout, a conflicting identity, changed settings, duplicate redemption and an unavailable store. Accept at most one redemption per ticket while allowing concurrent tickets for one login. Verify restart and cross-worker behavior, account and revision changes under identical SDK labels, and failure before provider contact. Redact credentials and tickets. Keep native voice setup independent.
9. **Quotas and revocation.** Run the [shared-store checks](model-usage-and-limits-plan.md#acceptance-criteria) across direct and browser calls. Bypassing the browser helper must leave server limits intact. Verify every advertised limit at its stated boundary. Change a plan across two logins, revoke only one login and verify the shared allowance persists. Distinguish denying new work from interrupting an active connection.
10. **Direct WebRTC.** Admit one session through `modelBackend()` and reject another while the first keeps carrying audio. Verify the binding to the provider session, browser permissions, independent enforcement on backend calls and confirmed closure. Test setup alone, delayed attachment and continuous monitoring separately. Cover concurrent stops, early departure, missing final events and replay. If a custom setup route is also enabled, verify the same store and limits across both. Both must reject forced-proxy violations before provider contact. Test the approved and default voice on the provider request, Live delegation and rejection of ordinary tools. For managed sessions, fail the binding write and restart the worker before a stop request.
11. **Model aliases.** Register an alias and an exact ID separately. Remove one. Reject inherited or unlisted names, wrong interfaces, conflicting selectors and incompatible history. Change the target during a stream, between setup and upgrade and before a retry. Verify pricing, response metadata and settlement for each attempt.
12. **Credential opt-in.** Use the same name with a plain entry, an explicit grant and forced proxying. Reject boolean grants. Bundle a relay-only app without provider packages, then add one adapter. Test missing, duplicate and unknown protocols, a failed lazy import, issuer and execution account selection, custom HTTP transport, a denied grant and a required server transformation. Check that complete files and text never issue credentials. Reject token-only voice without consent.
    - **Automatic setup.** Verify a first call with and without a prior streaming response. Count lookups, model resolutions, admissions and credentials. Cover HTTP-only and socket-capable hosts, expiry, an unrelated endpoint, stripped headers, invalid replies, a stale deployment, logout, a plan change and concurrent callers. Test relay-only calls with a fresh HTTP hint, with no hint and after expiry. Verify matching advertisements across Node and other adapters. Replaying a lookup must spend nothing. A failed operation must never trigger a second transport.
13. **Named boundary.** Bypass the helper. Reject references, URL parts, nested option overrides, unapproved history and malformed frames before provider contact. Verify public IDs for generation and streaming, including nested parts. Exclude metadata, warnings, raw usage, provider IDs and diagnostic headers. Require a terminal event and no automatic retry on a lost setup response or first part. Compare an interrupted provider finish, no wire finish, an error followed by usage, normal stop without usage and data after a terminal event.
14. **Middleware and access.** Check client and server wrappers in generation and streaming. Verify the same mandatory redaction through the alias and explicit ID with no browser middleware. Verify rejected prompts reach no underlying provider and distinguish policy denial before dispatch from rejection inside middleware. A hand-built request cannot bypass the registered server model. Reject provider-shaped requests and arbitrary destinations. Verify bare models for supported registrations, explicit kinds for ambiguous models, and named voice setup with two entries and encoded selectors.
15. **Voice aliases.** Verify the same session API for regular and named models, including `.run()`. Reject a separate `api` on a named handle. Require zero setup requests before connection and one logical submission per connection attempt. Check the resolved ID in every token socket update. Reverse setup responses for two concurrent sessions, change targets on reconnect and hold a stale response past timeout. Verify renewal, revocation, forced routing, adapter isolation, invalid destinations, missing and duplicate IDs. Ensure Live WebRTC sends no alias as a model selector even with unrestricted channel permissions. Trace a harmless instruction marker through setup and provider events. Abort before and after issuer dispatch. Count late issuance without delivering it. Compare native token and WebRTC permission and quota refusals with a structured post-upgrade refusal.
16. **Repeated HTTP delivery.** Lose the first reply before any response headers. On the same handler, reject a remembered key even if the body, alias or configuration changes. Verify oldest-first eviction, expiry without refresh and loss of protection on restart or another worker. Race two workers with a shared callback and require a single claim before reservation and dispatch. Test independent partitions, store failure, invalid results, cancellation and lost acknowledgements. Cover text, SSE, multipart uploads, grants, tickets and the native setup keys. Reject malformed IDs and repeated selectors or headers. Confirm a fresh key for a new intentional call with identical settings. Replay no result or credential. Verify no retry on duplicate or store failure with actual SDK retry settings. Rate-limit the repeat before it can check the ID and require no fresh submission. Compare a verified `retry_before_dispatch` with an upstream 429 carrying the same code. Require one invocation and one fixed charge after provider refusal. Test replayable and one-shot input, an ID miss on a different worker and cancellation before retry.

Keep the helpers marked as proposed until the [implementation and release checks](browser-model-access-review.md#before-shipping) pass. When the public contract is accepted, update the component matrix and guide together. Show the shared setup once and keep component examples focused on their ordinary calls.
