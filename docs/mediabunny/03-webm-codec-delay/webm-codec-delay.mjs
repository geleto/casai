import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { BufferSource, BufferTarget, Conversion, EncodedPacketSink, Input, Output, WEBM, WebMOutputFormat } from 'mediabunny';

function ffmpeg(bytes, ...options) {
  return execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', ...options, 'pipe:1'], { input: bytes });
}

function decode(bytes) {
  return ffmpeg(bytes, '-ac', '1', '-ar', '48000', '-f', 's16le');
}

async function packets(input) {
  const track = await input.getPrimaryAudioTrack();
  return Array.fromAsync(new EncodedPacketSink(track).packets(), p => Buffer.from(p.data));
}

const original = await readFile(new URL('./tone.webm', import.meta.url));
const input = new Input({ source: new BufferSource(original), formats: [WEBM] });
try {
  const output = new Output({ format: new WebMOutputFormat(), target: new BufferTarget() });
  const copy = await Conversion.init({ input, output, copy: { mode: 'forced' } });
  await copy.execute();

  const bytes = Buffer.from(output.target.buffer);
  const copied = new Input({ source: new BufferSource(bytes), formats: [WEBM] });
  try {
    const a = await packets(input);
    const b = await packets(copied);
    const same = a.length === b.length && a.every((packet, i) => packet.equals(b[i]));
    console.log('All', a.length, 'Opus packets identical:', same);
  } finally {
    copied.dispose();
  }

  const before = decode(original);
  const control = decode(ffmpeg(original, '-c:a', 'copy', '-f', 'webm'));
  const after = decode(bytes);
  console.log('Original       ', before.length / 2, 'samples');
  console.log('FFmpeg copy    ', control.length / 2, 'samples');
  console.log('Mediabunny copy', after.length / 2, 'samples');
  console.log('FFmpeg copy matches the original:', control.equals(before));

  const offset = before.length - after.length;
  if (offset >= 0 && before.subarray(offset).equals(after)) {
    const missing = offset / 2;
    console.log('Samples missing at the start:', missing, '(' + missing / 48000 * 1000 + ' ms)');
    console.log('Every remaining sample matches.');
  } else {
    console.log('The difference is more than a change at the start.');
  }
} finally {
  input.dispose();
}
