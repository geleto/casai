import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { Experimental_MockStreamingSpeechModelV4 } from 'ai/test';
import { SpeechGenerator } from 'casai';

// Simulate a browser that never consults Transformer.cancel. Keep both the
// constructor and Casai's cached feature detection in this process.
globalThis.TransformStream = class extends TransformStream {
  constructor(transformer = {}, ...strategies) {
    super(Object.create(transformer, { cancel: { value: undefined } }), ...strategies);
  }
};

const started = Promise.withResolvers();
const model = new Experimental_MockStreamingSpeechModelV4({
  async doStream({ abortSignal }) {
    const aborted = new Promise(resolve => abortSignal.addEventListener('abort', resolve, { once: true }));
    started.resolve(abortSignal);
    await aborted;
    throw abortSignal.reason;
  },
});
// With only a string and no application signal, reader cancellation is the
// sole way to reach a provider that has not returned its stream yet.
const result = await SpeechGenerator.asStream({ model })('speak');
const reader = result.audioStream.getReader();
const pending = reader.read();
const signal = await started.promise;
const reason = Error('stop playback');
const failed = assert.rejects(result.usage, error => error === reason);
await reader.cancel(reason);
reader.releaseLock();
assert.equal(signal.reason, reason);
assert.equal((await pending).done, true);
await failed;
assert.equal(getEventListeners(signal, 'abort').length, 0);
