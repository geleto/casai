# AudioSampleSink returns 648 extra frames at the end of an Ogg Opus tone

The browser decodes a one-second tone at 48 kHz to **48,000 frames**. `AudioSampleSink` returns **48,648**, adding 13.5 ms.

Open [ogg-opus-end.html](examples/ogg-opus-end.html) and choose [tone.ogg](fixtures/tone.ogg). Related to [#676](https://github.com/Vanilagy/mediabunny/issues/676#issuecomment-7134447818).

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
