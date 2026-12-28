import { BufferSource, EncodedPacketSink, Input, WEBM } from 'mediabunny';

export async function firstPacket(bytes: Uint8Array) {
  const input = new Input({ source: new BufferSource(bytes), formats: [WEBM] });
  try {
    const track = await input.getPrimaryAudioTrack();
    return track && await new EncodedPacketSink(track).getFirstPacket();
  } finally {
    input.dispose();
  }
}
