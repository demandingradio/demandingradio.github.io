// Carriage, the mice: a tunnel, made from its recipe in mice-lines.js: the line it follows, how wide it is along the way,
// the half-pipe down the middle of its open stretches (a flat bottom, two curved walls with a brass edge along the top of each, a deck beside each,
// rollers, a kicker here and there, and brass rails), the slats you see the car through, the draught, and the hidden way out.
// Only shapes: mice-draw.js paints them, mice-skate.js skates on them, and the robots in the dev folder ride them without a screen.
//
// Lengths here are in mouse units, 40 to a metre, in each car's own frame: X across from the middle of the car, Y up from
// its floor, Z = 1060 - 40u, so forwards along the train is +Z. The car itself fills |X| < 71, 0 < Y < 96, 140 < Z < 1060.
import { add, sub, mul, len, unit, clamp, lerp, soft, steps, atOnce, Path } from './mice-path.js';

export const M = 40, Z = (u) => 1060 - M * u, X = (x) => (x + 0.475) * M;           // (metres on the train to mouse units)
const CAR = 71, FLOOR = 0, CEIL = 85.6;

// what each kind of stretch is like unless its recipe says otherwise: left, right, bottom, top, how round its corners are;
// wind: how fast the draught wants to carry you; push: how hard; float: how much of your weight you feel; tube: a pipe you cling to
const KIND = {
  pipe: { l: -7, r: 7, b: -7, t: 7, c: 7, wind: 25, push: 1, float: 1, tube: true },
  lift: { l: -8, r: 8, b: -8, t: 8, c: 8, wind: 40, push: 2.2, float: 1, tube: true },
  big: { l: -13, r: 13, b: -13, t: 13, c: 13, wind: 28, push: 0.9, float: 1, tube: true },
  // run: the half-pipe. flat: how far its flat bottom goes each way from its middle; R: how round its walls are; lip: how high their tops are above the bottom;
  // swing: how far it wanders across; sway: how far the whole tunnel does; roll: how big its rollers are; kick: how high its kickers are; rails: whether there's one down the middle
  hall: { l: -21, r: 21, b: -19, t: 22, c: 3, wind: 23, push: 0.5, float: 1, run: { flat: 5.5, R: 9, lip: 10, swing: 4, sway: 8, roll: 1, kick: 3.4, rails: true } },
  wall: { l: -8, r: 8, b: -9, t: 16, c: 1.6, wind: 23, push: 0.5, float: 1, run: { flat: 3.5, R: 7.5, lip: 8.3, swing: 0, sway: 0, roll: 0.6, kick: 2 } },
  leap: { l: -7, r: 7, b: -7, t: 7, c: 7, wind: 24, push: 1, float: 1, tube: true },
};
const CORNER = 4, OUTER = 17;                                       // (OUTER: how far a stretch beside the car goes out, away from it)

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
    if (p.kind === 'wall') { const side = f.R[0] * f.p[0] < 0 ? 'r' : 'l', off = Math.abs(f.p[0]) - CAR - 1; q[side] = lerp(q[side], side === 'r' ? off : -off, k); if (side === 'r') q.l = lerp(q.l, -OUTER, k); else q.r = lerp(q.r, OUTER, k); }
    q.c = Math.min(q.c, (q.r - q.l) / 2 - 0.01, (q.t - q.b) / 2 - 0.01);
    if (door && Math.abs(s - door.s) < 17) { q.hole = [door.sgn, soft((17 - Math.abs(s - door.s)) / 4.5), ...hole]; } return q;
  }

  // ---------- the run ----------
  // turns: its bends and kickers. side: which side its outside is on (-1 left, 1 right, 0 a kicker). mid: where it is along the tunnel; lip: where a kicker lets go of you
  // rails: { a, b: from where to where, d: how far across from the half-pipe's middle, y(s): how high, side: -1 or 1 for the brass edges at the top of the walls }
  const turns = [], peeps = [], gaps = [], rails = [];
  for (const p of parts) {
    if (p.tube) continue;
    const a = p.a + 14, z = p.z - 14, row = [...(p.ramps || '')], each = (z - a) / (row.length || 1),
      face = p.kind === 'wall' ? 'wall' : main.at((a + z) / 2).p[1] < 0 ? 'floor' : 'ceiling', cx = [[p.a, 0]], roll = [[p.a, 0]];
    row.forEach((c, i) => {
      const s0 = a + each * i, mid = s0 + each / 2, side = { L: -1, R: 1 }[c] || 0,
        t = { part: p, side, mid, from: s0, to: s0 + each, lip: side ? null : mid - 6 }, R = p.run;
      if (c === '.') return;
      turns.push(t);
      cx.push([mid, side * R.swing]);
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
    for (const l of [cx, roll]) { l.push([p.z, 0]); l.sort((q, r) => q[0] - r[0]); }
    Object.assign(p, { face, cx: steps(cx), rolls: steps(roll), ends: [right(p.a), right(p.z)] });
  }
  // the shape of it at s. x: its middle; low: its bottom; flat, R: as above; wide: from its middle to its walls; lip: how high the tops of its walls (and the decks) are;
  // l, r: how far to the tunnel's own walls; k: 0 where it's still the round end of a pipe, 1 once it's a half-pipe
  function runAt(s, p = partAt(s)) {
    const k = Math.min(soft((s - p.a) / 34), soft((p.z - s) / 34)), R = p.run, e = s - p.a < p.z - s ? p.ends[0] : p.ends[1], q = shapeAt(s),
      base = p.face === 'ceiling' ? q.b + 3.2 : p.kind === 'wall' ? q.b + 1.6 : -12, low = lerp(-e, base, k), flat = R.flat * k, round = lerp(e, R.R, k);
    return { p, k, x: p.kind === 'wall' ? (q.l + q.r) / 2 : p.cx(s) * k, low, flat, R: round, wide: flat + round, lip: low + lerp(e, R.lip, k), l: q.l, r: q.r, t: q.t };
  }
  // how much higher than its bottom the ground is, d across from its middle: the rollers, and the kickers
  function bumpAt(s, d, u) {
    const a = Math.abs(d); if (a > 8.5) return 0; let h = u.p.rolls(s) * u.k * (1 - soft((a - 2.5) / 6));
    if (a < 5.6) for (const t of turns) if (t.part === u.p && !t.side) {
      const e = s - t.lip; if (e > -22 && e < 8) h += u.p.run.kick * (e <= 0 ? (1 + e / 22) ** 2 : 1 - e / 8) * (1 - soft((a - 2.5) / 3.1));
    }
    return h;
  }
  // how high the ground is at x across (from the line)
  function heightAt(s, x, u = runAt(s)) {
    const d = x - u.x, a = Math.abs(d); if (a >= u.wide) return u.lip; const c = Math.max(0, a - u.flat);
    return u.low + bumpAt(s, d, u) + u.R - Math.sqrt(Math.max(0, u.R * u.R - c * c));
  }
  // the brass edges, all along the tops of the walls; a rail down the middle after each kicker, and between bends where there's room
  for (const p of parts) if (p.run) {
    const a = p.a + 35, z = p.z - 35, up = (h) => (s) => { const u = runAt(s, p); return u.low + bumpAt(s, 0, u) + h; };
    if (z - a > 6) for (const side of [-1, 1]) rails.push({ part: p, a, b: z, side, y: (s) => runAt(s, p).lip + 0.2 });
    if (!p.run.rails) continue; const own = turns.filter((t) => t.part === p);
    own.forEach((t, i) => {
      if (!t.side) { const from = t.lip + 13, to = Math.min(z, from + 34); if (to - from > 14) rails.push({ part: p, a: from, b: to, d: 0, y: up(2.4) }); return; }
      const n = own[i + 1]; if (!n || !n.side || i % 2) return; const from = Math.max(a, t.to - 17), to = Math.min(z, t.to + 17); if (to - from > 16) rails.push({ part: p, a: from, b: to, d: 0, y: up(2.4) });
    });
  }

  // ---------- the hidden way out ----------
  // hide: { part, at: 0 to 1 along it, side: 'left' | 'right', to: points leading to whatever you come out of }
  const hide = recipe.hide, hp = parts[hide.part], hr = hide.ramp === undefined ? null : turns.filter((r) => r.part === hp)[hide.ramp],
    hs = hr ? hr.mid + 8 : lerp(hp.a + 28, hp.z - 32, hide.at), hq = shapeAt(hs), sgn = hide.side === 'left' ? -1 : 1, edge = sgn < 0 ? hq.l : hq.r,
    tall = hq.t - hq.b, half = hp.kind === 'hall' ? 7.5 : tall * 0.22,
    mid = hp.kind === 'hall' ? runAt(hs).lip + half + 1.5 : (hq.b + hq.t) / 2;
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
  const T = { recipe, parts, main, side, ways, rails, shapeAt, sideShape, partAt, leaps, turns, peeps, gaps, door, airAt, runAt, bumpAt, heightAt };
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
// parts: what to paint, by what it's made of, as lists of three-cornered pieces { p, uv, c: how dark }
function* build({ parts: P, main, side, shapeAt, sideShape, leaps, turns, peeps, gaps, door, rails, partAt, runAt, heightAt }) {
  const parts = {}, collars = [];
  const part = (m) => parts[m] || (parts[m] = { p: [], uv: [], c: [], n: [] });
  const tri = (m, a, b, c, ua, ub, uc, k = [1, 1, 1], n = null) => {
    const q = part(m);
    q.p.push(...a, ...b, ...c);
    q.uv.push(...ua, ...ub, ...uc);
    q.c.push(...k);
    if (n) q.n.push(...n[0], ...n[1], ...n[2]); else q.n.push(0, 0, 0, 0, 0, 0, 0, 0, 0);
  };
  // a flat piece with four corners in order
  const quad = (m, a, b, c, d, k = [1, 1, 1, 1], uv, n) => {
    const w = len(sub(b, a)) / 8, h = len(sub(d, a)) / 8, U = uv || [[0, 0], [w, 0], [w, h], [0, h]];
    tri(m, a, b, c, U[0], U[1], U[2], [k[0], k[1], k[2]], n && [n[0], n[1], n[2]]);
    tri(m, a, c, d, U[0], U[2], U[3], [k[0], k[2], k[3]], n && [n[0], n[2], n[3]]);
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
        if (hole) { (hole.seen || (hole.seen = [])).push([a.p, b.p, c.p, d.p]); }
        else quad(mat(mid, flat), a.p, b.p, c.p, d.p, [a.dark, b.dark, c.dark, d.dark], [[last.s / 8, a.v], [last.s / 8, vj], [s / 8, vj], [s / 8, d.v]],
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
        for (let i = 0; i < 4; i++) { const a = from[i], b = from[(i + 1) % 4]; quad('pipe', a, b, near(b), near(a), [0.7, 0.7, 0.8, 0.8]); }
        continue;
      }
      const out = { wall: (p) => [Math.sign(p[0]) * CAR, p[1], p[2]], ceiling: (p) => [p[0], Math.min(p[1], CEIL + 8), p[2]],
        floor: (p) => [p[0], FLOOR, p[2]], track: (p) => [p[0], p[1] - 3, p[2]] }[h[3]];
      const line = (a, b) => quad('edge', a, b, out(b), out(a), [0.8, 0.8, 1, 1]);
      line(q[0][0], q[0][1]); line(q[q.length - 1][2], q[q.length - 1][3]); for (const r of q) { line(r[1], r[2]); line(r[3], r[0]); }
      const n = main.at((h[0] + h[1]) / 2), pts = [q[0][0], q[0][1], q[q.length - 1][2], q[q.length - 1][3]].map(out);
      collars.push({ face: h[3], pts, c: mul(pts.reduce((a, b) => add(a, b), [0, 0, 0]), 0.25), T: n.T, s: (h[0] + h[1]) / 2 });
    }
  }
  yield* tunnel(main, shapeAt, (s, flat) => { const p = partAt(s); return p.mat || (p.kind === 'big' ? 'big' : p.tube ? 'pipe' : flat ? 'floor' : 'hall'); },
    [...peeps, ...gaps, [door.a, door.z, door.side, 'way']], leaps);
  yield* tunnel(side, sideShape, () => 'pipe');

  // the run, and the decks beside it. Over the slats its middle is glass, between brass bars, so you still see down through them. (Where you roll is worked out from runAt and bumpAt, not from these pieces)
  const FLAT = 6, CURVE = 8, glass = [...peeps.filter((h) => h[2] === 'low'), ...gaps];
  for (const p of P) {
    if (p.tube) continue;
    const cuts = [p.a, p.z];
    for (let s = p.a + 1.5; s < p.z - 0.5; s += 1.5) cuts.push(s);
    for (const t of turns) if (t.part === p && !t.side) cuts.push(t.lip, t.lip + 8);
    for (const h of glass) if (h[0] > p.a && h[1] < p.z) for (let q = h[0]; q < h[1]; q += 2.8) cuts.push(q, q + 0.45);
    cuts.sort((a, b) => a - b); let last = null;
    for (const s of cuts) {
      yield;
      if (last && s - last.s < 0.04) continue;
      const u = runAt(s, p), f = main.at(s), ring = [], at = (x, y, dark, deck) => ring.push({ p: add(f.p, add(mul(f.R, x), mul(f.N, y))), x, y, dark, deck });
      // (from the left: the deck, down the wall, across the bottom, up the other wall, the deck)
      for (const sd of [-1, 1]) {
        const w = sd * u.wide, room = Math.max(0, sd * ((sd < 0 ? u.l : u.r) - u.x) - u.wide), l = [];
        for (let i = sd < 0 ? 1 : 0; i <= FLAT; i++) l.push([u.x + sd * u.flat * i / FLAT, null, 0.8]);
        for (let i = 1; i <= CURVE; i++) { const a = Math.PI / 2 * i / CURVE; l.push([u.x + sd * (u.flat + u.R * Math.sin(a)), i > 5 ? u.low + u.R * (1 - Math.cos(a)) : null, 0.82 + 0.24 * (i / CURVE) ** 2]); }
        l.push([u.x + w, u.lip, 1.1], [u.x + w + sd * Math.min(0.02, room), u.lip, 1.1, true], [u.x + w + sd * room * 0.5, u.lip, 0.9, true], [u.x + w + sd * (room + 0.4), u.lip, 0.6, true]);
        if (sd < 0) l.reverse(); for (const [x, y, dark, deck] of l) at(x, y === null ? heightAt(s, x, u) : y, dark, !!deck);
      }
      let v = 0; ring.forEach((q, i) => { if (i) v += Math.hypot(q.x - ring[i - 1].x, q.y - ring[i - 1].y); q.v = v / 8; });
      if (last) {
        const mid = (s + last.s) / 2, pane = glass.find((h) => mid > h[0] && mid < h[1] - 2.35), bar = pane && (mid - pane[0]) % 2.8 < 0.45;
        for (let i = 0; i < ring.length - 1; i++) {
          const a = last.ring[i], b = last.ring[i + 1], c = ring[i + 1], d = ring[i], deck = a.deck && b.deck;
          const clear = pane && Math.abs((a.x + b.x) / 2 - u.x) < 5.6;
          quad(deck ? 'floor'
            : clear ? (bar ? 'edge' : 'glass')
              : 'ramp', a.p, b.p, c.p, d.p, [a.dark, b.dark, c.dark, d.dark], [[last.s / 8, a.v], [last.s / 8, b.v], [s / 8, c.v], [s / 8, d.v]]);
        }
      }
      last = { s, ring };
    }
  }
  // the brass: a round bar along each rail, with its ends closed
  for (const r of rails) {
    const thick = r.side ? 0.3 : 0.24, N = 8; let last = null; const n = Math.ceil((r.b - r.a) / 2);
    for (let i = 0; i <= n; i++) {
      yield; const s = lerp(r.a, r.b, i / n), u = runAt(s, r.part), x = u.x + (r.side ? r.side * u.wide : r.d), y = r.y(s) - thick, f = main.at(s),
        ring = Array.from({ length: N }, (_, j) => { const a = j / N * Math.PI * 2, n = add(mul(f.R, Math.cos(a)), mul(f.N, Math.sin(a))); return { n, p: add(main.put(s, x, y), mul(n, thick)) }; });
      if (last) for (let j = 0; j < N; j++) { const a = last[j], b = last[(j + 1) % N], c = ring[(j + 1) % N], d = ring[j]; quad('rail', a.p, b.p, c.p, d.p, [1, 1, 1, 1], undefined, [a.n, b.n, c.n, d.n]); }
      if (!i || i === n) { const c = main.put(s, x, y); for (let j = 0; j < N; j++) tri('rail', c, ring[j].p, ring[(j + 1) % N].p, [0, 0], [0, 0], [0, 0]); }
      last = ring;
    }
  }
  return { shapes: parts, collars };
}
