import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { createOpenAI } from '@ai-sdk/openai';
import { Output, streamText, type ModelMessage } from 'ai';
import { z } from 'zod';

export const cards = Output.array({ element: z.object({ title: z.string() }) });
export const draft = '{"elements":[{"title":"draft"}]}';
const answer = '{"elements":[{"title":"one"},{"title":"two"}]}';
export interface Block { phase?: 'commentary' | 'final_answer'; chunks: string[] }

/** Hold the second card for early phases, or HTTP completion after a late answer label. */
export function responsesFixture(blocks: Block[], { late = false, name = 'openai', gate }: {
	late?: boolean; name?: string; gate?: Promise<void>;
} = {}) {
	let calls = 0;
	const model = createOpenAI({ apiKey: 'fixture', name, fetch: async () => {
		calls++;
		const items = blocks.map(({ phase, chunks }, index) => ({
			type: 'message', role: 'assistant', id: `msg_${index}`, status: 'completed', phase,
			content: [{ type: 'output_text', text: chunks.join(''), annotations: [] }],
		}));
		const response = { id: 'resp_fixture', model: 'gpt-5.4', created_at: 1, status: 'completed', output: items,
			usage: { input_tokens: 3, output_tokens: 5, total_tokens: 8 } };
		return new Response(new ReadableStream<Uint8Array>({ async start(controller) {
			const encode = new TextEncoder();
			const send = (event: object) => { controller.enqueue(encode.encode(`data: ${JSON.stringify(event)}\n\n`)); };
			send({ type: 'response.created', response: { ...response, status: 'in_progress', output: [] } });
			for (const [index, item] of items.entries()) {
				send({ type: 'response.output_item.added', output_index: index,
					item: { ...item, phase: late ? undefined : item.phase, status: 'in_progress', content: [] } });
				for (const [offset, delta] of blocks[index].chunks.entries()) {
					if (gate && !late && offset === 1) await gate;
					send({ type: 'response.output_text.delta', output_index: index, item_id: item.id, content_index: 0, delta });
				}
				send({ type: 'response.output_item.done', output_index: index, item });
				if (gate && late && item.phase === 'final_answer') await gate;
			}
			send({ type: 'response.completed', response });
			controller.close();
		} }), { headers: { 'content-type': 'text/event-stream' } });
	} }).responses('gpt-5.4');
	return { model, calls: () => calls };
}

interface Settings { model: ReturnType<typeof responsesFixture>['model']; output: typeof cards; prompt: string }
type Result = Pick<ReturnType<typeof streamText<Record<string, never>, Record<string, unknown>, typeof cards>>, 'output' | 'elementStream' |
	'partialOutputStream' | 'text' | 'stream' | 'responseMessages' | 'steps' | 'usage'>;
type Run = (settings: Settings) => Result | PromiseLike<Result>;

// Keep the native upgrade check independent of the installed Casai implementation.
export async function collect<T>(source: AsyncIterable<T>) {
	const items: T[] = [];
	for await (const item of source) items.push(item);
	return items;
}

export async function verifyResponsesStream(run: Run, late: boolean, name = 'openai'): Promise<ModelMessage[]> {
	let release!: () => void;
	const gate = new Promise<void>(resolve => { release = resolve; });
	const fixture = responsesFixture([
		{ phase: 'commentary', chunks: [draft] },
		{ phase: 'final_answer', chunks: ['{"elements":[{"title":"one"},{"title":"', 'two"}]}'] },
	], { late, name, gate });
	const result = await run({ model: fixture.model, output: cards, prompt: 'Make cards.' });
	const elements = result.elementStream.getReader();
	const partials = collect(result.partialOutputStream);
	const allEvents = collect(result.stream);
	let timeout: ReturnType<typeof setTimeout> | undefined;
	try {
		const first = await Promise.race([elements.read(), new Promise<never>((_, reject) => {
			timeout = setTimeout(() => { reject(new Error('First answer card did not arrive while the provider was open')); }, 1500);
		})]);
		assert.deepEqual(first.value, { title: 'one' });
	} finally {
		clearTimeout(timeout);
		release();
		elements.releaseLock();
	}
	assert.deepEqual(await result.output, [{ title: 'one' }, { title: 'two' }]);
	const snapshots = await partials;
	assert.deepEqual(snapshots.at(-1), [{ title: 'one' }, { title: 'two' }]);
	assert.ok(snapshots.flat().every(card => card.title !== 'draft'));
	assert.deepEqual(await collect(result.elementStream), [{ title: 'one' }, { title: 'two' }]);
	assert.equal(await result.text, draft + answer);
	assert.equal((await allEvents).filter(part => part.type === 'text-delta').map(part => part.text).join(''), draft + answer);
	const messages = await result.responseMessages;
	const parts = messages.flatMap(message => typeof message.content === 'string' ? [] :
		message.content.flatMap(part => part.type === 'text' ? [{ text: part.text, phase: part.providerOptions?.[name]?.phase }] : []));
	assert.deepEqual(parts, [{ text: draft, phase: 'commentary' }, { text: answer, phase: 'final_answer' }]);
	assert.equal((await result.steps).length, 1);
	assert.equal((await result.usage).outputTokens, 5);
	assert.equal(fixture.calls(), 1);
	return messages;
}

// Run the same contract on an SDK upgrade, bypassing every Casai adapter.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const { test } = await import('node:test');
	for (const name of ['openai', 'azure']) for (const late of [false, true]) {
		void test(`native ${name} Responses with phase on text-${late ? 'end' : 'start'}`,
			async () => { await verifyResponsesStream(settings => streamText(settings), late, name); });
	}
}
