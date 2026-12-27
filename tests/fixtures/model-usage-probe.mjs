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

// The OpenAI V4 adapter can normalize an absent split to the same values
// as an explicit zero. Check the original presence locally on both paths.
for (const stream of [false, true]) {
  async function readUsage(usage) {
    const model = chat({
      apiKey: 'fixture',
      fetch: async () => stream ? eventStream([chunk, { ...receipt, usage }]) :
        Response.json({ ...shared, usage, choices: [{ index: 0, message: answer, finish_reason: 'stop' }] }),
    });
    const args = { prompt: [{ role: 'user', content: [{ type: 'text', text: 'Hello' }] }] };
    if (!stream) return (await model.doGenerate(args)).usage;
    const parts = await Array.fromAsync((await model.doStream(args)).stream);
    return parts.find(part => part.type === 'finish').usage;
  }
  for (const explicit of [false, true]) {
    const usage = { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 };
    if (explicit) {
      usage.prompt_tokens_details = { cached_tokens: 0 };
      usage.completion_tokens_details = { reasoning_tokens: 0 };
    }
    const { inputTokens, outputTokens, raw } = await readUsage(usage);
    assert.deepEqual([inputTokens.total, outputTokens.total], [5, 3]);
    assert.deepEqual([inputTokens.cacheRead, outputTokens.reasoning], [0, 0]);
    assert.deepEqual([inputTokens.noCache, outputTokens.text], [5, 3]);
    assert.equal(raw.prompt_tokens_details?.cached_tokens, explicit ? 0 : undefined);
    assert.equal(raw.completion_tokens_details?.reasoning_tokens, explicit ? 0 : undefined);
  }
  // A total alone proves neither component. The adapter fills in both with 0.
  const usage = await readUsage({ total_tokens: 8 });
  assert.deepEqual([usage.inputTokens.total, usage.outputTokens.total], [0, 0]);
  const observed = chatMeasurements(usage, { inputTokens: 1, outputTokens: 4 });
  assert.deepEqual(observed.tokens, { coverage: 'reported', amount: 8 });
  for (const key of ['inputTokens', 'outputTokens', 'credits']) assert.deepEqual(observed[key], { coverage: 'missing' });
  assert.equal(chatMeasurements(usage, { tokens: 2 }).credits.amount, 16);

  const partial = await readUsage({ completion_tokens: 3 });
  assert.equal(chatMeasurements(partial, { outputTokens: 2 }).credits.amount, 6);
  assert.deepEqual(chatMeasurements(partial, { tokens: 2 }).tokens, { coverage: 'missing' });
  const split = await readUsage({ prompt_tokens: 5, completion_tokens: 3 });
  assert.equal(chatMeasurements(split, { tokens: 2 }).credits.amount, 16);

  // A contradictory zero is unsafe in either direction, even when present in raw usage.
  for (const raw of [
    { prompt_tokens: 5, completion_tokens: 3, total_tokens: 0 },
    { prompt_tokens: 0, completion_tokens: 0, total_tokens: 8 },
    { prompt_tokens: 5, total_tokens: 2 },
  ]) {
    const conflict = await readUsage(raw);
    const priced = chatMeasurements(conflict, { tokens: 2 });
    for (const key of ['tokens', 'inputTokens', 'outputTokens', 'credits']) {
      assert.deepEqual(priced[key], { coverage: 'missing' });
    }
    assert.deepEqual(chatMeasurements(conflict, { inputTokens: 1, outputTokens: 4 }).credits, { coverage: 'missing' });
    assert.equal(priced.requests.amount, 1);
    assert.equal(chatMeasurements(conflict, { requests: 5 }).credits.amount, 5);
  }
}
console.log('OpenAI generation and stream: missing, partial and conflicting counts, verified total preserved.');

// Test only text across an in-process JSON boundary. The server sees the SDK's
// normalized finish part before forwarding it. Hold usage until the client reads text.
const variants = [
  ['OpenAI', chat, [chunk], [receipt]],
  ['OpenAI without usage', chat, [chunk], []],
  ['Anthropic', settings => createAnthropic(settings)('claude-sonnet-4-5'), [
    { type: 'message_start', message: {
      id: 'a', model: 'claude-sonnet-4-5', type: 'message', role: 'assistant', content: [],
      usage: { input_tokens: 2, cache_creation_input_tokens: 1, cache_read_input_tokens: 2, output_tokens: 1 },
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
  if (name === 'Anthropic') {
    const { noCacheTokens, cacheWriteTokens, cacheReadTokens } = reported.inputTokenDetails;
    assert.deepEqual([noCacheTokens, cacheWriteTokens, cacheReadTokens], [2, 1, 2]);
  }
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
const earlyUsage = [];
const wrappedStream = ai.wrapLanguageModel({
  model: retryModel,
  middleware: {
    specificationVersion: 'v4',
    wrapStream({ doStream }) {
      streamAdmissions++;
      return observeStream(doStream, usage => earlyUsage.push(chatMeasurements(usage, { requests: 5 })));
    },
  },
});
const retry = ai.streamText({ ...options, model: wrappedStream, onError() {} });
const types = [];
for await (const part of retry.fullStream) types.push(part.type);
assert.equal(streamAdmissions, attempts);
assert.equal(earlyUsage.length, attempts);
assert.ok(earlyUsage.every(event => event.credits.amount === 5));
assert.deepEqual(earlyUsage.map(event => event.tokens.amount), attempts === 1 ? [undefined] : [undefined, 8]);
const observed = [attempts, types.includes('error'), types.includes('text-delta')];
if (version('ai') === '7.0.183') assert.deepEqual(observed, [1, true, false]);
if (version('ai') === '7.1.15') assert.deepEqual(observed, [2, false, true]);
console.log('Stream error before output', { attempts, visibleError: observed[1], text: observed[2] });

// A provider refusal after dispatch and an ambiguous gateway failure
// must both stop a named call, including an error before the first delta.
for (const [failure, statusCode] of [
  ['setup', 429], ['first part', 429], ['setup', 502], ['first part', 502],
]) {
  let calls = 0;
  const namedFailure = new ai.APICallError({
    message: 'Named model failed', url: 'https://example.invalid/', requestBodyValues: {},
    statusCode, isRetryable: false, responseHeaders: { 'retry-after-ms': '1' },
  });
  const model = new MockLanguageModelV4({
    doStream: async () => {
      calls++;
      if (failure === 'setup') throw namedFailure;
      return { stream: ReadableStream.from([{ type: 'error', error: namedFailure }]) };
    },
  });
  const result = ai.streamText({ ...options, model, onError() {} });
  const parts = await Array.fromAsync(result.fullStream);
  assert.equal(calls, 1);
  assert.ok(parts.some(part => part.type === 'error' && part.error === namedFailure));
  assert.ok(!parts.some(part => part.type === 'text-delta'));
}
console.log('Provider refusal or unknown outcome at setup or first part, one attempt each.');

// Simulate the error after a local denial or a validated HTTP refusal.
// An earlier retryable failure can change which error reaches the caller.
for (const priorRetry of [false, true]) {
  for (const stage of ['generation', 'stream setup', 'first part']) {
    const refusal = Object.assign(new Error('Quota exceeded'), {
      name: 'QuotaExceededError', code: 'quota_exceeded', isRetryable: false,
      blocked: [
        { metric: 'requests', required: 1, resetsAt: '2026-12-24T00:00:00.000Z' },
        { metric: 'credits', required: 100, resetsAt: '2026-12-24T00:00:00.000Z' },
      ],
    });
    let calls = 0;
    const run = async () => {
      calls++;
      if (priorRetry && calls === 1) throw error;
      if (stage !== 'first part') throw refusal;
      return { stream: ReadableStream.from([{ type: 'error', error: refusal }]) };
    };
    const model = new MockLanguageModelV4({ doGenerate: run, doStream: run });
    const args = { ...options, model, maxRetries: 2 };
    const check = error => {
      const cause = error.lastError ?? error;
      assert.equal(cause.blocked.find(entry => entry.metric === 'credits').required, 100);
      return cause === refusal;
    };
    if (stage === 'generation') {
      await assert.rejects(ai.generateText(args), check);
    } else {
      const observed = [];
      const result = ai.streamText({ ...args, onError: ({ error }) => observed.push(error) });
      const parts = (await Array.fromAsync(result.fullStream)).filter(p => p.type === 'error');
      assert.equal(parts.length, 1);
      assert.ok(check(parts[0].error));
      assert.deepEqual(observed, [parts[0].error]);
    }
    assert.equal(calls, priorRetry ? 2 : 1);
  }
}
console.log('Quota refusal reached caller without another retry, including after a prior failure.');

// Simulate a lost acknowledgement after a durable accounting write. The
// write happens after generation, during stream setup or at stream finish.
for (const stage of ['generation', 'stream setup', 'stream finish']) {
  for (const recovery of ['let SDK retry', 'stop', 'retry write']) {
    let dispatches = 0;
    let writes = 0;
    const records = new Set();
    function record(attempt) {
      records.add(attempt);
      if (++writes === 1) throw new ai.APICallError({
        message: 'Lost accounting acknowledgement', url: 'https://store.invalid/',
        requestBodyValues: undefined, statusCode: 503, responseHeaders: { 'retry-after-ms': '1' },
      });
    }
    function account(attempt) {
      try { record(attempt); } catch (error) {
        if (recovery === 'let SDK retry') throw error;
        if (recovery === 'retry write') return record(attempt);
        throw new ai.APICallError({
          message: 'Accounting unresolved', url: '/api/ai', requestBodyValues: undefined,
          statusCode: 503, isRetryable: false,
        });
      }
    }
    const model = ai.wrapLanguageModel({
      model: chat({
        apiKey: 'fixture',
        fetch: async () => {
          dispatches++;
          if (stage !== 'generation') return eventStream([chunk, receipt]);
          return Response.json({ ...shared, usage: tokens, choices: [{ index: 0, message: answer, finish_reason: 'stop' }] });
        },
      }),
      middleware: {
        specificationVersion: 'v4',
        async wrapGenerate({ doGenerate }) {
          const result = await doGenerate();
          account(dispatches);
          return result;
        },
        async wrapStream({ doStream }) {
          const result = await doStream();
          const attempt = dispatches;
          if (stage === 'stream setup') {
            try { account(attempt); } catch (error) {
              await result.stream.cancel();
              throw error;
            }
            return result;
          }
          return { ...result, stream: result.stream.pipeThrough(new TransformStream({
            transform(part, controller) {
              if (part.type === 'finish') account(attempt);
              controller.enqueue(part);
            },
          })) };
        },
      },
    });
    const retryModelCall = recovery === 'let SDK retry' && stage !== 'stream finish';
    const failure = recovery !== 'retry write' && !retryModelCall;
    if (stage === 'generation') {
      const result = ai.generateText({ ...options, model });
      if (failure) await assert.rejects(result, /Accounting unresolved/);
      else assert.equal((await result).text, 'yes');
    } else {
      const result = ai.streamText({ ...options, model, onError() {} });
      const parts = [];
      const read = async () => { for await (const part of result.fullStream) parts.push(part); };
      if (failure && stage === 'stream finish') {
        await assert.rejects(read(), recovery === 'stop' ? /Accounting unresolved/ : /Lost accounting acknowledgement/);
      } else {
        await read();
      }
      assert.equal(parts.filter(p => p.type === 'error').length, failure && stage === 'stream setup' ? 1 : 0);
      assert.equal(parts.some(p => p.type === 'text-delta'), !failure || stage === 'stream finish');
    }
    assert.equal(dispatches, retryModelCall ? 2 : 1);
    assert.equal(records.size, dispatches);
    assert.equal(writes, failure ? 1 : 2);
  }
}
console.log('Lost accounting acknowledgement: retrying only the write preserved one dispatch and one record.');

// The fixture knows the original receipt is OpenAI Chat. Other adapters
// need their own evidence of field presence before relying on zeroes.
function chatMeasurements(usage, rates) {
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : undefined;
  const raw = usage?.raw;
  const input = count(raw?.prompt_tokens);
  const output = count(raw?.completion_tokens);
  const both = input !== undefined && output !== undefined;
  const total = count(raw?.total_tokens) ?? (both ? count(input + output) : undefined);
  const partial = input ?? output;
  const conflict = total !== undefined && (both ? input + output !== total : partial !== undefined && partial > total);
  const amounts = {
    requests: 1,
    inputTokens: conflict ? undefined : input,
    outputTokens: conflict ? undefined : output,
    tokens: conflict ? undefined : total,
  };
  if (rates) {
    let credits = 0;
    for (const [unit, rate] of Object.entries(rates)) {
      if (!rate) continue;
      if (amounts[unit] === undefined) { credits = undefined; break; }
      credits += amounts[unit] * rate;
    }
    amounts.credits = count(credits);
  }
  return Object.fromEntries(Object.entries(amounts).map(([metric, amount]) => [
    metric, amount === undefined ? { coverage: 'missing' } : { coverage: 'reported', amount },
  ]));
}

// One observation per registered model attempt. Forward only what the caller
// reads. The SDK can retry setup or cancel the reader before a finish part.
async function observeStream(doStream, report) {
  let completion;
  const finalize = usage => completion ??= Promise.resolve().then(() => report(usage));
  try {
    const result = await doStream();
    const reader = result.stream.getReader();
    let cancelled = false;
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          const { value, done } = await reader.read();
          if (cancelled) return;
          if (done) {
            await finalize();
            if (!cancelled) {
              reader.releaseLock();
              controller.close();
            }
            return;
          }
          if (value.type === 'finish') await finalize(value.usage);
          if (!cancelled) controller.enqueue(value);
        } catch (error) {
          if (cancelled) return;
          await finalize();
          if (!cancelled) {
            reader.releaseLock();
            controller.error(error);
          }
        }
      },
      async cancel(reason) {
        cancelled = true;
        try { await Promise.all([reader.cancel(reason), finalize()]); }
        finally { reader.releaseLock(); }
      },
    }, { highWaterMark: 0 });
    return { ...result, stream };
  } catch (error) {
    await finalize();
    throw error;
  }
}

// Proposed onUsage observer at the V4 model boundary. Use the same caller
// with and without a simulated allowance. These are local middleware checks.
const tokenRates = { inputTokens: 1, outputTokens: 4 };
for (const [limited, creditsScale] of [
  [false, undefined], [true, undefined], [false, tokenRates], [true, tokenRates],
  [false, { requests: 5 }], [true, { requests: 5 }],
]) {
  for (const kind of ['generate', 'stream', 'missing', 'zero', 'provider failure', 'denied']) {
    if (!limited && kind === 'denied') continue;
    const identity = { account: 'test' };
    const seen = [];
    let calls = 0;
    let consumed = 0;
    const ready = Promise.withResolvers();
    const providerFailure = new Error('Original provider failure');
    const storageFailure = new ai.APICallError({
      message: 'Observer unavailable', url: 'https://store.invalid/',
      requestBodyValues: undefined, statusCode: 503, responseHeaders: { 'retry-after-ms': '1' },
    });
    function onUsage(user, event) {
      seen.push({ user, event });
      if (kind === 'generate') throw storageFailure;
      return Promise.reject(storageFailure);
    }
    const model = ai.wrapLanguageModel({
      model: kind === 'provider failure' ? new MockLanguageModelV4({ doGenerate: async () => { throw providerFailure; } }) : chat({
        apiKey: 'fixture',
        fetch: async () => {
          calls++;
          const usage = kind === 'zero' ? { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 } : tokens;
          if (kind === 'stream' || kind === 'missing') {
            return eventStream([chunk], kind === 'missing' ? [] : [receipt], ready.promise);
          }
          return Response.json({ ...shared, usage, choices: [{ index: 0, message: answer, finish_reason: 'stop' }] });
        },
      }),
      middleware: {
        specificationVersion: 'v4',
        async transformParams({ params }) {
          if (limited && kind === 'denied') throw new Error('Quota exhausted');
          if (limited) consumed++;
          return params;
        },
        async wrapGenerate({ doGenerate }) {
          let result;
          try {
            result = await doGenerate();
            return result;
          } finally { await report(result?.usage); }
        },
        wrapStream: ({ doStream }) => observeStream(doStream, report),
      },
    });
    async function report(usage) {
      const measurements = chatMeasurements(usage, creditsScale);
      try { await onUsage(identity, { measurements }); } catch { /* observer only */ }
    }
    if (kind === 'denied') {
      await assert.rejects(ai.generateText({ ...options, model }), /Quota exhausted/);
      assert.deepEqual([consumed, calls, seen.length], [0, 0, 0]);
      continue;
    }
    if (kind === 'provider failure') {
      await assert.rejects(ai.generateText({ ...options, model }), e => e === providerFailure);
    } else if (kind === 'stream' || kind === 'missing') {
      const result = ai.streamText({ ...options, model, onError() {} });
      const timeout = setTimeout(() => ready.reject(new Error('No early text')), 5000);
      try {
        for await (const delta of result.textStream) {
          assert.equal(seen.length, 0);
          assert.equal(delta, 'yes');
          ready.resolve();
        }
      } finally { clearTimeout(timeout); }
      assert.equal(await result.text, 'yes');
      assert.equal(await result.finishReason, 'stop');
    } else {
      assert.equal((await ai.generateText({ ...options, model })).text, 'yes');
    }
    assert.deepEqual([consumed, calls, seen.length], [Number(limited), kind === 'provider failure' ? 0 : 1, 1]);
    assert.equal(seen[0].user, identity);
    const missing = kind === 'missing' || kind === 'provider failure';
    const zero = kind === 'zero';
    const expected = { requests: 1, inputTokens: 5, outputTokens: 3, tokens: 8 };
    if (creditsScale) expected.credits = creditsScale.requests ?? 17;
    const { measurements } = seen[0].event;
    assert.equal('credits' in measurements, Boolean(creditsScale));
    for (const [metric, amount] of Object.entries(expected)) {
      const fixed = metric === 'requests' || (metric === 'credits' && creditsScale?.requests);
      if (!fixed && missing) {
        assert.deepEqual(measurements[metric], { coverage: 'missing' });
      } else {
        const actual = zero && !fixed ? 0 : amount;
        assert.deepEqual(measurements[metric], { coverage: 'reported', amount: actual });
      }
    }
  }
}
console.log('Consumption observer with and without limits and credit rates preserved counts, results and failures.');

// Exercise a retry through the SDK and the reader's independent exit paths.
for (const kind of ['retry', 'setup', 'error', 'eof', 'cancel', 'abort', 'cancel at finish']) {
  const events = [];
  let calls = 0, cancels = 0;
  const controller = new AbortController();
  const failure = new Error(kind);
  const observed = Promise.withResolvers();
  const release = Promise.withResolvers();
  async function waitForUsage() {
    const timeout = setTimeout(() => observed.reject(new Error('Missing observation for ' + kind)), 5000);
    try { await observed.promise; } finally { clearTimeout(timeout); }
  }
  const provider = kind === 'retry' ? chat({
    apiKey: 'fixture',
    fetch: async () => ++calls === 1 ?
      Response.json({ error: { message: 'busy', type: 'rate_limit_error' } },
        { status: 429, headers: { 'retry-after-ms': '1' } }) : eventStream([chunk, receipt]),
  }) : new MockLanguageModelV4({
    doStream() {
      calls++;
      if (kind === 'setup') throw failure;
      return { stream: new ReadableStream({
        start(sink) {
          sink.enqueue({ type: 'text-start', id: '1' });
          sink.enqueue({ type: 'text-delta', id: '1', delta: 'yes' });
          if (kind === 'eof') sink.close();
          if (kind === 'error') sink.error(failure);
          if (kind === 'cancel at finish') sink.enqueue({ type: 'finish', usage: { raw: tokens } });
        },
        cancel() { cancels++; },
      }) };
    },
  });
  const model = ai.wrapLanguageModel({
    model: provider,
    middleware: {
      specificationVersion: 'v4',
      wrapStream: ({ doStream }) => observeStream(doStream, usage => {
        events.push(chatMeasurements(usage, { requests: 5 }));
        observed.resolve();
        if (kind === 'cancel at finish') return release.promise;
      }),
    },
  });
  if (kind === 'abort' || kind === 'retry') {
    const result = ai.streamText({ ...options, model, abortSignal: controller.signal, onError() {} });
    const types = [];
    for await (const part of result.fullStream) {
      types.push(part.type);
      if (kind === 'abort' && part.type === 'text-delta') controller.abort();
    }
    assert.ok(types.includes('text-delta'));
    assert.ok(types.includes(kind === 'abort' ? 'abort' : 'finish'));
  } else if (kind === 'setup') {
    await assert.rejects(model.doStream({ prompt: [] }), error => error === failure);
  } else {
    const { stream } = await model.doStream({ prompt: [] });
    if (kind === 'cancel' || kind === 'cancel at finish') {
      const reader = stream.getReader();
      await reader.read();
      assert.equal((await reader.read()).value.delta, 'yes');
      assert.equal(events.length, 0);
      if (kind === 'cancel at finish') {
        const last = reader.read();
        await waitForUsage();
        const stop = reader.cancel();
        assert.equal(cancels, 1, 'a pending observer must not delay upstream cancellation');
        release.resolve();
        await stop;
        assert.equal((await last).done, true);
      } else {
        await reader.cancel();
      }
    } else if (kind === 'error') {
      await assert.rejects(Array.fromAsync(stream), error => error === failure);
    } else {
      assert.equal((await Array.fromAsync(stream)).length, 2);
    }
  }
  await waitForUsage();
  assert.equal(calls, kind === 'retry' ? 2 : 1);
  assert.equal(events.length, calls);
  assert.equal(cancels, Number(kind === 'cancel' || kind === 'abort' || kind === 'cancel at finish'));
  if (kind === 'cancel at finish') assert.equal(events[0].tokens.amount, 8);
  else assert.deepEqual(events[0].tokens, { coverage: 'missing' });
  if (kind === 'retry') assert.equal(events[1].tokens.amount, 8);
  for (const event of events) {
    assert.equal(event.requests.amount, 1);
    assert.deepEqual(event.credits, { coverage: 'reported', amount: 5 });
  }
}
console.log('Stream retry, setup failure, read failure, EOF, cancellation and abort reported once per attempt.');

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
