import type { FilePart, ModelMessage, ToolResultPart } from 'ai';
import type { FilePayload } from './result.js';
import type { Context } from './utils.js';

// Define the possible prompt types
export type TemplatePromptType = 'async-template' | 'async-template-name';

export type ScriptPromptType = 'async-script' | 'async-script-name';

export type FunctionPromptType = 'function';

export type TextPromptType = 'text' | 'text-name';

export type PromptType = TemplatePromptType | ScriptPromptType | FunctionPromptType | TextPromptType | 'audio-resource';

export type SelectedFilePart = Omit<FilePart, 'data' | 'mediaType' | 'filename'> & {
	data: { type: 'data'; data: Blob | FilePayload };
	mediaType?: string | undefined;
	filename?: string | undefined;
};

type ContentOutput = Extract<ToolResultPart['output'], { type: 'content' }>;
type PromptToolResult = Omit<ToolResultPart, 'output'> & {
	output: Exclude<ToolResultPart['output'], ContentOutput> | (Omit<ContentOutput, 'value'> & { value: (ContentOutput['value'][number] | SelectedFilePart)[] });
};
type PromptContent<C> = C extends (infer P)[] ? (P | (FilePart extends P ? SelectedFilePart : never) | (ToolResultPart extends P ? PromptToolResult : never))[] : C;
/** Only tagged inline file slots extend the SDK message input. Results and hooks contain native messages. */
export type PromptMessage = { [M in ModelMessage as M['role']]: Omit<M, 'content'> & { content: PromptContent<M['content']> } }[ModelMessage['role']];
export type PromptValue = string | PromptMessage | readonly PromptMessage[];

// Source admission preserves typed callbacks; the final component checks their parsed context.
export type AnyPromptSource = PromptValue | PromptFunction<PromptValue, never>;

export type PromptFunction<PR extends PromptValue = PromptValue, INPUT extends Context = Context> =
	(context: INPUT) => PR | PromiseLike<PR>;
