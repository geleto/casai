# Mediabunny 1.66.8 reports

**Six drafts remain unsubmitted.** Start with 04, 02, 05 and 03. Then file 06 and check whether the maintainer wants 07 tracked separately. Reviewed December 22, 2026.

## Drafts

Check the [open issues](https://github.com/Vanilagy/mediabunny/issues) and [latest release](https://github.com/Vanilagy/mediabunny/releases/latest) before filing. Use the heading as the title, paste the rest into the description and attach that draft’s ZIP. Each ZIP runs offline with 1.66.8. Keep the [required AI disclosure](https://github.com/Vanilagy/mediabunny/blob/main/CONTRIBUTING.md#ai-use).

| Draft | What the reviewer can verify | Run with | Attach |
| --- | --- | --- | --- |
| [04 MP4 over HTTP](04-mp4-http/README.md) | The packet starts at byte 839, but a lookup at the end of the file forces a full download on HTTP 200 with `Content-Length`. | Node | [mp4-http.zip](04-mp4-http/mp4-http.zip) |
| [02 Missing pause](02-audio-pause/README.md) | The same 100 ms pause disappears with 250 ms PCM blocks and survives with 50 ms blocks. Include the Firefox AAC comparison here. | Chrome, optionally Firefox | [audio-pause.zip](02-audio-pause/audio-pause.zip) |
| [05 MP4 cover art](05-mp4-header/README.md) | The first AAC packet is still cached. The reader asks for the evicted start of the MP4 header instead. | Chrome | [mp4-header.zip](05-mp4-header/mp4-header.zip) |
| [03 WebM start delay](03-webm-codec-delay/README.md) | Rounding `CodecDelay` during a copy costs 24 samples at the start. The file has no end padding. | Node and FFmpeg | [webm-codec-delay.zip](03-webm-codec-delay/webm-codec-delay.zip) |
| [06 Ogg Opus decoding](06-ogg-opus-end/README.md) | The same Opus packets have two valid endpoints. The sink ignores the shorter one. [PR #535](https://github.com/Vanilagy/mediabunny/pull/535) closed without merging. | Chrome | [ogg-opus-end.zip](06-ogg-opus-end/ogg-opus-end.zip) |
| [07 WebM Opus copying](07-webm-discard-padding/README.md) | The copy keeps `BlockDuration` but drops `DiscardPadding`. Firefox plays 648 extra frames only for the trimmed input. | Firefox | [webm-discard-padding.zip](07-webm-discard-padding/webm-discard-padding.zip) |

The maintainer [acknowledged end trimming in #447](https://github.com/Vanilagy/mediabunny/issues/447#issuecomment-6473974590) and [#676](https://github.com/Vanilagy/mediabunny/issues/676#issuecomment-7134447818). The first is closed and the second concerns AAC encoding. If a maintainer groups 06 and 07 under one issue, add the other reproduction there instead of opening another issue.

## Submitted and existing issues

- **Submitted · 01 Live WebM** — [Mediabunny #736](https://github.com/Vanilagy/mediabunny/issues/736) is open. It includes the [Chrome example](01-chrome-webm/chrome-webm.zip) and microphone results. No separate Android report.
- **Already reported · 08 MP3** — [Mediabunny #463](https://github.com/Vanilagy/mediabunny/issues/463) already has [three samples](https://github.com/Vanilagy/mediabunny/issues/463#issuecomment-5586850341) and [confirmation that end padding remains](https://github.com/Vanilagy/mediabunny/issues/463#issuecomment-6502281997). No comment needed. Keep the [one-second check](08-mp3-padding/README.md) for a future release.
- **Submitted · Chrome AAC** — [Chromium #598288626](https://issues.chromium.org/issues/598288626) covers the browser decoder. The PCM example in 02 reproduces in Node without a browser decoder.

## Local checks only

For the WebM start delay check in this repository, set [`CASAI_REVIEW_FFMPEG`](../../tests/README.md) to the verified LGPL executable. The standalone report ZIP uses the external `ffmpeg` command. Put the verified executable first on `PATH` when replaying that archive or generating the inputs.

- [09 Chained Ogg](09-ogg-chain/README.md) — Stock Mediabunny exposes the first recording only. Casai’s browser worker detects the second and rejects the joined file before sending a WAV. No support question needed. [ogg-chain.zip](09-ogg-chain/ogg-chain.zip)
- [10 Empty WAV](10-wav-empty/README.md) — [`getFirstPacket()`](https://mediabunny.dev/api/EncodedPacketSink#getfirstpacket) returns `null`. [wav-empty.zip](10-wav-empty/wav-empty.zip)

[Input files](inputs.md) · [Test results](../phase6-implementation.md#mediabunny-upstream-recheck)
