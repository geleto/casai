# getAudioTracks() exposes only the first recording in a chained Ogg file

**Local check only.** Casai detects chained recordings and rejects the file before sending a WAV. There’s no outstanding support question.

**Verified in 1.66.8.** There’s no public flag for a second recording. The reader [lists only the initial group of streams](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/ogg/ogg-demuxer.ts#L88-L94) and [stops at the end of the selected stream](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/ogg/ogg-demuxer.ts#L364-L374). Reading every returned track can silently omit the rest of the recording.

To detect [Ogg chaining](https://datatracker.ietf.org/doc/html/rfc3533#section-4), check for a new beginning-of-stream page after the first group ends. A second track in the initial group is valid simultaneous audio. The [public input options](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/input-format.ts#L710-L715) have no such check.

### How to reproduce

Unzip `ogg-chain.zip`, open `ogg-chain.html` in Firefox and select `tone.ogg` and `high.ogg` together. The page joins the two complete files with `new Blob([a, b])` and counts packets with `EncodedPacketSink` in both orders.

| Recording order | Firefox decodes | Packets across all audio tracks |
| --- | ---: | ---: |
| Low note alone | 1 s | 51 |
| High note alone | 0.5 s | 26 |
| Low then high | 1.5 s | **51** |
| High then low | 1.5 s | **26** |

The files have distinct stream serial numbers. In both orders the track count, packet count and `computeDuration()` match the first recording alone.

_Mediabunny 1.66.8 · Firefox 151 on Windows 11 · Written and tested with the help of an AI assistant._
