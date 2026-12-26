// Search for a way to light each plate, using only its tray. Prints how often a random-restart
// search finds one: a rough measure of how hard the plate is, and proof that it can be done.
const { O, PLATES, scene, score } = require('./lib.js');
const which = process.argv[2], tries = +(process.argv[3] || 120);
let seed = 12345; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

function pointOnLight(p, pieces) {
  const r = O.trace(scene(p, pieces), { rays: 5 }), s = r.segs, ws = [];
  let tot = 0;
  for (let i = 0; i < s.length; i += 6) { const w = s[i + 5] * Math.hypot(s[i + 2] - s[i], s[i + 3] - s[i + 1]); ws.push(w); tot += w; }
  let k = rnd() * tot, i = 0;
  for (; i < ws.length - 1; i++) { k -= ws[i]; if (k <= 0) break; }
  const t = 0.1 + rnd() * 0.8;
  return [s[i * 6] + (s[i * 6 + 2] - s[i * 6]) * t, s[i * 6 + 1] + (s[i * 6 + 3] - s[i * 6 + 1]) * t];
}
function fits(p, pieces, pc) { return !O.blocked(scene(p, pieces.filter((q) => q !== pc)), pc); }

function attempt(p, kinds) {
  const pieces = [];
  for (const k of kinds) {
    for (let n = 0; n < 30; n++) {
      const [x, y] = pointOnLight(p, pieces);
      const pc = { kind: k, x, y, a: rnd() * Math.PI * 2 };
      if (fits(p, pieces, pc)) { pieces.push(pc); break; }
    }
  }
  let cur = score(p, pieces).s, sig = 1;
  for (let it = 0; it < 700; it++) {
    if (!pieces.length) break;
    const pc = pieces[Math.floor(rnd() * pieces.length)], old = [pc.x, pc.y, pc.a];
    const m = rnd();
    if (m < 0.4) pc.a += gauss() * 0.12 * sig;
    else if (m < 0.8) { pc.x += gauss() * 30 * sig; pc.y += gauss() * 30 * sig; }
    else { pc.a += gauss() * 0.02; pc.x += gauss() * 4; pc.y += gauss() * 4; }
    if (!fits(p, pieces, pc)) { [pc.x, pc.y, pc.a] = old; continue; }
    const sc = score(p, pieces);
    if (sc.s >= cur) { cur = sc.s; if (sc.ok) return pieces; } else [pc.x, pc.y, pc.a] = old;
    sig = Math.max(0.15, sig * 0.997);
  }
  return null;
}
// try using fewer pieces first: the smallest set that can light the plate
function subsets(tray) {
  const all = []; for (const k in tray) for (let i = 0; i < (tray[k] === 'inf' ? 0 : tray[k]); i++) all.push(k);
  const out = new Set();
  for (let m = 1; m < 1 << all.length; m++) out.add(all.filter((_, i) => m & (1 << i)).sort().join(','));
  return [...out].map((s) => s.split(',')).sort((a, b) => a.length - b.length);
}
for (const p of PLATES) {
  if (p.free || (which && which !== p.id)) continue;
  if (!(p.targets || []).length) { console.log(p.id.padEnd(9), 'no targets yet'); continue; }
  const base = score(p, []);
  if (base.ok) { console.log(p.id.padEnd(9), 'ALREADY LIT with no pieces: broken'); continue; }
  const report = [];
  for (const ks of subsets(p.tray)) {
    let wins = 0, ex = null;
    const n = Math.max(20, Math.round(tries / Math.max(1, ks.length)));
    for (let i = 0; i < n; i++) { const s = attempt(p, ks); if (s) { wins++; ex = ex || s; } }
    report.push(`${ks.join('+')}: ${wins}/${n}`);
    if (wins && !ex.shown && process.argv[4] === 'all') { ex.shown = 1; console.log('   e.g.', ks.join('+'), JSON.stringify(ex.map((q) => ({ kind: q.kind, x: +q.x.toFixed(1), y: +q.y.toFixed(1), a: +q.a.toFixed(4) })))); }
    if (wins && process.argv[4] !== 'all') { console.log(p.id.padEnd(9), report.join('  '), '\n   e.g.', JSON.stringify(ex.map((q) => ({ kind: q.kind, x: +q.x.toFixed(1), y: +q.y.toFixed(1), a: +q.a.toFixed(4) })))); break; }
  }
  if (!report.some((r) => !/: 0\//.test(r))) console.log(p.id.padEnd(9), 'NOT SOLVED  ', report.join('  '));
  else if (process.argv[4] === 'all') console.log(p.id.padEnd(9), report.join('  '));
}
