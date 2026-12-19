import { applyPatch, parsePatch } from 'diff';
import { build } from 'esbuild';
import { cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { findPackageJSON } from 'node:module';
import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const vendor = join(root, 'vendor/mediabunny');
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

// Temporary clean-install fallback until the first mediabunny-casai release.
async function copyPatchedRelease(source, pinned) {
  const requirement = `The recorder patch requires mediabunny@${pinned}. Run npm ci.`;
  let manifest;
  try {
    manifest = findPackageJSON('mediabunny', import.meta.url);
  } catch (cause) {
    if (cause.code !== 'ERR_MODULE_NOT_FOUND') throw cause;
    throw new Error(requirement, { cause });
  }
  if (!manifest) throw new Error(requirement);
  const { name, version } = JSON.parse(await readFile(manifest, 'utf8'));
  if (name !== 'mediabunny' || version !== pinned) throw new Error(requirement);
  const upstream = dirname(manifest);
  if (!(await readFile(join(vendor, 'NOTICE'), 'utf8')).startsWith(`Mediabunny ${version},`)) {
    throw new Error('Requalify the pinned decoder and update its modification notice.');
  }
  for (const file of ['src', 'package.json']) await cp(join(upstream, file), join(source, file), { recursive: true });
  // The upstream npm tarball omits the shared TypeScript files imported by src/.
  for (const file of ['shared', 'LICENSE', 'NOTICE']) await cp(join(vendor, file), join(source, file), { recursive: true });
  const changes = parsePatch(await readFile(join(vendor, 'recorder-timing.patch'), 'utf8'));
  if (!changes.length || changes.some(change => !change.hunks.length)) throw new Error('Empty Mediabunny recorder patch.');
  for (const change of changes) {
    const path = /^a\/(src\/[\w/-]+\.ts)$/.exec(change.oldFileName)?.[1];
    if (!path || change.newFileName !== 'b/' + path) throw new Error('Unexpected recorder patch path.');
    const file = join(source, path);
    const modified = applyPatch(await readFile(file, 'utf8'), change);
    if (modified === false) throw new Error('Mediabunny patch failed for ' + path);
    await writeFile(file, modified);
  }
}

// Only a direct npm link opts this checkout into the local fork. Build and type-check the same private copy.
export async function withRecorderSource(use) {
  const { devDependencies } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const fork = join(root, 'node_modules/mediabunny-casai');
  await mkdir(join(root, '.cache'), { recursive: true });
  const scratch = await mkdtemp(join(root, '.cache/recorder-'));
  if (dirname(resolve(scratch)) !== join(root, '.cache')) throw new Error('Unexpected worker build location.');
  const source = join(scratch, 'mediabunny');
  try {
    if (lstatSync(fork, { throwIfNoEntry: false })?.isSymbolicLink()) {
      const { name, version } = JSON.parse(await readFile(join(fork, 'package.json'), 'utf8'));
      if (name !== 'mediabunny-casai' || version !== devDependencies.mediabunny) {
        throw new Error(`Expected a linked mediabunny-casai@${devDependencies.mediabunny}. Requalify the decoder before upgrading.`);
      }
      for (const file of ['src', 'shared', 'package.json', 'LICENSE', 'NOTICE']) {
        await cp(join(fork, file), join(source, file), { recursive: true });
      }
    } else {
      await copyPatchedRelease(source, devDependencies.mediabunny);
    }
    await cp(join(vendor, 'tsconfig.json'), join(source, 'tsconfig.json'));
    return await use(source, scratch);
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

export async function buildRecordingWorker(sdkNotice, stage) {
  return withRecorderSource(async (source, scratch) => {
    const result = await build({
      entryPoints: [join(root, 'scripts/recording-worker.entry.ts')], alias: { mediabunny: join(source, 'src/index.ts') },
      bundle: true, minify: true, write: false, platform: 'browser', format: 'iife', target: 'es2022',
      banner: { js: sdkNotice + '\n' + notice },
    });
    if (stage) await stageDistribution(source, scratch);
    return result.outputFiles[0].text;
  });
}
