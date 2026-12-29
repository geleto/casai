import { recorderManifest, stageDistribution } from '../../scripts/build-recording-worker.mjs';
import { recorderMutations } from './recorder-mutations.mjs';
import { checkNativeLicense } from './native-license.mjs';
import { checkReferenceBuild } from './reference-ffmpeg.mjs';
import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { lint, lintFingerprint } from '../../scripts/lint.mjs';

const temporary = [];
function workspace() {
  const root = mkdtempSync(join(tmpdir(), 'casai-checks-'));
  temporary.push(root);
  return root;
}
function put(root, file, content) {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, content);
  return path;
}
after(() => {
  for (const root of temporary) {
    assert.equal(dirname(realpathSync(root)), realpathSync(tmpdir()));
    assert(root.split(/[\\/]/).at(-1).startsWith('casai-checks-'));
    rmSync(root, { recursive: true, force: true });
  }
});

test('lint fingerprints include imported types, configuration, installed code, additions and real npm-link contents', async () => {
  const root = workspace(), linked = join(root, 'linked-engine');
  put(root, 'src/main.ts', 'export const value = 1;');
  put(root, 'node_modules/upstream/index.d.ts', 'export type Value = string;');
  put(root, 'node_modules/eslint/index.js', 'export const version = 1;');
  put(root, 'tsconfig.json', '{}');
  put(root, 'dist/index.d.ts', 'export declare const value: 1;');
  put(root, '.cache/readme2/example.ts', 'export {};');
  put(root, '.cache/recorder-types/src/index.d.ts', 'export {};');
  put(linked, 'src/types.d.ts', 'export type Value = string;');
  symlinkSync(linked, join(root, 'node_modules/cascada-engine'), 'junction');
  const original = (await lintFingerprint(root)).key;
  assert.equal((await lintFingerprint(root)).key, original);
  for (const file of ['src/main.ts', 'node_modules/upstream/index.d.ts', 'node_modules/eslint/index.js',
    'tsconfig.json', 'dist/index.d.ts', '.cache/readme2/example.ts', '.cache/recorder-types/src/index.d.ts', 'linked-engine/src/types.d.ts']) {
    const path = join(root, file), content = readFileSync(path, 'utf8'), before = statSync(path);
    writeFileSync(path, content.replace(/./, '_')); // Same length and restored timestamp: content must still invalidate.
    utimesSync(path, before.atime, before.mtime);
    assert.notEqual((await lintFingerprint(root)).key, original, file);
    writeFileSync(path, content);
    assert.equal((await lintFingerprint(root)).key, original, file);
  }
  const added = put(root, 'src/added.d.ts', 'export {};');
  assert.notEqual((await lintFingerprint(root)).key, original);
  rmSync(added);
  assert.equal((await lintFingerprint(root)).key, original);
  put(root, 'node_modules/.cache/unrelated.json', '{}');
  assert.equal((await lintFingerprint(root)).key, original, 'Tool output does not invalidate its own check');
});

test('real typed lint reruns an unchanged consumer after its imported declaration changes; failures are never cached', async () => {
  const root = workspace(), require = createRequire(import.meta.url);
  const cli = pathToFileURL(fileURLToPath(new URL('../../node_modules/eslint/bin/eslint.js', import.meta.url))).href;
  // A tiny project uses the installed linter, without copying its dependencies or modifying this checkout.
  put(root, 'node_modules/eslint/package.json', '{"type":"module"}');
  put(root, 'node_modules/eslint/bin/eslint.js', `import ${JSON.stringify(cli)};`);
  put(root, 'package.json', '{"type":"module"}');
  put(root, 'eslint.config.js', `import tseslint from ${JSON.stringify(pathToFileURL(require.resolve('typescript-eslint')).href)};
export default [{ files: ['**/*.js'], rules: {} }, { files: ['**/*.ts'],
  languageOptions: { parser: tseslint.parser, parserOptions: { project: true } },
  plugins: { '@typescript-eslint': tseslint.plugin }, rules: { '@typescript-eslint/no-unsafe-assignment': 'error' } }];`);
  put(root, 'tsconfig.json', '{"compilerOptions":{"strict":true,"moduleResolution":"node"},"include":["src","tests/*.ts"]}');
  put(root, 'src/value.ts', 'export const value = 1;');
  put(root, 'tests/value.unit.test.ts', 'import { value } from "../src/value"; const item: number = value; void item;');
  put(root, 'tests/type-safety/tsconfig.json', '{"extends":"../../tsconfig.json","include":["*.ts"]}');
  for (const folder of ['tests', 'docs/matrix', 'scripts']) put(root, `${folder}/placeholder.js`, 'export {};');
  put(root, 'node_modules/upstream/package.json', '{"types":"index.d.ts"}');
  const dependency = put(root, 'node_modules/upstream/index.d.ts', 'export declare const upstream: string;');
  const consumer = put(root, 'tests/type-safety/consumer.ts', 'import { upstream } from "upstream"; const value: string = upstream; void value;');
  const source = readFileSync(consumer, 'utf8');
  assert.equal(await lint(root), 0);
  const stamp = join(root, 'node_modules/.cache/casai/lint.json'), saved = readFileSync(stamp, 'utf8');
  assert.equal(await lint(root), 0);
  writeFileSync(dependency, 'export declare const upstream: any;');
  assert.equal(await lint(root), 1, 'Imported any must trigger no-unsafe-assignment in the unchanged consumer');
  assert.equal(await lint(root), 1, 'An unchanged failing check must run again');
  assert.equal(readFileSync(stamp, 'utf8'), saved);
  assert.equal(readFileSync(consumer, 'utf8'), source);
});

test('the decoder distribution replaces stale content and preserves an identical snapshot', async () => {
  const root = workspace(), output = join(root, 'dist/vendor/mediabunny');
  const index = put(output, 'src/index.ts', 'tampered');
  put(output, 'src/obsolete.ts', 'obsolete');
  const expected = { 'src/index.ts': 'real', 'shared/helper.ts': 'required' };
  async function build() {
    const scratch = mkdtempSync(join(root, 'build-')), source = join(scratch, 'source');
    for (const [name, content] of Object.entries(expected)) put(source, name, content);
    const manifest = recorderManifest(source);
    await stageDistribution(source, scratch, root);
    assert.deepEqual(recorderManifest(output), manifest);
  }
  await build();
  utimesSync(index, 1000000, 1000000);
  const stamp = statSync(index).mtimeMs;
  await build();
  assert.equal(statSync(index).mtimeMs, stamp);
});

test('standalone playback requires an LGPL FFmpeg build', () => {
  const license = 'GNU Lesser General Public License';
  const version = 'ffmpeg version 8.1.3\nconfiguration: --enable-version3 --enable-libopus';
  assert.equal(checkReferenceBuild(version, license), 'ffmpeg version 8.1.3');
  for (const flag of ['gpl', 'nonfree', 'libfdk-aac', 'libx264', 'libx265']) {
    assert.throws(() => checkReferenceBuild(version + ' --enable-' + flag, license), /LGPL/);
  }
  assert.throws(() => checkReferenceBuild(version, 'GNU General Public License'), /LGPL/);
  assert.throws(() => checkReferenceBuild('ffmpeg version 8.1.3', license), /configuration/);
});

test('native license files cannot exchange headings even when LGPL includes GPL', () => {
  const gpl = 'GNU GENERAL PUBLIC LICENSE\nVersion 3, 29 June 2007';
  const lgpl = 'GNU LESSER GENERAL PUBLIC LICENSE\nVersion 3, 29 June 2007\n' + gpl;
  checkNativeLicense('GPL-3.0.txt', gpl);
  checkNativeLicense('LGPL-3.0.txt', lgpl);
  assert.throws(() => checkNativeLicense('GPL-3.0.txt', lgpl), /Wrong license text/);
  assert.throws(() => checkNativeLicense('LGPL-3.0.txt', gpl), /Wrong license text/);
});

test('runtime and source type mutations still target one location each', () => {
  // Catch drift without requiring node-av, FFmpeg or the isolated fault runs.
  const require = createRequire(import.meta.url);
  const mutations = [...require('./pcm-worker-mutations.cjs'), ...require('./phase6-native-mutations.cjs')];
  const cases = mutations.map(({ name, file, before }) => [name, 'src/audio/' + file, before]);
  cases.push(...recorderMutations, ...require('./component-review-mutations.cjs'), ...require('./phase2-production-mutations.cjs'),
    ...require('./phase2-production-types.cjs'));
  for (const [name, file, before] of cases) {
    const source = readFileSync(new URL('../../' + file, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(source.split(before).length - 1, 1, `Expected one target for ${name} in ${file}`);
  }
});

test('guide extraction preserves unchanged generated files and their timestamps', () => {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const run = () => {
    const result = spawnSync(process.execPath, ['tests/fixtures/readme2-examples.cjs'], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
  };
  run();
  const file = join(root, '.cache/readme2/translate-wav-file.ts'), before = statSync(file).mtimeMs;
  run(); assert.equal(statSync(file).mtimeMs, before);
});
