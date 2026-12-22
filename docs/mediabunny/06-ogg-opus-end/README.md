# AudioSampleSink.samples() includes the padding at the end of Ogg Opus recordings

While preparing a Firefox recording for speech recognition, I got **584 extra audio frames** at the end. Chrome’s `decodeAudioData()` returned 64,384 frames. `AudioSampleSink.samples()` returned 64,968.

### How to reproduce

Unzip `ogg-opus-end.zip`, open `ogg-opus-end.html` in Chrome and select both Ogg files together. Both contain the same one-second tone. Only `untrimmed.ogg` should include another 13.5 ms of silence.

| File | Chrome at 48 kHz | `AudioSampleSink` |
| --- | ---: | ---: |
| `tone.ogg` | 48,000 frames | **48,648 frames** |
| `untrimmed.ogg` | 48,648 frames | 48,648 frames |

### Where the extra frames come from

For `tone.ogg`, the [final Ogg granule position](https://www.rfc-editor.org/rfc/rfc7845.html#section-4.4) is 48,312. Subtracting the 312 frames of Opus pre-skip leaves 48,000. The last block starts at frame 47,688, so only 312 of its 960 frames should play.

The [Ogg reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/ogg/ogg-demuxer.ts#L581-L594) reports the full packet duration in both files. I traced the calls to `AudioDecoder`. It received **identical data, timestamps and durations for all 51 packets**. The sink kept the full last block in both cases.

I saw that [end trimming is planned](https://github.com/Vanilagy/mediabunny/issues/676#issuecomment-7134447818) and [PR #535](https://github.com/Vanilagy/mediabunny/pull/535) closed without merging. Could the sink use the final granule to trim decoded Opus audio?

_Mediabunny 1.66.8 · Chrome 158 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
