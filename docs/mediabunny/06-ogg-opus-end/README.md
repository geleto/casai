# AudioSampleSink returns 648 extra frames for a one-second Ogg Opus tone

Casai’s recording tests found extra frames at the end of a Firefox recording. A one-second tone shows the same problem. At 48 kHz, Chrome decodes **48,000 frames** and `AudioSampleSink` returns **48,648**.

Unzip, open `ogg-opus-end.html` and choose `tone.ogg`. Related to [#676](https://github.com/Vanilagy/mediabunny/issues/676#issuecomment-7134447818).

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
