import { asSchema, generateId, jsonSchema } from 'ai';
import type { FlexibleSchema, Tool, ToolSet } from 'ai';
import { executeTool, isArrayBuffer, isExecutableTool, isRecord } from '@ai-sdk/provider-utils';
import type { ExecutableTool } from '@ai-sdk/provider-utils';
import { ConfigError, ValidationError } from '../errors.js';
import { toolMode, modifierSettingsError } from '../config/modifiers.js';
import { contextNames, emptyToolInput, inputNames, requireContextObject, ownKeys, parseSchema, projectInput, sameContext, selectFields, snapshot } from '../schema.js';
import type { Fields } from '../types/utils.js';
import { toolOutput } from '../streams.js';
import { isAsyncIterable, isWebAudioBuffer, isWebBlob, isWebStream, isWebURL } from './web-input.js';

import type { ComponentExecutionOptions } from '../types/sdk.js';
import type { ExecutionConfig, PreparedExecutionContext, PreparedToolRegistry, ToolInvocation } from '../types/execution.js';

export const invocationKeys = ['abortSignal', 'toolsContext', 'context'] as const;

export function definedSettings(settings: Fields): Fields {
	return Object.fromEntries(Object.entries(settings).filter(([, value]) => value !== undefined));
}
type Executor = (prepared: ToolInvocation) => Promise<unknown>;
interface ComponentToolBinding {
	tool: Tool<Fields, unknown, unknown>;
	context: unknown;
	invoke(input: unknown, options: ComponentExecutionOptions): Promise<unknown>;
}
// Internal binding includes the executor used by injected calls.
type BindableComponentTool = Tool & { _bindToolContext(context: unknown, name: string): ComponentToolBinding };

function isComponent(tool: Tool): tool is BindableComponentTool {
	const component = '_bindToolContext' in tool && typeof tool._bindToolContext === 'function';
	if ('bindToolContext' in tool && !component) {
		throw new ConfigError('Do not spread Casai components. Create a component with configuration and an optional parent instead.');
	}
	return component;
}

/** Context consumes object records; native URL and binary inputs keep their separate positional roles. */
export function isContextArgument(value: unknown): value is Fields {
	return isRecord(value) && !ArrayBuffer.isView(value) && !isArrayBuffer(value) && !isWebURL(value) && !isWebStream(value)
		&& !isWebBlob(value) && !isWebAudioBuffer(value) && !isAsyncIterable(value);
}

/** Cascada names arguments explicitly. Schema field order never supplies positional meaning. */
export function namedArguments(args: readonly unknown[], objectSource = false): { values: unknown[]; keywords: boolean } {
	const last = args.at(-1);
	if (last === null || typeof last !== 'object' || !Object.hasOwn(last, '__hasKeywordArgs') || Reflect.get(last, '__hasKeywordArgs') !== true) return { values: [...args], keywords: false };
	const { __hasKeywordArgs: _marker, ...keywords } = last as Fields;
	if (args.slice(objectSource ? 1 : 0, -1).some(isContextArgument)) throw new ValidationError('Use either a context object or named arguments, not both.');
	return { values: [...args.slice(0, -1), keywords], keywords: true };
}

export function runSettings(args: readonly unknown[], allowed?: readonly string[]): Fields {
	// Inspect the original object before keyword normalization or spread drops inherited declarations.
	if (args[0] !== null && typeof args[0] === 'object') {
		const error = modifierSettingsError(args[0], true);
		if (error) throw new ValidationError(error);
	}
	const { values: normalized } = namedArguments(args);
	if (normalized.length > 1) throw new ValidationError('A component run accepts one settings object.');
	const settings = { ...requireContextObject(normalized[0] === undefined ? {} : normalized[0]) };
	const unknown = allowed ? ownKeys(settings).filter(key => typeof key !== 'string' || !allowed.includes(key)).map(String) : [];
	if (unknown.length) throw new ValidationError(`Unknown run settings: ${unknown.join(', ')}. Put application data in context.`);
	return settings;
}

function rejectPrivate(value: Fields, reserved: ReadonlySet<PropertyKey>): void {
	const rejected = ownKeys(value).filter(key => reserved.has(key));
	if (rejected.length) throw new ValidationError(`Private input keys: ${rejected.map(String).join(', ')}.`);
}

function inputObject(value: unknown): Fields {
	return requireContextObject(value === undefined ? {} : value);
}

export function validateRegistryConfig(config: { tools?: unknown; toolsContext?: unknown }, supplied: { toolsContext?: unknown }, ErrorClass: typeof ConfigError | typeof ValidationError = ConfigError): void {
	const tools = config.tools === undefined ? {} : requireContextObject(config.tools, ErrorClass);
	const contexts = config.toolsContext === undefined ? {} : requireContextObject(config.toolsContext, ErrorClass);
	const incoming = supplied.toolsContext === undefined ? {} : requireContextObject(supplied.toolsContext, ErrorClass);
	const unknown = Object.keys(contexts).filter(key => !Object.hasOwn(tools, key));
	for (const key of Object.keys(incoming)) {
		if (tools[key] == null && !unknown.includes(key)) unknown.push(key);
	}
	if (unknown.length) throw new ErrorClass(`Unknown toolsContext entries: ${unknown.join(', ')}.`);
}

export function prepareRegistry(config: ExecutionConfig, overrides?: Fields): PreparedToolRegistry {
	const selected = { ...config.toolsContext, ...overrides };
	if (overrides) validateRegistryConfig({ ...config, toolsContext: selected }, { toolsContext: overrides }, ValidationError);
	const entries = Object.entries(config.tools ?? {}).filter((entry): entry is [string, Tool] => entry[1] != null);
	const bindings = new Map<string, ComponentToolBinding>();
	const tools: ToolSet = Object.fromEntries<Tool>(entries.map(([key, tool]) => {
		const raw = Object.hasOwn(selected, key) ? selected[key] : undefined;
		if (!isComponent(tool)) return [key, tool] as const;
		const binding = tool._bindToolContext(raw, key);
		bindings.set(key, binding);
		return [key, binding.tool] as const;
	}));
	const toolsContext = Object.fromEntries(entries.map(([key]) => [key, bindings.has(key) ? bindings.get(key)!.context
		: Object.hasOwn(selected, key) ? selected[key] : undefined]));
	async function invoke(key: string, rawInput: unknown, options: ComponentExecutionOptions) {
		options.abortSignal?.throwIfAborted();
		const tool = (Object.hasOwn(tools, key) ? tools[key] : undefined) as Tool<unknown, unknown, unknown> | undefined;
		if (!isExecutableTool(tool)) throw new ValidationError(`Unknown or unavailable tool '${key}'.`);
		const binding = bindings.get(key);
		if (binding) return binding.invoke(rawInput, options);
		const { value: input } = await parseSchema(tool.inputSchema, rawInput, `Tool '${key}' input`);
		const raw = Object.hasOwn(selected, key) ? selected[key] : undefined;
		const context = tool.contextSchema === undefined ? raw
			: (await parseSchema(tool.contextSchema, raw, `Tool '${key}' context`)).value;
		options.abortSignal?.throwIfAborted();
		// The native conditional context type is erased by heterogeneous registry enumeration.
		for await (const result of executeTool({ tool, input, options: { ...options, toolCallId: options.toolCallId!, messages: options.messages ?? [], context: context as never } })) {
			if (result.type === 'final') return result.output;
		}
		return undefined;
	}
	return {
		tools, toolsContext, invoke,
		assertContext(value) {
			const next = requireContextObject(value);
			for (const key of bindings.keys()) {
				if (!sameContext(toolsContext[key], Object.hasOwn(next, key) ? next[key] : undefined)) throw new ConfigError(`Bound tool context '${key}' cannot change within an invocation.`);
			}
		},
		helpers(options) {
			return Object.fromEntries(entries.filter((entry): entry is [string, ExecutableTool<Tool<unknown, unknown, unknown>>] => isExecutableTool(entry[1])).map(([key]) => [key,
				async (...args: unknown[]) => {
					const { values: normalized } = namedArguments(args);
					if (normalized.length > 1) throw new ValidationError('A registered tool accepts one input value.');
					return invoke(key, normalized[0], { ...options, toolCallId: generateId(), messages: [] });
				},
			]));
		},
	};
}

/**
 * One application parse, followed by one private-context assembly. SDK executors
 * enter after parsing; ordinary and injected calls enter before it.
 */
function preparation(config: ExecutionConfig, binding?: { context: unknown; name?: string | undefined }, toolInputField?: string) {
	const tool = config[toolMode] === true;
	const schema = config.inputSchema ?? (tool ? emptyToolInput : undefined);
	const context = snapshot(binding?.context);
	const toolName = binding?.name;
	const configured = { ...config.context };
	const declared = contextNames(config.toolContextSchema);
	// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- Erase heterogeneous ToolSet variants for the native predicate in exact optional mode.
	const registered = Object.entries(config.tools ?? {}).filter(([, tool]) => isExecutableTool((tool ?? undefined) as Tool | undefined)).map(([key]) => key);
	let declarations: Promise<Set<string>> | undefined;
	const namesFor = () => declarations ??= schema === undefined ? Promise.resolve(new Set<string>())
		: inputNames(schema, tool).then(names => {
			if (toolInputField !== undefined && names.some(key => key !== toolInputField)) {
				throw new ConfigError(`Plain tool input must declare only '${toolInputField}'. Use a preparer for custom argument names.`);
			}
			return new Set(names);
		});
	async function prepare() {
		const incoming = !binding ? {} : inputObject(config.toolContextSchema === undefined ? context
			: (await parseSchema(config.toolContextSchema, context, toolName === undefined ? 'Tool context' : `Tool '${toolName}' context`)).value);
		const keys = [...ownKeys(configured), ...ownKeys(incoming), ...declared, ...registered];
		const names = tool || keys.some(key => typeof key === 'string') ? await namesFor() : new Set<string>();
		const defaults = { ...selectFields(configured, names, true), ...selectFields(incoming, names, true) };
		const reserved = new Set(keys.filter(key => typeof key !== 'string' || !names.has(key)));
		return { incoming, names, defaults, reserved };
	}
	let facts: ReturnType<typeof prepare> | undefined;
	const ready = () => facts ??= prepare();
	return {
		context,
		async parse(value: unknown, sdk = false) {
			const argumentsCopy = { ...inputObject(value) };
			if (tool) {
				const names = await namesFor();
				const unknown = ownKeys(argumentsCopy).filter(key => typeof key !== 'string' || !names.has(key));
				if (unknown.length) throw new ValidationError(`Undeclared tool input keys: ${unknown.map(String).join(', ')}.`);
			}
			const { defaults, reserved } = await ready();
			const complete = { ...defaults, ...argumentsCopy };
			// Only application validation exposes native details to the SDK. Preparation
			// above can fail on private context and retains its stage-only error.
			const parsed = schema === undefined ? complete : requireContextObject((await parseSchema(schema, complete,
				sdk ? undefined : toolName === undefined ? 'Application input' : `Tool '${toolName}' input`)).value);
			rejectPrivate(parsed, reserved);
			return { value: parsed };
		},
		async assemble(input: Fields, incoming: Fields, options: ComponentExecutionOptions, registry: PreparedToolRegistry): Promise<{ context: PreparedExecutionContext; inputNames: ReadonlySet<string> }> {
			const facts = await ready();
			const names = Object.keys(incoming).length ? await namesFor() : facts.names;
			if (!binding && Object.keys(incoming).some(key => names.has(key))) {
				throw new ConfigError('Incoming public defaults require bindToolContext().');
			}
			const privateFields = { ...selectFields(configured, names, false), ...selectFields(incoming, names, false) };
			rejectPrivate(input, new Set([...facts.reserved, ...ownKeys(privateFields)]));
			const execution = { ...privateFields, ...input, _toolOptions: options };
			for (const [key, helper] of Object.entries(registry.helpers(options))) {
				if (!Object.hasOwn(execution, key)) Object.defineProperty(execution, key, {
					value: helper, enumerable: true, writable: true, configurable: true,
				});
			}
			options.abortSignal?.throwIfAborted();
			// A helper named `then` must remain data across the async boundary.
			return { context: execution, inputNames: names };
		},
		ready,
		metadata: async () => {
			const { defaults, incoming } = await ready();
			return projectInput(await asSchema(schema).jsonSchema, defaults, configured, incoming);
		},
	};
}

export async function prepareExecution(config: ExecutionConfig, input: unknown, options: ComponentExecutionOptions = {}, toolsContext?: Fields, toolInputField?: string) {
	const registry = prepareRegistry(config, toolsContext);
	const prepared = preparation(config, undefined, toolInputField);
	const { value } = await prepared.parse(input);
	const { context, inputNames } = await prepared.assemble(value, {}, options, registry);
	return { input: value, context, registry, inputNames };
}

export const descriptorKeys = [
	'description', 'title', 'deferLoading', 'providerOptions', 'metadata', 'strict', 'inputExamples',
	'toModelOutput', 'onInputStart', 'onInputDelta', 'onInputAvailable', 'needsApproval',
] as const satisfies readonly (keyof Tool)[];

/** Add the native SDK surface directly to a callable; its original config stays intact. */
export function defineTool<T extends { config: ExecutionConfig }>(
	component: T, execute: Executor, outputSchema?: FlexibleSchema<unknown>, descriptorConfig: object = component.config, toolInputField?: string,
): T & Tool<Fields, unknown, unknown> & { bindToolContext(context: unknown): { tool: Tool<Fields, unknown, unknown>; context: unknown } } {
	const config = component.config;
	function bind(raw: unknown, bound: boolean, toolName?: string): ComponentToolBinding {
		const prepared = preparation(config, bound ? { context: raw, name: toolName } : undefined, toolInputField);
		const properties = Object.fromEntries(descriptorKeys.filter(key => Object.hasOwn(descriptorConfig, key)).map(key => [key, (descriptorConfig as Fields)[key]]));
		async function finish(input: Fields, incoming: Fields, options: ComponentExecutionOptions) {
			options.abortSignal?.throwIfAborted();
			const registry = prepareRegistry(config);
			const { context, inputNames } = await prepared.assemble(input, incoming, options, registry);
			return toolOutput(await execute({ input, context, registry, inputNames }), outputSchema);
		}
		const tool: Tool<Fields, unknown, unknown> = {
			...properties,
			type: 'function',
			inputSchema: jsonSchema(prepared.metadata, { async validate(value) {
				try { return { success: true, ...(await prepared.parse(value, true)) }; }
				catch (error) { return { success: false, error: error instanceof Error ? error : new Error(String(error)) }; }
			} }),
			...(config.toolContextSchema === undefined ? {} : { contextSchema: config.toolContextSchema }),
			execute(input, options) {
				const { context, ...metadata } = options;
				return finish(requireContextObject(input), inputObject(context), metadata);
			},
		};
		const binding: ComponentToolBinding = {
			tool, context: prepared.context,
			async invoke(input, options) {
				const { value } = await prepared.parse(input);
				const { incoming } = await prepared.ready();
				return finish(value, incoming, options);
			},
		};
		if (bound) Object.defineProperty(tool, '_bindToolContext', { value: (context: unknown, key: string) => {
			if (!sameContext(binding.context, context)) throw new ConfigError(`Bound tool context '${key}' must match its binding.`);
			return binding;
		} });
		return binding;
	}
	Object.defineProperty(component, '_bindToolContext', { value: (context: unknown, name: string) => bind(context, true, name) });
	return Object.assign(component, bind(undefined, false).tool, {
		bindToolContext(context: unknown) {
			const binding = bind(context, true);
			return { tool: binding.tool, context: binding.context };
		},
	});
}
