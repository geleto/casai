# Reading the first MP4 packet rewinds a sequential upload to byte zero

In an upload test for transcription, Mediabunny read a 100 KB header with cover art, then requested byte zero again. With a **64 KiB** cache that read fails. **128 KiB** works.

Unzip, open `mp4-header.html` and choose `with-cover.mp4`. With `without-cover.mp4`, both reads return the same 342-byte packet.

Could the reader continue past the header it already parsed?

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
