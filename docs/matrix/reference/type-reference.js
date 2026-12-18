// Reader-facing explanations for public aliases. Keep the exact contract in
// property.type; these labels and notes explain what an application supplies.
export const typeReference = {
  GenerateVideoPrompt: { display: 'string | { image: DataContent; text?: string }', description: 'A video description or an object with an input image and optional text. Image data uses the native DataContent representations.', covers: ['DataContent'] },
  PromptValue: {
    display: 'string | PromptMessage | readonly PromptMessage[]',
    description: 'A text string, one message object, or a readonly list of messages. A tagged inline file can supply a selected file and its metadata. A message has `role` and `content`, for example `{ role: "user", content: "Summarize this report." }`. Content may also contain image, file or other parts supported by that role.',
    covers: ['ModelMessage'],
  },
  ModelMessage: { description: 'A message object with `role` (`system`, `user`, `assistant` or `tool`) and `content`. For example: `{ role: "user", content: "Hello" }`. The role determines which text, image, file and tool parts are allowed.' },
  Instructions: {
    display: 'string | SystemModelMessage | SystemModelMessage[]',
    description: 'Instruction text, one system message, or an array of system messages. A system message looks like `{ role: "system", content: "Answer briefly." }`.',
    covers: ['SystemModelMessage'],
  },
  SystemModelMessage: { description: 'A message with `role: "system"` and instruction text in `content`.' },
  DataContent: {
    display: 'string | Uint8Array | ArrayBuffer | Buffer',
    description: 'Binary data supplied as a base64 string, `Uint8Array`, `ArrayBuffer`, or Node.js `Buffer`.',
  },
  GenerateImagePrompt: {
    display: 'string | { images: DataContent[]; text?: string; mask?: DataContent }',
    description: 'The native image generation prompt accepts text or an image list with optional text and mask.',
    covers: ['DataContent'],
  },
  ImagePrompt: {
    display: '{ images: readonly ImageInput[]; text?: string; mask?: ImageInput }',
    description: 'An image editing request with a readonly list of references, optional instructions and an optional mask.',
  },
  ImageInput: { description: 'Image bytes, a base64 or URL string, an HTTP(S) URL object, File/Blob, an SDK generated image or a serialized file with mediaType and base64.' },
  PromptMessage: { description: 'A model message. A tagged inline file in user or assistant content, or in a tool result with content output, also accepts a selected File/Blob, generated file or serialized file.' },
  AudioFilePayload: { description: 'A serialized file with mediaType and base64. A speech payload can carry its observed audioFormat. Ordinary calls can forward compatible raw audio directly. On .loadsAudio, headerless PCM requires sourceFormat with sample rate, channel count and encoding.' },
  AudioSource: {
    display: 'string | URL | SuppliedAudio | ReadableStream<Uint8Array> | AsyncIterable<Uint8Array>',
    description: 'For `.loadsAudio`, pass a recording directly or supply a stream of bytes. `SuppliedAudio` includes a File, Blob, Uint8Array, ArrayBuffer, Web Audio AudioBuffer or compatible channel source, PCM sample array, generated audio file or serialized audio payload. Both runtimes accept absolute HTTP(S) URLs. Local paths require Node.js.',
  },
  DecisionState: {
    display: 'string | Readonly<JSONObject> | readonly DecisionStatePart[]',
    description: 'Text, a JSON object, or an ordered array of text, file and JSON parts. For example, `{ type: "text", text: "The delivery arrived late." }` supplies text, and `{ type: "json", value: { rating: 2 } }` supplies JSON.',
    covers: ['DecisionStatePart', 'JSONObject', 'JSONValue'],
  },
  DecisionStatePart: { description: 'An object with a `type` of `text`, `file` or `json`. Text parts contain `text`; file parts contain file `data` and a media type; JSON parts contain `value`.' },
  QueryDocuments: {
    display: '{ query: string; documents: readonly string[] | readonly JSONObject[] }',
    description: 'An object containing both `query` and `documents`. Supply a batch of text documents or a batch of JSON objects. Results retain the original document objects and nested values.',
    covers: ['JSONObject'],
  },
  SpeechTextPart: { description: 'A text chunk such as `{ type: "text", text: "Hello" }`. It can also specify a `voice` and `providerOptions` for that chunk.' },
  PreparedContext: { description: 'The `context` object passed to the function combines application values, configured private bindings, registered tool helpers and `_toolOptions` call metadata. Casai validates application values when `inputSchema` is configured.' },
  Value: { description: '`Value` is the value returned by your implementation. The configured `schema`, when present, validates or transforms it.' },
  Element: { description: '`Element` is one item produced by an iterable result. A stream schema validates each item.' },
  Request: { description: '`Request` is the complete set of settings for this component call, including its prepared input. Return the changed request from the hook.' },
  NativeStepOverrides: { description: 'An object containing the model-step settings to change, such as `model`, `messages`, `toolChoice` or `activeTools`. Return `undefined` to leave them unchanged.' },
  JSONObject: { description: 'An object with string keys and JSON values: strings, numbers, booleans, null, arrays or nested JSON objects.' },
  JSONValue: { description: 'A JSON value: a string, number, boolean, null, array or object containing other JSON values.' },
  LanguageModel: { description: 'A language-model object created by a provider, or a model identifier resolved by the SDK.' },
  RealtimeModelV4: { description: 'A realtime model object created by a provider that supports the requested voice-session operation.' },
  ConfigureOptions: { description: 'An object of Cascada rendering options, such as `autoescape`, `trimBlocks` and `lstripBlocks`. Expand the rendering options below for individual fields.' },
  AIOutput: { description: 'An SDK output specification, such as `Output.text()` or `Output.object({ schema })`, which controls how model output is parsed.' },
  SharedV4ProviderOptions: { description: 'An object keyed by provider name. Each entry contains settings supported by that provider.' },
  ProviderOptions: { description: 'An object keyed by provider name. Each entry contains settings supported by that provider.' },
  RawAudio: { description: 'A Uint8Array (including Node Buffer), ArrayBuffer, Blob or File, Web Audio channel data, PCM sample array, or a Web stream of byte or base64 chunks. The model and inputAudioFormat determine which representations it accepts. It also accepts generated audio files, serialized speech payloads and async iterables, including binary Node Readables. Node chunks must be bytes even in object mode; consumed, flowing, ended, destroyed or errored Node streams are rejected before adaptation.' },
  TranscriptionFile: { description: 'A recording described by `{ type: "file", data, mediaType, filename? }`. Supply a Blob, Uint8Array or one-shot Web byte stream. For example, `{ type: "file", data: take, mediaType: "audio/mp4", filename: "take.m4a" }` requests that exact upload metadata. A replayable Blob, including a completed local file opened with node:fs openAsBlob, permits native retries; a one-shot stream gets one attempt under the recording candidate. The data field also accepts byte-yielding async iterables and binary Node Readables, retaining the native recording SDK/adapter support requirement.' },
  SharedV4AudioFormat: { description: 'An audio-format object, for example `{ type: "audio/pcm", rate: 24000 }`. The provider determines which formats and sample rates are supported.' },
  DownloadFunction: { description: 'A function receiving an array of `{ url, isUrlSupportedByModel }` requests. It returns a promise of matching `{ data, mediaType }` download results, or `null` entries when no data is downloaded. `data` is a `Uint8Array`.' },
  OnLanguageModelCallStartCallback: { description: 'A function receiving an event object just before a model request begins. It can return a promise if it needs to do asynchronous work.' },
  TemplatePromptType: { display: '"async-template" | "async-template-name"' },
  ScriptPromptType: { display: '"async-script" | "async-script-name"' },
  PromptType: { display: '"text" | "text-name" | "async-template" | "async-template-name" | "async-script" | "async-script-name" | "function"' },
};

const descriptions = new Map();
export function describeType(type) {
  if (descriptions.has(type)) return descriptions.get(type);
  const names = new Set([...type.matchAll(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[A-Za-z_$][\w$]*/g)]
    .map(match => match[0]).filter(name => typeReference[name]));
  const covered = new Set([...names].flatMap(name => typeReference[name].covers ?? []));
  const notes = [...new Set([...names].filter(name => !covered.has(name)).map(name => typeReference[name].description).filter(Boolean))];
  const description = notes.length ? notes.join('\n\n') : null;
  descriptions.set(type, description);
  return description;
}
