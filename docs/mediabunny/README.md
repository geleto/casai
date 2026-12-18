# Mediabunny 1.66.8 reports

Use the first line of each `README.md` as the GitHub title, without the `#`. Paste the rest into the issue and attach **only the ZIP from that folder**. Unzip to run offline.

| Priority | Report | What to check | Attachment |
| --- | --- | --- | --- |
| 01 | [Live WebM](01-chrome-webm/README.md) | The first packet arrives only when Chrome stops recording. | [chrome-webm.zip](01-chrome-webm/chrome-webm.zip) |
| 02 | [Missing pause](02-audio-pause/README.md) | Play the two notes. The AAC recording is a second example for the same issue. | [audio-pause.zip](02-audio-pause/audio-pause.zip) |
| 03 | [WebM start delay](03-webm-codec-delay/README.md) | A forced copy drops the first 24 samples. Requires Node and FFmpeg. | [webm-codec-delay.zip](03-webm-codec-delay/webm-codec-delay.zip) |

The [separate AAC decoder report](../chromium/01-aac-timestamps/README.md) was filed as [Chromium #598288626](https://issues.chromium.org/issues/598288626). Report 02 covers the timing error that remains when the decoder returns the correct timestamp.

## Hold these

- [04 MP4 over HTTP](04-mp4-http/README.md) and [05 MP4 cover art](05-mp4-header/README.md) reproduce cache errors in isolated tests. Check for a matching Casai failure before filing.
- [06 Ogg Opus](06-ogg-opus-end/README.md), [07 WebM Opus](07-webm-discard-padding/README.md) and [08 MP3](08-mp3-padding/README.md) concern known end padding. Keep them in the existing discussions.
- [09 Chained Ogg](09-ogg-chain/README.md) and [10 Empty WAV](10-wav-empty/README.md) are support questions.

The [contribution guidelines](https://github.com/Vanilagy/mediabunny/blob/main/CONTRIBUTING.md) require AI disclosure in reports and replies. Keep the disclosure when using these drafts.

[Input files](inputs.md) · [Test results](../phase6-implementation.md#mediabunny-upstream-recheck)
