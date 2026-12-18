# How can I detect a second recording in a chained Ogg file?

In a test for incomplete transcripts, `EncodedPacketSink` returned only the first recording’s packets from two Ogg recordings joined end to end.

Unzip, open `ogg-chain.html` and select `tone.ogg` and `high.ogg` together. They contain **51 and 26 packets**. The joined count matches whichever file came first.

_Mediabunny 1.66.8 · Chrome 158 on Windows · Written and tested by an AI assistant._
