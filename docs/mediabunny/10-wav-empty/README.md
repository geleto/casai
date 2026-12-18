# How to check for an empty WAV before copying it

**Local check only.** The public API already provides the check we need.

A recording stopped before any samples arrive can still have a valid WAV header. For these files, check for a first packet before calling `copy.execute()`.

```js
const track = await input.getPrimaryAudioTrack();
const empty = !track || (await new EncodedPacketSink(track).getFirstPacket()) === null;
```

[`getFirstPacket()`](https://mediabunny.dev/api/EncodedPacketSink#getfirstpacket) returns `null` for a track with no packets. [`Conversion.isValid`](https://mediabunny.dev/api/Conversion#isvalid) checks the conversion configuration. It can be `true` for both files below.

### Try it

Unzip `wav-empty.zip`, open `wav-empty.html` in Chrome and choose each WAV file. The example deliberately attempts both copies so you can see what the check prevents.

| File | First packet | Forced copy |
| --- | --- | --- |
| `empty.wav` | `null` | Fails with “Cannot finalize an empty WAVE file” |
| `tone.wav` | 4,096 bytes | Succeeds |

_Mediabunny 1.66.8 · Chrome 158 on Windows 11 · Written and tested with the help of an AI assistant._
