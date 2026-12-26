// Carriage: the desk under the window in the writing room (car 13), and what stands on it: the typewriter, your typed
// sheets, a heap of clean ones, and the press that binds a book. Built with the car. What moves is handed to typewriter.js
// (the keys, the type, the carriage and its paper) and own-books.js (the press).
import * as THREE from '../vendor/three.module.js';
import { XC, F_WIN } from './train-measure.js';
import { M } from './train-materials.js';
import { c, SPH, put, pb, prb, pc, place, solid, item } from './train-blocks.js';
import { table, lampSmall } from './train-furniture.js';
import { PW, PH } from './reader.js';
import { canvas } from './util.js';

export const SHEET_W = 0.19, SHEET_H = SHEET_W * PH / PW;           // a sheet of paper, in metres
const D = Math.PI / 180, DESK = 0.74;
// the roller, seen from the side: its middle, how thick it is, and where round it the type strikes (from straight ahead, upwards)
export const ROLL = { y: 0.137, z: -0.075, r: 0.02, at: 20 * D };
export const STRIKE = { y: ROLL.y + ROLL.r * Math.sin(ROLL.at), z: ROLL.z + ROLL.r * Math.cos(ROLL.at) };
const BACK = -150 * D, ROUND = ROLL.r * (ROLL.at - BACK);
// where the paper is, s metres above the place it's struck (or below: under the roller and up behind): [height, depth]
export function paperAt(s) {
  const R = ROLL.r + 0.0004, on = (a) => [ROLL.y + R * Math.sin(a), ROLL.z + R * Math.cos(a)];
  if (s >= 0) { const [y, z] = on(ROLL.at); return [y + s * Math.cos(ROLL.at), z - s * Math.sin(ROLL.at)]; }
  if (s > -ROUND) return on(ROLL.at + s / ROLL.r);
  const [y, z] = on(BACK), q = -s - ROUND; return [y - q * Math.cos(BACK), z + q * Math.sin(BACK)];
}

const ROWS = [
  [['Digit1', '1'], ['Digit2', '2'], ['Digit3', '3'], ['Digit4', '4'], ['Digit5', '5'], ['Digit6', '6'], ['Digit7', '7'], ['Digit8', '8'], ['Digit9', '9'],
    ['Digit0', '0'], ['Minus', '-'], ['Equal', '=']],
  [...'QWERTYUIOP'].map((q) => ['Key' + q, q]).concat([['BracketLeft', '('], ['BracketRight', ')']]),
  [...'ASDFGHJKL'].map((q) => ['Key' + q, q]).concat([['Semicolon', ';'], ['Quote', '"']]),
  [...'ZXCVBNM'].map((q) => ['Key' + q, q]).concat([['Comma', ','], ['Period', '.'], ['Slash', '?']]),
];
// all the keys in one mesh, so they cost one drawing; press(code, how far) moves one by its own corners
function keyboard(p) {
  const [cv, g] = canvas(512, 384), P = [], N = [], U = [], I = [], at = {}, S = 18, R = 0.0078, H = 0.005;
  g.fillStyle = '#15120f'; g.fillRect(0, 0, 512, 384); let n = 0;
  ROWS.forEach((row, j) => row.forEach(([code, label], i) => {
    const x = (i - (row.length - 1) / 2) * 0.0192 + [0, 0.003, 0.004, -0.004][j], y = 0.086 - j * 0.0125, z = 0.05 + j * 0.0205;
    const cx = (n % 8) * 64 + 32, cy = Math.floor(n / 8) * 64 + 32, uv = (a, b) => U.push(a / 512, 1 - b / 384), from = P.length / 3;
    g.fillStyle = '#c9c4b8'; g.beginPath(); g.arc(cx, cy, 31, 0, 7); g.fill(); g.fillStyle = '#efe6cf'; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.fill();
    g.fillStyle = '#1c1712'; g.font = '600 32px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, cx, cy + 2);
    P.push(x, y, z); N.push(0, 1, 0.15); uv(cx, cy);
    for (let k = 0; k <= S; k++) {
      const a = k / S * Math.PI * 2;
      P.push(x + Math.sin(a) * R, y + 0.0004, z + Math.cos(a) * R);
      N.push(0, 1, 0);
      uv(cx + Math.sin(a) * 30, cy + Math.cos(a) * 30);
    }
    for (let k = 0; k <= S; k++) for (const h of [0, H]) {
      const a = k / S * Math.PI * 2;
      P.push(x + Math.sin(a) * R, y + 0.0004 - h, z + Math.cos(a) * R);
      N.push(Math.sin(a), 0, Math.cos(a));
      uv(cx + 31, cy);
    }
    for (let k = 0; k < S; k++) { I.push(from, from + 1 + k, from + 2 + k); const q = from + S + 2 + k * 2; I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
    // the arm it's on
    pb(p, 0.0022, 0.0022, z + 0.03, M.steel, x, y - 0.0125, z / 2 - 0.02).rotation.x = 0.12;
    at[code] = { from, to: P.length / 3, y, k: 0, x }; n++;
  }));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  geo.setIndex(I);
  const home = P.slice(), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const m = put(p, geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1 }), 0, 0, 0); m.userData.keep = true; m.frustumCulled = false;
  const bar = prb(p, 0.135, 0.008, 0.013, 0.004, M.piano, 0, 0.037, 0.137); bar.userData.keep = true; at.Space = { bar, y: 0.037, k: 0, x: 0 };
  return { at, press(code, d) {
    const q = at[code]; if (!q || q.k === d) return; q.k = d; if (q.bar) { q.bar.position.y = q.y - d; return; }
    const a = geo.attributes.position; for (let i = q.from; i < q.to; i++) a.array[i * 3 + 1] = home[i * 3 + 1] - d; a.needsUpdate = true;
  } };
}

function machine(x, u) {
  const p = new THREE.Group(), B = M.piano, S = M.mChrome;
  prb(p, 0.3, 0.026, 0.3, 0.01, B, 0, 0.023, 0.005);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pc(p, 0.012, 0.014, 0.012, M.rubber, a * 0.125, 0.006, b * 0.12, 12);
  for (const s of [-1, 1]) {
    prb(p, 0.026, 0.09, 0.17, 0.012, B, s * 0.137, 0.07, -0.06);
    const q = prb(p, 0.014, 0.024, 0.14, 0.006, B, s * 0.143, 0.057, 0.082);
    q.rotation.x = 0.5;
  }
  prb(p, 0.29, 0.062, 0.05, 0.012, B, 0, 0.066, -0.12); prb(p, 0.29, 0.01, 0.045, 0.004, B, 0, 0.1, -0.09);
  { const q = pb(p, 0.27, 0.003, 0.13, M.rubber, 0, 0.052, 0.072); q.rotation.x = 0.55; }
  // the front of it, over the type: open in the middle, a spool of ribbon either side
  for (const s of [-1, 1]) {
    prb(p, 0.07, 0.012, 0.075, 0.005, B, s * 0.1, 0.103, -0.012); prb(p, 0.075, 0.035, 0.01, 0.004, B, s * 0.1, 0.09, 0.025);
    pc(p, 0.027, 0.027, 0.009, M.rubber, s * 0.1, 0.113, -0.015, 28);
    pc(p, 0.028, 0.028, 0.0015, S, s * 0.1, 0.1185, -0.015, 28);
    pc(p, 0.005, 0.005, 0.008, S, s * 0.1, 0.122, -0.015, 12);
    const r = pb(p, 0.088, 0.009, 0.0008, M.rubber, s * 0.053, 0.121, -0.036); r.rotation.set(0.1, s * 0.42, s * -0.17);
  }
  // the type, lying in its ring
  for (let i = 0; i < 29; i++) {
    const a = (i / 28 - 0.5) * 2.2, q = pb(p, 0.0016, 0.0022, 0.05, S, Math.sin(a) * 0.036, 0.083 + Math.abs(a) * 0.004, 0.0 + Math.cos(a) * 0.022 - 0.008);
    q.rotation.set(0.12, a, 0);
    const h = pb(p, 0.0032, 0.006, 0.005, S, Math.sin(a) * 0.058, 0.0835 + Math.abs(a) * 0.004, Math.cos(a) * 0.036 - 0.008); h.rotation.y = a;
  }
  { const t = put(p, new THREE.TorusGeometry(0.06, 0.0035, 8, 32, Math.PI), S, 0, 0.082, -0.005); t.rotation.set(Math.PI / 2, 0, 0); }
  const keys = keyboard(p);
  // the one that's in the air: a bar from the ring up to the paper
  const bar = new THREE.Group(); bar.position.set(0, 0.076, -0.012); bar.userData.keep = true; bar.visible = false;
  const reach = Math.hypot(STRIKE.y - 0.076, STRIKE.z + 0.012) - 0.003;
  pb(bar, 0.0018, reach, 0.0026, S, 0, reach / 2, 0);
  pb(bar, 0.0036, 0.008, 0.005, S, 0, reach - 0.003, 0);
  p.add(bar);
  // the little plate the paper runs behind, with a mark where the next letter goes
  {
    const [y, z] = paperAt(-0.0068);
    const g = pb(p, 0.05, 0.0052, 0.0008, S, 0, y - 0.0005, z + 0.0022);
    g.rotation.x = -0.05;
    pb(p, 0.0011, 0.0052, 0.0009, M.flower, 0, y - 0.0005, z + 0.0026);
  }

  // ---- the carriage: everything that slides ----
  const car = new THREE.Group(); car.userData.keep = true; p.add(car);
  const roll = pc(car, ROLL.r, ROLL.r, 0.232, M.rubber, 0, ROLL.y, ROLL.z, 32); roll.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    const k = pc(car, 0.015, 0.015, 0.018, B, s * 0.139, ROLL.y, ROLL.z, 20);
    k.rotation.z = Math.PI / 2;
    const q = pc(car, 0.0045, 0.0045, 0.02, S, s * 0.125, ROLL.y, ROLL.z, 10);
    q.rotation.z = Math.PI / 2;
    prb(car, 0.007, 0.04, 0.055, 0.003, B, s * 0.12, ROLL.y - 0.006, ROLL.z - 0.012);
  }
  prb(car, 0.25, 0.012, 0.05, 0.004, B, 0, ROLL.y - 0.028, ROLL.z - 0.02); pb(car, 0.25, 0.003, 0.004, S, 0, ROLL.y - 0.02, ROLL.z + 0.028);
  { const t = prb(car, 0.2, 0.07, 0.003, 0.001, B, 0, ROLL.y + 0.045, ROLL.z - 0.052); t.rotation.x = -30 * D; }           // what the clean end of the sheet leans on
  const lever = new THREE.Group();
  lever.position.set(-0.127, ROLL.y + 0.012, ROLL.z + 0.012);
  prb(lever, 0.006, 0.005, 0.075, 0.002, S, -0.008, 0.004, 0.036).rotation.y = -0.25;
  pc(lever, 0.005, 0.005, 0.006, S, 0, 0, 0, 12);
  car.add(lever);
  // the sheet in it: bent round the roller by typewriter.js
  const geo = new THREE.PlaneGeometry(SHEET_W, SHEET_H, 1, 90), sheet = new THREE.Mesh(geo, null),
    back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xd9d2bf, roughness: 0.9, side: THREE.BackSide }));
  sheet.castShadow = true; sheet.receiveShadow = back.receiveShadow = true; sheet.frustumCulled = back.frustumCulled = false; car.add(sheet, back);
  place(p, x, u, F_WIN, DESK);
  return { root: p, keys, bar, car, roll, lever, sheet };
}

// a nipping press: an iron plate on a screw, with a wheel to turn it down
function press(x, u) {
  const p = new THREE.Group(), I = new THREE.MeshStandardMaterial({ color: 0x1d2b25, roughness: 0.45, metalness: 0.5 }), S = M.steel;
  prb(p, 0.25, 0.028, 0.21, 0.006, I, 0, 0.014, 0); prb(p, 0.25, 0.036, 0.06, 0.012, I, 0, 0.215, 0); pc(p, 0.024, 0.03, 0.03, I, 0, 0.243, 0, 20);
  for (const s of [-1, 1]) { pc(p, 0.011, 0.013, 0.19, I, s * 0.107, 0.12, 0, 16); put(p, SPH(0.013, 14), M.mBrass, s * 0.107, 0.24, 0); }
  const down = new THREE.Group(), wheel = new THREE.Group(); down.userData.keep = wheel.userData.keep = true; p.add(down); down.add(wheel);
  prb(down, 0.18, 0.02, 0.19, 0.004, I, 0, 0.13, 0); pc(down, 0.018, 0.026, 0.02, I, 0, 0.149, 0, 18);
  pc(wheel, 0.0105, 0.0105, 0.17, S, 0, 0.235, 0, 16);
  { const t = put(wheel, new THREE.TorusGeometry(0.075, 0.006, 10, 40), I, 0, 0.315, 0); t.rotation.x = Math.PI / 2; }
  for (const a of [0, Math.PI / 3, -Math.PI / 3]) pb(wheel, 0.146, 0.007, 0.01, I, 0, 0.315, 0).rotation.y = a; put(wheel, SPH(0.013, 14), M.mBrass, 0, 0.32, 0);
  { const h = pc(wheel, 0.007, 0.006, 0.034, M.mWalnut, 0.075, 0.337, 0, 12); h.castShadow = true; }
  place(p, x, u, F_WIN, DESK); return { root: p, down, wheel, gap: 0.12 };       // gap: from the bed to the plate, wound right up
}

export function writingDesk(u = 17.87) {
  const x0 = XC + 0.01, w = 0.66, len = 1.58, x = x0 + w / 2; table(x, u, w, len, DESK, M.mWalnut);
  lampSmall(x0 + 0.13, DESK, u + 0.66, 0.5);
  const um = u + 0.2, T = { machine: machine(x0 + 0.37, um), press: press(x0 + 0.21, u - 0.49), basket: new THREE.Group(), desk: DESK };
  item('typewriter', x0 + 0.37, um, { y: DESK + 0.08, box: [0.34, 0.2, 0.4] });
  item('bindery', x0 + 0.3, u - 0.49, { y: DESK + 0.14, box: [0.6, 0.34, 0.27] });
  T.cover = new THREE.Vector3(x0 + 0.52, DESK, c.Z(u - 0.49));                      // where a cover lies to be lettered
  T.inPress = new THREE.Vector3(x0 + 0.21, DESK + 0.028, c.Z(u - 0.49));
  // clean paper to the right; what you've typed goes on the left
  for (let i = 0; i < 3; i++) prb(c.g, SHEET_H, 0.007, SHEET_W, 0.001, M.paper, x0 + 0.44 + i * 0.002, DESK + 0.0035 + i * 0.007,
    c.Z(u + 0.52) + i * 0.003).rotation.y = (i - 1) * 0.02;
  T.pile = new THREE.Mesh(new THREE.BoxGeometry(SHEET_W, 1, SHEET_H), null);
  T.pile.userData.keep = true;
  T.pile.visible = false;
  T.pile.castShadow = T.pile.receiveShadow = true;
  T.pile.position.set(x0 + 0.48, DESK, c.Z(u - 0.155)); T.pile.rotation.y = Math.PI / 2 + 0.05; c.g.add(T.pile);
  // a chair of its own (nobody else on the train is ever sent to it), and a basket
  const cx = x0 + w + 0.24, p = new THREE.Group();
  for (const [a, b] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) pb(p, 0.035, 0.45, 0.035, M.mWalnutDark, a, 0.225, b);
  prb(p, 0.46, 0.08, 0.46, 0.03, M.mHide, 0, 0.48, 0);
  prb(p, 0.44, 0.34, 0.05, 0.02, M.mHide, 0, 0.84, -0.21).rotation.x = -0.08;
  for (const s of [-1, 1]) pb(p, 0.035, 0.6, 0.035, M.mWalnutDark, s * 0.2, 0.76, -0.22).rotation.x = -0.08;
  place(p, cx, um, -Math.PI / 2); solid(cx - 0.24, um - 0.24, cx + 0.24, um + 0.24); item('typistChair', cx, um, { y: 0.55, box: [0.5, 1.1, 0.5] });
  T.seat = { kind: 'typist', car: 13, name: 'typist', eye: new THREE.Vector3(cx + 0.02, 1.13, c.Z(um)), yaw: Math.PI / 2, pitch: -0.3,
    near: new THREE.Vector3(cx, 0.5, c.Z(um)), face: -Math.PI / 2, stand: { x: cx + 0.42, z: c.Z(um) }, keep: true, lie: false };
  const bx = x0 + w + 0.1, bu = um + 0.42;
  {
    const b = pc(c.g, 0.13, 0.1, 0.27, M.mHide, bx, 0.135, c.Z(bu), 28);
    b.geometry = new THREE.CylinderGeometry(0.13, 0.1, 0.27, 28, 1, true);
    b.material = M.mHide.clone();
    b.material.side = THREE.DoubleSide;
  }
  pc(c.g, 0.1, 0.1, 0.01, M.mWalnutDark, bx, 0.01, c.Z(bu), 28);
  { const r = put(c.g, new THREE.TorusGeometry(0.13, 0.005, 8, 36), M.mBrass, bx, 0.27, c.Z(bu)); r.rotation.x = Math.PI / 2; }
  solid(bx - 0.13, bu - 0.13, bx + 0.13, bu + 0.13); T.basket.position.set(bx, 0.03, c.Z(bu)); T.basket.userData.keep = true; c.g.add(T.basket);
  c.typing = T;
}
