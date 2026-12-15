import { applyPatch, parsePatch } from 'diff';
import { build } from 'esbuild';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const upstream = fileURLToPath(new URL('../../../', import.meta.resolve('mediabunny')));
const notice = '/*! Includes modified Mediabunny under the Mozilla Public License 2.0. See dist/vendor/mediabunny/ for source and license. */';

// Build from a private copy. Neither the installed dependency nor an earlier build is a patch target.
export async function buildRecordingWorker(sdkNotice, check) {
  const { name, version } = JSON.parse(await readFile(join(upstream, 'package.json'), 'utf8'));
  if (name !== 'mediabunny' || version !== '1.66.8') throw new Error('The recorder patch requires mediabunny@1.66.8. Run npm ci.');
  await mkdir(join(root, '.cache'), { recursive: true });
  const source = await mkdtemp(join(root, '.cache/recorder-'));
  try {
    for (const file of ['src', 'LICENSE', 'package.json']) await cp(join(upstream, file), join(source, file), { recursive: true });
    // The npm tarball omits the shared TypeScript files imported by src/.
    await cp(join(root, 'vendor/mediabunny'), source, { recursive: true });
    const patch = await readFile(join(root, 'tests/fixtures/mediabunny-recorder-timing.patch'), 'utf8');
    for (const change of parsePatch(patch)) {
      const path = change.oldFileName.slice(2);
      if (!/^src\/[\w/-]+\.ts$/.test(path) || change.newFileName !== 'b/' + path) throw new Error('Unexpected recorder patch path.');
      const file = join(source, path);
      const modified = applyPatch(await readFile(file, 'utf8'), change);
      if (modified === false) throw new Error('Mediabunny patch failed for ' + path);
      await writeFile(file, modified);
    }
    const result = await build({
      entryPoints: [join(root, 'scripts/recording-worker.entry.mjs')], alias: { mediabunny: join(source, 'src/index.ts') },
      bundle: true, minify: true, write: false, platform: 'browser', format: 'iife', target: 'es2022',
      banner: { js: sdkNotice + '\n' + notice },
    });
    if (!check) await cp(source, join(root, 'dist/vendor/mediabunny'), { recursive: true });
    return result.outputFiles[0].text;
  } finally {
    await rm(source, { recursive: true, force: true });
  }
}
