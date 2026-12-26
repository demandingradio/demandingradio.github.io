// Carriage, the mice: a tunnel, made from its recipe in mice-lines.js: the line it follows, how wide it is along the way,
// the run down the middle of its open stretches (a half-pipe with banked bends, rollers and jumps, and a deck along each side),
// the slats you see the car through, the draught, and the hidden way out.
// Only shapes: mice-draw.js paints them, mice-surf.js slides on them, and the robots in the dev folder ride them without a screen.
//
// Lengths here are in mouse units, 40 to a metre, in each car's own frame: X across from the middle of the car, Y up from
// its floor, Z = 1060 - 40u, so forwards along the train is +Z. The car itself fills |X| < 71, 0 < Y < 96, 140 < Z < 1060.
import { add, sub, mul, dot, cross, len, unit, clamp, lerp, soft, steps, atOnce, Path } from './mice-path.js';

export const M = 40, Z = (u) => 1060 - M * u, X = (x) => (x + 0.475) * M;           // (metres on the train to mouse units)
const CAR = 71, FLOOR = 0, CEIL = 85.6;

// what each kind of stretch is like unless its recipe says otherwise: left, right, bottom, top, how round its corners are;
// wind: how fast the draught wants to carry you; push: how hard; float: how much of your weight you feel; tube: a pipe you cling to
const KIND = {
  pipe: { l: -7, r: 7, b: -7, t: 7, c: 7, wind: 25, push: 1, float: 1, tube: true },
  lift: { l: -8, r: 8, b: -8, t: 8, c: 8, wind: 40, push: 2.2, float: 1, tube: true },
  big: { l: -13, r: 13, b: -13, t: 13, c: 13, wind: 28, push: 0.9, float: 1, tube: true },
  // run: wide: from its middle to the top of its bank; deep: how far the decks are above its bottom; bank: how much higher the outside of a bend is, low: how much lower its inside;
  // swing: how far it wanders across; sway: how far the whole tunnel does; roll: how big its rollers are; kick: how high its jumps are
  hall: { l: -21, r: 21, b: -19, t: 22, c: 3, wind: 23, push: 0.5, float: 1, run: { wide: 12.4, deep: 7.5, low: 4.6, bank: 4, swing: 5, sway: 8, roll: 1.7, kick: 5 } },
  wall: { l: -8, r: 8, b: -9, t: 16, c: 1.6, wind: 23, push: 0.5, float: 1, run: { wide: 7.3, deep: 5, bank: 2.5, swing: 0.5, sway: 0, roll: 1.1, kick: 3 } },
  leap: { l: -7, r: 7, b: -7, t: 7, c: 7, wind: 24, push: 1, float: 1, tube: true },
};
const CORNER = 4, HALF = Math.PI / 2;

// an open stretch swings from side to side with its bends: L is a bend whose outside is on the left, R on the right, V a jump
function swaying(p) {
  const row = [...p.ramps], from = [0]; for (let i = 1; i < p.pts.length; i++) from.push(from[i - 1] + len(sub(p.pts[i], p.pts[i - 1])));
  const L = from[from.length - 1], out = [p.pts[0]]; row.forEach((c, i) => {
    const d = L * (i + 0.5) / row.length;
    let j = 1;
    while (j < from.length - 1 && from[j] < d) j++;
    const k = (d - from[j - 1]) / (from[j] - from[j - 1]), a = p.pts[j - 1], b = p.pts[j], e = { L: 1, R: -1 }[c] || 0, q = add(a, mul(sub(b, a), k));
    out.push([q[0] + e * p.run.sway * Math.min(1, L / row.length / 60), q[1], q[2]]); }); out.push(p.pts[p.pts.length - 1]); return out;
}

// recipe: { parts: [[kind, options, point, point, …], …] }, points [X, Y, u]
export const makeTrack = (recipe) => atOnce(trackInSteps(recipe));
// (it takes a tenth of a second or two: this way it can be done a bit at a time)
export function* trackInSteps(recipe) {
  const parts = recipe.parts.map(([kind, o, ...pts]) => ({ ...KIND[kind], kind, ...o, run: KIND[kind].run
    && { ...KIND[kind].run, ...o.run }, pts: pts.map(([x, y, u]) => [x, y, Z(u)]) }));
  for (const p of parts) if (p.run && p.run.sway) p.pts = swaying(p);
  const main = new Path(parts.flatMap((p) => p.pts)); let from = 0; yield;
  // where each part starts: the place on the line nearest its first point, looking onwards from the last one
  parts.forEach((p, i) => {
    if (i) { const rough = len(sub(p.pts[0], main.p[Math.round(from)])); let best = from, d = Infinity;
      for (let s = Math.floor(from) + 4; s < Math.min(main.len, from + rough * 4 + 60); s++) { const e = len(sub(p.pts[0], main.p[s])); if (e < d) { d = e; best = s; } }
      from = best; }
    p.a = from; if (i) parts[i - 1].z = from;
  });
  parts[parts.length - 1].z = main.len;

  // ---------- how wide, and how the air moves ----------
  const along = (f, quick) => {
    const l = [[0, f(parts[0])]];
    for (let i = 1; i < parts.length; i++) {
      const p = parts[i - 1], q = parts[i], s = q.a, both = p.tube === q.tube;
      const [a, b] = quick ? [s - 5, s + 6] : both ? [s - 7, s + 7] : q.tube ? [s - 26, s] : [s, s + 30];
      l.push([a, f(p)], [b, f(q)]);
    }
    l.push([main.len, f(parts[parts.length - 1])]); return steps(l);
  };
  const left = along((p) => p.l), right = along((p) => p.r), low = along((p) => p.b), high = along((p) => p.t), round = along((p) => p.c);
  const wind = along((p) => p.wind, true), push = along((p) => p.push, true), float = along((p) => p.float, true);
  const partAt = (s) => { let i = parts.length - 1; while (i && parts[i].a > s) i--; return parts[i]; };
  const leaps = parts.filter((p) => p.kind === 'leap').map((p) => ({ a: p.a, z: p.z, slow: p.slow || 1, look: p.look }));
  // the open stretches: how far into one you are, 0 to 1
  const open = (s, p) => (p.tube ? 0 : soft((s - p.a + 6) / 16) * soft((p.z - 20 - s) / 16));
  let door = null, hole = null;
  function shapeAt(s) {
    const f = main.at(s), p = partAt(s), k = open(s, p), q = { l: left(s), r: right(s), b: low(s), t: high(s), c: round(s) };
    if (p.kind === 'hall') {                                     // flat against the train: its floor above you, or its ceiling below
      if (f.p[1] < 0) q.t = Math.min(lerp(q.t, -2.5 - f.p[1], k), -2 - f.p[1]); else q.b = Math.max(lerp(q.b, 98.5 - f.p[1], k), 98 - f.p[1]);
    }
    if (p.kind === 'wall') { const side = f.R[0] * f.p[0] < 0 ? 'r' : 'l', off = Math.abs(f.p[0]) - CAR - 1; q[side] = lerp(q[side], side === 'r' ? off : -off, k); }
    q.c = Math.min(q.c, (q.r - q.l) / 2 - 0.01, (q.t - q.b) / 2 - 0.01);
    if (door && Math.abs(s - door.s) < 17) { q.hole = [door.sgn, soft((17 - Math.abs(s - door.s)) / 4.5), ...hole]; } return q;
  }

  // ---------- the run ----------
  // turns: its bends and jumps. side: which side its outside is on (-1 left, 1 right, 0 a jump). mid: where it is along the tunnel
  const turns = [], peeps = [], gaps = [];
  for (const p of parts) {
    if (p.tube) continue;
    const a = p.a + 14, z = p.z - 14, row = [...(p.ramps || '')], each = (z - a) / (row.length || 1),
      face = p.kind === 'wall' ? 'wall' : main.at((a + z) / 2).p[1] < 0 ? 'floor' : 'ceiling', cx = [[p.a, 0]], roll = [[p.a, 0]], out = [[p.a, 0]];
    row.forEach((c, i) => {
      const s0 = a + each * i, mid = s0 + each / 2, side = { L: -1, R: 1 }[c] || 0,
        t = { part: p, side, mid, from: s0, to: s0 + each, lip: side ? null : mid + 4 }, R = p.run;
      if (c === '.') return;
      turns.push(t);
      cx.push([mid, side * R.swing]);
      out.push([mid, side]);
      if (i) roll.push([s0, R.roll]);
      roll.push([side ? mid : mid - 22, -R.roll]);
      if (!side) roll.push([mid + 36, -R.roll * 0.5]);
      // slats to look through, and in the bottom of the train now and then a gap with the track going by
      const see = p.see === undefined ? true : p.see.includes(i);
      if (see) {
        const w = p.kind === 'wall' ? 9 : 7;
        peeps.push([mid - w, mid + w, face === 'wall' ? (main.at(mid).R[0] * main.at(mid).p[0] < 0 ? 'right' : 'left') : face === 'floor' ? 'high' : 'low', face]);
      }
      if (face === 'floor' && i % 2 === 0 && !p.shut) gaps.push([mid - 11, mid + 11, 'low', 'track']);
    });
    for (const l of [cx, roll, out]) { l.push([p.z, 0]); l.sort((q, r) => q[0] - r[0]); }
    Object.assign(p, { face, cx: steps(cx), rolls: steps(roll), out: steps(out), ends: [right(p.a), right(p.z)] });
  }
  // the shape of it at s: x: its middle, y: its bottom, and for each side (left, right) how far to the top of the bank, how high that is, and how round; deck: how high the decks are (lower on the inside of a bend, where you look down on them)
  function runAt(s, p = partAt(s)) {
    const k = Math.min(soft((s - p.a) / 34), soft((p.z - s) / 34)), R = p.run, r = s - p.a < p.z - s ? p.ends[0] : p.ends[1], q = shapeAt(s),
      flat = p.face === 'ceiling' ? q.b + 3.2 : p.kind === 'wall' ? q.b + 1.6 : -12, lean = p.out(s) * k;
    const low = lerp(-r, flat, k);
    let y = low + p.rolls(s) * k;
    const deck = [-1, 1].map((e) => low + lerp(r, R.deep - (R.low || 0) * clamp(-e * lean * 1.5, 0, 1), k)), turn = lerp(HALF, 1.12, k);
    for (const t of turns) if (t.part === p && !t.side) {
      const d = s - t.lip;
      if (d > -24 && d <= 0) y += R.kick * (1 + d / 24) ** 2; else if (d > 0 && d < 40) y += R.kick * 0.62 * (1 - soft(d / 40));
    }
    return { x: p.cx(s) * k, y, deck, turn, k, wide: lerp(r, R.wide, k), top: [deck[0] + Math.max(0, -lean) * R.bank, deck[1] + Math.max(0, lean) * R.bank],
      l: q.l, r: q.r };
  }
  // how high the ground is at x across (from the line)
  function heightAt(s, x, u = runAt(s)) {
    const d = x - u.x, sd = d < 0 ? 0 : 1, a = Math.abs(d), top = u.top[sd]; let h;
    if (a < u.wide) { const D = (top - u.y) / (1 - Math.cos(u.turn)), w = u.wide / Math.sin(u.turn); h = u.y + D * (1 - Math.sqrt(1 - (a / w) ** 2)); }
    else h = lerp(top, u.deck[sd], soft((a - u.wide) / 1.6) * u.k);
    // (by the hidden hole the bank carries on up, right to its edge)
    if (door && Math.sign(d) === door.sgn && Math.abs(s - door.s) < 17) {
      const k = soft((17 - Math.abs(s - door.s)) / 8), t = clamp(a / Math.abs(door.edge - u.x), 0, 1);
      h = lerp(h, u.y + (door.mid - door.half - u.y) * t ** 1.7, k);
    }
    return h;
  }

  // ---------- the hidden way out ----------
  // hide: { part, at: 0 to 1 along it, side: 'left' | 'right', to: points leading to whatever you come out of }
  const hide = recipe.hide, hp = parts[hide.part], hr = hide.ramp === undefined ? null : turns.filter((r) => r.part === hp)[hide.ramp],
    hs = hr ? hr.mid + 8 : lerp(hp.a + 28, hp.z - 32, hide.at), hq = shapeAt(hs), sgn = hide.side === 'left' ? -1 : 1, edge = sgn < 0 ? hq.l : hq.r,
    tall = hq.t - hq.b, half = hp.kind === 'hall' ? 7.5 : tall * 0.22,
    mid = hp.kind === 'hall' ? runAt(hs).deck[sgn < 0 ? 0 : 1] + half + 1.5 : (hq.b + hq.t) / 2;
  door = { s: hs, a: hs - 12, z: hs + 11, side: hide.side, sgn, edge, mid, half, c: main.put(hs, edge, mid) };
  // (its hole is at the top of the bank there, so the wall's middle stretch moves to that)
  hole = [mid - half, mid + half]; yield;
  for (const l of [peeps, gaps]) for (let i = l.length - 1; i >= 0; i--) if (l === peeps && l[i][2] === hide.side && l[i][1] > door.a - 3
    && l[i][0] < door.z + 3) l.splice(i, 1);
  const side = new Path([main.put(hs, edge, mid), main.put(hs, edge + sgn * 9, mid), ...(hide.near ? []
    : [main.put(hs, edge + sgn * 18, mid)]), ...hide.to.map(([x, y, u]) => [x, y, Z(u)])], 170);
  const sideWide = steps([[0, 9], [13, 6.4]]), sideTall = steps([[0, Math.min(door.half, 12)], [13, 6.4]]), sideRound = steps([[0, 0.5], [12, 6.4]]);
  const sideShape = (s) => ({ l: -sideWide(s), r: sideWide(s), b: -sideTall(s), t: sideTall(s), c: sideRound(s) });
  const ways = { main, side };

  const airAt = (way, s) => (way !== 'main' ? { wind: 24, push: 1.5, float: 1, pipe: s > 13, size: 6.4 }
    : { wind: wind(s), push: push(s), float: float(s), pipe: !!partAt(s).tube, size: right(s) });
  // what's under you at p, near s: how far off it you are (less than nothing: into it), and which way it faces. r: how big you are
  function ground(way, s, p, r) {
    const path = ways[way], tube = way === 'main' ? partAt(s).tube : s > 13; if (way !== 'main' && !tube) return null; const f = path.at(s), d = sub(p, f.p);
    // (0.17: the wall you see is made of flat pieces, a hair inside the true round)
    if (tube) {
      const o = sub(d, mul(f.T, dot(d, f.T))), l = len(o) || 1e-6, R = way === 'main' ? right(s) : 6.4;
      return { gap: R - 0.17 - r - l, n: mul(o, -1 / l), off: l / R };
    }
    const x = dot(d, f.R), y = dot(d, f.N), u = runAt(s), h = heightAt(s, x, u), e = 0.12, hx = (heightAt(s, x + e, u) - heightAt(s, x - e, u)) / (2 * e);
    let hs = (h - heightAt(Math.max(partAt(s).a, s - 0.4), x)) / 0.4;
    if (Math.abs(hs) > 1.2) hs = (heightAt(s + 0.4, x) - h) / 0.4;
    const n = unit(sub(sub(f.N, mul(f.R, clamp(hx, -6, 6))), mul(f.T, hs)));
    return { gap: (y - h) * dot(n, f.N) - r, n, over: Math.max(0, Math.abs(x - u.x) - u.wide - 0.5) * u.k, side: Math.sign(x - u.x), R: f.R, open: true };
  }

  // ---------- a good way through ----------
  // where a rider should aim, s along the tunnel (across, up): the middle of each ramp's face, straight between them
  const LINE = [[0, 0, 0]];
  for (const p of parts) {
    yield;
    if (p.tube) { LINE.push([p.a + 4, 0, -p.r * 0.7], [Math.max(p.a + 5, p.z - 4), 0, -p.r * 0.7]); continue; }
    for (let q = p.a + 1; q < p.z; q += 6) { const u = runAt(q); LINE.push([q, u.x + p.out(q) * u.k * 1.5, u.y + 0.9]); }
  }
  LINE.sort((a, b) => a[0] - b[0]);
  function lineAt(s) {
    let i = 1; while (i < LINE.length - 1 && LINE[i][0] < s) i++;
    const a = LINE[i - 1], b = LINE[i], k = clamp((s - a[0]) / (b[0] - a[0] || 1), 0, 1); return main.put(s, lerp(a[1], b[1], k), lerp(a[2], b[2], k));
  }

  const T = { recipe, parts, main, side, ways, shapeAt, sideShape, partAt, leaps, turns, peeps, gaps, door, airAt, lineAt, runAt, heightAt, ground };
  Object.assign(T, yield* build(T)); return T;
}

// the outline of a tunnel: from the middle of the bottom, right, up, over and round. [across, up, how dark]
function outline({ l, r, b, t, c, hole }) {
  // (each point: across, up, how dark, and which way the wall faces there)
  const o = [], line = (x0, y0, x1, y1, n = [0, 0]) => { for (const f of [0.28, 0.72]) o.push([lerp(x0, x1, f), lerp(y0, y1, f), 1, ...n]); };
  const arc = (x, y, a) => {
    for (let i = 0; i <= CORNER; i++) {
      const q = (a + 90 * i / CORNER) * Math.PI / 180;
      o.push([x + c * Math.cos(q), y + c * Math.sin(q), i === 2 ? 0.55 : 0.72, -Math.cos(q), -Math.sin(q)]);
    }
  };
  // (the two points in the middle of a side, or where the hidden hole needs them)
  const up = (x, y0, y1, side) => {
    const a = lerp(y0, y1, 0.28), z = lerp(y0, y1, 0.72); if (!hole || hole[0] !== side) return line(x, y0, x, y1, [-side, 0]);
    const [, k, lo, hi] = hole, [p, q] = y1 > y0 ? [lo, hi] : [hi, lo]; o.push([x, lerp(a, p, k), 1, -side, 0], [x, lerp(z, q, k), 1, -side, 0]); };
  line(l + c, b, r - c, b, [0, 1]); arc(r - c, b + c, -90); up(r, b + c, t - c, 1); arc(r - c, t - c, 0);
  line(r - c, t, l + c, t, [0, -1]); arc(l + c, t - c, 90); up(l, t - c, b + c, -1); arc(l + c, b + c, 180); return o;
}
const SIDES = ['low', 'right', 'high', 'left'];

// ---------- the shapes themselves ----------
// parts: what to paint, by what it's made of, as lists of three-cornered pieces { p, uv, c: how dark }. hard: what you can touch.
function* build({ parts: P, main, side, shapeAt, sideShape, leaps, turns, peeps, gaps, door, partAt, runAt, heightAt }) {
  const parts = {}, hard = [], collars = [];
  const part = (m) => parts[m] || (parts[m] = { p: [], uv: [], c: [], n: [] });
  const tri = (m, a, b, c, ua, ub, uc, k = [1, 1, 1], n = null) => {
    const q = part(m);
    q.p.push(...a, ...b, ...c);
    q.uv.push(...ua, ...ub, ...uc);
    q.c.push(...k);
    if (n) q.n.push(...n[0], ...n[1], ...n[2]); else q.n.push(0, 0, 0, 0, 0, 0, 0, 0, 0);
  };
  const solid = (a, b, c) => { if (len(cross(sub(b, a), sub(c, a))) > 1e-4) hard.push(...a, ...b, ...c); };
  // a flat piece with four corners in order; touch: whether you bump into it
  const quad = (m, a, b, c, d, touch = true, k = [1, 1, 1, 1], uv, n) => {
    const w = len(sub(b, a)) / 8, h = len(sub(d, a)) / 8, U = uv || [[0, 0], [w, 0], [w, h], [0, h]];
    if (m) {
      tri(m, a, b, c, U[0], U[1], U[2], [k[0], k[1], k[2]], n && [n[0], n[1], n[2]]);
      tri(m, a, c, d, U[0], U[2], U[3], [k[0], k[2], k[3]], n && [n[0], n[2], n[3]]);
    }
    if (touch) { solid(a, b, c); solid(a, c, d); }
  };
  // a tunnel: its outline carried along a line, leaving out the holes. skip: stretches with no tunnel at all
  function* tunnel(path, shape, mat, holes = [], skip = []) {
    const cuts = new Set([0, path.len]); for (let s = 2; s < path.len - 1; s += 2) cuts.add(s);
    for (const h of holes) { cuts.add(h[0]); cuts.add(h[1]); } for (const l of skip) { cuts.add(l.a); cuts.add(l.z); }
    const at = [...cuts].sort((a, b) => a - b).filter((s, i, a) => !i || s - a[i - 1] > 0.05); let last = null;
    for (const s of at) {
      yield;
      const o = outline(shape(s)), f = path.at(s); let v = 0;
      const ring = o.map((q, i) => {
        if (i) v += Math.hypot(q[0] - o[i - 1][0], q[1] - o[i - 1][1]);
        return { p: add(f.p, add(mul(f.R, q[0]), mul(f.N, q[1]))), v: v / 8, dark: q[2], n: add(mul(f.R, q[3]), mul(f.N, q[4])) };
      });
      const mid = last && (s + last.s) / 2;
      if (last && !skip.some((l) => mid > l.a && mid < l.z)) for (let i = 0; i < ring.length; i++) {
        const j = (i + 1) % ring.length, a = last.ring[i], b = last.ring[j], c = ring[j], d = ring[i], whole = SIDES[Math.floor(i / 7)];
        // (the middle stretch of a side: where a hole can be)
        const hole = i % 7 === 0 && holes.find((h) => mid > h[0] && mid < h[1] && h[2] === whole);
        const flat = i < 2 || i === 27, vj = j ? c.v : d.v + len(sub(c.p, d.p)) / 8;
        if (hole) { if (hole[3] !== 'way') { solid(a.p, b.p, c.p); solid(a.p, c.p, d.p); } (hole.seen || (hole.seen = [])).push([a.p, b.p, c.p, d.p]); }
        else quad(mat(mid, flat), a.p, b.p, c.p, d.p, true, [a.dark, b.dark, c.dark, d.dark], [[last.s / 8, a.v], [last.s / 8, vj], [s / 8, vj], [s / 8, d.v]],
          [a.n, b.n, c.n, d.n]);
      }
      last = { s, ring };
    }
    // each hole gets a collar, through to whatever it looks into
    for (const h of holes) {
      const q = h.seen; if (!q) continue;
      if (h[3] === 'way') {                                       // (the hidden one: a skirt from its edge to the start of the pipe, so there's no gap to see out of)
        const w = sideShape(5), to = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => side.put(5, x * w.r, y * w.t)),
          from = [q[0][0], q[0][1], q[q.length - 1][2], q[q.length - 1][3]], near = (p) => to.reduce((a, b) => (len(sub(b, p)) < len(sub(a, p)) ? b : a));
        for (let i = 0; i < 4; i++) { const a = from[i], b = from[(i + 1) % 4]; quad('pipe', a, b, near(b), near(a), false, [0.7, 0.7, 0.8, 0.8]); }
        continue;
      }
      const out = { wall: (p) => [Math.sign(p[0]) * CAR, p[1], p[2]], ceiling: (p) => [p[0], Math.min(p[1], CEIL + 8), p[2]],
        floor: (p) => [p[0], FLOOR, p[2]], track: (p) => [p[0], p[1] - 3, p[2]] }[h[3]];
      const line = (a, b) => quad('edge', a, b, out(b), out(a), false, [0.8, 0.8, 1, 1]);
      line(q[0][0], q[0][1]); line(q[q.length - 1][2], q[q.length - 1][3]); for (const r of q) { line(r[1], r[2]); line(r[3], r[0]); }
      const n = main.at((h[0] + h[1]) / 2), pts = [q[0][0], q[0][1], q[q.length - 1][2], q[q.length - 1][3]].map(out);
      collars.push({ face: h[3], pts, c: mul(pts.reduce((a, b) => add(a, b), [0, 0, 0]), 0.25), T: n.T, s: (h[0] + h[1]) / 2 });
    }
  }
  yield* tunnel(main, shapeAt, (s, flat) => { const p = partAt(s); return p.mat || (p.kind === 'big' ? 'big' : p.tube ? 'pipe' : flat ? 'floor' : 'hall'); },
    [...peeps, ...gaps, [door.a, door.z, door.side, 'way']], leaps);
  const own = hard.length; yield* tunnel(side, sideShape, () => 'pipe'); const sideOnly = [own, hard.length];

  // the run, and the decks beside it. Over the slats its middle is glass, between brass bars, so you still see down through them. (What it does to you is worked out from heightAt, not from these pieces)
  const ACROSS = 9, glass = [...peeps.filter((h) => h[2] === 'low'), ...gaps];
  for (const p of P) {
    if (p.tube) continue;
    const cuts = [p.a, p.z];
    for (let s = p.a + 1.5; s < p.z - 0.5; s += 1.5) cuts.push(s);
    for (const t of turns) if (t.part === p && !t.side) cuts.push(t.lip, t.lip + 0.05);
    for (const h of glass) if (h[0] > p.a && h[1] < p.z) for (let q = h[0]; q < h[1]; q += 2.8) cuts.push(q, q + 0.45);
    cuts.sort((a, b) => a - b); let last = null;
    for (const s of cuts) {
      yield;
      if (last && s - last.s < 0.04) continue;
      const u = runAt(s, p), f = main.at(s), ring = [], put = (x, dark, deck) => {
        const y = heightAt(s, x, u);
        ring.push({ p: add(f.p, add(mul(f.R, x), mul(f.N, y))), x, y, dark, deck });
      };
      for (const sd of [-1, 1]) {
        const wall = sd < 0 ? u.l : u.r, w = sd * u.wide, room = Math.max(0, sd * (wall - u.x) - u.wide),
          far = [0, 0.5, 1.1, 1.7, 2.4].map((q) => Math.min(q, room)).concat([Math.max(room * 0.6, Math.min(2.4, room)), room + 0.4]), l = [];
        for (let i = sd < 0 ? 1 : 0; i <= ACROSS; i++) l.push([u.x + w * Math.sin(u.turn * i / ACROSS) / Math.sin(u.turn), 0.8 + 0.25 * (i / ACROSS) ** 2, false]);
        far.forEach((q, i) => { if (i) l.push([u.x + w + sd * q, i > 5 ? 0.6 : i === 1 ? 1.1 : 0.95, true]); }); if (sd < 0) l.reverse(); for (const q of l) put(...q);
      }
      let v = 0; ring.forEach((q, i) => { if (i) v += Math.hypot(q.x - ring[i - 1].x, q.y - ring[i - 1].y); q.v = v / 8; });
      if (last) {
        const mid = (s + last.s) / 2, pane = glass.find((h) => mid > h[0] && mid < h[1] - 2.35), bar = pane && (mid - pane[0]) % 2.8 < 0.45;
        for (let i = 0; i < ring.length - 1; i++) {
          const a = last.ring[i], b = last.ring[i + 1], c = ring[i + 1], d = ring[i], deck = (a.deck || b.deck) && Math.abs(a.x - b.x) > 1e-3;
          const clear = pane && Math.abs((a.x + b.x) / 2 - u.x) < 6.8;
          quad(deck ? 'floor'
            : clear ? (bar ? 'edge' : 'glass')
              : 'ramp', a.p, b.p, c.p, d.p, false, [a.dark, b.dark, c.dark, d.dark], [[last.s / 8, a.v], [last.s / 8, b.v], [s / 8, c.v], [s / 8, d.v]]);
        }
      }
      last = { s, ring };
    }
  }
  return { shapes: parts, hard: new Float32Array(hard), collars, sideOnly };
}
