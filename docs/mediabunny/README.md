# Mediabunny 1.66.8 reports

**File 04, 02, 05, 03, 06 and 07**, in that order. Follow 01 and 08. Keep 09 and 10 as local checks. Reviewed December 18, 2026.

## New issues

Check the [open issues](https://github.com/Vanilagy/mediabunny/issues) and [latest release](https://github.com/Vanilagy/mediabunny/releases/latest) before filing. Use the heading as the title, paste the rest into the description and attach that draft’s ZIP. Each ZIP runs offline with 1.66.8. Keep the [required AI disclosure](https://github.com/Vanilagy/mediabunny/blob/main/CONTRIBUTING.md#ai-use).

| Draft | What the reviewer can verify | Run with | Attach |
| --- | --- | --- | --- |
| [04 MP4 over HTTP](04-mp4-http/README.md) | Adding `Content-Length` to HTTP 200 makes track discovery read the whole file. | Node | [mp4-http.zip](04-mp4-http/mp4-http.zip) |
| [02 Missing pause](02-audio-pause/README.md) | Reading from the start removes a 100 ms pause. Seeking preserves it. Keep the Firefox AAC example in this issue. | Chrome, optionally Firefox | [audio-pause.zip](02-audio-pause/audio-pause.zip) |
| [05 MP4 cover art](05-mp4-header/README.md) | After finding the track, the first packet read goes back to byte zero on a local stream. | Chrome | [mp4-header.zip](05-mp4-header/mp4-header.zip) |
| [03 WebM start delay](03-webm-codec-delay/README.md) | Rounding `CodecDelay` during a copy costs 24 samples at the start. The file has no end padding. | Node and FFmpeg | [webm-codec-delay.zip](03-webm-codec-delay/webm-codec-delay.zip) |
| [06 Ogg Opus decoding](06-ogg-opus-end/README.md) | The sink decodes 648 extra frames from a one-second tone. [PR #535](https://github.com/Vanilagy/mediabunny/pull/535) closed without merging. | Chrome | [ogg-opus-end.zip](06-ogg-opus-end/ogg-opus-end.zip) |
| [07 WebM Opus copying](07-webm-discard-padding/README.md) | Copying drops an existing `DiscardPadding` value. Firefox decodes 648 extra frames after 48,000 matching frames. | Firefox | [webm-discard-padding.zip](07-webm-discard-padding/webm-discard-padding.zip) |

The maintainer [acknowledged end trimming in #447](https://github.com/Vanilagy/mediabunny/issues/447#issuecomment-6473974590) and [#676](https://github.com/Vanilagy/mediabunny/issues/676#issuecomment-7134447818). The first is closed and the second concerns AAC encoding. If a maintainer groups 06 and 07 under one issue, add the other reproduction there instead of opening another issue.

## Follow existing issues

- **01 Live WebM** — [Mediabunny #736](https://github.com/Vanilagy/mediabunny/issues/736) is open. It includes the [Chrome example](01-chrome-webm/chrome-webm.zip) and microphone results. No separate Android report.
- **08 MP3** — [Mediabunny #463](https://github.com/Vanilagy/mediabunny/issues/463) already has [three samples](https://github.com/Vanilagy/mediabunny/issues/463#issuecomment-5586850341) and [confirmation that end padding remains](https://github.com/Vanilagy/mediabunny/issues/463#issuecomment-6502281997). No comment needed. Keep the [one-second check](08-mp3-padding/README.md) for a future release.
- **Chrome AAC** — [Chromium #598288626](https://issues.chromium.org/issues/598288626) covers the browser decoder. The PCM example in 02 reproduces in Node without a browser decoder.

## Local checks only

- [09 Chained Ogg](09-ogg-chain/README.md) — Stock Mediabunny exposes the first recording only. Casai’s browser worker detects the second and rejects the joined file before sending a WAV. No support question needed. [ogg-chain.zip](09-ogg-chain/ogg-chain.zip)
- [10 Empty WAV](10-wav-empty/README.md) — [`getFirstPacket()`](https://mediabunny.dev/api/EncodedPacketSink#getfirstpacket) returns `null`. [wav-empty.zip](10-wav-empty/wav-empty.zip)

[Input files](inputs.md) · [Test results](../phase6-implementation.md#mediabunny-upstream-recheck)
