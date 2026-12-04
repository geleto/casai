import type { AsyncIterableStream, LanguageModel, ModelMessage, OutputInterface, ProviderMetadata, StepResult, StreamTextResult, StreamTextTransform, TextStreamPart, ToolSet } from 'ai';
import { NoObjectGeneratedError, NoOutputGeneratedError, Output, UnsupportedFunctionalityError, jsonSchema, streamText } from 'ai';
import type { StreamRequest } from '../types/sdk.js';
import { streamTextWithResult } from './augment-result.js';
import { readableIterator, withAbort } from './web-input.js';

// The first eligible call can use the fallback while this module checks the SDK.
// The in-memory model cannot contact a provider or invoke application callbacks.
let nativePhaseSupport: boolean | undefined;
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
		doGenerate() { throw new Error('Streaming probe'); },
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
			controller.enqueue({ type: 'finish', finishReason: { unified: 'stop', raw: 'stop' },
				usage: { inputTokens: { total: 0, noCache: 0, cacheRead: 0, cacheWrite: 0 },
					outputTokens: { total: 0, text: 0, reasoning: 0 } } });
			controller.close();
		} }) }),
	};
	const result = await run({ model, prompt: '.', maxRetries: 0, telemetry: { isEnabled: false }, onError: () => undefined,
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

// These SDK transports do not produce Responses message phases. A gateway,
// renamed middleware model or prepareStep override can forward the wire metadata.
const otherTransports = new Set(['anthropic.messages', 'google.generative-ai', 'google.generative-ai.interactions',
	'openai.chat', 'azure.chat', 'openai.completion', 'azure.completion']);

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
interface Snapshot { part: Part; partialOutput: unknown }

function parsedParts(output: OutputInterface, firstInAttempt: WeakSet<object>, responsesModel: boolean) {
	let selected: string | undefined, text = '', previous: string | undefined;
	const pending = new Map<string, { start: Extract<Part, { type: 'text-start' }>; text: string }>();
	async function delta(part: Extract<Part, { type: 'text-delta' }>, controller: TransformStreamDefaultController<Snapshot>) {
		text += part.text;
		const parsed = await output.parsePartialOutput({ text });
		let partialOutput: unknown;
		if (parsed !== undefined) {
			const serialized = JSON.stringify(parsed.partial);
			if (serialized !== previous) partialOutput = parsed.partial;
			previous = serialized;
		}
		controller.enqueue({ part, partialOutput });
	}
	return new TransformStream<Part, Snapshot>({
		async transform(part, controller) {
			if (part.type === 'text-start') {
				if (firstInAttempt.has(part)) {
					selected = undefined;
					text = '';
					previous = undefined;
					pending.clear();
				}
				if (selected !== undefined) return;
				const metadata = responsesMetadata(part.providerMetadata);
				if (metadata?.phase === 'commentary') return;
				// Responses can supply the phase only on output_item.done.
				if ((metadata?.itemId != null || responsesModel) && metadata?.phase == null) pending.set(part.id, { start: part, text: '' });
				else {
					selected = part.id;
					controller.enqueue({ part, partialOutput: undefined });
				}
				return;
			}
			if (part.type === 'text-delta') {
				const block = pending.get(part.id);
				if (block) block.text += part.text;
				else if (selected === part.id) await delta(part, controller);
				return;
			}
			if (part.type === 'text-end') {
				const block = pending.get(part.id);
				pending.delete(part.id);
				if (block && selected === undefined && responsesMetadata(part.providerMetadata)?.phase !== 'commentary') {
					selected = part.id;
					controller.enqueue({ part: block.start, partialOutput: undefined });
					if (block.text.length) await delta({ type: 'text-delta', id: part.id, text: block.text }, controller);
				}
				if (part.id !== selected) return;
			}
			controller.enqueue({ part, partialOutput: undefined });
		},
	});
}

function iterable<T>(stream: ReadableStream<T>): AsyncIterableStream<T> {
	return Object.assign(stream, { [Symbol.asyncIterator]: () => readableIterator(stream) });
}

/** Compatibility for OpenAI/Azure Responses JSON streams. See vercel/ai#23895. */
export async function streamAgentText(request: StreamRequest & { messages: ModelMessage[] }, prefix: ModelMessage[]) {
	const { model, output } = request;
	if (!output) return streamTextWithResult(request, prefix);
	if (request.prepareStep == null && typeof model !== 'string' && otherTransports.has(model.provider)) {
		return streamTextWithResult(request, prefix);
	}
	const format = await withAbort(request.abortSignal, () => Promise.resolve(output.responseFormat).catch(() => undefined));
	if (format?.type !== 'json' || !needsWorkaround()) {
		return streamTextWithResult(request, prefix);
	}
	request.abortSignal?.throwIfAborted();
	// The SDK starts a new transform on a stream retry, including retries that
	// don't emit a second public start-step. The text-start part survives replay.
	const firstInAttempt = new WeakSet();
	const markStep: StreamTextTransform<ToolSet> = () => {
		let first = true;
		return new TransformStream({ transform(part, controller) {
			if (part.type === 'start-step') first = true;
			if (first && part.type === 'text-start') { firstInAttempt.add(part); first = false; }
			controller.enqueue(part);
		} });
	};
	const transforms = request.experimental_transform ?? [];
	let lastContent: Content = [];
	let deltaNumber = 0;
	const result = streamTextWithResult<ToolSet, Record<string, unknown>, OutputInterface>({ ...request,
		experimental_transform: [...(Array.isArray(transforms) ? transforms : [transforms]), markStep],
		...(request.onStart && { onStart: event => request.onStart!({ ...event, output }) }),
		...(request.onStepStart && { onStepStart: event => request.onStepStart!({ ...event, output }) }),
		...(request.onStepError && { onStepError: event => request.onStepError!({ ...event, output }) }),
		onStepEnd(step) {
			lastContent = step.content;
			return request.onStepEnd?.(step);
		},
		output: {
			name: output.name, responseFormat: Promise.resolve(format),
			// Each changed marker releases the SDK's pending raw delta without caching
			// growing strings or invoking a JSON validator on commentary.
			parsePartialOutput: () => Promise.resolve({ partial: ++deltaNumber }),
			parseCompleteOutput: (input, context) => output.parseCompleteOutput({ text: selectedText(lastContent, input.text) }, context),
			createElementStreamTransform: () => output.createElementStreamTransform(),
		},
	}, prefix);
	const responsesModel = request.prepareStep == null && typeof model !== 'string' && model.provider.endsWith('.responses');
	let snapshots: ReadableStream<Snapshot> | undefined;
	function branch() {
		snapshots ??= result.stream.pipeThrough(parsedParts(output!, firstInAttempt, responsesModel));
		const [reader, replay] = snapshots.tee();
		snapshots = replay;
		return reader;
	}
	Object.defineProperties(result, {
		partialOutputStream: { get: () => iterable(branch().pipeThrough(new TransformStream<Snapshot, unknown>({
			transform({ partialOutput }, controller) { if (partialOutput !== undefined) controller.enqueue(partialOutput); },
		}))) },
		elementStream: { get() {
			const elements = output.createElementStreamTransform();
			if (!elements) throw new UnsupportedFunctionalityError({ functionality: `element streams in ${output.name} mode` });
			return iterable(branch().pipeThrough(elements));
		} },
	});
	return result;
}
