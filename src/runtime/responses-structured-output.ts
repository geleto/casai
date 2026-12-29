import type { LanguageModel, ModelMessage, OutputInterface, ProviderMetadata, StepResult, StreamTextResult, StreamTextTransform, TextStreamPart, ToolSet } from 'ai';
import { NoObjectGeneratedError, NoOutputGeneratedError, Output, jsonSchema, streamText } from 'ai';
import type { StreamRequest } from '../types/sdk.js';
import { streamTextWithResult } from './augment-result.js';
import { readableIterator, withAbort } from './web-input.js';
import { toReadableStream } from '../streams.js';

// The first eligible call can use the fallback while this module checks the SDK.
// The in-memory model cannot contact a provider or invoke application callbacks.
let nativePhaseSupport: boolean | undefined;
const offline = { maxRetries: 0, telemetry: { isEnabled: false as const, integrations: [] }, onError: () => undefined };
function streamingOnly(): never { throw new Error('Streaming probe'); }
const finished = { type: 'finish', finishReason: { unified: 'stop', raw: 'stop' },
	usage: { inputTokens: { total: 0, noCache: 0, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 0, text: 0, reasoning: 0 } } } as const;
type Namespace = 'openai' | 'azure';
type ProbeCase = 'early' | 'late' | 'only-commentary';
type ProbeOutput = OutputInterface<string[], string[], string>;
type ProbeResult = Pick<StreamTextResult<ToolSet, Record<string, unknown>, ProbeOutput>,
	'elementStream' | 'partialOutputStream' | 'finalStep' | 'output' | 'consumeStream'>;
interface ProbeRequest {
	model: Extract<LanguageModel, { specificationVersion: 'v4' }>;
	output: ProbeOutput;
	prompt: string;
	maxRetries: number;
	telemetry: { isEnabled: false };
	onError: () => undefined;
}
type ProbeRunner = (options: ProbeRequest) => ProbeResult | PromiseLike<ProbeResult>;

export async function probeResponsesStream(namespace: Namespace, kind: ProbeCase, run: ProbeRunner = streamText) {
	let release!: () => void;
	const gate = new Promise<void>(resolve => { release = resolve; });
	const phases = kind === 'only-commentary' ? ['commentary'] : ['commentary', 'final_answer', 'final_answer'];
	const model: Extract<LanguageModel, { specificationVersion: 'v4' }> = {
		specificationVersion: 'v4', provider: `${namespace}.responses`, modelId: 'casai-phase-check', supportedUrls: {},
		doGenerate: streamingOnly,
		doStream: () => Promise.resolve({ stream: new ReadableStream({ async start(controller) {
			controller.enqueue({ type: 'stream-start', warnings: [] });
			for (const [index, phase] of phases.entries()) {
				const id = String(index);
				const providerMetadata = { [namespace]: { itemId: id, phase } };
				controller.enqueue({ type: 'text-start', id, providerMetadata: kind === 'late' ? { [namespace]: { itemId: id } } : providerMetadata });
				controller.enqueue({ type: 'text-delta', id, delta: JSON.stringify({ elements: [id] }) });
				if (kind === 'early' && index === 1) await gate;
				controller.enqueue({ type: 'text-end', id, providerMetadata });
				if (kind === 'late' && index === 1) await gate;
			}
			controller.enqueue(finished);
			controller.close();
		} }) }),
	};
	const result = await run({ ...offline, model, prompt: '.',
		output: Output.array({ element: jsonSchema<string>({ type: 'string' }) }) });
	if (kind === 'only-commentary') {
		for await (const _element of result.elementStream) return false;
		for await (const partial of result.partialOutputStream) if (partial.length) return false;
		return result.output.then(() => false, (error: unknown) => NoObjectGeneratedError.isInstance(error) || NoOutputGeneratedError.isInstance(error));
	}
	const reader = result.elementStream.getReader();
	let timeout: ReturnType<typeof setTimeout> | undefined;
	let live: boolean;
	try {
		// A core that buffers until EOF must also take the fallback. Slow or
		// throttled hosts can conservatively use the compatible implementation.
		live = await Promise.race([reader.read().then(item => item.value === '1'),
			new Promise<false>(resolve => { timeout = setTimeout(() => { resolve(false); }, 40); })]);
	} finally {
		clearTimeout(timeout);
		release();
		reader.releaseLock();
	}
	if (!live) {
		await result.consumeStream();
		return false;
	}
	const oneCard = (items: readonly string[], id: string) => items.length === 1 && items[0] === id;
	const partials: string[][] = [], elements: string[] = [];
	for await (const partial of result.partialOutputStream) partials.push(partial);
	for await (const element of result.elementStream) elements.push(element);
	const content = (await result.finalStep).content.filter(part => part.type === 'text');
	return partials.every(partial => partial.length === 0 || oneCard(partial, '1')) && oneCard(partials.at(-1) ?? [], '1') &&
		oneCard(elements, '1') && oneCard(await result.output, '2') && content.length === phases.length &&
		content.every((part, index) => part.providerMetadata?.[namespace]?.phase === phases[index]);
}

async function checkInstalledSDK() {
	for (const namespace of ['openai', 'azure'] as const) for (const kind of ['early', 'late', 'only-commentary'] as const) {
		if (!await probeResponsesStream(namespace, kind)) return false;
	}
	return true;
}

function needsWorkaround() {
	if (nativePhaseSupport === undefined) {
		nativePhaseSupport = false;
		void checkInstalledSDK().then(supported => { nativePhaseSupport = supported; }, () => undefined);
	}
	return !nativePhaseSupport;
}

function isResponses(provider: string) {
	return provider === 'openai.responses' || provider === 'azure.responses';
}

function responsesMetadata(metadata: Partial<ProviderMetadata> | undefined) {
	return metadata?.azure?.phase != null ? metadata.azure : metadata?.openai ?? metadata?.azure;
}

type Content = StepResult<ToolSet, Record<string, unknown>>['content'];

function selectedText(parts: Content, original: string) {
	const text = parts.filter(part => part.type === 'text');
	const final = text.filter(part => responsesMetadata(part.providerMetadata)?.phase === 'final_answer').at(-1);
	if (final) return final.text;
	if (!text.some(part => responsesMetadata(part.providerMetadata)?.phase === 'commentary')) return original;
	return text.filter(part => responsesMetadata(part.providerMetadata)?.phase !== 'commentary').map(part => part.text).join('');
}

type Part = TextStreamPart<ToolSet>;
type TextPart = Extract<Part, { type: 'text-start' | 'text-delta' | 'text-end' }>;
type V4Model = Extract<LanguageModel, { specificationVersion: 'v4' }>;
type ModelPart = Awaited<ReturnType<V4Model['doStream']>>['stream'] extends ReadableStream<infer P> ? P : never;

// Late labels require holding a block until its text-end. An early final label streams immediately.
function answerSelector() {
	let selected: string | undefined;
	const pending = new Map<string, { start: Extract<TextPart, { type: 'text-start' }>; text: string }>();
	return (part: TextPart): TextPart[] => {
		if (selected !== undefined) return part.id === selected ? [part] : [];
		if (part.type === 'text-start') {
			const phase = responsesMetadata(part.providerMetadata)?.phase;
			if (phase === 'final_answer') {
				selected = part.id;
				pending.clear();
				return [part];
			}
			if (phase !== 'commentary') pending.set(part.id, { start: part, text: '' });
		} else {
			const block = pending.get(part.id);
			if (!block) return [];
			if (part.type === 'text-delta') block.text += part.text;
			else {
				pending.delete(part.id);
				if (responsesMetadata(part.providerMetadata)?.phase !== 'commentary') {
					selected = part.id;
					pending.clear();
					return [block.start, { type: 'text-delta', id: part.id, text: block.text }, part];
				}
			}
		}
		return [];
	};
}

// The SDK associates its incremental array parser with the exact Output object.
// Feed selected text to that parser locally. Only the original stream calls a provider.
function parseStream(output: OutputInterface, abortSignal: AbortSignal | undefined, fail: (error: unknown) => void) {
	let input!: ReadableStreamDefaultController<ModelPart>, closed = false;
	const stream = new ReadableStream<ModelPart>({ start(controller) { input = controller; }, cancel() { closed = true; } });
	const nextStep: Extract<Part, { type: 'start-step' }> = { type: 'start-step', request: {}, warnings: [] };
	let acknowledge: (() => void) | undefined;
	const result = streamText({
		...offline, prompt: '.', output, ...(abortSignal && { abortSignal }), includeRawChunks: true,
		model: {
			specificationVersion: 'v4', provider: 'casai.output', modelId: 'output', supportedUrls: {},
			doStream: () => Promise.resolve({ stream }), doGenerate: streamingOnly,
		},
		// New steps reset partial parsing. The element reader spans the whole invocation.
		experimental_transform: () => new TransformStream<Part, Part>({ transform(part, controller) {
			controller.enqueue(part.type === 'raw' ? nextStep : part);
		} }),
		onChunk({ chunk }) { if (chunk === nextStep) acknowledge?.(); },
	});
	const done = Promise.resolve(result.finalStep);
	void done.catch(fail);
	return { result, write(part: TextPart) {
		if (!closed) input.enqueue(part.type === 'text-delta' ? { type: 'text-delta', id: part.id, delta: part.text } : part);
	}, async reset() {
		if (closed) { await done; return; }
		const reset = new Promise<void>(resolve => { acknowledge = resolve; });
		input.enqueue({ type: 'raw', rawValue: null });
		await Promise.race([reset, done]);
	}, finish: () => {
		if (!closed) { closed = true; input.enqueue(finished); input.close(); }
		return done;
	}, error: (error: unknown) => {
		if (!closed) { closed = true; input.error(error); }
	} };
}

/** Compatibility for OpenAI/Azure Responses JSON streams. See vercel/ai#23895. */
export async function streamAgentText(request: StreamRequest & { messages: ModelMessage[] }, prefix: ModelMessage[]) {
	const { model, output } = request;
	const fixedModel = !request.prepareStep && typeof model !== 'string' ? model : undefined;
	if (!output || (fixedModel && !isResponses(fixedModel.provider)) || !needsWorkaround()) {
		return streamTextWithResult(request, prefix);
	}
	const format = Promise.resolve(output.responseFormat);
	if (fixedModel && (await withAbort(request.abortSignal, () => format.catch(() => undefined)))?.type !== 'json') {
		return streamTextWithResult(request, prefix);
	}
	let responses = false, lastContent: Content = [], marker = 0;
	let parser: ReturnType<typeof parseStream> | undefined;
	let fail: ((error: unknown) => void) | undefined;
	const getParser = () => parser ??= parseStream(output, request.abortSignal, error => { fail?.(error); });
	const select: StreamTextTransform<ToolSet> = ({ stopStream }) => {
		let selectAnswer = answerSelector(), hasText = false;
		async function reset() {
			if (hasText) await parser!.reset();
			hasText = false;
			selectAnswer = answerSelector();
		}
		return new TransformStream({
			start(controller) {
				fail = error => {
					// SDK 7.1.21 can replace a parser error with a closed-controller
					// error. Stop only a known open provider. A caller transform can
					// supply text before the provider has returned its stream.
					if (hasText && !request.experimental_transform && !request.abortSignal?.aborted) {
						try { stopStream(); } catch { /* The transport may already be closed. */ }
					}
					controller.error(error);
				};
			},
			async transform(part, controller) {
				if (part.type === 'text-start' || part.type === 'text-end' || part.type === 'text-delta') {
					for (const text of responses ? selectAnswer(part) : [part]) {
						hasText = true;
						getParser().write(text);
					}
				} else if (part.type === 'finish-step') await reset();
				else if (part.type === 'finish') await parser?.finish();
				else if ((part.type === 'error' || part.type === 'abort') && parser) drive(parser);
				controller.enqueue(part);
			}, flush: reset,
		});
	};
	const transforms = request.experimental_transform ?? [];
	const result = streamTextWithResult<ToolSet, Record<string, unknown>, OutputInterface>({ ...request,
		experimental_transform: [...(Array.isArray(transforms) ? transforms : [transforms]), select],
		...(request.onStart && { onStart: event => request.onStart!({ ...event, output }) }),
		async onStepStart(event) {
			responses = isResponses(event.provider) && (await format)?.type === 'json';
			await request.onStepStart?.({ ...event, output });
		},
		...(request.onStepError && { onStepError: event => request.onStepError!({ ...event, output }) }),
		onStepEnd(step) { lastContent = step.content; return request.onStepEnd?.(step); },
		output: { name: output.name, responseFormat: format,
			parsePartialOutput: () => Promise.resolve({ partial: ++marker }),
			parseCompleteOutput: (input, context) => output.parseCompleteOutput(responses ? { text: selectedText(lastContent, input.text) } : input, context),
			createElementStreamTransform: () => output.createElementStreamTransform(),
		},
	}, prefix);
	let draining: Promise<unknown> | undefined;
	function drive(active: ReturnType<typeof parseStream>) {
		draining ??= Promise.resolve(result.finalStep).then(active.finish, active.error).catch(active.error);
	}
	function view(name: 'partialOutputStream' | 'elementStream') {
		const active = getParser(), values = active.result[name];
		async function* read() {
			// Drive the real transport when a structured reader starts pulling.
			drive(active);
			yield* values;
		}
		const stream = toReadableStream(read());
		return Object.assign(stream, { [Symbol.asyncIterator]: () => readableIterator(stream) });
	}
	Object.defineProperties(result, {
		partialOutputStream: { get: () => view('partialOutputStream') },
		elementStream: { get: () => view('elementStream') },
	});
	return result;
}
