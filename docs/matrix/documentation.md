# Casai documentation

Concurrent AI orchestration for JavaScript and TypeScript. The [component reference](https://casai.run/documentation/reference/#component-factories) provides the complete API alongside these chapters.

<a id="guide-first-workflow" name="guide-first-workflow"></a>

## Build your first workflow.

Use Node.js 24 or later and Zod 4.x (4.6.6+). This development build requires AI SDK 7.1.21. Before upgrading an application, review the [open issues with denied provider tools and transform failures](../ai-sdk/README.md) and the [compatibility checks](../phase6-implementation.md#stock-sdk-switch).

```bash
npm install --save-exact ai@7.1.21
npm install casai zod@4
```

Then install the provider you want to use. Choose one, or add more as needed:

| Provider | Install | API key environment variable |
| --- | --- | --- |
| [OpenAI](https://ai-sdk.dev/providers/ai-sdk-providers/openai) | `npm install @ai-sdk/openai@4` | `OPENAI_API_KEY` |
| [Anthropic](https://ai-sdk.dev/providers/ai-sdk-providers/anthropic) | `npm install @ai-sdk/anthropic@4` | `ANTHROPIC_API_KEY` |
| [Google](https://ai-sdk.dev/providers/ai-sdk-providers/google) | `npm install @ai-sdk/google@4` | `GOOGLE_GENERATIVE_AI_API_KEY` |

Each command selects the latest 4.x release of that provider package. The workflow below uses OpenAI; see the [AI SDK provider directory](https://ai-sdk.dev/providers/ai-sdk-providers) for more options.

Use TypeScript 7.0.2 or newer with `strictNullChecks` enabled (normally through `strict: true`). If you check dependency declarations (`skipLibCheck: false`), run `npm install -D @types/node @types/json-schema` and include `"node"` in `compilerOptions.types`. The SDK references [Node types](../ai-sdk/09-browser-types/README.md) even for a browser type import. Its provider also references [JSON Schema declarations](../ai-sdk/11-json-schema-types/README.md). With both installed, ordinary strict checking passes. Enabling `exactOptionalPropertyTypes` also exposes [errors inside the SDK declarations](../ai-sdk/12-exact-optional-types/README.md). Casai tests user code with exact optional properties in both source and installed examples.

This workflow runs on a Node.js server, where you keep provider credentials and private tools. Browser chat clients call that server. For a browser voice conversation, use the AI SDK’s realtime client with Casai’s `VoiceAgentBackend`. [Audio with and without node-av](#guide-recorded-audio-and-optional-codecs) · [Browser voice sessions](#guide-browser-voice-sessions) · [Planned browser model access](#guide-browser-model-access)

Use ESM imports in your JavaScript or TypeScript application (`"type": "module"` in `package.json`). Run provider calls in your server or Node.js process, with credentials in its environment. For a local example, create `.env`:

```dotenv
OPENAI_API_KEY=your-api-key
```

Save the workflow below as `quick-start.ts`, then run it with Node's environment-file support:

```bash
node --env-file=.env quick-start.ts
```

Casai does not load `.env` itself. Specialized components require the corresponding provider model type, rather than reusing a language-model instance; check your provider's supported capabilities.

<!-- typecheck: first-workflow -->
```typescript
import { create, z } from 'casai';
import { openai } from '@ai-sdk/openai';

const model = openai('gpt-4o-mini');
const explain = create.LLMAgent.withTemplate({
  model,
  inputSchema: z.object({ topic: z.string() }),
  prompt: 'Explain {{ topic }} in two sentences.',
});
const suggest = create.LLMAgent.withTemplate({
  model,
  inputSchema: z.object({ topic: z.string() }),
  prompt: 'Suggest one practical exercise for learning {{ topic }}.',
});
const workflow = create.Script({
  context: { explain, suggest },
  inputSchema: z.object({ topic: z.string() }),
  script: `
    var explanation = explain({ topic: topic }).output
    var exercise = suggest({ topic: topic }).output
    return { explanation: explanation, exercise: exercise }
  `,
});

console.log(await workflow({ topic: 'solar energy' }));
```

The two agents run concurrently because neither needs the other's result. The return waits for both and gives you an object with `explanation` and `exercise` strings. The wording varies with the model. This is ordinary sequential CascadaScript: the runtime follows logical dependencies and starts independent work as soon as possible, while preserving source-order results. No manual promise coordination or graph wiring is needed.

The examples throughout this documentation assume the indicated application dependencies. Names such as `embeddingModel` and `speechModel` mean models for those operations, supplied by your provider. Examples marked **Work in progress** describe planned capabilities; the component reference carries their status too.

<a id="guide-components" name="guide-components"></a>

## Create and call components

Create a component once, then call it with different inputs. It holds reusable configuration, not the current conversation, invocation or session. Returned state belongs to the caller. Use the [component reference](https://casai.run/documentation/reference/#component-factories) to choose an operation and inspect its precise inputs and results.

<a id="guide-creating-and-calling-components" name="guide-creating-and-calling-components"></a>

### Creating and Calling Components

Pass reusable settings to a factory, then supply task-specific input to the component it returns:

<!-- typecheck: configured-prompt -->
```typescript
const writer = create.LLMAgent({ model, prompt: 'Write a short welcome message.' });

const welcome = await writer();
console.log(welcome.output);
const invitation = await writer('Write a short invitation to a community dinner.');
```

Each component has a **main property**, the input its operation works on, such as an LLMAgent's `prompt` or a Template's `template`. You set it when creating the component, and a call can replace it for one invocation. The component's [input modifier](#guide-adding-capabilities-with-modifiers) sets its type, never its name: on a plain LLMAgent, `prompt` is literal text or model messages; with `.withTemplate`, it is a template; with `.loadsTemplate`, a template's name. Replacements follow the selected source mode. ImageGenerator also supports replacing text while retaining configured reference images and mask.

The ordinary call, `component(...)`, takes the main input first, including object or array inputs, followed by the operation's common parameters. A plain LLMAgent takes `(prompt, context?, messageHistory?)`, with context omitted before history when no call data is required; positional prompt overrides are strings, while message arrays always supply history. New message arrays use the named `prompt` field. Prepared/loaded forms take source, context, and secondary parameters in that order, omitting source to use the configured one. Image media follow context, just like reranker documents. Every callable component has `.run({ ... })` for the same named inputs and additional execution settings. Native SDK abort/timeout controls and explicit cooperative signals on coded-component `.run()` remain available. See [cancellation and timeouts](#guide-errors).

Standalone inline Template and Script components require a source at construction. Their ordinary calls accept a one-off source and a context object, as in `render(template, context)` or `job(script, context)`. Pass only the object to use the configured source. Omit context when the required data is already available. The named call `job.run({ context, abortSignal })` uses the configured script. Add `script` to that object to supply a replacement for one call. With `.loadsScript` or `.loadsTemplate`, you can pass a filename positionally, even when you configured a default filename.

**Pass only trusted source in the first string slot of a Cascada Template or Script call.** This includes switching a plain LLMAgent to `.withTemplate` or `.withScript`. On the plain agent, `summarize(userText)` sends a literal prompt. On the prepared agent, that string runs as one-off source with access to private context bindings. If the configured source reads a `text` field, pass user or model text as `summarize({ text: userText })` in JavaScript or `summarize(text=userText)` in Cascada.

See each component's [call signature and supported inputs](https://casai.run/documentation/reference/#component-factories) in the reference.

A Function's callback can't be replaced per call, so a Function is called with its context alone. VoiceAgentBackend's main property is its session `instructions`; an LLMAgent's `instructions` setting is separate and never rendered.

Inputs are optional when configuration guarantees them or the SDK allows omission. When the next argument identifies its role, omit the unused slot: `reranker(query, 5)` uses configured documents; `edit(template, context, images)` omits mask; `draw(text, 3)` requests a count without media. Required unresolved inputs still need values. A first string remains source, so `speaker(undefined, 'alloy')` changes only the voice when text is configured. A lone ordinary object on a rendered component remains context. Use undefined placeholders for cases sharing the same type. Model selection, lifecycle controls and less common parameters use configuration or `.run()`.

Prepared forms preserve source, context and secondary-input order, with image media following preparation context. Examples include `reranker(context, documents, topN)`, `speaker(context, voice)` and `transcriberStream(context, inputAudioFormat)`. With source override and omittable context, `speaker(template, voice)` needs no context placeholder. Image forms include `edit(template, context, images, n)` with omitted mask; `edit(template, images)` can omit satisfied context. Function preparers are distinguishable source overrides; a standalone Function's implementation stays fixed. A rendered Reranker can omit context before documents/topN when its context contract permits omission.

Calls return promises; the shared [returned-value reference](#guide-returned-values) explains direct values, streams and SDK result objects.

A Template, for example, accepts a one-off template before its context:

<!-- typecheck: template-defaults -->
```typescript
const greeting = create.Template({
  template: 'Hello {{ name }}!',
  context: { name: 'World' },
  inputSchema: z.object({ name: z.string() }),
});

console.log(await greeting());                        // Hello World!
console.log(await greeting({ name: 'Ada' }));         // Hello Ada!
console.log(await greeting('Welcome {{ name }}.', { name: 'Ada' }));
```

An object supplied as rendering context is data. For example, a field named `prompt` inside that object is a template variable; it does not override the component's prompt setting. There is no `input` wrapper around ordinary calls. Put user data in the context, never in a rendered component's main property, where it would run as template or script code.

If a model-derived value might be either an object or a string, put it in an explicitly declared data field: `component({ payload: modelValue })` or `.run({ context: { payload: modelValue } })`, with an input schema accepting that field's data. Passing `component(modelValue)` to a rendered component would interpret a string as source. Context values are not evaluated again as source, even when they contain template syntax or fields named `prompt`, `template`, or `script`.

To inherit shared settings, pass a [Config](#guide-configuration) or a compatible component as the factory's second argument. See [configuration management](#guide-configuration) for how settings are merged.

Factories are also named exports. With `import { LLMAgent, Template, Script } from 'casai'`, you can call `LLMAgent(...)` directly. Prefer named imports in browser apps. In an unsplit esbuild bundle, `create.Template` retains the whole factory namespace, including both audio workers. Importing `Template` by name lets esbuild remove them. Code splitting lets browsers fetch a worker on first use.

<a id="guide-returned-values" name="guide-returned-values"></a>

### Returned Values

Ordinary calls and `.run()` return promises. After `await`, Template, Script and Function give you the application value itself. LLMAgent gives you an SDK result containing the application output in `.output`.

| Component | Output configuration | What `await component(...)` returns |
| :--- | :--- | :--- |
| Template | Implicit text | A rendered string. `Template.asStream` is planned for Phase 9. |
| Script / Function | Optional `schema` | The schema's parsed output; without a schema, the program/callback's returned value |
| LLMAgent | SDK `output`, defaulting to text | The full SDK result, with `.output`, history and native SDK fields; see [LLMAgent results](#guide-llmagent-results) |
| Other model components | The operation's native output contract | Its native result, such as embeddings, images or transcription data; see the [component overview](https://casai.run/documentation/reference/#component-factories) |

The actual output-setting names are `schema` for Script/Function and `output` for LLMAgent; there is no shared `outputSchema` property. A schema's returned value is used, including defaults, stripping and transforms. Script/Function producers return schema input; their callers receive schema output directly, without an added `.output` envelope.

A stream schema parses each element as the caller consumes it. On a streaming LLMAgent, read `textStream` for live text and await `output` for the completed application value. [Stream schemas](#guide-stream-schemas) · [LLMAgent results](#guide-llmagent-results)

To interchange model and coded implementations in a workflow, have a small adapter extract the model result's application value. The workflow can then consume the same value type from either implementation; see [replacement examples](#guide-interchanging-components-in-workflows).

<a id="guide-named-arguments-and-per-call-overrides" name="guide-named-arguments-and-per-call-overrides"></a>

### Named Arguments and Per-Call Overrides

The shorthand caller is the primary API and retains its input forms. Every callable component also has `.run({ ... })` for named inputs and permitted per-call settings, returning the same result in the same mode as the ordinary call. Calls and `.run()` return promises and reject on invocation errors; invalid configuration throws when the component is created. For streaming, awaiting the call obtains the live handle without waiting for completion.

Anything required that the shorthand cannot supply must be satisfied by resolved configuration, including inherited values. For example, registered tools with required trusted context need configured `toolsContext` entries. `.run()` can override that context for one call; it does not make an incomplete finished component usable. Reusable `Config` fragments may remain incomplete. Their runtime checks cover common configuration structure; the completed component validates its supported settings. TypeScript also checks known fragment incompatibilities during authoring.

Transcriber accepts `(audio, inputAudioFormat)` for raw audio in either delivery mode; without `inputAudioFormat`, an ordinary call uses encoded-file transcription. Both Translator modes accept `(audio, inputAudioFormat, targetLanguage)`. Configured values permit the existing unambiguous omissions; if only a raw format is missing, `(undefined, inputAudioFormat)` retains configured audio. In `.loadsAudio`, audio becomes the file/URL resource and `inputAudioFormat` remains the model target. Source demuxer and track selection belong in `mediaSettings`, with no positional slots.

Template accepts `.run({ template, context, toolsContext, abortSignal })`, Script accepts `.run({ script, context, toolsContext, abortSignal })`, and Function accepts `.run({ context, toolsContext, abortSignal })`. Omit the source to use its configured value. `toolsContext` merges by tool name and replaces each supplied entry as a whole. Function uses its configured `execute` callback and schemas. Pass `abortSignal` for cooperative cancellation. Support for `timeout` on these three components is planned for Phase 10. [Cancellation and timeouts](#guide-errors)

<!-- typecheck: run-overrides -->
```typescript
const detailed = await explain.run({
  prompt: 'Explain {{ topic }} with one practical example for {{ audience }}.',
  context: { topic: 'solar panels', audience: 'a homeowner' },
  maxOutputTokens: 600,
});
```

`explain` is a `.withTemplate` agent, so the call-time `prompt` is a template, like the configured one.

The `.run()` object is an application-authored settings envelope. Put application/model data inside `context`; do not pass or spread that data as the settings object. Template, Script, and Function reject unknown top-level keys with `ValidationError`, while SDK settings retain SDK validation. This catches many mistaken calls, but recognized names still select their documented behavior: `.run({ template: text })` on Template executes `text` as source. It is not a safe way to forward model output. The restrictions on settings do not restrict unrelated keys inside `context`; its input schema and private-binding boundary apply there.

| LLMAgent field | Meaning |
| :--- | :--- |
| `prompt` | The new turn, replacing the configured prompt. On a plain agent, literal text or model messages; on a rendered agent, a template, script, function, or resource name |
| `context` | Application input shared by prompt preparation and [request/step hooks](#guide-application-context-and-hooks), including with literal prompts |
| `messageHistory` | The conversation so far, placed before the new turn |
| Other settings | Model settings, tools, callbacks, `stopWhen`, cancellation, and other supported per-call settings |

Configured `instructions` apply to every call. The [SDK methods](#guide-interfaces) `.generate()` and `.stream()` take the SDK's own arguments instead, with a literal conversation.

At the top-level invocation/settings layer, `undefined` counts as not supplied and leaves the configured value in place. Inside a supplied `context` object, an own property set to `undefined` remains an explicit shallow override, just like any other value. With configured `name: 'Ada'` and a schema field `z.string().default('x')`, passing `{ name: undefined }` therefore produces `'x'`; omitting `name` retains `'Ada'`. This preserves the existing merge rules. LLMAgent lifecycle observers compose with configured observers; control hooks such as `prepareCall`, `prepareStep`, and `onError` replace the configured callback. See [callback policies](#guide-lifecycle-callbacks).

Overrides are isolated: concurrent calls can use different inputs, settings, and history without Casai changing shared components or data. Native parsers such as Zod copy declared containers; opaque references and unchanged branches may remain shared. Casai adds no generic copy planner or deep clone of models, helpers, clients, promises, or streams. Schema callbacks must be pure. Component implementations may deliberately mutate authorized state held in context objects or closures; sequence effectful Cascada calls with `!` and coordinate shared state across independent runs in the host. Configuration settings stay fixed by contract. See [state and snapshot behavior](#guide-components); no freeze or proxy is added.

Output contracts, schemas, the Function `execute` implementation, renderer setup, and LLMAgent `id` stay fixed. Derive another component to change them. Agent `id` is metadata, not a model-call setting or a `.run()` override.

Specialized components follow the same pattern. Their ordinary call takes the main property by position: `route('My order arrived damaged.')`, `reranker(question, candidates)`, `illustrator('A watercolor workshop')`, `transcriber(recordedAudio)`, or `speaker('Your replacement is on its way.')`. With an input modifier, it also takes the context the main property is prepared with. `.run()` takes the documented input fields and native settings by name, such as `reranker.run({ query, documents, topN: 3 })`. `VoiceAgentBackend` has a [session lifecycle](#guide-voiceagentbackend).

<a id="guide-generate-text-and-structured-results" name="guide-generate-text-and-structured-results"></a>

### Generate text and structured results

An `LLMAgent` prepares a prompt and returns a complete model result. Its default output is text:

<!-- typecheck: quick-start -->
```typescript
import { create } from 'casai';
import { openai } from '@ai-sdk/openai';
import { Output } from 'ai';
import { z } from 'zod';

const model = openai('gpt-4o-mini');

const explain = create.LLMAgent.withTemplate({
  model,
  prompt: 'Explain {{ topic }} in three short sentences for {{ audience }}.',
  context: { audience: 'a beginner' },
  inputSchema: z.object({ topic: z.string(), audience: z.string() }),
});

const result = await explain({ topic: 'solar panels' });
console.log(result.output);
```

The `.withTemplate` modifier renders the prompt using the call's input and configured context. `inputSchema` validates caller data merged over schema-declared configured defaults. The declared `audience` field defaults to `'a beginner'` and can be overridden by callers. Undeclared configured bindings remain available to the template but stay outside that parser and cannot be overridden by callers. `.output` contains the generated text. The result also includes the SDK's usage, steps, and metadata.

Select an output schema when you need typed data:

<!-- typecheck: quick-extract -->
```typescript
const extract = create.LLMAgent.withTemplate({
  model,
  prompt: 'Extract the main ideas from this explanation: {{ text }}',
  inputSchema: z.object({ text: z.string() }),
  output: Output.object({
    schema: z.object({ ideas: z.array(z.string()) }),
  }),
});

const ideas = await extract({ text: result.output });
console.log(ideas.output.ideas);
```

You can call components from a Cascada script to describe the same workflow:

<!-- typecheck: quick-workflow -->
```typescript
const explainAndExtract = create.Script({
  context: { explain, extract },
  inputSchema: z.object({ topic: z.string() }),
  script: `
    var explanation = explain({ topic: topic }).output
    var ideas = extract({ text: explanation }).output.ideas
    return { explanation: explanation, ideas: ideas }
  `,
});

console.log(await explainAndExtract({ topic: 'solar panels' }));
```

Cascada waits for the explanation before extracting ideas. No `await` is needed inside the script. Independent operations can run concurrently.

Subsequent snippets use `create`, `Output`, `z`, and `model` from this setup. Specialized AI components require a model for their own operation; names such as `embeddingModel` and `speechModel` stand for instances supplied by your chosen provider.

<a id="guide-llmagent" name="guide-llmagent"></a>

### LLMAgent

`LLMAgent` generates a complete language-model result, or streams it when created with [`.asStream`](#guide-streaming-with-asstream). Use it for writing, extraction, classification, image understanding, or tasks involving tools. Text is the default output. The default limit is twenty model steps; without tool activity, execution normally finishes after one. See [steps, hooks and continuation](#guide-steps-hooks-and-continuation).

<!-- typecheck: complete -->
```typescript
const writer = create.LLMAgent({ model });
const answer = await writer('Explain battery recycling briefly.');

console.log(answer.output); // Parsed output; a string by default.
console.log(answer.text);   // The SDK text accessor is also available.
```

Plain calls accept prompt text or model messages; rendered forms accept context. All seven input modifiers are supported. `.run()` accepts [named inputs and per-call settings](#guide-named-arguments-and-per-call-overrides).

Non-tool LLMAgents implement the SDK Agent interface directly; `.asTool` forms implement the SDK Tool interface. To replace a model operation with coded logic inside a workflow, adapt the SDK result to the workflow's [application value contract](#guide-interchanging-components-in-workflows).

<a id="guide-structured-output" name="guide-structured-output"></a>

### Structured Output

Set `output` to describe the value you need:

| Desired result | Configuration |
| :--- | :--- |
| Text | Omit `output`, or use `Output.text()` |
| Validated object | `Output.object({ schema })` |
| Array of validated elements | `Output.array({ element: schema })` |
| One allowed string | `Output.choice({ options: ['yes', 'no'] })` |
| JSON without a fixed schema | `Output.json()` |

<!-- typecheck: structured -->
```typescript
const researcher = create.LLMAgent.withTemplate({
  model,
  prompt: 'Summarize {{ topic }} in {{ language }}.',
  inputSchema: z.object({ topic: z.string() }),
  context: { language: 'English' },
  output: Output.object({
    schema: z.object({ summary: z.string(), findings: z.array(z.string()) }),
  }),
});

const report = await researcher({ topic: 'battery recycling' });
console.log(report.output.summary);
```

`output` determines parsing, validation and the inferred type of the final application value. It is fixed when the component is created. Structured output can be combined with tools. [LLMAgent results](#guide-llmagent-results) · [SDK structured output](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data)

Use schema descriptions and the output specification's supported `name` and `description` fields to explain the desired data to the model. The selected model must support the requested output and tool capabilities; Casai does not make every model support every schema or media type.

<a id="guide-llmagent-results" name="guide-llmagent-results"></a>

### LLMAgent Results

After `const result = await agent(prompt)`, pass `result.output` to the next workflow step. With `.asStream`, you can display `result.textStream` as text arrives and then await `result.output` for the final parsed value from the same run. Each form’s **Return** tab lists its fields and types. [Generation return](https://casai.run/documentation/reference/llmagent/?view=return#return) · [Streaming return](https://casai.run/documentation/reference/llmagent_asstream/?view=return#return)

When the next step depends on a tool having finished, inspect the finish reasons and outstanding tool or approval events. A provider can return schema-valid text while work is pending. For example, Anthropic’s raw `pause_turn` can appear as a normalized `stop`. With the tested OpenAI Chat adapter, a refusal preserves its text and yields `content-filter` even when the raw finish reason was `stop`. An intentionally empty reply still yields `stop`. Save `messageHistory` if the workflow needs to continue. Once the required input is available, call `agent.resume(history, options)` with the original application context, relevant per-call settings and any provider state the next request requires, such as an Anthropic container ID. [Approvals and continuation](#guide-tool-approvals-and-continuation)

When an outer agent invokes an `LLMAgent.asTool`, it receives the inner agent’s completed application value. A pause or an unfinished tool call reaches the outer agent as a tool error. Use a directly called agent when your workflow needs to retain and resume the inner conversation. [Tool return and completion rules](https://casai.run/documentation/reference/llmagent_astool/?view=return#return)

<a id="guide-concurrency" name="guide-concurrency"></a>

## Orchestrate concurrent workflows

AI agents spend much of their time waiting for models, tools, APIs and databases. [CascadaScript](https://cascada.dev/cascada-script/) lets you express the logic in normal sequential code. The runtime follows logical dependencies: independent operations run concurrently, and each dependent operation starts as soon as its inputs are ready. Results retain sequential source ordering. Sequence intentional external effects with `!`; concurrency does not make unsynchronized shared state safe.

<a id="guide-script" name="guide-script"></a>

### Script

`Script` runs a Cascada workflow and returns its value. Use it to call components and combine data; the runtime follows logical dependencies between operations.

<!-- typecheck: script -->
```typescript
const totals = create.Script({
  inputSchema: z.object({ price: z.number(), quantity: z.number() }),
  schema: z.object({ subtotal: z.number() }),
  script: `
    var subtotal = price * quantity
    return { subtotal: subtotal }
  `,
});

console.log(await totals({ price: 12, quantity: 3 })); // { subtotal: 36 }
```

The main property is `script`. Call with context, or with a one-off script followed by context. Use `return` for strings, numbers, objects, arrays, or other supported workflow results. Output validation follows the shared [returned-value rules](#guide-returned-values).

`.loadsScript` loads a named script through a configured loader. `.asTool` and `.loadsScript.asTool` expose the workflow as a tool. Both inline and loaded scripts can call helpers or components from context.

A Script streams by returning a `stream` or `tstream` channel. This example declares an element stream with a [stream schema](#guide-stream-schemas):

> **Work in progress:** this example requires the planned Cascada native streaming integration.

<!-- typecheck-skip: native-streaming -->
```typescript
const guideTitles = create.Script({
  inputSchema: z.object({ topics: z.array(z.string()) }),
  schema: streamSchema(z.object({ title: z.string() })),
  script: `
    stream titles
    for topic in topics
      titles({ title: 'Guide to ' + topic })
    endfor
    return titles
  `,
});

for await (const item of await guideTitles({ topics: ['Solar', 'Wind'] })) {
  console.log(item.title);
}
```

Returning the channel returns the live stream; `titles.snapshot()` returns a completed array. Elements are parsed lazily before delivery, forwarding their schema-produced values, and Cascada terminates the native stream at its first error after any valid prefix. `collectStream(await guideTitles(...))` collects the array or propagates failure. Text output uses a distinct `tstream` channel with `textStreamSchema()` and collects into a string. Assigning `titles` takes a snapshot of the elements emitted before that assignment in source order. An ordinary output schema validates the resulting array/string; assigning a JavaScript stream retains its reference without collecting it.

A Script can also return a JavaScript async iterable produced by a context helper:

<!-- typecheck: script-iterable -->
```typescript
import { collectStream } from 'casai';

const numbers = create.Script({
  context: {
    makeNumbers: async function* () { yield '1'; yield '2'; },
  },
  schema: streamSchema(z.string().transform(Number)),
  script: 'return makeNumbers()',
});

console.log(await collectStream(await numbers())); // [1, 2]
```

See [Cascada script documentation](https://cascada.dev/cascada-script/) for language syntax and concurrency, and [composition examples](#guide-concurrency) below.

<a id="guide-function" name="guide-function"></a>

### Function

`Function` wraps JavaScript logic with reusable configuration and validation. Use it for application services, transformations, or SDK tools.

<!-- typecheck: function -->
```typescript
const normalize = create.Function({
  inputSchema: z.object({ text: z.string() }),
  schema: z.string(),
  execute: ({ text }) => text.trim().toLowerCase(),
});

console.log(await normalize({ text: '  HELLO  ' })); // hello
```

`execute` may be synchronous or asynchronous; the shared [input](#guide-shared-configuration) and [output](#guide-returned-values) rules apply. Without `inputSchema`, ordinary arguments beyond the configured private names are inferred from the callback. Declare intentional public overrides of configured fields in `inputSchema`.

A Function can inherit from a `Config` or another Function. If a child changes schemas or context incompatibly, provide an `execute` callback that matches the final configuration. Use `.asTool` to let an LLMAgent call the function; see [tools](#guide-tools) for execution context and validation behavior.

<a id="guide-template" name="guide-template"></a>

### Template

`Template` renders text with Cascada. Use it for prompts, reports, messages, or presentation without necessarily making a model call.

<!-- typecheck: template -->
```typescript
const receipt = create.Template({
  template: 'Order {{ orderId }} contains {{ count }} items.',
  inputSchema: z.object({ orderId: z.string(), count: z.number() }),
});

const text = await receipt({ orderId: 'A123', count: 3 });
console.log(text);
```

The main property is `template`. Call with context, or with a one-off template followed by context. Cascada resolves asynchronous context helpers during rendering; see [context in templates and scripts](#guide-context).

For a file or named resource, use `.loadsTemplate`:

<!-- typecheck: loaded-template -->
```typescript
import { FileSystemLoader } from 'casai';

const report = create.Template.loadsTemplate({
  loader: new FileSystemLoader('./templates'),
  template: 'report.njk',
});

console.log(await report({ title: 'Weekly report' }));
```

In this form, a one-off `template` is another resource name. `.asTool` and `.loadsTemplate.asTool` expose the rendered string as a tool result. Standalone templates default to no HTML escaping; set `renderOptions: { autoescape: true }` for HTML output.

Place components in context to call them from Cascada. Use scripts to assemble data and templates to format it.

<a id="guide-script-for-data-orchestration" name="guide-script-for-data-orchestration"></a>

### Script for Data Orchestration

This workflow creates a summary and extracts tags independently:

<!-- typecheck: orchestration -->
```typescript
const summarizeText = create.LLMAgent.withTemplate({
  model,
  inputSchema: z.object({ text: z.string() }),
  prompt: 'Summarize in one paragraph: {{ text }}',
});

const extractTags = create.LLMAgent.withTemplate({
  model,
  inputSchema: z.object({ text: z.string() }),
  prompt: 'Extract short topic tags from: {{ text }}',
  output: Output.array({ element: z.string() }),
});

const analyze = create.Script({
  inputSchema: z.object({ text: z.string() }),
  schema: z.object({ summary: z.string(), tags: z.array(z.string()) }),
  context: { summarizeText, extractTags },
  script: `
    var summary = summarizeText({ text: text }).output
    var tags = extractTags({ text: text }).output
    return { summary: summary, tags: tags }
  `,
});

const analysis = await analyze({ text: 'A document about battery recycling.' });
```

Both operations can run concurrently because neither depends on the other's result. The returned object waits for both. Use ordinary `var` values and direct returns when assembling structured data.

<a id="guide-template-for-presentation" name="guide-template-for-presentation"></a>

### Template for Presentation

<!-- typecheck: presentation -->
```typescript
const report = create.Template({
  template: `
Summary: {{ summary }}
Tags:
{% for tag in tags %}
- {{ tag }}
{% endfor %}
  `,
});

console.log(await report(analysis));
```

A template can also invoke an asynchronous component directly, for example `{{ summarizeText({ text: text }).output }}` when `summarizeText` is a non-streaming text LLMAgent supplied in its context. Casai doesn't detect LLMAgent results, so a template reads `.output` explicitly, as a Script does. Use JavaScript helpers in context for application-specific behavior; Cascada resolves their promises like component calls.

A streaming agent exposes an async iterable as `textStream`. Consume it with a supported template async loop, or select promised `output` when you need completed text:

```nunjucks
{% for chunk in writeText({ text: text }).textStream %}{{ chunk }}{% endfor %}
```

Omitted output and explicit `Output.text()` both give a promised string through native `output`. Use `textStream` for live chunks. Templates collect a text stream during complete rendering and forward its chunks during streaming.

<a id="guide-concurrency-ordering-and-recovery" name="guide-concurrency-ordering-and-recovery"></a>

### Concurrency, Ordering, and Recovery

Cascada is a separate language with JavaScript-like expressions and its own control-flow syntax. It does not use JavaScript `await` or `try/catch` inside a script. Independent statements and `for` iterations run concurrently, so source order alone does not sequence external side effects.

Use `for item in items of 3` to limit a script loop to three concurrent iterations. Use `each item in items ... endeach` for sequential iterations, or Cascada's `sequence` / `!` facilities for ordered access to stateful services. This concurrency control is separate from an LLMAgent's step limit and Embedder's batch settings.

A deliberately stateful/effectful implementation is a supported use case, not a requirement for a separate stateful-component API. Its application-owned service/session or implementation-owned state may persist across calls; Casai does not automatically store tool results or carry invocation state into later calls. Keep configuration and input bindings unchanged while operating on that authorized state. `!` orders the selected scope; it does not make the operation pure, grant permission to change private input bindings, or provide a global lock. Different wrappers that secretly write the same resource are not automatically recognized as one scope. JavaScript calls and native SDK tool execution do not pass through Cascada's `!`; those callers retain their own ordering and authorization responsibilities.

Sequential calls may reuse state after prior work has finished. Overlapping independent executions need application-managed ownership or coordination; the newer runtime does not enforce a cross-execution lock. Approval also does not deduplicate effects: replaying valid approved history in another SDK invocation can execute the operation again, even when the SDK signs that history. The application or service owns any required idempotency and cross-request deduplication.

Associate persisted conversation and approval history with the authenticated user/session. SDK approval signatures authenticate JSON-compatible public operation data; rich parsed values have native hashing and serialization limitations. Signatures do not bind an operation to private tool context such as the tenant, or authorize access to a requested resource. `toolChoice: 'none'` is a provider instruction. `activeTools` and tool-caller routing restrict fresh model calls but do not revoke registered calls already approved in history. Use the SDK's approval policy or service authorization when an operation must be denied.

Approval is also scoped to the model-loop call. A trusted Script, Template or Function that invokes another tool does not automatically run that child's model approval flow. If the outer operation needs approval, configure it there, and enforce essential resource permissions in the service.

Script failures propagate through dependent values while unrelated work can continue. Bind a result and use `is error` when you want a fallback:

<!-- typecheck: recovery -->
```typescript
const resilientSummary = create.Script({
  context: { summarizeText },
  inputSchema: z.object({ text: z.string() }),
  script: `
    var summary = summarizeText({ text: text }).output
    if summary is error
      summary = 'Summary unavailable.'
    endif
    return summary
  `,
});
```

A bare side-effect call discards its result, including a failure; bind and inspect it when the workflow must detect failure. Use direct return values for ordinary data, and channels when ordered concurrent collection is needed. See the [Cascada script reference](https://cascada.dev/cascada-script/) for recovery and sequencing rules.

<a id="guide-choosing-your-orchestration-strategy" name="guide-choosing-your-orchestration-strategy"></a>

### Choosing Your Orchestration Strategy

Choose the mechanism that expresses who controls the next operation:

| Mechanism | Best suited to |
| :--- | :--- |
| JavaScript / Function | Application logic, service integration, and explicit control flow |
| Script | A workflow you define, with dependencies and structured results |
| Template | Text preparation and presentation, including calls to helpers |
| LLMAgent tools | Operations the model chooses while responding to a task |
| Decision | Routing or evaluation through a configured set of questions |
| VoiceAgentBackend + AI SDK realtime client | Run a browser voice conversation with server-side session setup and private tools |
| VoiceAgentClient (planned) | Create independent browser sessions and observe their state from any UI or browser Cascada script |

These can be combined. A Script can call an LLMAgent that uses tools; an LLMAgent tool can run a Script or another LLMAgent; a Template can format the resulting data. Keep reusable application functions in context and expose them as tools when the model should decide whether to invoke them.

<a id="guide-interchanging-components-in-workflows" name="guide-interchanging-components-in-workflows"></a>

### Interchanging Components in Workflows

Keep the application operation's **input and returned value** stable, then put the selected implementation in a workflow's context. LLMAgent returns an SDK result; Template returns text; Script and Function return native values. A small adapter extracts the value the workflow needs from a model result. The workflow then depends on that value contract rather than a model-specific result envelope.

For a worked example that routes support tickets with rules, a model, or both, read [Change the implementation. Keep the workflow.](https://casai.run/posts/change-implementation-keep-workflow/).

<a id="guide-text-replacements" name="guide-text-replacements"></a>

#### Text Replacements

A text operation can use a Template, a string-returning Function or Script, or an LLMAgent adapter that extracts `.output`. Keep the accepted input and returned string consistent. Streaming is a separate contract: all replacements must return the expected stream and preserve its completion and error behavior. See [streaming contracts](#guide-streaming-contracts), including the current status of Template and Script streaming.

<a id="guide-output-schemas-and-structured-replacements" name="guide-output-schemas-and-structured-replacements"></a>

#### Output Schemas and Structured Replacements

LLMAgent's SDK `output` and Script/Function's native `schema` both return schema-produced application values. Each has one declared output-parsing boundary; Casai does not reparse SDK output. Templates stay text-only. Share `inputSchema`, helper signatures, and the application result type; SDK events, conversation history and the native Agent call protocol remain LLMAgent concerns. Matching types does not guarantee that two implementations make the same decisions.

<a id="guide-draft-review-and-revise" name="guide-draft-review-and-revise"></a>

### Draft, review and revise

Use a Script loop when a workflow should revise a result based on structured feedback. Keep a quality target and an iteration limit explicit, and return the final score so the caller can see when the limit was reached. [Draft, review, revise - with a stopping point](https://casai.run/posts/draft-review-revise/) walks through the complete workflow and its stopping rules.

<a id="guide-inputs" name="guide-inputs"></a>

## Prepare inputs and validate results

Keep authored code separate from the data it processes. Choose a template, script or function to prepare the component's main input, and declare public data with `inputSchema`. The [source modes](https://casai.run/documentation/reference/llmagent/?view=sources) and [inputSchema reference](https://casai.run/documentation/reference/llmagent/?view=config#property-inputSchema) describe the exact contracts.

Keep embedding values, reranking documents, image lists and Decision state stable until the call settles. Preparation can read these arrays after the call starts. Casai accepts frozen lists and copies the outer list where the SDK requires a mutable array. Nested document and media objects can still be shared.

<a id="guide-shared-configuration" name="guide-shared-configuration"></a>

### Shared Configuration

Pass a flat settings object to a factory. The resulting component exposes its resolved reusable settings as `.config`; a [Config](#guide-configuration) or compatible parent component can supply inherited settings. Supported `.run()` overrides apply to one invocation.

| Configuration part | Purpose |
| :--- | :--- |
| `context` | Application defaults and private dependencies, such as helpers or clients. Call data combines with these to form one prepared context for the body, prompt preparer and hooks |
| `inputSchema` | The application input contract. Select declared public defaults, merge call data, then parse before execution; private dependencies stay outside this schema |
| Source / implementation | The component's main property: `template`, `script`, Function `execute`, or LLMAgent `prompt` with its selected modifier. Other operations use their [own input property](https://casai.run/documentation/reference/llmagent/?view=sources) |
| Output contract | Describes the produced application value, using `schema`, SDK `output`, or an implicit/native contract as shown [below](#guide-returned-values) |
| Operation settings | Model, tool, rendering and execution controls supported by that component |

`inputSchema` is optional for ordinary components. Its declared fields identify public input and which configured values callers may override. Merge those defaults with call input, parse once, then assemble parsed application values with private bindings. Calls/configuration use schema input types; implementations receive parsed types. Configured defaults can satisfy required fields. With no input schema, configured names remain private, while ordinary calls can supply other application fields. See [input and output validation](#guide-input-and-output-validation) for transforms, extra fields and collision protection.

Context is available on every LLMAgent form, including literal text with no hooks. It need only be supplied when required input remains after defaults. Template and Script use it as their execution context; Function receives it as its callback argument; LLMAgent shares it between prompt preparation and [request/step hooks](#guide-application-context-and-hooks). Schemas and context settings can be inherited through the same configuration rules.

Native SDK Agent entry points spell the application input `options`. Casai configuration and `.run()` use `context`. A tool exposes the fields declared by its effective input schema and can use `toolContextSchema` for [trusted tool context](#guide-tool-execution-context).

<a id="guide-context" name="guide-context"></a>

### Context

The shared [context](#guide-shared-configuration) can contain values, synchronous or asynchronous functions, promises, and other components. In templates and scripts, Cascada resolves asynchronous values when their results are needed:

<!-- typecheck: template-context -->
```typescript
const orderStatus = create.Template({
  template: 'Order {{ id }}: {{ getStatus(id) }}',
  inputSchema: z.object({ id: z.string() }),
  context: {
    getStatus: async (id: string) => `ready for collection (${id})`,
  },
});

console.log(await orderStatus({ id: 'A123' }));
```

These helpers use the same [application input and private-binding rules](#guide-input-and-output-validation) as other components; Cascada adds asynchronous evaluation of the prepared values.

<a id="guide-adding-capabilities-with-modifiers" name="guide-adding-capabilities-with-modifiers"></a>

### Adding Capabilities with Modifiers

Modifiers are properties of the factory, applied before creating the component: `create.LLMAgent.withTemplate(...)`. Input modifiers select how the main property is prepared; `.asStream` and `.asTool` select how the component exposes its result.

- [`.withAudio`](#guide-recorded-audio-and-optional-codecs): Select ordinary supplied-audio input for Transcriber/Translator, replacing inherited media or source preparation. Config supports this direct-input selection too.
- [`.withText`](#guide-text-and-template-modifiers): Select literal input without rendering. It accepts the component's plain input forms, including LLMAgent messages and Embedder string arrays. LLMAgent uses this mode by default.
- [`.withTemplate`](#guide-text-and-template-modifiers): Render inline Cascada text with context, retaining any surrounding native message or image-prompt structure.
- [`.withScript`](#guide-script-and-function-modifiers): Execute an inline Cascada script to prepare the component's input.
- [`.withFunction`](#guide-script-and-function-modifiers): Call a JavaScript function with context to prepare the component's input.
- [`.loadsText`](#guide-text-and-template-modifiers): Load literal text from a named resource through the configured loader.
- [`.loadsTemplate`](#guide-text-and-template-modifiers): Load a named Cascada template through the configured loader, then render it with context.
- [`.loadsScript`](#guide-script-and-function-modifiers): Load a named Cascada script through the configured loader, then execute it to prepare input.
- [`.loadsAudio`](#guide-recorded-audio-and-optional-codecs): Prepare audio using the runtime's audio backend. Node.js can open media paths and URLs. Browsers can open supported recordings and HTTP(S) URLs, or prepare an `AudioBuffer` or described PCM.
- [`.asStream`](#guide-streaming) returns a live result on LLMAgent, Transcriber, SpeechGenerator and Translator. Template streaming is planned for Phase 9.
- [`.asTool`](#guide-tools): Expose the component as a tool a language model can invoke, while keeping it directly callable.

A modifier changes the type of the [main property](#guide-creating-and-calling-components), not its name, so an LLMAgent's input is always `prompt`. With `.loadsText`, `.loadsTemplate` or `.loadsScript`, that value is a resource name resolved by the configured [loader](#guide-loader). With `.loadsAudio`, `audio` supplies the recording or media reference directly to the runtime's audio backend.

<a id="guide-text-and-template-modifiers" name="guide-text-and-template-modifiers"></a>

### Text and Template Modifiers

Use a template when the input is text with variables, helper calls, or includes. Configured `context` supplies private bindings and explicitly declared public defaults. `inputSchema` parses caller data merged over those public defaults; other configured bindings stay outside validation. Here `language` is a private configured binding, so callers supply `text` but cannot override `language`:

<!-- typecheck: template-prompt -->
```typescript
const translate = create.LLMAgent.withTemplate({
  model,
  prompt: 'Translate to {{ language }}: {{ text }}',
  context: { language: 'Spanish' },
  inputSchema: z.object({ text: z.string() }),
});

console.log((await translate({ text: 'Good morning' })).output);
```

Inline multimodal templates use the SDK's own prompt shapes. Casai renders their text fields and retains image/file parts, masks, roles, order and metadata. For an LLMAgent, put the new message in `prompt`:

<!-- typecheck: multimodal-template -->
```typescript
const inspectPhoto = create.LLMAgent.withTemplate({
  model: visionModel,
  inputSchema: z.object({ focus: z.string() }),
  prompt: [{
    role: 'user',
    content: [
      { type: 'text', text: 'Describe {{ focus }} in this photo.' },
      { type: 'image', image: new URL('https://example.com/photo.png') },
    ],
  }],
});

const description = await inspectPhoto({ focus: 'the furniture' });
```

Only text in the selected template source is rendered. Attachments, tool arguments/results, application data and existing `messageHistory` stay literal. Native `.generate()`/`.stream()` calls also keep their conversations literal. Loaded templates still load a string; a script/function preparer can combine a rendered Template with attachments when needed.

<a id="guide-script-and-function-modifiers" name="guide-script-and-function-modifiers"></a>

### Script and Function Modifiers

Use a script for a preparation workflow, or a JavaScript function for logic such as formatting, fetching data, or calling an API. The function may be asynchronous. It receives the prepared context; the [execution-metadata API](#guide-tool-execution-context) exposes options such as `abortSignal` through that context's `_toolOptions` property:

<!-- typecheck: function-prompt -->
```typescript
const summarize = create.LLMAgent.withFunction({
  model,
  inputSchema: z.object({ paragraphs: z.array(z.string()) }),
  prompt: ({ paragraphs }) => `Summarize this document:\n${paragraphs.join('\n\n')}`,
});

const summary = await summarize({ paragraphs: ['First paragraph.', 'Second paragraph.'] });
```

For an LLMAgent, scripts and functions can return text, a single model message, or message arrays that retain roles, tool messages, and media parts. Their returned text is not templated again. Inline templates can render text within one or more native messages; standalone Template produces text.

Forward the preparer's signal when fetching input:

<!-- typecheck: async-prompt -->
```typescript
const summarizeDocument = create.LLMAgent.withFunction({
  model,
  inputSchema: z.object({ documentId: z.string() }),
  prompt: async ({ documentId, _toolOptions: { abortSignal } }) => {
    const response = await fetch(`https://example.com/documents/${encodeURIComponent(documentId)}`, {
      signal: abortSignal ?? null,
    });
    if (!response.ok) throw new Error(`Document request failed: ${response.status}`);
    return `Summarize this document: ${await response.text()}`;
  },
});
```

The same `context._toolOptions` property is available to specialized function preparers, such as those opening audio. Casai checks cancellation before starting the backend; external work must cooperate with the signal.

<a id="guide-combining-modifiers" name="guide-combining-modifiers"></a>

### Combining Modifiers

Use modifiers in this order:

1. At most one input modifier (`.with...` or `.loads...`).
2. Optionally select one delivery modifier. Use `.asStream` on LLMAgent, Transcriber, SpeechGenerator or Translator, or `.asTool` where a completed tool result is available.

For example, `create.LLMAgent.withTemplate.asStream(...)` streams an ordinary agent; `create.LLMAgent.withTemplate.asTool(...)` exposes a generation-only tool. `.asStream` and `.asTool` cannot be combined on any component, including through inheritance or Config.

Two input modifiers cannot be combined. Script and Function have no `.asStream` because their schema declares whether they return a stream. Ordinary audio tools can collect one native streaming execution to return a completed value; they never combine `.asStream` with `.asTool`. An indefinitely open input cannot produce a completed tool result.

Unsupported combinations have no corresponding factory property; TypeScript reports them and JavaScript sees `undefined`.

<a id="guide-input-and-output-validation" name="guide-input-and-output-validation"></a>

### Input and Output Validation

Matching configured values, including inherited values, satisfy required fields on ordinary and tool calls. Declare the complete application input schema; Casai accounts for configured defaults when determining which call arguments are optional. Public arguments override bound tool-context defaults, which override configuration, before the combined input is parsed.

When an argument is missing, `inputSchema` validates the selected configured application value, overlaid by a bound tool-context value when present. A supplied argument replaces that fallback before validation. For configured numeric `factor: 3` without a context override, omission validates `3`, supplying `5` validates `5`, and supplying `'bad'` fails. Parse completed application input together so cross-field checks and transforms work normally. Unrelated configured/context dependencies remain outside this parse. Casai does not filter caller extras before parsing; it rejects retained private collisions afterward, including keys introduced by transforms. Binding creates a new descriptor for fixed defaults without changing the component; it preserves parsed public SDK arguments and native approval behavior.

The [shared configuration](#guide-shared-configuration) and [returned-value reference](#guide-returned-values) define schema settings and result shapes. Optional `toolContextSchema` validates the separate trusted-tool input described in [tool execution context](#guide-tool-execution-context).

Every schema boundary uses its produced value: input, trusted context, output, or stream element. Defaults, stripping, coercions, and transforms affect the invocation; Casai does not write parsed results into shared configuration or caller context. Resolve named configured public defaults and call/model arguments before one input parse. Other configured bindings stay outside the parser, so unrelated inherited values survive a strict input schema. Reject retained private-name collisions before ordinary context merging; no second author-written input schema or silent private-value restoration is needed. Producers/configuration use schema input types where retained; implementations/consumers use output types and ordinary merge precedence. Explicit native SDK tools retain their output-based context typing, including erased raw-input limitations.

Explicit SDK `Output` and tool objects retain native interfaces, parsing, and transformations. Casai does not rewrite hidden schemas or reparse their results. Casai's own preparation and execution leave supplied context, nested data, configured values, and shared defaults unchanged; native parser behavior, including `.readonly()` freezing, is preserved as described below.

Custom schema callbacks must be **pure**: check or compute a value without changing data they receive, changing shared data, or performing external operations. This applies to validators, refinements, preprocessors, transforms, and default/catch factories. If a transform changes an object or array, return a new one. Copy any nested object you change as well; unchanged parts can stay shared:

<!-- typecheck: pure-transform -->
```typescript
const profileSchema = z.object({
  profile: z.object({ name: z.string(), city: z.string() })
    .transform(profile => ({
      ...profile,
      name: profile.name.trim(),
    })),
});
// Do not assign to profile.name inside the callback.
```

Ordinary Zod object/array parsing already creates new containers, so Casai does not copy them again. Some values can still be shared, including clients, values accepted without structural parsing, and objects returned by schema defaults. Casai preserves the SDK/Zod parser's behavior: `.readonly()` can freeze a shared input or default, and the installed Zod 4 can also freeze an invalid input before reporting a validation error. Native SDK Agent has the same behavior. Casai adds no copying or schema restrictions to prevent it. To avoid freezing shared defaults, return a fresh object, such as `.default(() => ({ enabled: true }))`; create fresh nested objects too if those will be affected. Custom callbacks, including validators supplied through SDK schema interfaces, must still leave received/shared data unchanged and return replacements for changes.

Private binding protection is separate from JavaScript freezing. `Object.freeze(toolContext)` prevents changes to that container's own properties, but does not freeze nested objects, disable a database client's operations, or prevent a new merged object from containing an attacker-supplied replacement. Casai's private-argument checks remain necessary. Do not treat a frozen input as proof that a Cascada managed copy is read-only, either. No automatic deep-freezing of application contexts or clients is part of this contract.

Casai application context schemas accept and produce objects. Templates/scripts support object schemas with refinements and object-producing transforms, including async parsing, as well as SDK object schemas with validators. Configured default selection still requires discoverable raw field declarations. JSON Schema metadata alone does not supply runtime checking. Script/Function output schemas may describe primitive, array, object, or declared stream results. Without an output schema, a Script result is typed as `unknown`, since its source can return arbitrary JavaScript values; Function instead infers its callback return. Zod is re-exported as `z` from `casai` as well as being available from `zod`.

Casai schemas support Zod 4 Classic/Mini, SDK schemas, lazy SDK schemas and Standard Schema. Direct Zod 3 schemas are rejected. Native third-party tools and SDK `Output` specifications retain the SDK's schema support. Local validation does not itself require JSON metadata; configured public defaults need discoverable input-field declarations, and model tools also need JSON Schema metadata.

Configuration may supply some required fields and the call supplies the rest. Resolve those values using the existing merge rules, then validate the merged application context once:

<!-- typecheck: input-defaults -->
```typescript
const welcome = create.LLMAgent.withTemplate({
  model,
  prompt: 'Welcome {{ name }} in {{ language }}.',
  inputSchema: z.object({ name: z.string(), language: z.string() }),
  context: { language: 'English' },
});

await welcome({ name: 'Ada' }); // Configured language satisfies the schema.
await welcome({ name: 'Ada', language: 'French' }); // Call-time override.
// welcome() is a type error: name is still required.
```

The shorthand caller and `.run({ context })` use the same input types. A supplied field must match `inputSchema`; a required schema field may be omitted when resolved configuration supplies it. Inherited values count too. Unrelated configured dependencies do not become caller parameters or caller requirements. For a strict schema requiring numeric `value` and `factor`, configured `{ factor: 3, db }` permits `{ value: 2 }` and `{ value: 2, factor: 5 }`, rejects a string factor, still requires `value`, and rejects a caller-supplied `db`. An open schema retains its extra-field types for unrelated names; the composed caller signature must reject identifiable private collisions without making configured dependencies public. Execution settings such as `abortSignal` remain outside `.run()`'s application `context`.

For example, a schema can convert a string without modifying the caller's object:

<!-- typecheck: parsed-input -->
```typescript
const increment = create.Function({
  inputSchema: z.object({ count: z.string().transform(Number) }),
  execute: ({ count }) => count + 1, // count is a number here.
});

const supplied = { count: '2' };
console.log(await increment(supplied)); // 3
console.log(supplied.count); // Still the original string '2'.
```

Ordinary calls and `.run()` resolve source maps, parse final application input, and execute with the produced values plus private/trusted bindings. Do not merge raw schema-governed defaults back afterward. SDK compatibility methods and calls without an effective prompt skip source loading/rendering, but still prepare and validate application context. History alone does not skip a configured prompt. Casai owns this context preparation before model dispatch.

Each immutable binding pairs its descriptor with the raw incoming context used to select public defaults. Its schema awaits asynchronous preparation when necessary; a separate binding may have a different descriptor. Parsed public input enters native records, UI history, and subsequent model requests. Other configured bindings are never automatically copied there, even for open schemas. A retained extra field remains public input and cannot replace a private binding; the [tool execution context contract](#guide-tool-execution-context) explains absent optional names and runtime declarations. The original component schema and shared tool definitions stay unchanged.

The tool descriptor also annotates supported JSON-valued public defaults with JSON Schema `default` when their effective source is configuration. A bound-context override prevents advertising the configured value as the fallback; private and incoming context values are never added as default annotations. This does not run application validation, certify an invalid configured placeholder, or modify the original schema in `.config`.

Making a configured argument omittable removes it from the advertised schema's required list while leaving it available for overrides. This can make a previously compatible schema fail a provider's strict mode: [OpenAI strict schemas require all properties to be required](https://developers.openai.com/api/docs/guides/function-calling#strict-mode). Use a compatible non-strict setting for omission-based configured defaults. Casai preserves your strict setting and the provider's errors; it does not silently remove overrideable fields or change the setting.

Configured public defaults remain subject to the final merged parse: an omitted argument can expose an invalid placeholder, while a valid override can repair it. Explicit `{ language: undefined }` replaces the configured public entry before parsing, allowing a schema default to apply or a required schema to reject it. An undeclared configured `db`, including `undefined`, stays outside that parser and cannot be replaced by a retained public extra. Explicitly declare `db` in `inputSchema` to make it public and overrideable.

Direct calls can select defaults from declared fields in a one-level union of object schemas. Casai reads the branch field names without choosing a branch before validation. Union tools support private dependencies, but public defaults that require projecting a union tool schema are unsupported. Local validation without configured defaults does not require declaration discovery.

Default-aware tool projection supports independent object-root requirements. Unsupported root composition, references, or property-presence/count constraints fail before execution; asynchronous metadata can defer this error until first use. If projection removes a root required field, schemas containing `$ref` in any schema-valued position are unsupported, including nested or recursive references. Literal `$ref` keys in data are unaffected. Nested references remain supported when the root required list is unchanged and the root constraints are supported. The restriction applies only when Casai projects a schema for configured declared defaults, not to unchanged native SDK tools. Provider strict-mode constraints still apply. In particular, OpenAI's strict function schemas require every property to be required, which conflicts with optional/defaulted fields even in native SDK tools. Casai preserves native behavior without nullable sentinels or a strict-mode workaround.

Approval continuations revalidate public arguments with the current tool configuration. Keep declared configured defaults stable for the same approval: changing a default can prevent execution with an SDK tool-error result even while the model continues. Rebuilding a tool with the same public defaults and different trusted `toolsContext` is supported. Request-specific trusted values belong there; public application inputs can remain public. Casai does not rewrite history to bypass native approval validation.

SDK UI helpers validate history against `agent.tools` before invoking the agent or its `prepareCall`. For approval continuation, configure the matching public defaults on the agent passed to the helper; changing them only in `prepareCall` is too late. A mismatch can reject the UI request before the agent runs.

A default factory is a function such as `.default(() => [])` that creates a fallback value. SDK/Zod conversion can evaluate pure default factories while building the tool's JSON Schema description, as well as during parsing. Do not rely on a factory running only once or only when a tool executes. Casai does not trial-parse incomplete configuration to discover fields or defaults, and metadata conversion must not supply cached invocation context. The actual call still parses its final merged input and uses that result.

Casai-owned direct, `.run()`, and injected-runner argument failures reject with `ValidationError`, retaining the validation cause; Cascada may wrap that rejection through its normal script/render error path. Actual SDK tool validation keeps native SDK errors such as `InvalidToolInputError`. Callback execution errors retain their native behavior.

Script/Function `schema` parses completed values and returns the produced result. Stream schemas parse elements lazily in the existing consumer pass and forward parsed elements. Application context is prepared before prompt rendering and `prepareCall`; both preparation hooks receive its parsed values. Reuse SDK/Cascada parsing already performed for that same boundary rather than adding another pass. See [shared output schemas](#guide-output-schemas-and-structured-replacements).

When migrating a schema-less component that accepts arbitrary template variables, use an open schema to retain unrelated inputs. A plain `z.object({ name: z.string() })` strips an undeclared `extra` at runtime, and closed-shape call types reject it. `z.looseObject` preserves it:

<!-- typecheck: open-input -->
```typescript
const greeting = create.Template({
  template: 'Hello {{ name }}! {{ extra }}',
  context: { name: 'World' },
  inputSchema: z.looseObject({ name: z.string() }),
});

await greeting({ name: 'Ada', extra: 'Welcome.' }); // Hello Ada! Welcome.
await greeting({ extra: 'Welcome.' });             // Hello World! Welcome.
```

Declare only fields intended to be public: an open schema still cannot replace an undeclared configured dependency. Use a stripping or strict schema instead when dropping or rejecting unrelated fields is intentional. Collision diagnostics identify protected key names, never their configured values; those names must not contain secrets. Supplying the same value as a private binding is also rejected, avoiding an equality-based guessing channel.

Context parsing and rendering failures reject before model execution. Stream elements are parsed as they are consumed; a failure ends iteration after any valid prefix. Native streams retain Cascada's error behavior, and complete returns fail rather than exposing a partially failed value. Casai does not deep-clone arbitrary JavaScript data; schema callbacks must leave shared values unchanged.

Prepared inputs are checked against the selected operation: model messages for LLMAgents, text or text arrays for Embedder, audio for transcription, and so on. Binary and live-stream inputs retain their native values.

<a id="guide-configuration" name="guide-configuration"></a>

## Share configuration

A [Config](https://casai.run/documentation/reference/config/) groups the settings components have in common. Derive specialized components without changing the shared configuration.

`Config` groups the [shared configuration properties](#guide-shared-configuration) and compatible operation settings for reuse. Pass it as the second factory argument to inherit them:

<!-- typecheck: config-inheritance -->
```typescript
const defaults = create.Config({
  model,
  maxOutputTokens: 500,
  context: { language: 'English' },
});

const summarizer = create.LLMAgent.withTemplate({
  prompt: 'Summarize in {{ language }}: {{ text }}',
  inputSchema: z.object({ text: z.string(), language: z.string() }),
}, defaults);

const shortSummarizer = create.LLMAgent.withTemplate({
  maxOutputTokens: 150,
}, summarizer);

console.log((await shortSummarizer({ text: 'A document to summarize.' })).output);
```

A `Config` can be partial. Children supply fixed configuration requirements; the ordinary call supplies operation inputs it accepts, such as an unconfigured source, required context fields, or streaming audio format. A finished callable must already have fixed settings such as required registered-tool context. Overrides apply to one invocation. Components can inherit from compatible components, using their original `.config` rather than projected SDK tool properties. Local settings take precedence according to these rules:

| Property | Inheritance behavior |
| :--- | :--- |
| `context`, `filters`, `tools`, `toolsContext` | Merge by key; a child entry replaces the same parent entry |
| `loader` | Try child loaders first; `raceParent(...)` tries both together and `overrideParent(...)` uses only the child. See [combining loaders](#guide-combining-loaders). |
| Streaming mode on LLMAgent and audio components | Use `.asStream` to enable it. Every child of a streaming parent keeps streaming mode. |
| Other properties, including `model`, `prompt`, schemas, `output`, `renderOptions`, and `providerOptions` | Replace the whole value |

Key merging is shallow. A child `context: { settings: { language: 'French' } }` replaces the entire inherited `settings` value. A `toolsContext` entry similarly replaces that tool's whole context value.

Omitting a property inherits it. Explicit `undefined` clears ordinary replacement properties. For merged maps, an omitted, empty, or `undefined` whole map retains inherited entries; an explicitly `undefined` entry replaces that entry. Loaders have [separate rules](#guide-combining-loaders). These rules apply to configuration inheritance; in call-time arguments, `undefined` means not supplied.

Tool definitions merge only by tool name: a supplied definition replaces the whole inherited definition, never its individual fields. A tool entry set to `undefined` or `null` removes that tool after resolution. For example, `tools: { search: undefined }` removes inherited `search` while retaining other tools. Remove cleared entries before exposing the effective SDK tool registry or passing it to the SDK; infer tool names and required tool context from that same effective registry. This is a tool-registry rule, not a reason to remove ordinary null/undefined application data.

Keep shared fragments compatible with their consumers. A context-only Config can be shared by a Script and an LLMAgent; language-model settings require an appropriate model component. Source/implementation and output settings follow the [shared configuration and return contracts](#guide-components). Incompatible inherited properties are rejected along with incompatible local ones.

SDK callbacks stored in `Config` need explicit parameter or function types: a fragment does not select the component that owns events such as `onEnd`. The completed component validates inherited callbacks and infers callbacks supplied as overrides. For example, an Embedder's `onEnd: event => ...` override receives the native embedding event, including its configured `runtimeContext` type. Schema-driven `execute` callbacks and function-mode source preparers still infer application context from the fragment's schemas and context.

<a id="guide-inspecting-configuration" name="guide-inspecting-configuration"></a>

### Inspecting Configuration

`Config` and every callable component, including `Function` and tool forms, expose resolved configuration through `.config`:

<!-- typecheck: config-inspection -->
```typescript
console.log(shortSummarizer.config.maxOutputTokens); // 150
console.log(shortSummarizer.config.context);         // { language: 'English' }
```

`.config` contains original schemas and the unwrapped implementation callback, including `.config.execute` on Function. Tool forms expose derived SDK-required properties on the callable: their public `execute` is the SDK tool entry, while `.config.execute` remains the implementation used by inheritance. Use inheritance or per-call settings instead of mutating a shared component. Set `debug: true` for configuration and invocation diagnostics.

<a id="guide-shared-execution-rules" name="guide-shared-execution-rules"></a>

### Shared Execution Rules

- **Calls and composition:** Every callable has `.run()` for named inputs and supported execution settings, with the same result contract as its ordinary call. Put components or application functions in context to [call them from workflows](#guide-calling-tools-from-coded-components).
- **Invocation isolation:** Casai's merging, preparation and execution leave shared configuration and caller data intact. Derive a component or use call overrides to select different settings.
- **Effects:** Schema callbacks stay pure. Component bodies may operate on authorized application state or perform external effects; sequence effectful Cascada calls with `!`. Independent invocations need application-level coordination for shared state.
- **Modifier inheritance:** Every component inherits its parent's modifiers, including through `Config`: source mode, `.asStream` and `.asTool` where supported. `Config` also exposes `.withText`, `.withTemplate`, `.withScript`, `.withFunction` and the three `.loads…` selectors, plus `.loadsAudio` for audio owners, followed by compatible streaming/tool modifiers. For example, `Config.withTemplate.asTool(...)` prepares a reusable tool fragment. An explicit source modifier replaces the inherited source mode; plain `Config(...)` preserves it without choosing a default. Select every mode through modifiers: `promptType`, `streaming` and `asTool` are not configuration properties, even when assigned undefined. Internal metadata retains the selection through inheritance and configuration spreads. Same-named fields inside application schemas/context remain data. Streaming and tool mode stay enabled; no reverse modifiers are provided. Unsupported inherited settings are rejected, not silently discarded. A fragment cannot enable both streaming and tool mode.
- **Configuration unions:** A call must work in every possible source mode. An Embedder with configured text/function alternatives supports `embedder()` and `.run({ headers })`; text/template alternatives also accept shared string replacements. You do not need to narrow the configuration before constructing the component.
- **Streaming.** LLMAgent, Transcriber, SpeechGenerator and Translator inherit streaming mode, and `.asStream` enables it. Script and Function declare stream output through `schema`. Independently invoked components keep their own modes. [Streaming](#guide-streaming)
- **Tool adaptation:** `.asTool` exposes completed application output to a model, collecting declared finite streams where necessary. Direct calls retain their normal result and mode. See [using components as tools](#guide-tools).

Template, Script and Function keep these native value contracts. LLMAgent's non-tool forms additionally implement the [SDK Agent and chat UI protocol](#guide-interfaces).

Select reusable source and tool behavior on `Config` itself. Both agents below render the template and expose a tool interface:

<!-- typecheck: config-source-tool-modifiers -->
```typescript
const shared = create.Config.withTemplate.asTool({
  model,
  inputSchema: z.object({ topic: z.string() }),
  prompt: 'Explain {{ topic }}.',
});
const beginner = create.LLMAgent({ instructions: 'Use everyday language.' }, shared);
const technical = create.LLMAgent({ instructions: 'Use technical terminology.' }, shared);
await beginner({ topic: 'solar power' });
await technical({ topic: 'solar power' });
```

<a id="guide-tools" name="guide-tools"></a>

## Use tools and delegate tasks

Append `.asTool` to a supported factory to let a language model invoke it. Supply a `description` explaining when to use it and an `inputSchema` describing the model-provided arguments.

An LLMAgent tool remains callable and has `.run()` and `.config`, but it is an SDK Tool, not an SDK Agent: it has no Agent `id`/`version` or `.generate()`/`.stream()` methods. Keep the non-tool agent for SDK UI helpers, and derive a matching `.asTool` component when the same behavior is needed as a tool. Derivation leaves the original agent unchanged. This separates the SDK's incompatible Agent and function-tool identity contracts.

Every field declared in a tool's `inputSchema` is model-controlled, including fields a host supplied through SDK `options` when using the Agent form. To keep an identifier such as `userId` trusted, remove it from the tool's public schema and supply it through private configuration or [trusted tool context](#guide-tool-execution-context). A configured or tool-context default alone does not protect a still-public field.

LLMAgent tool arguments supply its application context. To turn named fields into prompt text, configure `.withTemplate`, `.withScript`, or `.withFunction` (including loaded template/script forms). The application owns that source; a model field named `prompt` never automatically overrides it. To deliberately use a field as the whole literal prompt, configure a function that returns it.

A plain `.asTool` uses a configured literal prompt; `.loadsText.asTool` uses a configured resource name. Both can accept declared context fields for hooks, such as `language`, or an empty input schema such as `z.object({})` when no public data is needed. Their ordinary application calls retain the usual explicit source overrides.

<!-- typecheck: agent-tool -->
```typescript
const summarizeTool = create.LLMAgent.withTemplate.asTool({
  model,
  description: 'Summarize a supplied document in one paragraph.',
  inputSchema: z.object({ text: z.string() }),
  prompt: 'Summarize this document in one paragraph: {{ text }}',
  output: Output.object({ schema: z.object({ summary: z.string() }) }),
});

const assistant = create.LLMAgent({
  model,
  tools: { summarize: summarizeTool },
  stopWhen: isStepCount(5),
});

// A direct component call still returns the full generation result.
const summary = await summarizeTool({ text: 'A document to summarize.' });
console.log(summary.output.summary);
```

`.asTool` accepts native function-tool settings such as `metadata`, `strict`, `inputExamples`, `toModelOutput`, and SDK input hooks, with the SDK's own types and callback protocols. Complete-input hooks receive parsed public input; input-delta hooks retain raw text. Configure approvals through the owning LLM's `toolApproval`.

For Function, Template and Script tools, `providerOptions` configures the tool descriptor. For LLMAgent and specialized model-operation tools, it configures the inner SDK operation and is not forwarded to the outer tool descriptor.

When invoked as a tool, an LLMAgent runs generation, checks completion and returns native parsed output. Streaming LLMAgent tools are unsupported. Template tools return text; Script/Function tools retain native result/finite-stream collection. Ordinary LLMAgent tool calls return the full generation result.

<a id="guide-specialized-components-as-tools" name="guide-specialized-components-as-tools"></a>

#### Specialized Components as Tools

Configuration and payload are separate. Only schema-declared fields from `config.context` provide public defaults; bound `toolsContext[toolName]` defaults override them, and supplied payload fields override both. This shallow merge is parsed by `inputSchema`. Undeclared context bindings remain private dependencies and cannot be replaced by payload fields. No other configuration fields enter the payload, and payload properties are never merged into configuration. Names such as `prompt` and `model` can be application fields without becoming configuration settings. Authored sources and prepared operation inputs are outside this schema boundary.

Every specialized `.run()` accepts a separate `context` payload. For an ordinary component, shorthand supplies the native source and operation arguments. Provide any required payload through `config.context` or `.run({ context, ...settings })`. A plain `.asTool` component also accepts its payload directly. For a SpeechGenerator tool with a `text` field in its schema, call `speak({ text: "hello" })` in JavaScript or `speak(text="hello")` in Cascada. Both forms parse the payload once. An explicit invocation source takes priority over the parsed input field, which takes priority over the configured source. A plain tool treats an object argument as payload. To supply a structured source, use `.run({ prompt: nativeBundle, context })`. Ordinary calls return the family's application result, including locally completed audio. Registered tool helpers return the tool projection shown below.

In a specialized tool's plain literal form, including explicit `.withText`, its arguments are the operation input. Template/script/function and loaded executable-source forms take preparation context and keep their configured source/resource. `.loadsAudio.asTool` also retains a configured source; use an explicit Function/Script workflow for dynamic native resources. `.withText` also selects literal input when deriving from a rendered parent; writing it explicitly does not discard the model's operation arguments. The tool result goes to your application and the chat UI, and `toModelOutput` supplies the model-facing representation. Media results use native content parts where supported, rather than turning success into a fixed string:

| Component | Tool arguments without a modifier | The model receives | The application and UI receive |
| :--- | :--- | :--- | :--- |
| LLMAgent | Declared application input | Completed text/JSON | Completed text or parsed structured application value |
| Decision | `{ state }` | Decision answers | Decision answers |
| Reranker | `{ query }`; candidates come from `documents` or a preparer | Native `{ originalIndex, document, score }` ranking entries | The same entries |
| ImageGenerator | `{ prompt }` | The generated images, as image content | Images as `{ mediaType, base64 }` |
| VideoGenerator (planned for Phase 8) | `{ prompt }` | Video file content where the calling model supports it | Files as `{ mediaType, base64 }` |
| Transcriber | Plain tools: `{ audio }` containing a URL parsed to native `URL`; `.loadsAudio.asTool`: declared context with configured audio | Transcript text | Transcript text, segments, language, and duration |
| SpeechGenerator | `{ text }` | Native audio file content using SDK media information, subject to receiving adapter/model support; optional formatting | Serialized audio; the collected-stream path also retains its emitted format/rate |
| Translator | Configured recording with an empty schema, or an explicit preparer/resource input | Translated text by default; optional `toModelOutput` packages known-format audio | Completed source/translated text, serialized audio and optional duration |

<a id="guide-multimodal-tool-schemas" name="guide-multimodal-tool-schemas"></a>

##### Multimodal tool schemas

Use supported schemas to declare media properties, including mixed text/media objects, optional fields and arrays. For encoded JSON data, MIME metadata describes the value:

<!-- typecheck: multimodal-media-schema -->
```typescript
const mediaSchema = z.object({
  image: z.base64().meta({ contentMediaType: 'image/png' }),
  audio: z.base64().meta({ contentMediaType: 'audio/wav' }),
  video: z.base64().meta({ contentMediaType: 'video/mp4' }),
});
```

These fields can be used in `inputSchema`, or in the returned-value `schema` of Script/Function. The SDK's JSON Schema conversion preserves their MIME and base64 metadata. Use ordinary `.optional()`, `z.array(...)` and nested objects for other shapes. MIME metadata describes the bytes; it does not decode or certify their file contents. A URL uses `z.url()`; a host `File` can use `z.file().mime('image/png')` or the corresponding audio/video MIME type. The calling model and its native protocol must support the actual input representation. Schema annotations do not make the model generate binary media or resolve attachments.

Map returned media to native content using `toModelOutput`. This keeps the structured result for the application and gives the model actual image content, where its adapter/model supports it. Here `pngBase64` is supplied by the application; the model supplies only the caption:

<!-- typecheck: multimodal-media-tool -->
```typescript
const captionedImage = create.Function.asTool({
  description: 'Return the available image with a caption.',
  context: { image: pngBase64 },
  inputSchema: z.object({ caption: z.string() }),
  schema: z.object({
    caption: z.string(),
    image: z.base64().meta({ contentMediaType: 'image/png' }),
  }),
  execute: ({ caption, image }) => ({ caption, image }),
  toModelOutput: ({ output }) => ({
    type: 'content',
    value: [
      { type: 'text', text: output.caption },
      { type: 'file', mediaType: 'image/png',
        data: { type: 'data', data: output.image } },
    ],
  }),
});
```

Audio/video use the same native file-content structure with their actual media type and accurate encoding. A base64 field left in ordinary JSON is not automatically interpreted as media. Explicit SDK tools retain their native `outputSchema`; Casai has no universal setting by that name. LLMAgent's native structured `output` is separate from generated files; a JSON schema property does not capture those files.

Some language models generate images as native media parts alongside text. Ordinary LLMAgent results retain those files in `result.files`. For a tool that returns both data and media, use `Function.asTool`: call the agent once, select its output and files, and supply a `toModelOutput` that maps the returned files to native content. The application chooses its result shape and any validation. Casai does not strip media fields from the model schema or insert generated files into structured output.

Here `mediaModel` supports native media generation. The receiving model must also support the returned file types:

<!-- typecheck: agent-media-function -->
```typescript
const mediaAgent = create.LLMAgent({ model: mediaModel });
const generateMedia = create.Function.asTool({
  description: 'Generate the requested media.',
  inputSchema: z.object({ prompt: z.string() }),
  schema: z.object({
    text: z.string(),
    files: z.array(z.object({ base64: z.base64(), mediaType: z.string() })),
  }),
  execute: async ({ prompt }) => {
    const result = await mediaAgent(prompt);
    return {
      text: result.text,
      files: result.files.map(file => ({
        base64: file.base64,
        mediaType: file.mediaType,
      })),
    };
  },
  toModelOutput: ({ output }) => ({
    type: 'content',
    value: [
      { type: 'text', text: output.text },
      ...output.files.map(file => ({
        type: 'file' as const,
        mediaType: file.mediaType,
        data: { type: 'data' as const, data: file.base64 },
      })),
    ],
  }),
});
```

Native `result.files` and provider tool results are distinct. OpenAI's built-in image-generation tool in `@ai-sdk/openai@4.0.108` puts its images in provider tool results. An application Function tool can inspect ordinary `result.toolResults` and deliberately select such media. A formatter on an LLMAgent tool receives only its completed text/structured value and cannot recover omitted files or provider receipts.

Casai forwards native media and preserves native errors and warnings. Working media routes must actually deliver the content. Some current adapters instead warn and drop files or stringify them; Casai cannot universally detect or repair this inside an opaque adapter. Those routes do not provide supported native media delivery. See [media tool compatibility](#guide-media-tool-compatibility) for inspected behavior. The SDK has no portable tool-result modality capability query: `supportedUrls` controls URL fetching, not tool-media support. The native adapter can reject a known unsupported representation before making its HTTP request; otherwise the provider may reject it. MIME annotations alone do not justify rejecting a reusable JSON schema, and a generic wrapper cannot verify how every third-party adapter serializes its input.

Tool arguments are JSON. A model can send a prompt or available URL/reference, but media returned by one tool is not automatically attached to the next tool call. Explicit preparers can accept any schema-declared application payload and resolve it using trusted application dependencies. Casai adds no media registry or implicit uploads.

Media support must exist in both the receiving model API and its SDK adapter. The dedicated image, speech and video generation operations do not themselves run a tool loop; their script/function preparers can call registered tools. Use LLMAgent for a language-model operation that supports media generation and tool calling in the required combination. Its tool result remains the completed text or structured value. A custom `toModelOutput` replaces the component default and receives that tool value; explicit composition can call a base formatter. An application Function tool may instead return selected media from an ordinary agent call. No extra model execution or media store is needed.

<a id="guide-media-tool-compatibility" name="guide-media-tool-compatibility"></a>

##### Media tool compatibility

Media content types alone do not establish working delivery to a model. The following adapter observations are version-specific; they do not constitute a runtime capability catalog.

| Adapter | Observed tool-result handling | Audio/video implication |
| --- | --- | --- |
| `@ai-sdk/anthropic@4.0.96` | Retains inline images/PDFs; warns and drops inline audio/video file parts | Inline audio/video delivery is unsupported |
| `@ai-sdk/openai@4.0.108`, Chat | Stringifies tool content, including base64 | Native media delivery is unsupported on this path |
| `@ai-sdk/openai@4.0.108`, Responses | Maps images to `input_image` and other files to `input_file` | Tested `gpt-6-luna` route rejects `audio/mpeg` tool output with HTTP 400 |
| `@ai-sdk/google@4.0.128`, Interactions | Sends inline audio with its MIME and bytes as a top-level `function_result` | Request verified locally. Hosted recognition on this route and video reception still need separate checks. |
| `@ai-sdk/google@4.0.111`, generateContent | Retains inline audio/video in function responses on native model paths supporting response parts | Both `gemini-3.1-flash-lite` and `gemini-3.8-flash` identified the spoken color and number in two different MP3 (`audio/mpeg`) tool results without receiving transcripts |

The table records inspected behavior; it is not a promise to certify every adapter version or repair unsupported routes. Choose an adapter/model route verified for the actual media format. A custom formatter can deliberately return text or an application reference instead. Schema metadata does not grant media transport, and no generic Casai preflight can promise an error for an adapter that silently discards content.

<a id="guide-tool-operation-arguments" name="guide-tool-operation-arguments"></a>

##### Tool operation arguments

Model arguments supply operation input or preparation data. Keep SDK settings in the component configuration. A plain specialized tool's schema declares only its documented input fields, such as `prompt`, `audio`, `query` or `text`. For example, if a SpeechGenerator tool makes `text` optional, give it configured text or a schema default. A transform that removes a required field also needs a fallback. An ImageGenerator can use configured images without a prompt.

Field-value transforms can trim `prompt` or convert a plain Transcriber tool's URL string into a native `URL`. Set `download: createDownload({ maxBytes })` to apply the SDK's address checks and local byte limit on that route. `.loadsAudio` uses separate media loading. Use an explicit preparer for custom argument names.

<!-- typecheck: image-tool-preparer -->
```typescript
const draw = create.ImageGenerator.withFunction.asTool({
  model: imageModel,
  description: 'Generate an image from a description.',
  inputSchema: z.object({ description: z.string() }),
  prompt: ({ description }) => description,
});
```

Loaded-text tools retain their configured resource. Native tool callbacks such as `toModelOutput` can use declared arguments even when the loaded text is fixed. Omit the input schema for a tool with zero public arguments. These fields do not become resource-name or model-settings overrides.

Plain schemas cannot declare settings such as `n`, `size`, `topN`, `model` or `providerOptions`; application-call positional parameters do not publish those settings to the model. To expose a model-selectable setting, use an application Function tool that validates the public choice and maps it to the operation's `.run()` call.

The model receives images as image content in the tool result, so no prompt rewriting is needed. Anthropic models and OpenAI's Responses API read such images; providers that can't read images in tool results reject or flatten them, and the SDK has no capability flag Casai could check in advance. For those models, set the SDK tool option `toModelOutput`, which `.asTool` accepts, to return text instead.

Transcription tool results contain only `text`, `segments`, `language`, and `durationInSeconds`. Provider responses, headers, warnings, and provider metadata remain available on ordinary native results, but are excluded from tool results and their UI history.

Base64 image/audio results can make saved and replayed UI history large. Image content may also be sent to the model again when that history is replayed. `toModelOutput` changes the model-facing form, not the execution result stored in the UI. For media storage or delivery, an application Function tool can store native generated bytes and return a reference or URL instead:

<!-- typecheck: image-storage-tool -->
```typescript
const makeIllustration = create.Function.asTool({
  description: 'Create an illustration and return its stored URL.',
  inputSchema: z.object({ prompt: z.string() }),
  context: { illustrator, mediaStore },
  execute: async ({ prompt, illustrator, mediaStore }) => {
    const result = await illustrator(prompt);
    return Promise.all(result.images.map(async image => ({
      mediaType: image.mediaType,
      url: await mediaStore.put(image.uint8Array, { mediaType: image.mediaType }),
    })));
  },
});
```

`mediaStore` is your application storage service. Returning URLs reduces the JSON history payload; it does not remove model image-processing costs if your formatter still supplies image content. For editing an uploaded image, prefer named attachment arguments and a preparer that resolves them to native image input. Native JSON-compatible encoded-image inputs also remain possible where the schema permits them; ordinary JavaScript callers can pass native bytes directly.

An LLM exposed as a tool must finish its own workflow within that tool execution. If it pauses for an inner approval, a client tool without `execute`, or a deferred provider result, the tool adapter rejects and the outer SDK records a tool error. The adapter exposes neither the inner history nor its pending approvals to the outer agent. Such tools are allowed because the pending path may never be taken or approval may be automatic. If the application must manage an inner pause, invoke that agent directly and retain its result/history for explicit continuation.

Components selected with `.asStream` cannot also be tools. Ordinary Transcriber, SpeechGenerator and Translator tools return completed results, collecting native streaming internally when the resolved request shape selects it. LLMAgent tools use generation only, and Template tools return complete text. Script/Function schema-declared stream results are collected. VoiceAgentBackend has a separate session lifecycle and no implicit collection adapter. Plain SDK tools also work in an LLMAgent's `tools` map.

An SDK tool can yield preliminary results from an async generator. When called through a coded component's injected tool wrapper, a directly returned generator is consumed once and returns its final yielded value, following the [SDK convention](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling#preliminary-tool-results). Explicit SDK tools retain native result normalization, including the installed SDK's treatment of a promise resolving to an iterable as a single final value. Casai component tools require a declared stream kind: text joins into a string, and elements collect into an array. They reject an undeclared root async iterable instead of returning it to the SDK or guessing how to collect it. Progress updates are not collected into application data.

<a id="guide-calling-tools-from-coded-components" name="guide-calling-tools-from-coded-components"></a>

#### Calling Tools from Coded Components

Template, Script, and Function call reusable operations as normal context methods. An LLMAgent can expose the same implementation as an SDK tool, allowing the model to choose when to call it. Native components need only the callable helper in `context`:

<!-- typecheck: coded-tools -->
```typescript
const numberInput = z.object({ a: z.number(), b: z.number() });
const multiplyNumbers = create.Function({
  inputSchema: numberInput,
  execute: ({ a, b }) => a * b,
});

const calculatorSettings = {
  inputSchema: numberInput,
  context: { multiply: multiplyNumbers },
};

const scriptedCalculator = create.Script({
  ...calculatorSettings,
  script: 'return "Product: " ~ multiply({ a: a, b: b })',
});
const codedCalculator = create.Function({
  ...calculatorSettings,
  execute: async ({ a, b, multiply }) => `Product: ${await multiply({ a, b })}`,
});

console.log(await scriptedCalculator({ a: 6, b: 7 })); // Product: 42
console.log(await codedCalculator({ a: 6, b: 7 }));    // Product: 42

const multiplyTool = create.Function.asTool({
  description: 'Multiply two numbers.',
}, multiplyNumbers);
// Supply tools: { multiply: multiplyTool } to an LLMAgent.
```

A Template can use the same helper in `{{ multiply({ a: a, b: b }) }}`. Helpers can also be grouped under `context: { helpers: { multiply: multiplyNumbers } }` and called as `helpers.multiply(...)`.

Component context inputs use one object with named fields. JavaScript and Cascada both accept object literals; Cascada also accepts keyword arguments. For a component supplied directly in context, either Cascada spelling works:

```cascada
lookupOrder({ orderId: 123, quantity: 2, accountId: 1 })
lookupOrder(orderId=123, quantity=2, accountId=1)
```

Both pass the same named data. Use one spelling per call: keywords supply the whole context object, so combining them with a positional context object, as in `lookupOrder({ orderId: 123 }, quantity=2)`, is rejected rather than merged. Fields are matched by name, optional fields can be omitted, and schema/property order has no calling semantics. Casai does not expand input fields into positional arguments such as `lookupOrder(123, 2, 1)`. The input schema decides which fields are rejected, stripped, or retained. An implementation receives the ordinary merge of configured bindings and parsed input, as described [below](#guide-tool-execution-context).

Existing positional main-input, source, context, and history forms remain unchanged. For example, a Template still accepts `(template, context)`, and Cascada keyword arguments can supply its final context object: `greeting('Welcome {{ name }}.', name='Ada')`. Source overrides can also use explicit names: `greeting.run({ template: 'Welcome {{ name }}.', context: { name: 'Ada' } })`.

A tool with no effective `inputSchema` accepts an empty object. Its `.config` retains the authored settings. An omitted child schema inherits the parent's schema. Set `inputSchema: undefined` to clear it, or supply a new schema to declare different public arguments. This works for every tool family, including Template and Script. Configure everything the operation needs, such as both the query and the documents for a zero-argument Reranker tool.

Template, Script, and Function also accept configured `tools` and `toolsContext`. Required registered-tool context must be configured, directly or through inheritance, so shorthand calls are usable. `.run()` accepts compatible inputs for one invocation. Each run captures its effective map and creates immutable Casai tool bindings. After context/schema preparation, a fresh shallow context receives wrappers for unshadowed executable tool names. SDK and coded calls in the same binding use the same descriptor: its schema owns default merging/parsing, and its executor owns private bindings and completed output. Casai root streams are collected there; a plain SDK preliminary stream yields only its final value to the coded caller. Different bindings may have different derived descriptors, while component definitions, original schemas, configured context, and shared environments remain unchanged:

The [configuration merge rules](#guide-configuration) apply to coded registries too: replacing an inherited tool replaces its whole definition; setting its entry to `null` or `undefined` removes it. Removed tools have no injected wrapper or required `toolsContext` entry. Coded `.run()` can override context for the fixed tools but cannot change their definitions.

<!-- typecheck: model-script-tools -->
```typescript
const tools = { multiply: multiplyTool };

// The model decides when to call multiply:
const modelCalculator = create.LLMAgent({ model, tools, stopWhen: isStepCount(3) });
// The script calls it directly, with the same validation and result:
const fixedCalculator = create.Script({ tools, script: 'return multiply(a=6, b=7)' });
```

A plain SDK `tool()` with an `execute` handler works too; without a model caller, it receives a generated `toolCallId`, an empty `messages` array, parsed `options.context`, and the caller's cancellation signal supplied through `.run()` or an owning SDK tool call. Deliberately configured context properties shadow injected tools, even when their value is `undefined`, `null`, or a non-function. Retained caller fields can shadow executable registered names only when explicitly declared public in `inputSchema`; an open schema does not authorize an undeclared collision. Stripped extras leave the wrapper available. This protection also applies to transform-created names and no-schema input, without reserving every Cascada built-in. Calling a shadowing non-function fails normally, without tool fallback. This does not remove the tool from the model's tool registry; use another registration name if both bindings are needed. Code-driven calls do not apply model approval policies or manufacture chat tool events. A component exposed as a model tool can therefore invoke an approval-gated tool through its injected wrapper without approval; when that inner effect needs human confirmation, require approval on the exposed outer tool.

Function and `.withFunction` callbacks infer these injected helpers. Casai tool helpers accept raw public arguments, including fields made optional by configuration, and return completed tool values: a string/array for declared streams or an application value for an LLM tool. Calling a component supplied directly in `context` retains its ordinary result instead. Native SDK tools keep their supported input shapes, including scalar or array arguments; the object-context requirement belongs to Casai components. Tools without a local `execute` handler have no injected callable.

Putting a component in `context` instead calls the component itself, with its own validation and full result: an LLMAgent in context returns its full SDK result, while its tool execution returns the completed parsed output. SDK tool execution adds the SDK's argument parsing, execution metadata, and approval lifecycle; see [tool execution context](#guide-tool-execution-context).

<a id="guide-tool-execution-context" name="guide-tool-execution-context"></a>

#### Tool Execution Context

**Casai tools have closed top-level public input.** Every public parameter must be explicitly declared in `inputSchema`. Unknown raw arguments fail before application parsing/preprocessing, including with a stripping `z.object`. Open-root/catchall tool schemas are rejected, including root `z.record` schemas; use a named object shape at the root. Dynamic keys belong inside a declared field such as `attributes: z.record(z.string(), z.string())`. This applies to direct/named calls on the tool component, SDK registration/binding and injected helpers. SDK/Standard schemas need explicit closed object input metadata, with local enforcement independent of provider strict mode. Ordinary non-tool components and native third-party tools retain their schema behavior; `toolContextSchema` need not be closed.

Use one application `inputSchema` to declare public arguments. Casai selects declared defaults, merges raw arguments over them, and parses the complete input once. It then combines parsed public values with private bindings and checks for private-name collisions before execution. The closed raw boundary blocks arbitrary top-level injection, including absent private names. Trusted code must still keep nested public data separate from trusted identity and must not deliberately publish private dependencies through prompts/results or public declarations.

Configured values need no separate schema merely to be available to an implementation:

<!-- typecheck: private-tool-context -->
```typescript
const scale = create.Function.asTool({
  description: 'Scale a number by the configured factor.',
  context: { factor: 3 },
  inputSchema: z.object({ value: z.number() }).strict(),
  execute: ({ value, factor }) => value * factor,
});

console.log(await scale({ value: 2 })); // 6
console.log(await scale.run({ context: { value: 2 } })); // 6
// Supplying factor fails because this inputSchema rejects that field.
```

To make configured `factor` a public, overrideable input, explicitly declare it in `inputSchema`. An open schema alone must not turn a private configured dependency into an overrideable model argument. A child's input schema does not validate or restrict the whole inherited context; extra configured dependencies remain available.

For ordinary components with open input, actual private context properties are identifiable without a context schema, including own properties whose values are `undefined`. Supported existing context declarations can also reserve absent optional names. Types can describe an optional field that is absent at runtime: `{}` annotated as `{ userId?: string }` does not itself reserve `userId` during runtime validation. Do not trust an arbitrary public extra as authenticated identity. Represent optional trusted fields at runtime, for example `{ userId: authenticatedUser?.id }`, or declare them in a supported `toolContextSchema`. Casai does not infer private names from erased types or arbitrary callback code.

**Tool strict mode is provider generation control, not a global SDK validation mode.** The installed AI SDK does not enable it by default. With `strict` omitted, its OpenAI Chat adapter omits the field, while its OpenAI Responses adapter explicitly sends `strict: false`. This differs from calling the Responses API directly, where omission attempts strict schema normalization and may fall back to non-strict mode. Set `strict: true` explicitly on compatible tools/providers; see [OpenAI's strict-mode contract](https://developers.openai.com/api/docs/guides/function-calling#strict-mode).

Casai's raw argument boundary rejects an undeclared root `userId` even without provider strictness. Provider strictness does not govern JavaScript/Cascada calls, supplied history, input transforms or later SDK refinement. Local validation and the post-parse private-binding checks remain active independently of the provider setting.

Named configured public defaults participate in input parsing: configured `{ language: 'en', db }` supplies required input `language` even for `{}` arguments, without publishing undeclared `db`. Inherited values work too. Required in complete application input does not mean required from the caller. Immutable per-run binding preserves this behavior when incoming tool context supplies public defaults too. An open schema does not publish private configuration or allow model arguments to replace the private `db` binding. JavaScript and Cascada can supply non-JSON values where their schemas permit; actual model transport retains SDK/provider constraints.

Casai `.asTool` configuration accepts optional `toolContextSchema`. It validates incoming tool context, not `config.context`. Casai has no `contextSchema` configuration alias; its SDK descriptor exposes the same schema under the native name. This is a Tool interface property, not an Agent property. Every owner with a tool registry can configure `toolsContext` and supply per-invocation overrides. Casai owners bind descriptor/context pairs automatically. Direct native SDK integrations supplying public input defaults through context use `bindToolContext` to create the matching descriptor and raw context, as shown below. SDK history revalidation also checks declared raw names; root keys introduced by a transform cannot be replayed as raw arguments merely because a stripping schema could discard them. The bare tool descriptor supports private-only native `toolsContext` without binding. Public-input overlap requires explicit binding and can otherwise fail at execution after approval.

Top-level `contextSchema` is forbidden in Casai factory configuration and reusable `Config` fragments, including inherited configuration. Types reject it, and runtime construction throws `ConfigError` directing you to `toolContextSchema`, even if the wrong key is explicitly `undefined` or both names are supplied. Native SDK tools inside `tools` retain their valid `contextSchema` property. An ordinary application field named `contextSchema` inside `config.context` is unaffected.

<!-- typecheck: tool-context -->
```typescript
const contextualScale = create.Function.asTool({
  description: 'Scale a number by an application-provided factor.',
  context: { factor: 3 }, // Makes the ordinary caller usable.
  inputSchema: z.object({ value: z.number() }).strict(),
  toolContextSchema: z.object({ factor: z.number() }).strict(),
  execute: ({ value, factor }) => value * factor,
});

const scalingDefinition = create.Config({
  tools: { scale: contextualScale },
  inputSchema: z.object({ value: z.number() }),
  script: 'return scale(value=value)',
});

const scalingWorkflow = create.Script({
  toolsContext: { scale: { factor: 3 } },
}, scalingDefinition);
console.log(await scalingWorkflow({ value: 2 })); // 6
console.log(await scalingWorkflow.run({
  context: { value: 2 },
  toolsContext: { scale: { factor: 5 } },
})); // 10
console.log(await scalingWorkflow({ value: 2 })); // Still 6
```

Here `context: { value: 2 }` is input to the workflow; the script passes `value` as the registered tool's public argument. `toolsContext.scale` is a separate application-supplied input to that tool invocation. The wrapper captures the effective entry for this run and forwards it through the SDK's context channel. It does not assign to `scalingWorkflow.config`, change `contextualScale`, or remember `factor: 5` for another call. This is explicit argument passing, not persistent tool memory. An LLM can supply the public tool arguments; the application supplies the `toolsContext` map. A coded workflow can supply both, while keeping their roles explicit.

Required execution configuration must be bound when constructing the finished callable, directly or through inheritance. Reusable `Config` fragments may remain incomplete. An explicit `.run()` setting such as `toolsContext` or `abortSignal` has its own contract; it is not an application field admitted by `inputSchema`. Runtime schemas validate effective invocation values, without schema-requiredness probes at creation. Building a callable per request currently creates a fresh Cascada environment and recompiles inline source on first use; compatible compilation sharing is an optional optimization, not a context-sharing guarantee.

An ordinary `contextualScale({ value: 2 })` uses configured factor and does not run `toolContextSchema`, including its defaults. Types require the finished component to supply the dependencies needed for ordinary calls. Registry bindings preserve `undefined` versus `{}` and parse incoming context to select public defaults; configured dependencies are not substituted into that schema. Binding preparation is lazy and can validate advertised tools before model selection. SDK input hooks, approval, and execution still validate context independently with the original schema. Casai does not cache parsed context across those native stages. Injected calls through a Casai binding reuse its already-parsed fixed context instead; objects produced by context defaults remain shared and read-only within that binding. Plain SDK tools without a Casai binding retain per-call parsing and their separate `options.context` protocol.

Casai-owned binding-context failures have a stage-only public error message. The native cause can contain private values and is for trusted diagnostics. This matters on approval continuation too: streaming can emit tool errors before any model request, and UI error handlers may publish their text. Native SDK-owned context validation retains its native behavior.

Source priority is arguments over tool context over configuration. Binding selects named public defaults from configuration and parsed incoming context, then the original input schema parses those defaults plus arguments. Only that schema controls caller admission. Execution combines private bindings with parsed public input without restoring raw names removed by transforms.

For configured `factor: 3`, bound context `{ factor: 5 }`, and omitted arguments, the effective value is `5`; explicit caller `factor: 3` produces `3`, and explicit `7` produces `7`. Configured or bound defaults can satisfy required complete-input fields; making the schema optional is not a replacement for completing and parsing the input. The binding's entire context stays fixed across tool calls and SDK steps. A separate run may create a different binding without changing the component. Native `prepareStep` context replacement is unsupported for an existing Casai binding; plain SDK tools retain native behavior.

**Native SDK registration:** a Casai owner binds its registry automatically. To register a Casai tool directly with an SDK agent and also supply incoming context, create the matching pair with `bindToolContext`:

<!-- typecheck: bound-tool -->
```typescript
const scaleByFive = contextualScale.bindToolContext({ factor: 5 });
const agent = new ToolLoopAgent({
  model,
  tools: { scale: scaleByFive.tool },
  toolsContext: { scale: scaleByFive.context },
});
```

`bindToolContext(rawContext)` returns a fresh readonly `{ tool, context }` pair and leaves the component unchanged; another pair can bind a different value concurrently. Register both values together and keep the pair fixed for the whole run, including in `prepareStep`. Here `factor` is private because it is absent from `inputSchema`, so a bare descriptor can also accept it through native context. Binding is required when incoming context supplies public defaults; a bare descriptor cannot use incoming context to revise already validated public arguments. `context` keeps the raw input type. When `toolContextSchema` transforms its input, the SDK's `toolsContext` type expects the parsed type, as it does for native transforming tools, so that registration needs a type assertion. A Casai owner receiving the bound descriptor in `tools` reuses its existing binding and requires the matching pair's `context` as its `toolsContext` entry. Use the component itself, not its bound descriptor, as a configuration parent.

When a tool registry contains the component itself, each Casai invocation binds it afresh. With the native SDK, bind request-specific context once per request and keep the pair together for that run. If bound-context validation fails transiently, call `bindToolContext(rawContext)` again and register the fresh pair. The SDK caches the schema promise on each descriptor, including descriptors retained from `agent.tools`.

**Testing tools:** to test configured defaults, incoming tool context and validation together, call the tool through an owning Casai component or a mock-model `ToolLoopAgent` using the matching pair above. Calling `tool.execute(input, options)` directly follows native SDK executor semantics: it expects already parsed arguments/context and skips argument preparation. Ordinary component calls test ordinary semantics; they do not exercise incoming tool context. No separate public execution helper is needed.

**Execution metadata:** Function, Script, Template, and `.withFunction` all read an always-present reserved `_toolOptions` property from their prepared context. This replaces the separate Casai callback options argument and the old `_toolCallOptions` variable. Native `options.context` is flattened into application context and omitted from `_toolOptions`; the other native execution fields retain their SDK names/types, including optional `experimental_sandbox`. Ordinary calls have `{}` or their explicit `abortSignal`; SDK calls add native `toolCallId` and triggering `messages`; injected calls inherit the caller's native options (including signal and sandbox), replacing the ID and using `messages: []`. Each injected tool selects its own trusted `toolsContext` entry. These messages are not the result's assembled `messageHistory`, and SDK `runtimeContext` is not implicitly forwarded.

Function and `.withFunction` infer `_toolOptions` as the shared exported `ComponentExecutionOptions` type. It is derived from the SDK, with native `context` omitted and call ID/messages optional because the same callback also handles ordinary calls:

<!-- typecheck: execution-options-type -->
```typescript
import type { ToolExecutionOptions } from 'ai';

type SDKToolOptions = Omit<ToolExecutionOptions<unknown>, 'context'>;
type ComponentExecutionOptions =
  Omit<SDKToolOptions, 'toolCallId' | 'messages'> &
  Partial<Pick<SDKToolOptions, 'toolCallId' | 'messages'>>;
```

Applications normally use the inferred type; reusable helpers can import `ComponentExecutionOptions` from Casai rather than repeat this definition. Native SDK tool executors still receive the full SDK options type, with required tool metadata and separately typed `context`.

<!-- typecheck: execution-options -->
```typescript
// factor comes from configuration or tool context.
execute: ({ value, factor, _toolOptions }) => {
  _toolOptions.abortSignal?.throwIfAborted();
  return value * factor;
}
```

Casai supplies `_toolOptions` after application parsing/merging, so it needs no input-schema declaration and cannot be replaced by caller/configured data. It never authorizes skipping validation. The actual execution metadata is not inserted into SDK public arguments/history. Components must not mutate it or its referenced data. Plain SDK tools retain their native `execute(input, options)` contract, including `options.context`; the Casai descriptor also receives those native options before adapting them for its body.

Pass selected application fields to another component, for example `child({ value })`. Forwarding the whole execution context can fail a child's strict schema because it includes private dependencies, `_toolOptions`, and injected helpers. Returning that whole context can also publish those values, including native messages; tool results should contain the intended application output. No automatic output redaction is implied.

Incoming tool context is not automatically forwarded to an inner registry. A Function bridge can pass it explicitly to a reusable Script or Template through that component's `.run()` settings:

<!-- typecheck: forward-cancellation -->
```typescript
// pipeline is an existing component with a registered lookup tool.
execute: ({ id, db, _toolOptions }) => pipeline.run({
  context: { id },
  toolsContext: { lookup: { db } },
  abortSignal: _toolOptions.abortSignal,
})
```

Each call creates its own binding; the pipeline and its compiled source can be reused. An injected tool call itself supplies application arguments, not another tool-context map. Cascada code can likewise call a component made available in its context through `.run()` when explicit nested settings are needed.

Tool definitions and `toolsContext` merge by tool name through configuration and supported call overrides. Each supplied tool-context entry replaces that tool's whole context value. SDK tool execution supplies already-parsed arguments/context, and Casai's `execute` wrapper does not validate them again. Injected wrappers normalize named/keyword arguments, removing Cascada's `__hasKeywordArgs` marker before validation, then validate once before execution. This also applies to plain SDK tools and strict schemas; direct component calls use the same argument normalizer and their own preparation boundary. Adding or changing tool contracts requires deriving a compatible component.

<a id="guide-tool-approvals-and-continuation" name="guide-tool-approvals-and-continuation"></a>

#### Tool Approvals and Continuation

Use `resume(history, options?)` to continue a conversation without loading or rendering another prompt. Supply approval decisions through `approve`; use the other options for context and supported execution settings. It returns the same SDK result as an ordinary call, including `messageHistory`.

`resume()` belongs to non-tool LLMAgents, including `.asStream`. `.asTool` components do not expose it; they complete their tool execution and return a value.

An LLMAgent can return control when a tool needs approval or an external result. A larger `stopWhen` limit does not resolve that pending input. With SDK 7, use `toolApproval` for an approval policy:

<!-- typecheck: approvals -->
```typescript
const reviewCalculator = create.LLMAgent({
  model,
  tools: { multiply }, // The Function tool from the LLMAgent example.
  toolApproval: { multiply: 'user-approval' },
  stopWhen: isStepCount(5),
});

const pending = await reviewCalculator('Use multiply to calculate 37 times 29.');
const decided = new Set(pending.content.flatMap(
  part => part.type === 'tool-approval-response' ? [part.approvalId] : [],
));
const settled = new Set(pending.content.flatMap(
  part => part.type === 'tool-result' || part.type === 'tool-error' ? [part.toolCallId] : [],
));
const requests = pending.content.flatMap(
  part => part.type === 'tool-approval-request'
    && !decided.has(part.approvalId) && !settled.has(part.toolCall.toolCallId) ? [part] : [],
);
```

The call returns these requests; it does not remain open waiting for a person. Save this fresh paused step's request list together with its complete `messageHistory` and raw context/tool-context inputs as one conversation revision. Restore that record to show the requests after a reload or restart. Update the saved list with the history when recording decisions, external results or a later pause: display requests without a recorded decision or result, matching approval selection. Automatic requests normally have decisions; an automatic request missing its decision and result remains selectable. When rebuilding from history, use the active segment and last-write ID lookup described below rather than treating old step content as current state. Collect decisions against the displayed revision. If the user approves all displayed requests, pass their IDs explicitly:

<!-- typecheck: continuation -->
```typescript
const result = await reviewCalculator.resume(pending.messageHistory, {
  approve: requests.map(request => request.approvalId),
});
console.log(result.output);
```

Before applying a human decision, check the displayed revision against the application's authoritative conversation and coordinate concurrent updates. A stale tab's `approve: true` can approve new requests the person never saw. Explicit IDs reject resolved/unknown selections, but if the displayed IDs remain pending alongside a new request, the array denies that unseen request. IDs therefore do not replace a revision check. This persistence/concurrency check belongs to the application; `resume()` adds no revision option or pending-list service.

`resume(history, options?)` accepts `readonly ModelMessage[]` and starts a new invocation from saved history without rendering a prompt or adding a user turn. It does not reconnect to a live stream like the SDK UI client's `resumeStream()`. Its options are:

| Field | Contents |
| :--- | :--- |
| `context` | Application input, merged with configured defaults and validated as usual; required when configuration does not supply the necessary values |
| `approve` | `true` approves all remaining requests; `false` or `[]` denies all; a readonly ID array approves listed requests and denies the rest; omission, `undefined` or `null` supplies no decision |
| Execution settings | Applicable per-call settings such as `abortSignal`, `timeout`, tool settings and hooks |

To continue the **same paused turn**, retain its raw application `context` and any per-call `toolsContext` inputs alongside the history, then reuse or reconstruct them for resume. Required renderer fields still need their original values even though rendering is skipped: supply the actual earlier `message`, not a placeholder that changes what hooks see. Store raw schema input, not parsed hook output, and keep configured public defaults compatible. The application owns this record; Casai does not recover it from history. Reconstruct nonserializable trusted services as needed. Keep approved public arguments and defaults stable; private dependencies may change between requests.

Retain or deliberately reconstruct policy-dependent per-call settings too, such as `runtimeContext`, `toolApproval` and tool overrides. For local execution, the SDK re-evaluates policy using the continuation's inputs and messages; its last message may be a tool approval response. Current policy can deny a person's approval and skip local execution while the model still answers. Reconstruct current trusted authorization deliberately; do not treat an old runtime context as proof of continuing permission. Provider decisions need application authorization before forwarding.

Omitting `approve`, or explicitly passing `undefined` or `null`, supplies no new decisions and leaves approval handling to the SDK. Unanswered local approvals normally fail natively; a provider approval can be ignored without sending a decision. Cascada `none` and an unset decision variable produce null, so an unset variable does not catch a forgotten provider decision. Null never means denial or approval. IDs are `approvalId` values, not message or tool-call IDs. Repeated selector entries count once; unknown and already-resolved selections reject. These checks interpret the shorthand; they do not validate existing history or guarantee SDK execution. Supplying context or history with results never implicitly approves unrelated work. Per-request reasons can use native SDK messages.

When you supply `approve` or call `denyPendingApprovals(history)`, each new decision requires a matching tool call after the latest user or system message. A request that refers only to a previous turn's call raises `ValidationError` before tool execution. You can resume a history containing recorded decisions by omitting `approve` and letting the SDK process them. [Approval plan](../api-surface-improvements-plan.md#3-keep-approval-decisions-in-their-turn-and-simplify-tool-execution)

When nothing is undecided, `approve: true`, `false` and `[]` add no decisions and still continue the conversation normally, including any already-approved work awaiting execution. They do not skip the next model step or make duplicate submissions idempotent. A nonempty list containing resolved IDs still rejects.

For results produced by a client or background worker, put native encoded `tool-result` parts in the final tool message alongside any matching approval responses. Preserve call IDs, tool names and provider metadata. Calls with recorded results need no new approval decision, and Casai does not reformat those results. Supply any tools still needing execution through configuration, supported call overrides or `prepareCall`.

Cascada keywords supply the options object: `agent.resume(history, approve=true, context={ topic: 'x' })`. Unlike ordinary shorthand calls, application data must be nested in `context`: writing `topic='x'` here makes it a setting and may silently leave the configured topic in use. JavaScript options variables can carry the same mistake. History stays positional; do not combine a positional options object with keywords. Resume options reject `prompt`, `messageHistory`, native `messages` and native `options`. For a new user message, use the source-appropriate data path described below; rendered agents receive user text through their configured context field.

Resume copies the history array and, when adding decisions, the final tool message and its content array. Other messages, parts, inputs, outputs and metadata remain borrowed: leave them unchanged until the invocation finishes, including stream consumption. Approval selections are consumed synchronously before asynchronous preparation. Casai does not deep-clone or freeze history.

New approval decisions apply to the segment after the last user/system message and exclude already-decided or result-bearing requests. Automatic requests normally have recorded decisions, which exclude them too; an automatic request without a decision or result remains selectable. Casai extends the final tool message when adding decisions, preserving native transport fields, and adds no empty message. It leaves existing message placement and decisions unchanged. Resume adds approval responses; the SDK creates any needed denial results in `responseMessages`. Empty history alone does not reject: `resume([])` still validates context and lets `prepareCall` supply messages; the SDK rejects if the final conversation remains empty. Hooks can replace messages and tools through their existing contract.

Supplied history follows the SDK's approval and tool-result protocol. Casai adds the requested decisions without repairing existing messages. If definitions reuse an ID, the last request/call definition in the supplied history is used, matching SDK lookup. Missing call definitions follow native validation after hooks, just like other history errors.

`resume()` generates, or streams on an `.asStream` component. When saving a continuation, **replace stored history with its complete `messageHistory`**, awaiting that property for streaming. Appending only `responseMessages` loses approval responses and external results supplied as input, including changes to an existing final tool message. The component retains no conversation state. Follow the [history and failure guidance](#guide-conversations) when deciding what to save.

A tool may execute before the SDK discovers another missing result or protocol error. Duplicate existing responses or results outside the SDK's lookup window can also lead to repeated execution. Resume supplies no early-rejection or transaction guarantee; the application owns authoritative history, authorization, effect reconciliation and idempotency. Retrying the same pending snapshot can execute again. Reconstruct the approved call's public defaults for later requests; changed effective input can fail SDK revalidation. Private dependencies may change.

JSON storage must preserve the approved parsed input as well as recorded raw input. For example, a parsed `Date` becomes a string through JSON: unsigned revalidation then returns an input-error result without executing, while signed continuation rejects the changed signature. Prefer JSON-compatible parsed arguments such as ISO strings, converting inside `execute`, or a verified application-owned type-preserving format. Rich values have different serialization/signing limits; Casai adds no serializer or schema ban.

Inspect `responseMessages`/`messageHistory` for incoming approval outcomes. These tools run before the first model step, so step-derived `content`, `toolResults` and `steps` omit their successes, denials and input-revalidation errors. Streaming also exposes full-stream events. A successful native `output` does not prove the approved operation executed; the model can answer after a handled tool error.

The SDK UI stream reports an invalid tool argument once as `tool-input-error`. The model-facing step still contains the corresponding tool error. A tool that accepts its arguments and then fails during execution reports `tool-output-error` to the UI.

Streaming can repeat `tool-output-denied` for an already-settled call whose negative response and `execution-denied` result remain in the final tool message, for example an automatic denial alongside another pending approval. This native event does not mean another execution or a new result. UI/full-stream consumers should reconcile it with existing state by tool-call ID; Casai does not suppress it.

UI stream consumers also need the paused assistant **UI message** containing those tool-call parts. For server completion callbacks, pass it last in `originalMessages` to the native UI stream helper; the browser must retain that message too (`readUIMessageStream` accepts it as `message`). Server `originalMessages` does not replay missing parts to an empty client. Without the matching UI state, processing incoming approval outcomes raises `UIMessageStreamError: No tool invocation found`, even though constructing/serializing a response without callbacks can succeed. If only model-message history is retained, use native stream/text/`output` consumption. Casai does not reconstruct UI messages from model history.

Every resume starts `stepNumber` at zero with empty `steps`; incoming approval results are in `prepareStep`'s `messages`/`responseMessages`. A hook forcing a tool on step zero will force it again. `isStepCount(n)` limits each invocation separately; applications own a budget across continuations.

`stopWhen: hasToolCall('submit')` cannot end resume immediately after an incoming approved `submit`: successful continuation still asks the model for a new step, and stop conditions see only the new model steps. An authored step-zero hook can request `toolChoice: 'none'` when the terminal result is already in messages, asking for a final answer; it still makes a model call. `activeTools`, `toolChoice` and tool-caller routing do not revoke already-approved incoming work, and `prepareStep` runs after it. Current approval policy and service authorization control execution.

Incoming approved tools receive the caller's cancellation signal and SDK total/tool timeouts (`totalMs`, `toolMs` and per-tool overrides). `stepMs` and streaming `firstChunkMs`/`chunkMs` start later and do not cover that work. Use tool/total timeouts with executors that honor cancellation; these do not forcibly interrupt tool code, and a handled tool timeout may still let the model answer. Narrowing `activeTools` does not withdraw approval; denying an undecided request or current policy can prevent execution. Missing executors retain native handling.

<a id="guide-starting-a-new-message-while-approvals-are-pending" name="guide-starting-a-new-message-while-approvals-are-pending"></a>

##### Starting a new message while approvals are pending

Call `denyPendingApprovals(history, reason?)` before adding a replacement user message. This synchronous helper returns a new history array. For each undecided local approval, it adds a negative approval response and a matching `execution-denied` tool result. For provider-executed approvals, it adds only a negative response with `providerExecuted: true`. It uses the same active-segment selection as resume. A local denial already recorded in that segment without its result also receives the `execution-denied` result, keeping the recorded reason, as the SDK's UI message conversion does. Other existing decisions and results are unchanged. It does not execute tools or contact a provider.

The helper accepts `readonly ModelMessage[]` and an optional string reason for the denials it adds. It copies only the outer array and a final tool message/content array it extends; other objects remain borrowed. Every request it denies or settles needs a matching tool-call definition so the helper can determine the tool name and execution kind; a missing definition raises `ValidationError`. With nothing to deny or settle, it returns a new outer array without adding any parts.

Other unfinished work still needs to be settled, including external results, already-approved calls awaiting execution and anything left unsettled in an older turn. The helper does not certify that history is ready for a new message, undo effects or stop work already running.

SDK chat UIs that build model messages with `convertToModelMessages` do not need the helper: that conversion already drops unanswered approval requests before a newer user message and adds denial results for recorded denials. Dropping a request sends no provider denial; see the MCP note below.

For the paused calculator above, when its unanswered approvals are the only unfinished work:

<!-- typecheck: continuation-denial -->
```typescript
import { denyPendingApprovals } from 'casai';

const settledHistory = denyPendingApprovals(
  pending.messageHistory,
  'The user sent a different request.',
);
const nextText = 'Explain multiplication without using a calculator.';
const nextResult = await reviewCalculator(nextText, settledHistory);
```

On a plain text agent, the ordinary call adds the new user message, replacing any configured text. Any non-tool form, including `.loadsText`, can instead append the message itself: `agent.resume([...settledHistory, { role: 'user', content: nextText }], { context: newTurnContext })`. This skips rendering and uses the component's generation/streaming mode. Supply the new turn's raw context, including required renderer fields.

When the new message needs configured template/script/function preparation, including loaded templates/scripts, use `.run({ messageHistory: settledHistory, context: { ...context, message: nextText } })`, with the application's declared field consumed by its preparer. Never pass end-user text as a rendered agent's `prompt`: that selects executable source, a resource name or a function. These recipes rely on the application to establish the earlier settlement. With a new user message last, the SDK does not synthesize earlier missing denial results, and missing local results are rejected before provider dispatch. See [rendering only the new message](#guide-render-only-the-new-message).

For a pending OpenAI MCP approval, the helper's negative provider response is sent by the subsequent literal or rendered call. Retain provider history/metadata and the provider options used for continuation. The adapter forwards the response as an MCP denial even though the tool message is no longer last. Starting a new user/system turn without a negative response sends no denial and does not establish provider cancellation. Provider acceptance still depends on the saved conversation and available provider state.

**OpenAI MCP storage limitation:** approval and denial recipes assume the earlier response is available through default/enabled storage, or through `previousResponseId` referring to an available earlier response. In the installed adapter, a fully stateless `store: false` continuation sends the decision without the original approval-request item, an item reference or a response-chain ID. This does not reconstruct the prior request as described in [OpenAI's MCP guide](https://developers.openai.com/api/docs/guides/tools-connectors-mcp); provider acceptance of that stateless request is not guaranteed. Do not rely on these recipes for stateless approvals or cancellations. `previousResponseId` is not a workaround for an unavailable prior response, and [ZDR treats storage as disabled](https://developers.openai.com/api/docs/guides/your-data). Ignoring an approval sends no decision and is a separate case. Casai adds no provider-specific history reconstruction.

<a id="guide-protecting-approval-decisions" name="guide-protecting-approval-decisions"></a>

##### Protecting approval decisions

If approval history passes through a client, configure native `experimental_toolApprovalSecret` on the originating and resumed calls, or recover authoritative server-held history. For JSON-compatible parsed input, signing protects the recorded operation from forgery; it does not authenticate the human decision or external results, authorize the user/tenant, or prevent replay. Rich parsed values inherit the SDK's hashing and serialization limitations; type-preserving storage does not repair them.

Filtering `approve` on the server does not restrict affirmative responses already supplied in client history: even `approve: []` or `false` leaves those recorded decisions in effect. For local tools, enforce per-decision authorization in the SDK-rechecked `toolApproval` policy or the service executing the action. Alternatively, use authoritative server history and accept only authorized new selections. Provider decisions must be authorized before forwarding; the SDK's local policy recheck does not cover provider execution. Signing an operation does not authorize an embedded response.

`.run()` remains for ordinary calls. During an active invocation, use native async `toolApproval`/`execute` callbacks. SDK chat UIs already send complete approval conversations through native Agent methods and do not need `resume()`; see the [SDK approval guide](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling#tool-execution-approval).

<a id="guide-steps-hooks-and-continuation" name="guide-steps-hooks-and-continuation"></a>

### Steps, hooks and continuation

An LLMAgent can execute tools during a model step, then use their results in later steps. For example, this agent allows up to five model steps:

<!-- typecheck: tools -->
```typescript
import { isStepCount } from 'ai';

const multiply = create.Function.asTool({
  description: 'Multiply two numbers.',
  inputSchema: z.object({ a: z.number(), b: z.number() }),
  execute: ({ a, b }) => a * b,
});

const calculator = create.LLMAgent({
  model,
  tools: { multiply },
  stopWhen: isStepCount(5),
});

console.log((await calculator('Use the tool to multiply 37 by 29.')).output);
```

<a id="guide-calls-and-automatic-steps" name="guide-calls-and-automatic-steps"></a>

#### Calls and automatic steps

- One `component(...)` or `component.run(...)` call starts one invocation.
- Each step calls the model and handles its tool calls. The next step can use their results.
- Execution ends when the model finishes, external input is needed, or a stopping condition prevents another eligible step.

`stopWhen` is a function that receives the completed steps and returns **true** to stop or **false** to allow another eligible step. It may be asynchronous. An array stops when any condition returns true.

The default is `isStepCount(20)`, matching `ToolLoopAgent`: at most twenty model steps per invocation, unless configuration or call settings select another condition. This is a ceiling, not a request to run twenty steps. Without tool activity or queued steering messages, the SDK finishes after one model step and does not evaluate `stopWhen`. Both call forms remain valid without tools. Set `stopWhen: isStepCount(1)` for an explicit single-step policy. See [SDK loop control](https://ai-sdk.dev/docs/agents/loop-control).

**Deferred provider tools on AI SDK 7.1.21.** A [denied call can still trigger further requests](../ai-sdk/01-denied-deferred-tool/README.md). A single denial reached all 20 steps in ordinary and streaming tests. A provider can return the call and its result together. A later `toolApproval` denial cannot undo work the provider has already completed. Omit tools that the caller cannot use, or restrict `activeTools` before sending a fresh request. Keep authorization checks in the service. Stopping on the first denial can strand another approved tool waiting for a result. For decisions that depend on the request, set a step budget appropriate for the task and check `stoppedBy` before treating the output as complete. A nested agent that hits a stop condition rejects its tool result.

An [unanswered approval on a deferred provider tool](../ai-sdk/13-pending-deferred-approval/README.md) can also reach 20 requests while the user is still deciding. If that request must pause the workflow, give the outer agent a `stopWhen` condition that checks the last step for an unanswered, nonautomatic `tool-approval-request`. Keep a separate step limit. This reports `stop-condition`. Inspect the request and its ID in the saved history before resuming with an authorized decision. Test combined calls separately if other work can be pending in the same step.

The default is supplied before `prepareCall`, without changing stored configuration. A hook that removes or clears `stopWhen` selects the core SDK's one-step fallback; Casai does not restore twenty afterward.

<a id="guide-hooks-within-an-invocation" name="guide-hooks-within-an-invocation"></a>

#### Hooks within an invocation

Hooks are application callbacks configured on the component or supplied through supported per-call overrides:

- `prepareCall` adjusts the request once, before SDK execution.
- `toolApproval` can allow, deny or request human approval for a tool call. For local tools the SDK can await an asynchronous decision before calling `execute`. The usual stopping rules apply even if every local call was denied. See [Calls and automatic steps](#guide-calls-and-automatic-steps) for the timing of provider tools.
- `prepareStep` adjusts each scheduled model step, including the first. For example, it can select a stronger model after earlier steps fail to solve the task.

These callbacks do not restart execution or reset step counts. To continue with a stronger model, let `stopWhen` allow another step, then select its model through `prepareStep`. A step hook cannot override a stop condition that has already ended the loop.

<a id="guide-continuing-with-saved-history" name="guide-continuing-with-saved-history"></a>

#### Continuing with saved history

`component.resume(history, options)` starts a fresh invocation without loading or rendering another prompt:

- It uses tool replies already in history and can add approval decisions for pending tools.
- The model can use those results, answer, or request more tools.
- SDK step counts start afresh. There is no separate `prompt` argument; the supplied history is the conversation.
- With settled history and no tools available, resume still makes one new model step. It is not a no-op when nothing is pending.
- Recorded replies can be read without executing their tools again. An approved local call awaiting execution still needs its corresponding tool and executor.

<a id="guide-configuration-and-per-call-overrides" name="guide-configuration-and-per-call-overrides"></a>

#### Configuration and per-call overrides

- Component configuration supplies the model, `stopWhen`, registered `tools`, application `context` and per-tool `toolsContext`.
- Supported call settings can override them. Supply required inputs that configuration does not provide.
- `.run({ tools: ... })` can replace compatible declared tools or remove them. Add new tool names or change their contracts by deriving another component.
- Overrides from an earlier call are **not remembered**. Preserve and supply them again when needed; history does not contain that setup.
- Application objects and callback closures can hold state. Starting another invocation does not automatically reset that state.

<a id="guide-new-prompt-or-continuation" name="guide-new-prompt-or-continuation"></a>

#### New prompt or continuation

`component(...)` and `component.run(...)` prepare and append their configured or supplied prompt. `component.resume(...)` skips that preparation. All use earlier tool replies when their history is supplied.

Without an effective prompt, `.run({ messageHistory })` already sends history alone. An unchanged prompt source does not select continuation automatically: the same template can render a different message from new context.

Neither an ordinary call nor resume automatically denies pending tools. Denying a pending approval refuses that execution; it does not discard replies or undo completed work. Starting a separate conversation without old history does not stop external work already running. See [tool approvals and continuation](#guide-tool-approvals-and-continuation) for recording decisions before a new turn.

<a id="guide-llmagents-used-as-tools" name="guide-llmagents-used-as-tools"></a>

#### LLMAgents used as tools

- An LLMAgent used as a tool performs its model steps inside one outer tool call, with the same callbacks.
- It returns completed output or fails if it pauses or a stop condition cuts off another eligible step.
- Natural completion on the last allowed step succeeds.
- It exposes no `.resume()`.

A one-step limit can succeed only if the inner run completes in that step. If a local tool call or deferred provider work makes another step eligible, the limit cuts it off and the tool invocation fails.

<a id="guide-trusted-tool-context" name="guide-trusted-tool-context"></a>

### Trusted tool context

`toolContextSchema` validates incoming native `ToolExecutionOptions.context`; it is exposed as the descriptor's native `contextSchema`. Do not use top-level `contextSchema` in Casai configuration. Ordinary calls do not parse `config.context` through the tool-context schema.

Priority is explicit public arguments, then bound tool context, then configured public defaults. Private dependency collisions remain protected. Bare descriptors accept private-only incoming context. Bind incoming public defaults explicitly:

<!-- typecheck: current-bound-tool -->
```typescript
const lookup = create.Function.asTool({
  inputSchema: z.object({ city: z.string() }),
  toolContextSchema: z.object({ city: z.string() }),
  execute: ({ city }) => city,
});
const bound = lookup.bindToolContext({ city: 'London' });
// Pass bound.tool and the matching bound.context to native SDK tools/toolsContext.
```

Casai owners bind registered tools internally. Configured public defaults may be advertised as annotations where supported, without publishing private values. The component keeps its original schemas; a tool descriptor can expose a derived public schema. Function tool bodies remain available as `.config.execute`, while the tool's public `.execute(input, options)` is the SDK entry point. Binding retains native context-validation boundaries. Approval continuation must use stable defaults; otherwise native revalidation can reject execution.

Making a defaulted tool argument optional can conflict with a provider's strict schema requirements. Use compatible tool schemas and provider settings; Casai does not silently change `strict` or repair provider errors. Public defaults that require projecting union or reference-based root schemas have additional limits. Ordinary local schemas and unchanged native tools retain their native validation behavior.

Registered tools are also available as callable helpers in Template, Script and Function context. Those coded calls reuse validation and tool context but do not run the model's approval policy. If a model-facing outer tool performs a sensitive action through an inner helper, put the required approval on the outer tool and enforce service permissions where the action occurs.

Bodies and prompt functions receive `context._toolOptions`: actual invocation metadata such as the tool-call ID, messages, and abort signal. Ordinary calls have no fabricated tool metadata. Input/configuration cannot spoof this reserved field. Native descriptors retain `execute(input, options)`.

<a id="guide-streaming" name="guide-streaming"></a>

## Stream and combine results

Concurrency starts independent work sooner. Streaming lets the next consumer use a result before it is complete. Ordinary sequential code can describe both. Completed model results, partial model output and execution events have different guarantees; choose the stream that matches what you need to show or process.

> **Work in progress:** native Cascada `stream`/`tstream` channels and Template streaming examples below belong to the planned Cascada streaming integration. LLMAgent and audio streaming, and Script/Function returning JavaScript async iterables, are available now.

<a id="guide-streaming-contracts" name="guide-streaming-contracts"></a>

### Streaming contracts

A component's result-delivery mode is chosen when it is created and inherited by derived components. To choose complete or streaming delivery independently, derive variants from shared Config. `.asStream` enables streaming on LLMAgent, Transcriber, SpeechGenerator and Translator. Ordinary audio components may collect native streaming internally according to their input/format contract. Script and Function can return a JavaScript async iterable. Each invocation executes once, and nested components keep their own modes.

| Component | Complete | Streaming |
| :--- | :--- | :--- |
| LLMAgent | SDK `generateText` result | With `.asStream`: SDK `streamText` result |
| Template | Rendered string | Planned in Phase 9. `.asStream` emits text chunks as the template renders. |
| Transcriber | Completed transcript fields | With `.asStream`: native transcript events and final promises |
| SpeechGenerator | Completed audio and metadata | With `.asStream`: native audio stream and final metadata |
| Translator | Completed translated audio/text and metadata | With `.asStream`: native translation events and final promises |
| Script | Returns a value | Returns a JavaScript async iterable declared by a [stream schema](#guide-stream-schemas). Native `stream`/`tstream` channels are planned in Phase 9. |
| Function | `execute` returns a value | `execute` returns a stream, declared by a stream schema |

To enable streaming on a supported component in complete mode, derive a streaming component from it: `create.LLMAgent.asStream({}, writer)`.

Cascada native streams have two runtime kinds: `tstream` for text chunks and `stream` for elements. Their schemas preserve that distinction. LLMAgent exposes native SDK `textStream` for live text and `output` for completed parsed output; Casai adds no final-answer stream filtering.

Streams are consumed as they are read. Passing a stream to a component allows it to consume the stream; returning that same source does not restore consumed items. It may have unread items, be exhausted, or have been closed. A Script, Template, or Function returning a stream adds no replay guarantee. Sharing must be explicitly supplied by the underlying source or a sharing helper. LLMAgent's [SDK result getters](#guide-consuming-a-stream) retain their separate ability to create fresh views of one execution.

Two helpers exported from `casai` collect a native stream into its complete value: `collectTextStream(stream)` joins text chunks into one string, and `collectStream(stream)` collects elements into an array. Both accept any async iterable. Use `collectTextStream(result.textStream)` to collect all native model text, including intermediate commentary; await `result.output` for the final step's parsed output. In a Script, assigning a `stream` or `tstream` channel takes a snapshot of the elements emitted before that assignment in source order.

Nested calls keep their declared contracts. A Template forwards a child's stream when it streams, and collects it when it renders complete text. See [composition](#guide-streaming-through-templates-and-scripts).

Cascada shares async iteration between its loops by default. This internal sharing does not make a stream returned to JavaScript replayable.

Cascada's default loop sharing also spans renders that receive the same source object. A later call can replay earlier items and repeat the loop body's external operations. Supply a fresh source for independent runs, or use `renderOptions: { replayAsyncIterables: false }` for native loop consumption. The source owner can dispose shared history through `makeSharedIterable(source).dispose()`; disposal permanently ends replay for that source rather than resetting it. Casai does not automatically dispose sources when a render ends, since another reader or returned stream may still use them.

Cascada owns error handling for its complete returns and native `stream`/`tstream` types. A complete value is healthy or a poison/failure outcome. A native stream delivers its valid prefix and terminates at its first error; neither the failed nor later items are delivered. Casai forwards this behavior without scanning partially failed objects or choosing different stream semantics for different consumers.

Collectors and tool adapters propagate stream failure instead of returning successful partial results. Casai forwards supported cancellation and closure; Cascada and the SDK own their scheduling and shared-source cleanup. A returned live stream remains usable after the component call resolves.

Use `toReadableStream(source)` to adapt an async iterable for web/SDK response helpers. Conversion consumes one iterator without starting another component execution. For several readers of a single-use source, wrap the validated stream once with `makeSharedIterable`, then convert or collect that shared view. The helper retains the sequence until the owner calls `.dispose()`; cancelling one reader does not dispose the shared source. Disposal is permanent.

Passing an unlocked Web `ReadableStream` directly to `toReadableStream` hands off cancellation as well. Cancelling before the first read forwards the reason to that source. An unread schema view or cold iterable has no acquired iterator to close. A separately locked reader keeps its source. [Stream ownership](../api-surface-improvements-plan.md#4-fix-media-handoff-and-loaded-transcription-types)

<a id="guide-stream-schemas" name="guide-stream-schemas"></a>

#### Stream Schemas

Zod has no stream type, so `casai` exports two schema constructors, `textStreamSchema()` and `streamSchema()`, for the `schema` of a Script or Function that returns a stream:

| Schema | The program returns | Collect with |
| :--- | :--- | :--- |
| `textStreamSchema()` | `tstream`: an async iterable of text chunks | `collectTextStream()`: the joined string, `''` when empty |
| `streamSchema(elementSchema)` | `stream`: an async iterable of complete elements | `collectStream()`: the elements in order, `[]` when empty |

The schema distinguishes text chunks from list elements and preserves that kind at runtime. It checks a Function producer's return type and validates Script results at runtime. Plain JavaScript async iterables acquire the kind declared by their schema. Native Script channels retain their `stream` or `tstream` kind, and a configured schema must agree. Elements are complete values, not partial object updates.

Elements are parsed lazily during consumption: producer, schema parser, then caller. Where needed, one wrapper reads each producer element once and forwards the parsed element, including transformations. Neither a new wrapper nor a new element duplicates producer execution, starts another source reader, or retains replay history. Preparing a wrapper reads nothing. Collection uses that view without reparsing. Reuse parsing already done by the SDK or Cascada for the same contract.

Text schemas parse string chunks; element schemas parse complete healthy elements and forward their schema-produced values. Failures stop JavaScript iteration after the valid prefix. Whole-result checks finish only at completion; guaranteeing whole-stream validity before exposing anything requires explicit collection.

When a listener leaves during a pending read, cancelling the Web reader or returning the schema iterator forwards cancellation to the active producer. A custom async iterator can interrupt its pending work in `return()`. For an async generator waiting on external I/O, pass the caller's abort signal to that I/O as well. [Executed cancellation cases](https://github.com/geleto/casai/blob/main/tests/Streams.unit.test.ts)

Each component applies its declared schema at its own boundary. When SDK/Cascada performs that same boundary's parsing, reuse its parsed values. A Function forwarding a native stream through a newly declared `streamSchema(...)` still applies its own schema: `z.number().positive()` must reject a forwarded `-1`, and two components each declaring a number-increment transform apply it once each. Forwarding adapters and collectors with no new schema add no validation pass, producer, or replay history.

Stream schemas describe only a whole returned stream; a JavaScript stream nested in a returned object is an opaque value whose elements Casai doesn't validate.

Script/Function `.asTool` collects schema-declared finite native streams into a completed result: join `tstream` chunks or collect `stream` elements. The direct component call still returns its stream. These components have no `.asStream` modifier. Only a root stream is collected: a result that contains streams inside an object is returned as is, so a component used as a tool must produce a tool-suitable result.

Ordinary Function/Script calls and `.run()` may also return plain JavaScript async iterables without a stream schema, including through an opaque ordinary output schema. Those values have no declared Casai stream kind. When used as a tool, a root async iterable requires `textStreamSchema()` or `streamSchema(elementSchema)`; an undeclared one fails with `ConfigError` without acquiring or reading its iterator. Where retained types prove that result, `.asTool` rejects it at type-checking time. Nested iterables remain opaque.

LLMAgent uses SDK `Output.text()` or `Output.array({ element })`, with its SDK validation and result semantics. Its `partialOutputStream` remains available for compatibility.

When calling `.run()` or reading `.config` from Cascada, expose the component directly as a context binding. The current engine preserves `component.run(...)`, but nested function lookup such as `services.component` loses the function's attached properties; `services.component(...)` itself still works.

Template and script sources execute application code with access to their configured context. They are not a sandbox: even a template expression can execute arbitrary JavaScript. Use trusted authored sources, including stored/loaded templates, and pass end-user or model text as context data. Error messages can include values used by a failing expression; sanitize errors before exposing them to a model or browser.

`debug: true` reports Casai operations such as configuration merging, component creation and invocation, and rendering. Each entry contains an operation label. SDK telemetry, native-library logs and application callbacks have their own logging settings.

<a id="guide-streaming-with-asstream" name="guide-streaming-with-asstream"></a>

### Streaming with `.asStream`

The `.asStream` modifier makes ordinary calls and `.run()` return a live SDK result. Awaiting the call does not wait for completion. Consume `textStream` for live text or await `output` for completed parsed output.

<!-- typecheck: streaming -->
```typescript
const writerStream = create.LLMAgent.asStream({ model });
const textResult = await writerStream('Explain battery recycling briefly.');

for await (const text of textResult.textStream) {
  process.stdout.write(text);
}
console.log(await textResult.usage);
```

Create a streaming LLMAgent when callers need live output or SDK events, such as a chat handler or a streaming Template. To stream an existing LLMAgent, derive one from it with `create.LLMAgent.asStream({}, writer)`. Within a Template or Script, select the child's streaming mode explicitly. [Streaming result fields](https://casai.run/documentation/reference/llmagent_asstream/?view=return#return)

`.asStream` follows an input modifier and remains enabled in derived components. LLMAgent tools cannot combine it with `.asTool`, directly or through inheritance.

<a id="guide-consuming-a-stream" name="guide-consuming-a-stream"></a>

#### Consuming a Stream

Use `output` for the completed value. Choose a stream according to what the consumer needs.

| What you need | Result property | What it delivers |
| :--- | :--- | :--- |
| Live model text | `textStream` | Text chunks across model steps, including intermediate commentary. Structured output can appear here as JSON text. |
| Partial structured output | `partialOutputStream` | Partial parsed snapshots; they can be incomplete and do not establish final schema validity. |
| Array elements as they become available | `elementStream` | Elements emitted by the configured Output's element transform, including validated cards from an `Output.array()` answer. |
| Execution activity for a UI or custom consumer | `stream` | SDK events for text, reasoning, tools, step boundaries, errors, and completion. |
| Completed parsed output | `output` | A promise for the final step's value, parsed by the configured Output. |

OpenAI and Azure Responses can send commentary and a JSON answer in the same step. Casai keeps commentary out of `elementStream` and `partialOutputStream`. If a block starts with the `final_answer` label, structured updates can stream immediately. If the label arrives late or never arrives, Casai waits for the end of the block before parsing it. A single unlabeled block can therefore deliver the whole list at once. When a step contains multiple final answers, the first eligible block supplies live updates and the last labeled answer supplies the completed value.

On affected SDK versions, phase selection follows the model used for each step. If a tool step uses Chat and `prepareStep` switches to Responses for the answer, the answer step uses Responses phase labels. This also applies to registered model IDs that resolve to Responses and wrappers that preserve its provider ID. A gateway that exposes only an opaque provider ID such as `company.proxy` uses the SDK's native parsing. [Streaming plan](../api-surface-improvements-plan.md#1-preserve-structured-output-across-model-steps)

For a dashboard that executes generated SQL, an `Output.object` with a `sql` string field gives the application a validated field to read from `await result.output`. Plain `text` and `textStream` include the model's prose. Use `stream` for progress events and `messageHistory` to carry the complete conversation into the next call.

With explicit `Output.text()`, you can display live text and then await the completed string.

<!-- typecheck: explicit-text -->
```typescript
const writer = create.LLMAgent.asStream({
  model,
  output: Output.text(),
});

const result = await writer('Explain battery recycling briefly.');
// The live result handle is available; generation may still be running.

for await (const chunk of result.textStream) {
  process.stdout.write(chunk);
}

const text = await result.output; // Completed final string; the same execution.
```

In a tool loop, `textStream` might show "Let me check." followed by "It is 18 C."; native `output` contains the final step's text. See [final-answer streaming in tool loops](#guide-final-answer-streaming-in-tool-loops) for an explicit writer phase.

Use `elementStream` to display each item as it arrives. The [default `openai('gpt-4o-mini')` call](https://ai-sdk.dev/providers/ai-sdk-providers/openai) uses Responses. With a model that supports [structured outputs in Chat Completions](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=chat#streaming), use `openai.chat('gpt-4o-mini')` to stream list items without waiting for a phase label.

<!-- typecheck: explicit-array -->
```typescript
import { openai } from '@ai-sdk/openai';

const list = create.LLMAgent.asStream({
  model: openai.chat('gpt-4o-mini'),
  output: Output.array({ element: z.object({ title: z.string() }) }),
});
const items = await list('Suggest three titles for an article about recycling.');

for await (const item of items.elementStream) {
  console.log(item.title);
}

const titles = await items.output;
console.log(titles.length, 'titles in total');
```

Each model step starts emitting array elements at index zero. If a tool step produces `["one"]` and the next step revises it to `["revised", "two"]`, the same `elementStream` emits `"one"`, `"revised"`, `"two"`. The final `items.output` is `["revised", "two"]`.

If you only need the final array, skip the stream and use `for (const item of await items.output)`. Reading both views runs the agent once. Individual items can appear before the final array passes validation. Wait for `items.output` before committing changes that depend on the complete list.

Stream consumption drives completion. Read a stream, forward an HTTP response, call `consumeStream()`, or await `output`, `usage` or `steps`. Each native stream handle keeps its consumption and locking rules. These views reuse one execution and parsed output; accessing the result again does not reset a custom iterator returned by its parser.

Native SDK streams retain their error behavior. `textStream` omits error event parts, so finishing that loop alone does not prove success. Observe callbacks or `stream` errors and inspect finish reasons. Transport or iterator failures can still throw.

If an `experimental_transform` can throw, catch exceptions while reading `stream` and retain the original error. With [AI SDK 7.1.21](../ai-sdk/02-transform-error/README.md), `output`, `responseMessages` and `messageHistory` can report a closed controller instead. Check those promises for failure too.

Output schemas must be pure and deterministic. The SDK may validate elements repeatedly during partial updates and again for final output; Casai adds no redundant parsing or exactly-once guarantee. Keep validators inexpensive and add stateful enrichment, such as random IDs, after validation.

In SDK 7, `stream` is the execution-event stream and `fullStream` is its deprecated alias. Calling `writer.stream()` returns a streaming result even when its ordinary call uses generation.

<a id="guide-final-answer-streaming-in-tool-loops" name="guide-final-answer-streaming-in-tool-loops"></a>

#### Final-Answer Streaming in Tool Loops

Native `textStream` includes text from intermediate tool steps. Casai does not predict finality or filter this stream. For an answer-only stream, make the answer-producing phase explicit: gather research, then invoke a separate streaming writer without tools.

<!-- typecheck: research-then-stream -->
```typescript
import { isStepCount } from 'ai';

const research = create.LLMAgent.withTemplate({
  model,
  tools: { lookup },
  stopWhen: isStepCount(5),
  prompt: 'Gather factual research notes for this question: {{ question }}',
});

const answerWriter = create.LLMAgent.withTemplate.asStream({
  model,
  prompt: 'Answer {{ question }} using these findings:\n{{ findings }}',
  inputSchema: z.object({ question: z.string(), findings: z.string() }),
});

const question = 'How should a household recycle used batteries?';
const notes = await research({ question });
const answer = await answerWriter({ question, findings: notes.output });

for await (const chunk of answer.textStream) {
  process.stdout.write(chunk);
}
```

`lookup` is an application-provided research tool. The two phases are an explicit workflow choice. Casai never adds a synthesis call, disables tools or changes the stopping condition to force an answer.

<a id="guide-streaming-from-a-function" name="guide-streaming-from-a-function"></a>

### Streaming from a Function

A Function streams when `execute` returns an async iterable, such as an async generator, and its `schema` is a [stream schema](#guide-stream-schemas):

<!-- typecheck: function-stream -->
```typescript
const countdown = create.Function({
  inputSchema: z.object({ from: z.number() }),
  schema: textStreamSchema(),
  execute: async function* ({ from }) {
    for (let n = from; n > 0; n--) yield `${n}... `;
    yield 'Liftoff!';
  },
});

for await (const text of await countdown({ from: 3 })) {
  process.stdout.write(text);
}
console.log(await collectTextStream(await countdown({ from: 3 }))); // 3... 2... 1... Liftoff!
```

TypeScript requires `execute` to produce a stream accepted by its schema: `textStreamSchema()` accepts string chunks and `streamSchema(elementSchema)` accepts that element schema's input type. The caller receives parsed elements of its output type. One lazy wrapper applies the schema in the existing consumption pass with one reader and no duplicate producer. The callback runs once and needs no mode flag. Forwarding an input stream retains its current consumption state rather than making it fresh again.

A schema view acquires its source iterator on its first read. Calling `return()` on an unread view closes just that view, so another view can still read the source. Once reading starts, returning the view forwards `return()` to the acquired iterator when it supports that method.

To forward a streaming LLMAgent's live text, return `result.textStream` with `schema: textStreamSchema()`. This stream includes text from intermediate tool steps. For completed text, await `result.output` and use `schema: z.string()` instead; `output` is a promise in streaming mode whether its specification is omitted or explicit. Neither reading text nor validating a string establishes workflow completion; inspect native events and finish reasons when that matters.

The callback receives one flat context containing schema-produced application values, private configured dependencies, and separately parsed [tool-context fields](#guide-tool-execution-context). The `_toolOptions` property holds execution metadata, including cancellation. `.asTool` collects a finite returned stream into a completed tool result; it does not send intermediate stream values as SDK preliminary UI results. Use an explicit native SDK tool when that progress protocol is needed.

<a id="guide-streaming-a-template" name="guide-streaming-a-template"></a>

### Streaming a Template

> **Planned for Phase 9.** This example requires Cascada native streaming. With that integration, `Template.asStream` will return text as it renders, including text from streaming children.

<!-- typecheck-skip: native-streaming -->
```typescript
const writeIntro = create.LLMAgent.withTemplate.asStream({
  model,
  prompt: 'Write a two-sentence introduction to {{ topic }}.',
  inputSchema: z.object({ topic: z.string() }),
});

const newsletter = create.Template({
  template: 'Weekly update\n\n{{ writeIntro({ topic: topic }).textStream }}',
  inputSchema: z.object({ topic: z.string() }),
  context: { writeIntro },
});

const liveNewsletter = create.Template.asStream({}, newsletter);
const issue = await liveNewsletter({ topic: 'battery recycling' });
for await (const text of issue) {
  process.stdout.write(text);
}
```

The heading arrives at once, and the introduction follows as the model writes it. `await newsletter({ topic: 'battery recycling' })` renders the same source into a complete string. See [streaming](#guide-streaming) and [streaming through templates and scripts](#guide-streaming-through-templates-and-scripts).

See the [Cascada template reference](https://cascada.dev/cascada-template/) for expressions, loops, includes, and inheritance.

<a id="guide-streaming-through-templates-and-scripts" name="guide-streaming-through-templates-and-scripts"></a>

### Streaming Through Templates and Scripts

A child keeps its declared execution mode when a parent streams. A child streams when it was created with `.asStream`, or is a Script or Function whose schema declares a stream. The newsletter Template collects the streaming `writeIntro` text during complete rendering or forwards its chunks during streaming:

> **Work in progress:** this example requires the planned Cascada native streaming integration.

<!-- typecheck-skip: native-streaming -->
```typescript
const page = await newsletter({ topic: 'battery recycling' });
const live = await liveNewsletter({ topic: 'battery recycling' });
```

Assignments, property access, function arguments, and filters retain ordinary values when the called component is configured for complete execution:

```nunjucks
{% set summary = summarizeText({ text: text }).output %}
{{ summary | truncate(100) }}
```

Likewise, `var summary = summarizeText({ text: text }).output` in a Script still obtains the complete string. An explicit streaming child returns its declared stream/result in both parent modes; consume it intentionally before using a complete value in calculations.

A Script exposes live output by returning a `tstream` channel for text or `stream` channel for elements, with a matching [stream schema](#guide-stream-schemas). A channel snapshot or ordinary array is a completed value. Native streams preserve their kind and logical order across context and component calls. In a script, iterating or assigning a channel sees the elements emitted before that point in source order, and an assignment takes a snapshot: an array or a string. A JavaScript stream assigned in a script stays a reference. Cascada's default internal sharing lets several loops read its retained sequence; passing the source to JavaScript or returning it does not restore consumed items. Schema adapters may wrap a source while preserving its producer and consumption state.

Independent producers may finish out of order. Cascada delivers output in logical source order: for explicitly streaming `{{ slowA() }}{{ fastB() }}`, available text from `slowA` can be displayed immediately while `fastB` waits behind it. Intermediate calls do not publish output merely because they execute.

<a id="guide-ordered-and-unordered-streams" name="guide-ordered-and-unordered-streams"></a>

### Ordered and Unordered Streams

Streams deliver text chunks and complete elements in logical order, even when producers run concurrently. A later result waits for the earlier output position before it is delivered.

<a id="guide-media" name="guide-media"></a>

## Work with images, audio and video

Use the component reference for each provider operation's settings and result fields. These examples explain how to pass media between operations, consume it, and keep ownership of streams and voice sessions clear.

Pass a WAV file or a Web Audio `AudioBuffer` directly to `Transcriber` or `Translator`. Casai reads its format and prepares the samples in the browser or Node.js. For other codecs, ordinary `Transcriber` can send a recording the provider accepts. For supported compressed recordings, use `.loadsAudio` in the browser or on Node.js. To choose an audio track by index, use Node.js with `node-av` installed. [Audio formats and examples](#guide-recorded-audio-and-optional-codecs)

<a id="guide-images-and-files-in-llmagent-messages" name="guide-images-and-files-in-llmagent-messages"></a>

### Images and Files in LLMAgent Messages

For image understanding, pass an image content part to a capable language model:

<!-- typecheck: vision -->
```typescript
const vision = create.LLMAgent({ model: visionModel });
const description = await vision([
  {
    role: 'user',
    content: [
      { type: 'text', text: 'Describe the visible damage.' },
      { type: 'image', image: new URL('https://example.com/product.png') },
    ],
  },
]);

console.log(description.output);
```

Replace the example URL with your own image. File parts and other supported message content also remain structured through Casai preparation. Script/function prompts can return these message arrays directly.

An attachment URL follows the SDK's download policy. If a model calls a tool and takes a second step, a URL such as `https://example.com/reports/latest.pdf` can supply a different revision of the report. Use immutable inline data such as a base64 string, an application-owned byte snapshot kept unchanged, or a URL pinned to an immutable revision when every step and a later `resume()` must see the same file. Native inline byte arrays retain their backing data; leave them unchanged for as long as the conversation history can be reused. For duplicate application-owned downloads within one invocation, pass an `experimental_download` hook on that call. Create its Map for that invocation, key it by the authorized URL and store the download promise before awaiting it. Forward the request's `abortSignal`, remove a failed entry so a retry can fetch again, and preserve the SDK's request order when returning results. Return `null` for a URL that the provider should fetch directly. A fresh invocation can then fetch a newer revision.

For continuation after generated media, retain the native response messages or Casai's `messageHistory`. Extracting a file preserves its media content but can omit conversation metadata such as a Gemini thought signature. If you manually rebuild an assistant file part from a generated content part, carry `providerOptions: part.providerMetadata` alongside the bytes and MIME from `part.file`. That metadata can belong to the enclosing content part rather than the extracted file. Keep it on the corresponding part and preserve any message-level provider options.

For a large PDF that the same provider will read again, stream it once to the provider's file store and put its reference in the conversation. The OpenAI Files adapter begins uploading while the producer is open. The file ID becomes available when the upload finishes. Later calls that reuse the conversation need access to the same provider file for as long as the application retains the history.

<!-- typecheck: streamed-pdf-reference -->
```typescript
import { openai } from '@ai-sdk/openai';
import { uploadFile } from 'ai';

const { providerReference } = await uploadFile({
  api: openai, data: { type: 'stream', stream: pdfStream },
  filename: 'evidence.pdf', mediaType: 'application/pdf',
  providerOptions: { openai: { purpose: 'user_data' } },
});
const review = create.LLMAgent({ model: openai.responses('gpt-4.1') });
const answer = await review([{ role: 'user', content: [
  { type: 'file', mediaType: 'application/pdf', data: { type: 'reference', reference: providerReference } },
  { type: 'text', text: 'Summarize the evidence.' },
] }]);
```

LLMAgent and Decision accept a File, Blob, SDK generated file or serialized file payload in a tagged inline file part, for example `{ type: 'file', data: { type: 'data', data: file } }`. Use it in user or assistant content, a tool result's `output: { type: 'content', value: [...] }`, or a Decision list of parts. Casai materializes each selected file before request hooks. LLMAgent retains that native part for later steps and resume.

Supply a nonempty MIME on the part or the file. A defined MIME or filename on the part takes precedence, including an explicitly empty filename. An empty explicit MIME fails validation before Casai reads the bytes. An undefined field falls back to the file metadata. A File with an empty name supplies no default filename.

Casai accepts outer `readonly ModelMessage[]` lists in configuration, preparers and calls. Existing native message parts retain their identities.

Casai reads a generated attachment's public `.base64` getter once. A byte-backed file pays for one synchronous encode, and an already encoded file can return its cached string. Later mutations of the file's byte view leave the retained string intact. Existing native byte parts borrow their buffers. Keep those bytes unchanged while using the history.

Cascada 0.7.0 can read an unused getter when a script returns a plain JavaScript file object. To keep lazy selection inside Cascada Script, write `var pdf = { mediaType: file.mediaType, base64: file.base64 }` where you need the file. Put `pdf` in the tagged part’s `data.data` field. Only the selected representation is read. You can also build that object in the host or pass the original file through a function preparer. [Script return reproduction](../phase6-implementation.md#cascada-script-returns-and-accessor-backed-files)

Files retain their authored order and each message and part keeps its own `providerOptions`. Continue with native response messages or Casai's `messageHistory`. When reconstructing an assistant file manually, carry `providerOptions: part.providerMetadata` from the original content part alongside `part.file`.

Aborting a pending File or Blob read rejects the call promptly with the abort reason. A read already in progress can finish later. Only an active invocation can proceed to hooks, model execution and history publication.

The model and provider determine supported media and formats. Generated files and content parts remain available on LLMAgent results. `output` controls parsed text or structured values; use ImageGenerator, Transcriber, or SpeechGenerator for their dedicated operations.

<a id="guide-imagegenerator" name="guide-imagegenerator"></a>

### ImageGenerator

With a configured prompt and images, `edit(mask)` accepts a generated file or a serialized `{ mediaType, base64 }` mask. With a configured function or script, use `edit(context, mask)`. The named form `edit.run({ mask })` works for both. A structured image prompt supplies its own `images` array.

For a UI that shows an image as it is generated, use a language model with a native image-generation tool. With OpenAI Responses, a preliminary tool result contains the current preview. Replace it on the next update. The completed `toolResults` contains the final image for storage. The SDK stream and provider upload examples here are type-checked. Their request and result behavior is also exercised with local provider responses. [Media handoff tests](../../tests/MediaHandoff.unit.test.mjs)

<!-- typecheck: native-image-previews -->
```typescript
import { openai } from '@ai-sdk/openai';

const draw = create.LLMAgent.asStream({
  model: openai.responses('gpt-4.1'),
  tools: { draw: openai.tools.imageGeneration({ partialImages: 1 }) },
});
const drawing = await draw('Draw a floor plan.');
for await (const part of drawing.fullStream) {
  if (part.type === 'tool-result' && part.toolName === 'draw' && !part.dynamic) {
    console.log(part.preliminary ? 'Preview' : 'Final image', part.output.result);
  }
}
```

`ImageGenerator` generates images from a prompt and supports editing when the model provides it. A function preparer can return `null` or `undefined` for an image-only edit when the component has configured images. With a prompt string, the same component sends both the text and the images.

<!-- typecheck: image-generator -->
```typescript
const illustrator = create.ImageGenerator({ model: imageModel });
const pictures = await illustrator.run({
  prompt: 'A watercolor illustration of a recycling workshop.',
  n: 2,
});

console.log(pictures.images);
```

Configure an image model and reusable defaults. Shorthand accepts text, reference images, mask and count: `(text, images?, mask?, n?)`. Prepared calls put context before media: `(source, context, images, mask, n)`, or `(context, images, mask, n)` with a configured source. This applies to templates, scripts, functions and loaded sources. Omit identifiable optional slots: `(textTemplate, context, images)` has no mask; `(textTemplate, images)` omits satisfied context; `(text, n)` requests a count without media. Required context still has to be supplied or configured. `.run({ prompt, images, mask, n, ...settings })` names these inputs and supports size, aspect ratio and seed. Available counts, sizes and editing options depend on the model.

All input modifiers and `.asTool` are supported. An inline template can be a string or an SDK image-prompt object: Casai renders the object's `text` and retains its `images` and `mask`. Script/function preparation can produce the complete text prompt or image-prompt object. As a tool, the generated images go to your application and, as image content, to the model; see [specialized components as tools](#guide-specialized-components-as-tools).

Configured images can provide a reusable visual style while each call describes a new subject:

<!-- typecheck: image-style-tool -->
```typescript
const drawInStyle = create.ImageGenerator.asTool({
  model: imageModel,
  description: 'Draw the requested subject using the reference style.',
  images: styleReferences,
  inputSchema: z.object({ prompt: z.string() }),
});

const cabin = await drawInStyle({ prompt: 'A mountain cabin at sunset.' });
```

The tool uses the validated `prompt` field directly. Changing the text retains the configured reference images and mask, including through `.run({ prompt: 'New subject' })`. Supplying new images replaces the old ones and drops the previous mask unless the call includes a new mask. An empty image array selects text-only generation and requires prompt text. A complete native prompt object follows the SDK's own rules.

You can also configure `images` and `mask` separately from the source. This is useful when `prompt` holds a function, script or loaded resource rather than a native image-prompt object:

<!-- typecheck: image-preparer -->
```typescript
const drawSubject = create.ImageGenerator.withFunction({
  model: imageModel,
  images: styleReferences,
  inputSchema: z.object({ subject: z.string() }),
  prompt: ({ subject }) => `A watercolor illustration of ${subject}.`,
});

await drawSubject({ subject: 'a mountain cabin' }); // Uses styleReferences.
await drawSubject({ subject: 'a mountain cabin' }, otherReferences);
```

The same defaults work with text, template and loaded sources, including prepared tools; they are not published as model arguments. Call-time media override these defaults. Separate media defaults survive source-mode changes through ordinary configuration inheritance: replacing only configured `images` retains an inherited separate `mask`. To replace the images and remove that mask, use `{ images: newReferences, mask: undefined }` in child configuration. A mask-only update retains inherited images. Own undefined clears a configuration field, while invocation undefined retains its default. At call time, supplying new images still drops the configured mask unless that call also supplies a defined mask.

A configured native prompt object, including a structured template, supplies its own media bundle instead of borrowing separate configured defaults. Complete explicit prompt objects and complete function/script results likewise select their own media and ignore all configured media defaults. Separate invocation fields can override the selected bundle's images or mask.

An explicit native image-prompt source replaces the whole bundle and follows native source validation. A separate application-context schema does not validate that authored source or a preparer result. When an object is supplied inside a public model/tool `prompt` argument, that argument schema must permit it; a string-only tool argument rejects it. `.run({ prompt: { images: [newPhoto], text: 'New instructions' } })` selects those images and removes any configured mask. To remove references, use `.run({ prompt: 'New subject', images: [] })`; that field-override form sends text-only generation. An explicit native `{ images: [], text }` keeps native edit semantics and is not a clearing shortcut. Separate invocation `images` and `mask` override the corresponding fields of any complete prompt object, including function/script results. Replacing images drops the old mask unless the call supplies a defined mask; replacing only the mask keeps the images. For example, `image.run({ mask: newMask })` changes only the mask, and `image.run({ images: [newPhoto] })` replaces the images and drops the old mask. Text-only source updates retain configured media. Native bytes and input arrays are preserved without mutation.

The [result](https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-image#returns) includes generated images with their media data, warnings, and metadata. To understand an existing image with a language model, use [LLMAgent image messages](#guide-images-and-files-in-llmagent-messages). See [SDK image generation](https://ai-sdk.dev/docs/ai-sdk-core/image-generation) for editing formats and provider options.

An image exposes `.uint8Array`, `.base64`, and `.mediaType`. For editing, supply the source bytes in a prompt object:

<!-- typecheck: image-edit -->
```typescript
const edited = await illustrator.run({
  prompt: {
    images: [pictures.image],
    text: 'Change the wall color to light blue.',
  },
});
console.log(edited.images[0]?.mediaType);
```

This requires an editing-capable model. Serve image bytes with their reported media type, or construct a data URL from `.mediaType` and `.base64`.

Pass generated images, File/Blob, serialized `{ mediaType, base64 }` payloads or HTTP(S) URL objects in the image list or mask slot. A readonly image list works in configuration, calls and preparers. Pass a selected mask after the image list or as `mask` in a named call. For local or inline content, supply a File, Blob, bytes or data-URL string.

With an empty or generic MIME, ImageGenerator leaves image detection to the SDK. For a serialized image, a concrete image MIME travels with the base64 data. For a generated image, Casai reads `.uint8Array` once and forwards bytes when native labeling is accurate. A typed data URL preserves a label such as SVG or APNG when byte detection would lose it.

Use the same native shape for an editing template:

<!-- typecheck: image-template -->
```typescript
const repaint = create.ImageGenerator.withTemplate({
  model: imageModel,
  inputSchema: z.object({ color: z.string() }),
  prompt: {
    images: [await readFile('./workshop.png')],
    text: 'Change the wall color to {{ color }}.',
  },
});

const blueWorkshop = await repaint({ color: 'light blue' });
```

<a id="guide-transcriber" name="guide-transcriber"></a>

### Transcriber

`Transcriber` returns a completed transcript. Omit `inputAudioFormat` to use the provider's file-transcription endpoint for a finished recording. Supply `inputAudioFormat` to use a live operation and collect its final transcript. When that adapter accepts your recording's format, a File, Blob, byte array or ordered byte stream goes through with its original encoding. `Transcriber.asStream` exposes incremental events. An unsupported operation reports the native error.

<!-- typecheck: transcriber -->
```typescript
import { readFile } from 'node:fs/promises';

const transcriber = create.Transcriber({ model: transcriptionModel });
const recordedAudio = await readFile('./recording.wav');
const transcript = await transcriber(recordedAudio);

console.log(transcript.text);
console.log(transcript.segments);
```

Use this ordinary call for an entire finished recording in a format the provider accepts. OpenAI file transcription, for example, accepts the original AAC in an iPhone MP4/M4A. Uploading the original also sends every stored track, take and tag. Select `.loadsAudio` when a particular track, playback edit, metadata removal or format conversion matters. In Node.js, `readFile` supplies the bytes. In a browser, pass the selected `File` directly. Both use the AI SDK file operation without `node-av`. For local conversion, browser `.loadsAudio` uses the default audio track of a supported recording. Node.js `.loadsAudio` uses FFmpeg and can select a track by index. [Audio with and without node-av](#guide-recorded-audio-and-optional-codecs)

For a meeting transcript with speaker labels, choose a transcription model that supports diarization. With the OpenAI diarization model, request `providerOptions: { openai: { responseFormat: 'diarized_json' } }` and read the `speaker` field on entries in `transcript.providerMetadata.openai.segments`. The ElevenLabs file adapter exposes `speaker_id` on entries in `transcript.providerMetadata.elevenlabs.words` when supplied. The common `transcript.segments` carry text and timing. Word-confidence scores depend on the provider and response format. If a model needs speaker labels from a tool, a Function tool can call ordinary Transcriber and return the speaker and text for each segment.

`recordedAudio` contains encoded audio bytes (`Uint8Array`, Buffer or `ArrayBuffer`) or base64 data. With a native HTTP(S) `URL`, the SDK offers the address to an adapter that supports URL transcription. On an ordinary application call, that provider receives the address, including its signed query. Transcription tool execution uses a local SDK download for URL inputs by default. Other adapters and declined URLs use the SDK downloader. To apply local address checks and a byte limit, set `download: createDownload({ maxBytes })`. This selects local downloading even for a URL-capable adapter. If the response has a generic content type, the SDK inspects the bytes. Strings remain encoded data. Outside `.loadsAudio`, a native `URL` cannot be combined with `inputAudioFormat`: URLs use encoded-file execution, while that format selects supplied raw audio. The `download` setting is available only on the encoded-file path. Use `.loadsAudio` to prepare an HTTP(S) recording locally in either runtime or to read a file path on Node.js. The selected provider determines supported formats. The [result](https://ai-sdk.dev/docs/reference/ai-sdk-core/transcribe#returns) retains text, segments, language information, and other available SDK fields.

Use `.withScript`, `.withFunction`, or `.loadsScript` to obtain audio before transcription, and `.asTool` to expose the completed operation. Text/template modifiers do not apply to audio payloads. See [SDK transcription](https://ai-sdk.dev/docs/ai-sdk-core/transcription).

Use `.loadsAudio.asTool` for a recording selected by your application. Configure its trusted source and the target accepted by the model:

<!-- typecheck: transcriber-url -->
```typescript
const transcribeRecording = create.Transcriber.loadsAudio.asTool({
  model: transcriptionModel,
  inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
  audio: authorizedRecordingUrl,
  description: 'Transcribe the configured audio recording.',
  inputSchema: z.object({}),
});
```

In the browser, pass a supported recording or an authorized HTTP(S) URL. On Node.js, install the [LGPL alias](#guide-audio-with-node-av) to prepare recordings, including local files. Neither runtime needs a loader. This example sends 24 kHz mono PCM16 to a streaming-capable model and returns a completed transcript. The model invokes the tool without a resource argument.

Trusted application calls can override the recording with `transcribeRecording(uploadedStream)` or `transcribeRecording.run({ audio: uploadedStream })`. Authorize the source, redirects and any playlist resources. To let a model select a recording, expose a Function or Script that resolves an authorized recording ID and calls an ordinary `.loadsAudio` component. Keep credentials and native options in trusted settings. [Audio sources and formats](#guide-recorded-audio-and-optional-codecs)

For a tool that accepts a public recording URL from the model, transform the string to a URL. Tool execution uses local downloading even on URL-capable models. By default Node checks resolved addresses with a guarded transport. The browser uses SDK URL and redirect checks and its platform transport. To set a smaller limit on Node, add `guarded-fetch` to the application's dependencies and give the custom downloader its own guarded transport. This example caps the file at 20 MiB.

<!-- typecheck: protected-url-transcription -->
```typescript
import { createDownload } from 'ai';
import { createGuardedFetch } from 'guarded-fetch';

const transport = createGuardedFetch();
const transcribePublicUrl = create.Transcriber.asTool({
  model: transcriptionModel,
  description: 'Transcribe an audio recording at a public URL.',
  inputSchema: z.object({ audio: z.url().transform(value => new URL(value)) }),
  download: createDownload({ maxBytes: 20 * 1024 * 1024, fetch: transport }),
});
```

The model supplies `{ audio: "https://example.com/recording" }`. The tool downloads it locally and forwards cancellation. Close the example's transport with `await transport.close()` at application shutdown. When FFmpeg opens a URL through `.loadsAudio`, the application authorizes that resource and its redirects and children separately.

<a id="guide-streaming-transcription" name="guide-streaming-transcription"></a>

#### Streaming transcription

Choose the call by when audio must reach the provider and when the application needs an answer.

| What the application needs | How to send the audio |
| --- | --- |
| A final transcript after the user presses Stop | Give ordinary `Transcriber` the finished original in a format the file endpoint accepts. A recorder that emits chunks can collect them into a Blob through its stop event. |
| Captions or a translated reply before the microphone stops | Use a live adapter and `.asStream`. Send an ordered stream of its accepted encoded format, or capture PCM at the layout the adapter requests. If the source supplies only encoded audio and the adapter requires PCM, decode incrementally. |
| Live input with just one final answer | Give ordinary `Transcriber` the live stream and `inputAudioFormat`. It sends audio during capture and collects the result. Ordinary `Translator` also collects its native live operation. |
| Progress while transcribing an already finished file | With the published SDK, use `Transcriber.loadsAudio.asStream` to prepare raw audio for a streaming model. Transcript events from an original encoded upload require the [experimental recording extensions](../phase6-implementation.md#native-file-and-recorder-sdk-candidate). |

Live transcription uses the AI SDK's `streamTranscription`. For captions before Stop, choose an adapter that both accepts audio during capture and emits interim transcripts. When the caller requires a bounded upload, preserve the input stream even if the application only reads the final result. A native streaming upload can provide that memory bound independently of when transcription begins.

The published Deepgram adapter takes raw audio for live transcription. For an adapter that accepts live WebM/Opus, use one ordered stream with `inputAudioFormat: { type: 'audio/webm' }`. Include the recorder's first chunk and keep the same call through the last chunk. Each `dataavailable` Blob can depend on the original container header. In browsers with the required codecs, `.loadsAudio` can decode growing Chrome WebM/Opus and AAC/MP4, and Firefox Ogg/Opus, to PCM for a PCM-only model. For browser record-and-send, skip empty chunks and save the first nonempty `event.data.type`. If it is empty, read `recorder.mimeType` while the recorder is active. Firefox can clear the default MIME type on stop. Wait for the `stop` event so the final chunk is included, build the Blob with the saved type and stop the microphone tracks your application acquired. [Tested recordings](../phase6-implementation.md#phase-6-completion)

The recorder example provides both routes. Call `finishedRecording(recorder)` before starting the recorder, then pass its resolved Blob to ordinary `Transcriber` after Stop. For a live adapter, call `liveRecording(recorder)` before starting, pass that stream with the accepted recorder MIME, and start the recorder with a timeslice such as `recorder.start(150)`. Both include the final timeslice. Cancelling the live stream stops the recorder immediately, including during a pending Blob read. Queued data above the application's byte limit ends capture with an error. Both helpers accept an abort signal. In the application's `finally` block, abort any remaining capture and stop the microphone tracks it acquired. [Executable recorder example](../examples/recorder-audio.mjs)

If the live model takes PCM, capture from the microphone directly. The browser example uses a Web Audio worklet to produce mono PCM16 and reports the audio context's actual sample rate. Casai forwards matching samples and resamples when the chosen model requires another rate. The application can request permission on Record and release the microphone on Stop while it waits for the final transcript. The example fails the recording if the consumer falls more than a second behind. Serve both example modules together on HTTPS or localhost. [Microphone example](../examples/microphone-pcm.mjs) · [Audio worklet](../examples/microphone-worklet.mjs)

For a live transcription model configured to send interim results, call this from the application's Record handler. Each recording gets its own Stop signal. Use an ordinary `Transcriber` and omit `onEvent` when the application only needs the final text.

```js
import { transcribeMicrophone } from './microphone-pcm.mjs';
import { create } from 'casai';

async function recordCaptions(model, stopButton, showCaption, abortSignal) {
  const stop = new AbortController();
  const finish = () => stop.abort();
  stopButton.addEventListener('click', finish);
  try {
    const listen = create.Transcriber.asStream({
      model, inputAudioFormat: { type: 'audio/pcm', rate: 16000 },
      providerOptions: { deepgram: { streaming: { interimResults: true } } },
    });
    return await transcribeMicrophone(listen, { stopSignal: stop.signal, abortSignal,
      onEvent(event) { if (event.type === 'transcript-partial') showCaption(event.text); },
    });
  } finally { stopButton.removeEventListener('click', finish); }
}
```

If the caption callback fails, the example stops capture and cancels the provider with the same error. Pressing Stop still flushes the captured samples and waits for the final transcript. When the application already owns a microphone track, use `captureMicrophonePcm(context, track, signal)` and pass its `audio` and `sourceFormat` to the component. Its `stop()` flushes the last partial block. The application retains ownership of its track and audio context. [Chained voice workflow](#guide-streaming-voice-turns)

Finite raw bytes are also accepted, but completion follows the provider's streaming session rules. OpenAI file transcription returns a completed result with the installed adapter. Its separate realtime adapter commits once after input ends and finishes on the first transcription-completed event. This does not establish support for arbitrary long recordings or multiple completed items; use ordinary Transcriber for whole files.

When a source already exposes bytes incrementally, pass that stream directly with its known format. For raw PCM, check that the sample representation, rate and channels match the model’s input. For a finished recording, retain the original filename and content type alongside its bytes. If the application needs both playback and storage from a URL whose content can change, save the media once and replay that version. Reading the URL twice can return two different recordings.

<!-- typecheck: streaming-transcriber -->
```typescript
const transcriberStream = create.Transcriber.asStream({
  model: streamingTranscriptionModel,
});

// audioStream is a ReadableStream<Uint8Array | string> of raw audio chunks.
const transcriptStream = await transcriberStream(
  audioStream,
  { type: 'audio/pcm', rate: 24000 },
);

for await (const part of transcriptStream.fullStream) {
  console.log(part);
}
console.log(await transcriptStream.text);
```

For live captions, read `fullStream` first so your application sees each event. After the loop, await `text` for the transcript to pass to the next step. A workflow that only needs the final transcript can await `text` directly. To show captions in a Template or Script, select the text from the events you consume. [Streaming transcription return fields and errors](https://casai.run/documentation/reference/transcriber_asstream/?view=return#return)

For live raw input, use `(audio, inputAudioFormat)` or `.run({ audio, inputAudioFormat })`. Configure `inputAudioFormat` once to shorten later calls to `transcriberStream(audioStream)`. Ordinary Transcriber tools using raw audio require a configured format because their arguments describe input or preparation. `Transcriber.asStream` has no tool form.

**Published SDK.** For a final transcript from a compatible recording, call `Transcriber({ model })(file)` without a live format. A recognizable WebM supplied as a File, Blob or bytes reached the OpenAI adapter with its original bytes and MIME type. This path can buffer the recording and assign a new upload name. An unnamed byte descriptor also works when its MIME matches the SDK’s detection. For live captions from an encoded recorder stream, use `Transcriber.loadsAudio.asStream` with a supported raw `inputAudioFormat`. Casai decodes the recording progressively. [Browser recordings](#guide-recorded-audio-and-optional-codecs)

**Recording extension candidate.** The following operations were tested with an [experimental SDK build and matching adapters](../phase6-implementation.md#native-file-and-recorder-sdk-candidate). The published `ai@7.1.21` lacks these extensions.

- For transcript events from a completed recording on OpenAI models such as `gpt-4o-mini-transcribe`, use `Transcriber.asStream({ model })(file)` without a live format. Recognizable encoded bytes also select the file operation. A configured `Transcriber.loadsAudio.asStream` file target starts delivery after preparation finishes. Read `fullStream` first and then `text` from that result.
- To preserve an explicit filename on OpenAI or Groq, pass `{ type: 'file', data, mediaType: 'audio/mp4', filename: 'interview.m4a' }`. A File or Blob can be retried. A one-shot byte stream gets one attempt and needs a transport that supports streaming request bodies.
- For live Deepgram captions without decoding, pass the ordered bytes from one recorder to `Transcriber.asStream` with `inputAudioFormat: { type: 'audio/webm;codecs=opus' }`. The candidate also supports Ogg/Opus and WAV with 16-bit PCM. For Nova, set `providerOptions.deepgram.streaming.interimResults` to receive interim text. Flux revises each turn under the same ID. An orderly stop preserves the final pending phrase.

A request-specific component can configure its one-shot audio and be called without arguments:

<!-- typecheck: configured-live-input -->
```typescript
const transcribeThisRequest = create.Transcriber.asStream({
  model: streamingTranscriptionModel,
  audio: requestAudio,
  inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
});
const transcript = await transcribeThisRequest();
console.log(await transcript.text);
```

The same rule applies to configured Translator audio and native-streaming SpeechGenerator text inputs. Inheritance shares the input object; it does not create a new stream. Casai claims a raw ReadableStream on dispatch and a file stream when the SDK takes its reader. A second handoff of that stream throws ValidationError. This includes switching between a transcription file descriptor and live input in either order. A request rejected before it takes the file reader leaves the stream available. After handoff, open a fresh source for another attempt, including after provider failure. Reusable finite audio bytes are wrapped in a fresh stream for each call. Compatible Casai copies in one realm recognize previously handed-off Web streams, Node Readables and iterator objects. An external consumer can exhaust an unlocked Web stream without leaving a detectable claim.

For repeatable operations, a configured function/script preparer can open a fresh stream each time. Normal native LLMAgent results also provide independent textStream projections from the same execution: a preparer can obtain a new view per invocation. Capturing one view in configuration does not make that view reusable. Explicit `makeSharedIterable` sharing retains history; its owner controls disposal. Both audio and streamed speech accept an iterable that opens an independent iterator on each call. Casai does not enable replay automatically for live input.

On prepared components, one object is application context. To supply an audio format when context is optional, use `transcribe({}, format)`, `transcribe(undefined, undefined, format)`, or `.run({ inputAudioFormat: format })`. The format object cannot occupy the context slot.

Script/function modifiers can obtain raw audio; supply its format after context or through `.run()`. Use ordinary `Transcriber.withFunction.asTool` for named preparation arguments and a completed transcript:

<!-- typecheck: transcription-tool -->
```typescript
const transcribeRecording = create.Transcriber.withFunction.asTool({
  model: streamingTranscriptionModel,
  description: 'Transcribe a stored recording.',
  inputSchema: z.object({ recordingId: z.string() }),
  inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
  audio: async ({ recordingId, _toolOptions: { abortSignal } }) =>
    openRecordingAsPcmStream(recordingId, { signal: abortSignal }),
});
```

Here `openRecordingAsPcmStream` is an application helper that opens a fresh, finite raw PCM stream in the configured format for each execution. A preparer may also provide an explicit normal completion boundary. The tool selects `text`, `segments`, `language` and `durationInSeconds` from that execution's native final-result promises; the model receives transcript text by default. The SDK consumes the stream, and native promise rejection or success is preserved. Casai does not concatenate events, add another reader or share an already-consumed source between calls. An indefinitely open source is not a valid tool input. Direct calls on this ordinary tool component also return the completed transcript result. See [SDK streaming transcription](https://ai-sdk.dev/docs/ai-sdk-core/transcription#streaming-transcription).

<a id="guide-speechgenerator" name="guide-speechgenerator"></a>

### SpeechGenerator

`SpeechGenerator` converts text into completed spoken audio. String text with an omitted or string `outputFormat` selects native complete generation. An object `outputFormat` or native non-string text input selects native streaming, which the ordinary component collects. These are request-shape rules: Casai does not test model capabilities by trying one operation and falling back to another.

For a streaming-only speech model and string text, configure a supported format object once. For example, if that model accepts 24 kHz PCM:

<!-- typecheck: completed-streaming-speech -->
```typescript
const completeSpeech = create.SpeechGenerator({
  model: streamingSpeechModel,
  outputFormat: { type: 'audio/pcm', rate: 24000 },
});
const spokenRecording = await completeSpeech('Welcome home.');
console.log(spokenRecording.audioFormat);
```

A string-text call without the object format selects complete execution and may fail on a streaming-only model. Native streaming speech itself permits an omitted format; the object here makes the ordinary call's operation unambiguous. Non-string text plus a complete-only string format is incompatible; the ordinary component rejects it before sending a request. Use `.asStream` to receive incremental output.

Pass a Web text stream or async text iterator directly to SpeechGenerator, including a configured tool. If the native operation rejects its model before accepting the source, retry the untouched source with a compatible model. An accepted stream or iterator is single-use. An iterable factory can supply independent iterators.

<!-- typecheck: speech -->
```typescript
const speaker = create.SpeechGenerator({ model: speechModel });
const spoken = await speaker('Your replacement is on its way.');

console.log(spoken.audio);
```

Configure a speech model and reusable defaults. Shorthand takes `(text, voice?)`, such as `speaker('Welcome home.', 'alloy')`. Format and narration controls use `.run({ text, voice, outputFormat, instructions, speed, language })`; for example, `.run({ text: 'Welcome home.', outputFormat: 'wav', instructions: 'Speak warmly.', speed: 0.9 })`. All input modifiers prepare the text to speak; `.asTool` is also supported. Tools retain the actual audio for your application and use native media content for a supporting receiving adapter/model. The default forwards native file data and media information, including `audio/pcm` when returned. Complete raw speech may expose no sample rate; Casai does not invent one or a WAV header. Format acceptance belongs to the SDK adapter/provider. `toModelOutput` is optional. Use it with application-known sample semantics when you want to package raw audio differently. Casai does not guess missing format details or automatically wrap samples in WAV.

The [result](https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-speech#returns) retains generated audio, format information, and metadata. Combine Transcriber, LLMAgent, and SpeechGenerator for a recording-to-answer workflow. See [SDK speech generation](https://ai-sdk.dev/docs/ai-sdk-core/speech).

`spoken.audio` exposes `.uint8Array`, `.base64`, and `.mediaType`. To return playable audio from a server handler:

<!-- typecheck: speech-response -->
```typescript
const audioResponse = new Response(Uint8Array.from(spoken.audio.uint8Array), {
  headers: { 'Content-Type': spoken.audio.mediaType },
});
```

When saving to a file, choose an extension matching the actual media type or configure a supported output format explicitly.

<a id="guide-streaming-speech" name="guide-streaming-speech"></a>

#### Streaming speech

`SpeechGenerator.asStream` needs a [streaming speech model](https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-speech), even for a complete string. This server example streams the agent’s words to ElevenLabs Flash v2.5. Install `@ai-sdk/elevenlabs@3` and set `ELEVENLABS_API_KEY` on the server.

The OpenAI speech adapter supports complete audio generation only. With that adapter, pass the finished text to an ordinary `SpeechGenerator`, for example `await speaker(await reply.output)` for a text agent.

<!-- typecheck: streaming-speech -->
```typescript
import { elevenLabs } from '@ai-sdk/elevenlabs';

const answerer = create.LLMAgent.asStream({ model });
const say = create.SpeechGenerator.asStream({
  model: elevenLabs.speech('eleven_flash_v2_5'),
});

const reply = await answerer('Describe a peaceful mountain scene.');
const spoken = await say(reply.textStream);

for await (const part of spoken.fullStream) {
  if (part.type === 'audio') {
    await sendAudio(part.audio, part.audioFormat); // Your application's transport.
  }
}
console.log(await spoken.usage);
```

Shorthand is `(textOrTextStream, voice?)`; `.run()` accepts the native fields by name. Text can also be an iterable/array of strings or native text parts with per-part voice/provider options. Templates and text loaders produce a complete string; script/function preparation can return any native text input. Incoming text chunks stay data and are not templated. Whether synthesis begins before text ends depends on the provider. A configured stream/iterator can bind a single-use component; strings, arrays and genuinely replayable iterables can be reused. For repeated consumption, pass a fresh stream or obtain a new branch in a preparer.

Select either `audioStream` for bytes or `fullStream` for audio format, raw and error parts before accessing final metadata promises. These are alternative single-consumer views. Chunks need not be standalone audio files. The SDK exposes error parts on `fullStream` and skips them on `audioStream`. Native streaming takes an audio-format object. Native complete speech generation takes a string format. With `.asStream`, the component returns the live SDK result and cannot be a tool. Ordinary SpeechGenerator collects this native operation when the request uses an object format or non-string text, including through `.asTool`.

**Stopping speech.** Hand off a fresh text stream for each reply. To stop one reply, cancel its selected reader or pass a signal to `.run({ text, abortSignal: controller.signal })` and call `controller.abort(reason)`. A shared signal stops all active replies using it. If a provider finishes early, Casai releases the remaining text and keeps the completed audio. An abort after handoff closes a one-shot text source even before its first read. If validation rejects the call before handoff, the input stays yours. Select `fullStream` or `audioStream` before awaiting usage. Usage can settle before the last read. You can still abort while that read is pending. An async iterator blocked inside its own `next()` may need a separate signal to interrupt its work. [Speech cleanup checks](../phase6-implementation.md#stock-sdk-switch)

<a id="guide-streaming-voice-turns" name="guide-streaming-voice-turns"></a>

#### From microphone captions to a spoken reply

The streaming voice example takes a configured `Transcriber.asStream`, a speaking `LLMAgent.asStream`, a `SpeechGenerator.asStream` and one mono microphone stream. The application supplies caption, playback and stop-playback callbacks. The example awaits each caption in order. A caption writer can use its second argument, the session signal, to cancel pending I/O. Start `runVoiceTurns` once for the recording. The transcription result stays open across replies. Use a dedicated speaking agent when a workflow also has planning or tool-execution steps. [Executed application example](https://github.com/geleto/casai/blob/main/docs/examples/streaming-voice.mjs)

For the Deepgram recorder adapter candidate, enable Nova interim results and append each stable segment to the current utterance. “Turn on” can arrive as a final segment and “the lights” as another. Submit the combined text when `providerMetadata.deepgram.speechFinal` signals the boundary, including when the boundary packet has empty text. With Flux, display draft updates and commit a turn index once on `EndOfTurn`. An eager ending, a resumed turn or the last update at microphone shutdown can still be provisional. For a push-to-talk interface the user's commit can supply the boundary. [Recorder adapter qualification](../phase6-implementation.md#native-file-and-recorder-sdk-candidate)

For each committed utterance, select `fullStream` in the expression that binds the script variable. Cascada 0.7.0 can inspect enumerable getters when assigning an already-created SDK result to a variable. On a single-consumer result, that inspection can claim a stream before the application reads it. The application binds `spokenText` to a reader that forwards the speaker's text deltas and propagates errors. The first audio bytes can reach the player while the language model is still generating.

```cascada
var parts = answer.run({ prompt: utterance, abortSignal: turnSignal }).fullStream
return speak.run({ text: spokenText(parts, turnSignal), abortSignal: turnSignal })
```

For a long plain-text reply with one listener, the example also accepts `answer: singleListenerAnswer(model)`. It uses the AI SDK's `experimental_streamTextLowMemory`. The player owns one projection and the SDK can report completion metadata as the player drains it. Choose the ordinary `LLMAgent.asStream` when you need Casai prompt preparation, replay or final conversation history. Accessing a completion promise such as `finishReason` on the ordinary result starts a consumer that can read ahead of a paused player. [Executed single-listener example](https://github.com/geleto/casai/blob/main/tests/fixtures/streaming-voice-workflow.test.mjs)

Give each reply its own abort signal. On the next Flux turn start or first Nova speech evidence, cancel the old agent and synthesis, discard queued playback and keep listening on the original microphone. The `play(speech, signal)` callback consumes one output view, stops scheduling samples on abort and resolves when playback finishes. Read `speech.fullStream` and propagate errors so an interrupted reply can fail even after the first words play. In this example, returning early also stops the writer. Use a separate signal for a text result you still need. The session signal stops capture as well as the current reply. [Turn, cancellation and late-error tests](https://github.com/geleto/casai/blob/main/tests/fixtures/streaming-voice-workflow.test.mjs)

**HTTP playback.** For a model configured to emit MP3, register its ongoing speech result under a reply ID in the authenticated conversation. Pass the Fetch `Request` to `takeMp3Reply(replies, replyId, request)` and return its `Response`. HEAD returns the playback headers and leaves the reply available for GET. Point the audio element at that URL. In a multi-worker deployment, route the GET to the worker holding the live reply. The example claims the existing stream once, checks the emitted format and forwards its bytes as `audio/mpeg`. A repeated GET receives 410. Expire unclaimed replies with their owning conversation. For replay, seeking or a disconnected listener, serve a committed asset with a stable ID. A service that retains run events can resume them from its execution ID and last delivered event ID. Continuing live playback would also require the service to retain the audio and its playback position. Starting generation again creates a new reply. A browser can start a longer response before EOF and still buffer a short utterance. Use PCM scheduling when you need tighter control of first playback. [HTTP example](https://github.com/geleto/casai/blob/main/docs/examples/streaming-voice.mjs)

On Windows, [Edge 159 can stall on a live MP3 response](https://github.com/MicrosoftEdge/WebView2Feedback/issues/5858). If your player needs early playback, check `MediaSource.isTypeSupported('audio/mpeg')` where Media Source Extensions are available. Fetch the reply once and append each chunk to a `SourceBuffer`, waiting for `updateend` between writes. Choose the player before requesting the stream because the first GET claims it. [Local playback comparison](../chromium/02-edge-mp3/README.md)

**Saved voice memos.** The same example exposes `voiceMemoTool(speak, save)`. Its application-owned writer receives the MP3 stream, filename, MIME and cancellation signal. It returns an immutable asset ID after the write commits. A failed write aborts the ongoing synthesis. The tool returns that receipt and the caption to the application. Its `toModelOutput` sends the caption to the language model. An authorized playback route can later read the stored bytes by ID. A playback retry can use that ID without generating the memo again. If the tool call itself can be redelivered, apply the durable action pattern in the voice backend section. Use an application-owned file record when a model-facing tool result must also survive a later turn. [Streaming write and result projection](https://github.com/geleto/casai/blob/main/docs/examples/streaming-voice.mjs)

<a id="guide-translator" name="guide-translator"></a>

### Translator

`Translator` uses one native streaming operation. Supply audio in a format the chosen translation adapter accepts. Matching recording bytes pass through directly. Ordinary calls collect the completed target-language audio and text. `Translator.asStream` exposes live events. OpenAI exposes `translation('gpt-realtime-translate')` for speech translation. [SDK streaming translation](https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-translate)

Pass an uncompressed WAV, a Web Audio `AudioBuffer` or raw samples to `Translator`. Configure the model's target format and language once. Use `Translator.loadsAudio` for supported browser recordings or for FFmpeg preparation on Node.js. [Audio formats and examples](#guide-recorded-audio-and-optional-codecs)

<!-- typecheck: completed-translation -->
```typescript
const translateRecording = create.Translator({
  model: translationModel,
  inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
  targetLanguage: 'fr',
});
const completed = await translateRecording(recordingPcm);
console.log(completed.translationText, completed.audio);
```

To consume incremental events instead:

<!-- typecheck: streaming-translation -->
```typescript
const translate = create.Translator.asStream({
  model: translationModel,
  inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
  targetLanguage: 'fr',
});

const translated = await translate(audioStream);
for await (const part of translated.fullStream) {
  console.log(part.type); // Audio and source/translated text events.
}
console.log(await translated.translationText);
```

Shorthand takes `(audio, inputAudioFormat?, targetLanguage?)`. Configure either secondary input or supply it at invocation; `translate(audioStream, 'es')` can omit a configured format. With `.loadsAudio`, a leading string is always the file/URL resource. When the resource is configured, use `translate(undefined, undefined, 'es')` or `.run({ targetLanguage: 'es' })`. `.run()` names the same fields and native options, including source language and output format. Script/function preparers can open raw audio; text/template modifiers do not apply to it. Required context remains explicit where its object shape overlaps an audio-format object.

Consume the single `fullStream` before final text/metadata promises when both are needed. Audio parts keep their native bytes-or-base64 form; final source/translation text comes from the SDK's finish data. An audio-only provider may return empty translation text. The streaming result has no separate audioStream alias. Ordinary Translator and its `.asTool` form collect the same native operation; `.asStream` cannot combine with `.asTool`. Provider language/format validation, errors and cancellation retain native behavior.

<a id="guide-recorded-audio-and-optional-codecs" name="guide-recorded-audio-and-optional-codecs"></a>

### Audio with and without node-av

**Browser recordings.** Use ordinary `Transcriber` when the provider accepts the original file. To convert a recording, pass a `File`, `Blob`, bytes, an ordered byte stream or an absolute HTTP(S) URL to a component created with `.loadsAudio`. For example, `Transcriber.loadsAudio({ model, fileAudioTarget: { format: 'wav', codec: 'pcm_s16le' } })(recordingBlob)` prepares a WAV. With a PCM-only transcription or translation model, set `inputAudioFormat` instead. Casai can begin supplying PCM before an upload ends.

For a receiver that accepts the original AAC recording, send it unchanged. On Windows, [Firefox can decode the start of a Chrome AAC recording differently](../firefox/01-aac-first-block/README.md) from FFmpeg, Chrome and Edge. This affects conversion to PCM or WAV. When you need the FFmpeg waveform, prepare the original on Node with the [optional LGPL decoder](#guide-recorded-audio-and-optional-codecs).

Before capturing audio, check `MediaRecorder.isTypeSupported(mimeType)` on the target device. A browser can decode an existing AAC file even when it cannot record AAC. For example, if MP4/AAC recording is unavailable and your provider accepts WebM/Opus, check for `audio/webm;codecs=opus` and send that recording unchanged.

The recording worker supports common Safari and Chrome AAC/MP4, Chrome WebM/Opus and Firefox Ogg/Opus recordings, as well as WAV and FLAC. Decoding compressed audio requires a secure context and a WebCodecs `AudioDecoder` that supports the recording. Allow dedicated workers from `blob:` in your content security policy. Stream uploads also need transferable streams. Where that feature is unavailable, collect the entire take in one Blob, including the first and final recording chunks. For MP3 and Vorbis, use an endpoint that accepts the original bytes or decode the audio before passing it to Casai. The browser worker rejects conversion when it cannot verify the playable ending.

**Aligning captions with video.** Prepared audio starts at the first playable sample in both Node and the browser. A track that starts 1.5 seconds into a video does not spend 1.5 seconds of your audio budget on silence. To display its subtitles on the video clock, add the track’s 1.5-second offset to each returned segment’s start and end. Get that offset from the video or recording metadata. Keep it separate from any encoder delay. Recorded silence and pauses between samples stay in the prepared audio. Ordinary forwarding leaves the original timeline with the provider.

For Matroska with AAC, Node’s FFmpeg decoder can play a full last packet when the final block specifies a shorter interval. In the [delayed audio example](../phase6-implementation.md#recording-review-follow-up), this added 17.3 ms at the end. If you need identical endpoints across runtimes, supply a PCM WAV trimmed to the desired interval.

The browser accepts the same file-target fields as Node. It can prepare WAV or copy compatible audio to WebM/Opus or M4A/AAC without a decoder. A sole WebM/Opus target can copy the tested Chrome WebM recording. Copying Firefox's Ogg/Opus to WebM or Safari's AAC to M4A can expose trimmed samples. Casai rejects those incompatible sole targets before file dispatch. WAV conversion also needs a verified playback interval. When an Ogg recording ends partway through its last Opus packet, copying that packet to WebM can restore discarded audio. With a WAV primary and a WebM alternative, Casai uses WAV if it cannot verify the ending before copying.

FFmpeg often writes a final `DiscardPadding` value in WebM/Opus, including for unedited clips. For a single final Opus packet, the browser can omit that padding when preparing raw PCM or WAV. A forced WebM copy that would restore those samples fails. For a trim in the middle of a recording, export a flattened file first.

Damaged recording headers, missing declared samples, incomplete MP4 fragments and WebM blocks, and malformed or chained Ogg streams raise `ValidationError` in browser preparation. Standalone FLAC checks cover every frame’s header and checksum even when the sample count is unknown. File preparation fails before dispatch. A raw provider can receive a verified prefix before a later read fails. [Recording checks](../phase6-implementation.md#recording-review-follow-up)

If the provider also accepts WAV, you can configure a WAV primary with compressed copy alternatives. Casai uses WAV when inspection rules out all the copies. If copying starts and a later packet reveals a pause or trim that the copy cannot preserve, the call rejects before sending a file. Retrying a one-shot upload requires a fresh source. An optional format supported only on Node can stay in a shared profile. [File-target selection](../streaming-modifiers-plan.md#raw-samples-completed-files-and-timing) · [Recorded example](../phase6-implementation.md#browser-copy-and-source-handoff-review)

For browser M4A copies, `fileAudioTarget.maxDurationSeconds` includes pauses and all the padding a decoder may play. For example, a 48 kHz Chrome recording ended at frame 63,469, but its AAC packets could play through frame 63,488. A sole M4A target accepts a cap of `63488 / 48000` seconds. At `63469 / 48000`, a WAV primary delivers exactly 63,469 frames and a sole M4A target rejects before sending a file. A fragmented one-shot upload can also select WAV when checking the AAC alternative would require replaying the upload. [Playback measurements](../phase6-implementation.md#browser-recorder-copy-limits-and-metadata)

**Choosing a browser input.** For video or an MP4 or M4A with its index at the end, prefer `transcribe(file)` to `transcribe(file.stream())`. A `File`, `Blob`, finite bytes or a URL supporting byte ranges lets the reader revisit earlier audio. A one-way upload or a single HTTP 200 response has a 256 KiB window for earlier bytes. Interleaved video, even in a fragmented MP4, can exceed that window. Larger upload chunks do not extend it. If preparation reports that it needs earlier bytes, retry with a seekable input. Increasing `maxPreparedAudioBytes` only changes the output budget.

The browser selects the default audio track. Explicit track indexes, playlists and native FFmpeg settings are unsupported in browsers. Combined HTTP ranges require readable, consistent strong ETags and range metadata. If your server does not provide them, pass a File, Blob or bytes for recordings that require seeking. Node.js `.loadsAudio` uses node-av. Ordinary PCM/WAV calls also run in the browser.

For a single-track recording at an extensionless URL, a Node component can force the MOV demuxer. A browser child can inherit the same WAV target and let the browser inspect the source. On a multitrack file, clearing an explicit track also selects the runtime's default microphone, which can differ between Node and the browser.

<!-- typecheck: shared-recording-config -->
```typescript
const recordingSettings = create.Config.loadsAudio({
  fileAudioTarget: { format: 'wav', codec: 'pcm_s16le' },
  mediaSettings: { format: 'mov' },
});
const nodeTranscriber = create.Transcriber({ model: transcriptionModel }, recordingSettings);
const browserTranscriber = create.Transcriber({
  model: transcriptionModel,
  mediaSettings: undefined,
}, recordingSettings);
```

Browser raw PCM and PCM16 WAV conversion use the same linear resampler for mono and stereo. When reducing 48 kHz to 24 kHz, a 16 kHz tone can appear at 8 kHz. Node's native FFmpeg decode path filters before downsampling.

**Prepared URLs use the whole recording.** For a three-second recording, passing `https://example.com/meeting.wav#t=1,2` to `.loadsAudio` sends all three seconds to the provider. Node and browsers ignore playback selectors in the fragment. The selected track's own playback edits still apply. To send just the interval from 1 s to 2 s, export that clip and pass it as the source.

On Node and in browsers, `.loadsAudio` removes descriptive source metadata from prepared files. For example, a prepared WebM omits the source track's name, language and commentary flags. The rule also covers artwork and Vorbis comments embedded in codec headers. Ordinary file transcription preserves the original bytes and tags. On Node, for an Ogg/Opus recording made by joining successive sections, request raw PCM or choose WAV without an Opus copy alternative. If a packet copy encounters a trim it cannot preserve at the join, preparation rejects before sending the file.

If the sections change the Opus playback gain or the decoder cannot verify the join, export a flattened recording. Joined Ogg/Vorbis recordings need this step because the native decoder carries sound from the previous section into the next one. An Ogg/FLAC copy can preserve the encoded audio across a title change and remove both titles. [Verified examples](../phase6-implementation.md#6b-addendum-implementation)

`.loadsAudio` accepts a Web Audio `AudioBuffer` on Node and in the browser. Its own rate and channels take precedence over a configured headerless layout. Each channel supplies one Float32 plane with the buffer's declared number of samples. On Node, a locally imported Web Audio buffer works in `transcribe(buffer)` and `transcribe.run({ audio: buffer })` without installing a global constructor. For a tool, use `tool.run({ audio: buffer })` to replace its recording. A positional `tool(context)` call keeps its application context.

In the browser you can also supply headerless PCM as a numeric sample array, finite bytes, a Blob or a transferable byte stream with `sourceFormat`. Specify `encoding` for bytes, Blobs and streams. Choose a WAV target matching the source to preserve its channels and stored precision. For mono PCM16, a WAV file and raw delivery at the same rate contain identical samples. The same component can also open a supported recorder Blob. Node uses its optional node-av peer. For the browser WebM/Opus and M4A/AAC copy targets, omit `sampleFormat`. [Tested inputs](../phase6-implementation.md#phase-6-completion)

With code splitting, `AudioBuffer`, described numeric samples and identified finite raw PCM (`Uint8Array`, `ArrayBuffer` or Blob) load the smaller PCM worker. A bounded header check lets a recording override a configured raw layout. Streams use the recording worker so classification and playback share one reader.

For a `pcm_f32le` WAV, the browser can convert mono or stereo PCM WAV and FLAC at the source rate or a requested rate while preserving the channel count. This includes zero-frame WAV. For other recordings or a mono mix, choose `pcm_s16le`. Stereo Opus can also produce a stereo PCM16 WAV. A matching WAV target can preserve the source’s stored PCM precision.

The browser plays successive WAV data chunks in order and requires whole sample frames, including in WAVs with streaming headers. Release any reader you hold on an upload before handing it to the component. For incremental delivery, cancelling `fullStream` or its reader releases the component-owned upload. Pass an `AbortSignal` to stop a call you abandon before selecting a result view.

An Android Chrome `MediaRecorder` stream can deliver PCM to a raw-input model while the recorder is still running. This also works when a server sends that single-track WebM/Opus recording in one HTTP response. If the provider takes a WAV or WebM file, Casai finishes preparing the file before uploading it. [Browser and device results](../phase6-implementation.md#phase-6-completion)

Pass a generated audio file or a speech tool’s serialized file to an ordinary Transcriber or Translator as the first argument or as `audio` in `.run()`. For raw audio, supply a Web stream, async iterable or binary Node Readable and the model’s accepted `inputAudioFormat`. For an encoded stream on the published SDK, use `.loadsAudio` to prepare a raw stream or a complete target file. Forwarding the encoded chunks directly with `{ type: 'file', data: recordingChunks, mediaType, filename }` requires the recording extension and a supporting adapter. [Audio input forms](README.md#composing-inputs)

A selected file's MIME and observed `audioFormat` must agree, including rates declared in either MIME string. If a file header identifies an ISO Base Media container with an unfamiliar brand, a compatible MP4 label can still pass the original recording through. A conflicting label such as WAV or AAC fails before the provider receives it. A declared PCM rate must also match `sourceFormat.sampleRate`. A 24 kHz PCM payload can pass directly to matching raw input. To change its rate or produce a file container, supply the original rate, channel count and encoding in `sourceFormat`. On `.loadsAudio`, headerless PCM always requires that layout and goes through the backend, including when the input and output rates match.

For a completed local recording on Node, you can pass a Blob such as `await openAsBlob('talk.flac', { type: 'audio/flac' })` from `node:fs` to ordinary Transcriber. Keep the backing file unchanged while the Blob is in use. Preserving an explicit upload filename requires the recording extension. For Node `.loadsAudio` preparation, a path preserves native seeking. Use a request body or ordered recorder byte stream when input is genuinely incremental.

An audio call claims the source at the first preparation read or native acceptance. Before that boundary, a capability rejection leaves it available for retry, including through lazy PCM conversion. An accepted one-shot source stays claimed even if the provider reads nothing. Successful completed calls wait for cleanup, including when a raw Web input is locked by the provider. A producer cleanup failure preserves the successful result.

For browser uploads, a read error already observed when the worker returns audio stops preparation with the original error, even if the recording contains all its declared samples. A raw provider may have received an earlier portion of the audio. Casai does not drain the rest of an upload to check for errors after the provider finishes early.

While a completed Transcriber or Translator call is pending, abort or provider failure rejects it promptly with the original reason. This also covers a provider that ignores cancellation and a producer that is still closing. Cleanup continues independently.

Iterator objects and Node Readables are single-use. Iterable factories can supply fresh iterators. Supply an unread, non-flowing binary Node stream. Buffered bytes are fine. Text-decoded streams and object-mode string chunks fail validation. Casai requests data on the first consumer pull. An iterator's `return()` can wait for a pending `next()`, so implement interruptible I/O where timely release matters.

Self-describing recordings supply their layout. With a reusable raw layout configured, `.loadsAudio` starts classification with up to 4 KiB of the supplied bytes and reads stream prefixes only after claiming the source. On Node and in the browser, plausible QuickTime, MP4 or EBML headers can extend that prefix up to 64 KiB. If the prefix remains inconclusive, pass a Blob with the recording's MIME type or use a component without `sourceFormat`. For actual raw samples with a similar prefix, use numeric PCM samples or an `audio/pcm` Blob with the matching layout. A declared encoded MIME selects recording handling even without a recognizable header. Node paths and URLs use native opening. Headerless paths and URLs use explicit native demuxer and sample settings. Ordinary raw streams remain unsniffed. Headerless MP3 and ADTS can resemble PCM, so use `.loadsAudio` with an identified recording.

Ordinary file transcription already forwards the tested Safari MediaRecorder MP4 unchanged as `audio/mp4`. You can pass its bytes or a Blob assembled from the recording's chunks, even when the Blob has an empty or incorrect MIME type. This path needs a transcription provider that accepts the encoded file. For live transcription or translation, send the original encoding if the adapter accepts it. A PCM-only model needs decoded samples.

For ordinary file transcription, a reusable `sourceFormat` applies to headerless samples. The same component accepts an SDK URL object or a base64 recording with an identifiable container, such as WAV. With this layout configured, base64 starting with only an MP3 or ADTS frame prefix is ambiguous and the call fails. For headerless PCM, decode the string to bytes and pass those bytes with the layout. For an encoded recording without a recognizable header, pass encoded bytes to `.loadsAudio` with an appropriate declared MIME or demuxer. For URL objects the SDK can use the adapter's URL operation. On a download it uses an audio response MIME or identifies the bytes. Casai checks the SDK's file label and rejects known mismatches such as Matroska labeled as WebM. Use `.loadsAudio` with a WAV or FLAC target for those recordings. It can also decode AIFF and Sun AU for raw model input. A headerless PCM Blob's declared rate and channel count must agree with the layout used for conversion. Ordinary direct PCM, PCMU and PCMA delivery checks those declarations against the model target.

The installed SDK looks past up to 128 KiB of leading ID3 metadata to identify MP3 audio. Embedded artwork can exceed that limit. A declared `audio/mpeg` MIME cannot override the SDK's byte detector. Use `.loadsAudio` with WAV or FLAC output when the SDK cannot identify the file.

Ordinary PCM conversion reads extensible WAV recordings with left-aligned integer samples, including 20 bits stored in 24 and 24 bits stored in 32. With a reusable raw layout, MPEG transport streams, ASF/WMA and FLV uploads go through `.loadsAudio`. Untagged MP3 and ADTS AAC also count as encoded when three consistent frame headers fit within the 4 KiB prefix at their declared offsets. Shorter or inconclusive prefixes can be valid PCM. Supply a declared encoded Blob MIME or a native demuxer for those recordings.

Configure the model's **target** once. For example, `inputAudioFormat: { type: 'audio/pcm', rate: 24000 }` requests 24 kHz mono, signed 16-bit little-endian PCM for the model. It applies to transcription with a raw-input model and to translation. For ordinary file transcription, omit it and Casai sends the provider an encoded recording.

<a id="guide-audio-without-node-av" name="guide-audio-without-node-av"></a>

#### What to pass for each audio source

A speech result can carry its sample rate in `audioFormat` or its MIME parameters. On an ordinary call, a compatible PCM, PCMA or PCMU target with no rate inherits the selected file's rate for that invocation. A different PCM rate requires a complete `sourceFormat` to convert the samples. With `.loadsAudio`, always give a selected headerless PCM file its source rate, channels and encoding. A native recording upload preserves MIME parameters such as `codecs=opus` when forwarding original bytes. Conversion uses the output format.

Aborting while `.loadsAudio.asStream` opens an input rejects the call with your abort reason. If an async generator is waiting inside `next()`, its cleanup finishes when the producer releases that wait.

| Your input | Source format information you supply | How Casai handles it |
| --- | --- | --- |
| Uncompressed WAV as a `File`, `Blob`, `Uint8Array` or `ArrayBuffer` | None. The WAV header contains encoding, sample rate and channel count. | For raw model input, Casai reads the header, mixes channels to mono and resamples to the target. For file transcription it passes the WAV through. |
| Web Audio `AudioBuffer` | None. The buffer exposes its rate, channels and floating-point samples. | Pass the whole buffer directly. Casai reads its channels and prepares a WAV or the model's raw PCM. |
| Headerless `Int16Array`, `Int32Array`, `Float32Array` or `Float64Array` | Set `sourceFormat.sampleRate` in Hz and `sourceFormat.channels`. The array type supplies the encoding. | Casai reads interleaved samples. For file transcription it wraps them in WAV. For raw model input it converts them to the target. |
| Headerless bytes or a raw chunk stream that **already matches** `inputAudioFormat` | None beyond the configured model target. | An ordinary component forwards the samples as supplied. |
| Headerless bytes or a raw chunk stream that **needs conversion** | Set `sourceFormat` with `sampleRate`, `channels` and `encoding`. A byte buffer or base64 chunk carries none of those fields. | Casai converts integer or floating-point PCM. A raw stream is processed as chunks arrive. |
| Another encoded recording, such as WebM/Opus, MP3, or video | None for normal files. | For file transcription, send a recording the provider accepts directly. For local preparation, browser `.loadsAudio` handles supported recordings such as WebM/Opus. For MP3, native format options or explicit track selection, use Node.js `.loadsAudio` with FFmpeg. |

WAV recordings from streaming writers can leave the RIFF and final audio sizes at zero or `0xffffffff`. For raw input, Casai reads those samples to the end of the supplied recording. An incomplete PCM frame or a file ending before its declared size raises a validation error.

**Repairing older WAV files.** Some older Recorder.js and RecordRTC exports have an outer RIFF length that is four or eight bytes off. Browser preparation and direct WAV conversion check declared lengths strictly. Keep the original and export a fresh PCM WAV from a trusted editor. For a classic RIFF/WAVE file with intact chunks, you can instead repair a copy by writing the file length minus eight as a 32-bit little-endian unsigned integer at byte offset four. First verify that the last `data` chunk ends exactly at EOF including any pad byte and contains a whole number of frames. Leave the data size and samples unchanged. This repair cannot recover missing audio and does not apply to RF64.

For example, a browser file picker can hand its WAV `File` straight to a translation component. The recording can be stereo or sampled at a different rate.

<!-- typecheck: translate-wav-file -->
```typescript
const translate = create.Translator({
  model: translationModel,
  inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
  targetLanguage: 'fr',
});
const { translationText } = await translate(wavFile);
```

If `recording` is a decoded Web Audio `AudioBuffer`, `await translate(recording)` includes all its channels. Some capture or editing workflows take just one channel, for example the microphone on channel 0 of a stereo interview. `getChannelData(0)` returns that channel as a `Float32Array`. The array contains the sample values. The rate stays on the original `AudioBuffer`, and selecting a single channel gives `channels: 1`. [Web Audio specification](https://www.w3.org/TR/webaudio-1.0/#dom-audiobuffer-getchanneldata)

<!-- typecheck: translate-channel-samples -->
```typescript
const result = await translate.run({
  audio: recording.getChannelData(0),
  sourceFormat: { sampleRate: recording.sampleRate, channels: 1 },
});
```

Live microphone capture is another common source of headerless PCM. An `AudioWorklet` receives samples per channel. If the capture code sends just the samples to a server, send the capture rate and channel count once alongside them. Sending the underlying bytes also drops the typed array's encoding. Uploading a complete WAV preserves all three fields in its header. [Web Audio worklets](https://www.w3.org/TR/webaudio-1.0/#AudioWorklet)

Choose **WAV file**, **Web Audio AudioBuffer** or **Headerless PCM** under **Recording example** in either component's matrix. All three examples use the same model target. [WAV file](https://casai.run/documentation/reference/transcriber/?options=wavFile) · [Whole AudioBuffer](https://casai.run/documentation/reference/transcriber/?options=webAudioBuffer) · [First-channel PCM](https://casai.run/documentation/reference/transcriber/?options=channelSamples)

Direct WAV conversion supports little-endian RIFF/WAVE containing integer PCM or IEEE floating-point audio. Use `.loadsAudio` for compressed WAV, WebM/Opus or other containers that need decoding. For a model that accepts a different raw encoding, such as G.711, supply chunks already in that encoding.

For byte input, Casai accepts `pcm_u8`, `pcm_s16le`, `pcm_s24le`, `pcm_s32le`, `pcm_f32le` and `pcm_f64le`. The browser and Node.js use workers for PCM conversion. In a browser, allow `blob:` workers in the Content Security Policy. Casai requires `cascada-engine@^0.7.0` for its browser exports and stream composition.

A direct `ReadableStream` supplies chunks in the model's wire format. Use `sourceFormat` for headerless PCM conversion. For a WAV, pass the `File` or `Blob` itself. For a completed-file operation in the browser, `await new Response(stream).blob()` collects a finite recording with its header. For live captions, hand the ordered stream to a compatible adapter or use `.loadsAudio` to convert a supported recording stream to PCM on Node.js or in the browser. Keep supplied samples unchanged until consumption finishes and supply a fresh stream for each call.

An application can pass a recording from a same-origin iframe through the same positional calls and `.run()`. For example, a file picker in the iframe can supply a `File` directly. AVI, Core Audio Format (CAF) and Sony Wave64 carry recognizable container headers. Use `.loadsAudio` on Node to decode their audio tracks.

When a completed transcription or translation needs PCM stream conversion, Casai releases the original reader and its worker when the provider finishes or fails, including when the provider reads only a prefix. With `.asStream`, the caller owns the live result. Pass an `abortSignal` and abort it when abandoning the input to release a pending read even if the provider still holds its reader.

<a id="guide-audio-with-node-av" name="guide-audio-with-node-av"></a>

#### Open and convert recordings with node-av

Node.js `.loadsAudio` requires the published LGPL build. Install it under the `node-av` alias in the application that opens the media. Casai uses the binding directly and needs no command-line tools.

```sh
npm install node-av@npm:node-av-lgpl@7.1.0
```

The default `node-av` package uses a different build. If you already installed it, run the command above to replace it and commit the updated application lockfile. Casai raises `ConfigError` before reading the recording if the package is missing, the distribution is unsupported, a local binary overrides the published addon or FFmpeg reports an incompatible build. Ordinary audio calls and browser preparation work without this installation.

Pass the original recording to `Transcriber.loadsAudio` or `Translator.loadsAudio`. FFmpeg detects the input container, codec, rate and channels and selects the best audio track. Usually the only format setting is the **target** your model accepts. For a raw-input model use `inputAudioFormat`. For file transcription use `fileAudioTarget` with the accepted container and codec. Add a target rate or channel count only when the model requires it.

Node preserves interior pauses when it decodes a raw track or converts a file. An interior pause is time between two groups of recorded samples. For example, if one group ends at 0.5 s and the next begins at 1.5 s, the recording contains a one-second pause. A WebM/Opus packet copy keeps that interval in the packet timestamps. Raw PCM and PCM WAV write silent samples at the output rate. A compressed packet copy into a flat file fails if it would shorten the pause. Choose a primary target such as PCM WAV to convert compressed input. Playback duration includes the pause in every case. A millisecond container clock can round the end of one frame and the start of the next differently. Casai accounts for that precision when deciding whether to insert silence. When 20 ms PCM packets have an actual 1 ms gap, raw and WAV output preserve all 48 silent samples at 48 kHz. Successive decoded frames that share a timestamp still contribute all their samples.

`maxPreparedAudioBytes` defaults to 32 MiB. It bounds finite PCM conversion, WAV wrapping and the PCM prepared for a raw model or a native encoder. For an ordinary WAV File or Blob sent to a raw model, Casai can reject an oversized conversion from a header that establishes the complete sample count. For example, a 16 kHz mono PCM16 encoder uses 32,000 bytes per second of audio including generated silence, even when an AAC decoder works in floating point. A timestamp-only copy spends bytes on the packets and container it stores. The buffered file has the same default limit. Set `fileAudioTarget.maxBytes` to give the completed file, including its headers, a separate limit. Use `fileAudioTarget.maxDurationSeconds` to limit playback time.

A WAV packet copy charges every silent sample it generates to `maxPreparedAudioBytes`. For example, two one-second pauses in 48 kHz mono PCM16 need 192,000 bytes of generated silence. The completed WAV, including its recorded samples and headers, must also fit the file limit.

Raw audio that uses exactly `maxPreparedAudioBytes` bytes fits the limit. When a PCM WAV or standalone FLAC has a known sample count, Casai can reject oversized output before the provider call at the original rate or when upsampling. Other inputs, including downsampled recordings and codecs that trim padding, enforce the byte budget as audio is produced. Their provider call may already have started. Ordinary live raw streams remain open-ended.

For example, POST a browser's original `MediaRecorder` recording or a video file to your server. This application accepts up to five minutes and a 10 MiB output file. Its transcription model takes a 16 kHz mono PCM16 WAV.

On an upload server, FFmpeg's default diagnostics can write resource URLs to stderr, including signed query strings on referenced files. At Node process startup, use `import { Log, AV_LOG_QUIET } from 'node-av'` and call `Log.setLevel(AV_LOG_QUIET)` before opening media. The host owns this process-wide setting, including all Casai workers and other node-av users.

<!-- typecheck: transcribe-video-track -->
```typescript
const transcribeUpload = create.Transcriber.loadsAudio({
  model: transcriptionModel,
  fileAudioTarget: {
    format: 'wav', codec: 'pcm_s16le', rate: 16000, channels: 1,
    maxDurationSeconds: 300, maxBytes: 10 * 1024 * 1024,
  },
});
if (!request.body) throw new Error('The request needs a recording.');
const { text } = await transcribeUpload(request.body);
```

The request body is forward-only. For a container that needs seeking, pass complete encoded bytes. A path such as `'./interview.caf'` also keeps native seeking. Casai copies compatible encoded audio when possible, converts when needed and owns cleanup. To select a different audio track, set `mediaSettings.track` to its zero-based stream index. Headerless PCM needs an input description even at the model rate. Supply `sourceFormat` for numeric samples or raw bytes/streams. For headerless paths and URLs, select `mediaSettings.format` and native sample options. An ordinary component can forward already-compatible raw bytes with only `inputAudioFormat`. An explicit native demuxer override takes precedence for non-array inputs.

A reusable PCM layout also recognizes HLS and FFconcat manifest headers. Uploaded manifests retain the same child-resource access limits as other uploads. Pass a trusted playlist by its original path or URL when its segments use relative references.

For headerless uploads, the MIME type determines which sample description to supply.

| Uploaded Blob | Input settings for Node `.loadsAudio` |
| --- | --- |
| `audio/pcm` | Supply `sourceFormat` with the recording's encoding, sample rate and channel count, or select an explicit native demuxer. |
| `audio/L16` | These are signed 16-bit big-endian samples. Use `mediaSettings.format: 's16be'` and the recorded sample rate and channel layout. [L16 media type](https://www.rfc-editor.org/rfc/rfc2586) |
| `audio/pcmu` or `audio/pcma` | Use `'mulaw'` or `'alaw'`, respectively. An 8 kHz mono μ-law example uses `mediaSettings: { format: 'mulaw', options: { sample_rate: 8000, ch_layout: 'mono' } }`. |

With the native demuxer omitted, a recognizable recording supplies its own format. This includes AMR phone recordings, NIST SPHERE speech files, WavPack, True Audio, MPEG program streams and containers such as NUT and RealMedia. For untagged AC-3, E-AC-3, DTS, MPEG Layer II/III or AAC, Casai follows frame lengths within the 4 KiB prefix. A lone sync word can occur in raw PCM.

Ordinary raw-input calls also accept PCM WAV files whose writer omitted the final alignment byte after an odd data chunk or recorded a stale average byte rate. The channel layout, sample rate, sample width and complete sample frames still determine what is sent to the model.

On Node.js, `.loadsAudio` loads the optional `node-av` binding on invocation. Browsers start a dedicated worker on demand for supported recordings. Decoded `AudioBuffer` values, described numeric samples and finite bytes identified as raw PCM use a smaller PCM worker. Enable code splitting in your bundler to defer downloading the recorder until it is needed. An unsplit bundle that imports `Transcriber` can include both workers up front. Use named imports for non-audio components so bundlers can remove unused audio modules. `.asStream` selects incremental results for either direct or native input. Ordinary `SpeechGenerator` and `Translator` calls return completed audio bytes. [Completed audio](#guide-completed-audio-and-tools)

<a id="guide-loading-media-and-format-auto-detection" name="guide-loading-media-and-format-auto-detection"></a>

##### Loading media and format auto-detection

Use `.withAudio` to return an inherited audio component to ordinary supplied-audio behavior. Clear inherited `mediaSettings` and any file-preparation target when leaving `.loadsAudio`. Source selection does not clear inherited `.asStream` or `.asTool`; an unmodified child preserves both source and delivery choices. Finite supplied bytes can be reused, while a supplied stream is single-use. Upload the File or Blob itself when sending a browser recording to a server. Supplied bytes/streams do not carry their former filename, URL base, seeking capability or authorization for external playlist resources. Native byte preparation therefore defaults `mediaSettings.options.protocol_whitelist` to `''`, denying referenced local files and network resources while allowing the supplied bytes themselves. Ordinary self-contained recordings still work. A trusted explicit protocol whitelist can permit intentionally authorized child resources; null/undefined retain the default. Paths and URLs keep their native protocol handling.

Casai tracks each stream handed to a component or to native preparation. Handing the same `ReadableStream` to Casai again raises `ValidationError` before another native read or provider request. A failure after handoff still claims that stream; validation, missing-installation and cancellation failures before handoff do not. Supply a fresh stream for another attempt. This identity check does not detect external consumption or every reused iterator, and never buffers or replays the input.

On Node.js, `Transcriber.loadsAudio` and `Translator.loadsAudio` use FFmpeg through `node-av` for file paths, media URLs, supplied recordings and byte streams. No loader or public backend binding is required. A relative path therefore resolves against the process working directory, not a loader root. Every Node.js `.loadsAudio` call requires node-av, including a simple WAV recording. A missing native installation is reported when preparation is requested. Construction does not open media. Source settings live in `mediaSettings`: `track` selects an absolute container stream index, `format` optionally forces an input demuxer, and `options` is an open dictionary of native FFmpeg input options and native-compatible scalar values. Option availability and handling belong to the installed backend. Omit `format` for normal recordings.

FFmpeg probes the content. A path or URL can also provide a filename or response Content-Type. Casai currently passes an uploaded `File` or `Blob` to FFmpeg as bytes, so detection uses its contents. An extensionless recording can work. Stream inspection may read packets or decode frames from other tracks, including video, to discover their metadata. Only the selected audio goes into the prepared output. Compatibility depends on the installed build's demuxers/codecs and the input's ability to seek. A supplied byte stream retains its read-ahead for the same execution and remains forward-only.

Set `mediaSettings.format` only to override native input detection. For example, FFmpeg can open an MP4 container, select its AAC track and convert it to the model's PCM target. Headerless PCM needs a source description because a `.pcm` filename carries no rate, channel count or encoding. For an uncompressed WAV, an ordinary component can read the header and convert the samples directly.

Configure `inputAudioFormat` for the raw format the model accepts. Casai prepares an `audio/pcm` target as mono, signed 16-bit little-endian samples at the requested rate. For a 24 kHz target and a 48 kHz stereo recording, it mixes the selected track's channels and resamples to 24 kHz.

File transcription preserves the selected audio's quality within the provider's accepted formats and limits. It keeps a compatible encoding and sample properties, using native track extraction or remuxing where possible. Casai checks the primary target and then its alternatives in declaration order for a compatible copy. If none matches, it converts to the primary target, preserving sample properties within that target's constraints and native encoder support. Choose a lossless primary target when you want to avoid another lossy encoding pass; alternatives are used only for copying. It does not force every recording to PCM16 WAV or 24 kHz mono. Larger files increase memory and upload time without restoring information absent from the source. Native model information does not currently establish accepted file targets, so `.loadsAudio` file transcription requires a target describing accepted formats and limits in the finished component's trusted configuration, including inheritance. One known compatible target is sufficient; a set of accepted alternatives permits preserving more source encodings without copying a complete provider catalog. Named calls can override that target. Raw transcription instead accepts `inputAudioFormat` from configuration or the call. The file target is separate from source `mediaSettings` and cannot be combined with `inputAudioFormat`, which selects raw streaming instead. Output must also be correctly handled by the SDK's file-input path. An output that cannot fit its configured bounds fails rather than silently losing speech, being split into extra model calls or triggering a trial-upload/re-encoding loop.

Copy/remux compatibility and reported file-format metadata come from native inspection. A later format change inside a playlist may not be reflected in that metadata. File duration limits include encoder padding and accept recordings exactly at the limit. The SDK can label these file transcription muxers (`wav`, `flac`, `ogg`, `opus`, `mp3`, `mp4`, `ipod`, `adts` and `webm`). This applies to the primary target and every alternative. Matroska, AIFF and Sun AU remain supported inputs. Choosing them as outputs raises `ConfigError` at construction or `ValidationError` on a named override before media I/O. Casai also checks the SDK label against the completed file before dispatch.

If the endpoint accepts the source M4A recording, ordinary file transcription can send it directly. Choose ADTS only for an endpoint that accepts AAC in that form. Repackaging the existing AAC frames keeps the upload compressed and avoids encoding them again. M4A can tell a player how many initial encoder samples to skip. Plain ADTS has no equivalent trim instruction. In one 48 kHz recording the same words began 1,024 samples (21.3 ms) later after copying. Casai accepts native encoder padding at the beginning or end of an explicitly requested compressed recording. To keep the decoded sample boundaries, convert the original to PCM WAV at its source rate. FLAC also applies the source trims, but the installed native encoder can fill its last block with silence. A pause between parts of the recording still follows the interior-pause rules above. [AAC timing in M4A](https://developer.apple.com/documentation/quicktime-file-format/appendix_g_audio_priming_handling_encoder_delay_in_aac)

Opening and stream inspection may read packets, seek or wait for network data before prepared audio is available. A supplied byte stream uses FFmpeg's default probe size. An explicit `mediaSettings.format` bypasses format detection and still allows stream-info inspection. Use invocation cancellation and applicable native probe or network options. Failed detection or an unsuitable override reports an error.

MOV and M4A recordings can contain playback edits that skip part of a take. Decoding applies the selected track's playback boundaries before resampling or encoding, even when an edit ends partway through a frame. For example, an M4A copy can preserve a cut inside the final AAC block. If the endpoint accepts only ADTS, Casai can convert to that target when it identifies the partial block during inspection. A boundary first discovered during a copy causes that copy to reject before upload if it would restore removed audio.

For a movie with several edits, the native library can expose a splice without identifying its exact restart sample. Casai stops before delivering the packet at that splice. Export a flattened recording to use that material. A recording with a recognizable QuickTime movie header or a file-type box after padding takes the encoded route even with a reusable PCM layout.

Pass a MOV, MP4 or M4A path directly to Node `.loadsAudio`, for example `await transcribe('interview.mov')`. File URLs and HTTP(S) URLs with movie filenames work the same way, including signed URLs with a query string. For a movie served from an endpoint such as `/download/123`, set `mediaSettings: { format: 'mov' }`. Casai checks the selected track's edits and plays the recording through the same native resource handle.

You can also pass complete bytes, a File/Blob or a streamable upload. Casai reads track IDs, clocks and playback edits as the header arrives, skipping large video and audio sample tables. A fast-start movie can have a large index. If an upload needs seeking, pass the original Blob, bytes or a seekable resource. A streamable HTTP movie can play when its server ignores range requests.

A leading empty edit can position a track on the movie timeline. Prepared audio starts at the track's first playable sample and stops at its authored end. For fragmented AAC, Casai can verify a single normal-speed edit that skips one AAC frame of priming against the first packet. A zero-duration edit spans the subsequent media. A finite edit also limits the permitted extent of the fragments. Export the edited audio as WAV when the selected track's edits cannot be verified. Another track's edits do not prevent a verified track from playing.

On an unedited movie track, recorder timestamps can catch up at fragment boundaries. Decoded audio stays continuous while its samples cover the next timestamp. A timestamp beyond those samples preserves the pause.

An MXF header partition within the classification prefix selects encoded handling even with a reusable PCM layout. A short SMPTE label alone can occur in genuine raw samples.

`.loadsAudio` uses one media-preparation path to open the resource, select the native best audio track or explicit index, and prepare that audio for the model. It does not hand the resource to a second SDK downloader. Ordinary Transcriber accepts supplied audio or a native URL through the SDK's URL or download operation. Use an explicit preparer for application-owned downloads or fresh streams. FFmpeg can feed the raw-audio SDK stream while reading the resource, after required probing; the encoded-file SDK operation needs complete prepared bytes. Provider limits and first-result timing still apply. Completed audio results retain their output audio in memory.

The native media path does not inherit the SDK downloader's URL protections or byte limits. Applications exposing media tools must authorize the resources models can select, including local files, redirects and playlist children. A closed input schema alone does not establish that authority. Server-resolved recording identifiers and application-controlled preparation are useful where arbitrary resource access is inappropriate.

A completed `.loadsAudio` file target rejects `providerOptions.elevenlabs.sourceUrl` at construction or invocation before reading the recording. ElevenLabs would transcribe that URL in place of the prepared file. Use ordinary Transcriber for an intentional provider-owned URL. Other provider settings, including diarization, remain available.

A `.loadsAudio.asTool` component requires configured `audio`, possibly inherited. SDK tool execution and injected tool calls use that source; model arguments cannot replace it. Declared context fields may still serve callbacks, but even a field named `audio` is application data rather than a resource override. Omit the input schema when the tool takes no public arguments. Ordinary application calls and `.run({ audio, ... })` retain explicit trusted source overrides. Dynamic model-selected native resources belong in an explicit Function/Script workflow that resolves and authorizes the recording before invoking `.loadsAudio.run()`. On ordinary Transcriber tools, configure `download: createDownload({ maxBytes })` to apply the SDK's downloader protections. FFmpeg protocol options do not provide a general destination/redirect/playlist authorization mechanism.

`.loadsAudio` closes its resources on preparation failure, cancellation and early dispatch failure. On `.asStream`, choose `fullStream` to read events or await a native result promise to collect them. Once you choose, Casai observes native completion and releases any unfinished converter or upload, including when a provider finishes after reading one chunk. Pass a per-invocation abort signal if you may abandon the result before it finishes.

A Function or Script workflow can resolve a recording ID and call a configured `.loadsAudio` component through `.run({ audio, mediaSettings })` with fresh private credentials or a track choice. The component owns preparation and cleanup.

Keep media credentials in `mediaSettings.options.headers` and model credentials in `headers`. A supplied `mediaSettings` object in `.run()` replaces the whole configured group. Include settings you want to retain when supplying fresh credentials; `{}` restores media defaults, while an omitted group retains configuration.

For private URLs, for example `await transcribeUpload(signedRecordingUrl)`, FFmpeg can include the URL or a playlist child's URL in native stderr diagnostics, even on failure. In the Node entry point use `import { Log, AV_LOG_QUIET } from 'node-av'` and call `Log.setLevel(AV_LOG_QUIET)` before any media request. Raising the log level later affects the whole process. Returned native errors can also contain resource details. Keep those details in trusted application diagnostics.

<a id="guide-distributing-node-av" name="guide-distributing-node-av"></a>

##### Distributing the LGPL build

Casai’s npm package contains no native addon or FFmpeg executable. The [LGPL build](https://github.com/seydx/node-av/blob/v7.1.0/README.md#variants) includes audio decoding, resampling and FFmpeg’s AAC encoder. It can extract audio from H.264 video without the x264 video encoder.

Check the selected binary's OS/CPU and libc requirements, codec set, footprint and license notices. JavaScript imports do not reduce the codecs in that binary. The JavaScript wrapper uses MIT and the native artifacts have their own licenses. If you redistribute LGPL-covered code in an application, addon, installer or container image, check the exact license version for notices, corresponding source and build materials, and the ability to replace or relink the library with modifications. This applies to static FFmpeg code inside a dynamically loaded Node addon. [LGPL 2.1](https://github.com/FFmpeg/FFmpeg/blob/n8.1/COPYING.LGPLv2.1) · [LGPL 3](https://github.com/FFmpeg/FFmpeg/blob/n8.1/COPYING.LGPLv3)

Check codec patents separately when distributing an application. See the [FFmpeg distribution guidance](https://ffmpeg.org/legal.html).

<a id="guide-completed-audio-and-tools" name="guide-completed-audio-and-tools"></a>

#### Completed audio and tools

Use an ordinary speech or translation call when the next step needs complete audio, such as saving a recording. For playback, use the format the provider actually emitted. Collected streaming speech includes that format. For translation, package raw PCM as WAV only when you know the sample layout. Use `.asStream` when you want to play chunks or inspect events as they arrive. [Speech return](https://casai.run/documentation/reference/speechgenerator/?view=return#return) · [Translation return](https://casai.run/documentation/reference/translator/?view=return#return)

When an agent invokes `Translator.asTool`, the application receives the audio and the calling model receives translated text by default. That keeps the full recording out of the model’s text history. An audio-only translation can have empty text. If the next model needs to hear it, use `toModelOutput` to send a supported audio format on a route that accepts it. For a recording chosen by your application, configure it on `.loadsAudio.asTool`. [Translation tool return](https://casai.run/documentation/reference/translator_astool/?view=return#return) · [Media tool compatibility](#guide-media-tool-compatibility)

<a id="guide-browser-voice-sessions" name="guide-browser-voice-sessions"></a>

### Browser voice sessions

For live voice conversations, pair the AI SDK’s experimental realtime client in the browser with `VoiceAgentBackend` on your server. Casai’s [planned `VoiceAgentClient`](#guide-browser-voice-sessions-planned) will add a reusable session factory and state subscriptions.

For a token-based session in React, pass a browser-compatible realtime model and `api: { token: '/api/voice/setup' }` to `experimental_useRealtime` from `@ai-sdk/react`. Call `connect()` when the user starts the conversation and `close()` when it ends. For a model that supports Live WebRTC, point `api.session` at your server’s WebRTC route instead. [AI SDK browser example](https://ai-sdk.dev/docs/reference/ai-sdk-ui/use-realtime)

When a realtime model supplies its own browser transport, pass `api: { provider: '/api/voice/setup' }` and implement the setup route expected by that model. The native session forwards the route, optional capture stream and cancellation signal to the transport. For an application-owned WebSocket relay, use `api.websocket` and optional `api.protocols`.

<a id="guide-voiceagentbackend" name="guide-voiceagentbackend"></a>

#### VoiceAgentBackend

Your server authenticates the user, authorizes session creation and tool calls, and keeps provider keys and tool executors private. In a token-based session, it returns a short-lived credential that lets the browser connect to the provider. The browser owns the live connection, microphone and playback.

The AI SDK’s experimental realtime models offer different setup paths. The examples below show the server’s part in turn-based token setup, Live WebRTC negotiation and a server relay. [VoiceAgentBackend token return](https://casai.run/documentation/reference/voiceagentbackend/?view=return#return)

In token-based turn-based sessions, the browser runs capture/playback, text input and supported interruption controls, and receives tool calls. The server creates a short-lived token with initial instructions/voice and runs tools that need server-side data or secrets. This setup form is:

<!-- typecheck: voice-token -->
```typescript
const support = create.VoiceAgentBackend.withTemplate({
  model: realtimeModel,
  instructions: 'You are the support agent for {{ company }}. Keep answers short.',
  inputSchema: z.object({ company: z.string() }),
  voice: 'alloy',
  tools: { lookupOrder },
  toolsContext: { lookupOrder: { accountId: authenticatedAccount.id } },
});

// In the token route: accept only this application's browser preferences.
const pcm24k = z.strictObject({
  type: z.literal('audio/pcm'),
  rate: z.literal(24000),
});
const browserRequest = z.object({
  sessionConfig: z.object({
    voice: z.enum(['alloy', 'verse']).optional(),
    inputAudioFormat: pcm24k.optional(),
    outputAudioFormat: pcm24k.optional(),
  }).optional(),
}).parse(await request.json());

const setup = await support.run({
  ...browserRequest.sessionConfig, // Parsed allowlist; server policy is excluded.
  context: { company: 'Acme' },
});
// Respond with setup: { token, url, expiresAt, tools }.

// In the route the browser calls from its onToolCall handler:
const output = await support.executeTool(
  { toolCallId, toolName, args },
  {
    abortSignal: request.signal,
  },
);
const toolResponse = Response.json(output === undefined ? null : output);
// Return toolResponse; the browser's onToolCall returns await response.json().
```

The SDK browser sends `{ sessionConfig }` to the token route. Select the preferences your application permits; the example accepts two voices and 24 kHz PCM. Other browser fields are not forwarded. Trusted server `.run()` calls can set native voice, modalities, audio formats/transcription, turn detection and provider options, along with token expiration. Instructions and registered tool definitions come from server configuration/preparation. Providers that require session config when creating the token receive the full prepared config.

The ordinary call prepares instructions and returns SDK session setup; `.run()` is its named form. The component holds no mutable session state. The browser owns the live connection. `executeTool(call, executionOptions)` selects an available registered tool, validates its arguments/context through the same runner as other Casai tool calls, and executes once, forwarding the supplied call ID and cancellation. Unknown or unavailable tools are rejected. Model arguments remain separate from server-supplied trusted context.

`createWebRTCSession` requires a string `sdp` before preparing session instructions or tool definitions. `executeTool` requires a string `toolCallId` before execution and accepts only `toolsContext` and `abortSignal` in its options. [Realtime plan](../api-surface-improvements-plan.md#6-validate-realtime-requests-at-entry)

`executeTool()` is a direct executor, like a native tool's `execute()`: it does not evaluate `needsApproval` or run the LLMAgent approval loop. The application must authorize the call and obtain any required user approval before invoking it.

This method returns the tool's execution result. The realtime browser sends that result as native function-output JSON; it does not apply the language-generation tool's `toModelOutput` formatter. Returning encoded audio or images therefore sends tool data rather than playing audio or creating a rich media tool message. Use the native session's speech response or application playback for audio delivery.

For a tool with a durable effect, bind the authenticated account and conversation on the server and pass the real `_toolOptions.toolCallId` to the operation. The SQLite ticket example inserts one ticket under a unique account, conversation and call ID. A retry returns that ticket, including after reconnecting to the database. Reusing the ID with a different subject fails. The ticket row itself records the effect. For an external payment or fulfillment service, pass an idempotency key to that service as well. An independent local receipt cannot resolve a crash between an external charge and the receipt write. [Ticket example](https://github.com/geleto/casai/blob/main/docs/examples/voice-ticket.mjs) · [Executed backend calls](https://github.com/geleto/casai/blob/main/tests/fixtures/streaming-voice-workflow.test.mjs)

Convert a completed `undefined` result to JSON `null` at the HTTP boundary, as above. Native `onToolCall` treats an `undefined` return as no automatic submission, so returning it directly leaves the call pending. `Response.json(undefined)` also fails. The helper preserves the original execution result; this conversion belongs to the application's transport response.

A rejected `onToolCall` callback only notifies native `onError`; it does not submit a function output. The browser relay must therefore choose how to settle HTTP, validation and transport failures. For an application that wants the conversation to continue with a bounded failure message:

<!-- typecheck: voice-relay-errors -->
```typescript
import type { Experimental_RealtimeSessionOptions } from 'ai';

const onToolCall: NonNullable<Experimental_RealtimeSessionOptions['onToolCall']> =
  async ({ toolCall }) => {
    try {
      const response = await fetch('/api/voice/tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toolCall),
      });
      if (!response.ok) return { error: 'The tool result could not be obtained.' };
      return await response.json();
    } catch {
      return { error: 'The tool result could not be obtained.' };
    }
  };
```

Supply this callback to the native browser session. The returned error object is application data sent through the native function-output protocol, rather than a Casai error envelope. It does not disclose server error details, assert that the action had no effects or retry it. An application may instead deliberately keep the call pending for later submission or close the session; an error notification alone does not settle it. Server `.executeTool()` keeps its normal throwing behavior.

Use authenticated application endpoints exposing only the account's allowed tool registry; the SDK recommends application-specific tool endpoints. Each route constructs or recovers the matching server-owned configuration and context, including public defaults selected during setup. The example's `authenticatedAccount` comes from server authentication, and `request` is the execution HTTP request. The browser relays the native call and returns its response to the SDK. `.executeTool()` reuses Casai's validation/dispatch within that boundary; the application still owns transport and authorization.

The helper exposes no global HTTP router and grants no operation permission. Prepared instructions are initial guidance; clients can update session guidance under the native protocol. The native token response carries tool definitions, rather than an authoritative replacement for all browser session configuration.

For Live, use the SDK's WebRTC SDP setup or server WebSocket relay capability. Live client delegations appear in session metadata/events and do not invoke `onToolCall` or use `addToolOutput`. The application selects its intended component/tool and sends context/results through native `sendEvent({ type: 'context-append', ... })`. Keep provider credentials and allowed native event/delegation policy on the server. Native experimental setup methods such as `doCreateWebRTCSession` are published SDK interfaces; they are usable while experimental.

With no tool definitions, prepared session configuration omits the `tools` property entirely. OpenAI Live rejects that property even when undefined; configuring function tools on Live preserves the native setup/startup error. Use its native delegation protocol rather than advertising turn-based function tools. The documented `executeTool` route serves turn-based sessions; Live applications call selected components directly and send native context/delegation events. The helper does not add Live function-tool support.

One `VoiceAgentBackend` accepts a native realtime model instance. Ordinary calls and `.run()` perform token setup; `createWebRTCSession` performs native SDP setup and returns `{ sdp, sessionId }`. `prepareSessionConfig` supplies prepared configuration for relay/browser startup, and `executeTool` runs allowed server tools. Use the existing model directly for server WebSocket connection information. Unsupported capabilities report their native limitation; the component does not silently choose another transport.

<!-- typecheck: voice-live -->
```typescript
const liveSupport = create.VoiceAgentBackend.withTemplate({
  model: liveModel,
  instructions: 'Help customers of {{ company }}. Keep answers concise.',
  inputSchema: z.object({ company: z.string() }),
  providerOptions: { openai: { delegation: { type: 'client' } } },
});

const answer = await liveSupport.createWebRTCSession({
  sdp: offerSdp,
  context: { company: 'Acme' },
  abortSignal: request.signal,
});
// Return the native answer to the SDK browser's api.session endpoint.
```

`liveModel` needs native Live WebRTC support. The server chooses the delegation and event policy. With OpenAI GPT-Live, omitted [data channel permissions](https://developers.openai.com/api/reference/resources/live/methods/create) allow all events. Restrict browser commands and received events with `providerOptions.openai.client.dataChannel` at WebRTC setup. Keep the events the SDK and your application need for startup, graceful shutdown and delegation. Never forward browser-supplied policy.

Keep `answer.sessionId` with the authenticated account on the server. The SDP answer supplies connection details. Wait for the SDK's `session-started` event and connected state before treating GPT-Live as ready. Setup returns no usage total.

An optional [server WebSocket](https://developers.openai.com/api/docs/guides/voice-server-controls) can request closure and receive final usage. It also receives copies of audio in both directions, even with a restricted browser data channel. If the browser disconnects first, the server may miss the final usage event.

For an application-owned WebSocket relay, obtain native connection information and prepared session configuration separately.

<!-- typecheck: voice-relay -->
```typescript
const connection = await liveModel.getServerWebSocketConfig!();
const sessionConfig = await liveSupport.prepareSessionConfig({
  context: { company: 'Acme' },
});
// Use connection only on the server; its headers can contain provider credentials.
// Use sessionConfig with the SDK's native startup serialization in your relay.
```

The component prepares configuration and setup responses; the native model supplies relay connection information. Neither opens a connection or captures audio. The browser continues to use the SDK's experimental realtime interface.

Text and template modifiers prepare the instructions; script and function modifiers return them. VoiceAgentBackend has no `.asTool`. See [SDK realtime](https://ai-sdk.dev/docs/ai-sdk-core/realtime) for the browser session and provider support.

<a id="guide-browser-voice-sessions-planned" name="guide-browser-voice-sessions-planned"></a>

#### VoiceAgentClient (planned)

> **Work in progress.** The example below previews the planned `VoiceAgentClient` export from `casai/client`.

Each call will create an independent, disconnected session. A UI will be able to observe that session with `getSnapshot()` and `subscribe()` while browser Cascada scripts use the same handle. The example uses a browser model and an explicit `api`. With a [named model](#guide-browser-model-access), only the configuration changes.

<!-- typecheck-skip: voice-agent-client -->
```typescript
import { VoiceAgentClient } from 'casai/client';

const support = VoiceAgentClient({
  model: browserModel,
  api: { token: '/api/voice/setup' },
  sessionConfig: { voice: 'alloy' },
});
const session = await support(); // or support.run()
const unsubscribe = session.subscribe(() => render(session.getSnapshot()));
render(session.getSnapshot());
// From a UI action, subject to browser permissions:
await session.connect();
// connect() may return before readiness; observe connected status before sending.
// In the UI's teardown handler:
try {
  await session.close();
} finally {
  unsubscribe();
  session.dispose();
}
```

The planned wrapper will use the same token, WebRTC and relay routes as the native client. To share a default voice, define a public object such as `{ voice: 'alloy' } satisfies Pick<Experimental_RealtimeSessionConfig, 'voice'>` and pass it as the browser’s `sessionConfig`. Keep credentials, instructions and tool executors on the server.

A browser Cascada script will be able to return the handle for later scripts. Once the native status is `connected`, a script can call `session!.sendEvent(command)` and inspect the result with `is error`. The host owns cleanup, including when a script or graceful close fails. [Planned VoiceAgentClient controls and state](https://casai.run/documentation/reference/voiceagentclient/)

<a id="guide-video-generation-planned" name="guide-video-generation-planned"></a>

### Video generation (planned)

> **Work in progress:** VideoGenerator is documented before its implementation. The example is syntax-checked but excluded from implemented API type checks.

`VideoGenerator` produces video clips from text or a native `{ image, text? }` prompt. It follows the common configuration, preparation, ordinary-call and `.run()` conventions and can be called directly from Cascada Script:

<!-- typecheck-skip: video-generator -->
```typescript
const makeVideo = create.VideoGenerator({ model: videoModel });
const workflow = create.Script({
  context: { makeVideo },
  script: `return makeVideo("A slow camera move around a mug beside a mountain lake.").video`,
});
const video = await workflow();
```

If a UI needs progress for a detached job today, use the SDK’s `experimental_startVideo` and `experimental_getVideoStatus`. Keep the returned `operation` in application state, pass it with the same model to each status check, and present the completed media when available. If a provider delivers the generated video directly to your storage, the SDK reports `uploadedVideos`. An upload-only result has an empty `videos` array. Use the application's storage reference for playback. Read `video` when the result contains a local file. File values expose bytes, base64 and media type. Supported frame/reference inputs, dimensions, duration, audio and other settings depend on the provider. The SDK owns direct or asynchronous generation, including polling, webhook completion, retries and downloads; the component stores no job state.

Use text/template/script/function preparation and compatible `.asTool` forms as with other generators. Templates render only an object prompt's text; supplied media remain native input. There is no `.asStream` form. Tools return file payloads; their default model output requires a calling model that accepts video files, or an explicit `toModelOutput` mapping. Native output files can be rendered by any UI; Casai supplies no player or framework-specific component. See the [AI SDK video reference](https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-video) and the [matrix](https://casai.run/documentation/reference/) for individual settings.

<a id="guide-conversations" name="guide-conversations"></a>

## Manage conversations

Each call carries the conversation so far as its `messageHistory`. The ordinary call takes the new prompt or context first and the message history last, and the result's `messageHistory` holds that history, the new turn, and the reply. Store it and pass it to the next call. A component holds no conversation of its own, so one component serves many users.

Casai history inputs accept `readonly ModelMessage[]`, including frozen arrays: shorthand history, `.run({ messageHistory })` and `.resume(history)`. Casai copies the outer array and borrows its messages; keep those messages unchanged while the call or stream is running. Casai's `.generate()` and `.stream()` also accept outer readonly lists and selected tagged file parts. A value annotated with the SDK's `Agent` type uses its native input signature.

<!-- typecheck: history -->
```typescript
import type { ModelMessage } from 'ai';

const chat = create.LLMAgent({
  model,
  instructions: 'Answer clearly and concisely.',
});

let messageHistory: ModelMessage[] = [];

const first = await chat('My project is called Orchard.', messageHistory);
console.log(first.output); // Check final output before saving an ordinary answer.
messageHistory = first.messageHistory;

const second = await chat('What is my project called?', messageHistory);
console.log(second.output);
messageHistory = second.messageHistory;
```

`.run({ prompt, messageHistory, ...settings })` takes the same input with settings; rendered forms use `.run({ context, messageHistory })`.

To continue with history alone:

<!-- typecheck: history-run -->
```typescript
const continued = await chat.run({ messageHistory });
```

This example's `chat` has no configured prompt, so the call adds no new turn. If a prompt is configured, the same call prepares and appends it as usual. Execution settings and the presence of an empty `context` do not change prompt resolution. A positional array always means history. Supply new messages explicitly with `agent.run({ prompt: newMessages, messageHistory })`.

| Result field | Contents |
| :--- | :--- |
| `messageHistory` | The supplied `messageHistory`, the new turn, and all generated messages |
| SDK `responseMessages` | Generated messages across all model steps, without input history |
| SDK `response.messages` / `finalStep.response.messages` | The SDK's generated response messages for the final step |

Use `result.messageHistory` as the conversation state for the next turn. For streaming, use `await result.messageHistory` after consuming the stream.

Saved history starts with the original conversation and any initial approval results. Each step contributes its SDK-recorded steering messages in order, followed by its response. If ?Ship to Leeds? reaches the step, resuming that history includes the correction. Two delivered corrections with identical text remain two entries. Edits to the provider prompt in `prepareStep` leave the SDK record intact.

Give each steered invocation a fresh `experimental_steering` handle on `.run()` or `.resume()`. The supplied handle takes precedence over `prepareCall`. A hook can supply one when the caller omits it. Reusable `Config` and `LLMAgent` settings reject `messageHistory` and `experimental_steering` at construction.

All agents accept `agent(messageHistory)` when no payload is required, or `agent(context, messageHistory)` when it is. History is never rendered. The configured prompt is prepared and appended as a new turn; a string source override such as `agent("Explain {{ topic }}", { topic: "embeddings" }, messageHistory)` renders only that new prompt. For an authored message-array template, use configuration or `.run({ prompt: templateMessages, context, messageHistory })`. Do not put already rendered history into a prompt slot. Native message objects have no rendered/executed marker; the explicit source/history boundary supplies that distinction.

Configured and named prompts also accept a single native message: `agent.run({ prompt: { role: 'user', content: 'Hello' } })` is equivalent to supplying a one-element prompt array. Inline templates render that message's text slots; script/function preparers may also return a single message. A bare positional object remains application context. Casai's `.generate()` and `.stream()` also accept outer readonly lists and selected tagged file parts. A value annotated with the SDK's `Agent` type uses its native input signature.

`messageHistory` is Casai's field; SDK results have no field holding the whole conversation. An SDK application keeps its input messages and appends `responseMessages`, but a rendered agent prepares the new turn itself, so the application never sees it. Casai adds the field without changing SDK response fields or callback payloads. Wherever Casai stores or passes a conversation, it uses the name `messageHistory`; `messages` remains only in the SDK's own APIs.

When appending to an existing SDK conversation, use SDK `responseMessages`. It remains generated messages only, so `[...inputMessages, ...result.responseMessages]` does not duplicate the input. When the [SDK methods](#guide-interfaces) receive a complete conversation in `prompt` or `messages`, `messageHistory` includes it once; Casai does not guess where the new turn begins.

Fixed guidance belongs in `instructions`, which apply to every call. Messages returned by a script or function prompt are appended after the history. `messageHistory` records the conversation, not the request: if a `prepareCall` hook adds example turns or trims old history before sending, the stored history still holds the whole conversation.

History follows native `responseMessages` availability and rejection, without a separate execution-success check. It may retain partial or earlier messages after a provider failure or an error finish reason. Output parsing failure also does not erase available messages. Inspect native finish reasons and tool/approval events before deciding how to continue; resolved history is not proof of success or safe resumability. A generation call that rejects does not return a separate history handle.

For an ordinary answer, consume native output and inspect finish reasons and errors before saving history according to application policy. Schema validity alone does not certify completed tool work. For tool/approval pauses, save pending history deliberately and continue with a new invocation. Observe native error callbacks/events too; SDK limitations can retain earlier completed steps after later failure.

Casai does not persist, summarize, or truncate history automatically. Store it per conversation and manage its size in your application. Preserve tool calls with their corresponding results and approval messages when selecting history for another turn.

<a id="guide-render-only-the-new-message" name="guide-render-only-the-new-message"></a>

#### Render Only the New Message

Pass a new message as data in rendering context, alongside previously prepared history. Casai renders the configured template for this call and keeps the rendered prompt in the returned history:

<!-- typecheck: rendered-history -->
```typescript
const templatedChat = create.LLMAgent.withTemplate({
  model,
  prompt: 'Help with this request:\n{{ message }}',
  inputSchema: z.object({ message: z.string() }),
});

let messageHistory: ModelMessage[] = [];
for (const message of ['My project is called Orchard.', 'What is my project called?']) {
  const result = await templatedChat({ message }, messageHistory);
  messageHistory = result.messageHistory;
  console.log(result.output);
}
```

`message` is an application-chosen template variable, not a reserved argument. Its contents are data, so text containing `{{ ... }}` is not evaluated again as template source. Only the current context is validated and prepared; earlier rendered messages pass through unchanged. Create the agent with `.asStream` for the same preparation with incremental generation, then obtain history from `await result.messageHistory`.

If a rendered turn pauses for approval, retain its raw `{ message }` with the pending history. The later call is `templatedChat.resume(saved.history, { context: saved.context, approve: selectedIds })`; the required field comes from the actual paused turn. Retain per-call `toolsContext` inputs too when used, and reconstruct compatible public defaults and trusted bindings. Hooks see that turn's newly prepared context without rendering it again.

For application-managed rendered conversations, store the prepared `messageHistory` and have the client send only the new turn's data. The SDK's complete conversation doesn't identify a new turn to render, so don't feed it through the rendered Casai call as fresh input. Native `.generate()`/`.stream()` accept that conversation literally, skip rendering and still require the agent's application context contract. To regenerate a reply, call again with the same input and the history before that turn. To continue after tool approvals, use [`resume()`](#guide-tool-approvals-and-continuation), which adds no turn. Native UI-stream consumers additionally retain their UI messages; prepared model history and original text alone do not provide the tool-part state needed to continue a UI message.

<a id="guide-interfaces" name="guide-interfaces"></a>

## Connect application interfaces

LLMAgent forms without `.asTool` implement the [AI SDK Agent interface](https://ai-sdk.dev/docs/reference/ai-sdk-core/agent) through two additional methods, `.generate()` and `.stream()`. They exist for SDK compatibility: SDK helpers such as `createAgentUIStreamResponse` call them. They take the SDK's call arguments, not Casai's: the complete conversation as a literal `prompt` or `messages`, plus `options` for application context, `abortSignal`, `timeout`, and callbacks. They never prepare the configured prompt, so text they receive is never rendered. `.generate()` always generates and `.stream()` always streams, whatever the component's mode, and both return full SDK results. In your own code, use the ordinary call or `.run()`. An [LLMAgent tool](#guide-tools) has the Tool interface instead; pass its non-tool parent or another non-tool component sharing its configuration to UI helpers.

Template, Script, and Function use native Casai contracts. They can implement operations inside a chat application's workflow, but are not directly accepted by SDK Agent UI helpers. An application can present their text or structured data through its own UI protocol; Casai does not automatically turn native values into a multipart conversation.

<a id="guide-agent-properties" name="guide-agent-properties"></a>

#### Agent Properties

SDK integrations can identify a non-tool LLMAgent through `agent.id` and `agent.version`, and read its registered tool definitions from `agent.tools`. To call the same application function from a Script, make the callable helper available in context. [Agent properties and methods](https://casai.run/documentation/reference/llmagent/?view=config#method-id) · [Calling tools from coded components](#guide-calling-tools-from-coded-components)

<a id="guide-generation-streaming-and-the-chat-ui" name="guide-generation-streaming-and-the-chat-ui"></a>

#### Generation, Streaming, and the Chat UI

The SDK methods choose the mode themselves, so a streaming helper can use any LLMAgent:

<!-- typecheck: native-methods -->
```typescript
const writer = create.LLMAgent({ model });
const streamer = create.LLMAgent.asStream({ model });

const incremental = await writer.stream({ prompt: 'Explain recycling.' });
for await (const text of incremental.textStream) {
  process.stdout.write(text);
}

const complete = await streamer.generate({ prompt: 'Explain recycling.' });
console.log(complete.output);
```

`.stream()` delegates to SDK model streaming regardless of `.asStream`. `.generate()` delegates to SDK generation. Each starts one execution with the configured stopping condition; Casai retains the SDK's result fields, events, usage, and callbacks.

These methods accept native Agent parameters, including `options` for application input. Use `.run()` for ordinary calls with Casai settings overrides such as `model` or `prepareCall`; derive another component to change fixed contracts such as `output`. For a literal continuation that must skip rendering, configure or derive the component with settings outside the native call surface, then use `.generate()`/`.stream()`. [Approvals and continuation](#guide-tool-approvals-and-continuation)

<a id="guide-what-the-chat-ui-uses" name="guide-what-the-chat-ui-uses"></a>

#### What the Chat UI Uses

The chat client sends `UIMessage[]` to a server handler. The SDK helper validates the messages, converts them to `ModelMessage[]`, calls LLMAgent's `.stream({ prompt: convertedMessages, ... })`, and consumes the SDK event stream to produce assistant message parts. A raw native text or element stream is a different contract. See the [SDK UI response helper](https://ai-sdk.dev/docs/reference/ai-sdk-core/create-agent-ui-stream-response).

**Any non-tool LLMAgent whose input requirements are satisfied can serve this handler, including one with `stopWhen: isStepCount(1)`.** The limit counts model steps within a request, not chat turns. A single step can execute tools and emit UI tool parts, but cannot make another model call to write an answer using their results. Increase the limit when that follow-up is needed.

<!-- typecheck: ui -->
```typescript
import { createAgentUIStreamResponse } from 'ai';

const chatAgent = create.LLMAgent({
  model,
  instructions: 'Answer clearly and concisely.',
});

export async function POST(request: Request): Promise<Response> {
  const body = await request.json();
  if (!body || !Array.isArray(body.messages)) {
    return new Response('Expected a messages array.', { status: 400 });
  }

  return createAgentUIStreamResponse({
    agent: chatAgent,
    uiMessages: body.messages,
    abortSignal: request.signal,
  });
}
```

Wire the returned `Response` into your server framework and use an SDK UI client to consume it. Text, tool, reasoning, source, and file displays depend on the parts actually emitted and the application's renderers. Structured `.output` does not by itself define a chat widget.

For SDK UI handlers, a plain agent with request context such as `language` is usually sufficient. Rendered agents also support the helper, but their configured renderer is skipped and every required context field must still be supplied or defaulted. Use the rendered Casai call when the agent should prepare the new turn.

The helper supplies a literal conversation and passes application context as native `options`. The same `inputSchema` and configured context defaults apply; only source loading/rendering is skipped. SDK tools with required execution context still need configured `toolsContext` entries, separate from application context and `runtimeContext`. Undefined settings preserve configured values; native lifecycle observers compose under SDK alias precedence.

<a id="guide-dynamic-instructions-for-chat-requests" name="guide-dynamic-instructions-for-chat-requests"></a>

##### Dynamic Instructions for Chat Requests

Put shared behavior in `instructions`. For instructions that depend on the request, use application context and `prepareCall` to render a Template once, while keeping the full incoming conversation intact:

<!-- typecheck: dynamic-instructions -->
```typescript
const chatInstructions = create.Template({
  template: 'Answer clearly and concisely in {{ language }}.',
  inputSchema: z.object({ language: z.string() }),
});

const localizedChat = create.LLMAgent({
  model,
  inputSchema: z.object({ language: z.string() }),
  context: { language: 'English' },
  prepareCall: async (request, config, context) => ({
    ...request,
    instructions: await chatInstructions({ language: context.language }),
  }),
});

await localizedChat.run({
  prompt: 'What is a solar panel?',
  context: { language: 'Spanish' },
});
```

The SDK UI helper passes the same raw context as `options: { language: 'Spanish' }` alongside its conversation. This prepares system instructions without rewriting user, tool, approval, or media messages. For an application that renders new user turns, [separate new input from saved prepared history](#guide-render-only-the-new-message).

For voice interfaces, see [voice session setup](#guide-voiceagentbackend) and the [planned browser client](#guide-browser-voice-sessions-planned). Keep the connection and UI lifecycle with the application; the reusable backend component prepares sessions and executes authorized tools.

<a id="guide-browser-model-access" name="guide-browser-model-access"></a>

#### Use server models in the browser

> **Work in progress.** The proposed `viaBackend()`, `modelBackend()`, `withUsage()` and `withQuotas()` helpers are still in development.

Give each model a name on the server. The browser uses that name for ordinary calls and streams. Keep permanent provider keys on the server.

| Register in `modelBackend({ authenticate, models })` | Use with `const models = viaBackend()` |
| --- | --- |
| `writer: openai.chat('gpt-4o-mini')` | `LLMAgent({ model: models.chat('writer') })` |
| `narrator: elevenLabs.speech('eleven_flash_v2_5')` | `SpeechGenerator.asStream({ model: models.speechModel('narrator') })` |

**Use your application's login.** `authenticate(request)` returns the verified caller or `null`. Casai uses the identity your framework provides. There is no second sign-in or required ID field.

Create the models once. Use a fixed map or `modelBackend({ authenticate, models: getModels })` with a function such as `const getModels = member => member.isPro ? proModels : basicModels;`. Each new operation uses the current permissions. A plan change can affect both a phone and a laptop without signing either one out. Keep cached permissions fresh. An existing stream retains its model.

The server accepts only names in the caller's map. Change providers behind `writer` when the replacement supports the request and its history. For an ambiguous SDK adapter, declare the kind with `narrator: { kind: 'speech', model: customVoice }`. Add `authorize(user, call)` for finer checks such as who owns a requested voice.

For editor checks, use `import type { POST } from './backend.js'` and `const models = viaBackend<typeof POST>()`. TypeScript catches calls such as `models.transcriptionModel('narrator')`. The type import adds no server code to the browser.

**Check prompts on the server.** Clients can use AI SDK middleware too. Register the wrapped server model under every exposed name for mandatory checks. A support assistant can inspect `params.prompt` in `transformParams`. Rejection there still counts as a model attempt. For checks before that count, an app endpoint can verify a case ID, load its contents and then call the agent.

The browser can pass approved provider options. Server results use public names and omit provider metadata, warnings and raw diagnostics by default. Validate untrusted history before calling the agent. The SDK can download a URL in the browser before model execution. Use `experimental_download` to refuse remote downloads in a text-only app.

**Protect against repeated POSTs.** A browser can resend a request if the response is lost. Create `modelBackend({ authenticate, models })` once and reuse it. Each handler remembers recent request IDs automatically. Two deliberate calls with the same prompt get different IDs. A repeat returns `duplicate_request` while the handler remembers the first ID. The first call may still have run. Never resubmit automatically on this error.

**Retries.** A named call can retry a verified `retry_before_dispatch` refusal with fresh authorization and a new ID. Casai must know that no delivery invoked the model. Once the model runs, even a provider 429 before the first token stops the call. A direct SDK call can retry that error.

**Across servers.** If the first request reaches server A and the repeat reaches B, both can run. A restart, expiry or eviction can also remove the local protection. If a second charge or credential would be unacceptable, use `modelBackend({ authenticate, models, claimRequestId })`. Have `claimRequestId(user, key)` insert the key with an expiry in your existing shared database in one atomic operation. Return `true` for a new key, `false` for a repeat and throw on failure. Keep the record long enough to cover the call and any redelivery. The browser code stays the same. Quotas and relay tickets work independently.

**Live media starts setup when you call the model.** You can create and reuse handles without signing in again or making a request. The SDK may read ahead locally while the server checks access. No live text or audio goes to the relay or provider until admission. In a [spoken reply](#guide-streaming-voice-turns), give both calls the same per-turn abort signal if stopping playback should stop the writer too. Check the full stream for errors and interrupted replies.

Live speech uses the server by default. For direct ElevenLabs speech, import `elevenLabsSpeech` from `casai/client/elevenlabs` and use `viaBackend({ adapters: [elevenLabsSpeech] })`. The server must also allow the full `elevenlabs.tts_websocket` grant. Without the adapter or grant, the same call needs a relay. Set `forceProxy: true` on the server to require it.

**Choose a host for live media.** Ordinary model calls and streaming text work with HTTP. A live relay needs a host that can keep a two-way stream open. Use the framework's WebSocket integration or, on a Node HTTP server you control, `POST.attachUpgrades(server, 'https://app.example.com/api/ai')`. Both round-robin and sticky routing are supported by the design.

**Casai chooses how to connect.** With a same-origin cookie and a direct adapter, Casai can learn how to start live calls from a previous response, even while the writer is streaming. Otherwise it asks the same endpoint once when needed. This lookup costs one round trip and no model quota. Reuse the `viaBackend()` instance to reuse the answer. The server checks the current user's access on every operation.

| How a live call starts | What happens |
| --- | --- |
| Same-origin cookie, no custom headers or direct adapter | Use one socket without discovery. If the host already advertised HTTP setup, start over HTTP. |
| Same login with a direct adapter and a host that supports socket setup | The backend can stream on that socket or send a permitted credential and close it. Neither path needs a ticket. |
| HTTP setup, including custom headers, cross-origin requests or omitted cookies | A direct call gets a provider credential. A relay gets a one-use ticket. HTTP-only hosts can serve direct calls. |

Only a relay carrying HTTP approval to another connection needs ticket storage. For one long-lived Node process use `tickets: memoryTickets()` from `casai/server`. If different workers can issue and redeem a ticket, supply a shared store that can consume it exactly once. Each login can have several operations in progress. Cancel pending calls when changing accounts. If the browser hides a socket handshake failure, check sign-in and WebSocket support on the public endpoint.

**Keep the approved configuration across workers.** For a shared ticket or later recovery, register `narrator: { model: speech, binding: { id: 'eu-narration', revision: '4' } }`. Change the revision when the target, billing account or policy changes. Old tickets then fail safely. A call handled entirely on one connection can keep the short registration above.

For [token voice](#guide-browser-voice-sessions-planned), register `support: { backend: voice, direct: { grant: 'openai.realtime' } }` on the server. Use a configured `VoiceAgentBackend` for `voice`. Only grant this access to users allowed the full scope of the provider credential. A provider can send instructions and tool descriptions back to the browser. Keep confidential context inside authorized server actions.

In the browser, import `openAIRealtime` from `casai/client/openai` and set `const models = viaBackend({ adapters: [openAIRealtime] })`. The named model supplies its own setup endpoint.

| Model selection | Client configuration |
| --- | --- |
| Browser chooses the model | `const support = VoiceAgentClient({ model: browserModel, api: { token: '/api/voice/setup' } })` |
| Backend chooses the model for the signed-in user | `const support = VoiceAgentClient({ model: models.realtime('support') })` |

Both forms use the same two awaits. Create a disconnected session with `const session = await support()` or `const session = await support.run()`. Start setup with `await session.connect()`. For a named model, one authenticated setup request per connection resolves `support` and returns the temporary credential. Wait for `status === 'connected'` before sending messages. Reconnecting creates a fresh request ID.

For Live WebRTC, pair a compatible browser model with `api: models.webrtc('support')`. Both named voice routes require a same-origin session. On the server, pass approved preferences individually alongside the SDP. Use Live delegation for OpenAI Live. Ordinary function tools are unsupported on this path. The SDK can reduce a refusal to a generic 403. Check the server decision before telling a user their quota ran out.

**Report consumption on the server.** Use `onUsage(user, event)` to update a counter, queue a write or save usage to your database. The callback receives the verified caller and the quantities Casai could observe. Your app handles storage and retries. No quota store is required for reporting.

| What you need | Browser backend | Server job |
| --- | --- | --- |
| Consumption | `modelBackend({ authenticate, models, onUsage })` | `withUsage(model, { identity, onUsage })` |
| Limits | `modelBackend({ authenticate, models, quotas: budget })` | `withQuotas(model, budget, { identity })` |
| Both | `modelBackend({ authenticate, models, quotas: budget, onUsage })` | `withQuotas(model, budget, { identity, onUsage })` |

Import these helpers from `casai/server`. For a job, use a trusted owner such as `const identity = job.owner`. Pass the plain model or its registration to one wrapper. Wrapping a job wrapper again or passing it to `modelBackend` raises `ConfigError`. Keep ordinary SDK middleware inside the registration. Browser code stays the same.

For language calls, `event.measurements` has named entries such as `requests`, `inputTokens`, `outputTokens` and `tokens`. Check `event.measurements.tokens?.coverage` before using its `amount`. Missing or contradictory counts stay unknown. A reported zero is a known amount. If a later receipt supplies eight missing tokens, count one attempt and eight tokens. Use `event.attemptId` to match observations and `event.evidenceId` to deduplicate writes. Late receipts replace the affected amounts. Keep confirmed values when an older estimate arrives.

**See how tokens were used.** Supported breakdowns include `cacheReadTokens`, `cacheWriteTokens`, `noCacheTokens`, `textTokens` and `reasoningTokens`. Each has its own measurement. If 800 of 1,000 input tokens came from cache, count 1,000 input tokens. A missing breakdown leaves that split unknown.

Casai forwards early chunks while the model runs. Before sending a successful stream's final `finish` event, it awaits pending `onUsage` and `onBalance` callbacks. A thrown error or rejected promise leaves the model result and quota settlement unchanged. Handle storage failures in the app and enqueue slow work to avoid delaying completion.

**Count application credits.** Register a model once, for example `const writer = { model, creditsScale: { inputTokens: 1, outputTokens: 4 } }`. Use it in `models: { writer }` and reuse it in `withUsage(writer, { identity, onUsage })` or `withQuotas`. With 1,000 input and 120 output tokens, `event.measurements.credits` reports 1,480 alongside 1,120 tokens and one request. A configured scale needs a positive rate. Omitted rates cost zero. For a fixed cost per attempt use `creditsScale: { requests: 5 }`.

**Limit any measured quantity.** A budget contains `{ store, rules }`. Each rule groups limits for an owner and period. For example, `{ key: user.accountId, period, limits: { requests: 100, credits: 5000 } }` shares both allowances across logins and jobs. Add `tokens: 50000` inside `limits` for a token cap. Omit a limit to keep reporting that metric without capping it. All applicable limits must admit the call together. A hard limit requires a reliable maximum before work starts and trustworthy evidence afterward. Unsupported limits stop the call.

**Choose what shares an allowance.** The same key, metric and period share a balance across operations. To separate writing and transcription, use keys such as `JSON.stringify([user.accountId, 'writing'])` and `JSON.stringify([user.accountId, 'transcription'])`. A public `name` labels an allowance. Changing it leaves usage intact.

Each invocation of the registered model counts once, even if the provider refuses it. A retry counts when it reaches the model. A rejected duplicate uses no allowance. If two workers both run the model for the same request, both attempts count. Stopping an active reply keeps that request count. A hard token or credit reservation with missing usage stays in its original period until trusted evidence arrives.

**Explain a quota denial.** Server jobs, Casai HTTP calls and authorized live sockets can surface `QuotaExceededError` from `casai` with code `quota_exceeded`. Native voice setup may expose only the status. Read `error.blocked` to see which rules stopped the call, how much each required and when each period resets. For example, a rule named `daily-writing` can report `{ name: 'daily-writing', metric: 'requests', required: 1, resetsAt: '2026-12-24T00:00:00.000Z' }`. Use a public `name` on the rule. The private rule key stays on the server. For credits, `required` shows the fixed price or the maximum reservation needed. A quota denial costs nothing and needs no callback. For streams, check `onError` or the error part of `fullStream`. After an earlier SDK retry, check `RetryError.lastError` too.

**Show what remains.** Add `onBalance(user, { status, balances })` to the budget to see `remaining`, `limit` and the optional `name` for each applicable quota. The store returns `{ status }` with `blocked` on denial. Include `balances` in each result when this callback is configured. Reserving the last request shows zero left. Cancelling before the model runs restores one. If the quota runs out, the next request reports `status === 'denied'` without calling `onUsage`. Keep the newest `version` per balance and period. Share only figures the caller may see.

**Check changing plans.** The app's `store.reserve({ attemptId, user, call, holds })` receives the verified caller even when `holds` is empty. Check the current policy in the same transaction. Return `{ status: 'stale' }` if a downgrade or rollover invalidated the rules before admission. Store only the owner references the app needs.

**Manage voice sessions.** For managed WebRTC calls, add `sessions` to `modelBackend` and a stable binding to the registration. This option tracks provider conversations. Your framework still manages user logins. Save the verified owner and session before returning the answer. Counting requests or session starts alone requires neither a session repository nor a usage callback.

<a id="guide-sources" name="guide-sources"></a>

## Load and organize sources

Keep larger templates and scripts in files, and share helpers through context. The [loader reference](https://casai.run/documentation/reference/template_loadtemplate/?view=config#property-loader) lists supported loader contracts.

<a id="guide-source-properties" name="guide-source-properties"></a>

### Source Properties

Standalone Template uses `template`; standalone Script uses `script`. LLMAgent uses `prompt`, with the modifier determining whether it contains literal input, a template, a script, a function, or a resource name. A one-off replacement goes in the same property: as the first argument of the ordinary call, or as `prompt` in `.run()`. Other AI operations prepare the main property described in the [preparation table](https://casai.run/documentation/reference/llmagent/?view=sources).

Configured inline templates and scripts are compiled for reuse, with syntax errors reported when called. Loaded sources resolve on first use through Cascada's native environment cache, preserving source origin, declaring loaders, relative imports, reload policies, `noCache`, and invalidation. Casai adds no general compilation cache. A one-off resource name can bypass a missing configured resource.

<a id="guide-filters" name="guide-filters"></a>

### Filters

Filters transform values using the template pipeline operator. They may be synchronous or asynchronous:

<!-- typecheck: filters -->
```typescript
const label = create.Template({
  template: '{{ title | shout }}',
  filters: { shout: (value: string) => value.toUpperCase() },
});

console.log(await label({ title: 'Weekly report' }));
```

<a id="guide-loader" name="guide-loader"></a>

### Loader

A loader resolves named sources for `.loadsText`, `.loadsTemplate`, and `.loadsScript`, as well as template/script imports and includes.

<!-- typecheck: loaded-agent -->
```typescript
import { FileSystemLoader } from 'casai';

const loadedWriter = create.LLMAgent.loadsTemplate({
  model,
  loader: new FileSystemLoader('./prompts'),
  prompt: 'summary.njk',
});

const summary = await loadedWriter({ text: 'A document to summarize.' });
```

Put a template such as `Summarize this document: {{ text }}` in `./prompts/summary.njk`. To select another resource for one call, pass its name as the first argument or as `prompt` in `.run()`.

| Loader | Use |
| :--- | :--- |
| `FileSystemLoader` | Read local files in Node.js; relative imports resolve from the containing file |
| `WebLoader` | Load sources from a base URL |
| `PrecompiledLoader` | Load sources precompiled with Cascada |

Custom loaders have two forms, both supported directly by Cascada:

| Form | API | Type from `cascada-engine` |
| :--- | :--- | :--- |
| Function | `loader(name)` | `LoaderFunction` |
| Object or class | `loader.load(name)` | `LoaderInterface` |

A plain object works; no class is required. Both forms return text, a `{ src, path, noCache }` object, or `null` for a missing resource. They may return a promise. Throw for a loading failure. Plain `.loadsText` requires text rather than a precompiled template or script.

<!-- typecheck: custom-loader -->
```typescript
const sources: Record<string, string> = {
  'welcome.njk': 'Welcome {{ name }}!',
};
const load = async (name: string) => sources[name] ?? null;
const loader = { load }; // Or pass the load function directly below.

const welcome = create.Template.loadsTemplate({
  loader,
  template: 'welcome.njk',
});
console.log(await welcome({ name: 'Ada' }));
```

Object/class loaders can also provide `isRelative(name)` and `resolve(from, to)` for relative paths, and `on(event, handler)` for load/update events. Existing `getSource` loaders are also supported.

<a id="guide-combining-loaders" name="guide-combining-loaders"></a>

#### Combining loaders

Use an array to try loaders in order. Use `raceLoaders` to try them together:

| Setting | What happens |
| :--- | :--- |
| `[loaderA, loaderB]` | Try A, then B only if A returns `null` |
| `raceLoaders([loaderA, loaderB])` | Start both; use the first source found |
| `raceLoaders([[loaderA, loaderB], loaderC])` | Start A and C; try B only if A misses |

Use `raceLoaders` when loaders hold different files, such as billing and support templates. If both hold the requested file, the first one to return it wins. Use an array when one loader should take priority.

A child normally tries its loaders before its parent's:

| Child's `loader` setting | What happens |
| :--- | :--- |
| A loader or array | Try the child, then the parent if the file is missing |
| `raceParent(loaders)` | Try the child and parent together |
| `overrideParent(loaders)` | Use only the child's loaders |
| Omitted or `undefined` | Keep the parent's loaders |

Put `raceParent` or `overrideParent` directly in `loader`, not inside an array or another helper. Both work without a parent. An empty array still allows parent lookup; `overrideParent([])` removes the parent's loaders.

For example, with configured `sharedLoader` and `localLoader`:

<!-- typecheck: loader-composition -->
```typescript
import { create, raceParent } from 'casai';

const parent = create.Config({ loader: sharedLoader });
const page = create.Template.loadsTemplate({
  template: 'billing/invoice.njk',
  loader: raceParent(localLoader),
}, parent);
```

Here, `localLoader` and the parent's loader start together. To give the local file priority instead, use `loader: localLoader`.

Cascada uses the configured loaders for `include`, `import`, and other file-loading operations.

With ordinary inheritance, a parent's `pages/main.njk` including `./part.njk` uses the child's `pages/part.njk` if present, then the parent's file if missing.

With `raceParent`, relative files stay with whichever side found the main file. If the child finds the template but only the parent has its `./part.njk`, that include fails.

`raceLoaders` takes one array, which may be empty or contain one loader. If all loaders miss, it returns `null`. If none succeeds and one fails, it reports an error. An array stops on a loading error. Started loads are not cancelled.

`.config.loader` contains the combined loaders without the parent helpers. Use `LoaderGroup` for that value and `LoaderInput` for a setting that may use those helpers. Cascada handles caching, reload policies, and loader updates.

<a id="guide-render-options" name="guide-render-options"></a>

### Render Options

`renderOptions` configures Cascada rendering, for example `trimBlocks` or standalone template HTML escaping:

<!-- typecheck: render-options -->
```typescript
const page = create.Template({
  template: '<h1>{{ title }}</h1>',
  renderOptions: { autoescape: true, trimBlocks: true },
});

console.log(await page({ title: 'Research & development' }));
```

Standalone templates default `autoescape` to `false`. All AI component source preparers disable HTML escaping, including image prompts and speech text, even when `renderOptions.autoescape` is true; use an explicit filter or function when your application needs escaping. Renderer options, filters, and loaders are creation-time settings. Source caches respect loader updates and `noCache`.

<a id="guide-errors" name="guide-errors"></a>

## Handle failures and control execution

<a id="guide-cancellation-and-timeouts-today" name="guide-cancellation-and-timeouts-today"></a>

### Cancellation and timeouts today

Pass `abortSignal` to `.run()` or native Agent methods, never reusable configuration. Casai checks it before preparation and before SDK dispatch and forwards actual signals through registered tool execution. Preparation is awaited normally. SDK `timeout` starts at the native execution boundary and does not cover preceding parsing, loading or rendering. Script, Template and Function accept an explicit signal for cooperative forwarding; they do not impose inherited deadlines or forcibly interrupt arbitrary code.

Configuration errors use `ConfigError`; invalid application input/output uses `ValidationError`. Cascada execution failures retain `ScriptError` and their cause. Native SDK/provider failures retain native behavior. Retrying an effectful workflow is an application decision; SDK model retries do not make arbitrary side effects safe to repeat.

Timeouts currently apply at the native SDK boundary and do not include Casai prompt preparation or propagate a workflow deadline to arbitrary nested components. Pass `abortSignal` per invocation and forward it explicitly from callbacks when calling another service. A signal requires cooperative cancellation; stopping display does not stop the work.

<a id="guide-model-execution-settings" name="guide-model-execution-settings"></a>

### Model execution settings

AI components use their operation's SDK settings and retain its result fields. Follow the reference links in the [component overview](https://casai.run/documentation/reference/#component-factories) for full input and return contracts. Support for individual settings depends on the model and provider.

LLMAgent exposes SDK generation settings, lifecycle callbacks, and [request/step preparation hooks](#guide-application-context-and-hooks). Its non-tool forms also implement the SDK `Agent` interface. The hooks are optional; SDK Agent compatibility does not depend on using them. Template, Script, and Function use their [native component contracts](#guide-components), with application data and callable helpers in `context`. See [cancellation](#guide-errors) for per-call signals and timeouts.

Configure settings shared by calls on the component. For example, `instructions` apply when a caller supplies a new prompt. Use `.run()` for a request-specific limit or callback. The Config tab shows which settings each form accepts at construction and invocation. [LLMAgent configuration](https://casai.run/documentation/reference/llmagent/?view=config#config)

Casai does not impose sampling defaults. An omitted setting uses SDK/provider behavior. Use current SDK setting names in configuration and `.run()`, such as `instructions`, `telemetry`, `repairToolCall`, and `include`; deprecated setting aliases are rejected. `abortSignal` is a per-call setting and is rejected in constructor configuration. For cancellation, pass an abort signal for one call:

<!-- typecheck: caller-signal -->
```typescript
const result = await explain.run({
  context: { topic: 'solar panels' },
  abortSignal: AbortSignal.timeout(10_000),
});
```

<a id="guide-lifecycle-callbacks" name="guide-lifecycle-callbacks"></a>

### Lifecycle Callbacks

Callbacks are useful for recording usage, inspecting tool activity, and updating application state:

<!-- typecheck: observers -->
```typescript
const observed = create.LLMAgent({
  model,
  onStepEnd: ({ stepNumber, finishReason }) => {
    console.log('Step completed', stepNumber, finishReason);
  },
  onEnd: ({ usage }) => {
    console.log('Total usage', usage);
  },
});
```

Streaming completion callbacks require the stream to progress to completion. `onChunk`, `onError`, and `onAbort` apply to streaming execution. Lifecycle observers passed to `.run()` run alongside the configured observers; both are awaited, their failures are ignored as in the SDK, and completion order is not guaranteed. `onChunk` still pauses stream processing until its observers settle. The SDK delivers `onWarning` to configured and call observers without waiting for them. Control hooks use replacement semantics: a supplied `onError` replaces the configured handler and preserves its retry decision; supplied preparation/repair hooks and transform lists likewise replace configured values. See [SDK lifecycle callbacks](https://ai-sdk.dev/docs/ai-sdk-core/generating-text#lifecycle-callbacks-experimental).

Each LLMAgent reports its own usage through these callbacks and the SDK's `usage` fields. These do not add up every model call inside a Script or Template; aggregate the calls your application owns for workflow-wide reporting.

<a id="custom-call-options-and-hooks"></a>

<a id="guide-application-context-and-hooks" name="guide-application-context-and-hooks"></a>

### Application Context and Hooks

Use `prepareCall` for request-wide decisions and `prepareStep` for decisions based on model/tool execution so far. Both are optional LLMAgent callbacks and apply to ordinary calls, `.run()`, and SDK/UI calls.

| Hook signature | When it runs | What it returns |
| :--- | :--- | :--- |
| `prepareCall(request, config, context)` | Once, after context and prompt preparation | The complete editable request; spread `request` to retain its other settings |
| `prepareStep(step, config, context)` | Before each model step, starting at `stepNumber: 0` | Native partial step overrides, or `undefined` |

The arguments have distinct roles:

- `request` contains editable SDK settings and `messages`: the rendered/literal conversation plus history. It contains no application context or custom options. `step` contains native step information, including `stepNumber`, completed `steps`, and current messages/model; it is not a complete request to spread back.
- `config` is the flat configuration plus supported call overrides, resolved for this invocation before the hook. Its `context` includes caller overrides of public defaults, before parsing; its `prompt` is the selected source.
- `context` is the final prepared application object, after merging defaults, input-schema processing and private bindings. Rendered calls pass this same object to their prompt preparer. Defaults, stripping and transforms can make it differ from `config.context`. SDK tool arguments enter this object; their raw form is not reconstructed in `config`.

Both hooks receive the same config/context objects throughout the invocation; evolving state is in `step`. Reusable hooks can annotate an unused config parameter as `unknown`, or declare only the settings they consume, so unrelated config types do not become dependencies. Callbacks may ignore unused arguments. Native one-argument step callbacks work; native call hooks that read `options` need an explicit adapter to the third argument.

One schema covers data used by both the renderer and hooks. Here, `model` supports tools and `search` is an application-provided tool:

<!-- typecheck: hooks -->
```typescript
import { isStepCount } from 'ai';

const researcher = create.LLMAgent.withTemplate({
  model,
  prompt: 'Research this question: {{ question }}',
  context: { language: 'English' },
  inputSchema: z.object({
    question: z.string(),
    language: z.string(),
  }),
  tools: { search },
  stopWhen: isStepCount(2),

  prepareCall: (request, config, context) => ({
    ...request,
    instructions: `Answer in ${context.language}.`,
  }),

  prepareStep: ({ stepNumber }) => ({
    toolChoice: stepNumber === 0
      ? { type: 'tool', toolName: 'search' }
      : 'none',
  }),
});

await researcher({
  question: 'What are practical uses of perovskite solar cells?',
  language: 'Spanish',
});
```

The first step requests `search`; if the loop continues, the second answers with tools disabled. This policy applies to each invocation: a continuation restarts at step zero and would request `search` again. A hook intended for resumable workflows should use the conversation or application context to decide whether another search is needed. Context is prepared once, before rendering or either hook, including on plain-text agents with no renderer. No separate options object or schema is needed.

**SDK calls use `options` as the native name for that same raw context.** They apply the same `inputSchema` and configured defaults, but skip loading/rendering the configured prompt. Required fields remain required, even if only the skipped renderer uses them:

<!-- typecheck: native-context -->
```typescript
await researcher.generate({
  prompt: 'Research perovskite solar cells.', // Literal conversation.
  options: { question: 'Perovskite solar cells', language: 'Spanish' },
});
```

Pass `messages: []` when `prepareCall` supplies the entire conversation. JavaScript calls that omit both `prompt` and `messages` also reach the hook with an empty conversation. Context validation still applies, and the SDK rejects an empty final request.

The types keep that boundary explicit:

| Surface | Application data |
| :--- | :--- |
| Casai configuration and `.run()` | `context`; custom `options` and `callOptionsSchema` are rejected |
| Preparation hooks | Third argument `context`; no custom `options` in request/config |
| Native SDK methods and UI helpers | `options` carries the same raw context input |

Casai's `.generate()`/`.stream()` let you omit `options` when no context input remains required after defaults; otherwise its required fields must be supplied. Omission still runs the shared input preparation. SDK helpers forward `options` to Casai so a reusable agent can receive request-specific data. Casai applies context's shallow merge, validation and private-binding rules, then consumes it before calling `generateText`/`streamText`. It is not automatically sent to the model or registered tools' `toolsContext`.

The call hook can change the admitted SDK request settings, including `timeout`, streaming error handling/transforms/retries and sandbox. Its complete return wins on every entry path, including explicit SDK/UI settings; omitted or `undefined` editable fields are not restored. Spread `request` to retain them. A replacement must include `toolsContext` when its declared tools require context. Use `.run({ prepareCall: anotherHook })` to replace its policy. SDK/UI callers use a differently configured agent for different policy: unlike native `ToolLoopAgent`, their timeout/transform/sandbox settings remain editable by the hook.

Fixed output, caller cancellation, composed observers, approval policy/signing (`toolApproval` and `experimental_toolApprovalSecret`) and the whole `telemetry` setting stay outside the editable request. Configure these normally; supported `.run()` overrides still apply. Use the native `toolApproval` callback for dynamic approval decisions. `prepareStep` keeps native partial overrides, with no timeout override.

Changed request messages do not rewrite original result history. This includes a hook that creates the entire conversation from empty input: only response messages are then recorded. Supply a persistent new turn through call input or a prompt preparer. Step hooks retain SDK rules: model/tool-choice overrides apply to one step; instruction/message/runtime-context/tool-context replacements carry forward. Bound Casai tool context stays fixed; see [tool execution context](#guide-tool-execution-context).

Both hooks may be asynchronous and call ordinary components; see [dynamic instructions](#guide-dynamic-instructions-for-chat-requests). They read explicit invocation cancellation from `context._toolOptions.abortSignal`; SDK-internal timeout signals are not exposed there. `request.tools` contains the authored tool entries from resolved config, before automatic dispatch binding; explicitly bound descriptors stay bound. Context tool helpers keep their earlier bindings even if the hook changes model tools/context. Return replacements and copy changed nested paths; do not mutate configuration or borrowed request/context data. Hooks never rewrite the component's `.config`; there is no deep cloning or freezing. The full `config` argument is not redacted, including configured signing keys. Inherited hooks must remain compatible with derived configuration and parsed context.

For example, with `detail` declared in `inputSchema`, a call hook can choose its timeout:

<!-- typecheck: context-timeout -->
```typescript
prepareCall: (request, config, context) => ({
  ...request,
  timeout: context.detail === 'deep' ? 60_000 : 10_000,
})
```

Currently, the hook-selected timeout is forwarded to the native SDK and starts at that execution boundary. Including preparation and inheriting parent deadlines are planned capabilities. See [cancellation and timeouts](#guide-errors).

<a id="guide-planned-workflow-deadlines" name="guide-planned-workflow-deadlines"></a>

### Planned workflow deadlines

> **Work in progress:** the inherited-deadline behavior in this subsection is planned. Use the explicit cancellation and native SDK timeout behavior above for current applications.

Pass `abortSignal` or `timeout` through `.run()` to control an invocation. SDK operations retain their own supported timing and cancellation controls; those controls vary by operation. Nested component calls inherit the parent's deadline; use a shorter local timeout to bound a particular operation.

A numeric `timeout`, or an SDK timeout object's `totalMs`, covers preparation and execution from invocation start. The earlier of the local and parent deadlines applies. `prepareCall` may shorten, extend or remove the local total while the call is still active, but cannot extend a parent deadline or revive an expired call. Already-started work keeps its captured deadline; later children inherit the updated one. SDK step/tool/chunk limits retain their native meanings.

`timeout` is replaced as a whole. Returning `timeout: { stepMs: 5_000 }` removes an earlier total limit, including the local total deadline. To add a step limit while retaining the total and other limits:

<!-- typecheck: step-timeout -->
```typescript
prepareCall: request => ({
  ...request,
  timeout: {
    ...(typeof request.timeout === 'number'
      ? { totalMs: request.timeout }
      : request.timeout),
    stepMs: 5_000,
  },
})
```

LLMAgent passes invocation cancellation to the SDK and its tools. Supply a request signal or `AbortSignal.timeout(...)` per call, or call `controller.abort()` on a supplied controller. Reusable component configuration rejects `abortSignal`; cancellation belongs to an invocation. Function callbacks and `.withFunction` preparers receive the signal in their execution options and must forward it to supported operations such as `fetch` or another SDK call. A Script/Template SDK tool entry also captures that signal for its injected registered tools, just as an explicit `.run({ abortSignal })` does. Forwarding does not interrupt rendering or reach arbitrary functions/components supplied in context. Stopping display alone is not cancellation.

The deadline follows nested component calls, including calls made from JavaScript Function callbacks. At an SDK boundary, the remaining time is passed to the SDK; ordinary step/tool/chunk timeout limits still apply.

A timeout rejects the wait. JavaScript or rendering that does not support cancellation may continue in the background; a timeout is not a rollback. New nested calls after expiry reject before execution. Returned streams keep their deadline for the execution lifetime.

<a id="guide-usage" name="guide-usage"></a>

### Usage

Each LLMAgent result reports its token usage through the SDK's `usage` and `totalUsage` fields and `onEnd` callbacks. These describe that model invocation, not the sum of every model called elsewhere in a Script or Template. Aggregate the calls your application owns when reporting workflow-wide usage.

<a id="guide-errors-and-retries" name="guide-errors-and-retries"></a>

### Errors and Retries

Wrap creation and `await component(...)` in `try/catch` when handling failures. Some invalid configurations throw during creation; input preparation and generation can fail during invocation.

| Error source | How to inspect it |
| :--- | :--- |
| Invalid configuration or unsupported schema/binding contracts, even when discovered lazily | `ConfigError`, exported from `casai` |
| Invalid call arguments or Casai input/context/output/stream-element validation, including unknown approvals in `resume()`, unknown tools in `executeTool()`, and repeated handoff of a known ReadableStream input to a streaming component | `ValidationError`, exported from `casai` |
| Template or script compilation/execution | `TemplateError` or `ScriptError`. For a nested operation failure, use `isPoisonError` from `casai` on `error.cause`. Each member of its `errors` array carries the original cause. |
| Provider requests or structured LLMAgent output | SDK error types and their documented instance checks |
| Streaming generation or tool execution | Full-stream `error` / `tool-error` parts, callbacks, and promise/iterator failures |
| Cascada native `stream`/`tstream` failure | Cascada terminates at the first error after the valid prefix; Casai forwards it unchanged |
| Cascada complete return failure | The engine returns its poison/failure outcome instead of a partially failed object |
| Full-stream source failure | All consumers stop at that failure; recovery cannot resume a closed producer |
| Paused or unfinished LLMAgent tool execution | Tool adapter rejects with `NoOutputGeneratedError`; ordinary calls retain native output/error semantics |
| Native stream producers | Iterator failures and native completion/validation errors |

A Script or Template can run two helpers concurrently. If both fail, inspect each cause in the group.

<!-- typecheck: grouped-errors -->
```typescript
import { create, isPoisonError, ScriptError, TemplateError } from 'casai';

declare const fetchInvoice: () => Promise<string>;
declare const fetchReceipt: () => Promise<string>;
const workflow = create.Template({ template: '{{ fetchInvoice() }} {{ fetchReceipt() }}', context: { fetchInvoice, fetchReceipt } });

try {
  await workflow();
} catch (error) {
  if ((error instanceof ScriptError || error instanceof TemplateError) && isPoisonError(error.cause)) {
    for (const failure of error.cause.errors) console.error(failure.cause);
  } else {
    throw error;
  }
}
```

Injected tool calls use Casai's `ValidationError` for argument and tool-context validation, including when the registered tool is a native SDK tool. Private-context validation details remain in `cause`; the public message identifies the failed stage without exposing the rejected context. This matters when a coded workflow is itself a model tool, because execution error messages can become tool output sent to the model. Native SDK-owned validation and errors thrown by tool implementations retain their native behavior. Treat error causes as trusted diagnostics rather than model-facing output.

`ValidationError` and `ConfigError` are distinct classes. Use `error instanceof ValidationError` for invocation failures and `error instanceof ConfigError` for configuration failures. Import the constructor from the copy that created the component. All Casai error classes live in `src/errors.ts`.

For streaming, handle event errors as well as thrown errors. This example uses the full event stream so tool failures are visible alongside text:

<!-- typecheck: stream-errors -->
```typescript
const controller = new AbortController();

try {
  const stream = await create.LLMAgent.asStream({ model }).run({
    prompt: 'Explain how batteries are recycled.',
    abortSignal: controller.signal,
  });

  for await (const part of stream.stream) {
    switch (part.type) {
      case 'text-delta':
        process.stdout.write(part.text);
        break;
      case 'error':
      case 'tool-error':
        console.error(part.error);
        break;
      case 'abort':
        console.log('Generation cancelled.');
        break;
    }
  }
} catch (error) {
  console.error('Request failed:', error);
}
```

For cancellation setup and nested deadlines, see [Cancellation, Timeouts, and Usage](#guide-errors).

`maxRetries` controls SDK request retries; it does not restart a Casai script or preparation. Streaming recovery uses native settings such as `streamRetries`. Output, stream events and callback errors retain [SDK behavior](https://ai-sdk.dev/docs/ai-sdk-core/error-handling); Casai adds no retry buffer or error-cause recovery. A finished text stream alone does not prove success.

<a id="guide-testing" name="guide-testing"></a>

## Type-check and test workflows

Casai infers input types from schemas, context, and function signatures. Output specifications determine the type of generated values; tool maps retain typed arguments and results. Use `import type` for SDK types such as `ModelMessage` and `ToolExecutionOptions`.

Casai's current `GenerateTextResult` and `StreamTextResult` type arguments are tools, output and runtime context. The planned order is tools, runtime context and output, matching the AI SDK. When that change ships, update explicit two- and three-argument annotations even if they still compile. For new `onEnd` callback annotations, use `StreamTextEndEvent` from `ai`. [Migration examples](../api-surface-improvements-plan.md#migration-notes-for-the-release)

Use `ComponentConfig<'Embedder'>` to annotate an ordinary Embedder configuration. The second parameter selects a source the factory supports, and the third selects delivery. For example, `ComponentConfig<'Transcriber', 'audio-resource'>` describes settings for `Transcriber.loadsAudio`. Use `ComponentConfig<'SpeechGenerator', 'text', 'stream'>` with `SpeechGenerator.asStream`. Use `satisfies` to preserve specific schema types and configured defaults. Tool factories infer their settings through `.asTool`.

Completed audio annotations keep each operation's selector: raw Transcriber settings require `inputAudioFormat`, prepared file transcription requires `fileAudioTarget`, and collected SpeechGenerator settings require an object `outputFormat`. This keeps a broadly annotated configuration callable without mixing incompatible native settings. Inferred factories can still receive raw formats at invocation or select collected speech from non-string text. Function-mode annotations receive ordinary execution context; use inference or `satisfies` to retain exact application fields.

`LLMAgentConfig` describes authored settings with the default text source. A function accepting that annotation can pass it directly to `LLMAgent`. Use `ComponentConfig<'LLMAgent', Source>` with the matching factory modifier for an already selected source, such as `'text-name'` with `.loadsText` or `'function'` with `.withFunction`. These annotations cannot erase a fragment's different source selection. Loaded-source annotations require a loader; an unfinished reusable fragment can still use `Config.loadsText` and receive its loader from the finished component.

`ComponentConfig` defaults to the component's own source mode. For Template and Script, that is inline source: their finished annotations require `template` or `script`. Use `'async-template-name'` or `'async-script-name'` with the matching loading modifier for a loaded source; those annotations require a loader and permit the file name at invocation. `TemplateConfig`, `ScriptConfig` and their tool counterparts describe inline settings. `ScriptConfig` keeps `script` optional, so a wrapper using it must preserve that field's required presence before constructing an inline Script.

Optional fields remain optional after annotation. Even if a particular value supplied a prompt, a wrapper accepting `LLMAgentConfig` must supply one at the call or retain its required presence in the type. Inference and `satisfies` preserve more information about configured prompts, schemas and tool names.

<!-- typecheck: agent-config-annotations -->
```typescript
import type { ComponentConfig, LLMAgentConfig } from 'casai';

function answer(config: LLMAgentConfig, prompt: string) {
  return create.LLMAgent(config)(prompt);
}

function answerFromFile(config: ComponentConfig<'LLMAgent', 'text-name'>, name: string) {
  return create.LLMAgent.loadsText(config)(name);
}

function prepareAnswer(config: ComponentConfig<'LLMAgent', 'function'>) {
  return create.LLMAgent.withFunction(config);
}

function renderGreeting(config: ComponentConfig<'Template'>) {
  return create.Template(config)();
}

await answer({ model }, 'Explain solar energy.');
await answerFromFile({ model, loader: { load: () => 'Explain solar energy.' } }, 'question');
await prepareAnswer({ model })(() => 'Explain solar energy.');
await renderGreeting({ template: 'Hello.' });
```

Keep tool configuration inferred. `satisfies LLMAgentConfig` can check ordinary settings while preserving the actual prompt, schema and absence of streaming before passing the value to `.asTool`. A broad `LLMAgentConfig` annotation permits streaming and erases schema details, so it is not a tool configuration type.

<!-- typecheck: agent-tool-config-inference -->
```typescript
import type { LLMAgentConfig } from 'casai';

const toolSettings = {
  model,
  prompt: 'Explain solar energy.',
  inputSchema: z.object({}),
} satisfies LLMAgentConfig;
const explainSolarEnergy = create.LLMAgent.asTool(toolSettings);
```

<!-- typecheck: type-checking -->
```typescript
const classify = create.LLMAgent.withTemplate({
  model,
  inputSchema: z.object({ text: z.string() }),
  prompt: 'Classify this message: {{ text }}',
  output: Output.choice({ options: ['question', 'feedback', 'other'] }),
});

const classification = await classify({ text: 'How can I reset my password?' });
// classification.output is 'question' | 'feedback' | 'other'.

// @ts-expect-error: text must be a string.
await classify({ text: 42 });
```

Inheritance checks the final configuration. A per-call override preserves the component's input and result contracts, so changing output schemas or tool types requires creating a component with that new contract. Native SDK `options` uses the same raw application-input contract as Casai `context`; bodies and hooks receive the prepared context's parsed types.

<a id="guide-testing-workflows" name="guide-testing-workflows"></a>

### Testing Workflows

Test orchestration with deterministic helpers in context, without making model calls. A test double only needs to supply the values that the workflow consumes:

<!-- typecheck: mock-workflow -->
```typescript
import assert from 'node:assert/strict';

const workflow = create.Script({
  inputSchema: z.object({ topic: z.string() }),
  schema: z.object({ summary: z.string() }),
  context: {
    summarize: async ({ topic }: { topic: string }) => ({
      output: `Summary of ${topic}`,
    }),
  },
  script: `
    return { summary: summarize({ topic: topic }).output }
  `,
});

assert.deepEqual(await workflow({ topic: 'recycling' }), {
  summary: 'Summary of recycling',
});
```

To exercise the LLMAgent's full model/tool protocol, supply an AI SDK mock model through `model`; see [SDK testing](https://ai-sdk.dev/docs/ai-sdk-core/testing). Test concurrent `.run()` calls with distinct inputs when verifying invocation isolation, and consume streams in tests that assert final results or completion callbacks. Type-check TypeScript examples separately from executing them.

<a id="guide-examples" name="guide-examples"></a>

## Examples and further reading

The examples below cover classification, embedding and retrieval. For complete workflow walkthroughs, browse the [Casai blog](https://casai.run/blog/). See also [Casai examples](https://github.com/geleto/casai-examples), the [Smart DB Dashboard](https://github.com/geleto/smart-db-dashboard), [tutorials](https://casai.run/documentation/), [CascadaScript](https://cascada.dev/cascada-script/) and [Cascada templates](https://cascada.dev/cascada-template/).

<a id="guide-classify-and-evaluate-with-decision" name="guide-classify-and-evaluate-with-decision"></a>

### Classify and evaluate with Decision

`Decision` answers named choice, boolean, score, or bounding-box questions against shared state. Use it to route requests, apply a rubric, or evaluate several related questions. It uses the AI SDK's experimental `experimental_decide` API.

<!-- typecheck: decision -->
```typescript
const route = create.Decision({
  model: decisionModel,
  questions: {
    department: {
      type: 'choice',
      instructions: 'Select the team responsible for this issue.',
      criteria: {
        returns: 'Damaged products and returns',
        billing: 'Payment problems',
      },
    },
  },
});

const decision = await route('My order arrived damaged.');
console.log(decision.answers.department.choice);
console.log(decision.answers.department.probabilities); // When supplied by the provider.
```

Configure the model and question definitions, then pass the `state` to each call; `.run({ state, ...settings })` adds per-call settings. Native state can be text, a JSON object, or an ordered array of text/file/JSON parts. Inline templates render explicit text parts and preserve the other parts; JSON parts stay literal. Script/function preparers can produce any native state. The result retains typed answers, any distributions, usage, metadata, and SDK refusal/error behavior.

Decision performs a decision request and does not run a tool loop. It can itself be exposed as a tool with `.asTool`. For choosing a value as part of a language-generation workflow, an `LLMAgent` can instead use `Output.choice()`; that uses the generation operation.

See [SDK Decisions](https://ai-sdk.dev/docs/ai-sdk-core/decisions) for question types, state formats, model support, and results.

<a id="guide-embed-texts-for-retrieval" name="guide-embed-texts-for-retrieval"></a>

### Embed texts for retrieval

`Embedder` converts text into vectors for semantic search, similarity, clustering, and retrieval. Pass one string or an array directly:

<!-- typecheck: embedder -->
```typescript
const embedder = create.Embedder({ model: embeddingModel });

const one = await embedder('First document');
const many = await embedder(['First document', 'Second document']);

console.log(one.embedding);   // number[]
console.log(many.embeddings); // number[][], in input order
```

For retrieval, keep each batch vector alongside its input document. The SDK handles batch splitting and returns the vectors in input order. [Single and batch return fields](https://casai.run/documentation/reference/embedder/?view=return#return)

To give an agent search, expose a tool that accepts a text query and returns matching documents. Its implementation can call an ordinary Embedder and pass `result.embedding` directly to the index. This is the migration path for `Embedder.asTool`. [Retrieval example](../phase5-implementation.md#embedding-tool-results-in-retrieval) · [Embedder migration](../api-surface-improvements-plan.md#7-retire-the-embedder-tool-form)

Use `input` for either one string or an array in configuration and `.run()`. Per-call settings go through `.run()`:

<!-- typecheck: embedding-settings -->
```typescript
await embedder.run({ input: ['First document', 'Second document'], maxParallelCalls: 2 });
await embedder.run({ input: 'Another document', abortSignal: AbortSignal.timeout(5_000) });
```

Use `embedder.run()` when `input` is already configured. Supply `input` to replace it for a call. [Embedder input and overrides](https://casai.run/documentation/reference/embedder/?view=config#property-input)

A plain Embedder takes a string or a string array. When `input` is configured, use `embedder.run({ context })` to supply call context. A template, script, function or loaded source can use `embedder(context)` or `embedder(source, context)`. Text files and templates produce one string. A script or function can return a string or a string array. [Embedding and RAG integration](#guide-embedding-and-rag-integration)

<a id="guide-rank-retrieved-candidates" name="guide-rank-retrieved-candidates"></a>

### Rank retrieved candidates

Configure documents when creating a reranking tool that uses a text template or a loaded query. A literal tool can instead accept a public `query` whose schema produces `{ query, documents }`. A function or script can also return that pair. Casai checks the prepared documents before dispatch.

`Reranker` orders candidate documents by relevance to a query. Use it after keyword, vector, or hybrid retrieval to select useful context for an LLMAgent or improve search results.

<!-- typecheck: reranker -->
```typescript
const reranker = create.Reranker({ model: rerankingModel });
const ranked = await reranker.run({
  query: 'How are damaged orders replaced?',
  documents: [
    'Contact support with a photo of the damage to request a replacement.',
    'You can update your payment card in account settings.',
    'Keep the original packaging until your claim is resolved.',
  ],
  topN: 2,
});

console.log(ranked.rerankedDocuments);
console.log(ranked.ranking); // Original indices and relevance scores.
```

If the same candidate set serves several queries, configure `documents` and call `reranker(question)`. For candidates retrieved per query, a preparer can return both `query` and `documents`. [Call forms](https://casai.run/documentation/reference/reranker/?view=config#method-call) · [Document overrides](https://casai.run/documentation/reference/reranker/?view=config#property-documents)

As a tool, the model supplies only the query. Candidates come from configured `documents` or from a preparer, so the model never copies documents into its tool arguments. A function preparer can fetch candidates for each query, making one component a retrieve-and-rerank tool:

<!-- typecheck: retrieval-tool -->
```typescript
const findPolicy = create.Reranker.withFunction.asTool({
  model: rerankingModel,
  description: 'Find the policy passages most relevant to a question.',
  inputSchema: z.object({ question: z.string() }),
  topN: 3,
  query: async ({ question }) => ({ query: question, documents: await searchPolicies(question) }),
});
```

`searchPolicies` supplies candidates from your index. Each ranking entry includes the original `document`, ready to pass to the answering agent. Use `originalIndex` when you need to look up information held separately from the document. [Reranker tool return](https://casai.run/documentation/reference/reranker_astool/?view=return#return)

<a id="guide-embedding-and-rag-integration" name="guide-embedding-and-rag-integration"></a>

### Embedding and RAG Integration

Retrieval-augmented generation (RAG) supplies relevant documents to an LLMAgent before it answers:

```text
question -> embedding/search -> candidate documents -> reranking -> LLMAgent answer
```

Use Embedder to index document text and embed search queries with the same model. Your vector store or search service owns storage and retrieval. Reranker can improve the order of the retrieved candidates before they enter the prompt. Handle an empty result before generating an answer, and keep the selected sources available to the caller.

[From retrieval to grounded answers](https://casai.run/posts/retrieval-to-grounded-answers/) combines semantic and keyword searches in a concurrent workflow, then ranks their results and generates an answer. For component usage, see [Embedder](#guide-embed-texts-for-retrieval) and [Reranker](#guide-rank-retrieved-candidates).

<a id="guide-migrating-existing-applications" name="guide-migrating-existing-applications"></a>

### Migrating existing applications

Casai’s `GenerateTextResult` and `StreamTextResult` use the SDK’s type argument order `<Tools, RuntimeContext, Output>`. Move an explicit output from the second slot to the third. For the default context, use `Record<string, unknown>` in the second slot. An output that also satisfies the record constraint can compile in the old slot and silently select text. New callback annotations can use `StreamTextEndEvent` from `ai`. The deprecated `StreamTextOnFinishEvent` alias retains its original generic order. [Public API migration table](../api-surface-improvements-plan.md#migration-notes-for-the-release)

Replace `race(loaders, groupName?)` with `raceLoaders(loaders)`. Group names and the `RaceGroup`/`RaceLoader` types are removed. `.config.loader` now keeps nested arrays and races; use `LoaderGroup` for its type. `LoaderInput` also accepts `raceParent(...)` and `overrideParent(...)`.

Child files can now replace files included or imported by a parent's template. Previously, relative files always came from the loader that supplied the template. With `raceParent`, relative files stay on the side that found the main file; they do not fall back between child and parent.

`LLMAgent` replaces `TextGenerator`, `TextStreamer`, `ObjectGenerator`, and `ObjectStreamer`; the old exports and types are removed. Use `.asStream` for streaming and native `Output.object`, `Output.array`, `Output.choice`, or other SDK output specifications for structured results. Use native `.output` for parsed output and `.textStream` for live text.

Await streaming component calls before accessing the SDK result. Await `.output` for completed streaming output; iterate `.textStream` for live text. Use `prompt` for configured messages, `messageHistory` for call history, and `instructions` for system instructions. Rendered positional calls place context before history. Stable lifecycle names are `onEnd` and `onStepEnd` instead of `onFinish` and `onStepFinish`.
