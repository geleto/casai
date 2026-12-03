import { sourceMode } from '../config/modifiers.js';
import type { PromptType } from '../types/prompt.js';
import type { FilePayload } from '../types/result.js';
import type { OptionalUndefined } from '../types/utils.js';
import type { ConfigForMode } from '../types/factory-config.js';
import type { CanOmitComponentInput } from '../types/component-input.js';
import type { CallableComponent, SourceArguments, SourceSettings, SourceComponentConfig, BaseRunSettings, Configured } from '../types/component.js';
import { generateImage, type GeneratedFile } from 'ai';
import { fileData, isFilePayload } from '../runtime/attachments.js';
import { isWebBlob, isWebURL, readBlob } from '../runtime/web-input.js';
import { concatAudio } from '../audio.js';
import { detectMediaType, isArrayBuffer, isFullMediaType, isUint8Array, type DataContent } from '@ai-sdk/provider-utils';
import { createComponentFactory, textModifiers, textModes } from './component-factory.js';
import { createComponentRuntime, sdkRequest } from '../runtime/component-call.js';
import type { RuntimeComponentConfig, PreparedComponentCall } from '../runtime/component-call.js';
import type { ToolInvocation } from '../types/execution.js';
import type { Fields } from '../types/utils.js';
import { isPlainObject } from '../schema.js';
import { ValidationError } from '../errors.js';

type SelectedImage = URL | Blob | FilePayload | GeneratedFile;
type ImageInput = DataContent | SelectedImage;
type NativeSettings = Parameters<typeof generateImage>[0];
type ImagePrompt = Omit<Exclude<NativeSettings['prompt'], string>, 'images' | 'mask'> & { images: readonly ImageInput[]; mask?: ImageInput };
type Settings = Omit<NativeSettings, '_internal' | 'prompt'> & { prompt: string | ImagePrompt } & Partial<Pick<ImagePrompt, 'images' | 'mask'>>;
export const definition = {
	name: 'ImageGenerator', defaultMode: 'text', main: 'prompt', structured: 'image', modifiers: textModifiers, toolModes: textModes, required: ['model'],
} as const satisfies import('./component-factory.js').ComponentDefinition<Settings>;

type ToolResult = FilePayload[];
type WithImages = Required<Pick<ImagePrompt, 'images'>>;
export type PreparedImageInput<T> = Settings['prompt'] | (Configured<T, 'images'> extends true ? null | undefined : never);
type HasSource<P extends PromptType, T> = P extends 'text' ? true extends Configured<T, 'prompt'> | Configured<T, 'images'> ? true : false : Configured<T, 'prompt'>;
type MaskCountArguments = OptionalUndefined<[mask?: Settings['mask'], n?: number] | [n?: number]>;
type MediaArguments = [images?: Settings['images'], ...MaskCountArguments] | MaskCountArguments;
type ImageOnlyArguments = [text: undefined, images: NonNullable<Settings['images']>, ...MaskCountArguments]
	| [images: NonNullable<Settings['images']>, ...MaskCountArguments];
type Arguments<P extends PromptType, T> = SourceArguments<'ImageGenerator', P, T, MediaArguments, HasSource<P, T>>
	| (P extends 'text' ? CanOmitComponentInput<T> extends true ? HasSource<P, T> extends false ? ImageOnlyArguments : never : never : never);
type RunSettings<P extends PromptType, T> = BaseRunSettings<'ImageGenerator', T,
	SourceSettings<'ImageGenerator', P, T, HasSource<P, T>> | (P extends 'text' ? HasSource<P, T> extends false ? { prompt?: undefined; images: NonNullable<Settings['images']> } : never : never)>;
export interface Calls<P extends PromptType, T> { arguments: Arguments<P, T>; settings: RunSettings<P, T> }

/** Invocation fields override the resolved source; replacing images drops the previous mask. */
function imageInput({ settings: { prompt: input }, supplied }: PreparedComponentCall, config: RuntimeComponentConfig): Settings['prompt'] {
	const prompt = isPlainObject(input) ? input as ImagePrompt : undefined;
	if (prompt && supplied.images === undefined && supplied.mask === undefined) {
		if (!Array.isArray(prompt.images)) throw new ValidationError('An image prompt requires an images array.');
		return prompt;
	}
	const bundle = prompt ?? (isPlainObject(config.prompt) ? config.prompt as ImagePrompt : undefined);
	const text = prompt ? prompt.text : (input as string | null | undefined) ?? undefined;
	const images = supplied.images ?? bundle?.images ?? config.images;
	const mask = supplied.mask ?? (supplied.images === undefined ? bundle ? bundle.mask : config.mask : undefined);
	if (images !== undefined && !Array.isArray(images)) throw new ValidationError('Image generation images must be an array.');
	if (Array.isArray(images) && images.length) return { ...(text === undefined ? {} : { text }), images: images as NonNullable<ImagePrompt['images']>, ...(mask === undefined ? {} : { mask: mask as NonNullable<ImagePrompt['mask']> }) };
	if (mask !== undefined) throw new ValidationError('An image mask requires images.');
	if (text === undefined) throw new ValidationError('Image generation without images requires prompt text.');
	return text;
}

function isSelectedImage(input: unknown): input is SelectedImage {
	return isWebURL(input) || isWebBlob(input) || isFilePayload(input);
}

async function imageData(input: SelectedImage, signal?: AbortSignal): Promise<DataContent> {
	signal?.throwIfAborted();
	if (isWebURL(input)) {
		if (input.protocol !== 'http:' && input.protocol !== 'https:') throw new ValidationError('Image URLs require HTTP(S). Supply a File, Blob or inline data for other protocols.');
		return input.href;
	}
	const blob = isWebBlob(input);
	const type: unknown = blob ? input.type : input.mediaType;
	const label = typeof type === 'string' ? type.split(';', 1)[0].trim().toLowerCase() : '';
	const mediaType = label.startsWith('image/') && isFullMediaType(label) ? label : undefined;
	const bytes = blob ? new Uint8Array(await readBlob(input, signal)) : fileData(input);
	if (typeof bytes === 'string') return mediaType ? `data:${mediaType};base64,${bytes}` : bytes;
	if (!mediaType || mediaType === (detectMediaType({ data: bytes, topLevelType: 'image' }) ?? 'image/png')) return bytes;
	return `data:${mediaType};base64,${await concatAudio([bytes], signal, { base64: true })}`;
}

export interface Types<P extends PromptType, T, A extends boolean> {
	definition: typeof definition;
	settings: Settings;
	templateInput: Settings['prompt'];
	config: SourceComponentConfig<'ImageGenerator', P, unknown, Settings>
		| (P extends 'function' ? SourceComponentConfig<'ImageGenerator', P, unknown, Settings, WithImages> & WithImages : never);
	component: CallableComponent<'ImageGenerator', P, T, A, { [M in P]: Calls<M, ConfigForMode<T, M, P>> }, true>;
	result: import('ai').GenerateImageResult;
	toolResult: ToolResult;
	toolInput: PreparedImageInput<T>;
}

function createImageGenerator(config: RuntimeComponentConfig) {
	const runtime = createComponentRuntime(config, definition);
	async function invoke(raw: Fields, tool?: ToolInvocation) {
		const prepared = await runtime.prepare(raw, tool);
		const settings = sdkRequest(prepared, ['images', 'mask']);
		const prompt = imageInput(prepared, config);
		const signal = prepared.context._toolOptions.abortSignal;
		settings.prompt = prompt;
		if (typeof prompt !== 'string' && Array.isArray(prompt.images)) {
			let images: ImageInput[] | undefined;
			for (const [index, image] of prompt.images.entries()) {
				if (isSelectedImage(image)) (images ??= prompt.images.slice())[index] = await imageData(image, signal);
			}
			const mask = isSelectedImage(prompt.mask) ? await imageData(prompt.mask, signal) : prompt.mask;
			if (images || mask !== prompt.mask) settings.prompt = { ...prompt, images: images ?? prompt.images, ...(mask === undefined ? {} : { mask }) };
		}
		signal?.throwIfAborted();
		const result = await generateImage(settings as NativeSettings);
		return tool ? result.images.map(({ mediaType, base64 }) => ({ mediaType, base64 })) : result;
	}
	return runtime.callable(invoke, args => {
		const call = runtime.arguments(args, {
			literal: first => first === undefined || typeof first === 'string' || isPlainObject(first) && ('images' in first || !isFilePayload(first)),
			objectSource: config[sourceMode] === 'async-template',
		});
		call.take('images', Array.isArray);
		call.take('mask', value => typeof value === 'string' || isUint8Array(value) || isArrayBuffer(value) || isSelectedImage(value));
		call.take('n', value => typeof value === 'number');
		return call.done();
	}, ({ output }) => ({ type: 'content', value: (output as ToolResult).map(file => ({ type: 'file', data: { type: 'data', data: file.base64 }, mediaType: file.mediaType })) }));
}

type Factory = import('./component-factory.js').SourceFactory<'ImageGenerator'>;
export const ImageGenerator = createComponentFactory(definition, createImageGenerator) as Factory;
