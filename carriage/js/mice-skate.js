// Carriage, the mice: how you skate. No pictures in here, so the robots in the dev folder can ride every tunnel without a screen.
// It was worked out on a test page first, and the numbers are the ones that felt right there.
//
// A tunnel bends about, but you skate as if it were straight: p is [across from the half-pipe's middle, up from the tunnel's line, minus how far
// along], v the same way round, and "down" is turned to match (gravityAt). mice-ride.js puts the bends back. So forwards is always -z, and right is +x.
// Lengths are mouse units, 40 to a metre; the board is 4.4 long; p is the place under the middle of the board, where its wheels touch.
//
// You're always in one mode, each with its own simple rules:
//   ground   rolling: in a half-pipe (roll) or round the inside of a pipe (pipe), where you're held to the wall and the draught carries you
//   air      jumping; over the edge of a half-pipe (vert: which side) you're kept over it, so you always come back down onto the wall
//   grind    on a rail; bail: you've come off; slip: going through the hidden hole
// In a pipe, and low on a curved wall, a jump is a hop that follows the wall round (hop: how far off it you are), so it can't throw you at the other side.
import { add, sub, mul, dot, cross, len, unit, clamp, lerp } from './mice-path.js';

const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt), UP = [0, 1, 0], flat = (v, n) => sub(v, mul(n, dot(v, n))),
  angle = (a, b, n) => Math.atan2(dot(n, cross(a, b)), dot(a, b));
// v turned by a round n (n pointing at you: anticlockwise)
const turn = (v, n, a) => {
  const c = Math.cos(a), s = Math.sin(a), x = cross(n, v), k = dot(n, v) * (1 - c);
  return [v[0] * c + x[0] * s + n[0] * k, v[1] * c + x[1] * s + n[1] * k, v[2] * c + x[2] * s + n[2] * k];
};
export const FEEL = {
  gravity: 38,     // units a second, each second
  pop: 1,          // how high you jump
  push: 28,        // how fast pushing gets you
  pump: 9,         // how much crouching in the curves speeds you up
  top: 41,         // as fast as you can go in a half-pipe
  turn: 1,         // how quickly you turn on the ground
  spin: 7.2,       // how quickly you spin in the air
  wobble: 1,       // how hard it is to balance
  round: 23,       // how fast you can go round the inside of a pipe
};
// the tricks, by arrow key (two together for the ones in between): how many times the board rolls over, spins flat round and goes end over end, and how long that takes
export const FLICKS = {
  left: { name: 'Kickflip', roll: 1, yaw: 0, end: 0, T: 0.42 }, right: { name: 'Heelflip', roll: -1, yaw: 0, end: 0, T: 0.42 },
  down: { name: 'Shove-it', roll: 0, yaw: 0.5, end: 0, T: 0.36 }, up: { name: 'Impossible', roll: 0, yaw: 0, end: 1, T: 0.52 },
  upleft: { name: 'Varial Kickflip', roll: 1, yaw: 0.5, end: 0, T: 0.48 }, upright: { name: 'Varial Heelflip', roll: -1, yaw: -0.5, end: 0, T: 0.48 },
  downleft: { name: '360 Flip', roll: 1, yaw: 1, end: 0, T: 0.58 }, downright: { name: 'Laser Flip', roll: -1, yaw: -1, end: 0, T: 0.58 },
};
export const KICK = 0.44;                                          // how long one push takes: little legs, quick kicks
const TICK = 1 / 120, KEEP = 0.17, TALL = 4.7, POST = 1.1;          // (KEEP: how long a key pressed too soon is remembered; TALL: how much room your head needs; POST: a rail's leg)
export const postsOf = (r) => (r.side ? [] : [lerp(r.a, r.b, 0.12), lerp(r.a, r.b, 0.88)]);

// everything about skating one tunnel (made by makeTrack). It can hold more than one skater: each makeSkater is one
export function makeSkating(track) {
  const { main, ways, airAt, partAt, runAt, bumpAt, rails, leaps, door } = track;
  // which way "down" is, s along, in the straightened tunnel; and how hard the tunnel's bending there, across and up
  function gravityAt(way, s, g) { const f = ways[way].at(s); return [-g * f.R[1], -g * f.N[1], g * f.T[1]]; }
  function bendAt(way, s) { const w = ways[way], a = w.at(s - 2), b = w.at(s + 2), f = w.at(s), d = mul(sub(b.T, a.T), 0.25); return [dot(d, f.R), dot(d, f.N)]; }
  // a bend's inside is shorter than its outside: how much further along you go for the same speed
  const quicker = (b, p, lo, hi) => 1 / clamp(1 - b[0] * p[0] - b[1] * p[1], lo, hi);
  const tubeAt = (way, s) => way !== 'main' || !!partAt(s).tube, sizeAt = (way, s) => (way !== 'main' ? 6.4 : airAt('main', s).size) - 0.12;

  // what's under p: how far off it you are (less than nothing: into it), which way it faces, and what it is: flat, curve, wall, deck, or the inside of a pipe
  function ground(way, p) {
    const s = -p[2]; if (tubeAt(way, s)) { const l = Math.hypot(p[0], p[1]) || 1e-6; return { gap: sizeAt(way, s) - l, n: [-p[0] / l, -p[1] / l, 0], kind: 'pipe' }; }
    const u = runAt(s), [d, y] = p, a = Math.abs(d), side = d < 0 ? -1 : 1; if (a > u.wide + 0.02 && y > u.lip - 0.6) return { gap: y - u.lip, n: UP, kind: 'deck', u };
    const b = bumpAt(s, d, u), h = y - u.low - b; let n, gap, kind;
    if (a <= u.flat) { n = UP; gap = h; kind = 'flat'; }
    else if (h >= u.R) return { gap: u.wide - a, n: [-side, 0, 0], kind: y >= u.lip ? 'none' : 'wall', u };
    else { const x = a - u.flat, dy = h - u.R, l = Math.hypot(x, dy) || 1e-6; n = [-side * x / l, -dy / l, 0]; gap = u.R - l; kind = 'curve'; }
    // (the rollers and the kickers tip it)
    if (a < 8.5) { const e = 0.2, bx = (bumpAt(s, d + e, u) - bumpAt(s, d - e, u)) / (2 * e), bs = (bumpAt(s + e, d, u) - bumpAt(s - e, d, u)) / (2 * e); n = unit([n[0] - n[1] * bx, n[1], n[2] + n[1] * bs]); gap *= clamp(n[1], 0.5, 1); }
    return { gap, n, kind, u };
  }

  function makeSkater(rnd = Math.random) {
    // fwd: the way you're going along the board. flip: 1 if that's its nose, -1 if you're rolling backwards. names: the tricks in this line. events: what's happened, for whoever's listening
    const S = { mode: 'ground', way: 'main', p: [0, 0, 0], v: [0, 0, 0], n: UP, up: UP, fwd: [0, 0, -1], flip: 1, spin: 0, charge: 0, crouch: 0, air: 0, vert: 0, off: 0, hop: 0, hopV: 0, hopG: 0, hopD: 0, hopT: 0,
      trick: null, spun: 0, grab: null, rail: null, bal: 0, balV: 0, held: 0, manual: 0, names: [], events: [], left: 0, t: 0, since: 9, landT: 9, push: 0, body: null, board: null, round: 0, link: 0, bails: 0, lost: 0,
      want: { flick: null, flickT: 9, pop: 9, grind: 9 }, was: false, wob: rnd() * 9, leap: null, out: null, live: false, steer: 0, get s() { return -S.p[2]; } };
    const tell = (what, more = {}) => S.events.push({ what, ...more }), did = (name) => { S.names.push(name); tell('trick', { name }); }, bank = () => { tell('done', { names: S.names }); S.names = []; };
    const clean = () => Object.assign(S, { spin: 0, charge: 0, air: 0, vert: 0, off: 0, hop: 0, hopD: 0, hopV: 0, trick: null, spun: 0, grab: null, rail: null, manual: 0, body: null, board: null, landT: 0, since: 9, round: 0 });
    // on the bottom of the tunnel, s along it, rolling on
    function place(s, sp = 24, way = 'main') {
      clean(); s = clamp(s, 1, ways[way].len - 4); const y = tubeAt(way, s) ? -sizeAt(way, s) : (() => { const u = runAt(s); return u.low + bumpAt(s, 0, u); })();
      Object.assign(S, { mode: 'ground', way, p: [0, y, -s], v: [0, 0, -sp], n: UP, up: UP, fwd: [0, 0, -1], flip: 1 });
    }
    place(3);

    // ---------- jumping ----------
    const POP = () => lerp(15.5, 21, S.charge) * Math.sqrt(FEEL.pop), weight = () => FEEL.gravity * airAt(S.way, S.s).float;
    const headroom = (s) => { if (tubeAt(S.way, s)) return 1; const u = runAt(s); return u.t - TALL * (0.4 + 0.6 * u.k); };
    function fly(vert = 0) { Object.assign(S, { letW: false, freshW: false, topped: false, mode: 'air', air: 0, vert, hopD: 0, spun: 0, spin: 0, manual: 0, rail: null, high: S.p[1] }); if (vert) { S.v[0] = 0; S.up = [-vert, 0, 0]; S.off = runAt(S.s).wide - Math.abs(S.p[0]); } }
    // (never so fast up that you'd hit your head, here or further along)
    function cap() {
      const g = weight(), fits = (vy) => { for (let t = 0.1; t < 2.4; t += 0.15) { const y = S.p[1] + vy * t - g * t * t / 2; if (y < S.p[1]) return true; if (y > headroom(S.s - S.v[2] * t)) return false; } return true; };
      for (let i = 0; i < 14 && S.v[1] > 3 && !fits(S.v[1]); i++) S.v[1] *= 0.88;
    }
    // a hop: high off the wall, and long: how many seconds
    function hop(high, long) { Object.assign(S, { hopD: long, hopT: 0, hopG: 8 * high / (long * long), hopV: 4 * high / long, manual: 0, air: 0 }); }
    const easy = () => S.names.length === 1 && S.names[0] === 'Ollie';
    function pop() {
      const k = POP(), n = S.n, g = S.mode === 'ground' ? ground(S.way, S.p) : null; tell('pop', { k: S.charge });
      if (S.mode === 'grind') {
        const r = S.rail, along = mul(S.railDir, S.railSp); if (r.side) { S.v = [0, k * 0.8, along[2]]; fly(r.side); } else { S.v = add(along, add([0, k * 0.9, 0], mul(cross(S.railDir, UP), S.steer * 7))); fly(); }
      }
      else if (g.kind === 'pipe') { hop(lerp(2.2, 3.4, S.charge), lerp(0.55, 0.75, S.charge)); }
      else if (n[1] < 0.55 && S.v[1] > 3 && over(g.u)) { S.v[1] += k * 0.24; fly(S.p[0] < 0 ? -1 : 1); }                       // up a wall: it's more height, not off the wall
      else if (n[1] < 0.55) { S.v = add(S.v, add(mul(n, k * 0.55), [0, k * 0.35, 0])); fly(); }
      else { S.v = [S.v[0], Math.max(S.v[1], 0) + k, S.v[2]]; fly(); }
      if (S.mode === 'air') cap(); S.since = 0; S.charge = 0; S.want.pop = 9; if (!S.names.length) did('Ollie');
    }
    // near the top of a wall, where there is an edge to go over (not in the narrow ends)
    const over = (u) => u && u.k > 0.98 && S.p[1] > u.lip - 6;
    function flick(o) { if (easy()) S.names.length = 0; S.trick = { ...o, t: 0 }; S.want.flick = null; S.want.flickT = 9; tell('flick', { name: o.name }); }
    function caught() { did(S.trick.name); if (Math.abs(S.trick.yaw) === 0.5) S.flip *= -1; S.trick = null; tell('catch'); }
    const wantsFlick = () => S.want.flick && S.want.flickT < KEEP;
    // would a jump from here come down on a curve? Then a trick is a hop that follows the wall round, instead of a leap into it
    function curved(v) {
      const k = ground(S.way, S.p).kind; if (k !== 'flat') return k !== 'deck'; let p = S.p, vy = POP(); const g = weight();
      for (let t = 0; t < 1.3; t += 1 / 40) { vy -= g / 40; p = [p[0] + v[0] / 40, p[1] + vy / 40, p[2] + v[2] / 40]; if (tubeAt(S.way, -p[2])) return true; const q = ground(S.way, p); if (q.gap <= 0) return q.kind !== 'flat'; } return false;
    }
    // the part of a hop that's the same wherever you do it. true: it's just come down
    function hopping(dt) {
      S.hopT += dt; S.air = S.hopT; S.hop += S.hopV * dt; S.hopV -= S.hopG * dt; if (S.trick) { S.trick.t += dt; if (S.trick.t >= S.trick.T) caught(); }
      if (S.hop > 0 || S.hopV > 0) return false; if (S.trick) caught(); S.hop = S.hopD = 0; S.air = 0; S.landT = 0; S.grab = null; tell('land', { k: 0.3, vert: 0 }); return true;
    }
    function grabbing(inp) { if (inp.grab && !S.trick) { if (!S.grab) { S.grab = S.freshW ? 'Nosegrab' : inp.brake ? 'Tailgrab' : 'Indy'; if (easy()) S.names.length = 0; did(S.grab); tell('grab'); } } else S.grab = null; }
    // on two wheels: W and S to balance. true: you've lost it
    function wheels(inp, dt, can) {
      if (!(inp.manual && can)) { S.manual = 0; return false; }
      if (!S.manual) { S.manual = 1; S.held = 0; S.bal = (rnd() < 0.5 ? -1 : 1) * 0.1; S.balV = 0; did('Manual'); tell('manual'); }
      return balance((inp.push ? 1 : 0) - (inp.brake ? 1 : 0), dt);
    }
    // like standing a broom on your hand: the further over it is, the faster it goes (and the longer the line of tricks, the harder). true: you've lost it
    function balance(push, dt) {
      S.held += dt; const k = (3.2 + Math.min(S.held, 8) * 0.55 + Math.min(Math.max(0, S.names.length - 4), 24) * 0.16) * FEEL.wobble;
      S.balV += (k * S.bal + push * 7.5 + Math.sin(S.t * 2.3 + S.wob) * 0.5 * FEEL.wobble) * dt; S.balV *= Math.exp(-1.1 * dt); S.bal += S.balV * dt; return Math.abs(S.bal) > 1;
    }
    const charging = (inp, dt) => { S.charge = inp.crouch ? Math.min(1, S.charge + dt / 0.4) : S.want.pop < KEEP ? S.charge : 0; };
    // jumping again off easy ground starts a new line of tricks, unless you've been on two wheels for a moment (or just gone right round a pipe)
    const fresh = () => { if (S.names.length && !S.hopD && (wantsFlick() || S.want.pop < KEEP) && !(S.manual && S.held > 0.2) && S.link <= 0) bank(); };
    // and a line's finished once you've rolled along for a moment
    const ending = (on, dt) => { S.flatT = on && !S.manual && !S.hopD ? (S.flatT || 0) + dt : 0; if (S.flatT > 0.4 && S.landT > 0.4 && S.link <= 0 && S.names.length) bank(); };

    // ---------- round the inside of a pipe ----------
    function pipe(inp, dt) {
      const s = S.s, air = airAt(S.way, s), r = sizeAt(S.way, s), l = Math.hypot(S.p[0], S.p[1]) || 1, a = l < 0.5 ? [0, -1] : [S.p[0] / l, S.p[1] / l], t = [-a[1], a[0], 0],
        g = gravityAt(S.way, s, FEEL.gravity), bend = bendAt(S.way, s); let w = -S.v[2], c = dot(S.v, t);
      // along: the draught carries you if you're slower than it is; downhill you go faster
      const wind = air.wind + 6 + (inp.push && !S.manual ? 7 : 0); if (inp.brake && !S.manual) w = Math.max(Math.min(w, 13), w - 34 * dt); else if (w < wind) w += Math.max(9, (wind - w) * air.push * 1.3) * dt; else w -= (w - wind) * 0.35 * dt;
      if (S.wait) w = damp(w, 0, 3, dt); else w = clamp(w - g[2] * 0.3 * dt, 6, 58);
      // round: you steer, your weight takes you back to the bottom, and a bend throws you up its outside
      const out = clamp(-(bend[0] * t[0] + bend[1] * t[1]) * w * w * 0.5, -46, 46), down = (g[0] * t[0] + g[1] * t[1]) * (inp.turn ? 0.34 : 0.8);
      c += (inp.turn * 82 * (S.manual ? 0.4 : 1) + down + out * (inp.turn ? 0.4 : 1)) * dt; c *= Math.exp(-(inp.turn ? 1.5 : 2.4) * dt); c = clamp(c, -FEEL.round, FEEL.round);
      const by = c / Math.max(3, r - S.hop) * dt, cs = Math.cos(by), sn = Math.sin(by), a2 = [a[0] * cs - a[1] * sn, a[0] * sn + a[1] * cs], t2 = [-a2[1], a2[0], 0];
      S.p = [a2[0] * r, a2[1] * r, S.p[2] - w * quicker(bend, S.p, 0.55, 1.6) * dt]; S.v = add(mul(t2, c), [0, 0, -w]); S.n = S.up = [-a2[0], -a2[1], 0];
      const f = unit(flat(add(S.fwd, mul(sub(unit(S.v), S.fwd), 1 - Math.exp(-14 * dt))), S.n)); S.fwd = f; S.steer = inp.turn * 0.7; S.spin = damp(S.spin, 0, 8, dt);
      // all the way round
      if (Math.abs(c) < 4 || Math.sign(c) !== Math.sign(S.round || c)) S.round = 0; S.round += by; S.link = Math.max(0, S.link - dt); if (Math.abs(S.round) > Math.PI * 2) { S.round = 0; did('Loop the Pipe'); S.link = 0.9; }
      S.push = Math.max(0, S.push - dt); if (inp.push && !S.manual && !S.hopD && !inp.crouch && !S.push && w < wind + 2 && Math.abs(c) < 12) { S.push = KICK; tell('push'); }
      if (wheels(inp, dt, !S.hopD && S.landT > 0.02)) { S.manual = 0; tell('bail', { why: 'manual', soft: true, names: S.names }); S.names = []; S.wheelsOff = 1; }
      charging(inp, dt); fresh();
      if (!S.hopD) { if (wantsFlick()) { const o = S.want.flick; hop(1.9, Math.max(0.5, o.T + 0.05)); tell('pop', { k: S.charge }); flick(o); } else if (S.want.pop < KEEP) pop(); }
      else { if (!S.trick && wantsFlick()) { const o = S.want.flick, left = (S.hopV + Math.sqrt(Math.max(0, S.hopV ** 2 + 2 * S.hopG * S.hop))) / S.hopG; if (left > 0.22) flick({ ...o, T: clamp(left - 0.02, o.T * 0.6, o.T) }); } grabbing(inp); hopping(dt); }
      ending(true, dt);
    }

    // ---------- rolling in a half-pipe ----------
    function roll(inp, dt) {
      let { n, v, fwd } = S; const here = ground(S.way, S.p), u = here.u, s = S.s, sp0 = len(v), gv = gravityAt('main', s, weight()), g = weight(), steep = 1 - n[1];
      v = add(v, mul(flat(gv, n), dt));
      // the narrow ends: a draught, in from the pipe behind and on into the one ahead
      if (u.k < 0.95 && !S.wait) { const w = -v[2], near = s - u.p.a < u.p.z - s, want = near ? 26 : 24, k = 1 - u.k; if (w < want) v = [v[0], v[1], v[2] - Math.min(want - w, 70 * k * dt)]; }
      // (standing still in a dip, nobody's stuck: a breath of it carries you on)
      if (n[1] > 0.9 && sp0 < 7 && !inp.brake && !inp.push && !S.wait) v = [v[0], v[1], v[2] - 11 * dt];
      // steering turns you and the way you're going together, so it costs no speed
      const by = -inp.turn * lerp(3.3, 1.9, clamp(sp0 / 40, 0, 1)) * FEEL.turn * (S.manual ? 0.4 : 1) * dt; fwd = turn(fwd, n, by); v = turn(v, n, by);
      // on the flat the wheels hold the line; on a wall there's nothing pressing them down, so the board follows you instead
      const sp = len(v); if (sp > 0.6) {
        if (dot(v, fwd) < 0) { fwd = mul(fwd, -1); S.flip *= -1; }
        const a = angle(fwd, v, n); v = turn(v, n, -a * (1 - Math.exp(-11 * (1 - steep) * dt))); fwd = turn(fwd, n, a * (1 - Math.exp(-9 * steep * dt)));
        if (S.landT < 0.4) fwd = turn(fwd, n, a * (1 - Math.exp(-14 * dt)));
      }
      let s1 = len(v); const go = s1 > (steep > 0.02 ? 1e-4 : 0.5) ? mul(v, 1 / s1) : fwd;
      S.push = Math.max(0, S.push - dt); S.link = Math.max(0, S.link - dt);
      if (inp.push && !S.manual && !S.hopD && n[1] > 0.9 && s1 < FEEL.push) { s1 = Math.min(FEEL.push, s1 + (s1 < 10 ? 26 : 17) * dt); if (!inp.crouch && !S.push) { S.push = KICK; tell('push'); } }
      if (inp.brake && !S.manual) s1 = Math.max(0, s1 - 30 * dt); if (S.wait) s1 = damp(s1, 0, 3, dt);
      if (inp.crouch && here.kind === 'curve' && s1 > 8) s1 += FEEL.pump * dt;
      const most = Math.sqrt(Math.max(100, FEEL.top ** 2 - 2 * g * Math.max(0, S.p[1] - u.low))); if (s1 > most) s1 = damp(s1, most, 5, dt);          // (as fast as you can go at the bottom; less, higher up)
      s1 = Math.max(0, s1 - (0.5 * n[1] + s1 * 0.012) * dt); v = mul(go, s1); S.v = v; S.fwd = fwd;
      if (wheels(inp, dt, !S.hopD && n[1] > 0.9 && s1 > 5 && S.landT > 0.02)) return bail('manual');
      charging(inp, dt); if (n[1] > 0.95) fresh();
      // a trick key jumps and does the trick at once
      const launch = n[1] < 0.55 && v[1] > 3 && over(u) && v[1] ** 2 > 2 * g * (u.lip - S.p[1]);
      if (wantsFlick() && !S.hopD) { const o = S.want.flick; if (launch || !curved(v)) { pop(); flick(o); return; } hop(1.9, Math.max(0.5, o.T + 0.05)); tell('pop', { k: S.charge }); flick(o); }
      if (S.hopD) { hopping(dt); if (launch && S.hopD) { S.v[1] += POP() * 0.24; fly(S.p[0] < 0 ? -1 : 1); cap(); S.since = 0; S.charge = 0; return; } }          // near the top, and quick enough: up and over
      if (S.want.pop < KEEP && !S.hopD) { pop(); return; }
      // move, and stay on whatever's under you
      const was = here.kind, d0 = S.p[0]; let p = add(S.p, [v[0] * dt, v[1] * dt, v[2] * quicker(bendAt('main', s), S.p, 0.75, 1.3) * dt]); p = walls(p); if (tubeAt('main', -p[2])) { S.p = p; return; }
      const u1 = runAt(-p[2]), side = p[0] < 0 ? -1 : 1;
      if (was === 'deck') {                                          // off the deck and over the edge: drop in. (It tips you that way: there's nothing up there to skate on)
        if (hole(side, -p[2])) { S.hole = true; if (inp.push) { S.p = p; return slip(); } }
        S.v = [S.v[0] - (d0 < 0 ? -1 : 1) * 30 * dt, 0, S.v[2]];
        if (Math.abs(p[0]) <= u1.wide) { const k = d0 < 0 ? -1 : 1; if (S.hop > 0.2) return loose(p); S.p = [k * u1.wide, u1.lip - 0.05, p[2]]; S.v = [0, -Math.max(10, Math.abs(S.v[0])), S.v[2]]; S.n = S.up = [-k, 0, 0]; S.fwd = unit(S.v); S.hop = S.hopD = 0; S.trick = null; tell('dropin'); return; }
      }
      else if (was !== 'flat' && Math.abs(p[0]) > u1.wide - 1.5 && p[1] > u1.lip + 0.6) { S.p = p; fly(u1.k > 0.98 ? side : 0); S.since = 0.2; return; }                 // (the edge has dropped away below you)
      else if (was !== 'flat' && S.v[1] > 0 && Math.abs(p[0]) > u1.wide - 1.5) {
        if (u1.k <= 0.98 && !hole(side, -p[2])) { if (p[1] > u1.lip - 0.4) { p[1] = damp(p[1], u1.lip - 0.4, 14, dt); S.v[1] = 0; } }                             // (in the narrow ends there's no edge to go over)
        else if (p[1] >= u1.lip) { if (S.v[1] < 2.5) { p[1] = u1.lip - 0.02; S.v[1] = 0; } else { S.p = [side * u1.wide, p[1], p[2]]; fly(side); cap(); S.since = 0; tell('lip'); return; } }       // (only just made it: tip back down)
      }
      if (was !== 'deck' && Math.abs(p[0]) > u1.wide - 0.05) p[0] = side * (u1.wide - 0.05); const q = ground('main', p), leaving = dot(S.v, q.n); if (q.gap > 0.9 || (leaving > 3 && q.gap > 0 && q.n[1] > 0.8 && n[1] > 0.7)) { S.p = p; const kick = S.v[1] > 5; fly(); if (kick) { tell('kicker'); if (!S.names.length) did('Ollie'); } return; }
      p = sub(p, mul(q.n, q.gap)); p[2] = sub(p, [0, 0, 0])[2]; if (dot(q.n, n) < 0.99999) { const l = len(S.v), t = flat(S.v, q.n); S.v = len(t) > 0.01 ? mul(unit(t), l) : t; S.fwd = unit(flat(S.fwd, q.n)); }
      S.p = p; S.n = S.up = q.n; ending(n[1] > 0.95, dt);
    }
    // in the middle of a hop when what you were hopping over ran out: carry on through the air from where you are
    function loose(p) { const { trick, grab, hop, hopV } = S; S.p = add(p, mul(S.n, hop)); S.v = add(S.v, mul(S.n, hopV)); fly(); S.trick = trick; S.grab = grab; S.hop = 0; S.since = 0.2; }
    // the tunnel's own walls and the rails' legs: you slide along them. And you can't go back up the pipe you came by
    function walls(p) {
      p = [...p]; const s = -p[2]; if (tubeAt(S.way, s)) { if (S.way === 'main' && S.v[2] > 0) { p[2] = -(partAt(S.s).a + 0.3); if (tubeAt('main', -p[2])) p[2] = S.p[2]; S.v = [S.v[0], S.v[1], -Math.max(8, S.v[2] * 0.5)]; if (S.mode === 'ground') { S.fwd = unit(flat(S.v, S.n)); } } return p; }
      const u = runAt(s), hit = (nx) => { const into = -S.v[0] * nx; if (into <= 0) return; S.v = [S.v[0] + nx * into * 1.05, S.v[1], S.v[2]]; if (S.mode === 'ground' && len(S.v) > 1) S.fwd = unit(flat(S.v, S.n)); if (into > 5) tell('bump', { k: clamp(into / 30, 0, 1) }); };
      const lo = u.l - u.x + 1.2, hi = u.r - u.x - 1.2; if (p[0] < lo) { p[0] = damp(p[0], lo, 25, TICK); hit(1); } if (p[0] > hi) { p[0] = damp(p[0], hi, 25, TICK); hit(-1); }
      for (const r of rails) if (!r.side && p[1] < u.low + 2 + bumpAt(s, 0, u)) for (const at of postsOf(r)) if (Math.abs(s - at) < POST && Math.abs(p[0]) < POST) { const k = p[0] < 0 ? -1 : 1; p[0] = damp(p[0], k * POST, 30, TICK); }
      return p;
    }
    const hole = (side, s) => S.way === 'main' && side === door.sgn && s > door.s - 17 && s < door.s + 14;

    // ---------- in the air ----------
    function air(inp, dt) {
      const g = gravityAt(S.way, S.s, weight()); S.air += dt; if (!inp.push) S.letW = true; S.freshW = S.letW && inp.push; const was = tubeAt(S.way, S.s); S.v = [S.v[0] + g[0] * dt * (S.vert ? 0 : 1), S.v[1] + g[1] * dt, S.v[2] + g[2] * dt];
      if (was) { const l = Math.hypot(S.p[0], S.p[1]) || 1, a = l < 1 ? [0, -1] : [S.p[0] / l, S.p[1] / l]; S.v = [S.v[0] + a[0] * 24 * dt, S.v[1] + a[1] * 24 * dt, Math.min(-10, S.v[2])]; }
      let p = add(S.p, mul(S.v, dt)); S.high = Math.max(S.high, p[1]);
      // the hidden way: over the edge beside the hole, press W and you go in (you have to mean it: it takes you out of the tunnel)
      if (S.way === 'main' && !was && hole(p[0] < 0 ? -1 : 1, -p[2]) && p[1] > runAt(-p[2]).lip - 1 && Math.abs(p[0]) > runAt(-p[2]).wide - 2) { S.hole = true; if (S.freshW) { S.p = p; return slip(); } }
      if (!tubeAt(S.way, -p[2])) {
        const u = runAt(-p[2]), top = u.t - TALL * (0.4 + 0.6 * u.k); if (p[1] > top) { p[1] = damp(p[1], top, 14, dt); S.v[1] = Math.min(S.v[1], 0); }
        // straight up off a wall: you're kept over the edge, a little way out from it, so you always come back down onto the wall
        if (S.vert) {
          if (p[1] >= u.lip) S.topped = true; const near = S.v[1] < 0 ? clamp((p[1] - u.lip) / 3, 0, 1) : 1; S.off = damp(S.off, 1.1 * near, 9, dt); if (S.v[1] < 0 && p[1] < u.lip + 0.6) S.off = damp(S.off, 0, 26, dt); p[0] = S.vert * (u.wide - S.off);
          // a jump just after you've left the edge still counts
          if (S.want.pop < KEEP && S.since < 0.13 && !S.late) { S.late = true; S.v[1] += POP() * 0.24; cap(); S.want.pop = 9; S.charge = 0; tell('pop', { k: 0.5 }); }
        } else S.off = 0;
      } else if (S.vert) S.vert = 0;
      p = walls(p); if (S.since > 0.2) S.late = false;
      // spinning, and coming back in line by yourself if you're not
      const soon = S.v[1] < 0 || S.vert === 0; S.spin = damp(S.spin, -inp.turn * FEEL.spin, inp.turn ? 11 : 9, dt); const by = S.spin * dt, down = S.vert ? [0, Math.min(S.v[1], -4), S.v[2]] : [S.v[0], 0, S.v[2]];
      S.fwd = unit(flat(S.fwd, S.up)); S.spun += by; S.fwd = turn(S.fwd, S.up, by);
      if (!inp.turn && soon && len(down) > 2) {
        const d = unit(flat(down, S.up)); let a = angle(S.fwd, d, S.up); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI;
        const w = a * (1 - Math.exp(-4.5 * dt)); S.fwd = turn(S.fwd, S.up, w); S.spun += w;
      }
      const q = ground(S.way, p); if (!S.vert) { const to = q.gap < 14 ? q.n : UP, up = unit(add(mul(S.up, Math.exp(-6 * dt)), mul(to, 1 - Math.exp(-6 * dt)))); S.up = up; S.fwd = unit(flat(S.fwd, up)); }
      S.hop = damp(S.hop, 0, 6, dt); if (S.trick) { S.trick.t += dt; if (S.trick.t >= S.trick.T) caught(); }
      if (!S.trick && wantsFlick()) {
        // near the ground it goes a bit quicker, to fit; with no time left at all, it's kept for the moment you land
        const h = S.vert ? p[1] - runAt(-p[2]).lip : q.gap, G = weight(), left = h > 90 ? 9 : (S.v[1] + Math.sqrt(Math.max(0, S.v[1] ** 2 + 2 * G * Math.max(0, h)))) / G, o = S.want.flick;
        if (left > 0.22) flick({ ...o, T: clamp(left, o.T * 0.75, o.T) }); else if (!S.vert) S.want.flickT = 0;
      }
      grabbing(inp);
      if ((inp.grind || S.want.grind < 0.3) && S.since > 0.06 && !(S.regrind > 0) && tryGrind(p, inp)) return;
      S.regrind = Math.max(0, (S.regrind || 0) - dt);
      if (q.gap < -0.05 && !S.vert && dot(S.v, q.n) >= 0.01) p = sub(p, mul(q.n, q.gap));                                       // (the ground coming up at you while you're still going up)
      if ((S.vert ? p[1] < runAt(-p[2]).lip && (S.v[1] < 0 ? Math.abs(S.off) < 0.25 || (S.topped && p[1] < runAt(-p[2]).lip - 1) : S.topped && p[1] < runAt(-p[2]).lip - 0.5) : q.gap <= 0 && dot(S.v, q.n) < 0.01)) { S.p = sub(p, mul(q.n, q.gap)); land(q); return; }
      S.p = p;
    }
    // how far off straight you'd land, 0 to 90 degrees (backwards is as good as forwards: the board's the same both ways). In a pipe you always land it
    function land(q) {
      const into = -dot(S.v, q.n), t = flat(S.v, q.n), sp = len(t), kind = q.kind === 'pipe'; let f = unit(flat(S.fwd, q.n)), off = 0; if (sp > 4) { off = Math.abs(angle(f, t, q.n)); if (off > Math.PI / 2) off = Math.PI - off; }
      const half = Math.round(Math.abs(S.spun) / Math.PI), left = S.trick ? 1 - S.trick.t / S.trick.T : 0; S.n = S.up = q.n;
      if (!kind) { if (left > 0.3) return bail('flip'); if (off > 1.05) return bail('sideways'); if (into > 48) return bail('hard'); }
      if (S.trick) { did(S.trick.name); if (Math.abs(S.trick.yaw) === 0.5) S.flip *= -1; S.trick = null; }
      if (half) { if (easy()) S.names.length = 0; did(String(half * 180)); } const lip = S.vert ? q.u.lip : 0, high = S.vert ? Math.max(0, S.high - lip) : 0; if (high > 2 && S.names.every((x) => x === 'Ollie')) { S.names.length = 0; did('Air'); }
      // coming down along the ground you keep your speed; flat onto it, you lose some
      const all = Math.hypot(sp, into), keep = clamp(1.6 - (into / (all || 1)) * 2.2, 0, 1), sketchy = off > 0.62; const to = lerp(sp, all, keep) * (sketchy ? 0.72 : 1);
      S.v = sp > 0.01 ? mul(unit(t), Math.min(to, FEEL.top)) : [0, 0, 0]; if (sp > 1 && dot(f, t) < 0) { f = mul(f, -1); S.flip *= -1; }
      tell('land', { k: clamp(into / 30, 0.15, 1), sketchy, vert: S.vert, over: high });
      Object.assign(S, { mode: 'ground', fwd: f, vert: 0, off: 0, hop: 0, hopD: 0, landT: 0, grab: null, spin: 0, spun: 0, air: 0, sketchy });
    }

    // ---------- on a rail ----------
    const railX = (r, s) => (r.side ? r.side * runAt(s, r.part).wide : r.d);
    function tryGrind(p, inp) {
      const s = -p[2]; let best = null, bd = 3.1; if (S.way !== 'main' || (S.trick && S.trick.t < S.trick.T * 0.55)) return false;
      for (const r of rails) {
        if (s < r.a - 1 || s > r.b + 1) continue; const at = clamp(s, r.a + 0.1, r.b - 0.1), q = [railX(r, at), r.y(at), -at], away = sub(p, q), l = len(away);
        if (away[1] < -1.3 || l > bd || (S.v[1] > 6 && away[1] < 0.6)) continue; if (!r.side && Math.abs(S.v[2]) < Math.hypot(S.v[0], S.v[2]) * 0.3) continue; bd = l; best = { r, at, away };
      }
      if (!best) return false; if (S.trick) { did(S.trick.name); if (Math.abs(S.trick.yaw) === 0.5) S.flip *= -1; S.trick = null; }
      const { r, at, away } = best, along = -S.v[2], way = Math.abs(along) > 1.5 ? Math.sign(along) : 1, half = Math.round(Math.abs(S.spun) / Math.PI); if (easy()) S.names.length = 0; if (half) did(String(half * 180));
      let a = Math.acos(clamp(Math.abs(unit(flat(S.fwd, UP))[2]), 0, 1)); if (S.vert) a = 0; const kind = a > 0.85 ? 'Boardslide' : S.freshW ? 'Nosegrind' : inp.brake ? '5-0' : '50-50'; did(kind); tell('grind', { kind });
      Object.assign(S, { mode: 'grind', rail: r, railDir: [0, 0, -way], railWay: way, railT: at, railSp: clamp(Math.abs(along), 14, FEEL.top), away, kind, bal: (rnd() < 0.5 ? -1 : 1) * 0.08, balV: 0, held: 0, spun: 0, spin: 0, vert: 0, hop: 0, grab: null, up: UP, p }); S.want.grind = 9; S.charge = 0; return true;
    }
    function grind(inp, dt) {
      const r = S.rail; S.railSp = Math.max(0, S.railSp - 2.5 * dt); S.railT += S.railWay * S.railSp * dt; S.away = mul(S.away, Math.exp(-24 * dt)); S.steer = inp.turn; const at = clamp(S.railT, r.a, r.b);
      S.p = add([railX(r, at), r.y(at), -at], S.away); S.v = mul(S.railDir, S.railSp); S.n = UP;
      const side = cross(S.railDir, UP), to = S.kind === 'Boardslide' ? (dot(S.fwd, side) < 0 ? mul(side, -1) : side) : dot(S.fwd, S.railDir) < 0 ? mul(S.railDir, -1) : S.railDir, f = flat(S.fwd, UP), f1 = len(f) > 0.1 ? unit(f) : S.railDir;
      S.fwd = turn(f1, UP, angle(f1, to, UP) * (1 - Math.exp(-16 * dt))); charging(inp, dt);
      if (balance(inp.turn, dt)) return bail('rail');
      if (wantsFlick()) { const o = S.want.flick; pop(); flick(o); S.regrind = 0.3; return; } if (S.want.pop < KEEP) { pop(); S.regrind = 0.3; return; }
      if (S.railT < r.a || S.railT > r.b || S.railSp < 2) { S.v = r.side ? [0, 5, S.v[2]] : add(S.v, [0, 4, 0]); fly(r.side || 0); S.regrind = 0.4; S.since = 0.2; }
    }

    // ---------- coming off ----------
    function bail(why) {
      S.bails++; const out = S.n || UP, v = S.v;
      S.body = { p: add(S.p, mul(S.up, 1.3)), v: add(mul(v, 0.8), add(mul(out, 5), [0, S.n[1] > 0.5 ? 7 : 0, 0])), a: 0, w: clamp(len(v) * 0.35, 4, 12), axis: unit(add(cross(UP, len(v) > 1 ? v : [1, 0, 0]), [0, 0, 1e-4])) };
      S.board = { p: add(S.p, mul(S.up, 0.6)), v: add(mul(v, 1.05), [rnd() * 6 - 3, 6, rnd() * 6 - 3]), a: 0, w: 9 + rnd() * 6, axis: unit([rnd() - 0.5, 0.2, rnd() - 0.5]), up: S.up, fwd: S.fwd };
      Object.assign(S, { mode: 'bail', down: 0, hop: 0, hopD: 0, trick: null, grab: null, vert: 0, rail: null, manual: 0, spin: 0, charge: 0 }); tell('bail', { why, names: S.names }); S.names = [];
    }
    function tumble(o, r, dt) {
      o.v = add(o.v, mul(gravityAt('main', S.s, weight()), dt)); const keep = [S.v, S.p, S.mode]; S.v = o.v; S.p = o.p; let p = walls(add(o.p, mul(o.v, dt))); o.v = S.v; [S.v, S.p, S.mode] = keep; const q = ground('main', p);
      if (q.gap < r) {
        p = add(p, mul(q.n, r - q.gap)); const into = dot(o.v, q.n); if (into < 0) { o.v = sub(o.v, mul(q.n, into * (into < -4 ? 1.38 : 1))); if (into < -5) tell('thud', { k: clamp(-into / 30, 0, 1) }); }
        const n = dot(o.v, q.n), t = mul(flat(o.v, q.n), Math.exp(-1.7 * dt)); o.v = add(t, mul(q.n, n)); o.w = damp(o.w, len(t) * 0.55, 6, dt);
      }
      o.a += o.w * dt; o.p = p;
    }
    function down(inp, dt) {
      S.down += dt; tumble(S.body, 0.95, dt); tumble(S.board, 0.3, dt); S.p = sub(S.body.p, [0, 0.95, 0]); S.v = S.body.v;
      if (S.down > 1.5 || (S.down > 0.55 && (S.want.pop < KEEP || S.want.flickT < KEEP))) { const s = S.s; S.names = []; place(s, 9, S.way); S.want = { flick: null, flickT: 9, pop: 9, grind: 9 }; tell('up'); }
    }

    // ---------- the hidden way ----------
    function slip() { did('Secret Way'); tell('slip'); S.slipT = 0; S.slipV = S.v; S.slipP = S.p; Object.assign(S, { mode: 'slip', vert: 0, trick: null, hop: 0, hopD: 0, grab: null, rail: null, spun: 0 }); }
    function slipping(dt) {
      S.slipT += dt; const k = clamp(S.slipT / 0.5, 0, 1), u = runAt(door.s), end = [door.edge - u.x, door.mid - door.half * 0.4, -door.s], q = k * k * (3 - 2 * k), out = [door.sgn, 0, 0]; S.air = S.slipT;
      S.p = [0, 1, 2].map((i) => lerp(S.slipP[i], end[i], q) + (i === 1 ? Math.sin(k * Math.PI) * 2 : 0)); S.v = lerp3(S.slipV, mul(out, 24), k); S.up = unit(add(S.up, mul(UP, 9 * dt))); S.fwd = unit(flat(add(S.fwd, mul(out, 9 * dt)), S.up)); S.spin = 0;
      if (k >= 1) { const y = S.p[1] - door.mid; S.way = 'side'; S.p = [0, clamp(y, -5, 0), -0.6]; S.v = [0, -3, -24]; S.fwd = [0, 0, -1]; S.up = UP; S.mode = 'air'; S.air = 0.2; S.since = 9; tell('way'); }
    }
    const lerp3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

    // inp: { turn: -1 left to 1 right, push, brake, crouch, grind, grab, manual }, all of them always given
    function step(inp, dt) { S.left = Math.min(S.left + dt, 0.1); while (S.left >= TICK) { S.left -= TICK; if (!S.leap && !S.out) tick(inp, TICK); } }
    function tick(inp, dt) {
      S.t += dt; S.since += dt; S.landT += dt; const w = S.want; w.flickT += dt; w.pop += dt; w.grind += dt; if (!inp.manual) S.wheelsOff = 0; else if (S.wheelsOff) inp = { ...inp, manual: false };
      if (S.was && !inp.crouch && !S.spent) w.pop = 0; if (!inp.crouch) S.spent = false; S.was = inp.crouch; const mode = S.mode; S.steer = inp.turn; S.hole = false; const tube = tubeAt(S.way, S.s);
      if (mode === 'ground') { if (tube) pipe(inp, dt); else roll(inp, dt); } else if (mode === 'air') air(inp, dt); else if (mode === 'grind') grind(inp, dt); else if (mode === 'slip') slipping(dt); else down(inp, dt);
      if (mode !== 'air' && S.mode === 'air' && inp.crouch) S.spent = true;                          // (you've used up this press)
      if (mode === 'air' && S.mode !== 'air') S.spent = false; S.crouch = damp(S.crouch, inp.crouch ? 1 : 0, 14, dt);
      // from one kind of tunnel into the other
      const now = tubeAt(S.way, S.s); if (now !== tube && S.mode === 'ground') {
        if (now) { const l = Math.hypot(S.p[0], S.p[1]), r = sizeAt(S.way, S.s); if (l > 0.5) S.p = [S.p[0] * r / l, S.p[1] * r / l, S.p[2]]; else S.p = [0, -r, S.p[2]]; S.n = S.up = ground(S.way, S.p).n; S.v = [S.v[0], S.v[1], Math.min(-8, S.v[2])]; S.round = 0; }
        else if (S.p[1] > -0.5) { if (S.hop) S.p = add(S.p, mul(S.n, S.hop)); S.v = add(S.v, mul(S.n, 3)); const trick = S.trick; fly(); S.trick = trick; S.hop = 0; }                      // (out of a pipe while you're up its wall: off you come)
      }
      if (now && S.mode === 'bail') { const s = S.s; place(s, 14, S.way); tell('up'); }
      if (S.s > ways[S.way].len - 2.5) { S.out = S.way; if (S.names.length) bank(); }
      if (S.way === 'main') for (const l of leaps) if (S.s > l.a - 1 && S.s < l.z) { if (S.live) S.leap = l; else landed(l); break; }
      if (!Number.isFinite(S.p[0] + S.p[1] + S.p[2] + S.v[0] + S.v[1] + S.v[2] + S.fwd[0])) { S.lost++; place(S.good || 3); } else S.good = S.s;
    }
    // out of the far end of a leap through the car. name: what you did on the way
    function landed(l, name) { S.leap = null; const names = S.names; place(l.z + 2.5, 30); S.names = names; if (name) { S.link = 1.2; tell('land', { k: 0.6, vert: 0 }); } }
    // another arrow just after the first makes it the trick between them
    function flickKey(way, more) { const o = FLICKS[way]; if (more && S.trick && S.trick.t < 0.12) { S.trick = { ...o, t: S.trick.t / S.trick.T * o.T }; return; } S.want.flick = o; S.want.flickT = 0; }
    return { S, step, place, landed, did, bail, flick: flickKey, grindTap() { S.want.grind = 0; } };
  }

  // ---------- somebody to ride it who isn't you: the mouse ahead of you, and the robots ----------
  // bold: 0 just rolls along, 1 is always doing something. hide: whether it's after the hidden way out. gives what keys it would be holding, and presses the arrows itself
  function makeDriver(K, { bold = 0.5, hide = false, run = 38, rnd = Math.random } = {}) {
    const S = K.S, WAYS = Object.keys(FLICKS), inp = { turn: 0, push: false, brake: false, crouch: false, grind: false, grab: false, manual: false }; let side = rnd() < 0.5 ? -1 : 1, next = 1, loop = 0, wasAir = false;
    return (dt) => {
      Object.assign(inp, { turn: 0, push: false, brake: false, crouch: false, grind: false, grab: false }); next -= dt; loop -= dt; const s = S.s, tube = tubeAt(S.way, s), go = next < 0 && rnd() < bold;
      if (S.mode === 'bail' || S.mode === 'slip' || S.wait) return inp;
      if (tube) { if (go && S.mode === 'ground' && !S.hopD) { next = 1 + rnd() * 2; if (rnd() < 0.35) loop = 2.4; else K.flick(WAYS[Math.floor(rnd() * 8)]); } if (loop > 0) inp.turn = side; return inp; }
      const u = runAt(s), seek = hide && S.way === 'main' && s > door.s - 75 && s < door.s + 8; if (seek) side = door.sgn;
      if (S.mode === 'grind') { inp.turn = clamp(-S.bal * 3 - S.balV, -1, 1); inp.grind = true; return inp; }
      if (S.mode === 'air') { inp.push = seek && S.air > 0.15 && s > door.s - 14; if (!wasAir && S.vert && !seek) { side = -S.vert; if (rnd() < bold) { if (rnd() < 0.7) K.flick(WAYS[Math.floor(rnd() * 8)]); else inp.grab = true; } } if (S.vert && S.v[1] < 0 && rnd() < 0.02 * bold) inp.grind = true; wasAir = true; return inp; }
      wasAir = false; const steep = S.n[1] < 0.9, want = seek ? (s < door.s - run ? 0.1 : 1.05) : u.k < 0.6 ? 0.1 : 1.02, on = steep && S.v[1] > 1, dir = steep && S.v[1] < -1 ? [S.p[0] < 0 ? 1 : -1, 0, -0.6] : [side * Math.sin(want), 0, -Math.cos(want)];
      const f = unit(flat(on ? [0, Math.sin(want) * 1, -Math.cos(want)] : dir, S.n)), a = angle(S.fwd, f, S.n); inp.turn = clamp(-a * 4, -1, 1); if (steep && S.v[1] < -1) side = S.p[0] < 0 ? 1 : -1;
      inp.push = !steep && len(S.v) < 27; inp.crouch = steep && u.k > 0.9 && S.p[1] < u.lip - 1.2; if (go && !steep && !S.hopD) { next = 1.2 + rnd() * 2; K.flick(WAYS[Math.floor(rnd() * 8)]); } return inp;
    };
  }
  return { makeSkater, makeDriver, ground, tubeAt, sizeAt };
}
