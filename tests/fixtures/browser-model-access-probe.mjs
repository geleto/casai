// Offline checks for docs/browser-model-access-review.md. No provider credentials required.
// node --import tsx/esm --conditions=casai-source tests/fixtures/browser-model-access-probe.mjs
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { APICallError } from '@ai-sdk/provider';
import { Experimental_AbstractRealtimeSession, wrapLanguageModel } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createElevenLabs } from '@ai-sdk/elevenlabs';
import { LLMAgent, SpeechGenerator, Transcriber } from 'casai';

// A named model is an SDK model in the browser. This stand-in sends just a
// text request to the server. It tests selection and IDs, not full validation.
const selected = [];
const reported = [];
const inputs = [];
const writerProvider = createOpenAI({
  apiKey: 'fixture',
  fetch: async (url, { body }) => {
    assert.equal(new URL(url).pathname, '/v1/chat/completions');
    const { model, messages, logprobs, stream } = JSON.parse(body);
    selected.push(model);
    inputs.push([messages.at(-1).content, logprobs]);
    if (stream) {
      const prefix = { id: 'mock', model, created: 1 };
      const parts = [
        { index: 0, delta: { role: 'assistant', content: 'ok' }, finish_reason: null },
        { index: 0, delta: {}, finish_reason: 'stop' },
      ];
      const events = parts.map(choice => 'data: ' + JSON.stringify({ ...prefix, choices: [choice] }) + '\n\n');
      return new Response(events.join('') + 'data: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
    }
    return Response.json({
      id: 'mock', model, created: 1,
      choices: [{ index: 0, message: { role: 'assistant', content: 'ok' }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 2, completion_tokens: 1, total_tokens: 3 },
    });
  },
});
const raw = writerProvider.chat('gpt-4o-mini');
const basic = wrapLanguageModel({
  model: raw,
  middleware: {
    specificationVersion: 'v4',
    transformParams: async ({ params }) => ({
      ...params,
      prompt: params.prompt.map(message => message.role !== 'user' ? message : {
        ...message,
        content: message.content.map(part => part.type !== 'text' ? part : {
          ...part, text: part.text.replace('EXAMPLE', '[redacted]'),
        }),
      }),
    }),
  },
});
assert.equal(basic.provider, raw.provider);
assert.equal(basic.modelId, raw.modelId);
const pro = writerProvider.chat('gpt-4.1-mini');
const narrator = createElevenLabs({ apiKey: 'fixture', fetch: async () => {
  assert.fail('Speech should never receive a text generation request');
} }).speech('eleven_flash_v2_5');
// Exercise the two trusted adapter shapes used by this text-only fixture.
// No browser field can determine the registered interface.
function registeredKind(model) {
  if (model.specificationVersion !== 'v4' || typeof model.doGenerate !== 'function') return;
  if (model.provider === 'openai.chat' && 'supportedUrls' in model && typeof model.doStream === 'function') {
    return 'language';
  }
  if (model.provider === 'elevenlabs.speech') return 'speech';
}
let models = { writer: basic, narrator, 'gpt-4o-mini': basic };
async function invoke({ name, operation, prompt, logprobs }) {
  const entry = Object.hasOwn(models, name) ? models[name] : undefined;
  if (!entry || operation !== 'language' || registeredKind(entry) !== operation) {
    throw new Error('Unsupported request');
  }
  assert.equal(typeof logprobs, 'boolean');
  const { content, usage, finishReason, response } = await entry.doGenerate({
    prompt, providerOptions: { openai: { logprobs } },
  });
  reported.push([name, entry.modelId, response.modelId]);
  // A text-only projection. The adapter's raw usage and response stay on the server.
  assert.equal(usage.raw.total_tokens, 3);
  assert.equal(response.body.model, entry.modelId);
  return {
    content: content.map(({ type, text }) => {
      assert.equal(type, 'text');
      return { type, text };
    }),
    usage: { inputTokens: usage.inputTokens, outputTokens: usage.outputTokens },
    warnings: [], finishReason: { unified: finishReason.unified }, response: { modelId: name },
  };
}
const jsonCopy = value => JSON.parse(JSON.stringify(value));
const access = {
  languageModel(name) {
    return {
      specificationVersion: 'v4', provider: 'fixture', modelId: name, supportedUrls: {},
      async doGenerate({ prompt, providerOptions }) {
        const request = jsonCopy({ operation: 'language', name, prompt, logprobs: providerOptions.openai.logprobs });
        const result = jsonCopy(await invoke(request));
        assert.deepEqual(result.warnings, []);
        assert.equal(result.providerMetadata, undefined);
        assert.equal(result.usage.raw, undefined);
        assert.deepEqual(result.response, { modelId: name });
        return { ...result, finishReason: { ...result.finishReason, raw: undefined } };
      },
    };
  },
};
const providerOptions = { openai: { logprobs: true } };
const agent = name => LLMAgent({ model: access.languageModel(name), providerOptions, maxRetries: 0 });
const writer = agent('writer');
assert.equal(selected.length, 0);
const initial = await writer('Hello EXAMPLE');
assert.equal(initial.output, 'ok');
assert.equal(initial.response.modelId, 'writer');
assert.equal(initial.usage.totalTokens, 3);
assert.equal(initial.finishReason, 'stop');
// Calling the underlying adapter directly skips the server middleware.
await LLMAgent({ model: raw, providerOptions })('Hello EXAMPLE');
assert.deepEqual(inputs, [['Hello [redacted]', true], ['Hello EXAMPLE', true]]);
assert.equal((await agent('gpt-4o-mini')('Hello')).output, 'ok');
models = { writer: pro, narrator };
const switched = await writer('Hello');
assert.equal(switched.output, 'ok');
assert.equal(switched.response.modelId, 'writer');
assert.deepEqual(reported, [
  ['writer', 'gpt-4o-mini', 'gpt-4o-mini'],
  ['gpt-4o-mini', 'gpt-4o-mini', 'gpt-4o-mini'],
  ['writer', 'gpt-4.1-mini', 'gpt-4.1-mini'],
]);
for (const name of ['gpt-4o-mini', 'gpt-4.1-mini', 'narrator', 'constructor', '__proto__']) {
  await assert.rejects(agent(name)('Hello'), /Unsupported request/);
}
await assert.rejects(invoke({ name: 'writer', operation: 'speech' }), /Unsupported request/);
assert.deepEqual(selected, ['gpt-4o-mini', 'gpt-4o-mini', 'gpt-4o-mini', 'gpt-4.1-mini']);
console.log('Named models, explicit ID, middleware, provider options and wrong-interface refusals passed.');

// A deterministic fixture tests the interception point, not intent classification.
const inspected = [];
const support = wrapLanguageModel({
  model: raw,
  middleware: {
    specificationVersion: 'v4',
    async transformParams({ params, type }) {
      inspected.push(type);
      if (params.prompt.at(-1).content.at(-1).text !== 'support fixture') throw new Error('Unsupported request');
      return params;
    },
  },
});
const beforeFilter = inputs.length;
for (const streaming of [false, true]) {
  const options = { model: support, maxRetries: 0, onError() {} };
  const answer = streaming ? LLMAgent.asStream(options) : LLMAgent(options);
  const allowed = await answer('support fixture');
  assert.equal(streaming ? await allowed.text : allowed.output, 'ok');
  await assert.rejects(async () => {
    const result = await answer('unrelated fixture');
    if (streaming) {
      for await (const part of result.fullStream) if (part.type === 'error') throw part.error;
    }
  }, /Unsupported request/);
}
assert.deepEqual(inspected, ['generate', 'generate', 'stream', 'stream']);
assert.deepEqual(inputs.slice(beforeFilter).map(([prompt]) => prompt), ['support fixture', 'support fixture']);
console.log('Server model middleware saw four prepared prompts. Only the two approved ones reached mock HTTP.');

// Wrong models can reach transport in JavaScript. Mock every destination.
const wav = Uint8Array.from(Buffer.from('UklGRigAAABXQVZFZm10IBAAAAABAAEAwF0AAIC7AAACABAAZGF0YQQAAAAAAAAA', 'base64'));
const requests = [];
const intercepted = {
  apiKey: 'fixture',
  fetch: async (url, { body }) => {
    requests.push({ path: new URL(url).pathname, body: JSON.parse(body) });
    throw new Error('Stopped at mock HTTP');
  },
  webSocket: class {
    constructor(url) {
      requests.push({ path: new URL(url).pathname });
      throw new Error('Stopped at mock socket');
    }
  },
};
const open = createOpenAI(intercepted);
const eleven = createElevenLabs(intercepted);
for (const model of [open.transcription('gpt-transcribe'), eleven.transcription('scribe_v1')]) {
  await assert.rejects(SpeechGenerator({ model, maxRetries: 0 })('hello'), TypeError);
}
assert.equal(requests.length, 0);
const tts = eleven.speech('eleven_flash_v2_5');
for (const model of [open.speech('tts-1'), tts]) {
  await assert.rejects(Transcriber({ model, maxRetries: 0 })(wav), /Stopped at mock HTTP/);
}
assert.equal(requests[0].path, '/v1/audio/speech');
assert.equal(Object.hasOwn(requests[0].body, 'input'), false);
assert.match(requests[1].path, /^\/v1\/text-to-speech\//);
assert.equal(Object.hasOwn(requests[1].body, 'text'), false);
await assert.rejects(async () => {
  const call = await Transcriber.asStream({
    model: tts, maxRetries: 0, inputAudioFormat: { type: 'audio/pcm', rate: 24000 },
  })(new Uint8Array(72));
  await Array.fromAsync(call.fullStream);
});
assert.equal(requests.length, 3);
assert.match(requests[2].path, /^\/v1\/text-to-speech\/.+\/stream-input$/);
console.log('Wrong model failed locally in one direction and reached HTTP and socket hooks in the other.');

// Exercise the actual retry owner. The short retry hint keeps the probe fast.
for (const status of [400, 401, 403, 404, 408, 409, 413, 422, 429, 500, 501, 502, 503]) {
  let calls = 0;
  const model = createOpenAI({
    apiKey: 'fixture',
    fetch: async () => {
      calls++;
      return Response.json({ error: { code: 'fixture', message: 'Fixture refusal' } }, {
        status, headers: { 'retry-after-ms': '1' },
      });
    },
  }).chat('gpt-4o-mini');
  await assert.rejects(LLMAgent({ model })('hello'), /Fixture refusal/);
  const attempts = [400, 401, 403, 404, 413, 422].includes(status) ? 1 : 3;
  assert.equal(calls, attempts, 'HTTP ' + status);
}
console.log('Chat retry counts passed, including 422 and 501.');

// A 429 can precede the request ID check on a repeated delivery. A fresh
// SDK attempt would get a new ID and could duplicate earlier work.
const retryCode = 'retry_before_dispatch';
for (const [statusCode, code, attempts, replayable = true] of [
  [409, 'duplicate_request', 1], [409, 'quota_policy_changed', 1],
  [429, undefined, 1], [502, 'model_failed', 1], [503, 'request_check_unavailable', 1],
  [502, retryCode, 1], [429, retryCode, 1, false],
  [429, retryCode, 3], [503, retryCode, 3],
]) {
  for (const streaming of [false, true]) {
    let calls = 0;
    async function refuse() {
      calls++;
      throw new APICallError({
        url: '/api/ai', message: 'Refused dispatch', requestBodyValues: undefined,
        statusCode, isRetryable: replayable && [429, 503].includes(statusCode) && code === retryCode,
        responseHeaders: { 'retry-after-ms': '1' },
      });
    }
    const model = {
      specificationVersion: 'v4', provider: 'fixture', modelId: 'writer', supportedUrls: {},
      doGenerate: refuse, doStream: refuse,
    };
    if (streaming) {
      const result = await LLMAgent.asStream({ model, onError() {} })('hello');
      const terminal = [];
      for await (const event of result.fullStream) {
        if (event.type === 'error' || event.type === 'finish') terminal.push(event.type);
      }
      assert.deepEqual(terminal, ['error']);
    } else {
      await assert.rejects(LLMAgent({ model })('hello'), /Refused dispatch/);
    }
    assert.equal(calls, attempts);
  }
}
console.log('Only explicit pre-dispatch retry signals allowed further named model attempts.');

// Enabling input transcription on a voice session still requests a voice credential.
const secrets = [];
const voice = createOpenAI({
  apiKey: 'fixture', baseURL: 'https://voice.example.invalid/v1',
  fetch: async (url, { body }) => {
    assert.equal(new URL(url).pathname, '/v1/realtime/client_secrets');
    secrets.push(JSON.parse(body).session);
    return Response.json({ value: 'test' });
  },
});
const setup = await voice.experimental_realtime.getToken({
  model: 'gpt-realtime',
  sessionConfig: { inputAudioTranscription: { model: 'gpt-transcribe' } },
});
assert.equal(secrets.length, 1);
assert.equal(secrets[0].type, 'realtime');
assert.equal(secrets[0].audio.input.transcription.model, 'gpt-transcribe');
console.log('Voice setup with input transcription still requested a realtime client secret.');

// The provider URL and the browser's first conversation update have independent IDs.
const resolvedId = new URL(setup.url).searchParams.get('model');
assert.equal(resolvedId, 'gpt-realtime');
function startupModel(id) {
  const browserModel = voice.experimental_realtime(id);
  const connection = browserModel.getWebSocketConfig(setup);
  assert.equal(connection.url, setup.url);
  const event = browserModel.serializeClientEvent({ type: 'session-update', config: {} });
  assert.equal(event.type, 'session.update');
  return event.session.model;
}
assert.equal(startupModel('support'), 'support');
assert.equal(startupModel(resolvedId), resolvedId);
console.log('OpenAI token voice needs the resolved ID in the browser model.');

// The SDK exposes FormData before serialization. Keep repeated options and reuse the File.
const audio = Uint8Array.of(1, 2, 3, 4);
let upload;
const transcription = createOpenAI({
  apiKey: 'fixture',
  fetch: async (_url, { body }) => {
    upload = body;
    return Response.json({ text: 'ok' });
  },
}).transcription('gpt-transcribe');
await transcription.doGenerate({
  audio, mediaType: 'audio/wav',
  providerOptions: { openai: { languages: ['en', 'it'], prompt: 'memo', chunkingStrategy: 'auto' } },
});
assert.deepEqual([...upload.keys()].slice(0, 2), ['model', 'file']);
const file = upload.get('file');
assert.ok(file instanceof File);
const ordered = new FormData();
for (const [key, value] of upload) {
  if (key !== 'file') ordered.append(key, value);
}
ordered.append('file', file);
assert.equal(ordered.get('file'), file);
const parsed = await new Response(ordered).formData();
assert.deepEqual([...parsed.keys()], [...upload.keys()].filter(k => k !== 'file').concat('file'));
assert.deepEqual(parsed.getAll('languages[]'), ['en', 'it']);
assert.equal(parsed.get('file').name, file.name);
assert.equal(parsed.get('file').type, file.type);
assert.deepEqual(new Uint8Array(await parsed.get('file').arrayBuffer()), audio);
console.log('File-last multipart preserved file identity, encoded bytes and repeated options.');

// A provider hook can also see a download outside the model API. Refuse before fetching it.
const urls = [];
const image = createOpenAI({
  apiKey: 'fixture',
  fetch: async url => {
    urls.push(String(url));
    throw new Error('Unregistered download');
  },
}).image('gpt-image-1');
const asset = 'https://assets.example.invalid/upload.png';
await assert.rejects(image.doGenerate({
  prompt: 'Edit', n: 1, files: [{ type: 'url', url: asset }], providerOptions: {},
}), /Unregistered download/);
assert.deepEqual(urls, [asset]);

// Capture both speech destinations without starting a real WebSocket.
let httpUrl, socketUrl;
class PendingSocket {
  readyState = 0;
  constructor(url) { socketUrl = new URL(url); }
  close() { this.readyState = 3; }
}
const speech = createElevenLabs({
  apiKey: 'fixture', webSocket: PendingSocket,
  fetch: async url => {
    httpUrl = new URL(url);
    return Response.json({ audio_base64: 'AQID', alignment: null, normalized_alignment: null });
  },
}).speech('eleven_flash_v2_5');
await speech.doGenerate({
  text: 'Hello', voice: 'exampleVoice', outputFormat: 'mp3',
  providerOptions: { elevenlabs: { withTimestamps: true } },
});
assert.equal(httpUrl.pathname, '/v1/text-to-speech/exampleVoice/with-timestamps');
assert.equal(httpUrl.searchParams.get('output_format'), 'mp3_44100_128');
const stream = await speech.doStream({
  voice: 'anotherVoice', text: new ReadableStream(),
  providerOptions: { elevenlabs: { streaming: {
    inactivityTimeout: 25, syncAlignment: true, outputFormat: 'pcm_24000',
  } } },
});
await stream.stream.cancel();
assert.equal(socketUrl.pathname, '/v1/text-to-speech/anotherVoice/stream-input');
assert.deepEqual(Object.fromEntries(socketUrl.searchParams), {
  model_id: 'eleven_flash_v2_5', output_format: 'pcm_24000', inactivity_timeout: '25', sync_alignment: 'true',
});
assert.equal(stream.request.body.url, socketUrl.href);
assert.ok(!JSON.stringify(stream.request).includes('fixture'));
console.log('Asset download hook and distinct speech paths and settings passed.');

// A named model can initiate setup before anyone consumes a result. Hold the
// decision so a local SDK pull cannot be mistaken for an authorized read.
// In the second case the producer withholds every chunk.
for (const speech of [true, false]) for (const ready of [true, false]) {
  const started = Promise.withResolvers();
  const decision = Promise.withResolvers();
  const cancelled = Promise.withResolvers();
  const deadline = AbortSignal.timeout(5000);
  const timeout = new Promise((_, reject) => {
    deadline.addEventListener('abort', () => reject(deadline.reason), { once: true });
  });
  const denied = new Error('Access denied');
  let pulls = 0, setups = 0;
  const input = new ReadableStream({
    pull(controller) {
      pulls++;
      if (ready) controller.enqueue(speech ? 'local text' : Uint8Array.of(1, 0));
    },
    cancel() { cancelled.resolve(); },
  }, { highWaterMark: 0 });
  const model = {
    specificationVersion: 'v4', provider: 'fixture', modelId: 'live',
    async doStream() {
      setups++;
      started.resolve();
      await decision.promise;
      throw denied;
    },
  };
  const make = speech ? SpeechGenerator.asStream({ model })
    : Transcriber.asStream({ model, inputAudioFormat: { type: 'audio/pcm', rate: 24000 } });
  assert.equal(setups, 0);
  const args = speech ? { text: input } : { audio: input };
  await assert.rejects(make.run({ ...args, abortSignal: AbortSignal.abort(denied) }), error => error === denied);
  assert.equal(setups, 0);
  assert.equal(pulls, 0);
  assert.equal(input.locked, false);
  const result = await (ready ? make(input) : make.run(args));
  await Promise.race([started.promise, timeout]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(pulls, speech ? 1 : 0);
  decision.resolve();
  await Promise.race([cancelled.promise, timeout]);
  const reader = result.fullStream.getReader();
  try { await assert.rejects(reader.read(), error => error === denied); }
  finally { reader.releaseLock(); }
  assert.equal(setups, 1);
}
console.log('Live setup began without input or a result reader. Pre-abort skipped setup. Denial cancelled speech and audio.');

// Verify native Node Fetch with a one-shot upload, a redirect and a partially consumed response.
const first = Promise.withResolvers();
const closed = Promise.withResolvers();
const paths = [];
const setups = [];
const tokenPath = '/api/ai?op=voice&model=support';
const server = createServer((req, res) => {
  paths.push(req.url);
  if (req.url === '/upload') {
    req.once('data', () => first.resolve());
    req.pipe(res);
  } else if (req.url === '/redirect') {
    res.writeHead(307, { location: '/other' }).end();
  } else if (req.url === '/cancel') {
    res.on('close', () => closed.resolve());
    res.write('start');
  } else if (req.url === tokenPath || req.url.startsWith('/ai?op=voice&')) {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      setups.push([req.method, new URL(req.url, 'http://localhost').searchParams.getAll('model'), body]);
      if (req.url === tokenPath) {
        res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(setup));
      } else {
        // The native client reports only the HTTP status for both bodies.
        const error = setups.length === 1 ? {
          code: 'quota_exceeded', message: 'Daily allowance exceeded.',
          blocked: [{ metric: 'grants', required: 1, resetsAt: '2026-12-24T00:00:00.000Z' }],
        } : { code: 'access_denied', message: 'Operation denied.' };
        res.writeHead(403, { 'content-type': 'application/json' }).end(JSON.stringify({ error }));
      }
    });
  } else {
    res.writeHead(404).end();
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const base = 'http://127.0.0.1:' + server.address().port;
  const timeout = AbortSignal.timeout(5000);
  const deadline = new Promise((_, reject) => {
    timeout.addEventListener('abort', () => reject(timeout.reason), { once: true });
  });
  const body = new ReadableStream({
    async start(controller) {
      controller.enqueue(audio.slice(0, 2));
      await Promise.race([first.promise, deadline]);
      controller.enqueue(audio.slice(2));
      controller.close();
    },
  });
  const options = { method: 'POST', redirect: 'error', signal: timeout };
  const result = await fetch(base + '/upload', { ...options, body, duplex: 'half' });
  assert.deepEqual(new Uint8Array(await result.arrayBuffer()), audio);
  await assert.rejects(fetch(base + '/redirect', { ...options, body: 'hello' }), TypeError);
  const stop = new AbortController();
  const pending = await fetch(base + '/cancel', { signal: AbortSignal.any([stop.signal, timeout]) });
  const reader = pending.body.getReader();
  assert.equal(new TextDecoder().decode((await reader.read()).value), 'start');
  stop.abort();
  await Promise.race([closed.promise, deadline]);
  assert.deepEqual(paths, ['/upload', '/redirect', '/cancel']);
  console.log('Native Fetch streamed the upload, refused redirect replay and propagated cancellation.');

  // The SDK creates the body. Supply the public name in its token endpoint.
  class TestSession extends Experimental_AbstractRealtimeSession {
    setState(key, value) { this.state[key] = value; }
  }
  const names = ['support', 'voice & sales/+?='];
  for (const name of names) {
    const url = new URL('/ai?op=voice', base);
    url.searchParams.set('model', name);
    const errors = [];
    const session = new TestSession({
      model: voice.experimental_realtime('gpt-realtime'),
      api: { token: url.href }, sessionConfig: {},
      onError: error => errors.push(error.message),
    });
    await Promise.race([session.connect({ capture: false }), deadline]);
    assert.deepEqual(errors, ['Failed to fetch realtime setup: 403']);
    session.dispose();
  }
  assert.deepEqual(setups, names.map(name => ['POST', [name], '{"sessionConfig":{}}']));
  assert.equal(secrets.length, 1);
  console.log('Both named token setup requests preserved their names and produced status-only 403 errors.');

  // Check the native setup and serializer with a mock secret, audio device and socket.
  const previousRequests = paths.length;
  const sent = Promise.withResolvers();
  const order = [];
  let bound;
  const session = new TestSession({
    model: {
      specificationVersion: 'v4', provider: 'fixture', modelId: 'support',
      capabilities: { conversation: 'turn-based', transports: ['websocket'], connections: ['client-secret-websocket'] },
      getWebSocketConfig(options) {
        order.push('configure');
        const url = new URL(options.url);
        assert.equal(url.origin, 'wss://voice.example.invalid');
        assert.equal(url.pathname, '/v1/realtime');
        assert.deepEqual(url.searchParams.getAll('model'), ['gpt-realtime']);
        bound = voice.experimental_realtime(url.searchParams.get('model'), { api: 'realtime' });
        return bound.getWebSocketConfig(options);
      },
      serializeClientEvent(event) {
        order.push('serialize');
        return bound.serializeClientEvent(event);
      },
      parseServerEvent: raw => bound.parseServerEvent(raw),
      buildSessionConfig: config => bound.buildSessionConfig(config),
    },
    api: { token: base + tokenPath },
    sessionConfig: {},
    onError: sent.reject,
  });
  const originalSocket = globalThis.WebSocket;
  const originalAudio = globalThis.AudioContext;
  try {
    globalThis.AudioContext = class { async close() {} };
    globalThis.WebSocket = class {
      static OPEN = 1;
      readyState = 1;
      constructor(url) {
        assert.equal(url, setup.url);
        order.push('socket');
        queueMicrotask(() => this.onopen?.());
      }
      send(data) { sent.resolve(JSON.parse(data)); }
      close() {}
    };
    assert.deepEqual(order, []);
    assert.equal(paths.length, previousRequests);
    const [, event] = await Promise.race([Promise.all([session.connect({ capture: false }), sent.promise]), deadline]);
    assert.deepEqual(paths.slice(previousRequests), [tokenPath]);
    assert.deepEqual(setups.at(-1), ['POST', ['support'], '{"sessionConfig":{}}']);
    assert.deepEqual(order, ['configure', 'socket', 'serialize']);
    assert.equal(event.type, 'session.update');
    assert.equal(event.session.model, 'gpt-realtime');
    console.log('One setup POST selected the browser model before socket creation and session.update.');
  } finally {
    session.dispose();
    if (originalSocket === undefined) delete globalThis.WebSocket;
    else globalThis.WebSocket = originalSocket;
    if (originalAudio === undefined) delete globalThis.AudioContext;
    else globalThis.AudioContext = originalAudio;
  }
} finally {
  server.closeAllConnections();
  server.close();
}
