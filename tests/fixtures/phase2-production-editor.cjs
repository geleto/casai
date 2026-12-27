// Exercise production factory completion and diagnostics through source and package declarations.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const { createMessageConnection, StreamMessageReader, StreamMessageWriter } = require('vscode-jsonrpc/node');
const base = path.resolve(__dirname, '../..');

const source = `
import { create, z, textStreamSchema } from 'casai';
import { tool, Output } from 'ai';
import type { LanguageModel } from 'ai';
const modeFragments = {"text": create.Config.withText({}),"async-template": create.Config.withTemplate({}),"async-script": create.Config.withScript({}),"function": create.Config.withFunction({}),"text-name": create.Config.loadsText({}),"async-template-name": create.Config.loadsTemplate({}),"async-script-name": create.Config.loadsScript({})};
type SourceMode<P extends keyof typeof modeFragments> = (typeof modeFragments)[P]["config"];

const presenceInput = z.object({ value: z.string().transform(Number), count: z.number().default(1) });
declare const optionalSchema: { inputSchema?: typeof presenceInput };
declare const schemaEnabled: boolean;
const spreadSchema = schemaEnabled ? { inputSchema: presenceInput } : {};
create.Function({ ...optionalSchema, execute: input => {
  input./*optionalSchemaBody*/value;
  input.value/*optionalSchemaValue*/;
  input.count/*optionalSchemaDefault*/;
  return input.value;
} });
create.Function({ ...spreadSchema, execute: input => input.value/*spreadSchemaValue*/ });
create.Function({ inputSchema: presenceInput, execute: input => input.value/*definiteSchemaValue*/ });
create.Config({ ...spreadSchema, execute: input => {
  input./*configSchemaBody*/value;
  input.value/*configSchemaValue*/;
  input.count/*configSchemaDefault*/;
  return input.value;
} });
create.Config({ inputSchema: presenceInput, execute: input => input.value/*configDefiniteSchemaValue*/ });
const optionalConfigParent = create.Config(optionalSchema);
create.Config({ execute: input => input.value/*parentConfigSchemaValue*/ }, optionalConfigParent);
const enumConfig = create.Config({ output: Output.choice({ options: ['YES', 'NO'] }) });
declare const mutableEnumValue: Awaited<ReturnType<typeof enumConfig.config.output.parseCompleteOutput>>;
mutableEnumValue/*mutableConfigEnum*/;
const operation = create.Function({
  inputSchema: z.looseObject({ value: z.number(), factor: z.string().transform(Number), map: z.function({ input: [z.number()], output: z.number() }).optional() }),
  context: { factor: '3', db: 'private' },
  execute: input => { input./*implementation*/factor; return input.factor; }
});
operation({ /*call*/ }); // expected: value
operation.run({ context: { /*run*/ } }); // expected: value
operation({ value: 2, map: value => value/*parameter*/ });
operation.run({ context: { value: 2, factor: '4', map: value => value/*override*/ } });
operation({ value: 2, db: 'attacker' }); // expected: db
operation({ value: 2, factor: 3 }); // error
operation({ value: 2, factor: undefined, map: value => value }); // error
const closed = create.Function({ inputSchema: z.object({ value: z.number() }), execute: input => input.value });
closed({ value: 2, requestId: 'extra' }); // expected: requestId
const plain = create.Function({ context: { db: 'private' }, execute: (input: { query: string; db: string }) => input.query });
plain({ /*plain*/ }); // expected: query
plain({ query: 'ok', db: 'attacker' }); // expected: db
create.Function.asTool({ inputSchema: z.object({ query: z.string() }), execute: input => plain(input) });
declare const indexedPrivate: { query: string; db: string; [key: string]: unknown };
plain(indexedPrivate); // expected: db
plain.run({ context: indexedPrivate }); // expected: db
const branches = z.union([z.strictObject({ mode: z.literal('a'), a: z.number() }), z.strictObject({ mode: z.literal('b'), b: z.string() })]);
const branch = create.Function({ inputSchema: branches, context: { mode: 'a', a: 2 } as const, execute: input => input.mode });
branch({ mode: 'b', b: 'ok' }); // expected: a
const namedTool = create.Function.asTool({ inputSchema: z.object({ text: z.string() }), execute: input => input.text.length });
create.Function.asTool({ inputSchema: z.looseObject({ text: z.string() }), execute: () => 1 }); // error
create.Function({ inputSchema: z.object({ count: z.string().transform(Number) }), context: { label: 'ready' },
  schema: z.string().transform(Number), execute: input => {
    input./*producer*/label;
    return String(input.count);
  } });
create.Function({ tools: { toString: namedTool }, execute: input => {
  input./*prototypeMember*/toString({ text: 'ok' });
  return input.toString({ /*prototypeCall*/ }); // expected: text
} });
const fragment = create.Config({ tools: { toString: namedTool }, execute: input => {
  input./*fragmentMember*/toString({ text: 'ok' });
  return input.toString({ /*fragmentCall*/ }); // expected: text
} });
create.Function({}, fragment)();
const contextualTool = create.Function.asTool({ inputSchema: z.object({}), context: { factor: 1 },
  toolContextSchema: z.object({ factor: z.string().transform(Number) }), execute: input => input.factor });
const contextOwner = create.Function({ tools: { contextualTool }, toolsContext: { contextualTool: { factor: '2' } },
  execute: input => input.contextualTool({}) });
contextOwner.run({ toolsContext: { contextualTool: { /*toolContext*/ } } }); // expected: factor
contextOwner.run({ toolsContext: { contextualTool: undefined } }); // expected: contextualTool
const unknownContexts = { toolsContext: { contextualTool: { factor: '3' }, typo: {} } };
contextOwner.run(unknownContexts); // expected: typo
const templateTool = create.Template.asTool({ template: 'ready', inputSchema: z.object({}) });
create.Function({ tools: { templateTool }, execute: async input => {
  const text = await input.templateTool({});
  return text./*helperResult*/toUpperCase();
} });
const dependency = create.Function.asTool({ inputSchema: z.object({}),
  context: { db: (): string => 'trusted' }, execute: input => input.db() });
const dependencyOwner = create.Function({ tools: { dependency }, execute: input => input.dependency({}) });
dependencyOwner.run({ toolsContext: { dependency: { db: 'wrong' } } }); // expected: dependency
dependencyOwner.run({ toolsContext: { dependency: { db: () => 'replacement' } } });
const defaulted = create.Function.asTool({ inputSchema: z.object({ value: z.number() }), execute: input => input.value });
const defaultOwner = create.Function({ tools: { defaulted }, toolsContext: { defaulted: { value: 4 } },
  execute: input => input.defaulted({}) });
defaultOwner.run({ toolsContext: { defaulted: {} } }); // expected: defaulted
create.Function({ toolsContext: { defaulted: {} } }, defaultOwner); // expected: defaulted
create.Function({ toolsContext: { defaulted: {} }, execute: input => input.defaulted({ /*replacementCall*/ }) }, defaultOwner); // expected: value
declare const enabled: boolean;
const maybeSchema = enabled ? z.object({ value: z.string().transform(Number) }) : undefined;
const conditional = create.Function({ inputSchema: maybeSchema, execute: input => input.value/*conditionalValue*/ });
conditional({ /*conditionalCall*/ }); // expected: value
const privateConditional = create.Function({ inputSchema: maybeSchema, context: { value: '5' }, execute: input => input.value });
privateConditional({ value: '7' }); // expected: value
const described = create.Function.asTool({ inputSchema: z.object({}),
  toolContextSchema: z.object({ tenant: z.string() }), execute: () => 'ok',
  description: ({ context }) => context.tenant/*descriptionValue*/ });
create.Function.asTool({ toolContextSchema: z.object({ tenant: z.number() }) }, described); // expected: description
const mixed = create.Function.asTool({ inputSchema: z.object({}), schema: enabled ? textStreamSchema() : z.number(),
  execute: () => enabled ? (async function* () { yield 'ab'; })() : 7,
  toModelOutput: ({ output }) => ({ type: 'text', value: String(output/*mixedOutput*/) }) });
create.Function({ tools: { mixed }, execute: async ({ mixed }) => {
  const value = await mixed({});
  return typeof value === 'number' ? value : value./*mixedResult*/toUpperCase();
} });
declare const unionInput: { value: number } | { value: number; user: string };
const render = create.Template({ inputSchema: z.looseObject({ value: z.number() }), context: { user: 'private' }, template: '{{ value }}' });
render(unionInput); // expected: user
declare const model: LanguageModel;
const reviewLookup = tool({ inputSchema: z.object({ query: z.string() }), execute: ({ query }) => query });
const approvalAgent = create.LLMAgent({ model, tools: { reviewLookup }, toolApproval: { reviewLookup: 'user-approval' } });
approvalAgent.config.toolApproval.reviewLookup/*approvalLiteral*/;
const hookView = create.LLMAgent({ model, prompt: 'Answer.',
  inputSchema: z.looseObject({ detail: z.enum(['brief', 'deep']), amount: z.string().transform(Number) }),
  context: { detail: 'brief' as const, amount: '1', db: { ready: true } },
  prepareCall(request, config, context) {
    if (config.context) {
      config.context./*hookConfigKeys*/detail;
      config.context.detail/*hookConfigDetail*/;
      config.context.amount/*hookConfigAmount*/;
      config.context.db.ready/*hookConfigPrivate*/;
    }
    context.amount/*hookParsedAmount*/;
    return request;
  } });
hookView.run({ context: { detail: 'deep', amount: '2' } });
hookView.generate({ prompt: 'Answer.', /*nativeMethodKeys*/ });
hookView.generate({ prompt: 'Answer.', temperature: 'hot' }); // expected: temperature
hookView.stream({ prompt: 'Answer.', prepareCall: () => ({ model, messages: [] }) }); // expected: prepareCall
create.LLMAgent({ model, tools: { reviewLookup }, toolApproval: { reviewLookup: (input, options) => {
  input./*approvalInput*/query;
  options.toolCallId/*approvalCallId*/;
  return 'approved';
} } });
const pairedPromptParent = { config: schemaEnabled
  ? { model, inputSchema: presenceInput, prompt: ({ value }: { value: number }) => value.toFixed() }
  : { model, inputSchema: z.object({ value: z.string() }), prompt: ({ value }: { value: string }) => value.toUpperCase() } };
create.LLMAgent.withFunction({}, pairedPromptParent)({ value: '4' });
create.LLMAgent.withFunction({ prompt: input => String(input.value/*pairedPromptValue*/) }, pairedPromptParent);
const functionSource = create.LLMAgent.withFunction({ model, inputSchema: presenceInput, prompt: ({ value }) => String(value) });
create.LLMAgent({ prompt: input => String(input.value/*inheritedFunctionValue*/) }, create.Config({}, functionSource));
const enumParent = create.Config({ model, output: Output.choice({ options: ['YES'] }) });
create.LLMAgent({ output: Output.object({ schema: z.number() }),
  onEnd: event => { event.output/*transitionOutput*/; } }, enumParent);
create.Script({ schema: undefined }, create.Config({ script: 'return "raw"', schema: z.number() }));
create.LLMAgent.withFunction({ model, output: Output.object({ schema: z.number() }), ...spreadSchema, prompt: input => {
  input./*objectPromptMembers*/value;
  input.value/*objectPromptValue*/;
  return String(input.value);
} });
create.LLMAgent.withFunction.asTool({ model, output: Output.object({ schema: z.number() }), inputSchema: presenceInput, context: { offset: 2 },
  prompt: input => String(input.value/*objectToolValue*/ + input.offset) });
create.LLMAgent({ model, output: Output.object({ schema: z.object({ answer: z.number() }) }), onEnd: event => {
  event.output?./*objectResultMembers*/answer;
} });
create.LLMAgent.withFunction({}, create.Config({ model, output: Output.object({ schema: z.number() }) }))(); // error
create.LLMAgent.withFunction({ prompt: () => 'Answer' }, create.Config({ model, output: Output.object({ schema: z.number() }) }));
create.LLMAgent.withFunction({ model, ...spreadSchema, prompt: input => String(input.value/*textPromptValue*/) });
create.LLMAgent.withFunction.asStream({ model, ...spreadSchema, prompt: input => String(input.value/*textStreamPromptValue*/) });
create.LLMAgent.withFunction.asStream({ model, output: Output.object({ schema: z.number() }), ...spreadSchema, prompt: input => String(input.value/*objectStreamPromptValue*/) });
create.LLMAgent.withFunction({}, create.Config({ model }))(); // error
create.LLMAgent.withFunction.asStream({}, create.Config({ model }))(); // error
create.LLMAgent.withFunction.asStream({}, create.Config({ model, output: Output.object({ schema: z.number() }) }))(); // error
const rendererParent = create.Config({ inputSchema: presenceInput });
create.Template.asTool({ template: '{{ value }}', onInputAvailable: ({ input }) => { input.value/*templateDescriptorValue*/.toFixed(); } }, rendererParent);
create.Script.asTool({ script: 'return value', schema: z.number(),
  toModelOutput: ({ output }) => ({ type: 'text', value: String(output/*scriptDescriptorValue*/) }) }, rendererParent);
const runAlternatives = create.LLMAgent.withTemplate({ model, prompt: '{{ value }}',
  inputSchema: z.looseObject({ value: z.number() }), context: { value: 1, user: 'private' } });
declare const invalidRunAlternative: { maxOutputTokens: number } | { context: { value: number; user: string } };
declare const validRunAlternative: { maxOutputTokens: number } | { context: { value: number; extra: string } };
runAlternatives.run(invalidRunAlternative); // expected: user
runAlternatives.run(validRunAlternative);
const numericInput = z.object({ value: z.number() }).catchall(z.number());
const numericCaller = create.Function({ inputSchema: numericInput, context: { value: 1 }, execute: ({ value }) => value });
const numericRenderer = create.Template({ inputSchema: numericInput, context: { value: 1 }, template: '{{ value }}' });
const conditionalDefaults = enabled ? { inputSchema: numericInput, context: { value: 1 } } : { inputSchema: numericInput };
const conditionalRenderer = create.Template({ template: '{{ value }}' }, { config: conditionalDefaults });
const conditionalRenderedText = create.LLMAgent.withTemplate({ model, prompt: '{{ value }}' }, { config: conditionalDefaults });
conditionalRenderer({ value: 2 });
conditionalRenderedText({ value: 2 });
conditionalRenderer(); // error
conditionalRenderedText(); // error
declare const validCallerAlternative: { extra: number } | { other: number };
declare const invalidCallerAlternative: { value: number } | { value: number; extra: string };
numericCaller(validCallerAlternative);
numericCaller.run({ context: validCallerAlternative });
numericRenderer(validCallerAlternative);
numericCaller(invalidCallerAlternative); // error
numericRenderer(invalidCallerAlternative); // error
numericCaller({ /*numericCall*/ });
create.LLMAgent.withTemplate({ model, context: { user: 'private' }, inputSchema: z.union([z.object({ value: z.number() }), z.union([z.object({ value: z.number() }), z.object({ value: z.number() })])]), prompt: 'ready' }); // expected: declarations
const transformed = z.string().transform(text => text.length);
declare const alternativeConfig: { schema: typeof transformed; execute: () => string } | { execute: () => string };
const alternative = create.Function.asTool({ inputSchema: z.object({}), ...alternativeConfig });
create.Function({ tools: { alternative }, execute: async ({ alternative }) => {
  const value = await alternative({});
  return typeof value === 'number' ? value : value./*alternativeResult*/toUpperCase();
} });
const mixedInput = create.Function({ inputSchema: z.union([
  z.strictObject({ kind: z.literal('closed'), value: z.number() }),
  z.looseObject({ kind: z.literal('open'), value: z.number() }),
]), execute: ({ value }) => value });
mixedInput({ kind: 'closed', value: 2, extra: true }); // expected: extra
mixedInput({ kind: 'open', value: 2, extra: true });
const secured = tool({ inputSchema: z.object({}), contextSchema: z.object({ tenant: z.string() }), execute: (_input, { context }) => context.tenant });
declare const conditionalRegistry: { model: LanguageModel; tools: { secured: typeof secured } } | { model: LanguageModel };
create.LLMAgent(conditionalRegistry); // expected: secured
create.LLMAgent.asStream({}, { config: conditionalRegistry }); // expected: secured
declare const pairedRegistry: { tools: { secured: typeof secured }; toolsContext: { secured: { tenant: string } } } | { tools?: never };
create.LLMAgent({ model }, { config: pairedRegistry });
const textInput = z.object({ value: z.string() });
const numberInput = z.object({ value: z.number() });
declare const conditionalHook: { inputSchema: typeof textInput; execute: () => string; onInputAvailable: (event: { input: { value: string } }) => void }
  | { inputSchema: typeof textInput; execute: () => string };
create.Function.asTool({ inputSchema: numberInput }, { config: conditionalHook }); // expected: onInputAvailable
create.Function.asTool({ inputSchema: numberInput, onInputAvailable: event => { event.input.value/*replacedHook*/.toFixed(); } }, { config: conditionalHook });
declare const conditionalLifecycle: { model: LanguageModel; output: ReturnType<typeof Output.object<{ value: string }>>; onEnd: (event: { output: { value: string } | undefined }) => void }
  | { model: LanguageModel; output: ReturnType<typeof Output.object<{ value: string }>> };
create.LLMAgent({ output: Output.object({ schema: numberInput }) }, { config: conditionalLifecycle }); // expected: onEnd
create.LLMAgent({ output: Output.object({ schema: numberInput }), onEnd: event => { event.output?.value.toFixed(); } }, { config: conditionalLifecycle });
declare const forbiddenSetting: { execute: () => number; contextSchema: undefined } | { execute: () => number };
create.Function(forbiddenSetting); // expected: contextSchema
declare const forbiddenRun: { temperature: number; contextSchema: undefined } | { temperature: number };
create.LLMAgent({ model, prompt: 'ready' }).run(forbiddenRun); // expected: contextSchema
create.Function.asTool({ inputSchema: z.object({}), toolContextSchema: z.null(), execute: () => 1 }); // error
const preprocessed = create.Function({
  inputSchema: z.preprocess(value => value, z.object({ name: z.string() }).transform(({ name }) => ({ label: name.length }))),
  context: { name: 'Ada', db: true }, execute: input => { input./*preprocessedBody*/label; return input.label/*preprocessedValue*/; }
});
preprocessed({ name: 'Grace' });
preprocessed({ db: false }); // expected: db
const unionInputSchema = z.union([z.object({ x: z.number() }), z.object({ y: z.string() })]);
create.Function.asTool({ inputSchema: unionInputSchema, context: { x: 1 }, execute: input => input }); // error
const unionTool = create.Function.asTool({ inputSchema: unionInputSchema, context: { db: true }, execute: input => input });
unionTool.bindToolContext({ x: 2 }); // error
const copiedTool = { ...unionTool };
create.Function({ tools: { copiedTool }, execute: () => 1 }); // expected: copiedTool
const selectedPublic = z.looseObject({ key: z.string().transform(Number) });
const selectedPrivate = z.looseObject({ query: z.string().optional() });
const selected = create.Function({ inputSchema: enabled ? selectedPublic : selectedPrivate, context: { key: '4' },
  execute: input => { input./*selectedBody*/key; return input.key/*selectedValue*/; } });
selected();
selected({ key: '5' }); // expected: key
selected.run({ context: { key: '5' } }); // expected: key
const helperSettings = { toolContextSchema: z.object({ factor: z.number() }), context: { factor: 1 } };
const stringHelper = create.Function.asTool({ inputSchema: z.object({ value: z.string().transform(Number) }), execute: input => input.value }, { config: helperSettings });
const numberHelper = create.Function.asTool({ inputSchema: z.object({ value: z.number() }), execute: input => input.value }, { config: helperSettings });
declare const realtimeModel: import('ai').Experimental_RealtimeModel;
const voiceSetup = create.VoiceAgentBackend({ model: realtimeModel, tools: { lookup: stringHelper }, toolsContext: { lookup: { factor: 1 } } });
voiceSetup.executeTool({ toolCallId: 'call', toolName: 'lookup', args: { value: '4' } }, { toolsContext: { lookup: { /*voiceToolContext*/ } } }); // expected: factor
const voiceDependency = create.Function.asTool({ inputSchema: z.object({}), context: { db: (): string => 'configured' }, execute: ({ db }) => db() });
const voiceDependencies = create.VoiceAgentBackend.withTemplate({ model: realtimeModel, instructions: 'Help {{ company }}', inputSchema: z.object({ company: z.string() }), tools: { lookup: voiceDependency } });
voiceDependencies.executeTool({ toolCallId: 'call', toolName: 'lookup', args: {} });
voiceDependencies.executeTool({ toolCallId: 'call', toolName: 'lookup', args: {} }, { toolsContext: { lookup: { db: () => 'replacement' } } });
voiceDependencies.executeTool({ toolCallId: 'call', toolName: 'lookup', args: {} }, { toolsContext: { lookup: { db: 'invalid' } } }); // expected: lookup
const helperOwner = create.LLMAgent.withFunction({ model, tools: { operation: stringHelper }, toolsContext: { operation: { factor: 1 } },
  prompt: async ({ operation }) => {
    await operation({ /*rawHelper*/ }); // expected: value
    return String(await operation({ value: '4' }));
  } });
helperOwner.run({ tools: { operation: numberHelper } }); // expected: operation
create.LLMAgent.withFunction({ tools: { operation: numberHelper } }, helperOwner); // expected: operation
create.Embedder./*embeddingModes*/withFunction;
create.Transcriber./*transcriptionModes*/withFunction;
create.Transcriber.withFunction./*transcriptionToolMode*/asTool;
create.SpeechGenerator.withFunction.asStream./*liveSpeechModes*/name;
declare const decisionModel: import('ai').Experimental_DecisionModel;
declare const readonlyDecisionState: readonly import('ai').Experimental_DecisionStatePart[];
create.Decision.withTemplate({ model: decisionModel, questions: {}, state: readonlyDecisionState })({});
declare const speechModel: Parameters<typeof import('ai').experimental_streamSpeech>[0]['model'];
declare const speechInput: ReadableStream<string> | AsyncIterable<string> | readonly string[];
create.SpeechGenerator.asStream({ model: speechModel })(speechInput);
const preparedSpeech = create.SpeechGenerator.withFunction.asStream({ model: speechModel, inputSchema: z.object({ subject: z.string() }), text: ({ subject }) => subject });
preparedSpeech(({ subject }) => subject./*speechSourceMembers*/toUpperCase(), { subject: 'hello' });
declare const embeddingModel: import('ai').EmbeddingModel;
declare const completeSpeechModel: import('ai').SpeechModel;
const callbackTool = create.SpeechGenerator.withFunction.asTool({ model: completeSpeechModel,
  inputSchema: z.object({}), context: { secret: 1 }, toolContextSchema: z.object({ secret: z.string() }),
  text: ({ secret }) => { secret/*configuredToolSecret*/; return String(secret); } });
callbackTool.run({ text: ({ secret }) => secret./*ordinaryToolSecret*/toFixed() });
const ordinaryEmbeddingConfig: import('casai').ComponentConfig<'Embedder'> = { model: embeddingModel };
create.Embedder(ordinaryEmbeddingConfig)('text');
const clearableEmbedding = create.Embedder({ model: embeddingModel, input: 'configured', onEnd: () => {} });
const clearedEmbedding = create.Embedder.withText({ input: undefined, onEnd: undefined }, clearableEmbedding);
clearedEmbedding('replacement');
clearedEmbedding(); // error
declare const rankingModel: import('ai').RerankingModel;
const preciseRanker = create.Reranker({ model: rankingModel, query: 'q', documents: [{ original: true }] });
preciseRanker(undefined, ['replacement']).then(result => result.ranking[0].document./*rankedDocumentMembers*/toUpperCase());
declare const rankedAlternatives:
  | (SourceMode<'function'> & { model: import('ai').RerankingModel;  query: () => { query: string; documents: { prepared: boolean }[] }; documents: { ignored: boolean }[] })
  | (SourceMode<'function'> & { model: import('ai').RerankingModel;  query: () => string; documents: { fallback: boolean }[] });
create.Reranker(rankedAlternatives)().then(result => result.ranking[0].document/*rankedAlternativeValue*/);
const callbackEmbedding = create.Embedder.withTemplate({ model: embeddingModel, input: '{{ map(factor) }}', context: { factor: '3', secret: true },
  inputSchema: z.object({ factor: z.string(), map: z.custom<(value: number) => number>() }) });
callbackEmbedding({ map: value => value/*embeddingCallbackValue*/ });
callbackEmbedding({ factor: undefined, map: value => value }); // error
interface EmbeddingPayload { map: (value: number) => number }
declare const embeddingPayload: EmbeddingPayload;
callbackEmbedding('{{ map(factor) }}', embeddingPayload);
interface PrivateEmbeddingPayload extends EmbeddingPayload { secret: boolean }
declare const privateEmbeddingPayload: PrivateEmbeddingPayload;
callbackEmbedding('{{ map(factor) }}', privateEmbeddingPayload); // expected: secret
create.Embedder.withFunction({ model: embeddingModel, inputSchema: z.object({ text: z.string().transform(value => value.length) }), input: context => {
  context.text/*embeddingParsedValue*/;
  return String(context.text);
} });
declare const imageModel: import('ai').ImageModel;
create.Embedder({}); // expected: model
create.Embedder({}, create.Config({ input: 'x' })); // expected: model
create.Embedder({ modle: embeddingModel }); // expected: modle
create.SpeechGenerator.asTool({ model: completeSpeechModel, inputSchema: z.object({ custom: z.string() }) }); // expected: preparer
const preparedConfig = create.Config.withFunction({  inputSchema: z.object({ text: z.string().transform(value => value.length) }), input: context => {
  context.text/*fragmentPreparedValue*/;
  return String(context.text);
} });
create.Embedder({ model: embeddingModel }, preparedConfig)({ text: 'x' });
const nativeEvents = create.Config({ model: embeddingModel, runtimeContext: { requestId: 'r' }, onEnd: (_event: { unrelated: true }) => {} });
create.Embedder({}, nativeEvents); // error
create.Embedder({ onEnd: event => { event.runtimeContext./*nativeEventMembers*/requestId; event.runtimeContext.requestId/*nativeEventValue*/; } }, nativeEvents);
const privateEmbedding = create.Embedder.withFunction({ model: embeddingModel, context: { prefix: 'old' }, input: ({ prefix }) => prefix.toUpperCase() });
create.Embedder.withFunction({ context: { prefix: 42 }, input: context => {
  context./*replacementPrivateMembers*/prefix;
  return context.prefix/*replacementPrivateValue*/.toFixed(1);
} }, privateEmbedding);
create.Embedder({ experimental_onEnd: event => { event.runtimeContext.requestId/*nativeAliasValue*/; } }, create.Config({ model: embeddingModel, runtimeContext: { requestId: 'r' } }));
declare const mixedModes: (SourceMode<'text'> & { model: typeof embeddingModel;  input: string })
  | (SourceMode<'function'> & { model: typeof embeddingModel;  input: () => string });
const mixedComponent = create.Embedder(mixedModes);
mixedComponent();
mixedComponent.run({ /*mixedRunSettings*/ });
mixedComponent('replacement'); // error
mixedComponent.run({ input: 'replacement' }); // error
const modeSchema = z.object({ map: z.custom<(value: number) => number>() });
declare const renderedModes: (SourceMode<'async-template' | 'async-script'> & { model: typeof embeddingModel;  input: string; inputSchema: typeof modeSchema });
create.Embedder(renderedModes)({ map: value => value/*mixedCallbackValue*/ * 2 });
const literalModeAnnotation: import('casai').LLMAgentConfig<Record<never, never>, Record<never, never>, string> = { model, prompt: 'ready' };
const literalModeAgent = create.LLMAgent(literalModeAnnotation);
literalModeAgent.config.prompt/*annotatedLiteralMode*/;
literalModeAgent('replacement');
const maskedImage = create.ImageGenerator.withFunction({ model: imageModel, images: [new Uint8Array()],
  inputSchema: z.object({ subject: z.string().transform(value => value.length) }), prompt: ({ subject }) => String(subject) });
maskedImage(context => String(context.subject/*imagePreparerValue*/), { subject: 'tree' }, new Uint8Array());
maskedImage({ /*imageMaskContext*/ }, new Uint8Array()); // expected: subject
create.ImageGenerator.withTemplate.asTool({ model: imageModel, prompt: '{{ subject }}', inputSchema: z.object({ subject: z.string() }),
  toModelOutput: ({ output }) => {
    output[0]./*imageToolFile*/mediaType;
    return { type: 'text', value: 'image' };
  } });
`;
async function check(sourceMode, exactOptionalPropertyTypes) {
  const directory = fs.mkdtempSync(path.join(base, '.phase2-editor-'));
  const root = path.join(directory, 'input.ts');
  const uri = pathToFileURL(root).href;
  fs.writeFileSync(root, source);
  fs.writeFileSync(path.join(directory, 'tsconfig.json'), JSON.stringify({ compilerOptions: {
    target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler', strict: true, skipLibCheck: true,
    noEmit: true, exactOptionalPropertyTypes, customConditions: sourceMode ? ['casai-source'] : [],
  }, files: ['input.ts'] }));
  const server = spawn(process.execPath, [path.join(base, 'node_modules/@typescript/native/bin/tsc'), '--lsp', '--stdio'],
    { cwd: directory, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
  let stderr = '';
  server.stderr.on('data', chunk => { stderr += chunk; });
  const stopped = new Promise((resolve, reject) => { server.once('close', resolve); server.once('error', reject); });
  const connection = createMessageConnection(new StreamMessageReader(server.stdout), new StreamMessageWriter(server.stdin));
  connection.listen();
  try {
    await connection.sendRequest('initialize', { processId: process.pid, rootUri: pathToFileURL(directory).href,
      capabilities: { textDocument: { diagnostic: {}, hover: { contentFormat: ['plaintext'] } } } });
    await connection.sendNotification('initialized', {});
    await connection.sendNotification('textDocument/didOpen', { textDocument: { uri, languageId: 'typescript', version: 1, text: source } });
    const position = offset => {
      const lines = source.slice(0, offset).split('\n');
      return { line: lines.length - 1, character: lines.at(-1).length };
    };
    const completions = async offset => {
      const result = await connection.sendRequest('textDocument/completion', { textDocument: { uri }, position: position(offset) });
      return new Set((Array.isArray(result) ? result : result?.items ?? []).map(item => item.label.replace(/\?$/, '')));
    };
    const hover = async offset => {
      const result = await connection.sendRequest('textDocument/hover', { textDocument: { uri }, position: position(offset) });
      const content = result?.contents;
      return typeof content === 'string' ? content : Array.isArray(content)
        ? content.map(item => typeof item === 'string' ? item : item.value).join('\n') : content?.value ?? '';
    };
    const at = marker => source.indexOf(`/*${marker}*/`);
    for (const marker of ['call', 'run', 'plain']) {
      const names = await completions(at(marker));
      for (const name of marker === 'plain' ? ['query'] : ['value', 'factor', 'map']) assert.ok(names.has(name), `${marker}: missing ${name}: ${[...names].join(',')}`);
      for (const name of ['db', '_toolOptions']) assert.ok(!names.has(name), `${marker}: private name ${name} offered`);
    }
    const names = await completions(at('implementation'));
    const optionalNames = await completions(at('optionalSchemaBody'));
    for (const name of ['value', 'count', '_toolOptions']) assert.ok(optionalNames.has(name), `optional schema: missing ${name}`);
    const configNames = await completions(at('configSchemaBody'));
    for (const name of ['value', 'count', '_toolOptions']) assert.ok(configNames.has(name), `Config: missing ${name}`);
    for (const marker of ['optionalSchemaValue', 'spreadSchemaValue', 'configSchemaValue', 'parentConfigSchemaValue']) assert.match(await hover(at(marker) - 1), /value: string \| number/);
    assert.match(await hover(at('optionalSchemaDefault') - 1), /count\??: number \| undefined/);
    assert.match(await hover(at('configSchemaDefault') - 1), /count\??: number \| undefined/);
    assert.match(await hover(at('definiteSchemaValue') - 1), /value: number/);
    assert.match(await hover(at('configDefiniteSchemaValue') - 1), /value: number/);
    const enumHover = await hover(at('mutableConfigEnum') - 1);
    assert.match(await hover(at('approvalLiteral') - 1), /"user-approval"/);
    const hookDetail = await hover(at('hookConfigDetail') - 1);
    assert.match(hookDetail, /"brief"/);
    assert.match(hookDetail, /"deep"/);
    assert.match(await hover(at('hookConfigAmount') - 1), /amount: string/);
    assert.match(await hover(at('hookConfigPrivate') - 1), /ready: boolean/);
    assert.match(await hover(at('hookParsedAmount') - 1), /amount: number/);
    for (const name of ['detail', 'amount', 'db']) assert.ok((await completions(at('hookConfigKeys'))).has(name));
    const nativeMethodKeys = await completions(at('nativeMethodKeys'));
    for (const name of ['options', 'timeout', 'onEnd']) assert.ok(nativeMethodKeys.has(name), `Native method: missing ${name}`);
    for (const name of ['tools', 'prepareCall', 'model']) assert.ok(!nativeMethodKeys.has(name), `Native method: unexpected ${name}`);
    assert.ok((await completions(at('approvalInput'))).has('query'), 'Approval callbacks lost input completion');
    assert.match(await hover(at('approvalCallId') - 1), /toolCallId: string/);
    assert.match(await hover(at('pairedPromptValue') - 1), /value: string \| number/);
    assert.match(await hover(at('inheritedFunctionValue') - 1), /value: number/);
    assert.match(await hover(at('transitionOutput') - 1), /output\?: number \| undefined/);
    assert.match(enumHover, /"YES"/);
    assert.match(enumHover, /"NO"/);
    const objectPromptNames = await completions(at('objectPromptMembers'));
    for (const name of ['value', 'count', '_toolOptions']) assert.ok(objectPromptNames.has(name), `LLMAgent prompt: missing ${name}`);
    assert.match(await hover(at('objectPromptValue') - 1), /value: string \| number/);
    assert.match(await hover(at('objectToolValue') - 1), /value: number/);
    assert.ok((await completions(at('objectResultMembers'))).has('answer'), 'LLMAgent completion callback lost its output schema');
    for (const marker of ['textPromptValue', 'textStreamPromptValue', 'objectStreamPromptValue']) assert.match(await hover(at(marker) - 1), /value: string \| number/);
    assert.match(await hover(at('templateDescriptorValue') - 1), /value: number/);
    assert.match(await hover(at('scriptDescriptorValue') - 1), /output: number/);
    const selectedNames = await completions(at('selectedBody'));
    assert.ok(selectedNames.has('key'), 'Selected schema lost the retained configured field');
    assert.match(await hover(at('selectedValue') - 1), /key: string \| number/);
    const preprocessedNames = await completions(at('preprocessedBody'));
    for (const name of ['label', 'db', '_toolOptions']) assert.ok(preprocessedNames.has(name), `preprocessed: missing ${name}`);
    assert.ok(!preprocessedNames.has('name'), 'Removed public defaults must not return in body completion');
    assert.match(await hover(at('preprocessedValue') - 1), /label: number/);
    for (const name of ['factor', 'value', 'db', '_toolOptions']) assert.ok(names.has(name), `implementation: missing ${name}`);
    const prototypeMembers = await completions(at('prototypeMember'));
    const producerMembers = await completions(at('producer'));
    for (const name of ['label', 'count', '_toolOptions']) assert.ok(producerMembers.has(name), `producer: missing ${name}`);
    assert.ok(prototypeMembers.has('toString'), 'Missing prototype-named helper completion: '+await hover(at('prototypeMember') - 2));
    const prototypeInputs = await completions(at('prototypeCall'));
    assert.ok(prototypeInputs.has('text'), 'Prototype-named helper lost application input completion');
    const fragmentMembers = await completions(at('fragmentMember'));
    assert.ok(fragmentMembers.has('toString'), 'Reusable fragment lost helper completion');
    const fragmentInputs = await completions(at('fragmentCall'));
    assert.ok(fragmentInputs.has('text'), 'Reusable fragment lost helper input completion');
    for (const marker of ['parameter', 'override']) {
      assert.match(await hover(at(marker) - 1), /value: number/);
    }
    const contextKeys = await completions(at('toolContext'));
    assert.ok(contextKeys.has('factor'), 'Tool-context override lost schema completion');
    assert.ok((await completions(at('voiceToolContext'))).has('factor'), 'Voice tool-context override lost schema completion');
    const numericInputs = await completions(at('numericCall'));
    assert.ok(numericInputs.has('value'), 'Complete-argument validation lost declared input completion');
    const resultMembers = await completions(at('helperResult'));
    assert.ok(resultMembers.has('toUpperCase'), 'Template helper lost its completed string result');
    const replacementInputs = await completions(at('replacementCall'));
    assert.ok(replacementInputs.has('value'), 'Replacement body lost its final helper input completion');
    const rawHelperInputs = await completions(at('rawHelper'));
    assert.ok(rawHelperInputs.has('value'), `Helper contract lost raw application input completion: ${[...rawHelperInputs].join(',')}`);
    const conditionalInputs = await completions(at('conditionalCall'));
    assert.ok(conditionalInputs.has('value'), 'Conditional schema lost raw input completion');
    const embeddingModes = await completions(at('embeddingModes'));
    assert.ok(embeddingModes.has('withTemplate') && embeddingModes.has('withFunction'));
    assert.equal(embeddingModes.has('asTool'), false);
    const transcriptionModes = await completions(at('transcriptionModes'));
    assert.ok(transcriptionModes.has('withFunction') && transcriptionModes.has('loadsAudio') && transcriptionModes.has('withAudio') && transcriptionModes.has('asStream') && transcriptionModes.has('asTool') && !transcriptionModes.has('withTemplate'));
    assert.ok((await completions(at('transcriptionToolMode'))).has('asTool'));
    assert.ok(!(await completions(at('liveSpeechModes'))).has('asTool'));
    const speechSourceMembers = await completions(at('speechSourceMembers'));
    assert.ok(speechSourceMembers.has('toUpperCase') && !speechSourceMembers.has('toFixed'), 'Native source unions erased preparer callback inference');
    const configuredToolSecret = await hover(at('configuredToolSecret') - 1);
    assert.match(configuredToolSecret, /string/);
    assert.match(configuredToolSecret, /number/);
    const ordinaryToolSecret = await completions(at('ordinaryToolSecret'));
    assert.ok(ordinaryToolSecret.has('toFixed') && !ordinaryToolSecret.has('toUpperCase'), 'An invocation source inherited tool-bound context');
    const rankedDocumentMembers = await completions(at('rankedDocumentMembers'));
    assert.ok(rankedDocumentMembers.has('toUpperCase') && !rankedDocumentMembers.has('original'), 'A source placeholder widened replacement documents');
    const rankedAlternativeValue = await hover(at('rankedAlternativeValue') - 1);
    assert.match(rankedAlternativeValue, /prepared/);
    assert.match(rankedAlternativeValue, /fallback/);
    assert.doesNotMatch(rankedAlternativeValue, /ignored/);
    assert.match(await hover(at('embeddingParsedValue') - 1), /text: number/);
    assert.match(await hover(at('fragmentPreparedValue') - 1), /text: number/);
    assert.match(await hover(at('nativeEventValue') - 1), /requestId: string/);
    assert.ok((await completions(at('nativeEventMembers'))).has('requestId'), 'Component callback override lost its inherited native runtime context');
    assert.match(await hover(at('nativeAliasValue') - 1), /requestId: string/);
    assert.match(await hover(at('replacementPrivateValue') - 1), /prefix: number/);
    assert.ok((await completions(at('replacementPrivateMembers'))).has('prefix'), 'Replacement preparer lost its final private bindings');
    assert.ok((await completions(at('mixedRunSettings'))).has('headers'), 'Mixed source modes lost shared run settings');
    assert.match(await hover(at('mixedCallbackValue') - 1), /value: number/);
    assert.match(await hover(at('annotatedLiteralMode') - 1), /prompt\??: string/);
    assert.match(await hover(at('embeddingCallbackValue') - 1), /value: number/);
    assert.match(await hover(at('imagePreparerValue') - 1), /subject: number/);
    assert.ok((await completions(at('imageMaskContext'))).has('subject'), 'Binary mask displaced application-context completion');
    const imageFile = await completions(at('imageToolFile'));
    assert.ok(imageFile.has('mediaType') && imageFile.has('base64'), 'Image tool formatter lost its file payload type');
    assert.match(await hover(at('conditionalValue') - 1), /value: string \| number/);
    assert.match(await hover(at('descriptionValue') - 1), /tenant: string/);
    assert.match(await hover(at('replacedHook') - 1), /value: number/);
    assert.match(await hover(at('mixedOutput') - 1), /output: string \| number/);
    const mixedMembers = await completions(at('mixedResult'));
    assert.ok(mixedMembers.has('toUpperCase'), 'Mixed-output helper lost its collected string branch');
    const alternativeMembers = await completions(at('alternativeResult'));
    assert.ok(alternativeMembers.has('toUpperCase'), 'Whole-configuration alternatives lost narrowed result completion');
    const lines = source.split('\n');
    const errors = new Map();
    const diagnostics = await connection.sendRequest('textDocument/diagnostic', { textDocument: { uri } });
    for (const diagnostic of diagnostics.items.filter(item => item.severity === 1)) {
      const index = diagnostic.range.start.line;
      const expected = lines[index].match(/expected: (\w+)/)?.[1];
      const message = diagnostic.message;
      assert.ok(expected || lines[index].includes('// error'), `Unexpected diagnostic: ${lines[index]}\n${message}`);
      if (expected) assert.ok(new RegExp(`\\b${expected}\\b`).test(message), `Diagnostic must name ${expected}: ${message}`);
      errors.set(index, message);
    }
    assert.equal(errors.size, lines.filter(line => line.includes('// expected:') || line.includes('// error')).length);

    console.log(`Editor passed: ${sourceMode ? 'source' : 'declarations'}, exact optional ${exactOptionalPropertyTypes}.`);
  } finally {
    // Closing the owned transport also terminates native background work.
    server.stdin.end();
    const exitCode = await stopped;
    connection.dispose();
    // TS7 7.0.2 reports transport closure as cancellation (exit 1).
    assert.ok(exitCode === 0 || exitCode === 1 && stderr.trim() === 'context canceled', stderr);
    assert.equal(path.dirname(directory), base);
    fs.rmSync(directory, { recursive: true, force: true });
  }
}
async function main() {
  for (const sourceMode of [true, false]) for (const exact of [false, true]) await check(sourceMode, exact);
  console.log('TS7 editor passed: source/declarations, both optional modes, calls/run/body completion, callbacks and named diagnostics.');
}
// An unresolved RPC promise must not let an otherwise idle process exit successfully.
process.exitCode = 1;
main().then(() => { process.exitCode = 0; }, error => { console.error(error); });
