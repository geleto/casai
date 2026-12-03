import { isRecord, isUint8Array } from '@ai-sdk/provider-utils';
import type { GeneratedFile } from 'ai';
import { type ConfigError, ValidationError } from '../errors.js';
import type { FilePayload } from '../types/result.js';
import { isWebBlob, readBlob } from './web-input.js';

/** Check the public shape without invoking either of a generated file's lazy getters. */
export function isFilePayload(value: unknown): value is FilePayload | GeneratedFile {
	return isRecord(value) && 'mediaType' in value && 'base64' in value;
}

export function fileBase64(file: FilePayload | GeneratedFile): string {
	const data = file.base64;
	if (typeof data !== 'string') throw new ValidationError('A file payload requires base64 text.');
	return data;
}

export function fileData(file: FilePayload | GeneratedFile): Uint8Array | string {
	const bytes = 'uint8Array' in file ? file.uint8Array : undefined;
	return isUint8Array(bytes) ? bytes : fileBase64(file);
}

function mapChanged(values: unknown[], replace: (value: unknown) => unknown): unknown[] {
	let copy: unknown[] | undefined;
	values.forEach((value, index) => {
		const next = replace(value);
		if (next !== value) (copy ??= values.slice())[index] = next;
	});
	return copy ?? values;
}

/** Build a native envelope for synchronous validation. Only invocation reads fill its selected data slots. */
export function attachmentInput(input: unknown, shape: 'messages' | 'parts', ErrorClass: typeof ConfigError | typeof ValidationError = ValidationError) {
	const reads: ((signal?: AbortSignal) => Promise<void>)[] = [];
	function file(part: unknown) {
		if (!isRecord(part) || part.type !== 'file' || !isRecord(part.data) || part.data.type !== 'data') return part;
		const selected = part.data.data;
		const blob = isWebBlob(selected);
		if (!blob && !isFilePayload(selected)) return part;
		const mediaType = part.mediaType === undefined ? blob ? selected.type : selected.mediaType : part.mediaType;
		if (typeof mediaType !== 'string' || !mediaType.trim()) throw new ErrorClass('An inline file attachment requires a mediaType.');
		const filename = part.filename === undefined && blob && 'name' in selected && selected.name ? selected.name : part.filename;
		const data = { ...part.data, data: '' as string | ArrayBuffer };
		reads.push(async signal => {
			signal?.throwIfAborted();
			data.data = blob ? await readBlob(selected, signal) : fileBase64(selected);
		});
		return { ...part, data, mediaType, ...(filename === undefined ? {} : { filename }) };
	}
	function message(item: unknown) {
		if (!isRecord(item) || !Array.isArray(item.content)) return item;
		const content = mapChanged(item.content, part => {
			if ((item.role === 'assistant' || item.role === 'tool') && isRecord(part) && part.type === 'tool-result'
				&& isRecord(part.output) && part.output.type === 'content' && Array.isArray(part.output.value)) {
				const value = mapChanged(part.output.value, file);
				return value === part.output.value ? part : { ...part, output: { ...part.output, value } };
			}
			return item.role === 'user' || item.role === 'assistant' ? file(part) : part;
		});
		return content === item.content ? item : { ...item, content };
	}
	const value = Array.isArray(input) ? mapChanged(input, shape === 'parts' ? file : message) : shape === 'messages' ? message(input) : input;
	return { value, async read(signal?: AbortSignal) {
		signal?.throwIfAborted();
		for (const read of reads) await read(signal);
		signal?.throwIfAborted();
		return value;
	} };
}
