// Small tools for building shapes out of nothing.
import * as THREE from '../../vendor/three.module.js';
import { noise } from '../sim/terrain.js';
export { THREE };
export const C = (h) => new THREE.Color(h);
export function geo(pos, idx, col, nor) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (idx) g.setIndex(idx); if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals(); return g;
}
export function merge(list) {
  const pos = [], nor = [], col = [], idx = []; let b = 0;
  for (const g0 of list) { const g = g0; const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); if (c) col.push(c.getX(i), c.getY(i), c.getZ(i)); else col.push(1, 1, 1); } if (g.index) for (const i of g.index.array) idx.push(i + b); else for (let i = 0; i < p.count; i++) idx.push(i + b); b += p.count; }
  return geo(pos, idx, col, nor);
}
export function tint(g, c, v = 0, s = 6) { const p = g.attributes.position, a = [], k = typeof c === 'function' ? null : C(c); for (let i = 0; i < p.count; i++) { const q = k || c(p.getX(i), p.getY(i), p.getZ(i)), n = 1 + v * (noise(p.getX(i) * s + 50 + p.getY(i) * s, p.getZ(i) * s + 50 - p.getY(i) * s * 0.7) - 0.5) * 2; a.push(q.r * n, q.g * n, q.b * n); } g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return g; }
// a skin pulled over a row of ovals: [x, y, z, halfHeight, halfWidth]
export function loft(rings, seg = 14, flatten = 0) {
  const pos = [], idx = [], n = rings.length;
  // more rings between the given ones, on a smooth curve
  const R = []; const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < 4; s++) { const t = s / 4, A = rings[Math.max(0, i - 1)], B = rings[i], D = rings[i + 1], E = rings[Math.min(n - 1, i + 2)]; R.push(B.map((_, k) => (k > 2 ? Math.max(0.002, cr(A[k], B[k], D[k], E[k], t)) : cr(A[k], B[k], D[k], E[k], t)))); } R.push(rings[n - 1]);
  for (const r of R) for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2; let y = Math.sin(a); if (y < 0) y *= 1 - flatten; pos.push(r[0], r[1] + y * r[3], r[2] + Math.cos(a) * r[4]); }
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; idx.push(a, a + seg, b, b, a + seg, b + seg); }
  const cap = (i, f) => { const c = pos.length / 3, r = R[i]; pos.push(r[0], r[1], r[2]); for (let k = 0; k < seg; k++) { const a = i * seg + k, b = i * seg + (k + 1) % seg; f ? idx.push(c, a, b) : idx.push(c, b, a); } }; cap(0, true); cap(R.length - 1, false);
  return geo(pos, idx);
}
export const ball = (x, y, z, rx, ry, rz, d = 12) => { const g = new THREE.SphereGeometry(1, d, Math.max(6, d * 0.7 | 0)); g.scale(rx, ry, rz); g.translate(x, y, z); return g; };
export const mesh = (g, m, sh = true) => { const o = new THREE.Mesh(g, m); o.castShadow = sh; o.receiveShadow = sh; return o; };
