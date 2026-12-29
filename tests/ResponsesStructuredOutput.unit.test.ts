import assert from 'node:assert/strict';
import { customProvider, experimental_streamTextLowMemory, isStepCount, NoObjectGeneratedError, Output, streamText, tool, UnsupportedFunctionalityError, wrapLanguageModel } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import type { LanguageModelV4StreamPart } from '@ai-sdk/provider';
import { convertArrayToReadableStream, MockLanguageModelV4 } from 'ai/test';
import { z } from 'zod';
import { create } from './cascada';
import { cards, collect, draft, responsesFixture, verifyResponsesStream } from './fixtures/responses-structured-output.js';
import { probeResponsesStream } from '../src/runtime/responses-structured-output.js';

describe('Responses structured streams', () => {
	const usage = { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 1, text: 1, reasoning: 0 } };
	it('rejects generation and detects a parser that holds all elements until EOF in the offline check', async () => {
		await assert.rejects(probeResponsesStream('openai', 'early', async options => {
			await options.model.doGenerate({ prompt: [] });
			return streamText(options);
		}), /Streaming probe/);
		const supported = await probeResponsesStream('openai', 'early', options => {
			const buffered: typeof options.output = { ...options.output, createElementStreamTransform: () => new TransformStream<unknown, string>({
				transform() { /* This candidate exposes no live elements. */ },
				flush(controller) { controller.enqueue('1'); },
			}) };
			return streamText({ ...options, output: buffered });
		});
		assert.equal(supported, false);
	});

	it('recognizes a working parser in the offline runtime check', async () => {
		for (const namespace of ['openai', 'azure'] as const) for (const kind of ['early', 'late', 'only-commentary'] as const) {
			assert.equal(await probeResponsesStream(namespace, kind, ({ model, output, prompt }) =>
				create.LLMAgent.asStream({ model, output, prompt })()), true, `${namespace} ${kind}`);
		}
	});
	for (const name of ['openai', 'azure']) for (const late of [false, true]) {
		it(`streams only the answer with ${name} phase on text-${late ? 'end' : 'start'}`, async () => {
			let history: Promise<unknown[]> | undefined;
			const messages = await verifyResponsesStream(async settings => {
				const agent = create.LLMAgent.asStream(settings);
				const result = late ? await agent.stream({ prompt: settings.prompt }) : await agent();
				history = result.messageHistory;
				return result;
			}, late, name);
			assert.deepEqual(await history, [{ role: 'user', content: 'Make cards.' }, ...messages]);
		});
	}

	it('can deliver the first Chat Completions array item while the rest of the list is pending', async () => {
		let calls = 0;
		let output!: ReadableStreamDefaultController<Uint8Array>;
		const body = new ReadableStream<Uint8Array>({ start(controller) { output = controller; } });
		const send = (content: string, finish = false) => {
			const chunk = { id: 'chatcmpl-test', model: 'gpt-4o-mini', object: 'chat.completion.chunk', created: 1,
				choices: [{ index: 0, delta: { content }, finish_reason: finish ? 'stop' : null }] };
			output.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(chunk)}\n\n`));
		};
		const openai = createOpenAI({ apiKey: 'fixture', fetch: async input => {
			const url = new URL(input instanceof Request ? input.url : input);
			assert.equal(url.pathname, '/v1/chat/completions');
			calls++;
			return new Response(body, { headers: { 'content-type': 'text/event-stream' } });
		} });
		const list = create.LLMAgent.asStream({ model: openai.chat('gpt-4o-mini'), output: cards });
		const result = await list.run({ prompt: 'Suggest two titles.', abortSignal: AbortSignal.timeout(3000) });
		const reader = result.elementStream.getReader();
		send('{"elements":[{"title":"one"},{"title":"');
		assert.deepEqual((await reader.read()).value, { title: 'one' });
		send('two"}]}', true);
		output.close();
		assert.deepEqual((await reader.read()).value, { title: 'two' });
		assert.equal((await reader.read()).done, true);
		assert.deepEqual(await result.output, [{ title: 'one' }, { title: 'two' }]);
		assert.equal(calls, 1);
	});

	it('uses Responses phases when middleware preserves the provider', async () => {
		await verifyResponsesStream(({ model, ...settings }) => create.LLMAgent.asStream({ ...settings,
			model: wrapLanguageModel({ model, providerId: 'openai.responses', middleware: { specificationVersion: 'v4' } }),
		})(), false);
	});

	for (const provider of ['openai.chat', 'openai.responses', 'company.proxy']) for (const hook of [false, true]) {
		it('matches native partial errors and array validation work for ' + provider + ', prepareStep=' + String(hook), async () => {
			for (const n of [12, 24]) for (const casai of [false, true]) {
				const chunks = Array.from({ length: n }, (_, i) => (i === 0 ? '{"elements":[' : ',') + String(i) + (i === n - 1 ? ']}' : ''));
				const fixture = responsesFixture([{ phase: 'final_answer', chunks }]);
				const model = wrapLanguageModel({ model: fixture.model, providerId: provider, middleware: { specificationVersion: 'v4' } });
				let validations = 0;
				const output = Output.array({ element: z.number().refine(() => { validations++; return true; }) });
				const settings = { model, output, prompt: '.', ...hook && { prepareStep: () => ({}) } };
				const result = casai ? await create.LLMAgent.asStream(settings)() : streamText(settings);
				await result.finalStep;
				assert.equal(validations, n);
				assert.equal((await result.output).length, n);
				assert.equal(fixture.calls(), 1);
			}
			for (const casai of [false, true]) {
				const fixture = responsesFixture([{ phase: 'final_answer', chunks: ['{"count":1}'] }]);
				const model = wrapLanguageModel({ model: fixture.model, providerId: provider, middleware: { specificationVersion: 'v4' } });
				const failure = new Error('partial parser');
				const output = { ...Output.object({ schema: z.object({ count: z.number() }) }), parsePartialOutput() { throw failure; } };
				const settings = { model, output, prompt: '.', ...hook && { prepareStep: () => ({}) } };
				const result = casai ? await create.LLMAgent.asStream(settings)() : streamText(settings);
				await assert.rejects(async () => result.output, error => error === failure);
				assert.equal(fixture.calls(), 1);
			}
		});
	}
	it('keeps a partial parser failure on every view and cancels an open provider once', async () => {
		const failure = new Error('partial parser');
		const controller = new AbortController();
		let calls = 0, cancellations = 0, aborts = 0, ends = 0;
		const model = new MockLanguageModelV4({ provider: 'openai.responses', doStream: async () => {
			calls++;
			return { stream: new ReadableStream<LanguageModelV4StreamPart>({
				start(stream) {
					stream.enqueue({ type: 'stream-start', warnings: [] });
					stream.enqueue({ type: 'text-start', id: 'a', providerMetadata: { openai: { phase: 'final_answer' } } });
					stream.enqueue({ type: 'text-delta', id: 'a', delta: '{"count":1}' });
				},
				cancel() { cancellations++; },
			}) };
		} });
		const output = { ...Output.object({ schema: z.object({ count: z.number() }) }), parsePartialOutput() { throw failure; } };
		const agent = create.LLMAgent.asStream({ model, output, onAbort() { aborts++; }, onEnd() { ends++; } });
		try {
			const result = await agent.run({ prompt: '.', abortSignal: controller.signal });
			await Promise.all([collect(result.partialOutputStream), collect(result.stream), result.output, result.responseMessages, result.messageHistory]
				.map(async view => assert.rejects(async () => view, reason => reason === failure)));
			assert.equal(controller.signal.aborted, false);
			assert.deepEqual({ calls, cancellations, aborts, ends }, { calls: 1, cancellations: 1, aborts: 0, ends: 0 });
		} finally { controller.abort(); }
	});
	it('releases a late provider stream after a caller transform supplies early text', async () => {
		function gate() {
			let resolve!: () => void;
			const promise = new Promise<void>(open => { resolve = open; });
			return { promise, resolve };
		}
		const started = gate(), ready = gate(), cancelled = gate();
		const model = new MockLanguageModelV4({ provider: 'openai.responses', doStream: async () => {
			started.resolve();
			await ready.promise;
			return { stream: new ReadableStream<LanguageModelV4StreamPart>({ cancel() { cancelled.resolve(); } }) };
		} });
		const failure = new Error('partial parser');
		const output = { ...Output.object({ schema: z.object({ count: z.number() }) }), parsePartialOutput() { throw failure; } };
		const result = await create.LLMAgent.asStream({ model, output, prompt: '.',
			experimental_transform: () => new TransformStream({ async transform(part, controller) {
				controller.enqueue(part);
				if (part.type !== 'start') return;
				await started.promise;
				controller.enqueue({ type: 'text-start', id: 'a', providerMetadata: { openai: { phase: 'final_answer' } } });
				controller.enqueue({ type: 'text-delta', id: 'a', text: '{"count":1}' });
			} }),
		})();
		try { await assert.rejects(collect(result.stream), reason => reason === failure); }
		finally { ready.resolve(); }
		await cancelled.promise;
	});
	it('leaves draft selection to the SDK on an opaque provider', async () => {
		for (const native of [true, false]) {
			const fixture = responsesFixture([{ phase: 'commentary', chunks: [draft] }, { phase: 'final_answer', chunks: ['{"elements":[]}'] }]);
			const model = wrapLanguageModel({ model: fixture.model, providerId: 'company.proxy', middleware: { specificationVersion: 'v4' } });
			const settings = { model, prompt: '.', output: cards };
			const result = native ? streamText(settings) : await create.LLMAgent.asStream(settings)();
			assert.deepEqual(await collect(result.elementStream), [{ title: 'draft' }]);
			await assert.rejects(async () => result.output, NoObjectGeneratedError);
			assert.equal(fixture.calls(), 1);
		}
	});
	for (const hook of [false, true]) it('returns a live Chat result before responseFormat settles, hook=' + String(hook), async () => {
		const fixture = responsesFixture([{ chunks: ['{"elements":[]}'] }]);
		const model = wrapLanguageModel({ model: fixture.model, providerId: 'openai.chat', middleware: { specificationVersion: 'v4' } });
		let release!: () => void;
		const gate = new Promise<void>(resolve => { release = resolve; });
		const result = await create.LLMAgent.asStream({ model, output: { ...cards, responseFormat: gate.then(() => cards.responseFormat) },
			...hook && { prepareStep: () => ({}) } })('cards');
		assert.equal(fixture.calls(), 0);
		release();
		assert.deepEqual(await result.output, []);
	});
	it('uses the resolved Responses provider of a registered ID', async () => {
		const previous = globalThis.AI_SDK_DEFAULT_PROVIDER;
		try {
			await verifyResponsesStream(({ model, ...settings }) => {
				globalThis.AI_SDK_DEFAULT_PROVIDER = customProvider({ languageModels: { 'test/registered': model } });
				return create.LLMAgent.asStream({ ...settings, model: 'test/registered' })();
			}, false);
		} finally { if (previous) globalThis.AI_SDK_DEFAULT_PROVIDER = previous; else delete globalThis.AI_SDK_DEFAULT_PROVIDER; }
	});
	for (const responsesFirst of [false, true]) it('selects the effective provider after a tool step, Responses first=' + String(responsesFirst), async () => {
		const model = new MockLanguageModelV4({ provider: responsesFirst ? 'openai.responses' : 'openai.chat', doStream: async () => ({
			stream: convertArrayToReadableStream([{ type: 'stream-start', warnings: [] },
				{ type: 'tool-call', toolName: 'lookup', toolCallId: 'id', input: '{}' },
				{ type: 'finish', finishReason: { unified: 'tool-calls', raw: 'tool_calls' }, usage: { inputTokens: {}, outputTokens: {} } },
			] as LanguageModelV4StreamPart[]),
		}) });
		const second = responsesFixture([{ phase: 'commentary', chunks: [draft] }, { phase: 'final_answer', chunks: ['{"elements":[]}'] }]);
		const model2 = responsesFirst ? wrapLanguageModel({ model: second.model, providerId: 'openai.chat', middleware: { specificationVersion: 'v4' } }) : second.model;
		const failure = new Error('Chat partial');
		const output = responsesFirst ? { ...cards, parsePartialOutput: () => { throw failure; } } : cards;
		let hooks = 0;
		const result = await create.LLMAgent.asStream({ model, output, stopWhen: isStepCount(2),
			tools: { lookup: tool({ inputSchema: z.object({}), execute: () => 1 }) },
			prepareStep: ({ stepNumber }) => { hooks++; return stepNumber === 1 ? { model: model2 } : {}; },
		})('cards');
		if (responsesFirst) await assert.rejects(async () => result.output, error => error === failure);
		else {
			assert.deepEqual(await collect(result.elementStream), []);
			assert.deepEqual(await result.output, []);
		}
		assert.deepEqual([hooks, model.doStreamCalls.length, second.calls()], [2, 1, 1]);
	});
	it('preserves native replay when a structured view is requested and left unread', async () => {
		for (const run of ['casai', 'native', 'single'] as const) {
			const fixture = responsesFixture([{ phase: 'final_answer', chunks: [draft] }]);
			const settings = { model: fixture.model, output: cards, prompt: '.' };
			const result = run === 'casai' ? await create.LLMAgent.asStream(settings)() : run === 'native' ? streamText(settings) : experimental_streamTextLowMemory(settings);
			const first = result.elementStream;
			if (run === 'single') assert.throws(() => result.partialOutputStream, /one stream consumer/);
			else {
				assert.deepEqual(await collect(result.elementStream), [{ title: 'draft' }]);
				assert.deepEqual((await collect(result.partialOutputStream)).at(-1), [{ title: 'draft' }]);
			}
			assert.deepEqual(await collect(first), [{ title: 'draft' }]);
			assert.equal(fixture.calls(), 1);
		}
	});
	it('rejects invalid or absent answers even when commentary is a valid card', async () => {
		for (const invalid of [true, false]) {
			const fixture = responsesFixture([{ phase: 'commentary', chunks: [draft] },
				...invalid ? [{ phase: 'final_answer' as const, chunks: ['invalid'] }] : []]);
			const result = await create.LLMAgent.asStream({ model: fixture.model, output: cards })('cards');
			assert.deepEqual(await collect(result.elementStream), []);
			await assert.rejects(async () => result.output, error => NoObjectGeneratedError.isInstance(error) && error.text === (invalid ? 'invalid' : ''));
			assert.equal((await result.messageHistory).length, 2);
		}
	});

	it('parses ordinary unphased text following an explicitly labeled progress message', async () => {
		const fixture = responsesFixture([{ phase: 'commentary', chunks: [draft] }, { chunks: ['{"elements":[{"title":"ordinary"}]}'] }]);
		const result = await create.LLMAgent.asStream({ model: fixture.model, output: cards })('cards');
		assert.deepEqual(await collect(result.elementStream), [{ title: 'ordinary' }]);
		assert.deepEqual(await result.output, [{ title: 'ordinary' }]);
	});

	it('supports unphased Responses and preserves schema transformations and the onEnd value', async () => {
		let parses = 0, ended: unknown;
		const fixture = responsesFixture([{ chunks: ['{"count":"3"}'] }]);
		const object = Output.object({ schema: z.object({ count: z.string().transform(Number) }) });
		const output: typeof object = { ...object,
			async parseCompleteOutput(input, context) { parses++; return object.parseCompleteOutput(input, context); },
		};
		const specifications: unknown[] = [];
		const result = await create.LLMAgent.asStream({ model: fixture.model, output,
			onStart(event: { output?: unknown }) { specifications.push(event.output); },
			onStepStart(event: { output?: unknown }) { specifications.push(event.output); },
			onEnd(event: { output?: unknown }) { ended = event.output; } })('count');
		assert.throws(() => result.elementStream, UnsupportedFunctionalityError);
		await result.consumeStream();
		assert.deepEqual(await result.output, { count: 3 });
		assert.equal(ended, await result.output);
		assert.equal(parses, 1);
		assert.deepEqual(specifications, [output, output]);
	});

	it('selects the last labeled final message for completed JSON and keeps the live cards provisional', async () => {
		const fixture = responsesFixture([{ phase: 'final_answer', chunks: [draft] },
			{ phase: 'final_answer', chunks: ['{"elements":[{"title":"replacement"}]}'] }]);
		const result = await create.LLMAgent.asStream({ model: fixture.model, output: cards })('cards');
		assert.deepEqual(await collect(result.elementStream), [{ title: 'draft' }]);
		assert.deepEqual(await result.output, [{ title: 'replacement' }]);
	});

	it('keeps text-mode output and live text on their native path', async () => {
		const fixture = responsesFixture([{ phase: 'commentary', chunks: ['Checking. '] },
			{ phase: 'final_answer', chunks: ['SELECT 1'] }]);
		const result = await create.LLMAgent.asStream({ model: fixture.model, output: Output.text() })('SQL');
		assert.equal((await collect(result.textStream)).join(''), 'Checking. SELECT 1');
		assert.equal(await result.output, 'Checking. SELECT 1');
	});

	it('shares incremental parsing across readers and lets a reader close while another continues', async () => {
		let release!: () => void;
		const gate = new Promise<void>(resolve => { release = resolve; });
		const fixture = responsesFixture([{ phase: 'commentary', chunks: [draft] }, { phase: 'final_answer',
			chunks: ['{"elements":[{"title":"one"},{', '"title":"two"}]}'] }], { gate });
		const inputs: string[] = [];
		const output: typeof cards = { ...cards, parsePartialOutput(input) {
			inputs.push(input.text);
			return cards.parsePartialOutput(input);
		} };
		const result = await create.LLMAgent.asStream({ model: fixture.model, output })('cards');
		const partials = collect(result.partialOutputStream);
		const iterator = result.elementStream[Symbol.asyncIterator]();
		try {
			assert.deepEqual((await iterator.next()).value, { title: 'one' });
			await iterator.return!();
		} finally { release(); }
		assert.deepEqual((await partials).at(-1), [{ title: 'one' }, { title: 'two' }]);
		assert.deepEqual(await collect(result.elementStream), await result.output);
		assert.equal(inputs.length, 2);
		assert.ok(inputs.every(text => !text.includes('draft')));
		assert.equal(fixture.calls(), 1);
	});

	for (const retry of [false, true]) it(`resets answer selection on a new ${retry ? 'attempt' : 'tool step'}`, async () => {
		const text = (phase: string, value: string): LanguageModelV4StreamPart[] => {
			const providerMetadata = { openai: { phase, itemId: phase } };
			return [{ type: 'text-start', id: phase, providerMetadata }, { type: 'text-delta', id: phase, delta: value },
				{ type: 'text-end', id: phase, providerMetadata }];
		};
		const finish = (reason: 'stop' | 'tool-calls'): LanguageModelV4StreamPart => ({
			type: 'finish', finishReason: { unified: reason, raw: reason }, usage,
		});
		const stream = (parts: LanguageModelV4StreamPart[]) => ({
			// Keep the SDK retry inside the focused test runner's two-second limit.
			response: { headers: { 'retry-after-ms': '1' } },
			stream: convertArrayToReadableStream([{ type: 'stream-start' as const, warnings: [] }, ...parts]),
		});
		const model = new MockLanguageModelV4({ provider: 'openai.responses', doStream: [
			stream([...text('final_answer', '{"count":1}'), ...(retry ? [{ type: 'error' as const, error: new Error('retry this attempt') }] :
				[{ type: 'tool-call' as const, toolCallId: 'call', toolName: 'lookup', input: '{}' }, finish('tool-calls')])]),
			stream([...text('commentary', '{"count":99}'), ...text('final_answer', '{"count":2}'), finish('stop')]),
		] });
		const result = await create.LLMAgent.asStream({ model, output: Output.object({ schema: z.object({ count: z.number() }) }),
			stopWhen: isStepCount(2), streamRetries: 1, onError: () => undefined,
			tools: { lookup: tool({ inputSchema: z.object({}), execute: () => 1 }) },
		})('count');
		const partials = await collect(result.partialOutputStream);
		assert.deepEqual(partials.at(-1), { count: 2 });
		assert.ok(partials.every(value => value.count !== 99));
		assert.deepEqual(await result.output, { count: 2 });
		assert.equal(model.doStreamCalls.length, 2);
		assert.equal((await result.steps).length, retry ? 1 : 2);
	});

	it('keeps one element reader and emits the entire revised array on the next tool step', async () => {
		for (const casai of [false, true]) {
			let transforms = 0;
			const output = Output.array({ element: z.string() });
			const elements = output.createElementStreamTransform.bind(output);
			output.createElementStreamTransform = () => { transforms++; return elements(); };
			const model = new MockLanguageModelV4({ provider: 'openai.responses', doStream: [true, false].map(first => ({
				stream: convertArrayToReadableStream<LanguageModelV4StreamPart>([
					{ type: 'text-start', id: 'answer', providerMetadata: { openai: { phase: 'final_answer' } } },
					{ type: 'text-delta', id: 'answer', delta: JSON.stringify({ elements: first ? ['one'] : ['revised', 'two'] }) },
					{ type: 'text-end', id: 'answer' },
					...first ? [{ type: 'tool-call' as const, toolCallId: 'id', toolName: 'lookup', input: '{}' }] : [],
					{ type: 'finish', finishReason: { unified: first ? 'tool-calls' : 'stop', raw: undefined },
						usage },
				]),
			})) });
			const settings = { model, output, prompt: '.', stopWhen: isStepCount(2),
				tools: { lookup: tool({ inputSchema: z.object({}), execute: () => 1 }) } };
			const result = casai ? await create.LLMAgent.asStream(settings)() : streamText(settings);
			assert.deepEqual(await collect(result.elementStream), ['one', 'revised', 'two']);
			assert.deepEqual(await result.output, ['revised', 'two']);
			assert.equal(transforms, 1);
			assert.equal(model.doStreamCalls.length, 2);
		}
	});

	it('leaves a rejected response format to the SDK', async () => {
		const fixture = responsesFixture([]);
		const failure = new Error('unavailable format');
		const output = { ...cards, responseFormat: Promise.reject(failure) };
		const result = await create.LLMAgent.asStream({ model: fixture.model, output, onError: () => undefined })('cards');
		const errors = (await collect(result.stream)).filter(part => part.type === 'error');
		assert.equal(errors[0]?.error, failure);
		assert.equal(fixture.calls(), 0);
	});
	it('honors cancellation while an asynchronous response format is pending', async () => {
		const fixture = responsesFixture([]);
		let started!: () => void;
		const waiting = new Promise<void>(resolve => { started = resolve; });
		const output: typeof cards = { ...cards, get responseFormat() {
			started();
			return new Promise<never>(() => undefined);
		} };
		const abort = new AbortController();
		const result = create.LLMAgent.asStream({ model: fixture.model, output }).run({ prompt: 'cards', abortSignal: abort.signal });
		await waiting;
		const reason = new Error('cancel before provider');
		abort.abort(reason);
		await assert.rejects(result, error => error === reason);
		assert.equal(fixture.calls(), 0);
	});
});
