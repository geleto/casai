// Offline feasibility check for docs/browser-model-access-plan.md.
// node tests/fixtures/relay-ticket-probe.mjs
// This local prototype is not a Casai export. Only one event loop owns the map.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

// The handler generates the ticket and validates the data-only schema.
function memoryTickets({ maxEntries = 1024 } = {}, now = Date.now) {
  if (!Number.isSafeInteger(maxEntries) || maxEntries < 1) throw new RangeError('Invalid capacity');
  const pending = new Map();
  function remove(key, entry) {
    if (pending.get(key) !== entry) return;
    pending.delete(key);
    clearTimeout(entry.timer);
  }
  return {
    async putIfAbsent(key, record) {
      const current = now();
      const ttl = record.expiresAt - current;
      if (!Number.isSafeInteger(ttl) || ttl <= 0 || ttl > 30_000) return false;
      if (pending.size >= maxEntries) {
        for (const [id, entry] of pending) {
          if (entry.expiresAt <= current) remove(id, entry);
        }
      }
      if (pending.size >= maxEntries || pending.has(key)) return false;
      const json = JSON.stringify(record);
      if (Buffer.byteLength(json) > 16 * 1024) return false;
      const entry = { expiresAt: record.expiresAt, json };
      entry.timer = setTimeout(() => remove(key, entry), ttl);
      entry.timer.unref();
      pending.set(key, entry);
      return true;
    },
    async take(key) {
      const entry = pending.get(key);
      if (!entry) return null;
      remove(key, entry); // No await before removal, even when reauthorization will wait.
      return entry.expiresAt > now() ? JSON.parse(entry.json) : null;
    },
  };
}

let time = 0;
const clock = () => time;
const store = memoryTickets({ maxEntries: 2 }, clock);
const issueId = () => randomBytes(32).toString('base64url');
function setup() {
  return {
    version: 1, identity: { user: 'alice', account: 'a', sessionRef: 'session-1' },
    origin: 'https://app.example', endpoint: 'https://app.example/api/ai', name: 'narrator',
    provider: 'example', model: 'speaker', policyRevision: '3',
    operation: 'streamSpeech', route: 'relay', settings: { voice: 'approved' },
    binding: { id: 'speech-eu', revision: '4' }, expiresAt: time + 30_000,
  };
}

for (const maxEntries of [0, -1, 0.5, Infinity, NaN]) {
  assert.throws(() => memoryTickets({ maxEntries }), RangeError);
}
const invalid = issueId();
for (const lifetime of [0, -1, 30_001]) {
  assert.equal(await store.putIfAbsent(invalid, { ...setup(), expiresAt: time + lifetime }), false);
}
const oversized = { ...setup(), settings: { voice: '\u2606'.repeat(6000) } };
assert.equal(await store.putIfAbsent(invalid, oversized), false);
assert.equal(await store.take(invalid), null);
console.log('Invalid capacities, out-of-range lifetimes and oversized UTF-8 snapshots rejected.');

const key = issueId();
const original = setup();
const writes = await Promise.all(Array.from({ length: 32 }, () => store.putIfAbsent(key, original)));
assert.equal(writes.filter(Boolean).length, 1);
original.settings.voice = 'changed';
const reads = await Promise.all(Array.from({ length: 128 }, () => store.take(key)));
assert.deepEqual(reads.filter(Boolean), [setup()]);
assert.equal(await store.take(key), null);
console.log('32 competing writes, 128 takes, one original snapshot returned.');

// Force expiry by clock before the actual Node timers run.
const [first, second, third] = [issueId(), issueId(), issueId()];
assert.equal(await store.putIfAbsent(first, setup()), true);
assert.equal(await store.putIfAbsent(second, setup()), true);
assert.equal(await store.putIfAbsent(third, setup()), false);
assert.deepEqual(await store.take(first), setup());
assert.equal(await store.putIfAbsent(third, setup()), true);
time += 30_000;
assert.equal(await store.putIfAbsent(issueId(), setup()), true);
assert.equal(await store.take(second), null);
assert.equal(await store.take(third), null);
const expiring = issueId();
assert.equal(await store.putIfAbsent(expiring, setup()), true);
time += 30_000;
assert.equal(await store.take(expiring), null);
console.log('Overflow preserved existing tickets. Clock expiry blocked redemption and freed capacity.');

const other = memoryTickets({}, clock);
const workerKey = issueId();
assert.equal(await store.putIfAbsent(workerKey, setup()), true);
assert.equal(await other.take(workerKey), null);
assert.deepEqual(await store.take(workerKey), setup());
console.log('Another store cannot redeem the ticket. All workers must share the same state.');

// Model the admission order. No real network, authentication or quota store.
let reservations = 0, releases = 0;
async function upgrade(key, current, onReserve) {
  const saved = await store.take(key);
  if (!saved) return false;
  await Promise.resolve();
  if (current.revoked || current.identity.user !== saved.identity.user ||
      current.identity.account !== saved.identity.account ||
      current.binding.id !== saved.binding.id || current.binding.revision !== saved.binding.revision ||
      current.origin !== saved.origin || current.endpoint !== saved.endpoint ||
      current.operation !== saved.operation || current.name !== saved.name ||
      current.policyRevision !== saved.policyRevision || current.model !== saved.model ||
      current.provider !== saved.provider || current.route !== saved.route ||
      current.settings.voice !== saved.settings.voice ||
      saved.expiresAt <= clock()) return false;
  reservations++;
  await onReserve?.();
  if (saved.expiresAt <= clock()) {
    releases++; // This prototype still owns dispatch exclusively and has sent nothing.
    return false;
  }
  return true;
}
for (const change of [
  { revoked: true }, { identity: { user: 'alice', account: 'b' } },
  { binding: { id: 'speech-eu', revision: '5' } }, { settings: { voice: 'other' } },
  { origin: 'https://elsewhere.example' }, { endpoint: '/different' }, { name: 'other' },
  { policyRevision: '4' }, { operation: 'streamTranscription' }, { route: 'grant' },
  { model: 'other' }, { provider: 'other' },
]) {
  const id = issueId();
  assert.equal(await store.putIfAbsent(id, setup()), true);
  assert.equal(await upgrade(id, { ...setup(), ...change }), false);
  assert.equal(await upgrade(id, setup()), false);
}
assert.equal(reservations, 0);
const accepted = issueId();
assert.equal(await store.putIfAbsent(accepted, setup()), true);
const results = await Promise.all(Array.from({ length: 32 }, () => upgrade(accepted, setup())));
assert.equal(results.filter(Boolean).length, 1);
assert.equal(reservations, 1);
console.log('Changed or revoked bindings admitted no work. Concurrent valid upgrades reserved once.');

const delayed = issueId();
assert.equal(await store.putIfAbsent(delayed, setup()), true);
assert.equal(await upgrade(delayed, setup(), () => { time += 30_000; }), false);
assert.equal(await upgrade(delayed, setup()), false);
assert.equal(reservations, 2);
assert.equal(releases, 1);
console.log('Expiry during reservation released the undispatched hold and left the ticket consumed.');
