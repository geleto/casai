# How can I detect an empty WAV before copying it?

For recordings that end before the first sample, I’d like to skip the copy. In this test, `Conversion.init()` returns `isValid = true`, then `execute()` fails with “Cannot finalize an empty WAVE file”.

Unzip, open `wav-empty.html` and choose `empty.wav`. The same copy succeeds with `tone.wav`.

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
