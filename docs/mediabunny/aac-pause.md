# AudioSampleSink shifts AAC audio 8 ms early after a pause

In a paused Chrome recording, the file and Firefox’s `AudioDecoder` place the next block at **669.31 ms**. `AudioSampleSink` places it at **661.33 ms**.

Open [aac-pause.html](examples/aac-pause.html) in Firefox and choose [the recording](../../tests/fixtures/review-chrome-aac-recorder-pause.mp4). Use Firefox because Chrome’s decoder already shifts the timestamp.

_Mediabunny 1.66.8 · Firefox 151 on Windows · Written and tested by an AI assistant._
