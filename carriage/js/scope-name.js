// Carriage: what's this? The name of whatever is in the middle of the telescope's view, and a line about it: a moon
// or a planet, one of the best things (scope-list.js), a star with a name, or something from the catalogue.
import { TYPES, farAway, kmAway } from './scope-list.js';
import { apart, raDec, skyAt, WORLD } from './heavens.js';

// V: the view (scope.js); things: the best things; day(): 0 to 1; cloud(): 0 to 1; when(): the moment, in days.
// Gives what(), which answers { name, what, far, line }
export function makeNamer({ sky, things, V, day, cloud, when }) {
  const blockedBody = () => ['sun', 'moon', 'venus'].some((p) => apart(V.c, sky.worlds.sky[p].v) < Math.max(0.4, V.fov * 0.3));
  const kind = (s) => ({ O: 'very hot and blue', B: 'hot and blue-white', A: 'white', F: 'yellow-white', G: 'yellow, like the Sun',
    K: 'orange', M: 'red', C: 'deep red', W: 'very hot, blowing itself away' })[s[0]] || 'a star';
  const phase = (s) => {
    const d = when(), a = skyAt(d + 0.5, null).moon.phase > s.phase, p = s.phase;
    return p < 0.03 ? 'new'
      : p > 0.97 ? 'full'
        : p < 0.44 ? (a ? 'waxing crescent' : 'waning crescent') : p < 0.56 ? (a ? 'first quarter' : 'last quarter') : a ? 'waxing, past half' : 'waning, past half';
  };

  return function what() {
    if (!sky.ready) return { name: '', what: 'finding the sky\u2026' };
    const w = sky.worlds.sky, f = V.fov, dec = raDec(V.c)[1], mo = sky.worlds.moons.map((m) => ({ m, r: Math.hypot(m.x, m.y) })).sort((a, b) => a.r - b.r)[0];
    if (day() > 0.9 && !blockedBody()) return { name: '', what: 'blue sky' };
    if (mo && mo.r < 0.07) {
      const o = w[mo.m.of]; if (apart(V.c, o.v) > o.size * 0.55) return { name: mo.m.name, what: `one of ${WORLD[mo.m.of].name}\u2019s moons` };
    }
    let best = null;
    for (const id in w) { const a = apart(V.c, w[id].v); if (a < Math.max(w[id].size * 0.6, f * 0.12) && (!best || a < best.a)) best = { a, id }; }
    if (best) {
      const s = w[best.id], o = things.find((q) => q.at === best.id);
      return { name: s.name, what: o.what + (best.id === 'moon' ? `, ${phase(s)}` : ''), far: kmAway(s.km), line: o.line };
    }
    if (day() > 0.35) return { name: '', what: 'blue sky' }; if (cloud() > 0.75) return { name: '', what: 'cloud' };
    const L = V.lock && V.lock.v && !V.lock.plain && apart(V.c, V.lock.v) < f * 0.5 ? V.lock : null; let near = null;
    if (!L) for (const o of things) if (o.v && !o.deep) {
      const a = apart(V.c, o.v); if (a < Math.min(f * 0.3, o.fov * 0.4) && (!near || o.fov < near.fov)) near = o;
    }
    const o = L || near;
    if (o) return { name: o.name, what: o.what, far: farAway(o.far) + (o.far > 1000 ? `: that\u2019s how old this light is` : ''), line: o.line };
    const st = sky.nearStar(V.c, Math.max(0.004, f * 0.05), f > 1 ? 9000 : f > 0.2 ? 60000 : sky.n);
    if (st && st.name) return { name: st.name, what: `a star${st.sp ? ', ' + kind(st.sp) : ''}`, far: farAway(st.ly) };
    let b = null;
    for (const q of sky.objects) {
      if (Math.abs(q.dec - dec) > f) continue;
      const a = apart(V.c, q.v), sz = Math.max(q.size / 60, 0.004);
      if (a < Math.max(sz * 0.5, f * 0.07) && a < f * 0.4) { const sc = a / sz + (q.mag || 16) * 0.1; if (!b || sc < b.sc) b = { sc, q }; }
    }
    if (b) {
      const q = b.q, ly = q.z > 0.002 ? q.z * 13.97e9 * (1 - 0.35 * q.z) : 0;
      return { name: q.common || (q.m ? 'Messier ' + q.m.slice(2) : q.id), what: TYPES[q.type] || 'something faint',
        far: [q.common || q.m ? q.id : '', ly ? 'about ' + farAway(ly) : ''].filter(Boolean).join(' \u00b7 ') };
    }
    if (st) return { name: '', what: `a star, magnitude ${st.mag.toFixed(1)}` }; return { name: '', what: '' };
  };
}
