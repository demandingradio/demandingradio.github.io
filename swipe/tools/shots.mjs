// Photographs apps at phone size for the cards: node swipe/tools/shots.mjs [folder ...]
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { phone, finish } from './phone.mjs'; import { serve } from './serve.mjs'; import { APPS } from '../apps.js';
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../shots'), want = process.argv.slice(2), jobs = APPS.filter(a => !want.length || want.includes(a.id)), s = await serve(0);
await Promise.all([0, 1, 2].map(async () => { for (let a; (a = jobs.shift());) { const p = await phone({ w: 390, h: 760, dpr: 1.5 }); try { await p.go(`http://127.0.0.1:${s.port}/${a.id}/`, 5200); await p.shot(path.join(out, a.id + '.jpg'), 72); console.log(a.id, p.errors.length ? p.errors.slice(0, 2) : 'ok'); } finally { await p.close(); } } }));
s.close(); await finish();
