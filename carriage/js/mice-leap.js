// Carriage, the mice: the leap. In every other tunnel there's a gap in the way, and the gap is the train itself: you fly
// out of one vent and in at another, right through the car and whoever's in it (or, once, past its windows). Time slows down, and you see it from outside.
// Each has its own trick (TRICKS), which you always do, whatever you were pressing.
import * as THREE from '../vendor/three.module.js';
import { makeRider } from './mice-rider.js';
import { L_HAND, setLayer } from './layers.js';
import { clamp, damp, lerp, soft } from './util.js';

// ---------- the tricks ----------
// pose(q, a): how it's standing, q of the way through (0 to 1); a is 1 if the front of the board goes first and -1 if the back does (mice-rider.js says what's in
// one). turn(q): how far the whole of it, board and all, has gone round: [over backwards, round like a top]. chest: how much it shows its front to the camera
const TURN = Math.PI * 2, ease = (q) => q * q * (3 - 2 * q), glide = (q, a, b) => soft(clamp((q - a) / (b - a), 0, 1));
// (written for the front of the board going first: the other way round, it's the other paw)
const mirror = (a, l) => (a > 0 ? l : [l[1], l[0]].map((p) => p && [-p[0], p[1], p[2]]));
const TRICKS = {
  // arms out wide, feet together, and the board held out in one paw
  scope: { name: 'Christ Air', chest: 1, pose: (q) => ({ w: glide(q, 0, 0.17) * (1 - glide(q, 0.85, 1)), hands: [[-1.42, 1.98, 0.0], [1.42, 1.98, 0.0]], feet: [[-0.15, -0.35, 0.08], [0.15, -0.35, 0.08]], toes: 0.75, board: { p: [1.92, 1.98, 0.08], z: [0, 1, 0], y: [0, 0, 1] }, head: 0, nod: 0.12, who: [0, 0, 0, 0, 0.2, 0] }) },
  bed: { name: 'Backflip Indy', turn: (q) => [TURN * ease(glide(q, 0.08, 0.92)), 0], grab: 'Indy' },
  // running on nothing, the board out in front
  spa: { name: 'Airwalk', chest: 0.8, pose: (q, a) => { const c = Math.sin(q * 26) * 0.75; return { w: glide(q, 0, 0.15) * (1 - glide(q, 0.85, 1)), hands: mirror(a, [[-1.3, 1.65, -0.25], [1.2, 2.2, 0.05]]), feet: mirror(a, [[-0.3 + c * 0.2, 0.0 + Math.max(0, c) * 0.35, -c], [0.3, 0.0 + Math.max(0, -c) * 0.35, c]]), board: { p: [-2.5 * a, 1.6, -0.3], z: [1, 0, 0.12], y: [0, 1, 0] }, nod: 0.1 }; } },
  shelves: { name: 'The 900', turn: (q) => [Math.sin(q * Math.PI) * 0.35, TURN * 2.5 * lerp(q, ease(q), 0.5)], grab: 'Indy' },
  // standing on the tail, holding on to the nose, off to the moon
  fire: { name: 'Rocket Air', turn: (q) => [Math.sin(q * Math.PI) * 0.25, 0], pose: (q, a) => ({ w: glide(q, 0, 0.17) * (1 - glide(q, 0.85, 1)), square: 1, who: [0, 0, 0, 0, -0.1, a * 0.85], hands: [-1, 1].map((s) => ({ b: [s * 0.72, 0.1, -a * 0.95] })), feet: [-1, 1].map((s) => ({ b: [s * 0.36, 0.26, a * 1.55] })), board: { p: [0, 1.6, -a * 0.35], r: [a * 0.95, 0, 0] }, nod: 0.25, head: 0 }) },
  aisle: { name: 'McTwist', turn: (q) => [TURN * ease(q), TURN * 1.5 * lerp(q, ease(q), 0.5)], grab: 'Nosegrab' },
  // flat out, the board held ahead of it
  swoop: { name: 'Superman', pose: (q, a) => ({ w: glide(q, 0, 0.17) * (1 - glide(q, 0.85, 1)), square: 1, who: [-1.35 * a, 0, 0, 0, 0.4, 0], hands: [[-0.42, 2.85, -0.4], [0.42, 2.85, -0.4]], feet: [[-0.26 + Math.sin(q * 30) * 0.05, -0.45, 0.2], [0.26 - Math.sin(q * 30) * 0.05, -0.45, 0.2]], toes: 1.2, board: { p: [0, 4.15, -0.55], z: [0, 1, 0], y: [0, 0, 1] }, nod: 1.0, head: 0 }) },
  outside: { name: 'Triple Kickflip', roll: 3, chest: 0.5, pose: (q) => ({ w: glide(q, 0, 0.12) * (1 - glide(q, 0.88, 1)), hands: [[-1.35, 2.15, -0.1], [1.35, 2.15, -0.1]] }) },
  // the front foot kicked right out
  table: { name: 'Judo Air', chest: 0.7, turn: (q) => [Math.sin(q * Math.PI) * 0.3, 0], pose: (q, a) => ({ w: glide(q, 0, 0.16) * (1 - glide(q, 0.85, 1)), hands: mirror(a, [[-1.05, 2.4, -0.1], [0.62, 0.42, -0.42]]), feet: mirror(a, [[-1.35, 0.95, -0.75], null]), nod: 0.1, who: [0, 0, 0, 0, 0, 0] }) },
};
const FROM = 0.13, TO = 0.84, MID = 2.2, WIDE = 1.15;                                        // the part of the leap the trick fills

// how the camera goes round you: [when, 0 to 1; ahead of you, to your left, above (metres); how wide it sees]
const SHOTS = {
  aisle: { long: 10.5,
    keys: [[0, 0.5, 0.2, -0.03, 46], [0.16, 0.34, 0.24, 0.0, 40], [0.42, 0.1, 0.34, 0.02, 38], [0.66, -0.2, 0.3, 0.07, 42], [0.88, -0.3, 0.1, 0.09, 50],
      [1, -0.1, 0.02, 0.03, 74]] },
  bed: { long: 7.5,
    keys: [[0, 0.44, 0.1, -0.05, 48], [0.25, 0.3, 0.26, 0.02, 42], [0.55, -0.05, 0.3, 0.08, 40], [0.85, -0.27, 0.12, 0.09, 48], [1, -0.09, 0.02, 0.03, 74]] },
  spa: { long: 7,
    keys: [[0, 0.4, -0.16, 0.0, 48], [0.25, 0.2, -0.28, 0.1, 44], [0.55, -0.1, -0.24, 0.17, 42], [0.85, -0.27, -0.06, 0.12, 50], [1, -0.09, 0.0, 0.03, 74]] },
  shelves: { long: 11,
    keys: [[0, 0.5, 0.16, -0.03, 46], [0.14, 0.24, 0.34, 0.0, 42], [0.36, 0.0, 0.42, 0.02, 40], [0.6, -0.3, 0.32, 0.05, 42], [0.8, 0.3, 0.3, -0.02, 42],
      [0.93, -0.2, 0.16, 0.06, 50], [1, -0.09, 0.02, 0.03, 74]] },
  fire: { long: 8.5,
    keys: [[0, 0.14, 0.3, -0.34, 54], [0.2, 0.18, 0.38, -0.08, 44], [0.45, 0.02, 0.4, 0.04, 40], [0.7, -0.26, 0.24, 0.08, 44], [0.9, -0.28, 0.06, 0.08, 52],
      [1, -0.09, 0.02, 0.03, 74]] },
  swoop: { long: 7.5,
    keys: [[0, 0.3, 0.14, -0.4, 56], [0.22, 0.4, 0.2, -0.06, 46], [0.5, 0.06, 0.27, 0.03, 44], [0.75, -0.26, 0.14, 0.1, 48], [0.92, -0.2, 0.05, 0.16, 56],
      [1, -0.05, 0.02, 0.1, 74]] },
  outside: { long: 10, near: 0.72,
    keys: [[0, 0.35, 0.3, -0.02, 50], [0.2, 0.3, 0.5, 0.03, 46], [0.45, -0.05, 0.62, 0.05, 46], [0.68, -0.42, 0.34, 0.1, 50], [0.88, -0.32, 0.2, 0.08, 54],
      [1, -0.1, 0.05, 0.03, 74]] },
  table: { long: 6.5,
    keys: [[0, 0.36, 0.14, -0.02, 48], [0.3, 0.2, 0.24, -0.04, 44], [0.6, -0.08, 0.26, 0.0, 42], [0.86, -0.24, 0.1, 0.05, 50], [1, -0.09, 0.02, 0.03, 74]] },
  scope: { long: 7.5,
    keys: [[0, 0.42, 0.16, -0.04, 48], [0.25, 0.26, 0.24, -0.02, 42], [0.55, -0.02, 0.3, 0.0, 42], [0.85, -0.26, 0.12, 0.07, 50], [1, -0.09, 0.02, 0.03, 74]] },
};

// real(point in the tunnel's own units) gives where that is on the train
export function makeLeap({ scene, people }) {
  let mouse = null, rider = null, on = null, trick = TRICKS.scope, k = 0, look = 0, t = 0, T = 1, slow = 1, S = null;
  const at = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), dir = new THREE.Vector3(), left = new THREE.Vector3(),
    m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), roll = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), staring = new Set();
  const where = (k) => { const a = on.l.a - 1, z = on.z, s = lerp(a, z, clamp(k, 0, 1)); return on.real(on.track.main.at(s).p); };
  const pace = (k) => k + 0.6 * Math.sin(k * Math.PI * 2) / (Math.PI * 2);            // quick off the mark, slow in the middle, quick at the end
  function warm() {
    if (mouse) return mouse;
    // (mouse.root is its middle, which it turns over about; the board's a little under that)
    rider = makeRider(); mouse = { root: new THREE.Group() }; mouse.root.add(rider.root);
    mouse.root.scale.setScalar(1 / 40);
    mouse.root.visible = false;
    scene.add(mouse.root);
    setLayer(mouse.root, L_HAND);
    return mouse;
  }
  // a skater for the rider to be: up in the air, going forwards, doing whatever this car's trick is
  const F = { mode: 'air', p: [0, -MID, 0], v: [0, 0, -20], n: [0, 1, 0], up: [0, 1, 0], fwd: [0, 0, -1], flip: 1, spin: 0, steer: 0, hop: 0, hopD: 0, air: 1, vert: 0, crouch: 0, push: 0, manual: 0, bal: 0, trick: null, grab: null, act: null }, tq = new THREE.Quaternion(), te = new THREE.Euler(0, 0, 0, 'YXZ'), v = new THREE.Vector3();
  function perform(dt) {
    const q = clamp((k - FROM) / (TO - FROM), 0, 1), now = q > 0 && q < 1; F.act = trick.pose ? { ...trick.pose(q, F.flip) } : null; F.grab = trick.grab && q > 0.06 && q < 0.92 ? trick.grab : null; F.crouch = F.grab ? 0.8 : 0;
    F.trick = trick.roll && now ? { roll: trick.roll, yaw: 0, end: 0, T: 1, t: q } : null; F.v[1] = lerp(8, -14, k);
    // (it turns its front to the camera, as far as looks right)
    if (trick.chest && F.act) { mouse.root.updateMatrixWorld(); v.copy(eye); mouse.root.worldToLocal(v); const a = Math.atan2(-v.z, v.x) - (F.flip < 0 ? Math.PI : 0); look = damp(look, clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.25, 1.25) * trick.chest, 6, dt); const w = F.act.who || [0, 0, 0, 0, 0, 0]; F.act.who = [w[0], w[1] + look, w[2], w[3], w[4], w[5]]; }
    if (trick.turn) { const [x, y] = trick.turn(q); mouse.root.quaternion.multiply(tq.setFromEuler(te.set(x, y, 0))); }
    rider.update(dt, F);
  }
  return {
    get trick() { return trick.name; }, get k() { return k; },
    warm, get on() {
      return !!on;
    }, get slow() {
      return slow;
    }, get t() {
      return t;
    }, get blur() {
      return on ? 0.42 * soft(clamp(t * 2.2, 0, 1)) * soft(clamp((T - t) * 2.5, 0, 1)) : 0;
    }, get lids() {
      return on ? 0.2 * soft(clamp(t * 1.6, 0, 1)) * soft(clamp((T - t) * 2.5, 0, 1)) : 0;
    },
    get fov() { return S ? S.fov : 50; }, get calm() { return on ? clamp((1 - slow) / 0.87, 0, 1) : 0; }, mouse: () => mouse, at,
    // end: where the vent is that you go back in at, and into: which way that faces
    start(track, l, real, end, into) {
      trick = TRICKS[l.look] || TRICKS.scope; look = 0; k = 0;
      warm();
      let z = l.z + 1;
      for (let s = lerp(l.a, l.z, 0.7); s < l.z + 12; s += 0.5) if (real(track.main.at(s).p).sub(end).dot(into) > -0.02) { z = s; break; }
      on = { track, l, real, z };
      t = 0;
      S = { ...(SHOTS[l.look] || SHOTS.scope), fov: 46 };
      T = S.long; F.flip = S.keys[2][2] > 0 ? -1 : 1;
      mouse.root.visible = true;
    },
    // dt: real seconds. true when it's over
    step(dt) {
      t += dt; k = clamp(t / T, 0, 1); const p = pace(k); slow = lerp(1, 0.13, soft(clamp(t / 0.5, 0, 1)) * soft(clamp((T - t) / 0.7, 0, 1)));
      at.copy(where(p));
      dir.copy(where(Math.min(1, p + 0.02))).sub(where(Math.max(0, p - 0.02))).normalize();
      aim.copy(dir).setY(0);
      if (aim.lengthSq() < 0.02) aim.set(0, 0, 1);
      left.crossVectors(UP, aim).normalize();
      m4.lookAt(at, aim.copy(at).add(dir), Math.abs(dir.y) > 0.98 ? Z : UP);
      mouse.root.position.copy(at);
      mouse.root.quaternion.setFromRotationMatrix(m4);
      mouse.root.quaternion.multiply(roll.setFromAxisAngle(Z, Math.sin(t * 1.3) * 0.06));
      let i = 0;
      while (i < S.keys.length - 2 && S.keys[i + 1][0] < k) i++;
      const a = S.keys[i], b = S.keys[i + 1], q = clamp((k - a[0]) / (b[0] - a[0]), 0, 1), pr = S.keys[Math.max(0, i - 1)],
        nx = S.keys[Math.min(S.keys.length - 1, i + 2)];
      const [f, l, u, w] = [1, 2, 3, 4].map((j) => {
        const ma = (b[j] - pr[j]) * 0.5, mb = (nx[j] - a[j]) * 0.5;
        return ((2 * q - 3) * q * q + 1) * a[j] + ((q - 2) * q + 1) * q * ma + (3 - 2 * q) * q * q * b[j] + (q - 1) * q * q * mb;
      });
      const flat = aim.crossVectors(left, UP).setY(dir.y * 0.4 * (1 - Math.abs(dir.y))).normalize();
      eye.copy(at).addScaledVector(flat, f * WIDE * (S.near || 1)).addScaledVector(left, l * WIDE * (S.near || 1));
      eye.y = Math.min(2.2, eye.y + u * WIDE);
      S.fov = w;
      perform(dt * Math.max(0.3, slow * 1.6)); return t >= T;
    },
    // (after they've been moved on, or they'd look away again) whoever's near enough to see it stares
    stare(dt) {
      for (const c of people()) if (c.group.visible && c.group.position.distanceTo(eye) < 5) {
        staring.add(c);
        c.lookAt.target = at;
        c.lookAt.weight = 1;
        if (c.face && !c.face.sleep) c.face.raise = damp(c.face.raise || 0, 1, 3, dt);
      }
    },
    place(cam) { cam.position.copy(eye); cam.up.copy(UP); cam.lookAt(aim.copy(at).addScaledVector(dir, 0.02)); },
    stop() {
      on = null;
      slow = 1;
      if (mouse) mouse.root.visible = false;
      for (const c of staring) { c.lookAt.target = null; if (c.face) c.face.raise = 0; }
      staring.clear();
    },
  };
}
