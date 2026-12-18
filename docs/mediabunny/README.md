# Mediabunny 1.66.8 reports

[01 Live WebM](01-chrome-webm/README.md) was submitted as [#736](https://github.com/Vanilagy/mediabunny/issues/736). Of the nine remaining examples, **four merit separate bug reports**. Start with 04 and 02.

## New issues

Copy the heading without the `#` into the title field. Paste the rest of that report into the description and attach its ZIP. Each ZIP runs offline once extracted. Keep the [required AI disclosure](https://github.com/Vanilagy/mediabunny/blob/main/CONTRIBUTING.md#ai-use) in the post and any AI-written replies.

| Draft | What the reviewer can verify | Run with | Attach |
| --- | --- | --- | --- |
| [04 MP4 over HTTP](04-mp4-http/README.md) | On HTTP 200, a length header makes the reader download the entire MP4 before it can return audio. | Node | [mp4-http.zip](04-mp4-http/mp4-http.zip) |
| [02 Missing pause](02-audio-pause/README.md) | A 100 ms pause disappears when reading from the start. | Chrome, optional Firefox comparison | [audio-pause.zip](02-audio-pause/audio-pause.zip) |
| [05 MP4 cover art](05-mp4-header/README.md) | Reading the first packet fails when the reader goes back to byte zero. | Chrome | [mp4-header.zip](05-mp4-header/mp4-header.zip) |
| [03 WebM start delay](03-webm-codec-delay/README.md) | FFmpeg skips 24 extra samples after a packet copy. | Node and FFmpeg | [webm-codec-delay.zip](03-webm-codec-delay/webm-codec-delay.zip) |

[Chromium #598288626](https://issues.chromium.org/issues/598288626) covers the separate AAC decoder issue. Report 02 reproduces with PCM in Node and also with a correct decoder in Firefox.

## Optional support question

[09 Chained Ogg](09-ogg-chain/README.md) asks how to detect a second recording before returning an incomplete transcript. Firefox decodes both recordings. The [Ogg reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/ogg/ogg-demuxer.ts#L88-L94) only lists the initial streams. [Attach ogg-chain.zip](09-ogg-chain/ogg-chain.zip) if asking.

## Keep for reference

The maintainer has [acknowledged missing end trimming](https://github.com/Vanilagy/mediabunny/issues/676#issuecomment-7134447818). Keep 06–08 for follow-up if examples are requested. No new issue or unsolicited reply is needed.

| Example | What it demonstrates | ZIP |
| --- | --- | --- |
| [06 Ogg Opus](06-ogg-opus-end/README.md) | Decoding includes the last 648 padding frames. The earlier [proposal](https://github.com/Vanilagy/mediabunny/pull/535) is closed. | [ogg-opus-end.zip](06-ogg-opus-end/ogg-opus-end.zip) |
| [07 WebM Opus](07-webm-discard-padding/README.md) | A copy loses the [end trim](https://github.com/Vanilagy/mediabunny/issues/447#issuecomment-6473974590). Firefox isolates this from 03. | [webm-discard-padding.zip](07-webm-discard-padding/webm-discard-padding.zip) |
| [08 MP3](08-mp3-padding/README.md) | The last packet includes [known padding](https://github.com/Vanilagy/mediabunny/issues/463#issuecomment-6502281997). | [mp3-padding.zip](08-mp3-padding/mp3-padding.zip) |
| [10 Empty WAV](10-wav-empty/README.md) | [`getFirstPacket()`](https://mediabunny.dev/api/EncodedPacketSink#getfirstpacket) returns `null`. That answers the question. | [wav-empty.zip](10-wav-empty/wav-empty.zip) |

[Input files](inputs.md) · [Test results](../phase6-implementation.md#mediabunny-upstream-recheck)
