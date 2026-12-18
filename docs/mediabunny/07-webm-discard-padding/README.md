# Firefox decodes 648 extra frames after a WebM Opus copy

While testing packet copies for transcription, Firefox decoded **48,000 frames** from a one-second WebM and **48,648** after a forced copy.

Unzip, open `webm-discard-padding.html` in Firefox and choose `opus.webm`.

FFmpeg confirms the copy lost the instruction to discard the final 648 frames. It also skips 24 more frames at the start, which is a separate issue. Related to [#447](https://github.com/Vanilagy/mediabunny/issues/447#issuecomment-6473974590).

_Mediabunny 1.66.8 · Firefox 151 on Windows · Written and tested by an AI assistant._
