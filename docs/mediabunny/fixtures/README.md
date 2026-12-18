# Example inputs

The [live WebM example](../examples/chrome-webm.html) records its own tone in desktop Chrome. The [paused AAC](../../../tests/fixtures/review-chrome-aac-recorder-pause.mp4) and [HTTP test](../../../tests/fixtures/review-chrome-aac.mp4) use original Chrome recordings.

## Two notes

FFmpeg wrote two 250 ms notes. The first file leaves a 100 ms gap in the timestamps. Run `ffmpeg -i two-notes.mka -af ashowinfo -f null -` to see the second note at 0.35 s.

<details>
<summary>Generate the tones with FFmpeg 8.1</summary>

```sh
ffmpeg -f lavfi -i "aevalsrc='0.2*sin(2*PI*if(lt(t,0.25),440,880)*t)':s=8000:n=400:d=0.6" -af "aselect='not(between(n,5,6))',asetnsamples=n=2000:p=0" -c:a pcm_s16le -fflags +bitexact two-notes.mka
ffmpeg -f lavfi -i "aevalsrc='0.2*sin(2*PI*if(lt(t,0.25),440,880)*t)':s=8000:n=400:d=0.5" -af "asetnsamples=n=2000:p=0" -c:a pcm_s16le -fflags +bitexact no-gap.mka
ffmpeg -f lavfi -i sine=f=440:r=48000:d=1 -c:a libopus tone.ogg
ffmpeg -f lavfi -i sine=f=880:r=48000:d=0.5 -c:a libopus high.ogg
ffmpeg -f lavfi -i sine=f=440:r=48000:d=1 -c:a libopus opus.webm
ffmpeg -f lavfi -i sine=f=440:r=44100:d=1 -c:a libmp3lame tone.mp3
ffmpeg -f lavfi -i sine=f=440:r=8000:d=1 -c:a pcm_s16le -fflags +bitexact tone.wav
ffmpeg -f lavfi -i sine=f=440:r=8000:d=1 -t 0 -c:a pcm_s16le -fflags +bitexact empty.wav
```

</details>

## Cover art

Mediabunny’s `Conversion` copied the Chrome AAC recording to fragmented MP4 twice. One copy includes a 99,678-byte JPEG cover in `tags.images`. FFmpeg extracted the same 62 audio packets from both files and the original.
