// A small server for trying the site on this computer: node swipe/tools/serve.mjs [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', wasm: 'application/wasm' };
export const serve = port => new Promise(ok => {
  const s = http.createServer((q, r) => {
    let p = path.normalize(path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (p !== ROOT && !p.startsWith(ROOT + path.sep)) { r.writeHead(403).end(); return; }
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) { if (!q.url.split('?')[0].endsWith('/')) { r.writeHead(301, { location: q.url.split('?')[0] + '/' }).end(); return; } p = path.join(p, 'index.html'); }
    if (!fs.existsSync(p)) { r.writeHead(404).end('Not here'); return; }
    r.writeHead(200, { 'content-type': TYPES[path.extname(p).slice(1).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(p).pipe(r);
  });
  s.listen(port, '127.0.0.1', () => ok({ port: s.address().port, close: () => { s.closeAllConnections(); s.close(); } }));
});
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const { port } = await serve(+(process.argv[2] ?? 8841)); console.log(`http://127.0.0.1:${port}/swipe/`); }
