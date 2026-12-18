# getFirstPacket() waits until Chrome stops recording

`BlobSource` reads the first WebM packet from Chrome’s first chunk at **1 s**. `ReadableStreamSource` returns the same packet only after `stop()` at **3 s**, too late for live captions.

Open [chrome-webm.html](examples/chrome-webm.html) in desktop Chrome and click **Record tone**. No microphone needed.

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
