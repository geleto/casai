# AudioDecoder changes the start of an AAC recording on Windows

When I decode a Chrome recording of a generated tone in Firefox on Windows, the waveform differs near the start. I can reproduce the difference with one **342-byte AAC-LC packet** passed directly to WebCodecs. There is no container, demuxer, audio player or JavaScript library.

## Steps to reproduce

1. Extract the attached `first-block.zip` and open `first-block.html` in Firefox on Windows.
2. In the file picker, select both `first.aac` and `reference.s16le`.
3. Compare the result in Chrome or Edge on the same machine.

The page uses the original two-byte AudioSpecificConfig (`11 90`), removes the seven-byte ADTS header and sends the packet to `AudioDecoder` at timestamp zero. I read both channels as planar floats, average them and round to signed PCM16. Each decoder returned 1,024 stereo frames at 48 kHz.

## Expected result

The first 1,024 frames should closely match the reference, as the next block does. A difference of one or two PCM16 units would be consistent with the other comparisons.

## Actual result

**Firefox differs by 8,503 PCM16 units at sample 488.** All decoders returned 1,024 frames for the same input timestamp. Sample numbers start at zero.

| Decoder | Mono sample 488 | Largest absolute difference from FFmpeg | Samples differing by more than 16 |
| --- | ---: | ---: | ---: |
| Firefox 162.0.2, Nightly 164.0a1 and Playwright Firefox 151 | −7,657 | 8,503 | 123 |
| Chrome 159, Canary 162.0.8244.0, Edge 159 and Chromium 149 | −16,160 | 0 | 0 |

All differences above 16 units fall between samples 448 and 572. I see the same result when I decode four consecutive packets. The next block differs by at most one unit. A second Chrome recording showed a peak difference of 1,006. Two Safari recordings matched in the same raw packet test.

## Related reports

[Chromium 598288626](https://issues.chromium.org/issues/598288626) concerns a timestamp gap after pausing and resuming. [Mozilla 2032263](https://bugzilla.mozilla.org/show_bug.cgi?id=2032263) concerns the priming metadata of an M4A file passed to `decodeAudioData()`. Here the input is one AAC packet with no container or gap. Every decoder returns the same number of frames.

With the exact `paused.mp4` from the Chromium example, all three Firefox builds placed the first packet after the pause at the correct 669.31 ms. Chrome and Edge decoded it at 661.33 ms. On the **first** packet of that same file, Firefox differed from FFmpeg by 1,006 units and Chrome and Edge matched. The two failures occur in different packets and affect different properties.

## Additional control

Changing the first timestamp, supplying a duration and feeding ADTS instead of the two configuration bytes left the error in place. In a four-packet control on Firefox 162.0.2, I sent one silent AAC-LC block before the original packets. I checked its timestamp, both channels and its 1,024 frames and removed only that extra block.

| Leading bytes in hex | Largest difference on the first recording | Second Chrome recording |
| --- | ---: | ---: |
| None | 8,503 | 1,006 |
| `21 00 03 40 68 1c` | 8,503 | 1,006 |
| `21 20 03 40 68 1c` | 1 | 0 |

The recordings both start with `21 7a`. The silent blocks differ in the window sequence. The second one also changed the expected waveform on other AAC streams, including when decoded with FFmpeg. This is a way to isolate the first-block behavior. It would be unsafe to prepend the same block to arbitrary recordings.

## Reference

The ZIP contains the page, a 349-byte ADTS file (7 header bytes and 342 payload bytes) and a 2,048-byte little-endian PCM16 reference. FFmpeg 9.0.2 produced the same reference from the single packet and from the first 1,024 samples of the original MP4. To regenerate it, run the following command in the extracted directory.

```sh
ffmpeg -f aac -i first.aac -map 0:a:0 -af "pan=mono|c0=0.5*c0+0.5*c1" -f s16le check.s16le
```

Is the difference at the start expected for this decoder? The 16-unit threshold above is the comparison used in our tests.

_Windows 11 x64 build 26300 · Firefox 162.0.2 (build 20261218144139) and 164.0a1 (build 20261228092813) · Written and tested with help from an AI assistant._
