// Carriage: the back of the train: fitness (car 14), the spa (15) and the luxury suites (16–18).
import * as THREE from '../vendor/three.module.js';
import { XW, XC, WT, H, LEN, XK, vaultY, F_FWD, F_BACK, F_WIN, F_COR } from './train-measure.js';
import { M } from './train-materials.js';
import { c, startCar, SPH, put, mesh, box, rbox, cyl, pb, prb, pc, place, solid, uvScale, item, seatAt } from './train-blocks.js';
import { floor, runZ, sideWall, longWall, crossWall, dome, plateZ, picture, vestWins, shell, corridorCar, evenWins } from './train-shell.js';
import { armchair, sofa, chair, table, lampSmall, floorLamp, bed, nightstand, basinUnit, toilet, showerBox } from './train-furniture.js';

// ---- 14: the fitness car: rowers, bikes, treadmills, weights, mats; changing rooms and showers ----
export function fitnessCar(status) {
  status('oiling the rowing machines');
  startCar(14, 'well');
  const P1 = 15.3;
  const { uA, uB } = shell({ vdF: [-0.95, 0.0], vdR: [XC + 0.06, XK - 0.06] });
  floor(M.rubber, uA, P1); floor(c.st.corr, P1, uB, XC, XK); floor(M.lino, P1, uB, XK, XW);
  sideWall(1, 0, LEN, [...vestWins(), ...evenWins(1.8, P1 - 0.2, 5, 1.6).map(([a, b]) => ({ u0: a, u1: b })), { u0: 16.2, u1: 17.4 }]);
  sideWall(-1, 0, LEN,
    [...vestWins(), ...evenWins(1.8, 9.5, 3, 1.4).map(([a, b]) => ({ u0: a, u1: b })),
      ...evenWins(P1 + 0.2, 21.3, 2, 1.0).map(([a, b]) => ({ u0: a, u1: b }))]);
  crossWall(P1, XC, XW, [XC + 0.06, XK - 0.06]);
  longWall(XK, P1, uB, [{ u0: 15.6, u1: 16.4 }, { u0: 18.8, u1: 19.6 }]);
  crossWall(18.5, XK + WT / 2, XW);
  plateZ('Changing', XK - WT / 2 - 0.005, 1.6, 16.65, -1); plateZ('Showers', XK - WT / 2 - 0.005, 1.6, 19.85, -1);
  for (const u of [2.9, 5.2]) {           // rowers
    const p = new THREE.Group(); pb(p, 0.12, 0.08, 2.1, M.steel, 0, 0.2, 0); pc(p, 0.2, 0.2, 0.12, M.rubber, 0, 0.4, 0.9, 24).rotation.z = Math.PI / 2;
    prb(p, 0.3, 0.06, 0.3, 0.02, M.rubber, 0, 0.3, -0.2); for (const s of [-1, 1]) pb(p, 0.16, 0.02, 0.26, M.rubber, s * 0.14, 0.3, 0.55).rotation.x = -0.6;
    pb(p, 0.06, 0.24, 0.06, M.steel, 0, 0.12, -0.95); pb(p, 0.06, 0.32, 0.06, M.steel, 0, 0.16, 0.95);
    place(p, -1.6, u, F_FWD); solid(-1.8, u - 1.1, -1.4, u + 1.1);
    seatAt('rower', -1.6, u + 0.2, F_FWD,
      { eyeY: 0.98, back: 0, pitch: -0.12, box: [0.45, 0.8, 2.2], near: [-1.6, 0.4, u], stand: [-0.95, u + 0.2], keep: true });
  }
  for (const u of [7.2, 8.1, 9.0]) {      // bikes
    const p = new THREE.Group(); pb(p, 0.5, 0.06, 0.9, M.steel, 0, 0.03, 0); pc(p, 0.24, 0.24, 0.06, M.steel, 0, 0.35, 0.28, 24).rotation.z = Math.PI / 2;
    pb(p, 0.06, 0.75, 0.06, M.rubber, 0, 0.42, -0.15).rotation.x = -0.25; prb(p, 0.2, 0.06, 0.28, 0.02, M.rubber, 0, 0.83, -0.25);
    pb(p, 0.05, 0.9, 0.05, M.steel, 0, 0.5, 0.25).rotation.x = 0.25; pb(p, 0.5, 0.04, 0.05, M.rubber, 0, 1.0, 0.36);
    pb(p, 0.2, 0.12, 0.03, M.screen, 0, 1.05, 0.4).rotation.x = -0.6;
    place(p, -1.55, u, F_WIN); solid(-2.05, u - 0.28, -1.05, u + 0.28);
    seatAt('bike', -1.8, u, F_WIN, { eyeY: 1.55, back: 0, pitch: -0.25, box: [1.0, 1.1, 0.5], near: [-1.55, 0.55, u], stand: [-0.85, u], keep: true });
  }
  { const u0 = 10.2, u1 = 14.6;            // the weights rack
    for (const uu of [u0, u1]) box(0.5, 1.2, 0.05, M.steel, -1.95, 0.6, uu);
    for (const y of [0.35, 0.8]) box(0.5, 0.04, u1 - u0, M.steel, -1.95, y, (u0 + u1) / 2);
    for (let i = 0; i < 9; i++) for (const y of [0.42, 0.87]) {
      const u = u0 + 0.3 + i * 0.47, r = 0.05 + (i % 3) * 0.015; const b = cyl(0.015, 0.015, 0.36, M.steel, -1.95, y + r, u, 8);
      b.rotation.z = Math.PI / 2;
      for (const s of [-1, 1]) { const w = cyl(r, r, 0.07, M.rubber, -1.95 + s * 0.15, y + r, u, 14); w.rotation.z = Math.PI / 2; }
    }
    solid(-2.25, u0, -1.68, u1); rbox(0.5, 0.45, 1.3, 0.04, M.rubber, -1.0, 0.25, 12.4); solid(-1.25, 11.75, -0.75, 13.05);
    item('weights', -1.95, (u0 + u1) / 2, { y: 0.6, box: [0.55, 1.2, u1 - u0] });
    seatAt('weightBench', -1.0, 12.4, F_COR, { eyeY: 1.12, back: 0, box: [0.5, 0.6, 1.3], stand: [-0.35, 12.4], keep: true }); }
  {
    const mats = [M.matA, M.matB];
    for (let i = 0; i < 5; i++) { const m = box(0.62, 0.008, 1.75, mats[i % 2], 0.25 + (i % 2) * 0.0, 0.004, 2.6 + i * 1.6); m.castShadow = false;
      seatAt('mat', 0.25, 2.6 + i * 1.6 + 0.6, F_FWD,
        { eyeY: 0.3, back: 0, pitch: 1.2, box: [0.62, 0.3, 1.75], near: [0.25, 0.15, 2.6 + i * 1.6], stand: [0.25, 2.6 + i * 1.6 - 0.2], lie: true });
    }
    for (let i = 0; i < 4; i++) cyl(0.08, 0.08, 0.62, mats[i % 2], 0.8, 0.08, 10.1 + i * 0.18, 16).rotation.z = Math.PI / 2; }
  for (const u of [12.1, 13.9]) {          // treadmills
    const p = new THREE.Group(); pb(p, 0.75, 0.2, 1.9, M.rubber, 0, 0.1, 0); pb(p, 0.55, 0.01, 1.7, M.lino, 0, 0.205, 0);
    for (const s of [-1, 1]) pb(p, 0.05, 1.15, 0.06, M.steel, s * 0.34, 0.75, 0.85).rotation.x = 0.12;
    pb(p, 0.7, 0.3, 0.12, M.rubber, 0, 1.3, 0.92).rotation.x = -0.5; pb(p, 0.4, 0.18, 0.02, M.screen, 0, 1.33, 0.85).rotation.x = -0.5;
    place(p, 0.85, u, F_FWD); solid(0.47, u - 0.95, 1.23, u + 0.95);
    seatAt('treadmill', 0.85, u + 0.15, F_FWD,
      { eyeY: 1.84, back: 0, pitch: -0.08, box: [0.75, 1.3, 1.9], near: [0.85, 0.6, u], stand: [0.15, u], keep: true });
  }
  for (const u of [3.5, 7.5, 11.5]) dome(-0.5, u, 1.0); for (const u of [5.5, 13.5]) dome(0.6, u, 0.8);
  // changing: lockers along the window wall, a bench; showers: two cubicles
  {
    for (let i = 0; i < 6; i++) {
      const u = 15.65 + i * 0.44; rbox(0.48, 1.9, 0.42, 0.01, M.oak, XW - 0.25, 0.95, u);
      item('locker', XW - 0.25, u, { y: 0.95, box: [0.48, 1.9, 0.42], n: i + 1 });
      for (let j = 0; j < 3; j++) box(0.01, 0.015, 0.22, M.rubber, XW - 0.5, 1.6 + j * 0.05, u);
      mesh(SPH(0.018, 8), M.mBrass, XW - 0.505, 1.2, u + 0.13);
    }
    solid(XW - 0.5, 15.42, XW, 18.1); box(0.4, 0.45, 1.6, M.oak, -0.4, 0.225, 17.0); solid(-0.6, 16.2, -0.2, 17.8);
    for (const u of [16.6, 17.4]) seatAt('bench', -0.4, u, F_WIN, { eyeY: 1.12, back: 0, box: [0.4, 1.0, 0.8] });
    for (const [a, b] of [[18.6, 19.95], [20.05, 21.4]]) showerBox(0.15, a, XW, b, M.tileGreen);
    dome(-0.3, 16.9, 0.8); dome(-0.6, 20.1, 0.8); }
}

// ---- 15: the spa: reception, two treatment rooms, a sauna, a steam room, a relaxation room ----
export function spaCar(status) {
  status('warming the sauna');
  startCar(15, 'well');
  corridorCar({ corrWin: evenWins(2, 21, 7, 1.0) }, [
    { u0: 1.5, u1: 4.5, door: [1.75, 2.55], name: 'Reception', win: [[2.6, 3.9]], fill: () => {
      const p = new THREE.Group(); prb(p, 1.5, 1.0, 0.5, 0.02, M.oak, 0, 0.5, 0);
      prb(p, 1.6, 0.04, 0.6, 0.01, M.mMarble, 0, 1.02, -0.02); place(p, 0.25, 3.4, F_COR); solid(-0.05, 2.6, 0.55, 4.2);
      item('reception', 0.1, 3.4, { y: 1.05, box: [0.5, 0.15, 1.6] });
      cyl(0.08, 0.06, 0.14, M.white, 0.35, 1.11, 2.9, 16);
      for (let i = 0; i < 5; i++) mesh(SPH(0.035, 8), M.towel, 0.35 + Math.sin(i) * 0.06, 1.3 + i * 0.05, 2.9 + Math.cos(i * 2) * 0.05);
      armchair(-0.75, 3.9, F_WIN, M.velvet); lampSmall(0.0, 1.04, 4.0, 0.35);
    } },
    ...[[4.5, 8.5, 'Treatment 1'], [8.5, 12.5, 'Treatment 2']].map(([u0, u1, n]) => ({ u0, u1, door: [u0 + 0.25, u0 + 1.05],
      name: n, win: [[u0 + 1.5, u0 + 2.9]], light: 0.6, fill: () => {
      const uc = (u0 + u1) / 2 + 0.2, p = new THREE.Group();
      prb(p, 0.72, 0.1, 1.95, 0.04, M.white, 0, 0.72, 0);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pb(p, 0.05, 0.67, 0.05, M.oak, a * 0.3, 0.335, b * 0.85);
      prb(p, 0.7, 0.05, 0.5, 0.02, M.towel, 0, 0.79, 0.55); put(p, new THREE.TorusGeometry(0.09, 0.03, 8, 16), M.white, 0, 0.8, -1.05).rotation.x = Math.PI / 2;
      place(p, -0.1, uc, F_FWD); solid(-0.46, uc - 1.0, 0.26, uc + 1.0);
      seatAt('massage', -0.1, uc + 0.9, F_FWD,
        { eyeY: 0.98, back: 0, pitch: -1.35, box: [0.72, 0.9, 1.95], near: [-0.1, 0.45, uc], stand: [0.62, uc + 0.5], lie: true });
      box(0.4, 0.8, 0.9, M.oak, XW - 0.2, 0.4, u1 - 0.6);
      for (let i = 0; i < 3; i++) {
        cyl(0.025, 0.025, 0.08, M.white, XW - 0.2, 0.85, u1 - 0.9 + i * 0.12, 10); mesh(SPH(0.008, 6), M.ember, XW - 0.2, 0.9, u1 - 0.9 + i * 0.12);
      }
      for (let i = 0; i < 3; i++) rbox(0.34, 0.08, 0.26, 0.03, M.towel, XW - 0.2, 0.84 + i * 0.08, u1 - 0.35);
      solid(XW - 0.4, u1 - 1.05, XW, u1 - 0.15); chair(0.92, u0 + 0.75, F_COR, M.towel);
    } })),
    { u0: 12.5, u1: 15.4, door: [12.75, 13.5], name: 'Sauna', win: [], light: 0.5, floor: M.cedar, fill: () => {
      // cedar on every wall, two benches, the stove with its stones
      for (const [x0, x1] of [[XK + 0.05, XW - 0.01]]) { for (const uu of [12.55, 15.35]) box(x1 - x0, 2.1, 0.02, M.cedar, (x0 + x1) / 2, 1.05, uu); }
      runZ(XW - 0.02, 12.55, 15.35, 0, 2.1, M.cedar, 0.02); runZ(XK + 0.055, 13.6, 15.35, 0, 2.1, M.cedar, 0.02);
      for (const [y, x, w] of [[0.45, 0.65, 1.2], [0.9, 0.95, 0.65]]) {
        box(w, 0.05, 2.7, M.cedar, x, y, 13.95); box(0.05, y, 2.7, M.cedar, x - w / 2 + 0.03, y / 2, 13.95);
      }
      solid(0.05, 12.55, XW, 15.35); box(0.5, 0.55, 0.5, M.steel, -0.8, 0.28, 14.95);
      for (let i = 0; i < 12; i++) mesh(SPH(0.06, 8), M.machine, -0.95 + (i % 4) * 0.1, 0.6, 14.8 + Math.floor(i / 4) * 0.12);
      solid(-1.05, 14.7, -0.55, 15.2); cyl(0.1, 0.12, 0.18, M.cedar, -0.3, 0.09, 14.9, 14);
      item('sauna', -0.8, 14.95, { y: 0.62, box: [0.55, 0.2, 0.55], room: [XK, 12.5, XW, 15.4] });
      for (const u of [13.2, 14.1]) seatAt('sauna', 0.4, u, F_COR, { eyeY: 1.12, back: 0, box: [0.75, 0.55, 0.8], stand: [-0.35, u] });
      for (const u of [13.0, 13.65,
        14.3]) seatAt('sauna', 1.0, u, F_COR, { eyeY: 1.56, back: 0, pitch: -0.3, box: [0.6, 0.45, 0.6], near: [1.0, 0.9, u], stand: [-0.35, u] });
    } },
    { u0: 15.4, u1: 17.6, door: [15.6, 16.35], name: 'Steam room', win: [], light: 0.5, floor: M.tileGreen, fill: () => {
      const tw = (w, h, x, y, u, ry) => {
        const g = uvScale(new THREE.PlaneGeometry(w, h), w / 0.9, h / 0.9); const m = mesh(g, M.tileGreen, x, y, u); m.rotation.y = ry; m.castShadow = false;
      };
      tw(2.1, H, XW - 0.002, H / 2, 16.5, -Math.PI / 2); tw(1.2, H, XK + WT / 2 + 0.003, H / 2, 17.0, Math.PI / 2);
      for (const u of [15.45, 17.55]) {
        const g = uvScale(new THREE.PlaneGeometry(2.55, H), 2.55 / 0.9, H / 0.9);
        const m = mesh(g, M.tileGreen, -0.03, H / 2, u); m.rotation.y = u < 16 ? Math.PI : 0; m.castShadow = false;
      }
      box(0.55, 0.45, 2.0, M.tileGreen, 0.98, 0.225, 16.5); solid(0.7, 15.5, XW, 17.5);
      cyl(0.04, 0.04, 0.03, M.mChrome, XK + WT / 2 + 0.02, 1.2, 17.25, 16).rotation.z = Math.PI / 2;
      item('steam', XK + WT / 2 + 0.03, 17.25, { y: 1.2, box: [0.08, 0.15, 0.15], room: [XK, 15.4, XW, 17.6] });
      for (const u of [16.0, 17.0]) seatAt('steam', 0.98, u, F_COR, { eyeY: 1.1, back: 0, box: [0.55, 0.6, 0.85], stand: [0.2, u] });
    } },
    { u0: 17.6, u1: 21.5, door: [17.8, 18.6], name: 'Relaxation', win: [[18.9, 20.2], [20.4, 21.2]], fill: () => {
      for (const u of [19.0, 19.9, 20.8]) {
        const p = new THREE.Group(); prb(p, 0.6, 0.3, 1.2, 0.04, M.oak, 0, 0.2, 0.25); prb(p, 0.56, 0.1, 1.15, 0.04, M.cushion, 0, 0.4, 0.27);
        const b = prb(p, 0.56, 0.75, 0.1, 0.04, M.cushion, 0, 0.62, -0.42); b.rotation.x = -0.6; prb(p, 0.6, 0.06, 0.35, 0.02, M.towel, 0, 0.47, 0.45);
        place(p, 0.35, u, F_WIN); solid(-0.4, u - 0.3, 1.0, u + 0.3);
        seatAt('lounger', 0.35, u, F_WIN, { eyeY: 0.92, back: 0.32, pitch: 0.12, box: [1.3, 0.8, 0.6], near: [0.35, 0.4, u], stand: [-0.75, u], lie: true });
      }
      cyl(0.2, 0.16, 0.4, M.white, -1.0, 0.2, 21.1, 16);
      for (let i = 0; i < 7; i++) mesh(SPH(0.08, 8), M.leaf, -1.0 + Math.sin(i) * 0.12, 0.5 + (i % 3) * 0.12, 21.1 + Math.cos(i) * 0.12);
      armchair(0.92, 18.12, F_COR, M.cushion);
      floorLamp(1.08, 21.3, 0.4);          // (in the far corner, out of the doorway)
    } },
  ]);
}

// ---- 16–18: the luxury suites. Each suite: a sitting room like yours, an ensuite with a passage beside
// it, and a bedroom. Car 16's first sitting room *is* yours (the compartment), so it is left out here ----
export function suiteCars(status) {
  for (let k = 16; k <= 18; k++) {
    status(`airing the suites in car ${k}`);
    startCar(k, 'suite');
    const mine = k === 16;
    const W = [...vestWins()];               // the window side's windows, collected room by room
    const win = (a, b) => W.push({ u0: Math.min(a, b), u1: Math.max(a, b), curtains: true });
    const sitting = (o, inner, back, label) => {
      // o: the face of the room's outer wall (towards its vestibule), inner: the face of its inner wall;
      // back: +1 if the outer end is at lower u. The furniture is laid out as in yours
      const at = (d) => o + back * d, fromIn = (d) => inner - back * d;
      win(at(0.25), at(1.15)); win(at(1.85), at(3.35));
      armchair(0.74, at(1.62), back > 0 ? F_BACK : F_FWD); armchair(0.74, at(3.58), back > 0 ? F_FWD : F_BACK);
      {
        const tu = at(2.6); rbox(0.56, 0.035, 0.84, 0.012, M.mWalnut, 1.0, 0.7, tu);
        cyl(0.03, 0.05, 0.68, M.mBrass, 1.05, 0.34, tu); box(0.5, 0.002, 0.34, M.mLinen, 1.01, 0.721, tu);
        solid(0.72, tu - 0.42, XW, tu + 0.42); lampSmall(XW - 0.13, 0.72, tu, 0.5);
        item('table', 1.0, tu, { w: 0.56, d: 0.84, h: 0.72, face: 0 });
      }
      sofa(-0.96, at(2.85), 2.3, F_WIN, M.mTuft, M.mHide);
      {
        const a = at(0.02), b = at(1.2); rbox(0.42, 0.72, Math.abs(b - a), 0.015, M.mWalnut, XW - 0.21, 0.36, (a + b) / 2);
        solid(XW - 0.44, Math.min(a, b), XW, Math.max(a, b));
        cyl(0.15, 0.15, 0.01, M.mChrome, XW - 0.22, 0.755, (a + b) / 2, 32);
        cyl(0.05, 0.06, 0.2, M.amber, XW - 0.25, 0.86, (a + b) / 2, 16);
        item('decanter', XW - 0.24, (a + b) / 2, { y: 0.86, box: [0.36, 0.3, 0.5] }); }
      // a writing desk and lamp in the inner corner, by the corridor wall (where yours has its shower)
      {
        const du = fromIn(0.45); table(-0.85, du, 0.85, 0.6, 0.76, M.mWalnut, false, F_WIN);
        lampSmall(-1.1, 0.76, du + back * 0.1, 0.4); chair(-0.85, fromIn(1.05), back > 0 ? F_BACK : F_FWD);
        box(0.25, 0.005, 0.3, M.mLinen, -0.75, 0.763, du); item('desk', -0.75, du, { y: 0.79, box: [0.5, 0.06, 0.7] });
      }
      {
        const vu = fromIn(0.36); rbox(0.5, 0.8, 0.72, 0.015, M.mWalnut, XW - 0.25, 0.4, vu);
        rbox(0.54, 0.04, 0.74, 0.01, M.mMarble, XW - 0.26, 0.82, vu);
        cyl(0.17, 0.13, 0.12, M.mPorcelain, XW - 0.27, 0.86, vu, 32); solid(XW - 0.52, vu - 0.36, XW, vu + 0.36);
        item('basin', XW - 0.27, vu, { face: F_COR, w: 0.5 }); picture(XW - 0.005, 1.45, vu, F_COR, 0.36, 0.3);
      }
      picture(0.15, 1.45, o + back * 0.005, back > 0 ? F_BACK : F_FWD, 0.6, 0.45);
      for (const yy of [1.98, 2.06]) {
        const r = cyl(0.008, 0.008, 3.2, M.mBrass, XW - 0.32, yy, at(3.0), 10); r.rotation.x = Math.PI / 2; r.castShadow = false;
      }
      dome(0, at(2.2), 1.0); dome(0, at(4.2), 0.8);
      // the walls round it
      crossWall(inner + back * WT / 2, XK + WT / 2, XW, Object.assign([-0.2, 0.55], { leaf: true }));
      if (label) plateZ(label, XK - WT / 2 - 0.005, 1.6, at(0.55) - back * 0.25, -1);
    };
    const ensuite = (u0, u1, back) => {      // the ensuite on the corridor side, the passage beside it by the window
      longWall(-0.24, u0, u1, [back > 0 ? { u0: u0 + 0.03, u1: u0 + 0.66 } : { u0: u1 - 0.66, u1: u1 - 0.03 }]);
      crossWall(back > 0 ? u1 : u0, XK + WT / 2, -0.2);
      const sa = back > 0 ? u1 - 0.95 : u0 + 0.05, sb = sa + 0.9;
      showerBox(XK + WT / 2, sa, -0.28, sb, M.mTile, back > 0 ? 'u0' : 'u1');
      toilet(-1.05, back > 0 ? u0 + 0.35 : u1 - 0.35, back > 0 ? F_BACK : F_FWD);
      basinUnit(0.04, (u0 + u1) / 2 + back * 0.3, F_WIN, 0.42);
      floor(M.mMarble, u0, u1, XK, -0.24, [1.2, 1.2]); floor(c.st.floor, u0, u1, -0.24, XW);
      dome(-0.8, (u0 + u1) / 2, 0.6); dome(0.5, (u0 + u1) / 2, 0.5);
    };
    const bedroom = (u0, u1) => {
      const uc = (u0 + u1) / 2;
      floor(c.st.floor, u0, u1, XK, XW);
      win(uc - 0.75, uc + 0.75);
      bed(-0.3, uc, F_WIN, 1.55, 2.0);
      nightstand(-1.08, uc - 1.0); nightstand(-1.08, uc + 1.0);
      picture(XK + WT / 2 + 0.006, 1.6, uc, F_WIN, 0.7, 0.45);
      dome(0.2, uc, 0.9);
    };
    const { uA, uB } = shell({ vdR: [XC + 0.06, XK - 0.06], vestRU: 21.58 });
    floor(c.st.corr, uA, uB, XC, XK);
    const corrWin = mine ? evenWins(7, 21, 5, 1.0) : evenWins(2, 21, 7, 1.0);
    sideWall(-1, 0, LEN, [...vestWins(), ...corrWin.map(([a, b]) => ({ u0: a, u1: b }))]);
    // the corridor wall: the doors of the two sitting rooms (yours already has its own wall and door)
    const doorA = { u0: 2.13, u1: 2.93 }, doorB = { u0: 21.54 - 0.04 - 1.35, u1: 21.54 - 0.04 - 0.55 };
    if (mine) { longWall(XK, 6.86, uB, [doorB]); runZ(XK, uA, 6.86, H, vaultY(XK) + 0.01, c.st.wall);
      plateZ(`Suite ${k}A`, XK - WT / 2 - 0.005, 1.6, doorA.u0 - 0.22, -1); }
    else { longWall(XK, uA, uB, [doorA, doorB]); }
    if (!mine) { floor(c.st.floor, uA, 6.82, XK, XW); sitting(uA, 6.78, 1, `Suite ${k}A`); }
    ensuite(6.86, 8.46, 1);
    bedroom(8.46, 11.5); crossWall(11.5, XK + WT / 2, XW, null); bedroom(11.5, 14.54);
    ensuite(14.54, 16.18, -1);
    floor(c.st.floor, 16.18, uB, XK, XW); sitting(uB, 16.22, -1, `Suite ${k}B`);
    if (mine) { sideWall(1, 0, 1.5, W); sideWall(1, 6.86, LEN, W); } else sideWall(1, 0, LEN, W);
    for (let u = uA + 1.25; u < uB - 0.5; u += 2.5) dome((XC + XK) / 2, u, 0.7);
  }
}
