import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isArrayBuffer } from '@ai-sdk/provider-utils';
import { MessageChannel, Worker, type Transferable } from 'node:worker_threads';
import { ConfigError, ValidationError } from '../errors.js';
import { audioChunks } from './upload.js';
import { isAsyncIterable, isAudioBufferSource, isWebBlob, isWebStream, isWebURL, readBlob, withAbort } from '../runtime/web-input.js';
import { validatePreparationSettings } from './preparation.js';
import type { AudioSource, PrepareAudioSettings, PreparedAudioFor } from './preparation.js';
import { copyAudioPlanes, createAudioInput } from './buffer-copy.js';
import type { NativeAudioSource } from './native-pipeline.js';
import type { NativeRequest, NativeResponse } from './native-worker.entry.js';
import { nativeWorkerSource } from './worker-sources.js';
import { isPcmSamples, sampleFormat } from './pcm.js';

type NativePreparedAudio<T extends PrepareAudioSettings> = PreparedAudioFor<T> & { readonly track: number };

function nativeFilename(): string {
	try { return createRequire(typeof __filename === 'string' ? __filename : import.meta.url).resolve('node-av'); }
	catch (error) {
		if ((error as NodeJS.ErrnoException).code === 'MODULE_NOT_FOUND' && (error as Error).message.includes("Cannot find module 'node-av'")) {
			throw new ConfigError('Native audio preparation requires node-av. Install the LGPL distribution with npm install node-av@npm:node-av-lgpl@7.1.0.', error as Error);
		}
		throw error;
	}
}

// Cache only a fully cleaned worker. Each invocation gets a separate MessagePort and native owner.
let idle: { worker: Worker; filename: string; timer: ReturnType<typeof setTimeout> } | undefined;
function takeWorker(filename: string): Worker {
	if (idle) {
		const previous = idle; idle = undefined; clearTimeout(previous.timer);
		if (previous.filename === filename) { previous.worker.ref(); return previous.worker; }
		previous.worker.postMessage(null);
	}
	const worker = new Worker(nativeWorkerSource, { eval: true, workerData: pathToFileURL(filename).href });
	const forget = () => { if (idle?.worker === worker) { clearTimeout(idle.timer); idle = undefined; } };
	// No invocation listener is present while cached or shutting down.
	worker.on('error', forget); worker.on('exit', forget);
	return worker;
}
function keepWorker(worker: Worker, filename: string): boolean {
	if (idle) return false;
	const timer = setTimeout(() => { idle = undefined; worker.postMessage(null); }, 5000);
	timer.unref(); worker.unref();
	idle = { worker, filename, timer };
	return true;
}

/** Standalone private entry for callers outside the component's validated call path. */
export async function prepareAudio<T extends PrepareAudioSettings>(source: AudioSource, settings: T): Promise<NativePreparedAudio<T>> {
	validatePreparationSettings(settings, ValidationError);
	// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- Validate JavaScript input before native I/O.
	if (!settings.inputAudioFormat && !settings.fileAudioTarget) throw new ValidationError('Audio preparation requires inputAudioFormat or fileAudioTarget.');
	return openAudio(source, settings);
}

/** Open validated settings on an exclusive native worker. */
export async function openAudio<T extends PrepareAudioSettings>(source: AudioSource, settings: T): Promise<NativePreparedAudio<T>> {
	settings.abortSignal?.throwIfAborted();
	const filename = nativeFilename();
	const worker = takeWorker(filename);
	const { port1: port, port2 } = new MessageChannel();
	let closed = false, ended = false, exited = false, expectedClose = false;
	let workerFailure: { error: unknown } | undefined;
	let upload: ReturnType<typeof audioChunks> | undefined;
	let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
	let closing: Promise<void> | undefined;
	interface Pending { resolve: (value: unknown) => void; reject: (error: unknown) => void }
	let pending: Pending | undefined;
	const ready = new Promise<unknown>((resolve, reject) => { pending = { resolve, reject }; });
	let resolveExit!: () => void;
	const exit = new Promise<void>(resolve => { resolveExit = resolve; });
	function fail(error: unknown) {
		workerFailure = { error };
		pending?.reject(error); pending = undefined;
	}
	function onExit(code: number) {
		exited = true;
		if (!ended) {
			fail(workerFailure ? workerFailure.error : new Error(`Native audio worker exited unexpectedly (${code}).`));
			port.close();
		}
		resolveExit();
	}
	port.on('message', (message: NativeResponse) => {
		if ('error' in message) {
			let error = message.error;
			if (error instanceof Error) {
				Object.assign(error, message.properties);
				if (message.name) error.name = message.name;
				if (message.name === 'ValidationError') Object.setPrototypeOf(error, ValidationError.prototype);
				if (message.name === 'ConfigError') Object.setPrototypeOf(error, ConfigError.prototype);
			}
			error = settings.abortSignal?.aborted ? settings.abortSignal.reason : upload?.failure ? upload.failure.error : error;
			fail(error);
		} else {
			pending?.resolve(message.value); pending = undefined;
		}
		if (!pending && !closed) { worker.unref(); port.unref(); }
	});
	worker.on('error', fail); worker.on('exit', onExit);
	const finished = new Promise<void>(resolve => port.once('close', resolve)).then(async () => {
		ended = true; worker.ref();
		settings.abortSignal?.removeEventListener('abort', abort);
		if (!expectedClose || pending) fail(workerFailure ? workerFailure.error : new Error('Native audio invocation closed unexpectedly.'));
		const released = upload?.close(workerFailure?.error).catch(() => { /* Preserve the native result. */ });
		if (closed || settings.abortSignal?.aborted || workerFailure || exited || !keepWorker(worker, filename)) {
			if (!exited) worker.postMessage(null);
			await exit;
		}
		worker.off('error', fail); worker.off('exit', onExit);
		await released;
	});
	function request(message: Exclude<NativeRequest, { type: 'close' }>, transfer: Transferable[] = []): Promise<unknown> {
		// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- Preserve native/source rejection values.
		if (ended || workerFailure) return Promise.reject(workerFailure ? workerFailure.error : new DOMException('Prepared audio was closed.', 'AbortError'));
		worker.ref(); port.ref();
		return new Promise((resolve, reject) => {
			pending = { resolve, reject };
			try { port.postMessage(message, transfer); }
			catch (error) {
				pending = undefined;
				// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- Preserve postMessage failures.
				reject(error);
			}
		});
	}
	async function close(reason?: unknown) {
		return closing ??= (async () => {
			if (ended) return finished;
			closed = true; expectedClose = true;
			controller?.error(settings.abortSignal?.aborted ? settings.abortSignal.reason : new DOMException('Prepared audio was closed.', 'AbortError'));
			void upload?.close(reason ?? settings.abortSignal?.reason).catch(() => { /* finished observes the same release. */ });
			worker.ref(); port.ref(); port.postMessage({ type: 'close' } satisfies NativeRequest);
			await finished;
		})();
	}
	function abort() {
		fail(settings.abortSignal?.reason);
		void close().catch(() => { /* Preserve the abort reason. */ });
	}
	async function finish() {
		expectedClose = true; worker.ref(); port.ref();
		await finished;
		settings.abortSignal?.throwIfAborted();
	}
	settings.abortSignal?.addEventListener('abort', abort, { once: true });
	try {
		try { worker.postMessage(port2, [port2]); }
		catch (error) { fail(error); port2.close(); port.close(); }
		await ready;
		settings.abortSignal?.throwIfAborted();
		let input: NativeAudioSource | Uint8Array[], blobType: string | undefined, transfer: Transferable[] = [];
		let rawFormat;
		if (isWebStream(source) || isAsyncIterable(source)) {
			const acquired = audioChunks(source, 'transfer');
			upload = acquired;
			input = acquired.stream;
			transfer = [input as unknown as Transferable];
		} else if (isWebBlob(source)) {
			blobType = source.type;
			const buffer = await readBlob(source, settings.abortSignal);
			input = new Uint8Array(buffer);
			transfer = [buffer];
		} else if (typeof source === 'string' || isWebURL(source)) {
			const resource = typeof source === 'string' ? source : source.href;
			// node-av treats file:relative as a path literally beginning with "file:".
			input = /^file:/i.test(resource) ? resource[5] === '/' ? fileURLToPath(resource) : resolve(resource.slice(5)) : resource;
		} else {
			const preparation = createAudioInput(byteLength => request({ type: 'allocate', byteLength }) as Promise<Uint8Array<ArrayBuffer>>, settings.abortSignal);
			if (isAudioBufferSource(source)) {
				rawFormat = { encoding: 'pcm_f32le', sampleRate: source.sampleRate, channels: source.numberOfChannels };
				input = await copyAudioPlanes(source, preparation.copy);
			} else if (ArrayBuffer.isView(source) || isArrayBuffer(source)) {
				if (isPcmSamples(source)) {
					if (!settings.sourceFormat) throw new ValidationError('Headerless sample arrays require sourceFormat.sampleRate and sourceFormat.channels.');
					rawFormat = sampleFormat(settings.sourceFormat, source);
				}
				input = await preparation.copy(ArrayBuffer.isView(source) ? new Uint8Array(source.buffer, source.byteOffset, source.byteLength) : new Uint8Array(source));
			} else throw new ValidationError('Audio preparation requires a path, URL, encoded bytes or a byte stream.');
			transfer = preparation.transfer;
		}
		settings.abortSignal?.throwIfAborted();
		let sourceFormat = typeof input === 'string' ? undefined : settings.sourceFormat;
		let mediaSettings = settings.mediaSettings;
		if (rawFormat) {
			mediaSettings = { ...mediaSettings, format: rawFormat.encoding.replace('pcm_', ''),
				options: { ...mediaSettings?.options, sample_rate: rawFormat.sampleRate, ch_layout: `${rawFormat.channels}c` } };
			sourceFormat = undefined;
		}
		const nativeSettings = { inputAudioFormat: settings.inputAudioFormat, fileAudioTarget: settings.fileAudioTarget,
			mediaSettings, sourceFormat, maxPreparedAudioBytes: settings.maxPreparedAudioBytes };
		const metadata = await request({ type: 'open', source: input, settings: nativeSettings, blobType: blobType ?? settings.mediaType }, transfer) as Pick<NativePreparedAudio<T>, 'audio' | 'track' | 'format'>;
		settings.abortSignal?.throwIfAborted();
		if (metadata.audio instanceof Uint8Array) {
			await finish();
			return { ...metadata, close, [Symbol.asyncDispose]: close };
		}
		const audio = new ReadableStream<Uint8Array>({
			start(value) { controller = value; },
			async pull(target) {
				try {
					const chunk = await request({ type: 'read' }) as Uint8Array | undefined;
					if (closed) return;
					if (chunk === undefined) { await finish(); target.close(); } else target.enqueue(chunk);
				} catch (error) {
					if (!closed) target.error(error);
					await close();
				}
			},
			cancel: close,
		}, { highWaterMark: 0 });
		return { ...metadata, audio, close, [Symbol.asyncDispose]: close } as NativePreparedAudio<T>;
	} catch (error) {
		await withAbort(settings.abortSignal, () => close(error));
		throw error;
	}
}
