# A transcription telemetry callback leaves the original audio reader locked

I record the number of audio bytes in `experimental_onStreamTranscriptionEnd`. The transcript arrives and the callback receives two bytes, but **the audio stream stays locked**. I can no longer cancel the open capture source.

### How to reproduce

Unzip `transcription-telemetry.zip`. Run `npm ci --ignore-scripts` and `npm test`. The mock provider releases its reader in a `finally` block. The only change is registering the end callback.

| Input after `streamTranscription` resolves `text` | No integration | End callback |
| --- | --- | --- |
| Finite input consumed to EOF | Unlocked | **Locked** |
| Open input after one chunk | Unlocked | **Locked**, `cancel()` rejects with `TypeError` |

### Expected behavior

Enabling telemetry should preserve input ownership. After settlement the original reader should be released, including when the provider did not need the rest of the input.

_AI SDK 7.1.21 · Node 24.14.1 on Windows 11 · Written and tested with the help of an AI assistant._
