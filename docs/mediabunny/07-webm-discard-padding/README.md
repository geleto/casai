# Conversion drops existing DiscardPadding when copying WebM Opus

I copy WebM recordings for speech recognition without re-encoding the audio. I expected the copy to have the same duration as the original. With the attached one-second tone, **Firefox decodes 13.5 ms of extra audio at the end of the copy**.

### How to reproduce

Unzip `webm-discard-padding.zip`, open `webm-discard-padding.html` in desktop Firefox and choose `opus.webm`. The page runs `Conversion` with `copy: { mode: 'forced' }` and decodes both files using `decodeAudioData()` at 48 kHz.

- The original decodes to **48,000 frames**.
- The copy decodes to **48,648 frames**. The first 48,000 match the original exactly.

All 51 Opus packet payloads are identical. The original has a `DiscardPadding` value of 13,500,000 ns telling the player to skip the final 648 frames. The copy loses that instruction.

I saw the [discussion about end trimming in #447](https://github.com/Vanilagy/mediabunny/issues/447#issuecomment-6473974590). In this case the source already specifies the exact trim. Could `Conversion` preserve it when copying the packets?

_Mediabunny 1.66.8 · Firefox 151 and FFmpeg 8.1 on Windows 11 · Written and tested with the help of an AI assistant._
