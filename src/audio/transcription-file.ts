import * as sdk from 'ai';
import { detectMediaType, isUint8Array } from '@ai-sdk/provider-utils';
import type { TranscriptionFile } from '../audio.js';
import { ValidationError } from '../errors.js';
import { isAsyncIterable, isWebBlob, isWebStream, readBlob } from '../runtime/web-input.js';
import { audioContainer, audioMediaType, audioPrefixBytes } from './source-evidence.js';

export function isTranscriptionFile(value: unknown): value is TranscriptionFile {
	return typeof value === 'object' && value !== null && 'type' in value && value.type === 'file' && 'data' in value
		&& (isWebBlob(value.data) || isUint8Array(value.data) || isWebStream(value.data) || isAsyncIterable(value.data));
}

type MakeFile = (data: Blob | Uint8Array | ReadableStream<Uint8Array>, options: { mediaType: string; filename?: string }) => TranscriptionFile;
export interface RecordingSdk { transcriptionFile?: MakeFile }
export const recordingSdk = sdk as typeof sdk & RecordingSdk;

// Resolve an ID once when Casai needs its actual capability before touching the input.
export function audioModel(id: string, operation: 'transcription' | 'translation' | 'blob') {
	const provider = globalThis.AI_SDK_DEFAULT_PROVIDER ?? sdk.gateway;
	if (operation === 'blob' && (!('specificationVersion' in provider) || provider.specificationVersion !== 'v4')) return id;
	if (operation !== 'translation') return provider.transcriptionModel?.(id);
	const resolve = Reflect.get(provider, 'speechTranslationModel') as ((id: string) => unknown) | undefined;
	return resolve?.call(provider, id);
}

/** Published SDKs can still execute ordinary recording and live audio calls. */
export function recordingUpload({ transcriptionFile: create }: RecordingSdk, model: unknown, stream: boolean, unnamedBytes: boolean): MakeFile | undefined {
	const method = stream ? 'doStreamFromFile' : 'doGenerateFromFile';
	if (typeof create === 'function' && (unnamedBytes || (typeof model === 'object' && model !== null && typeof Reflect.get(model, method) === 'function') || typeof model === 'string')) {
		return create;
	}
	return undefined;
}

/** ID3 can prefix more than one encoding. Its length locates the first frame beyond a Blob's inspected prefix. */
export async function taggedAudioType(bytes: Uint8Array, blob?: Blob, signal?: AbortSignal, declared?: string): Promise<string | undefined> {
	let detected = detectMediaType({ data: bytes, topLevelType: 'audio' });
	if (!detected && blob && bytes.length < blob.size) {
		const frame = 10 + bytes.subarray(6, 10).reduce((size, byte) => size * 128 + byte, 0);
		if (frame < blob.size && frame + 16 > bytes.length) {
			const signature = new Uint8Array(await readBlob(blob.slice(frame, frame + 16), signal));
			detected = detectMediaType({ data: signature, topLevelType: 'audio' });
		}
	}
	if (detected && declared && detected !== declared) throw new ValidationError('The declared audio MIME conflicts with the audio following the ID3 tag.');
	return detected ?? declared;
}

/** Parameters describe the forwarded recording only when the detected and declared formats agree. */
export function recordingMediaType(mediaType: string, label = ''): string {
	const parameters = label.indexOf(';');
	return parameters >= 0 && mediaType === audioMediaType(label) ? mediaType + label.slice(parameters) : mediaType;
}

/** Ordinary Blob inputs use the same bounded header evidence as byte input. Explicit descriptions are authoritative. */
export async function describeBlob(blob: Blob, create: MakeFile, hasPcmLayout: boolean, signal?: AbortSignal): Promise<TranscriptionFile | undefined> {
	const bytes = new Uint8Array(await readBlob(blob.slice(0, audioPrefixBytes), signal));
	signal?.throwIfAborted();
	const label = audioMediaType(blob.type);
	const container = audioContainer(bytes, label);
	const declared = label?.startsWith('audio/') || label?.startsWith('video/') ? label : undefined;
	const mediaType = container === 'ID3' ? await taggedAudioType(bytes, blob, signal, declared)
		: container === 'ftyp' ? declared : container ?? declared ?? detectMediaType({ data: bytes, topLevelType: 'audio' });
	if (hasPcmLayout && !container && (mediaType == null || mediaType === 'audio/pcm')) return undefined;
	if (!mediaType?.includes('/') || mediaType === 'audio/pcm') {
		throw new ValidationError('Supply the encoded recording MIME using a transcription file, or describe raw samples with inputAudioFormat.');
	}
	return create(blob, { mediaType: recordingMediaType(mediaType, blob.type) });
}
