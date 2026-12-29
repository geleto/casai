import type { AudioBufferSource } from '../audio.js';

/** A platform getter checks the object's internal brand across same-origin realms without reading the input's property. */
function hasWebBrand<T>(value: unknown, type: { new(...args: never[]): T; prototype: T }, field: keyof T): value is T {
	if (value instanceof type) return true;
	if (typeof value !== 'object' || value === null || !(field in value)) return false;
	const property = Object.getOwnPropertyDescriptor(type.prototype, field);
	if (!property?.get) return false;
	try { property.get.call(value); return true; } catch { return false; }
}

export const isWebStream = (value: unknown): value is ReadableStream => hasWebBrand(value, ReadableStream, 'locked');
export const isWebBlob = (value: unknown): value is Blob => hasWebBrand(value, Blob, 'size');
export const isWebURL = (value: unknown): value is URL => hasWebBrand(value, URL, 'href');
export const isWebAudioBuffer = (value: unknown): value is AudioBuffer =>
	typeof AudioBuffer !== 'undefined' && hasWebBrand(value, AudioBuffer, 'numberOfChannels');

/** Stop waiting on abort, including when an underlying read or provider ignores its signal. */
export function withAbort<T>(signal: AbortSignal | undefined, run: () => Promise<T>): Promise<T> {
	signal?.throwIfAborted();
	if (!signal) return run();
	return new Promise<T>((resolve, reject) => {
		// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- Preserve the caller's exact abort reason.
		const abort = () => { reject(signal.reason); };
		signal.addEventListener('abort', abort, { once: true });
		try { void run().then(resolve, reject).finally(() => { signal.removeEventListener('abort', abort); }); }
		// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- Propagate synchronous source failures unchanged.
		catch (error) { signal.removeEventListener('abort', abort); reject(error); }
	});
}

export function readBlob(blob: Blob, signal?: AbortSignal): Promise<ArrayBuffer> {
	return withAbort(signal, () => blob.arrayBuffer());
}

/** Only use structural recognition after the caller has selected an audio source. */
export function isAudioBufferSource(value: unknown): value is AudioBufferSource {
	const buffer = value as Partial<AudioBufferSource> | null | undefined;
	return typeof buffer?.getChannelData === 'function' && typeof buffer.numberOfChannels === 'number'
		&& typeof buffer.sampleRate === 'number' && typeof buffer.length === 'number';
}

export function isAsyncIterable(value: unknown): value is AsyncIterable<unknown> {
	return value !== null && (typeof value === 'object' || typeof value === 'function')
		&& Symbol.asyncIterator in value && typeof value[Symbol.asyncIterator] === 'function';
}

/** A reader can cancel a pending read, including before the producer's first event. */
export function readableIterator<T>(stream: ReadableStream<T>): AsyncIterableIterator<T> & AsyncDisposable {
	const reader = stream.getReader();
	let finished: Promise<void> | undefined;
	const done = { done: true, value: undefined } as const;
	function finish(cancel: boolean, reason?: unknown) {
		if (!finished) {
			// cancel() closes pending reads synchronously. A producer's cleanup
			// promise can stay pending, but it no longer needs the reader lock.
			finished = cancel ? reader.cancel(reason) : Promise.resolve();
			reader.releaseLock();
		}
		return finished;
	}
	return {
		[Symbol.asyncIterator]() { return this; },
		[Symbol.asyncDispose]() { return finish(true); },
		async next() {
			if (finished) return done;
			try {
				const result = await reader.read();
				if (!result.done) return { done: false, value: result.value };
			} catch (error) { await finish(false); throw error; }
			await finish(false);
			return done;
		},
		async return(value?: unknown) { await finish(true, value); return { done: true, value }; },
		async throw(error?: unknown) { await finish(true, error); throw error; },
	};
}
