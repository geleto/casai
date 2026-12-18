# MP3 end padding adds 875 frames to the last packet’s end time

I’m checking how long a clip will play before I send it for transcription. Here’s a one-second MP3 that shows the remaining end padding after the [start-delay fix](https://github.com/Vanilagy/mediabunny/issues/463#issuecomment-6502281997).

Unzip `mp3-padding.zip`, open `mp3-padding.html` in Chrome and choose `tone.mp3`.

- Chrome’s `decodeAudioData()` returns **44,100 frames** at 44.1 kHz, exactly one second.
- `track.computeDuration()` returns **1.01984 s**. Adding the timestamp and duration of the last packet gives the same result, equivalent to 44,975 frames.

That matches the [documented meaning of `computeDuration()`](https://mediabunny.dev/api/InputTrack#computeduration). FFmpeg discards exactly those **875 trailing frames** when decoding the file.

_Mediabunny 1.66.8 · Chrome 158 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
