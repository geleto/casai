import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { Input, UrlSource, MP4, EncodedPacketSink } from 'mediabunny';

const clip = await readFile(new URL('./chrome.mp4', import.meta.url));
const server = createServer((request, response) => {
  // Both routes ignore Range and serve the same recording in two chunks.
  response.setHeader('Content-Type', 'audio/mp4');
  if (request.url === '/sized') response.setHeader('Content-Length', clip.length);
  response.write(clip.subarray(0, 4096));
  setTimeout(() => response.end(clip.subarray(4096)), 250);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');

async function check(path, options) {
  const url = 'http://127.0.0.1:' + server.address().port + path;
  const source = new UrlSource(url, options);
  let bytesRead = 0;
  source.on('read', ({ end }) => { bytesRead = Math.max(bytesRead, end); });
  const input = new Input({ source, formats: [MP4] });
  try {
    const track = await input.getPrimaryAudioTrack();
    console.log(path, 'found audio track after', bytesRead, 'of', clip.length, 'bytes');
    const first = await new EncodedPacketSink(track).getFirstPacket();
    console.log('  First packet:', first.data.length, 'bytes at file offset', clip.indexOf(first.data));
  } catch (error) {
    console.log('  Error:', error.message);
  } finally {
    input.dispose();
  }
}

try {
  for (const options of [{}, { maxCacheSize: 8192 }]) {
    console.log(options.maxCacheSize ? '\n8 KiB cache' : 'Default cache');
    await check('/unsized', options);
    await check('/sized', options);
  }
} finally {
  server.close();
}
