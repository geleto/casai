# A complete server-sent event ending in two carriage returns waits for another write

I consume incremental JSON over a connection the server keeps open. With CR line endings, **the first event is withheld until more bytes arrive**. A server waiting for a client acknowledgement can stall.

### How to reproduce

Unzip `sse-carriage-return.zip`. Run `npm ci --ignore-scripts` and `npm test`. The script sends one complete event to `parseJsonEventStream`, waits 300 ms, then sends a comment and closes the source.

| First write | Value available before the comment | Eventual value |
| --- | --- | ---: |
| `data: 1\n\n` | Yes | 1 |
| `data: 1\r\n\r\n` | Yes | 1 |
| `data: 1\r\r` | **No** | 1 |

### Expected behavior

The [event-stream grammar](https://html.spec.whatwg.org/multipage/server-sent-events.html#parsing-an-event-stream) accepts CR, LF and CRLF line endings. The second CR completes the blank line. A later LF can be consumed as part of the same ending without emitting a second event.

The SDK utility delegates framing to `eventsource-parser/stream`. The direct `createParser` control gives the same result on 3.1.1 and 3.1.2. In a disposable installation, both controls passed with 4.1.4. The SDK utility currently declares `^3.1.1`. An LF or CRLF separator works when the sender controls the stream.

_@ai-sdk/provider-utils 5.0.99 · eventsource-parser 3.1.1 · Node 24.14.1 on Windows 11 · Written and tested with the help of an AI assistant._
