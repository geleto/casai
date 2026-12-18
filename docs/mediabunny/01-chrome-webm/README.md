# getFirstPacket() waits for a short Chrome WebM recording to end

Casai got no audio for live transcription until recording stopped. At **1 s**, `BlobSource` reads the first packet. `ReadableStreamSource` receives the same chunk at **1 s** but returns that packet at **3 s**.

Unzip, open `chrome-webm.html` in desktop Chrome and click **Record tone**. No microphone needed.

The [reader waits for the cluster to end](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-demuxer.ts#L721-L737). A local change to return complete Opus blocks as they arrived produced the identical packet at **1 s**.

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
