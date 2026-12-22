# AudioSampleSink.samples() removes a 100 ms pause that getSample() preserves

I use audio timestamps to keep a transcript in sync with a recording. After a pause, `samples()` can place the next sound **100 ms too early**. `getSample()` returns the correct time. I reproduced this in Node with uncompressed PCM and no browser decoder.

### How to reproduce

Unzip `audio-pause.zip`, open `pcm-pause.html` in Chrome and choose `two-notes.mka`. Click **Seek into each note**, then **Read from the start**. The first note ends at 250 ms. You can hear the pause disappear.

All three files contain identical PCM samples. Compare the start of the high note.

| File | Block length | High note in file | `getSample()` | `samples()` |
| --- | ---: | ---: | ---: | ---: |
| `two-notes.mka` | 250 ms | 350 ms | 350 ms | **250 ms** |
| `short-blocks.mka` | 50 ms | 350 ms | 350 ms | 350 ms |
| `no-gap.mka` | 250 ms | 250 ms | 250 ms | 250 ms |

### Why block size matters

The [PCM decoder](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/media-sink.ts#L2784-L2791) closes any gap shorter than the incoming block. All three files have the same 1 ms timestamp resolution. Could the [rounding correction](https://github.com/Vanilagy/mediabunny/issues/105#issuecomment-3270622068) use that precision so it preserves real pauses?

<details>
<summary>The same threshold affects AAC after pausing Chrome’s MediaRecorder</summary>

Open `aac-pause.html` in Firefox and choose `paused.mp4`. I traced both decoder calls. Firefox returns **669.31 ms** for the first block after resume, both directly and inside Mediabunny. The [sink](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/media-sink.ts#L2488-L2505) changes it to **661.33 ms**. Chrome has a [separate decoder issue](https://issues.chromium.org/issues/598288626).

</details>

_Mediabunny 1.66.8 · Chrome 158, Firefox 151 and Node 24 on Windows 11 · Written and tested with the help of an AI assistant._
