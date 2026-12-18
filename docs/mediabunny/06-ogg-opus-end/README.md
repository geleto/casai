# AudioSampleSink.samples() returns 13.5 ms of padding at the end of an Ogg Opus recording

I noticed this while preparing a Firefox recording for speech recognition. Here’s a one-second tone that isolates the [known end-trimming issue](https://github.com/Vanilagy/mediabunny/issues/676#issuecomment-7134447818).

Unzip `ogg-opus-end.zip`, open `ogg-opus-end.html` in Chrome and choose `tone.ogg`. The page decodes the same file twice at 48 kHz.

| Decoder | Audio frames | Duration |
| --- | ---: | ---: |
| Chrome’s `decodeAudioData()` | 48,000 | 1,000 ms |
| `AudioSampleSink.samples()` | **48,648** | **1,013.5 ms** |

The last Opus packet contains 960 frames. Only 312 belong to the tone. FFmpeg discards the remaining 648 and agrees with Chrome.

_Mediabunny 1.66.8 · Chrome 158 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
