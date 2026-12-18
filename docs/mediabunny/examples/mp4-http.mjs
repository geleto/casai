import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { Input, UrlSource, MP4, EncodedPacketSink } from 'mediabunny';

const clip = await readFile(new URL('../../../tests/fixtures/review-chrome-aac.mp4', import.meta.url));
const server = createServer((request, response) => {
  if (request.url === '/sized') response.setHeader('Content-Length', clip.length);
  response.write(clip.subarray(0, 4096));
  setTimeout(() => response.end(clip.subarray(4096)), 200);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');

try {
  for (const path of ['/unsized', '/sized']) {
    const url = 'http://127.0.0.1:' + server.address().port + path;
    const source = new UrlSource(url, { maxCacheSize: 8192 });
    const input = new Input({ source, formats: [MP4] });
    try {
      const track = await input.getPrimaryAudioTrack();
      const first = await new EncodedPacketSink(track).getFirstPacket();
      console.log(path, 'first packet', first.data.length, 'bytes');
    } catch (error) {
      console.log(path, error.message);
    } finally {
      input.dispose();
    }
  }
} finally {
  server.close();
}
