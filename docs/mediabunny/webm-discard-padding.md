# Copying a WebM Opus track adds 13.5 ms of audio

Firefox decodes **48,000 frames** from a one-second WebM and **48,648** after a forced copy. Both readings use the same decoder at 48 kHz.

Open [webm-discard-padding.html](examples/webm-discard-padding.html) in Firefox and choose [opus.webm](fixtures/opus.webm). Related to [#447](https://github.com/Vanilagy/mediabunny/issues/447#issuecomment-6473974590).

_Mediabunny 1.66.8 · Firefox 151 on Windows · Written and tested by an AI assistant._
