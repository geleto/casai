import assert from 'node:assert/strict'
import { experimental_streamSpeech as speech } from 'ai'

const observed = []
for (const mode of ['early finish', 'provider cancels', 'input EOF']) {
  let cancels = 0, owner, reason
  const input = new ReadableStream({
    start(c) {
      owner = c
      c.enqueue('first')
      if (mode === 'input EOF') c.close()
    },
    cancel(value) { cancels++; reason = value }
  }, { highWaterMark: 0 })
  const format = { type: 'audio/pcm', rate: 16000 }
  const model = {
    provider: 'test', modelId: 'speech', specificationVersion: 'v4',
    async doStream({ text }) {
      const reader = text.getReader()
      try {
        await reader.read()
        if (mode === 'provider cancels') await reader.cancel('enough text')
      } finally { reader.releaseLock() }
      return { stream: new ReadableStream({ start(c) {
        c.enqueue({ type: 'audio', audio: Uint8Array.of(1, 2), audioFormat: format })
        c.enqueue({ type: 'finish', usage: { outputTokens: 1 } })
        c.close()
      } }) }
    }
  }
  const result = speech({ model, text: input, outputFormat: format })
  const bytes = []
  for await (const part of result.audioStream) bytes.push(...part)
  const usage = await result.usage
  await new Promise(resolve => setTimeout(resolve, 0))
  console.log({ mode, bytes, outputTokens: usage.outputTokens, locked: input.locked, cancels, reason })
  assert.deepEqual(bytes, [1, 2])
  assert.equal(usage.outputTokens, 1)
  observed.push([mode, input.locked, cancels])
  if (mode === 'early finish' && input.locked) owner.close() // Release the test source.
}
assert.deepEqual(observed, [
  ['early finish', false, 1],
  ['provider cancels', false, 1],
  ['input EOF', false, 0]
])
