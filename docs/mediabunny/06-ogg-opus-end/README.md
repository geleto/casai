# AudioSampleSink.samples() returns extra audio frames at the end of Ogg Opus recordings

While preparing a Firefox recording for speech recognition, I got **584 extra frames** at the end. `AudioSampleSink.samples()` returned 64,968 frames. Chrome’s `decodeAudioData()` returned 64,384 for the same file.

### How to reproduce

Unzip `ogg-opus-end.zip`, open `ogg-opus-end.html` in desktop Chrome and choose `tone.ogg`. The attached one-second tone should decode to exactly 48,000 frames at 48 kHz.

| Decoder | Audio frames | Duration |
| --- | ---: | ---: |
| Chrome’s `decodeAudioData()` | 48,000 | 1,000 ms |
| `AudioSampleSink.samples()` | **48,648** | **1,013.5 ms** |

The last Opus packet contains 960 frames. Only 312 belong to the tone. Chrome and FFmpeg discard the remaining 648, but `samples()` includes them, making the audio **13.5 ms too long**.

[PR #535](https://github.com/Vanilagy/mediabunny/pull/535) proposed a fix for Ogg Opus end trimming and was closed without merging.

_Mediabunny 1.66.8 · Chrome 158 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
