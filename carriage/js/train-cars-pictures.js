// Carriage: the picture car (18A), coupled on between the last suites and the observatory after everything had been
// numbered. A corridor down one side, and off it, front to back: a little gallery, where the camera's kept and your prints
// can hang; the cinema (cinema.js runs it); the projection booth; and the darkroom (darkroom.js).
// In the code it's car 18.5: see train-measure.js.
// What's noted on the car for those files: c.frames (the gallery's), c.screen, c.poster, c.house (the cinema's own lights),
// c.booth, c.safe (the darkroom's), and c.rooms, the two rooms that make their own light: no other lamp reaches into them (train.js).
import * as THREE from '../vendor/three.module.js';
import { XW, XK, WT, PICTURES, DARKROOM, vaultY, F_FWD, F_BACK, F_WIN, F_COR } from './train-measure.js';
import { M } from './train-materials.js';
import { c, startCar, mesh, box, rbox, cyl, pb, prb, pc, put, place, solid, foot, item, seatAt, fix, SPH } from './train-blocks.js';
import { corridorCar, evenWins, plateX, plateZ, dome } from './train-shell.js';
import { plush } from './pictures-paint.js';

export const HALL = [3.95, 13.3];                                 // the cinema, from its screen to its back wall
export const SCREEN = { x: -0.02, y: 1.26, w: 2.28, h: 2.28 * 9 / 16, u: HALL[0] + 0.13 };
export const BENCH = { x: 0.98, y: 0.86, trays: [18.86, 19.5, 20.14], sink: 20.86, enlarger: 17.3, box: 17.98, line: { x: -0.18, y: 1.8, u0: 17.6, u1: 21.1 } };
const S = (o) => new THREE.MeshStandardMaterial(o);

function materials() {
  Object.assign(M, {
    plush: plush(), redPaint: S({ color: 0x4a100e, roughness: 0.85 }), black: S({ color: 0x0b0a0a, roughness: 0.95 }), enamel: S({ color: 0xe6e2d6, roughness: 0.28 }), enamelIn: S({ color: 0xcfcabb, roughness: 0.3 }),
    zinc: S({ color: 0x8d9296, metalness: 0.7, roughness: 0.42 }), hammer: S({ color: 0x3c4a48, metalness: 0.5, roughness: 0.55 }), leather: S({ color: 0x171412, roughness: 0.7 }), brownGlass: S({ color: 0x2c1405, roughness: 0.12 }),
    bath: new THREE.MeshPhysicalMaterial({ color: 0x9aa09c, roughness: 0.04, transparent: true, opacity: 0.32, depthWrite: false }),
  });
  M.redLamp = M.redLamp || new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.22, 0.08) });
}
const keep = (o) => { o.userData.keep = true; return o; };

// a brass frame on a wall with nothing in it yet: gives back the card inside, for a picture to be put on
function frame(x, y, u, face, w, h, wide = 0.03) {
  const p = new THREE.Group(); prb(p, w + wide * 2, h + wide * 2, 0.018, 0.005, M.mWalnutDark, 0, 0, 0.009);
  const card = keep(put(p, new THREE.PlaneGeometry(w, h), S({ color: 0x2a251e, roughness: 0.9 }), 0, 0, 0.0195)); card.castShadow = false;
  for (const [a, b, q, r] of [[w + wide * 2, 0.012, 0, h / 2 + 0.004], [w + wide * 2, 0.012, 0, -h / 2 - 0.004], [0.012, h, -w / 2 - 0.004, 0], [0.012, h, w / 2 + 0.004, 0]]) pb(p, a, b, 0.012, M.mBrass, q, r, 0.022);
  place(p, x, u, face, y); return card;
}
// a tip-up seat in worn red plush
function tipUp(x, u, n, row) {
  const p = new THREE.Group();
  prb(p, 0.5, 0.11, 0.44, 0.045, M.plush, 0, 0.43, 0.05); const b = prb(p, 0.5, 0.48, 0.1, 0.045, M.plush, 0, 0.69, -0.193); b.rotation.x = -0.14;   // (low, to see over)
  pb(p, 0.5, 0.36, 0.03, M.mWalnutDark, 0, 0.6, -0.258).rotation.x = -0.14; pb(p, 0.46, 0.035, 0.4, M.black, 0, 0.365, 0.05);
  for (const s of n === 2 ? [-1, 1] : [1]) {
    pb(p, 0.05, 0.6, 0.36, M.mWalnutDark, s * 0.285, 0.33, -0.02); prb(p, 0.07, 0.04, 0.4, 0.015, M.mWalnut, s * 0.285, 0.645, 0);
    pb(p, 0.09, 0.03, 0.42, M.mBrass, s * 0.285, 0.015, 0);
  }
  pc(p, 0.018, 0.018, 0.006, M.mBrass, 0, 0.845, -0.274, 16).rotation.x = Math.PI / 2;
  place(p, x, u, F_FWD); foot(x, u, 0.56, 0.52, 0);
  seatAt('picture', x, u, F_FWD, { eyeY: 1.28, back: 0.07, pitch: 0.02, box: [0.52, 1.1, 0.56] }).row = row;
}
// the projector: two spools, a lamp house with a chimney, and a lens at the little window
function projector(x, u) {
  const p = new THREE.Group(), T = M.hammer;
  pc(p, 0.2, 0.26, 0.05, T, 0, 0.025, 0, 24); pc(p, 0.05, 0.07, 1.05, T, 0, 0.55, 0, 16); prb(p, 0.26, 0.05, 0.7, 0.012, T, 0, 1.1, 0.02);
  prb(p, 0.28, 0.4, 0.36, 0.02, T, 0, 1.33, -0.26); pc(p, 0.05, 0.05, 0.3, T, 0, 1.68, -0.28, 16); for (let i = 0; i < 5; i++) pb(p, 0.285, 0.01, 0.2, M.black, 0, 1.24 + i * 0.045, -0.26);
  prb(p, 0.16, 0.3, 0.2, 0.015, T, 0, 1.28, 0.1); pc(p, 0.045, 0.045, 0.2, M.mBrass, 0, 1.35, 0.28, 20).rotation.x = Math.PI / 2; pc(p, 0.036, 0.036, 0.012, M.mShowerGlass, 0, 1.35, 0.385, 20).rotation.x = Math.PI / 2;
  const spools = [[1.86, 0.02], [0.86, 0.1]].map(([y, z]) => {
    pb(p, 0.03, Math.abs(y - 1.35), 0.05, T, 0.02, (y + 1.35) / 2, z);
    const g = keep(new THREE.Group()); g.position.set(0.1, y, z); p.add(g);
    for (const s of [-1, 1]) { const r = put(g, new THREE.RingGeometry(0.05, 0.19, 40), M.zinc, s * 0.022, 0, 0); r.rotation.y = s * Math.PI / 2; for (let i = 0; i < 5; i++) { const b = pb(g, 0.004, 0.18, 0.03, M.zinc, s * 0.023, 0, 0); b.rotation.x = i * Math.PI / 5; } }
    const film = pc(g, 1, 1, 0.036, M.leather, 0, 0, 0, 40); film.rotation.z = Math.PI / 2; film.scale.set(0.12, 1, 0.12); g.userData.film = film; g.rotation.y = 0; return g;
  });
  const glow = keep(put(p, new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0x000000 }), 0.142, 1.42, -0.26)); glow.rotation.y = Math.PI / 2;
  place(p, x, u, F_FWD); foot(x, u, 0.5, 0.7, 0); return { spools, glow };
}
function lamp(x, y, u, face, k, to) {                                 // a shaded bracket on the cinema's walls, that goes down when the picture starts
  const p = new THREE.Group(), g = keep(put(p, new THREE.CylinderGeometry(0.075, 0.1, 0.13, 20, 1, true, -Math.PI / 2, Math.PI), M.shade.clone(), 0, 0.05, 0.02)); g.material.side = THREE.DoubleSide; g.castShadow = false;
  prb(p, 0.05, 0.16, 0.02, 0.006, M.mBrass, 0, 0, 0.01); pc(p, 0.008, 0.008, 0.08, M.mBrass, 0, -0.02, 0.05, 8).rotation.x = Math.PI / 2;
  place(p, x, u, face, y); to.push({ shade: g, e: g.material.emissiveIntensity, fix: fix(x + Math.sin(face) * 0.22, y + 0.05, u + (Math.abs(Math.cos(face)) > 0.5 ? -Math.cos(face) * 0.22 : 0), k) });
}

export function pictureCar(status) {
  status('threading the projector'); materials(); startCar(PICTURES, 'suite'); c.st = { ...c.st, wall: M.walnutLight };
  const B = BENCH, [H0, H1] = HALL, BOOTH = 16.6, door = (a, w = 0.85, more = {}) => Object.assign([a, a + w], more);
  c.frames = []; c.house = []; c.rooms = [];
  const { uB } = corridorCar({ corrWin: [[2.1, 3.5], ...evenWins(5.2, 11.4, 3, 1.25), [13.9, 15.1], [18.2, 19.6]] }, [
    // ---------- the gallery ----------
    { u0: 1.5, u1: H0, door: [2.05, 3.45], noLeaf: true, name: 'Gallery', plateU: 1.86, win: [], light: 2.1, fill() {
      for (let i = 0; i < 6; i++) c.frames.push(frame(XW, i < 3 ? 1.62 : 1.13, 2.0 + (i % 3) * 0.72, F_COR, 0.54, 0.36));
      for (let i = 0; i < 4; i++) c.frames.push(frame(0.35 + (i % 2) * 0.66 - 0.02, i < 2 ? 1.62 : 1.13, H0 - WT / 2 - 0.001, F_FWD, 0.54, 0.36));
      rbox(0.42, 0.09, 1.5, 0.03, M.plush, 1.02, 0.44, 2.72); box(0.36, 0.4, 1.3, M.mWalnutDark, 1.02, 0.2, 2.72); solid(0.8, 1.96, 1.24, 3.48);
      for (const [a, b] of [[1.12, 2.0], [1.12, 2.72], [1.12, 3.44]]) { const s = cyl(0.016, 0.016, 0.3, M.mBrass, XW - 0.1, 1.93, b, 10); s.rotation.x = Math.PI / 2; void a; } fix(0.9, 1.86, 2.72, 1.9);
      seatAt('bench', 1.02, 2.72, F_COR, { box: [1.4, 0.6, 0.45] });
      // where the camera's kept: a small cabinet with its door off
      rbox(0.62, 0.82, 0.34, 0.012, M.mWalnut, -0.86, 0.41, 1.72); rbox(0.66, 0.03, 0.38, 0.01, M.mWalnutDark, -0.86, 0.83, 1.73); solid(-1.18, 1.5, -0.54, 1.92);
      rbox(0.46, 0.05, 0.26, 0.012, M.plush, -0.86, 0.865, 1.73); plateX('Please borrow', -0.86, 0.72, 1.9, 1); item('camera', -0.86, 1.73, { y: 0.98, box: [0.46, 0.26, 0.34] });
      item('filmTin', -0.62, 1.73, { y: 0.9, box: [0.1, 0.14, 0.2] });
    } },
    // ---------- the cinema ----------
    { u0: H0, u1: H1, door: [11.95, 12.85], name: 'Pictures', plateU: 11.72, win: [], noDome: true, floor: M.mCarpet, fill() {
      const u = SCREEN.u, back = [XK + WT / 2, XW];
      box(2.6, 2.3, 0.02, M.black, 0, 1.15, H0 + WT / 2 + 0.01); const { x, y, w, h } = SCREEN;
      c.screen = keep(new THREE.Mesh(new THREE.PlaneGeometry(w, h), S({ color: 0xd8d4ca, roughness: 1 }))); c.screen.position.set(x, y, c.Z(u - 0.03)); c.screen.rotation.y = Math.PI; c.g.add(c.screen); c.screen.receiveShadow = true;
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) cyl(0.03, 0.036, 2.02, M.plush, s * (w / 2 - 0.02 + i * 0.045) + x, 1.04, u + 0.02 + (i % 2) * 0.03, 10);
      for (let i = 0; i < 27; i++) cyl(0.05, 0.055, 0.17, M.plush, -1.27 + i * 0.0978, 1.99, u + 0.05 + (i % 2) * 0.02, 10);
      box(2.6, 0.06, 0.14, M.mBrass, 0, 0.16, u + 0.1); box(2.6, 0.14, 0.3, M.redPaint, 0, 0.07, u + 0.05); solid(-1.3, H0, 1.3, u + 0.2);
      for (const q of [H0 + 0.1, H1 - 0.05]) void q;
      // padded walls, floor to ceiling, so the train's a murmur in here
      for (let a = H0 + 0.36; a < H1 - 0.3; a += 0.62) { if (a < 11.4 || a > 12.9) rbox(0.035, 1.5, 0.56, 0.016, M.redPaint, back[0] + 0.015, 1.08, a + 0.29); rbox(0.035, 1.5, 0.56, 0.016, M.redPaint, back[1] - 0.015, 1.08, a + 0.29); }
      for (const q of [5.6, 8.0, 10.4, 12.4]) { const m = keep(mesh(SPH(0.13, 24), M.dome.clone(), 0, vaultY(0), q)); m.scale.y = 0.4; m.castShadow = false; const r = mesh(new THREE.TorusGeometry(0.13, 0.008, 6, 32), M.mBrass, 0, vaultY(0) - 0.012, q); r.rotation.x = Math.PI / 2; c.house.push({ shade: m, e: m.material.emissiveIntensity, fix: fix(0, vaultY(0) - 0.16, q, 0.7) }); }
      const rows = [6.95, 8.0, 9.05, 10.1, 11.15]; rows.forEach((q, r) => { for (let i = 0; i < 3; i++) tipUp(0.97 - i * 0.57, q, i === 2 ? 2 : 1, r); });
      for (const q of [6.1, 8.55, 10.95]) lamp(XW - 0.035, 1.72, q, F_COR, 0.55, c.house); for (const q of [7.3, 9.75]) lamp(back[0] + 0.035, 1.72, q, F_WIN, 0.55, c.house);
      for (const q of rows) { const m = keep(box(0.02, 0.03, 0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.55, 0.16) }), -0.47, 0.12, q)); m.castShadow = false; }
      // the little window the picture comes through
      box(0.42, 0.26, 0.02, M.black, 0.1, 1.72, H1 - WT / 2 - 0.004); box(0.34, 0.18, 0.024, M.mShowerGlass, 0.1, 1.72, H1 - WT / 2 - 0.006);
      c.rooms.push({ name: 'cinema', x0: XK, x1: XW, u0: H0, u1: H1 });
    } },
    // ---------- the projection booth ----------
    { u0: H1, u1: BOOTH, door: [15.35, 16.15], name: 'Projection', plateU: 15.12, win: [[15.0, 16.1]], floor: M.lino, light: 1.8, fill() {
      const o = projector(0.1, 14.05); c.booth = o; item('projector', 0.1, 14.05, { y: 1.3, box: [0.5, 1.5, 0.8] });
      // the rack of films
      for (const y of [0.42, 0.86, 1.3, 1.74]) box(0.3, 0.025, 1.3, M.mWalnut, 1.13, y, 14.1); for (const q of [13.45, 14.75]) box(0.3, 1.78, 0.03, M.mWalnut, 1.13, 0.89, q); solid(0.97, 13.4, 1.3, 14.8);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { if ((r * 7 + i * 5) % 11 === 3) continue; const q = cyl(0.165, 0.165, 0.045, [M.zinc, M.hammer, M.mBrass, M.zinc][(r + i * 3) % 4], 1.12, [0.14, 0.6, 1.04, 1.48][r] + 0.04, 13.6 + i * 0.13, 28); q.rotation.x = Math.PI / 2; }
      item('reels', 1.1, 14.1, { y: 1.0, box: [0.36, 1.6, 1.3] });
      prb(place(new THREE.Group(), -0.75, 13.72), 0.8, 0.04, 0.5, 0.01, M.mWalnut, 0, 0.88, 0); box(0.74, 0.86, 0.44, M.hammer, -0.75, 0.43, 13.72); solid(-1.15, 13.45, -0.35, 14.0);
      for (const s of [-1, 1]) { const r = cyl(0.15, 0.15, 0.03, M.zinc, -0.75 + s * 0.2, 1.06, 13.68, 28); r.rotation.x = Math.PI / 2; box(0.02, 0.16, 0.03, M.hammer, -0.75 + s * 0.2, 0.97, 13.66); }
      box(0.44, 0.28, 0.02, M.black, 0.1, 1.72, H1 + WT / 2 + 0.006);
      c.bill = frame(-0.75, 1.52, H1 + WT / 2 + 0.002, F_BACK, 0.5, 0.36, 0.02); item('bill', -0.75, 13.36, { y: 1.52, box: [0.55, 0.42, 0.06] });
    } },
    // ---------- the darkroom ----------
    { u0: BOOTH, u1: 21.5, door: [16.78, 17.58], name: 'Darkroom', plateU: 17.86, win: [], floor: M.lino, noDome: true, fill() {
      const w = 0.62, x = B.x, y = B.y;
      // whitewashed, as darkrooms are: what light there is goes round the room
      box(0.012, 2.06, 21.5 - BOOTH - WT / 2, M.paint, XW - 0.006, 1.03, (BOOTH + 21.5 + WT / 2) / 2); box(2.6, 2.06, 0.012, M.paint, 0, 1.03, BOOTH + WT / 2 + 0.006); box(2.6, 2.06, 0.012, M.paint, 0, 1.03, 21.494);
      box(0.012, 2.06, 21.5 - 17.66, M.paint, XK + WT / 2 + 0.006, 1.03, (21.5 + 17.66) / 2);
      for (const [a, b, m] of [[BOOTH + 0.05, 18.42, M.mWalnut], [18.42, 21.45, M.zinc]]) { box(w, 0.04, b - a, m, x, y - 0.02, (a + b) / 2); box(w - 0.06, y - 0.12, b - a, a < 18 ? M.mWalnutDark : M.hammer, x + 0.02, (y - 0.04) / 2 + 0.03, (a + b) / 2); }
      solid(x - w / 2, BOOTH, XW, 21.5); box(0.02, 0.09, 3.0, M.zinc, x - w / 2 + 0.01, y + 0.02, 19.95);
      // three trays, one after another: the picture comes, stops and stays
      B.trays.forEach((u, i) => {
        const p = new THREE.Group(), W = 0.44, D = 0.54, C = [M.enamel, M.enamel, M.enamel][i];
        prb(p, W, 0.012, D, 0.004, M.enamelIn, 0, 0.008, 0); for (const s of [-1, 1]) { pb(p, 0.012, 0.065, D, C, s * W / 2, 0.035, 0); pb(p, W, 0.065, 0.012, C, 0, 0.035, s * D / 2); }
        const q = keep(put(p, new THREE.PlaneGeometry(W - 0.02, D - 0.02), M.bath, 0, 0.042, 0)); q.rotation.x = -Math.PI / 2; q.castShadow = false; q.renderOrder = 3; place(p, x - 0.02, u, 0, y);
        plateZ(['Develop', 'Stop', 'Fix'][i], XW - 0.012, y + 0.3, u, -1);
        const b = cyl(0.045, 0.045, 0.17, M.brownGlass, XW - 0.07, y + 0.095, u + 0.2, 16); cyl(0.018, 0.02, 0.05, M.black, XW - 0.07, y + 0.2, u + 0.2, 12); void b;
      });
      { const u = B.sink; for (const s of [-1, 1]) { box(0.5, 0.12, 0.02, M.enamel, x, y + 0.05, u + s * 0.27); box(0.02, 0.12, 0.54, M.enamel, x + s * 0.24, y + 0.05, u); } box(0.48, 0.01, 0.52, M.enamelIn, x, y + 0.006, u);
        const q = keep(mesh(new THREE.PlaneGeometry(0.46, 0.52), M.bath, x, y + 0.07, u)); q.rotation.x = -Math.PI / 2; q.castShadow = false; q.renderOrder = 3;
        cyl(0.012, 0.012, 0.3, M.mBrass, XW - 0.06, y + 0.2, u, 10); const t = cyl(0.01, 0.01, 0.2, M.mBrass, XW - 0.15, y + 0.34, u, 10); t.rotation.z = Math.PI / 2; plateZ('Wash', XW - 0.012, y + 0.44, u, -1); }
      // the enlarger, standing over its board; the light box for looking at negatives; the dry side
      { const u = B.enlarger, p = new THREE.Group(); prb(p, 0.42, 0.03, 0.5, 0.008, M.mWalnut, 0, 0.015, 0); pc(p, 0.016, 0.016, 0.78, M.mChrome, 0, 0.4, -0.2, 14); pb(p, 0.05, 0.06, 0.2, M.hammer, 0, 0.6, -0.12);
        pc(p, 0.075, 0.1, 0.2, M.hammer, 0, 0.7, 0.02, 24); put(p, SPH(0.075, 20), M.hammer, 0, 0.8, 0.02); prb(p, 0.17, 0.03, 0.17, 0.006, M.black, 0, 0.585, 0.02); pc(p, 0.05, 0.03, 0.09, M.black, 0, 0.53, 0.02, 20); pc(p, 0.026, 0.026, 0.03, M.mBrass, 0, 0.475, 0.02, 20);
        place(p, x, u, F_COR, y); item('enlarger', x - 0.02, u, { y: y + 0.4, box: [0.5, 0.8, 0.46] }); }
      { const u = B.box, p = new THREE.Group(); prb(p, 0.34, 0.05, 0.36, 0.008, M.hammer, 0, 0.025, 0); c.lightBox = keep(put(p, new THREE.PlaneGeometry(0.29, 0.31), new THREE.MeshBasicMaterial({ color: 0x140403 }), 0, 0.0515, 0)); c.lightBox.rotation.x = -Math.PI / 2; place(p, x - 0.04, u, F_COR, y); item('lightBox', x - 0.04, u, { y: y + 0.06, box: [0.4, 0.14, 0.4] }); }
      // above: shelves of paper and bottles; across the room: the line the prints dry on
      box(0.2, 0.02, 1.6, M.mWalnut, XW - 0.1, 1.62, 17.5); for (let i = 0; i < 9; i++) rbox(0.15, 0.2 - (i % 3) * 0.03, 0.03 + (i % 2) * 0.02, 0.003, [M.redPaint, M.leather, M.mBrass, M.leather][i % 4], XW - 0.1, 1.73 - (i % 3) * 0.015, 16.85 + i * 0.075);
      for (let i = 0; i < 5; i++) { cyl(0.04, 0.04, 0.14, M.brownGlass, XW - 0.1, 1.7, 17.68 + i * 0.11, 14); cyl(0.016, 0.016, 0.04, M.black, XW - 0.1, 1.79, 17.68 + i * 0.11, 10); }
      { const L = B.line, w0 = cyl(0.0022, 0.0022, L.u1 - L.u0 + 0.2, M.zinc, L.x, L.y, (L.u0 + L.u1) / 2, 5); w0.rotation.x = Math.PI / 2; for (const q of [L.u0 - 0.1, L.u1 + 0.1]) cyl(0.005, 0.005, vaultY(L.x) - L.y, M.zinc, L.x, (vaultY(L.x) + L.y) / 2, q, 6); }
      item('dryLine', B.line.x, (B.line.u0 + B.line.u1) / 2, { y: B.line.y - 0.1, box: [0.12, 0.3, B.line.u1 - B.line.u0] });
      // on the corridor side: a tall stool, a waste bin, the clock with the big hand
      { const p = new THREE.Group(); pc(p, 0.17, 0.17, 0.05, M.leather, 0, 0.62, 0, 24); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pc(p, 0.012, 0.014, 0.6, M.zinc, a * 0.1, 0.3, b * 0.1, 8); place(p, -1.02, 20.9); foot(-1.02, 20.9, 0.36, 0.36, 0); }
      cyl(0.13, 0.1, 0.34, M.zinc, -1.05, 0.17, 19.3, 20); solid(-1.2, 19.15, -0.92, 19.45);
      c.darkClock = frame(XK + WT / 2 + 0.002, 1.55, 19.6, F_WIN, 0.34, 0.34, 0.02);
      // two red lamps, and a white one you'd better not switch on
      c.safe = { red: [], white: null };
      for (const [a, u] of [[0.55, 18.3], [0.55, 20.4]]) { const m = keep(mesh(SPH(0.06, 16), M.redLamp.clone(), a, 1.98, u)); m.scale.y = 0.7; m.material.color.setRGB(1.5, 0.07, 0.03); m.castShadow = false; cyl(0.05, 0.065, 0.05, M.hammer, a, 2.04, u, 18); const f = fix(a, 1.8, u, 0.85); f.col = 0xff2a10; c.safe.red.push({ m, f }); }
      { const a = -0.3, u = 17.3, m = keep(mesh(SPH(0.07, 16), M.globe.clone(), a, 2.0, u)); m.castShadow = false; m.material.emissiveIntensity = 0; m.material.color.set(0x8a857a); const f = fix(a, 1.8, u, 0); f.k0 = 1; c.safe.white = { m, f }; }
      box(0.02, 0.1, 0.07, M.enamel, XK + WT / 2 + 0.01, 1.2, 17.78); item('whiteLight', XK + 0.05, 17.78, { y: 1.2, box: [0.1, 0.18, 0.16] });
      c.rooms.push({ name: 'darkroom', x0: XK, x1: XW, u0: BOOTH, u1: 21.5 });
    } },
  ]);
  void uB; void DARKROOM;
  // out in the corridor: the bill by the cinema's door
  c.poster = frame(XK - WT / 2 - 0.002, 1.32, 11.05, F_COR, 0.6, 0.86, 0.035); plateZ('Now showing', XK - WT / 2 - 0.008, 1.83, 11.05, -1);
  for (const [i, u] of [[0, 8.9], [1, 6.7], [2, 4.6]]) c['poster' + i] = frame(XK - WT / 2 - 0.002, 1.32, u, F_COR, 0.6, 0.86, 0.035);
  // which lamps belong to the two dark rooms
  for (const r of c.rooms) { r.z1 = c.Z(r.u0); r.z0 = c.Z(r.u1); for (const f of c.fixtures) if (f.p.x > r.x0 && f.p.x < r.x1 && f.p.z > r.z0 && f.p.z < r.z1) f.room = r.name; }
}
