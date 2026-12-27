// Offline decision probe for docs/browser-model-access-review.md.
// node tests/fixtures/http-request-id-probe.mjs  (Node 24)
// A rejected duplicate never obtains data, an acknowledgement or a quota from its predecessor.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

// This test owns one Map on one event loop and advances a monotonic clock.
function recentRequestIds({ capacity = 16_384, retention = 300_000, now }) {
  const claimed = new Map();
  return (_user, id) => {
    const current = now();
    for (const [key, until] of claimed) {
      if (until > current) break;
      claimed.delete(key);
    }
    if (claimed.has(id)) return false;
    if (claimed.size >= capacity) claimed.delete(claimed.keys().next().value);
    // The check and insertion must not yield to another caller.
    claimed.set(id, current + retention);
    return true;
  };
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
async function submit(input, claimRequestId, work) {
  if (typeof input.id !== 'string' || input.id.length !== 36 || !uuid.test(input.id)) return 400;
  if (!input.owner) return 401;
  if (input.operation === 'transport') return 200;
  if (!input.allowed) return 403;
  let result;
  try {
    result = await claimRequestId(input.owner, 'post:' + input.id);
  } catch {
    return 503;
  }
  if (result === false) return 409;
  if (result !== true) return 503;
  if (input.signal?.aborted) return 'aborted';
  return work(input);
}

async function checkLocal() {
  let time = 0;
  let charges = 0;
  const settings = { retention: 300_000, now: () => time };
  const local = recentRequestIds(settings);
  const a = { owner: 'member', id: randomUUID(), allowed: true, operation: 'language', prompt: 'hello' };
  const run = (input, claim = local) => submit(input, claim, () => { charges++; return 200; });
  for (const id of [null, '', '1', 'invalid', a.id + ', ' + a.id, a.id + '\n']) {
    assert.equal(await run({ ...a, id }), 400);
  }
  assert.equal(await run({ ...a, allowed: false }), 403);
  const transport = { ...a, operation: 'transport', allowed: false };
  assert.equal(await run({ ...transport, id: 'invalid' }), 400);
  assert.equal(await run({ ...transport, owner: undefined }), 401);
  assert.equal(await run({ ...a, allowed: false, id: 'invalid' }), 400);
  assert.equal(await run(transport), 200);
  assert.equal(charges, 0);
  const gate = Promise.withResolvers();
  const started = Promise.withResolvers();
  const first = submit(a, local, async () => {
    charges++;
    started.resolve();
    await gate.promise;
    return 'original result';
  });
  await started.promise;
  const racing = await Promise.all(Array.from({ length: 64 }, () => run(a)));
  assert.ok(racing.every(status => status === 409));
  gate.resolve();
  assert.equal(await first, 'original result');
  assert.equal(await run({ ...a, allowed: false }), 403);
  assert.equal(await run({ ...a, prompt: 'different' }), 409);
  assert.equal(await run({ ...a, operation: 'grant' }), 409);
  assert.equal(await run({ ...a, id: randomUUID() }), 200);
  assert.equal(charges, 2);
  time += 1000;
  assert.equal(await run(a), 409); // A duplicate must not extend the retention window.
  time = settings.retention - 1;
  assert.equal(await run(a), 409);
  time++;
  assert.equal(await run(a), 200);
  assert.equal(await run(a, recentRequestIds(settings)), 200);
  assert.equal(charges, 4);
  console.log('64 concurrent duplicates blocked. Expiry and another handler each permitted reuse.');

  const firstId = randomUUID();
  const secondId = randomUUID();
  const full = recentRequestIds(settings);
  assert.equal(full('user', firstId), true);
  assert.equal(full('user', secondId), true);
  for (let i = 2; i < 16_384; i++) assert.equal(full('user', randomUUID()), true);
  assert.equal(full('user', firstId), false);
  assert.equal(full('user', randomUUID()), true);
  assert.equal(full('user', secondId), false);
  assert.equal(full('user', firstId), true);
  console.log('Bounded cache admitted new work at capacity and evicted the oldest key.');

  const logged = recentRequestIds(settings);
  const lost = async (...args) => {
    logged(...args);
    throw new Error('Lost acknowledgement');
  };
  charges = 0;
  assert.equal(await run(a, lost), 503);
  assert.equal(await run(a, logged), 409);
  assert.equal(await run(a, async () => undefined), 503);
  assert.equal(await run(a, async () => { throw new Error('Full'); }), 503);
  const cancel = new AbortController();
  const b = { ...a, id: randomUUID(), signal: cancel.signal };
  const slow = async (...args) => {
    const ok = logged(...args);
    cancel.abort();
    return ok;
  };
  assert.equal(await run(b, slow), 'aborted');
  assert.equal(await run(b, logged), 409);
  assert.equal(charges, 0);
  console.log('Store failure, lost acknowledgements, invalid replies and cancellation did not dispatch work.');

  // A quota refusal can release its hold without relinquishing the HTTP claim.
  const refused = { ...a, id: randomUUID() };
  assert.equal(await submit(refused, logged, () => 'quota denied'), 'quota denied');
  assert.equal(await run(refused, logged), 409);
  assert.equal(charges, 0);
  assert.equal(await run({ ...refused, id: randomUUID() }, logged), 200);
  assert.equal(charges, 1);
}

function compete() {
  const { path, shared, ids } = workerData;
  const db = new DatabaseSync(path);
  try {
    db.exec('PRAGMA busy_timeout=10000');
    const claim = db.prepare(
      'INSERT INTO claims(owner, id, expires) VALUES(?, ?, unixepoch() + 300) ' +
      'ON CONFLICT(owner, id) DO UPDATE SET expires = excluded.expires WHERE claims.expires <= unixepoch()',
    );
    const barrier = new Int32Array(shared);
    parentPort.postMessage('ready');
    if (Atomics.wait(barrier, 0, 0, 15_000) === 'timed-out') throw new Error('Worker barrier timed out');
    const claimRequestId = (user, key) => claim.run(user, key).changes === 1;
    parentPort.postMessage(ids.filter(id => claimRequestId('member', 'post:' + id)));
  } finally { db.close(); }
}

async function checkShared() {
  const directory = await mkdtemp(join(tmpdir(), 'casai-requests-'));
  const path = join(directory, 'claims.sqlite');
  const workers = [];
  let db;
  try {
    db = new DatabaseSync(path);
    db.exec('CREATE TABLE claims (owner TEXT, id TEXT, expires INTEGER NOT NULL, PRIMARY KEY (owner, id))');
    const ids = Array.from({ length: 64 }, () => randomUUID());
    db.prepare('INSERT INTO claims VALUES (?, ?, 0)').run('member', 'post:' + ids[0]);
    const shared = new SharedArrayBuffer(4);
    let waiting = 0;
    const run = order => new Promise((resolve, reject) => {
      const worker = new Worker(new URL(import.meta.url), { workerData: { path, shared, ids: order } });
      workers.push(worker);
      let winners;
      worker.on('error', reject);
      worker.on('message', data => {
        if (data !== 'ready') { winners = data; return; }
        if (++waiting === 2) {
          const barrier = new Int32Array(shared);
          Atomics.store(barrier, 0, 1);
          Atomics.notify(barrier, 0);
        }
      });
      worker.on('exit', code => {
        if (code || !winners) reject(new Error('Worker failed'));
        else resolve(winners);
      });
    });
    const winners = await Promise.all([run(ids), run(ids.toReversed())]);
    assert.deepEqual(winners.flat().sort(), [...ids].sort());
    assert.equal(db.prepare('SELECT count(*) AS n FROM claims').get().n, ids.length);
    console.log('Two SQLite connections, 128 claims, one winner per ID including a previously expired ID.');
  } finally {
    await Promise.all(workers.map(worker => worker.terminate()));
    db?.close();
    await rm(path, { force: true });
    await rmdir(directory);
  }
}

if (isMainThread) {
  await checkLocal();
  await checkShared();
} else {
  compete();
}
