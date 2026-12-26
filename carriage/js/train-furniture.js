// Carriage: the train's furniture, a function a piece: chair(x, u, which way it faces, ...) stands one in the car
// being built, with its footprint, its seats and what can be done with it.
import * as THREE from '../vendor/three.module.js';
import { H, vaultY, F_WIN, F_COR } from './train-measure.js';
import { rng } from './train-paint.js';
import { M } from './train-materials.js';
import { c, SPH, put, mesh, box, rbox, cyl, pb, prb, pc, place, solid, foot, uvScale, fix, item, seatAt } from './train-blocks.js';

// ---------- furniture ----------
export function armchair(x, u, face, mt = M.mTuft, mh = M.mHide, o = {}) {
  const p = new THREE.Group();
  prb(p, 0.66, 0.12, 0.66, 0.02, M.mWalnutDark, 0, 0.06, 0); prb(p, 0.66, 0.24, 0.64, 0.05, mh, 0, 0.24, -0.01);
  prb(p, 0.5, 0.13, 0.56, 0.06, mt, 0, 0.41, 0.03);
  prb(p, 0.6, 0.72, 0.16, 0.07, mt, 0, 0.72, -0.27).rotation.x = -0.12;
  for (const s of [-1, 1]) { prb(p, 0.1, 0.36, 0.64, 0.05, mh, s * 0.29, 0.48, -0.01); prb(p, 0.12, 0.04, 0.22, 0.015, M.mWalnutDark, s * 0.29, 0.67, 0.18); }
  pb(p, 0.3, 0.2, 0.012, M.mLinen, 0, 1.0, -0.34).rotation.x = -0.12;
  if (!o.noSeat) seatAt('armchair', x, u, face);
  place(p, x, u, face); foot(x, u, 0.66, 0.66, face); return p;
}
export function sofa(x, u, len, face, mt = M.mTuft, mh = M.mHide) {
  const p = new THREE.Group();
  prb(p, len, 0.12, 0.8, 0.02, M.mWalnutDark, 0, 0.06, 0); prb(p, len, 0.26, 0.78, 0.05, mh, 0, 0.25, 0);
  const n = Math.max(1, Math.round((len - 0.28) / 0.7));
  for (let i = 0; i < n; i++) prb(p, (len - 0.28) / n - 0.03, 0.13, 0.6, 0.06, mt, -len / 2 + 0.14 + (len - 0.28) * (i + 0.5) / n, 0.43, 0.06);
  prb(p, len - 0.2, 0.52, 0.17, 0.07, mt, 0, 0.72, -0.3).rotation.x = -0.1;
  for (const s of [-1, 1]) prb(p, 0.14, 0.46, 0.8, 0.05, mh, s * (len / 2 - 0.07), 0.45, 0);
  for (let i = 0; i < n; i++) {
    const lx = -len / 2 + 0.14 + (len - 0.28) * (i + 0.5) / n;
    seatAt('sofa', x + Math.cos(face) * lx, u + Math.sin(face) * lx, face, { back: 0.1, box: [(len - 0.28) / n, 1.1, 0.8] });
  }
  place(p, x, u, face); foot(x, u, len, 0.8, face); return p;
}
export function chair(x, u, face, seatMat = M.mTuft) {         // a dining chair
  const p = new THREE.Group();
  for (const [a, b] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) pb(p, 0.035, 0.45, 0.035, M.mWalnutDark, a, 0.225, b);
  prb(p, 0.46, 0.08, 0.46, 0.03, seatMat, 0, 0.48, 0);
  prb(p, 0.44, 0.5, 0.06, 0.03, seatMat, 0, 0.8, -0.21).rotation.x = -0.08;
  pb(p, 0.46, 0.04, 0.04, M.mWalnutDark, 0, 1.06, -0.23);
  seatAt('chair', x, u, face, { eyeY: 1.15, box: [0.5, 1.1, 0.5] });
  place(p, x, u, face); foot(x, u, 0.48, 0.48, face); return p;
}
// a broad one, with arms, for the big table in the dining car
export function broadChair(x, u, face, seatMat = M.mTuft) {
  const p = new THREE.Group();
  for (const [a, b] of [[-0.3, -0.21], [0.3, -0.21], [-0.3, 0.21], [0.3, 0.21]]) pb(p, 0.045, 0.45, 0.045, M.mWalnutDark, a, 0.225, b);
  prb(p, 0.7, 0.09, 0.52, 0.03, seatMat, 0, 0.475, 0);
  prb(p, 0.68, 0.5, 0.07, 0.03, seatMat, 0, 0.8, -0.24).rotation.x = -0.08;
  pb(p, 0.72, 0.045, 0.045, M.mWalnutDark, 0, 1.06, -0.265);
  seatAt('chair', x, u, face, { eyeY: 1.15, box: [0.72, 1.1, 0.54] });
  place(p, x, u, face); foot(x, u, 0.72, 0.54, face); return p;
}
// a deep club chair, half as wide again as the others
export function clubChair(x, u, face, mt = M.velvet, mh = M.mHide) {
  const p = new THREE.Group(), w = 0.98;
  prb(p, w, 0.12, 0.78, 0.02, M.mWalnutDark, 0, 0.06, 0); prb(p, w, 0.24, 0.76, 0.05, mh, 0, 0.24, -0.01);
  prb(p, 0.76, 0.14, 0.64, 0.06, mt, 0, 0.41, 0.05);
  prb(p, 0.9, 0.7, 0.18, 0.08, mt, 0, 0.71, -0.31).rotation.x = -0.12;
  for (const s of [-1, 1]) { prb(p, 0.13, 0.34, 0.74, 0.06, mh, s * 0.43, 0.46, -0.01); prb(p, 0.14, 0.04, 0.24, 0.015, M.mWalnutDark, s * 0.43, 0.64, 0.2); }
  seatAt('armchair', x, u, face);
  place(p, x, u, face); foot(x, u, w, 0.78, face); return p;
}
export function table(x, u, w, d, h = 0.74, top = M.mWalnut, cloth = false, face = 0) {
  const p = new THREE.Group();
  if (cloth) { pb(p, w + 0.06, 0.02, d + 0.06, M.mLinen, 0, h, 0); pb(p, w + 0.04, 0.22, d + 0.04, M.mLinen, 0, h - 0.12, 0); }
  else prb(p, w, 0.04, d, 0.012, top, 0, h - 0.02, 0);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pb(p, 0.05, h - 0.04, 0.05, M.mWalnutDark, a * (w / 2 - 0.06), (h - 0.04) / 2, b * (d / 2 - 0.06));
  item('table', x, u, { w, d, h, face, cloth });
  place(p, x, u, face); foot(x, u, w, d, face); return p;
}
export function lampSmall(x, y, u, light = 0.35) {
  const p = new THREE.Group();
  pc(p, 0.06, 0.07, 0.02, M.mBrass, 0, 0.01, 0); pc(p, 0.012, 0.012, 0.26, M.mBrass, 0, 0.14, 0);
  const sh = put(p, new THREE.CylinderGeometry(0.07, 0.12, 0.15, 24, 1, true), M.shade, 0, 0.31, 0); sh.castShadow = false;
  place(p, x, u, 0, y);
  if (light) {
    sh.material = M.shade.clone(); sh.userData.keep = true; c.lamps.push({ shade: sh, fix: fix(x, y + 0.3, u, light), x, y: y + 0.31, u, z: c.Z(u), r: 0.13 });
  }
  return p;
}
export function floorLamp(x, u, light = 0.5) {
  const p = new THREE.Group();
  pc(p, 0.14, 0.16, 0.03, M.mBrass, 0, 0.015, 0); pc(p, 0.014, 0.014, 1.4, M.mBrass, 0, 0.72, 0);
  const sh = put(p, new THREE.CylinderGeometry(0.13, 0.2, 0.26, 24, 1, true), M.shade, 0, 1.45, 0); sh.castShadow = false;
  place(p, x, u); foot(x, u, 0.3, 0.3, 0);
  if (light) {
    sh.material = M.shade.clone(); sh.userData.keep = true; c.lamps.push({ shade: sh, fix: fix(x, 1.4, u, light), x, y: 1.45, u, z: c.Z(u), r: 0.22 });
  }
}
export function pendant(x, u, y = 1.75, light = 0.8) {
  const top = vaultY(x);
  const rod = cyl(0.006, 0.006, top - y - 0.1, M.mBrass, x, (top + y + 0.1) / 2, u, 6); rod.castShadow = false;
  const gl = mesh(SPH(0.1, 16), M.globe, x, y, u); gl.castShadow = false;
  cyl(0.04, 0.05, 0.05, M.mBrass, x, y + 0.11, u);
  fix(x, y - 0.05, u, light);
}
// ---------- the library's furniture ----------
// its books are real: each case lists its shelves in c.shelves, and library.js stands the books on them
export function libCase(x, u0, u1, facing, depth = 0.3) {
  const len = u1 - u0, uc = (u0 + u1) / 2, h = H - 0.1, B = 0.6, P = 0.36, xo = (d) => x + facing * d;
  box(depth, h, len, M.mWalnutDark, xo(0.01), h / 2, uc).scale.x = 0.06 / depth;     // back
  for (const uu of [u0 + 0.015, u1 - 0.015]) box(depth, h, 0.03, M.mWalnut, xo(depth / 2), h / 2, uu);
  box(depth + 0.03, 0.08, len + 0.03, M.mWalnutDark, xo((depth + 0.03) / 2), 0.04, uc);                     // plinth
  box(depth - 0.02, B - 0.08, len - 0.03, M.mWalnut, xo((depth - 0.02) / 2), 0.08 + (B - 0.08) / 2, uc);    // the cupboard below
  for (const s of [-1, 1]) {                    // its two panelled doors, a brass knob each
    box(0.02, B - 0.16, len / 2 - 0.07, M.mWalnutDark, xo(depth - 0.01), 0.08 + (B - 0.08) / 2, uc + s * len / 4);
    mesh(SPH(0.013), M.mBrass, xo(depth + 0.008), 0.4, uc + s * 0.06);
  }
  for (let i = 0; i <= 3; i++) box(depth - 0.02, 0.025, len - 0.03, M.mWalnut, xo(depth / 2), B + i * P, uc);
  box(depth + 0.03, 0.05, len + 0.04, M.mWalnutDark, xo((depth + 0.03) / 2), h + 0.025, uc);              // cornice
  // three rows of books, from 0.61 m to about eye height; above them a shelf for things on show
  for (let i = 0; i < 3; i++) c.shelves.push({ x: xo(0.045), depth: depth - 0.05, facing, y: B + i * P + 0.0125, h: P - 0.025,
    za: c.Z(u0 + 0.03), zb: c.Z(u1 - 0.03) });
  solid(x, u0, xo(depth + 0.03), u1);
  return B + 3 * P + 0.0125;
}
const LATHE = {};
const lathe = (key, pts) => LATHE[key] || (LATHE[key] = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 24));
const VASES = [
  [[0, 0], [0.04, 0], [0.045, 0.01], [0.06, 0.06], [0.065, 0.11], [0.05, 0.17], [0.03, 0.21], [0.035, 0.24], [0.032, 0.245]],      // a jar
  [[0, 0], [0.035, 0], [0.03, 0.02], [0.07, 0.09], [0.075, 0.12], [0.04, 0.17], [0.05, 0.19], [0.048, 0.195]],                     // an urn
  [[0, 0], [0.03, 0], [0.025, 0.015], [0.03, 0.06], [0.05, 0.12], [0.045, 0.15], [0.015, 0.21], [0.02, 0.26], [0.018, 0.262]],     // a bottle vase
];
export function vase(x, y, u, kind = 0, k = 1, mat = M.glaze) { const m = mesh(lathe('v' + kind, VASES[kind]), mat, x, y, u); m.scale.setScalar(k); return m; }
export function bust(x, y, u, face, k = 1) {          // a marble head and shoulders: nobody in particular
  const p = new THREE.Group();
  pc(p, 0.07, 0.08, 0.05, M.mMarble, 0, 0.025, 0, 20); pc(p, 0.035, 0.05, 0.04, M.mMarble, 0, 0.07, 0, 16);
  put(p, SPH(0.1, 20), M.mMarble, 0, 0.13, 0).scale.set(1.25, 0.55, 0.62);
  pc(p, 0.035, 0.04, 0.08, M.mMarble, 0, 0.2, 0.005, 14);
  put(p, SPH(0.065, 20), M.mMarble, 0, 0.28, 0.01).scale.set(0.82, 1.05, 0.95);
  put(p, SPH(0.066, 16), M.mMarble, 0, 0.3, -0.006).scale.set(0.86, 0.9, 0.92);
  pb(p, 0.016, 0.03, 0.02, M.mMarble, 0, 0.275, 0.072);
  p.scale.setScalar(k); return place(p, x, u, face, y);
}
export function pedestal(x, u, h = 1.0) {
  box(0.3, 0.06, 0.3, M.mMarble, x, 0.03, u); cyl(0.1, 0.11, h - 0.12, M.mMarble, x, 0.06 + (h - 0.12) / 2, u, 20);
  box(0.28, 0.06, 0.28, M.mMarble, x, h - 0.03, u);
  solid(x - 0.16, u - 0.16, x + 0.16, u + 0.16); return h;
}
export function globe(x, u) {                         // a library globe in its stand, tilted on its axis
  const p = new THREE.Group(), cy = 0.84, R0 = 0.24;
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2 + 0.5;
    pc(p, 0.016, 0.022, cy, M.mWalnutDark, Math.cos(a) * 0.27, cy / 2, Math.sin(a) * 0.27, 8);
    pb(p, 0.27, 0.03, 0.03, M.mWalnutDark, Math.cos(a) * 0.135, 0.18, Math.sin(a) * 0.135).rotation.y = -a;
  }
  pc(p, 0.03, 0.03, 0.05, M.mWalnut, 0, 0.18, 0, 12);
  put(p, new THREE.TorusGeometry(0.27, 0.022, 8, 48), M.mWalnut, 0, cy, 0).rotation.x = Math.PI / 2;    // the horizon ring
  const tilt = new THREE.Group(); tilt.position.y = cy; tilt.rotation.z = 0.41; p.add(tilt);
  // (Australia to the room; you can turn it: earth.js)
  const ball = put(tilt, new THREE.SphereGeometry(R0, 64, 40), M.globeMap, 0, 0, 0); ball.rotation.y = -134 * Math.PI / 180;
  ball.userData.keep = true;
  put(tilt, new THREE.TorusGeometry(R0 + 0.014, 0.006, 6, 64), M.mBrass, 0, 0, 0);                         // the meridian
  pc(tilt, 0.005, 0.005, 2 * R0 + 0.06, M.mBrass, 0, 0, 0, 8);
  place(p, x, u, 0); solid(x - 0.3, u - 0.3, x + 0.3, u + 0.3); item('globe', x, u, { y: cy, box: [0.6, 0.62, 0.6], ball });
}
export function smallGlobe(x, y, u, facing = 15) {      // facing: the longitude turned to the room
  const p = new THREE.Group();
  pc(p, 0.05, 0.06, 0.02, M.mWalnutDark, 0, 0.01, 0, 16); pc(p, 0.008, 0.008, 0.06, M.mBrass, 0, 0.05, 0, 8);
  const tilt = new THREE.Group(); tilt.position.y = 0.16; tilt.rotation.z = 0.41; p.add(tilt);
  const ball = put(tilt, SPH(0.08, 28), M.globeMap, 0, 0, 0); ball.rotation.y = -facing * Math.PI / 180;
  ball.userData.keep = true; item('globe', x, u, { y: y + 0.15, box: [0.2, 0.32, 0.2], ball });
  put(tilt, new THREE.TorusGeometry(0.088, 0.004, 6, 40), M.mBrass, 0, 0, 0);
  return place(p, x, u, 0, y);
}
export function hourglass(x, y, u) {
  const p = new THREE.Group();
  for (const yy of [0.005, 0.175]) pc(p, 0.045, 0.045, 0.01, M.mWalnutDark, 0, yy, 0, 16);
  for (const a of [0, 2.1, 4.2]) pc(p, 0.004, 0.004, 0.17, M.mWalnut, Math.cos(a) * 0.036, 0.09, Math.sin(a) * 0.036, 6);
  pc(p, 0.03, 0.004, 0.08, M.bottleC, 0, 0.13, 0, 16); pc(p, 0.004, 0.03, 0.08, M.bottleC, 0, 0.05, 0, 16);
  pc(p, 0.02, 0.026, 0.02, M.cedar, 0, 0.02, 0, 12);
  return place(p, x, u, 0, y);
}
export function candlestick(x, y, u) {
  const p = new THREE.Group();
  pc(p, 0.045, 0.05, 0.015, M.mBrass, 0, 0.0075, 0, 20); pc(p, 0.008, 0.012, 0.16, M.mBrass, 0, 0.09, 0, 12);
  pc(p, 0.022, 0.012, 0.02, M.mBrass, 0, 0.175, 0, 16);
  pc(p, 0.011, 0.011, 0.09, M.white, 0, 0.23, 0, 12);
  return place(p, x, u, 0, y);
}
export function shipModel(x, y, u, face) {            // a model of a three-masted ship on a little stand
  const p = new THREE.Group();
  pb(p, 0.34, 0.015, 0.09, M.mWalnutDark, 0, 0.0075, 0);
  for (const s of [-1, 1]) pc(p, 0.005, 0.005, 0.05, M.mBrass, s * 0.1, 0.04, 0, 6);
  put(p, SPH(0.05, 16), M.mWalnut, 0, 0.1, 0).scale.set(3.3, 0.7, 0.75);
  pb(p, 0.3, 0.008, 0.058, M.oak, 0, 0.125, 0);
  for (const [mx, mh] of [[-0.09, 0.22], [0.01, 0.28], [0.1, 0.24]]) {
    pc(p, 0.004, 0.005, mh, M.mWalnutDark, mx, 0.125 + mh / 2, 0, 6);
    for (const [sy, sw, sh] of [[0.07, 0.11, 0.06], [0.14, 0.09, 0.05],
      [0.2, 0.065, 0.035]]) if (sy + sh / 2 < mh) pb(p, 0.003, sh, sw, M.mLinen, mx + 0.004, 0.125 + sy, 0);
  }
  pc(p, 0.003, 0.003, 0.16, M.mWalnutDark, 0.21, 0.16, 0, 6).rotation.z = 1.2;    // the bowsprit
  return place(p, x, u, face, y);
}
// shelves under glass of the things people bring back: crystals, stones, shells, an ammonite or two
export function curioCabinet(x, u0, u1, facing) {
  const len = u1 - u0, uc = (u0 + u1) / 2, D = 0.34, h = 1.9, xo = (d) => x + facing * d, r = rng(91 + Math.round(uc * 10));
  const CRYS = new THREE.OctahedronGeometry(1, 0), ROCK = new THREE.DodecahedronGeometry(1, 0), AMMO = new THREE.TorusGeometry(1, 0.55, 8, 18);
  box(D, h, len, M.mWalnutDark, xo(0.01), h / 2, uc).scale.x = 0.06 / D;
  for (const uu of [u0 + 0.02, u1 - 0.02]) box(D, h, 0.04, M.mWalnut, xo(D / 2), h / 2, uu);
  box(D + 0.02, 0.5, len, M.mWalnut, xo((D + 0.02) / 2), 0.25, uc);
  for (const s of [-1, 1]) {
    box(0.02, 0.18, len / 2 - 0.06, M.mWalnutDark, xo(D + 0.02), 0.32, uc + s * len / 4); mesh(SPH(0.012), M.mBrass, xo(D + 0.035), 0.32, uc + s * len / 4);
  }
  box(D + 0.03, 0.05, len + 0.04, M.mWalnutDark, xo((D + 0.03) / 2), h + 0.025, uc);
  const levels = [0.5, 0.94, 1.38];
  for (const y of [...levels, h - 0.02]) box(D - 0.02, 0.02, len - 0.06, M.mWalnut, xo(D / 2), y, uc);
  const mats = [M.amber, M.bottleG, M.mPorcelain, M.glaze, M.mMarble, M.bronze];
  for (const y of levels) for (let uu = u0 + 0.13; uu < u1 - 0.12; uu += 0.14 + r() * 0.08) {
    const k = r(), xx = xo(0.12 + r() * 0.12), yy = y + 0.01;
    if (k < 0.3) {
      const m = mesh(CRYS, mats[(r() * 4) | 0], xx, yy + 0.05, uu); m.scale.set(0.025, 0.05 + r() * 0.03, 0.025); m.rotation.set(r() * 0.3, r() * 3, r() * 0.3);
    }
    else if (k < 0.55) {
      const s = 0.025 + r() * 0.025, m = mesh(ROCK, r() < 0.5 ? M.mMarble : M.bronze, xx, yy + s * 0.7, uu);
      m.scale.set(s * 1.3, s * 0.8, s); m.rotation.y = r() * 3;
    }
    else if (k < 0.8) { const m = mesh(SPH(0.03, 12), M.mPorcelain, xx, yy + 0.015, uu); m.scale.set(1.2, 0.5, 0.9 + r() * 0.4); m.rotation.y = r() * 3; }
    else { const m = mesh(AMMO, M.bronze, xx, yy + 0.04, uu); m.scale.setScalar(0.028); m.rotation.y = Math.PI / 2; }
  }
  // the glass doors, with a bar down the middle where they meet
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.08, h - 0.56), M.mGlass);
  gl.position.set(xo(D + 0.012), 0.5 + (h - 0.56) / 2, c.Z(uc)); gl.rotation.y = facing > 0 ? Math.PI / 2 : -Math.PI / 2;
  gl.renderOrder = 2; gl.userData.keep = true; c.g.add(gl);
  box(0.025, h - 0.5, 0.03, M.mWalnutDark, xo(D + 0.012), 0.5 + (h - 0.5) / 2, uc);
  for (const y of [0.52, h - 0.03]) box(0.025, 0.04, len - 0.04, M.mWalnutDark, xo(D + 0.012), y, uc);
  solid(x, u0, xo(D + 0.03), u1);
}
export function planChest(x, u0, u1, facing, D = 0.5) {   // shallow drawers for charts; a telescope and a folded map on top
  const len = u1 - u0, uc = (u0 + u1) / 2, h = 0.86, xo = (d) => x + facing * d;
  rbox(D, h - 0.06, len, 0.01, M.mWalnut, xo(D / 2), 0.06 + (h - 0.06) / 2, uc);
  box(D + 0.02, 0.06, len + 0.02, M.mWalnutDark, xo((D + 0.02) / 2), 0.03, uc);
  box(D + 0.03, 0.03, len + 0.03, M.mWalnutDark, xo((D + 0.03) / 2), h + 0.015, uc);
  for (let i = 0; i < 6; i++) {
    const y = 0.13 + i * 0.12;
    for (const s of [-1, 1]) {
      box(0.012, 0.1, len / 2 - 0.04, M.mWalnutDark, xo(D + 0.006), y, uc + s * len / 4); box(0.012, 0.012, 0.12, M.mBrass, xo(D + 0.016), y, uc + s * len / 4);
    }
  }
  for (const du of [-0.4, -0.05]) box(0.08, 0.03, 0.04, M.mWalnutDark, xo(0.32), h + 0.045, uc + du);
  cyl(0.03, 0.022, 0.75, M.mBrass, xo(0.32), h + 0.085, uc - 0.2, 16).rotation.x = Math.PI / 2;
  box(0.4, 0.006, 0.25, M.map, xo(0.2), h + 0.033, uc + 0.38).rotation.y = facing * Math.PI / 2 + 0.18;
  item('map', xo(0.2), uc + 0.38, { y: h + 0.04, box: [0.3, 0.06, 0.42] });
  solid(x, u0, xo(D + 0.03), u1);
}
export function pigeonholes(x, u0, u1, facing) {      // the writing room's stationery: paper, envelopes, cards, a few rolled charts
  const len = u1 - u0, uc = (u0 + u1) / 2, D = 0.32, h = H - 0.1, B = 0.78, xo = (d) => x + facing * d, r = rng(17);
  box(D, h, len, M.mWalnutDark, xo(0.01), h / 2, uc).scale.x = 0.06 / D;
  for (const uu of [u0 + 0.015, u1 - 0.015]) box(D, h, 0.03, M.mWalnut, xo(D / 2), h / 2, uu);
  box(D + 0.03, 0.08, len + 0.03, M.mWalnutDark, xo((D + 0.03) / 2), 0.04, uc);
  box(D + 0.02, B - 0.08, len - 0.03, M.mWalnut, xo((D + 0.02) / 2), 0.08 + (B - 0.08) / 2, uc);
  box(D + 0.05, 0.03, len + 0.02, M.mWalnutDark, xo((D + 0.05) / 2), B + 0.015, uc);          // a writing ledge
  const cols = Math.max(2, Math.round(len / 0.3)), rows = 4, cw = (len - 0.03) / cols, rh = (h - B - 0.06) / rows;
  for (let i = 1; i < cols; i++) box(D - 0.03, h - B - 0.03, 0.012, M.mWalnut, xo(D / 2), (B + h) / 2, u0 + 0.015 + i * cw);
  for (let j = 1; j <= rows; j++) box(D - 0.03, 0.015, len - 0.03, M.mWalnut, xo(D / 2), B + 0.03 + j * rh, uc);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const cu = u0 + 0.015 + (i + 0.5) * cw, y = B + 0.04 + j * rh, k = r();
    if (k < 0.5) {
      const th = 0.015 + r() * 0.07; box(D - 0.1, th, cw - 0.06, r() < 0.7 ? M.paper : M.mLinen, xo(0.04 + (D - 0.1) / 2 + r() * 0.03), y + th / 2, cu);
    }
    else if (k < 0.75) {
      for (let n = 0; n < 3; n++) box(0.004 + 0.002 * n, rh * (0.55 + r() * 0.2), cw - 0.07, M.paper, xo(0.1 + n * 0.05),
        y + rh * 0.3, cu).rotation.x = (r() - 0.5) * 0.15;
    }
    else if (k < 0.9) {
      cyl(0.025, 0.025, D - 0.06, M.paper, xo(D / 2), y + 0.026, cu, 12).rotation.z = Math.PI / 2;
      cyl(0.02, 0.02, D - 0.06, M.paper, xo(D / 2), y + 0.026, cu + 0.05, 12).rotation.z = Math.PI / 2;
    }
  }
  box(D + 0.03, 0.05, len + 0.04, M.mWalnutDark, xo((D + 0.03) / 2), h + 0.025, uc);
  solid(x, u0, xo(D + 0.05), u1);
}
export function lowCupboard(x, u0, u1, facing, h = 0.74, D = 0.3) {
  const len = u1 - u0, uc = (u0 + u1) / 2, xo = (d) => x + facing * d, n = Math.max(2, Math.round(len / 0.5));
  rbox(D, h - 0.06, len, 0.01, M.mWalnut, xo(D / 2), 0.06 + (h - 0.06) / 2, uc);
  box(D + 0.02, 0.06, len + 0.02, M.mWalnutDark, xo((D + 0.02) / 2), 0.03, uc);
  box(D + 0.04, 0.03, len + 0.04, M.mWalnutDark, xo((D + 0.04) / 2), h + 0.015, uc);
  for (let i = 0; i < n; i++) {
    const du = u0 + len * (i + 0.5) / n;
    box(0.015, h - 0.22, len / n - 0.05, M.mWalnutDark, xo(D + 0.0075), 0.06 + (h - 0.06) / 2, du);
    mesh(SPH(0.012), M.mBrass, xo(D + 0.02), h - 0.17, du + (i % 2 ? -1 : 1) * (len / n / 2 - 0.07));
  }
  solid(x, u0, xo(D + 0.02), u1);
  return h + 0.03;
}
export function longcaseClock(x, u, facing) {         // a long-case clock against the wall
  const p = new THREE.Group(), D = 0.26;
  prb(p, 0.5, 0.1, D + 0.04, 0.01, M.mWalnutDark, 0, 0.05, 0);
  prb(p, 0.46, 0.5, D, 0.01, M.mWalnut, 0, 0.35, 0);
  prb(p, 0.36, 0.86, D - 0.04, 0.01, M.mWalnut, 0, 1.03, -0.02);
  pb(p, 0.24, 0.62, 0.012, M.mWalnutDark, 0, 1.03, (D - 0.04) / 2 - 0.014);
  prb(p, 0.46, 0.5, D, 0.01, M.mWalnut, 0, 1.71, 0);
  put(p, new THREE.CircleGeometry(0.17, 48), M.dial, 0, 1.71, D / 2 + 0.003);
  put(p, new THREE.TorusGeometry(0.172, 0.008, 6, 48), M.mBrass, 0, 1.71, D / 2 + 0.004);
  prb(p, 0.52, 0.06, D + 0.05, 0.01, M.mWalnutDark, 0, 1.99, 0);
  for (const s of [-1, 0, 1]) { pc(p, 0.012, 0.018, 0.05, M.mBrass, s * 0.2, 2.045, 0, 10); put(p, SPH(0.016), M.mBrass, s * 0.2, 2.08, 0); }
  place(p, x + facing * (D / 2 + 0.03), u, facing > 0 ? F_WIN : F_COR); foot(x + facing * (D / 2 + 0.03), u, 0.5, D + 0.06, facing > 0 ? F_WIN : F_COR);
}
export function bed(x, u, face, w = 1.6, len = 2.0) {          // head at the back (-z local)
  const p = new THREE.Group();
  prb(p, w + 0.1, 0.3, len, 0.03, M.mWalnutDark, 0, 0.15, 0);
  prb(p, w, 0.22, len - 0.08, 0.06, M.mLinen, 0, 0.41, 0.02);
  prb(p, w + 0.04, 0.08, len * 0.62, 0.04, M.duvet, 0, 0.55, len * 0.17);
  prb(p, w + 0.06, 0.03, 0.34, 0.015, M.velvet, 0, 0.6, len * 0.36);
  for (const s of [-1, 1]) prb(p, w / 2 - 0.08, 0.14, 0.36, 0.06, M.mLinen, s * w / 4, 0.6, -len / 2 + 0.3);
  prb(p, w + 0.14, 1.15, 0.1, 0.04, M.mTuft, 0, 0.75, -len / 2 - 0.02);
  item('bed', x, u, { face, w, len });
  place(p, x, u, face); foot(x, u, w + 0.1, len, face); return p;
}
export function nightstand(x, u) {
  rbox(0.42, 0.55, 0.4, 0.015, M.mWalnut, x, 0.275, u); lampSmall(x, 0.55, u, 0.25); solid(x - 0.21, u - 0.2, x + 0.21, u + 0.2);
}
export function basinUnit(x, u, face, w = 0.55) {
  const p = new THREE.Group();
  prb(p, w, 0.8, 0.45, 0.015, M.mWalnut, 0, 0.4, 0); prb(p, w + 0.03, 0.04, 0.48, 0.01, M.mMarble, 0, 0.82, 0.01);
  pc(p, 0.15, 0.11, 0.1, M.mPorcelain, 0, 0.86, 0.04, 24); pc(p, 0.01, 0.01, 0.16, M.mChrome, 0, 0.9, -0.17);
  pb(p, w - 0.06, 0.6, 0.01, M.mirror, 0, 1.4, -0.22); prb(p, w - 0.02, 0.64, 0.02, 0.008, M.mBrass, 0, 1.4, -0.235);
  item('basin', x, u, { face, w });
  place(p, x, u, face); foot(x, u, w, 0.48, face);
}
export function toilet(x, u, face) {
  const p = new THREE.Group();
  pc(p, 0.15, 0.12, 0.38, M.mPorcelain, 0, 0.19, 0.05, 20);
  const s = put(p, new THREE.TorusGeometry(0.15, 0.03, 8, 20), M.mPorcelain, 0, 0.4, 0.05); s.rotation.x = Math.PI / 2;
  prb(p, 0.38, 0.36, 0.17, 0.03, M.mPorcelain, 0, 0.6, -0.17);
  item('toilet', x, u, { face });
  place(p, x, u, face); foot(x, u, 0.4, 0.6, face);
}
export function showerBox(x0, u0, x1, u1, tiles = M.mTile, open = 'x0') {    // a walk-in cubicle: tiles on three sides, half a glass screen on the open one
  const tw = (w, h, x, y, u, ry) => {
    const g = uvScale(new THREE.PlaneGeometry(w, h), w / 0.9, h / 0.9); const m = mesh(g, tiles, x, y, u); m.rotation.y = ry; m.castShadow = false;
  };
  const xc = (x0 + x1) / 2, uc = (u0 + u1) / 2, wx = x1 - x0, wu = u1 - u0;
  if (open !== 'x0') tw(wu, H, x0 + 0.002, H / 2, uc, Math.PI / 2);
  tw(wu, H, x1 - 0.002, H / 2, uc, -Math.PI / 2);
  if (open !== 'u0') tw(wx, H, xc, H / 2, u0 + 0.002, Math.PI);
  if (open !== 'u1') tw(wx, H, xc, H / 2, u1 - 0.002, 0);
  rbox(wx - 0.02, 0.06, wu - 0.02, 0.01, M.mMarble, xc, 0.03, uc);
  const gm = M.mShowerGlass.clone(), g = new THREE.Mesh(new THREE.PlaneGeometry((open === 'x0' ? wu : wx) * 0.45, 1.9), gm);
  g.renderOrder = 2; g.userData.keep = true; c.g.add(g);
  if (open === 'x0') { g.position.set(x0, 1.0, c.Z(u0 + wu * 0.225)); g.rotation.y = Math.PI / 2; solid(x0 - 0.02, u0, x0 + 0.02, u0 + wu * 0.45); }
  else { const ug = open === 'u0' ? u0 : u1; g.position.set(x0 + wx * 0.225, 1.0, c.Z(ug)); solid(x0, ug - 0.02, x0 + wx * 0.45, ug + 0.02); }
  cyl(0.1, 0.1, 0.012, M.mChrome, xc, H - 0.15, uc, 24);
  // the mixer, on the wall facing the way in
  const mx = open === 'x0' ? [x1 - 0.01, uc + wu * 0.25, -1] : [x1 - 0.01, uc, -1];
  const mix = cyl(0.05, 0.05, 0.02, M.mChrome, mx[0], 1.1, mx[1], 24); mix.rotation.z = Math.PI / 2;
  item('shower', xc, uc, { x0, x1, u0, u1, open, glass: g, mixer: { x: mx[0], y: 1.1, u: mx[1] }, head: { x: xc, y: H - 0.16, u: uc } });
}
