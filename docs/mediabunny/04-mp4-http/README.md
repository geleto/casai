# UrlSource reads the whole fragmented MP4 before returning audio when HTTP 200 includes Content-Length

I’m converting speech to text as a fragmented MP4 downloads from a server that ignores range requests. When the server includes `Content-Length`, `getPrimaryAudioTrack()` waits for the entire file. **If the start has already been evicted from the cache, `getFirstPacket()` fails.**

With the default cache and no length header, I got the first packet after downloading 16 KiB of a 71.5 MB file. Adding the header made me download all 71.5 MB and left me with no audio.

### How to reproduce

Unzip `mp4-http.zip` and run `node mp4-http.mjs`. A local server sends the same short Chrome recording (`chrome.mp4`) with and without the length header. Both responses are HTTP 200. The range warning is expected. The smaller cache reproduces the failure with a 23 KB file.

| Content-Length | Bytes read to find the track | First packet, default cache | First packet, 8 KiB cache |
| --- | ---: | --- | --- |
| Omitted | 4,096 | 342 bytes | 342 bytes |
| 23,335 | **23,335** | 342 bytes | **Cache miss** |

### Possible cause

I expected [sequential reading](https://github.com/Vanilagy/mediabunny/issues/457#issuecomment-5204396712) to work either way. The file has its header at the start and no trailing index (`mfra`). When the size is known, the [MP4 reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/isobmff/isobmff-demuxer.ts#L502-L508) checks the last four bytes for that index. Skipping the check on sequential responses returned the same first packet after 4 KiB in a local build.

_Mediabunny 1.66.8 · Node 24 on Windows 11 · Written and tested with the help of an AI assistant._
