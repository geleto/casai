# Successful streaming speech can leave a live text producer locked

I stream text into `experimental_streamSpeech`. The provider reads one chunk, releases its reader and returns valid audio with a finish event. **The original text stream is still locked after the last audio and usage arrive.** An upstream token producer can keep running.

### How to reproduce

Unzip `early-speech-finish.zip`. Run `npm ci --ignore-scripts` and `npm test`. The same provider produces bytes `[1, 2]` and one output token in all three cases.

| How the provider finishes | Input locked | Producer cancellations |
| --- | --- | ---: |
| Releases the reader before EOF | **Yes** | **0** |
| Cancels before releasing | No | 1 |
| Input reaches EOF | No | 0 |

### Expected behavior

After successful completion, release any unread text and cancel its open producer once. Preserve the successful audio and usage. Leave a drained or already cancelled producer alone.

_AI SDK 7.1.21 · Node 24.14.1 on Windows 11 · Written and tested with the help of an AI assistant._
