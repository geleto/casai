import { ValidationError } from '../errors.js';

/** A split first frame and the aligned body together occupy the original logical block. */
export type PcmBlock = Uint8Array | [Uint8Array, Uint8Array];

export function createPcmFrames() {
	const empty = new Uint8Array(0);
	let tail: Uint8Array = empty;
	return function* blocks(input: Uint8Array | undefined, stride: number, limit = Infinity): Generator<PcmBlock, void> {
		if (!input) {
			if (tail.length) throw new ValidationError('PCM ends with an incomplete audio frame.');
			return;
		}
		if (!input.length) return;
		let start = 0, first: Uint8Array | undefined;
		if (tail.length) {
			start = Math.min(stride - tail.length, input.length);
			const joined = new Uint8Array(tail.length + start);
			joined.set(tail);
			joined.set(input.subarray(0, start), tail.length);
			if (joined.length < stride) { tail = joined; return; }
			first = joined;
		}
		const end = input.length - (input.length - start) % stride;
		tail = end === input.length ? empty : Uint8Array.from(input.subarray(end));
		if (first) {
			const after = Math.min(end, start + (limit - stride));
			yield after === start ? first : [first, input.subarray(start, after)];
			start = after;
		}
		for (; start < end; start += limit) yield input.subarray(start, Math.min(start + limit, end));
	};
}
