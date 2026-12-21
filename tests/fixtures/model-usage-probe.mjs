// Offline probe for docs/model-usage-and-limits-review.md. Use a fresh Node process
// for each SDK version because registerTelemetry installs a global integration.
// node tests/fixtures/model-usage-probe.mjs [directory with an alternate node_modules]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const prefix = resolve(process.argv[2] ?? '.');
const requireFrom = createRequire(resolve(prefix, 'package.json'));
const version = name => requireFrom(name + '/package.json').version;
const packages = ['ai', '@ai-sdk/openai', '@ai-sdk/anthropic', '@ai-sdk/google',
  '@ai-sdk/elevenlabs', '@ai-sdk/gateway', '@ai-sdk/provider-utils', 'zod'];
for (const name of packages) {
  // A missing alternate install could otherwise silently resolve Casai's own dependencies.
  if (process.argv[2]) {
    const path = relative(prefix, requireFrom.resolve(name));
    assert.ok(!isAbsolute(path) && !path.startsWith('..' + sep), name + ' resolved outside the comparison directory');
  }
  console.log(name, version(name));
}
const load = name => import(pathToFileURL(requireFrom.resolve(name)).href);
const ai = await load('ai');
const { MockEmbeddingModelV4, MockLanguageModelV4 } = await load('ai/test');
const { createOpenAI } = await load('@ai-sdk/openai');
const { createAnthropic } = await load('@ai-sdk/anthropic');
const { createGoogleGenerativeAI } = await load('@ai-sdk/google');
const { createElevenLabs } = await load('@ai-sdk/elevenlabs');
const { createGateway } = await load('@ai-sdk/gateway');

const chat = settings => createOpenAI(settings).chat('gpt-4o-mini');
const shared = { id: 'chat-1', model: 'gpt-4o-mini', created: 1 };
const tokens = {
  prompt_tokens: 5, completion_tokens: 3, total_tokens: 8,
  prompt_tokens_details: { cached_tokens: 2 }, completion_tokens_details: { reasoning_tokens: 1 },
};
const answer = { role: 'assistant', content: 'yes' };
const chunk = { ...shared, choices: [{ index: 0, delta: answer, finish_reason: 'stop' }] };
const receipt = { ...shared, choices: [], usage: tokens };

function eventStream(head, tail = [], wait) {
  const frame = data => new TextEncoder().encode('data: ' + JSON.stringify(data) + '\n\n');
  return new Response(new ReadableStream({
    async start(controller) {
      for (const part of head) controller.enqueue(frame(part));
      await wait;
      for (const part of tail) controller.enqueue(frame(part));
      controller.close();
    },
  }), { headers: { 'content-type': 'text/event-stream' } });
}

// One SDK step. Count the attempts, including the one that returned HTTP 429.
const counts = { fetch: 0, middleware: 0, start: 0, end: 0, telemetry: 0 };
const model = ai.wrapLanguageModel({
  model: chat({
    apiKey: 'fixture',
    fetch: async () => {
      if (++counts.fetch === 1) {
        return Response.json(
          { error: { type: 'rate_limit_error', message: 'retry', code: 'rate_limit_exceeded' } },
          { status: 429, headers: { 'retry-after-ms': '1' } },
        );
      }
      return Response.json({ ...shared, usage: tokens, choices: [{ index: 0, message: answer, finish_reason: 'stop' }] });
    },
  }),
  middleware: {
    specificationVersion: 'v4',
    wrapGenerate({ doGenerate }) {
      counts.middleware++;
      return doGenerate();
    },
  },
});
ai.registerTelemetry({
  executeLanguageModelCall({ execute }) {
    counts.telemetry++;
    return execute();
  },
});
const options = { prompt: 'Hello', maxRetries: 1 };
const result = await ai.generateText({
  ...options, model,
  onLanguageModelCallStart() {
    counts.start++;
    throw new Error('Can a callback block dispatch?');
  },
  onLanguageModelCallEnd() { counts.end++; },
});
assert.equal(result.text, 'yes');
assert.equal(result.steps.length, 1);
assert.deepEqual(counts, { fetch: 2, middleware: 2, start: 1, end: 1, telemetry: 2 });
assert.equal(result.usage.totalTokens, 8);
assert.equal(result.usage.inputTokenDetails.cacheReadTokens, 2);
assert.equal(result.usage.outputTokenDetails.reasoningTokens, 1);
console.log('429 then success', counts, 'steps', result.steps.length);
for (const telemetry of [{ isEnabled: false }, { integrations: [] }]) {
  await ai.generateText({ ...options, model, telemetry });
}
assert.equal(counts.telemetry, 2);

// For one fixed prompt, the first lookup does two calls. The second is a cache hit.
let cached;
const inner = ai.wrapLanguageModel({
  model,
  middleware: {
    specificationVersion: 'v4',
    async wrapGenerate({ doGenerate }) {
      if (cached) return cached;
      await doGenerate();
      cached = await doGenerate();
      return cached;
    },
  },
});
const before = counts.fetch;
let admissions = 0;
const outer = ai.wrapLanguageModel({
  model: inner,
  middleware: {
    specificationVersion: 'v4',
    wrapGenerate({ doGenerate }) {
      admissions++;
      return doGenerate();
    },
  },
});
const hidden = await ai.generateText({ ...options, model: outer, maxRetries: 0 });
assert.equal(admissions, 1);
assert.equal(counts.fetch - before, 2);
assert.equal(hidden.usage.totalTokens, 8);
console.log('Nested model', { admissions, fetches: counts.fetch - before, visibleTokens: hidden.usage.totalTokens });
const after = counts.fetch;
const hit = await ai.generateText({ ...options, model: outer, maxRetries: 0 });
assert.equal(admissions, 2);
assert.equal(counts.fetch, after);
assert.equal(hit.usage.totalTokens, 8);
console.log('Cached result', { admissions, newFetches: counts.fetch - after, visibleTokens: hit.usage.totalTokens });

// A completed step can lack usage. The aggregate alone cannot reveal it.
const twoSteps = chat({
  apiKey: 'fixture',
  fetch: async (_url, init) => {
    const first = JSON.parse(init.body).messages.at(-1).role !== 'tool';
    const lookup = { id: 'one', type: 'function', function: { name: 'lookup', arguments: '{}' } };
    const message = first ? { role: 'assistant', content: null, tool_calls: [lookup] } : answer;
    return Response.json({
      ...shared, id: first ? 'first' : 'second', usage: first ? undefined : tokens,
      choices: [{ index: 0, message, finish_reason: first ? 'tool_calls' : 'stop' }],
    });
  },
});
const multi = await ai.generateText({
  ...options, model: twoSteps, stopWhen: ai.isStepCount(2),
  tools: { lookup: ai.tool({ inputSchema: ai.jsonSchema({ type: 'object', properties: {} }), execute: () => 'ok' }) },
});
const totals = multi.steps.map(step => step.usage.totalTokens);
assert.deepEqual(totals, [undefined, 8]);
assert.equal(multi.usage.totalTokens, 8);
console.log('Steps', totals, 'aggregate', multi.usage.totalTokens);

// Test only text across an in-process JSON boundary. The server sees the SDK's
// normalized finish part before forwarding it. Hold usage until the client reads text.
const variants = [
  ['OpenAI', chat, [chunk], [receipt]],
  ['OpenAI without usage', chat, [chunk], []],
  ['Anthropic', settings => createAnthropic(settings)('claude-sonnet-4-5'), [
    { type: 'message_start', message: {
      id: 'a', model: 'claude-sonnet-4-5', type: 'message', role: 'assistant', content: [],
      usage: { input_tokens: 5, output_tokens: 1 },
    } },
    { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
    { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'yes' } },
  ], [
    { type: 'content_block_stop', index: 0 },
    { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 3 } },
    { type: 'message_stop' },
  ]],
  ['Google', settings => createGoogleGenerativeAI(settings)('gemini-2.5-flash'), [
    { candidates: [{ index: 0, content: { role: 'model', parts: [{ text: 'yes' }] } }] },
  ], [
    { candidates: [{ index: 0, finishReason: 'STOP' }],
      usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 3, totalTokenCount: 8 } },
  ]],
];
const jsonCopy = data => JSON.parse(JSON.stringify(data));
for (const [name, makeModel, head, tail] of variants) {
  const gate = Promise.withResolvers();
  const watchdog = setTimeout(() => gate.reject(new Error('No early text from ' + name)), 5000);
  let calls = 0;
  let usage;
  const server = makeModel({
    apiKey: 'fixture',
    fetch: async () => {
      calls++;
      return eventStream(head, tail, gate.promise);
    },
  });
  const client = {
    provider: 'fixture', specificationVersion: 'v4', modelId: 'writer', supportedUrls: {},
    async doStream({ prompt }) {
      const raw = await server.doStream({ prompt: jsonCopy(prompt) });
      const stream = raw.stream.pipeThrough(new TransformStream({
        transform(part, controller) {
          if (part.type === 'finish') usage = part.usage;
          controller.enqueue(jsonCopy(part));
        },
      }));
      return { stream };
    },
  };
  const stream = ai.streamText({ ...options, model: client, maxRetries: 0 });
  let text = '';
  for await (const delta of stream.textStream) {
    assert.equal(usage, undefined);
    text += delta;
    gate.resolve();
  }
  clearTimeout(watchdog);
  assert.equal(text, 'yes');
  assert.equal(calls, 1);
  assert.equal(await stream.finishReason, 'stop');
  assert.deepEqual([usage.inputTokens.total, usage.outputTokens.total], tail.length ? [5, 3] : [undefined, undefined]);
  const reported = await stream.usage;
  assert.equal(reported.totalTokens, tail.length ? 8 : undefined);
  const counter = ai.tokenUsage?.();
  if (counter) {
    counter.record(reported);
    counter.record(reported);
    assert.equal(counter.totals.totalTokens, tail.length ? 16 : 0);
  }
  console.log(name, 'early text, then', reported.totalTokens ?? 'unknown',
    counter ? 'recorded twice ' + counter.totals.totalTokens : 'tokenUsage unavailable');
}

// A provider error inside an established stream can also cause a new attempt.
const error = new ai.APICallError({
  message: 'retry before first token', url: 'https://example.invalid/', requestBodyValues: {},
  isRetryable: true, statusCode: 503, responseHeaders: { 'retry-after-ms': '1' },
});
let attempts = 0;
const retryModel = new MockLanguageModelV4({
  doStream: async args => {
    if (++attempts > 1) return chat({ apiKey: 'fixture', fetch: async () => eventStream([chunk, receipt]) }).doStream(args);
    return { stream: ReadableStream.from([{ type: 'error', error }]) };
  },
});
let streamAdmissions = 0;
const wrappedStream = ai.wrapLanguageModel({
  model: retryModel,
  middleware: {
    specificationVersion: 'v4',
    wrapStream({ doStream }) {
      streamAdmissions++;
      return doStream();
    },
  },
});
const retry = ai.streamText({ ...options, model: wrappedStream, onError() {} });
const types = [];
for await (const part of retry.fullStream) types.push(part.type);
assert.equal(streamAdmissions, attempts);
const observed = [attempts, types.includes('error'), types.includes('text-delta')];
if (version('ai') === '7.0.183') assert.deepEqual(observed, [1, true, false]);
if (version('ai') === '7.1.15') assert.deepEqual(observed, [2, false, true]);
console.log('Stream error before output', { attempts, visibleError: observed[1], text: observed[2] });

// A named call can lose the response after admission. A 502 alone would
// invite a retry. Check the explicit override at both SDK retry boundaries.
for (const failure of ['setup', 'first part']) {
  let calls = 0;
  const unknown = new ai.APICallError({
    message: 'Provider outcome unknown', url: 'https://example.invalid/', requestBodyValues: {},
    statusCode: 502, isRetryable: false, responseHeaders: { 'retry-after-ms': '1' },
  });
  const model = new MockLanguageModelV4({
    doStream: async () => {
      calls++;
      if (failure === 'setup') throw unknown;
      return { stream: ReadableStream.from([{ type: 'error', error: unknown }]) };
    },
  });
  const result = ai.streamText({ ...options, model, onError() {} });
  const parts = await Array.fromAsync(result.fullStream);
  assert.equal(calls, 1);
  assert.ok(parts.some(part => part.type === 'error' && part.error === unknown));
  assert.ok(!parts.some(part => part.type === 'text-delta'));
}
console.log('Unknown outcome at setup or first part, one attempt each');

// Check units and which layer can see usage on non-text operations.
const embeddings = new MockEmbeddingModelV4({
  maxEmbeddingsPerCall: 1,
  doEmbed: ({ values }) => ({
    embeddings: [[1]], warnings: [], usage: values[0] === 'first' ? { tokens: 3 } : undefined,
  }),
});
const batch = await ai.embedMany({ model: embeddings, values: ['first', 'second'] });
assert.equal(embeddings.doEmbedCalls.length, 2);
assert.ok(Number.isNaN(batch.usage.tokens));
console.log('Embeddings', { calls: embeddings.doEmbedCalls.length, tokens: batch.usage.tokens });

const usageByOperation = new Map();
const telemetry = { integrations: [{ onEnd(e) { usageByOperation.set(e.operationId, e.usage); } }] };
const transcription = createOpenAI({
  apiKey: 'fixture',
  fetch: async () => Response.json({ text: 'Hello', usage: { type: 'duration', seconds: 7 } }),
});
const clip = await ai.transcribe({
  model: transcription.transcription('gpt-transcribe'), audio: Uint8Array.of(1, 2, 3), telemetry,
});
assert.equal(clip.durationInSeconds, 7);
assert.equal(clip.usage, undefined);
assert.deepEqual(usageByOperation.get('ai.transcribe'), { type: 'duration', seconds: 7 });
const eleven = createElevenLabs({
  apiKey: 'fixture',
  fetch: async () => new Response(Uint8Array.of(1, 2, 3), {
    headers: { 'content-type': 'audio/mpeg', 'character-cost': '4', 'request-id': 'speech-request' },
  }),
});
const speech = await ai.generateSpeech({ model: eleven.speech('eleven_multilingual_v2'), text: 'Hello', voice: 'mock', telemetry });
assert.equal(speech.usage, undefined);
assert.ok(usageByOperation.has('ai.generateSpeech'));
assert.equal(usageByOperation.get('ai.generateSpeech'), undefined);
assert.equal(speech.responses[0].headers['character-cost'], '4');
console.log('Transcription usage in telemetry, speech cost in response headers');

let filters;
const gateway = createGateway({
  apiKey: 'fixture',
  fetch: async url => {
    filters = new URL(url instanceof Request ? url.url : url).searchParams;
    return Response.json({ results: [] });
  },
});
await gateway.getSpendReport({
  startDate: '2026-12-01', endDate: '2026-12-20', userId: 'account', apiKeyId: 'self', api_key_id: 'self',
});
assert.equal(filters.get('user_id'), 'account');
assert.equal(filters.has('api_key_id'), false);
console.log('Gateway filters sent', filters.toString());

// The discovery result is narrower than the public REST pricing catalogue.
const catalog = createGateway({
  apiKey: 'fixture',
  fetch: async () => Response.json({ models: [{
    id: 'example/text', name: 'Fixture', modelType: 'language',
    specification: { specificationVersion: 'v4', provider: 'example', modelId: 'text' },
    pricing: { input: '1', output: '2', input_cache_read: '0.5', input_cache_write: '3', web_search: '4', audio_input_token_cost: '5' },
  }] }),
});
const prices = (await catalog.getAvailableModels()).models[0].pricing;
console.log('Gateway discovery pricing fields', Object.keys(prices));
assert.deepEqual(prices, { input: '1', output: '2', cachedInputTokens: '0.5', cacheCreationInputTokens: '3' });

// Reuse SDK parsers on trusted incoming events. A session snapshot, a turn and
// a transcription have different scopes even when the usage fields look alike.
function parseFor(model) {
  const parse = model.createServerEventParser?.() ?? (raw => model.parseServerEvent(raw));
  return raw => [parse(raw)].flat().find(event => event.usage);
}
const offline = { apiKey: 'fixture', fetch: async () => assert.fail('Unexpected network call') };
const openai = createOpenAI(offline);
const realtime = parseFor(openai.experimental_realtime('gpt-realtime', { api: 'realtime' }));
const reply = realtime({ type: 'response.done', response: {
  id: 'r', status: 'completed', usage: { input_tokens: 5, output_tokens: 3, input_token_details: { cached_tokens: 2 } },
} });
assert.equal(reply.responseId, 'r');
assert.deepEqual(reply.usage, { inputTokens: 5, outputTokens: 3, cachedInputTokens: 2 });
const transcript = realtime({
  type: 'conversation.item.input_audio_transcription.completed', item_id: 't',
  transcript: 'hello', usage: { type: 'duration', seconds: 7 },
});
assert.equal(transcript.usage.seconds, 7);
const live = parseFor(openai.experimental_realtime('gpt-live-1', { api: 'live' }));
const snapshot = live({ type: 'session.usage.updated', usage: { seconds: 5, active_seconds: 3, paused_seconds: 2 } });
assert.deepEqual(snapshot.usage, { seconds: 5 });
assert.equal(snapshot.raw.usage.active_seconds, 3);
const google = parseFor(createGoogleGenerativeAI(offline).experimental_realtime('gemini-live-1'));
const usageMetadata = { promptTokenCount: 5, responseTokenCount: 3, totalTokenCount: 8 };
const isolated = google({ usageMetadata });
const turn = google({ serverContent: { turnComplete: true }, usageMetadata });
assert.equal(isolated.type, 'custom');
assert.equal(isolated.responseId, undefined);
assert.equal(turn.type, 'response-done');
assert.deepEqual(turn.usage, isolated.usage);
console.log('Realtime parsers distinguished response, transcription, session and unassociated usage');

// Check the grant request itself. A client session setting may only be sent
// after connection, when it can no longer restrict what a credential grants.
let minted;
const issuer = {
  apiKey: 'fixture',
  fetch: async (_url, init) => {
    minted = JSON.parse(init.body);
    return Response.json({ name: 'auth_tokens/fixture', token: 'vcst_fixture', expiresAt: 2000000000 });
  },
};
await createGoogleGenerativeAI(issuer).experimental_realtime('gemini-live-1').doCreateClientSecret({
  expiresAfterSeconds: 30, sessionConfig: { instructions: 'hello' },
});
assert.equal(minted.uses, 0);
assert.equal(minted.bidiGenerateContentSetup.model, 'models/gemini-live-1');
assert.equal(Date.parse(minted.expireTime) - Date.parse(minted.newSessionExpireTime), 30 * 60 * 1000);
console.log('Google grant uses', minted.uses, 'token expires 30 minutes after the opening window');
await createGateway(issuer).experimental_realtime('openai/gpt-realtime').doCreateClientSecret({
  expiresAfterSeconds: 30,
  sessionConfig: { providerOptions: { gateway: { user: 'account', quotaEntityId: 'account' } } },
});
assert.deepEqual(minted, { model: 'openai/gpt-realtime', expiresIn: 30 });
console.log('Gateway grant fields', Object.keys(minted));

// The SDK already transports V4 calls. Exercise the public SDK frame
// helpers independently of Gateway credentials, headers and URL routing.
const utils = await load('@ai-sdk/provider-utils');
// Labels distinguish some trusted registrations. They cannot identify all
// media models. No request or connection is needed to inspect these fields.
const signature = model => [
  model.specificationVersion, model.provider, model.modelId, typeof model.doGenerate,
  typeof model.doStream, typeof model.doGenerateFromUrl, 'supportedUrls' in model,
];
for (const [factory, label] of [[createOpenAI, 'openai'], [createElevenLabs, 'elevenlabs']]) {
  const provider = factory({ apiKey: 'fixture' });
  assert.equal(provider.speech('example').provider, label + '.speech');
  assert.equal(provider.transcription('example').provider, label + '.transcription');
}
const gatewayModels = createGateway({ apiKey: 'fixture' });
const gatewaySpeech = signature(gatewayModels.speech('example/model'));
assert.deepEqual(gatewaySpeech, signature(gatewayModels.transcription('example/model')));
assert.equal(gatewaySpeech[1], 'gateway');
console.log('Gateway speech and transcription share the inspected V4 fields and methods.');

const gateCalls = [];
const remote = createGateway({
  apiKey: 'fixture', baseURL: 'https://example.invalid/v4/ai',
  fetch: async (url, init) => {
    const h = new Headers(init.headers);
    assert.equal(new URL(url).pathname, '/v4/ai/language-model');
    assert.equal(h.get('ai-language-model-specification-version'), '4');
    assert.equal(h.get('ai-language-model-id'), 'openai/gpt-4o-mini');
    const streaming = h.get('ai-language-model-streaming');
    gateCalls.push(streaming);
    const body = JSON.parse(init.body);
    assert.equal(body.prompt[0].content[0].text, 'hello');
    if (streaming === 'false') return Response.json({ content: [{ type: 'text', text: 'ok' }] });
    return eventStream([
      { type: 'response-metadata', timestamp: '2026-12-21T08:00:00.000Z' },
      { type: 'text-start', id: 'a' },
      { type: 'text-delta', id: 'a', delta: 'ok' },
      { type: 'text-end', id: 'a' },
    ]);
  },
}).languageModel('openai/gpt-4o-mini');
const call = { prompt: [{ role: 'user', content: [{ type: 'text', text: 'hello' }] }] };
assert.equal((await remote.doGenerate(call)).content[0].text, 'ok');
const streamed = await Array.fromAsync((await remote.doStream(call)).stream);
assert.deepEqual(gateCalls, ['false', 'true']);
assert.ok(streamed[0].timestamp instanceof Date);
assert.equal(streamed[2].delta, 'ok');
// Gateway passes through an incomplete stream. Casai must require a terminal event.
assert.equal(streamed.some(p => p.type === 'finish'), false);

// maxEventSize protects the incomplete-event buffer. A complete event in
// one chunk needs an independent limit before it reaches the JSON parser.
const { z } = await load('zod');
const schema = z.object({ type: z.literal('finish') }).strict();
const parseEvents = data => Array.fromAsync(utils.parseJsonEventStream({
  stream: new Response(data).body, schema, maxEventSize: 64,
}));
assert.equal((await parseEvents('data: {"type":"finish"}\n\n'))[0].success, true);
assert.equal((await parseEvents('data: {"type":"finish","unknown":1}\n\n'))[0].success, false);
assert.deepEqual(await parseEvents('data: [DONE]\n\n'), []);
const oversized = 'data: {"type":"finish"' + ' '.repeat(100);
await assert.rejects(parseEvents(oversized), /buffer size/i);
assert.equal((await parseEvents(oversized + '}\n\n'))[0].success, true);

const parseSpeech = utils.experimental_parseSpeechStreamClientFrame;
const parseAudio = utils.experimental_parseTranscriptionStreamClientFrame;
const speechStart = parseSpeech(JSON.stringify({ type: 'speech-stream.start', voice: 'demo', extra: 1 }));
assert.equal(speechStart.type, 'start');
assert.equal(Object.hasOwn(speechStart.frame, 'extra'), false);
assert.equal(parseSpeech('{"type":"speech-stream.text-delta","delta":"one"}').delta, 'one');
assert.equal(parseSpeech('{"type":"speech-stream.text-done"}').type, 'text-done');
assert.equal(parseSpeech('{"type":"speech-stream.text-delta","delta":1}').type, 'invalid');
assert.equal(parseAudio(JSON.stringify({
  type: 'transcription-stream.start', inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
})).type, 'start');
assert.equal(parseAudio('{"type":"transcription-stream.audio-done"}').type, 'audio-done');
assert.equal(parseAudio('{"type":"unsupported"}').type, 'unknown');
const metadata = { type: 'response-metadata', timestamp: new Date('2026-12-21T00:00:00Z') };
for (const [serialize, parse] of [
  [utils.experimental_serializeSpeechStreamPart, utils.experimental_parseSpeechStreamPart],
  [utils.experimental_serializeTranscriptionStreamPart, utils.experimental_parseTranscriptionStreamPart],
]) {
  assert.deepEqual(parse(serialize(metadata)), metadata);
  assert.equal(parse('invalid'), undefined);
}
for (const audio of [Uint8Array.of(1, 2, 3), 'AQID']) {
  const encoded = utils.experimental_serializeSpeechStreamPart({
    type: 'audio', audio, audioFormat: { type: 'audio/pcm', rate: 24000 },
  });
  assert.equal(utils.experimental_parseSpeechStreamPart(encoded).audio, 'AQID');
}
const finalText = { type: 'finish', text: 'ok', segments: [] };
assert.deepEqual(utils.experimental_parseTranscriptionStreamPart(
  utils.experimental_serializeTranscriptionStreamPart(finalText),
), finalText);
console.log('Gateway V4 JSON and SSE, speech and transcription frame checks passed');
