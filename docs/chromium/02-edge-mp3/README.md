# Edge waits for HTTP completion before playing a short MP3 stream

**Local check for [MicrosoftEdge/WebView2Feedback #5858](https://github.com/MicrosoftEdge/WebView2Feedback/issues/5858).** The same problem affects desktop Edge. No additional report has been submitted.

### How to reproduce

1. Extract [edge-mp3.zip](edge-mp3.zip), run `node edge-mp3.mjs` and open the printed local URL.
2. Click **Audio element**. Watch the playback time for the first seven seconds. The server holds the final chunk for eight seconds.
3. Reload and click **MediaSource**. Both players receive the same bytes. Repeat in Chrome. Stop the server with Ctrl+C.

The example sends 100,312 bytes of MP3 followed by 12,539 more bytes. It needs no API keys, SDK, decoder library or external server.

| Browser on Windows 11 | Direct audio element | MediaSource with `audio/mpeg` |
| --- | --- | --- |
| Edge 159.0.4402.78 | Time stays at zero until EOF | Plays before EOF |
| Chrome 159.0.8154.113 | Plays before EOF | Plays before EOF |

### What isolates the problem

Edge remained at `HAVE_NOTHING` with no media error. The same browser played before EOF with about 1 MiB already sent. Splitting the smaller body, including the MP3 metadata or flushing headers did not restore early playback. Chrome played the original short response within a fraction of a second.

The [public playback test](../../../tests/fixtures/browser-media-contracts.test.mjs) uses the same frames and requires playback before the writer is released. Switching players after the first GET would consume a one-use reply twice. Choose the player before requesting the audio.

_Node 24.14.1 on Windows 11 · Written and tested with the help of an AI assistant._
