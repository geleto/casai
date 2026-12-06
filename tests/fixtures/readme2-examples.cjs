// Extract canonical documentation examples verbatim into the existing consumer profiles.
// Setup supplies application dependencies; fragments receive a concrete component host.
// Keep this entry point/cache name for existing check tooling. Future APIs are
// explicitly marked in documentation.md. No example executes or calls a model.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const destination = path.join(root, '.cache/readme2');
const documentationSources = require('./documentation-sources.cjs');
const readme = documentationSources.map(source => source.text).join('\n\n');
const exampleSources = new Map(documentationSources.flatMap(source =>
  [...source.text.matchAll(/<!-- typecheck: ([\w-]+) -->/g)].map(([, name]) => [name, source.file])));
const fixtures = {
  'first-workflow': { prelude: false },
  'revision-workflow': { prelude: false },
  'switch-components': { prelude: false },
  rag: { prelude: false },
  'current-bound-tool': {},
  'quick-start': { prelude: false },
  'quick-extract': { includes: ['quick-start'], prelude: false },
  'quick-workflow': { includes: ['quick-extract'], prelude: false },
  'configured-prompt': {},
  'template-defaults': {},
  'template-prompt': {},
  'function-prompt': {},
  'async-prompt': {},
  'run-overrides': { includes: ['quick-start'], prelude: false },
  'config-inheritance': {},
  'config-source-tool-modifiers': {},
  'config-inspection': { includes: ['config-inheritance'] },
  template: {},
  'loaded-template': {},
  script: {},
  'script-iterable': {},
  function: {},
  'function-stream': {},
  complete: {},
  structured: {},
  tools: {},
  streaming: {},
  'explicit-text': {},
  'explicit-array': {},
  'research-then-stream': { setup: `const lookup = tool({ inputSchema: z.object({ query: z.string() }), execute: ({ query }) => query });` },
  'agent-tool': { setup: "import { isStepCount } from 'ai';" },
  'coded-tools': {},
  'model-script-tools': { includes: ['coded-tools'], setup: "import { isStepCount } from 'ai';" },
  'private-tool-context': {},
  'tool-context': {},
  'bound-tool': { includes: ['tool-context'], setup: "import { ToolLoopAgent } from 'ai';" },
  'execution-options-type': {},
  'execution-options': { before: 'create.Function({ context: { factor: 3 }, inputSchema: z.object({ value: z.number() }),', after: '});' },
  'forward-cancellation': {
    setup: `const db = { find: (id: string) => id };
const lookup = create.Function.asTool({ inputSchema: z.object({ id: z.string() }), context: { db },
  toolContextSchema: z.object({ db: z.custom<typeof db>() }), execute: ({ id, db }) => db.find(id) });
const pipeline = create.Script({ inputSchema: z.object({ id: z.string() }), tools: { lookup }, toolsContext: { lookup: { db } }, script: 'return lookup(id=id)' });`,
    before: 'create.Function({ inputSchema: z.object({ id: z.string() }), context: { db },', after: '});',
  },
  approvals: { includes: ['tools'] },
  continuation: { includes: ['approvals'] },
  'continuation-denial': { includes: ['approvals'] },
  'template-context': {},
  filters: {},
  'loaded-agent': {},
  'custom-loader': {},
  'loader-composition': { prelude: false, setup: `const sharedLoader = { load: (name: string) => name };
const localLoader = { load: (name: string) => name };` },
  'render-options': {},
  'caller-signal': { includes: ['quick-start'], prelude: false, before: '{', after: '}' },
  observers: {},
  hooks: { setup: `const search = tool({ inputSchema: z.object({ query: z.string() }), execute: ({ query }) => query });` },
  'native-context': { includes: ['hooks'] },
  'context-timeout': { before: "create.LLMAgent({ model, inputSchema: z.object({ detail: z.enum(['deep', 'brief']) }),", after: '});' },
  orchestration: {},
  presentation: { includes: ['orchestration'] },
  recovery: { includes: ['orchestration'] },
  history: {},
  'history-run': { includes: ['history'] },
  'rendered-history': { setup: "import type { ModelMessage } from 'ai';" },
  vision: { setup: 'declare const visionModel: LanguageModel;' },
  'streamed-pdf-reference': { setup: 'declare const pdfStream: ReadableStream<Uint8Array>;' },
  'native-image-previews': {},
  'native-methods': {},
  ui: {},
  'dynamic-instructions': {},
  'step-timeout': { before: 'create.LLMAgent({ model,', after: '});' },
  'pure-transform': {},
  'input-defaults': {},
  'parsed-input': {},
  'open-input': {},
  'stream-errors': {},
  'grouped-errors': { prelude: false },
  'type-checking': {},
  'agent-config-annotations': {},
  'agent-tool-config-inference': {},
  'mock-workflow': {},
  'protected-url-transcription': { setup: "declare const transcriptionModel: Parameters<typeof import('ai').transcribe>[0]['model'];" },
  'multimodal-media-schema': {},
  'multimodal-media-tool': { setup: 'declare const pngBase64: string;' },
  'agent-media-function': { setup: 'declare const mediaModel: LanguageModel;' },
};
const componentFixtures = {
  'multimodal-template': {}, decision: {}, embedder: {}, 'embedding-settings': { includes: ['embedder'] },
  reranker: {}, 'retrieval-tool': {}, 'image-generator': {}, 'image-style-tool': {}, 'image-preparer': {},
  'image-edit': { includes: ['image-generator'] }, 'image-template': { setup: "import { readFile } from 'node:fs/promises';" },
  transcriber: {}, 'transcriber-url': {}, 'streaming-transcriber': {}, 'transcribe-video-track': {}, 'shared-recording-config': {}, 'translate-wav-file': { setup: 'declare const wavFile: File;' },
  'translate-channel-samples': { includes: ['translate-wav-file'], setup: 'declare const recording: AudioBuffer;' },
  'configured-live-input': {}, 'transcription-tool': {}, speech: {}, 'speech-response': { includes: ['speech'] },
  'streaming-speech': {}, 'streaming-translation': {}, 'completed-streaming-speech': {}, 'completed-translation': {}, 'voice-token': {}, 'voice-relay-errors': {},
  'voice-live': {}, 'voice-relay': { includes: ['voice-live'] }, 'image-tool-preparer': {},
  'image-storage-tool': { includes: ['image-generator'] },
};
Object.assign(fixtures, componentFixtures);
const componentPrelude = `declare const visionModel: LanguageModel;
declare const decisionModel: Parameters<typeof import('ai').experimental_decide>[0]['model'];
declare const embeddingModel: Parameters<typeof import('ai').embed>[0]['model'];
declare const rerankingModel: Parameters<typeof import('ai').rerank>[0]['model'];
declare const imageModel: Parameters<typeof import('ai').generateImage>[0]['model'];
declare const transcriptionModel: Parameters<typeof import('ai').transcribe>[0]['model'];
declare const streamingTranscriptionModel: Parameters<typeof import('ai').experimental_streamTranscribe>[0]['model'];
declare const speechModel: Parameters<typeof import('ai').generateSpeech>[0]['model'];
declare const streamingSpeechModel: Parameters<typeof import('ai').experimental_streamSpeech>[0]['model'];
declare const translationModel: Parameters<typeof import('ai').experimental_streamTranslate>[0]['model'];
declare const realtimeModel: import('ai').Experimental_RealtimeModel;
declare const liveModel: import('ai').Experimental_RealtimeModel;
declare const styleReferences: Uint8Array[];
declare const otherReferences: Uint8Array[];
declare const audioStream: ReadableStream<Uint8Array>;
declare const authorizedRecordingUrl: URL;
declare const recordingPcm: Uint8Array;
declare const requestAudio: ReadableStream<Uint8Array>;
declare const request: Request;
declare function sendAudio(chunk: string | Uint8Array, format: { type: string; rate?: number | undefined }): Promise<void>;
declare const offerSdp: string;
declare function searchPolicies(query: string): Promise<string[]>;
declare function searchIndex(vector: number[]): Promise<string[]>;
declare function openRecordingAsPcmStream(id: string, options: { signal?: AbortSignal | undefined }): Promise<ReadableStream<Uint8Array>>;
declare const authenticatedAccount: { id: string };
const lookupOrder = create.Function.asTool({ inputSchema: z.object({ orderId: z.string() }), toolContextSchema: z.object({ accountId: z.string() }), context: { accountId: 'server' }, execute: ({ orderId }) => orderId });
declare const toolCallId: string;
declare const toolName: 'lookupOrder';
declare const args: unknown;
declare const mediaStore: { put(bytes: Uint8Array, options: { mediaType: string }): Promise<string> };`;
const fences = [...readme.matchAll(/(?:<!-- (typecheck|typecheck-skip): ([\w-]+) -->\s*)?```typescript\r?\n([\s\S]*?)\r?\n```/g)];
assert.ok(fences.every(([, kind]) => kind), 'Every TypeScript example needs a typecheck or typecheck-skip marker');
const current = fences.filter(([, kind]) => kind === 'typecheck');
const blocks = new Map(current.map(([, , name, source]) => [name, source]));
assert.equal(blocks.size, current.length, 'Typecheck markers must be unique');
assert.deepEqual([...blocks.keys()].sort(), Object.keys(fixtures).sort(), 'Documentation markers must match the fixture inventory');
const skipped = fences.filter(([, kind]) => kind === 'typecheck-skip');
assert.deepEqual(skipped.map(([, , name]) => name).sort(), ['native-streaming', 'native-streaming', 'native-streaming', 'video-generator', 'voice-agent-client'], 'Future API skips must remain explicit and inventoried');
// Former current-only examples remain contract regressions, without retaining
// a second user guide. The small README shares a checked canonical example.
const currentFixtures = {
  'text-interchange': {},
  'structured-interchange': {},
  'current-quick-start': { prelude: false },
  'current-config-inheritance': {},
  'current-input-defaults': {},
  'current-coded-components': {},
  'current-calls-history': { setup: `import type { ModelMessage } from 'ai';
const writer = create.LLMAgent.withTemplate({ model, prompt: 'Explain {{ topic }}.', inputSchema: z.object({ topic: z.string() }) });
declare const previousHistory: ModelMessage[];` },
  'current-hooks': { setup: 'declare const fastModel: LanguageModel;\ndeclare const capableModel: LanguageModel;' },
  'current-sdk-ui': { setup: "declare const uiMessages: import('ai').UIMessage[];" },
  'current-agent-tool': {},
};
const implemented = fs.readFileSync(path.join(root, 'tests/fixtures/documentation-regressions.md'), 'utf8');
const implementedBlocks = [...implemented.matchAll(/(?:<!-- (typecheck): ([\w-]+) -->\s*)?```typescript\r?\n([\s\S]*?)\r?\n```/g)];
assert.ok(implementedBlocks.every(([, kind]) => kind), 'Every README TypeScript example needs a typecheck marker');
assert.equal(new Set(implementedBlocks.map(([, , name]) => name)).size, implementedBlocks.length, 'README typecheck markers must be unique');
const currentOnlyNames = [];
for (const [, , name, code] of implementedBlocks) {
  if (blocks.has(name)) {
    assert.equal(code.replaceAll('\r\n', '\n'), blocks.get(name).replaceAll('\r\n', '\n'), `Shared README example changed: ${name}`);
  } else {
    assert.ok(Object.hasOwn(currentFixtures, name), `Missing README fixture: ${name}`);
    blocks.set(name, code);
    currentOnlyNames.push(name);
  }
}
assert.deepEqual(currentOnlyNames.sort(), Object.keys(currentFixtures).sort(), 'README-only markers must match the fixture inventory');
Object.assign(fixtures, currentFixtures);
const readmeBlocks = [...fs.readFileSync(path.join(root, 'README.md'), 'utf8').matchAll(/(?:<!-- (typecheck): ([\w-]+) -->\s*)?```typescript\r?\n([\s\S]*?)\r?\n```/g)];
assert.ok(readmeBlocks.length && readmeBlocks.every(([, kind]) => kind), 'Every README example must be checked');
for (const [, , name, code] of readmeBlocks) assert.equal(code.replaceAll('\r\n', '\n'), blocks.get(name)?.replaceAll('\r\n', '\n'), `Shared README example changed: ${name}`);
const prelude = `import { create, z, streamSchema, textStreamSchema, collectTextStream } from 'casai';
import { Output, tool, type LanguageModel } from 'ai';
declare const model: LanguageModel;
`;
function source(name, included = new Set()) {
  if (included.has(name)) return '';
  included.add(name);
  const fixture = fixtures[name];
  return (fixture.includes ?? []).map(dependency => source(dependency, included)).join('\n') + '\n'
    + [fixture.setup, fixture.before, blocks.get(name), fixture.after].filter(Boolean).join('\n');
}
fs.mkdirSync(destination, { recursive: true });
for (const name of fs.readdirSync(destination)) {
  if (name.endsWith('.ts') && !Object.hasOwn(fixtures, name.slice(0, -3))) fs.unlinkSync(path.join(destination, name));
}
for (const [name, fixture] of Object.entries(fixtures)) {
  const file = path.join(destination, name + '.ts');
  const content = `// Generated from ${Object.hasOwn(currentFixtures, name) ? 'tests/fixtures/documentation-regressions.md' : exampleSources.get(name)}; shared README examples are checked for equality.\n`
    + (fixture.prelude === false ? '' : prelude) + (name in componentFixtures ? componentPrelude : '') + source(name) + '\n';
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== content) fs.writeFileSync(file, content);
}
console.log(`Prepared ${current.length} chapter/article examples and ${currentOnlyNames.length} retained regressions; ${readmeBlocks.length} shared README example checked; ${skipped.length} future-API examples explicitly skipped.`);
