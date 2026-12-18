import { convertBase64ToUint8Array } from '@ai-sdk/provider-utils';
import { ValidationError } from '../errors.js';
import { monoPcm16, concatAudio } from './pcm-operations.js';
import { createStreamResampler, resamplePcm16Range } from './pcm-resample.js';
import type { PcmFormat } from './pcm.js';
import { pcmFrameSize, resampledFrameCount } from './pcm-format.js';
import { createPcmFrames } from './pcm-frames.js';

/** Keep partial source frames and interpolation lookahead inside the stream's worker. */
export function createPcmStreamConverter() {
	const downsample = createStreamResampler();
	const aligned = createPcmFrames();
	let lookahead: Uint8Array = new Uint8Array(0);
	let frames = 0, emitted = 0;
	let quartet = '';
	return (input: Uint8Array | string | undefined, ratio: number, format?: PcmFormat, moreBase64 = false): Uint8Array => {
		if (typeof input === 'string' && (moreBase64 || quartet)) {
			const text = quartet + input.replace(/[\t\n\f\r ]/g, '');
			// Keep the final (possibly padded) quartet until the producer chunk ends.
			const end = moreBase64 ? Math.max(0, Math.floor((text.length - 1) / 4) * 4) : text.length;
			quartet = text.slice(end);
			input = text.slice(0, end);
			if (quartet && input.endsWith('=')) throw new ValidationError('Invalid base64 padding in an audio chunk.');
		}
		let bytes = typeof input === 'string' ? convertBase64ToUint8Array(input) : input;
		if (format) {
			const stride = pcmFrameSize(format);
			const block = aligned(bytes, stride).next().value;
			if (Array.isArray(block)) {
				const [first, body] = block;
				bytes = new Uint8Array(2 + body.length / stride * 2);
				monoPcm16(first, format, bytes.subarray(0, 2));
				monoPcm16(body, format, bytes.subarray(2));
			} else if (bytes) bytes = block ? monoPcm16(block, format) : new Uint8Array(0);
		}
		if (ratio === 1) return bytes ?? new Uint8Array(0);
		if (Number.isInteger(ratio)) return downsample(bytes, ratio);
		// Fractional interpolation needs one sample past the last position. At EOF repeat the last sample.
		const start = Math.min(frames, Math.floor(emitted * ratio));
		const previousFrames = frames;
		frames += (bytes?.length ?? 0) / 2;
		const finalCount = resampledFrameCount(frames, ratio);
		const end = bytes ? Math.max(emitted, Math.min(finalCount, Math.ceil((frames - 1) / ratio))) : finalCount;
		const result = new Uint8Array((end - emitted) * 2);
		// Only positions to the left of the new block need retained samples. Their right neighbor is at most its first sample.
		const boundary = bytes ? Math.max(emitted, Math.min(end, Math.ceil(previousFrames / ratio))) : end;
		if (boundary > emitted) {
			const bridge = bytes?.length ? concatAudio([lookahead, bytes.subarray(0, 2)]) : lookahead;
			resamplePcm16Range(bridge, ratio, emitted, boundary - emitted, start, frames, result);
		}
		if (bytes && end > boundary) resamplePcm16Range(bytes, ratio, boundary, end - boundary, previousFrames, frames, result.subarray((boundary - emitted) * 2));
		emitted = end;
		if (bytes) {
			const next = Math.floor(end * ratio);
			lookahead = next < previousFrames ? concatAudio([lookahead.subarray((next - start) * 2), bytes]) : bytes.slice((next - previousFrames) * 2);
		}
		return result;
	};
}
