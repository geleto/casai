# Browser model access

**Proposal · December 19, 2026.** [Roadmap](plan.md#phase-dependencies-and-implementation-order) · [Prototype results and open checks](browser-model-access-review.md)

Configure browser access once and keep using the AI SDK's provider factories. By default, Casai prefers a direct connection with a short-lived credential for each authorized operation. If that cannot safely cover the request, Casai proxies the operation through the application server. The server can also [require the proxy](#require-the-proxy). If no permitted route is available, the operation stops.

The same speech model can save an audio file through the server and play a live reply directly from the provider. A change to the server's access policy can switch the live reply to a relay without changing the browser code.

## Application code

`modelBackend()` creates an HTTP handler. `viaBackend()` supplies browser settings to provider factories. Both helpers and the import paths below are proposals. No implementation phase has been assigned.

### Server

Mount one POST handler at `/api/ai`. The application supplies `authorize(request, operation)` and keeps provider keys such as `OPENAI_API_KEY` and `ELEVENLABS_API_KEY` on the server. The callback authenticates the user and returns `true` only for permitted operations.

```ts
import { modelBackend } from 'casai/server';
import { authorize } from './access.js';

export const POST = modelBackend({
  authorize,
  openai: { chat: ['gpt-4o-mini'], realtime: 'gpt-realtime' },
  elevenlabs: { speech: true },
});
```

The allowlist grants access to `openai.chat('gpt-4o-mini')`. The default `openai('gpt-4o-mini')` uses the separate Responses API, which this configuration leaves disabled. Omitted operations are unavailable.

`speech: true` permits service-wide speech access. In automatic mode this can include credentials with that scope. To restrict speech to a model, use `speech: ['eleven_flash_v2_5']`. The server can enforce that choice through a fixed upstream route.

For a Node host that needs a WebSocket relay, call `POST.attachUpgrades(server, publicOrigin)` once at startup. The host supplies its trusted public origin and dispatches matching upgrades. Other WebSocket routes stay with their owners. An HTTP-only host can serve HTTP operations and, in automatic mode, issue credentials for direct browser connections.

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

### Endpoint and authentication

For chat with an existing same-origin session, start with `createOpenAI(viaBackend())`. Use one of three forms to connect to the application server.

| Form | When to use it |
| --- | --- |
| `viaBackend()` | Use the default endpoint and same-origin session. |
| `viaBackend(endpoint)` | Change the path with `viaBackend('/api/models')` or supply a full URL such as `viaBackend('https://api.example.com:8443/ai')`. |
| `viaBackend(settings)` | Configure application authentication, with or without a custom endpoint. |

The endpoint is the only positional argument. Include a custom port in the URL. All three settings are optional.

| Setting | Default | Meaning |
| --- | --- | --- |
| `endpoint` | `'/api/ai'` | A path or absolute URL string for the application handler. |
| `headers` | No extra headers | A `HeadersInit` value or a zero-argument function that returns one synchronously or asynchronously. |
| `credentials` | `'same-origin'` | The browser's Fetch credentials mode. Use `'include'` for eligible cross-origin cookies or `'omit'` to leave cookies out. |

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

A different port is a different origin. Handle [CORS preflights](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) for the trusted browser origin, method and headers before the POST handler. Authorize the actual operation on the server. For cross-origin cookies, use `credentials: 'include'` and allow credentials for that exact origin. [Browser cookie rules](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch#including_credentials) still apply.

[WebSocket relays](#websocket-relays) and [native voice sessions](#voice-sessions) handle authentication separately.

### Require the proxy

Set `forceProxy: true` on `modelBackend()` when browsers must connect only to the application server or the app needs to monitor all provider traffic. For example, this handler proxies both the audio file and the live reply from the browser example.

```ts
export const POST = modelBackend({
  authorize,
  forceProxy: true,
  openai: { chat: ['gpt-4o-mini'] },
  elevenlabs: { speech: true },
});
```

Keep `viaBackend()` unchanged. The server forwards chat and file requests over HTTP and relays live speech over a WebSocket. Attach the [upgrade handler](#server) for live speech. Routing media through the application increases bandwidth use and can add latency.

`forceProxy` is an optional boolean on the server. It defaults to `false` and applies to every operation exposed by that handler. Browser settings and request fields cannot override it. The allowlist and authorization checks still apply.

In forced mode, the server never requests or returns a provider credential for the browser. Route uploads, streams, polling and downloads through the backend, including gateway traffic. Never return a direct provider URL for the browser to follow. If the server cannot proxy every required step safely, report the missing capability and stop. Never fall back to a direct connection.

## How Casai chooses a route

**The unit of support is a provider operation.** The model name alone cannot distinguish complete speech from streaming speech. Even an ordinary `SpeechGenerator` call can use the streaming operation when given a text stream. Casai routes the operation the SDK actually selected.

The [OpenAI adapter's `apiKey` callback](https://ai-sdk.dev/providers/ai-sdk-providers/openai) takes no arguments. A shared callback cannot identify the operation, rewrite its destination or change how a WebSocket authenticates. The `fetch` and `webSocket` hooks supplied by `viaBackend()` see the request or connection as the SDK creates it. Each call carries its own routing information, so overlapping requests can share the settings safely.

| Condition, evaluated in order | Action |
| --- | --- |
| Unknown operation, invalid input or denied access | Stop before contacting the provider. |
| `forceProxy: true` | Use an authorized HTTP proxy or relay for the entire operation. If unavailable, stop here. |
| The provider can issue a suitable credential, the browser and adapter can use it, and its full privileges fit application policy | Authorize issuance and connect directly. |
| Direct access is unavailable or too broad, and the host has a compatible proxy that can enforce policy | Forward HTTP or relay a WebSocket through the backend. |
| Neither path can satisfy the operation | Report the missing capability before consuming the payload where possible. |

**Choose once per attempt.** An authorization refusal, failed token exchange, timeout or interrupted connection ends that attempt. Casai must never respond by replaying the operation over the other route. The provider may already have accepted data or charged for work. Preserve native SDK error and retry behavior without adding a second retry loop. A new connection needs its own authorization and fresh credential.

### One provider, two transports

With both OpenAI transcription operations enabled on the server, the same `openai` instance and model can handle a recording and a live audio stream. The chat and voice permissions in the first example leave transcription disabled.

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

The OpenAI transcription socket identifies the operation in its URL. The SDK sends the model later in a `session.update` message. A model restriction therefore requires a provider-enforced grant or a relay that validates session updates. A fixed socket URL alone cannot enforce it.

### What crosses the network

| Operation | What the application server handles | Where the content goes |
| --- | --- | --- |
| OpenAI Chat Completions, including streamed output | An authorized chat request and the server's provider key | The proxy streams the provider response back to the SDK. |
| OpenAI [file transcription](https://developers.openai.com/api/docs/guides/speech-to-text) | The multipart upload and permitted model | The proxy forwards the recording and returns the transcript. |
| OpenAI [realtime transcription](https://developers.openai.com/api/docs/guides/realtime-transcription) | A request for a suitable client secret or an authorized relay connection | Audio and transcript events travel directly over the provider socket or through the relay. |
| ElevenLabs complete speech | A text request for the allowed model, voice and format | The proxy forwards the provider's audio response. |
| ElevenLabs streaming speech with service-wide permission in automatic mode | A request for a [single-use speech token](https://elevenlabs.io/docs/api-reference/tokens/create) | The browser sends text and receives audio over the [provider WebSocket](https://elevenlabs.io/docs/api-reference/text-to-speech/v-1-text-to-speech-voice-id-stream-input). |
| The same stream with a model restriction or `forceProxy: true` | An authorized WebSocket upgrade to an approved destination and the subsequent frames | The server relays both directions. The browser receives no provider credential. |
| OpenAI Realtime voice agent with an approved token setup | `VoiceAgentBackend` prepares the session and requests a client secret | The browser connects to the provider. Private tools run through separately authorized application routes. |

The browser calls the application endpoint with an operation identifier. For example, the prototype sends the SDK's JSON body to `POST /api/ai?op=chat`. The server resolves `chat` to a fixed provider endpoint, checks the model and fields, and adds its own provider key. The SDK receives the provider's usual HTTP response or socket events and constructs the usual results.

For an operation that always uses the HTTP proxy, send the request straight to the application endpoint. A preliminary token lookup would add a round trip. When the route depends on server policy, send only the operation and the public settings needed for that decision. Keep the prompt, recording or live stream at the caller until the route is selected.

For example, the ElevenLabs streaming path has three steps.

1. The SDK requests a speech socket. The browser helper calls `POST /api/ai?op=streamSpeech` and keeps the socket in its connecting state.
2. The server authorizes the caller. With a model restriction or `forceProxy: true`, it checks relay availability and returns `{ relay: true }` without issuing a token. For approved direct access it requests a `tts_websocket` token and returns `{ token }`.
3. The helper opens the provider socket with `single_use_token` or connects to the application relay, which authorizes the upgrade again. The helper removes the SDK's placeholder key from the opening message. The SDK sends text frames and parses audio events as usual.

## Responsibilities

### Browser and provider adapters

Resolve the endpoint once from trusted application settings. Preserve its host, port and path for setup, proxy requests and relay upgrades. Reject embedded credentials, query strings and fragments. Casai adds the operation identifier. Never follow a redirect with application credentials.

The browser bundle contains public provider code and routing rules. Keep Node proxy code, secret resolution and tool executors in the server entry. If an adapter requires a nonempty API key before invoking its hooks, a public placeholder may satisfy that check. The hooks must remove it before transmission and reject unrecognized destinations. Never let a missing hook silently use the provider's default transport.

For each supported operation, record how to recognize the SDK request, which public fields select the model, which credentials and transports work, and how to preserve the provider protocol. Prefer the SDK's native setup method. Add a provider-specific translation only for a demonstrated gap such as the speech socket above. The adapter owns authentication details. The AI SDK still builds model requests, parses responses and manages generation.

The routing rules belong in Casai. The application's allowlist determines which of those operations it exposes. Supporting another model on a known route should usually be a configuration change. A new protocol needs its own tests. Never infer support from the existence of an `apiKey` setting.

### Application and server

- **Authorize every entry.** Invoke `authorize(request, operation)` for each setup, proxy request and relay upgrade. The proposed callback receives the request and a server-validated description of the provider, operation and permitted scope. It can return a boolean or a promise. Only `true` permits access. Use the authenticated session and validated fields without consuming the request body a second time.
- **Enforce application policy.** Apply account, rate and spending limits before issuing credentials or forwarding data. Validate the [WebSocket origin](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html) against trusted application origins and protect cookie-authenticated requests against [CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
- **Bound the destination.** Map a known operation to a fixed upstream host, method and allowed path. Validate model IDs, query parameters, body fields and resource references. Send only selected headers. Keep application cookies and authorization local, and exclude upstream cookies and private diagnostics from replies. Reject arbitrary target URLs and automatic redirect replay. Follow the [OWASP request destination guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).
- **Limit what a credential grants.** A short lifetime alone does not constrain the model, cost or number of sessions. Evaluate what the provider actually permits. A raw socket relay can restrict the destination but cannot enforce individual frame contents. If the required restriction needs message inspection, use a protocol-aware handler or decline that operation.
- **Protect credentials.** Use HTTPS and WSS in production. Return only the approved setup fields with `Cache-Control: no-store`. Keep temporary credentials in memory for a single attempt. Redact secrets and token-bearing URLs from logs, errors, telemetry and SDK request metadata. Never pool single-use tokens or share pending issuance across callers.

### Proxy and stream ownership

Use [httpxy](https://github.com/unjs/httpxy) as the Node proxy candidate. Its `proxyFetch` can forward web streams and its WebSocket support handles upgrades and bidirectional forwarding. Casai supplies approved destinations and credentials, filters headers and carries cancellation through the host. The application retains ownership of its HTTP server and upgrade router.

Preserve input and output streaming independently. Forward compatible media bytes unchanged, including multipart boundaries and content types. Validate small, bounded JSON inputs before forwarding. When a streaming policy would require buffering a whole recording, select an enforceable route or report the limitation. Keep decoding, track selection and conversion in Casai's existing [media preparation](matrix/documentation.md#guide-recorded-audio-and-optional-codecs) path.

Each invocation owns its setup request, socket and streams. Constructors perform no network I/O. Honor the caller's cancellation signal, cancel pending setup, discard late credentials, propagate backpressure and close both relay connections on disconnect. Forward each available text or audio chunk without waiting for completion. Preserve provider response formats and the SDK's existing result views.

## Transport and session requirements

### WebSocket relays

The [browser WebSocket constructor](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/WebSocket) accepts a URL and subprotocols. It cannot attach the application's custom HTTP headers or apply Fetch's `credentials` mode. Authenticate the upgrade separately, for example with an eligible session cookie and a trusted origin check. A successful setup POST alone never authorizes the socket. If the relay cannot authenticate the caller, stop. Never put the application's bearer token in a connection URL.

### Voice sessions

Keep [VoiceAgentBackend](matrix/documentation.md#guide-voiceagentbackend) for provider session setup, prepared instructions, tool definitions and server-side execution. The `realtime` shorthand selects an initial model. A configured backend can supply the same setup when it needs server-owned instructions or tools. Only pass explicitly permitted browser preferences to `.run()`.

For token-based sessions, pass `api: access.realtime` alongside the browser model to the SDK session or the [planned VoiceAgentClient](voice-agent-client-plan.md#backend-pairing-transports-and-tools). Here `access.realtime` supplies the SDK's `{ token: endpoint }` setting. The route returns the native `{ token, url, expiresAt, tools }` setup. WebRTC offer/answer, application relays and provider-managed connections retain their own native setup forms. Select the appropriate transport before connecting. Browser voice support remains independent of the planned client wrapper.

With `forceProxy: true`, reject a token-only setup before requesting a client secret. A supported voice relay uses the SDK's `api.websocket` form. For [WebRTC](https://developers.openai.com/api/docs/guides/voice-webrtc?voice-api=realtime), forwarding the offer and answer handles only signaling. The backend must also relay media and data channels or reject the session.

The SDK makes its own token and WebRTC setup requests. They bypass the provider's `fetch` hook and do not inherit `viaBackend` headers or its credentials mode. Use a same-origin setup route authenticated by the user's session. When the app requires different authentication, supply a compatible authenticated route explicitly or report the unsupported configuration. Never silently drop the requested authentication.

[OpenAI Realtime client secrets](https://developers.openai.com/api/reference/resources/realtime/subresources/client_secrets/methods/create) can permit multiple sessions before expiry and clients can change session settings. Treat the configured model as an initial choice unless the provider enforces it. Always authorize private tool calls independently.

### Hosted gateways

For applications already using [Vercel AI Gateway](https://ai-sdk.dev/providers/ai-sdk-providers/ai-gateway), automatic mode can use its native `getToken` methods for supported speech, transcription and realtime connections. The browser then connects to the gateway. With `forceProxy: true`, only the backend may connect to the gateway. Keep gateway use optional and explicit so routing never silently changes which service receives application data.

### Video generation

The planned [VideoGenerator](plan.md#phase-8-videogenerator) can use the same authorization and routing rules for job submission, polling and downloads. Check job ownership on every follow-up request. Defer a separate `VideoAgentBackend` until a live video session needs its own setup or server-side actions.

## Acceptance criteria

1. **One browser configuration.** Pass the same object to both provider factories. Type-check ordinary, `.run()` and streaming calls. Verify browser and Cascada composition, no server dependencies or durable keys in the browser bundle, and zero network calls during construction.
2. **Routing and isolation.** Exercise every row in the operation table. Change only the server's permitted scope and repeat the same streaming call. Run a file request and two live streams concurrently. Require distinct grants for direct connections, correct account isolation and one provider execution per attempt.
3. **Authorization and failure.** Test missing and denied sessions, malformed settings, unregistered models, unavailable transports, refused grants, expiry and disconnects. Check every upgrade independently. Verify that no failed request changes route or reuses a consumed stream.
4. **Streaming and cleanup.** Hold back the input tail, then the response tail. Verify early delivery in each direction, byte preservation, bounded buffering, cancellation during setup and transfer, and closure of both sockets. Check relay headers and credential redaction.
5. **Endpoint and authentication.** Test all three forms with default and custom paths, a separate port, static and rotating headers, and each credentials mode. Verify CORS, cookie handling, rejected header callbacks and separate voice and relay authentication. Confirm application credentials never reach a provider. Reject unsupported combinations before transmitting protected data.
6. **Forced proxy.** Repeat a direct-capable call with the setting omitted, `true` and `false`. Keep the provider's grant service available. In forced mode verify zero browser grants and zero direct provider connections, including follow-up requests. Test a client override attempt, a missing relay, a failed upgrade and token-only voice setup. Verify ordinary HTTP calls still work.
7. **Extend by operation.** Start with the operations in the table. Apply the same checks as support expands to translation, embeddings, reranking, decisions, images and video. Cover uploads, polling and downloads separately where applicable. Document support only for verified combinations.

Keep the helpers marked as proposed until the [implementation and release checks](browser-model-access-review.md#before-shipping) pass. When the public contract is accepted, update the component matrix and guide together. Show the shared setup once and keep component examples focused on their ordinary calls.
