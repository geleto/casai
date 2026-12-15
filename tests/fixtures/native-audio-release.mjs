// Explicit release evidence for this host. Does not certify other platforms or legal compliance.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, mkdir, readdir, realpath, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const workspace = resolve(import.meta.dirname, '../..');
const sha256 = data => createHash('sha256').update(data).digest('hex');
const gpl = process.argv.includes('--gpl');
const wrapperName = gpl ? 'node-av' : 'node-av-lgpl';
const platformLicense = gpl ? 'GPL-3.0-or-later AND FDK-AAC' : 'LGPL-3.0-or-later';
const nativeRevision = 'd3c5296a672a07193326f9a88265dcf6141e29de';
const builder = process.platform === 'win32'
  ? 'https://github.com/seydx/ffmpeg-msvc-prebuilt/tree/autobuild-2026-11-13-17-13'
  : 'https://github.com/seydx/jellyfin-ffmpeg/tree/d26763eda803e202eaca79ff5e96cdb2de75bd27';
assert(process.env.CASAI_REVIEW_FFMPEG, 'Set CASAI_REVIEW_FFMPEG to the independent FFmpeg executable for the native release gate.');
const referenceDecoder = execFileSync(process.env.CASAI_REVIEW_FFMPEG, ['-version'], { encoding: 'utf8' }).split(/\r?\n/)[0];
const require = createRequire(join(workspace, 'package.json'));
const entry = await realpath(require.resolve('node-av'));
const nativeRoot = dirname(dirname(entry));
const nativePackage = JSON.parse(await readFile(join(nativeRoot, 'package.json'), 'utf8'));
assert.equal(nativePackage.name, wrapperName, `This gate requires ${wrapperName} installed as node-av.`);
assert.equal(nativePackage.version, '7.1.0', 'Re-audit source/build provenance when upgrading.');
const av = await import(pathToFileURL(entry).href);
const binary = Object.keys(require.cache).find(file => file.endsWith('node-av.node'));
assert(binary, 'Record the loaded addon, not only a declared optional dependency.');
const artifactRoot = dirname(binary);
const artifact = JSON.parse(await readFile(join(artifactRoot, 'package.json'), 'utf8'));
// The November 23 matrix recorded the addon bytes, independently of the registry tarball hashes.
const expected = JSON.parse(await readFile(new URL('native-audio-7.1.0.json', import.meta.url), 'utf8'));
const binaryHash = sha256(await readFile(binary));
assert.equal(binaryHash, expected[artifact.name], 'The loaded native addon must match the reviewed build.');
assert.equal(nativePackage.optionalDependencies[artifact.name], nativePackage.version);
assert(artifact.os.includes(process.platform) && artifact.cpu.includes(process.arch));
if (process.env.CASAI_REVIEW_NATIVE_TARGET) assert.equal(artifact.name, `@seydx/${wrapperName}-${process.env.CASAI_REVIEW_NATIVE_TARGET}`);
assert.equal(artifact.version, nativePackage.version);
assert.equal(artifact.license, platformLicense);
const ffmpeg = av.getFFmpegInfo();
assert.equal(ffmpeg.version, process.platform === 'win32' ? '8.1.3' : '8.1.3-Jellyfin');
assert.doesNotMatch(ffmpeg.configuration, /--enable-nonfree(?:\s|$)/);
assert.equal(/--enable-gpl(?:\s|$)/.test(ffmpeg.configuration), gpl);
if (!gpl) for (const codec of ['libx264', 'libx265', 'libfdk_aac']) assert.equal(av.Codec.findEncoderByName(codec), null);
const notice = await readFile(join(artifactRoot, 'LICENSE.md'), 'utf8');
assert.match(notice, /links statically/);
const licenses = (await readdir(join(artifactRoot, 'licenses'))).sort();
const licenseHashes = {};
for (const file of ['GPL-3.0.txt', gpl ? 'FDK-AAC.txt' : 'LGPL-3.0.txt']) {
  assert(licenses.includes(file) && notice.includes('licenses/' + file), file);
  const text = await readFile(join(artifactRoot, 'licenses', file), 'utf8');
  assert.match(text, file === 'FDK-AAC.txt' ? /Fraunhofer FDK AAC Codec Library/ : /GNU (?:LESSER )?GENERAL PUBLIC LICENSE\s+Version 3/);
  licenseHashes[file] = sha256(text);
}
const sourceLinks = [...notice.matchAll(/https:\/\/github\.com\/[^)\s]+/g)].map(match => match[0]);
assert(sourceLinks.includes(builder), 'Check the exact builder revision for this platform.');

const destination = join(workspace, '.cache/native-audio-release');
await mkdir(destination, { recursive: true });
const npm = process.env.npm_execpath ?? join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
const [packed] = JSON.parse(execFileSync(process.execPath, [npm, 'pack', '--ignore-scripts', '--json', '--pack-destination', destination],
  { cwd: workspace, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }));
const packedNames = packed.files.map(file => file.path);
assert(!packedNames.some(file => /(?:\.(?:node|dll|so(?:\.\d+)*|dylib|exe|a|lib)|\.env(?:\..*)?)$/i.test(file)), 'Casai must not ship native binaries or credentials.');
for (const file of ['dist/index.js', 'dist/audio/native.js', 'dist/audio/worker-sources.js', 'LICENSE', 'NOTICE']) assert(packedNames.includes(file), file);
const manifest = JSON.parse(await readFile(join(workspace, 'package.json'), 'utf8'));
for (const hook of ['preinstall', 'install', 'postinstall']) assert.equal(manifest.scripts[hook], undefined);
assert.equal(manifest.peerDependenciesMeta['node-av'].optional, true);
for (const [key, value] of Object.entries({ ...manifest.dependencies, ...manifest.optionalDependencies })) {
  assert.doesNotMatch(key + ' ' + value, /(?:^|npm:|\/)node-av(?:[-@ ]|$)/, 'The native peer and CLI must be installed independently.');
}

// Registry identities are provenance evidence, not execution evidence for other targets.
const packages = await Promise.all([nativePackage.name, ...Object.keys(nativePackage.optionalDependencies)].map(async name => {
  const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}/${nativePackage.version}`);
  assert(response.ok, `${name}: ${response.status}`);
  const metadata = await response.json();
  assert.equal(metadata.name, name);
  assert.equal(metadata.gitHead, nativeRevision);
  assert.equal(metadata.version, nativePackage.version);
  assert.equal(metadata.license, name === nativePackage.name ? 'MIT' : platformLicense);
  assert(metadata.dist.integrity && metadata.dist.attestations?.provenance);
  return { name, version: metadata.version, os: metadata.os, cpu: metadata.cpu, libc: metadata.libc,
    license: metadata.license, gitHead: metadata.gitHead, integrity: metadata.dist.integrity,
    provenance: metadata.dist.attestations, unpackedSize: metadata.dist.unpackedSize };
}));
// On release runners, bind the actual installation to the packages whose signatures were checked.
if (process.env.CASAI_REVIEW_NATIVE_TARGET) {
  const install = dirname(dirname(nativeRoot));
  const lock = JSON.parse(await readFile(join(install, 'package-lock.json'), 'utf8'));
  for (const [name, key] of [[wrapperName, 'node-av'], [artifact.name, artifact.name]]) {
    const pinned = lock.packages['node_modules/' + key];
    assert.equal(pinned.version, nativePackage.version);
    assert.equal(pinned.integrity, packages.find(item => item.name === name).integrity);
  }
  const signatures = JSON.parse(await readFile(join(install, 'signatures.json'), 'utf8'));
  assert.deepEqual(signatures.invalid, []);
  assert.deepEqual(signatures.missing, []);
}
const report = {
  date: new Date().toISOString(), host: { platform: process.platform, arch: process.arch, node: process.version, referenceDecoder },
  casai: { file: packed.filename, sha256: sha256(await readFile(join(destination, packed.filename))),
    bytes: packed.size, files: packed.files.length, nativeBinaries: false, installHooks: false },
  native: { name: artifact.name, version: artifact.version, license: artifact.license,
    sha256: binaryHash, ffmpeg, sourceLinks, licenses, licenseHashes,
    noticeSha256: sha256(notice), linking: 'static', revision: nativeRevision },
  packages,
  limitations: ['Other targets have registry metadata only; run native integration on each actual target.',
    'Registry attestations are recorded here; verify signatures with npm audit signatures in the native installation project.',
    'Source links and license texts do not establish complete dependency notices or a successful rebuild/relink.'],
};
const filename = join(destination, `${process.platform}-${process.arch}${gpl ? '-gpl' : ''}.json`);
await writeFile(filename, JSON.stringify(report, null, 2) + '\n');
console.log(`Native release evidence: ${filename}`);
console.log(`Verified ${artifact.name}@${artifact.version}; Casai archive has ${packed.files.length} files and no native payload/install hook.`);
console.log(`Recorded ${packages.length - 1} published platform artifacts; only ${process.platform}/${process.arch} executed here.`);
