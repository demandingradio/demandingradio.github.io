// Carriage: the middle of the train: dining (car 9), the bar (10), the lounge (11), games (12), the library (13).
import * as THREE from '../vendor/three.module.js';
import { XW, XC, CX, SALOON, WT, LEN, XK, WAY, F_FWD, F_BACK, F_WIN, F_COR } from './train-measure.js';
import { rng } from './train-paint.js';
import { M } from './train-materials.js';
import { c, startCar, BOX, SPH, put, mesh, box, rbox, cyl, pb, pc, place, solid, fix, item, seatAt } from './train-blocks.js';
import { writingDesk } from './typewriter-build.js';
import { floor, sideWall, longWall, crossWall, dome, plateZ, plateX, picture, vestWins, shell, openCar, evenWins } from './train-shell.js';
import {
  armchair, broadChair, clubChair, sofa, chair, table, lampSmall, floorLamp, pendant, libCase, vase, bust, pedestal, globe, smallGlobe,
  hourglass, candlestick, shipModel, curioCabinet, planChest, pigeonholes, lowCupboard, longcaseClock,
} from './train-furniture.js';

// ---- 9: the dining car: tables for four on one side, for two on the other; the galley behind ----
export function diningCar(status) {
  status('laying the tables');
  startCar(9, 'social');
  const saloon1 = SALOON;
  const { uA, uB } = shell({ vdF: WAY, vdR: [XC + 0.06, XK - 0.06] });
  floor(c.st.floor, uA, saloon1); floor(c.st.floor, saloon1, uB, XC, XK); floor(M.lino, saloon1, uB, XK, XW);
  const T7 = Array.from({ length: 7 }, (_, i) => uA + 0.95 + i * 11 / 6);
  sideWall(1, 0, LEN, [...vestWins(), ...T7.map((u) => ({ u0: u - 0.55, u1: u + 0.55, curtains: true })), { u0: 17.0, u1: 18.2 }, { u0: 19.4, u1: 20.6 }]);
  sideWall(-1, 0, LEN, [...vestWins(), ...T7.map((u) => ({ u0: u - 0.55, u1: u + 0.55, curtains: true })), { u0: 16.0, u1: 17.0 }, { u0: 18.6, u1: 19.6 }]);
  crossWall(saloon1, XC, XW, [XC + 0.06, XK - 0.06]);
  longWall(XK, saloon1, uB, [{ u0: 15.5, u1: 16.3 }]);
  plateZ('Galley · staff only', XK - WT / 2 - 0.005, 1.6, 16.55, -1, true);
  for (const u of T7) {
    // a table for four by the corridor-side wall, a table for two by the window. The last, by the galley, has three broad
    // chairs instead (Aubrey, Jocelyn and Reggie's), and a place laid at the window where nobody sits
    table(-2.22, u, 0.95, 0.8, 0.74, M.mWalnut, true);
    if (u === T7[6]) { broadChair(-2.22, u - 0.72, F_BACK); broadChair(-2.32, u + 0.74, F_FWD); broadChair(-1.42, u, F_COR); }
    else for (const s of [-1, 1]) for (const x of [-2.45, -1.98]) chair(x, u + s * 0.62, s < 0 ? F_BACK : F_FWD);
    table(0.92, u, 0.6, 0.72, 0.74, M.mWalnut, true);
    for (const s of [-1, 1]) chair(0.92, u + s * 0.58, s < 0 ? F_BACK : F_FWD);
    for (const [x, n] of [[-2.22, 4], [0.92, 2]]) {
      lampSmall(x + (x < 0 ? -0.33 : 0.17), 0.75, u, 0.35);
      for (let i = 0; i < n; i++) {
        const px = x + (n === 4 ? (i % 2 ? 0.2 : -0.2) : 0) - (n === 2 ? 0.05 : 0), pu = u + (i < n / 2 ? -0.24 : 0.24);
        cyl(0.12, 0.1, 0.015, M.mPorcelain, px, 0.758, pu, 24);
        cyl(0.03, 0.025, 0.12, M.mShowerGlass, px + 0.14, 0.81, pu, 12).userData.keep = true;
      }
      cyl(0.02, 0.025, 0.14, M.mChrome, x + 0.05, 0.82, u, 10); mesh(SPH(0.035, 10), M.flower, x + 0.05, 0.92, u);
    }
    dome(-2.22, u, 0.7); dome(0.92, u, 0.7);
  }
  picture(0.7, 1.45, uA + WT / 2 + 0.01, F_BACK, 0.7, 0.5);
  // the galley: a prep counter along the corridor wall, stoves and the cold store by the window
  box(0.6, 0.9, 5.05, M.steel, XK + 0.36, 0.45, 18.775); box(0.62, 0.04, 5.05, M.steel, XK + 0.37, 0.92, 18.775); solid(XK, 16.25, XK + 0.68, 21.4);
  for (let i = 0; i < 6; i++) cyl(0.12, 0.11, 0.16, M.steel, XK + 0.35, 1.02, 16.6 + i * 0.81, 20);
  box(0.6, 0.9, 2.05, M.rubber, 1.0, 0.45, 16.42); item('range', 1.0, 16.42, { y: 0.6, box: [0.62, 1.0, 2.05] });
  item('pots', XK + 0.36, 18.775, { y: 1.0, box: [0.62, 0.3, 4.95] });
  for (let i = 0; i < 4; i++) {
    const b = mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), M.steel, 0.86 + (i % 2) * 0.28, 0.91, 15.82 + Math.floor(i / 2) * 0.5 + 0.35);
    b.rotation.x = Math.PI / 2;
  }
  box(0.7, 0.5, 2.05, M.steel, 1.0, 1.85, 16.42);
  box(0.62, 1.95, 1.9, M.steel, 1.0, 0.98, 19.6); for (const u of [19.0, 20.2]) box(0.04, 0.5, 0.04, M.mChrome, 0.67, 1.1, u);
  solid(0.68, 15.35, XW, 17.45); solid(0.68, 18.6, XW, 20.6);
  plateZ('Cold store', 0.68, 1.7, 19.6, -1); item('coldStore', 0.68, 19.6, { y: 1.0, box: [0.1, 1.9, 1.9] });
  for (let u = 16.0; u < 21; u += 1.5) dome(0.0, u, 0.8);
  for (let u = 16.0; u < 21; u += 2.1) dome((XC + XK) / 2, u, 0.6);
}

// ---- 10: the bar car: a long bar, then a piano lounge ----
export function barCar(status) {
  status('polishing the bar');
  startCar(10, 'social');
  const P1 = 14.4; let grand;
  const { uA } = openCar({ vdF: WAY, vdR: WAY },
    [...evenWins(1.7, P1 - 0.2, 5, 1.3), ...evenWins(P1 + 0.3, 21.3, 3, 1.4)],
    [...evenWins(1.7, P1 - 0.2, 5, 1.3), ...evenWins(P1 + 0.3, 21.3, 3, 1.4)]);
  crossWall(P1, XC, XW, [XC + 0.5, 0.3]);
  // the back bar under the windows, the counter in front of it, stools and the standing tables
  box(0.32, 0.78, P1 - uA - 0.3, M.mWalnutDark, XW - 0.16, 0.39, (uA + P1) / 2); box(0.34, 0.03, P1 - uA - 0.3, M.mMarble, XW - 0.16, 0.795, (uA + P1) / 2);
  const r = rng(12), bm = [M.amber, M.bottleG, M.bottleC, M.amber];
  for (let u = uA + 0.4; u < P1 - 0.4; u += 0.11) {
    if (r() < 0.25) continue;
    const m = bm[Math.floor(r() * 4)], hh = 0.2 + r() * 0.12, bx = XW - 0.12 - (r() < 0.5 ? 0.1 : 0);
    cyl(0.035, 0.035, hh, m, bx, 0.81 + hh / 2, u, 10); cyl(0.012, 0.03, 0.07, m, bx, 0.81 + hh + 0.035, u, 8);
  }
  solid(XW - 0.34, uA, XW, P1 - 0.1); item('backBar', XW - 0.16, (uA + P1) / 2, { y: 0.95, box: [0.34, 0.35, P1 - uA - 0.3] });
  const cu0 = uA + 0.9, cu1 = P1 - 1.0;
  box(0.5, 1.02, cu1 - cu0, M.mWalnut, 0.45, 0.51, (cu0 + cu1) / 2); rbox(0.62, 0.05, cu1 - cu0 + 0.06, 0.015, M.mMarble, 0.42, 1.045, (cu0 + cu1) / 2);
  const rail = cyl(0.018, 0.018, cu1 - cu0, M.mBrass, 0.13, 0.18, (cu0 + cu1) / 2); rail.rotation.x = Math.PI / 2;
  solid(0.18, cu0, 0.72, cu1); item('bar', 0.42, (cu0 + cu1) / 2, { y: 1.05, box: [0.62, 0.1, cu1 - cu0], top: 1.07 });
  for (let u = cu0 + 0.4; u < cu1; u += 1.2) {
    seatAt('stool', -0.12, u, F_WIN, { eyeY: 1.45, back: 0.02, pitch: -0.3, box: [0.45, 0.85, 0.45] });
    cyl(0.02, 0.025, 0.72, M.mBrass, -0.12, 0.36, u, 10); cyl(0.2, 0.2, 0.08, M.mTuft, -0.12, 0.76, u, 20);
    const fr = mesh(new THREE.TorusGeometry(0.14, 0.01, 6, 20), M.mBrass, -0.12, 0.3, u); fr.rotation.x = Math.PI / 2;
    cyl(0.18, 0.2, 0.02, M.mBrass, -0.12, 0.01, u, 20); solid(-0.32, u - 0.2, 0.08, u + 0.2);
  }
  for (const u of [uA + 2.2, (uA + P1) / 2, P1 - 2.2]) {
    cyl(0.03, 0.03, 1.02, M.mBrass, -2.15, 0.51, u, 12); cyl(0.22, 0.25, 0.02, M.mBrass, -2.15, 0.01, u, 24);
    cyl(0.32, 0.32, 0.04, M.mMarble, -2.15, 1.04, u, 32); solid(-2.47, u - 0.32, -1.83, u + 0.32);
    item('table', -2.15, u, { w: 0.6, d: 0.6, h: 1.06, face: 0 });
  }
  for (let u = cu0 + 0.8; u < cu1; u += 2.2) pendant(0.4, u, 1.78, 0.8);
  for (let u = uA + 1.6; u < P1; u += 3) dome(-2.1, u, 0.6);
  // the piano lounge
  {
    // (the straight side, which the lid hangs from, is at the window, so it opens to the room, as a grand's does. It's hollow: the strings, and
    // the tiny orchestra that comes out on them at nine, are band.js's, which fit this outline to the millimetre)
    const p = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-0.75, 0); s.lineTo(0.75, 0); s.lineTo(0.75, 0.55);
    s.bezierCurveTo(0.75, 1.2, 0.2, 1.1, 0.1, 1.6); s.bezierCurveTo(0.0, 1.95, -0.75, 2.0, -0.75, 1.6); s.closePath();
    const line = s.getPoints(28).map((q) => [-q.x, q.y]), mid = [0, 1].map((i) => line.reduce((a, q) => a + q[i], 0) / line.length);
    const inset = (d) => line.map(([x, y]) => { const a = x - mid[0], b = y - mid[1], k = 1 - d / Math.hypot(a, b); return new THREE.Vector2(mid[0] + a * k, mid[1] + b * k); });
    const slab = (shape, h, top) => { const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, top, 0); return g; };
    const rim = new THREE.Shape(inset(0)); rim.holes.push(new THREE.Path(inset(0.041).reverse()));
    put(p, slab(rim, 0.3, 0.98), M.piano, 0, 0, 0); put(p, slab(new THREE.Shape(inset(0.02)), 0.05, 0.73), M.piano, 0, 0, 0);
    // the front of the lid stays shut, over the tuning pins; the rest lifts (band.js says when)
    pb(p, 1.5, 0.02, 0.26, M.piano, 0, 0.992, 0.12);
    const leaf = new THREE.Shape(); [[-0.75, 0.255], ...line.filter((q) => q[1] > 0.255), [0.75, 0.255]].sort((a, b) => Math.atan2(a[1] - 0.9, a[0] + 0.1) - Math.atan2(b[1] - 0.9, b[0] + 0.1)).forEach(([x, y], i) => leaf[i ? 'lineTo' : 'moveTo'](x - 0.75, y));
    const lid = put(p, slab(leaf, 0.02, 0.02), M.piano, 0.75, 0.982, 0); lid.userData.keep = true; lid.rotation.z = -0.6;
    const stick = pc(p, 0.007, 0.007, 1, M.piano, -0.66, 1.2, 0.36, 8); stick.userData.keep = true;
    grand = { x: -1.75, u: P1 + 1.2, face: F_BACK, lid, stick };
    pb(p, 1.5, 0.1, 0.32, M.piano, 0, 0.72, -0.12); pb(p, 1.36, 0.02, 0.16, M.keys, 0, 0.78, -0.14);
    for (const [x, z] of [[-0.6, -0.15], [0.6, -0.15], [-0.1, 1.5]]) pc(p, 0.04, 0.05, 0.68, M.piano, x, 0.34, z, 12);
    pb(p, 0.8, 0.06, 0.35, M.mTuft, 0, 0.5, -0.65); for (const x of [-0.35, 0.35]) pb(p, 0.05, 0.47, 0.3, M.piano, x, 0.24, -0.65);
    place(p, -1.75, P1 + 1.2, F_BACK); solid(-2.55, P1 + 0.3, -0.95, P1 + 2.4);
    seatAt('piano', -1.75, P1 + 0.52, F_BACK, { eyeY: 1.2, back: 0.08, pitch: -0.5, box: [0.8, 0.9, 0.35], stand: [-0.7, P1 + 0.5], keep: true });
    lampSmall(-2.36, 1.002, P1 + 1.32, 0.4);
  }
  for (const [x, u, f] of [[0.15, 17.9, F_WIN], [1.0, 17.9, F_COR], [0.15, 20.3, F_WIN], [1.0, 20.3, F_COR]]) armchair(x, u, f);
  table(0.57, 17.9, 0.5, 0.5, 0.5, M.mWalnut); table(0.57, 20.3, 0.5, 0.5, 0.5, M.mWalnut);
  // along the corridor side: three facing the piano's end, and two pairs across from the counter, between the standing tables
  for (const u of [17.6, 19.35, 20.15, 5.25, 6.45, 9.5, 10.7]) armchair(-2.22, u, F_WIN);
  for (const u of [5.85, 10.1]) table(-2.28, u, 0.34, 0.34, 0.5, M.mWalnut);
  floorLamp(-2.4, 18.6); floorLamp(-2.4, 20.9); for (const u of [16.0, 18.6, 21.0]) dome(-0.8, u, 0.6);
  picture(0.8, 1.45, P1 + WT / 2 + 0.01, F_BACK, 0.7, 0.5);
  return grand;
}

// ---- 11: the lounge: three sofa groups, a fireplace, a card table, the drinks cabinet; big windows ----
export function loungeCar(status) {
  status('lighting the fire');
  startCar(11, 'social');
  const big = (u0, u1, n) => evenWins(u0, u1, n, 1.55).map(([a, b]) => [a, b, 0.72, 1.94]);
  const G3 = [4.3, 10.9, 17.4];
  const { uB } = openCar({ vdF: WAY, vdR: [XC + 0.1, -1.4] }, big(1.8, 21.3, 7), [...big(1.8, 6.6, 2), ...big(9.0, 21.3, 5)]);
  for (const u of G3) {
    sofa(0.85, u, 2.3, F_COR, M.velvet, M.mHide);
    armchair(-2.1, u - 0.6, F_WIN, M.velvet); armchair(-2.1, u + 0.6, F_WIN, M.velvet);
    table(-2.14, u, 0.34, 0.34, 0.5, M.mWalnut);           // (the big table's across the way through from them)
    table(-0.35, u, 0.6, 1.1, 0.42, M.mWalnut); lampSmall(-0.35, 0.42, u + 0.35, 0);
    for (let i = 0; i < 3; i++) rbox(0.18, 0.025 + i * 0.002, 0.24, 0.005, [M.mHide, M.blanket, M.mTuft][i], -0.35, 0.435 + i * 0.026, u - 0.25);
    floorLamp(1.05, u + 1.45); floorLamp(-2.45, u - 1.35, 0.4);
    dome(-0.35, u, 0.8);
  }
  // the fireplace, on the corridor side between the first and second groups
  {
    const fu = 7.6, x = XC;
    box(0.3, 1.1, 1.5, M.mMarble, x + 0.15, 0.55, fu); box(0.36, 0.06, 1.7, M.mWalnutDark, x + 0.18, 1.13, fu);
    box(0.06, 0.6, 0.8, M.mBlack, x + 0.3, 0.42, fu);
    for (let i = 0; i < 6; i++) mesh(SPH(0.05 + (i % 3) * 0.015, 8), M.ember, x + 0.24, 0.17, fu - 0.25 + i * 0.1);
    box(0.12, 0.05, 0.7, M.mBlack, x + 0.26, 0.12, fu);
    rbox(0.08, 0.9, 1.3, 0.01, M.mWalnutDark, x + 0.04, 1.65, fu);
    put(c.g, new THREE.PlaneGeometry(1.15, 0.75), M.mirror, x + 0.085, 1.65, c.Z(fu)).rotation.y = Math.PI / 2;
    cyl(0.08, 0.1, 0.22, M.mBrass, x + 0.2, 1.27, fu, 16); for (const s of [-0.55, 0.55]) cyl(0.03, 0.04, 0.2, M.mBrass, x + 0.2, 1.26, fu + s, 10);
    solid(x, fu - 0.85, x + 0.4, fu + 0.85); item('fireplace', x + 0.3, fu, { y: 0.42, box: [0.2, 0.6, 0.8], fix: fix(x + 0.5, 0.35, fu, 0.5) });
  }
  // three deep chairs under the window, facing the fire
  for (const u of [6.52, 7.6, 8.68]) clubChair(0.72, u, F_COR); for (const u of [7.06, 8.14]) table(0.98, u, 0.3, 0.08, 0.5, M.mWalnut);
  // the card table
  {
    const p = new THREE.Group(); const t = pc(p, 0.5, 0.5, 0.04, M.felt, 0, 0.74, 0, 32); t.scale.x = 1.5;
    const rim = pc(p, 0.52, 0.52, 0.05, M.mWalnutDark, 0, 0.715, 0, 32); rim.scale.x = 1.5;
    pc(p, 0.06, 0.12, 0.7, M.mWalnutDark, 0, 0.35, 0, 16);
    place(p, -0.4, 14.1, F_WIN); solid(-0.9, 13.35, 0.1, 14.85); item('cardTable', -0.4, 14.1, { y: 0.76, box: [1.0, 0.08, 1.4] });
    for (const [x, u, f] of [[-0.4, 13.35, F_BACK], [-0.4, 14.85, F_FWD], [-1.25, 14.1, F_WIN], [0.45, 14.1, F_COR]]) chair(x, u, f, M.velvet);
    dome(-0.4, 14.1, 0.6); }
  // the drinks cabinet against the back wall
  { const u = uB - 0.32; box(1.1, 1.9, 0.56, M.mWalnut, 0.65, 0.95, u); box(1.14, 0.04, 0.6, M.mWalnutDark, 0.65, 1.92, u);
    for (const y of [1.05, 1.45]) box(1.0, 0.02, 0.4, M.mBrass, 0.65, y, u - 0.06);
    for (let i = 0; i < 8; i++) cyl(0.04, 0.05, 0.2, [M.amber, M.bottleC][i % 2], 0.25 + i * 0.11, i < 4 ? 1.16 : 1.56, u - 0.1, 12);
    solid(0.1, u - 0.3, 1.2, uB); item('cabinet', 0.65, u, { y: 1.3, box: [1.1, 0.8, 0.56] }); }
}

// ---- 12: the games car: a card room, board games (and a console wired to a TV), a six-metre shuffleboard ----
export const TOY = { x: 0.67, y: 0.77, u: 20.45 };        // the middle of the toy train's board
export function gamesCar(status) {
  status('shuffling the cards');
  startCar(12, 'social');
  let tv = null;               // where the TV goes, and the seat in front of it
  const P1 = 7.85, P2 = 14.55;
  openCar({ vdF: WAY, vdR: [-1.05, 0.12] },
    [...evenWins(1.8, P1 - 0.2, 2, 1.4), ...evenWins(P1 + 0.2, P2 - 0.2, 2, 1.4), ...evenWins(P2 + 0.2, 21.3, 3, 1.2)],
    [...evenWins(1.8, P1 - 0.2, 2, 1.4), ...evenWins(P1 + 0.2, P2 - 0.2, 2, 1.4), ...evenWins(P2 + 0.2, 21.3, 3, 1.2)]);
  crossWall(P1, XC, XW, WAY); crossWall(P2, XC, XW, WAY);
  plateX('Card room', CX, 2.03, P1 - WT / 2 - 0.01, -1); plateX('Board games', CX, 2.03, P1 + WT / 2 + 0.01, 1);
  plateX('Shuffleboard', CX, 2.03, P2 + WT / 2 + 0.01, 1);
  // the poker table
  {
    const p = new THREE.Group(); const t = pc(p, 0.56, 0.56, 0.05, M.felt, 0, 0.76, 0, 48); t.scale.z = 0.93 / 0.56;
    const rim = pc(p, 0.61, 0.61, 0.07, M.mWalnutDark, 0, 0.7395, 0, 48); rim.scale.z = 1.015 / 0.61;
    pc(p, 0.1, 0.25, 0.7, M.mWalnutDark, 0, 0.35, 0, 16);
    place(p, -0.47, 4.7, F_FWD); solid(-1.0, 3.6, 0.06, 5.8); item('poker', -0.47, 4.7, { y: 0.78, box: [1.15, 0.08, 2.2] });
    // (and two by the wall, to watch from)
    for (const [x, u, f] of [[-0.47, 3.45, F_BACK], [-0.47, 5.95, F_FWD], [-1.3, 4.0, F_WIN], [-1.3, 5.4, F_WIN],
      [0.36, 4.0, F_COR], [0.36, 5.4, F_COR]]) chair(x, u, f, M.velvet);
    for (const u of [6.65, 7.28]) chair(-2.5, u, F_WIN, M.velvet);
    pendant(-0.47, 4.2, 1.7, 0.7); pendant(-0.47, 5.2, 1.7, 0.7); }
  // board games along the corridor side, shelves of games under the windows
  {
    table(-1.95, 9.1, 0.62, 0.62, 0.74, M.mWalnut); mesh(BOX(0.42, 0.012, 0.42), M.chess, -1.95, 0.746, 9.1);
    item('chess', -1.95, 9.1, { y: 0.77, box: [0.5, 0.06, 0.5] }); chair(-1.95, 8.45, F_BACK); chair(-1.95, 9.75, F_FWD);
    table(-1.95, 11.05, 0.7, 0.75, 0.74, M.mWalnut);
    item('backgammon', -1.95, 11.05, { y: 0.77, box: [0.6, 0.06, 0.45] });
    chair(-1.95, 10.4, F_BACK); chair(-1.95, 11.7, F_FWD);
    table(-1.9, 13.15, 1.15, 0.95, 0.74, M.mWalnut);
    item('jigsaw', -1.9, 13.15, { y: 0.76, box: [0.95, 0.06, 0.72] }); chair(-1.07, 13.15, F_COR); chair(-1.9, 12.38, F_BACK);
    chair(-1.9, 13.92, F_FWD);
    const r = rng(4); box(0.34, 0.8, 5.6, M.mWalnut, XW - 0.17, 0.4, (P1 + P2) / 2);
    for (const y of [0.3, 0.6]) box(0.3, 0.02, 5.5, M.mWalnutDark, XW - 0.17, y, (P1 + P2) / 2);
    for (let u = P1 + 0.7; u < P2 - 0.6; u += 0.26) for (const y of [0.04, 0.32, 0.62]) if (r() > 0.25) rbox(0.26,
      0.06 + r() * 0.12, 0.22, 0.008, [M.flower, M.blanket, M.cushion, M.velvet, M.white][Math.floor(r() * 5)], XW - 0.18,
      y + 0.08, u);
    // (the games' boxes stop just under the shelf's top, so the disc cases lying on it can be picked)
    solid(XW - 0.36, P1 + 0.3, XW, P2 - 0.3);
    item('gameShelf', XW - 0.18, (P1 + P2) / 2 - 1.6, { y: 0.42, box: [0.36, 0.74, 2.0] });
    item('gameShelf', XW - 0.18, (P1 + P2) / 2 + 1.8, { y: 0.42, box: [0.36, 0.74, 1.8] });
    for (const u of [9.1, 11.05, 13.15]) dome(-1.95, u, 0.7);
    dome(0.5, 11.2, 0.6);
    // between the windows, on the shelves: a TV and the console (main.js puts them there, from js/ps1.js), and an armchair facing it
    armchair(0.2, 11.2, F_WIN, M.mTuft, M.mHide, { noSeat: true }); chair(0.42, 12.6, 0.45);          // (and a chair pulled up beside it: Teo's)
    tv = { top: 0.8, x: XW - 0.2, z: c.Z(11.2), face: F_COR,      // further back along the car (u) is lower z
      seat: { name: 'tv', eye: new THREE.Vector3(0.15, 1.13, c.Z(11.2)), yaw: -Math.PI / 2, pitch: -0.16, near: new THREE.Vector3(0.2, 0.5, c.Z(11.2)) } }; }
  // the shuffleboard
  { const u0 = P2 + 0.55, u1 = u0 + 6.0, uc = (u0 + u1) / 2;
    box(0.62, 0.78, 6.0, M.mWalnut, -2.05, 0.39, uc); box(0.5, 0.03, 5.9, M.oak, -2.05, 0.795, uc);
    for (const s of [-1, 1]) box(0.05, 0.05, 6.0, M.mWalnutDark, -2.05 + s * 0.28, 0.83, uc);
    solid(-2.36, u0, -1.74, u1);
    item('shuffle', -2.05, uc, { u0, u1, y: 0.82, box: [0.62, 0.08, 6.0] });
    box(0.42, 0.45, 3.0, M.mWalnutDark, 0.95, 0.225, 18.0); rbox(0.42, 0.08, 2.9, 0.03, M.velvet, 0.95, 0.49, 18.0); solid(0.74, 16.5, XW, 19.5);
    for (const u of [17.0, 18.0, 19.0]) seatAt('bench', 0.95, u, F_COR, { eyeY: 1.12, back: 0, box: [0.45, 1.0, 0.85] });
    for (const u of [16.0, 18.5, 21.0]) pendant(-2.05, u, 1.75, 0.7); }
  // the toy train's table, by the last window (toy.js puts the train on it)
  {
    const { x, u } = TOY; box(0.96, 0.04, 1.81, M.mWalnut, x, 0.735, u); box(0.86, 0.09, 1.7, M.mWalnutDark, x, 0.67, u);
    for (const dx of [-0.4, 0.4]) for (const du of [-0.82, 0.82]) box(0.055, 0.63, 0.055, M.mWalnutDark, x + dx, 0.315, u + du);
    solid(x - 0.48, u - 0.905, XW, u + 0.905); item('toy', x, u, { y: 0.79, box: [0.96, 0.1, 1.81] }); pendant(x, u, 2.06, 0.95); }
  return tv;
}

// ---- 13: the library: cases of real books, reading chairs in pairs, the map table; a writing room ----
export function libraryCar(status) {
  status('shelving the books');
  startCar(13, 'social');
  const P1 = 16.95;
  openCar({ vdF: WAY, vdR: WAY }, evenWins(2.0, P1 - 0.4, 5, 1.5).concat(evenWins(P1 + 0.3, 21.3, 2, 1.2)),
    [[1.75, 2.85], [P1 + 0.5, P1 + 1.6]]);
  crossWall(P1, XC, XW, WAY); plateX('Writing room', CX, 2.03, P1 - WT / 2 - 0.01, -1);
  // the library: three cases of real books (library.js stands them on c.shelves), and between and round
  // them the things a library gathers: a clock, a globe, busts, a cabinet of curiosities, a chest of charts
  const XT = XC + 0.17;                                      // where things stand on the cases' top shelves
  const cases = [[3.1, 4.4], [6.3, 7.6], [9.85, 11.15]].map(([a, b]) => [a, b, libCase(XC, a, b, 1)]);
  { const [a, b, y] = cases[0]; vase(XT, y, a + 0.28, 0, 1.1); bust(XT, y, (a + b) / 2, F_WIN, 0.6); vase(XT, y, b - 0.28, 1, 1, M.bronze); }
  {
    const [a, b, y] = cases[1]; smallGlobe(XT, y, a + 0.3, -75); hourglass(XT, y, (a + b) / 2 + 0.05);
    vase(XT, y, b - 0.25, 2, 1); vase(XT, y, b - 0.42, 2, 0.8);
  }
  {
    const [a, b, y] = cases[2]; candlestick(XT, y, a + 0.22); candlestick(XT, y, a + 0.38);
    bust(XT, y, (a + b) / 2 + 0.1, F_WIN, 0.6); vase(XT, y, b - 0.24, 0, 1, M.mPorcelain);
  }
  longcaseClock(XC, 5.35, 1);
  picture(XC + 0.01, 1.5, 4.82, F_WIN, 0.32, 0.4); picture(XC + 0.01, 1.5, 5.88, F_WIN, 0.32, 0.4);
  globe(XC + 0.47, 8.72);
  box(0.012, 0.6, 0.96, M.map, XC + 0.012, 1.52, 8.72); item('map', XC + 0.02, 8.72, { y: 1.52, box: [0.05, 0.66, 1.02] });   // the world above it
  for (const s of [-1, 1]) {
    box(0.03, 0.04, 1.02, M.mWalnutDark, XC + 0.02, 1.52 + s * 0.32, 8.72); box(0.03, 0.68, 0.04, M.mWalnutDark, XC + 0.02, 1.52, 8.72 + s * 0.5);
  }
  curioCabinet(XC, 11.45, 12.65, 1);
  bust(XC + 0.25, pedestal(XC + 0.25, 13.25), 13.25, F_WIN, 1);
  vase(XC + 0.25, pedestal(XC + 0.25, 14.75, 0.95), 14.75, 1, 1.7, M.bronze);
  planChest(XC, 15.35, 16.75, 1);
  pigeonholes(XC, P1 + 1.8, 21.3, 1);
  // under the windows, low cupboards with something on each
  evenWins(2.0, P1 - 0.4, 5, 1.5).forEach(([a, b], i) => {
    const y = lowCupboard(XW, a - 0.02, b + 0.02, -1), uc = (a + b) / 2, xx = XW - 0.16;
    [() => shipModel(xx, y, uc, F_COR), () => {
      vase(xx, y, uc - 0.3, 2, 0.9); vase(xx, y, uc + 0.3, 2, 0.9);
    }, () => smallGlobe(xx, y, uc), () => {
      candlestick(xx, y, uc - 0.45); candlestick(xx, y, uc + 0.45); vase(xx, y, uc, 1, 1, M.mPorcelain);
    }, () => bust(xx, y, uc, F_COR, 0.75)][i]();
  });
  for (const u of [3.4, 6.95, 10.5]) {        // chairs in pairs, with a little table and a lamp between
    armchair(0.15, u - 0.45, F_COR, M.mTuft); armchair(0.15, u + 0.45, F_COR, M.mTuft);
    table(0.32, u, 0.38, 0.3, 0.55, M.mWalnut); lampSmall(0.32, 0.55, u, 0.35); dome(-0.6, u, 0.7);
  }
  for (const u of [5.18, 8.72, 11.72]) armchair(0.15, u, F_COR, M.mTuft);          // and one by itself between
  {
    const u = 14.3; table(-1.15, u, 0.9, 2.2, 0.78, M.mWalnut);
    box(1.25, 0.004, 0.78, M.map, -1.15, 0.782, u).rotation.y = Math.PI / 2 + 0.03;
    item('map', -1.15, u, { y: 0.79, box: [0.8, 0.06, 1.3] });
    for (const [x, uu, f] of [[-1.15, u - 1.35, F_BACK], [-1.15, u + 1.35, F_FWD], [-1.85, u - 0.5, F_WIN], [-1.85, u + 0.5, F_WIN], [-0.45, u - 0.5, F_COR],
      [-0.45, u + 0.5, F_COR]]) chair(x, uu, f);
    pendant(-1.1, u - 0.6, 1.7, 0.8); pendant(-1.1, u + 0.6, 1.7, 0.8); }
  for (const u of [17.75, 19.15, 20.55]) {
    table(0.95, u, 0.6, 1.1, 0.75, M.mWalnut); lampSmall(1.1, 0.75, u - 0.35, 0.45); chair(0.3, u, F_WIN);
    box(0.18, 0.005, 0.25, M.mLinen, 0.9, 0.753, u + 0.1);
  }
  writingDesk();                                             // the typewriter, under the window across from them
  for (const u of [18.3, 20.3]) dome(-0.4, u, 0.7);
}
