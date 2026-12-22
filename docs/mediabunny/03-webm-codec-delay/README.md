# Conversion rounds WebM CodecDelay and makes FFmpeg skip 24 extra samples

I use `Conversion` with `copy: { mode: 'forced' }` to copy WebM recordings for speech recognition. All 50 Opus packet payloads match, but **FFmpeg skips 24 extra samples (0.5 ms)** at the start of the copy.

### How to reproduce

Unzip `webm-codec-delay.zip` and run `node webm-codec-delay.mjs` with FFmpeg on your PATH. The script decodes the original and both copies at 48 kHz.

| File | First decoded block | Total samples |
| --- | ---: | ---: |
| Original | 648 | 47,688 |
| FFmpeg stream copy | 648 | 47,688 |
| Mediabunny copy | **624** | **47,664** |

Drop the first 24 samples from the original and the rest matches the Mediabunny copy exactly. There’s no end padding.

### Where the delay changes

The [reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-demuxer.ts#L656) rounds the delay from 6.5 to 7 ms to match the file’s 1 ms clock. The [writer](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-muxer.ts#L1116-L1122) derives `CodecDelay` from the first packet’s timestamp of −7 ms. The Opus header still specifies 312 samples of pre-skip. The copied [WebM delay](https://www.rfc-editor.org/rfc/rfc9559.html#section-5.1.4.1.25) now corresponds to 336. Removing just that rounding in a local test restored all 24 samples.

_Mediabunny 1.66.8 · Node 24 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
