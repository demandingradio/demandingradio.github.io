// Carriage: what the things on the games tables look like (board-hand.js shows them; how they weigh and stand is each game's own business).
import * as THREE from '../vendor/three.module.js';
import { mergeShapes } from './pieces.js';
import { canvas } from './util.js';

export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1));
export const turned = (pts, n = 22) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
const mm = (pts) => pts.map(([r, y]) => [r / 1000, y / 1000]);
// a turned foot, waist and collar: the same for them all, only bigger or smaller
const stem = (R, w, neck, h) => [[0.01, 0], [R, 0], [R, 2.6], [R * 0.95, 4], [R * 0.82, 5.2], [R * 0.84, 6.4], [R * 0.66, 8.4], [w * 1.25, 12], [w, 17], [w * 0.95, h * 0.62], [w * 1.15, h - 3], [neck, h - 1.6], [neck, h - 0.4], [w * 1.05, h]];

// the chessmen: [the shape, how high it is, how wide its foot is] (metres)
export function chessmen() {
  const men = {}, set = (k, geo, h, r) => { men[k] = { geo, h: h / 1000, r: r / 1000 }; };
  const join = (...l) => mergeShapes(l.map((g) => (Array.isArray(g) ? g : [g, at()])));
  const ball = (r, y, sy = 1) => { const g = new THREE.SphereGeometry(r / 1000, 20, 14); g.scale(1, sy, 1); return [g, at(0, y / 1000)]; };
  set('p', join(turned(mm(stem(14, 5, 8.5, 33))), ball(7.6, 39)), 46.5, 14);
  set('r', join(turned(mm([...stem(16, 7.4, 11, 40), [10.5, 42], [11.6, 45], [11.6, 53], [8, 53], [8, 49.5], [0.01, 49.5]])), ...[0, 1, 2, 3].map((i) => [new THREE.BoxGeometry(0.0042, 0.0042, 0.0045), at(Math.sin(i * Math.PI / 2 + 0.785) * 0.0098, 0.0548, Math.cos(i * Math.PI / 2 + 0.785) * 0.0098, 0, i * Math.PI / 2 + 0.785)])), 57, 16);
  set('b', join(turned(mm([...stem(15.5, 5.8, 10.5, 49), [6.5, 51], [9.4, 56], [9.2, 60], [6.6, 66], [2.6, 71], [0.01, 72]])), ball(2.7, 73.5)), 76, 15.5);
  // the knight's head: drawn from the side, then given its thickness
  { const s = new THREE.Shape(), P = [[-9.5, 17], [-10.5, 24], [-9, 32], [-6.5, 39], [-4.5, 45], [-3.2, 51.5], [-1.4, 56.5], [0.2, 52.5], [3.5, 50], [7, 46], [10.5, 41], [12.6, 37.4], [12.2, 34.2], [9.6, 33], [6.4, 34.6], [3.4, 35], [4.2, 31], [7.4, 25.5], [9, 20.5], [9.2, 17]]; s.moveTo(...P[0].map((q) => q / 1000)); s.splineThru(P.slice(1).map(([x, y]) => new THREE.Vector2(x / 1000, y / 1000)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.0062, bevelEnabled: true, bevelSize: 0.0024, bevelThickness: 0.0048, bevelSegments: 4, curveSegments: 3, steps: 1 });
    set('n', join(turned(mm([[0.01, 0], [16, 0], [16, 2.6], [15.2, 4], [13, 5.2], [13.4, 6.4], [11, 9], [9.6, 13], [11.4, 15.4], [11.4, 17], [0.01, 17.6]])), [g, at(0, 0, -0.0031)], ...[-1, 1].map((q) => { const e = new THREE.SphereGeometry(0.0011, 8, 6); return [e, at(0.0038, 0.0448, q * 0.0078)]; })), 58, 16); }
  set('q', join(turned(mm([...stem(17.5, 6.6, 12, 58), [7, 60], [10.6, 71], [11.2, 74], [9, 73], [7, 74.5], [3, 77], [0.01, 77.5]])), ...Array.from({ length: 9 }, (_, i) => { const g = new THREE.SphereGeometry(0.0017, 8, 6); return [g, at(Math.sin(i / 9 * 6.283) * 0.0104, 0.0745, Math.cos(i / 9 * 6.283) * 0.0104)]; }), ball(3, 79.5)), 82.5, 17.5);
  set('k', join(turned(mm([...stem(18, 7, 12.6, 63), [7.4, 65], [10.6, 77], [10.9, 80], [8, 82], [3, 84], [0.01, 84.4]])), [new THREE.BoxGeometry(0.0032, 0.0115, 0.0028), at(0, 0.0895)], [new THREE.BoxGeometry(0.0092, 0.0032, 0.0028), at(0, 0.0905)]), 95, 18);
  return men;
}
export const lacquer = (rough = 0.42, metal = 0) => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: rough, metalness: metal });

// ---------- backgammon ----------
// the board: a tray with a rim and a bar, its points painted. g: the measures board-gammon.js goes by
export function gammonBoard(root, { W, BAR, RIM, DEEP, F, HIGH, OUT }) {
  const [c, q] = canvas(1024, Math.round(1024 * DEEP / OUT)), s = 1024 / (OUT * 2); q.fillStyle = '#cbb78c'; q.fillRect(0, 0, 1024, c.height);
  // (a bit of weave, as if it's cloth)
  for (let i = 0; i < c.height; i += 2) { q.fillStyle = `rgba(90,60,30,${0.03 + (i % 3) * 0.02})`; q.fillRect(0, i, 1024, 1); } for (let i = 0; i < 1024; i += 2) { q.fillStyle = `rgba(255,240,210,${(i % 3) * 0.025})`; q.fillRect(i, 0, 1, c.height); }
  for (const far of [0, 1]) for (let i = 0; i < 12; i++) { const x = 512 + ((i < 6 ? -1 : 1) * BAR / 2 + (i - 6) * W) * s, w = W * s, y = far ? 0 : c.height, tip = y + (far ? 1 : -1) * DEEP * 0.86 * s; q.fillStyle = (i + far) % 2 ? '#7c2a1c' : '#24382e'; q.beginPath(); q.moveTo(x + 1, y); q.lineTo(x + w - 1, y); q.lineTo(x + w / 2, tip); q.fill(); q.strokeStyle = 'rgba(30,16,6,.5)'; q.lineWidth = 1.5; q.stroke(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(OUT * 2, DEEP * 2), new THREE.MeshStandardMaterial({ map, roughness: 0.85 })); bed.rotation.x = -Math.PI / 2; bed.position.y = F; bed.receiveShadow = true; root.add(bed);
  const b = (w, d, x, z) => [new THREE.BoxGeometry(w, HIGH, d), at(x, HIGH / 2, z)], e = DEEP + RIM / 2, wood = new THREE.Mesh(mergeShapes([b(OUT * 2, RIM, 0, e), b(OUT * 2, RIM, 0, -e), b(RIM, DEEP * 2, OUT - RIM / 2, 0), b(RIM, DEEP * 2, RIM / 2 - OUT, 0), b(BAR, DEEP * 2, 0, 0)]), new THREE.MeshStandardMaterial({ color: 0x4a2814, roughness: 0.4 })); wood.castShadow = wood.receiveShadow = true; root.add(wood);
  const brass = new THREE.Mesh(mergeShapes([-0.12, 0.12].map((z) => [new THREE.CylinderGeometry(0.0035, 0.0035, 0.035, 10), at(0, HIGH, z, Math.PI / 2)])), new THREE.MeshStandardMaterial({ color: 0xc09a48, roughness: 0.3, metalness: 0.9 })); root.add(brass);
}
export const manShape = (r, h) => turned([[0.0001, h * 0.82], [r * 0.6, h * 0.82], [r * 0.68, h], [r * 0.93, h], [r, h * 0.86], [r, h * 0.14], [r * 0.93, 0], [r * 0.68, 0], [r * 0.6, h * 0.18], [0.0001, h * 0.18]].reverse(), 30);
// a die: its foot at 0, a little rounded; one, two and three face +x, +y and +z, and across from them six, five and four
export function dieShape(a) {
  const g = new THREE.BoxGeometry(a, a, a, 6, 6, 6), p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal, h = a / 2, r = a * 0.16, v = new THREE.Vector3(), c = new THREE.Vector3(), cell = [1, 6, 2, 5, 3, 4];
  for (let i = 0; i < p.count; i++) { const k = cell[Math.floor(i / 49)] - 1; u.setXY(i, (k + u.getX(i)) / 6, u.getY(i)); v.fromBufferAttribute(p, i); c.copy(v).clampScalar(-(h - r), h - r); const d = v.clone().sub(c); if (d.length() > 1e-7) { d.normalize(); v.copy(c).addScaledVector(d, r); n.setXYZ(i, d.x, d.y, d.z); } p.setXYZ(i, v.x, v.y + h, v.z); }
  return g;
}
export function dieStuff() {
  const [c, g] = canvas(768, 128), P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  g.fillStyle = '#efe4cc'; g.fillRect(0, 0, 768, 128); for (let k = 1; k <= 6; k++) for (const [x, y] of P[k]) { g.fillStyle = k === 1 ? '#9c2a1e' : '#1c1612'; g.beginPath(); g.arc((k - 0.5) * 128 + x * 31, 64 + y * 31, k === 1 ? 16 : 12.5, 0, 7); g.fill(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return new THREE.MeshStandardMaterial({ map, roughness: 0.32 });
}

// ---------- cards and chips ----------
// a card (or a pack of them, h high): its middle at 0, its face up, the top of it towards -z. part: 0 the face, 1 the back, 2 the edge
export function cardShape(w, d, h) {
  const r = 0.0035, out = []; for (const [cx, cz, a0] of [[w / 2 - r, d / 2 - r, 0], [r - w / 2, d / 2 - r, 1], [r - w / 2, r - d / 2, 2], [w / 2 - r, r - d / 2, 3]]) for (let i = 0; i <= 4; i++) { const a = (a0 + i / 4) * Math.PI / 2; out.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  const p = [], n = [], uv = [], part = [], ix = [], N = out.length; for (const s of [1, -1]) { const o = p.length / 3; for (const [x, z] of out) { p.push(x, s * h / 2, z); n.push(0, s, 0); uv.push(0.5 + x / w, 0.5 - z / d); part.push(s > 0 ? 0 : 1); } for (let i = 1; i < N - 1; i++) s > 0 ? ix.push(o, o + i + 1, o + i) : ix.push(o, o + i, o + i + 1); }
  { const o = p.length / 3; out.forEach(([x, z], i) => { const l = Math.hypot(x, z); for (const s of [1, -1]) { p.push(x, s * h / 2, z); n.push(x / l, 0, z / l); uv.push(i / N * 4 % 1, 0.5 + s * 0.45); part.push(2); } const j = (i + 1) % N; ix.push(o + i * 2, o + j * 2, o + i * 2 + 1, o + j * 2, o + j * 2 + 1, o + i * 2 + 1); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('part', new THREE.Float32BufferAttribute(part, 1)); g.setIndex(ix); g.setAttribute('which', new THREE.InstancedBufferAttribute(new Float32Array(52), 1)); return g;
}
let faces = null;
// all fifty-two faces on one sheet, thirteen across, with the back and the edge in a fifth row
function cardFaces() {
  if (faces) return faces; const W = 150, D = 210, [c, g] = canvas(W * 13, D * 5), SU = ['♣', '♦', '♥', '♠'], RK = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']; g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, W * 13, D * 5);
  const L = 0.335, M = 0.5, Q = 0.665, col = (n) => ({ 4: [0.2, 0.8], 6: [0.2, 0.5, 0.8], 8: [0.2, 0.4, 0.6, 0.8] })[n], P = { 0: [[M, 0.2], [M, 0.8]], 1: [[M, 0.2], [M, 0.5], [M, 0.8]] }; for (let k = 2; k < 9; k++) { const n = k + 2, two = n < 6 ? 4 : n < 9 ? 6 : 8; P[k] = col(two).flatMap((y) => [[L, y], [Q, y]]); if (n === 5 || n === 9) P[k].push([M, 0.5]); if (n === 7 || n === 8) P[k].push([M, 0.35]); if (n === 8) P[k].push([M, 0.65]); if (n === 10) P[k].push([M, 0.3], [M, 0.7]); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (let s = 0; s < 4; s++) for (let k = 0; k < 13; k++) { g.save(); g.translate(k * W, s * D); const ink = s === 1 || s === 2 ? '#b3201c' : '#1a1614'; g.fillStyle = ink;
    for (const t of [0, 1]) { g.save(); if (t) { g.translate(W, D); g.rotate(Math.PI); } g.font = `bold ${RK[k].length > 1 ? 32 : 37}px Georgia`; g.fillText(RK[k], 19, 24); g.font = '30px "Segoe UI Symbol",Georgia'; g.fillText(SU[s], 19, 54); g.restore(); }
    if (k < 9) { g.font = '37px "Segoe UI Symbol",Georgia'; for (const [x, y] of P[k]) { g.save(); g.translate(x * W, y * D); if (y > 0.5) g.rotate(Math.PI); g.fillText(SU[s], 0, 0); g.restore(); } }
    else if (k === 12) { g.font = `${s === 3 ? 118 : 88}px "Segoe UI Symbol",Georgia`; g.fillText(SU[s], W / 2, D / 2); }
    // the court: a figure in a frame, the same both ways up
    else { g.strokeStyle = '#3a5a8a'; g.lineWidth = 2; g.strokeRect(36, 26, W - 72, D - 52); g.beginPath(); g.rect(36, 26, W - 72, D - 52); g.clip(); for (const t of [0, 1]) { g.save(); g.translate(W / 2, D / 2); if (t) g.rotate(Math.PI); g.beginPath(); g.rect(-60, -90, 120, 90); g.clip();
      g.fillStyle = ['#2c5a94', '#a8281e', '#a8281e', '#2c5a94'][s]; g.beginPath(); g.moveTo(-39, 0); g.quadraticCurveTo(-34, -36, 0, -38); g.quadraticCurveTo(34, -36, 39, 0); g.fill(); g.fillStyle = '#e0b040'; g.beginPath(); g.moveTo(-9, -37); g.lineTo(9, -37); g.lineTo(4, 0); g.lineTo(-4, 0); g.fill(); for (let i = -3; i < 4; i++) { g.beginPath(); g.arc(i * 10, -8 - (3 - Math.abs(i)) * 2, 2.4, 0, 7); g.fill(); }
      g.fillStyle = k === 10 ? '#d8a040' : '#5a3a20'; g.beginPath(); g.ellipse(0, -48, k === 10 ? 17 : 14, k === 10 ? 21 : 15, 0, 0, 7); g.fill(); g.fillStyle = '#f3d8b8'; g.beginPath(); g.ellipse(0, -49, 10, 12.5, 0, 0, 7); g.fill(); if (k === 11) { g.fillStyle = '#5a3a20'; g.beginPath(); g.moveTo(-10, -46); g.quadraticCurveTo(0, -26, 10, -46); g.quadraticCurveTo(0, -40, -10, -46); g.fill(); }
      g.fillStyle = '#1a1614'; for (const x of [-4, 4]) { g.beginPath(); g.arc(x, -51, 1.3, 0, 7); g.fill(); } g.fillStyle = '#b3201c'; g.fillRect(-2.5, -43, 5, 1.5);
      g.fillStyle = '#e0b040'; g.beginPath(); if (k === 9) { g.moveTo(-15, -59); g.lineTo(-13, -69); g.lineTo(14, -72); g.lineTo(16, -59); } else { g.moveTo(-14, -59); g.lineTo(-16, -74); g.lineTo(-7, -66); g.lineTo(0, -78); g.lineTo(7, -66); g.lineTo(16, -74); g.lineTo(14, -59); } g.fill(); g.restore(); } }
    g.restore(); }
  // the back: the railway's crimson, with a lattice and a wheel
  g.save(); g.translate(0, D * 4); g.fillStyle = '#7a1c22'; g.fillRect(8, 8, W - 16, D - 16); g.beginPath(); g.rect(12, 12, W - 24, D - 24); g.clip(); g.strokeStyle = '#d9b877'; g.lineWidth = 1.2; for (let i = -20; i < 40; i++) { g.beginPath(); g.moveTo(i * 13, 0); g.lineTo(i * 13 + D, D); g.moveTo(i * 13, 0); g.lineTo(i * 13 - D, D); g.stroke(); } g.fillStyle = '#7a1c22'; g.beginPath(); g.arc(W / 2, D / 2, 33, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(W / 2, D / 2); g.lineTo(W / 2 + Math.cos(i * 0.785) * 26, D / 2 + Math.sin(i * 0.785) * 26); g.stroke(); } g.beginPath(); g.arc(W / 2, D / 2, 26, 0, 7); g.stroke(); g.restore();
  g.fillStyle = '#eee6d2'; g.fillRect(W, D * 4, W, D); g.fillStyle = 'rgba(120,100,70,.35)'; for (let i = 0; i < 26; i++) g.fillRect(W, D * 4 + i * 8, W, 2.5);
  faces = new THREE.CanvasTexture(c); faces.colorSpace = THREE.SRGBColorSpace; faces.anisotropy = 8; return faces;
}
let cardMat = null;
export function cardStuff() {
  if (cardMat) return cardMat; cardMat = new THREE.MeshStandardMaterial({ map: cardFaces(), roughness: 0.5 });
  cardMat.onBeforeCompile = (s) => { s.vertexShader = 'attribute float part; attribute float which;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vec2 cell = part < 0.5 ? vec2(mod(which, 13.0), floor(which / 13.0 + 0.001)) : part < 1.5 ? vec2(0.0, 4.0) : vec2(1.0, 4.0); vMapUv = vec2((cell.x + uv.x) / 13.0, 1.0 - (cell.y + 1.0 - uv.y) / 5.0);'); }; cardMat.customProgramCacheKey = () => 'cards'; return cardMat;
}
export function chipShape(r, h) { const g = new THREE.CylinderGeometry(r, r, h, 32, 1), u = g.attributes.uv; g.translate(0, h / 2, 0); const n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(n.getY(i)) < 0.5) { const a = Math.atan2(p.getZ(i), p.getX(i)) + (i % 33 === 32 ? 0 : 0); u.setXY(i, 0.5 + Math.cos(a) * 0.485, 0.5 + Math.sin(a) * 0.485); } else u.setXY(i, 0.5 + p.getX(i) / r * 0.495, 0.5 + p.getZ(i) / r * 0.495); return g; }
export function chipStuff(v) {
  const [c, g] = canvas(128, 128), ink = { 1: '#b8862e', 5: '#a62a20', 25: '#244f8c', 100: '#1d1b1c' }[v]; g.fillStyle = ink; g.fillRect(0, 0, 128, 128); g.translate(64, 64); g.fillStyle = '#efe6d0'; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 70, -0.2, 0.2); g.fill(); g.restore(); }
  g.fillStyle = ink; g.beginPath(); g.arc(0, 0, 47, 0, 7); g.fill(); g.fillStyle = '#efe6d0'; g.beginPath(); g.arc(0, 0, 35, 0, 7); g.fill(); g.fillStyle = ink; g.font = `bold ${v > 99 ? 32 : 40}px Georgia`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.scale(1, -1); g.fillText(v, 0, 3); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return new THREE.MeshStandardMaterial({ map, roughness: 0.45 });
}
// whose deal it is
export function buttonStuff() { const [c, g] = canvas(128, 128); g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 128, 128); g.translate(64, 64); g.strokeStyle = '#7a1c22'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke(); g.scale(1, -1); g.fillStyle = '#7a1c22'; g.font = 'bold 62px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('D', 0, 4); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return new THREE.MeshStandardMaterial({ map, roughness: 0.4 }); }
// the ring your bets go in, chalked on the felt
export function ringOn(root, r) { const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.003, r, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9b877, roughness: 0.9, transparent: true, opacity: 0.55, depthWrite: false })); m.receiveShadow = true; root.add(m); return m; }

// ---------- shuffleboard ----------
export const puckShape = (r, h) => turned([[0.0001, 0], [r * 0.9, 0], [r, h * 0.12], [r, h * 0.62], [r * 0.93, h * 0.8], [r * 0.8, h * 0.84], [r * 0.74, h], [0.0001, h]], 36);
// (a steel ring round a coloured cap: the cap takes the puck's colour, the steel hardly)
export function puckStuff() { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.45 }); m.onBeforeCompile = (s) => { s.vertexShader = 'varying float hub;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n hub = length(position.xz);'); s.fragmentShader = 'varying float hub;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.61, 0.58), smoothstep(0.0232, 0.0238, hub));'); }; m.customProgramCacheKey = () => 'puck'; return m; }
// the lines across it, and what each is worth
export function laneLines(root, half, end, steps, line) {
  const [c, g] = canvas(256, 512), px = 512 / (steps[2] + 0.06), y = (d) => d * px; g.fillStyle = 'rgba(40,20,8,.85)'; for (const d of steps) g.fillRect(0, y(d) - 2, 256, 4); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 84px Georgia'; [3, 2, 1].forEach((n, i) => { g.save(); g.translate(128, y(0.15 + i * 0.3)); g.scale(1, (steps[2] + 0.06) > 0 ? 0.5 * 512 / (half * 2) / px * 1.7 : 1); g.fillText(n, 0, 0); g.restore(); });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const L = steps[2] + 0.06, m = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, L).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.4, depthWrite: false })); m.position.set(0, 0.0006, -end + L / 2); m.receiveShadow = true; root.add(m);
  const foul = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, 0.006).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7a1c22, roughness: 0.5 })); foul.position.set(0, 0.0007, line); foul.receiveShadow = true; root.add(foul);
}
