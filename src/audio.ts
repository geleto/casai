import { runPcm } from './audio/pcm-pool.js';
import type { PcmFormat, PcmSamples, PcmSourceFormat } from './audio/pcm.js';
import type { ConfigValue } from './types/config.js';
import type { sourceMode, toolMode } from './config/modifiers.js';

/** Finite audio bytes. Buffer is a Uint8Array and needs no separate Node-only type. */
export type AudioBytes = Uint8Array | ArrayBuffer;
/** Readable channel planes from browser or imported Web Audio implementations. */
export interface AudioBufferSource {
	readonly length: number;
	readonly numberOfChannels: number;
	readonly sampleRate: number;
	getChannelData(channel: number): Float32Array;
}
export type AudioFilePayload = import('./types/result.js').FilePayload & { audioFormat?: AudioFormat };
export type SuppliedAudio<Planes extends AudioBufferSource = AudioBufferSource> = AudioBytes | Blob | Planes | PcmSamples | AudioFilePayload | import('ai').GeneratedFile;
/** One encoded recording with explicit upload metadata for a file-capable transcription adapter. */
export interface TranscriptionFile {
	type: 'file';
	data: Blob | Uint8Array | ReadableStream<Uint8Array> | AsyncIterable<Uint8Array>;
	mediaType: string;
	filename?: string;
}
export type RawAudio = SuppliedAudio | ReadableStream<Uint8Array | string> | AsyncIterable<Uint8Array | string>;
export interface PcmInputSettings {
	/** Byte budget for recording preparation and decoded PCM sent to an encoder. Defaults to 32 MiB. */
	maxPreparedAudioBytes?: number | undefined;
	/** Original layout of headerless PCM. Omit for WAV or Web Audio AudioBuffer. Numeric sample arrays supply their encoding. */
	sourceFormat?: PcmSourceFormat;
}
export type AudioFormat = NonNullable<Parameters<typeof import('ai').experimental_streamTranscribe>[0]['inputAudioFormat']>;
export type AudioCallFormat<P, T, Call> = Call extends unknown[] ? P extends 'text' | 'audio-resource'
	? true extends ConfigValue<T, typeof toolMode>
		? Call[0] extends string | URL | Exclude<SuppliedAudio<AudioBuffer>, AudioFilePayload> | AsyncIterable<unknown> | ReadableStream<unknown> | undefined ? Call[2] : Call[1]
		: Call[0] extends SuppliedAudio | TranscriptionFile ? Call[1] : Call[0] extends AudioFormat ? Call[0] : Call[1]
	: Call[0] extends string | ((...args: never[]) => unknown) | undefined ? Call[2] : Call[1] : undefined;
/** Enforce the missing metadata when the caller's source type is known. */
export type CheckPcmLayout<Input, Config, Layout = ConfigValue<Config, 'sourceFormat'>> =
	ConfigValue<Config, typeof sourceMode> extends 'async-script' | 'async-script-name' ? unknown
		: [Extract<Input, PcmSamples>] extends [never] ? CheckByteLayout<Input, Config, Layout>
		: [Layout] extends [PcmSourceFormat] ? CheckByteLayout<Input, Config, Layout> : 'Headerless samples require sourceFormat.sampleRate and sourceFormat.channels.';
type CheckByteLayout<Input, Config, Layout> = [Exclude<Layout, undefined>] extends [PcmFormat] ? unknown
			: [Extract<Input, ReadableStream | AsyncIterable<unknown>>] extends [never] ? unknown
				: ConfigValue<Config, typeof sourceMode> extends 'audio-resource' ? unknown
					: 'Headerless bytes require sourceFormat.encoding.';

type AudioParts = readonly (Uint8Array | string)[];

/** Only collection owns and can transfer its snapshots. Other callers keep their input storage. */
export function concatAudio(chunks: AudioParts, signal?: AbortSignal, options?: { base64?: false; owned?: boolean }): Promise<Uint8Array<ArrayBuffer>>;
export function concatAudio(chunks: AudioParts, signal: AbortSignal | undefined, options: { base64: true; owned?: boolean }): Promise<string>;
export async function concatAudio(chunks: AudioParts, signal?: AbortSignal, { base64 = false, owned = false }: { base64?: boolean; owned?: boolean } = {}) {
	signal?.throwIfAborted();
	if (!chunks.length) return base64 ? '' : new Uint8Array(0);
	const single = !signal && owned && !base64 && chunks.length === 1 ? chunks[0] : undefined;
	if (single instanceof Uint8Array && single.buffer instanceof ArrayBuffer && single.byteLength === single.buffer.byteLength) {
		return new Uint8Array(single.buffer);
	}
	return runPcm(base64 ? 'toBase64' : 'concatAudio', async (copy, transfer) => {
		const inputs: (Uint8Array | string)[] = [];
		for (const chunk of chunks) {
			if (owned && typeof chunk !== 'string' && chunk.buffer instanceof ArrayBuffer) {
				transfer.push(chunk.buffer);
				inputs.push(chunk);
			} else inputs.push(await copy(chunk));
		}
		return [inputs];
	}, signal);
}
