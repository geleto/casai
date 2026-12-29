import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { getEventListeners } from 'node:events';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { DefaultGeneratedFile, asSchema, experimental_streamSpeech as streamSpeech, isStepCount, tool } from 'ai';
import { Experimental_DecisionMockModelV4, Experimental_MockSpeechTranslationModelV4, Experimental_MockStreamingSpeechModelV4,
  MockImageModelV4, MockEmbeddingModelV4, MockRerankingModelV4, MockLanguageModelV4, MockTranscriptionModelV4, convertArrayToReadableStream } from 'ai/test';
import { Config, ConfigError, Decision, Embedder, Reranker, Function as CasaiFunction, ImageGenerator, LLMAgent, Script, SpeechGenerator, Template, Transcriber, Translator, ValidationError, z } from 'casai';
import { modelFor } from './fixtures/phase2-security-sdk.js';

const mediaType = 'application/pdf';
const filename = 'notes.pdf';
const first = Buffer.from('%PDF-1.4\nrevision one\n');
const second = Buffer.from('%PDF-1.4\nrevision two\n');
const tools = { lookup: tool({ inputSchema: z.object({}), execute: () => 'looked up' }) };
const tagged = (data, metadata = {}) => ({ type: 'file', data: { type: 'data', data }, ...metadata });
const user = (...content) => [{ role: 'user', content }];
const pcm = { type: 'audio/pcm', rate: 24000 };
const stereo = { channels: 2, sampleRate: 48000, encoding: 'pcm_s16le' };
const finish = { type: 'finish', text: 'heard', segments: [] };
const events = (...parts) => ({ stream: convertArrayToReadableStream(parts) });

function onlyFile(messages) {
  const files = messages.filter(message => message.role === 'user' && Array.isArray(message.content))
    .flatMap(message => message.content.filter(part => part.type === 'file'));
  assert.equal(files.length, 1);
  return files[0];
}

function checkFile(messages, expected) {
  const part = onlyFile(messages);
  assert.equal(part.filename, filename);
  assert.equal(part.mediaType, mediaType);
  const bytes = part.data.type === 'data' ? part.data.data : part.data;
  assert.ok(typeof bytes === 'string' || bytes instanceof Uint8Array || bytes instanceof ArrayBuffer);
  assert.deepEqual(typeof bytes === 'string' ? Buffer.from(bytes, 'base64') : Buffer.from(bytes), expected);
}

describe('Attachment content across model steps', () => {
  it('renders a supplied message template and sends its Blob once, with the original bytes', async () => {
    let reads = 0;
    class CountedBlob extends Blob {
      arrayBuffer() { reads++; return super.arrayBuffer(); }
    }
    const model = modelFor(undefined);
    const prompt = user({ type: 'text', text: 'Read {{ subject }}' }, tagged(new CountedBlob([first], { type: mediaType }), { filename }));
    await LLMAgent.withTemplate({ model }).run({ prompt, context: { subject: 'notes' } });
    const [call] = model.doGenerateCalls;
    assert.equal(call.prompt[0].content[0].text, 'Read notes');
    checkFile(call.prompt, first);
    assert.equal(reads, 1);
  });

  for (const mode of ['generate', 'stream']) {
    it(`${mode}: native messages are the whole conversation`, async () => {
      const model = modelFor(undefined);
      const invalid = user(tagged({ mediaType: '', get base64() { assert.fail('read unused history'); } }));
      const result = await LLMAgent({ model })[mode]({ messages: user({ type: 'text', text: 'native' }), messageHistory: invalid });
      assert.equal(await result.text, 'done');
      const [call] = mode === 'generate' ? model.doGenerateCalls : model.doStreamCalls;
      assert.deepEqual(call.prompt.map(m => m.content[0].text), ['native']);
    });
    for (const source of ['inline bytes', 'generated file']) {
      it(`${mode}: reuses ${source} in both model requests and on resume`, async () => {
        const backing = Buffer.concat([Buffer.of(255), first, Buffer.of(254)]);
        const view = backing.subarray(1, -1);
        let reads = 0, hooks = 0;
        const read = () => ++reads === 1 ? view : second;
        const generated = { mediaType, get uint8Array() { return read(); }, get base64() { return read().toString('base64'); } };
        const file = { type: 'file', filename, data: { type: 'data', data: source === 'generated file' ? generated : view } };
        if (source === 'inline bytes') file.mediaType = mediaType;
        const model = modelFor({}, 'lookup');
        const agent = LLMAgent({ model, tools, stopWhen: isStepCount(2), prepareCall(request) {
          hooks++;
          checkFile(request.messages, first);
          return request;
        } });
        const result = await agent[mode]({ messages: [{ role: 'user', content: [file] }] });
        assert.equal(await result.text, 'done');
        const calls = mode === 'generate' ? model.doGenerateCalls : model.doStreamCalls;
        assert.equal(calls.length, 2);
        for (const call of calls) checkFile(call.prompt, first);
        const history = await result.messageHistory;
        checkFile(history, first);
        const next = modelFor(undefined);
        const resumed = await agent.resume([...history, { role: 'user', content: 'Continue.' }], { model: next });
        assert.equal(resumed.text, 'done');
        assert.equal(next.doGenerateCalls.length, 1);
        checkFile(next.doGenerateCalls[0].prompt, first);
        assert.equal(hooks, 2);
        assert.equal(reads, source === 'generated file' ? 1 : 0);
      });
    }

    for (const supported of [false, true]) {
      it(`${mode}: ${supported ? 'passes a supported PDF URL through both steps' : 'accepts a newer download on the second step'}`, async () => {
        const model = modelFor({}, 'lookup', supported ? { [mediaType]: [/^https:/] } : {});
        const url = new URL('https://attachments.invalid/notes.pdf');
        let downloads = 0;
        const agent = LLMAgent({ model, tools, stopWhen: isStepCount(2), experimental_download: async jobs =>
          jobs.map(job => {
            assert.equal(job.url.href, url.href);
            if (job.isUrlSupportedByModel) return null;
            return { data: ++downloads === 1 ? first : second, mediaType };
          }) });
        const result = await agent[mode]({ messages: [{ role: 'user', content: [
          { type: 'file', filename, mediaType, data: { type: 'url', url } },
        ] }] });
        assert.equal(await result.text, 'done');
        const calls = mode === 'generate' ? model.doGenerateCalls : model.doStreamCalls;
        assert.equal(calls.length, 2);
        assert.equal(downloads, supported ? 0 : 2);
        if (supported) {
          for (const { prompt } of calls) {
            const part = onlyFile(prompt);
            assert.equal(part.data.href, url.href);
            assert.equal(part.mediaType, mediaType);
            assert.equal(part.filename, filename);
          }
        } else {
          checkFile(calls[0].prompt, first);
          checkFile(calls[1].prompt, second);
        }
      });
    }
  }
});

describe('Audio iterable ownership', () => {
  it('waits for the original PCM iterator to close after the provider stops at its first chunk', async () => {
    const closing = Promise.withResolvers(), release = Promise.withResolvers();
    const frame = Uint8Array.of(7, 0);
    let returns = 0, requests = 0, reads = 0;
    const source = {
      [Symbol.asyncIterator]() { return this; },
      async next() {
        await nextTurn();
        return ++reads <= 8 ? { done: false, value: frame } : { done: true };
      },
      async return() {
        returns++;
        closing.resolve();
        await release.promise;
        return { done: true };
      },
    };
    const model = new MockTranscriptionModelV4({ doStream: async ({ audio }) => {
      requests++;
      const reader = audio.getReader();
      try { assert.deepEqual(await reader.read(), { done: false, value: frame }); }
      finally { reader.releaseLock(); }
      return { stream: convertArrayToReadableStream([{ type: 'finish', text: 'heard', segments: [] }]) };
    } });
    const transcribe = Transcriber({ model, inputAudioFormat: { type: 'audio/pcm', rate: 24000 } });
    const call = transcribe(source);
    try {
      // Race completion as well as cleanup so an early success or rejection fails here.
      assert.equal(await Promise.race([closing.promise.then(() => 'closing'), call.then(() => 'completed')]), 'closing');
      assert.equal(await Promise.race([call.then(() => 'completed'), nextTurn('pending')]), 'pending');
    } finally { release.resolve(); }
    assert.equal((await call).text, 'heard');
    assert.equal(requests, 1);
    assert.equal(returns, 1);
  });
});

describe('Selected media at the native request', () => {
  it('rejects unusable schema-less tools when their configuration is complete', () => {
    for (const factory of [Transcriber, SpeechGenerator, ImageGenerator]) {
      assert.throws(() => factory.asTool({ model: {} }), ConfigError);
    }
    assert.throws(() => Decision.asTool({ model: {}, questions: {} }), ConfigError);
    assert.throws(() => Reranker.asTool({ model: {}, query: 'rank' }), ConfigError);
    for (const factory of [Reranker.withTemplate, Reranker.loadsText, Reranker.loadsTemplate]) {
      const settings = { model: {}, query: 'rank', loader: { load: () => 'rank' } };
      assert.throws(() => factory.asTool(settings), /Reranker requires documents/);
      assert.doesNotThrow(() => factory.asTool(settings, Config({ documents: ['one'] })));
    }
    for (const audio of [new ReadableStream(), (async function* () { yield first; })()]) {
      assert.throws(() => Transcriber.asTool({ model: {}, audio }), ConfigError);
      assert.doesNotThrow(() => Transcriber.asTool({ model: {}, audio, inputAudioFormat: pcm }));
    }
    assert.throws(() => Translator.asTool({ model: {}, inputAudioFormat: pcm, targetLanguage: 'fr' }), ConfigError);
    assert.doesNotThrow(() => Config.asTool({ model: {} }));
  });

  it('uses the configured query and documents when an agent calls a zero-argument Reranker tool', async () => {
    const calls = [];
    const model = new MockRerankingModelV4({ doRerank: async ({ query, documents }) => {
      calls.push({ query, documents });
      return { ranking: [{ index: 1, relevanceScore: 1 }], warnings: [] };
    } });
    const rank = Reranker.asTool({ model, query: 'second', documents: ['first', 'second'] });
    const agent = LLMAgent({ model: modelFor({}, 'rank'), tools: { rank }, stopWhen: isStepCount(2) });
    const result = await agent('rank');
    assert.equal(result.steps[0].toolResults[0].output[0].document, 'second');
    assert.deepEqual(calls, [{ query: 'second', documents: { type: 'text', values: ['first', 'second'] } }]);
    assert.equal(rank.config.inputSchema, undefined);
  });

  it('uses documents produced by a public query schema and rejects a parsed string without documents', async () => {
    let calls = 0;
    const model = new MockRerankingModelV4({ doRerank: async () => { calls++; return { ranking: [{ index: 0, relevanceScore: 1 }], warnings: [] }; } });
    const rank = Reranker.asTool({ model, inputSchema: z.object({ query: z.string().transform(query =>
      query === 'one' ? { query, documents: ['first'] } : query) }) });
    assert.equal((await rank({ query: 'one' })).ranking[0].document, 'first');
    assert.equal((await rank.run({ context: { query: 'one' } })).ranking[0].document, 'first');
    const agent = LLMAgent({ model: modelFor({ query: 'one' }, 'rank'), tools: { rank }, stopWhen: isStepCount(2) });
    assert.equal((await agent('rank')).steps[0].toolResults[0].output[0].document, 'first');
    await assert.rejects(rank({ query: 'empty' }), /requires documents/);
    assert.equal(calls, 3);
  });

  it('dispatches only the dense embedding batch it validated', async () => {
    const model = new MockEmbeddingModelV4({ doEmbed: async ({ values }) => {
      assert.deepEqual(values, ['first']);
      values[0] = 'provider mutation';
      return { embeddings: [[1]], warnings: [] };
    } });
    const embed = Embedder({ model });
    await assert.rejects(embed(Array(1)), ValidationError);
    let reads = 0;
    const input = [null];
    Object.defineProperty(input, 0, { get: () => ++reads === 1 ? 'first' : 'different' });
    assert.deepEqual((await embed(input)).embeddings, [[1]]);
    assert.equal(reads, 1);
    assert.equal(model.doEmbedCalls.length, 1);
  });

  it('accepts frozen batches and retains ranked document identity', async () => {
    const labels = Object.freeze(['red', 'blue']);
    const embedding = new MockEmbeddingModelV4({ doEmbed: async ({ values }) => ({ embeddings: values.map(word => [word.length]), warnings: [] }) });
    assert.deepEqual((await Embedder({ model: embedding })(labels)).embeddings, [[3], [4]]);
    for (const input of [42, {}, ['red', 2]]) await assert.rejects(Embedder({ model: embedding }).run({ input }), ValidationError);
    const doc = Object.freeze({ id: 'red', labels });
    const documents = Object.freeze([doc]);
    let calls = 0;
    const model = new MockRerankingModelV4({ doRerank: async () => { calls++; return { ranking: [{ index: 0, relevanceScore: 1 }], warnings: [] }; } });
    const rank = Reranker.withFunction({ model, query: () => ({ query: 'color', documents }) });
    const result = await rank();
    assert.equal(result.originalDocuments[0], doc); assert.equal(result.ranking[0].document, doc);
    for (const invalid of ['invoice', 42, [doc, 'blue'], [null], [labels]]) await assert.rejects(rank.run({ documents: invalid }), ValidationError);
    assert.equal(calls, 1);
  });

  for (const backing of ['bytes', 'base64', 'native bytes', 'Blob']) {
    it(`retains the selected ${backing} representation through a tool step and resume`, async () => {
      const bytes = Buffer.from(first);
      const selected = backing === 'Blob' ? new Blob([bytes], { type: mediaType }) : backing === 'native bytes' ? bytes
        : new DefaultGeneratedFile({ mediaType, data: backing === 'base64' ? bytes.toString('base64') : bytes });
      const seen = [];
      const response = modelFor({}, 'mutate');
      const model = new MockLanguageModelV4({ doGenerate: async request => {
        const data = onlyFile(request.prompt).data.data;
        seen.push(typeof data === 'string' ? Buffer.from(data, 'base64') : Buffer.from(new Uint8Array(data)));
        return response.doGenerate(request);
      } });
      const agent = LLMAgent({ model, tools: { mutate: tool({ inputSchema: z.object({}), execute() {
        bytes.fill(11);
        if (selected instanceof DefaultGeneratedFile) selected.uint8Array.fill(11);
        return 'changed';
      } }) } });
      const result = await agent.run({ prompt: user(tagged(selected, { mediaType })) });
      bytes.fill(22);
      await agent.resume([...result.messageHistory, ...user({ type: 'text', text: 'again' })]);
      assert.deepEqual(seen, [first, backing === 'native bytes' ? Buffer.alloc(first.length, 11) : first,
        backing === 'native bytes' ? bytes : first]);
    });
  }

  it('preserves attachment order, provider options and references in hooks, requests and history', async () => {
    const held = Promise.withResolvers(), started = Promise.withResolvers();
    const pdf = new File([first], filename, { type: mediaType });
    const image = new File([Uint8Array.of(137,80,78,71,13,10,26,10)], '', { type: 'image/apng' });
    let reads = 0;
    pdf.arrayBuffer = async () => { reads++; started.resolve(); await held.promise; return Blob.prototype.arrayBuffer.call(pdf); };
    const reference = { type: 'file', mediaType, data: { mediaType: 'opaque-provider', base64: 'opaque-id' } };
    const options = { google: { thoughtSignature: 'second' } };
    const content = [{ type: 'text', text: 'Compare.' }, tagged(pdf, { mediaType: undefined, filename: undefined }),
      tagged(image, { providerOptions: options }), reference];
    const messages = Object.freeze([{ role: 'user', content: Object.freeze(content), providerOptions: { fixture: { message: true } } }]);
    const model = new MockLanguageModelV4({ doGenerate: modelFor({}, 'lookup').doGenerate });
    let hooks = 0;
    function check(list) {
      const [message] = list;
      assert.deepEqual(message.providerOptions, messages[0].providerOptions);
      const [text, a, b, ref] = message.content;
      assert.equal(text.text, 'Compare.'); assert.equal(a.filename, filename); assert.equal(a.mediaType, mediaType);
      assert.equal(a.providerOptions, undefined); assert.deepEqual(b.providerOptions, options);
      assert.equal(b.filename, undefined); assert.equal(ref.mediaType, mediaType);
      return { b, ref };
    }
    const agent = LLMAgent.withFunction({ model, tools, prompt: () => messages, prepareCall(request) {
      const { b, ref } = check(request.messages); hooks++;
      assert.equal(b.mediaType, 'image/apng'); assert.equal(ref, reference);
      return request;
    } });
    const call = agent();
    await started.promise; held.resolve();
    const result = await call;
    assert.equal(check(result.messageHistory).ref, reference);
    await agent.resume([...result.messageHistory, { role: 'user', content: 'continue' }]);
    assert.equal(hooks, 2); assert.equal(reads, 1); assert.equal(model.doGenerateCalls.length, 3);
    for (const { prompt } of model.doGenerateCalls) {
      const { b, ref } = check(prompt);
      assert.equal(b.mediaType, 'image/png');
      assert.deepEqual(ref.data, { type: 'reference', reference: reference.data });
    }
    assert.equal(content[1].data.data, pdf); assert.equal(content[2].data.data, image);
  });

  it('selects a lazy file inside Cascada Script without reading its byte view', async () => {
    let reads = 0;
    const file = Object.freeze({
      mediaType,
      get base64() { reads++; return first.toString('base64'); },
      get uint8Array() { throw Error('unused bytes'); },
    });
    const model = new MockLanguageModelV4({ doGenerate: modelFor(undefined).doGenerate });
    const agent = LLMAgent.withScript({ model, context: { file }, prompt: `
      var pdf = { mediaType: file.mediaType, base64: file.base64 }
      return [{ role: "user", content: [{ type: "file", filename: "notes.pdf", mediaType: pdf.mediaType,
        data: { type: "data", data: pdf } }] }]
    ` });
    assert.equal(reads, 0);
    const result = await agent();
    assert.equal(model.doGenerateCalls.length, 1);
    checkFile(model.doGenerateCalls[0].prompt, first);
    checkFile(result.messageHistory, first);
    assert.equal(reads, 1);
  });

  it('validates configured/selected MIME before reading and traverses only tagged content files', async () => {
    let reads = 0;
    const selected = { mediaType, get base64() { reads++; return first.toString('base64'); } };
    const invalid = user(tagged(selected, { mediaType: '' }));
    const model = new MockLanguageModelV4({ doGenerate: modelFor(undefined).doGenerate });
    assert.throws(() => Config({ prompt: invalid }), ConfigError);
    assert.throws(() => LLMAgent({ model, prompt: invalid[0] }), ConfigError);
    const agent = LLMAgent({ model });
    for (const call of [agent.generate({ prompt: invalid }), agent.stream({ messages: invalid }),
      agent.run({ prompt: invalid[0] }), agent.resume(invalid)]) await assert.rejects(call, ValidationError);
    assert.equal(reads, 0); assert.equal(model.doGenerateCalls.length, 0);
    const json = { type: 'file', data: { type: 'data', data: { mediaType, base64: 'JSON' } } };
    const toolResult = { type: 'tool-result', toolCallId: 't', toolName: 'probe', output: { type: 'content', value: [tagged(selected)] } };
    const messages = [{ role: 'assistant', content: [{ type: 'tool-call', toolName: 'probe', toolCallId: 't', input: json }] },
      { role: 'tool', content: [toolResult] }];
    const result = await agent.generate({ messages });
    assert.equal(result.messageHistory[0].content[0].input, json);
    assert.equal(result.messageHistory[1].content[0].output.value[0].data.data, first.toString('base64'));
    assert.equal(reads, 1); await agent.resume(result.messageHistory); assert.equal(reads, 1);
    const calls = [];
    const decider = new Experimental_DecisionMockModelV4({ doDecide: async request => { calls.push(request); return { answers: { ok: { type: 'boolean', probability: 1 } }, warnings: [] }; } });
    const decide = Decision.withTemplate({ model: decider, questions: { ok: { type: 'boolean', instructions: 'Is this readable?' } },
      state: [{ type: 'text', text: '{{ label }}' }, tagged(selected), { type: 'json', value: json }] });
    await decide({ label: 'read' });
    const state = calls[0].state;
    assert.equal(state[0].text, 'read'); assert.equal(state[1].mediaType, mediaType);
    assert.deepEqual(state[2].value, json); assert.equal(reads, 2);
  });

  it('preserves SVG, APNG, detected PNG and HTTP images in the final image and mask slots', async () => {
    const png = Uint8Array.of(137,80,78,71,13,10,26,10);
    const svg = Buffer.from('<svg/>');
    let reads = 0;
    const selected = { mediaType: 'image/apng', get uint8Array() { reads++; return png; }, get base64() { throw Error('unused base64 getter'); } };
    const calls = [];
    const model = new MockImageModelV4({ doGenerate: async request => {
      calls.push(request); return { images: [png], warnings: [], response: { timestamp: new Date(), modelId: 'edit', headers: {} } };
    } });
    const images = Object.freeze([{ mediaType: 'image/svg+xml', uint8Array: null, base64: svg.toString('base64') },
      new Blob([png], { type: 'application/octet-stream' }), new URL('https://images.invalid/png')]);
    const edit = ImageGenerator({ model });
    await edit('edit', images, selected);
    await ImageGenerator.withFunction({ model, prompt: () => Object.freeze({ images, mask: selected }) })();
    assert.equal(reads, 2);
    await assert.rejects(edit.run({ prompt: 'edit', images: [{ mediaType: 'image/png', base64: 123 }] }), ValidationError);
    for (const { files, mask } of calls) {
      assert.equal(files[0].mediaType, 'image/svg+xml'); assert.deepEqual(Buffer.from(files[0].data), svg);
      assert.equal(files[1].mediaType, 'image/png'); assert.equal(files[2].url, images[2].href);
      assert.equal(mask.mediaType, 'image/apng'); assert.deepEqual(mask.data, png);
    }
    for (const url of ['file:///sample', 'data:image/png;base64,iVBORw==', 'blob:example']) {
      await assert.rejects(edit.run({ prompt: 'edit', images, mask: new URL(url) }), ValidationError);
    }
    assert.equal(calls.length, 2);
    const { image } = await edit('draw');
    await edit('edit', [image], image);
    const last = calls.at(-1);
    assert.deepEqual(last.files[0].data, png); assert.deepEqual(last.mask.data, png);
    const parent = Config({ images: [png] });
    const literal = ImageGenerator({ model, prompt: 'edit' }, parent);
    const prepared = ImageGenerator.withFunction({ model, prompt: ({ subject }) => subject }, parent);
    for (const mask of [image, { mediaType: 'image/png', base64: Buffer.from(png).toString('base64') }, selected]) {
      await literal(mask);
      await prepared({ subject: 'edit' }, mask);
      for (const request of calls.slice(-2)) {
        assert.equal(request.prompt, 'edit');
        assert.deepEqual(request.mask.data, png);
      }
    }
    const malformed = { mediaType: 'image/png', base64: '' };
    const count = calls.length;
    await assert.rejects(edit.run({ prompt: malformed }), ValidationError);
    await assert.rejects(ImageGenerator.withFunction({ model, prompt: () => malformed })(), ValidationError);
    assert.equal(calls.length, count);
    await edit.run({ prompt: { images: [] } });
    assert.deepEqual(calls.at(-1).files, []);
  });
});

describe('Speech input handoff and settlement', () => {
  const audio = { type: 'audio', audio: Uint8Array.of(1, 2), audioFormat: pcm };
  const finish = { type: 'finish', usage: { outputTokens: 1 } };
  const speech = doStream => new Experimental_MockStreamingSpeechModelV4({ doStream });

  it('releases open text exactly once on early success, provider cancellation and EOF', async () => {
    for (const mode of ['early', 'cancel', 'eof']) for (const view of ['fullStream', 'audioStream', 'usage', 'collected']) {
      const cancellations = [];
      const text = new ReadableStream({
        start(c) { c.enqueue('hello'); if (mode === 'eof') c.close(); },
        cancel(reason) { cancellations.push(reason); throw new Error('producer cleanup failed'); },
      }, { highWaterMark: 0 });
      const model = speech(async ({ text }) => {
        const reader = text.getReader();
        try {
          assert.equal((await reader.read()).value.text, 'hello');
          if (mode === 'cancel') await reader.cancel('enough');
        } finally { reader.releaseLock(); }
        return events(audio, finish);
      });
      if (view === 'collected') {
        const result = await SpeechGenerator({ model })(text);
        assert.equal(result.audio.base64, 'AQI=');
        assert.equal(result.usage.outputTokens, 1);
      } else {
        const result = await SpeechGenerator.asStream({ model })(text);
        if (view !== 'usage') assert.equal((await Array.fromAsync(result[view])).length, 1);
        assert.equal((await result.usage).outputTokens, 1);
        assert.throws(() => result.fullStream);
        assert.throws(() => result.audioStream);
      }
      await nextTurn();
      assert.equal(text.locked, false);
      assert.deepEqual(cancellations, mode === 'eof' ? [] : [mode === 'cancel' ? 'enough' : undefined]);
    }
  });

  it('returns the selected iterator once when a provider stops reading and leaves exhausted text alone', async () => {
    for (const finite of [false, true]) {
      let returns = 0, reads = 0;
      const text = {
        [Symbol.asyncIterator]() { return this; },
        async next() { return ++reads === 1 ? { value: 'hello' } : finite ? { done: true } : new Promise(() => {}); },
        async return() { returns++; return { done: true }; },
      };
      const model = speech(async ({ text }) => {
        const reader = text.getReader();
        try {
          assert.equal((await reader.read()).value.text, 'hello');
          if (finite) assert.equal((await reader.read()).done, true);
        } finally { reader.releaseLock(); }
        return events(audio, finish);
      });
      await SpeechGenerator({ model })(text);
      await nextTurn();
      assert.equal(returns, finite ? 0 : 1);
      assert.equal(reads, 2);
    }
  });

  it('releases pending Node and web reads even when producer cleanup stalls', async () => {
    let sent = false, cancels = 0;
    const node = new Readable({ objectMode: true, read() { if (!sent) { this.push('hello'); sent = true; } } });
    const web = new ReadableStream({
      start(controller) { controller.enqueue('hello'); },
      cancel() { cancels++; return new Promise(() => {}); },
    }, { highWaterMark: 0 });
    const model = speech(async ({ text }) => {
      const reader = text.getReader();
      try {
        assert.equal((await reader.read()).value.text, 'hello');
        await nextTurn();
      } finally { reader.releaseLock(); }
      return events(audio, finish);
    });
    const speak = SpeechGenerator({ model });
    for (const source of [node, web]) assert.equal((await speak(source)).audio.base64, 'AQI=');
    await nextTurn();
    assert.equal(node.destroyed, true);
    assert.equal(web.locked, false);
    assert.equal(cancels, 1);
  });

  it('releases a one-shot text source when the caller aborts during handoff before the first pull', async () => {
    for (const factory of [SpeechGenerator, SpeechGenerator.asStream]) for (const kind of ['web', 'iterator', 'node', 'reusable']) {
      const app = new AbortController(), reason = Error('stop at dispatch'), cancellations = [];
      let reads = 0, calls = 0;
      const text = kind === 'web' ? new ReadableStream({
        pull() { reads++; }, cancel(value) { cancellations.push(value); },
      }, { highWaterMark: 0 }) : kind === 'iterator' ? {
        [Symbol.asyncIterator]() { return this; },
        async next() { reads++; return { done: true }; },
        async return(value) { cancellations.push(value); return { done: true }; },
      } : kind === 'node' ? new Readable({
        objectMode: true, read() { reads++; }, destroy(error, callback) { cancellations.push(error); callback(error); },
      }) : { *[Symbol.iterator]() { reads++; yield 'unused'; } };
      const model = speech(async () => {
        calls++;
        app.abort(reason);
        return events(audio, finish);
      });
      const run = factory({ model });
      const response = run.run({ text, abortSignal: app.signal });
      await assert.rejects(factory === SpeechGenerator ? response : (await response).usage, error => error === reason);
      await nextTurn();
      assert.equal(reads, 0);
      assert.equal(cancellations.length, kind === 'reusable' ? 0 : 1);
      if (kind !== 'reusable') assert.equal(cancellations[0], kind === 'node' ? null : reason);
      if (kind === 'web') assert.equal(text.locked, false);
      if (kind !== 'reusable') await assert.rejects(run(text), /handed off/);
      assert.equal(calls, 1);
    }
  });

  it('aborts open text before the application claims any result view', async () => {
    const app = new AbortController(), reason = Error('abandon'), started = Promise.withResolvers();
    const cancelled = [];
    const text = new ReadableStream({ start(c) { c.enqueue('hello'); }, cancel(reason) { cancelled.push(reason); } });
    const model = speech(async ({ text, abortSignal }) => {
      const reader = text.getReader();
      try {
        await reader.read();
        started.resolve();
        await new Promise(resolve => abortSignal.addEventListener('abort', resolve, { once: true }));
        throw abortSignal.reason;
      } finally { reader.releaseLock(); }
    });
    const result = await SpeechGenerator.asStream({ model }).run({ text, abortSignal: app.signal });
    await started.promise;
    app.abort(reason);
    await nextTurn();
    assert.equal(text.locked, false);
    assert.deepEqual(cancelled, [reason]);
    await assert.rejects(result.usage, error => error === reason);
    assert.equal(getEventListeners(app.signal, 'abort').length, 0);
  });

  it('detaches a shared application signal on settlement and keeps simultaneous replies independent', async () => {
    const app = new AbortController(), signals = [], failure = Error('provider failed');
    const model = speech(async ({ abortSignal }) => {
      signals.push(abortSignal);
      if (signals.length % 3 === 0) throw failure;
      return events(audio, finish);
    });
    const speak = SpeechGenerator.asStream({ model });
    for (let i = 0; i < 12; i++) {
      const result = await speak.run({ text: 'hello', abortSignal: app.signal });
      if (i % 3 === 2) await assert.rejects(result.usage, error => error === failure);
      else assert.equal((await result.usage).outputTokens, 1);
      await nextTurn();
      assert.equal(getEventListeners(app.signal, 'abort').length, 0);
    }
    const call = () => speak.run({ text: 'next', abortSignal: app.signal });
    const [a, b] = await Promise.all([call(), call()]);
    const reason = Error('stop one reply');
    await a.fullStream.cancel(reason);
    await assert.rejects(a.usage, error => error === reason);
    assert.equal((await b.usage).outputTokens, 1);
    const before = signals.map(signal => signal.reason);
    assert.equal(before.at(-2), reason);
    assert.equal(before.at(-1), undefined);
    assert.ok(before.slice(0, 12).every((value, i) => value === undefined || (i % 3 === 2 && value === failure)));
    app.abort();
    assert.deepEqual(signals.map(signal => signal.reason), before);
  });

  it('keeps speech cancellable after finish until the selected output drains', async () => {
    for (const view of ['fullStream', 'audioStream', 'collected']) for (const stop of [true, false]) {
      const app = new AbortController(), reason = Error('stop during drain'), waiting = Promise.withResolvers();
      const cancellations = [];
      let signal, source, reader, pulls = 0;
      const model = speech(async ({ abortSignal }) => {
        signal = abortSignal;
        return { stream: new ReadableStream({
          pull(c) {
            source = c;
            if (++pulls === 1) c.enqueue(audio);
            else if (pulls === 2) c.enqueue(finish);
            else waiting.resolve();
          },
          cancel(error) { cancellations.push(error); },
        }, { highWaterMark: 0 }) };
      });
      const request = { text: 'hello', abortSignal: app.signal };
      let pending;
      if (view === 'collected') pending = SpeechGenerator({ model, outputFormat: pcm }).run(request);
      else {
        const result = await SpeechGenerator.asStream({ model }).run(request);
        reader = result[view].getReader();
        assert.equal((await reader.read()).done, false);
        pending = reader.read();
        assert.equal((await result.usage).outputTokens, 1);
      }
      const outcome = pending.then(() => 'success', error => error);
      try {
        await waiting.promise;
        await nextTurn();
        if (stop) {
          app.abort(reason);
          assert.equal(signal.reason, reason);
          assert.equal(await outcome, reason);
        } else {
          source.close();
          assert.equal(await outcome, 'success');
          // Cancellation can happen before Node dispatches its stream-finished callback.
          app.abort(reason);
          assert.equal(signal.aborted, false);
        }
        await nextTurn();
        assert.deepEqual(cancellations, stop ? [reason] : []);
        assert.equal(getEventListeners(app.signal, 'abort').length, 0);
      } finally {
        if (stop && !signal.aborted) source.close();
        await outcome;
        reader?.releaseLock();
      }
    }
  });

  it('relays a pending audio reader cancellation without Transformer.cancel or an application signal', async function () {
    this.timeout(20_000);
    await promisify(execFile)(process.execPath, [
      '--import=tsx/esm', '--conditions=casai-source', '--unhandled-rejections=strict',
      fileURLToPath(new URL('./fixtures/speech-cancel.mjs', import.meta.url)),
    ], { cwd: fileURLToPath(new URL('..', import.meta.url)), timeout: 15_000 });
  });

  it('keeps native output backpressure and cancels the provider once before and after read-ahead', async () => {
    async function measure(native, ahead, withSignal) {
      const abortSignal = withSignal ? new AbortController().signal : undefined;
      let source, pulls = 0, cancels = 0, signal;
      const model = speech(async ({ abortSignal }) => {
        signal = abortSignal;
        source = new ReadableStream({
          pull(c) { assert.ok(++pulls <= 3, 'provider read past the bounded queue'); c.enqueue(audio); },
          cancel() { cancels++; },
        }, { highWaterMark: 0 });
        return { stream: source };
      });
      const request = { text: 'speak', abortSignal };
      const result = native ? streamSpeech({ model, ...request }) : await SpeechGenerator.asStream({ model }).run(request);
      const reader = result.audioStream.getReader();
      assert.deepEqual((await reader.read()).value, audio.audio);
      const first = pulls;
      if (ahead) await nextTurn();
      const beforeCancel = pulls;
      const reason = Error('stop playback');
      await reader.cancel(reason);
      reader.releaseLock();
      await assert.rejects(result.usage, error => error === reason);
      await nextTurn();
      if (ahead) assert.equal(beforeCancel, 3);
      assert.deepEqual([cancels, source.locked], [1, false]);
      if (!native && abortSignal) assert.equal(getEventListeners(abortSignal, 'abort').length, 0);
      assert.equal(signal.reason, reason);
      return { first, beforeCancel, settled: pulls };
    }
    // Node releases schedule Web Streams pulls differently, even during cancel().
    for (const ahead of [false, true]) for (const withSignal of [false, true]) {
      const expected = await measure(true, ahead, withSignal);
      assert.deepEqual(await measure(false, ahead, withSignal), expected);
    }
  });
});

describe('Audio input handoff and settlement', () => {
  const transcript = consume => new MockTranscriptionModelV4({ doStream: async ({ audio }) => {
    await consume(audio); return events(finish);
  } });
  const drain = async audio => { for await (const _ of audio) { /* consume to EOF */ } };

  for (const conversion of [undefined, stereo]) for (const kind of ['web', 'iterator', 'node']) {
    it(`preserves untouched ${kind} after ${conversion ? 'prepared' : 'raw'} synchronous rejection`, async () => {
      let pulls = 0, closes = 0;
      const frame = new Uint8Array(16);
      const source = kind === 'node' ? new Readable({ read() { pulls++; this.push(frame); this.push(null); } })
        : kind === 'web' ? new ReadableStream({ pull(c) { pulls++; c.enqueue(frame); c.close(); }, cancel() { closes++; } }, { highWaterMark: 0 })
        : { [Symbol.asyncIterator]() { return this; }, async next() { return pulls++ ? { done: true } : { value: frame }; }, async return() { closes++; return { done: true }; } };
      const options = { inputAudioFormat: pcm, sourceFormat: conversion };
      await assert.rejects(Transcriber({ model: new MockTranscriptionModelV4(), ...options })(source), /streaming/);
      assert.equal(pulls, 0); assert.equal(closes, 0);
      const retry = Transcriber({ model: transcript(drain), ...options });
      assert.equal((await retry.run({ audio: source })).text, 'heard');
      await assert.rejects(retry(source), ValidationError);
      assert.ok(pulls > 0);
    });
  }

  it('accepts independent factories and closes accepted zero-read iterators exactly once', async () => {
    let factories = 0, returns = 0, pulls = 0;
    const independent = { async *[Symbol.asyncIterator]() { factories++; yield Uint8Array.of(1, 0); } };
    const read = Transcriber({ model: transcript(drain), inputAudioFormat: pcm });
    await Promise.all([read(independent), read(independent)]); assert.equal(factories, 2);
    const iterator = { [Symbol.asyncIterator]() { return this; }, next() { pulls++; return new Promise(() => {}); },
      async return() { returns++; return { done: true }; } };
    const zero = Transcriber({ model: transcript(() => {}), inputAudioFormat: pcm });
    await zero(iterator); await assert.rejects(read(iterator), /handed off/);
    assert.equal(returns, 1);
    await zero(independent); assert.equal(factories, 2);
    assert.ok(pulls <= 1); // The native SDK can request a prefix after accepting a call.
  });

  it('closes an iterator once when the translation provider cancels during handoff', async () => {
    const providerReason = Error('enough audio'), appReason = Error('capture stopped');
    const translate = Translator({ inputAudioFormat: pcm, targetLanguage: 'fr', model: new Experimental_MockSpeechTranslationModelV4({
      async doStream({ audio }) {
        const reader = audio.getReader();
        try { await reader.cancel(providerReason); } finally { reader.releaseLock(); }
        return events({ type: 'finish', sourceText: 'heard', outputText: 'oui' });
      },
    }) });
    for (const abortDuringReturn of [false, true]) {
      const app = new AbortController(), reasons = [];
      const source = {
        [Symbol.asyncIterator]() { return this; },
        next() { assert.fail('The provider never requested audio'); },
        async return(reason) {
          reasons.push(reason);
          if (abortDuringReturn) app.abort(appReason);
          return { done: true };
        },
      };
      const call = translate.run({ audio: source, abortSignal: app.signal });
      if (abortDuringReturn) await assert.rejects(call, error => error === appReason);
      else assert.equal((await call).translationText, 'oui');
      assert.deepEqual(reasons, [providerReason]);
    }
  });

  it('owns a raw Web producer through successful cleanup, even when the SDK retains a reader', async () => {
    for (const pulls of [0, 1]) {
      let cancels = 0, heldReader;
      const closing = Promise.withResolvers(), release = Promise.withResolvers();
      const source = new ReadableStream({
        pull(c) { c.enqueue(Uint8Array.of(7)); },
        async cancel() { cancels++; closing.resolve(); await release.promise; throw Error('cleanup failed'); },
      }, { highWaterMark: 0 });
      const native = transcript(async audio => {
        heldReader = audio.getReader();
        if (pulls) await heldReader.read();
      });
      let settled = false;
      const call = Transcriber({ model: native, inputAudioFormat: pcm })(source).then(r => { settled = true; return r.text; });
      await closing.promise; await nextTurn(); assert.equal(settled, false);
      release.resolve(); assert.equal(await call, 'heard'); assert.equal(cancels, 1);
      assert.equal(source.locked, false); heldReader.releaseLock();
    }
  });

  it('awaits Node destruction with suppressed close events and preserves success on destruction errors', async () => {
    for (const count of [0, 1]) for (const failure of [null, Error('close failed')]) {
      const closing = Promise.withResolvers(), finishClose = Promise.withResolvers();
      let destroys = 0;
      const source = new Readable({ emitClose: false,
        read() { if (!this.readableLength) this.push(Buffer.from([1, 0])); },
        destroy(_, done) { destroys++; closing.resolve(); finishClose.promise.then(() => done(failure)); } });
      const model = transcript(async audio => {
        if (count) { const reader = audio.getReader(); await reader.read(); reader.releaseLock(); }
      });
      const result = Transcriber({ model, inputAudioFormat: pcm })(source);
      await closing.promise; assert.equal(source.closed, false); finishClose.resolve();
      assert.equal((await result).text, 'heard'); assert.equal(source.closed, true);
      assert.equal(destroys, 1); assert.equal(source.listenerCount('error'), 0);
    }
  });

  it('delivers Node EOF to the provider while original destruction is pending', async () => {
    const eof = Promise.withResolvers(), release = Promise.withResolvers();
    const source = new Readable({ emitClose: false,
      read() { this.push(Buffer.from([1, 0])); this.push(null); },
      destroy(_, done) { release.promise.then(() => done(Error('cleanup failed'))); } });
    const model = transcript(async audio => { await new Response(audio).arrayBuffer(); eof.resolve(); });
    let settled = false;
    const result = Transcriber({ model, inputAudioFormat: pcm })(source).finally(() => { settled = true; });
    try { await eof.promise; await nextTurn(); assert.equal(settled, false); }
    finally { release.resolve(); }
    assert.equal((await result).text, 'heard');
    assert.equal(source.closed, true);
    assert.equal(source.listenerCount('error'), 0);
  });

  it('observes a Node device error after handoff and before the first read', async () => {
    const accepted = Promise.withResolvers(), resume = Promise.withResolvers();
    const failure = Error('device disconnected');
    const source = new Readable({ read() { assert.fail('provider has not requested input'); } });
    const model = transcript(async audio => { accepted.resolve(); await resume.promise; await drain(audio); });
    const call = Transcriber({ model, inputAudioFormat: pcm })(source);
    await accepted.promise; source.destroy(failure); await nextTurn(); resume.resolve();
    await assert.rejects(call, e => e === failure);
    await nextTurn(); assert.equal(source.listenerCount('error'), 0);
  });

  it('leaves unaccepted loaded input retryable on a model capability error', async () => {
    let pulled = 0;
    const source = new ReadableStream({ pull(c) { pulled++; c.enqueue(Uint8Array.of(1, 0)); c.close(); } }, { highWaterMark: 0 });
    await assert.rejects(Transcriber.loadsAudio({ model: new MockTranscriptionModelV4(), inputAudioFormat: pcm })(source), /streaming transcription/);
    assert.equal(pulled, 0); assert.equal(source.locked, false);
    assert.equal((await Transcriber({ model: transcript(drain), inputAudioFormat: pcm })(source)).text, 'heard');
  });

  it('rejects reuse of the prepared stream exposed to a custom model', async () => {
    let captured;
    const take = Transcriber({ model: transcript(audio => { captured = audio; }), inputAudioFormat: pcm });
    await take(Uint8Array.of(1, 0));
    await assert.rejects(take(captured), /handed off/);
  });

  it('checks selected file representations and observed recording rates before dispatch', async () => {
    let calls = 0;
    const model = transcript(async audio => { calls++; assert.deepEqual([...Buffer.concat(await Array.fromAsync(audio))], [1, 2]); });
    const raw = Transcriber({ model, inputAudioFormat: pcm });
    await raw({ mediaType: pcm.type, uint8Array: undefined, base64: 'AQI=' });
    for (const type of ['audio/pcma', 'audio/pcmu']) {
      const file = { mediaType: type, audioFormat: { type, rate: 8000 }, base64: 'AQI=' };
      await raw.run({ audio: file, inputAudioFormat: file.audioFormat });
      await assert.rejects(raw.run({ audio: file, inputAudioFormat: { type, rate: 16000 } }), ValidationError);
      await assert.rejects(raw.run({ audio: { ...file, mediaType: type + ';rate=16000' }, inputAudioFormat: file.audioFormat }), ValidationError);
    }
    const labelled = { mediaType: pcm.type, audioFormat: { type: 'audio/pcm;rate=8000' }, base64: 'AQI=' };
    await assert.rejects(raw.run({ audio: labelled }), /requires sourceFormat with sampleRate, channels and encoding/);
    await raw.run({ audio: labelled, inputAudioFormat: { type: pcm.type, rate: 8000 } });
    await assert.rejects(raw.run({ audio: { mediaType: pcm.type, base64: 123 } }), ValidationError);
    assert.equal(calls, 4);
  });

  it('forwards the selected raw rate and bytes while keeping an unlabelled call on the adapter default', async () => {
    for (const type of ['audio/pcm', 'audio/pcma', 'audio/pcmu']) {
      const rates = [];
      const model = new MockTranscriptionModelV4({ doStream: async ({ audio, inputAudioFormat }) => {
        rates.push(inputAudioFormat.rate);
        assert.deepEqual([...Buffer.concat(await Array.fromAsync(audio))], [1, 2]);
        return events(finish);
      } });
      const raw = Transcriber({ model, inputAudioFormat: Object.freeze({ type }) });
      for (const file of [{ mediaType: type, audioFormat: { type, rate: 24000 } },
        { mediaType: type + ';rate=12000' }, { mediaType: type, audioFormat: { type: type + ';rate=8000' } }]) {
        await raw.run({ audio: { ...file, base64: 'AQI=' } });
      }
      await raw(Uint8Array.of(1, 2));
      assert.deepEqual(rates, [24000, 12000, 8000, undefined]);
      if (type === 'audio/pcm') {
        await raw.run({ audio: { mediaType: type, audioFormat: { type, rate: 24000 }, base64: 'AQI=' },
          sourceFormat: { sampleRate: 24000, channels: 1, encoding: 'pcm_s16le' } });
        assert.equal(rates.at(-1), 24000);
      }
    }
  });

  it('rejects unsupported transcript streaming before reading a selected recording', async () => {
    const noFileStream = new MockTranscriptionModelV4();
    const audio = { mediaType: 'audio/ogg', get base64() { assert.fail('read a rejected recording'); } };
    for (const file of [audio, Object.create(audio, { uint8Array: { get() { assert.fail('read rejected bytes'); } } })]) {
      await assert.rejects(Transcriber.asStream({ model: noFileStream }).run({ audio: file }), /native recording upload support/);
    }
  });

  it('bounds large binary Node reads, yields to timers and rejects disturbed, flowing and text producers', async () => {
    const bytes = Buffer.alloc(16 * 1024 * 1024, 0x7b);
    for (const objectMode of [false, true]) {
      const source = new Readable({ objectMode, read() { this.push(bytes); this.push(null); } });
      let total = 0, ticks = 0;
      const timer = setInterval(() => ticks++, 0);
      try {
        await Transcriber({ inputAudioFormat: pcm, model: transcript(async stream => {
          for await (const part of stream) {
            assert.ok(part.length <= 65536);
            assert.deepEqual(Buffer.from(part.buffer, part.byteOffset, part.length), bytes.subarray(total, total + part.length));
            total += part.length;
          }
        }) })(source);
      } finally { clearInterval(timer); }
      assert.equal(total, bytes.length); assert.ok(ticks > 0);
    }
    const run = Transcriber({ inputAudioFormat: pcm, model: transcript(drain) });
    const buffered = new Readable({ read() {} }); buffered.push(Buffer.of(1, 2)); buffered.push(null);
    await run(buffered);
    const partial = new Readable({ read() {} }); partial.push(Buffer.of(1, 2)); partial.read(1);
    const flowing = new Readable({ read() {} }); flowing.resume();
    const destroyed = Readable.from([]); destroyed.destroy();
    const encoded = Readable.from([Buffer.of(1)]).setEncoding('utf8');
    for (const source of [partial, flowing, destroyed, encoded, buffered]) {
      try { await assert.rejects(run(source), ValidationError); } finally { source.destroy(); }
    }
    await assert.rejects(run(Readable.from(['YQ=='])), /Uint8Array/);
  });

  for (const family of ['transcribe', 'translate']) for (const lateFailure of [false, true]) {
    it(`${family} abort settles before an uncooperative provider's late ${lateFailure ? 'failure' : 'success'}`, async () => {
      for (const kind of ['iterator', 'web', 'bytes']) {
        const entered = Promise.withResolvers(), release = Promise.withResolvers();
        let calls = 0;
        const wait = async audio => {
          calls++;
          const reader = audio.getReader();
          const pending = reader.read().catch(() => {});
          try { entered.resolve(); await release.promise; if (lateFailure) throw Error('late failure'); }
          finally { await pending; reader.releaseLock(); }
        };
        const component = family === 'transcribe' ? Transcriber({ model: transcript(wait), inputAudioFormat: pcm })
          : Translator({ inputAudioFormat: pcm, targetLanguage: 'fr', model: new Experimental_MockSpeechTranslationModelV4({
            doStream: async ({ audio }) => { await wait(audio); return events({ type: 'finish', sourceText: 'read', outputText: 'lu' }); },
          }) });
        const frame = new Uint8Array(4);
        const delayed = async function* () { await release.promise; yield frame; };
        const source = kind === 'iterator' ? delayed() : kind === 'web' ? ReadableStream.from(delayed()) : frame;
        const abort = new AbortController(), reason = Error('stop');
        const call = component.run({ audio: source, abortSignal: abort.signal });
        try {
          await entered.promise; abort.abort(reason);
          await assert.rejects(call, error => error === reason);
          assert.equal((await Transcriber({ model: transcript(drain), inputAudioFormat: pcm })(frame)).text, 'heard');
        } finally { release.resolve(); }
        await nextTurn(); assert.equal(calls, 1);
      }
    });
  }

  for (const family of ['transcribe', 'translate']) for (const lateFailure of [false, true]) {
    it(`${family} reports the provider error before cooperative cleanup ${lateFailure ? 'rejects' : 'finishes'}`, async () => {
      const held = Promise.withResolvers(), started = Promise.withResolvers(), closed = Promise.withResolvers();
      let returns = 0;
      const source = (async function* () {
        try { started.resolve(); yield await held.promise; }
        finally { returns++; closed.resolve(); if (lateFailure) throw Error('late cleanup error'); }
      })();
      const failure = Error('provider failure'), abort = new AbortController();
      const fail = async audio => {
        const reader = audio.getReader();
        void reader.read().catch(() => {}).finally(() => reader.releaseLock());
        await started.promise; throw failure;
      };
      const settings = { inputAudioFormat: pcm, sourceFormat: stereo };
      const component = family === 'transcribe' ? Transcriber({ ...settings, model: transcript(fail) })
        : Translator({ ...settings, targetLanguage: 'fr', model: new Experimental_MockSpeechTranslationModelV4({ doStream: ({ audio }) => fail(audio) }) });
      const call = component.run({ audio: source, abortSignal: abort.signal });
      try {
        await assert.rejects(call, error => error === failure); abort.abort();
        await assert.rejects(component(source), /handed off/); assert.equal(returns, 0);
      } finally { held.resolve(new Uint8Array(16)); }
      await closed.promise; await nextTurn(); assert.equal(returns, 1);
    });
  }

  it('checks raw capability before opening selected speech bytes, including registered models', async () => {
    const previous = globalThis.AI_SDK_DEFAULT_PROVIDER;
    try {
      for (const factory of [Transcriber, Transcriber.asStream]) for (const registered of [false, true]) for (const generated of [false, true]) {
        let reads = 0;
        const bytes = Uint8Array.of(1, 0);
        const file = { mediaType: 'audio/pcm', audioFormat: pcm, get base64() { reads++; return Buffer.from(bytes).toString('base64'); } };
        if (generated) Object.defineProperty(file, 'uint8Array', { get() { reads++; return bytes; } });
        const fileOnly = { specificationVersion: 'v4', provider: 'fixture', modelId: 'file-only' };
        const seen = [];
        const capable = transcript(async stream => { seen.push(Buffer.concat(await Array.fromAsync(stream))); });
        for (const model of [fileOnly, capable]) {
          globalThis.AI_SDK_DEFAULT_PROVIDER = { specificationVersion: 'v4', transcriptionModel: () => model };
          const receiver = factory({ model: registered ? 'fixture/transcribe' : model, inputAudioFormat: pcm });
          if (model === fileOnly) {
            await assert.rejects(receiver(file), /does not support streaming transcription/);
            assert.equal(reads, 0);
          } else {
            const result = await receiver(file);
            await result.text;
            assert.deepEqual(seen, [Buffer.from(bytes)]);
            assert.equal(reads, 1);
          }
        }
      }
    } finally { if (previous === undefined) delete globalThis.AI_SDK_DEFAULT_PROVIDER; else globalThis.AI_SDK_DEFAULT_PROVIDER = previous; }
  });
  it('reports null PCM layouts at the construction or invocation boundary', async () => {
    const model = transcript(async () => {});
    assert.throws(() => Transcriber.loadsAudio({ model, inputAudioFormat: pcm, sourceFormat: null }), ConfigError);
    const receive = Transcriber.loadsAudio({ model, inputAudioFormat: pcm });
    await assert.rejects(receive.run({ audio: new Int16Array([1]), sourceFormat: null }), ValidationError);
  });
  it('uses observed speech format for passthrough and requires complete layout for PCM conversion', async () => {
    const bytes = Uint8Array.of(1, 0, 2, 0, 3, 0, 4, 0);
    const file = { mediaType: 'audio/pcm', base64: Buffer.from(bytes).toString('base64'), audioFormat: pcm };
    const seen = [];
    const native = transcript(async stream => { seen.push(Buffer.concat(await Array.fromAsync(stream))); });
    const raw = Transcriber({ model: native, inputAudioFormat: pcm });
    await raw(file);
    await raw.run({ audio: file });
    assert.deepEqual(seen, [Buffer.from(bytes), Buffer.from(bytes)]);
    await assert.rejects(raw.run({ audio: { ...file, mediaType: 'audio/mp3' } }), ValidationError);
    await assert.rejects(raw.run({ audio: file, sourceFormat: stereo }), ValidationError);
    const compressed = { mediaType: 'audio/ogg', base64: 'AA==', audioFormat: { type: 'audio/ogg;codecs=opus' } };
    await assert.rejects(raw.run({ audio: compressed, inputAudioFormat: { type: 'audio/ogg;codecs=vorbis' } }), /codecs conflict/);
    const wrongLabel = new DefaultGeneratedFile({ mediaType: 'audio/flac', data: Buffer.from('RIFF1234WAVEfmt ') });
    await assert.rejects(raw.run({ audio: wrongLabel }), /MIME conflicts with its recording/);
    const loaded = Transcriber.loadsAudio({ model: native, inputAudioFormat: pcm });
    const slow = { type: 'audio/pcm', rate: 12000 }, layout = { ...stereo, sampleRate: pcm.rate, channels: 1 };
    for (const mediaSettings of [undefined, {}]) {
      await assert.rejects(loaded.run({ audio: file, mediaSettings }), /sourceFormat/);
    }
    await assert.rejects(loaded.run({ audio: file, sourceFormat: layout, maxPreparedAudioBytes: 1 }), /maxPreparedAudioBytes/);
    await assert.rejects(raw.run({ audio: file, inputAudioFormat: slow }), /requires sourceFormat with sampleRate, channels and encoding/);
    await raw.run({ audio: file, inputAudioFormat: slow, sourceFormat: layout }); assert.equal(seen.at(-1).length, 4);
    const upload = Transcriber({ model: new MockTranscriptionModelV4({ doGenerate: async ({ mediaType }) => {
      assert.equal(mediaType, 'audio/wav'); return { text: 'file', segments: [], warnings: [] };
    } }) });
    await assert.rejects(upload.run({ audio: file }), /sourceFormat/);
    assert.equal((await upload.run({ audio: file, sourceFormat: layout })).text, 'file');
    await raw.run({ audio: { ...file, mediaType: 'application/octet-stream' } });
    assert.deepEqual(seen.at(-1), Buffer.from(bytes));
    const count = seen.length;
    for (const audioFormat of [null, { type: 7 }, { ...pcm, rate: 0 }, { ...pcm, rate: 1.5 }]) {
      await assert.rejects(raw.run({ audio: { ...file, audioFormat } }), /observed audioFormat/);
    }
    await assert.rejects(raw.run({ audio: { ...file, mediaType: 7 } }), /requires a mediaType/);
    await assert.rejects(raw.run({ audio: { ...file, uint8Array: bytes.subarray(1) }, sourceFormat: layout }), /incomplete audio frame/);
    assert.equal(seen.length, count);
  });

  it('hands a real serialized speech-tool file to both ordinary audio receivers', async () => {
    const bytes = Uint8Array.of(1, 0, 2, 0), seen = [];
    const voice = new Experimental_MockStreamingSpeechModelV4({ doStream: async () =>
      events({ type: 'audio', audio: bytes, audioFormat: pcm }, { type: 'finish' }) });
    const speak = SpeechGenerator.asTool({ model: voice, text: 'hello', outputFormat: pcm });
    const file = await speak.execute({}, { toolCallId: 'speak', messages: [] });
    const read = async audio => { seen.push(Buffer.concat(await Array.fromAsync(audio))); };
    const translation = new Experimental_MockSpeechTranslationModelV4({ doStream: async ({ audio }) => {
      await read(audio); return events({ type: 'finish', sourceText: 'hello', outputText: 'salut' });
    } });
    for (const receiver of [Transcriber({ model: transcript(read), inputAudioFormat: pcm }),
      Translator({ model: translation, targetLanguage: 'fr', inputAudioFormat: pcm })]) {
      await receiver(file);
      await receiver.run({ audio: file });
    }
    assert.deepEqual(seen, Array(4).fill(Buffer.from(bytes)));
  });
  it('feeds a completed speech result into transcription and translation', async () => {
    const samples = Uint8Array.of(1, 0, 2, 0);
    const voice = new Experimental_MockStreamingSpeechModelV4({ doStream: async () =>
      events({ type: 'audio', audio: samples, audioFormat: pcm }, { type: 'finish' }) });
    const speech = await SpeechGenerator({ model: voice, text: 'hello', outputFormat: pcm })();
    const check = async audio => assert.deepEqual(Buffer.concat(await Array.fromAsync(audio)), Buffer.from(samples));
    const transcriptResult = await Transcriber({ model: transcript(check) }).run({ audio: speech.audio, inputAudioFormat: speech.audioFormat });
    assert.equal(transcriptResult.text, 'heard');
    const model = new Experimental_MockSpeechTranslationModelV4({ doStream: async ({ audio }) => {
      await check(audio); return events({ type: 'finish', sourceText: 'hello', outputText: 'salut' });
    } });
    const translation = await Translator({ model, targetLanguage: 'fr', inputAudioFormat: speech.audioFormat }).run({ audio: speech.audio });
    assert.equal(translation.translationText, 'salut');
  });

  it('preserves an untouched streamed speech source and selects positional text on a configured tool', async () => {
    const seen = [];
    const model = new Experimental_MockStreamingSpeechModelV4({ doStream: async ({ text }) => {
      seen.push((await Array.fromAsync(text)).map(part => part.text).join(''));
      return events({ type: 'audio', audio: Uint8Array.of(1, 0), audioFormat: pcm }, { type: 'finish' });
    } });
    for (const factory of [SpeechGenerator, SpeechGenerator.asStream, SpeechGenerator.asTool]) for (const source of [
      Readable.from(['selected']), (async function* () { yield 'selected'; })(), (function* () { yield 'selected'; })(),
    ]) {
      const bad = factory({ model: { specificationVersion: 'v4', modelId: 'no-stream', provider: 'local' }, text: 'configured' });
      await assert.rejects(bad(source), /support|stream/i);
      const say = factory({ text: 'configured', model });
      const result = await say(source);
      if (factory === SpeechGenerator.asStream) await Array.fromAsync(result.fullStream);
      await assert.rejects(say.run({ text: source }), /handed off/);
    }
    for (const text of [['repeat'], { *[Symbol.iterator]() { yield 'repeat'; } }]) {
      const speak = SpeechGenerator({ model });
      await speak(text);
      await speak(text);
    }
    const prepared = SpeechGenerator.withFunction({ model, text: ({ message }) => [message] });
    await prepared({ message: 'context', *[Symbol.iterator]() { yield 'unused'; } });
    const exhausted = Readable.from(['used']);
    await Array.fromAsync(exhausted);
    await assert.rejects(SpeechGenerator({ model }).run({ text: exhausted }), ValidationError);
    assert.deepEqual(seen, [...Array(9).fill('selected'), ...Array(4).fill('repeat'), 'context']);
  });
});

describe('Cancellation before media handoff', () => {
  const textModel = () => new MockLanguageModelV4({ doGenerate: modelFor(undefined).doGenerate });
  for (const route of ['attachment', 'image', 'mask', 'audio', 'audio prefix']) {
    it(`settles a held ${route} read on abort and ignores its late outcome`, async () => {
      for (const reject of [false, true]) {
        const held = Promise.withResolvers(), started = Promise.withResolvers();
        let reads = 0, dispatches = 0;
        const blob = new Blob([first], { type: mediaType });
        blob.arrayBuffer = () => { reads++; started.resolve(); return held.promise; };
        blob.slice = () => blob;
        const abort = new AbortController(), reason = Error('stop reading');
        const options = { abortSignal: abort.signal };
        const model = textModel();
        const agent = LLMAgent({ model, prepareCall(request) { dispatches++; return request; } });
        const edit = ImageGenerator({ model: new MockImageModelV4({ doGenerate: () => { dispatches++; throw Error('unexpected dispatch'); } }) });
        const transcribe = Transcriber({ model: new MockTranscriptionModelV4({ doGenerate: async () => { dispatches++; return { text: 'ok', segments: [], warnings: [] }; } }) });
        const call = () => route === 'attachment' ? agent.generate({ ...options, messages: user(tagged(blob)) })
          : route === 'image' ? edit.run({ ...options, images: [blob] }) : route === 'mask' ? edit.run({ ...options, images: [first], mask: blob })
          : transcribe.run({ ...options, audio: blob, ...(route === 'audio prefix' ? { inputAudioFormat: pcm } : {}) });
        const pending = call();
        try {
          await started.promise; abort.abort(reason);
          await assert.rejects(pending, error => error === reason);
          await assert.rejects(call(), error => error === reason);
          assert.equal(reads, 1); assert.equal(dispatches, 0);
          assert.equal((await LLMAgent({ model })('independent')).text, 'done');
        } finally { if (reject) held.reject(Error('late read')); else held.resolve(new ArrayBuffer(8)); }
        await nextTurn(); assert.equal(dispatches, 0);
      }
    });
  }

  it('settles finite file transcription even when the provider ignores abort', async () => {
    const held = Promise.withResolvers(), started = Promise.withResolvers();
    const abort = new AbortController(), reason = Error('stop file');
    const call = Transcriber({ model: new MockTranscriptionModelV4({ doGenerate: async () => {
      started.resolve(); return held.promise;
    } }) }).run({ audio: first, abortSignal: abort.signal });
    try { await started.promise; abort.abort(reason); await assert.rejects(call, error => error === reason); }
    finally { held.reject(Error('late provider error')); }
    await nextTurn();
  });
});

describe('Tools without declared arguments', () => {
  const options = { toolCallId: 'test', messages: [], context: undefined };
  it('selects the schema after inheritance and keeps configured context private', async () => {
    const parent = CasaiFunction.asTool({ inputSchema: z.object({ x: z.string().transform(s => s.length) }), execute: ({ x }) => x });
    const inherited = CasaiFunction({}, parent);
    const cleared = CasaiFunction({ inputSchema: undefined, context: { key: 7 }, execute: ({ key }) => key }, parent);
    const restored = CasaiFunction({ inputSchema: z.object({ x: z.number().default(3) }), execute: ({ x }) => x }, cleared);
    assert.equal(await inherited({ x: 'two' }), 3); assert.equal(await restored(), 3);
    assert.equal(await cleared(), 7); assert.equal(await cleared.execute({}, options), 7);
    assert.equal(cleared.config.inputSchema, undefined); assert.equal(parent.config.inputSchema, inherited.config.inputSchema);
    await assert.rejects(cleared({ x: 'no' }), /Undeclared/);
    const injected = CasaiFunction({ tools: { cleared }, execute: ({ cleared }) => cleared() });
    assert.equal(await injected(), 7);
    for (const component of [Template.asTool({ template: 'ready' }), Script.asTool({ script: 'return "ready"' }),
      CasaiFunction.asTool({ execute: () => 'ready' })]) {
      const { jsonSchema, validate } = asSchema(component.inputSchema);
      assert.deepEqual((await jsonSchema).properties, {});
      assert.equal((await jsonSchema).additionalProperties, false);
      assert.equal((await validate({ unexpected: true })).success, false);
      assert.equal(await component.execute({}, options), 'ready');
    }
    const model = { specificationVersion: 'v4', provider: 'fixture', modelId: 'private input' };
    for (const [factory, settings] of [[LLMAgent, { prompt: 'hello' }], [Decision, { state: 'ready', questions: {} }],
      [Reranker, { query: 'find', documents: ['label'] }],
      [ImageGenerator, { images: [first] }], [SpeechGenerator, { text: 'hello' }], [Transcriber, { audio: first }],
      [Translator, { audio: first, inputAudioFormat: pcm, targetLanguage: 'fr' }]]) {
      const component = factory.asTool({ model, ...settings });
      const schema = asSchema(component.inputSchema);
      assert.equal(component.config.inputSchema, undefined);
      assert.equal((await schema.validate({})).success, true);
      assert.equal((await schema.validate({ extra: 1 })).success, false);
      await assert.rejects(component.run({ context: { extra: 1 } }), ValidationError);
    }
  });
});
