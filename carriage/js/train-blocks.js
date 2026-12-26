// Carriage: the building blocks for the train, and the car they're put in. startCar(k, style) begins a car;
// from then on every block, wall and chair goes into it (it is `c`), in its own measure u, until the next
// startCar. As it's built each car also notes what's in it: solids you can't walk through, lights, seats,
// doorways, windows, and the things use.js makes usable.
import * as THREE from '../vendor/three.module.js';
import { carFront } from './train-measure.js';
import { style } from './train-materials.js';
import { roundedBox } from './util.js';

export let c = null;                 // the car being built
export const cars = [];
export function startCar(k, st) {
  const zf = carFront(k);
  c = { k, zf, g: new THREE.Group(), solids: [], fixtures: [], doors: [], drops: [], shelves: [], st: style[st], Z: (u) => zf - u,
    items: [], seats: [], wins: [], doorways: [], lamps: [] };
  c.g.name = 'car' + k; cars.push(c);
}

// ---------- shapes, each made once ----------
const gcache = new Map();
export const BOX = (w, h, d) => { const k = `b${w},${h},${d}`; if (!gcache.has(k)) gcache.set(k, new THREE.BoxGeometry(w, h, d)); return gcache.get(k); };
export const RB = (w, h, d, r) => { const k = `r${w},${h},${d},${r}`; if (!gcache.has(k)) gcache.set(k, roundedBox(w, h, d, r, 2)); return gcache.get(k); };
export const CYL = (a, b, h, s = 16) => {
  const k = `c${a},${b},${h},${s}`; if (!gcache.has(k)) gcache.set(k, new THREE.CylinderGeometry(a, b, h, s)); return gcache.get(k);
};
export const SPH = (r, s = 12) => {
  const k = `s${r},${s}`; if (!gcache.has(k)) gcache.set(k, new THREE.SphereGeometry(r, s, Math.max(6, s * 0.7 | 0))); return gcache.get(k);
};
export function put(parent, geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
// world-placed parts
export const mesh = (geo, mat, x, y, u) => put(c.g, geo, mat, x, y, c.Z(u));
export const box = (w, h, d, mat, x, y, u) => mesh(BOX(w, h, d), mat, x, y, u);
export const rbox = (w, h, d, r, mat, x, y, u) => mesh(RB(w, h, d, r), mat, x, y, u);
export const cyl = (a, b, hh, mat, x, y, u, s) => mesh(CYL(a, b, hh, s), mat, x, y, u);
// parts of a piece of furniture, in its own frame (front = +z), then the piece put in place
export const pb = (p, w, h, d, mat, x, y, z) => put(p, BOX(w, h, d), mat, x, y, z);
export const prb = (p, w, h, d, r, mat, x, y, z) => put(p, RB(w, h, d, r), mat, x, y, z);
export const pc = (p, a, b, hh, mat, x, y, z, s) => put(p, CYL(a, b, hh, s), mat, x, y, z);
export function place(p, x, u, face = 0, y = 0) { p.position.set(x, y, c.Z(u)); p.rotation.y = face; c.g.add(p); return p; }
export const solid = (x0, u0, x1, u1) => c.solids.push([Math.min(x0, x1), c.Z(Math.max(u0, u1)), Math.max(x0, x1), c.Z(Math.min(u0, u1))]);
// a footprint w (across the piece) by d (front to back), turned as the piece is
export function foot(x, u, w, d, face) {
  const s = Math.abs(Math.sin(face)) > 0.5; const a = (s ? d : w) / 2, b = (s ? w : d) / 2; solid(x - a, u - b, x + a, u + b);
}
export function uvScale(g, sx, sy) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); return g; }
export function fix(x, y, u, k = 1) { const f = { p: new THREE.Vector3(x, y, c.Z(u)), k, k0: k }; c.fixtures.push(f); return f; }
// ---------- what can be used: noted here, made usable by use.js ----------
// an item: { type, x, u, z, face, ... } in the car's frame and the world's
export const item = (type, x, u, o = {}) => { const it = { type, x, u, z: c.Z(u), car: c.k, ...o }; c.items.push(it); return it; };
// a seat: where your eyes are when you sit, which way you face; near: the middle of the furniture (for its box)
export function seatAt(kind, x, u, face, o = {}) {
  const fx = Math.sin(face), fz = Math.cos(face), back = o.back ?? 0.05, z = c.Z(u);
  const s = { kind, car: c.k, name: o.name || kind, eye: new THREE.Vector3(x - fx * back, o.eyeY ?? 1.13, z - fz * back),
    yaw: face + Math.PI, pitch: o.pitch ?? -0.12,
    near: o.near ? new THREE.Vector3(o.near[0], o.near[1], c.Z(o.near[2])) : new THREE.Vector3(x, 0.5, z), box: o.box || [0.74, 1.1, 0.74], face,
    stand: o.stand ? { x: o.stand[0], z: c.Z(o.stand[1]) } : null, keep: !!o.keep, lie: !!o.lie };
  c.seats.push(s); return s;
}
