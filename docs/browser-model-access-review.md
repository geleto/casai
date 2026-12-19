# Browser model access feasibility review

**December 19, 2026 · Local prototype.** The [design](browser-model-access-plan.md) proposes two helpers that share one browser configuration across providers. The checks below used real Casai components and AI SDK adapters, mocked provider endpoints and a loopback server. No live provider requests were made.

## What ran

Node 24.14.1, Chrome through Playwright 1.61.0, `ai@7.0.183`, `@ai-sdk/openai@4.0.125`, `@ai-sdk/elevenlabs@3.0.90` and `@ai-sdk/gateway@4.0.156`. The isolated server used `httpxy@0.5.6` for forwarding and `ws@8.23.1` for the test peer.

| Check | Reproduction and observed result |
| --- | --- |
| Chat to speech | Run both server examples with the same browser code, local imports and an application authorization stub. Withhold the last chat event until Chrome reads the first audio chunk. Both modes delivered two audio chunks and preserved the subsequent file response. Forced mode opened one application relay and no direct provider socket. |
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

The follow-up checks used in-memory versions of the browser helper and loopback handlers. All five TypeScript examples passed strict checking with the prototype's return type, a declaration for the [proposed settings](browser-model-access-plan.md#endpoint-and-authentication) and application callback stubs. The check rejected a non-boolean server policy, a client `forceProxy` setting, a second argument, a separate port option, a bad credentials mode and a header callback requiring an argument.

| Check | Reproduction and observed result |
| --- | --- |
| Endpoint and cookies | Serve the page and API on two ports of the same loopback host. The default and positional paths sent the same-origin session cookie. The second port received the cookie only with `credentials: 'include'`. Chrome issued a CORS preflight. With `'omit'`, even a same-origin request left out the cookie. |
| Application headers | Run the bearer example against the second port with an application token stub. Construction made zero token calls. Two speech requests received two different bearer tokens. Static headers and a synchronous callback also worked. A rejected callback sent no request. |
| Native voice setup | Repeat the second-port test with the SDK's `api.token` setup, first with the bearer callback and then with `credentials: 'include'`. The SDK's own requests carried neither the bearer header nor the cookie. Both received 403. The same-origin cookie case above connected. |
| One provider and model | For each of the three `viaBackend` forms, run the [transcription example](browser-model-access-plan.md#one-provider-two-transports) with one `createOpenAI(access)` instance. Start one file and two live calls together. Each multipart request preserved the 5,804-byte WAV file. The six direct sockets used six distinct test credentials and each delivered 5,760 bytes of PCM intact. The setup requests contained no audio. |
| Route selection | Disable direct grants on the server and repeat the same live call. The authenticated `httpxy` relay delivered the transcript without another grant. The relay checked a session cookie and the page origin. Denying setup on the next attempt produced no additional socket, grant or proxy retry. |

The transcription socket URL identified the operation. All seven connections supplied the model in the first session update. The test relay accepted the transcription protocol for the fixture. It did not enforce model restrictions on subsequent frames. These checks establish routing and byte preservation. They do not measure when a live provider starts returning text.

## Reproduction scope

The original files, including the two local helper modules, are in `.cache/model-routing` and excluded from Git. On a machine with that prototype and its dependencies installed, rerun the original browser, transport and gateway checks from the Casai root. The following commands exclude the combined chat-to-speech example and the in-memory follow-up checks above.

```powershell
$env:CASAI_RECORDER_BROWSER = 'chrome'
node --import tsx/esm --conditions=casai-source .cache/model-routing/check.mjs
node .cache/model-routing/check-transport.mjs
node .cache/model-routing/check-gateway.mjs
```

The prototype passes a short operation identifier to an authorization stub that checks a test cookie. The proposed server-validated permission description and a production authentication integration remain untested. The example JSON requests use a small schema, one default voice and one output format. The handler reads these requests in full. Production size limits still need testing.

The isolated upload test covered incremental forwarding by the library. The Chrome multipart test covered a complete file. Incremental browser uploads through a provider adapter, actual token scope, expiry enforcement and production hosting behavior remain unverified.

## Before shipping

- **At implementation**, port the cases above to versioned fixtures. Type-check the proposed imports against real exports, verify that browser bundles exclude server modules and credentials, and exercise shared calls from browser-hosted Cascada. Preserve existing direct SDK use.
- **Before enabling forced routing for each operation**, confirm that every step stays on the backend, including gateway requests, polling, uploads and downloads. Test redirects and signed URLs. Require a working media and data relay before claiming WebRTC support in this mode. The prototype covers HTTP and WebSocket forwarding only.
- **Before enabling custom authentication**, verify that incompatible native setup and relay settings fail explicitly. Test cross-site cookie restrictions, denied preflights, cancellation during header resolution and redirects. Verify that application headers stay off direct provider connections and forwarded requests.
- **Before enabling each operation**, verify the installed provider's authentication, actual request shapes and effective grant permissions. Test cancellation before a grant arrives, late and expired credentials, isolated accounts, bounded buffering and disconnects in both directions. Exercise unsupported adapters and hosts with no upgrade support.
- **Before recommending deployment**, check the [server controls](browser-model-access-plan.md#application-and-server) with real application middleware, origin checks, quotas, rate limits, log redaction and the target host's streaming behavior. Verify each provider path with an authorized test account before claiming live compatibility. Paid checks remain opt-in.
- **At public acceptance**, publish the verified provider and operation combinations, deployment requirements, guide recipes and matrix examples. Keep unverified combinations visibly distinct.
