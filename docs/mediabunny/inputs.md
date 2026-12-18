# Example inputs

The [live WebM example](01-chrome-webm/chrome-webm.html) records its own tone in desktop Chrome. The [paused AAC](02-audio-pause/paused.mp4) and [HTTP test](04-mp4-http/chrome.mp4) use original Chrome recordings.

## Two notes

FFmpeg wrote [two 250 ms notes](02-audio-pause/two-notes.mka) and a [continuous version](02-audio-pause/no-gap.mka). The first file leaves a 100 ms gap in the timestamps. Run `ffmpeg -i two-notes.mka -af ashowinfo -f null -` to see the second note at 0.35 s.

## WebM Opus

The [start-delay test](03-webm-codec-delay/tone.webm) uses 47,688 samples. With the encoder's 312 samples of delay, that fills 50 Opus packets exactly. There is no end padding. The [end-trim test](07-webm-discard-padding/opus.webm) uses a full second and does have end padding.

<details>
<summary>Generate the tones with FFmpeg 8.1</summary>

```sh
ffmpeg -f lavfi -i "aevalsrc='0.2*sin(2*PI*if(lt(t,0.25),440,880)*t)':s=8000:n=400:d=0.6" -af "aselect='not(between(n,5,6))',asetnsamples=n=2000:p=0" -c:a pcm_s16le -fflags +bitexact two-notes.mka
ffmpeg -f lavfi -i "aevalsrc='0.2*sin(2*PI*if(lt(t,0.25),440,880)*t)':s=8000:n=400:d=0.5" -af "asetnsamples=n=2000:p=0" -c:a pcm_s16le -fflags +bitexact no-gap.mka
ffmpeg -f lavfi -i sine=f=440:r=48000:d=1 -c:a libopus tone.ogg
ffmpeg -f lavfi -i sine=f=880:r=48000:d=0.5 -c:a libopus high.ogg
ffmpeg -f lavfi -i sine=f=440:r=48000:d=0.9935 -c:a libopus tone.webm
ffmpeg -f lavfi -i sine=f=440:r=48000:d=1 -c:a libopus opus.webm
ffmpeg -f lavfi -i sine=f=440:r=44100:d=1 -c:a libmp3lame tone.mp3
ffmpeg -f lavfi -i sine=f=440:r=8000:d=1 -c:a pcm_s16le -fflags +bitexact tone.wav
ffmpeg -f lavfi -i sine=f=440:r=8000:d=1 -t 0 -c:a pcm_s16le -fflags +bitexact empty.wav
```

</details>

## Cover art

Mediabunny’s `Conversion` copied the Chrome AAC recording to fragmented MP4 twice. One copy includes a 99,678-byte JPEG cover in `tags.images`. FFmpeg extracted the same 62 audio packets from both files and the original.
