import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { parseJsonEventStream } from '@ai-sdk/provider-utils';
import { z } from 'zod';
import { createParser } from 'eventsource-parser';

async function check(lineEnd) {
  const event = 'data: 1' + lineEnd + lineEnd;
  const direct = [];
  const parser = createParser({ onEvent(message) { direct.push(message.data); } });
  parser.feed(event);
  const parserReady = direct.length === 1;
  parser.feed(': keepalive\n\n');
  assert.deepEqual(direct, ['1']);
  const bytes = new TextEncoder();
  let source;
  const stream = new ReadableStream({ start(controller) { source = controller; } });
  const reader = parseJsonEventStream({ stream, schema: z.number() }).getReader();
  const first = reader.read();
  source.enqueue(bytes.encode(event));
  // The server is waiting for the client to process this event.
  const ready = await Promise.race([first.then(() => true), delay(300, false)]);
  source.enqueue(bytes.encode(': keepalive\n\n'));
  source.close();
  const { value } = await first;
  assert.ok(value.success);
  assert.equal(value.value, 1);
  assert.ok((await reader.read()).done);
  console.log({ lineEnd, parserReady, ready });
  return parserReady && ready;
}

assert.ok(await check('\n'));
assert.ok(await check('\r\n'));
assert.ok(await check('\r'), 'A complete CR-delimited event should arrive before the next write');
