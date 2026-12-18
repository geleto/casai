# Copying WebM Opus with Conversion makes FFmpeg skip 24 extra samples

I use `Conversion` with `copy: { mode: 'forced' }` to prepare recordings for speech recognition without re-encoding them. I expected the audio to stay intact. All 50 Opus packet payloads match, but **the decoded copy is missing the first 0.5 ms**.

### How to reproduce

Unzip `webm-codec-delay.zip` and run `node webm-codec-delay.mjs` with FFmpeg on your PATH. The script copies `tone.webm` with both Mediabunny and FFmpeg, then decodes all three files with FFmpeg at 48 kHz.

- Original and FFmpeg copy — **47,688 samples**, identical.
- Mediabunny copy — **47,664 samples**. Skip the first 24 samples of the original and the rest matches exactly.

The tone fills 50 packets with no end padding. I used FFmpeg because Chrome and Firefox each report the same length before and after the copy.

### Possible cause

`CodecDelay` tells the player how much audio to skip at the start. The original specifies 6.5 ms. The [reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-demuxer.ts#L656) rounds it to 7 ms, and the [writer](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-muxer.ts#L1116-L1122) uses that value. Keeping the exact delay in a local build restored all 24 samples.

_Mediabunny 1.66.8 · Node 24 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
