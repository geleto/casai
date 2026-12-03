import type { inputClaim } from '../runtime/live-input.js';
import { ValidationError } from '../errors.js';
import { isAudioBufferSource, isWebBlob, isWebStream, isWebURL, readBlob } from '../runtime/web-input.js';
import { convertBase64ToUint8Array, isArrayBuffer, isUint8Array } from '@ai-sdk/provider-utils';
import type { AudioFormat } from '../audio.js';
import { asMonoPcm16, isPcmSamples, preparePcmStream, readWav as readWavInWorker, resamplePcm16, sampleFormat, writeWav, type PcmFormat, type PcmSourceFormat } from './pcm.js';
import { runPcm } from './pcm-pool.js';
import { readWav } from './pcm-operations.js';
import { copyAudioPlanes } from './buffer-copy.js';
import { pcmFrameSize } from './pcm-format.js';
import { checkPcmOutput, defaultPreparedAudioBytes, pcmRate } from './preparation.js';
import { audioContainer, audioMediaType, audioPrefixBytes, checkAudioCodecs, checkMimeLayout, encodedAudioType } from './source-evidence.js';
import { taggedAudioType } from './transcription-file.js';

/** Reuse inspected bytes and read an immutable Blob's remaining ranges only as the live consumer asks. */
export function streamAudioBytes(bytes: Uint8Array, file?: Blob, signal?: AbortSignal): ReadableStream<Uint8Array> {
	const size = file?.size ?? bytes.byteLength;
	let offset = 0;
	return new ReadableStream({
		async pull(controller) {
			if (offset === size) { controller.close(); return; }
			// 200 ms of 24 kHz mono PCM16. A native Blob stream can yield a multi-megabyte part in one read.
			const end = Math.min(offset + 9600, offset < bytes.length ? bytes.length : size);
			const chunk = file && offset >= bytes.length ? new Uint8Array(await readBlob(file.slice(offset, end), signal)) : bytes.subarray(offset, end);
			if (chunk.byteLength !== end - offset) throw new ValidationError('The audio Blob ended before its declared size.');
			offset = end;
			controller.enqueue(chunk);
		},
	}, { highWaterMark: 0 });
}

/** Prepare only supplied media. URLs and native file inputs keep the SDK's own download rules. */
export async function prepareSuppliedAudio(audio: unknown, target?: AudioFormat, source?: PcmSourceFormat, signal?: AbortSignal, limit = defaultPreparedAudioBytes, declaredType?: string, claim?: ReturnType<typeof inputClaim>): Promise<{ audio: unknown; mediaType?: string | undefined; close?: (reason?: unknown) => Promise<void> }> {
	let format: PcmFormat | undefined;
	if (isAudioBufferSource(audio)) {
		const recording = audio;
		format = { encoding: 'pcm_f32le', channels: recording.numberOfChannels, sampleRate: recording.sampleRate };
		checkPcmOutput(recording.length * pcmFrameSize(format), format, target, limit);
		if (!target) {
			const layout = format;
			const wav = await runPcm('writeWav', async copy => [await copyAudioPlanes(recording, copy), layout], signal);
			return { audio: wav, mediaType: 'audio/wav' };
		}
		const layout = format;
		const mono = await runPcm('monoPcm16', async copy => [await copyAudioPlanes(recording, copy), layout], signal);
		return { audio: await resamplePcm16(mono, layout.sampleRate, pcmRate(target), signal, true) };
	} else if (isPcmSamples(audio)) {
		if (!source) throw new ValidationError('Headerless sample arrays require sourceFormat.sampleRate and sourceFormat.channels.');
		format = sampleFormat(source, audio);
		audio = new Uint8Array(audio.buffer, audio.byteOffset, audio.byteLength);
	}
	const file = isWebBlob(audio) ? audio : undefined;
	const inspectBudget = file && !target && source && !encodedAudioType(audioMediaType(file.type)) && 44 + file.size + (file.size & 1) > limit;
	if (file) audio = await readBlob(target || inspectBudget ? file.slice(0, audioPrefixBytes) : file, signal);
	signal?.throwIfAborted();
	const base64WithLayout = !target && typeof audio === 'string' && source !== undefined;
	if (!target && typeof audio === 'string') {
		// The SDK needs these bytes anyway. Give it the same decoded recording that we inspect.
		try { audio = convertBase64ToUint8Array(audio); }
		catch { return { audio }; } // Native transcription reports its own invalid-base64 error and telemetry.
		source = undefined;
	}
	if (!target && isWebURL(audio)) return { audio: audio instanceof URL ? audio : new URL((audio as URL).href) };
	if (isWebStream(audio) && source) {
		if (!target) throw new ValidationError('A headerless PCM stream requires inputAudioFormat.');
		format = sampleFormat(source, audio);
		return preparePcmStream(audio as ReadableStream<Uint8Array | string>, format.sampleRate, pcmRate(target), format, signal, claim);
	}
	let bytes: Uint8Array;
	if (isUint8Array(audio)) bytes = new Uint8Array(audio.buffer, audio.byteOffset, audio.byteLength);
	else if (isArrayBuffer(audio)) bytes = new Uint8Array(audio);
	else {
		if (source) throw new ValidationError('A direct sourceFormat requires supplied PCM samples.');
		return { audio };
	}
	const completeBytes = async () => file && file.size > bytes.length ? new Uint8Array(await readBlob(file, signal)) : bytes;
	let mediaType: string | undefined;
	if (!format) {
		const type = file?.type ?? declaredType;
		const declared = audioMediaType(type);
		const container = audioContainer(bytes, declared);
		const targetType = audioMediaType(target?.type);
		if (!container && type && declared === 'audio/pcm') {
			const layout = !source && target ? checkMimeLayout(target.type, target.rate, 1) : undefined;
			checkMimeLayout(type, source?.sampleRate ?? layout?.rate, source?.channels ?? layout?.channels);
		}
		mediaType = container === 'ID3' ? await taggedAudioType(bytes, file, signal, declared)
			: container === 'ftyp' ? declared : container ?? declared;
		const companded = targetType === 'audio/pcmu' || targetType === 'audio/pcma';
		if (target && targetType === mediaType && (mediaType?.startsWith('audio/') || mediaType?.startsWith('video/'))
			&& mediaType !== 'audio/pcm' && !(companded && container)) {
			if (type && declared === mediaType) {
				const layout = checkMimeLayout(target.type, target.rate, companded ? 1 : undefined);
				checkMimeLayout(type, layout.rate, layout.channels);
				checkAudioCodecs(target.type, type);
			}
			return { audio: file ? streamAudioBytes(bytes, file, signal) : bytes };
		}
		if (container === 'audio/wav' && (!target || targetType === 'audio/pcm')) {
			if (file && target && bytes.length < file.size) {
				let size;
				try { size = readWav(bytes, 16, file.size); }
				catch { /* The complete file remains authoritative for malformed or unsupported headers. */ }
				if (size) checkPcmOutput(size.byteLength, size.format, target, limit);
			}
			bytes = await completeBytes();
			if (!target) return { audio: bytes, mediaType: 'audio/wav' };
			signal?.throwIfAborted();
			// A Blob read owns these bytes. Keep caller-owned mutable views on the existing worker path.
			({ audio: bytes, format } = (file && readWav(bytes, 16)) ?? await readWavInWorker(bytes, signal));
		} else if (container || encodedAudioType(mediaType)) {
			if (target) throw new ValidationError(container
				? 'The recording does not match inputAudioFormat. Use its accepted format for direct input or use .loadsAudio to decode it.'
				: 'The declared Blob MIME type is incompatible with raw model input. Supply correctly labeled raw audio or use .loadsAudio to decode an encoded recording.');
			if (!mediaType) throw new ValidationError('The AI SDK cannot accurately label this supplied audio container. Use .loadsAudio.');
			return { audio: await completeBytes(), mediaType };
		} else if (source) {
			format = sampleFormat(source, audio);
			if (file && target) {
				checkPcmOutput(file.size, format, target, limit);
				if (file.size % pcmFrameSize(format)) throw new ValidationError('PCM ends with an incomplete audio frame.');
				return preparePcmStream(streamAudioBytes(bytes, file, signal), format.sampleRate, pcmRate(target), format, signal);
			}
		} else {
			if (base64WithLayout) {
				throw new ValidationError('Cannot identify the base64 recording. For headerless PCM, pass decoded bytes with sourceFormat.');
			}
			if (target && mediaType && audioMediaType(target.type) !== mediaType) throw new ValidationError('The supplied audio MIME type does not match inputAudioFormat.');
			return { audio: file && target ? streamAudioBytes(bytes, file, signal) : bytes, mediaType };
		}
	}
	checkPcmOutput(inspectBudget ? file.size : bytes.byteLength, format, target, limit);
	if (!target) return { audio: await writeWav(bytes, format, signal), mediaType: 'audio/wav' };
	const rate = pcmRate(target);
	const mono = await asMonoPcm16(bytes, format, signal);
	return { audio: await resamplePcm16(mono, format.sampleRate, rate, signal, mono !== bytes) };
}
