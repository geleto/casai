import { isWebBlob, readBlob } from '../runtime/web-input.js';
import { ValidationError } from '../errors.js';
import type { Open, Pipeline } from './browser-worker-server.js';
import { prepareDecodedAudio } from './browser-pcm.js';
import { audioMediaType, audioPrefixBytes, checkMimeLayout, encodedAudioType, nextPaddedPrefix, preparedContainer } from './source-evidence.js';
import { sampleFormat } from './pcm-format.js';
import type { PcmSourceFormat } from './pcm.js';
import type { PrepareAudioSettings } from './preparation.js';
import { readAudioPrefix } from './upload.js';

function rawLayout(prefix: Uint8Array, mime: string | undefined, layout: PcmSourceFormat, source: Uint8Array | Blob | ReadableStream<Uint8Array>) {
	if (preparedContainer(prefix, mime)) return;
	if (mime === 'audio/pcmu' || mime === 'audio/pcma' || mime === 'audio/l16') {
		throw new ValidationError('The browser cannot open this headerless audio encoding.');
	}
	if (encodedAudioType(mime)) return;
	if (mime === 'audio/pcm' && isWebBlob(source)) checkMimeLayout(source.type, layout.sampleRate, layout.channels);
	return sampleFormat(layout, source);
}

/** Only a bounded prefix is needed to choose the worker for reusable bytes. */
export async function finitePcmLayout(source: Uint8Array | Blob, layout: PcmSourceFormat, mediaType?: string, signal?: AbortSignal) {
	if (!isWebBlob(source)) return rawLayout(source, audioMediaType(mediaType), layout, source);
	// Inspect the platform Blob the worker will receive, even if the caller overrides slice or type.
	const blob = structuredClone(source);
	const mime = audioMediaType(blob.type);
	let length = audioPrefixBytes;
	let bytes = new Uint8Array(await readBlob(blob.slice(0, length), signal));
	signal?.throwIfAborted();
	while (bytes.length === length && length < blob.size && !encodedAudioType(mime)) {
		const next = nextPaddedPrefix(bytes);
		if (next === undefined) break;
		const tail = new Uint8Array(await readBlob(blob.slice(length, next), signal));
		signal?.throwIfAborted();
		const expanded = new Uint8Array(length + tail.length);
		expanded.set(bytes); expanded.set(tail, length);
		bytes = expanded;
		length = next;
	}
	return rawLayout(bytes, mime, layout, blob);
}

export interface RecordingOpen {
	source: Exclude<Open['source'], Uint8Array[]>;
	settings: PrepareAudioSettings;
}

/** Classify a described upload once, before selecting the PCM or container reader. */
export async function* prepareBrowserInput(request: Open, signal: AbortSignal, recording: (request: RecordingOpen, signal: AbortSignal) => Pipeline) {
	const settings = { ...request.settings, abortSignal: signal } as PrepareAudioSettings;
	const { source } = request;
	if (request.layout || Array.isArray(source)) throw new Error('Decoded channel planes require the PCM worker.');
	const layout = settings.sourceFormat;
	if (!layout || !(source instanceof ReadableStream)) return yield* recording({ source, settings }, signal);
	const mime = audioMediaType(settings.mediaType);
	const reader = source.getReader();
	const cancel = () => { void reader.cancel(signal.reason).catch(() => { /* May already be errored. */ }); };
	signal.addEventListener('abort', cancel, { once: true });
	try {
		const read = await readAudioPrefix(reader, signal, encodedAudioType(mime) ? undefined : nextPaddedPrefix);
		const replay = [read.prefix, read.remainder].filter(bytes => bytes.length);
		const upload = new ReadableStream<Uint8Array>({
			async pull(controller) {
				const part = replay.shift();
				if (part) { controller.enqueue(part); return; }
				const item = read.eof ? undefined : await reader.read();
				if (!item || item.done) controller.close();
				else controller.enqueue(item.value);
			},
			cancel: reason => reader.cancel(reason),
		}, { highWaterMark: 0 });
		const pcm = rawLayout(read.prefix, mime, layout, upload);
		if (pcm) return yield* prepareDecodedAudio(upload, pcm, settings);
		return yield* recording({ source: upload, settings }, signal);
	} finally {
		signal.removeEventListener('abort', cancel);
		await reader.cancel().catch(() => { /* Preserve the read or conversion error. */ });
		reader.releaseLock();
	}
}
