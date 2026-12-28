# A late realtime tool result requests another response after the user interrupts

A realtime assistant starts a lookup, finishes generating its reply and waits for the tool. The user starts speaking again. When the lookup resolves, **the session sends a new `response-create` for the old turn**. This also happens when a reply to the new question has already started.

### How to reproduce

Unzip `interrupted-tool.zip`. Run `npm ci --ignore-scripts` and `npm test` with Chrome installed. For Firefox, run `npx playwright install firefox` once and then `npm test -- --firefox`. This uses `Experimental_AbstractRealtimeSession` with a local WebSocket double. Capture is disabled. No microphone, API key or remote server is needed.

| State when the tool finishes | Function outputs sent | Expected `response-create` | Actual |
| --- | ---: | ---: | ---: |
| Same turn | 1 | 1 | 1 |
| New speech started | 1 | 0 | **1** |
| Next reply already underway | 1 | 0 | **1** |

Each run waits until the session has observed the relevant server event before releasing the tool. A later `input-audio-clear` confirms that earlier queued commands have been delivered.

### Expected behavior

Keep the completed tool output associated with its original call ID. Request a follow-up only if the originating turn is still current. The user should not have to discard a valid tool result to avoid starting an obsolete response.

_AI SDK 7.1.21 · Chrome 159 and Firefox 151 on Windows 11 · Written and tested with the help of an AI assistant._
