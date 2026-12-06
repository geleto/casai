import type { PromptType } from '../types/prompt.js';
import type { StandardComponent } from '../types/component.js';
import { embed, embedMany } from 'ai';
import { createComponentFactory, textModifiers } from './component-factory.js';
import { createComponentRuntime, sdkRequest } from '../runtime/component-call.js';
import type { RuntimeComponentConfig } from '../runtime/component-call.js';
import type { Fields } from '../types/utils.js';
import type { RuntimeContextFromConfig } from '../types/config.js';
import { ValidationError } from '../errors.js';

export type Settings<Runtime extends Record<string, unknown> = Record<string, unknown>> = Omit<Parameters<typeof embedMany<Runtime>>[0], '_internal' | 'values'> & { input: string | readonly string[] };
export const definition = {
	name: 'Embedder', defaultMode: 'text', main: 'input', modifiers: textModifiers, toolModes: [], required: ['model'],
} as const satisfies import('./component-factory.js').ComponentDefinition<Settings>;

export interface Types<P extends PromptType, T, A extends boolean, Input> {
	definition: typeof definition;
	settings: Settings<RuntimeContextFromConfig<T>>;
	component: StandardComponent<'Embedder', P, T, A>;
	result: Input extends string ? import('ai').EmbedResult : Input extends readonly string[] ? import('ai').EmbedManyResult : import('ai').EmbedResult | import('ai').EmbedManyResult;
	toolResult: never;
}

function createEmbedder(config: RuntimeComponentConfig) {
	const runtime = createComponentRuntime(config, definition);
	async function invoke(raw: Fields) {
		const request = sdkRequest(await runtime.prepare(raw));
		if (request.input == null) throw new ValidationError('Embedder requires input.');
		const { input, ...settings } = request as Settings;
		if (typeof input !== 'string') {
			const values = Array.isArray(input) ? Array.from<unknown>(input) : undefined;
			if (!values?.every(value => typeof value === 'string')) throw new ValidationError('Embedder input must be text or an array of strings.');
			return embedMany({ ...settings, values });
		}
		return embed({ ...settings, value: input });
	}
	return runtime.callable(invoke, args => runtime.arguments(args).done());
}

type Factory = import('./component-factory.js').SourceFactory<'Embedder'>;
export const Embedder = createComponentFactory(definition, createEmbedder) as Factory;
