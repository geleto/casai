# AudioSampleSink.samples() drops a 100 ms pause between notes

In Casai’s transcript timing tests, `samples()` starts the second note at **250 ms**. The PCM file and `getSample()` agree on **350 ms**. This also reproduces in Node without WebCodecs.

Unzip, open `pcm-pause.html`, choose `two-notes.mka` and play both readings. Compare with `no-gap.mka`.

**Optional Firefox check** · Open `aac-pause.html` with `paused.mp4`. The file and `AudioDecoder` agree on **669.31 ms**. The sink returns **661.33 ms**. Chromium shifts the timestamp in the decoder itself.

Both [PCM](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/media-sink.ts#L2784-L2801) and [AAC](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/media-sink.ts#L2488-L2505) smooth gaps shorter than a block. A local patch preserved both pauses by following packet timestamps when gaps exceeded rounding error.

_Mediabunny 1.66.8 · Node 24, Chrome 158, Edge 159 and Firefox 151 on Windows · Written and tested by an AI assistant._
