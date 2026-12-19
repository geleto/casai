# Browser model access feasibility review

**December 19, 2026 · Local prototype.** The [design](browser-model-access-plan.md) proposes two helpers that share one browser configuration across providers. The checks below used real Casai components and AI SDK adapters, mocked provider endpoints and a loopback server. No live provider requests were made.

## What ran

Node 24.14.1, Chrome through Playwright 1.61.0, `ai@7.0.183`, `@ai-sdk/openai@4.0.125`, `@ai-sdk/elevenlabs@3.0.90` and `@ai-sdk/gateway@4.0.156`. The isolated server used `httpxy@0.5.6` for forwarding and `ws@8.23.1` for the test peer.

| Check | Reproduction and observed result |
| --- | --- |
| Design examples | Type-check both snippets with the local helper imports and an application authorization stub. In Chrome, feed the writer's text stream to the speaker and withhold the last chat event until the browser reads the first audio chunk. Two audio chunks arrived and the subsequent file call returned the expected bytes. |
| Shared provider settings | Pass one settings object to `createOpenAI` and `createElevenLabs`. Construction sent no setup requests. All nine instrumented `apiKey` calls received zero arguments. |
| Incremental chat | Hold the second upstream Chat Completions event until the browser reads the first text delta. The first delta arrived through the HTTP proxy and the same execution returned the complete text. |
| One speech model, two paths | Use `eleven_flash_v2_5` with `SpeechGenerator` and `SpeechGenerator.asStream`. The file response kept its bytes. For the stream, withhold the last text until audio arrives. The first audio arrived over the direct socket. The setup request contained no text. |
| Concurrency | Start a file request and two streams together. One file went through the proxy and the two sockets received distinct single-use credentials. The SDK's placeholder key was absent from the opening message. |
| Restricted speech | Change only `speech: true` to `speech: ['eleven_flash_v2_5']`. The unchanged streaming call used the fixed WebSocket relay. No new speech token was requested. The mock upstream received its own credential, no browser cookie, and observed the disconnect. Upstream cookies stayed out of the browser. |
| Denials | Reject missing browser authentication, an unknown operation, a disallowed model and an extra chat field before provider contact. Deny speech setup after earlier successful calls. No new socket or fallback request followed. An unauthenticated relay upgrade returned 403. |
| Realtime | Pair `VoiceAgentBackend` with the AI SDK's browser session and a fake provider socket. The native session reached `connected` with capture disabled. This exercised session setup only. |
| Transport in isolation | Give `proxyFetch` a one-shot upload, withholding its tail until the upstream reads the prefix. Eight bytes arrived in order. A 307 caused no replay. Aborting while reading output closed the upstream connection. |
| Gateway in isolation | Call `experimental_speech.getToken`, `experimental_transcription.getToken` and `experimental_realtime.getToken` on one Gateway provider. Each mock request selected the intended model and 60-second lifetime. The SDK returned a distinct WebSocket path for each operation. |

## Reproduction scope

The original files, including the two local helper modules, are in `.cache/model-routing` and excluded from Git. On a machine with that prototype and its dependencies installed, rerun the browser, transport and gateway checks from the Casai root. The combined example in the first row used a separate in-memory adaptation of the browser fixture.

```powershell
$env:CASAI_RECORDER_BROWSER = 'chrome'
node --import tsx/esm --conditions=casai-source .cache/model-routing/check.mjs
node .cache/model-routing/check-transport.mjs
node .cache/model-routing/check-gateway.mjs
```

The prototype passes a short operation identifier to an authorization stub that checks a test cookie. The proposed server-validated permission description and a production authentication integration remain untested. The example JSON requests use a small schema, one default voice and one output format. The handler reads these requests in full. Production size limits still need testing.

The separate upload test covers the library's transport, without establishing browser upload support for a Casai provider. Mock endpoints verify request construction and delivery ordering. Actual token scope, expiry enforcement and production hosting behavior remain unverified.

## Before shipping

- **At implementation**, port the cases above to versioned fixtures. Type-check the proposed imports against real exports, verify that browser bundles exclude server modules and credentials, and exercise shared calls from browser-hosted Cascada. Preserve existing direct SDK use.
- **Before enabling each operation**, verify the installed provider's authentication, actual request shapes and effective grant permissions. Test cancellation before a grant arrives, late and expired credentials, isolated accounts, bounded buffering and disconnects in both directions. Exercise unsupported adapters and hosts with no upgrade support.
- **Before recommending deployment**, check the [server controls](browser-model-access-plan.md#application-and-server) with real application middleware, origin checks, quotas, rate limits, log redaction and the target host's streaming behavior. Verify each provider path with an authorized test account before claiming live compatibility. Paid checks remain opt-in.
- **At public acceptance**, publish the verified provider and operation combinations, deployment requirements, guide recipes and matrix examples. Keep unverified combinations visibly distinct.
