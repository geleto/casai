# MP3 end padding — follow [#463](https://github.com/Vanilagy/mediabunny/issues/463)

**No new issue or comment needed.** The thread already has [three sample MP3s and the trimming calculation](https://github.com/Vanilagy/mediabunny/issues/463#issuecomment-5586850341). [The maintainer confirmed](https://github.com/Vanilagy/mediabunny/issues/463#issuecomment-6502281997) that the start delay was addressed and the end padding remains.

### Check a future fix

Open [mp3-padding.html](mp3-padding.html) in Chrome and choose `tone.mp3`. The ZIP bundles 1.66.8 for offline use. To test another version, replace `1.66.8` throughout a copy of the HTML from the repository, which loads the library from jsDelivr.

- Chrome’s `decodeAudioData()` returns **44,100 frames** at 44.1 kHz, exactly one second.
- In 1.66.8 the last decoded sample from `AudioSampleSink.samples()` ends at **1.01984 s**, equivalent to frame 44,975. FFmpeg discards the final 875 frames.

The [MP3 reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/mp3/mp3-demuxer.ts#L206-L215) handles the start delay. In this example the first sample starts at frame −1,105. Adding 46,080 decoded frames gives 44,975. After end trimming, the last sample’s timestamp plus its duration should be **1.00000 s**. [`computeDuration()`](https://mediabunny.dev/api/InputTrack#computeduration) reports the end of the last encoded packet, which may still include padding.

_Mediabunny 1.66.8 · Chrome 158 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
