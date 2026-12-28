// Carriage, the mice: riding a tunnel. How you slide is in mice-surf.js; this is how it feels and looks from where you are: which way up you are,
// the keys, your weight, the shake, the sounds, the mouse ahead that shows you the way, and in and out of the leap. makeRide is called once, by
// mice.js, with A (what main.js gave it: keys, snd() and help() are used here), Y (where you've got to) and made (the tunnel, mice-make.js).
// It gives back: enter() you're in; sliding(dt, act) and leaping(dt), each frame of those two; leave(how) you're on your way out.
import * as THREE from '../vendor/three.module.js';
import { clamp, damp, lerp, soft, wrap } from './util.js';
import { LEAPS, WAYS, real, zOf } from './mice-vents.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), v3 = (a) => V3(a[0], a[1], a[2]);

export function makeRide({ A, Y, made }) {
  const { keys } = A;
  function enter() {                                                  // you're in: a mouse, already sliding
    const { surf, track } = made.ride; if (!made.snd && A.snd()) made.snd = new made.kit.MiceSound(A.snd());
    Object.assign(Y,
      { state: 'mouse', m: surf.newRider(), kept: track.main.at(8).T, way: 'main', up: [0, 1, 0], fwd: null, pitch: -0.1, wide: 118, fade: 0, sink: 0, sank: 0,
        roll: 0, slide: 0, lean: 0, lit: 1 });
    Y.m.live = true;
    Y.yaw = Math.atan2(-Y.kept[0], -Y.kept[2]);
    Y.eye = [...Y.m.p];
    G.i = Math.max(0, made.ride.trail.findIndex((q) => q[2] > 13)); G.N = G.dir = null; made.guide.root.visible = true; A.help();
  }
  // how: 'main' the far end, 'side' the hidden way, 'back' you gave up: out of the vent you came in by
  function leave(how) { Object.assign(Y, { state: 'squeeze', t: 0, how, near: [...Y.eye] }); if (made.snd) made.snd.strain(); A.help(); }

  // ---------- which way up you are, small ----------
  // "down" is whatever you're on: the wall of a pipe, the face of a ramp; the real down when you're on the flat or flying.
  // Straight ahead is the way the tunnel goes, laid along that surface, and your own looking about is measured from there.
  function forward(T, up, dt) {
    const { sub, mul, add, dot, cross, len, unit } = made.kit, flat = (v) => sub(v, mul(up, dot(v, up))), raw = flat(T), l = len(raw);
    if (!Y.fwd || len(flat(Y.fwd)) < 0.05) { Y.fwd = l > 0.05 ? unit(raw) : unit(cross(up, [1, 0.1, 0])); return Y.fwd; }
    // (straight down a drop there's no "ahead" along the wall: carry on from the one you had)
    const old = unit(flat(Y.fwd)); if (!dt || l < 0.12) { if (dt) Y.fwd = old; return old; }
    const to = mul(raw, 1 / l), by = Math.atan2(dot(up, cross(old, to)), dot(old, to)), most = 4.5 * soft(clamp(l / 0.6, 0, 1)) * dt, a = clamp(by, -most, most);
    Y.fwd = unit(add(mul(old, Math.cos(a)), mul(cross(up, old), Math.sin(a))));
    return Y.fwd;
  }
  function stance(m, dt) {
    const { sub, mul, add, dot, cross, unit } = made.kit, pipe = made.ride.surf.pipeUp(m);
    let to = [0, 1, 0];
    if (pipe) to = pipe; else if (m.on === 'slope' && m.n && m.n[1] > 0.1) to = m.n;
    if (dt) {                                                          // turn towards it, round the way the tunnel runs, so even upside down there's a way round
      const u = Y.up, quick = 1 - Math.exp(-(pipe ? 13 : m.on ? 8 : 3.5) * dt);
      let n = add(mul(u, 1 - quick), mul(to, quick));
      if (dot(u, to) < -0.95) n = add(n, mul(cross(Y.kept, u), 0.1));
      n = unit(n);
      // (never so fast it's a lurch)
      const by = Math.acos(clamp(dot(u, n), -1, 1)), most = 5.5 * dt; Y.up = by > most ? unit(add(mul(u, 1 - most / by), mul(n, most / by))) : n;
    }
    const T = Y.kept, up = Y.up, ahead = forward(T, up, dt), right = cross(ahead, up), a = wrap(Y.yaw - Math.atan2(-T[0], -T[2])), c = Math.cos(Y.pitch);
    const look = add(mul(add(mul(ahead, Math.cos(a)), mul(right, -Math.sin(a))), c), mul(up, Math.sin(Y.pitch))),
      side = add(mul(right, Math.cos(a)), mul(ahead, Math.sin(a)));
    return { look, side, up: cross(side, look) };
  }

  // ---------- the mouse that shows you the way ----------
  const G = { i: 0, N: null, dir: null };
  function lead(dt) {
    const { add, sub, mul, dot, len, unit } = made.kit, m = Y.m, trail = made.ride.trail, r = made.guide.root; if (m.way !== 'main') { r.visible = false; return; }
    const L = trail.length - 1, at = (i) => trail[Math.min(L, Math.max(0, Math.floor(i)))], here = at(G.i), gap = here[2] - m.s;
    // it keeps a little way ahead: quicker if you're catching it, and it stops to wait if you're not
    let rate = clamp(1 + (13 - gap) * 0.09, 0, 2.6);
    if (gap > 26) rate = here[9] ? 0 : 0.6;
    if (gap > 60 || gap < -25) { let i = 0; while (i < L && trail[i][2] < m.s + 13) i++; G.i = i; }
    G.i = Math.min(L, G.i + rate * dt * 30);
    const k = G.i % 1, a = at(G.i), b = at(G.i + 1), jump = Math.abs(b[2] - a[2]) > 9, p = [3, 4, 5].map((j) => (jump ? a[j] : lerp(a[j], b[j], k))),
      v = jump ? [0, 0, 0] : mul(sub(at(G.i + 2).slice(3, 6), at(G.i - 1).slice(3, 6)), 10), n = a[9] ? a.slice(6, 9) : [0, 1, 0];
    const go = len(v) > 1 ? unit(v) : G.dir || [0, 0, 1], N = unit(sub(n, mul(go, dot(n, go)))); G.N = unit(G.N ? G.N.map((x, i) => damp(x, N[i], 12, dt)) : N);
    r.position.set(...sub(p, mul(G.N, a[9] ? 0.42 : 0.25)));
    r.up.set(...G.N);
    const stop = rate < 0.05;
    if (!stop || !G.dir) G.dir = go;
    r.lookAt(r.position.x - G.dir[0], r.position.y - G.dir[1], r.position.z - G.dir[2]);
    made.guide.speed = len(v) * rate;
    const was = made.guide.pose;
    made.guide.pose = stop ? 'sit' : a[9] ? 'slide' : 'fly';
    if (a[9] && !stop && made.guide.speed > 14) made.ride.draw.spray(sub(p, mul(G.N, 0.3)), add(mul(v, 0.55), mul(G.N, 3)), dt * 16, 5);
    if (made.snd && ((was !== 'fly' && made.guide.pose === 'fly' && Math.random() < 0.6) || (was !== 'sit' && stop))) made.snd.squeak(0.05);
    const to = v3(m.p);
    r.updateMatrixWorld();
    r.worldToLocal(to);
    made.guide.look.yaw = stop || gap > 18 ? clamp(Math.atan2(-to.x, -to.z), -2.1, 2.1) : 0;
    made.guide.look.nod = 0;
    r.visible = G.i < L - 1;
    made.guide.update(dt);
  }

  // ---------- riding ----------
  let lastKey = 0;
  function sliding(dt, act) {
    const { add, sub, mul, len } = made.kit, { surf, track } = made.ride, m = Y.m, face = stance(m, dt), way = (n) => track.ways[n];
    // (a tap just before you land still counts)
    const want = { yaw: Y.yaw, pitch: Y.pitch, look: face.look, side: face.side, f: keys.has('KeyW') - keys.has('KeyS'),
      r: keys.has('KeyD') - keys.has('KeyA'), jump: keys.has('Space')
      || Y.tap > 0 };
    Y.tap = Math.max(0, Y.tap - dt);
    if (Y.auto) { Object.assign(want, Y.auto(m), { look: undefined, side: undefined }); Y.yaw = want.yaw; Y.pitch = want.pitch * 0.5; }
    const { air, on, blown, lost, jumps } = m; if (act) surf.step(m, want, dt);
    if (m.leap) {
      const [x, y, u, w] = LEAPS[Y.k][1];
      made.leap.start(track, m.leap, (p) => real(p, Y.k), V3(x, y, zOf(Y.k, u)), WAYS[w]);
      Y.state = 'leap';
      Y.t = 0;
      if (made.snd) made.snd.slower();
      A.help();
      return;
    }
    // the tunnel's own bends turn your head for you, so you only steer
    const path = way(m.way), T = path.at(Math.min(path.len, m.s + 5)).T, heading = (v) => Math.atan2(-v[0], -v[2]);
    if (m.way !== Y.way) { Y.fwd = null; Y.fwd = forward(want.look || made.kit.lookDir(Y.yaw, 0), Y.up, 0); if (!Y.auto) Y.yaw = heading(T); }
    else if (!Y.auto) Y.yaw += wrap(heading(T) - heading(Y.kept));
    Y.kept = T; Y.way = m.way; const sp = Y.speed = len(m.v); Y.slide = damp(Y.slide, m.on === 'slope' ? 1 : 0, 12, dt);
    if (m.jumps !== jumps) { Y.tap = 0; Y.sank = -2.2; if (made.snd) made.snd.hop(); }
    const { draw } = made.ride, foot = sub(m.p, mul(Y.up, 0.42)), out = Y.m.edge;
    if (m.on && !on && air > 0.2) {
      const k = clamp(m.landed / 24, 0, 1);
      Y.sank += 1.2 + m.landed * 0.17;
      Y.shake = Math.max(Y.shake, k * 0.7);
      if (made.snd) made.snd.land(k);
      draw.spray(add(foot, mul(m.v, 0.05)), add(mul(m.v, 0.75), mul(Y.up, 5)), 10 + k * 40, 11);
    }
    // spray off the edge you're leaning on, thrown to the outside of the turn
    if (m.on && act) {
      const hard = clamp(m.skid * 1.5 + Math.abs(out) * 0.35, 0, 1) * clamp((sp - 9) / 20, 0, 1);
      if (hard > 0.06) draw.spray(add(foot, add(mul(face.look, 2.2), mul(face.side, out * 0.35))),
        add(add(mul(m.v, 0.62), mul(face.side, -out * 9)), mul(Y.up, 3 + 5 * hard)), hard * 260 * dt, 5);
    }
    // your weight: pressed down in a dip and at the bottom of a bank, light over a rise, and let up slowly
    const press = clamp((m.on ? m.press - 1 : -1) * 0.13, -0.16, 0.3);
    Y.sank += ((press - Y.sink) * 210 - Y.sank * 19) * dt;
    Y.sink = clamp(Y.sink + Y.sank * dt, -0.24, 0.42);
    Y.shake = damp(Y.shake, m.on ? m.skid * 0.22 * clamp(sp / 30, 0, 1) : 0, 9, dt);
    if (m.lost > lost) {
      Y.fade = 1;
      Y.sink = Y.sank = 0;
      Y.kept = path.at(Math.min(path.len, m.s + 5)).T;
      Y.fwd = null;
      Y.yaw = heading(Y.kept);
      Y.pitch = 0;
      Y.eye = [...m.p];
    }
    // inside the piano, sliding plays it: every little way along is a note, higher the further up the ramp you are
    if (made.ride.theme.sound === 'piano' && made.snd && m.on && Math.floor(m.s / 7) !== lastKey) {
      lastKey = Math.floor(m.s / 7);
      const f = track.main.at(m.s), up = (m.p[1] - f.p[1] + 16) / 26, scale = [43, 46, 48, 50, 53, 55, 58, 62, 65, 67, 70, 74, 79];
      const i = clamp(Math.floor(up * scale.length), 0, 12); if (!made.music.key(i)) made.snd.piano(scale[i], undefined, 0.05);
    }
    // the eye follows a hair behind, so small bumps don't shake it
    const at = add(m.p, mul(Y.up, 0.42 - Y.sink));
    let gone = sub(at, add(Y.eye, mul(m.v, dt)));
    if (len(gone) > 0.3) gone = mul(gone, 0.3 / len(gone));
    Y.eye = act ? sub(at, mul(gone, Math.exp(-22 * dt))) : Y.eye;
    Y.wide = damp(Y.wide, 80 + 28 * clamp((sp - 14) / 34, 0, 1), 5, dt);
    Y.roll = damp(Y.roll, out * (m.on ? 0.24 : 0.12), 7, dt);
    if (act) lead(dt);
    if (m.out) leave(m.out);
    Y.face = stance(m, 0);
  }

  // the leap, which mice-leap.js does; then you're sliding again, on the far side
  function leaping(dt) {
    if (dt && made.leap.step(dt)) {
      const m = Y.m, l = m.leap;
      made.leap.stop();
      made.ride.surf.landed(m, l);
      const T = made.ride.track.main.at(Math.min(made.ride.track.main.len, m.s + 5)).T;
      Object.assign(Y, { state: 'mouse', kept: T, fwd: null, up: [0, 1, 0], yaw: Math.atan2(-T[0], -T[2]), pitch: 0, eye: [...m.p], wide: 100, fade: 1 });
      if (made.snd) made.snd.quicker();
      Y.face = stance(m, 0);
      Y.lit = 1;
      G.i = 0;
      A.help();
    }
  }
  return { enter, sliding, leaping, leave };
}
