# getFirstPacket() fails on a streamed MP4 when the cover art exceeds the cache

I use a 256 KiB cache to keep memory use down while transcribing fragmented MP4 uploads. With a 444 KB cover image, `getPrimaryAudioTrack()` finds the track but **`getFirstPacket()` tries to read the start of the file again**. The stream can’t replay those bytes.

### How to reproduce

Unzip `mp4-header.zip` and open `mp4-header.html` in desktop Chrome. Choose `with-cover.mp4`, then `without-cover.mp4`. The page feeds `ReadableStreamSource` 16 KiB at a time.

The example uses smaller files and caches. I used `Conversion` to create two files with the same 62 AAC packets, one with a 100 KB JPEG. No HTTP server is involved.

| First audio packet | 64 KiB cache | 128 KiB cache |
| --- | --- | --- |
| Without cover | 342 bytes | 342 bytes |
| With cover | **Cache miss** | 342 bytes |

### Possible cause

The [fragment scan](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/isobmff/isobmff-demuxer.ts#L3842-L3853) requests bytes 0–15 after reading the 100,369-byte header. Continuing from the end of that header in a local build let me read all 62 packets with the smaller cache.

I checked the [stale index case in #730](https://github.com/Vanilagy/mediabunny/issues/730). Both files here have valid fragment offsets.

_Mediabunny 1.66.8 · Chrome 158 on Windows 11 · Written and tested with the help of an AI assistant._
