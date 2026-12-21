// Carriage: the rest of the train. Eighteen vehicles, front to back, laid out from the floor plans:
//  1 locomotive (no way through), 2 power and luggage, 3 crew, 4–8 sleepers, 9 dining, 10 bar,
//  11 lounge, 12 games, 13 library, 14 fitness, 15 spa, 16–18 luxury suites. You start in car 16,
//  suite A: its sitting room is the compartment (room.js). Nothing here can be used yet; you can walk
//  all of it, through covered gangways whose doors slide open as you come up to them.
// Same frame as the compartment: metres, floor y = 0, x across (windows of the compartment at +x, the
// corridor at -x), z along the train with the front at +z. Each car is built in its own frame u, the
// distance back from its front wall (z = front - u), as the plans are drawn.
import * as THREE from '../vendor/three.module.js';
import * as T from './tex.js';
import { roundedBox } from './util.js';
import { makeDrops } from './weather.js';
import { SILL, WTOP } from './room.js';

export const XW = 1.3, XC = -2.25, CX = (XW + XC) / 2, HW = (XW - XC) / 2;   // inner faces of the side walls
export const WT = 0.08, H = 2.15, VR = 6.4, LEN = 23, PITCH = 24, ZF16 = 4.18;
export const TRAIN_X0 = XC - WT, TRAIN_X1 = XW + WT;
export const carFront = (k) => ZF16 + (16 - k) * PITCH;
export const TRAIN_Z1 = carFront(2) + 0.1, TRAIN_Z0 = carFront(18) - LEN - 0.1;
export const carAt = (z) => Math.max(2, Math.min(18, 16 - Math.round((z - (ZF16 - LEN / 2)) / PITCH)));
const XK = -1.34, DH = 2.0;                       // the corridor wall (where the compartment's is); door height
const VH = Math.sqrt(VR * VR - HW * HW);
export const vaultY = (x) => H + Math.sqrt(VR * VR - (x - CX) * (x - CX)) - VH;
const F_FWD = 0, F_BACK = Math.PI, F_WIN = Math.PI / 2, F_COR = -Math.PI / 2;   // which way a thing faces

export const CARS = {
  2: 'Power and luggage', 3: 'Crew car', 4: 'Sleeper car 1', 5: 'Sleeper car 2', 6: 'Sleeper car 3', 7: 'Sleeper car 4', 8: 'Sleeper car 5',
  9: 'Dining car', 10: 'Bar car', 11: 'Lounge car', 12: 'Games car', 13: 'Library car', 14: 'Fitness car', 15: 'Spa car',
  16: 'Luxury suites 1', 17: 'Luxury suites 2', 18: 'Luxury suites 3',
};

// ---------- painted things only the train needs ----------
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function ctex(c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); return t; }
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function booksTex() {             // one metre of shelf: spines of every colour, gilt bands, a few leaning
  const [c, g] = cv(1024, 256), r = rng(77);
  g.fillStyle = '#120a06'; g.fillRect(0, 0, 1024, 256);
  const pal = ['#5a1a14', '#1d2a44', '#24402a', '#7a5a2a', '#2a2420', '#6a3020', '#3a2a50', '#8a7a5a', '#40201a', '#1a3a3a'];
  for (let x = 4; x < 1020;) {
    const w = 14 + r() * 30, h = 150 + r() * 95; if (r() < 0.06) { x += 20; continue; }
    const col = pal[Math.floor(r() * pal.length)]; g.fillStyle = col; g.fillRect(x, 256 - h, w - 2, h);
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(0,0,0,0.45)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = gr; g.fillRect(x, 256 - h, w - 2, h);
    g.fillStyle = 'rgba(210,170,90,0.8)'; for (const f of [0.12, 0.17, 0.8]) g.fillRect(x + 2, 256 - h * f - 2, w - 6, 2.5);
    if (r() < 0.5) { g.fillStyle = 'rgba(220,190,120,0.7)'; g.fillRect(x + w * 0.3, 256 - h * 0.55, w * 0.35, h * 0.2); }
    x += w;
  }
  return ctex(c);
}
function mapTex() {               // the route, on old paper
  const [c, g] = cv(1024, 640), r = rng(5);
  g.fillStyle = '#d9c9a0'; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(120,90,40,${r() * 0.06})`; g.fillRect(r() * 1024, r() * 640, 2 + r() * 8, 2 + r() * 8); }
  g.strokeStyle = '#7a6a48'; g.lineWidth = 2; g.fillStyle = '#b9c7b0';
  g.beginPath(); g.moveTo(0, 470); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, 470 + Math.sin(x * 0.011) * 40 + Math.sin(x * 0.037) * 14); g.lineTo(1024, 640); g.lineTo(0, 640); g.fill(); g.stroke();
  g.strokeStyle = '#8a3a20'; g.lineWidth = 4; g.setLineDash([14, 8]); g.beginPath(); g.moveTo(60, 120);
  g.bezierCurveTo(300, 60, 380, 380, 620, 300); g.bezierCurveTo(800, 240, 860, 420, 980, 380); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#3a2a18'; g.font = 'italic 30px Georgia'; for (const [x, y, s] of [[60, 108, 'Kingsbridge'], [600, 285, 'Hollow Vale'], [900, 360, 'the coast']]) { g.beginPath(); g.arc(x, y + 12, 7, 0, 7); g.fill(); g.fillText(s, x + 14, y); }
  g.strokeStyle = '#5a4a30'; g.lineWidth = 3; g.strokeRect(14, 14, 996, 612);
  g.translate(900, 110); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(10, -60); g.lineTo(-10, -60); g.fill(); }
  return ctex(c);
}
function checkerTex(n = 8, a = '#e8dcc0', b = '#3a2414') {
  const [c, g] = cv(256, 256); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * 256 / n, j * 256 / n, 256 / n, 256 / n); }
  return ctex(c);
}
function backgammonTex() {
  const [c, g] = cv(512, 384); g.fillStyle = '#5a3418'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#d8c8a0'; g.fillRect(20, 20, 472, 344);
  for (let i = 0; i < 12; i++) { const x = 30 + i * 38 + (i >= 6 ? 20 : 0); g.fillStyle = i % 2 ? '#7a2a1a' : '#2a3a2a';
    g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 34, 22); g.lineTo(x + 17, 170); g.fill(); g.beginPath(); g.moveTo(x, 362); g.lineTo(x + 34, 362); g.lineTo(x + 17, 214); g.fill(); }
  g.fillStyle = '#5a3418'; g.fillRect(246, 20, 20, 344); return ctex(c);
}
function jigsawTex() {
  const [c, g] = cv(512, 384), r = rng(9);
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#6a8ab0'); gr.addColorStop(0.55, '#e0b080'); gr.addColorStop(0.56, '#4a6a3a'); gr.addColorStop(1, '#2a3a22');
  g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, 512, 384); g.fillStyle = gr; g.fillRect(40, 40, 340, 250);
  for (let i = 0; i < 60; i++) { g.fillStyle = `hsl(${r() * 360},40%,${40 + r() * 30}%)`; g.save(); g.translate(400 + r() * 100, 30 + r() * 330); g.rotate(r() * 6); g.fillRect(-12, -12, 24, 24); g.restore(); }
  g.strokeStyle = 'rgba(0,0,0,0.35)'; for (let x = 40; x <= 380; x += 34) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 290); g.stroke(); } for (let y = 40; y <= 290; y += 31) { g.beginPath(); g.moveTo(40, y); g.lineTo(380, y); g.stroke(); }
  return ctex(c);
}
function keysTex() {
  const [c, g] = cv(1024, 64); g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#7a7468';
  for (let i = 0; i <= 52; i++) g.fillRect(i * 1024 / 52, 0, 1.5, 64);
  g.fillStyle = '#0a0a0a'; for (let i = 0; i < 52; i++) { const n = i % 7; if (n === 2 || n === 6) continue; g.fillRect((i + 0.68) * 1024 / 52, 0, 1024 / 52 * 0.62, 38); }
  return ctex(c);
}
// one atlas holds every brass plate: cabin numbers, room names, the car's name in each vestibule
function plates() {
  const [c, g] = cv(2048, 1024), cells = new Map(); let n = 0;
  const tex = ctex(c); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  function cell(text, wide) {
    const key = text + (wide ? '|w' : ''); if (cells.has(key)) return cells.get(key);
    const span = wide ? 2 : 1; if (n % 8 + span > 8) n += 8 - n % 8;
    const cx = (n % 8) * 256, cy = Math.floor(n / 8) * 64, w = 256 * span; n += span;
    const gr = g.createLinearGradient(0, cy, 0, cy + 64); gr.addColorStop(0, '#e9c47a'); gr.addColorStop(0.5, '#b8873e'); gr.addColorStop(1, '#8a6228');
    g.fillStyle = gr; g.fillRect(cx + 2, cy + 2, w - 4, 60); g.strokeStyle = '#5a3a14'; g.lineWidth = 2; g.strokeRect(cx + 6, cy + 6, w - 12, 52);
    g.fillStyle = '#2a1a08'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${wide ? 30 : 28}px Georgia, serif`;
    g.fillText(text, cx + w / 2, cy + 33, w - 24);
    const r = { u0: cx / 2048, u1: (cx + w) / 2048, v0: 1 - (cy + 64) / 1024, v1: 1 - cy / 1024, wide }; cells.set(key, r); return r;
  }
  return { tex, cell };
}

export function buildTrain(scene, R, status) {
  // ---------- materials: the compartment's, and a few more ----------
  status('panelling the rest of the train');
  const M = { ...R };
  const v2 = (k) => new THREE.Vector2(k, k);
  M.oak = new THREE.MeshPhysicalMaterial({ ...T.maps(T.oak(512, 512), [1, 1]), clearcoat: 0.5, clearcoatRoughness: 0.2, normalScale: v2(0.3) });
  M.walnutLight = new THREE.MeshPhysicalMaterial({ ...T.maps(T.walnut(512, 512, [0.40, 0.23, 0.11]), [1, 1]), clearcoat: 0.55, clearcoatRoughness: 0.2, normalScale: v2(0.35) });
  const carpet = (tone, gold) => new THREE.MeshStandardMaterial({ ...T.maps(T.carpet(512, 512, tone, gold, 8), [2.2, 4.4]), normalScale: v2(0.8) });
  status('weaving more carpet');
  M.carpetBlue = carpet([0.035, 0.05, 0.13], [0.5, 0.42, 0.22]);
  M.carpetGreen = carpet([0.04, 0.1, 0.06], [0.52, 0.44, 0.2]);
  M.lino = new THREE.MeshStandardMaterial({ ...T.maps(T.speckle(256, 0.12), [1, 1]), color: 0x4a443c, roughness: 0.75 });
  M.paint = new THREE.MeshStandardMaterial({ color: 0xd8cfb8, roughness: 0.5 });
  M.steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, metalness: 0.85, roughness: 0.32 });
  M.machine = new THREE.MeshStandardMaterial({ color: 0x46564e, metalness: 0.35, roughness: 0.5 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 0.9 });
  M.felt = new THREE.MeshStandardMaterial({ color: 0x1b5235, roughness: 1 });
  M.piano = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.03 });
  M.white = new THREE.MeshStandardMaterial({ color: 0xefede8, roughness: 0.45 });
  M.towel = new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 1 });
  M.cushion = new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.45, 0.38, 0.26]), [3, 3]) });
  M.velvet = new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.1, 0.22, 0.15]), [3, 3]) });
  M.duvet = new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.86, 0.83, 0.76]), [3, 3]) });
  M.blanket = new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.12, 0.2, 0.3]), [3, 3]) });
  M.cedar = new THREE.MeshStandardMaterial({ ...T.maps(T.oak(512, 512), [1, 1]), color: new THREE.Color(1.9, 1.45, 1.05), roughness: 0.7 });
  M.tileGreen = new THREE.MeshPhysicalMaterial({ ...T.maps(T.tile(512, 512, [0.5, 0.66, 0.6], 6, 12), [1, 1]), clearcoat: 1, clearcoatRoughness: 0.08 });
  M.bellows = new THREE.MeshStandardMaterial({ color: 0x242322, roughness: 0.85 });
  M.books = new THREE.MeshStandardMaterial({ map: booksTex(), roughness: 0.8 });
  M.map = new THREE.MeshStandardMaterial({ map: mapTex(), roughness: 0.85 });
  M.chess = new THREE.MeshPhysicalMaterial({ map: checkerTex(), roughness: 0.3, clearcoat: 0.6 });
  M.backgammon = new THREE.MeshStandardMaterial({ map: backgammonTex(), roughness: 0.5 });
  M.jigsaw = new THREE.MeshStandardMaterial({ map: jigsawTex(), roughness: 0.8 });
  M.keys = new THREE.MeshStandardMaterial({ map: keysTex(), roughness: 0.35 });
  M.amber = new THREE.MeshPhysicalMaterial({ color: 0x6a2c08, roughness: 0.08, clearcoat: 1 });
  M.bottleG = new THREE.MeshPhysicalMaterial({ color: 0x1a3418, roughness: 0.08, clearcoat: 1 });
  M.bottleC = new THREE.MeshPhysicalMaterial({ color: 0xb8c4c0, roughness: 0.05, clearcoat: 1, metalness: 0.2 });
  M.ember = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.1, 0.25) });
  M.ledG = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.5, 0.4) });
  M.ledR = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 0.2, 0.1) });
  M.screen = new THREE.MeshStandardMaterial({ color: 0x0a1418, roughness: 0.2, emissive: 0x1a3a40, emissiveIntensity: 0.6 });
  M.matA = new THREE.MeshStandardMaterial({ color: 0x5a3a6a, roughness: 0.95 });
  M.matB = new THREE.MeshStandardMaterial({ color: 0x2a5a5a, roughness: 0.95 });
  M.flower = new THREE.MeshStandardMaterial({ color: 0xa8182a, roughness: 0.6 });
  M.leaf = new THREE.MeshStandardMaterial({ color: 0x2a4a1e, roughness: 0.7 });
  M.dome = new THREE.MeshStandardMaterial({ color: 0xf8f2e4, roughness: 0.25, emissive: 0xffd6a0, emissiveIntensity: 1.6, side: THREE.DoubleSide });
  M.globe = new THREE.MeshStandardMaterial({ color: 0xfaf2e0, roughness: 0.3, emissive: 0xffc890, emissiveIntensity: 1.8 });
  M.shade = R.mShade.clone();            // the compartment's lamp switches its own shade off; these stay lit
  M.frost = new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.35, emissive: 0x9a8a70, emissiveIntensity: 0.25 });
  M.mirror = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.04 });
  const PL = plates();
  M.plate = new THREE.MeshStandardMaterial({ map: PL.tex, metalness: 0.6, roughness: 0.35 });
  const paintings = [T.painting(), T.painting()].map((t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
  const style = {
    staff: { wall: M.paint, trim: M.oak, floor: M.lino, corr: M.lino },
    sleeper: { wall: M.walnutLight, trim: M.mWalnutDark, floor: M.carpetBlue, corr: M.carpetBlue },
    social: { wall: M.mWalnut, trim: M.mWalnutDark, floor: M.mCarpet, corr: M.mCarpet },
    well: { wall: M.oak, trim: M.mWalnutDark, floor: M.carpetGreen, corr: M.carpetGreen },
    suite: { wall: M.mWalnut, trim: M.mWalnutDark, floor: M.mCarpet, corr: M.mCarpet },
  };

  // ---------- building blocks, in the car's own frame (x, y, u) ----------
  let c = null;                 // the car being built
  const gcache = new Map();
  const BOX = (w, h, d) => { const k = `b${w},${h},${d}`; if (!gcache.has(k)) gcache.set(k, new THREE.BoxGeometry(w, h, d)); return gcache.get(k); };
  const RB = (w, h, d, r) => { const k = `r${w},${h},${d},${r}`; if (!gcache.has(k)) gcache.set(k, roundedBox(w, h, d, r, 2)); return gcache.get(k); };
  const CYL = (a, b, h, s = 16) => { const k = `c${a},${b},${h},${s}`; if (!gcache.has(k)) gcache.set(k, new THREE.CylinderGeometry(a, b, h, s)); return gcache.get(k); };
  const SPH = (r, s = 12) => { const k = `s${r},${s}`; if (!gcache.has(k)) gcache.set(k, new THREE.SphereGeometry(r, s, Math.max(6, s * 0.7 | 0))); return gcache.get(k); };
  function put(parent, geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
  // world-placed parts
  const mesh = (geo, mat, x, y, u) => put(c.g, geo, mat, x, y, c.Z(u));
  const box = (w, h, d, mat, x, y, u) => mesh(BOX(w, h, d), mat, x, y, u);
  const rbox = (w, h, d, r, mat, x, y, u) => mesh(RB(w, h, d, r), mat, x, y, u);
  const cyl = (a, b, hh, mat, x, y, u, s) => mesh(CYL(a, b, hh, s), mat, x, y, u);
  // parts of a piece of furniture, in its own frame (front = +z), then the piece put in place
  const pb = (p, w, h, d, mat, x, y, z) => put(p, BOX(w, h, d), mat, x, y, z);
  const prb = (p, w, h, d, r, mat, x, y, z) => put(p, RB(w, h, d, r), mat, x, y, z);
  const pc = (p, a, b, hh, mat, x, y, z, s) => put(p, CYL(a, b, hh, s), mat, x, y, z);
  function place(p, x, u, face = 0, y = 0) { p.position.set(x, y, c.Z(u)); p.rotation.y = face; c.g.add(p); return p; }
  const solid = (x0, u0, x1, u1) => c.solids.push([Math.min(x0, x1), c.Z(Math.max(u0, u1)), Math.max(x0, x1), c.Z(Math.min(u0, u1))]);
  // a footprint w (across the piece) by d (front to back), turned as the piece is
  function foot(x, u, w, d, face) { const s = Math.abs(Math.sin(face)) > 0.5; const a = (s ? d : w) / 2, b = (s ? w : d) / 2; solid(x - a, u - b, x + a, u + b); }
  function uvScale(g, sx, sy) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); return g; }
  function fix(x, y, u, k = 1) { c.fixtures.push({ p: new THREE.Vector3(x, y, c.Z(u)), k }); }

  // ---------- the shell: floor, vaulted ceiling, side walls with windows, end walls, partitions ----------
  function floor(mat, u0, u1, x0 = XC, x1 = XW, tile = mat === M.lino || mat === M.rubber ? [1.4, 1.4] : [2.6, 5.2]) {
    const g = uvScale(new THREE.PlaneGeometry(x1 - x0, u1 - u0), (x1 - x0) / tile[0], (u1 - u0) / tile[1]);
    const m = mesh(g, mat, (x0 + x1) / 2, 0, (u0 + u1) / 2); m.rotation.x = -Math.PI / 2; m.castShadow = false;
  }
  function ceiling(u0, u1) {
    const half = Math.asin(HW / VR), g = new THREE.CylinderGeometry(VR, VR, u1 - u0, 40, 1, true, -half, half * 2);
    g.rotateX(-Math.PI / 2); uvScale(g, (2 * HW) / 2.6, (u1 - u0) / 5.2);
    const m = new THREE.Mesh(g, M.mCeil); m.receiveShadow = true; m.position.set(CX, H - VR * Math.cos(half), c.Z((u0 + u1) / 2)); c.g.add(m);
    for (const xx of [XW - 0.03, XC + 0.03]) rbox(0.06, 0.09, u1 - u0, 0.02, c.st.trim, xx, H - 0.04, (u0 + u1) / 2);
  }
  // a run of wall panels along the train (none longer than about 2.6 m: the veneer is painted per panel)
  function runZ(x, u0, u1, y0, y1, mat, th = WT) {
    if (u1 - u0 < 0.005 || y1 - y0 < 0.005) return;
    const n = Math.ceil((u1 - u0) / 2.6 - 1e-6);
    for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; box(th, y1 - y0, b - a, mat, x, (y0 + y1) / 2, (a + b) / 2); }
  }
  const curtGeo = {};
  function curtainGeo(side) {
    if (curtGeo[side]) return curtGeo[side];
    const cw = 0.3, ch = 1.55, geo = new THREE.PlaneGeometry(cw, ch, 12, 14), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / cw + 0.5, v = pos.getY(i) / ch + 0.5, tie = Math.exp(-Math.pow((v - 0.38) * 4, 2));
      pos.setXYZ(i, (u - 0.5) * cw * (1 - tie * 0.55) + side * tie * 0.04, pos.getY(i), Math.sin(u * Math.PI * 7) * 0.03 * (1 + tie) + 0.02);
    }
    geo.computeVertexNormals(); return (curtGeo[side] = geo);
  }
  let seed = 11;
  // side: +1 the compartment's window side (x = XW), -1 the corridor side (x = XC)
  function windowAt(side, u0, u1, s, t, o = {}) {
    const len = u1 - u0, uc = (u0 + u1) / 2, xin = side > 0 ? XW : XC, xf = xin + side * 0.05, fr = 0.06;
    rbox(0.16, fr, len + fr * 2, 0.015, M.mWalnutDark, xf, s - fr / 2 + 0.005, uc);
    rbox(0.16, fr, len + fr * 2, 0.015, M.mWalnutDark, xf, t + fr / 2 - 0.005, uc);
    rbox(0.16, t - s, fr, 0.015, M.mWalnutDark, xf, (s + t) / 2, u0 - fr / 2 + 0.005);
    rbox(0.16, t - s, fr, 0.015, M.mWalnutDark, xf, (s + t) / 2, u1 + fr / 2 - 0.005);
    if (!o.door) rbox(0.14, 0.03, len + 0.2, 0.01, M.mWalnutDark, xin - side * 0.04, s - 0.005, uc);
    const gx = xin + side * 0.09, geo = new THREE.PlaneGeometry(len, t - s);
    const p = new THREE.Mesh(geo, M.mGlass); p.rotation.y = -Math.PI / 2; p.position.set(gx, (s + t) / 2, c.Z(uc)); p.renderOrder = 2; p.userData.keep = true; c.g.add(p);
    const dm = new THREE.Mesh(geo, makeDrops(len, t - s, (seed += 7.31))); dm.rotation.y = -Math.PI / 2; dm.position.set(gx + side * 0.004, (s + t) / 2, c.Z(uc));
    dm.renderOrder = 1; dm.visible = false; dm.userData.keep = true; c.g.add(dm); c.drops.push(dm);
    if (o.curtains) {
      for (const end of [-1, 1]) {      // end -1 at the window's lower z
        const zEnd = end < 0 ? c.Z(u1) - 0.08 : c.Z(u0) + 0.08;
        const m = new THREE.Mesh(curtainGeo(side > 0 ? end : -end), M.mCurtain); m.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        m.scale.y = (t - s + 0.73) / 1.73; m.position.set(xin - side * 0.06, t + 0.11 - 1.55 * m.scale.y / 2, zEnd); m.castShadow = m.receiveShadow = true; c.g.add(m);
      }
      rbox(0.12, 0.14, len + 0.6, 0.02, M.mWalnutDark, xin - side * 0.06, Math.min(t + 0.13, H - 0.1), uc);
    }
    if (o.door) {        // an outside door: a frame round the whole leaf, a grab rail
      const df = (w, h, d, x, y, u) => box(w, h, d, M.mBrass, x, y, u);
      const xd = xin - side * 0.005, ua = u0 - 0.12, ub = u1 + 0.12;
      df(0.012, 1.95, 0.02, xd, 0.98, ua); df(0.012, 1.95, 0.02, xd, 0.98, ub); df(0.012, 0.02, ub - ua, xd, 1.95, (ua + ub) / 2);
      df(0.012, 0.02, ub - ua, xd, 0.02, (ua + ub) / 2);
      box(0.012, s - 0.08, len + 0.2, c.st.trim, xd, s / 2, uc);
      const rail = cyl(0.014, 0.014, 0.6, M.mBrass, xin - side * 0.06, 1.1, ub + 0.08); rail.castShadow = false;
    }
  }
  // wins: [{u0, u1, s?, t?, door?, curtains?}]
  function sideWall(side, u0, u1, wins = [], o = {}) {
    const xin = side > 0 ? XW : XC, xw = xin + side * WT / 2, mat = o.wall || c.st.wall;
    const ws = wins.filter((w) => w.u1 > u0 && w.u0 < u1).sort((a, b) => a.u0 - b.u0);
    let at = u0;
    for (const w of ws) {
      const s = w.s ?? o.s ?? SILL, t = w.t ?? o.t ?? WTOP;
      runZ(xw, at, w.u0, 0, H + 0.03, mat); runZ(xw, w.u0, w.u1, 0, s, mat); runZ(xw, w.u0, w.u1, t, H + 0.03, mat);
      windowAt(side, w.u0, w.u1, s, t, { curtains: w.curtains ?? o.curtains, door: w.door });
      at = w.u1;
    }
    runZ(xw, at, u1, 0, H + 0.03, mat);
    box(0.025, 0.08, u1 - u0, c.st.trim, xin - side * 0.012, 0.04, (u0 + u1) / 2);       // skirting
    solid(xin, u0, xin + side * 0.15, u1);
  }
  // a wall along the train inside it (the corridor wall): doorways [{u0, u1}]
  function longWall(x, u0, u1, doors = [], mat = c.st.wall, top = vaultY(x) + 0.01) {
    const ds = doors.filter((d) => d.u1 > u0 && d.u0 < u1).sort((a, b) => a.u0 - b.u0);
    let at = u0;
    for (const d of ds) {
      runZ(x, at, d.u0, 0, top, mat); runZ(x, d.u0, d.u1, DH, top, mat);
      for (const s of [-1, 1]) {          // door frames on both faces
        const xf = x + s * 0.05;
        box(0.03, DH + 0.05, 0.05, c.st.trim, xf, (DH + 0.05) / 2, d.u0 - 0.02); box(0.03, DH + 0.05, 0.05, c.st.trim, xf, (DH + 0.05) / 2, d.u1 + 0.02);
        box(0.03, 0.06, d.u1 - d.u0 + 0.1, c.st.trim, xf, DH + 0.03, (d.u0 + d.u1) / 2);
      }
      if (at < d.u0) solid(x - WT / 2, at, x + WT / 2, d.u0);
      at = d.u1;
    }
    runZ(x, at, u1, 0, top, mat); if (at < u1) solid(x - WT / 2, at, x + WT / 2, u1);
    for (const s of [-1, 1]) { box(0.02, 0.08, u1 - u0, c.st.trim, x + s * 0.05, 0.04, (u0 + u1) / 2); }
    // (the skirting runs on through the doorways: it's a sill there, 8 cm high)
  }
  // a wall across the train at u, from xa to xb, its top following the vault; door: [x0, x1] or null; win: a window in it
  function crossWall(u, xa, xb, door = null, mat = c.st.wall, win = null) {
    const s = new THREE.Shape(); s.moveTo(xa, 0);
    if (door) { s.lineTo(door[0], 0); s.lineTo(door[0], door[2] || DH); s.lineTo(door[1], door[2] || DH); s.lineTo(door[1], 0); }
    s.lineTo(xb, 0);
    for (let i = 0; i <= 16; i++) { const x = xb + (xa - xb) * i / 16; s.lineTo(x, vaultY(x) + 0.01); }
    if (win) { const hp = new THREE.Path(); hp.moveTo(win[0], win[2]); hp.lineTo(win[1], win[2]); hp.lineTo(win[1], win[3]); hp.lineTo(win[0], win[3]); hp.lineTo(win[0], win[2]); s.holes.push(hp); }
    const g = new THREE.ExtrudeGeometry(s, { depth: WT, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -WT / 2);
    mesh(g, mat, 0, 0, u);
    for (const f of [-1, 1]) {
      const uf = u + f * 0.05;
      if (door) {
        box(0.05, (door[2] || DH) + 0.05, 0.03, c.st.trim, door[0] - 0.02, ((door[2] || DH) + 0.05) / 2, uf); box(0.05, (door[2] || DH) + 0.05, 0.03, c.st.trim, door[1] + 0.02, ((door[2] || DH) + 0.05) / 2, uf);
        box(door[1] - door[0] + 0.1, 0.06, 0.03, c.st.trim, (door[0] + door[1]) / 2, (door[2] || DH) + 0.03, uf);
        if (door[0] > xa) box(door[0] - xa, 0.08, 0.02, c.st.trim, (xa + door[0]) / 2, 0.04, u + f * 0.045);
        if (door[1] < xb) box(xb - door[1], 0.08, 0.02, c.st.trim, (door[1] + xb) / 2, 0.04, u + f * 0.045);
      } else box(xb - xa, 0.08, 0.02, c.st.trim, (xa + xb) / 2, 0.04, u + f * 0.045);
    }
    if (door) { if (door[0] > xa) solid(xa, u - WT / 2, door[0], u + WT / 2); if (door[1] < xb) solid(door[1], u - WT / 2, xb, u + WT / 2); }
    else solid(xa, u - WT / 2, xb, u + WT / 2);
  }
  // the gangway doors at each end of a car: they slide aside as you come up to them
  function endWall(u, kind) {
    const f = u < 1 ? 1 : -1;                         // which way is into the car (+u at the front end)
    const uw = u - f * WT / 2;
    if (kind === 'blank') {                            // the front of car 2: the locomotive's behind it
      crossWall(uw, XC - WT, XW + WT, null, M.paint);
      const d = new THREE.Group(); prb(d, 0.82, 1.98, 0.04, 0.01, M.steel, 0, 0.99, 0); pb(d, 0.7, 0.012, 0.01, M.machine, 0, 1.0, 0.025);
      pc(d, 0.012, 0.012, 0.3, M.steel, 0.3, 1.05, 0.05);
      const xd = (XC + XK) / 2;           // at the end of the walkway
      place(d, xd, u + f * 0.025, f > 0 ? F_BACK : F_FWD);
      const pl = plate('LOCOMOTIVE · NO ENTRY', true); pl.position.set(xd, 1.62, c.Z(u + f * 0.05)); pl.rotation.y = f > 0 ? Math.PI : 0;
      return;
    }
    if (kind === 'window') {                           // the back of the last car: a big window onto the line
      const w = [CX - 1.1, CX + 1.1, 0.78, 1.95];
      crossWall(uw, XC - WT, XW + WT, null, c.st.wall, w);
      const fr = 0.06, uf = u + f * 0.02;
      for (const [ww, hh, x, y] of [[w[1] - w[0] + fr * 2, fr, CX, w[2] - fr / 2], [w[1] - w[0] + fr * 2, fr, CX, w[3] + fr / 2], [fr, w[3] - w[2], w[0] - fr / 2, (w[2] + w[3]) / 2], [fr, w[3] - w[2], w[1] + fr / 2, (w[2] + w[3]) / 2]]) rbox(ww, hh, 0.16, 0.015, M.mWalnutDark, x, y, uf - f * 0.04);
      rbox(w[1] - w[0] + 0.2, 0.03, 0.16, 0.01, M.mWalnutDark, CX, w[2] - 0.005, u + f * 0.06);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w[1] - w[0], w[3] - w[2]), M.mGlass); p.position.set(CX, (w[2] + w[3]) / 2, c.Z(u - f * 0.03)); p.renderOrder = 2; p.userData.keep = true; c.g.add(p);
      return;
    }
    const dw = 0.85, d0 = CX - dw / 2, d1 = CX + dw / 2;
    crossWall(uw, XC - WT, XW + WT, [d0, d1], c.st.wall);
    // the sliding leaf, on the car's side of the wall
    const leaf = new THREE.Group(); leaf.userData.keep = true;
    prb(leaf, dw + 0.04, DH + 0.02, 0.04, 0.008, M.mWalnut, 0, (DH + 0.02) / 2, 0);
    const fz = new THREE.Mesh(BOX(0.5, 0.9, 0.012), M.frost); fz.position.set(0, 1.35, 0); leaf.add(fz);
    for (const [w, h, x, y] of [[0.54, 0.025, 0, 1.81], [0.54, 0.025, 0, 0.89], [0.025, 0.94, -0.26, 1.35], [0.025, 0.94, 0.26, 1.35]]) { pb(leaf, w, h, 0.05, M.mBrass, x, y, 0); }
    pb(leaf, dw - 0.06, 0.18, 0.046, M.mBrass, 0, 0.12, 0);             // kick plate
    pb(leaf, 0.04, 0.3, 0.06, M.mBrass, -dw / 2 + 0.08, 1.05, 0);       // pull
    const zLeaf = c.Z(u + f * 0.03);
    leaf.position.set(CX, 0, zLeaf); c.g.add(leaf);
    c.doors.push({ leaf, x: CX, z: zLeaf, k: 0, box: [d0, Math.min(zLeaf, c.Z(u)) - 0.03, d1, Math.max(zLeaf, c.Z(u)) + 0.03] });
  }
  function gangway() {             // the covered way from this car's back to the next car's front
    const u0 = LEN + WT, u1 = PITCH - WT, uc = (u0 + u1) / 2, L = u1 - u0;
    box(1.02, 0.04, L + 0.02, M.steel, CX, -0.02, uc);
    box(1.04, 0.04, L + 0.02, M.bellows, CX, 2.1, uc);
    for (const s of [-1, 1]) {
      box(0.04, 2.12, L + 0.02, M.bellows, CX + s * 0.5, 1.06, uc);
      for (let i = 0; i < 5; i++) box(0.03, 2.08, 0.04, M.rubber, CX + s * 0.47, 1.05, u0 + 0.08 + i * (L - 0.16) / 4);
      solid(CX + s * 0.46, u0 - 0.1, CX + s * 0.6, u1 + 0.1);
    }
    for (let i = 0; i < 5; i++) box(0.94, 0.03, 0.04, M.rubber, CX, 2.07, u0 + 0.08 + i * (L - 0.16) / 4);
    const lamp = box(0.3, 0.02, 0.12, M.dome, CX, 2.075, uc); lamp.castShadow = false;
    fix(CX, 1.95, uc, 0.5);
  }
  function dome(x, u, k = 1) {
    const y = vaultY(x) - 0.01;
    const d = mesh(new THREE.SphereGeometry(0.14, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.dome, x, y, u); d.scale.y = 0.42; d.castShadow = false;
    const r = mesh(new THREE.TorusGeometry(0.14, 0.007, 6, 32), M.mBrass, x, y, u); r.rotation.x = Math.PI / 2; r.castShadow = false;
    fix(x, y - 0.14, u, k);
  }
  function plate(text, wide) {
    const r = PL.cell(text, wide), g = new THREE.PlaneGeometry(wide ? 0.44 : 0.2, 0.055);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, r.u0 + (r.u1 - r.u0) * uv.getX(i), r.v0 + (r.v1 - r.v0) * uv.getY(i));
    const m = new THREE.Mesh(g, M.plate); m.castShadow = false; m.receiveShadow = true; c.g.add(m); return m;
  }
  // a plate on a wall along the train (x = the wall's face, facing +x or -x)
  function plateZ(text, x, y, u, facing, wide) { const m = plate(text, wide); m.position.set(x, y, c.Z(u)); m.rotation.y = facing > 0 ? Math.PI / 2 : -Math.PI / 2; return m; }
  // a plate on a wall across the train (facing +u, towards the back, or -u)
  function plateX(text, x, y, u, facing, wide) { const m = plate(text, wide); m.position.set(x, y, c.Z(u)); m.rotation.y = facing > 0 ? Math.PI : 0; return m; }
  function picture(x, y, u, face, w = 0.5, h = 0.38) {
    const p = new THREE.Group();
    put(p, new THREE.PlaneGeometry(w, h), paintings[(seed | 0) % 2], 0, 0, 0.012);
    for (const [fw, fh, fx, fy] of [[w + 0.08, 0.05, 0, h / 2 + 0.02], [w + 0.08, 0.05, 0, -h / 2 - 0.02], [0.05, h + 0.08, -w / 2 - 0.02, 0], [0.05, h + 0.08, w / 2 + 0.02, 0]]) prb(p, fw, fh, 0.04, 0.01, M.mBrass, fx, fy, 0.02);
    seed += 1; place(p, x, u, face, y);
  }

  // ---------- furniture ----------
  function armchair(x, u, face, mt = M.mTuft, mh = M.mHide) {
    const p = new THREE.Group();
    prb(p, 0.66, 0.12, 0.66, 0.02, M.mWalnutDark, 0, 0.06, 0); prb(p, 0.66, 0.24, 0.64, 0.05, mh, 0, 0.24, -0.01);
    prb(p, 0.5, 0.13, 0.56, 0.06, mt, 0, 0.41, 0.03);
    prb(p, 0.6, 0.72, 0.16, 0.07, mt, 0, 0.72, -0.27).rotation.x = -0.12;
    for (const s of [-1, 1]) { prb(p, 0.1, 0.36, 0.64, 0.05, mh, s * 0.29, 0.48, -0.01); prb(p, 0.12, 0.04, 0.22, 0.015, M.mWalnutDark, s * 0.29, 0.67, 0.18); }
    pb(p, 0.3, 0.2, 0.012, M.mLinen, 0, 1.0, -0.34).rotation.x = -0.12;
    place(p, x, u, face); foot(x, u, 0.66, 0.66, face); return p;
  }
  function sofa(x, u, len, face, mt = M.mTuft, mh = M.mHide) {
    const p = new THREE.Group();
    prb(p, len, 0.12, 0.8, 0.02, M.mWalnutDark, 0, 0.06, 0); prb(p, len, 0.26, 0.78, 0.05, mh, 0, 0.25, 0);
    const n = Math.max(1, Math.round((len - 0.28) / 0.7));
    for (let i = 0; i < n; i++) prb(p, (len - 0.28) / n - 0.03, 0.13, 0.6, 0.06, mt, -len / 2 + 0.14 + (len - 0.28) * (i + 0.5) / n, 0.43, 0.06);
    prb(p, len - 0.2, 0.52, 0.17, 0.07, mt, 0, 0.72, -0.3).rotation.x = -0.1;
    for (const s of [-1, 1]) prb(p, 0.14, 0.46, 0.8, 0.05, mh, s * (len / 2 - 0.07), 0.45, 0);
    place(p, x, u, face); foot(x, u, len, 0.8, face); return p;
  }
  function chair(x, u, face, seatMat = M.mTuft) {         // a dining chair
    const p = new THREE.Group();
    for (const [a, b] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) pb(p, 0.035, 0.45, 0.035, M.mWalnutDark, a, 0.225, b);
    prb(p, 0.46, 0.08, 0.46, 0.03, seatMat, 0, 0.48, 0);
    prb(p, 0.44, 0.5, 0.06, 0.03, seatMat, 0, 0.8, -0.21).rotation.x = -0.08;
    pb(p, 0.46, 0.04, 0.04, M.mWalnutDark, 0, 1.06, -0.23);
    place(p, x, u, face); foot(x, u, 0.48, 0.48, face); return p;
  }
  function table(x, u, w, d, h = 0.74, top = M.mWalnut, cloth = false, face = 0) {
    const p = new THREE.Group();
    if (cloth) { pb(p, w + 0.06, 0.02, d + 0.06, M.mLinen, 0, h, 0); pb(p, w + 0.04, 0.22, d + 0.04, M.mLinen, 0, h - 0.12, 0); }
    else prb(p, w, 0.04, d, 0.012, top, 0, h - 0.02, 0);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pb(p, 0.05, h - 0.04, 0.05, M.mWalnutDark, a * (w / 2 - 0.06), (h - 0.04) / 2, b * (d / 2 - 0.06));
    place(p, x, u, face); foot(x, u, w, d, face); return p;
  }
  function lampSmall(x, y, u, light = 0.35) {
    const p = new THREE.Group();
    pc(p, 0.06, 0.07, 0.02, M.mBrass, 0, 0.01, 0); pc(p, 0.012, 0.012, 0.26, M.mBrass, 0, 0.14, 0);
    const sh = put(p, new THREE.CylinderGeometry(0.07, 0.12, 0.15, 24, 1, true), M.shade, 0, 0.31, 0); sh.castShadow = false;
    place(p, x, u, 0, y); if (light) fix(x, y + 0.3, u, light); return p;
  }
  function floorLamp(x, u, light = 0.5) {
    const p = new THREE.Group();
    pc(p, 0.14, 0.16, 0.03, M.mBrass, 0, 0.015, 0); pc(p, 0.014, 0.014, 1.4, M.mBrass, 0, 0.72, 0);
    const sh = put(p, new THREE.CylinderGeometry(0.13, 0.2, 0.26, 24, 1, true), M.shade, 0, 1.45, 0); sh.castShadow = false;
    place(p, x, u); foot(x, u, 0.3, 0.3, 0); if (light) fix(x, 1.4, u, light);
  }
  function pendant(x, u, y = 1.75, light = 0.8) {
    const top = vaultY(x);
    const rod = cyl(0.006, 0.006, top - y - 0.1, M.mBrass, x, (top + y + 0.1) / 2, u, 6); rod.castShadow = false;
    const gl = mesh(SPH(0.1, 16), M.globe, x, y, u); gl.castShadow = false;
    cyl(0.04, 0.05, 0.05, M.mBrass, x, y + 0.11, u);
    fix(x, y - 0.05, u, light);
  }
  function bookcase(x, u0, u1, h, facing, depth = 0.3) {   // facing: +1 the shelves face +x
    const len = u1 - u0, uc = (u0 + u1) / 2, xc = x + facing * depth / 2;
    box(depth, h, len, M.mWalnutDark, x + facing * 0.01, h / 2, uc).scale.x = 0.06 / depth;     // back
    for (const uu of [u0, u1]) box(depth, h, 0.03, M.mWalnut, xc, h / 2, uu);
    const rows = Math.max(1, Math.floor((h - 0.1) / 0.36));
    for (let i = 0; i <= rows; i++) box(depth, 0.025, len, M.mWalnut, xc, 0.06 + i * (h - 0.1) / rows, uc);
    for (let i = 0; i < rows; i++) {
      const y0 = 0.075 + i * (h - 0.1) / rows, hh = (h - 0.1) / rows - 0.03;
      const g = uvScale(new THREE.PlaneGeometry(len - 0.04, hh), (len - 0.04) / 1.0 * (0.8 + (i % 3) * 0.1), 1);
      const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setX(j, uv.getX(j) + i * 0.37);
      const m = mesh(g, M.books, x + facing * (depth - 0.05), y0 + hh / 2, uc); m.rotation.y = facing > 0 ? Math.PI / 2 : -Math.PI / 2; m.castShadow = false;
    }
    box(depth + 0.02, 0.04, len + 0.04, M.mWalnutDark, xc, h + 0.02, uc);
    solid(x, u0, x + facing * depth, u1);
  }
  function bed(x, u, face, w = 1.6, len = 2.0) {          // head at the back (-z local)
    const p = new THREE.Group();
    prb(p, w + 0.1, 0.3, len, 0.03, M.mWalnutDark, 0, 0.15, 0);
    prb(p, w, 0.22, len - 0.08, 0.06, M.mLinen, 0, 0.41, 0.02);
    prb(p, w + 0.04, 0.08, len * 0.62, 0.04, M.duvet, 0, 0.55, len * 0.17);
    prb(p, w + 0.06, 0.03, 0.34, 0.015, M.velvet, 0, 0.6, len * 0.36);
    for (const s of [-1, 1]) prb(p, w / 2 - 0.08, 0.14, 0.36, 0.06, M.mLinen, s * w / 4, 0.6, -len / 2 + 0.3);
    prb(p, w + 0.14, 1.15, 0.1, 0.04, M.mTuft, 0, 0.75, -len / 2 - 0.02);
    place(p, x, u, face); foot(x, u, w + 0.1, len, face); return p;
  }
  function nightstand(x, u) { rbox(0.42, 0.55, 0.4, 0.015, M.mWalnut, x, 0.275, u); lampSmall(x, 0.55, u, 0.25); solid(x - 0.21, u - 0.2, x + 0.21, u + 0.2); }
  function basinUnit(x, u, face, w = 0.55) {
    const p = new THREE.Group();
    prb(p, w, 0.8, 0.45, 0.015, M.mWalnut, 0, 0.4, 0); prb(p, w + 0.03, 0.04, 0.48, 0.01, M.mMarble, 0, 0.82, 0.01);
    pc(p, 0.15, 0.11, 0.1, M.mPorcelain, 0, 0.86, 0.04, 24); pc(p, 0.01, 0.01, 0.16, M.mChrome, 0, 0.9, -0.17);
    pb(p, w - 0.06, 0.6, 0.01, M.mirror, 0, 1.4, -0.22); prb(p, w - 0.02, 0.64, 0.02, 0.008, M.mBrass, 0, 1.4, -0.235);
    place(p, x, u, face); foot(x, u, w, 0.48, face);
  }
  function toilet(x, u, face) {
    const p = new THREE.Group();
    pc(p, 0.15, 0.12, 0.38, M.mPorcelain, 0, 0.19, 0.05, 20); const s = put(p, new THREE.TorusGeometry(0.15, 0.03, 8, 20), M.mPorcelain, 0, 0.4, 0.05); s.rotation.x = Math.PI / 2;
    prb(p, 0.38, 0.36, 0.17, 0.03, M.mPorcelain, 0, 0.6, -0.17);
    place(p, x, u, face); foot(x, u, 0.4, 0.6, face);
  }
  function showerBox(x0, u0, x1, u1, tiles = M.mTile) {    // a tiled cubicle with a glass front at u1
    const tw = (w, h, x, y, u, ry) => { const g = uvScale(new THREE.PlaneGeometry(w, h), w / 0.9, h / 0.9); const m = mesh(g, tiles, x, y, u); m.rotation.y = ry; m.castShadow = false; };
    tw(u1 - u0, H, x0 + 0.002, H / 2, (u0 + u1) / 2, Math.PI / 2); tw(u1 - u0, H, x1 - 0.002, H / 2, (u0 + u1) / 2, -Math.PI / 2);
    rbox(x1 - x0 - 0.02, 0.06, u1 - u0 - 0.02, 0.01, M.mMarble, (x0 + x1) / 2, 0.03, (u0 + u1) / 2);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 1.9), M.mShowerGlass); g.position.set((x0 + x1) / 2, 1.0, c.Z(u1)); g.renderOrder = 2; g.userData.keep = true; c.g.add(g);
    cyl(0.1, 0.1, 0.012, M.mChrome, (x0 + x1) / 2, H - 0.15, (u0 + u1) / 2, 24);
    solid(x0, u0, x1, u1);
  }

  // ---------- the cars ----------
  const cars = [];
  const vestWins = (side) => [{ u0: 0.35, u1: 1.15, s: 0.98, t: 1.85, door: true }, { u0: LEN - 1.15, u1: LEN - 0.35, s: 0.98, t: 1.85, door: true }];
  function startCar(k, st) {
    const zf = carFront(k);
    c = { k, zf, g: new THREE.Group(), solids: [], fixtures: [], doors: [], drops: [], st: style[st], Z: (u) => zf - u };
    c.g.name = 'car' + k; scene.add(c.g);
    return c;
  }
  // the common shell: floors, ceiling, the two ends, and vestibules with their outside doors
  function shell(o) {
    const vf = o.vestF !== false, vr = true;
    const uA = vf ? 1.5 : 0, uB = o.vestRU ?? LEN - 1.5;
    if (vf) floor(M.lino, 0, uA);
    floor(M.lino, uB, LEN);
    ceiling(0, LEN);
    endWall(0, o.front || 'door');
    endWall(LEN, o.rear || 'door');
    if (o.rear !== 'window') gangway();
    // vestibule partitions: door ranges in x
    if (vf) crossWall(uA - WT / 2, XC, XW, o.vdF || [XC + 0.06, XK - 0.06]);
    crossWall(uB + WT / 2, XC, XW, o.vdR || [XC + 0.06, XK - 0.06]);
    // the car's name, facing each vestibule
    const name = `CAR ${c.k} · ${CARS[c.k].toUpperCase()}`;
    if (vf) plateX(name, (o.vdF || [XC + 0.06, XK - 0.06])[1] < XW - 0.8 ? 0.6 : -1.7, 1.62, uA - WT / 2 - 0.045, -1, true);
    plateX(name, (o.vdR || [XC + 0.06, XK - 0.06])[1] < XW - 0.8 ? 0.6 : -1.7, 1.62, uB + WT / 2 + 0.045, 1, true);
    if (vf) { dome(CX, 0.75, 0.6); }
    dome(CX, LEN - 0.75, 0.6);
    return { uA, uB };
  }
  // a car with a corridor on the -x side: rooms [{u0, u1, door: [u0, u1] | null, win: [[u0, u1]...], fill(room)}]
  function corridorCar(o, rooms) {
    const { uA, uB } = shell(o);
    floor(c.st.corr, uA, uB, XC, XK);
    // the window side: the vestibules' outside doors, then each room's windows
    const W = [...vestWins(1).filter((w) => o.vestF !== false || w.u0 > 10)];
    const Cw = [...vestWins(-1).filter((w) => o.vestF !== false || w.u0 > 10)];
    for (const r of rooms) for (const [a, b] of r.win || []) W.push({ u0: a, u1: b, curtains: r.curtains !== false });
    for (const [a, b] of o.corrWin || []) Cw.push({ u0: a, u1: b });
    if (!o.skipW) sideWall(1, 0, LEN, W); else { sideWall(1, 0, o.skipW[0], W); sideWall(1, o.skipW[1], LEN, W); }
    sideWall(-1, 0, LEN, Cw);
    const doors = rooms.filter((r) => r.door).map((r) => ({ u0: r.door[0], u1: r.door[1] }));
    if (!o.skipK) longWall(XK, uA, uB, doors);
    else { longWall(XK, uA, o.skipK[0], doors); longWall(XK, o.skipK[1], uB, doors); runZ(XK, o.skipK[0], o.skipK[1], H, vaultY(XK) + 0.01, c.st.wall); }
    for (let u = uA + 1.25; u < uB - 0.5; u += 2.5) dome((XC + XK) / 2, u, 0.7);
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      if (!r.noFloor) floor(r.floor || c.st.floor, r.u0, r.u1, XK, XW);
      if (i > 0 && !r.noWall) crossWall(r.u0, XK + WT / 2, XW, r.through || null);
      if (r.door && r.name) plateZ(r.name, XK - WT / 2 - 0.005, 1.6, r.door[0] - 0.22, -1);
      if (r.fill) r.fill(r);
      if (!r.noDome) dome((XK + XW) / 2, (r.u0 + r.u1) / 2, r.light ?? 1);
    }
    return { uA, uB };
  }
  // an open car (no corridor): windows both sides
  function openCar(o, winW, winC) {
    const { uA, uB } = shell(o);
    floor(c.st.floor, uA, uB);
    sideWall(1, 0, LEN, [...vestWins(1), ...winW.map(([a, b, s, t]) => ({ u0: a, u1: b, s, t, curtains: true }))], { curtains: true });
    sideWall(-1, 0, LEN, [...vestWins(-1), ...winC.map(([a, b, s, t]) => ({ u0: a, u1: b, s, t, curtains: true }))], { curtains: true });
    return { uA, uB };
  }
  const evenWins = (u0, u1, n, w) => Array.from({ length: n }, (_, i) => { const uc = u0 + (u1 - u0) * (i + 0.5) / n; return [uc - w / 2, uc + w / 2]; });

  // ---- 2: power and luggage. A walkway down the corridor side from the front wall (no way into the locomotive) ----
  status('loading the luggage car');
  startCar(2, 'staff');
  corridorCar({ vestF: false, front: 'blank', corrWin: evenWins(1, 21, 7, 0.7) }, [
    { u0: 0, u1: 7.6, door: [6.5, 7.3], name: 'Generators', win: [], noWall: true, fill: () => {
      for (const [uc, n] of [[2.2, 'Generator 1'], [5.0, 'Generator 2']]) {
        rbox(1.6, 1.45, 2.1, 0.03, M.machine, 0.0, 0.8, uc); box(1.7, 0.08, 2.3, M.steel, 0.0, 0.04, uc);
        for (let i = 0; i < 4; i++) cyl(0.13, 0.13, 0.25, M.steel, -0.35 + (i % 2) * 0.7, 1.62, uc - 0.6 + Math.floor(i / 2) * 1.2);
        const ex = cyl(0.08, 0.08, 0.6, M.rubber, 0.6, 1.9, uc); ex.rotation.x = Math.PI / 2;
        box(0.06, 0.5, 0.7, M.rubber, -0.83, 1.1, uc); for (let i = 0; i < 4; i++) mesh(SPH(0.015, 8), i % 2 ? M.ledG : M.ledR, -0.865, 1.2 - i * 0.08, uc - 0.2 + i * 0.1);
        plateZ(n, -0.87, 1.45, uc, -1); solid(-0.85, uc - 1.15, 0.85, uc + 1.15);
      }
      for (let u = 0.7; u < 7.2; u += 1.0) box(0.04, 0.5, 0.6, M.rubber, XW - 0.02, 1.4, u);       // louvres for the air
    } },
    { u0: 7.6, u1: 11.0, door: [7.9, 8.7], name: 'Tanks', win: [], fill: () => {
      for (const [uc, n] of [[9.0, 'WATER'], [10.2, 'FUEL']]) {
        cyl(0.5, 0.5, 1.85, M.steel, 0.35, 0.95, uc, 32); for (const y of [0.3, 1.0, 1.7]) cyl(0.51, 0.51, 0.05, M.machine, 0.35, y, uc, 32);
        plateZ(n, -0.16, 1.3, uc, -1); solid(-0.15, uc - 0.5, 0.85, uc + 0.5);
      }
      for (let i = 0; i < 3; i++) { const p = cyl(0.04, 0.04, 3.2, M.machine, -1.2, 1.9 - i * 0.12, 9.3); p.rotation.x = Math.PI / 2; }
    } },
    { u0: 11.0, u1: 21.5, door: [11.3, 12.1], name: 'Luggage hold', win: [[14.6, 16.6]], curtains: false, fill: () => {
      const r = rng(31), cases = [M.mHide, M.cushion, M.mTuft, M.blanket, M.velvet];
      const rack = (x0, x1, u0, u1) => {
        for (const y of [0.05, 0.7, 1.35]) box(x1 - x0, 0.03, u1 - u0, M.steel, (x0 + x1) / 2, y, (u0 + u1) / 2);
        for (const xx of [x0, x1]) for (const uu of [u0, u1]) box(0.04, 1.9, 0.04, M.steel, xx, 0.95, uu);
        for (const y of [0.07, 0.72, 1.37]) for (let u = u0 + 0.1; u < u1 - 0.5;) { const l = 0.45 + r() * 0.35, hh = 0.2 + r() * 0.28; rbox(x1 - x0 - 0.1, hh, l, 0.03, cases[Math.floor(r() * cases.length)], (x0 + x1) / 2, y + hh / 2 + 0.01, u + l / 2); u += l + 0.05; }
        solid(x0, u0, x1, u1);
      };
      rack(-1.26, -0.66, 12.6, 21.2); rack(0.7, 1.26, 11.3, 14.2); rack(0.7, 1.26, 17.0, 21.2);
      // the wide loading door: its frame, its two leaves
      for (const uu of [14.4, 16.8]) box(0.06, 2.0, 0.06, M.steel, XW - 0.03, 1.0, uu); box(0.06, 0.08, 2.5, M.steel, XW - 0.03, 2.0, 15.6);
      box(0.02, 0.8, 2.3, M.machine, XW - 0.02, 0.42, 15.6); cyl(0.015, 0.015, 2.2, M.steel, XW - 0.07, 1.0, 15.6).rotation.x = Math.PI / 2;
      plateZ('Loading door', XW - 0.03, 1.94, 15.6, -1);
    } },
  ]);
  cars.push(c);

  // ---- 3: crew car: eight two-berth cabins, a mess and a laundry ----
  status('making up the crew bunks');
  startCar(3, 'staff');
  {
    const rooms = [];
    for (let i = 0; i < 8; i++) {
      const u0 = 1.5 + i * 2.0, u1 = u0 + 2.0;
      rooms.push({ u0, u1, door: [u1 - 0.9, u1 - 0.2], name: `Crew ${i + 1}`, win: [[u0 + 0.5, u0 + 1.3]], floor: M.carpetBlue, fill: () => {
        const bu = u0 + 0.45;
        for (const y of [0.25, 1.25]) { box(1.95, 0.06, 0.8, M.oak, -0.28, y, bu); rbox(1.9, 0.14, 0.74, 0.04, M.mLinen, -0.28, y + 0.1, bu); rbox(1.4, 0.04, 0.76, 0.02, M.blanket, 0.0, y + 0.18, bu); rbox(0.4, 0.1, 0.55, 0.04, M.mLinen, -1.05, y + 0.22, bu); }
        box(0.04, 1.4, 0.8, M.oak, 0.71, 1.0, bu); for (let j = 0; j < 4; j++) box(0.04, 0.03, 0.04, M.steel, 0.74, 0.55 + j * 0.3, bu + 0.42);
        rbox(0.5, 1.9, 0.5, 0.01, M.oak, 1.03, 0.95, u1 - 0.32);
        solid(XK, u0, 0.73, u0 + 0.86); solid(0.78, u1 - 0.57, XW, u1);
      } });
    }
    rooms.push({ u0: 17.5, u1: 20.0, door: [17.7, 18.5], name: 'Crew mess', win: [[18.0, 19.6]], floor: M.lino, fill: () => {
      table(0.25, 18.9, 1.0, 1.6, 0.74, M.oak); for (const x of [-0.5, 1.0]) { box(0.36, 0.45, 1.5, M.oak, x, 0.225, 18.9); solid(x - 0.18, 18.15, x + 0.18, 19.65); }
      box(0.5, 0.9, 1.0, M.steel, -1.0, 0.45, 19.4); cyl(0.1, 0.1, 0.3, M.steel, -1.0, 1.05, 19.3);
    } });
    rooms.push({ u0: 20.0, u1: 21.5, door: [20.25, 21.0], name: 'Laundry', win: [], floor: M.lino, fill: () => {
      for (const u of [20.4, 21.05]) { box(0.6, 0.85, 0.6, M.white, 0.95, 0.425, u); const d = mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 24), M.mChrome, 0.64, 0.45, u); d.rotation.y = Math.PI / 2; const gl = mesh(new THREE.CircleGeometry(0.17, 24), M.rubber, 0.645, 0.45, u); gl.rotation.y = -Math.PI / 2; }
      solid(0.65, 20.1, XW, 21.4);
      for (const y of [1.2, 1.6]) box(0.4, 0.03, 1.2, M.oak, 1.08, y, 20.7); for (let i = 0; i < 5; i++) rbox(0.34, 0.1, 0.2, 0.03, M.towel, 1.08, 1.27, 20.25 + i * 0.22);
    } });
    corridorCar({ corrWin: evenWins(2, 21, 7, 0.8) }, rooms);
  }
  cars.push(c);

  // ---- 4–8: the sleepers, all alike: seven cabins, a shower and a WC ----
  for (let k = 4; k <= 8; k++) {
    status(`turning down sleeper car ${k - 3}`);
    startCar(k, 'sleeper');
    const rooms = [];
    for (let i = 0; i < 7; i++) {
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
    rooms.push({ u0: 19.0, u1: 20.25, door: [19.15, 19.9], name: 'Shower', win: [], light: 0.8, floor: M.lino, fill: () => showerBox(-0.2, 19.05, XW, 20.2) });
    rooms.push({ u0: 20.25, u1: 21.5, door: [20.4, 21.1], name: 'WC', win: [], light: 0.8, floor: M.lino, fill: () => { toilet(0.95, 21.15, F_FWD); basinUnit(1.05, 20.6, F_COR, 0.45); } });
    corridorCar({ corrWin: evenWins(1.5, 19, 7, 1.0) }, rooms);
    cars.push(c);
  }

  // ---- 9: the dining car: tables for four on one side, for two on the other; the galley behind ----
  status('laying the tables');
  startCar(9, 'social');
  {
    const saloon1 = 14.9;
    const { uA, uB } = shell({ vdF: [-0.85, 0.05], vdR: [XC + 0.06, XK - 0.06] });
    floor(c.st.floor, uA, saloon1); floor(c.st.floor, saloon1, uB, XC, XK); floor(M.lino, saloon1, uB, XK, XW);
    const T7 = Array.from({ length: 7 }, (_, i) => uA + 0.95 + i * (saloon1 - uA - 2.4) / 6);
    sideWall(1, 0, LEN, [...vestWins(1), ...T7.map((u) => ({ u0: u - 0.55, u1: u + 0.55, curtains: true })), { u0: 17.0, u1: 18.2 }, { u0: 19.4, u1: 20.6 }]);
    sideWall(-1, 0, LEN, [...vestWins(-1), ...T7.map((u) => ({ u0: u - 0.55, u1: u + 0.55, curtains: true })), { u0: 16.0, u1: 17.0 }, { u0: 18.6, u1: 19.6 }]);
    crossWall(saloon1, XC, XW, [XC + 0.06, XK - 0.06]);
    longWall(XK, saloon1, uB, [{ u0: 15.3, u1: 16.1 }]);
    plateZ('Galley · staff only', XK - WT / 2 - 0.005, 1.6, 16.35, -1, true);
    for (const u of T7) {
      // a table for four by the corridor-side wall, a table for two by the window
      table(-1.72, u, 0.95, 0.8, 0.74, M.mWalnut, true);
      for (const s of [-1, 1]) for (const x of [-1.95, -1.48]) chair(x, u + s * 0.62, s < 0 ? F_BACK : F_FWD);
      table(0.92, u, 0.6, 0.72, 0.74, M.mWalnut, true);
      for (const s of [-1, 1]) chair(0.92, u + s * 0.58, s < 0 ? F_BACK : F_FWD);
      for (const [x, n] of [[-1.72, 4], [0.92, 2]]) {
        lampSmall(x + (x < 0 ? -0.33 : 0.17), 0.75, u, 0.35);
        for (let i = 0; i < n; i++) { const px = x + (n === 4 ? (i % 2 ? 0.2 : -0.2) : 0) - (n === 2 ? 0.05 : 0), pu = u + (i < n / 2 ? -0.24 : 0.24); cyl(0.12, 0.1, 0.015, M.mPorcelain, px, 0.758, pu, 24); cyl(0.03, 0.025, 0.12, M.mShowerGlass, px + 0.14, 0.81, pu, 12).userData.keep = true; }
        cyl(0.02, 0.025, 0.14, M.mChrome, x + 0.05, 0.82, u, 10); mesh(SPH(0.035, 10), M.flower, x + 0.05, 0.92, u);
      }
      dome(-1.72, u, 0.7); dome(0.92, u, 0.7);
    }
    picture(0.7, 1.45, uA + WT / 2 + 0.01, F_BACK, 0.7, 0.5);
    // the galley: a prep counter along the corridor wall, stoves and the cold store by the window
    box(0.6, 0.9, 5.4, M.steel, XK + 0.36, 0.45, 18.6); box(0.62, 0.04, 5.4, M.steel, XK + 0.37, 0.92, 18.6); solid(XK, 15.9, XK + 0.68, 21.4);
    for (let i = 0; i < 6; i++) cyl(0.12, 0.11, 0.16, M.steel, XK + 0.35, 1.02, 16.4 + i * 0.85, 20);
    box(0.6, 0.9, 2.2, M.rubber, 1.0, 0.45, 16.3); for (let i = 0; i < 4; i++) { const b = mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), M.steel, 0.86 + (i % 2) * 0.28, 0.91, 15.7 + Math.floor(i / 2) * 0.5 + 0.35); b.rotation.x = Math.PI / 2; }
    box(0.7, 0.5, 2.3, M.steel, 1.0, 1.85, 16.3);
    box(0.62, 1.95, 1.9, M.steel, 1.0, 0.98, 19.6); for (const u of [19.0, 20.2]) box(0.04, 0.5, 0.04, M.mChrome, 0.67, 1.1, u);
    solid(0.68, 15.15, XW, 17.45); solid(0.68, 18.6, XW, 20.6);
    plateZ('Cold store', 0.68, 1.7, 19.6, -1); for (let u = 15.6; u < 21; u += 1.6) dome(0.0, u, 0.8);
    for (let u = 15.6; u < 21; u += 2.2) dome((XC + XK) / 2, u, 0.6);
  }
  cars.push(c);

  // ---- 10: the bar car: a long bar, then a piano lounge ----
  status('polishing the bar');
  startCar(10, 'social');
  {
    const P1 = 14.4;
    const { uA, uB } = openCar({ vdF: [-0.95, 0.0], vdR: [-0.95, 0.0] }, [...evenWins(uA0(), P1 - 0.2, 5, 1.3), ...evenWins(P1 + 0.3, 21.3, 3, 1.4)], [...evenWins(uA0(), P1 - 0.2, 5, 1.3), ...evenWins(P1 + 0.3, 21.3, 3, 1.4)]);
    crossWall(P1, XC, XW, [XC + 0.5, 0.3]);
    // the back bar under the windows, the counter in front of it, stools and the standing tables
    box(0.32, 0.78, P1 - uA - 0.3, M.mWalnutDark, XW - 0.16, 0.39, (uA + P1) / 2); box(0.34, 0.03, P1 - uA - 0.3, M.mMarble, XW - 0.16, 0.795, (uA + P1) / 2);
    const r = rng(12), bm = [M.amber, M.bottleG, M.bottleC, M.amber];
    for (let u = uA + 0.4; u < P1 - 0.4; u += 0.11) { if (r() < 0.25) continue; const m = bm[Math.floor(r() * 4)], hh = 0.2 + r() * 0.12; cyl(0.035, 0.035, hh, m, XW - 0.12 - (r() < 0.5 ? 0.1 : 0), 0.81 + hh / 2, u, 10); cyl(0.012, 0.016, 0.07, m, XW - 0.12, 0.81 + hh + 0.035, u, 8); }
    solid(XW - 0.34, uA, XW, P1 - 0.1);
    const cu0 = uA + 0.9, cu1 = P1 - 1.0;
    box(0.5, 1.02, cu1 - cu0, M.mWalnut, 0.45, 0.51, (cu0 + cu1) / 2); rbox(0.62, 0.05, cu1 - cu0 + 0.06, 0.015, M.mMarble, 0.42, 1.045, (cu0 + cu1) / 2);
    const rail = cyl(0.018, 0.018, cu1 - cu0, M.mBrass, 0.13, 0.18, (cu0 + cu1) / 2); rail.rotation.x = Math.PI / 2;
    solid(0.18, cu0, 0.72, cu1);
    for (let u = cu0 + 0.4; u < cu1; u += 1.2) { cyl(0.02, 0.025, 0.72, M.mBrass, -0.12, 0.36, u, 10); cyl(0.2, 0.2, 0.08, M.mTuft, -0.12, 0.76, u, 20); const fr = mesh(new THREE.TorusGeometry(0.14, 0.01, 6, 20), M.mBrass, -0.12, 0.3, u); fr.rotation.x = Math.PI / 2; cyl(0.18, 0.2, 0.02, M.mBrass, -0.12, 0.01, u, 20); solid(-0.32, u - 0.2, 0.08, u + 0.2); }
    for (const u of [uA + 2.2, (uA + P1) / 2, P1 - 2.2]) { cyl(0.03, 0.03, 1.02, M.mBrass, -1.65, 0.51, u, 12); cyl(0.22, 0.25, 0.02, M.mBrass, -1.65, 0.01, u, 24); cyl(0.32, 0.32, 0.04, M.mMarble, -1.65, 1.04, u, 32); solid(-1.97, u - 0.32, -1.33, u + 0.32); }
    for (let u = cu0 + 0.8; u < cu1; u += 2.2) pendant(0.4, u, 1.78, 0.8);
    for (let u = uA + 1.6; u < P1; u += 3) dome(-1.6, u, 0.6);
    // the piano lounge
    {
      const p = new THREE.Group();
      const s = new THREE.Shape(); s.moveTo(-0.75, 0); s.lineTo(0.75, 0); s.lineTo(0.75, 0.55); s.bezierCurveTo(0.75, 1.2, 0.2, 1.1, 0.1, 1.6); s.bezierCurveTo(0.0, 1.95, -0.75, 2.0, -0.75, 1.6); s.lineTo(-0.75, 0);
      const bg = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 12 }); bg.rotateX(Math.PI / 2); bg.translate(0, 0.98, 0);
      put(p, bg, M.piano, 0, 0, 0);
      const lg = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 12 }); lg.rotateX(Math.PI / 2); lg.translate(0.75, 0, 0);
      const lid = put(p, lg, M.piano, -0.75, 1.0, 0); lid.rotation.z = 0.6;
      pb(p, 1.5, 0.1, 0.32, M.piano, 0, 0.72, -0.12); const kb = pb(p, 1.36, 0.02, 0.16, M.keys, 0, 0.78, -0.14);
      for (const [x, z] of [[-0.6, -0.15], [0.6, -0.15], [-0.1, 1.5]]) pc(p, 0.04, 0.05, 0.68, M.piano, x, 0.34, z, 12);
      pb(p, 0.8, 0.06, 0.35, M.mTuft, 0, 0.5, -0.65); for (const x of [-0.35, 0.35]) pb(p, 0.05, 0.47, 0.3, M.piano, x, 0.24, -0.65);
      place(p, -1.25, P1 + 1.2, F_BACK); solid(-2.05, P1 + 0.3, -0.45, P1 + 2.4);
      lampSmall(-1.9, 0.98, P1 + 2.0, 0.4);
    }
    for (const [x, u, f] of [[0.15, 17.9, F_WIN], [1.0, 17.9, F_COR], [0.15, 20.3, F_WIN], [1.0, 20.3, F_COR]]) armchair(x, u, f);
    table(0.57, 17.9, 0.5, 0.5, 0.5, M.mWalnut); table(0.57, 20.3, 0.5, 0.5, 0.5, M.mWalnut);
    floorLamp(-1.9, 18.6); floorLamp(-1.9, 20.9); for (const u of [16.0, 18.6, 21.0]) dome(-0.5, u, 0.6);
    picture(0.8, 1.45, P1 + WT / 2 + 0.01, F_BACK, 0.7, 0.5);
  }
  cars.push(c);
  function uA0() { return 1.5 + 0.2; }

  // ---- 11: the lounge: three sofa groups, a fireplace, a card table, the drinks cabinet; big windows ----
  status('lighting the fire');
  startCar(11, 'social');
  {
    const big = (u0, u1, n) => evenWins(u0, u1, n, 1.55).map(([a, b]) => [a, b, 0.72, 1.94]);
    const G3 = [4.3, 10.9, 17.4];
    const { uA, uB } = openCar({ vdF: [-0.95, 0.0], vdR: [XC + 0.1, -1.0] }, big(1.8, 21.3, 7), [...big(1.8, 6.6, 2), ...big(9.0, 21.3, 5)]);
    for (const u of G3) {
      sofa(0.85, u, 2.3, F_COR, M.velvet, M.mHide);
      armchair(-1.6, u - 0.6, F_WIN, M.velvet); armchair(-1.6, u + 0.6, F_WIN, M.velvet);
      table(-0.35, u, 0.6, 1.1, 0.42, M.mWalnut); lampSmall(-0.35, 0.42, u + 0.35, 0);
      for (let i = 0; i < 3; i++) rbox(0.18, 0.025 + i * 0.002, 0.24, 0.005, [M.mHide, M.blanket, M.mTuft][i], -0.35, 0.435 + i * 0.026, u - 0.25);
      floorLamp(1.05, u + 1.45); floorLamp(-1.95, u - 1.35, 0.4);
      dome(-0.35, u, 0.8);
    }
    // the fireplace, on the corridor side between the first and second groups
    {
      const fu = 7.6, x = XC;
      box(0.3, 1.1, 1.5, M.mMarble, x + 0.15, 0.55, fu); box(0.36, 0.06, 1.7, M.mWalnutDark, x + 0.18, 1.13, fu);
      box(0.06, 0.6, 0.8, M.mBlack, x + 0.3, 0.42, fu); for (let i = 0; i < 6; i++) mesh(SPH(0.05 + (i % 3) * 0.015, 8), M.ember, x + 0.24, 0.17, fu - 0.25 + i * 0.1);
      box(0.12, 0.05, 0.7, M.mBlack, x + 0.26, 0.12, fu);
      rbox(0.08, 0.9, 1.3, 0.01, M.mWalnutDark, x + 0.04, 1.65, fu); put(c.g, new THREE.PlaneGeometry(1.15, 0.75), M.mirror, x + 0.085, 1.65, c.Z(fu)).rotation.y = Math.PI / 2;
      cyl(0.08, 0.1, 0.22, M.mBrass, x + 0.2, 1.27, fu, 16); for (const s of [-0.55, 0.55]) cyl(0.03, 0.04, 0.2, M.mBrass, x + 0.2, 1.26, fu + s, 10);
      solid(x, fu - 0.85, x + 0.4, fu + 0.85); fix(x + 0.5, 0.35, fu, 0.5);
    }
    // the card table
    { const p = new THREE.Group(); const t = pc(p, 0.5, 0.5, 0.04, M.felt, 0, 0.74, 0, 32); t.scale.x = 1.5; const rim = pc(p, 0.52, 0.52, 0.05, M.mWalnutDark, 0, 0.715, 0, 32); rim.scale.x = 1.5; pc(p, 0.06, 0.12, 0.7, M.mWalnutDark, 0, 0.35, 0, 16);
      place(p, -0.4, 14.1, F_WIN); solid(-0.9, 13.35, 0.1, 14.85);
      for (const [x, u, f] of [[-0.4, 13.35, F_BACK], [-0.4, 14.85, F_FWD], [-1.25, 14.1, F_WIN], [0.45, 14.1, F_COR]]) chair(x, u, f, M.velvet); dome(-0.4, 14.1, 0.6); }
    // the drinks cabinet against the back wall
    { const u = uB - 0.32; box(1.1, 1.9, 0.56, M.mWalnut, 0.65, 0.95, u); box(1.14, 0.04, 0.6, M.mWalnutDark, 0.65, 1.92, u);
      for (const y of [1.05, 1.45]) box(1.0, 0.02, 0.4, M.mBrass, 0.65, y, u - 0.06);
      for (let i = 0; i < 8; i++) cyl(0.04, 0.05, 0.2, [M.amber, M.bottleC][i % 2], 0.25 + i * 0.11, i < 4 ? 1.16 : 1.56, u - 0.1, 12);
      solid(0.1, u - 0.3, 1.2, uB); }
  }
  cars.push(c);

  // ---- 12: the games car: a card room, board games (and a console wired to a TV), a six-metre shuffleboard ----
  let tvSpot = null;
  status('shuffling the cards');
  startCar(12, 'social');
  {
    const P1 = 7.85, P2 = 14.55;
    const { uA, uB } = openCar({ vdF: [-0.95, 0.0], vdR: [-0.6, 0.35] }, [...evenWins(1.8, P1 - 0.2, 2, 1.4), ...evenWins(P1 + 0.2, P2 - 0.2, 2, 1.4), ...evenWins(P2 + 0.2, 21.3, 3, 1.2)], [...evenWins(1.8, P1 - 0.2, 2, 1.4), ...evenWins(P1 + 0.2, P2 - 0.2, 2, 1.4), ...evenWins(P2 + 0.2, 21.3, 3, 1.2)]);
    crossWall(P1, XC, XW, [-0.95, 0.0]); crossWall(P2, XC, XW, [-0.6, 0.35]);
    plateX('Card room', -0.47, 2.03, P1 - WT / 2 - 0.01, -1); plateX('Board games', -0.47, 2.03, P1 + WT / 2 + 0.01, 1); plateX('Shuffleboard', -0.12, 2.03, P2 + WT / 2 + 0.01, 1);
    // the poker table
    { const p = new THREE.Group(); const t = pc(p, 0.62, 0.62, 0.05, M.felt, 0, 0.76, 0, 40); t.scale.x = 1.8; const rim = pc(p, 0.68, 0.68, 0.07, M.mWalnutDark, 0, 0.735, 0, 40); rim.scale.x = 1.8; pc(p, 0.1, 0.25, 0.7, M.mWalnutDark, 0, 0.35, 0, 16);
      for (let i = 0; i < 6; i++) pc(p, 0.02, 0.02, 0.04 + (i % 3) * 0.02, [M.flower, M.white, M.blanket][i % 3], -0.6 + i * 0.24, 0.8, 0.28, 12);
      place(p, -0.47, 4.7, F_FWD); solid(-1.0, 3.6, 0.06, 5.8);
      for (const [x, u, f] of [[-0.47, 3.45, F_BACK], [-0.47, 5.95, F_FWD], [-1.3, 4.0, F_WIN], [-1.3, 5.4, F_WIN], [0.36, 4.0, F_COR], [0.36, 5.4, F_COR]]) chair(x, u, f, M.velvet);
      pendant(-0.47, 4.2, 1.7, 0.7); pendant(-0.47, 5.2, 1.7, 0.7); }
    // board games along the corridor side, shelves of games under the windows
    { table(-1.45, 9.1, 0.62, 0.62, 0.74, M.mWalnut); mesh(BOX(0.42, 0.012, 0.42), M.chess, -1.45, 0.746, 9.1); chair(-1.45, 8.45, F_BACK); chair(-1.45, 9.75, F_FWD);
      table(-1.45, 11.05, 0.7, 0.75, 0.74, M.mWalnut); const bg = mesh(BOX(0.55, 0.02, 0.42), M.backgammon, -1.45, 0.75, 11.05); bg.rotation.y = Math.PI / 2; chair(-1.45, 10.4, F_BACK); chair(-1.45, 11.7, F_FWD);
      table(-1.25, 13.15, 1.15, 0.95, 0.74, M.mWalnut); const jg = mesh(BOX(0.9, 0.005, 0.68), M.jigsaw, -1.25, 0.743, 13.15); chair(-0.42, 13.15, F_COR);
      const r = rng(4); box(0.34, 0.8, 5.6, M.mWalnut, XW - 0.17, 0.4, (P1 + P2) / 2); for (const y of [0.3, 0.6]) box(0.3, 0.02, 5.5, M.mWalnutDark, XW - 0.17, y, (P1 + P2) / 2);
      for (let u = P1 + 0.7; u < P2 - 0.6; u += 0.26) for (const y of [0.04, 0.32, 0.62]) if (r() > 0.25) rbox(0.26, 0.06 + r() * 0.12, 0.22, 0.008, [M.flower, M.blanket, M.cushion, M.velvet, M.white][Math.floor(r() * 5)], XW - 0.18, y + 0.08, u);
      solid(XW - 0.36, P1 + 0.3, XW, P2 - 0.3); for (const u of [9.1, 11.05, 13.15]) dome(-1.45, u, 0.7); dome(0.5, 11.2, 0.6);
      // between the windows, on the shelves: a TV and the console (main.js puts them there, from js/ps1.js), and an armchair facing it
      armchair(0.2, 11.2, F_WIN);
      tvSpot = { top: 0.8, x: XW - 0.2, z: c.Z(11.2), face: F_COR,      // further back along the car (u) is lower z
        seat: { name: 'tv', eye: new THREE.Vector3(0.15, 1.13, c.Z(11.2)), yaw: -Math.PI / 2, pitch: -0.16, near: new THREE.Vector3(0.2, 0.5, c.Z(11.2)) } }; }
    // the shuffleboard
    { const u0 = P2 + 0.55, u1 = u0 + 6.0, uc = (u0 + u1) / 2;
      box(0.62, 0.78, 6.0, M.mWalnut, -1.55, 0.39, uc); box(0.5, 0.03, 5.9, M.oak, -1.55, 0.795, uc);
      for (const s of [-1, 1]) box(0.05, 0.05, 6.0, M.mWalnutDark, -1.55 + s * 0.28, 0.83, uc);
      for (let i = 0; i < 4; i++) cyl(0.03, 0.03, 0.025, i % 2 ? M.flower : M.blanket, -1.55 + (i - 1.5) * 0.08, 0.823, u1 - 0.4, 16);
      box(0.4, 0.002, 0.012, M.white, -1.55, 0.812, u1 - 0.9).scale.z = 1; solid(-1.86, u0, -1.24, u1);
      box(0.42, 0.45, 3.0, M.mWalnutDark, 0.95, 0.225, 18.0); rbox(0.42, 0.08, 2.9, 0.03, M.velvet, 0.95, 0.49, 18.0); solid(0.74, 16.5, XW, 19.5);
      for (const u of [16.0, 18.5, 21.0]) pendant(-1.55, u, 1.75, 0.7); }
  }
  cars.push(c);

  // ---- 13: the library: shelves both sides, reading chairs in pairs, the map table; a writing room ----
  status('shelving the books');
  startCar(13, 'social');
  {
    const P1 = 16.95;
    const { uA, uB } = openCar({ vdF: [-0.95, 0.0], vdR: [-1.0, -0.1] }, evenWins(2.0, P1 - 0.4, 5, 1.5).concat(evenWins(P1 + 0.3, 21.3, 2, 1.2)), [[1.75, 2.85], [P1 + 0.5, P1 + 1.6]]);
    crossWall(P1, XC, XW, [-1.0, -0.1]); plateX('Writing room', -0.55, 2.03, P1 - WT / 2 - 0.01, -1);
    bookcase(XC, 3.1, P1 - 0.2, H - 0.1, 1); bookcase(XC, P1 + 1.8, 21.3, H - 0.1, 1);
    for (const [a, b] of evenWins(2.0, P1 - 0.4, 5, 1.5)) bookcase(XW, a - 0.02, b + 0.02, 0.78, -1);
    for (const u of [3.4, 6.95, 10.5]) {        // chairs in pairs, with a little table and a lamp between
      armchair(0.15, u - 0.45, F_COR, M.mTuft); armchair(0.15, u + 0.45, F_COR, M.mTuft);
      table(0.32, u, 0.38, 0.3, 0.55, M.mWalnut); lampSmall(0.32, 0.55, u, 0.35); dome(-0.6, u, 0.7);
    }
    { const u = 14.2; table(-0.5, u, 0.9, 2.2, 0.78, M.mWalnut); box(0.78, 0.004, 1.5, M.map, -0.5, 0.782, u).rotation.y = 0.03;
      for (const [x, uu, f] of [[-0.5, u - 1.35, F_BACK], [-0.5, u + 1.35, F_FWD], [-1.2, u - 0.5, F_WIN], [0.2, u + 0.5, F_COR]]) chair(x, uu, f);
      pendant(-0.45, u - 0.6, 1.7, 0.8); pendant(-0.45, u + 0.6, 1.7, 0.8); }
    for (const u of [17.75, 19.15, 20.55]) { table(0.95, u, 0.6, 1.1, 0.75, M.mWalnut); lampSmall(1.1, 0.75, u - 0.35, 0.45); chair(0.3, u, F_WIN); box(0.18, 0.005, 0.25, M.mLinen, 0.9, 0.753, u + 0.1); }
    for (const u of [18.3, 20.3]) dome(-0.4, u, 0.7);
  }
  cars.push(c);

  // ---- 14: the fitness car: rowers, bikes, treadmills, weights, mats; changing rooms and showers ----
  status('oiling the rowing machines');
  startCar(14, 'well');
  {
    const P1 = 15.3;
    const { uA, uB } = shell({ vdF: [-0.95, 0.0], vdR: [XC + 0.06, XK - 0.06] });
    floor(M.rubber, uA, P1); floor(c.st.corr, P1, uB, XC, XK); floor(M.lino, P1, uB, XK, XW);
    sideWall(1, 0, LEN, [...vestWins(1), ...evenWins(1.8, P1 - 0.2, 5, 1.6).map(([a, b]) => ({ u0: a, u1: b })), { u0: 16.2, u1: 17.4 }]);
    sideWall(-1, 0, LEN, [...vestWins(-1), ...evenWins(1.8, 9.5, 3, 1.4).map(([a, b]) => ({ u0: a, u1: b })), ...evenWins(P1 + 0.2, 21.3, 2, 1.0).map(([a, b]) => ({ u0: a, u1: b }))]);
    crossWall(P1, XC, XW, [XC + 0.06, XK - 0.06]);
    longWall(XK, P1, uB, [{ u0: 15.6, u1: 16.4 }, { u0: 18.8, u1: 19.6 }]);
    crossWall(18.5, XK + WT / 2, XW);
    plateZ('Changing', XK - WT / 2 - 0.005, 1.6, 16.65, -1); plateZ('Showers', XK - WT / 2 - 0.005, 1.6, 19.85, -1);
    for (const u of [2.9, 5.2]) {           // rowers
      const p = new THREE.Group(); pb(p, 0.12, 0.08, 2.1, M.steel, 0, 0.2, 0); pc(p, 0.2, 0.2, 0.12, M.rubber, 0, 0.4, 0.9, 24).rotation.z = Math.PI / 2;
      prb(p, 0.3, 0.06, 0.3, 0.02, M.rubber, 0, 0.3, -0.2); for (const s of [-1, 1]) pb(p, 0.16, 0.02, 0.26, M.rubber, s * 0.14, 0.3, 0.55).rotation.x = -0.6;
      pb(p, 0.06, 0.24, 0.06, M.steel, 0, 0.12, -0.95); pb(p, 0.06, 0.32, 0.06, M.steel, 0, 0.16, 0.95);
      place(p, -1.6, u, F_FWD); solid(-1.8, u - 1.1, -1.4, u + 1.1);
    }
    for (const u of [7.2, 8.1, 9.0]) {      // bikes
      const p = new THREE.Group(); pb(p, 0.5, 0.06, 0.9, M.steel, 0, 0.03, 0); pc(p, 0.24, 0.24, 0.06, M.steel, 0, 0.35, 0.28, 24).rotation.z = Math.PI / 2;
      pb(p, 0.06, 0.75, 0.06, M.rubber, 0, 0.42, -0.15).rotation.x = -0.25; prb(p, 0.2, 0.06, 0.28, 0.02, M.rubber, 0, 0.83, -0.25);
      pb(p, 0.05, 0.9, 0.05, M.steel, 0, 0.5, 0.25).rotation.x = 0.25; pb(p, 0.5, 0.04, 0.05, M.rubber, 0, 1.0, 0.36); pb(p, 0.2, 0.12, 0.03, M.screen, 0, 1.05, 0.4).rotation.x = -0.6;
      place(p, -1.55, u, F_WIN); solid(-2.05, u - 0.28, -1.05, u + 0.28);
    }
    { const u0 = 10.2, u1 = 14.6;            // the weights rack
      for (const uu of [u0, u1]) box(0.5, 1.2, 0.05, M.steel, -1.95, 0.6, uu); for (const y of [0.35, 0.8]) box(0.5, 0.04, u1 - u0, M.steel, -1.95, y, (u0 + u1) / 2);
      for (let i = 0; i < 9; i++) for (const y of [0.42, 0.87]) { const u = u0 + 0.3 + i * 0.47, r = 0.05 + (i % 3) * 0.015; const b = cyl(0.015, 0.015, 0.36, M.steel, -1.95, y + r, u, 8); b.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const w = cyl(r, r, 0.07, M.rubber, -1.95 + s * 0.15, y + r, u, 14); w.rotation.z = Math.PI / 2; } }
      solid(-2.25, u0, -1.68, u1); rbox(0.5, 0.45, 1.3, 0.04, M.rubber, -1.0, 0.25, 12.4); solid(-1.25, 11.75, -0.75, 13.05); }
    { const mats = [M.matA, M.matB]; for (let i = 0; i < 5; i++) { const m = box(0.62, 0.008, 1.75, mats[i % 2], 0.25 + (i % 2) * 0.0, 0.004, 2.6 + i * 1.6); m.castShadow = false; }
      for (let i = 0; i < 4; i++) cyl(0.08, 0.08, 0.62, mats[i % 2], 0.8, 0.08, 10.1 + i * 0.18, 16).rotation.z = Math.PI / 2; }
    for (const u of [12.1, 13.9]) {          // treadmills
      const p = new THREE.Group(); pb(p, 0.75, 0.2, 1.9, M.rubber, 0, 0.1, 0); pb(p, 0.55, 0.01, 1.7, M.lino, 0, 0.205, 0);
      for (const s of [-1, 1]) pb(p, 0.05, 1.15, 0.06, M.steel, s * 0.34, 0.75, 0.85).rotation.x = 0.12;
      pb(p, 0.7, 0.3, 0.12, M.rubber, 0, 1.3, 0.92).rotation.x = -0.5; pb(p, 0.4, 0.18, 0.02, M.screen, 0, 1.33, 0.85).rotation.x = -0.5;
      place(p, 0.85, u, F_FWD); solid(0.47, u - 0.95, 1.23, u + 0.95);
    }
    for (const u of [3.5, 7.5, 11.5]) dome(-0.5, u, 1.0); for (const u of [5.5, 13.5]) dome(0.6, u, 0.8);
    // changing: lockers along the window wall, a bench; showers: two cubicles
    { for (let i = 0; i < 6; i++) { const u = 15.65 + i * 0.44; rbox(0.48, 1.9, 0.42, 0.01, M.oak, XW - 0.25, 0.95, u); for (let j = 0; j < 3; j++) box(0.01, 0.015, 0.22, M.rubber, XW - 0.5, 1.6 + j * 0.05, u); mesh(SPH(0.018, 8), M.mBrass, XW - 0.505, 1.2, u + 0.13); }
      solid(XW - 0.5, 15.42, XW, 18.1); box(0.4, 0.45, 1.6, M.oak, -0.4, 0.225, 17.0); solid(-0.6, 16.2, -0.2, 17.8);
      for (const [a, b] of [[18.6, 19.95], [20.05, 21.4]]) showerBox(0.15, a, XW, b, M.tileGreen);
      dome(-0.3, 16.9, 0.8); dome(-0.6, 20.1, 0.8); }
  }
  cars.push(c);

  // ---- 15: the spa: reception, two treatment rooms, a sauna, a steam room, a relaxation room ----
  status('warming the sauna');
  startCar(15, 'well');
  corridorCar({ corrWin: evenWins(2, 21, 7, 1.0) }, [
    { u0: 1.5, u1: 4.5, door: [1.75, 2.55], name: 'Reception', win: [[2.6, 3.9]], fill: () => {
      const p = new THREE.Group(); prb(p, 1.5, 1.0, 0.5, 0.02, M.oak, 0, 0.5, 0); prb(p, 1.6, 0.04, 0.6, 0.01, M.mMarble, 0, 1.02, -0.02); place(p, 0.25, 3.4, F_COR); solid(-0.05, 2.6, 0.55, 4.2);
      cyl(0.08, 0.06, 0.14, M.white, 0.35, 1.11, 2.9, 16); for (let i = 0; i < 5; i++) mesh(SPH(0.035, 8), M.towel, 0.35 + Math.sin(i) * 0.06, 1.3 + i * 0.05, 2.9 + Math.cos(i * 2) * 0.05);
      armchair(-0.75, 3.9, F_WIN, M.velvet); lampSmall(0.0, 1.04, 4.0, 0.35);
    } },
    ...[[4.5, 8.5, 'Treatment 1'], [8.5, 12.5, 'Treatment 2']].map(([u0, u1, n]) => ({ u0, u1, door: [u0 + 0.25, u0 + 1.05], name: n, win: [[u0 + 1.5, u0 + 2.9]], light: 0.6, fill: () => {
      const uc = (u0 + u1) / 2 + 0.2, p = new THREE.Group();
      prb(p, 0.72, 0.1, 1.95, 0.04, M.white, 0, 0.72, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pb(p, 0.05, 0.67, 0.05, M.oak, a * 0.3, 0.335, b * 0.85);
      prb(p, 0.7, 0.05, 0.5, 0.02, M.towel, 0, 0.79, 0.55); put(p, new THREE.TorusGeometry(0.09, 0.03, 8, 16), M.white, 0, 0.8, -1.05).rotation.x = Math.PI / 2;
      place(p, -0.1, uc, F_FWD); solid(-0.46, uc - 1.0, 0.26, uc + 1.0);
      box(0.4, 0.8, 0.9, M.oak, XW - 0.2, 0.4, u1 - 0.6); for (let i = 0; i < 3; i++) { cyl(0.025, 0.025, 0.08, M.white, XW - 0.2, 0.85, u1 - 0.9 + i * 0.12, 10); mesh(SPH(0.008, 6), M.ember, XW - 0.2, 0.9, u1 - 0.9 + i * 0.12); }
      for (let i = 0; i < 3; i++) rbox(0.34, 0.08, 0.26, 0.03, M.towel, XW - 0.2, 0.84 + i * 0.08, u1 - 0.35);
      solid(XW - 0.4, u1 - 1.05, XW, u1 - 0.15);
    } })),
    { u0: 12.5, u1: 15.4, door: [12.75, 13.5], name: 'Sauna', win: [], light: 0.5, floor: M.cedar, fill: () => {
      // cedar on every wall, two benches, the stove with its stones
      for (const [x0, x1] of [[XK + 0.05, XW - 0.01]]) { for (const uu of [12.55, 15.35]) box(x1 - x0, 2.1, 0.02, M.cedar, (x0 + x1) / 2, 1.05, uu); }
      runZ(XW - 0.02, 12.55, 15.35, 0, 2.1, M.cedar, 0.02); runZ(XK + 0.055, 13.6, 15.35, 0, 2.1, M.cedar, 0.02);
      for (const [y, x, w] of [[0.45, 0.65, 1.2], [0.9, 0.95, 0.65]]) { box(w, 0.05, 2.7, M.cedar, x, y, 13.95); box(0.05, y, 2.7, M.cedar, x - w / 2 + 0.03, y / 2, 13.95); }
      solid(0.05, 12.55, XW, 15.35); box(0.5, 0.55, 0.5, M.steel, -0.8, 0.28, 14.95); for (let i = 0; i < 12; i++) mesh(SPH(0.06, 8), M.machine, -0.95 + (i % 4) * 0.1, 0.6, 14.8 + Math.floor(i / 4) * 0.12);
      solid(-1.05, 14.7, -0.55, 15.2); cyl(0.1, 0.12, 0.18, M.cedar, -0.3, 0.09, 14.9, 14);
    } },
    { u0: 15.4, u1: 17.6, door: [15.6, 16.35], name: 'Steam room', win: [], light: 0.5, floor: M.tileGreen, fill: () => {
      const tw = (w, h, x, y, u, ry) => { const g = uvScale(new THREE.PlaneGeometry(w, h), w / 0.9, h / 0.9); const m = mesh(g, M.tileGreen, x, y, u); m.rotation.y = ry; m.castShadow = false; };
      tw(2.1, H, XW - 0.002, H / 2, 16.5, -Math.PI / 2); tw(1.2, H, XK + WT / 2 + 0.003, H / 2, 17.0, Math.PI / 2);
      for (const u of [15.45, 17.55]) { const g = uvScale(new THREE.PlaneGeometry(2.55, H), 2.55 / 0.9, H / 0.9); const m = mesh(g, M.tileGreen, -0.03, H / 2, u); m.rotation.y = u < 16 ? Math.PI : 0; m.castShadow = false; }
      box(0.55, 0.45, 2.0, M.tileGreen, 0.98, 0.225, 16.5); solid(0.7, 15.5, XW, 17.5);
    } },
    { u0: 17.6, u1: 21.5, door: [17.8, 18.6], name: 'Relaxation', win: [[18.9, 20.2], [20.4, 21.2]], fill: () => {
      for (const u of [19.0, 19.9, 20.8]) {
        const p = new THREE.Group(); prb(p, 0.6, 0.3, 1.2, 0.04, M.oak, 0, 0.2, 0.25); prb(p, 0.56, 0.1, 1.15, 0.04, M.cushion, 0, 0.4, 0.27);
        const b = prb(p, 0.56, 0.75, 0.1, 0.04, M.cushion, 0, 0.62, -0.42); b.rotation.x = -0.6; prb(p, 0.6, 0.06, 0.35, 0.02, M.towel, 0, 0.47, 0.45);
        place(p, 0.35, u, F_WIN); solid(-0.4, u - 0.3, 1.0, u + 0.3);
      }
      cyl(0.2, 0.16, 0.4, M.white, -1.0, 0.2, 21.1, 16); for (let i = 0; i < 7; i++) mesh(SPH(0.08, 8), M.leaf, -1.0 + Math.sin(i) * 0.12, 0.5 + (i % 3) * 0.12, 21.1 + Math.cos(i) * 0.12);
      floorLamp(-1.0, 18.3, 0.4);
    } },
  ]);
  cars.push(c);

  // ---- 16–18: the luxury suites. Each suite: a sitting room like yours, an ensuite with a passage beside
  // it, and a bedroom. Car 16's first sitting room *is* yours (the compartment), so it is left out here ----
  for (let k = 16; k <= 18; k++) {
    status(`airing the suites in car ${k}`);
    startCar(k, 'suite');
    const mine = k === 16;
    const W = [...vestWins(1)];               // the window side's windows, collected room by room
    const win = (a, b) => W.push({ u0: Math.min(a, b), u1: Math.max(a, b), curtains: true });
    const sitting = (o, inner, back, label) => {
      // o: the face of the room's outer wall (towards its vestibule), inner: the face of its inner wall;
      // back: +1 if the outer end is at lower u. The furniture is laid out as in yours
      const at = (d) => o + back * d, fromIn = (d) => inner - back * d;
      win(at(0.25), at(1.15)); win(at(1.85), at(3.35));
      armchair(0.74, at(1.62), back > 0 ? F_BACK : F_FWD); armchair(0.74, at(3.58), back > 0 ? F_FWD : F_BACK);
      { const tu = at(2.6); rbox(0.56, 0.035, 0.84, 0.012, M.mWalnut, 1.0, 0.7, tu); cyl(0.03, 0.05, 0.68, M.mBrass, 1.05, 0.34, tu); box(0.5, 0.002, 0.34, M.mLinen, 1.01, 0.721, tu); solid(0.72, tu - 0.42, XW, tu + 0.42); lampSmall(XW - 0.13, 0.72, tu, 0.5); }
      sofa(-0.96, at(2.85), 2.3, F_WIN, M.mTuft, M.mHide);
      { const a = at(0.02), b = at(1.2); rbox(0.42, 0.72, Math.abs(b - a), 0.015, M.mWalnut, XW - 0.21, 0.36, (a + b) / 2); solid(XW - 0.44, Math.min(a, b), XW, Math.max(a, b));
        cyl(0.15, 0.15, 0.01, M.mChrome, XW - 0.22, 0.755, (a + b) / 2, 32); cyl(0.05, 0.06, 0.2, M.amber, XW - 0.25, 0.86, (a + b) / 2, 16); }
      // a writing desk and lamp in the inner corner, by the corridor wall (where yours has its shower)
      { const du = fromIn(0.45); table(-0.85, du, 0.85, 0.6, 0.76, M.mWalnut, false, F_WIN); lampSmall(-1.1, 0.76, du + back * 0.1, 0.4); chair(-0.85, fromIn(1.05), back > 0 ? F_BACK : F_FWD); box(0.25, 0.005, 0.3, M.mLinen, -0.75, 0.763, du); }
      { const vu = fromIn(0.36); rbox(0.5, 0.8, 0.72, 0.015, M.mWalnut, XW - 0.25, 0.4, vu); rbox(0.54, 0.04, 0.74, 0.01, M.mMarble, XW - 0.26, 0.82, vu); cyl(0.17, 0.13, 0.12, M.mPorcelain, XW - 0.27, 0.86, vu, 32); solid(XW - 0.52, vu - 0.36, XW, vu + 0.36); picture(XW - 0.005, 1.45, vu, F_COR, 0.36, 0.3); }
      picture(0.15, 1.45, o + back * 0.005, back > 0 ? F_BACK : F_FWD, 0.6, 0.45);
      for (const yy of [1.98, 2.06]) { const r = cyl(0.008, 0.008, 3.2, M.mBrass, XW - 0.32, yy, at(3.0), 10); r.rotation.x = Math.PI / 2; r.castShadow = false; }
      dome(0, at(2.2), 1.0); dome(0, at(4.2), 0.8);
      // the walls round it
      crossWall(inner + back * WT / 2, XK + WT / 2, XW, [-0.2, 0.55]);
      if (label) plateZ(label, XK - WT / 2 - 0.005, 1.6, at(0.55) - back * 0.25, -1);
    };
    const ensuite = (u0, u1, back) => {      // the ensuite on the corridor side, the passage beside it by the window
      longWall(-0.24, u0, u1, [{ u0: (u0 + u1) / 2 - 0.37, u1: (u0 + u1) / 2 + 0.37 }]);
      crossWall(back > 0 ? u1 : u0, XK + WT / 2, -0.2);
      const sa = back > 0 ? u1 - 0.95 : u0 + 0.05, sb = sa + 0.9;
      showerBox(XK + WT / 2, sa, -0.28, sb);
      toilet(-1.05, back > 0 ? u0 + 0.35 : u1 - 0.35, back > 0 ? F_BACK : F_FWD);
      basinUnit(-0.5, back > 0 ? u0 + 0.3 : u1 - 0.3, back > 0 ? F_BACK : F_FWD, 0.42);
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
    const { uA, uB } = shell({ vdR: [XC + 0.06, XK - 0.06], vestRU: 21.58, rear: k === 18 ? 'window' : 'door' });
    floor(c.st.corr, uA, uB, XC, XK);
    const corrWin = mine ? evenWins(7, 21, 5, 1.0) : evenWins(2, 21, 7, 1.0);
    sideWall(-1, 0, LEN, [...vestWins(-1), ...corrWin.map(([a, b]) => ({ u0: a, u1: b }))]);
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
    cars.push(c);
  }

  // ---------- merge each car into a few meshes per material (by 6 m section, so shadows can skip the rest) ----------
  status('coupling the carriages');
  for (const car of cars) mergeCar(car);
  const drops = cars.flatMap((cr) => cr.drops);

  // ---------- lights: a fill for the whole train, and a few real lamps that follow you ----------
  const fill = new THREE.HemisphereLight(0xffe4c4, 0xb08458, 0.3); fill.userData.indoor = true; scene.add(fill);
  const NP = 6, pool = [];
  for (let i = 0; i < NP; i++) { const l = new THREE.PointLight(0xffcf98, 0, 5.5, 2); l.userData.indoor = true; scene.add(l); pool.push(l); }
  const near = [];
  let kp = 16;
  function update(dt, P, cam, dayK, tunnel) {
    kp = carAt(P.z);
    for (const car of cars) { const v = Math.abs(car.k - kp) <= 1; if (car.g.visible !== v) car.g.visible = v; }
    // gangway doors slide open as you come up to them
    for (const car of cars) {
      if (!car.g.visible) continue;
      for (const d of car.doors) {
        const want = Math.abs(P.x - d.x) < 0.9 && Math.abs(P.z - d.z) < 1.6 ? 1 : 0;
        d.k += (want - d.k) * Math.min(1, dt * (want ? 5 : 3));
        const e = d.k * d.k * (3 - 2 * d.k);
        d.leaf.position.x = d.x + e * 0.88;
      }
    }
    // the lamps nearest you get a real light each (faded out as they're about to be swapped for another)
    near.length = 0;
    for (const car of cars) if (car.g.visible) for (const f of car.fixtures) { f.d = f.p.distanceTo(cam); near.push(f); }
    near.sort((a, b) => a.d - b.d);
    const dCut = near.length > NP ? near[NP].d : 99;
    for (let i = 0; i < NP; i++) {
      const f = near[i], l = pool[i];
      if (!f) { l.intensity = 0; continue; }
      l.position.copy(f.p); l.intensity = 0.9 * f.k * Math.min(1, (dCut - f.d) / 1.2);
    }
    fill.intensity = (0.16 + dayK * 0.4) * (1 - tunnel * 0.7);
  }
  function solidsNear(z) {
    const out = [];
    for (const car of cars) if (Math.abs(car.k - kp) <= 1) { for (const b of car.solids) out.push(b); for (const d of car.doors) if (d.k < 0.85) out.push(d.box); }
    return out;
  }
  return { cars, update, solidsNear, drops, fill, pool, tv: tvSpot, visible: (k) => Math.abs(k - kp) <= 1, get car() { return kp; } };
}

function mergeCar(car) {
  car.g.updateMatrixWorld(true);
  const buckets = new Map(), gone = [];
  car.g.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    for (let p = o; p && p !== car.g; p = p.parent) if (p.userData.keep) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const ctr = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
    const sec = Math.floor((car.zf - ctr.z) / 6);
    const key = `${o.material.uuid}|${sec}|${o.castShadow ? 1 : 0}${o.receiveShadow ? 1 : 0}|${o.renderOrder}`;
    if (!buckets.has(key)) buckets.set(key, { mat: o.material, cast: o.castShadow, recv: o.receiveShadow, ro: o.renderOrder, list: [] });
    buckets.get(key).list.push(o); gone.push(o);
  });
  for (const o of gone) o.removeFromParent();
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const b of buckets.values()) {
    let nv = 0, ni = 0;
    for (const o of b.list) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
    let vo = 0, io = 0;
    for (const o of b.list) {
      const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, m = o.matrixWorld;
      nm.getNormalMatrix(m); const flip = m.determinant() < 0;
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i).applyMatrix4(m); const j = (vo + i) * 3; P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z;
        if (na) { v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); N[j] = v.x; N[j + 1] = v.y; N[j + 2] = v.z; }
        if (ua) { U[(vo + i) * 2] = ua.getX(i); U[(vo + i) * 2 + 1] = ua.getY(i); }
      }
      const cnt = g.index ? g.index.count : pa.count, ix = (k) => (g.index ? g.index.getX(k) : k);
      for (let k = 0; k < cnt; k += 3) { const a = ix(k), b2 = ix(k + 1), c2 = ix(k + 2); I[io++] = vo + a; I[io++] = vo + (flip ? c2 : b2); I[io++] = vo + (flip ? b2 : c2); }
      vo += pa.count;
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(P, 3)); mg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); mg.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    mg.setIndex(new THREE.BufferAttribute(I, 1)); mg.computeBoundingSphere();
    const mm = new THREE.Mesh(mg, b.mat); mm.castShadow = b.cast; mm.receiveShadow = b.recv; mm.renderOrder = b.ro; car.g.add(mm);
  }
}
