# Example inputs

The [live WebM example](01-chrome-webm/chrome-webm.html) records its own tone in desktop Chrome. The [paused AAC](02-audio-pause/paused.mp4) and [HTTP test](04-mp4-http/chrome.mp4) use original Chrome recordings.

## Two notes

FFmpeg wrote [two 250 ms notes](02-audio-pause/two-notes.mka) and a [continuous version](02-audio-pause/no-gap.mka). The first file leaves a 100 ms gap in the timestamps. The [short-block version](02-audio-pause/short-blocks.mka) keeps the 100 ms gap and divides each note into five 50 ms blocks. All three tracks contain the same 4,000 PCM samples at 8 kHz. Run `ffmpeg -i two-notes.mka -af ashowinfo -f null -` to see two blocks of 2,000 samples with start times of 0 and 0.35 s. Repeat with `no-gap.mka` for 0 and 0.25 s.

## Opus timing

The [start-delay test](03-webm-codec-delay/tone.webm) uses 47,688 samples. With the encoder's 312 samples of delay, that fills 50 Opus packets exactly. There is no end padding. The [end-trim test](07-webm-discard-padding/opus.webm) uses a full second and does have end padding.

For the [Ogg](06-ogg-opus-end/untrimmed.ogg) and [WebM](07-webm-discard-padding/untrimmed.webm) controls, `apad=pad_len=648` appends 13.5 ms of silence before encoding. The two files in each pair have 51 identical packet payloads. In the shorter Ogg, the last granule is 48,312 instead of 48,960. In the shorter WebM, the last block carries 13,500,000 ns of `DiscardPadding`. FFmpeg decodes 48,000 frames from each shorter file and 48,648 from each control.

<details>
<summary>Generate the tones with FFmpeg 8.1</summary>

```sh
ffmpeg -f lavfi -i "aevalsrc='0.2*sin(2*PI*if(lt(t,0.25),440,880)*t)':s=8000:n=400:d=0.6" -af "aselect='not(between(n,5,6))',asetnsamples=n=2000:p=0" -c:a pcm_s16le -fflags +bitexact two-notes.mka
ffmpeg -i two-notes.mka -af asetnsamples=n=400:p=0 -c:a pcm_s16le -fflags +bitexact short-blocks.mka
ffmpeg -f lavfi -i "aevalsrc='0.2*sin(2*PI*if(lt(t,0.25),440,880)*t)':s=8000:n=400:d=0.5" -af "asetnsamples=n=2000:p=0" -c:a pcm_s16le -fflags +bitexact no-gap.mka
ffmpeg -f lavfi -i sine=f=440:r=48000:d=1 -c:a libopus tone.ogg
ffmpeg -f lavfi -i sine=f=440:r=48000:d=1 -af apad=pad_len=648 -c:a libopus untrimmed.ogg
ffmpeg -f lavfi -i sine=f=880:r=48000:d=0.5 -c:a libopus high.ogg
ffmpeg -f lavfi -i sine=f=440:r=48000:d=0.9935 -c:a libopus tone.webm
ffmpeg -f lavfi -i sine=f=440:r=48000:d=1 -c:a libopus opus.webm
ffmpeg -f lavfi -i sine=f=440:r=48000:d=1 -af apad=pad_len=648 -c:a libopus untrimmed.webm
ffmpeg -f lavfi -i sine=f=440:r=44100:d=1 -c:a libmp3lame tone.mp3
ffmpeg -f lavfi -i sine=f=440:r=8000:d=1 -c:a pcm_s16le -fflags +bitexact tone.wav
ffmpeg -f lavfi -i sine=f=440:r=8000:d=1 -t 0 -c:a pcm_s16le -fflags +bitexact empty.wav
```

</details>

## Ogg and MP3

Generate [the low note](09-ogg-chain/tone.ogg) and [the high note](09-ogg-chain/high.ogg) separately so they have distinct Ogg stream serial numbers. The low note is also the [one-second end-trim example](06-ogg-opus-end/tone.ogg). FFmpeg can assign new serial numbers each time.

For [tone.mp3](08-mp3-padding/tone.mp3), run `ffmpeg -loglevel debug -i tone.mp3 -f null -` with the file on disk. The decoder skips 1,105 frames at the start and discards 875 at the end. Piping the MP3 into FFmpeg can change how it handles the end padding.

## Longer HTTP check

The [HTTP example](04-mp4-http/mp4-http.mjs) uses the 23,335-byte Chrome file. To repeat the default-cache test with a larger file, run this in the extracted folder and change `./chrome.mp4` to `./long.mp4` in the script. Use `16384` for both chunk boundaries instead of `4096` to match the longer run.

```sh
ffmpeg -stream_loop 3249 -i chrome.mp4 -c:a copy -movflags empty_moov+frag_keyframe+default_base_moof+skip_trailer -frag_duration 1000000 -f mp4 long.mp4
```

## Cover art

Mediabunny’s `Conversion` copied the Chrome AAC recording to fragmented MP4 twice. One copy includes a 99,678-byte JPEG cover in `tags.images`. FFmpeg extracted the same 62 audio packets from both files and the original.
