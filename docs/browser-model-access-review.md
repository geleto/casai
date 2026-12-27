# Browser model access feasibility review

**December 19–27, 2026 · Local prototypes.** The [design](browser-model-access-plan.md) pairs `viaBackend()` in the browser with `modelBackend()` on the server. The checks below used real Casai components and AI SDK adapters, mocked provider endpoints and loopback servers. No live provider requests were made.

**Current direction.** [Named models](#named-models) are the only planned public model interface for `viaBackend()`. [Named live media](#named-live-media) demonstrates direct and server connections behind one name. [Native forwarding experiments](#native-forwarding-experiments) record the separate provider-factory API, its problems and two working middleware alternatives.

**Historical scope.** The original fixture used provider and operation lists, checked a cookie, treated `speech: true` as consent to issue credentials and returned 501 or 503 for some permanent refusals. Its browser transport hooks, client ID mappings and local budget checks describe earlier experiments. The proposal uses [application identities](#per-user-access), [explicit credential opt-in](browser-model-access-plan.md#direct-credentials) and [non-retryable refusals](#adapter-contracts-and-retries).

The [usage and limits review](model-usage-and-limits-review.md) compares AI SDK 7.0.183 and 7.1.15, tests a shared way to read usage across providers and distinguishes enforceable limits from estimates.

## Login and relay routing

**December 22, 2026 · Follow-up.** The [current proposal](browser-model-access-plan.md#live-setup) separates an operation authorized on one socket from an HTTP approval handed to a second connection. The latter still needs a ticket. Older suggestions to require a ticket for every relay assumed two requests.

**Browser checks.** Run `node tests/fixtures/relay-access-probe.mjs` with the project's Playwright browsers. Repeat with `CASAI_RECORDER_BROWSER=firefox`. Chromium 149 and Firefox 151 gave the same results on loopback. The [fixture](../tests/fixtures/relay-access-probe.mjs) uses mock logins, a single process, a simplified start message and a simulated allowance. It checks browser behavior and ordering. The Casai transport is still proposed.

- An HTTP POST using a bearer header and `credentials: 'omit'` had no cookie. A WebSocket opened from the same page carried its HttpOnly cookie and no bearer header. A valid cookie could not complete a ticket handoff without the ticket. An HTTP 403 during upgrade reached the browser as an abnormal close (1006) without the status or reason.
- A missing start timed out. Sending media first opened no operation. A duplicate start could not admit another operation. The approved caller received `ready` before sending media.
- After a shared downgrade, both logins received one `access_denied` frame and no media. On restoration, one login took the final slot. The loser received one structured `quota_exceeded` frame. Revoking the phone left the laptop authenticated and still out of allowance. It could start only after the test restored a slot.

**Two workers.** A separate Node 24.14.1 experiment used two worker threads with their own loopback listeners and local ticket maps, `ws` 8.23.1, a test client selecting destinations and a parent process simulating the application's shared login and quota decisions. A ticket issued by A failed on B. A accepted it once and could issue two independent tickets for the same login. Starting on the socket passed six calls in each of three routing patterns (round-robin, per-login and per-user). An untrusted origin, missing start or revoked login during setup sent no media. Revoking a login after approval blocked the next socket while the admitted operation could still finish. See the [allowance checks](model-usage-and-limits-review.md#multiple-logins-and-routing). This test simulated routing and did not exercise a production load balancer or failover.

**Server prompt checks.** The [browser access probe](../tests/fixtures/browser-model-access-probe.mjs) ran a deterministic allow/deny fixture in the AI SDK's `transformParams`. Four prepared prompts reached the registered model across `LLMAgent` and `LLMAgent.asStream`. Only the two accepted prompts reached mock OpenAI HTTP. This verifies the interception point. It establishes no general ability to recognize user intent.

### When the same browser can use either route

**Initial transport comparison.** In Chromium, give the browser a mock speech adapter. Send only `narrator`, `streamSpeech` and the supported protocol to a local application. Let the server choose a relay for Basic and a direct grant for Pro. Repeat with forced proxying and with application upgrades disabled. Use a second mock socket path in place of the provider. Observe setup requests, tickets, grants, admissions and delivery of a single test frame.

| Application policy | Start on HTTP | Start on a cookie-authenticated socket |
| --- | --- | --- |
| Basic, relay | One POST, one ticket, one app socket | One app socket for both setup and media |
| Pro, direct | One POST, one provider socket | One short app socket, one provider socket |
| Pro, forced proxy | Same as Basic, zero grants | Same as Basic, zero grants |
| Pro, app host accepts HTTP only | Direct path worked | Upgrade failed before admission, zero grants |

All seven successful trials admitted once. No failed socket retried over HTTP. HTTP setup preserves HTTP-only hosting for eligible direct users and exposes refusal details. A socket start removes the ticket handoff but requires socket authentication and hosting for every eligible live setup. An app socket used solely to deliver a grant must close without becoming a relay.

### Automatic transport selection

**Decision for the proposal.** Let the [host advertise one transport](browser-model-access-plan.md#learning-the-transport) for mixed live calls. Browser code needs only the provider adapters it intends to use. The application still controls login, grants and forced proxying. No new public setting or endpoint is needed.

**Comparison.** Run a same-origin app on loopback with two login cookies, an HTTP handler, an optional app socket and a second socket that accepts only a mock grant. Keep the provider path outside the login cookie's path. Use the same `streamSpeech` request for both users. Count transport checks, model selections, admissions, grants, tickets and payloads separately. The following observations came from a local prototype on Chromium 149 and Firefox 151. They measure exchanges, without establishing production latency or live provider compatibility.

| Case | Observed setup before media |
| --- | --- |
| First eligible call without a hint | One read-only POST followed by setup on the advertised transport. No lookup of user models on the first POST. |
| Previous writer response still streaming | Its headers provided the answer. No extra POST. |
| Relay-only browser with a fresh `http-v1` header | The mock HTTP setup returned `422 relay_unavailable` without opening a socket. A separate ticket-capable host could accept that same setup. |
| Basic on a socket-capable host | One app socket for authorization and media. No ticket. |
| Pro on that host | One app socket for a grant, then one provider socket. Forced proxying used only the app socket. |
| HTTP-only host | Pro received a grant over HTTP. Basic received a refusal before sending media. |
| Bearer header with a remembered socket hint | Setup still used HTTP. Forced relay used one ticket. |
| Different path, expired hint or stripped writer header | The client asked again. An unknown transport in the dedicated reply stopped setup. |
| Host removed socket support | The stale hint caused one failed connection with zero grants. The next invocation learned HTTP. |
| Logout during the lookup | The socket failed authentication. Changing accounts instead authorized only the active login at the real start. |
| Concurrent calls, cancelled lookup or lost socket grant | Concurrent calls received separate grants. Cancellation before setup admitted nothing. A lost grant reply triggered no second start. |

**Why the answer is independent of the user.** In an alternative trial, the HTTP handler resolved Basic's policy and told the browser to start again without a ticket. Switching the cookie before upgrade allowed Pro's policy to select a grant instead. The two requests were independently valid but disagreed about the operation. Select the transport before resolving any user-specific policy. When an HTTP decision must survive the transition, use the [ticket handoff](browser-model-access-plan.md#http-to-websocket-handoff). A transport lookup cannot pin the active account. Cancel pending operations on an account switch.

### Lost HTTP responses

**One Fetch call can reach the backend more than once.** On a reused loopback HTTP/1.1 connection, read the full setup POST, record mock issuance, then close the connection without sending response headers. A single browser call produced three deliveries in one Chromium run and two in Firefox. Neither application code nor the SDK retried. The exact count depends on connection reuse. Compare [Chromium's resend check](https://chromium.googlesource.com/chromium/src/+/main/net/http/http_network_transaction.cc) and the [Fetch network algorithm](https://fetch.spec.whatwg.org/#http-network-fetch).

With the separate lookup, dropping its first response in both browsers produced two transport requests, one socket authorization, one grant and one test frame. The [browser fixture](../tests/fixtures/relay-access-probe.mjs) exercises a streaming response header and counts HTTP deliveries when only the first response is lost. It permits browsers to surface the failure without replaying.

Read-only discovery keeps a repeated lookup harmless. For a model call or credential request, disabling SDK retries still leaves the browser's own delivery behavior. See [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) and the [request ID design](browser-model-access-plan.md#duplicate-http-requests).

### Request ID checks

**December 22, 2026.** These are loopback experiments with test credentials and prototype handlers. No provider received a request. Count HTTP deliveries, admissions and provider attempts separately.

**Two servers.** Run two Node HTTP servers on separate worker threads behind a loopback proxy. Warm the browser connection. Send one authenticated POST with a fresh `X-Casai-Request` UUID. After A records issuance, drop the response before the browser receives headers. Chromium 149 and Firefox 151 each sent the POST again with the same ID. Both produced these results.

| Routing and state | First delivery | Redelivery | Mock credentials issued |
| --- | --- | --- | --- |
| Round-robin, separate caches | A accepted | B accepted | 2 |
| Round-robin, separate connections to one SQLite database | A accepted | B returned 409 | 1 |
| Sticky, one live handler | A accepted | A returned 409 | 1 |

A fresh call with the same body succeeded in all three cases. This separates the benefit of local protection from the need for a shared atomic claim when a repeat can reach any worker. The proxy ran on one machine. It did not simulate database failover.

**Repeatable checks**

- Run [`node tests/fixtures/relay-access-probe.mjs`](../tests/fixtures/relay-access-probe.mjs) with the default browser and with `CASAI_RECORDER_BROWSER=firefox`. Without the check, two deliveries issued two grants. With it, the second returned only `409 duplicate_request`. Explicit replays failed too. Two new IDs succeeded. A browser may surface a lost reply instead of repeating it.
- Run [`node tests/fixtures/http-request-id-probe.mjs`](../tests/fixtures/http-request-id-probe.mjs) on Node 24. While one call was pending, the local prototype rejected 64 competing deliveries. Changed content under the same ID was refused. A new handler and a five-minute expiry each allowed reuse. Filling 16,384 slots then inserting a new key evicted the oldest one. Repeats refreshed neither age nor insertion order. A malformed marker failed before the permission check. A valid transport lookup needed a login but skipped operation permissions and ID claims.
- In the same fixture, two SQLite connections competed for 64 IDs, including one expired entry. A conditional insert or update elected one winner per ID across 128 claims. An uncertain write, invalid result, store failure or cancellation after claiming dispatched no work. A quota refusal kept the claim. See [attempt accounting](model-usage-and-limits-plan.md#store-contract).
- Run [`node --import tsx/esm --conditions=casai-source tests/fixtures/browser-model-access-probe.mjs`](../tests/fixtures/browser-model-access-probe.mjs). Both generation and streaming stopped after one attempt for 409, bare 429, 502 and a failed request check. With replayable input, a simulated `retry_before_dispatch` for 429 or 503 allowed three attempts under the default retry budget. The same code on a 502 or with one-shot input stopped at one. This tests the SDK flag. The handler must establish whether the refusal is safe.
- **December 27 · Provider refusal.** On [both SDK stacks](model-usage-and-limits-review.md#reproduction), have the mock OpenAI Chat endpoint return 429 with the string `retry_before_dispatch` in the provider error. The SDK marked the upstream error retryable. A local named model prototype replaced it with a non-retryable `model_failed` after entry. With two retries available, both generation and streaming made one provider call and recorded one request, five fixed credits and missing tokens. Repeat at the actual HTTP boundary before acceptance.

**Additional local reproductions**

- **Rate limit before checking the ID.** Bundle `generateText` with a browser model that gives each SDK attempt a fresh ID. Drop the reply after the first mock dispatch. Return 429 on redelivery before checking the ID. In both browsers, the SDK default produced three POSTs, two IDs and two dispatches. Treating the unconfirmed 429 as non-retryable gave two POSTs, one ID and one dispatch. In the control, the handler claimed the first ID and explicitly refused before dispatch. A permitted retry then succeeded with a fresh ID and just one dispatch overall.
- **Uploads.** POST a credentialed multipart body with a seven-byte test file between two loopback origins. In both browsers, a missing marker failed. The only requested CORS header was `x-casai-request`. Dropping one reply produced a repeat with the same ID. The repeat and a deliberate replay both failed with 409. Five marked deliveries admitted three independent calls.
- **Voice.** Bundle the SDK's `Experimental_AbstractRealtimeSession` with capture disabled. Use mock setup routes that record the request and stop before provider contact. Connect two sessions and reconnect one. Drop the first response as above. With SDK 7.0.183 in both browsers and 7.1.15 in Chromium, each route produced four deliveries for three intentional submissions. Token requests had identical `{}` bodies. A fresh URL on each connection's private options supplied three IDs, one of which arrived twice. WebRTC used one stable URL. The repeated offer had the same bytes and the three connections produced distinct offers. The server could compare digests without retaining SDP. Reusing the same offer during retention counts as a repeat. See [initial offer generation](https://www.rfc-editor.org/rfc/rfc9429.html#section-5.2.1).
- **Types.** With a projected generic store object TypeScript inferred the authenticated member as `unknown` in the tested declaration. The single `claimRequestId(user, key)` callback inferred the verified membership or string identity from `authenticate`. The [projected type check](#example-checks) rejected an unknown ID field and a numeric claim result.

## Eager setup and relay tickets

**December 22, 2026 · Decisions and local checks.** Start [live authorization](browser-model-access-plan.md#how-casai-chooses-a-route) at invocation and use a [one-use ticket](browser-model-access-plan.md#websocket-relays) when carrying an HTTP decision to a separate socket. The December 21 findings below refer to the earlier draft. These checks cover SDK timing, a store prototype and a local transport experiment. The public helpers are still proposed.

- **Invocation timing.** Run `node --import tsx/esm --conditions=casai-source tests/fixtures/browser-model-access-probe.mjs` on Node 24.14.1 with AI SDK 7.0.183. Hold the model's `doStream` open with no result reader. Construction and already aborted calls started no setup. Invoking `SpeechGenerator.asStream` and `Transcriber.asStream` entered their respective models once each, even with the first chunk withheld. While waiting, speech requested one chunk locally and raw transcription requested none, both with zero source buffering. Denial cancelled both inputs. These observations establish no fixed bound on future SDK prefetch. An independently running writer may already incur a charge.
- **Single-process store.** Run `node tests/fixtures/relay-ticket-probe.mjs`. With a controlled clock, 32 competing inserts created one snapshot and 128 takes returned that original snapshot once. Oversized records were refused. Overflow preserved current entries. Expired tickets freed capacity and a second store could not redeem the first store's ticket. Revocation and changes to the account, origin, endpoint, settings or registration failed the simulated checks. Of 32 competing valid upgrades, one reached the reservation counter. Expiry during reservation released the undispatched hold and left the ticket consumed. The [fixture](../tests/fixtures/relay-ticket-probe.mjs) owns a single Map and simulates application checks. It exercises no distributed store or real account.
- **Loopback transport.** A separate local experiment used Node HTTP, WebSocket (`ws` 8.23.1), a custom path, mock identities and a speech adapter. Holding the setup POST before any output read produced zero text frames. Cookie and bearer setup each used one POST and delivered one approved frame after upgrade. The server selected only `casai-relay`. Denial, a changed binding, conflicting identity and replay opened no additional model streams. Repeat with a browser, real authentication middleware and a packaged handler before acceptance.

**Deployment conclusion.** The experiment supports offering `tickets: memoryTickets()` for a single handler on one event loop. There is no additional ticket request. Ticket issuance and redemption on different processes require an atomic shared store. The [single-socket check](#login-and-relay-routing) needs no ticket store. The app still has to recheck the user's session and permissions. [Node's cluster documentation](https://nodejs.org/api/cluster.html) describes the process boundary. The [browser handshake](https://websockets.spec.whatwg.org/#opening-handshake) can include a cookie independently of an authenticated POST.

### Example checks

- **Spoken reply.** In `npm run test:voice:workflow`, return from the player after its first audio frame while withholding the writer's tail. The original turn left the writer running. Separately, a provider `finish(interrupted)` after a prefix was accepted as success. The [example](examples/streaming-voice.mjs#L10) now aborts outstanding turn work on exit and reports the incomplete reply through the full stream. The [tests](../tests/fixtures/streaming-voice-workflow.test.mjs) cover these cases, denial and normal completion. Use a separate signal for independently wanted text.
- **Draft text exchange.** Read the [JSON and six SSE events](browser-model-access-plan.md#text-exchange-example) from the plan, parse the events with `parseJsonEventStream` and a strict schema, then restore absent V4 fields as `undefined`. A local V4 stand-in returned these values to `LLMAgent` and `LLMAgent.asStream`. Shorthand and `.run()` produced `Hi`, `stop`, public ID `writer` and unknown input and output counts. A Cascada Script returned `Hi` from the ordinary call. Recheck using the real wire implementation and two supported providers.
- **Projected types.** A local TypeScript 6.0.3 check covered 21 TypeScript blocks across the access, limits and voice client plans against Casai source, installed SDK types and stand-ins for proposed exports and application helpers. A separate inference check used a verified string and a tenant membership with no prescribed ID fields. Both reached the policy callbacks with their original types. The compiler rejected attempts to read nonexistent ID fields. The matrix checks ordinary and named voice syntax independently. Check the real public types and browser bundles when each feature lands.
- **Matrix and workflows.** `npm run test:matrix` verified 1,583 selections, including 100 syntax and data checks for planned forms and 1,468 executions with SDK mocks. The remaining 15 native media selections compiled. Exercise those with `npm run test:matrix:native` at native integration. All 19 voice workflow tests and 11 voice backend unit tests passed locally. No native media implementation changed.

## Contract review of 4702e44

**December 21, 2026 · Recommendations for the proposal.** Keep named models, server-side middleware, explicit grants and the synchronous `models.realtime('support')` handle. The additional probes below used Node 24.14.1, Casai source, AI SDK 7.0.183 and OpenAI 4.0.125 with local responses. They exercise the dependencies and existing components. The proposed handler and client have no implementation yet. See also the [quota findings](model-usage-and-limits-review.md#contract-review-of-4702e44).

### High priority

1. **Separate server ownership from confidentiality in [token voice](browser-model-access-plan.md#token-voice).** The backend kept instructions out of its four setup fields. That checks only the first hop. [OpenAI's session events](https://developers.openai.com/api/reference/resources/realtime/server-events) can include instructions and tools. Its [update protocol](https://developers.openai.com/api/reference/resources/realtime/client-events) reports effective configuration and lets the client change many settings. With a mock secret issuer, put a harmless marker in `VoiceAgentBackend.instructions`, then feed a synthetic session containing that configuration to the installed adapter. Both `session-created` and `session-updated` retained the marker under `raw.session.instructions`. Treat direct-session configuration and tool descriptions as visible to that user. Keep confidential context and mandatory decisions in server actions. Refuse direct access when disclosure is unacceptable. Verify actual event contents with an authorized account before enabling the grant.

2. **Define failure at the [text stream boundary](browser-model-access-plan.md#what-crosses-the-network).** Return a valid OpenAI Chat delta followed by clean EOF without a finish reason. The adapter emitted `finish(interrupted)`, and `LLMAgent.asStream` resolved `.text` to the prefix. A provider error after a delta produced `error → text-end → finish(error)`. The text view ended normally. A separate mock error followed by usage still reported three output tokens. Counting finish frames cannot distinguish these cases. Specify one public terminal outcome, preserve interruption and never report a partial answer as successful. Allow the server to record late usage separately within a bounded wait. Keep missing usage unknown. Test provider EOF separately from truncation between Casai and the browser. A normal stop without usage is a third case.

3. **Narrow the [live input guarantee](browser-model-access-plan.md#how-casai-chooses-a-route).** Give the source a zero high-water mark, hold the model's `doStream` open without reading and then reject it. Native streaming speech, `SpeechGenerator.asStream` and collected `SpeechGenerator` each pulled one chunk before denial, then cancelled. The matching raw transcription cases pulled none. The SDK pipes speech through a transform before the model takes a reader. The earlier [browser trial](#named-live-media) only established when the adapter began reading. Guarantee zero media sent before admission. For a caller that needs zero source reads, delay opening the producer until an explicit ready signal. Test source pulls, transmitted bytes and provider work independently.

4. **Give the [writer and speaker](browser-model-access-plan.md#browser) one cancellation owner.** Deny speech after the first writer delta. Cancelling the speech input left the writer running and its final text included the withheld tail. Passing the same invocation signal to `writer.run({ prompt, abortSignal })` and `speak.run({ text: reply.textStream, abortSignal })` and aborting on failure cancelled the upstream mock. Reuse the [shared signal and full stream](examples/streaming-voice.mjs#L10) when the writer exists only to feed speech. That example handles error and abort parts. Also check the finish reason for interruption and cover early playback exit. Preserve an independently wanted text reply when only playback stops.

5. **Bind [relay authorization](browser-model-access-plan.md#websocket-relays) to information the upgrade can actually read.** The cookie POST selects a route but keeps no record. The upgrade is supposed to authorize the same settings and reserve before the first data frame. A session cookie carries no record of those choices. A [browser WebSocket](https://websockets.spec.whatwg.org/#opening-handshake) can send cookies even when the POST used a bearer token and omitted cookies. Prefer the existing single-use ticket for every negotiated relay. Return it in the same POST, bind it to the verified user and settings, and reject a conflicting identity. This costs a store entry per connection. A stateless cookie-only alternative must authorize a bounded start frame after upgrade, with a short timeout and zero provider work before approval. Test an account change between POST and upgrade, changed settings and a missing start frame.

### Medium priority

- **Account for a late voice credential.** Abort `VoiceAgentBackend.run({ abortSignal })` before invocation and the mock issuer receives no request. Abort once the issuer has received it and then release the response. The installed OpenAI adapter received no transport signal and the call still returned a secret. WebRTC setup [does forward its signal](../tests/VoiceAgentBackend.unit.test.ts#L133). Check cancellation before issuance, discard the late secret and settle the grant when issuance is confirmed. Keep uncertain issuance reserved. A disconnected browser cannot prove the issuer stopped.
- **Correct [Live WebRTC](browser-model-access-plan.md#server-created-webrtc) setup.** The [client plan](voice-agent-client-plan.md#backend-pairing-transports-and-tools) mentions the backend's tools. The [existing test](../tests/VoiceAgentBackend.unit.test.ts#L127) and a new mock both rejected ordinary function tools before HTTP. Follow the [guide's Live delegation path](matrix/documentation.md#guide-voiceagentbackend) instead. Also decide which preferences the route accepts. Given an approved voice of `cedar`, the documented `createWebRTCSession({ sdp })` sent `marin`. Passing `{ sdp, voice: 'cedar' }` retained the requested voice, server instructions and channel restrictions. Project only approved fields or refuse unsupported preferences. Never spread a client configuration into the backend.
- **Assign [redirect enforcement](browser-model-access-plan.md#application-and-server) to the right layer.** A same-origin loopback 307 produced a second POST for both native token setup and the default Chat transport. The SDK also sends `{}` when `sessionConfig` is omitted, as in the minimal named example. Accept this body. Require nonredirecting application routes, including login failure and trailing-slash handling. Use `redirect: 'error'` on owned Fetch requests and provider hooks where required. Check [automatic retries](model-usage-and-limits-review.md#contract-review-of-4702e44) separately. Native token and SDP setup use [Fetch defaults](https://fetch.spec.whatwg.org/#concept-request-redirect-mode) without a configurable redirect policy. Test the deployed paths with 307 and 308.
- **Define the first wire format by example.** A plain `writer('Hello')` call on a configured `LLMAgent` reached V4 with a generated user-agent header and automatic tool choice. Keep transport headers and abort signals local. Specify how implicit defaults, explicit tools, unknown fields and provider options map to the text-only envelope. With `supportedUrls: {}`, a file URL triggered a mocked browser download before `doGenerate`. A rejecting `experimental_download` stopped it. Document the browser boundary for untrusted history and retain the server's independent validation.
- **Make [duplex buffering](browser-model-access-plan.md#media-and-stream-ownership) measurable.** Browser [WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) has no receive backpressure. Specify byte limits per direction, what signals capacity, and what happens at the limit. For lossless relays let the receiver advertise available space or terminate on overflow. Test a paused player and a fast microphone independently. Bound Casai's queues separately from SDK replay and provider buffering.
- **Decouple [Phase 7](plan.md#phase-7-voiceagentclient) from named access.** The [matrix](matrix/matrix.js#L266) and its [test](../tests/fixtures/matrix-reference.mjs#L138) apply one work-in-progress marker to the whole component. When Phase 7 ships, run the regular examples and keep the named selections marked as planned until the later milestone passes. Test that mixed state in both profiles.

### Simplifications to consider

Keep a single chat protocol and a single owner for model invocation. Prove one complete text request, stream, refusal and cancellation against two approved adapters before adding media. For Node, let the host mount an upgrade handler on a specific path. The proposed `POST.attachUpgrades(server, publicOrigin)` gives no route path for a custom endpoint. A host-owned dispatcher also makes ownership explicit when other libraries listen for [upgrades](https://nodejs.org/api/http.html#event-upgrade).

For WebRTC, keep the proposed `VoiceAgentClient({ model: liveModel, api: models.webrtc('support') })` while applications also use the native SDK. If repeating the alias proves burdensome, compare it with `VoiceAgentClient({ model: models.realtime('support', { transport: 'webrtc' }) })`. The latter needs a registered Live adapter but can construct the browser model itself. Both select the transport before setup.

## What ran

The first three groups of checks concern the earlier forwarding prototype. They establish SDK and transport behavior. Use the [named model checks](#named-models) for the selected design.

Node 24.14.1, Chrome through Playwright 1.61.0, `ai@7.0.183`, `@ai-sdk/openai@4.0.125`, `@ai-sdk/elevenlabs@3.0.90` and `@ai-sdk/gateway@4.0.156`. The isolated server used `httpxy@0.5.6` for forwarding and `ws@8.23.1` for the test peer.

| Check | Reproduction and observed result |
| --- | --- |
| Chat to speech | Run the original automatic and forced server examples with the same browser code, local imports and an application authorization stub. Withhold the last chat event until Chrome reads the first audio chunk. Both modes delivered two audio chunks and preserved the subsequent file response. Forced mode opened one application relay and no direct provider socket. |
| Shared provider settings | Pass one settings object to `createOpenAI` and `createElevenLabs`. Construction sent no setup requests. All nine instrumented `apiKey` calls received zero arguments. |
| Incremental chat | Hold the second upstream Chat Completions event until the browser reads the first text delta. The first delta arrived through the HTTP proxy and the same execution returned the complete text. |
| One speech model, two paths | Use `eleven_flash_v2_5` with `SpeechGenerator` and `SpeechGenerator.asStream`. The file response kept its bytes. For the stream, withhold the last text until audio arrives. The first audio arrived over the direct socket. The setup request contained no text. |
| Concurrency | Start a file request and two streams together. One file went through the proxy and the two sockets received distinct single-use credentials. The SDK's placeholder key was absent from the opening message. |
| Restricted speech | Change only `speech: true` to `speech: ['eleven_flash_v2_5']`. The unchanged streaming call used the fixed WebSocket relay. No new speech token was requested. The mock upstream received its own credential, no browser cookie, and observed the disconnect. Upstream cookies stayed out of the browser. |
| [Forced proxy](browser-model-access-plan.md#require-the-proxy) | Keep `speech: true` and grant issuance available. Switch only the backend to `forceProxy: true` and run file and live speech concurrently. The HTTP proxy and authenticated relay delivered both results. No new grant or direct browser socket appeared. A browser-supplied `forceProxy: false` could not change the route. Explicit server `false` restored direct streaming with a fresh grant. |
| Unavailable and denied routes | In forced mode, the fixture refused unauthenticated voice setup (403), token-only voice (501) and speech without an attached relay (503). Denying an upgrade after successful setup ended the stream. None of these cases issued a credential or retried directly. The status codes describe the fixture. |
| Denials | Reject missing browser authentication, an unknown operation, a disallowed model and an extra chat field before provider contact. Deny speech setup after earlier successful calls. No new socket or fallback request followed. An unauthenticated relay upgrade returned 403. |
| Realtime | Pair `VoiceAgentBackend` with the AI SDK's browser session and a fake provider socket. The native session reached `connected` with capture disabled. This exercised session setup only. |
| Transport in isolation | Give `proxyFetch` a one-shot upload, withholding its tail until the upstream reads the prefix. Eight bytes arrived in order. A 307 caused no replay. Aborting while reading output closed the upstream connection. |
| Gateway in isolation | Call `experimental_speech.getToken`, `experimental_transcription.getToken` and `experimental_realtime.getToken` on one Gateway provider. Each mock request selected the intended model and 60-second lifetime. The SDK returned a distinct WebSocket path for each operation. |

## Browser settings and OpenAI transcription

The follow-up checks used in-memory versions of the browser helper and loopback handlers. The original five TypeScript examples passed strict checking with the prototype's return type, a declaration for the [proposed settings](browser-model-access-plan.md#endpoint-and-authentication) and application callback stubs. The check rejected a non-boolean server policy, a client `forceProxy` setting, a second argument, a separate port option, a bad credentials mode and a header callback requiring an argument.

| Check | Reproduction and observed result |
| --- | --- |
| Endpoint and cookies | Serve the page and API on two ports of the same loopback host. The default and positional paths sent the same-origin session cookie. The second port received the cookie only with `credentials: 'include'`. Chrome issued a CORS preflight. With `'omit'`, even a same-origin request left out the cookie. |
| Application headers | Run the bearer example against the second port with an application token stub. Construction made zero token calls. Two speech requests received two different bearer tokens. Static headers and a synchronous callback also worked. A rejected callback sent no request. |
| Native voice setup | Repeat the second-port test with the SDK's `api.token` setup, first with the bearer callback and then with `credentials: 'include'`. The SDK's own requests carried neither the bearer header nor the cookie. Both received 403. The same-origin cookie case above connected. |
| One provider and model | For each of the three `viaBackend` forms, run the original file and live transcription trial with one `createOpenAI(access)` instance. Start one file and two live calls together. Each multipart request preserved the 5,804-byte WAV file. The six direct sockets used six distinct test credentials and each delivered 5,760 bytes of PCM intact. The setup requests contained no audio. |
| Route selection | Disable direct grants on the server and repeat the same live call. The authenticated `httpxy` relay delivered the transcript without another grant. The relay checked a session cookie and the page origin. Denying setup on the next attempt produced no additional socket, grant or proxy retry. |

The transcription socket URL identified the operation. All seven connections supplied the model in the first session update. The test relay accepted the transcription protocol for the fixture. It did not enforce model restrictions on subsequent frames. These checks establish routing and byte preservation. The original proxy would require a relay to validate that late selection. The [named protocol](browser-model-access-plan.md#one-provider-two-transports) supplies the name before setup. They do not measure when a live provider starts returning text.

## Adapter and relay checks

**December 19, 2026.** The three original scripts passed again. These additional checks used the same installed packages, mock transports and Chrome 158 on Windows. The marker and ticket checks ran in separate loopback fixtures. The original prototype still uses a cookie relay.

All six revised TypeScript examples passed strict checking with TypeScript 6.0.3 in both optional-property modes. This used the installed provider types, Casai declarations, the prototype browser return type and stand-ins for the proposed helper signatures and application callbacks. The checks below describe which behaviors actually ran.

| Check | Reproduction and observed result |
| --- | --- |
| Multipart order | Capture the OpenAI adapter's `FormData` for `gpt-transcribe` with language, prompt, log probabilities and automatic chunking. Its keys in order were `model`, `file`, `include[]`, `language`, `prompt`, `temperature` and `chunking_strategy`. This inspected the request before forwarding. |
| Socket credentials | Supply a public placeholder and capture constructor arguments and the first frame. OpenAI transcription offered `realtime` and `openai-insecure-api-key.<placeholder>`. The first `session.update` contained the model. ElevenLabs `eleven_flash_v2_5` sent `xi-api-key` on text-to-speech. With one dialogue voice, `eleven_v3` and `eleven_v4` used the text-to-dialogue path and `xi_api_key`. |
| Multipart and CORS | Send a credentialed `FormData` POST between loopback ports. Without the marker, the cookie reached the server without preflight and the handler rejected the request. With the earlier `X-Casai-Request: 1` marker, the allowed page sent OPTIONS then POST. A third, untrusted port sent only OPTIONS. The [current check](#request-id-checks) uses a UUID. |
| Voice setup | Supply a configured `VoiceAgentBackend` to the prototype's `openai.realtime`. Only the authorized automatic call requested a mock client secret. The server's instructions survived an attempted browser override during setup. This does not establish that the provider enforces them during the session. |
| Bearer relay | Exchange a test bearer header on a second port for a single-use ticket. With capture off, the native OpenAI voice session supplied the ticket through `api.protocols`, sent `session.update` and reached `connected` with a simulated peer. The upgrade carried neither a cookie nor an Authorization header. The peer selected only `casai-relay`. Reuse failed. Two simultaneous sockets presenting a fresh ticket produced one acceptance and one denial in a single process. |

## Adapter contracts and retries

**December 21, 2026.** Run the [offline probe](../tests/fixtures/browser-model-access-probe.mjs) from the repository root with the installed packages above. It uses the existing Casai and SDK APIs. It needs no API key or local prototype.

```powershell
node --import tsx/esm --conditions=casai-source tests/fixtures/browser-model-access-probe.mjs
```

| Check | Observed result |
| --- | --- |
| Chat retries | Return OpenAI-shaped errors with a short retry hint from the transport behind `LLMAgent`. A 400, 401, 403, 404, 413 or 422 made one attempt. A 408, 409, 429, 500, 501, 502 or 503 made **three attempts in total**. This tested the default chat path. Socket and native session setup have separate error handling. |
| Voice secret | Call `experimental_realtime.getToken` with input transcription enabled. The captured request to `/v1/realtime/client_secrets` still used `session.type: 'realtime'`. The [provider's separate transcription configuration](https://developers.openai.com/api/reference/resources/realtime/subresources/client_secrets/methods/create) needs its own issuance and scope checks. |
| SDK token request | Use `Experimental_AbstractRealtimeSession` with capture disabled. Point two token URLs at a loopback handler returning 403. Both sent `{ sessionConfig: {} }`. The URL held exactly one name, including a round trip for `voice & sales/+?=`. With `quota_exceeded` and `access_denied` bodies the SDK reported the same status. Neither denial requested a credential. |
| Token startup order | Constructing the SDK session made no request. The earlier prototype sent one POST to `/api/ai?op=voice&model=support` on connection. The [later trial](#request-id-checks) added a fresh `requestId`. The session's `getWebSocketConfig` read the selected ID from the mock response before the fake socket opened. The first `session.update` used `gpt-realtime`. See the [concurrent browser checks](#token-voice-model-ids). |
| File ordering | Move the original OpenAI `File` after the text fields in a fresh `FormData` before serialization. The same file object was reused. Both `languages[]` values, their order, file name, type and bytes survived a multipart round trip. |
| Model and asset requests | The OpenAI image adapter sent a supplied asset URL to the configured fetch hook first. The probe rejected it before any network access. ElevenLabs used distinct voice paths for timestamps and streaming. The socket URL carried the model, output format, inactivity timeout and alignment setting. The pending test socket received no real credential. |
| Node Fetch | Withhold the upload tail until a loopback server reads the prefix. Native Fetch with `duplex: 'half'` delivered both parts in order. With `redirect: 'error'`, a 307 never reached the second destination. Cancelling during output closed the server response. |

Two separate Chrome 158 checks used a stand-in browser helper. Sending the file last preserved the same bytes and options. Manually appending another model after the file produced 400. The loopback server buffered the form, so this does not prove early rejection during streaming. The helper can control order before serialization. An intermediary must preserve [submitted field order](https://www.rfc-editor.org/rfc/rfc7578.html#section-5.2).

An earlier forwarding check constructed OpenAI, Anthropic and ElevenLabs providers with the settings object and a spread copy. Non-enumerable helpers stayed dormant. Calling `realtime(name)` or `webrtc(name)` rejected custom headers, a different origin and omitted cookies without evaluating the header callback. Same-origin setup accepted explicit `credentials: 'include'`. Chrome also repeated both token POSTs against a same-origin loopback handler, which saw the page origin and no helper marker. The handler returned 403 before any provider connection. This established URL encoding and cookie behavior only.

### Native voice refusals

**December 23, 2026.** In Chromium, bundle each of the [two SDK stacks](model-usage-and-limits-review.md#reproduction) with a concrete `Experimental_AbstractRealtimeSession`. Call `connect({ capture: false })` with token and WebRTC endpoints. Intercept the POST locally and return HTTP 403 with a valid `quota_exceeded` body, then repeat with `access_denied`. Only WebRTC sent an SDP offer. Both SDK versions delivered the same `Failed to fetch realtime setup: 403` or `Failed to create realtime session: 403` message for either body. No provider traffic was needed. Retest both errors before promising [native setup diagnostics](browser-model-access-plan.md#voice-sessions).

### Token voice model IDs

**December 21 · Node and Chrome 158.** The offline probe gave `openai.experimental_realtime('support')` a mock connection URL ending in `?model=gpt-realtime`. The adapter used that URL but serialized `session.model: 'support'` in `session.update`. Constructing the browser model with the resolved ID fixed the mismatch. The [OpenAI event reference](https://developers.openai.com/api/reference/resources/realtime/client-events) excludes model changes in session updates.

Adding an ID to the response does not change the browser's existing model. The [SDK setup](#adapter-contracts-and-retries) consumes the token, URL, expiry and tools. We tried three ways to preserve aliases.

**Selected · One request with a model per session.** In the [planned API](browser-model-access-plan.md#token-voice), `models.realtime('support')` immediately returns a reusable handle that supplies the token endpoint to `VoiceAgentClient`. Type checks with stand-ins rejected a second `api` on the factory or its `.run()` call and kept the native SDK form available. The matrix checks syntax and configuration for both forms, including `.run()`. It marks all four examples as planned.

The installed SDK reads transport capabilities at construction. For token WebSockets it calls `getWebSocketConfig({ token, url })` after authenticated setup and before creating the socket or serializing the first event. The OpenAI URL already includes the server's actual `model`. A local `VoiceAgentClient` stand-in created a fresh adapter for each disconnected session. Its synchronous configuration hook checked the URL and created `openai.experimental_realtime(id, { api: 'realtime' })`. It delegated socket configuration, parsing and serialization to that model. No event rewrite or separate ID lookup was needed. Application commands still need a connected session.

With Chrome 158, repeat against browser SDK 7.0.183 and 7.1.15 and their [corresponding OpenAI adapters](model-usage-and-limits-review.md#reproduction). Use the installed `VoiceAgentBackend.run()`, mocked secret issuer, application cookie and a local socket peer. Substitute only the provider origin for loopback, disable microphone capture and record the requested IDs and outgoing frames.

| Check | Observed result on both browser stacks |
| --- | --- |
| Create three sessions from one `support` handle | All three were disconnected. No setup POST, secret or provider connection. |
| Hold A's setup response, connect B to a different target, then release A | B and A opened in that order. First and later updates matched each socket's actual model. |
| Reconnect A after switching its target to C | A used C. The still-open B kept its original ID. |
| Deny access or force proxying, then test duplicate IDs, a different origin and a missing ID | Neither 403 reached the issuer. Invalid responses opened no socket. Issuance may already have occurred for a bad response. |
| Hold a credential past the 500 ms startup timeout, reconnect, then release the old response | Only the new socket opened. The late response could not change its model. |

Four successful connections delivered four distinct mock credentials on their intended sockets. The socket peer received no application cookie or authorization header. All four `session.created` events reached the client, and both live handles reported connected status after recovery. The adapter and native options passed strict TypeScript 7.0.2 checks in both optional-property modes. These checks depend on the OpenAI URL shape and the SDK's hook order. A shared mutable adapter would mix sessions. No real provider or published Casai client was used.

**Alternative · Two requests with a concrete model.** The earlier `const { model, api } = await models.realtime('support')` design required a separate lookup. A Chrome trial first requested an authorized ID, built a native browser model and supplied the token endpoint with the public name and expected ID. Changing the mapping before connection (422), requiring the proxy (403) or revoking access (403) stopped issuance. Fresh preparation and connection produced one mock secret. Both updates used the new ID. This works with a native SDK session without relying on the order of its hooks. It adds one lookup and a stale-binding check.

**Alternative · One request with modified updates.** Another adapter removed only `session.model` from conversation updates. One token POST selected the model through the socket URL. Neither of two updates contained the alias, and the second preserved its instructions. This depends on the provider accepting the modified frames and on the SDK's event shape. An exact ID in the app would also avoid the lookup but require a client change when the server switches models.

**Registration.** In a separate Node check both Casai backend instances exposed their original model through `backend.config.model` without a provider request. The OpenAI Realtime model exposed `doCreateClientSecret` and the Live model exposed `doCreateWebRTCSession`. Check the configured model before selecting a route.

## Named models

**December 21, 2026 · Revised proposal.** The [offline probe](#adapter-contracts-and-retries) exercises the text generation path with a stand-in for `models.languageModel('writer')`. It calls a registered OpenAI object through a JSON boundary. The fixture recognizes two trusted registrations and refuses a bare ElevenLabs speech model on the language path. It does not implement the full request schema.

| Check | Observed result |
| --- | --- |
| Exact name | Register both `writer` and `gpt-4o-mini`. Both worked. Removing the explicit ID and changing `writer` to `gpt-4.1-mini` switched the existing agent. Neither raw target was then accessible. Inherited names and requests for the wrong interface failed before dispatch. |
| Public ID | The same agent received `response.modelId: 'writer'` across the change. The server kept public, resolved and provider-reported IDs. The text-only response omitted the upstream body and raw usage, preserved 3 normalized tokens and finished with `stop`. Streaming metadata and nested redaction need separate checks. |
| Server middleware | Wrap the model with the SDK's `wrapLanguageModel`. The wrapper and original reported identical provider and model IDs. The registered model changed `Hello EXAMPLE` to `Hello [redacted]`. Calling the unwrapped adapter sent the original text. Both accepted the approved `providerOptions.openai.logprobs` setting. A separate mock raw proxy reproduced the difference after forwarding was enabled. |
| Runtime type | The installed `createOpenAI` returns `OpenAIProvider`. Its chat and Responses factories both declare `LanguageModelV4`. The same ID sent to each selected different URLs and payloads. The provider option `name` changed both labels. The transcription adapter also exposed `doGenerate` and `doStream`. Neither the label nor those two methods identify a safe protocol on their own. |

**Separate local checks.** An in-memory access object supplied the same function for `chat` and `languageModel`. Both methods and `createProviderRegistry({ managed: models }).languageModel('managed:writer')` ran the registered model. The [earlier dual-purpose settings](#native-forwarding-experiments) also worked with both browser factories. Construction made no requests. Unsupported image and embedding lookups failed locally.

Chrome 158 ran the [browser example](browser-model-access-plan.md#browser) with a stand-in client, a loopback HTTP handler and a WebSocket for duplex speech. The server used the installed OpenAI and ElevenLabs adapters with mock endpoints. Withhold the second chat delta until the browser receives audio. Three audio chunks arrived, the first before the text ended. A complete speech call returned the expected bytes too. An initial test mistakenly treated base64 strings as byte arrays and produced zeroes. Preserving the SDK's string or binary representation corrected the round trip.

The esbuild output for this browser trial contained `@ai-sdk/provider`, `@ai-sdk/provider-utils` and `@ai-sdk/gateway`. Neither `@ai-sdk/openai` nor `@ai-sdk/elevenlabs` contributed code. A comparison bundle using both browser factories included both packages. This measures the prototype with Casai source. Verify the packaged client separately.

**Required middleware across aliases.** A second Chrome check omitted all browser middleware. Both `writer` and `gpt-4o-mini` resolved to the same wrapped server object. For each name, send `hello` with `LLMAgent` and `LLMAgent.asStream`. The mock provider observed `[redacted]` on all four requests and the browser received `ok` four times. The [registration example](browser-model-access-plan.md#where-middleware-runs) keeps this binding explicit.

### Named live media

**December 21 · Chrome 158.** A local stand-in ran the [chat-to-speech example](browser-model-access-plan.md#browser) with the [optional speech adapter](browser-model-access-plan.md#direct-speech-example) and without it. Before the adapter read text, a cookie-authenticated setup POST sent the version, `narrator`, `streamSpeech` and either `['elevenlabs.tts_websocket']` or `[]`. See the [separate source pull check](#contract-review-of-4702e44). The app and mock provider ran on loopback.

| Configuration | Browser adapter loads | Test tokens issued and redeemed | Server relay connections |
| --- | --- | --- | --- |
| Adapter registered and direct speech allowed | 1 | 1 | 0 |
| Same permission with `forceProxy` | 0 | 0 | 1 |
| No permission for the wider grant | 0 | 0 | 1 |
| Direct speech allowed, no adapter registered | 0 | 0 | 1 |

The direct branch dynamically imported a separate ElevenLabs adapter. It used the resolved ID and put a mock single-use token on the socket URL. The opening message carried no placeholder key. The mock provider saw no application cookie. The relay ran the registered server model. In each run, withhold the last chat delta until the first audio arrives. All four produced the same three audio chunks. A separate complete speech call always ran on the server.

**Bundle check.** An in-memory esbuild fixture used stand-ins for the three proposed client entry points, with the actual Casai components and provider packages. Deny resolution of both provider packages. The base app built without requesting either. Add each subpath in isolation with its own dynamic provider import. Only that optional dependency was required at build time. Its implementation appeared in a lazy chunk. Removing that dependency failed the opted-in build.

These trials used local stand-ins, a fixed model and simulated policy. Verify the published exports, optional dependencies, issuer scope, revocation, production authorization and distributed accounting [before release](#before-shipping).

### Wrong models

The [offline probe](#adapter-contracts-and-retries) deliberately bypassed TypeScript and passed the wrong SDK models to Casai in JavaScript. The transports stopped every outbound call. Separate checks with `generateSpeech` and `transcribe` reproduced the complete-file behavior.

| Call on AI SDK 7.0.183 | Observed behavior |
| --- | --- |
| `SpeechGenerator` with OpenAI or ElevenLabs transcription | Both threw a local `TypeError` before HTTP. |
| `Transcriber` with OpenAI or ElevenLabs speech | Both reached a mock speech endpoint. One request lacked `input` and the other lacked `text`. |
| `Transcriber.asStream` with ElevenLabs speech | Reached the speech WebSocket constructor before failure. |

The [two-version probe](model-usage-and-limits-review.md#reproduction) checked public fields. The default OpenAI and ElevenLabs adapters exposed distinct `.speech` and `.transcription` labels. Gateway speech and transcription with the same test ID shared `specificationVersion`, `provider`, `modelId`, `doGenerate`, `doStream` and the inspected optional capabilities. The SDK describes the provider field as a logging label. A registered label can be a convention for a tested adapter. It cannot prove which implementation is present or justify forwarding. Require [an explicit kind](browser-model-access-plan.md#operations-and-credentials) for ambiguous objects.

### Typed names

All 16 TypeScript blocks across the [browser](browser-model-access-plan.md) and [quota](model-usage-and-limits-plan.md) plans passed strict checking with TypeScript 6.0.3 and 7.0.2 in both optional-property modes. This local check used installed provider and Casai types, a `ProviderV4` stand-in and declarations for proposed exports and application bindings. The 52 negative checks covered incorrect names and interfaces, invalid or boolean grants, invalid WebRTC registration, endpoint overrides on named voice handles, browser transport hooks, provider factories, browser aliases and incorrect quota settings.

A separate in-memory TypeScript 6.0.3 check used a server module, a browser module and stand-in declarations. Infer a name-to-interface map on the handler type from bare and wrapped values. Distribute over synchronous and asynchronous per-user maps and exclude absent entries. Narrow the model methods on the client without retaining a second overload that accepts every string. Preserve structural compatibility with `ProviderV4`.

Both optional-property modes passed 15 negative checks, including mismatched models in ordinary Casai calls. The emitted declaration associated `writer` with `language`, `narrator` with `speech`, `dictation` with `transcription`, `support` with `webrtc` and `hotline` with `realtime`. The generated handler declaration contained no provider IDs, grant configuration or issuer key. The browser's `import type` disappeared. The emitted `viaBackend()` contained no runtime hint. The output had no backend import, API key or server model ID. Static typing cannot protect a handler from a raw request. Repeat with real exports at implementation.

## Native forwarding experiments

**Historical alternative · deferred December 21.** [Design decision and conditions for reconsideration](browser-model-access-plan.md#native-forwarding-alternative). The earlier prototype exposed `models = viaBackend()` as both a named provider and settings for other providers. These two expressions reached the application backend through different contracts.

| Browser expression in the old design | Request and server behavior |
| --- | --- |
| `models.chat('writer')` | Send a prepared V4 call to Casai. The server resolves `writer` and invokes its registered model. |
| `createOpenAI(models).chat('writer')` | The browser builds OpenAI Chat Completions JSON. Casai checks the request, substitutes the resolved model ID, adds a server credential and forwards the JSON. The browser parses the provider response. |

The native form preserved existing factory calls such as `.chat` and `.responses`. Its settings supplied a placeholder `apiKey`, a custom `fetch` and a `webSocket` constructor. Earlier `aliases` settings translated SDK IDs when a browser adapter rejected public names. The [named client](browser-model-access-plan.md#browser-client) omits all four settings. An application can still use provider SDKs independently.

### Middleware results

Chrome 158 used the real AI SDK `wrapLanguageModel` and Casai `LLMAgent` against a loopback application and mock OpenAI responses. Send `hello` through the two clients with a wrapper prefixing `client:` in the browser and a wrapper prefixing `server:` on the registered model. Repeat with `LLMAgent.asStream`. Observe the input at the provider transport and the returned text.

| Server implementation | Named input at provider | Native input at provider |
| --- | --- | --- |
| Forward the native JSON unchanged except for the target | `server:client:hello` | `client:hello` |
| Apply one outbound `fetch` hook that replaces `hello` on both paths | `server:client:[redacted]` | `client:[redacted]` |
| Translate a native call and run the registered model | `server:client:hello` | `server:client:hello` |

In all three experiments each of the four calls returned `ok`. Browser `transformParams`, `wrapGenerate` and `wrapStream` ran for their respective calls. The initial named stream fixture used `ReadableStream.from`, unavailable in this Chrome build. Constructing a `ReadableStream` explicitly and restoring dates fixed the empty result. The fixture buffered the named stream parts for this comparison. It tested middleware execution only. Measure latency and backpressure separately.

**Shared HTTP hook.** Configure the server adapter with `createOpenAI({ fetch: checkedFetch })` and let the forwarder call `checkedFetch` too. This worked for a known JSON shape. Checks on the final HTTP request can be shared even when the server model wrapper does not run. The hook must understand each protocol, nested content, headers, uploads and streaming bodies it claims to protect. It cannot automatically inherit model-level caching, tool changes or stream transformations.

**Protocol translation.** Decode a single user text message into V4 call options, run the wrapped model and encode the result as Chat Completions JSON or SSE. The prototype saw both server hooks for their respective modes. It covered a single text response with a normal stop. A real bridge would need a tested mapping for history, tool calls, multimodal parts, option precedence, multiple choices, usage, metadata, errors, cancellation and version changes. Reject unmapped combinations. Reconstructing a request can lose information that the browser adapter has already changed or discarded.

### Other constraints and mitigations

- **No safe automatic switch.** A wrapper and its underlying adapter reported identical public IDs. The provider factory's `fetch` hook received serialized JSON. Registering a separate middleware flag would miss wrappers attached elsewhere. Always invoking the registered model for ordinary calls removes that ambiguity.
- **Upstream binding.** The old design considered `writer: { model: openai.chat('gpt-4o-mini'), native: { protocol: 'openai.chat', apiKey: teamKey } }`. This made the intended protocol and credential explicit. It could still select a different account from a wrapped model with a custom endpoint or project. A `native: true` flag could establish none of these details. Keep forwarding off for plain entries and whenever equivalent controls cannot be proven.
- **Names and options.** Native factory ID types accepted `.chat('narrator')` and `.speech('writer')` even with a typed client. The browser might also choose a different field or API before alias resolution. Check wire compatibility before dispatch for each [target substitution](#aliases-and-backend-quotas). Never replace IDs inside prompt text.
- **Uploads and sockets.** The [multipart check](#adapter-contracts-and-retries) moved the original file after validated options without re-encoding it. Live transcription selected the model in a later frame, so a raw tunnel could not enforce an allowlist. Terminate and validate the socket before opening upstream. The named protocol carries the name at setup.
- **Usage and failure.** With a raw proxy, trusted accounting needs a server parser or a provider receipt. The browser SDK may retry an ambiguous response. Check every [retry boundary](#adapter-contracts-and-retries), reserve once per attempt and retain unresolved charges.

If an existing browser integration ever requires this path, test one explicit protocol against both wrapped and custom models. Verify account binding, field validation, identity, usage, credentials, cancellation, retries and output equivalence before expanding support. The [named media experiment](#named-live-media) works without exposing any native forwarding API.

## Per-user access

**December 21, 2026 · In-memory experiment.** The earlier list-based examples supplied the [per-user rules](browser-model-access-plan.md#per-user-models-and-aliases) to a stand-in handler. Two real `LLMAgent` callers used the OpenAI chat adapter with mocked HTTP responses. The session and quota stores were maps in one process.

| Check | Observed result |
| --- | --- |
| Identity and aliases | A missing session returned 401 with the body unread. Two concurrent `writer` calls selected `gpt-4o-mini` for Basic and `gpt-4.1-mini` for Pro. Only Pro could use `editor`. Even Pro could not request an unlisted raw target. Fixed settings worked with `authenticate` alone. |
| Changes and denials | After a downgrade, the same client received the Basic target and lost access to `editor`. Its account retained prior usage. The optional `authorize` callback saw both names and could deny the call before reservation. A failed or empty lookup, duplicate names, mixed configuration and an exhausted quota all stopped dispatch. |
| Relay tickets | Simulate two attempts to redeem one ticket against an in-memory store. Only one reserved capacity. Expiry, a wrong origin, logout, a changed account, a downgrade, a changed target or a new denial blocked redemption. This checked policy decisions without opening sockets. Cross-worker redemption remains untested. |

All eleven TypeScript blocks passed strict checking with TypeScript 6.0.3 in both optional-property modes. The check used installed Casai and provider types, native session options and stand-ins for the proposed helpers and application callbacks. Fourteen negative checks covered authentication, conflicting provider settings, direct consent, aliases, quotas and server-only controls. The examples do not establish that the proposed exports exist.

## Quotas across sessions

**December 20, 2026 · Design investigation.** The application can count work it admits. A provider credential, a connection and a billable operation are different units. See the [proposed handler and shared store](model-usage-and-limits-plan.md#server-setup).

| Reference | What it measures |
| --- | --- |
| [LangGraph](https://docs.langchain.com/oss/python/langgraph/graph-api#recursion-limit) and [LangChain](https://docs.langchain.com/oss/python/langchain/middleware/built-in#model-call-limit) | Graph steps per run and model calls per run or conversation thread, respectively. Parallel nodes can share a step. |
| [CrewAI](https://docs.crewai.com/en/concepts/crews) | Limits requests per minute during crew execution. |
| [Pydantic AI](https://pydantic.dev/docs/ai/api/pydantic-ai/usage/) | Accepts prior usage when starting a run and tracks missing reports. Its request limit counts agent turns. Provider retries can add attempts within a turn. |
| [Mastra](https://mastra.ai/docs/agents/guardrails) | Estimated costs over a [rolling interval](https://github.com/mastra-ai/mastra/blob/main/packages/core/src/processors/processors/token-cost-control.ts#L340-L341). Asynchronous storage can leave recent calls out of the next check. |
| [Pydantic AI Gateway](https://pydantic.dev/docs/logfire/manage/ai-gateway/spending-policies/) and [LiteLLM](https://docs.litellm.ai/docs/proxy/budget_windows) | Overlapping spend limits on routed traffic. LiteLLM tracks spend, start and reset separately for each calendar period. Its [estimated reservations](https://docs.litellm.ai/docs/proxy/budget_reservation) can still allow overspend. |

**Local checks.** Two isolated scripts ran with the packages above. Neither contacted a live provider.

| Check | Reproduction and result |
| --- | --- |
| Concurrent admission | Seed 99 of 100 daily requests. Eight workers on separate SQLite connections each saw one left. Reserving daily and weekly account requests, monthly organization requests and 500 output tokens in one transaction admitted one worker. A full organization budget rolled back another account's pending changes. |
| Periods and late usage | Admit just before and at Monday midnight. The day and week changed, while the billing month beginning on the 15th continued. Replaying the first result charged its original periods once. Missing token usage kept 500 reserved until a later report settled 75. A separate 23-hour day included its start and excluded its end. |
| Attempts and bounds | Give `LLMAgent` one retry. A mock 429 then success produced two HTTP attempts and one SDK step. On `o3-mini`, setting `providerOptions.openai.maxCompletionTokens` to 768 overrode `maxOutputTokens: 512` in the outgoing request. |
| Incomplete usage | Return the same text and stop reason to `LLMAgent.asStream` with and without the final usage chunk. The SDK requested usage both times. The totals were 6 and `undefined`. An [interrupted stream](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create) can lose this chunk. |
| Voice | `VoiceAgentBackend` returned a Realtime credential or a Live session ID and SDP. Neither setup result reported usage. An [OpenAI Realtime secret](https://developers.openai.com/api/reference/resources/realtime/subresources/client_secrets/methods/create) can start several sessions. Expiry does not end them. |

**December 21 · Store failure cases.** An in-memory SQLite simulation exercised the [proposed state changes](model-usage-and-limits-plan.md#store-contract) on a single connection. Apply cancellation before and after a reservation with a lost acknowledgement. Replay both writes. In both orders the cancelled ID held nothing and could never admit a later dispatch. For a dispatched attempt, settle the request count and end without usage. The 500-token hold remained reserved as the attempt moved from `pending` to `unresolved`. A late receipt settled 75 once. An invalid second hold rolled back the full update. A conflicting final amount failed. Replaying a separate report correction reduced 894 to 893 once. This covered transaction ordering and duplicate handling only. Concurrent workers, denial, crash recovery and the real adapter still require [release checks](#before-shipping).

## Admission and revocation

**December 20, 2026 · Earlier transport experiment.** A Node prototype used an in-memory counter, mock endpoints and a loopback WebSocket peer. It wrapped `fetch` and used the server's authorization callback for valid requests. These tests measured when work could start. The [proposed job wrapper](model-usage-and-limits-plan.md#direct-server-calls) counts calls to an SDK model. See the [nested model check](model-usage-and-limits-review.md#what-the-sdk-actually-reported) for the difference.

In a separate in-memory TypeScript check, OpenAI and ElevenLabs accepted the same `fetch` and `webSocket` types, both alone and extended with the prototype's browser settings. Strict checking passed in both optional-property modes.

| Check | Observed result |
| --- | --- |
| Shared settings | Pass the same settings to OpenAI and ElevenLabs. Direct calls and calls through `viaBackend()` shared five server admissions. A stricter local limit stopped a request before it reached the server. Removing that check left server enforcement intact. |
| Finish current requests | Pause two chat replies after the first text, one direct and one proxied. Withdraw access. Both new speech requests failed before provider contact. Both streams delivered the withheld text. |
| Agent run | Allow a tool call between two model requests. In the control both requests succeeded. Withdrawing access in the tool denied the next request without a retry. The tool had already run. |
| Raw relay | Count one admission at upgrade. After revocation the next upgrade returned 403. The peer still received a new message on the existing socket. A turn limit also needs control of [automatic responses](https://developers.openai.com/api/reference/resources/realtime/client-events). |
| WebRTC setup | With one session left, two concurrent `VoiceAgentBackend.createWebRTCSession()` offers produced one mock Live request. Separately, the installed SDK parsed a running report of 12 seconds and a final total of 15 seconds. No live media or billing was tested. |

**Provider credentials.** Neither the [OpenAI Realtime](https://developers.openai.com/api/reference/resources/realtime/subresources/client_secrets/methods/create) nor the [ElevenLabs single-use](https://elevenlabs.io/docs/api-reference/tokens/create) API documents individual renewal, revocation or a total token allowance for these grants. Issue a fresh credential only after another authorization check. The old one can remain valid.

- OpenAI's expiry controls new sessions. The client can override initial settings. `max_output_tokens` applies to one response. For [server-created WebRTC calls](https://developers.openai.com/api/docs/guides/voice-webrtc?voice-api=realtime) the server can keep the call ID and [end a known call](https://developers.openai.com/api/reference/resources/realtime/subresources/calls/methods/hangup). This is separate from the Live setup tested above.
- ElevenLabs consumes the token on use. An unused token expires after 15 minutes. Only `realtime_scribe` supports a session duration cap. The proposed speech socket uses `tts_websocket`.
- [Vercel Gateway transcription](https://vercel.com/docs/ai-gateway/modalities/speech-to-text) binds a single use to a model and operation. This restricts which connection can open. Its expiration gives no token budget for an open stream.

## WebRTC with direct media

**December 20, 2026 · Chrome 158 and Node.** Two local WebRTC peers exchanged a generated tone without a microphone. The application used the AI SDK session with `api: { session: '/voice' }` and the server used `VoiceAgentBackend.createWebRTCSession()` with the OpenAI Live adapter. The provider, its control WebSocket and usage events were simulated. The peer connection, audio packets, SDK and HTTP setup route were real.

1. Allow one setup. The SDK posted JSON with the session cookie and no helper marker or Authorization header. Only one offer reached the mock provider. The browser received `{ sessionId, sdp }`. Wait for `session-started` and connected state. In this test `connect()` could return while the session was still connecting.
2. Reject the second setup with 403. The first peer continued to receive audio packets after the refusal. The application had no usage reading from signaling alone.
3. Send cumulative reports of 18 seconds, a duplicate and a stale 16 through the mock server connection. The running amount stayed at 18. A server close command led to two deliveries of the same final event for 21 seconds. The fixture settled once and the browser disconnected.

**December 21 · Unrestricted Live data channel.** Repeated the local peer test with the browser's `experimental_realtime('support', { api: 'live' })`, a server model of `gpt-live-1` and no channel restrictions. Record all client frames. The setup body contained no alias and the browser sent no startup frame. It waited for `session.started`. A second `session-start` and a `session-update` were rejected locally. Mute, unmute and context append reached the peer without a model selector. This checks the installed SDK's WebRTC path only. Restrict channel events independently of the browser library.

**Provider behavior to verify live.** The [server-created route](browser-model-access-plan.md#server-created-webrtc) uses the provider ID received on the server. [Encrypted media forwarding](https://www.rfc-editor.org/rfc/rfc8827.html) alone cannot supply token counts.

- **GPT-Live.** The browser owns the primary WebRTC connection. A [sideband WebSocket](https://developers.openai.com/api/docs/guides/voice-server-controls) lets the server join an existing session by ID. The [session lifecycle](https://developers.openai.com/api/docs/guides/live-conversations) includes termination on loss of the primary connection. Keeping the sideband open cannot guarantee continuity after the browser leaves. The [Live HTTP hangup endpoint](https://developers.openai.com/api/reference/resources/live/subresources/sessions/methods/hangup) documents SIP calls only.
- **Live billing.** Default WebRTC creation [bills 15 seconds at initialization](https://developers.openai.com/api/docs/guides/voice-latency-cost?voice-api=live), credited against running duration. A 90-second active session includes those 15 seconds. Allow for startup on each new session, even before the browser connects. Active and standby rates differ. Backend models and tools add separate charges.
- **Instant Connect.** A [prepared Live ticket](https://developers.openai.com/api/docs/guides/voice-webrtc#refresh-a-ticket) has no session ID until activation. The [webhook catalog](https://developers.openai.com/api/reference/resources/webhooks) documents `live.transport.connected` at activation or direct session creation. It provides no corresponding final usage webhook in the reviewed version. A connection notice cannot settle the call. Instant Connect needs separate admission and activation checks.

### Attaching only to close

**December 20, 2026 · Chrome 158 and Node.** Tested the [proposed low-bandwidth path](browser-model-access-plan.md#controlling-a-call-without-relaying-audio) with two Chrome peers, the installed SDK and a simulated Live provider. The server kept the session ID without opening a monitoring socket. This approach suits elapsed-time limits when the application can tolerate late closure and brief access to audio.

1. Execute the plan's `VoiceAgentBackend` example against a mock endpoint and inspect the outgoing setup request. The SDK serialized both lists from `providerOptions.openai.client.dataChannel`. The Chrome fixture used the same policy. It allowed only `session.close` from the browser and `session.started`, `session.closed` and `error` back. The SDK reached connected state and audio packets continued after another setup was denied. No server WebSocket was open during that interval.
2. Reject an unknown action and a different account. Trigger two simultaneous stop requests for the authorized session. One worker attached using the saved ID and sent one SDK-serialized `session.close`. The mock replayed audio, then delivered the same final event twice. The fixture recorded 21 seconds once and Chrome disconnected.
3. In a separate adapter check, omitted permissions stayed omitted and explicit empty lists stayed empty. [OpenAI's startup settings](https://developers.openai.com/api/reference/resources/live/methods/create) allow all events by default. An empty list blocks that direction. Removing startup or shutdown events can break the SDK's lifecycle. A restricted conversation with tools also needs an authorized way to handle delegated work. The installed adapter rejects provider-side Responses delegation.
4. In a second Chrome run, call the native browser's `close()` first. The mock sent final usage to Chrome, then closed the late server connection without a final event. The server marked the attempt unresolved. The original start still counted and the next setup was refused.

**Bandwidth and privacy.** The [attach protocol](https://developers.openai.com/api/reference/resources/live/sideband-websocket) replays the preceding three seconds of available events and then streams new ones. The browser's event list leaves this socket unaffected. Both [audio copies](https://developers.openai.com/api/docs/guides/voice-server-controls#receive-reflected-audio) use base64 PCM16 mono at 24 kHz. Input can arrive before model muting. Dropping these events at the server still incurs transfer and exposes audio to that server.

Each continuously active direction contributes about 64,000 bytes per second of base64 payload. The fixture sent 384,000 bytes for three seconds in both directions. At that rate a full minute would be 7.68 MB before framing. Actual traffic depends on audio availability, compression and closure time. No live bandwidth was measured.

**Accounting.** Keep the server's stop deadline independent of the browser. Register the final-event handler before requesting closure. A [running update](https://developers.openai.com/api/docs/guides/live-conversations#usage-and-graceful-close) replaces the prior cumulative seconds. Deduplicate replayed events where IDs exist and settle once per session. The adapter exposed `usage.seconds` on both event types. The mock's optional `active_seconds` and `paused_seconds` survived only in `raw.usage`. Verify these fields before pricing standby sessions. Other backend work may finish separately.

**Limits of this test.** The fixture triggered the stop directly. It did not measure a production scheduler, provider attachment delay, billing or recovery after a process failure. If the browser closes first, the provider may no longer accept an attachment. A timeout, failed attachment or disconnect before `session.closed` leaves final usage unknown. Never treat the browser's own copy as proof.

### Other ways to control a call

These are documented alternatives outside the tested Casai WebRTC path.

| Requirement | Option and tradeoff |
| --- | --- |
| End a direct call without receiving audio | OpenAI **Realtime** supports [creating a WebRTC call](https://developers.openai.com/api/reference/resources/realtime/subresources/calls/methods/create) and [ending it over HTTP](https://developers.openai.com/api/reference/resources/realtime/subresources/calls/methods/hangup) using the call ID from the `Location` header. A deadline needs no continuous media connection. The installed Realtime adapter only advertises WebSockets. [Client changes](https://developers.openai.com/api/docs/guides/realtime-conversations) and [separate token charges](https://developers.openai.com/api/docs/guides/voice-latency-cost?voice-api=realtime) still matter. |
| Have the provider enforce a duration | [ElevenAgents WebRTC](https://elevenlabs.io/docs/eleven-agents/libraries/java-script) supports a [maximum conversation duration](https://elevenlabs.io/docs/eleven-agents/customization/conversation-flow) on the hosted agent. This would require a separate integration. The limit covers one conversation and cannot by itself enforce shared spending. |
| Let users leave and rejoin a room | [LiveKit room management](https://docs.livekit.io/reference/other/roomservice-api/) can remove participants or close a room from the backend. A connected observer can also [disable automatic subscriptions](https://docs.livekit.io/transport/media/subscribe/). A separate [voice agent](https://docs.livekit.io/agents/models/realtime/gpt-live/) handles media and model lifetime. Confirm that the agent actually shuts down its provider session when required. |

## Provider usage reports

**December 20, 2026 · Documentation and SDK checks.** Query the provider from a trusted server. A reporting interval describes the size of a bucket. It gives no guarantee about when the last charge will appear. No customer account data was queried.

The AI SDK's [text generation usage](https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-text) covers the steps of a call. We found no shared historical billing method in `ai@7.0.183`, its provider interface or the installed OpenAI, Anthropic 4.0.110, Google 4.0.128 and ElevenLabs adapters. Reporting depends on the account, product and credential scope. Keep the [application ledger](model-usage-and-limits-plan.md#provider-usage-and-estimates) usable without provider reports.

| Provider | Available reports | Limits on interpretation |
| --- | --- | --- |
| OpenAI | With an organization admin key, filter by `api_key_ids` or group by `api_key_id`. [Completions](https://developers.openai.com/api/reference/resources/admin/subresources/organization/subresources/usage/methods/completions) supports minute, hour and day buckets. [Transcription](https://developers.openai.com/api/reference/resources/admin/subresources/organization/subresources/usage/methods/audio_transcriptions) and [speech](https://developers.openai.com/api/reference/resources/admin/subresources/organization/subresources/usage/methods/audio_speeches) have separate usage endpoints. [Costs](https://developers.openai.com/api/reference/resources/admin/subresources/organization/subresources/usage/methods/costs) supports key grouping in daily buckets. | A shared API key ID cannot distinguish the application's customers. These groupings do not identify individual temporary secrets. Check coverage of each voice product before attributing these totals. |
| Anthropic | The beta [Usage and Cost Analytics API](https://platform.claude.com/docs/en/manage-claude/usage-cost-analytics-api) supports `api_key_id` for Claude Console organizations with appropriate access. | Refresh typically takes up to four hours and can take 24. Even data before `data_refreshed_at` can be incomplete. |
| Google Gemini Developer API | [Rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) apply per project. AI Studio exposes [project spend caps](https://ai.google.dev/gemini-api/docs/billing#project-spend-caps). | No equivalent per-key balance API was verified. Billing can lag by about ten minutes and ongoing sessions can overshoot the cap. |
| ElevenLabs | The [credit report](https://elevenlabs.io/docs/api-reference/analytics/workspace/usage) supports configurable buckets and [grouping by hashed API key](https://github.com/elevenlabs/elevenlabs-js/blob/main/src/api/resources/workspace/resources/usage/types/BodyGetWorkspaceUsageV1WorkspaceAnalyticsQueryUsageByProductOverTimePostGroupByItem.ts#L17). The [cost report](https://elevenlabs.io/docs/api-reference/analytics/workspace/cost-usage) supports `hashed_xi_api_key` in whole UTC days. | Select the report for the workspace billing plan. Base cost excludes overage surcharges. [Per-key credit limits](https://elevenlabs.io/docs/api-reference/authentication) apply to the key's scope. |
| Vercel AI Gateway | The [REST spend report](https://vercel.com/docs/ai-gateway/sdks-and-apis/rest-api#query-spend-report) accepts `api_key_id` for a Gateway key. The value `self` requires Gateway API key authentication. [Generation lookup](https://vercel.com/docs/ai-gateway/observability-and-spend/usage) becomes available after ingestion. | [Gateway budgets](https://vercel.com/docs/ai-gateway/observability-and-spend/budgets) are soft. They exclude provider charges on your own keys. A Gateway fee for disabling fallback can still count. [Fallback to Vercel keys](https://vercel.com/docs/ai-gateway/pricing) can move charges to the Gateway balance. |

**Gateway adapter check.** With `@ai-sdk/gateway@4.0.156`, the available methods included `getCredits()`, `getGenerationInfo()` and `getSpendReport()`. A mock transport captured an hourly spend request with `user_id`. The [report parameters](https://github.com/vercel/ai/blob/main/packages/gateway/src/gateway-spend-report.ts) omit the key filter. Passing either `apiKeyId` or `api_key_id` from JavaScript produced the same URL as omitting it. The [comparison probe](model-usage-and-limits-review.md#reproduction) also found the key filter missing in 4.0.176. Use the documented REST filter when key attribution matters and check the outgoing query before trusting its scope. Set user IDs and tags on the server.

## Reconciling usage

**Example in one unit and period.** A provider snapshot covers 800 units. Another 60 have settled locally outside that snapshot. An unfinished request has consumed an estimated 30 of the 100 reserved for it. The limit is 1,000.

| Event | Settled | Estimated total | Reserved | Available for new requests |
| --- | ---: | ---: | ---: | ---: |
| Initial report plus local charges | 860 | 890 | 100 | 40 |
| A refreshed report of 860 includes the earlier 60 | 860 | 890 | 100 | 40 |
| The unfinished request settles at 34 | 894 | 894 | 0 | 106 |

The local fixture checked 720 delivery orders including duplicate, stale and wrong-scope reports. A later correction replaced 894 with 893. The fixture supplied a trusted list of covered charges. With no reliable way to match coverage, it kept the provider aggregate separate. The [quota proposal](model-usage-and-limits-plan.md#provider-usage-and-estimates) requires the same separation for shared keys.

### LiteLLM implementation

Inspected the source and tests at [`23ec221eb3`](https://github.com/BerriAI/litellm/commit/23ec221eb39c78f24eb8c87b0836006d8efea66b). The [budget windows](https://docs.litellm.ai/docs/proxy/budget_windows) and [reservation guide](https://docs.litellm.ai/docs/proxy/budget_reservation) describe the public behavior. The checks below were source review only.

| Finding | Consequence for Casai |
| --- | --- |
| The [window report](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/litellm/proxy/management_helpers/budget_limits_usage.py#L37-L59) reads the enforcement counter. LiteLLM also maintains [separate charged totals for certain monitoring gauges](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/litellm/proxy/spend_tracking/committed_spend.py#L1-L6). | Check whether a reported balance already includes reservations before adding any estimate. Keep settled and reserved amounts separate. |
| [Default admission](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/litellm/rust/crates/callbacks-budgets/src/engine.rs#L350-L423) can reduce the reservation to what remains. Strict admission can refuse instead. [An unpriced request](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/litellm/proxy/spend_tracking/budget_reservation.py#L321-L346) can skip the hold. | For a hard cap, require a full reservation and a verified bound. Account for the [most expensive eligible deployment](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/tests/unit/proxy/test_budget_reservation.py#L327-L359) and the actual output settings. |
| [Long requests renew their holds](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/litellm/proxy/spend_tracking/budget_reservation.py#L228-L269). The [cancellation path](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/litellm/proxy/spend_tracking/budget_reservation.py#L627-L660) retains input cost after dispatch. [Settlement accounts for window resets](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/litellm/rust/crates/callbacks-budgets/src/engine.rs#L456-L477). | Preserve an attempt through streaming and rollover. Reconcile abandoned reservations after a worker failure. A client disconnect alone cannot prove how much was charged. |
| The [WebSocket tests](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/tests/unit/proxy/pass_through_endpoints/llm_provider_handlers/test_openai_websocket_passthrough_logging_handler.py#L108-L141) cover multiple turns and the provider-reported model. [Transcription tests price each completed clip](https://github.com/BerriAI/litellm/blob/23ec221eb39c78f24eb8c87b0836006d8efea66b/tests/unit/proxy/pass_through_endpoints/llm_provider_handlers/test_openai_websocket_passthrough_logging_handler.py#L370-L413). | Identify billable events and the actual model. One connection can produce many charges. |

## Aliases and backend quotas

**December 20, 2026 · Node and Chrome 158.** These fixtures used the earlier native forwarding path, local budgets and browser ID mappings. The [proposed handler](browser-model-access-plan.md#per-user-models-and-aliases) resolved each public name before checking the target and reserving capacity. The fixtures used fixed compatible targets, test identities and in-memory request or session counts. The [transactional store checks](#quotas-across-sessions) ran separately.

| Check | Observed result |
| --- | --- |
| Chat switch | Pause a streamed `writer` reply on `gpt-4o-mini`, replace the server mapping with `gpt-4.1-mini` and reuse the same agent. Denying the new target blocked dispatch without spending a request. Once allowed, the second call finished first. Both results kept the correct provider model ID and usage. |
| Scope and accounting | Duplicate public names failed configuration. An unlisted raw ID and a case variant failed before dispatch. An explicitly listed ID and `writer` shared one three-request limit across the switch. A second account could still call the model. A client mapping changed only the model field, once, leaving the prompt intact. |
| Local quota | Combine a browser alias with `viaBackend({ quotas: localBudget })` in the chat fixture. The first call passed. The second stopped before sending an HTTP request. Skipping the local check still hit the account's server limit. Constructing a WebRTC setup URL used no quota. |
| Shared admission | Allow four attempts, including at most two WebRTC starts. A mock 429 triggered one SDK retry after the alias changed. Both attempts were authorized and counted. The handler and an independently guarded `VoiceAgentBackend` each created one mock session. The handler used an unwrapped provider internally. Four upstream calls produced four admissions. Further requests on all three paths were refused. |
| Request compatibility | For the tested chat options, `writer` and both targets produced identical requests apart from `model`. With `o3-mini`, `max_tokens` became `max_completion_tokens` and the instruction role changed from `system` to `developer`. File transcription with `whisper-1` added format and timestamp fields. ElevenLabs `eleven_v4` selected a different dialogue endpoint. |
| Live transcription | The adapter rejected `dictation` before opening a socket. With `gpt-transcribe`, a test socket mapped the first session update to `dictation` and a mock relay resolved it back to the allowed ID before accepting 960 PCM bytes. The SDK returned the test transcript. This checked the message sequence in memory. |
| WebRTC | The OpenAI adapter advertised WebRTC for `support` only with explicit `api: 'live'`. Repeat the [two-peer test](#webrtc-with-direct-media) through `access.webrtc(model.modelId)`. The handler rejected an unlisted ID, an override, a wrong identity and forced proxying with zero provider calls. After one successful session, changing the target left the next setup blocked by the account limit. Audio continued on the original connection. Only one provider setup and one final settlement occurred. |

All ten TypeScript blocks in the December 20 draft passed strict checking with TypeScript 6.0.3 in both optional-property modes. The in-memory check used installed Casai and provider types, the SDK's native session options and stand-ins for the proposed helpers and application bindings. It rejected a missing alias target, a non-string client name, a missing WebRTC name, a missing period, a bare number in place of a budget and a browser `forceProxy` setting. The helper exports, production store and live provider behavior remain unverified.

## Reproduction scope

All fourteen commands below passed on December 20, 2026. The local scripts and helper modules are in `.cache/model-routing` and excluded from Git. With the prototype and its dependencies installed, rerun the checks from the Casai root. These commands exclude the separate type checks and later in-memory trials for [named media](#named-live-media) and [middleware](#middleware-results). Those sections describe how to reproduce their inputs and observations.

```powershell
$env:CASAI_RECORDER_BROWSER = 'chrome'
node --import tsx/esm --conditions=casai-source .cache/model-routing/check.mjs
node .cache/model-routing/check-transport.mjs
node .cache/model-routing/check-gateway.mjs
node .cache/model-routing/check-quota.cjs
node .cache/model-routing/check-quota-sdk.mjs
node --import tsx/esm --conditions=casai-source .cache/model-routing/check-quota-boundary.mjs
node --import tsx/esm --conditions=casai-source .cache/model-routing/check-webrtc-quota.mjs
node .cache/model-routing/check-quota-usage.mjs
node --import tsx/esm --conditions=casai-source .cache/model-routing/check-alias-adapters.mjs
node --import tsx/esm --conditions=casai-source .cache/model-routing/check-aliased-chat.mjs
node --import tsx/esm --conditions=casai-source .cache/model-routing/check-aliased-webrtc.mjs
node --import tsx/esm --conditions=casai-source .cache/model-routing/check-shared-admission.mjs
node .cache/model-routing/check-provider-reporting.mjs
node --import tsx/esm --conditions=casai-source .cache/model-routing/check-webrtc-late-attach.mjs
```

The original prototype passes a short operation identifier to an authorization stub that checks a test cookie. The alias fixtures also passed the provider, operation, public name and target. The full permission description and production authentication remain untested. The example JSON requests use a small schema, one default voice and one output format. The handler reads these requests in full. Production size limits still need testing.

The isolated upload test covered incremental forwarding by the library. The Chrome multipart test covered a complete file. Incremental browser uploads through a provider adapter, actual token scope, expiry enforcement and production hosting behavior remain unverified.

## Before shipping

- **At implementation**, port the remaining prototype cases to versioned fixtures. Type-check the proposed imports against real exports, verify that browser bundles exclude server modules and credentials, and exercise shared calls from browser-hosted Cascada. Preserve existing direct SDK use.
- **Before enabling named models**, verify the interface of each supported registration against renamed providers, wrappers, ambiguous Gateway models and conflicting names. Test the optional typed client against generated declarations, including a per-user map and a dynamic string map. Exercise the [SDK framing checks](model-usage-and-limits-review.md#remote-model-transport) with a real handler. Test truncated streams, large complete and split events, malformed and out-of-order parts, binary and base64 audio, dates, disconnects and backpressure. Send nested option overrides, file references and URLs in tool results. Check public IDs and history compatibility after a provider change. Test nested metadata, raw usage, warnings and errors in generation and every stream part. Check registry use and bundle contents against the published entry points. Test permission changes with actual model objects.
- **Before enabling named live media**, repeat the four route cases above with the packaged client and server. Build without provider packages, then with one optional dependency. Verify lazy loading, invalid protocol refusal, issuer and execution accounts, custom HTTP transport, consent for the grant, cancellation during setup, no automatic retries after a failed exchange and no text or audio in setup. Server-only operations must receive no credentials. Reject raw provider requests even with a valid session. Begin setup before reading a result. Measure source pulls, transmitted bytes and upstream work separately. Cancel the writer on speech refusal or playback exit only when the writer belongs to the spoken turn. Verify both queue limits and explicit overflow.
- **Before enabling automatic setup**, repeat the [transport comparison](#automatic-transport-selection) with published helpers, actual host adapters and a reverse proxy. Test both supported hints, unknown versions, path isolation, concurrent calls, cancellation, stale replies and mixed-version deployments. Drop the first HTTP response on reused connections. Count server receipts separately from SDK retries and test all [replay guarantees](#lost-http-responses) on the deployed HTTP stack.
- **At HTTP handler integration**, port the [request ID checks](#request-id-checks) to the packaged helpers. Exercise reserved headers, duplicate selectors, redirects, authorization before upload parsing, SDK error handling, cancellation, stream cleanup and real reconnects. Verify that a refusal cannot reserve, settle or release another attempt. Check cache bounds and handler reuse in actual framework adapters.
- **Before relying on protection across workers**, repeat the lost-response and contention tests on the target proxy, TLS and HTTP versions, routing policy and storage engine. Include overload, worker restart, failover after an acknowledged write, an uncertain write and retention during long calls. Confirm duplicate suppression against provider receipts and billing only with an approved test account.
- **Before enabling per-user access**, verify that unauthenticated uploads reach no body parser. Exercise fixed rules and asynchronous `models(user)` through the public handler. Change account, plan and permissions during a stream, on retry and before ticket redemption. Check that an empty, failed or stale lookup cannot expose another user's targets or grant credentials. Confirm that additional denials spend no quota. Use identities with no prescribed field names. Check two logins for one owner, one revoked device, stale cached membership and a downgrade while the other device has a call in progress.
- **Before enabling aliases for an operation**, verify SDK request and response compatibility for each target, including effective token fields, pricing, streaming and protocol selection. Test public names on file and socket requests, a mapping change during ticket redemption, conflicting selectors, revoked access and retries. Verify that an alias cannot enable a broader grant or reset a shared budget.
- **Before enabling forced routing for each operation**, confirm that every step stays on the backend, including gateway requests, polling, uploads and downloads. Test redirects and signed URLs. Require a working media and data relay before claiming WebRTC support in this mode. The old proxy fixture forwarded HTTP and WebSocket traffic. Its WebRTC test uses direct media.
- **Before promising a hard quota**, run the [store acceptance checks](model-usage-and-limits-plan.md#acceptance-criteria) on the proposed interface and verify each route and unit against the provider. The earlier SQLite and in-memory checks did not exercise the final adapter contract. Test overlapping periods, simultaneous sessions on different servers, retries, store outages, lost final events and duplicate settlement. Count a relay admission once for both the standalone socket and HTTP handoff paths. Test revocation between setup and upgrade, during streaming and before an automatic reply. Reject routes that cannot enforce the required bound.
- **Before enabling token voice**, run the [session binding checks](#token-voice-model-ids) against real exports. Verify one authorized setup per connection, zero setup before connect, fresh grants, isolated concurrent sessions, invalid model selectors and destinations, forced routing, revocation and timeout recovery. On every SDK upgrade check that the provider URL still carries the ID and the socket configuration hook precedes all serialization. Verify expiry and actual startup with an authorized provider account. Compare setup JSON with actual session events using a public instruction marker. Abort before and after issuer dispatch, suppress late delivery and reconcile any issued grant.
- **Before enabling direct WebRTC**, exercise both `modelBackend()` and any independent setup endpoint against one shared store. Verify authorization, session ownership, startup charges on failed offers, control connection loss, concurrent slots, replayed events, closure delay and final usage. Check reflected audio handling and forced-proxy refusal. Live provider tests require an authorized test account.
- **Before enabling delayed attachment**, verify browser event restrictions, required delegations, early exit and late attachment on the provider. Measure audio received, elapsed time to confirmed closure and any overrun. Test restart and concurrent stop requests across workers. No retry may start another call. A lost final event must leave charges unresolved. Exclude this mode when audio must never reach the server.
- **Before using provider reports for billing**, verify product coverage, attribution, time zones, freshness, pagination and corrections against a controlled ledger. Include a shared provider key and an unrelated charge. Prove that a missing report cannot release an active reservation.
- **Before enabling custom authentication**, compare the configured page origins on HTTP and upgrades, including a different port and an untrusted forwarded host. Test missing and incorrect markers on every helper POST. Reject untrusted or absent origins and test the native JSON setup separately. Verify cross-site cookies, denied preflights, redirects, cancellation during header resolution and removal of application headers.
- **Before enabling standalone relays**, exercise real host adapters with the packaged browser client, same-origin cookies and an unrelated upgrade listener. Enforce the start timeout and frame limits. Deny missing or conflicting logins, early media, duplicate starts, malformed protocols and obsolete permissions. Test cancellation around `ready`, refused upgrades without HTTP details and no automatic fallback. Test round-robin and sticky deployments. Validate connection ownership separately for gateways that dispatch each message to a worker.
- **Before enabling HTTP handoffs**, exercise cookie and bearer setup with each compatible upgrade handler. Test the default and custom paths alongside an unrelated listener. Cover record and store limits, expiry during admission, logout, a conflicting cookie, altered options, stale bindings and reconnects. Restart the local store and race cross-worker redemption, outages and failover on the shared store. Allow simultaneous distinct tickets per login. Require at most one admission per ticket and no provider contact on refusal. Verify subprotocol redaction in proxies, logs and upstream handshakes.
- **Before enabling file transcription**, test the named upload with the final bytes withheld. Verify early delivery when supported, bounded staging otherwise and preservation of media bytes. Test oversized input, duplicate selectors, trailing fields and cancellation in both directions. Require zero upstream file bytes before approval.
- **Before enabling each operation**, verify the provider's effective grants and limits, including other models and voices, repeated sessions and later changes to settings. Confirm that a plain registration cannot issue a credential and that a named grant cannot issue a broader one. Test full-grant permission separately, including revocation and a conflicting quota. For direct OpenAI transcription, test a transcription-specific secret against both session types and attempt to change the model and session type after setup. Exercise an older server with a newer SDK field, unsupported dialogue and a host without upgrades. Check cancellation, expiry, account isolation, bounded buffering and disconnects. Inspect both opening frames and subprotocols for placeholders.
- **Before recommending deployment**, check the [server controls](browser-model-access-plan.md#application-and-server) with real application middleware, origin checks, quotas, rate limits, log redaction and the target host's streaming behavior. Verify each provider path with an authorized test account before claiming live compatibility. Paid checks remain opt-in.
- **At public acceptance**, publish the verified provider and operation combinations, deployment requirements, guide recipes and matrix examples. Keep unverified combinations visibly distinct.
