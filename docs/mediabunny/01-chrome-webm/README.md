# getFirstPacket() waits for a short Chrome WebM recording to end

I’m building a feature that converts speech to text while the user is still speaking. I use Chrome’s `MediaRecorder` to record WebM audio and feed the chunks into Mediabunny through `ReadableStreamSource`.

The problem is that even though Chrome delivers audio every second, `getFirstPacket()` can wait until recording stops. This prevents me from processing the audio in real time.

### How to reproduce

Unzip [chrome-webm.zip](https://github.com/user-attachments/files/36548329/chrome-webm.zip), open `chrome-webm.html` in desktop Chrome and click **Record tone**.

The example records a three-second tone without using a microphone. It reads the same audio in two ways.

- **BlobSource** reads the first chunk in isolation and returns the first audio packet after **1 second**.
- **ReadableStreamSource** receives that same chunk at the same time, but only returns the first packet after **3 seconds**, when recording stops and the stream closes.

Both packets are byte-for-byte identical. I would expect the streaming reader to return the packet as soon as enough data is available.

### Possible cause

The [WebM reader](https://github.com/Vanilagy/mediabunny/blob/4a470008c6ec73c0ae614d7446e84374f78770ac/src/matroska/matroska-demuxer.ts#L721-L737) waits for the entire cluster before returning any packets. A local modification that reads complete Opus blocks as they arrive returned the identical packet after 1 second.

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
