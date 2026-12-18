# Adding Content-Length breaks the first MP4 packet read

A server streams the same recording twice without range support. `UrlSource` returns the **342-byte first packet** without a length. With the correct `Content-Length`, the packet has already been evicted.

Run [`node mp4-http.mjs`](examples/mp4-http.mjs). Compare `/unsized` and `/sized` after the range warning. Both use an 8 KiB cache.

_Mediabunny 1.66.8 · Node 24 on Windows · Written and tested by an AI assistant._
