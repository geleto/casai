// Manual comparison only. Report what the public APIs do without requiring a particular recovery policy.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tsImport } from 'tsx/esm/api';
import { pcmWave } from './pcm-recordings.mjs';

const entry = process.argv[2];
const {
  BufferSource, BufferTarget, Conversion, EncodedPacketSink, FLAC, Input, Logging, LogLevel, MP4,
  InvalidRecordingError, Mp4OutputFormat, OGG, Output, ReadableStreamSource, WAVE, WEBM, WebMOutputFormat,
} = entry
  ? await import(pathToFileURL(resolve(entry)).href)
  : await tsImport('../../node_modules/mediabunny-casai/src/index.ts', import.meta.url);

const file = name => readFile(new URL(name, import.meta.url));
const formats = [FLAC, MP4, OGG, WAVE, WEBM];

async function packets(data, streamed = false, metadataOnly = false) {
  let offset = 0;
  const source = streamed ? new ReadableStreamSource(new ReadableStream({
    pull(controller) {
      if (offset >= data.length) return controller.close();
      controller.enqueue(data.subarray(offset, offset + 421));
      offset += 421;
    },
  })) : new BufferSource(data);
  const input = new Input({ formats, source });
  try {
    const track = await input.getPrimaryAudioTrack();
    const result = [];
    const sink = new EncodedPacketSink(track);
    for await (const packet of sink.packets(undefined, undefined, { metadataOnly })) result.push(packet);
    return result;
  } finally {
    input.dispose();
  }
}

async function copy(name, data, Format) {
  const original = await packets(data);
  const previous = Logging.level;
  for (const level of [previous, LogLevel.Silent]) {
    const input = new Input({ formats, source: new BufferSource(data) });
    const target = new BufferTarget();
    const output = new Output({ format: new Format(), target });
    const warnings = [];
    const stop = Logging.on('warn', args => warnings.push(args.join(' ')));
    Logging.level = level;
    try {
      const conversion = await Conversion.init({
        input, output, copy: { mode: 'forced', shiftTolerance: 0, boundaryTolerance: 0 },
      });
      try {
        await conversion.execute();
      } catch (error) {
        if (!InvalidRecordingError || !(error instanceof InvalidRecordingError)) throw error;
        console.log(name, LogLevel[level], 'copy rejected', error.message);
        continue;
      }
      const copied = await packets(new Uint8Array(target.buffer));
      let next = 0;
      const missing = [];
      for (const [i, packet] of original.entries()) {
        if (next < copied.length && Buffer.from(packet.data).equals(copied[next].data)) next++;
        else missing.push(i);
      }
      assert.equal(next, copied.length, 'Unexpected payload change or reordering');
      console.log(name, LogLevel[level], original.length, '->', copied.length, { missing, warnings });
    } finally {
      stop();
      Logging.level = previous;
      input.dispose();
    }
  }
}

const aac = await file('review-chrome-aac.mp4');
const webm = await file('review-chrome-opus.webm');
await copy('AAC', aac, Mp4OutputFormat);
await copy('AAC with pause', await file('review-chrome-aac-recorder-pause.mp4'), Mp4OutputFormat);
await copy('Opus', webm, WebMOutputFormat);
const backward = Buffer.from(aac);
const second = aac.indexOf('tfdt', aac.indexOf('tfdt') + 4) + 8;
assert.equal(aac.readBigUInt64BE(second), 9216n);
backward.writeBigUInt64BE(7168n, second);
await copy('AAC backward', backward, Mp4OutputFormat);
assert.equal(webm.subarray(5021, 5028).toString('hex'), 'a343c381003e80');
for (const ticks of [-1, -500]) {
  const changed = Buffer.from(webm);
  changed.writeInt16BE(ticks, 5025);
  await copy(ticks === -1 ? 'Opus backward' : 'Opus before start', changed, WebMOutputFormat);
}

async function compare(name, ...variants) {
  // Print the intact file first. Count PCM frames for WAVE, encoded packets otherwise.
  const describe = async (data, streamed) => {
    try {
      const items = await packets(data, streamed);
      if (data.toString('ascii', 0, 4) !== 'RIFF') return items.length;
      const pcm = Buffer.concat(items.map(p => p.data));
      return [pcm.length / 2, pcm.length ? pcm.readInt16LE() : null];
    } catch (error) {
      return error.message;
    }
  };
  for (const streamed of [false, true]) {
    const results = [];
    for (const data of variants) results.push(await describe(data, streamed));
    console.log(name, streamed ? 'stream' : 'bytes', results);
  }
}

for (const [label, data] of [
  ['Chrome', aac], ['Safari', await file('review-safari-aac.mp4')], ['iOS Safari', await file('review-ios-safari-aac.mp4')],
]) {
  const last = data.lastIndexOf('moof') - 4;
  assert.ok(last > 0);
  await compare(label + ' AAC full, before last moof, partial moof, short sample',
    data, data.subarray(0, last), data.subarray(0, last + 9), data.subarray(0, -1));
  const short = data.subarray(0, -1);
  console.log(label + ' short sample, metadata only [bytes, stream]',
    [(await packets(short, false, true)).length, (await packets(short, true, true)).length]);
}
const android = await file('review-android-chrome-open-cluster.webm');
await compare('WebM full, short block', webm, webm.subarray(0, -1));
await compare('Android full, short block, partial new header',
  android, android.subarray(0, -1), Buffer.concat([android, Buffer.of(0xa3)]));
const ogg = await file('review-firefox-opus.ogg');
const end = ogg.lastIndexOf('OggS');
assert.equal(ogg.readBigInt64LE(end + 6), 64696n);
const corrupt = Buffer.from(ogg);
corrupt[end + 22] ^= 1;
const invalid = Buffer.from(ogg);
invalid.writeBigInt64LE(-1n, end + 6);
invalid.writeUInt32LE(0, end + 22);
let crc = 0;
for (const byte of invalid.subarray(end)) {
  crc ^= byte << 24;
  for (let bit = 0; bit < 8; bit++) crc = crc & 0x80000000 ? (crc << 1) ^ 0x04c11db7 : crc << 1;
}
invalid.writeUInt32LE(crc >>> 0, end + 22);
await compare('Ogg full, bad CRC, granule -1 with valid CRC, last page missing',
  ogg, corrupt, invalid, ogg.subarray(0, end));

const flac = await file('browser-spoken.flac');
const damaged = Buffer.from(flac);
damaged[damaged.length - 1] ^= 1;
assert.equal(flac.subarray(58604, 58609).toString('hex'), 'fff8b60818'); // Frame 24, zero-based.
await compare('FLAC full, bad CRC, short by one byte, first 24 frames',
  flac, damaged, flac.subarray(0, -1), flac.subarray(0, 58604));
const pcm = Buffer.from(Int16Array.from({ length: 4307 }, (_, i) => -1000 - i).buffer);
const wave = pcmWave(pcm);
const multi = Buffer.concat([
  pcmWave(pcm.subarray(0, 4100)), Buffer.from('4a554e4b03000000abcdef00', 'hex'), pcmWave(pcm.subarray(4100)).subarray(36),
]);
multi.writeUInt32LE(multi.length - 8, 4);
await compare('WAV [frames, first sample] full, short by 400 bytes, two data chunks',
  wave, wave.subarray(0, -400), multi);
