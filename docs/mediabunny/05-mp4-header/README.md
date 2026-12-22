# getFirstPacket() rereads byte zero and fails on a streamed MP4 with large cover art

I use `ReadableStreamSource` to transcribe fragmented MP4 uploads with a 256 KiB cache. A 444 KB cover image caused **`getFirstPacket()` to fail even though the first packet was still cached**. `getPrimaryAudioTrack()` had succeeded.

### How to reproduce

Unzip `mp4-header.zip`, open `mp4-header.html` in Chrome and choose `with-cover.mp4`, then `without-cover.mp4`. This smaller example streams the same 62 AAC packets in 16 KiB chunks, without HTTP or seeking.

| First packet | 64 KiB cache | 128 KiB cache |
| --- | --- | --- |
| With 100 KB cover | **Cache miss** | 342 bytes |
| Without cover | 342 bytes | 342 bytes |

### Which bytes are missing?

With the cover, track discovery has already read 114,688 bytes. The first audio packet starts at byte 100,915. I could still read it from the cache after the error.

The [fragment scan](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/isobmff/isobmff-demuxer.ts#L3842-L3852) starts at zero when it has no fragment offset yet. Its [first request](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/isobmff/isobmff-demuxer.ts#L3883-L3886) is for bytes 0–15, which have been evicted. Starting the scan at byte 100,369, just after `moov`, let me read all 62 packets with 64 KiB.

I checked both fragment indexes for the [stale offsets in #730](https://github.com/Vanilagy/mediabunny/issues/730). All entries point to valid `moof` boxes.

_Mediabunny 1.66.8 · Chrome 158 on Windows 11 · Written and tested with the help of an AI assistant._
