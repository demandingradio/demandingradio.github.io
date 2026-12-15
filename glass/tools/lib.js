// Load the game's own optics and plates into node, so tools use exactly the rules the page uses.
global.window = global.window || {};
require('../js/optics.js');
require('../js/plates.js');
const O = window.Optics, PLATES = window.PLATES;
const scene = (p, pieces) => ({ w: 1280, h: 720, sources: p.sources, pieces: (p.fixed || []).concat(pieces), walls: p.walls || [], targets: p.targets || [] });
function score(p, pieces, rays) {
  const r = O.trace(scene(p, pieces), { rays: rays || 11 });
  const res = (p.targets || []).map((t, i) => O.judge(t, r.got[i]));
  // "warmer": how near the light comes to each unlit target (only used to guide the search)
  let warm = 0;
  (p.targets || []).forEach((t, i) => {
    if (res[i].ok || t.want === 'dark') return;
    let best = 1e9; const s = r.segs;
    for (let k = 0; k < s.length; k += 6) {
      if (s[k + 5] * (rays || 11) < 0.3) continue;
      const ax = s[k], ay = s[k + 1], dx = s[k + 2] - ax, dy = s[k + 3] - ay, L2 = dx * dx + dy * dy || 1;
      const u = Math.max(0, Math.min(1, ((t.x - ax) * dx + (t.y - ay) * dy) / L2));
      best = Math.min(best, Math.hypot(t.x - ax - u * dx, t.y - ay - u * dy));
    }
    warm += 0.4 / (1 + best / 40);
  });
  return { res, ok: res.length > 0 && res.every((x) => x.ok), s: res.reduce((a, x) => a + (x.ok ? 1.5 : x.f), 0) + warm, trace: r };
}
// where does light of one band land? scan small test targets over a region
function scan(p, pieces, want, region, step, r) {
  const out = [];
  for (let y = region[1]; y <= region[3]; y += step) for (let x = region[0]; x <= region[2]; x += step) {
    const t = { x, y, r: r || 12, want, need: 0.0001 };
    const sc = scene(p, pieces); sc.targets = [t];
    if (O.blocked(Object.assign({}, sc, { targets: [] }), { kind: 'mirror', x, y, a: 0 }) && false) continue;
    const g = O.trace(sc, { rays: 11 }).got[0];
    const j = O.judge(Object.assign({}, t, { need: 1 }), g);
    out.push({ x, y, f: j.f, ok: !j.impure, got: g });
  }
  return out;
}
module.exports = { O, PLATES, scene, score, scan };
