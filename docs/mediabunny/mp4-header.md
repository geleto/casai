# Cover art prevents reading the first packet of a fragmented MP4

With a **64 KiB** cache, `ReadableStreamSource` finds the audio track but throws “already-evicted part of the cache” on the first packet. With **128 KiB**, it returns 342 bytes.

Open [mp4-header.html](examples/mp4-header.html) and choose [with-cover.mp4](fixtures/with-cover.mp4). [The same audio without cover art](fixtures/without-cover.mp4) works at both sizes.

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
