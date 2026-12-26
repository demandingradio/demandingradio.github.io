// Carriage: the last car, the observatory (19): a chart room with the big book of where things are and an
// old computer, where the photographs you keep are hung; the telescope under its dome; and a deck with a glass
// roof and the big window at the very back of the train.
// The telescope is made in scope-build.js and used by scope.js.
import * as THREE from '../vendor/three.module.js';
import { XW, XC, CX, HW, WT, H, VR, LEN, vaultY, F_BACK, F_WIN, F_COR } from './train-measure.js';
import { M } from './train-materials.js';
import { c, startCar, mesh, box, rbox, cyl, pb, prb, pc, place, solid, item, seatAt, fix, SPH } from './train-blocks.js';
import { floor, ceiling, sideWall, crossWall, endWall, dome, plateX, vestWins } from './train-shell.js';
import { chair, table, lampSmall, smallGlobe, planChest, hourglass } from './train-furniture.js';
import { buildScope, scopeMaterials, DOME } from './scope-build.js';

export const SCOPE_U = 9.3;                       // the middle of the dome, from the car's front wall
const R0 = SCOPE_U - 1.86, R1 = SCOPE_U + 1.86, G0 = 12.1, G1 = 21.5;         // the round room; the glass roof
const WAY = [-1.02, 0.07];                        // the way through, down the middle

// a red lamp: enough to see your feet by, and it doesn't spoil your eyes for the dark
function redLamp(x, y, u, k = 0.5, drop = 0.12) {
  const m = mesh(SPH(0.045, 14), M.redLamp, x, y, u); m.scale.y = 0.6; m.castShadow = false;
  const r = mesh(new THREE.TorusGeometry(0.047, 0.006, 6, 24), M.mBrass, x, y, u); r.rotation.x = Math.PI / 2;
  fix(x, y - drop, u, k).col = 0xff3a18;
}
function lounger(x, u, face) {                    // long and low, to lie back and look up from
  const p = new THREE.Group(); prb(p, 0.62, 0.07, 1.15, 0.02, M.mWalnut, 0, 0.27, 0.3); prb(p, 0.56, 0.11, 1.12, 0.045, M.mTuft, 0, 0.35, 0.3);
  const b = new THREE.Group(); b.position.set(0, 0.33, -0.24); b.rotation.x = 0.98;
  prb(b, 0.62, 0.05, 0.86, 0.02, M.mWalnut, 0, -0.03, -0.42); prb(b, 0.56, 0.11, 0.84, 0.045, M.mTuft, 0, 0.05, -0.42);
  prb(b, 0.4, 0.1, 0.2, 0.045, M.mHide, 0, 0.13, -0.72); b.rotation.x = 0.62; p.add(b);
  for (const [a, z] of [[-0.26, 0.78], [0.26, 0.78], [-0.26, -0.12], [0.26, -0.12]]) pc(p, 0.016, 0.022, 0.25, M.mBrass, a, 0.125, z, 12);
  place(p, x, u, face); const s = Math.cos(face); solid(x - 0.33, u - 0.95, x + 0.33, u + 0.95);
  seatAt('deckLounger', x, u + s * 0.62, face,
    { eyeY: 0.83, back: 0, pitch: 0.95, box: [0.66, 0.9, 1.9], near: [x, 0.4, u], stand: [x > CX ? x - 0.62 : x + 0.62, u], lie: true });
}

// one of the old computer's screens: a deep plastic case on a low box with a slot for a disk
function terminal(u, r) {
  const p = new THREE.Group(), O = M.oldCase, K = M.blackSoft; prb(p, 0.44, 0.085, 0.36, 0.01, O, 0, 0.0425, 0.18);
  pb(p, 0.15, 0.007, 0.004, K, 0.1, 0.055, 0.361); pb(p, 0.03, 0.012, 0.008, O, 0.1, 0.045, 0.362);
  for (let i = 0; i < 7; i++) pb(p, 0.004, 0.036, 0.004, K, -0.18 + i * 0.012, 0.043, 0.361);
  prb(p, 0.32, 0.26, 0.2, 0.03, O, 0, 0.29, 0.12); pb(p, 0.2, 0.02, 0.18, K, 0, 0.094, 0.2);
  // the front, round the glass
  const w = 0.4, h = 0.335, y = 0.27;
  for (const [a, b, x, q] of [[w, 0.045, 0, h / 2 - 0.0225], [w, 0.066, 0, -h / 2 + 0.033], [0.05, h, -w / 2 + 0.025, 0],
    [0.05, h, w / 2 - 0.025, 0]]) prb(p, a, b, 0.17, 0.012, O, x, y + q, 0.285);
  pb(p, 0.33, 0.25, 0.01, K, 0, y + 0.012, 0.33);
  for (let i = 0; i < 5; i++) pb(p, 0.24, 0.004, 0.14, K, 0, 0.421, 0.06 + i * 0.0001);
  { const k = pc(p, 0.011, 0.011, 0.014, K, 0.15, y - h / 2 + 0.03, 0.374, 16); k.rotation.x = Math.PI / 2; }
  pb(p, 0.012, 0.005, 0.003, M.ledG, 0.115, y - h / 2 + 0.03, 0.371); place(p, XC + 0.03, u, F_WIN + r, 0.78);
}
function keyboard(u) {
  const p = new THREE.Group(); prb(p, 0.44, 0.028, 0.155, 0.008, M.oldCase, 0, 0.014, 0);
  pb(p, 0.41, 0.004, 0.125, M.blackSoft, 0, 0.029, 0); const at = [[15, 0], [14, 0.006], [13, 0.012], [12, 0.02]];
  at.forEach(([n, o], j) => {
    for (let i = 0; i < n; i++) pb(p, 0.02, 0.012, 0.019, i === 0 || i === n - 1 ? M.oldKeyDark : M.oldKey,
      -0.2 + o + 0.013 + i * 0.0262, 0.036, -0.048 + j * 0.024);
  });
  pb(p, 0.17, 0.012, 0.019, M.oldKey, -0.01, 0.036, 0.048); place(p, XC + 0.49, u, F_WIN, 0.78);
}
// the box its disks live in, and the manual lying on the desk (its cover is painted by computer-manual.js)
function diskBox(x, u) {
  const p = new THREE.Group();
  for (const [w, d, a, b] of [[0.16, 0.006, 0, -0.05], [0.16, 0.006, 0, 0.05], [0.006, 0.106, -0.077, 0],
    [0.006, 0.106, 0.077, 0]]) prb(p, w, 0.07, d, 0.002, M.oldCase, a, 0.035, b);
  pb(p, 0.15, 0.006, 0.1, M.oldCase, 0, 0.003, 0);
  for (let i = 0; i < 9; i++) {
    const d = new THREE.Group(); d.position.set(0, 0.004, -0.04 + i * 0.0095); d.rotation.x = -0.12 - (i % 3) * 0.02;
    pb(d, 0.132, 0.13, 0.0022, M.blackSoft, 0, 0.065, 0);
    pb(d, 0.1, 0.034, 0.0026, [M.pages, M.oldKey, M.pages][i % 3], 0, 0.108, 0); p.add(d);
  }
  place(p, x, u, F_WIN + 0.12, 0.78); item('diskBox', x, u, { y: 0.85, box: [0.16, 0.18, 0.2] });
}
function booklet(x, u) {
  const p = new THREE.Group(); prb(p, 0.158, 0.009, 0.218, 0.002, M.pages, 0, 0.005, 0); place(p, x, u, F_WIN - 0.16, 0.78);
  item('manual', x, u, { y: 0.81, box: [0.26, 0.09, 0.2] });
  const v = document.createElement('canvas'); v.width = 420; v.height = 580; const g = v.getContext('2d');
  g.fillStyle = '#1d5b3a'; g.fillRect(0, 0, 420, 580); const t = new THREE.CanvasTexture(v);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.22), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }));
  m.userData.keep = true; m.userData.cv = v; m.receiveShadow = true; m.rotation.set(-Math.PI / 2, F_WIN - 0.16, 0, 'YXZ');
  m.position.set(x, 0.7902, c.Z(u)); c.g.add(m);
  return m;
}
// the big book, open on a stand by the wall, with a lamp over it. Returns its two pages, for sky-book.js to draw on
function skyBookStand(x, u) {
  const p = new THREE.Group(); prb(p, 0.5, 0.05, 0.42, 0.012, M.mWalnutDark, 0, 0.025, 0);
  prb(p, 0.36, 0.04, 0.3, 0.012, M.mWalnut, 0, 0.07, 0); pc(p, 0.045, 0.062, 0.86, M.mWalnut, 0, 0.5, 0, 20);
  for (const y of [0.12, 0.9]) pc(p, 0.066, 0.066, 0.022, M.mBrass, 0, y, 0, 24);
  const b = new THREE.Group(); b.position.set(0, 1.0, 0); b.rotation.x = 0.48; p.add(b);
  prb(b, 0.9, 0.035, 0.6, 0.01, M.mWalnut, 0, 0, 0); prb(b, 0.9, 0.05, 0.03, 0.008, M.mWalnutDark, 0, 0.035, 0.295);
  prb(b, 0.8, 0.012, 0.535, 0.004, M.mHide, 0, 0.024, 0);
  // the thickness of it
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) prb(b, 0.372 - i * 0.004, 0.0125, 0.505, 0.003, M.pages,
    s * (0.19 - i * 0.002), 0.036 + i * 0.0125, 0);
  {
    const a = pc(p, 0.007, 0.007, 0.52, M.mBrass, 0, 1.36, -0.3, 10); a.rotation.x = -0.08;
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.44, 20, 1, false, 0, Math.PI), M.brassIn);
    h.rotation.z = Math.PI / 2; h.position.set(0, 1.6, -0.24); p.add(h);
    pc(p, 0.016, 0.016, 0.38, M.redLamp, 0, 1.592, -0.24, 12).rotation.z = Math.PI / 2;
  }
  place(p, x, u, F_COR); solid(x - 0.3, u - 0.46, x + 0.38, u + 0.46); fix(x + 0.14, 1.5, u, 0.8).col = 0xff3a18;
  item('skyBook', x, u, { y: 1.05, box: [0.8, 0.6, 1.0] });
  const out = [-1, 1].map((s) => {
    const G = new THREE.PlaneGeometry(0.366, 0.498, 14, 1), q = G.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const e = (q.getX(i) * s + 0.183) / 0.366;
      q.setZ(i, 0.017 * Math.sin(Math.min(1, e * 1.25) * Math.PI) ** 0.8 * (1 - e * 0.5) - 0.004 * (e < 0.02 ? 1 : 0));
    }
    G.computeVertexNormals();
    const v = document.createElement('canvas'); v.width = 750; v.height = 1020; const g = v.getContext('2d');
    g.fillStyle = '#ecdfc0'; g.fillRect(0, 0, 750, 1020); const t = new THREE.CanvasTexture(v);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ map: t, color: 0xd8d4cc, roughness: 0.92, emissive: 0xffffff,
      emissiveMap: t, emissiveIntensity: 0.03 }));
    m.userData.keep = true; m.userData.cv = v; m.receiveShadow = true; m.rotation.x = -Math.PI / 2;
    m.position.set(s * 0.185, 0.0815, 0); b.add(m);
    return m; });
  return out;
}

export function observatoryCar(status) {
  status('polishing the great mirror'); scopeMaterials();
  {
    const S = (o) => new THREE.MeshStandardMaterial(o); M.oldCase = S({ color: 0x9a8f76, roughness: 0.62 });
    M.oldKey = S({ color: 0xb0a58c, roughness: 0.6 }); M.oldKeyDark = S({ color: 0x5d5648, roughness: 0.6 });
    M.pages = S({ color: 0xcbbd99, roughness: 0.95 }); M.brassIn = M.mBrass.clone(); M.brassIn.side = THREE.DoubleSide;
  }
  startCar(19, 'suite'); const name = 'CAR 19 \u00b7 OBSERVATORY CAR';
  floor(M.lino, 0, 1.5); floor(M.carpetBlue, 1.5, R0); floor(M.lino, R0, R1); floor(M.carpetBlue, R1, LEN);
  ceiling(0, R0); ceiling(R1, G0); ceiling(G1, LEN); endWall(0, 'door'); endWall(LEN, 'window');
  crossWall(1.5 - WT / 2, XC, XW, WAY); plateX(name, 0.62, 1.62, 1.5 - WT - 0.005, -1, true); dome(CX, 0.75, 0.6);
  sideWall(1, 0, LEN,
    [vestWins()[0], { u0: 4.9, u1: 6.7, curtains: true }, { u0: 12.4, u1: 14.4, s: 0.55, t: 2.0 },
      { u0: 14.6, u1: 16.6, s: 0.55, t: 2.0 }, { u0: 16.8, u1: 18.8, s: 0.55, t: 2.0 }, { u0: 19.0, u1: 21.0, s: 0.55, t: 2.0 }]);
  sideWall(-1, 0, LEN,
    [vestWins()[0], { u0: 12.4, u1: 14.4, s: 0.55, t: 2.0 }, { u0: 14.6, u1: 16.6, s: 0.55, t: 2.0 },
      { u0: 16.8, u1: 18.8, s: 0.55, t: 2.0 }, { u0: 19.0, u1: 21.0, s: 0.55, t: 2.0 }]);

  // ---------- the chart room ----------
  planChest(XW, 1.75, 3.15, F_COR);
  c.frames = [];
  for (let i = 0; i < 6; i++) {
    const u = 2.15 + (i % 3) * 0.86, y = i < 3 ? 1.72 : 1.2, w = 0.7, h = 0.4, f = new THREE.Group();
    for (const [a, b, x, z] of [[w + 0.06, 0.03, 0, h / 2 + 0.012], [w + 0.06, 0.03, 0, -h / 2 - 0.012],
      [0.03, h + 0.05, -w / 2 - 0.012, 0], [0.03, h + 0.05, w / 2 + 0.012, 0]]) prb(f, a, b, 0.03, 0.006, M.mWalnutDark, x, z, 0.012);
    place(f, XC + 0.004, u, F_WIN, y);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: 0x08090b, roughness: 0.35 }));
    p.userData.keep = true; p.receiveShadow = true; p.position.set(XC + 0.016, y, c.Z(u)); p.rotation.y = Math.PI / 2;
    c.g.add(p); c.frames.push(p); item('skyPhoto', XC + 0.05, u, { y, box: [0.1, h + 0.08, w + 0.06], n: i }); }
  // the desk: an old computer with two green screens, a globe, an hourglass
  {
    const x = XC + 0.3; rbox(0.56, 0.04, 1.9, 0.01, M.mWalnut, x, 0.76, 5.85);
    for (const u of [5.0, 6.7]) rbox(0.5, 0.74, 0.05, 0.008, M.mWalnutDark, x, 0.37, u);
    solid(XC, 4.9, XC + 0.58, 6.8);
    const [UL, UR] = [5.98, 5.46]; terminal(UL, 0.05); terminal(UR, -0.05); keyboard(5.72); c.screens = [];
    // the sky chart, on the left one; the other is the computer itself (old-computer.js)
    const v = document.createElement('canvas'); v.width = 640; v.height = 480; const g = v.getContext('2d');
    g.fillStyle = '#020a04'; g.fillRect(0, 0, 640, 480); const t = new THREE.CanvasTexture(v);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    for (const [u, r] of [[UL, 0.05], [UR, -0.05]]) {
      const G = new THREE.PlaneGeometry(0.304, 0.228, 14, 10), q = G.attributes.position;
      for (let n = 0; n < q.count; n++) q.setZ(n, 0.012 - (q.getX(n) ** 2 + q.getY(n) ** 2) * 0.42);
      G.computeVertexNormals();
      const m = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: 0x07100a, roughness: 0.16, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55 }));
      m.userData.keep = true; m.position.set(XC + 0.03 + Math.cos(r) * 0.372, 1.075, c.Z(u) - Math.sin(r) * 0.372);
      m.rotation.y = F_WIN + r; c.g.add(m); m.userData.g = g; c.screens.push(m); }
    smallGlobe(XC + 0.36, 0.78, 6.58); hourglass(XC + 0.4, 0.78, 5.06); chair(XC + 0.95, 5.72, F_COR, M.velvet);
    item('computer', XC + 0.2, 5.72, { y: 0.99, box: [0.38, 0.42, 0.96] });
    item('computer', XC + 0.49, 5.72, { y: 0.81, box: [0.18, 0.06, 0.46] }); diskBox(XC + 0.19, 5.09);
    c.booklet = booklet(XC + 0.44, 6.27); }
  c.leaves = skyBookStand(0.9, 4.25);
  redLamp(CX, vaultY(CX) - 0.02, 3.4, 3.2, 0.55); redLamp(CX, vaultY(CX) - 0.02, 6.2, 2.6, 0.55); lampSmall(1.0, 0.86, 1.95, 0.3);

  // ---------- the dome ----------
  crossWall(R0, XC, XW, WAY); crossWall(R1, XC, XW, WAY); const roof = DOME.y - 0.01;
  for (const u of [R0 + 0.07, R1 - 0.07]) box(HW * 2, 0.34, 0.07, M.mWalnutDark, CX, 2.29, u);
  {
    const s = new THREE.Shape(); s.moveTo(-HW - 0.03, -1.86); s.lineTo(HW + 0.03, -1.86); s.lineTo(HW + 0.03, 1.86);
    s.lineTo(-HW - 0.03, 1.86); s.lineTo(-HW - 0.03, -1.86); const h = new THREE.Path();
    h.absarc(0, 0, DOME.R - 0.03, 0, Math.PI * 2, true); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: false, curveSegments: 72 }), m = mesh(g, M.mWalnut, CX, roof - 0.06, SCOPE_U);
    m.rotation.x = -Math.PI / 2;
    for (const x of [XC - 0.03, XW + 0.03]) box(0.07, 0.22, 3.72, M.mWalnut, x, 2.25, SCOPE_U); }
  {
    const r = mesh(new THREE.TorusGeometry(DOME.R - 0.02, 0.022, 8, 96), M.mBrass, CX, roof - 0.07, SCOPE_U);
    r.rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      cyl(0.03, 0.03, 0.05, M.steel, CX + Math.sin(a) * (DOME.R - 0.035), roof - 0.03, SCOPE_U + Math.cos(a) * (DOME.R - 0.035), 14);
    }
  }
  // a brass line round it on the floor
  {
    const r = mesh(new THREE.TorusGeometry(0.98, 0.014, 6, 80), M.mBrass, CX, 0.004, SCOPE_U); r.rotation.x = Math.PI / 2; r.scale.z = 0.5;
  }
  for (const [x, u] of [[XC + 0.09, R0 + 0.3], [XW - 0.09, R0 + 0.3], [XC + 0.09, R1 - 0.3], [XW - 0.09, R1 - 0.3]]) redLamp(x, 1.98, u, 1.1, 0.2);
  c.scope = buildScope(); c.scope.root.position.set(CX, 0, c.Z(SCOPE_U)); c.g.add(c.scope.root); c.scope.u = SCOPE_U;
  solid(CX - 0.82, SCOPE_U - 0.82, CX + 0.82, SCOPE_U + 0.82); item('telescope', CX, SCOPE_U, { y: 1.4, box: [1.9, 1.9, 1.9] });

  // ---------- the deck, under glass ----------
  {
    const half = Math.asin(HW / VR), g = new THREE.CylinderGeometry(VR, VR, G1 - G0, 28, 1, true, -half, half * 2);
    g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, M.mGlass);
    m.position.set(CX, H - VR * Math.cos(half), c.Z((G0 + G1) / 2)); m.renderOrder = 2; m.userData.keep = true; c.g.add(m);
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const u = G0 + (G1 - G0) * i / n, pts = [];
      for (let j = 0; j <= 14; j++) { const x = XC + (XW - XC) * j / 14; pts.push(new THREE.Vector3(x, vaultY(x) - 0.012, 0)); }
      const t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, i % n ? 0.021 : 0.045, 8), i % n ? M.mBrass : M.mWalnutDark, 0, 0, u);
      t.scale.z = i % n ? 0.8 : 1.3;
    }
    for (const x of [CX - 1.18, CX - 0.59, CX, CX + 0.59,
      CX + 1.18]) cyl(0.013, 0.013, G1 - G0, M.mBrass, x, vaultY(x) - 0.012, (G0 + G1) / 2, 8).rotation.x = Math.PI / 2;
    for (const x of [XW - 0.03, XC + 0.03]) rbox(0.07, 0.12, G1 - G0, 0.02, M.mWalnutDark, x, H - 0.05, (G0 + G1) / 2); }
  for (const u of [13.6, 16.3, 19.0]) lounger(0.86, u, F_BACK); for (const u of [14.9, 17.7]) lounger(XC + 0.44, u, F_BACK);
  for (const u of [14.95, 17.65]) {
    table(0.98, u, 0.3, 0.3, 0.44, M.mWalnut);
    mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.09, 16), M.redLamp, 0.98, 0.49, u).castShadow = false;
    fix(0.98, 0.7, u, 1.3).col = 0xff5a28;
  }
  for (const u of [13.0, 16.4, 19.8]) redLamp(XC + 0.06, 0.38, u, 1.3);
  // the three chairs at the rear window, and a small table for the tea
  for (const x of [0.98, 0.28, -1.12]) chair(x, 22.2, F_BACK, M.velvet);
  table(0.63, 22.3, 0.24, 0.34, 0.6, M.mWalnut); cyl(0.05, 0.035, 0.09, M.mPorcelain, 0.63, 0.65, 22.25, 20);
  cyl(0.03, 0.022, 0.05, M.mPorcelain, 0.6, 0.63, 22.4, 16); redLamp(CX, vaultY(CX) - 0.02, 22.3, 2, 0.45);
  return c.scope;
}
