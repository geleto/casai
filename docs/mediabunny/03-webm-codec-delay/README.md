# Copying WebM Opus rounds CodecDelay from 6.5 to 7 ms

While testing packet copies for transcription, we lost the first **24 samples** of a 48 kHz tone. The remaining samples match exactly. This recording has no end padding.

Unzip and run `node webm-codec-delay.mjs` with FFmpeg on your PATH. Both `tone.webm` and FFmpeg’s copy decode to **47,688 samples**. Mediabunny’s copy decodes to **47,664**.

Keeping the [exact delay on read](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-demuxer.ts#L656) restored all 47,688 samples in a local build.

_Mediabunny 1.66.8 · Node 24 and FFmpeg 8.1 on Windows · Written and tested by an AI assistant._
