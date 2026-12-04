import assert from 'node:assert/strict';
import { isStepCount, NoObjectGeneratedError, Output, streamText, tool, UnsupportedFunctionalityError, wrapLanguageModel } from 'ai';
import type { LanguageModelV4StreamPart } from '@ai-sdk/provider';
import { convertArrayToReadableStream, MockLanguageModelV4 } from 'ai/test';
import { z } from 'zod';
import { create } from './cascada';
import { cards, collect, draft, responsesFixture, verifyResponsesStream } from './fixtures/responses-structured-output.js';
import { probeResponsesStream } from '../src/runtime/responses-structured-output.js';

describe('Responses structured streams', () => {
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

	it('uses the Responses metadata when middleware renames the provider', async () => {
		await verifyResponsesStream(({ model, ...settings }) => create.LLMAgent.asStream({ ...settings,
			model: wrapLanguageModel({ model, providerId: 'company.proxy', middleware: { specificationVersion: 'v4' } }),
		})(), false);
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
		const usage = { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 1, text: 1, reasoning: 0 } };
		const text = (phase: string, value: string): LanguageModelV4StreamPart[] => {
			const providerMetadata = { openai: { phase, itemId: phase } };
			return [{ type: 'text-start', id: phase, providerMetadata }, { type: 'text-delta', id: phase, delta: value },
				{ type: 'text-end', id: phase, providerMetadata }];
		};
		const finish = (reason: 'stop' | 'tool-calls'): LanguageModelV4StreamPart => ({
			type: 'finish', finishReason: { unified: reason, raw: reason }, usage,
		});
		const stream = (parts: LanguageModelV4StreamPart[]) => ({ stream: convertArrayToReadableStream([
			{ type: 'stream-start' as const, warnings: [] }, ...parts,
		]) });
		const model = new MockLanguageModelV4({ provider: 'custom.responses', doStream: [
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
