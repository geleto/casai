import { detectMediaType, isArrayBuffer, isRecord, isUint8Array, type ProviderOptions } from '@ai-sdk/provider-utils';
import { UnsupportedFunctionalityError, UnsupportedModelVersionError, type AsyncIterableStream } from 'ai';
import { sourceMode, streamMode, toolMode } from '../config/modifiers.js';
import { type ConfigError, ValidationError } from '../errors.js';
import { inputClaim, observeStreamEnd } from '../runtime/live-input.js';
import { isAsyncIterable, isAudioBufferSource, isWebBlob, isWebStream, readableIterator, withAbort } from '../runtime/web-input.js';
import { isPlainObject } from '../schema.js';
import { sdkRequest, type PreparedComponentCall } from '../runtime/component-call.js';
import type { Fields } from '../types/utils.js';
import { checkPcmOutput, defaultPreparedAudioBytes, pcmOutputBytes, validatePreparedAudioLimit, validatePreparationSettings, type AudioSource, type PrepareAudioSettings } from './preparation.js';
import { audioModel, describeBlob, isTranscriptionFile, recordingMediaType, recordingUpload, type RecordingSdk } from './transcription-file.js';
import { prepareSuppliedAudio, streamAudioBytes } from './supplied.js';
import { isPcmSamples, type PcmSourceFormat } from './pcm.js';
import { pcmFrameSize, validatePcmLayout } from './pcm-format.js';
import { audioContainer, audioMediaType, checkAudioCodecs, checkMimeLayout, preparedAudioTypes } from './source-evidence.js';
import { concatAudio, type AudioFormat, type AudioFilePayload } from '../audio.js';
import { fileData, isFilePayload } from '../runtime/attachments.js';
import { audioChunks } from './upload.js';

/** Structural audio buffers and generated files are positional on ordinary calls. Tool records supply context. */
export function isAudioArgument(value: unknown, config: { [toolMode]?: boolean | undefined }) {
	return isAsyncIterable(value) || !isPlainObject(value) || !config[toolMode] && (isAudioBufferSource(value) || isFilePayload(value));
}

export function isAudioFormatArgument(value: unknown) {
	return isPlainObject(value) && typeof value.type === 'string';
}

/** Both construction and invocation check the selected source and SDK delivery. */
export function validateAudioSettings(settings: Record<PropertyKey, any>, fileTranscription: boolean, ErrorClass: typeof ConfigError | typeof ValidationError): void {
	if (!settings[streamMode] && settings.includeRawChunks !== undefined) throw new ErrorClass('includeRawChunks requires .asStream.');
	if (settings[sourceMode] !== 'audio-resource') {
		validatePreparedAudioLimit(settings.maxPreparedAudioBytes, ErrorClass);
		if (settings.sourceFormat !== undefined) validatePcmLayout(settings.sourceFormat as PcmSourceFormat, ErrorClass);
		if (settings.mediaSettings !== undefined || settings.fileAudioTarget !== undefined) throw new ErrorClass('mediaSettings and fileAudioTarget require .loadsAudio.');
		return;
	}
	validatePreparationSettings(settings, ErrorClass);
	if (settings.download !== undefined) throw new ErrorClass('The SDK download hook is not used by .loadsAudio. Use native mediaSettings.options for media access.');
	if (!fileTranscription && settings.fileAudioTarget !== undefined) throw new ErrorClass('fileAudioTarget requires Transcriber.loadsAudio.');
	const providerOptions = settings.providerOptions as Partial<ProviderOptions> | undefined;
	if (settings.fileAudioTarget !== undefined && providerOptions?.elevenlabs?.sourceUrl != null) {
		throw new ErrorClass('providerOptions.elevenlabs.sourceUrl replaces the prepared file. Remove it from Transcriber.loadsAudio or use ordinary Transcriber for the provider URL.');
	}
	if (fileTranscription && settings[toolMode] && settings.inputAudioFormat === undefined && settings.fileAudioTarget === undefined) throw new ErrorClass('Transcriber.loadsAudio.asTool requires inputAudioFormat or fileAudioTarget in its configuration.');
}

function rawStream(audio: unknown): ReadableStream<Uint8Array | string> {
	if (isWebStream(audio)) return audio as ReadableStream<Uint8Array | string>;
	if (!isUint8Array(audio) && !isArrayBuffer(audio)) throw new ValidationError('Raw audio requires bytes or a ReadableStream and inputAudioFormat.');
	return streamAudioBytes(isUint8Array(audio) ? audio : new Uint8Array(audio));
}

type CloseAudio = (reason?: unknown) => Promise<void>;

export interface AudioViewControl {
	cancel: CloseAudio | undefined;
	detach?: (() => void) | undefined;
	isOpen?: (() => boolean) | undefined;
}

/** Relay missing cancellation hooks and keep caller abort active through output drain. */
function ownedAudioView<T>(source: AsyncIterableStream<T>, control: AudioViewControl): AsyncIterableStream<T> {
	const { cancel, detach } = control;
	if (!cancel && detach) {
		control.isOpen = observeStreamEnd(source, detach);
		if (control.isOpen) return source;
	}
	const reader = source.getReader();
	if (detach) void reader.closed.then(detach, detach);
	let cancelled = false;
	const view = new ReadableStream<T>({
		async pull(controller) {
			try {
				const result = await reader.read();
				if (cancelled) return;
				if (!result.done) controller.enqueue(result.value);
				else { reader.releaseLock(); controller.close(); }
			} catch (error) {
				if (cancelled) return;
				reader.releaseLock(); controller.error(error);
			}
		},
		async cancel(reason) {
			cancelled = true;
			const cleanup = cancel?.(reason).catch(() => { /* Keep native output cancellation authoritative. */ });
			try { await reader.cancel(reason); }
			finally { reader.releaseLock(); await cleanup; }
		},
	}, { highWaterMark: 0 });
	return Object.assign(view, {
		[Symbol.asyncIterator]: () => readableIterator(view),
	});
}

type LiveAudioResult = { readonly fullStream: AsyncIterableStream<unknown> } &
	({ readonly durationInSeconds: PromiseLike<number | undefined> } | { readonly usage: PromiseLike<unknown> });

/** Observe final metadata only after the application has claimed a native result view. */
export function releaseOnAudioFinish<R extends LiveAudioResult>(result: R, close?: CloseAudio, control: AudioViewControl = { cancel: close }): R {
	if (!close) return result;
	let observed = false;
	return new Proxy(result, {
		get(target, key) {
			const value: unknown = Reflect.get(target, key);
			const stream = key === 'fullStream' || key === 'audioStream';
			if (!observed && (stream || value instanceof Promise)) {
				observed = true;
				const finished = 'durationInSeconds' in target ? target.durationInSeconds : target.usage;
				// A finish part settles metadata before a stream consumer sees EOF.
				// When the caller chooses metadata alone, the SDK owns the drain.
				if (!stream && control.detach) void Promise.resolve(finished).then(control.detach, control.detach);
				void Promise.resolve(finished).then(() => close(), (error: unknown) => close(error)).catch(() => { /* Preserve the native result. */ });
			}
			return stream && (control.cancel || control.detach) ? ownedAudioView(value as AsyncIterableStream<unknown>, control) : value;
		},
	});
}

async function selectedAudio(file: AudioFilePayload | import('ai').GeneratedFile, target: AudioFormat | undefined, layout: PcmSourceFormat | undefined, loaded: boolean, limit?: number, signal?: AbortSignal) {
	const observed = 'audioFormat' in file ? file.audioFormat : undefined;
	if (observed !== undefined && (!isRecord(observed) || typeof observed.type !== 'string' || observed.rate !== undefined && (!Number.isSafeInteger(observed.rate) || observed.rate <= 0))) {
		throw new ValidationError('An observed audioFormat requires a MIME type and a positive sample rate when specified.');
	}
	const label = file.mediaType;
	if (typeof label !== 'string') throw new ValidationError('A file payload requires a mediaType.');
	const mime = audioMediaType(label);
	if (observed && mime && audioMediaType(observed.type) !== mime) throw new ValidationError('The supplied audio file MIME conflicts with audioFormat.');
	const type = mime ?? audioMediaType(observed?.type);
	const pcm = type === 'audio/pcm';
	const matching = target && type === audioMediaType(target.type) ? target : undefined;
	if (observed) checkAudioCodecs(label, observed.type, matching?.type);
	const mono = pcm || type === 'audio/pcma' || type === 'audio/pcmu';
	const declared = checkMimeLayout(label, observed?.rate, pcm ? layout?.channels : undefined);
	const source = observed ? checkMimeLayout(observed.type, declared.rate, declared.channels) : declared;
	if (pcm && layout && source.rate !== undefined && source.rate !== layout.sampleRate) throw new ValidationError('The observed audio rate conflicts with sourceFormat.');
	const receiving = matching && checkMimeLayout(matching.type, matching.rate, mono ? 1 : undefined);
	const differentRate = source.rate !== undefined && receiving?.rate !== undefined && source.rate !== receiving.rate;
	const differentChannels = source.channels !== undefined && receiving?.channels !== undefined && source.channels !== receiving.channels;
	const format = pcm && layout?.encoding ? { ...layout, encoding: layout.encoding } : undefined;
	if (pcm && (loaded || !matching || differentRate || differentChannels) && !format) {
		throw new ValidationError('Preparing a raw audio file requires sourceFormat with sampleRate, channels and encoding.');
	}
	if (!pcm && (differentRate || differentChannels)) throw new ValidationError('The supplied audio layout conflicts with inputAudioFormat.');
	const rate = source.rate ?? receiving?.rate;
	if (!loaded && mono && matching && matching.rate === undefined && rate !== undefined) target = { ...matching, rate };
	const data = fileData(file);
	if (format && (target || !loaded)) {
		if (typeof data === 'string') {
			// Avoid a full text scan on ordinary calls. Whitespace and padding contribute no decoded bytes.
			const upper = Math.floor(data.length * 3 / 4);
			if (pcmOutputBytes(upper, format, target) > (limit ?? defaultPreparedAudioBytes)) {
				let symbols = 0;
				for (const match of data.matchAll(/[A-Za-z0-9+/_-]+/g)) symbols += match[0].length;
				checkPcmOutput(Math.floor(symbols * 3 / 4), format, target, limit);
			}
		} else checkPcmOutput(data.byteLength, format, target, limit);
	}
	const bytes = typeof data === 'string' ? await concatAudio([data], signal) : data;
	if (format && bytes.byteLength % pcmFrameSize(format)) {
		throw new ValidationError('PCM ends with an incomplete audio frame.');
	}
	const container = audioContainer(bytes, type);
	if (container && type && (mono || container !== 'ftyp' && container !== 'ID3' && audioMediaType(container) !== type)) {
		throw new ValidationError('The supplied audio file MIME conflicts with its recording format.');
	}
	// A generic or bare file label may have a more precise observed recording type.
	const recordingType = !mime || !label.includes(';') && observed?.type.includes(';') ? observed?.type : label;
	return { bytes, type: recordingType, target };
}

type Dispatch<R> = (settings: Fields, accepted: () => void, close?: CloseAudio) => Promise<R>;

/** Prepare one native input. A successful completed call owns cleanup through settlement. */
export function withAudioInput<R>(prepare: () => Promise<PreparedComponentCall>, dispatch: Dispatch<R>, signal?: AbortSignal, transcription?: RecordingSdk): Promise<R> {
	return withAbort(signal, async () => executeAudio(await prepare(), dispatch, transcription));
}

async function executeAudio<R>(prepared: PreparedComponentCall, dispatch: Dispatch<R>, transcription?: RecordingSdk): Promise<R> {
	const signal = prepared.context._toolOptions.abortSignal;
	const live = !!prepared.settings[streamMode];
	const settings = sdkRequest(prepared, ['mediaSettings', 'fileAudioTarget', 'sourceFormat', 'maxPreparedAudioBytes']);
	const { fileAudioTarget, mediaSettings } = prepared.settings;
	const maxPreparedAudioBytes = prepared.settings.maxPreparedAudioBytes as number | undefined;
	const sourceFormat = prepared.settings.sourceFormat as PcmSourceFormat | undefined;
	const resource = prepared.settings[sourceMode] === 'audio-resource';
	let target = settings.inputAudioFormat as AudioFormat | undefined;
	const streamFile = live && !target;
	if (settings.audio == null) throw new ValidationError('Audio input is required.');
	const selected = isFilePayload(settings.audio) ? settings.audio : undefined;
	if ((resource || selected) && target) {
		const operation = transcription ? 'transcription' : 'translation';
		if (typeof settings.model === 'string') settings.model = audioModel(settings.model, operation);
		const model = settings.model as { specificationVersion: string; provider: string; modelId: string; doStream?: unknown } | undefined;
		if (!model) throw new ValidationError('The selected audio model could not be resolved.');
		if (!(transcription ? ['v2', 'v3', 'v4'] : ['v4']).includes(model.specificationVersion)) {
			throw new UnsupportedModelVersionError({ version: model.specificationVersion, provider: model.provider, modelId: model.modelId });
		}
		if (typeof model.doStream !== 'function') throw new UnsupportedFunctionalityError({
			functionality: 'streaming ' + operation, message: 'The selected model does not support streaming ' + operation + '.',
		});
	}
	const explicit = !selected && transcription && isTranscriptionFile(settings.audio) ? settings.audio : undefined;
	const blob = !resource && !target && isWebBlob(settings.audio) ? settings.audio : undefined;
	if (streamFile && !explicit && transcription?.transcriptionFile && typeof settings.model === 'string') settings.model = audioModel(settings.model, 'transcription');
	if (blob && !streamFile && typeof settings.model === 'string' && transcription?.transcriptionFile) settings.model = audioModel(settings.model, 'blob') ?? settings.model;
	const finiteBytes = !!selected || isUint8Array(settings.audio) || isArrayBuffer(settings.audio);
	const unnamedBytes = !streamFile && (resource || (explicit ? explicit.filename === undefined && isUint8Array(explicit.data) : finiteBytes));
	const makeFile = transcription && !target && (typeof settings.model !== 'string' || explicit || streamFile || unnamedBytes)
		? recordingUpload(transcription, settings.model, streamFile, unnamedBytes) : undefined;
	if (explicit && (resource || target)) throw new ValidationError('A transcription file supplies its own encoded input. Remove inputAudioFormat or .loadsAudio.');
	if (streamFile && !explicit && !resource && !blob && !finiteBytes) throw new ValidationError('Transcriber.asStream requires inputAudioFormat for live input or an encoded recording.');
	if (streamFile && !makeFile) throw new ValidationError('File delivery requires an AI SDK and transcription adapter with native recording upload support. Supply inputAudioFormat for live audio.');
	const file = selected ? await selectedAudio(selected, target, sourceFormat, resource, maxPreparedAudioBytes, signal) : undefined;
	if (file) {
		settings.audio = file.bytes;
		if (file.target) settings.inputAudioFormat = target = file.target;
	}
	const original = explicit?.data ?? settings.audio;
	const liveInput = isWebStream(original) ? target && original : isAsyncIterable(original) ? original : undefined;
	const chunks = !resource && liveInput ? audioChunks(liveInput, explicit ? 'upload' : 'raw') : undefined;
	const claim = chunks?.claim ?? (!resource && isWebStream(original) ? inputClaim(original) : undefined);
	const source = chunks?.stream ?? original;
	let preparedClose: CloseAudio | undefined;
	let closing: Promise<void> | undefined;
	let stopOutput: AbortController | undefined;
	function close(...reasons: [reason?: unknown]) {
		signal?.removeEventListener('abort', abort);
		if (reasons.length) stopOutput?.abort(reasons[0]);
		return closing ??= Promise.all([preparedClose?.(...reasons), chunks?.close(...reasons)]).then(() => undefined);
	}
	function abort() { void close(signal?.reason).catch(() => { /* The caller keeps its abort reason. */ }); }
	try {
		let mediaType: string | undefined;
		const blobFile = blob && makeFile ? await describeBlob(blob, makeFile, sourceFormat !== undefined && !streamFile, signal) : undefined;
		if (explicit) {
			if (makeFile) settings.audio = makeFile(source as Blob | Uint8Array | ReadableStream<Uint8Array>, explicit);
			else if (explicit.filename === undefined && isUint8Array(explicit.data) && typeof explicit.mediaType === 'string'
				&& detectMediaType({ data: explicit.data, topLevelType: 'audio' }) === explicit.mediaType) settings.audio = explicit.data;
			else throw new ValidationError('This recording requires an AI SDK and transcription adapter with native recording upload support to preserve its input and metadata.');
		} else if (blobFile) settings.audio = blobFile;
		else if (resource) {
			if (isPcmSamples(source) && !sourceFormat) throw new ValidationError('Headerless sample arrays require sourceFormat.sampleRate and sourceFormat.channels.');
			const { openAudio } = await import('#prepared-audio');
			const owned = await openAudio(source as AudioSource, { inputAudioFormat: target, fileAudioTarget, mediaSettings, sourceFormat, maxPreparedAudioBytes,
				abortSignal: signal, supplied: prepared.supplied, mediaType: file?.type } as PrepareAudioSettings);
			preparedClose = owned.close;
			settings.audio = owned.audio;
			if ('format' in owned.format) mediaType = preparedAudioTypes[owned.format.format];
		} else {
			const supplied = await prepareSuppliedAudio(source, target, streamFile ? undefined : sourceFormat, signal, maxPreparedAudioBytes, file?.type, claim);
			preparedClose = supplied.close;
			settings.audio = supplied.audio;
			mediaType = supplied.mediaType;
		}
		signal?.throwIfAborted();
		if (target) settings.audio = rawStream(settings.audio);
		else if (makeFile && mediaType && isUint8Array(settings.audio)) settings.audio = makeFile(settings.audio, { mediaType: resource ? mediaType : recordingMediaType(mediaType, file?.type) });
		else if (streamFile && !isTranscriptionFile(settings.audio)) throw new ValidationError('Supply a transcription file with its MIME type or describe live audio with inputAudioFormat.');
		else if (resource || mediaType) {
			const bytes = isArrayBuffer(settings.audio) ? new Uint8Array(settings.audio) : settings.audio as Uint8Array;
			const detected = audioMediaType(detectMediaType({ data: bytes, topLevelType: 'audio' }) ?? 'audio/wav');
			if (!mediaType || detected !== audioMediaType(mediaType)) throw new ValidationError('The AI SDK cannot accurately label this supplied audio container. Use .loadsAudio with a recognizable fileAudioTarget such as WAV or FLAC.');
		}
		const owned = preparedClose || chunks ? close : undefined;
		if (owned) {
			signal?.addEventListener('abort', abort, { once: true });
			if (live && typeof AbortSignal.any === 'function') {
				stopOutput = new AbortController();
				settings.abortSignal = signal ? AbortSignal.any([signal, stopOutput.signal]) : stopOutput.signal;
			}
		}
		(chunks?.check ?? claim?.check)?.();
		const outputClaim = target && settings.audio !== original && isWebStream(settings.audio) ? inputClaim(settings.audio) : undefined;
		const result = dispatch(settings, () => {
			if (target) claim?.accept();
			outputClaim?.accept();
		}, owned);
		// Native encoded uploads take the reader synchronously, after checking file capability.
		if (explicit && isWebStream(source) && source.locked) claim?.accept();
		const output = await result;
		if (!live) {
			if (chunks?.failure) throw chunks.failure.error;
			await owned?.().catch(() => { /* A cleanup failure cannot replace the provider's successful result. */ });
			signal?.throwIfAborted();
		}
		return output;
	} catch (error) {
		void close(error).catch(() => { /* Preserve the provider or preparation failure. */ });
		throw error;
	}
}
