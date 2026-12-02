import { isArrayBuffer, isUint8Array } from '@ai-sdk/provider-utils';
import type { Readable } from 'node:stream';
import { ValidationError } from '../errors.js';
import { inputClaim } from '../runtime/live-input.js';
import { isWebStream, readableIterator } from '../runtime/web-input.js';
import { yieldAudioWork } from './buffer-copy.js';
import { audioPrefixBytes, audioContainer } from './source-evidence.js';

const blockBytes = 64 * 1024;
// Node 24 is the package minimum. Browser bundles need no Node stream implementation.
const nodeStream = typeof process !== 'undefined' && typeof process.getBuiltinModule === 'function'
	? process.getBuiltinModule('node:stream') : undefined;

function checkNode(source: Readable) {
	if (source.readableEncoding || source.readableFlowing || source.readableEnded || source.destroyed || source.errored || nodeStream!.Readable.isDisturbed(source)) {
		throw new ValidationError('Supply a fresh, unread, non-flowing binary Node Readable.');
	}
}

/** read(n) can coalesce buffers. Cap n at both available data and the per-pull budget. */
async function* nodeChunks(source: Readable): AsyncGenerator {
	let wake: (() => void) | undefined;
	const notify = () => wake?.();
	source.on('readable', notify).on('end', notify).on('close', notify).on('error', notify);
	try {
		for (;;) {
			if (source.errored) throw source.errored;
			if (source.readableEnded) return;
			if (source.destroyed) throw new Error('Audio stream closed before EOF.');
			const chunk: unknown = source.read(source.readableObjectMode ? 1 : Math.min(source.readableLength, blockBytes));
			if (chunk !== null) yield chunk;
			else await new Promise<void>(resolve => { wake = resolve; });
		}
	} finally {
		source.off('readable', notify).off('end', notify).off('close', notify).off('error', notify);
	}
}

type ChunkSource = ReadableStream<unknown> | AsyncIterable<unknown>;
interface OwnedChunks<T> {
	stream: ReadableStream<T>;
	claim: ReturnType<typeof inputClaim>;
	check(): void;
	close(reason?: unknown): Promise<void>;
	readonly failure: { error: unknown } | undefined;
}

/** Keep the producer in its original realm. Only worker transfers need isolated ordinary backing buffers. */
export function audioChunks(source: ChunkSource, mode: 'upload' | 'transfer'): OwnedChunks<Uint8Array>;
export function audioChunks(source: ChunkSource, mode: 'raw' | 'upload'): OwnedChunks<Uint8Array | string>;
export function audioChunks(source: ChunkSource, mode: 'raw' | 'upload' | 'transfer'): OwnedChunks<Uint8Array | string> {
	const transfer = mode === 'transfer';
	const web = isWebStream(source);
	const node = nodeStream && source instanceof nodeStream.Readable ? source : undefined;
	const originalIterator = 'next' in source && typeof source.next === 'function' ? source as AsyncIterator<unknown> : undefined;
	const claim = inputClaim(source, web || !!node || !!originalIterator);
	function check() {
		claim.check();
		if (node && !claim.accepted) checkNode(node);
	}
	check();
	let iterator: AsyncIterator<unknown> | undefined;
	let buffer: Uint8Array = new Uint8Array(0);
	let output: ReadableStreamDefaultController<Uint8Array | string>;
	let closing: Promise<void> | undefined, failure: { error: unknown } | undefined;
	let budget = 0;
	const isClosing = () => closing !== undefined;
	function close(reason?: unknown) {
		return closing ??= (async () => {
			buffer = new Uint8Array(0);
			if (!claim.accepted) return;
			output.error(reason ?? new DOMException('Audio input closed.', 'AbortError'));
			if (node) {
				const stopped = nodeStream!.promises.finished(node, { cleanup: true, writable: false });
				node.destroy(reason instanceof Error ? reason : undefined);
				await stopped.catch((error: unknown) => {
					if (error !== reason && !(error instanceof Error && 'code' in error && error.code === 'ERR_STREAM_PREMATURE_CLOSE')) throw error;
				});
			}
			if (iterator || originalIterator) await (iterator ?? originalIterator)?.return?.(reason);
			else if (web) await source.cancel(reason);
		})();
	}
	const stream = new ReadableStream<Uint8Array | string>({
		start(controller) { output = controller; },
		async pull(target) {
			if (isClosing()) { target.close(); return; }
			try {
				if (budget >= 1024 * 1024) { await yieldAudioWork(); budget = 0; if (isClosing()) return; }
				if (!buffer.length) {
					if (!iterator) {
						check(); claim.accept();
						iterator = node ? nodeChunks(node) : web ? readableIterator(source) : source[Symbol.asyncIterator]();
					}
					const item = await iterator.next();
					if (isClosing()) return;
					if (item.done) { closing = Promise.resolve(); target.close(); return; }
					if (mode === 'raw' && !node && typeof item.value === 'string') { target.enqueue(item.value); budget += Math.max(1024, item.value.length); return; }
					if (!isUint8Array(item.value)) throw new ValidationError(mode !== 'raw' || node ? 'Encoded audio and Node streams must contain Uint8Array chunks.' : 'Raw audio streams must contain bytes or base64 text.');
					buffer = item.value;
				}
				const part = buffer.subarray(0, blockBytes);
				buffer = buffer.subarray(part.length);
				target.enqueue(transfer && isArrayBuffer(part.buffer) ? Uint8Array.from(part) : part);
				budget += Math.max(1024, part.length);
			} catch (error) {
				failure = { error };
				target.error(transfer ? new Error('Recording upload failed.') : error);
				void close(error).catch(() => { /* Preserve the original input error. */ });
			}
		},
		// The worker host knows the local reason. A remote cancellation carries a clone.
		...(transfer ? {} : { cancel: close }),
	}, { highWaterMark: 0 });
	return { stream, close, claim, check, get failure() { return failure; } };
}

/** Keep the caller's reader and replay both the examined prefix and the rest of its last chunk. */
export async function readAudioPrefix(reader: ReadableStreamDefaultReader<Uint8Array>, signal?: AbortSignal,
	nextLength: (bytes: Uint8Array) => number | undefined = bytes => bytes.length < audioPrefixBytes && !audioContainer(bytes) ? audioPrefixBytes : undefined) {
	let prefix = new Uint8Array(audioPrefixBytes);
	let length = 0, remainder: Uint8Array = new Uint8Array(0), eof = false;
	let requested = audioPrefixBytes;
	for (;;) {
		if (!remainder.length) {
			const item = await reader.read();
			signal?.throwIfAborted();
			if (item.done) { eof = true; break; }
			remainder = item.value;
		}
		const count = Math.min(requested - length, remainder.length);
		prefix.set(remainder.subarray(0, count), length); length += count;
		remainder = remainder.subarray(count);
		if (length < audioPrefixBytes || length === requested) {
			const next = nextLength(prefix.subarray(0, length));
			if (next === undefined) break;
			requested = next;
			if (requested > prefix.length) {
				const larger = new Uint8Array(requested);
				larger.set(prefix); prefix = larger;
			}
		}
	}
	return { prefix: prefix.subarray(0, length), remainder, eof };
}
