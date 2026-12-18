# Mediabunny 1.66.8 reports

**Start with [Chrome WebM](chrome-webm.md).** Open [the example](examples/chrome-webm.html) in desktop Chrome and click **Record tone**. The first packet is readable at 1 s but the stream waits until 3 s.

## Other findings

| Example | What to check |
| --- | --- |
| [PCM pause](pcm-pause.md) | Seeking and reading from the start disagree by 100 ms. |
| [MP4 over HTTP](mp4-http.md) | Adding `Content-Length` prevents the first read. |
| [MP4 cover art](mp4-header.md) | Removing the cover restores the first packet read. |
| [AAC pause in Firefox](aac-pause.md) | The sink moves the resumed audio 8 ms early. |

## Questions and existing discussions

- Ask about [empty WAV copies](wav-empty.md) and [detecting a second Ogg recording](ogg-chain.md).
- Keep [Ogg Opus](ogg-opus-end.md), [WebM Opus](webm-discard-padding.md) and [MP3](mp3-padding.md) with their existing end-trimming discussions.

Extract each ZIP before opening the example. The ZIPs run offline. The source here uses the project’s installed dependencies. Only the HTTP example needs Node.

[Input files](fixtures/README.md) · [Verification and internal diagnostics](../phase6-implementation.md#mediabunny-upstream-recheck) · [Contribution guidelines](https://github.com/Vanilagy/mediabunny/blob/main/CONTRIBUTING.md)
