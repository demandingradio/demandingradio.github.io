// Carriage, the mice: the leap. In every other tunnel there's a gap in the way, and the gap is the train itself: you fly
// out of one vent and in at another, right through the car and whoever's in it (or, once, past its windows). Time slows down, and you see it from outside.
import * as THREE from '../vendor/three.module.js';
import { makeMouse } from './mice-mouse.js';
import { L_HAND, setLayer } from './layers.js';
import { clamp, damp, lerp, soft } from './util.js';

// how the camera goes round you: [when, 0 to 1; ahead of you, to your left, above (metres); how wide it sees]
const SHOTS = {
  aisle: { long: 10.5, roll: [0.36, 0.72],
    keys: [[0, 0.5, 0.2, -0.03, 46], [0.16, 0.34, 0.24, 0.0, 40], [0.42, 0.1, 0.34, 0.02, 38], [0.66, -0.2, 0.3, 0.07, 42], [0.88, -0.3, 0.1, 0.09, 50],
      [1, -0.1, 0.02, 0.03, 74]] },
  bed: { long: 7.5, roll: [0.34, 0.66],
    keys: [[0, 0.44, 0.1, -0.05, 48], [0.25, 0.3, 0.26, 0.02, 42], [0.55, -0.05, 0.3, 0.08, 40], [0.85, -0.27, 0.12, 0.09, 48], [1, -0.09, 0.02, 0.03, 74]] },
  spa: { long: 7, roll: [0.42, 0.72],
    keys: [[0, 0.4, -0.16, 0.0, 48], [0.25, 0.2, -0.28, 0.1, 44], [0.55, -0.1, -0.24, 0.17, 42], [0.85, -0.27, -0.06, 0.12, 50], [1, -0.09, 0.0, 0.03, 74]] },
  shelves: { long: 11, roll: [0.4, 0.62],
    keys: [[0, 0.5, 0.16, -0.03, 46], [0.14, 0.24, 0.34, 0.0, 42], [0.36, 0.0, 0.42, 0.02, 40], [0.6, -0.3, 0.32, 0.05, 42], [0.8, 0.3, 0.3, -0.02, 42],
      [0.93, -0.2, 0.16, 0.06, 50], [1, -0.09, 0.02, 0.03, 74]] },
  fire: { long: 8.5, roll: [0.52, 0.8],
    keys: [[0, 0.14, 0.3, -0.34, 54], [0.2, 0.18, 0.38, -0.08, 44], [0.45, 0.02, 0.4, 0.04, 40], [0.7, -0.26, 0.24, 0.08, 44], [0.9, -0.28, 0.06, 0.08, 52],
      [1, -0.09, 0.02, 0.03, 74]] },
  swoop: { long: 7.5, roll: [0.36, 0.64],
    keys: [[0, 0.3, 0.14, -0.4, 56], [0.22, 0.4, 0.2, -0.06, 46], [0.5, 0.06, 0.27, 0.03, 44], [0.75, -0.26, 0.14, 0.1, 48], [0.92, -0.2, 0.05, 0.16, 56],
      [1, -0.05, 0.02, 0.1, 74]] },
  outside: { long: 10, roll: [0.44, 0.7],
    keys: [[0, 0.35, 0.3, -0.02, 50], [0.2, 0.3, 0.5, 0.03, 46], [0.45, -0.05, 0.62, 0.05, 46], [0.68, -0.42, 0.34, 0.1, 50], [0.88, -0.32, 0.2, 0.08, 54],
      [1, -0.1, 0.05, 0.03, 74]] },
  table: { long: 6.5, roll: [0.3, 0.6],
    keys: [[0, 0.36, 0.14, -0.02, 48], [0.3, 0.2, 0.24, -0.04, 44], [0.6, -0.08, 0.26, 0.0, 42], [0.86, -0.24, 0.1, 0.05, 50], [1, -0.09, 0.02, 0.03, 74]] },
  scope: { long: 7.5, roll: [0.4, 0.7],
    keys: [[0, 0.42, 0.16, -0.04, 48], [0.25, 0.26, 0.24, -0.02, 42], [0.55, -0.02, 0.3, 0.0, 42], [0.85, -0.26, 0.12, 0.07, 50], [1, -0.09, 0.02, 0.03, 74]] },
};

// real(point in the tunnel's own units) gives where that is on the train
export function makeLeap({ scene, people }) {
  let mouse = null, on = null, t = 0, T = 1, slow = 1, S = null;
  const at = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), dir = new THREE.Vector3(), left = new THREE.Vector3(),
    m4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), roll = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), staring = new Set();
  const where = (k) => { const a = on.l.a - 1, z = on.z, s = lerp(a, z, clamp(k, 0, 1)); return on.real(on.track.main.at(s).p); };
  const pace = (k) => k + 0.6 * Math.sin(k * Math.PI * 2) / (Math.PI * 2);            // quick off the mark, slow in the middle, quick at the end
  function warm() {
    if (mouse) return mouse;
    mouse = makeMouse({ size: 1.15, board: true });
    mouse.pose = 'fly';
    mouse.root.scale.setScalar(1 / 40);
    mouse.root.visible = false;
    scene.add(mouse.root);
    setLayer(mouse.root, L_HAND);
    return mouse;
  }
  return {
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
      warm();
      let z = l.z + 1;
      for (let s = lerp(l.a, l.z, 0.7); s < l.z + 12; s += 0.5) if (real(track.main.at(s).p).sub(end).dot(into) > -0.02) { z = s; break; }
      on = { track, l, real, z };
      t = 0;
      S = { ...(SHOTS[l.look] || SHOTS.scope), fov: 46 };
      T = S.long;
      mouse.root.visible = true;
    },
    // dt: real seconds. true when it's over
    step(dt) {
      t += dt; const k = clamp(t / T, 0, 1), p = pace(k); slow = lerp(1, 0.13, soft(clamp(t / 0.5, 0, 1)) * soft(clamp((T - t) / 0.7, 0, 1)));
      at.copy(where(p));
      dir.copy(where(Math.min(1, p + 0.02))).sub(where(Math.max(0, p - 0.02))).normalize();
      aim.copy(dir).setY(0);
      if (aim.lengthSq() < 0.02) aim.set(0, 0, 1);
      left.crossVectors(UP, aim).normalize();
      m4.lookAt(at, aim.copy(at).add(dir), Math.abs(dir.y) > 0.98 ? Z : UP);
      mouse.root.position.copy(at);
      mouse.root.quaternion.setFromRotationMatrix(m4);
      const [r0, r1] = S.roll;
      mouse.root.quaternion.multiply(roll.setFromAxisAngle(Z, soft(clamp((k - r0) / (r1 - r0), 0, 1)) * Math.PI * 2 + Math.sin(t * 1.3) * 0.08));
      mouse.update(dt * Math.max(0.22, slow * 1.4));
      let i = 0;
      while (i < S.keys.length - 2 && S.keys[i + 1][0] < k) i++;
      const a = S.keys[i], b = S.keys[i + 1], q = clamp((k - a[0]) / (b[0] - a[0]), 0, 1), pr = S.keys[Math.max(0, i - 1)],
        nx = S.keys[Math.min(S.keys.length - 1, i + 2)];
      const [f, l, u, w] = [1, 2, 3, 4].map((j) => {
        const ma = (b[j] - pr[j]) * 0.5, mb = (nx[j] - a[j]) * 0.5;
        return ((2 * q - 3) * q * q + 1) * a[j] + ((q - 2) * q + 1) * q * ma + (3 - 2 * q) * q * q * b[j] + (q - 1) * q * q * mb;
      });
      const flat = aim.crossVectors(left, UP).setY(dir.y * 0.4 * (1 - Math.abs(dir.y))).normalize();
      eye.copy(at).addScaledVector(flat, f).addScaledVector(left, l);
      eye.y = Math.min(2.2, eye.y + u);
      S.fov = w;
      return t >= T;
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
