import { build } from 'esbuild';
import { cp, mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const fork = join(root, 'node_modules/mediabunny-casai');
const notice = '/*! Includes modified Mediabunny under the Mozilla Public License 2.0. See dist/vendor/mediabunny/ for source and license. */';

// The package test compares the installed archive with the private pre-bundle snapshot.
export function recorderManifest(directory) {
  const files = {};
  for (const name of readdirSync(directory, { recursive: true }).sort()) {
    const file = join(directory, name);
    const stat = lstatSync(file);
    if (stat.isDirectory()) continue;
    if (!stat.isFile()) throw new Error('Unexpected decoder source entry: ' + name);
    files[name.split(sep).join('/')] = createHash('sha256').update(readFileSync(file)).digest('hex');
  }
  return files;
}

export async function stageDistribution(source, scratch, workspace = root) {
  const destination = join(workspace, 'dist/vendor/mediabunny');
  const expected = JSON.stringify(recorderManifest(source));
  await mkdir(dirname(destination), { recursive: true });
  const previous = join(scratch, 'previous');
  if (existsSync(destination)) {
    if (lstatSync(destination).isSymbolicLink()) throw new Error('Expected a built decoder directory.');
    if (JSON.stringify(recorderManifest(destination)) === expected) return;
    await rename(destination, previous);
  }
  try {
    await rename(source, destination);
  } catch (error) {
    if (!existsSync(destination) && existsSync(previous)) await rename(previous, destination);
    throw error;
  }
}

// The GitHub archive and npm link both supply TypeScript. Bundle and ship the same private copy.
export async function withRecorderSource(use) {
  await mkdir(join(root, '.cache'), { recursive: true });
  const scratch = await mkdtemp(join(root, '.cache/recorder-'));
  if (dirname(resolve(scratch)) !== join(root, '.cache')) throw new Error('Unexpected worker build location.');
  const source = join(scratch, 'mediabunny');
  try {
    for (const file of ['src', 'shared', 'package.json', 'LICENSE', 'NOTICE']) {
      await cp(join(fork, file), join(source, file), { recursive: true });
    }
    await cp(join(root, 'scripts/tsconfig.mediabunny.json'), join(source, 'tsconfig.json'));
    return await use(source, scratch);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

export async function buildRecordingWorker(sdkNotice, stage) {
  return withRecorderSource(async (source, scratch) => {
    const result = await build({
      entryPoints: [join(root, 'scripts/recording-worker.entry.ts')], alias: { 'mediabunny-casai': join(source, 'src/index.ts') },
      bundle: true, minify: true, write: false, platform: 'browser', format: 'iife', target: 'es2022',
      banner: { js: sdkNotice + '\n' + notice },
    });
    if (stage) await stageDistribution(source, scratch);
    return result.outputFiles[0].text;
  });
}
