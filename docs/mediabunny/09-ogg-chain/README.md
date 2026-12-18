# How can I detect a second recording in a chained Ogg file?

I’m converting uploaded recordings to text. When an Ogg file contains two recordings joined end to end, I only get the first one, even after reading every track from `getAudioTracks()`. There’s no error to tell me the transcript is incomplete.

Is there a way to detect a second recording so I can warn the user, even if decoding it isn’t supported?

### How to reproduce

Unzip `ogg-chain.zip`, open `ogg-chain.html` in Firefox and select `tone.ogg` and `high.ogg` together. The page joins the two complete files with `new Blob([a, b])` and counts packets with `EncodedPacketSink` in both orders.

| Recording order | Firefox decodes | Packets across all audio tracks |
| --- | ---: | ---: |
| Low note alone | 1 s | 51 |
| High note alone | 0.5 s | 26 |
| Low then high | 1.5 s | **51** |
| High then low | 1.5 s | **26** |

The files have distinct stream serial numbers, as required for [Ogg chaining](https://datatracker.ietf.org/doc/html/rfc3533#section-4). The [reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/ogg/ogg-demuxer.ts#L88-L94) handles only the initial group of streams.

_Mediabunny 1.66.8 · Firefox 151 on Windows 11 · Written and tested with the help of an AI assistant._
