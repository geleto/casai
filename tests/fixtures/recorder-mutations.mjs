// Change one source at a time in a private checkout. Exercise the normal bundler and public browser calls.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withRecorderSource } from '../../scripts/build-recording-worker.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const browser = 'browser-media-contracts.test.mjs', decoder = 'mediabunny-recorders.test.mjs';
const worker = 'scripts/recording-worker.entry.ts', fork = 'node_modules/mediabunny-casai';
export const recorderMutations = [
  ['speech reader cancellation', 'src/factories/SpeechGenerator.ts', 'stop.abort(reason);', 'stop.abort();', browser, 'cancelling pending speech'],
  ['raw worker selection', 'src/audio/browser-worker.ts', 'if (!layout && sourceFormat)', 'if (false)', browser, 'a code-split consumer'],
  ['container precedence', 'src/audio/browser-input.ts', 'if (preparedContainer(prefix, mime)) return;', '', browser, 'bounded movie and EBML headers'],
  ['validation errors', worker, 'if (error instanceof InvalidRecordingError)', 'if (false)', browser, 'malformed container headers'],
  ['leading delay', worker, 'position ??= first;', 'position ??= originFrame;', browser, 'a late fragment clock'],
  ['mono float conversion', worker, "if (target?.codec === 'pcm_f32le'", "if (channels > 1 && target?.codec === 'pcm_f32le'", browser, 'mono and stereo WAV and FLAC'],
  ['final block trim', fork + '/src/matroska/matroska-demuxer.ts', 'sideData.audioDiscardSamples = discarded;', 'sideData.audioDiscardSamples = discarded - 1;', decoder, 'only the final complete Opus block'],
  ['separate Ogg end', fork + '/src/ogg/ogg-demuxer.ts', '(end === null && pageEnd < codedEnd)', 'false', browser, 'a lost Ogg page'],
  ['damaged FLAC frame', fork + '/src/flac/flac-demuxer.ts', 'if (!checkFrame(slice.length))', 'if (false)', decoder, 'strict recorder reads reject partial'],
  ['stream rewind limit', fork + '/src/source.ts', 'if (start < reached - this._maxCacheSize)', 'if (false)', decoder, 'stream rewind has an inclusive byte limit'],
  ['short movie box', fork + '/src/isobmff/isobmff-demuxer.ts', 'if (strict && !openData)', 'if (false)', decoder, 'strict readers validate incomplete headers'],
];

async function verify() {
  const filter = new RegExp(process.argv[2] ?? '');
  const selected = recorderMutations.filter(([name]) => filter.test(name));
  assert.ok(selected.length, 'No matching recorder mutations.');
  mkdirSync(join(root, '.cache'), { recursive: true });
  const cwd = mkdtempSync(join(root, '.cache/recorder-faults-'));
  function run(file, pattern, fault) {
    const result = spawnSync(process.execPath, ['--import', 'tsx/esm', '--conditions=casai-source', '--test', '--test-reporter=tap',
      '--test-name-pattern', pattern, join(root, 'tests/fixtures', file)], { cwd, encoding: 'utf8', timeout: 180000 });
    const output = result.stdout + result.stderr;
    assert.ifError(result.error);
    assert.equal(result.status, fault ? 1 : 0, output);
    if (fault) assert.match(output, new RegExp('^not ok [0-9]+ - .*' + pattern, 'm'), output);
    else assert.match(output, /^# pass [1-9]/m, output);
    assert.match(output, /^# skipped 0$/m, 'Supply CASAI_REVIEW_FFMPEG for the playback tests.\n' + output);
  }
  function build() {
    const result = spawnSync(process.execPath, ['scripts/build-audio-workers.mjs', '--stage-source'], { cwd, encoding: 'utf8', timeout: 60000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  }
  try {
    for (const file of ['src', 'package.json', 'scripts/tsconfig.mediabunny.json', worker, 'scripts/build-audio-workers.mjs', 'scripts/build-recording-worker.mjs']) {
      cpSync(join(root, file), join(cwd, file), { recursive: true });
    }
    // Copy the inputs, never the npm link, so faults cannot reach the developer's fork.
    await withRecorderSource(source => cpSync(source, join(cwd, fork), { recursive: true }));
    build();
    for (const file of new Set(selected.map(m => m[4]))) {
      run(file, selected.filter(m => m[4] === file).map(m => m[5]).join('|'), false);
    }
    for (const [name, file, before, after, suite, pattern] of selected) {
      const path = join(cwd, file), original = readFileSync(path, 'utf8');
      assert.equal(original.split(before).length, 2, name);
      writeFileSync(path, original.replace(before, after));
      build();
      run(suite, pattern, true);
      writeFileSync(path, original);
      console.log('Caught recorder mutation: ' + name);
    }
  } finally {
    assert.equal(dirname(cwd), join(root, '.cache'));
    rmSync(cwd, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await verify();
