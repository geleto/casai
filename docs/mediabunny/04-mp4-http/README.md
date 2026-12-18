# UrlSource reads the end of a non-seekable MP4 before the first packet

In a transcription test, adding the correct `Content-Length` made `UrlSource` read the last four bytes during track discovery. The server ignores range requests, so this evicts the start of the recording.

Unzip and run `node mp4-http.mjs`. Both URLs serve `chrome.mp4` with an 8 KiB cache. After the range warning, `/unsized` returns **342 bytes** and `/sized` fails.

Could the reader skip the [index lookup](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/isobmff/isobmff-demuxer.ts#L502-L508) on sequential responses?

_Mediabunny 1.66.8 · Node 24 on Windows · Written and tested by an AI assistant._
