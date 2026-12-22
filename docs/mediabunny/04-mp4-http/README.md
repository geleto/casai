# UrlSource reads the whole fragmented MP4 when HTTP 200 includes Content-Length

I’m transcribing audio as a fragmented MP4 downloads. The server ignores range requests and returns HTTP 200. With `Content-Length`, **`getPrimaryAudioTrack()` waits for the entire file**, even though the header and first audio packet fit in the first 4 KiB.

On a 71.5 MB test file, `getFirstPacket()` then failed with the default cache because the start had been evicted.

### How to reproduce

Unzip `mp4-http.zip` and run `node mp4-http.mjs`. A local server sends the same Chrome recording in two chunks. The warning about range requests is expected.

| HTTP 200 response | Bytes read to find the track | First packet, default cache | First packet, 8 KiB cache |
| --- | ---: | --- | --- |
| Without `Content-Length` | 4,096 | 342 bytes | 342 bytes |
| With `Content-Length` | **23,335** | 342 bytes | **Cache miss** |

### What triggers the download

The first packet starts at byte 839. When [the size is known](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/isobmff/isobmff-demuxer.ts#L466-L468), the [MP4 reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/isobmff/isobmff-demuxer.ts#L502-L508) requests bytes 23,331–23,334 to look for an optional index (`mfra`). The server has to send the entire file to reach those four bytes. This recording has no `mfra`.

Could the reader skip that lookup on [sequential responses](https://github.com/Vanilagy/mediabunny/issues/457#issuecomment-5204396712)? Doing just that locally returned the same first packet after 4 KiB in all four cases.

_Mediabunny 1.66.8 · Node 24 on Windows 11 · Written and tested with the help of an AI assistant._
