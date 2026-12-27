// Local browser experiment for docs/browser-model-access-review.md.
// node tests/fixtures/relay-access-probe.mjs
// Each socket gets one mock operation. No model backend or provider is involved.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { launchRecorderBrowser } from './recorder-browser.mjs';

const require = createRequire(import.meta.url);
const { wsServer: WebSocketServer } = createRequire(require.resolve('playwright'))('playwright-core/lib/utilsBundle');
const wss = new WebSocketServer({ noServer: true, maxPayload: 2048 });
const users = new Map([['laptop', 'alice'], ['phone', 'alice']]);
const permissions = new Map([['alice', 'pro']]);
const basic = { writer: 'small' };
const pro = { writer: 'large', narrator: 'speech' };
let remaining = 20, starts = 0, frames = 0, setups = 0;
const login = request => /^sid=(laptop|phone)$/.exec(request.headers.cookie ?? '')?.[1];
const probes = [];
// Count actual deliveries independently of the number of fetch() calls.
const deliveries = [];
const requestIds = new Set();
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
let protectGrants = false;
let grants = 0;
let loseNextResponse = false;
let writerResponse;
let transport = 'ws-v1';
const accessError = {
  type: 'error',
  error: { code: 'access_denied', message: 'Operation denied.' },
};
const quotaError = {
  type: 'error',
  error: {
    code: 'quota_exceeded', message: 'Daily allowance exceeded.',
    blocked: [{ metric: 'requests', required: 1, resetsAt: '2026-12-24T00:00:00.000Z' }],
  },
};
async function handleSetup(request, response) {
  if (request.headers.origin !== origin || !users.has(login(request))) {
    response.writeHead(403).end();
    return;
  }
  const id = request.headers['x-casai-request'];
  if (!uuid.test(id)) {
    response.writeHead(400).end();
    return;
  }
  const body = [];
  for await (const chunk of request) body.push(chunk);
  const input = JSON.parse(Buffer.concat(body).toString());
  if (input?.version !== 1 || Object.keys(input).length !== 2 ||
      !['writer', 'transport', 'mockGrant', 'mockRelay'].includes(input.operation)) {
    response.writeHead(400).end();
    return;
  }
  deliveries.push({ ...input, id });
  if (input.operation === 'mockGrant') {
    // Claim before mock issuance, even when the response will be lost.
    const key = JSON.stringify([users.get(login(request)), id]);
    if (protectGrants && requestIds.has(key)) {
      response.writeHead(409, { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: { code: 'duplicate_request' } }));
      return;
    }
    if (protectGrants) requestIds.add(key);
    grants++;
  }
  if (loseNextResponse) {
    loseNextResponse = false;
    response.destroy();
    return;
  }
  response.setHeader('Cache-Control', 'no-store');
  if (input.operation === 'mockRelay') {
    response.writeHead(422, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ error: { code: 'relay_unavailable', message: 'Streaming speech requires a relay.' } }));
    return;
  }
  if (input.operation === 'writer') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'X-Casai-Live': transport });
    response.write('data: first\n\n');
    writerResponse = response;
    return;
  }
  const answer = input.operation === 'transport' ? { transport } : { grant: 'test-only' };
  response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(answer));
}
const server = createServer((request, response) => {
  if (request.method === 'POST' && request.url === '/ai') {
    if (request.headers['x-casai-request'] !== undefined) {
      handleSetup(request, response).catch(() => response.destroy());
      return;
    }
    // Observe the difference between HTTP credentials and the socket handshake.
    probes.push({ login: login(request), authorization: !!request.headers.authorization });
    response.writeHead(204).end();
    return;
  }
  response.setHeader('content-type', 'text/html');
  response.end('<!doctype html><title>Local relay test</title>');
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
server.on('upgrade', (request, socket, head) => {
  const ref = login(request);
  const subject = users.get(ref);
  if (!subject || request.headers.origin !== origin || request.url !== '/ai' ||
      request.headers['sec-websocket-protocol'] !== 'casai-live') {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
    return;
  }
  probes.push({ login: ref, authorization: !!request.headers.authorization });
  wss.handleUpgrade(request, socket, head, peer => {
    let state = 'start';
    const timeout = setTimeout(() => peer.close(1008, 'start timeout'), 1000);
    peer.on('close', () => clearTimeout(timeout));
    peer.on('error', () => {});
    peer.on('message', data => {
      if (peer.readyState !== peer.OPEN) return;
      if (state === 'ready' && data.toString() === 'media') {
        frames++;
        state = 'done';
        peer.send('audio');
        return peer.close();
      }
      if (state !== 'start' || data.toString() !== 'start narrator') {
        return peer.close(1008, 'bad order');
      }
      clearTimeout(timeout);
      setups++;
      const models = permissions.get(subject) === 'pro' ? pro : basic;
      const denied = users.get(ref) !== subject || !models.narrator;
      if (denied || remaining === 0) {
        peer.send(JSON.stringify(denied ? accessError : quotaError));
        return peer.close(1008, 'declined');
      }
      // A single event loop models the app's atomic allowance check.
      remaining--;
      starts++;
      state = 'ready';
      peer.send('ready');
    });
  });
});

let browser;
try {
  browser = await launchRecorderBrowser();
  async function client(ref) {
    const context = await browser.newContext();
    if (ref) await context.addCookies([{ name: 'sid', value: ref, url: origin, httpOnly: true }]);
    const page = await context.newPage();
    await page.goto(origin);
    return page;
  }
  const laptop = await client('laptop');
  const phone = await client('phone');
  const guest = await client();
  const run = (page, action = 'normal') => page.evaluate(mode => new Promise((resolve, reject) => {
    const protocol = mode === 'handoff' ? 'casai-relay' : 'casai-live';
    const socket = new WebSocket('ws://' + location.host + '/ai', protocol);
    const timer = setTimeout(() => reject(new Error('Browser timeout')), 5000);
    const received = [];
    socket.onopen = () => {
      if (mode === 'silent') return;
      socket.send(mode === 'early' ? 'media' : 'start narrator');
      if (mode === 'duplicate') socket.send('start narrator');
    };
    socket.onmessage = event => {
      received.push(event.data);
      if (event.data === 'ready' && mode === 'normal') socket.send('media');
    };
    socket.onclose = event => {
      clearTimeout(timer);
      resolve({ received, code: event.code, reason: event.reason });
    };
  }), action);
  const status = await laptop.evaluate(() => fetch('/ai', {
    method: 'POST', credentials: 'omit', headers: { Authorization: 'Bearer fixture' },
  }).then(response => response.status));
  assert.equal(status, 204);
  assert.deepEqual((await run(laptop)).received, ['ready', 'audio']);
  assert.deepEqual(probes, [
    { login: undefined, authorization: true },
    { login: 'laptop', authorization: false },
  ]);
  console.log(browser.browserType().name(), browser.version(), 'HTTP with bearer and no cookie. Socket with cookie and no bearer.');
  const rejected = await run(guest);
  assert.equal(rejected.code, 1006);
  assert.equal(rejected.reason, '');
  assert.deepEqual(rejected.received, []);
  // A cookie cannot rescue a handoff without a ticket.
  assert.equal((await run(laptop, 'handoff')).code, 1006);
  assert.equal((await run(phone, 'early')).reason, 'bad order');
  assert.equal((await run(phone, 'silent')).reason, 'start timeout');
  assert.equal(setups, 1);
  assert.equal(starts, 1);
  assert.equal(frames, 1);
  assert.equal((await run(laptop, 'duplicate')).reason, 'bad order');
  assert.equal(starts, 2);
  assert.equal(frames, 1);
  console.log('Browser hid the HTTP status on handshake denial. Missing, duplicate and premature frames blocked.');
  permissions.set('alice', 'basic');
  for (const result of await Promise.all([run(phone), run(laptop)])) {
    assert.equal(result.reason, 'declined');
    assert.deepEqual(result.received, [JSON.stringify(accessError)]);
  }
  assert.equal(starts, 2);
  permissions.set('alice', 'pro');
  remaining = 1;
  const race = await Promise.all([run(laptop), run(phone)]);
  const declined = race.filter(event => event.reason === 'declined');
  assert.equal(declined.length, 1);
  assert.deepEqual(declined[0].received, [JSON.stringify(quotaError)]);
  assert.equal(race.filter(event => event.received.includes('audio')).length, 1);
  assert.equal(starts, 3);
  assert.equal(frames, 2);
  users.delete('phone');
  assert.equal((await run(phone)).code, 1006);
  assert.deepEqual((await run(laptop)).received, [JSON.stringify(quotaError)]);
  assert.deepEqual([remaining, starts, frames], [0, 3, 2]);
  remaining = 1;
  assert.deepEqual((await run(laptop)).received, ['ready', 'audio']);
  assert.equal(remaining, 0);
  assert.equal(starts, 4);
  assert.equal(frames, 3);
  console.log('Two logins shared the downgrade and last allowance. Retiring one left the other active.');

  // Learn the transport from a still-open text response.
  const learn = async (op, id) => laptop.evaluate(async ({ op, id }) => {
    const response = await fetch('/ai', {
      method: 'POST', redirect: 'error',
      headers: { 'X-Casai-Request': id ?? crypto.randomUUID(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ version: 1, operation: op }),
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 400) return 'bad request';
    if (response.headers.get('Cache-Control') !== 'no-store') throw new Error('Cacheable setup response');
    if ([409, 422].includes(response.status)) return { status: response.status, body: await response.json() };
    if (!response.ok) throw new Error('Rejected test request');
    if (op === 'writer') {
      window.writerBody = response.body;
      return response.headers.get('X-Casai-Live');
    }
    return response.json();
  }, { op, id });
  remaining = 2;
  assert.equal(await learn('writer'), 'ws-v1');
  assert.equal(writerResponse.writableEnded, false);
  assert.deepEqual((await run(laptop)).received, ['ready', 'audio']);
  assert.deepEqual(deliveries.map(item => item.operation), ['writer']);
  writerResponse.end();
  await laptop.evaluate(() => new Response(window.writerBody).text());
  assert.equal(remaining, 1);

  transport = 'http-v1';
  const hint = await learn('writer');
  assert.equal(hint, 'http-v1');
  writerResponse.end();
  await laptop.evaluate(() => new Response(window.writerBody).text());
  const before = setups;
  const refusal = hint === 'http-v1' ? await learn('mockRelay') : await run(laptop);
  assert.deepEqual(refusal, {
    status: 422, body: { error: { code: 'relay_unavailable', message: 'Streaming speech requires a relay.' } },
  });
  assert.equal(setups, before);
  transport = 'ws-v1';

  for (const body of [{ version: 1, operation: 'transport', model: 'narrator' }, { v: 1, op: 'transport' }]) {
    const invalid = await laptop.evaluate(data => fetch('/ai', {
      method: 'POST',
      headers: { 'X-Casai-Request': crypto.randomUUID(), 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(response => response.status), body);
    assert.equal(invalid, 400);
  }
  assert.equal(remaining, 1);

  assert.equal(await learn('mockGrant', '1'), 'bad request');
  assert.equal(grants, 0);
  // A reused connection may trigger a browser retry. Also check a deliberate repeat so
  // the protection is exercised on browsers that simply surface the dropped connection.
  for (const [op, protect] of [['transport', false], ['mockGrant', false], ['mockGrant', true]]) {
    protectGrants = protect;
    grants = 0;
    assert.deepEqual(await learn('transport'), { transport: 'ws-v1' });
    deliveries.length = 0;
    loseNextResponse = true;
    const result = await learn(op).catch(error => {
      if (!/Failed to fetch|NetworkError/.test(error.message)) throw error;
      return null;
    });
    assert.ok(deliveries.length >= 1);
    const id = deliveries[0].id;
    assert.match(id, uuid);
    for (const body of deliveries) assert.deepEqual(body, { version: 1, operation: op, id });
    const conflict = { status: 409, body: { error: { code: 'duplicate_request' } } };
    if (result) {
      assert.ok(deliveries.length >= 2);
      if (protect) assert.deepEqual(result, conflict);
      else assert.deepEqual(result, op === 'transport' ? { transport: 'ws-v1' } : { grant: 'test-only' });
    }
    assert.equal(remaining, 1);
    console.log(op, 'protected:', protect, 'one fetch, HTTP deliveries:', deliveries.length, 'issuances:', grants);
    if (op === 'mockGrant') assert.equal(grants, protect ? 1 : deliveries.length);
    if (protect) {
      assert.deepEqual(await learn(op, id), conflict);
      assert.equal(grants, 1);
      const two = await Promise.all([learn(op), learn(op)]);
      assert.deepEqual(two, [{ grant: 'test-only' }, { grant: 'test-only' }]);
      assert.equal(grants, 3);
      assert.equal(requestIds.size, 3);
    }
    if (op === 'transport' && result) {
      assert.deepEqual((await run(laptop)).received, ['ready', 'audio']);
      assert.equal(remaining, 0);
      remaining = 1;
    }
  }
} finally {
  writerResponse?.end();
  await browser?.close();
  for (const client of wss.clients) client.terminate();
  wss.close();
  server.close();
  server.closeAllConnections();
}
