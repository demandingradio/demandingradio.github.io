// Carriage: small helpers everything shares: shapes, canvases to paint on, and sums (clamp, wrap an angle, ease).
import * as THREE from '../vendor/three.module.js';

// a box with rounded edges and corners: a segmented box whose vertices cluster near the edges,
// then pulled onto a rounded surface of radius r around the inner box
export function roundedBox(w, h, d, r, seg = 4) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const n = 2 + seg * 2;
  const g = new THREE.BoxGeometry(1, 1, 1, n, n, n);
  const p = g.attributes.position, nrm = g.attributes.normal;
  const half = [w / 2, h / 2, d / 2], inner = half.map((x) => x - r);
  const map = (c, k) => {                // c in [-.5,.5] -> position, last seg steps go into the radius
    const a = Math.abs(c) * 2, s = Math.sign(c), edge = 1 - seg / (n / 2) * 1;   // fraction where rounding starts
    const f = a <= edge ? (a / edge) * inner[k] : inner[k] + (half[k] - inner[k]) * ((a - edge) / (1 - edge));
    return s * f;
  };
  const v = new THREE.Vector3(), q = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(map(p.getX(i), 0), map(p.getY(i), 1), map(p.getZ(i), 2));
    q.set(Math.max(-inner[0], Math.min(inner[0], v.x)), Math.max(-inner[1], Math.min(inner[1], v.y)), Math.max(-inner[2], Math.min(inner[2], v.z)));
    nn.subVectors(v, q);
    if (nn.lengthSq() < 1e-12) nn.set(nrm.getX(i), nrm.getY(i), nrm.getZ(i)); else nn.normalize();
    v.copy(q).addScaledVector(nn, r);
    p.setXYZ(i, v.x, v.y, v.z); nrm.setXYZ(i, nn.x, nn.y, nn.z);
  }
  // uv: planar per face, in metres, so textures keep their scale
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(nrm.getX(i)), ay = Math.abs(nrm.getY(i)), az = Math.abs(nrm.getZ(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ax >= ay && ax >= az) uv.setXY(i, z, y); else if (ay >= az) uv.setXY(i, x, z); else uv.setXY(i, x, y);
  }
  g.computeBoundingBox(); g.computeBoundingSphere();
  return g;
}

// a flat shape with rounded corners (each corner its own radius) for extrusions
function roundRectShape(w, h, r) {
  const [tl, tr, br, bl] = Array.isArray(r) ? r : [r, r, r, r];
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + bl, y);
  s.lineTo(x + w - br, y); s.quadraticCurveTo(x + w, y, x + w, y + br);
  s.lineTo(x + w, y + h - tr); s.quadraticCurveTo(x + w, y + h, x + w - tr, y + h);
  s.lineTo(x + tl, y + h); s.quadraticCurveTo(x, y + h, x, y + h - tl);
  s.lineTo(x, y + bl); s.quadraticCurveTo(x, y, x + bl, y);
  return s;
}
export function slab(w, h, depth, r, bevel = 0.001) {
  const g = new THREE.ExtrudeGeometry(roundRectShape(w, h, r), { depth, bevelEnabled: bevel > 0, bevelSize: bevel,
    bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -depth / 2);
  return g;
}

export function shadowy(o, cast = true, recv = true) { o.traverse((m) => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = recv; } }); return o; }

// from 0 to 1, setting off and arriving gently
export const soft = (k) => k * k * (3 - 2 * k);
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));                       // an angle, brought into -π to π
export const list = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);        // one thing, or several, or none
// something to paint on: [the canvas, what you paint it with]
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// a picture for a surface, painted by draw(g, w, h)
export function painted(w, h, draw) {
  const [c, g] = canvas(w, h); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
