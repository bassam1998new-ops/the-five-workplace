// Serves the frozen prototypes on this computer only. No install needed: node prototype/serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + path.sep;
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', md: 'text/plain; charset=utf-8', txt: 'text/plain; charset=utf-8', xml: 'application/xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2' };

// The pictures in _blob have no file ending, so their kind is read from the first bytes.
export const kindOf = (file, body) => {
  const byName = TYPES[file.split('.').pop()];
  if (byName) return byName;
  const head = body.subarray(0, 12).toString('latin1');
  if (head.startsWith('RIFF')) return TYPES.webp;
  if (body[0] === 0xff) return TYPES.jpg;
  if (body[1] === 0x50) return TYPES.png;
  return head.startsWith('<') ? TYPES.svg : TYPES.mp4;
};

export const serve = (port = 0) =>
  new Promise((done, fail) => {
    const server = http.createServer((req, res) => {
      let file = path.resolve(ROOT, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (file + path.sep !== ROOT && !file.startsWith(ROOT)) return res.writeHead(403).end();
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) return res.writeHead(404).end('Not found');
      const body = fs.readFileSync(file);
      const headers = { 'content-type': kindOf(file, body), 'accept-ranges': 'bytes', 'cache-control': 'no-cache' };
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (!range) return res.writeHead(200, { ...headers, 'content-length': body.length }).end(body);
      const from = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
      const to = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
      return res.writeHead(206, { ...headers, 'content-length': to - from + 1, 'content-range': `bytes ${from}-${to}/${body.length}` }).end(body.subarray(from, to + 1));
    });
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () => done({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await serve(Number(process.argv[2]) || 8790);
  console.log(`Desktop app     ${url}project/Hub.dc.html\nAndroid app     ${url}android/index.html\niPhone app      ${url}ios/index.html\nMarketing site  ${url}marketing/index.html\nPress Ctrl+C to stop.`);
}
