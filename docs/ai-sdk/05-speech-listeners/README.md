# Each settled streaming speech request leaves an abort listener on the session signal

I pass the same application signal to successive `experimental_streamSpeech` calls so leaving a conversation can stop any active reply. **After twelve settled requests, twelve abort listeners remain.**

### How to reproduce

Unzip `speech-listeners.zip`. Run `npm ci --ignore-scripts` and `npm test` on Node. The mock succeeds twice and fails once per group of three. Each request finishes before the next begins.

After each request the example drains `fullStream`, waits for `usage` to settle and waits one more event-loop turn. `getEventListeners(signal, "abort").length` increases from 1 to 12, including after the four provider failures.

### Expected behavior

An active request should receive an application abort. Both success and failure should remove its listener as soon as the request settles, even when the session stays open.

_AI SDK 7.1.21 · Node 24.14.1 on Windows 11 · Written and tested with the help of an AI assistant._
