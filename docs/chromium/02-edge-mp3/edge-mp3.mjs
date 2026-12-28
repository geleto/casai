import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const fixture = new URL('review-mp3-44100.mp3', import.meta.url);
const file = existsSync(fixture) ? fixture : new URL('../../../tests/fixtures/review-mp3-44100.mp3', import.meta.url);
const frames = readFileSync(file).subarray(357); // Skip ID3 and the MPEG Info frame.
assert.equal(frames.readUInt16BE(0), 0xfffb);
assert.equal(frames.length, 12539);
const first = Buffer.concat(Array(8).fill(frames));

const page = `<!doctype html>
<meta charset="utf-8">
<title>MP3 playback before HTTP completion</title>
<style>body { font: 17px/1.55 system-ui; max-width: 40em; margin: 7vh auto; } button { font: inherit; } audio { display: block; margin-top: 1em; }</style>
<h1>MP3 playback before HTTP completion</h1>
<p>The last chunk arrives after eight seconds. Reload to try the other player.</p>
<button>Audio element</button> <button>MediaSource</button>
<audio controls></audio>
<pre role="status"></pre>
<script>
const player = document.querySelector('audio');
const status = document.querySelector('pre');
const buttons = document.querySelectorAll('button');
const now = () => performance.now();
let started;
function log(text) {
  status.textContent += ((now() - started) / 1000).toFixed(2) + ' s   ' + text + '\\n';
}
function once(target, event) {
  return new Promise((resolve, reject) => {
    target.addEventListener(event, resolve, { once: true });
    target.addEventListener('error', reject, { once: true });
  });
}
async function appendReply() {
  const source = new MediaSource();
  const opened = once(source, 'sourceopen');
  const url = URL.createObjectURL(source);
  player.src = url;
  try {
    await opened;
    const buffer = source.addSourceBuffer('audio/mpeg');
    const response = await fetch('/reply');
    if (!response.ok) throw Error('HTTP ' + response.status);
    const reader = response.body.getReader();
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const updated = once(buffer, 'updateend');
        buffer.appendBuffer(value);
        await updated;
      }
    } finally { reader.releaseLock(); }
    source.endOfStream();
  } finally { URL.revokeObjectURL(url); }
}
buttons[1].disabled = !globalThis.MediaSource?.isTypeSupported('audio/mpeg');
for (const button of buttons) button.onclick = async () => {
  for (const other of buttons) other.disabled = true;
  started = now();
  log('Requesting audio');
  player.addEventListener('playing', () => log('Playing'), { once: true });
  setTimeout(() => log('At seven seconds, playback time is ' + player.currentTime.toFixed(2) + ' s'), 7000);
  try {
    if (button === buttons[0]) {
      player.src = '/reply';
      await player.play();
    } else await Promise.all([appendReply(), player.play()]);
  } catch (error) { log(String(error)); }
};
</script>`;

const server = createServer((request, response) => {
  if (request.url === '/') {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(page);
    return;
  }
  if (request.url !== '/reply') { response.writeHead(404).end(); return; }
  response.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, no-store', 'Accept-Ranges': 'none' });
  response.write(first);
  const timer = setTimeout(() => response.end(frames), 8000);
  response.on('close', () => clearTimeout(timer));
});
server.listen(0, '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port));
