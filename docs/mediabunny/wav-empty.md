# Should copying an empty WAV pass the initial validity check?

When recording ends before the first sample, `Conversion.init()` reports `isValid = true`. Then `execute()` fails with “Cannot finalize an empty WAVE file”.

Open [wav-empty.html](examples/wav-empty.html) and choose [empty.wav](fixtures/empty.wav). The same copy succeeds with [tone.wav](fixtures/tone.wav).

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
