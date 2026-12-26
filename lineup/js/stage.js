// Line-up: the long plain room they stand in, its light, and the furniture that comes out behind somebody when they need it.
// The furniture is the game's own (train-furniture.js), so if a leg goes through a chair here, it does on the train.
// The room runs along z, as the train does. They stand in a line at x = LINE facing +x; you walk the lane in front of them; chairs and beds come
// out behind them (x below 0). z's are chosen so that the piano is where the game's own hands expect the keys (car 10).
import * as THREE from '/carriage/vendor/three.module.js';
import { M } from '/carriage/js/train-materials.js';
import { carFront, F_WIN, F_BACK } from '/carriage/js/train-measure.js';
import { startCar, c, BOX, put, box, rbox, cyl, pb, prb, pc, place, solid, seatAt } from '/carriage/js/train-blocks.js';
import { armchair, sofa, chair, broadChair, clubChair, table, bed } from '/carriage/js/train-furniture.js';
import { keysTex } from '/carriage/js/train-paint.js';
import { mergeStill } from '/carriage/js/merge.js';
import { findPath } from '/carriage/js/walkmap.js';

export const LINE = 1.2, FORWARD = 3.1, GAP = 1.15, FIRST = 137.2, X0 = -2.6, X1 = 7, FACE = Math.PI / 2;
export const stationZ = (i) => FIRST - i * GAP;
const SEAT_X = -1.0;                                    // where a seat stands, behind the line

export function buildStage(scene, renderer, count) {
  const zA = FIRST + 6, zB = stationZ(count - 1) - 6, long = zA - zB, mid = (zA + zB) / 2;
  const std = (color, roughness = 0.7, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  // plain colours in place of the game's painted ones (they take a while to paint, and it's the shapes that matter here)
  Object.assign(M, { mWalnutDark: std(0x2e1a0f, 0.45), mWalnut: std(0x5a3218, 0.45), mTuft: std(0x6a2a1e, 0.6), mHide: std(0x54221a, 0.6), mLinen: std(0xe9e2d2, 0.95), velvet: std(0x2c4a38, 0.95),
    duvet: std(0xd8d0be, 0.95), blanket: std(0x34506e, 0.95), mBrass: std(0xc09448, 0.3, 0.9), mMarble: std(0xd9d4cb, 0.25), oak: std(0x9a7446, 0.6), steel: std(0x9aa0a6, 0.35, 0.8),
    rubber: std(0x1c1c1e, 0.9), screen: std(0x10242a, 0.3), cedar: std(0xb98a5c, 0.7), tileGreen: std(0x86b0a0, 0.25), piano: std(0x0a0a0a, 0.12), keys: new THREE.MeshStandardMaterial({ map: keysTex(), roughness: 0.35 }) });

  // ---------- the room ----------
  // the floor is marked out in metres, so a foot that slides can be seen to
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const q = cv.getContext('2d');
  q.fillStyle = '#7d7a74'; q.fillRect(0, 0, 256, 256); q.strokeStyle = 'rgba(255,255,255,.13)'; q.lineWidth = 1; for (let i = 1; i < 4; i++) { q.beginPath(); q.moveTo(i * 64, 0); q.lineTo(i * 64, 256); q.moveTo(0, i * 64); q.lineTo(256, i * 64); q.stroke(); }
  q.strokeStyle = 'rgba(255,255,255,.4)'; q.lineWidth = 3; q.strokeRect(0, 0, 256, 256);
  const tiles = new THREE.CanvasTexture(cv); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(X1 - X0, long); tiles.anisotropy = 8; tiles.colorSpace = THREE.SRGBColorSpace;
  const plane = (w, h, mat, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; scene.add(m); return m; };
  plane(X1 - X0, long, new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.9 }), (X0 + X1) / 2, 0, mid, -Math.PI / 2, 0);
  const wall = std(0xb9b3a6, 0.95); plane(long, 3.4, wall, X0, 1.7, mid, 0, Math.PI / 2); plane(long, 3.4, wall, X1, 1.7, mid, 0, -Math.PI / 2);
  plane(X1 - X0, 3.4, wall, (X0 + X1) / 2, 1.7, zA, 0, Math.PI); plane(X1 - X0, 3.4, wall, (X0 + X1) / 2, 1.7, zB, 0, 0);
  plane(X1 - X0, long, std(0xd6d1c6, 1), (X0 + X1) / 2, 3.4, mid, Math.PI / 2, 0);
  // the line itself
  plane(0.05, long - 11, new THREE.MeshStandardMaterial({ color: 0xe2b56a, roughness: 0.8 }), LINE + 0.42, 0.003, mid, -Math.PI / 2, 0);

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight(0xfff4e6, 0x8d7a66, 1.5), sun = new THREE.DirectionalLight(0xfff0dc, 2.4), back = new THREE.DirectionalLight(0xbfd2ff, 0.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  const lamps = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffcf98, 0, 5.5, 2); scene.add(l); return l; });
  scene.add(hemi, sun, sun.target, back, back.target);
  // (what shiny things reflect. A phone that takes the picture away for a while loses it, and it has to be made again)
  const shine = () => { const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), b = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 6), new THREE.MeshBasicMaterial({ color: 0x4a443c, side: THREE.BackSide })); s.add(b);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.2, 1.9), side: THREE.DoubleSide })); w.position.set(2.9, 0.4, 0); w.rotation.y = -Math.PI / 2; s.add(w); scene.environment = pm.fromScene(s, 0.04).texture; pm.dispose(); }; shine(); renderer.domElement.addEventListener('webglcontextrestored', shine);
  let train = false;
  // the train's light: warm lamps close overhead, and less of it. Or plain and bright, to see by
  function light(asTrain) { train = asTrain; hemi.intensity = asTrain ? 0.5 : 1.5; hemi.color.set(asTrain ? 0xffe4c4 : 0xfff4e6); sun.intensity = asTrain ? 0.5 : 2.4; back.intensity = asTrain ? 0 : 0.5; scene.environmentIntensity = asTrain ? 0.4 : 0.7; }
  light(false);
  const at = new THREE.Vector3();
  function follow(f) {                                    // the light goes where you're looking (in steps, so the shadows' edges hold still)
    at.set(Math.round(f.x * 2) / 2, 0, Math.round(f.z * 2) / 2);
    sun.position.set(at.x + 6, 9, at.z + 4.5); sun.target.position.copy(at); back.position.set(at.x - 5, 6, at.z - 6); back.target.position.copy(at); sun.target.updateMatrixWorld(); back.target.updateMatrixWorld();
    lamps.forEach((l, i) => { l.intensity = train ? 2.2 : 0; l.position.set(f.x + 0.5, 2.2, f.z + (i - 1) * 2.2); });
  }

  // ---------- their name plates ----------
  function label(i, name, role) {
    const k = document.createElement('canvas'); k.width = 512; k.height = 160; const g = k.getContext('2d'); g.fillStyle = '#2b2520'; g.fillRect(0, 0, 512, 160); g.fillStyle = '#e2b56a'; g.textAlign = 'center';
    let size = 62; do { g.font = `600 ${size}px Georgia, serif`; size -= 3; } while (g.measureText(name).width > 480); g.fillText(name, 256, 76);
    g.fillStyle = '#d8ccb6'; size = 34; do { g.font = `${size}px Georgia, serif`; size -= 2; } while (g.measureText(role).width > 490); g.fillText(role, 256, 128);
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); m.rotation.set(-0.95, 0, 0); const h = new THREE.Group(); h.rotation.y = FACE; h.position.set(LINE + 0.62, 0.13, stationZ(i)); h.add(m); scene.add(h);
  }

  // ---------- furniture ----------
  // The seats are listed by car, as the game looks for them. Two cars hold them all: 9 (where the boy has his cushion, as in the dining car) and 10
  const cars = []; for (let k = 2; k < 20; k++) cars.push({ k, seats: [], solids: [] });
  const out = new Map();                                   // what's been made: 'station|kind|car' -> { g, solids, seat }
  const at10 = carFront(10);
  const KINDS = {
    armchair: (u, big) => (big ? clubChair : armchair)(SEAT_X, u, F_WIN),
    chair(u, big) { if (big) { broadChair(SEAT_X, u, F_WIN); table(SEAT_X + 0.8, u, 0.95, 0.8, 0.74, M.mWalnut, true); } else { chair(SEAT_X, u, F_WIN); table(SEAT_X + 0.58, u, 0.72, 0.6, 0.74, M.mWalnut, true); } },
    sofa: (u) => sofa(SEAT_X, u + 0.4, 1.9, F_WIN, M.velvet, M.mHide),
    bench(u) { box(0.36, 0.45, 1.0, M.oak, SEAT_X, 0.225, u); solid(SEAT_X - 0.18, u - 0.5, SEAT_X + 0.18, u + 0.5); table(SEAT_X + 0.75, u, 1.0, 1.0, 0.74, M.oak); seatAt('bench', SEAT_X, u, F_WIN, { back: 0 }); },
    stool(u) {
      box(0.5, 1.02, 1.2, M.mWalnut, SEAT_X + 0.57, 0.51, u); rbox(0.62, 0.05, 1.26, 0.015, M.mMarble, SEAT_X + 0.54, 1.045, u); cyl(0.018, 0.018, 1.2, M.mBrass, SEAT_X + 0.25, 0.18, u).rotation.x = Math.PI / 2; solid(SEAT_X + 0.3, u - 0.6, SEAT_X + 0.84, u + 0.6);
      cyl(0.02, 0.025, 0.72, M.mBrass, SEAT_X, 0.36, u, 10); cyl(0.2, 0.2, 0.08, M.mTuft, SEAT_X, 0.76, u, 20); box(0.28, 0.02, 0.02, M.mBrass, SEAT_X, 0.3, u); cyl(0.18, 0.2, 0.02, M.mBrass, SEAT_X, 0.01, u, 20); solid(SEAT_X - 0.2, u - 0.2, SEAT_X + 0.2, u + 0.2);
      seatAt('stool', SEAT_X, u, F_WIN, { back: 0.02 });
    },
    bike(u) {
      const p = new THREE.Group(), x = SEAT_X + 0.25; pb(p, 0.5, 0.06, 0.9, M.steel, 0, 0.03, 0); pc(p, 0.24, 0.24, 0.06, M.steel, 0, 0.35, 0.28, 24).rotation.z = Math.PI / 2; pb(p, 0.06, 0.75, 0.06, M.rubber, 0, 0.42, -0.15).rotation.x = -0.25; prb(p, 0.2, 0.06, 0.28, 0.02, M.rubber, 0, 0.83, -0.25);
      pb(p, 0.05, 0.9, 0.05, M.steel, 0, 0.5, 0.25).rotation.x = 0.25; pb(p, 0.5, 0.04, 0.05, M.rubber, 0, 1.0, 0.36); pb(p, 0.2, 0.12, 0.03, M.screen, 0, 1.05, 0.4).rotation.x = -0.6; place(p, x, u, F_WIN); solid(x - 0.5, u - 0.28, x + 0.5, u + 0.28);
      seatAt('bike', SEAT_X, u, F_WIN, { back: 0, near: [x, 0.55, u] });
    },
    // the sauna's two benches: the lower one sat on, the upper one sat on with the feet on the lower
    sauna(u) { sauna(u); seatAt('sauna', SEAT_X, u, F_WIN, { back: 0 }); },
    saunaTop(u) { sauna(u); seatAt('sauna', SEAT_X - 0.6, u, F_WIN, { back: 0, near: [SEAT_X - 0.6, 0.9, u] }); },
    steam(u) { box(0.55, 0.45, 1.1, M.tileGreen, SEAT_X, 0.225, u); solid(SEAT_X - 0.28, u - 0.55, SEAT_X + 0.28, u + 0.55); seatAt('steam', SEAT_X, u, F_WIN, { back: 0 }); },
    bed(u) { bed(-0.3, u, F_WIN, 0.95, 2.0); },
    piano() {                                            // (only ever in its one place)
      const P1 = 14.4, p = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-0.75, 0); s.lineTo(0.75, 0); s.lineTo(0.75, 0.55); s.bezierCurveTo(0.75, 1.2, 0.2, 1.1, 0.1, 1.6); s.bezierCurveTo(0.0, 1.95, -0.75, 2.0, -0.75, 1.6); s.lineTo(-0.75, 0);
      const bg = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 12 }); bg.rotateX(Math.PI / 2); bg.translate(0, 0.98, 0); put(p, bg, M.piano, 0, 0, 0);
      pb(p, 1.5, 0.1, 0.32, M.piano, 0, 0.72, -0.12); pb(p, 1.36, 0.02, 0.16, M.keys, 0, 0.78, -0.14); for (const [x, z] of [[-0.6, -0.15], [0.6, -0.15], [-0.1, 1.5]]) pc(p, 0.04, 0.05, 0.68, M.piano, x, 0.34, z, 12);
      pb(p, 0.8, 0.06, 0.35, M.mTuft, 0, 0.5, -0.65); for (const x of [-0.35, 0.35]) pb(p, 0.05, 0.47, 0.3, M.piano, x, 0.24, -0.65); place(p, -1.25, P1 + 1.2, F_BACK); solid(-2.05, P1 + 0.3, -0.45, P1 + 2.4);
      seatAt('piano', -1.25, P1 + 0.52, F_BACK, { back: 0.08 });
    },
  };
  function sauna(u) {
    for (const [y, x, w] of [[0.45, SEAT_X - 0.25, 1.2], [0.9, SEAT_X - 0.55, 0.65]]) { box(w, 0.05, 1.1, M.cedar, x, y, u); box(0.05, y, 1.1, M.cedar, x + w / 2 - 0.03, y / 2, u); }
    solid(SEAT_X - 0.88, u - 0.55, SEAT_X + 0.35, u + 0.55);
  }
  // bring out a piece behind station i. car: 9 or 10 (above). Gives back its seat as a row of their day names it: [car, kind, x, u]
  function bring(i, kind, { big = false, car = 10 } = {}) {
    const key = kind === 'piano' ? 'piano' : `${i}|${kind}|${car}`; let f = out.get(key);
    if (!f) {
      const z = stationZ(i), u = carFront(car) - z; startCar(car, 'social'); const made = c; KINDS[kind](u, big);
      const seat = made.seats[0] || null; made.g.updateMatrixWorld(true); mergeStill(made.g); scene.add(made.g); f = { g: made.g, solids: made.solids, seat, car, kind, i, users: 0 }; out.set(key, f);
      if (seat) cars.find((q) => q.k === car).seats.push(seat);
    }
    f.g.visible = true; return f;
  }
  const away = (f) => { f.g.visible = false; };
  const seatOf = (f) => [f.car, f.seat.kind, f.seat.near.x, carFront(f.car) - f.seat.near.z];

  // ---------- the way from one place to another, round whatever furniture is out ----------
  const CELL = 0.08, R = 0.19;
  function path(a, b) {
    if (Math.max(a.z, b.z) > zA || Math.min(a.z, b.z) < zB) return [new THREE.Vector2(a.x, a.z), new THREE.Vector2(b.x, b.z)];        // (June, before she's been told where she is)
    const x0 = X0, x1 = X1, z0 = Math.max(zB, Math.min(a.z, b.z) - 2.2), z1 = Math.min(zA, Math.max(a.z, b.z) + 2.2), W = Math.ceil((x1 - x0) / CELL), Hn = Math.ceil((z1 - z0) / CELL), g = new Uint8Array(W * Hn);
    const mark = (s) => { for (let j = Math.max(0, Math.floor((s[1] - R - z0) / CELL)); j <= Math.min(Hn - 1, Math.floor((s[3] + R - z0) / CELL)); j++) for (let i = Math.max(0, Math.floor((s[0] - R - x0) / CELL)); i <= Math.min(W - 1, Math.floor((s[2] + R - x0) / CELL)); i++) g[j * W + i] = 1; };
    for (const f of out.values()) if (f.g.visible) for (const s of f.solids) mark(s);
    return findPath({ g, W, Hn, x0, z0, cell: (x, z) => [Math.floor((x - x0) / CELL), Math.floor((z - z0) / CELL)], at: (i, j) => [x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL] }, a, b) || [new THREE.Vector2(a.x, a.z), new THREE.Vector2(b.x, b.z)];
  }
  return { cars, bring, away, seatOf, path, light, follow, label, zA, zB, pianoZ: at10 - 14.92, get asTrain() { return train; } };
}
