// Carriage, the mice: how you move when you're small. You're on your belly on a little wooden board, and the board has weight:
// it presses into the ground, it runs faster downhill and slower up, and it holds an edge. It goes the way you look; A and D lean
// it over into a carve, and let go it comes back in line. Ask too much of the edge and it skids. It sticks to the ground over
// a rise, and only leaves it off the lip of a jump, over the top of a bank, or when you hop.
import { add, sub, mul, dot, cross, len, unit, clamp, lerp, atOnce } from './mice-path.js';

export const SIZE = 0.5;                                          // you're a ball this big, for bumping into things
// gravity: units a second, each second. pipe: how much of it you feel in a pipe. carve: how far round leaning takes you. edge: how hard an edge can turn you before it skids
export const FEEL = { gravity: 38, pipe: 0.62, carve: 0.8, edge: 85, hop: 13, top: 62 };
const TICK = 1 / 120;

function closest(t, i, p) {                                       // the nearest point of a triangle
  const a = [t[i], t[i + 1], t[i + 2]], b = [t[i + 3], t[i + 4], t[i + 5]], c = [t[i + 6], t[i + 7], t[i + 8]];
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return a;
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b;
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return add(a, mul(ab, d1 / (d1 - d3)));
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c;
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return add(a, mul(ac, d2 / (d2 - d6)));
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return add(b, mul(sub(c, b), (d4 - d3) / (d4 - d3 + d5 - d6)));
  const k = 1 / (va + vb + vc); return add(a, add(mul(ab, vb * k), mul(ac, vc * k)));
}
export const lookDir = (yaw, pitch) => [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
const turn = (v, n, a) => {
  const c = Math.cos(a), s = Math.sin(a), x = cross(n, v), k = dot(n, v) * (1 - c);
  return [v[0] * c + x[0] * s + n[0] * k, v[1] * c + x[1] * s + n[1] * k, v[2] * c + x[2] * s + n[2] * k];
};
// everything about moving through one tunnel (made by makeTrack), at once or a bit at a time
export const makeSurf = (track) => atOnce(surfInSteps(track));
export function* surfInSteps(track) {
  const { main, ways, airAt, lineAt, leaps, door, hard, ground } = track;
  // ---------- what's near ----------
  // every surface, sorted into boxes 5 wide so only the close ones are looked at
  const boxes = new Map(), key = (x, y, z) => (x + 400) * 1e7 + (y + 400) * 1e4 + z + 400;
  for (let i = 0; i < hard.length; i += 9) {
    if (i % 4500 === 0) yield;
    const lo = [0, 1, 2].map((k) => Math.floor((Math.min(hard[i + k], hard[i + 3 + k], hard[i + 6 + k]) - 0.8) / 5));
    const hi = [0, 1, 2].map((k) => Math.floor((Math.max(hard[i + k], hard[i + 3 + k], hard[i + 6 + k]) + 0.8) / 5));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      const k = key(x, y, z); let b = boxes.get(k); if (!b) boxes.set(k, b = []); b.push(i);
    }
  }
  // the surface you're deepest into, if any: which way it pushes, and how far
  // (only: the hidden way's own walls, or everything but them, so that where the two pass close by neither gets in the way)
  function hit(p, r, only) {
    const b = boxes.get(key(Math.floor(p[0] / 5), Math.floor(p[1] / 5), Math.floor(p[2] / 5))); if (!b) return null;
    let d = r, n = null;
    for (const i of b) {
      if (only !== undefined && only !== (i >= track.sideOnly[0] && i < track.sideOnly[1])) continue;
      const c = closest(hard, i, p), e = len(sub(p, c));
      if (e < d - 1e-6 && e > 1e-6) { d = e; n = sub(p, c); }
    }
    return n && { n: mul(n, 1 / d), deep: r - d };
  }

  // edge: how far over you're leaning, -1 to 1. skid: how much the edge is slipping. press: how hard the ground's pushing back (1: just your weight)
  const newRider = () => ({ p: main.put(3, 0, 0), v: mul(main.at(3).T, 24), way: 'main', s: 3, on: null, n: null, air: 0, t: 0, left: 0, out: null, landed: 0,
    lost: 0, leaps: 0, edge: 0, skid: 0, press: 1, hopped: 9 });
  // in a pipe: which way is off the wall, where you are in it; null in the middle of it
  function pipeUp(m) {
    const path = ways[m.way], air = airAt(m.way, m.s); if (!air.pipe) return null;
    const f = path.at(m.s), d = sub(m.p, f.p), o = sub(d, mul(f.T, dot(d, f.T))), l = len(o); return l > air.size * 0.45 && l < air.size * 1.4 ? mul(o, -1 / l) : null;
  }
  // put back on the line, a little way back
  function back(m) {
    m.lost++;
    m.on = null;
    m.mark = null;
    if (m.way !== 'main') { const w = ways.side; m.s = clamp(m.s, 14, w.len - 4); m.p = w.put(m.s, 0, 0); m.v = mul(w.at(m.s).T, 18); return; }
    let s = clamp(m.s - 2, 2, main.len - 4); for (const l of leaps) if (s > l.a - 2 && s < l.z + 3) s = l.z + 3;
    m.s = s; m.p = add(lineAt(s), mul(main.at(s).N, 0.8)); m.v = mul(main.at(s).T, 18);
  }
  // out of the far end of a leap through the car
  function landed(m, l) { m.s = l.z + 2.5; m.p = main.put(m.s, 0, 0); m.v = mul(main.at(m.s).T, 28); m.leap = null; m.on = null; m.mark = null; m.leaps++; }

  // want: { yaw, pitch, f: forwards (-1 to 1), r: sideways (-1 to 1), jump }, or instead of yaw and pitch, look and side: which way you face, and your right
  function step(m, want, dt) { m.left = Math.min(m.left + dt, 0.1); while (m.left >= TICK) { m.left -= TICK; if (!m.leap && !m.out) tick(m, want, TICK); } }
  function tick(m, want, dt) {
    const path = ways[m.way], here = path.at(m.s), air = airAt(m.way, m.s), g = FEEL.gravity * air.float * (air.pipe ? FEEL.pipe : 1),
      look = want.look || lookDir(want.yaw, want.pitch);
    let v = add(m.v, [0, -g * dt, 0]);
    m.t += dt; m.hopped += dt; m.edge += (want.r - m.edge) * (1 - Math.exp(-(want.r ? 7 : 9) * dt));
    // the draught: it only helps you along if you're slower than it is
    const along = dot(v, here.T); if (along < air.wind) v = add(v, mul(here.T, (air.wind - along) * air.push * dt));
    if (m.on) {
      const n = m.n, vn = dot(v, n); let flat = sub(v, mul(n, vn)), sp = len(flat), to = sub(look, mul(n, dot(look, n)));
      if (len(to) > 0.12 && sp > 0.5) {
        // the board turns to where you look, and further if you lean; the edge can only bend your path so fast
        to = turn(unit(to), n, -m.edge * FEEL.carve); const a = Math.atan2(dot(n, cross(flat, to)), dot(flat, to));
        if (Math.abs(a) < 2.4) {
          const most = Math.min(4.2, FEEL.edge / sp), w = clamp(a * 7, -most, most);
          flat = turn(flat, n, w * dt);
          m.skid += (clamp(Math.abs(a) * 1.3 - 0.12 + (want.f < 0 ? 0.7 : 0), 0, 1) - m.skid) * 0.1;
          flat = mul(flat, 1 - (0.035 * Math.abs(w) + 0.25 * m.skid * Math.abs(a)) * dt);
        }
      }
      if (want.f > 0) flat = add(flat, mul(sp > 1 ? mul(flat, 1 / sp) : unit(to), (sp < 14 ? 34 : 6) * dt)); if (want.f < 0) flat = mul(flat, 1 - 1.5 * dt);
      v = add(flat, mul(n, vn));
    } else {
      // in the air there's nothing to push on: you can only nudge yourself about
      m.skid *= 1 - 8 * dt;
      const fl = [v[0], 0, v[2]], to = turn(unit([look[0], 0, look[2]]), [0, 1, 0], -m.edge * 0.5), a = Math.atan2(cross(fl, to)[1], dot(fl, to));
      if (len(fl) > 1 && Math.abs(a) < 2.2) { const t = turn(fl, [0, 1, 0], clamp(a * 2.5, -1.3, 1.3) * dt); v = [t[0], v[1], t[2]]; }
    }
    // a hop: off the ground, and up. It still counts for a moment after you've run out of ground
    if (m.on) m.off = m.n; else if (m.air > 0.13) m.off = null;
    if (want.jump && m.off && m.hopped > 0.3) {
      const d = unit(add(m.off, [0, air.pipe ? 0.2 : 0.9, 0])), k = FEEL.hop * (air.pipe ? 0.85 : 1);
      v = add(v, mul(d, Math.max(k * 0.4, k - Math.max(0, dot(v, d)))));
      m.on = m.off = null;
      m.hopped = 0;
      m.jumps = (m.jumps || 0) + 1;
    }
    // near the hidden hole there's a pull towards it
    const near = m.way === 'main' && Math.abs(m.s - door.s) < 16;
    if (near) { const d = sub(door.c, m.p), l = len(d); if (l < 13 && l > 0.5) v = add(v, mul(d, 105 * (1 - l / 15) * dt / l)); }
    const sp = len(v); v = mul(v, 1 - (want.f > 0 ? 0.0016 : 0.0026) * sp * dt); if (sp > FEEL.top) v = mul(v, FEEL.top / sp);
    // go, in short enough steps never to pass through anything
    const parts = Math.max(1, Math.ceil(len(v) * dt / (SIZE * 0.5))), h = dt / parts, was = m.on,
      only = m.way !== 'main' ? (m.s > 9 ? true : undefined) : near ? undefined : false;
    let p = m.p, on = null, nn = null, bump = 0, s = m.s, q = null;
    const meet = (n) => {
      const into = dot(v, n); if (into >= 0) return; const sp0 = len(v), hard = -into / (sp0 || 1); v = sub(v, mul(n, into)); bump = Math.max(bump, -into);
      // coming down along the ground you keep your speed; flat onto it, you lose some
      const keep = clamp(1.7 - hard * 2.6, 0, 1), sp1 = len(v); if (keep > 0 && sp1 > 1) v = mul(v, lerp(1, sp0 / sp1, keep));
    };
    for (let i = 0; i < parts; i++) {
      p = add(p, mul(v, h)); q = path.nearest(p, s, 5); s = q.s; const u = ground(m.way, s, p, SIZE);
      if (u) {
        if (u.gap <= 0) { p = add(p, mul(u.n, -u.gap)); meet(u.n); on = 'slope'; nn = u.n; }
        else if (was && m.hopped > 0.2 && u.gap < 0.6 && (u.open || u.n[1] > -0.1 || len(v) > 13)) {
          p = add(p, mul(u.n, -u.gap));
          const away = dot(v, u.n);
          if (away > 0) { const a = len(v); v = sub(v, mul(u.n, away)); v = mul(v, Math.min(1.02, a / (len(v) || 1))); }
          on = 'slope';
          nn = u.n;
        }
        // (the decks aren't for sliding on: they tip you back in)
        if (u.over && !near) v = add(v, mul(u.R, -u.side * Math.min(u.over, 3) * 22 * h));
      }
      if (!u || u.open) for (let j = 0; j < 4; j++) {
        const c = hit(p, SIZE, only);
        if (!c) break;
        p = add(p, mul(c.n, c.deep + 1e-4));
        meet(c.n);
        if (!u && c.n[1] > -0.3) { on = 'slope'; nn = c.n; }
      }
    }
    m.p = p; m.v = v; m.press += ((on ? bump / dt / FEEL.gravity : 0) - m.press) * (1 - Math.exp(-14 * dt));
    if (on) { if (m.air > 0.2) m.landed = bump; m.air = 0; m.on = on; m.n = nn; } else { m.air += dt; if (m.air > 0.03) m.on = null; }
    // where along the tunnel that is
    // (through the hidden hole)
    if (near) {
      const f = main.at(s), x = dot(sub(p, f.p), f.R) * door.sgn;
      if (x > Math.abs(door.edge) + 0.8) { m.way = 'side'; q = ways.side.nearest(p, 0); s = q.s; m.on = null; }
    }
    m.s = s; if (m.s > ways[m.way].len - 2.5) m.out = m.way;
    if (m.way === 'main') for (const l of leaps) if (m.s > l.a - 1 && m.s < l.z) { if (m.live) { m.leap = l; return; } landed(m, l); break; }
    // (wedged in a corner: put back)
    if (!m.mark || len(sub(p, m.mark)) > 2) { m.mark = p; m.still = 0; } else if ((m.still += dt) > 1.6) back(m);
    // (somehow outside: put back)
    if (q.d > 62 || !Number.isFinite(p[0])) back(m);
  }

  // ---------- a rider that isn't you ----------
  // what a rider would do to follow the good line: look a little way ahead along it. hide: whether it's after the hidden way out
  function follow(m, hide = false, ahead = 13) {
    let to;
    if (m.way !== 'main') to = ways.side.put(m.s + 6, 0, 0);
    else to = m.s + ahead > main.len ? add(main.at(main.len).p, mul(main.at(main.len).T, 6)) : lineAt(m.s + ahead);
    const seek = hide && m.way === 'main' && m.s > door.s - 20 && m.s < door.s + 7; if (seek) to = add(door.c, mul(main.at(door.s).R, door.sgn * 5));
    const d = sub(to, m.p);
    return { yaw: Math.atan2(-d[0], -d[2]), pitch: Math.atan2(d[1], Math.hypot(d[0], d[2])), f: 0, r: seek ? door.sgn * 0.5 : 0, jump: seek && m.s > door.s - 7 };
  }
  // ride it from one end to the other and write down where it was, 30 times a second: [seconds, way, s, x, y, z, nx, ny, nz, on]
  const record = () => atOnce(recordInSteps());
  function* recordInSteps() {
    const m = newRider(), log = [];
    while (!m.out && m.t < 150) {
      const w = follow(m);
      for (let j = 0; j < 4; j++) step(m, w, TICK);
      log.push([m.t, m.way, m.s, ...m.p, ...(m.n || [0, 1, 0]), m.on]);
      yield;
    }
    return log;
  }
  return { step, newRider, pipeUp, back, landed, follow, record, recordInSteps };
}
