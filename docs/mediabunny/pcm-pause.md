# AudioSampleSink drops a 100 ms pause between notes

The second note starts at **350 ms** with `getSample()` and **250 ms** with `samples()`. Using the latter timestamps for playback removes the pause.

Open [pcm-pause.html](examples/pcm-pause.html), choose [two-notes.mka](fixtures/two-notes.mka) and play both readings. With [no-gap.mka](fixtures/no-gap.mka), both give 250 ms.

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
