# computeDuration() reports an MP3 end about 20 ms past playback

This came up while checking clip lengths for transcription. Chrome decodes a one-second MP3 to **44,100 frames** at 44.1 kHz. `track.computeDuration()` gives **44,975 frames** at the same rate.

Unzip, open `mp3-padding.html` and choose `tone.mp3`. Related to [#463](https://github.com/Vanilagy/mediabunny/issues/463).

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
