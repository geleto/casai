import assert from 'node:assert/strict'
import { getEventListeners } from 'node:events'
import { setImmediate as nextTurn } from 'node:timers/promises'
import { experimental_streamSpeech as speech } from 'ai'
import { convertArrayToReadableStream } from 'ai/test'

const session = new AbortController()
let calls = 0, errors = 0
const model = {
  provider: 'test', modelId: 'speech', specificationVersion: 'v4',
  async doStream() {
    if (++calls % 3 === 0) throw Error('provider failure')
    return { stream: convertArrayToReadableStream([
      { type: 'audio', audio: Uint8Array.of(1, 2), audioFormat: { type: 'audio/pcm', rate: 16000 } },
      { type: 'finish' }
    ]) }
  }
}
for (let i = 0; i < 12; i++) {
  const text = new ReadableStream({ start(c) { c.enqueue('hello'); c.close() } })
  const result = speech({ model, text, abortSignal: session.signal })
  try { for await (const _ of result.fullStream) {} } catch {}
  try { await result.usage } catch (error) {
    assert.match(error.message, /provider failure/)
    errors++
  }
  await nextTurn()
  console.log(getEventListeners(session.signal, 'abort').length)
}
const retained = getEventListeners(session.signal, 'abort').length
session.abort()
assert.equal(calls, 12)
assert.equal(errors, 4)
assert.equal(retained, 0, 'Settled calls should release the session signal')
