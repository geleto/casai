// Exercise the exact decoder sources bundled in Casai, or compare a different upstream build.
// CASAI_MEDIABUNNY_ENTRY can name its published ESM entry or a checkout's src/index.ts.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { launchRecorderBrowser } from './recorder-browser.mjs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tsImport } from 'tsx/esm/api';
import { after, before, test } from 'node:test';
import { build } from 'esbuild';
import { coarseClockPcm, fragmentedPcm, pcmWave } from './pcm-recordings.mjs';

let server, browser, page;
before(async () => {
  const entry = process.env.CASAI_MEDIABUNNY_ENTRY ?? 'dist/vendor/mediabunny/src/index.ts';
  const script = await build({ stdin: { contents: `
    import { Input, BufferSource, BlobSource, ReadableStreamSource, OGG, MP4, QTFF, MATROSKA, WEBM, WAVE, FLAC, AudioSampleSink } from 'mediabunny-casai';
    self.onmessage = async ({ data: { bytes, form, strictWave, skipMovieTags, strict } }) => {
      let offset = 0;
      const source = form === 'bytes' ? new BufferSource(bytes) : form === 'blob' ? new BlobSource(new Blob([bytes]))
        : new ReadableStreamSource(new ReadableStream({ pull(c) {
          if (offset === bytes.length) return c.close();
          const chunk = bytes.subarray(offset, offset + 421); offset += chunk.length; c.enqueue(chunk);
        } }), { maxCacheSize: 65536 });
      const input = new Input({ formats: [OGG, MP4, QTFF, MATROSKA, WEBM, WAVE, FLAC], source,
        formatOptions: { flac: { requireCompleteData: strict }, wave: { requireCompleteData: strictWave }, isobmff: { skipMetadataTags: skipMovieTags, requireCompleteData: strict },
          matroska: { progressiveOpus: strict, requireCompleteData: strict }, ogg: { requireCompleteData: strict, requireSingleLink: strict } } });
      try {
        const track = await input.getPrimaryAudioTrack(), blocks = [];
        const firstPacketTime = skipMovieTags === undefined ? undefined : await track.getFirstTimestamp();
        for await (const sample of new AudioSampleSink(track).samples()) {
          try {
            const pcm = new Int16Array(sample.numberOfFrames);
            sample.copyTo(pcm, { format: 's16-planar', planeIndex: 0 });
            blocks.push({ start: Math.round(sample.timestamp * sample.sampleRate), rate: sample.sampleRate, pcm });
          } finally { sample.close(); }
        }
        postMessage({ blocks, firstPacketTime }, blocks.map(block => block.pcm.buffer));
      } catch (error) { postMessage({ error: String(error) }); }
      finally { input.dispose(); }
    };
  `, resolveDir: process.cwd() }, alias: { 'mediabunny-casai': resolve(entry) }, bundle: true, write: false, platform: 'browser' });
  server = createServer((req, res) => {
    res.setHeader('Content-Type', req.url === '/worker.js' ? 'text/javascript' : 'text/html');
    res.end(req.url === '/worker.js' ? script.outputFiles[0].contents : '<title>Recorder qualification</title>');
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  browser = await launchRecorderBrowser();
  page = await browser.newPage();
  await page.goto('http://127.0.0.1:' + server.address().port);
  console.log(browser.browserType().name(), browser.version());
});
after(async () => {
  await browser?.close();
  if (server) await new Promise(done => server.close(done));
});

async function samples(bytes, form, rate = 48000, strictWave = false, skipMovieTags, strict = false) {
  return page.evaluate(async ({ bytes, form, rate, strictWave, skipMovieTags, strict }) => {
    const worker = new Worker('/worker.js');
    try {
      const { blocks, error, firstPacketTime } = await new Promise((resolve, reject) => {
        worker.onmessage = event => resolve(event.data);
        worker.onerror = event => reject(Error(event.message));
        worker.postMessage({ bytes: Uint8Array.fromBase64(bytes), form, strictWave, skipMovieTags, strict });
      });
      if (error) throw Error(error);
      const gaps = [], pcm = [];
      let end = blocks[0]?.start;
      for (const block of blocks) {
        if (block.rate !== rate) throw Error('Unexpected decoded sample rate');
        if (block.start !== end) gaps.push([end, block.start]);
        pcm.push(block.pcm);
        end = block.start + block.pcm.length;
      }
      const joined = new Int16Array(pcm.reduce((n, block) => n + block.length, 0));
      let offset = 0;
      for (const block of pcm) { joined.set(block, offset); offset += block.length; }
      return { start: blocks[0]?.start, end, gaps, firstPacketTime, pcm: new Uint8Array(joined.buffer).toBase64() };
    } finally { worker.terminate(); }
  }, { bytes: bytes.toString('base64'), form, rate, strictWave, skipMovieTags, strict });
}

const fixture = name => readFile(new URL(name, import.meta.url));

test('stream rewind has an inclusive byte limit independent of chunk boundaries',
  { skip: !!process.env.CASAI_MEDIABUNNY_ENTRY }, async () => {
    // readBytes and the typed cache error are part of the bundled fork.
    const entry = pathToFileURL(resolve('dist/vendor/mediabunny/src/index.ts'));
    const { ReadableStreamSource, SourceCacheMissError } = await tsImport(entry.href, import.meta.url);
    const maxCacheSize = 256 * 1024, bytes = new Uint8Array(4 * maxCacheSize), end = 3 * maxCacheSize + 23;
    bytes[end - maxCacheSize] = 17;
    for (const size of [421, 65536, bytes.length]) {
      let offset = 0;
      const stream = new ReadableStream({ pull(controller) {
        if (offset >= bytes.length) return controller.close();
        controller.enqueue(bytes.subarray(offset, offset + size));
        offset += size;
      } });
      const ref = new ReadableStreamSource(stream, { maxCacheSize }).ref();
      try {
        await ref.source.readBytes(end - 1, 1);
        assert.deepEqual(await ref.source.readBytes(end - maxCacheSize, 1), Uint8Array.of(17));
        await assert.rejects(ref.source.readBytes(end - maxCacheSize - 1, 1), SourceCacheMissError);
        // An oversized final request can establish EOF without evicting the retained tail.
        assert.equal(await ref.source.readBytes(end, bytes.length), null);
        assert.equal((await ref.source.readBytes(bytes.length - maxCacheSize, 1)).length, 1);
      } finally { ref.free(); }
    }
  });

for (const [ms, preSkip] of [[20, 312], [2.5, 120]]) {
  test(`primed WebM Opus keeps the first sample and real pauses with ${ms} ms packets`,
    { skip: !process.env.CASAI_REVIEW_FFMPEG }, async () => {
      const ff = (args, input) => execFileSync(process.env.CASAI_REVIEW_FFMPEG, ['-v', 'error', ...args, 'pipe:1'], { input });
      // Exactly one second of packets including encoder delay, so no final DiscardPadding is needed.
      const pcm = Buffer.from(Int16Array.from({ length: 48000 - preSkip }, (_, i) => Math.round(21000 * Math.sin(i * 0.21))).buffer);
      for (const gap of [0, 48, 4800]) {
        const first = ms === 20 && gap === 48 ? 1 : 5;
        const shift = `${gap}*gte(N,${first})`;
        const webm = ff(['-f', 's16le', '-ar', '48000', '-ac', '1', '-i', 'pipe:0', '-c:a', 'libopus', '-frame_duration', String(ms),
          ...gap ? ['-bsf:a', `setts=pts='PTS+${shift}':dts='DTS+${shift}'`] : [], '-f', 'webm'], pcm);
        assert.equal(webm.readUInt16LE(webm.indexOf('OpusHead') + 10), preSkip);
        const reference = ff(['-c:a', 'libopus', '-i', 'pipe:0', '-f', 's16le'], webm);
        assert.equal(reference.length, pcm.length);
        const boundary = first * ms * 48 - preSkip;
        for (const form of ['bytes', 'blob', 'stream']) {
          const result = await samples(webm, form, 48000, false, true, true);
          assert.deepEqual([result.start, result.end, result.gaps], [0, pcm.length / 2 + gap, gap ? [[boundary, boundary + gap]] : []]);
          const actual = Buffer.from(result.pcm, 'base64');
          assert.equal(actual.length, reference.length);
          let peak = 0;
          for (let i = 0; i < actual.length; i += 2) peak = Math.max(peak, Math.abs(actual.readInt16LE(i) - reference.readInt16LE(i)));
          assert.ok(peak <= 2, `${form} peak PCM16 error ${peak}`);
        }
      }
    });
}

test('incremental movie metadata retains timing tags past a descriptive leaf larger than the cache', async () => {
  function atom(name, ...parts) {
    const header = Buffer.alloc(8);
    header.writeUInt32BE(header.length + parts.reduce((size, part) => size + part.length, 0));
    header.write(name, 4, 'latin1');
    return Buffer.concat([header, ...parts]);
  }
  const movie = await fixture('review-chrome-aac.mp4');
  const moov = movie.indexOf('moov') - 4;
  assert.ok(moov >= 0);
  const end = moov + movie.readUInt32BE(moov);
  const type = Buffer.alloc(8);
  type.writeUInt32BE(1); // Text data.
  const priming = atom('----', atom('data', type, Buffer.from(' 00000000 00000200 00000000 ')),
    atom('name', Buffer.alloc(4), Buffer.from('iTunSMPB')));
  const supplyTags = padding => {
    const metadata = atom('udta', atom('meta', Buffer.alloc(4), atom('ilst', padding, priming)));
    const result = Buffer.concat([movie.subarray(0, end), metadata, movie.subarray(end)]);
    result.writeUInt32BE(movie.readUInt32BE(moov) + metadata.length, moov);
    return result;
  };
  // Large descriptive boxes are skipped, but an unbounded configuration must not be allocated.
  const oversized = atom('pssh', Buffer.alloc(1024 * 1024));
  const unsafe = Buffer.concat([movie.subarray(0, end), oversized, movie.subarray(end)]);
  unsafe.writeUInt32BE(movie.readUInt32BE(moov) + oversized.length, moov);
  await assert.rejects(samples(unsafe, 'stream', 48000, false, true, true), /configuration box is too large/);
  const defaultPlayback = await samples(supplyTags(Buffer.alloc(0)), 'bytes', 48000, false, false);
  assert.equal(defaultPlayback.firstPacketTime, -512 / 48000);
  const padded = supplyTags(atom('covr', atom('data', Buffer.alloc(8), Buffer.alloc(384 * 1024, 65))));
  for (const form of ['blob', 'stream']) {
    assert.deepEqual(await samples(padded, form, 48000, false, true), defaultPlayback);
  }
});
for (const form of ['bytes', 'blob', 'stream']) {
  test(`strict recorder reads reject partial samples and corrupt endpoints (${form})`, async () => {
    for (const [name, message] of [['review-chrome-aac.mp4', /Incomplete MP4 sample/],
      ['review-chrome-opus.webm', /Incomplete Matroska recording block/]]) {
      const original = await fixture(name);
      await assert.rejects(samples(original.subarray(0, -1), form, 48000, false, true, true), message);
    }
    const movie = await fixture('review-safari-aac.mp4');
    await assert.rejects(samples(movie.subarray(0, movie.lastIndexOf('moof') + 12), form, 48000, false, true, true),
      /Incomplete MP4 fragment/);
    const webm = await fixture('review-android-chrome-open-cluster.webm');
    await assert.rejects(samples(Buffer.concat([webm, Buffer.of(0xa3)]), form, 48000, false, true, true),
      /Incomplete Matroska recording block/);
    const flac = await fixture('browser-spoken.flac');
    // Change only a CRC byte, first before frame 24 and then at EOF.
    const interior = flac.indexOf(Buffer.from('fff8b60818', 'hex'));
    assert.equal(interior, 58604);
    for (const end of [interior, flac.length]) {
      const damaged = Buffer.from(flac);
      damaged[end - 1] ^= 1;
      await assert.rejects(samples(damaged, form, 22050, false, true, true), /Incomplete or damaged FLAC frame/);
    }
    const ogg = await fixture('review-firefox-opus.ogg');
    ogg[ogg.lastIndexOf('OggS') + 7] ^= 2;
    await assert.rejects(samples(ogg, form, 48000, false, true, true), /Invalid Ogg page checksum/);
  });
  test(`strict readers validate incomplete headers at chunk boundaries (${form})`, async () => {
    const read = bytes => samples(bytes, form, 48000, true, true, true);
    const mp4 = await fixture('review-chrome-aac.mp4');
    for (const header of ['000000006d6f6f66', '000000046d6f6f66', '000000016d6f6f66000000000000000c']) {
      await assert.rejects(read(Buffer.concat([mp4, Buffer.from(header, 'hex')])), /Incomplete MP4 fragment/);
    }
    const ogg = await fixture('review-firefox-opus.ogg');
    for (const length of [1, 26]) {
      await assert.rejects(read(Buffer.concat([ogg, ogg.subarray(0, length)])), /Invalid Ogg page following end/);
    }
    const webm = await fixture('review-android-chrome-open-cluster.webm');
    for (const extra of [Buffer.from('9b8100', 'hex'), webm]) {
      await assert.rejects(read(Buffer.concat([webm, extra])), /Unexpected Matroska|Chained Matroska/);
    }
    const closed = await fixture('review-chrome-opus.webm');
    const segment = closed.indexOf(Buffer.from('18538067', 'hex'));
    assert.equal(closed.readBigUInt64BE(segment + 4), (1n << 57n) - 1n);
    closed.writeBigUInt64BE((1n << 56n) + BigInt(closed.length - segment - 12), segment + 4);
    const padded = Buffer.concat([closed, Buffer.from('ec80', 'hex')]); // Empty global Void element.
    assert.deepEqual(await read(padded), await read(closed));
    await assert.rejects(read(Buffer.concat([padded, closed])), /Chained Matroska/);
    await assert.rejects(read(Buffer.concat([padded, Buffer.from('9b8100', 'hex')])), /Unexpected Matroska/);
    await assert.rejects(read(Buffer.concat([padded, closed.subarray(0, 4)])), /Incomplete Matroska/);
    const flac = await fixture('browser-spoken.flac');
    flac.writeUInt32BE(0, 22); // Unknown STREAMINFO sample count.
    const first = flac.indexOf(Buffer.from('fff8b608', 'hex'));
    assert.equal(first, 8256);
    await assert.rejects(read(flac.subarray(0, first + 5)), /Incomplete or damaged FLAC frame/);
    flac[first + 5] ^= 1;
    await assert.rejects(read(flac), /Incomplete or damaged FLAC frame/);
  });

  test(`only the final complete Opus block can discard samples (${form})`, async () => {
    const read = bytes => samples(bytes, form, 48000, false, true, true);
    const bytes = await fixture('review-chrome-opus-trimmed.webm');
    const cluster = bytes.lastIndexOf(Buffer.from('1f43b675', 'hex')), group = 14755;
    assert.equal(bytes[group], 0xa0);
    assert.equal(bytes.subarray(-7).toString('hex'), '75a284004c4b40');
    const padding = tail => {
      const result = Buffer.concat([bytes.subarray(0, -7), Buffer.from(tail, 'hex')]);
      for (const offset of [cluster + 4, group + 1]) result.writeUInt16BE(bytes.readUInt16BE(offset) + result.length - bytes.length, offset);
      return result;
    };
    const result = await read(bytes);
    assert.equal(result.end - result.start, 45840);
    assert.deepEqual(await read(padding('75a28800000000004c4b40')), result);
    for (const header of ['75', '75a2']) {
      await assert.rejects(read(padding(header)), /Incomplete Matroska recording block/);
    }
    await assert.rejects(read(padding('75a288fffffffffffffff0')), /Expected DiscardPadding/);
    await assert.rejects(read(padding('75a2890000000000004c4b40')), /Invalid Matroska DiscardPadding/);
    const next = Buffer.from(bytes.subarray(cluster));
    next.writeUInt16BE(960, 8);
    await assert.rejects(read(Buffer.concat([bytes, next])), /only supported on the final Opus packet/);
  });

  test(`streaming WAVE placeholders require complete chunks before and after fmt (${form})`, async () => {
    const read = bytes => samples(bytes, form, 8000, true);
    const wave = pcmWave(Buffer.alloc(4));
    for (const size of [0, 0xffffffff]) {
      wave.writeUInt32LE(size, 4);
      assert.equal((await read(wave)).end, 2);
      for (const length of [1, 7]) {
        await assert.rejects(read(Buffer.concat([wave, Buffer.alloc(length)])), /Incomplete WAVE chunk header/);
      }
    }
    const first = Buffer.concat([pcmWave(Buffer.alloc(5)).subarray(36), Buffer.of(0)]);
    const reordered = Buffer.concat([wave.subarray(0, 12), first, wave.subarray(36), wave.subarray(12, 36)]);
    reordered.writeUInt32LE(reordered.length - 8, 4);
    await assert.rejects(read(reordered), /Incomplete WAVE data chunk/);
  });

  test(`strict WAVE reads reject a short data chunk and the default returns the available frames (${form})`, async () => {
    const pcm = Buffer.alloc(8520, 3), short = pcmWave(pcm).subarray(0, -400);
    const available = await samples(short, form, 8000);
    assert.ok(Buffer.from(available.pcm, 'base64').equals(pcm.subarray(0, -400)));
    await assert.rejects(samples(short, form, 8000, true), /Incomplete WAVE data chunk/);
  });
  test(`fragmented PCM retains every sample and its packet clock (${form})`, { skip: !process.env.CASAI_REVIEW_FFMPEG }, async () => {
    for (const [frames, pause] of [[4096, 0], [4096, 640], [4608, 800]]) {
      const { movie, pcm } = fragmentedPcm(frames, pause);
      const result = await samples(movie, form, 8000);
      assert.deepEqual([result.start, result.end, result.gaps], [0, frames + pause, pause ? [[2048, 2048 + pause]] : []]);
      assert.ok(Buffer.from(result.pcm, 'base64').equals(pcm));
    }
    const { recording, pcm } = coarseClockPcm();
    const continuous = await samples(recording, form, 8000);
    assert.deepEqual([continuous.start, continuous.end, continuous.gaps], [0, 8000, []]);
    assert.ok(Buffer.from(continuous.pcm, 'base64').equals(pcm));
  });
  test(`Opus packet clocks preserve continuous sound and recorded pauses (${form})`, { skip: !process.env.CASAI_REVIEW_FFMPEG }, async () => {
    const input = await fixture('review-chrome-opus.webm');
    const original = await samples(input, form);
    assert.deepEqual([original.start, original.end, original.gaps], [0, 46080, []]);
    for (const [clock, gap] of [['60*N-10*eq(N,5)', 0], ['60*N+gte(N,5)', 48], ['60*N+100*gte(N,5)', 4800]]) {
      const recording = execFileSync(process.env.CASAI_REVIEW_FFMPEG, ['-v', 'error', '-i', 'pipe:0', '-c:a', 'copy',
        '-bsf:a', `setts=time_base=1/1000:pts='${clock}':dts='${clock}':duration=60`, '-f', 'webm', 'pipe:1'], { input });
      const actual = await samples(recording, form);
      assert.deepEqual(actual.gaps, gap ? [[14400, 14400 + gap]] : []);
      assert.equal(actual.end, 46080 + gap);
      assert.equal(actual.pcm === original.pcm, true);
    }
  });
  test(`Firefox Ogg end granule trims decoded samples (${form})`, async () => {
    const bytes = await fixture('review-firefox-opus.ogg');
    const original = await samples(bytes, form);
    const last = bytes.lastIndexOf('OggS');
    assert.equal(bytes.readBigUInt64LE(last + 6), 64696n);
    bytes.writeBigUInt64LE(64456n, last + 6);
    bytes.writeUInt32LE(0xfe20860c, last + 22);
    const shorter = await samples(bytes, form);
    assert.deepEqual([original.start, original.end, shorter.start, shorter.end], [0, 64384, 0, 64144]);
    assert.deepEqual([original.gaps, shorter.gaps], [[], []]);
    assert.deepEqual(Buffer.from(shorter.pcm, 'base64'), Buffer.from(original.pcm, 'base64').subarray(0, 64144 * 2));
  });
  test(`Chrome AAC carries its fragment timestamps into decoded samples (${form})`, async () => {
    const bytes = await fixture('review-chrome-aac.mp4');
    const original = await samples(bytes, form);
    assert.deepEqual([original.start, original.end, original.gaps], [0, 63469, []]);
    for (const gap of [480, 4800]) {
      const shifted = Buffer.from(bytes);
      for (let i = shifted.indexOf('tfdt'); i >= 0; i = shifted.indexOf('tfdt', i + 4)) {
        const start = bytes.readBigUInt64BE(i + 8);
        if (start >= 33792n) shifted.writeBigUInt64BE(start + BigInt(gap), i + 8);
      }
      const result = await samples(shifted, form);
      assert.deepEqual(result.gaps, [[33792, 33792 + gap]]);
      assert.equal(result.end, 63469 + gap);
      assert.equal(result.pcm === original.pcm, true, 'Same AAC packets must produce the same waveform');
    }
    const paused = await samples(await fixture('review-chrome-aac-recorder-pause.mp4'), form);
    assert.deepEqual([paused.start, paused.end, paused.gaps], [0, 63855, [[31744, 32127]]]);
  });
}
