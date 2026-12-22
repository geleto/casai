# Conversion drops DiscardPadding when copying WebM Opus without re-encoding

I copy WebM recordings for speech recognition with `copy: { mode: 'forced' }`. **Firefox plays 13.5 ms of extra audio at the end of the copy.** The source already specifies exactly how much to trim.

### How to reproduce

Unzip `webm-discard-padding.zip`, open `webm-discard-padding.html` in Firefox and select both WebM files together. The page copies each file with `Conversion` and decodes the original and copy with `decodeAudioData()` at 48 kHz.

| File | Original | Copy |
| --- | ---: | ---: |
| `opus.webm` | 48,000 frames | **48,648 frames** |
| `untrimmed.webm` | 48,648 frames | 48,648 frames |

All four files have identical Opus packet payloads. The first 48,000 decoded frames of `opus.webm` and its copy match exactly.

### What changes in the copy

The last block of `opus.webm` has a 7 ms `BlockDuration` and [`DiscardPadding`](https://www.rfc-editor.org/rfc/rfc9559.html#section-5.1.3.5.7) of 13,500,000 ns (648 frames). The copy keeps `BlockDuration` but drops `DiscardPadding`. The [reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-demuxer.ts#L2706-L2725) passes no trim value to the packet and the [writer](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-muxer.ts#L1429-L1449) emits none.

I saw the [discussion about end trimming](https://github.com/Vanilagy/mediabunny/issues/447#issuecomment-6473974590). Could a packet copy preserve the existing value?

_Mediabunny 1.66.8 · Firefox 151 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
