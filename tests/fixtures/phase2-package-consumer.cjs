// Install the tarball outside this repository so workspace links/hoisting cannot
// satisfy a missing published dependency. Optionally install a packed engine candidate too.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');
const workspace = path.resolve(__dirname, '../..');
const tempRoot = fs.realpathSync(os.tmpdir());
const fixtureRoot = fs.mkdtempSync(path.join(tempRoot, 'casai-package-'));
const temporary = path.join(fixtureRoot, 'installed');
fs.mkdirSync(temporary);
function run(executable, args, cwd = temporary, timeout = 180000) {
  const result = spawnSync(executable, args, { cwd, encoding: 'utf8', timeout });
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result.stdout;
}
function npm(args, cwd) {
  assert.ok(process.env.npm_execpath, 'Run this check through npm run test:package');
  return run(process.execPath, [process.env.npm_execpath, ...args], cwd);
}
async function checkPackage() {
  const args = process.argv.slice(2);
  assert.ok(args.length === 0 || (args.length === 2 && args[0] === '--engine'),
    'Usage: npm run test:package -- [--engine <built-engine-directory-or-tarball>]');
  let engine;
  if (args.length) {
    const candidate = fs.realpathSync(path.resolve(args[1]));
    if (fs.statSync(candidate).isDirectory()) {
      const [packedEngine] = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', temporary], candidate));
      assert.equal(packedEngine.name, 'cascada-engine');
      engine = path.join(temporary, packedEngine.filename);
    } else {
      assert.equal(path.extname(candidate), '.tgz', 'The engine candidate must be a built directory or .tgz file.');
      engine = candidate;
    }
  }
  const root = workspace;
  const [packed] = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', temporary], root));
  const packagedPaths = new Set(packed.files.map(({ path: file }) => file));
  assert.ok(packagedPaths.has('LICENSE'), 'Missing LICENSE in the Casai package');
  assert.ok(packagedPaths.has('NOTICE'), 'Missing bundled SDK notice in the Casai package');
  const covered = 'dist/vendor/mediabunny';
  for (const name of ['LICENSE', 'NOTICE', 'package.json', 'tsconfig.json', 'src/index.ts', 'shared/aac-misc.ts']) {
    assert.ok(packagedPaths.has(covered + '/' + name), 'Missing Mediabunny source or notice: ' + name);
  }
  assert.ok(![...packagedPaths].some(file => /^dist\/audio\/.*-worker\.entry\./.test(file)), 'Bundled worker entries must stay out of the archive.');
  const { withRecorderSource, recorderManifest } = require('../../scripts/build-recording-worker.mjs');
  const expectedSources = await withRecorderSource(recorderManifest);
  assert.deepEqual([...packagedPaths].filter(file => file.startsWith(covered + '/')).sort(),
    Object.keys(expectedSources).map(file => covered + '/' + file).sort());
  const recorder = 'dist/audio/recording-worker-source.js';
  assert.match(fs.readFileSync(path.join(root, recorder), 'utf8'), /Mozilla Public License 2.0/);
  for (const file of ['dist/audio/worker-sources.js', 'dist/audio/browser-worker-source.js', recorder]) {
    assert.ok(packagedPaths.has(file), file);
    assert.match(fs.readFileSync(path.join(root, file), 'utf8'), /Copyright 2023 Vercel, Inc\./);
  }
  for (const { path: file } of packed.files.filter(({ path: file }) => file.endsWith('.map'))) {
    const map = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
    for (const source of map.sources) {
      assert.ok(packagedPaths.has(path.posix.normalize(path.posix.join(path.posix.dirname(file), map.sourceRoot || '', source))),
        `Source map ${file} points at an unpackaged source: ${source}`);
    }
  }
  assert.ok(!packed.files.some(({ path: file }) => /(?:StreamingTranscriber|StreamingSpeechGenerator|StreamingTranslator|source-mode|TextGenerator|TextStreamer|ObjectGenerator|ObjectStreamer|llm-component|call-arguments|function-prompt|types\/cascada|(?:factories|runtime|types)\/specialized|types\/operations)\./.test(file)),
    'Removed factories and adapters must not survive in the published package.');
  assert.ok(!packed.files.some(({ path: file }) => /factories\/(?:Experimental_|VoiceSession(?:Setup|Backend)\.)/.test(file)),
    'Renamed component factories must not survive in the published package.');
  fs.writeFileSync(path.join(temporary, 'package.json'), JSON.stringify({
    private: true,
    type: 'module',
    dependencies: { casai: 'file:./' + packed.filename, ...(engine && { 'cascada-engine': pathToFileURL(engine).href }) },
    ...(engine && { overrides: { 'cascada-engine': '$cascada-engine' } }),
  }));
  npm(['install', '--ignore-scripts', '--no-audit', '--no-fund']);
  const engineRoot = path.join(temporary, 'node_modules/cascada-engine');
  assert.equal(fs.realpathSync(engineRoot), engineRoot, 'The engine must be installed, not linked to a workspace.');
  const lock = JSON.parse(fs.readFileSync(path.join(temporary, 'package-lock.json'), 'utf8'));
  assert.ok(!lock.packages['node_modules/mediabunny'], 'Casai must include the worker without installing a decoder dependency.');
  assert.ok(!lock.packages['node_modules/mediabunny-casai'], 'The recorder fork must stay a build dependency.');
  const entry = lock.packages['node_modules/cascada-engine'];
  assert.deepEqual(Object.keys(lock.packages).filter(key => key.endsWith('node_modules/cascada-engine')), ['node_modules/cascada-engine'],
    'Casai and its consumer must share one engine.');
  if (engine) {
    assert.ok(!entry.link && entry.resolved.startsWith('file:') && entry.resolved.endsWith('.tgz'),
      'The engine must resolve to the supplied tarball.');
  } else {
    assert.ok(!entry.link && entry.integrity && /^https?:/.test(entry.resolved), 'Expected a registry engine with an integrity hash.');
    console.log('Installed registry cascada-engine@' + entry.version + ' without an override.');
  }
  const installed = JSON.parse(fs.readFileSync(path.join(temporary, 'node_modules/casai/package.json'), 'utf8'));
  const decoder = path.join(temporary, 'node_modules/casai', covered);
  assert.equal(installed.license, '(Apache-2.0 AND MPL-2.0)');
  assert.deepEqual(recorderManifest(decoder), expectedSources, 'Installed decoder sources must exactly match the worker inputs.');
  const selected = JSON.parse(fs.readFileSync(path.join(decoder, 'package.json'), 'utf8'));
  const fork = path.join(workspace, 'node_modules/mediabunny-casai');
  const buildLock = JSON.parse(fs.readFileSync(path.join(workspace, 'package-lock.json'), 'utf8'));
  assert.equal(selected.name, 'mediabunny-casai');
  assert.equal(selected.version, buildLock.packages['node_modules/mediabunny-casai'].version);
  for (const file of ['LICENSE', 'NOTICE']) {
    assert.deepEqual(fs.readFileSync(path.join(decoder, file)), fs.readFileSync(path.join(fork, file)));
  }
  assert.equal(installed.dependencies.typescript, undefined);
  assert.equal(installed.dependencies['ts-node'], undefined);
  assert.equal(installed.dependencies.zod, undefined);
  assert.equal(installed.peerDependencies.ai, '7.1.21');
  assert.equal(lock.packages['node_modules/ai'].version, installed.peerDependencies.ai);
  assert.equal(installed.dependencies['cascada-engine'], '^0.7.0');
  assert.equal(installed.peerDependencies.zod, '^4.6.6');
  assert.equal(installed.dependencies['@ai-sdk/provider-utils'], '5.0.99');
  // Inference can leak the SDK's nested provider type into the worker declarations.
  for (const pipeline of ['browser-pcm', 'native-pipeline']) {
    const file = path.join(temporary, 'node_modules/casai/dist/audio', pipeline + '.d.ts');
    const declaration = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(declaration, /@ai-sdk\/provider|node_modules/, file);
  }
  console.log(npm(['ls', 'casai', 'cascada-engine', 'ai', 'zod', '@ai-sdk/provider-utils']));
  // A second physical package exercises runtime identity and independent declarations.
  fs.cpSync(path.join(temporary, 'node_modules/casai'), path.join(temporary, 'casai-copy'), { recursive: true });
  const { createRequire } = require('node:module');
  const fromCasai = createRequire(path.join(temporary, 'node_modules/casai/package.json'));
  const fromSDK = createRequire(path.join(temporary, 'node_modules/ai/package.json'));
  assert.equal(fromCasai.resolve('@ai-sdk/provider-utils'), fromSDK.resolve('@ai-sdk/provider-utils'), 'Fresh installs should deduplicate SDK utilities.');
  fs.writeFileSync(path.join(temporary, 'consumer.mjs'), `
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { realpathSync } from 'node:fs';
import { create, z, streamSchema, collectStream, makeSharedIterable, raceLoaders, raceParent, overrideParent } from 'casai';
import * as casai from 'casai';
import { Output } from 'ai';
import { MockLanguageModelV3, MockEmbeddingModelV4, MockTranscriptionModelV4, convertArrayToReadableStream } from 'ai/test';
import { makeSharedIterable as nativeSharedIterable, raceLoaders as nativeRaceLoaders } from 'cascada-engine';
import { create as foreignCreate, streamSchema as foreignStreamSchema, textStreamSchema as foreignTextStreamSchema } from './casai-copy/dist/index.js';
for (const name of ['concatAudio', 'readWav', 'writeWav', 'pcm16ToFloat32', 'float32ToPcm16', 'resamplePcm16', 'resamplePcm16Stream', 'preparePcmStream', 'prepareAudio']) assert.equal(name in casai, false);
await assert.rejects(import('casai/node-av'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
await assert.rejects(create.Transcriber.loadsAudio({ model: new MockTranscriptionModelV4({ doStream: () => assert.fail('Unexpected dispatch') }), inputAudioFormat: { type: 'audio/pcm', rate: 24000 } })(new Uint8Array(4)), casai.ConfigError);
assert.notEqual(create.Function, foreignCreate.Function);
assert.equal('VoiceSessionSetup' in casai, false);
assert.equal('VoiceSessionSetup' in create, false);
assert.equal('VoiceSessionBackend' in casai, false);
assert.equal('VoiceSessionBackend' in create, false);
for (const name of ['StreamingTranscriber', 'StreamingSpeechGenerator', 'StreamingTranslator']) { assert.equal(name in casai, false); assert.equal(name in create, false); }
const foreignSource = foreignCreate.Config.withFunction({ input: () => 'packed' });
const foreignEmbedding = create.Embedder({ model: new MockEmbeddingModelV4({ doEmbed: async ({ values }) => ({ embeddings: values.map(value => [value.length]), warnings: [] }) }) }, create.Config({}, foreignSource));
assert.deepEqual((await foreignEmbedding()).embedding, [6]);
assert.equal(await create.Template({ template: 'entry', loader: { load: () => '{{ value }}' }, context: { value: 'rendered' } }, foreignCreate.Config.loadsTemplate({}))(), 'rendered');
for (const name of ['Decision', 'Transcriber', 'SpeechGenerator', 'Translator', 'VoiceAgentBackend']) {
  assert.equal(typeof casai[name], 'function');
  assert.equal(casai[name], create[name]);
  assert.equal('Experimental_' + name in casai, false);
  assert.equal('Experimental_' + name in create, false);
}
const embeddings = create.Embedder.withFunction({ model: new MockEmbeddingModelV4({ doEmbed: async ({ values }) => ({ embeddings: values.map(value => [value.length]), warnings: [] }) }),
  inputSchema: z.object({ subject: z.string() }), input: ({ subject }) => [subject] });
assert.deepEqual((await embeddings({ subject: 'packed' })).embeddings, [[6]]);
const foreignTool = foreignCreate.Function.asTool({ inputSchema: z.object({ factor: z.number() }), context: { factor: 3 }, execute: input => input.factor });
const foreignOwner = create.Function({ tools: { foreignTool }, toolsContext: { foreignTool: { factor: 5 } }, execute: ({ foreignTool }) => foreignTool({}) });
assert.equal(await foreignOwner(), 5);
const textTool = create.Function.asTool({ inputSchema: z.object({}), schema: foreignTextStreamSchema(), execute: async function* () { yield 'ok'; } });
const arrayTool = create.Function.asTool({ inputSchema: z.object({}), schema: foreignStreamSchema(z.string().transform(Number)), execute: async function* () { yield '2'; } });
assert.equal(await textTool.execute({}, { toolCallId: 'text', messages: [], context: undefined }), 'ok');
assert.deepEqual(await arrayTool.execute({}, { toolCallId: 'array', messages: [], context: undefined }), [2]);
// Import resolution must remain inside the clean consumer, including from Casai.
const engineEntry = import.meta.resolve('cascada-engine');
assert.equal(realpathSync(fileURLToPath(engineEntry)), fileURLToPath(engineEntry));
assert.ok(engineEntry.startsWith(new URL('./node_modules/cascada-engine/', import.meta.url).href));
assert.equal(makeSharedIterable, nativeSharedIterable);
assert.equal(raceLoaders, nativeRaceLoaders);
const baseLoader = {
  load: name => name === 'pages/main' ? { src: '{% include "./part" %}', path: 'base/' + name }
    : name === 'pages/part' ? 'base' : null,
  isRelative: name => name.startsWith('./'),
  resolve: (from, to) => new URL(to, new URL(from.slice(5), 'https://resources.test/')).pathname.slice(1),
};
const childLoader = name => name === 'pages/part' ? 'child' : null;
const baseTemplate = create.Template.loadsTemplate({ loader: [[baseLoader]], template: 'pages/main' });
assert.equal(await create.Template({ loader: null }, baseTemplate)(), 'base');
const childTemplate = create.Template({ loader: [childLoader] }, baseTemplate);
assert.equal(await childTemplate(), 'child');
const replacedTemplate = create.Template({ loader: overrideParent([[baseLoader]]) }, childTemplate);
assert.equal(await replacedTemplate(), 'base');
assert.equal(await create.Template.loadsTemplate({ loader: raceParent([baseLoader]), template: 'pages/main' })(), 'base');
const foreignLoader = foreignCreate.Config({ loader: overrideParent([baseLoader]) });
assert.equal(await create.Template.loadsTemplate({ template: 'pages/main' }, foreignLoader)(), 'base');
const usage = { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 1, text: 1, reasoning: 0 } };
const finishReason = { unified: 'stop', raw: 'stop' };
const model = new MockLanguageModelV3({ doStream: async () => ({ stream: convertArrayToReadableStream([
  { type: 'stream-start', warnings: [] }, { type: 'text-start', id: 'a' },
  { type: 'text-delta', id: 'a', delta: 'answer' }, { type: 'text-end', id: 'a' },
  { type: 'finish', finishReason, usage },
]) }) });
const writer = create.LLMAgent.withTemplate.asStream({ model, prompt: '{{ topic }}', inputSchema: z.object({ topic: z.string() }), output: Output.text() });
const inheritedWriter = create.LLMAgent({}, create.Config({}, writer));
assert.equal(inheritedWriter.version, 'agent-v1');
assert.equal(inheritedWriter.config[Symbol.for('casai.streamMode')], true);
const answer = await inheritedWriter({ topic: 'recycling' });
assert.equal(await answer.output, 'answer');
assert.deepEqual(await collectStream(answer.textStream), ['answer']);
assert.equal(model.doStreamCalls.length, 1);
assert.equal(model.doStreamCalls[0].prompt.at(-1).content[0].text, 'recycling');
const component = create.Function({ inputSchema: z.object({ value: z.string().transform(Number) }),
  context: { value: '2', privateBinding: true }, execute: input => input.value + 1 });
assert.equal(await component(), 3);
const double = create.Function.asTool({ inputSchema: z.object({ value: z.number() }), execute: input => input.value * 2 });
const script = create.Script({ script: 'return double(value=value)', tools: { double },
  inputSchema: z.object({ value: z.string().transform(Number) }), context: { value: '3', privateBinding: true } });
assert.equal(await script(), 6);
const template = create.Template({ template: '{{ double(value=value) }}', tools: { double },
  inputSchema: z.object({ value: z.string().transform(Number) }), context: { value: '4' } });
assert.equal(await template(), '8');
const producer = create.Function({ schema: streamSchema(z.string().transform(Number)),
  execute: async function* () { yield '4'; } });
const shared = makeSharedIterable(await producer());
assert.deepEqual(await collectStream(shared), [4]);
await shared.dispose();
`);
  fs.writeFileSync(path.join(temporary, 'consumer.ts'), `
import { create, z, raceLoaders, raceParent, overrideParent } from 'casai';
import { Output, ToolLoopAgent } from 'ai';
import type { Agent, LanguageModel, ToolSet } from 'ai';
import type { ComponentExecutionOptions, ToolContextSchemaConfig, StreamSchema } from 'casai';
import type { LoaderGroup, LoaderInput, ParentLoader } from 'casai';
const loaderGroup: LoaderGroup = [[name => name === 'main' ? 'answer' : null], raceLoaders([[]])];
const parentLoader: ParentLoader = overrideParent(loaderGroup);
const loaderInput: LoaderInput = raceParent(loaderGroup);
const loaded = create.Template.loadsTemplate({ loader: parentLoader, template: 'main' });
const loadedValue: Promise<string> = loaded();
// @ts-expect-error Parent directives occupy the complete loader property.
create.Template.loadsTemplate({ loader: [loaderInput], template: 'main' });
import { create as foreignCreate, streamSchema as foreignStreamSchema, textStreamSchema as foreignTextStreamSchema } from './casai-copy/dist/index.js';
const foreignTool = foreignCreate.Function.asTool({ inputSchema: z.object({ factor: z.number() }), context: { factor: 3, db: () => 'private' }, execute: input => input.factor });
const foreignSource = foreignCreate.Config.withFunction({ inputSchema: z.object({ value: z.string() }), input: ({ value }) => value });
const sourceOwner = create.Embedder({ model: {} as import('ai').EmbeddingModel }, create.Config({}, foreignSource));
const sourceResult: Promise<import('ai').EmbedResult> = sourceOwner({ value: 'packed' });
const foreignOwner = create.Function({ tools: { foreignTool }, toolsContext: { foreignTool: { factor: 5 } }, execute: ({ foreignTool }) => foreignTool({}) });
const foreignResult: Promise<number> = foreignOwner();
// @ts-expect-error Foreign private dependencies retain their type through binding.
create.Function({ tools: { foreignTool }, toolsContext: { foreignTool: { db: 1 } }, execute: () => 1 });
const required = foreignCreate.Function.asTool({ inputSchema: z.object({ value: z.number() }), execute: input => input.value });
const inherited = foreignCreate.Function({ tools: { required }, toolsContext: { required: { value: 4 } }, execute: ({ required }) => required({}) });
// @ts-expect-error A retained foreign callback may omit the bound default.
create.Function({ toolsContext: { required: {} } }, inherited);
create.Function({ toolsContext: { required: { value: 5 } } }, inherited);
const textTool = create.Function.asTool({ inputSchema: z.object({}), schema: foreignTextStreamSchema(), execute: async function* () { yield 'ok'; } });
const arrayTool = create.Function.asTool({ inputSchema: z.object({}), schema: foreignStreamSchema(z.string().transform(Number)), execute: async function* () { yield '2'; } });
create.Function({ tools: { textTool, arrayTool }, execute: async ({ textTool, arrayTool }) => {
  const text: string = await textTool({});
  const numbers: number[] = await arrayTool({});
  return { text, numbers };
} });
const component = create.Function({ inputSchema: z.object({ value: z.string().transform(Number) }),
  context: { value: '2' }, execute: input => {
    const options: ComponentExecutionOptions = input._toolOptions;
    const value: number = input.value;
    return value;
  } });
const result: Promise<number> = component();
declare const model: LanguageModel;
declare const nativeTools: ToolSet;
new ToolLoopAgent({ model, tools: nativeTools });
const nativeRegistryOwner = create.LLMAgent({ model, tools: nativeTools });
const exposedNativeTools: ToolSet = nativeRegistryOwner.tools;
void nativeRegistryOwner.run({ tools: nativeTools, prompt: 'ready' });
const writer = create.LLMAgent.withFunction.asStream({ model, inputSchema: z.object({ topic: z.string() }),
  output: Output.text(), prompt: context => context.topic,
  prepareCall: (request, config, context) => ({ ...request, temperature: context.topic.length ? 0 : 1 }),
});
const inheritedWriter = create.LLMAgent({}, create.Config({}, writer));
const nativeAgent: Agent<{ topic: string }> = inheritedWriter;
const finalText: Promise<string> = inheritedWriter({ topic: 'recycling' }).then(result => result.output);
// @ts-expect-error Inherited source still requires its declared input.
inheritedWriter();
// @ts-expect-error Native entry points retain the same required application context.
inheritedWriter.generate({ prompt: 'literal' });
// @ts-expect-error Calls accept schema input, not its parsed output.
component({ value: 3 });
const lookup = create.Function.asTool({ inputSchema: z.object({}), execute: () => 1 });
type Registry = { tools: { lookup: typeof lookup } };
declare const invalidSelection: Registry | (Registry & { toolChoice: { type: 'tool'; toolName: 'missing' } });
// @ts-expect-error A selection present in one configuration branch still needs a configured tool.
create.LLMAgent({ model: 'test', prompt: 'ready' }, { config: invalidSelection });
declare const validSelection: Registry | (Registry & { toolChoice: { type: 'tool'; toolName: 'lookup' } });
create.LLMAgent({ model: 'test', prompt: 'ready' }, { config: validSelection });
`);
  // The consumer's compiler is a test dependency, not part of Casai's runtime.
  const manifest = JSON.parse(fs.readFileSync(path.join(workspace, 'package.json'), 'utf8'));
  npm(['install', '--save-dev', '--ignore-scripts', '--no-audit', '--no-fund', `@typescript/native@${manifest.devDependencies['@typescript/native']}`, `@types/node@${manifest.devDependencies['@types/node']}`]);
  const isolated = path.join(fixtureRoot, 'isolated');
  fs.mkdirSync(path.join(isolated, 'node_modules'), { recursive: true });
  for (const name of ['ai', 'casai', 'zod']) {
    fs.symlinkSync(path.join(temporary, 'node_modules', name), path.join(isolated, 'node_modules', name), 'junction');
  }
  fs.writeFileSync(path.join(isolated, 'package.json'), '{"type":"module"}');
  const compiler = path.join(temporary, 'node_modules/@typescript/native/bin/tsc');
  const library = `
import { create, z, type LLMAgentConfig } from 'casai';
export const fragment = create.Config.withFunction({ inputSchema: z.object({ value: z.string() }), input: ({ value }) => value });
export const agentFromSettings = (config: LLMAgentConfig) => create.LLMAgent(config);
export const textAgentFromSettings = (config: LLMAgentConfig) => create.LLMAgent.withText(config);
`;
  const downstream = `
import { agentFromSettings, textAgentFromSettings, fragment } from './out/library.js';
import { create } from 'casai';
import type { ComponentConfig, ComponentKind, PromptType, FilePayload, GenerateTextResult, StreamTextResult } from 'casai';
import type { FilePayload as FromJS } from 'casai/dist/types/result.js';
import type { FilePayload as FromDTS } from 'casai/dist/types/result.d.ts';
import { Output } from 'ai';
type Config<K extends ComponentKind, P extends PromptType> = ComponentConfig<K, P>;
declare const file: FilePayload;
const files: [FromJS, FromDTS] = [file, file];
declare const model: Config<'Embedder', 'text'>['model'];
void create.Embedder({ model }, fragment)({ value: 'hello' });
const agent = agentFromSettings({ model: 'test' });
void agent('hello');
void textAgentFromSettings({ model: 'test' }).run({ prompt: 'hello' });
// @ts-expect-error A broad configuration does not guarantee a configured prompt.
agent();
create.LLMAgent.asTool({ model: 'test', prompt: 'ready', prepareCall: request => request });
// @ts-expect-error The request must retain its normalized messages.
create.LLMAgent.asTool({ model: 'test', prompt: 'ready', prepareCall: () => ({ model: 'test' }) });
declare const custom: ReturnType<typeof Output.json> & Record<string, unknown>;
declare const complete: GenerateTextResult<{}, { id: string }, typeof custom>;
declare const streamed: StreamTextResult<{}, { id: string }, typeof custom>;
const history: import('ai').ModelMessage[] = complete.messageHistory;
void streamed.messageHistory;
const defaultText = (value: GenerateTextResult) => value.output satisfies string;
const oldSlot = (value: GenerateTextResult<{}, typeof custom>) => value.output satisfies string;
`;
  function checkLibrary(directory) {
    fs.writeFileSync(path.join(directory, 'library.ts'), library);
    fs.writeFileSync(path.join(directory, 'app.ts'), downstream);
    for (const source of [false, true]) for (const exact of [false, true]) {
      const args = [compiler, '--ignoreConfig', '--strict', '--target', 'ES2022', '--module', 'nodenext', '--skipLibCheck',
        '--exactOptionalPropertyTypes', String(exact), ...source ? ['--customConditions', 'casai-source'] : []];
      run(process.execPath, [...args, '--declaration', '--emitDeclarationOnly', '--outDir', 'out', 'library.ts'], directory);
      run(process.execPath, [...args, '--noEmit', 'app.ts'], directory);
    }
  }
  for (const directory of [temporary, isolated]) {
    checkLibrary(directory);
    for (const flags of [[], ['--conditions=casai-source']]) {
      run(process.execPath, [...flags, '--input-type=module', '-e',
        "import assert from 'node:assert/strict'; await assert.rejects(import('casai/dist/types/result.js'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });"], directory);
    }
  }
  for (const source of [false, true]) for (const exact of [false, true]) {
    run(process.execPath, ['node_modules/@typescript/native/bin/tsc', '--ignoreConfig', '--noEmit', '--strict',
      '--exactOptionalPropertyTypes', String(exact), '--skipLibCheck', '--target', 'ES2022',
      ...source ? ['--customConditions', 'casai-source'] : [],
      '--module', 'nodenext', '--moduleResolution', 'nodenext', '--types', 'node', 'consumer.ts']);
    console.log(`Packed ${source ? 'source program' : 'declarations'} passed with an explicit consumer compiler (exact optional properties: ${exact}).`);
  }
  run(process.execPath, ['consumer.mjs']);
  // An older provider beside pinned ai can place the detectors in separate package directories.
  npm(['install', '--ignore-scripts', '--no-audit', '--no-fund', 'ai@7.1.21', '@ai-sdk/openai@4.0.121', '@ai-sdk/provider-utils@5.0.82']);
  fs.copyFileSync(path.join(workspace, 'tests/fixtures/audio-mime-consumer.mjs'), path.join(temporary, 'audio-mime-consumer.mjs'));
  console.log(run(process.execPath, ['audio-mime-consumer.mjs']));
  // The shared installation can hide SDK-private names in inferred declarations.
  checkLibrary(temporary);
  console.log('Split SDK declaration export and downstream consumption passed in both optional modes.');
  const missingNative = path.join(temporary, 'node_modules/node-av');
  assert.ok(!fs.existsSync(missingNative), 'The optional native peer must not be installed by default.');
  console.log(run(process.execPath, [path.join(workspace, 'tests/fixtures/phase6-node-bundles.mjs'), '--dist']));
  fs.mkdirSync(missingNative);
  fs.writeFileSync(path.join(temporary, 'native-load-failure.mjs'), `import assert from 'node:assert/strict';
import { ConfigError, Transcriber } from 'casai';
import { MockTranscriptionModelV4 } from 'ai/test';
const model = new MockTranscriptionModelV4({ doStream: () => assert.fail('Unexpected dispatch') });
const inputAudioFormat = { type: 'audio/pcm', rate: 24000 };
const unsupported = process.argv[2] === 'node-av-lgpl';
for (const settings of [{ inputAudioFormat }, { fileAudioTarget: { format: 'wav', codec: 'pcm_s16le' } }]) {
  let reads = 0;
  const input = unsupported ? new ReadableStream({ pull(c) { reads++; c.close(); } }, { highWaterMark: 0 }) : new Uint8Array(4);
  const action = () => Transcriber.loadsAudio({ model, ...settings })(input);
  await assert.rejects(action, error => (error instanceof ConfigError) === unsupported
    && new RegExp(process.argv[2]).test(error.message));
  assert.equal(reads, 0);
  if (unsupported) assert.equal(input.locked, false);
}`);
  function installStub(name, code) {
    fs.writeFileSync(path.join(missingNative, 'package.json'), JSON.stringify({ name, type: 'module', main: 'index.js' }));
    fs.writeFileSync(path.join(missingNative, 'index.js'), code);
  }
  // Exercise the real worker boundary without downloading or evaluating a GPL build.
  const marker = path.join(temporary, 'unexpected-import');
  const markImport = "import { writeFileSync } from 'node:fs'; writeFileSync('unexpected-import', 'loaded');";
  installStub('node-av', markImport);
  run(process.execPath, ['native-load-failure.mjs', 'node-av-lgpl']);
  assert(!fs.existsSync(marker), 'The default distribution must be rejected before import.');
  installStub('node-av-lgpl', markImport);
  const override = path.join(missingNative, 'node-av.node');
  fs.writeFileSync(override, '');
  run(process.execPath, ['native-load-failure.mjs', 'node-av-lgpl']);
  assert(!fs.existsSync(marker), 'Local binding overrides must be rejected before import.');
  fs.unlinkSync(override);
  for (const flag of ['--enable-gpl', '--enable-nonfree', '--enable-libfdk-aac', '--enable-libx264', '--enable-libx265', '']) {
    installStub('node-av-lgpl', `export function getFFmpegInfo() { return { configuration: '${flag}' }; }`);
    run(process.execPath, ['native-load-failure.mjs', 'node-av-lgpl']);
  }
  console.log('Both native targets reject unsupported packages and builds before reading input.');
  installStub('node-av-lgpl', "throw new Error('installed native backend failed');\n");
  run(process.execPath, ['native-load-failure.mjs', 'installed native backend failed']);
  console.log(run(process.execPath, [path.join(workspace, 'tests/fixtures/phase6-node-bundles.mjs'), '--dist', '--broken']));
  for (const [name, entry, code, expected] of [
    ['missing entry', 'missing.js', '', 'missing.js'],
    ['missing transitive dependency', 'index.js', "import './missing-dependency.js';", 'missing-dependency.js'],
    ['asynchronous initialization', 'index.js', "await new Promise(resolve => setTimeout(resolve, 1)); throw new Error('async native initialization failed');", 'async native initialization failed'],
  ]) {
    fs.writeFileSync(path.join(missingNative, 'package.json'), JSON.stringify({ name: 'node-av-lgpl', type: 'module', exports: './' + entry }));
    fs.writeFileSync(path.join(missingNative, 'index.js'), code);
    run(process.execPath, ['native-load-failure.mjs', expected]);
    console.log(`Installed native ${name} retains its original error for both targets.`);
  }
  const native = process.env.CASAI_REVIEW_NATIVE_TARGET;
  const recordings = engine || process.env.CASAI_RECORDER_BROWSER || (!native && process.env.CASAI_REVIEW_CHROMIUM);
  if (recordings || native) {
    console.log(run(process.execPath, [path.join(workspace, 'tests/fixtures/phase6-browser.mjs'), '--dist']));
  }
  if (recordings) {
    console.log(run(process.execPath, [path.join(workspace, 'tests/fixtures/browser-media-contracts.test.mjs'), '--dist'], temporary, 420000));
  }
  console.log('Packed consumer passed without workspace resolution.');
}

checkPackage().finally(() => {
  assert.equal(path.dirname(fixtureRoot), tempRoot);
  assert.ok(path.basename(fixtureRoot).startsWith('casai-package-'));
  fs.rmSync(fixtureRoot, { recursive: true, force: true });
});
