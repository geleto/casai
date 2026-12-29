import { create, z } from 'casai';
import type { ComponentConfig } from 'casai';
import type { EmbeddingModel, ImageModel, LanguageModel, ModelMessage } from 'ai';
import { expectEqual } from './assert.js';

declare const embedding: EmbeddingModel;
declare const imageModel: ImageModel;
declare const languageModel: LanguageModel;
declare const uncheckedModel: any;

// A missing required setting and an unknown key must not cancel each other's diagnostics.
// @ts-expect-error Misspelled model.
create.Embedder({ modle: embedding });
// @ts-expect-error Missing model.
create.Embedder({});
// @ts-expect-error Unknown setting beside a valid model.
create.Embedder({ model: embedding, modle: embedding });
create.Embedder({ model: uncheckedModel });

declare const models: { [K in 'ImageGenerator' | 'Reranker' | 'Transcriber' | 'SpeechGenerator' | 'Translator' | 'VoiceAgentBackend' | 'Decision']: ComponentConfig<K>['model'] };
// @ts-expect-error Misspelled model.
create.ImageGenerator({ modle: models.ImageGenerator });
// @ts-expect-error Misspelled model.
create.Reranker({ modle: models.Reranker });
// @ts-expect-error Misspelled model.
create.Transcriber({ modle: models.Transcriber });
// @ts-expect-error Misspelled model.
create.Transcriber.asStream({ modle: models.Transcriber });
// @ts-expect-error Misspelled model.
create.SpeechGenerator({ modle: models.SpeechGenerator });
// @ts-expect-error Misspelled model.
create.SpeechGenerator.asStream({ modle: models.SpeechGenerator });
// @ts-expect-error Misspelled model.
create.Translator.asStream({ modle: models.Translator });
// @ts-expect-error Misspelled model.
create.VoiceAgentBackend({ modle: models.VoiceAgentBackend });
// @ts-expect-error Misspelled model; supplying another required setting must not hide it.
create.Decision({ modle: models.Decision, questions: { ready: { type: 'boolean' } } });

const agent = create.LLMAgent({ model: languageModel, prompt: 'configured' });

declare const speechModel: import('ai').SpeechModel;
const payloadSpeech = create.SpeechGenerator.asTool({ model: speechModel, context: { secret: 'private' },
	inputSchema: z.object({ text: z.string().transform(value => value.toUpperCase()) }) });
const _payloadResult = payloadSpeech({ text: 'hello' });
expectEqual<Awaited<typeof _payloadResult>, import('casai').SpeechResult>();
const _payloadRun = payloadSpeech.run({ context: { text: 'hello' } });
expectEqual<Awaited<typeof _payloadRun>, import('casai').SpeechResult>();
const _explicitSource = payloadSpeech.run({ text: 'literal', context: { text: 'hello' } });
expectEqual<Awaited<typeof _explicitSource>, import('casai').SpeechResult>();
const _positionalSource = payloadSpeech('literal', { text: 'hello' });
expectEqual<Awaited<typeof _positionalSource>, import('casai').SpeechResult>();
// @ts-expect-error Required payload remains required even with an authored source.
void payloadSpeech('literal');
// @ts-expect-error Payload uses schema text, not the transformed output.
void payloadSpeech({ text: ['hello'] });
// @ts-expect-error Private configured properties are not payload fields.
void payloadSpeech({ text: 'hello', secret: 'changed' });
const extraPayload = { text: 'hello', extra: true };
// @ts-expect-error Closed tools reject undeclared keys even in variables.
void payloadSpeech(extraPayload);
// @ts-expect-error Required payload cannot be omitted.
void payloadSpeech();
// @ts-expect-error Required payload cannot be omitted on named calls.
void payloadSpeech.run({});

// A tool can parse a query into documents. An optional selector must retain both results.
const rankSettings = { model: models.Reranker, query: 'configured', documents: ['fallback'],
	inputSchema: z.object({ query: z.string().transform(query => ({ query, documents: [{ id: 1 }] })) }) };
const _parsedRank = create.Reranker.asTool(rankSettings)({ query: 'input' });
expectEqual<Awaited<typeof _parsedRank>['ranking'][number]['document'], { id: number }>();
const _enabledTool = create.Config.asTool({});
declare const optionalTool: Partial<typeof _enabledTool.config>;
const _eitherRank = create.Reranker(rankSettings, { config: optionalTool }).run({ context: { query: 'input' } });
expectEqual<Awaited<typeof _eitherRank>['ranking'][number]['document'], string | { id: number }>();

const payloadImage = create.ImageGenerator.asTool({ model: imageModel, inputSchema: z.object({ prompt: z.string() }) });
void payloadImage({ prompt: 'cat' });
void payloadImage.run({ prompt: { text: 'authored', images: [] }, context: { prompt: 'payload' } });
// @ts-expect-error A plain tool object is payload; structured authored sources use run().
void payloadImage({ text: 'authored', images: [] });
const payloadAudio = create.Transcriber.asTool({ model: models.Transcriber, inputSchema: z.object({ audio: z.string() }) });
void payloadAudio({ audio: 'AQI=' });
void payloadAudio(new URL('https://example.com/audio.wav'), { audio: 'AQI=' });
declare const maybePrompt: string | undefined;
declare const maybeHistory: readonly ModelMessage[] | undefined;
void agent(maybePrompt);
void agent({}, maybeHistory);
void agent(maybePrompt, {}, maybeHistory);

const historyTemplate = create.LLMAgent.withTemplate({ model: languageModel, prompt: 'Configured' });
void historyTemplate(maybeHistory);
void historyTemplate([{ role: 'user', content: '{{ literal }}' }]);
declare const sourceOrHistory: string | readonly ModelMessage[];
declare const previousHistory: ModelMessage[];
void historyTemplate(sourceOrHistory);
void agent(sourceOrHistory);
void agent(maybeHistory);
void agent(previousHistory);
void agent.run({ prompt: previousHistory, messageHistory: previousHistory });
declare const invalidHistoryArguments: [readonly ModelMessage[]] | [readonly ModelMessage[], readonly ModelMessage[]];
// @ts-expect-error Every tuple alternative must be valid; rendered agents take one history.
void historyTemplate(...invalidHistoryArguments);
// @ts-expect-error A second history is not a context object on a rendered agent.
void historyTemplate(previousHistory, previousHistory);
// @ts-expect-error Plain agents also accept one positional history, never two arrays.
void agent(previousHistory, previousHistory);
// @ts-expect-error Plain-agent history cannot precede positional context.
void agent(previousHistory, { text: 'value' });
void historyTemplate('New {{ text }}', { text: 'value' }, maybeHistory);
void historyTemplate.run({ prompt: [{ role: 'user', content: '{{ text }}' }], context: { text: 'value' } });
// @ts-expect-error Positional arrays are history, so context must precede them.
void historyTemplate([{ role: 'user', content: '{{ text }}' }], { text: 'value' });
const historyOnly = create.LLMAgent.withTemplate({ model: languageModel });
void historyOnly([{ role: 'user', content: 'literal' }]);
// @ts-expect-error Without a configured prompt, some history or new source is required.
void historyOnly();
const historyPayload = create.LLMAgent.withTemplate({ model: languageModel, inputSchema: z.object({ value: z.string() }) });
void historyPayload({ value: 'payload' }, [{ role: 'user', content: 'literal' }]);
// @ts-expect-error History cannot satisfy required application payload fields.
void historyPayload([{ role: 'user', content: 'literal' }]);
const _reflectedAgent: Parameters<typeof agent> = ['hello'];
const requiredPrompt = create.LLMAgent({ model: languageModel });
void requiredPrompt(previousHistory);
void requiredPrompt({}, previousHistory);
const requiredPayload = create.LLMAgent({ model: languageModel, inputSchema: z.object({ value: z.string() }) });
void requiredPayload({ value: 'payload' }, previousHistory);
// @ts-expect-error History cannot satisfy the required application payload on a plain agent.
void requiredPayload(previousHistory);
// @ts-expect-error Undefined cannot replace a missing configured prompt.
void requiredPrompt(maybePrompt);

const image = create.ImageGenerator({ model: imageModel });
void image('cat', ['reference'], 2);
void image(undefined, ['reference'], 2);
void image(['reference'], 2);
void image('cat', ['reference'], 'mask', 2);
const preparedImage = create.ImageGenerator.withTemplate({ model: imageModel, prompt: '{{ subject }}', inputSchema: z.object({ subject: z.string() }) });
void preparedImage({ subject: 'cat' }, ['reference'], 2);
// @ts-expect-error A numeric count does not supply the required context.
void preparedImage(2);

function timed<Args extends any[], Result>(fn: (...args: Args) => Promise<Result>) {
	return (...args: Args) => fn(...args);
}
function identity<F extends (...args: any[]) => Promise<any>>(fn: F): F { return fn; }
const embedder = create.Embedder({ model: embedding });
const _reflected: Parameters<typeof embedder> = ['hello'];
void timed(embedder)('hello');
void identity(embedder)('hello');
// @ts-expect-error Reflection must not erase native input checking.
void timed(embedder)(3);
const prepared = create.Embedder.withFunction({ model: embedding, inputSchema: z.object({ name: z.string() }), input: ({ name }) => name });
void timed(prepared)({ name: 'Ada' });
void identity(prepared)({ name: 'Ada' });
// @ts-expect-error Wrapping must not erase configured schema requirements.
void identity(prepared)({});
const _stringEmbedding = embedder('text');
const _listEmbedding = embedder(['text']);
expectEqual<Awaited<typeof _stringEmbedding>, import('ai').EmbedResult>();
expectEqual<Awaited<typeof _listEmbedding>, import('ai').EmbedManyResult>();
