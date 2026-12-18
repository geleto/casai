# AudioSampleSink.samples() removes a 100 ms pause that getSample() preserves

I use audio timestamps to keep a transcript in sync with a recording. After a pause, `samples()` can place the next sound **100 ms too early**. Seeking to the same sound with `getSample()` gives the correct time.

### How to reproduce

Unzip `audio-pause.zip`, open `pcm-pause.html` in desktop Chrome and choose `two-notes.mka`. Click **Seek into each note**, then **Read from the start**. The page plays each note at the timestamp returned by the sink.

The low note lasts 250 ms. After a 100 ms pause, the high note should start at **350 ms**. Try `no-gap.mka` for comparison.

| High note | File timestamp | `getSample()` | `samples()` |
| --- | ---: | ---: | ---: |
| With pause | 350 ms | 350 ms | **250 ms** |
| Without pause | 250 ms | 250 ms | 250 ms |

The two files contain identical PCM audio. FFmpeg set different timestamps for the second note. I got the same results in Node without a browser decoder.

### Possible cause

I understand why the sink [smooths out sub-millisecond rounding errors](https://github.com/Vanilagy/mediabunny/issues/105#issuecomment-3270622068). The [PCM path](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/media-sink.ts#L2784-L2801) uses a whole audio block as the threshold. With 250 ms blocks, a 249 ms gap disappears and a 250 ms gap survives.

<details>
<summary>The same problem after pausing Chrome’s MediaRecorder</summary>

Open `aac-pause.html` in Firefox and choose `paused.mp4`. For the first AAC block after recording resumes, the file and Firefox’s `AudioDecoder` agree on **669.31 ms**. `samples()` returns **661.33 ms**.

The [AAC path](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/media-sink.ts#L2488-L2505) uses the same threshold. In a local test, changing both thresholds to 1 ms restored the PCM pause and Firefox’s AAC timestamp. Chrome’s [separate decoder issue](https://issues.chromium.org/issues/598288626) still shifted the timestamp before it reached the sink.

</details>

_Mediabunny 1.66.8 · Chrome 158, Firefox 151 and Node 24 on Windows 11 · Written and tested with the help of an AI assistant._
