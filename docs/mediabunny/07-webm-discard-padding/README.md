# Conversion drops DiscardPadding when copying WebM Opus

When I copy a one-second WebM recording without re-encoding it, **Firefox decodes 13.5 ms of extra audio at the end**. Here’s a small example for the [end-trimming work](https://github.com/Vanilagy/mediabunny/issues/447#issuecomment-6473974590).

Unzip `webm-discard-padding.zip`, open `webm-discard-padding.html` in Firefox and choose `opus.webm`. The page runs `Conversion` with `copy: { mode: 'forced' }` and decodes both files using `decodeAudioData()` at 48 kHz.

- The original decodes to **48,000 frames**.
- The copy decodes to **48,648 frames**. The first 48,000 match the original exactly.

All 51 Opus packets match. The original’s `DiscardPadding` tells the player to drop 648 frames from the last packet. The copy omits that instruction. FFmpeg also skips 24 extra frames at the start, which partly masks the change in length.

_Mediabunny 1.66.8 · Firefox 151 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
