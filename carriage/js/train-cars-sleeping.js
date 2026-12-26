// Carriage: the front of the train: power and luggage (car 2), the crew (3) and the sleepers (4–8).
import * as THREE from '../vendor/three.module.js';
import { XW, WT, XK, F_FWD, F_BACK, F_WIN, F_COR } from './train-measure.js';
import { rng } from './train-paint.js';
import { M } from './train-materials.js';
import { c, startCar, SPH, mesh, box, rbox, cyl, solid, item, seatAt } from './train-blocks.js';
import { plateZ, picture, corridorCar, evenWins } from './train-shell.js';
import { sofa, table, basinUnit, toilet, showerBox } from './train-furniture.js';

// ---- 2: power and luggage. A walkway down the corridor side from the front wall (no way into the locomotive) ----
export function luggageCar(status) {
  status('loading the luggage car');
  startCar(2, 'staff');
  corridorCar({ vestF: false, front: 'blank', corrWin: evenWins(1, 21, 7, 0.7) }, [
    { u0: 0, u1: 7.6, door: [6.5, 7.3], name: 'Generators', win: [], noWall: true, fill: () => {
      for (const [uc, n] of [[2.2, 'Generator 1'], [5.0, 'Generator 2']]) {
        rbox(1.6, 1.45, 2.1, 0.03, M.machine, 0.0, 0.8, uc); box(1.7, 0.08, 2.3, M.steel, 0.0, 0.04, uc);
        for (let i = 0; i < 4; i++) cyl(0.13, 0.13, 0.25, M.steel, -0.35 + (i % 2) * 0.7, 1.62, uc - 0.6 + Math.floor(i / 2) * 1.2);
        const ex = cyl(0.08, 0.08, 0.6, M.rubber, 0.6, 1.9, uc); ex.rotation.x = Math.PI / 2;
        box(0.06, 0.5, 0.7, M.rubber, -0.83, 1.1, uc);
        for (let i = 0; i < 4; i++) mesh(SPH(0.015, 8), i % 2 ? M.ledG : M.ledR, -0.865, 1.2 - i * 0.08, uc - 0.2 + i * 0.1);
        plateZ(n, -0.87, 1.45, uc, -1); solid(-0.85, uc - 1.15, 0.85, uc + 1.15); item('generator', -0.87, uc, { name: n, y: 1.1, box: [0.1, 0.6, 0.8] });
      }
      for (let u = 0.7; u < 7.2; u += 1.0) box(0.04, 0.5, 0.6, M.rubber, XW - 0.02, 1.4, u);       // louvres for the air
    } },
    { u0: 7.6, u1: 11.0, door: [7.9, 8.7], name: 'Tanks', win: [], fill: () => {
      for (const [uc, n] of [[9.0, 'WATER'], [10.2, 'FUEL']]) {
        cyl(0.5, 0.5, 1.85, M.steel, 0.35, 0.95, uc, 32); for (const y of [0.3, 1.0, 1.7]) cyl(0.51, 0.51, 0.05, M.machine, 0.35, y, uc, 32);
        plateZ(n, -0.16, 1.3, uc, -1); solid(-0.15, uc - 0.5, 0.85, uc + 0.5); item('tank', 0.35, uc, { name: n, y: 0.95, box: [1.0, 1.85, 1.0] });
      }
      for (let i = 0; i < 3; i++) { const p = cyl(0.04, 0.04, 3.2, M.machine, -1.2, 1.9 - i * 0.12, 9.3); p.rotation.x = Math.PI / 2; }
    } },
    { u0: 11.0, u1: 21.5, door: [11.3, 12.1], name: 'Luggage hold', win: [[14.6, 16.6]], curtains: false, fill: () => {
      const r = rng(31), cases = [M.mHide, M.cushion, M.mTuft, M.blanket, M.velvet];
      const rack = (x0, x1, u0, u1) => {
        for (const y of [0.05, 0.7, 1.35]) box(x1 - x0, 0.03, u1 - u0, M.steel, (x0 + x1) / 2, y, (u0 + u1) / 2);
        for (const xx of [x0, x1]) for (const uu of [u0, u1]) box(0.04, 1.9, 0.04, M.steel, xx, 0.95, uu);
        for (const y of [0.07, 0.72, 1.37]) for (let u = u0 + 0.1; u < u1 - 0.5;) {
          const l = 0.45 + r() * 0.35, hh = 0.2 + r() * 0.28;
          rbox(x1 - x0 - 0.1, hh, l, 0.03, cases[Math.floor(r() * cases.length)], (x0 + x1) / 2, y + hh / 2 + 0.01, u + l / 2);
          u += l + 0.05;
        }
        solid(x0, u0, x1, u1); item('luggage', (x0 + x1) / 2, (u0 + u1) / 2, { y: 0.95, box: [x1 - x0, 1.9, u1 - u0] });
      };
      rack(-1.26, -0.66, 12.6, 21.2); rack(0.7, 1.26, 11.3, 14.2); rack(0.7, 1.26, 17.0, 21.2);
      // the wide loading door: its frame, its two leaves
      for (const uu of [14.4, 16.8]) box(0.06, 2.0, 0.06, M.steel, XW - 0.03, 1.0, uu); box(0.06, 0.08, 2.5, M.steel, XW - 0.03, 2.0, 15.6);
      box(0.02, 0.8, 2.3, M.machine, XW - 0.02, 0.42, 15.6); cyl(0.015, 0.015, 2.2, M.steel, XW - 0.07, 1.0, 15.6).rotation.x = Math.PI / 2;
      plateZ('Loading door', XW - 0.03, 1.94, 15.6, -1); item('loadingDoor', XW - 0.06, 15.6, { y: 1.0, box: [0.1, 1.9, 2.3] });
    } },
  ]);
}

// ---- 3: crew car: eight two-berth cabins, a mess and a laundry ----
export function crewCar(status) {
  status('making up the crew bunks');
  startCar(3, 'staff');
  const rooms = [];
  for (let i = 0; i < 8; i++) {
    const u0 = 1.5 + i * 2.0, u1 = u0 + 2.0;
    rooms.push({ u0, u1, door: [u1 - 0.9, u1 - 0.2], name: `Crew ${i + 1}`, win: [[u0 + 0.5, u0 + 1.3]], floor: M.carpetBlue, fill: () => {
      const bu = u0 + 0.45;
      for (const y of [0.25, 1.25]) {
        box(1.95, 0.06, 0.8, M.oak, -0.28, y, bu); rbox(1.9, 0.14, 0.74, 0.04, M.mLinen, -0.28, y + 0.1, bu);
        rbox(1.4, 0.04, 0.76, 0.02, M.blanket, 0.0, y + 0.18, bu); rbox(0.4, 0.1, 0.55, 0.04, M.mLinen, -1.05, y + 0.22, bu);
      }
      box(0.04, 1.4, 0.8, M.oak, 0.71, 1.0, bu); for (let j = 0; j < 4; j++) box(0.04, 0.03, 0.04, M.steel, 0.74, 0.55 + j * 0.3, bu + 0.42);
      rbox(0.5, 1.9, 0.5, 0.01, M.oak, 1.03, 0.95, u1 - 0.32); item('wardrobe', 1.03, u1 - 0.32, { y: 0.95, box: [0.5, 1.9, 0.5] });
      seatAt('bunk', -0.1, bu + 0.25, F_BACK, { eyeY: 1.0, back: 0, pitch: -0.1, box: [1.9, 0.5, 0.8], near: [-0.28, 0.35, bu], stand: [-0.1, bu + 0.85] });
      solid(XK, u0, 0.73, u0 + 0.86); solid(0.78, u1 - 0.57, XW, u1);
    } });
  }
  rooms.push({ u0: 17.5, u1: 20.0, door: [17.7, 18.5], name: 'Crew mess', win: [[18.0, 19.6]], floor: M.lino, fill: () => {
    table(0.25, 18.9, 1.0, 1.6, 0.74, M.oak);
    for (const x of [-0.5, 1.0]) { box(0.36, 0.45, 1.5, M.oak, x, 0.225, 18.9); solid(x - 0.18, 18.15, x + 0.18, 19.65);
      for (const u of [18.5, 19.3]) seatAt('bench', x, u, x < 0 ? F_WIN : F_COR, { eyeY: 1.12, back: 0, box: [0.4, 1.0, 0.7], stand: [x < 0 ? -1.0 : 1.0, u] });
    }
    cyl(0.17, 0.17, 0.05, M.oak, 0.25, 0.43, 17.8, 20);
    for (const [x, u] of [[-0.11, -0.11], [0.11, -0.11], [-0.11, 0.11], [0.11, 0.11]]) box(0.03, 0.42, 0.03, M.oak, 0.25 + x, 0.21, 17.8 + u);
    seatAt('bench', 0.25, 17.8, F_BACK, { eyeY: 1.12, back: 0, box: [0.4, 1.0, 0.4], stand: [0.75, 17.8] });
    box(0.5, 0.9, 1.0, M.steel, -1.0, 0.45, 19.4); cyl(0.1, 0.1, 0.3, M.steel, -1.0, 1.05, 19.3); item('kettle', -1.0, 19.3, { y: 1.05, box: [0.3, 0.4, 0.3] });
  } });
  rooms.push({ u0: 20.0, u1: 21.5, door: [20.25, 21.0], name: 'Laundry', win: [], floor: M.lino, fill: () => {
    for (const u of [20.4, 21.05]) {
      box(0.6, 0.85, 0.6, M.white, 0.95, 0.425, u); item('washer', 0.95, u, { y: 0.45, box: [0.62, 0.9, 0.6] });
      const d = mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 24), M.mChrome, 0.64, 0.45, u); d.rotation.y = Math.PI / 2;
      const gl = mesh(new THREE.CircleGeometry(0.17, 24), M.rubber, 0.645, 0.45, u); gl.rotation.y = -Math.PI / 2;
    }
    solid(0.65, 20.1, XW, 21.4);
    for (const y of [1.2, 1.6]) box(0.4, 0.03, 1.2, M.oak, 1.08, y, 20.7);
    for (let i = 0; i < 5; i++) rbox(0.34, 0.1, 0.2, 0.03, M.towel, 1.08, 1.27, 20.25 + i * 0.22);
    item('towels', 1.08, 20.7, { y: 1.4, box: [0.4, 0.5, 1.2] });
  } });
  corridorCar({ corrWin: evenWins(2, 21, 7, 0.8) }, rooms);
}

// ---- 4–8: the sleepers: seven cabins, then a shower and a WC (cars 4 and 8) or an eighth cabin (5, 6 and 7) ----
export function sleeperCars(status) {
  for (let k = 4; k <= 8; k++) {
    status(`turning down sleeper car ${k - 3}`);
    startCar(k, 'sleeper');
    const rooms = [], wash = k === 4 || k === 8, n = wash ? 7 : 8;
    for (let i = 0; i < n; i++) {
      const u0 = 1.5 + i * 2.5, u1 = u0 + 2.5;
      rooms.push({ u0, u1, door: [u1 - 0.95, u1 - 0.2], name: `Cabin ${k}-${i + 1}`, win: [[u0 + 0.35, u0 + 1.55]], fill: () => {
        // the sofa (the lower berth) across the cabin, against the front wall; the upper berth folded up above it
        sofa(-0.33, u0 + 0.46, 1.9, F_BACK, M.velvet, M.mHide);
        rbox(1.9, 0.5, 0.07, 0.02, c.st.wall, -0.33, 1.72, u0 + 0.1); for (const x of [-1.1, 0.45]) box(0.06, 0.03, 0.05, M.mBrass, x, 1.48, u0 + 0.12);
        // a fold-down table by the window, the washbasin in the far corner, a reading light, a coat hook
        table(1.05, u0 + 1.25, 0.42, 0.55, 0.7, c.st.wall);
        basinUnit(1.0, u1 - 0.3, F_COR, 0.5);
        mesh(SPH(0.03, 10), M.mBrass, XK + WT / 2 + 0.03, 1.7, u1 - 1.2);
        picture(XK + WT / 2 + 0.006, 1.45, u0 + 0.85, F_WIN, 0.36, 0.28);
      } });
    }
    if (wash) rooms.push({ u0: 19.0, u1: 20.25, door: [19.5, 20.1], name: 'Shower', win: [], light: 0.8, floor: M.lino, fill: () => showerBox(-0.2, 19.05, XW, 20.2) });
    if (wash) rooms.push({ u0: 20.25, u1: 21.5, door: [20.28, 20.86], plateU: 21.1, name: 'WC', win: [], light: 0.8, floor: M.lino, fill: () => {
      toilet(0.95, 21.15, F_FWD); basinUnit(1.05, 20.6, F_COR, 0.45);
    } });
    corridorCar({ corrWin: evenWins(1.5, 1.5 + n * 2.5, n, 1.0) }, rooms);
    if (k === 6 || k === 8) {        // the attendant's fold-down seat, at the end of the corridor
      rbox(0.36, 0.05, 0.42, 0.02, M.mHide, -2.05, 0.44, 17.2); rbox(0.03, 0.36, 0.42, 0.01, M.mHide, -2.225, 0.68, 17.2);
      for (const s of [-1, 1]) box(0.3, 0.025, 0.02, M.mBrass, -2.07, 0.405, 17.2 + s * 0.17);
      seatAt('bench', -2.02, 17.2, F_WIN, { eyeY: 1.12, back: 0, box: [0.4, 0.6, 0.45], stand: [-1.72, 17.2] });
    }
  }
}
