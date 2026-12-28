import assert from 'node:assert/strict';
import { AsyncEnvironment } from 'cascada-engine';

const env = new AsyncEnvironment(null);

async function run(source, kind, throws = true) {
  let encodedReads = 0;
  let byteReads = 0;
  const file = {
    mediaType: 'application/pdf',
    get base64() { encodedReads++; return 'UERG'; },
    get uint8Array() {
      byteReads++;
      if (throws) throw new Error('unused bytes');
      return Uint8Array.of(80, 68, 70);
    },
  };
  const item = kind === 'frozen' ? Object.freeze(file)
    : kind === 'projected' ? { mediaType: file.mediaType, base64: file.base64 } : file;
  let returned;
  try {
    returned = await env.renderScriptString(source, { authored: [item] });
  } catch (error) {
    if (!error.message.includes('unused bytes')) throw error;
    returned = 'unused bytes';
  }
  // Snapshot the counters before the host consumes the result.
  const result = Array.isArray(returned) ? 'file' : returned;
  const observed = { result, encodedReads, byteReads };
  console.log({ source, kind, throws, ...observed });
  if (Array.isArray(returned)) {
    assert.equal(returned[0].mediaType, 'application/pdf');
    assert.equal(returned[0].base64, 'UERG');
    assert.equal(byteReads, observed.byteReads);
  }
  return observed;
}

const selected = { result: 'file', encodedReads: 1, byteReads: 0 };
assert.deepEqual(await run('return authored[0].mediaType', 'plain'),
  { result: 'application/pdf', encodedReads: 0, byteReads: 0 });
assert.deepEqual(await run('return authored[0].base64', 'plain'), { ...selected, result: 'UERG' });
assert.deepEqual(await run('return authored', 'projected'), selected);
assert.deepEqual(await run('return [{ mediaType: authored[0].mediaType, base64: authored[0].base64 }]', 'plain'),
  selected);

const cases = [];
for (const kind of ['plain', 'frozen']) {
  cases.push(await run('return authored', kind));
  cases.push(await run('return authored', kind, false));
}
assert.deepEqual(cases, Array.from({ length: 4 }, () => ({ result: 'file', encodedReads: 0, byteReads: 0 })),
  'Passing the file through should keep base64 available without evaluating its getters');
