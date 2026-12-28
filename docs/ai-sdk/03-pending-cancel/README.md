# Cancelling a pending audio reader in Chrome or Firefox leaves the provider running

When someone stops a voice reply before the first audio arrives, I cancel the output reader. **The provider never receives the cancellation and the input stays locked.** The same problem occurs when I cancel live transcription or translation before the provider responds.

### How to reproduce

Unzip `pending-cancel.zip`. Run `npm ci --ignore-scripts` and `npm test` with Chrome installed. For Firefox, run `npx playwright install firefox` once and then `npm test -- --firefox`. The mock reads one input chunk and waits for its abort signal. No microphone, server or keys are required.

| After 500 ms | Provider aborted | Input cancellations | Original input | Final metadata |
| --- | --- | ---: | --- | --- |
| Application abort | Yes | 1 | Unlocked | Rejected with the supplied reason |
| `reader.cancel(reason)` | **No** | **0** | **Locked** | **Pending** |

This reproduces with both speech views (`audioStream` and `fullStream`) and the `fullStream` of `streamTranscription` and `streamSpeechTranslation`. The script explicitly aborts after taking each measurement.

### Expected behavior

Cancelling the selected reader should abort a pending `doStream`, release the input and reject the outstanding metadata with the cancellation reason. An explicit application abort already does this in both browsers.

_AI SDK 7.1.21 · Chrome 159 and Firefox 151 on Windows 11 · Written and tested with the help of an AI assistant._
