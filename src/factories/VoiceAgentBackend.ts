import type { PromptType } from '../types/prompt.js';
import type { ToolRegistryFromConfig } from '../types/config.js';
import type { ToolContexts } from '../types/tool-binding.js';
import type { ValidateToolsContext } from '../types/config-validation.js';
import { ValidationError } from '../errors.js';
import type { MergedConfig } from '../types/merge.js';
import type { CommonInputs, ComponentRun } from '../types/input.js';
import type { ConfigForMode } from '../types/factory-config.js';
import type { CallableComponent, SourceArguments, SourceSettings, BaseRunSettings, Configured } from '../types/component.js';
import { experimental_getRealtimeToolDefinitions, UnsupportedFunctionalityError } from 'ai';
import type { Experimental_RealtimeSessionConfig, Experimental_RealtimeModel } from 'ai';
import { createComponentFactory, textModifiers } from './component-factory.js';
import { createComponentRuntime, sdkRequest } from '../runtime/component-call.js';
import type { RuntimeComponentConfig } from '../runtime/component-call.js';
import type { Fields, UnionKeys } from '../types/utils.js';
import type { PreparedToolRegistry } from '../types/execution.js';
import { definedSettings, prepareRegistry, runSettings } from '../runtime/execution.js';

type SecretOptions = Parameters<NonNullable<Experimental_RealtimeModel['doCreateClientSecret']>>[0];
type Settings = Omit<Experimental_RealtimeSessionConfig, 'tools'> & Pick<SecretOptions, 'expiresAfterSeconds'> & { model: Experimental_RealtimeModel };
export const definition = {
	name: 'VoiceAgentBackend', defaultMode: 'text', main: 'instructions', modifiers: textModifiers, toolModes: [], required: ['model'], fixedSettings: ['model'],
} as const satisfies import('./component-factory.js').ComponentDefinition<Settings>;

export type VoiceSetupResult = Awaited<ReturnType<NonNullable<Experimental_RealtimeModel['doCreateClientSecret']>>>
	& { tools: NonNullable<Experimental_RealtimeSessionConfig['tools']> };
type HasSource<P extends PromptType, T> = P extends 'text' ? true : Configured<T, 'instructions'>;
export interface Calls<P extends PromptType, T> {
	arguments: SourceArguments<'VoiceAgentBackend', P, T, [], HasSource<P, T>>;
	settings: BaseRunSettings<'VoiceAgentBackend', T, SourceSettings<'VoiceAgentBackend', P, T, HasSource<P, T>>>;
}
type RunSettings<P extends PromptType, T> = CommonInputs<{ [M in P]: Calls<M, ConfigForMode<T, M, P>>['settings'] }>;
export interface VoiceMethods<P extends PromptType, T> {
	prepareSessionConfig: ComponentRun<T, Experimental_RealtimeSessionConfig, RunSettings<P, T>>;
	createWebRTCSession: ComponentRun<T, Awaited<ReturnType<NonNullable<Experimental_RealtimeModel['doCreateWebRTCSession']>>>, RunSettings<P, T> & { sdp: string }>;
	executeTool<Options extends object>(
		call: { toolCallId: string; toolName: keyof ToolRegistryFromConfig<T> & string; args: unknown },
		settings?: Options & { toolsContext?: Partial<ToolContexts<ToolRegistryFromConfig<T>>>; abortSignal?: AbortSignal }
			& (Exclude<UnionKeys<Options>, 'toolsContext' | 'abortSignal'> extends never ? unknown : never)
			& NoInfer<ValidateToolsContext<Options, MergedConfig<T, Options>>>,
	): Promise<unknown>;
}

export type VoiceComponent<P extends PromptType, T, A extends boolean> =
	CallableComponent<'VoiceAgentBackend', P, T, A, { [M in P]: Calls<M, ConfigForMode<T, M, P>> }> & VoiceMethods<P, T>;

async function voiceConfig(request: Fields, registry: PreparedToolRegistry): Promise<Experimental_RealtimeSessionConfig> {
	const { model: _model, expiresAfterSeconds: _expiry, ...settings } = request;
	const tools = await experimental_getRealtimeToolDefinitions({ tools: registry.tools, toolsContext: registry.toolsContext });
	return { ...definedSettings(settings), ...(tools.length ? { tools } : {}) };
}

export interface Types<P extends PromptType, T, A extends boolean> {
	definition: typeof definition;
	settings: Settings;
	component: VoiceComponent<P, T, A>;
	result: VoiceSetupResult;
	toolResult: never;
}

function createVoiceAgentBackend(config: RuntimeComponentConfig) {
	const runtime = createComponentRuntime(config, definition);
	const model = config.model as Experimental_RealtimeModel;
	async function session(raw: Fields) {
		const prepared = await runtime.prepare(raw);
		const request = sdkRequest(prepared, ['abortSignal', 'sdp']);
		const sessionConfig = await voiceConfig(request, prepared.registry);
		prepared.context._toolOptions.abortSignal?.throwIfAborted();
		return { sessionConfig, request, context: prepared.context };
	}
	async function invoke(raw: Fields) {
		const { sessionConfig, request } = await session(raw);
		if (!model.doCreateClientSecret) throw new UnsupportedFunctionalityError({ functionality: 'realtime client secrets' });
		return { ...await model.doCreateClientSecret({ sessionConfig, ...definedSettings({ expiresAfterSeconds: request.expiresAfterSeconds }) }), tools: sessionConfig.tools ?? [] };
	}
	return Object.assign(runtime.callable(invoke,
		args => runtime.arguments(args).done()), {
		async prepareSessionConfig(...args: unknown[]) {
			return (await session(runtime.runSettings(args))).sessionConfig;
		},
		async createWebRTCSession(...args: unknown[]) {
			const raw = runtime.runSettings(args);
			if (typeof raw.sdp !== 'string') throw new ValidationError('createWebRTCSession requires a string sdp offer.');
			const { sessionConfig, context } = await session(raw);
			if (!model.doCreateWebRTCSession) throw new UnsupportedFunctionalityError({ functionality: 'realtime WebRTC session setup' });
			return model.doCreateWebRTCSession({ sdp: raw.sdp, sessionConfig, ...definedSettings({ abortSignal: context._toolOptions.abortSignal }) });
		},
		async executeTool(call: { toolCallId: string; toolName: string; args: unknown } | null | undefined, options: { toolsContext?: Fields; abortSignal?: AbortSignal } = {}) {
			if (typeof call?.toolCallId !== 'string') throw new ValidationError('executeTool requires a string toolCallId.');
			const { toolsContext, abortSignal } = runSettings([options], ['toolsContext', 'abortSignal']) as typeof options;
			return prepareRegistry(config, toolsContext).invoke(call.toolName, call.args, { toolCallId: call.toolCallId, messages: [], ...definedSettings({ abortSignal }) });
		},
	});
}

type Factory = import('./component-factory.js').SourceFactory<'VoiceAgentBackend'>;
/**
 * Sets up realtime voice sessions and executes their tool calls on the server.
 * Prepares provider-supported credentials or configuration and runs tools with trusted server context.
 * The browser handles audio capture and playback; provider API keys and tool executors stay on the server.
 * The application owns connections and conversation lifecycle. It authenticates users
 * and authorizes session setup and tool calls.
 * @experimental Uses the AI SDK's experimental realtime session API.
 */
export const VoiceAgentBackend = createComponentFactory(definition, createVoiceAgentBackend) as Factory;
