import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { BufferSource, BufferTarget, Conversion, Input, Output, WEBM, WebMOutputFormat } from 'mediabunny';

function ffmpeg(bytes, ...options) {
  return execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', ...options, 'pipe:1'], { input: bytes });
}

function decode(bytes) {
  return ffmpeg(bytes, '-ac', '1', '-ar', '48000', '-f', 's16le');
}

const original = await readFile(new URL('./tone.webm', import.meta.url));
const input = new Input({ source: new BufferSource(original), formats: [WEBM] });
try {
  const output = new Output({ format: new WebMOutputFormat(), target: new BufferTarget() });
  const copy = await Conversion.init({ input, output, copy: { mode: 'forced' } });
  await copy.execute();

  const before = decode(original);
  const control = decode(ffmpeg(original, '-c:a', 'copy', '-f', 'webm'));
  const after = decode(Buffer.from(output.target.buffer));
  console.log('Original       ', before.length / 2, 'samples');
  console.log('FFmpeg copy    ', control.length / 2, 'samples');
  console.log('Mediabunny copy', after.length / 2, 'samples');
  const offset = before.length - after.length;
  if (offset >= 0 && before.subarray(offset).equals(after)) {
    console.log('The entire Mediabunny copy matches the original starting at sample', offset / 2);
  }
} finally {
  input.dispose();
}
