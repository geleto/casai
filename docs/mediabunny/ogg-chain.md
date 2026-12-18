# How can I detect a second recording in an Ogg upload?

Two recordings contain **51 and 26 packets**. When joined end to end, `EncodedPacketSink` returns only the first recording’s packets. That leaves the second recording out of the transcript.

Open [ogg-chain.html](examples/ogg-chain.html) and select [tone.ogg](fixtures/tone.ogg) and [high.ogg](fixtures/high.ogg) together.

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
