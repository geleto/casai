# computeDuration() includes the padding at the end of a one-second MP3

The browser decodes **44,100 frames** at 44.1 kHz. `track.computeDuration()` gives **44,975 frames**, about 20 ms longer than playback.

Open [mp3-padding.html](examples/mp3-padding.html) and choose [tone.mp3](fixtures/tone.mp3). Related to [#463](https://github.com/Vanilagy/mediabunny/issues/463).

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
