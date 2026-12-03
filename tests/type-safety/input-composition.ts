import { Config, Decision, Embedder, create, ImageGenerator, LLMAgent, Reranker, SpeechGenerator, Transcriber, Translator, z } from 'casai';
import type { Agent, GeneratedFile, ModelMessage } from 'ai';
import type { Readable } from 'node:stream';
import { expectEqual, expectType } from './assert.js';

declare const language: import('ai').LanguageModel, embedding: import('ai').EmbeddingModel, ranking: import('ai').RerankingModel;
declare const image: import('ai').ImageModel, transcription: import('ai').TranscriptionModel;
declare const speech: Parameters<typeof import('ai').experimental_streamSpeech>[0]['model'];
declare const translation: Parameters<typeof import('ai').experimental_streamTranslate>[0]['model'];
declare const decision: Parameters<typeof import('ai').experimental_decide>[0]['model'];
declare const bytes: AsyncIterable<Uint8Array>, node: Readable, file: GeneratedFile, selected: File;
const format = { type: 'audio/pcm', rate: 24000 } as const;
const documents = [{ id: 'a', labels: ['read', 'first'] }, { id: 'b', labels: [] }] as const;
const rank = Reranker({ model: ranking, query: 'find', documents });
void rank().then(_result => { expectEqual<typeof _result.ranking[number]['document'], typeof documents[number]>(); });
void Reranker({ model: ranking })('find', documents).then(_result => { expectEqual<typeof _result.originalDocuments[number], typeof documents[number]>(); });
void Reranker.withFunction({ model: ranking, query: () => ({ query: 'find', documents }) })();
// @ts-expect-error The SDK selects one document kind for the whole batch.
void rank.run({ documents: ['text', ...documents] as const });
const labels = ['one', 'two'] as const;
void Embedder({ model: embedding })(labels).then(result => { expectType<number[][]>(result.embeddings); });
// @ts-expect-error A zero-argument tool still needs its embedding input.
Embedder.asTool({ model: embedding });
// @ts-expect-error A zero-argument reranker still needs documents.
Reranker.asTool({ model: ranking, query: 'q' });
const schemaRank = Reranker.asTool({ model: ranking, inputSchema: z.object({ query: z.string().transform(query => ({ query, documents })) }) });
void schemaRank({ query: 'find' });
void schemaRank.run({ context: { query: 'find' } });
// @ts-expect-error Replacing the parsed pair with a string requires separate documents.
void schemaRank('replacement', { query: 'find' });
void schemaRank.execute({ query: { query: 'find', documents } }, { toolCallId: 'rank', messages: [], context: undefined });
// @ts-expect-error String queries in a finished tool need configured documents.
Reranker.asTool({ model: ranking, inputSchema: z.object({ query: z.string() }) });

const images = [file, selected, new URL('https://example.test/image')] as const;
void ImageGenerator.asTool({ model: image, images });
void ImageGenerator({ model: image })('edit', images, file);
void ImageGenerator.withFunction({ model: image, prompt: () => ({ images, mask: selected }) })();
const edit = ImageGenerator.withFunction({ model: image, inputSchema: z.object({ subject: z.string() }), prompt: ({ subject }) => subject }, Config({ images }));
const mask = { mediaType: 'image/png', base64: 'AQID' };
void edit({ subject: 'edit' }, file);
void edit({ subject: 'edit' }, mask);
// @ts-expect-error The first record still has to supply the preparer's required context.
void edit({}, file);
void ImageGenerator({ model: image, prompt: 'edit', images })(mask);
const attachment = { type: 'file' as const, data: { type: 'data' as const, data: selected }, filename: undefined };
const message = { role: 'user' as const, content: [attachment] };
declare const history: readonly ModelMessage[];
const agent = LLMAgent({ model: language, prompt: history, prepareCall(request) { expectType<ModelMessage[]>(request.messages); return request; } });
void agent.generate({ messages: [message] }).then(result => { expectType<ModelMessage[]>(result.messageHistory); });
void agent.stream({ prompt: [message] });
void agent.run({ prompt: message });
void agent.resume([...history, message]);
void LLMAgent.withTemplate({ model: language, prompt: [message] })();
void LLMAgent.withFunction({ model: language, prompt: () => history })();
expectType<Agent>(agent);
void Decision({ model: decision, questions: {}, state: [attachment] })();
// @ts-expect-error Native inline file data requires a tagged slot to select a File.
void agent.run({ prompt: { role: 'user', content: [{ type: 'file', mediaType: 'application/pdf', data: selected }] } });
for (const source of [bytes, node]) {
	void Transcriber({ model: transcription })(source, format);
	void Transcriber.asStream({ model: transcription }).run({ audio: { type: 'file', data: source, mediaType: 'audio/flac' } });
	void Transcriber.loadsAudio({ model: transcription, inputAudioFormat: format })(source);
	void Translator.asTool({ model: translation, targetLanguage: 'fr', audio: file, inputAudioFormat: format })(source);
}
// @ts-expect-error A bare iterator is live audio and needs a format.
void Transcriber({ model: transcription })(bytes);
// @ts-expect-error Preparing headerless streamed bytes with a supplied layout requires its encoding.
void Transcriber({ model: transcription, inputAudioFormat: format, sourceFormat: { channels: 1, sampleRate: 48000 } })(bytes);
// @ts-expect-error A serialized audio record uses the named input.
void Transcriber({ model: transcription, inputAudioFormat: format })({ mediaType: 'audio/pcm', base64: 'AAA=' });
declare const tokens: AsyncIterable<string>;
void SpeechGenerator.asTool({ model: speech, text: 'configured' })(tokens);
// @ts-expect-error Unlabelled text chunks cannot supply an encoded upload.
void Transcriber({ model: transcription }).run({ audio: { type: 'file', data: tokens, mediaType: 'audio/flac' } });

const fixed = create.Function.asTool({ context: { tenant: 'configured' }, execute: ({ tenant }) => tenant.length,
	needsApproval(_input) { expectEqual<typeof _input, Record<string, never>>(); return false; },
	onInputAvailable({ input: _input }) { expectEqual<typeof _input, Record<string, never>>(); }, inputExamples: [{ input: {} }] });
const options = { context: undefined, messages: [], toolCallId: 'test' };
void fixed.execute({}, options);
// @ts-expect-error No declared public input.
void fixed.execute({ extra: 1 }, options);
// @ts-expect-error Configured context is private.
void fixed({ tenant: 'caller' });
// @ts-expect-error Examples must match the empty public schema.
create.Function.asTool({ execute: () => 1, inputExamples: [{ input: { x: 1 } }] });
const parent = create.Function.asTool({ inputSchema: z.object({ x: z.string() }), execute: ({ x }) => x });
const cleared = create.Function({ inputSchema: undefined, execute: () => 'fixed' }, parent);
void cleared();
// @ts-expect-error An explicitly cleared schema removes x.
void cleared({ x: 'no' });
const restored = create.Function({ inputSchema: z.object({ y: z.number() }), execute: ({ y }) => y }, cleared);
void restored({ y: 2 });
const fragment = Config({ toolContextSchema: z.object({ factor: z.number() }), execute: ({ factor }) => factor ?? 1 });
const bound = create.Function.asTool({}, fragment).bindToolContext({ factor: 3 });
// @ts-expect-error Binding private context does not publish it.
void bound.tool.execute!({ factor: 2 }, { ...options, context: bound.context });
const workflow = create.Function({ tools: { fixed }, execute: ({ fixed }) => {
	// @ts-expect-error Injected tools use the same closed schema.
	void fixed({ extra: 4 });
	return fixed();
} });
void workflow();

const selectedPart: import('casai').SelectedFilePart = attachment;
const selectedHistory: readonly import('casai').PromptMessage[] = [message];
void agent.resume(selectedHistory);
void Decision({ model: decision, questions: {}, state: [
	{ type: 'text', text: 'inspect' }, { type: 'file', data: { type: 'data', data: selected }, mediaType: 'image/png' },
	selectedPart,
] });
void Config.asTool({ inputSchema: z.object({ q: z.string() }), execute: ({ q }) => q,
	needsApproval: input => input.q.length > 0, onInputAvailable: ({ input }) => { expectType<string>(input.q); } });
void Config.asTool({ execute: () => 1, needsApproval: input => { expectType<Record<string, never>>(input); return false; } });

const descriptorParent = Config.asTool({ inputSchema: z.object({ q: z.string() }) });
void Config({ needsApproval: input => input.q.length > 0 }, descriptorParent);
