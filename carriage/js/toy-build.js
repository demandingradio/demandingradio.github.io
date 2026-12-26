// Carriage: the toy train in the games car, as an object: a tin train at 1:160 (a locomotive and the eighteen
// cars behind it), the board it runs round (toy-paint.js paints it), and you, a floating camera. toy.js runs it and lets
// you look inside.
// Every toy car is made from the real car's own list of windows, in the real car's metres, and then shrunk:
// so a hole in the tin is exactly where the window is. The glass in it is dark, and clears as you come close.
import * as THREE from '../vendor/three.module.js';
import { HW, LEN, PITCH } from './train-measure.js';
import { canvas } from './util.js';
import { BL, BW, LOOP, SEED, USED, rng, trackAt } from './toy-paint.js';
import { still } from './pieces.js';
export { LOOP, trackAt };

export const N = 160;                                  // how many times smaller
export const RAIL = -1.15;                             // the top of the rails, in the real train's metres (its floor is 0)
const S = 1 / N, SIDE = HW + 0.17, EAVE = 2.28;         // half the width of the tin; where the roof sits

const RED = 0x9a1c18, CREAM = 0xeedfb8, GOLD = 0xc9973a, BLACK = 0x1b1918, TIN = 0xa9a79d;

// ---------- many painted shapes in one mesh ----------
class Bake {
  constructor() { this.p = []; this.n = []; this.c = []; }
  tri(a, b, c, col, na, nb, nc) {
    if (!na) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
        q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...q) || 1;
      na = nb = nc = q.map((k) => k / l);
    }
    this.p.push(...a, ...b, ...c); this.n.push(...na, ...nb, ...nc); for (let i = 0; i < 3; i++) this.c.push(col.r, col.g, col.b);
  }
  quad(a, b, c, d, col, n) { this.tri(a, b, c, col, n, n, n); this.tri(a, c, d, col, n, n, n); }
  // a three.js shape, put somewhere
  add(geo, color, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(),
      m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz));
    g.applyMatrix4(m); const p = g.attributes.position.array, n = g.attributes.normal.array, col = new THREE.Color(color);
    for (let i = 0; i < p.length; i++) { this.p.push(p[i]); this.n.push(n[i]); } for (let i = 0; i < p.length / 3; i++) this.c.push(col.r, col.g, col.b);
  }
  box(w, h, d, color, x, y, z, ry) { this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, ry); }
  mesh(mat) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
  }
}
const texture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---------- one car, in the real car's metres: x across from its middle, y up from its floor, z along from its middle ----------
const col = (h) => new THREE.Color(h);
const arch = (x) => 0.6 * Math.pow(Math.max(0, 1 - (x / SIDE) ** 2), 0.62);
const Zu = (u) => LEN / 2 - u;
const BANDS = [[-0.55, 0, 0x6d1512], [0, 0.7, RED], [0.7, 0.75, GOLD], [0.75, 1.92, CREAM], [1.92, 1.97, GOLD], [1.97, EAVE, RED]];
function bogie(b, u) {
  const w = new THREE.CylinderGeometry(0.46, 0.46, 0.13, 18).rotateZ(Math.PI / 2), h = new THREE.CylinderGeometry(0.17, 0.17, 0.15, 10).rotateZ(Math.PI / 2);
  b.box(2.3, 0.3, 3.0, BLACK, 0, -0.72, Zu(u));
  for (const du of [-1.05, 1.05]) for (const s of [-1, 1]) {
    b.add(w, 0x4a4743, s * 0.98, RAIL + 0.46, Zu(u + du)); b.add(h, GOLD, s * 1.06, RAIL + 0.46, Zu(u + du));
  }
}
function tinCar(car, k, M, last) {
  const b = new Bake(), pane = new Bake(), R = new Bake(), r = rng(k * 7717), A = -0.08, B = LEN + 0.08;
  for (const side of [1, -1]) {
    const X = side * SIDE, n = [side, 0, 0],
      q = (bk, u0, u1, y0, y1, c, x = X) => {
        const a = [x, y0, Zu(u0)], d = [x, y0, Zu(u1)], e = [x, y1, Zu(u1)], f = [x, y1, Zu(u0)];
        side > 0 ? bk.quad(a, d, e, f, c, n) : bk.quad(d, a, f, e, c, n);
      };
    const wins = car.wins.filter((w) => w.side === side).sort((a, z) => a.u0 - z.u0),
      run = (u0, u1, hole) => {
        for (const [y0, y1, c] of BANDS) for (const [lo, hi] of hole ? [[y0, Math.min(y1, hole[0])], [Math.max(y0, hole[1]), y1]]
          : [[y0, y1]]) if (hi - lo > 0.001) q(b, u0, u1, lo, hi, col(c));
      };
    let at = A;
    for (const w of wins) {
      const u0 = w.u0 - 0.02, u1 = w.u1 + 0.02, s = w.s - 0.02, t = w.t + 0.02; run(at, u0); run(u0, u1, [s, t]); at = u1;
      for (const [w0, h0, y, u] of [[u1 - u0 + 0.12, 0.06, s - 0.03, (u0 + u1) / 2],
        [u1 - u0 + 0.12, 0.06, t + 0.03, (u0 + u1) / 2], [0.06, t - s, (s + t) / 2, u0 - 0.03],
        [0.06, t - s, (s + t) / 2, u1 + 0.03]]) b.box(0.035, h0, w0, GOLD, X, y, Zu(u));
      q(pane, u0, u1, s, t, col(0xffffff), X - side * 0.015);
    }
    run(at, B);
  }
  // the ends, open where the gangway goes through
  for (const [u, f] of [[A, 1], [B, -1]]) {
    const sh = new THREE.Shape(); sh.moveTo(-SIDE, -0.55); sh.lineTo(SIDE, -0.55); sh.lineTo(SIDE, EAVE); sh.lineTo(-SIDE, EAVE); sh.closePath();
    const hole = (x0, x1, y0, y1) => {
      const h = new THREE.Path(); h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.closePath(); sh.holes.push(h);
    };
    if (last && f < 0) {
      hole(-1.1, 1.1, 0.78, 1.95);
      for (const [w, h, x, y] of [[2.3, 0.06, 0, 0.75], [2.3, 0.06, 0, 1.98], [0.06, 1.2, -1.13, 1.365], [0.06, 1.2, 1.13, 1.365]]) b.box(w, h, 0.05, GOLD, x, y, Zu(u));
    }
    else if (!(k === 2 && f > 0)) hole(-0.5, 0.5, 0, 2.1);
    b.add(new THREE.ShapeGeometry(sh), RED, 0, 0, Zu(u), f > 0 ? 0 : Math.PI);
  }
  if (!last) {
    const u0 = B, u1 = PITCH - 0.08, y0 = -0.06, y1 = 2.16, x = 0.56, c = col(0x2a2622);
    for (const s of [1, -1]) {
      const a = [s * x, y0, Zu(u0)], d = [s * x, y0, Zu(u1)], e = [s * x, y1, Zu(u1)], f = [s * x, y1, Zu(u0)];
      s > 0 ? b.quad(a, d, e, f, c) : b.quad(d, a, f, e, c);
    }
    b.quad([-x, y1, Zu(u0)], [x, y1, Zu(u0)], [x, y1, Zu(u1)], [-x, y1, Zu(u1)], c);
  }
  b.box(SIDE * 2 - 0.1, 0.4, LEN, BLACK, 0, -0.42, 0); for (const u of [8.4, 11.6, 14.6]) b.box(2.4, 0.42, 1.9, 0x2a2724, 0, -0.78, Zu(u));
  bogie(b, 3.5); bogie(b, 19.5);
  if (!last) roof(R, A - 0.06, B + 0.06, r);
  else {            // the observatory: its dome, with the slit open, and the deck's glass roof
    const u = 9.3, y = EAVE + 0.3; roof(R, A - 0.06, 12.1, r); roof(R, 12.1, B + 0.06, null, 0x22303c);
    for (let i = 0; i <= 8; i++) R.box(SIDE * 0.9, 0.06, 0.09, GOLD, 0, EAVE + 0.57, Zu(12.2 + i * 1.3));
    R.add(new THREE.CylinderGeometry(1.66, 1.7, 0.5, 40), RED, 0, y - 0.1, Zu(u));
    R.add(new THREE.CylinderGeometry(1.7, 1.7, 0.08, 40), GOLD, 0, y + 0.18, Zu(u));
    R.add(new THREE.SphereGeometry(1.62, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0xe9e2cf, 0, y + 0.2, Zu(u));
    R.add(new THREE.SphereGeometry(1.635, 10, 20, Math.PI / 2 - 0.29, 0.58, 0.08, 1.2), BLACK, 0, y + 0.2, Zu(u));
  }
  // the roof is the second part of one long list of corners, so a car with its roof on is drawn in one go, and one with it
  // lifted in two. (toy.js: raise)
  const split = b.p.length / 3; for (const q of ['p', 'n', 'c']) for (const v of R[q]) b[q].push(v);
  const g = new THREE.Group(), body = b.mesh(M.tin), top = new THREE.BufferGeometry(), rf = new THREE.Mesh(top, M.tin), pn = pane.mesh(M.pane.clone());
  for (const [q, a] of Object.entries(body.geometry.attributes)) top.setAttribute(q, a);
  top.setDrawRange(split, Infinity); rf.castShadow = rf.receiveShadow = true; rf.visible = false;
  pn.castShadow = pn.receiveShadow = false; pn.renderOrder = 3;
  g.add(body, rf, pn); return { g, k, body, split, roof: rf, pane: pn };
}
// a car's roof, this far up (0: on)
export function raise(t, up) {
  t.body.geometry.setDrawRange(0, up ? t.split : Infinity); t.roof.position.y = up; t.roof.visible = up > 0; t.roof.updateMatrix();
}
function roof(R, u0, u1, r, tint = TIN) {
  const n = 22, c = col(tint),
    nrm = (x) => {
      const e = 0.01, d = (arch(Math.min(SIDE, x + e)) - arch(Math.max(-SIDE, x - e))) / (Math.min(SIDE, x + e) - Math.max(-SIDE, x - e)), l = Math.hypot(d, 1);
      return [-d / l, 1 / l, 0];
    };
  const W = SIDE + 0.07;
  for (let i = 0; i < n; i++) {
    const xa = -SIDE * Math.cos(Math.PI * i / n), xb = -SIDE * Math.cos(Math.PI * (i + 1) / n), ya = EAVE + arch(xa),
      yb = EAVE + arch(xb), na = nrm(xa), nb = nrm(xb), k = W / SIDE;
    const P = [xa * k, ya, Zu(u0)], Q = [xb * k, yb, Zu(u0)], T = [xb * k, yb, Zu(u1)], V = [xa * k, ya, Zu(u1)];
    R.tri(P, Q, T, c, na, nb, nb); R.tri(P, T, V, c, na, nb, na);
    for (const [u, f] of [[u0, 1], [u1, -1]]) {
      const a = [xa * k, EAVE, Zu(u)], b = [xb * k, EAVE, Zu(u)], d = [xb * k, yb, Zu(u)], e = [xa * k, ya, Zu(u)];
      f > 0 ? R.quad(a, b, d, e, col(RED)) : R.quad(b, a, e, d, col(RED));
    }
  }
  if (r) for (let u = 2; u < u1 - 1; u += 3.2) if (u1 > 20 || u < 6) R.add(new THREE.CylinderGeometry(0.2, 0.26, 0.26, 12),
    r() > 0.3 ? 0x8b897f : GOLD, 0, EAVE + 0.68, Zu(u));
}
// the locomotive: a rounded nose, whiskers, and a cab nobody has seen into
function tinLoco(M) {
  const b = new Bake(), n = 40, U0 = 2.2, U1 = 23, us = []; for (let u = 0; u < 5.6; u += 0.1) us.push(U0 + u); us.push(U0 + 5.6, U1);
  const ring = (u) => {
    const t = Math.min(1, (u - U0) / 4.4), fat = 0.42 + 0.58 * Math.pow(Math.sin(t * Math.PI / 2), 0.7),
      tall = u < U0 + 2.6 ? 0.52 + 0.16 * Math.sin(Math.min(1, (u - U0) / 1.6) * Math.PI / 2)
        : Math.min(1, 0.68 + 0.32 * Math.sin(Math.min(1, (u - U0 - 2.6) / 1.5) * Math.PI / 2)),
      top = -0.55 + (EAVE + 0.62 + 0.55) * tall, W = (SIDE - 0.05) * fat;
    const p = [];
    for (let i = 0; i <= n; i++) {
      const q = Math.PI * i / n, cx = Math.cos(q), cy = Math.sin(q), e = 0.42;
      p.push([Math.sign(cx) * Math.abs(cx) ** e * W, -0.55 + (top + 0.55) * Math.abs(cy) ** e, Zu(u)]);
    }
    return p; };
  const paint = (x, y, u) => {
    const v = Math.max(0, 1 - (u - U0) / 5.5), lo = 0.75 - v * 0.75, hi = 1.92 - v * 1.25;
    if (u > U0 + 2.7 && u < U0 + 4.0 && y > 1.62 && y < 2.62) return 0x16202b;
    if (y > 2.35) return TIN;
    if (Math.abs(y - lo) < 0.09 || Math.abs(y - hi) < 0.09) return GOLD;
    return y > lo && y < hi ? CREAM : y < -0.1 ? 0x6d1512 : RED;
  };
  // (finely cut, so the stripes painted on it have clean edges)
  let prev = ring(us[0]); { const f = prev, m = [0, 0.3, Zu(U0) + 0.12]; for (let i = 0; i < n; i++) b.tri(f[i], f[i + 1], m, col(RED)); }
  for (let j = 1; j < us.length; j++) {
    const cur = ring(us[j]);
    for (let i = 0; i < n; i++) {
      const cut = 6;
      for (let c = 0; c < cut; c++) {
        const L = (a, z, t) => a.map((v, h) => v + (z[h] - v) * t), a = L(prev[i], prev[i + 1], c / cut),
          d = L(prev[i], prev[i + 1], (c + 1) / cut), e = L(cur[i], cur[i + 1], (c + 1) / cut), f = L(cur[i], cur[i + 1], c / cut),
          y = (a[1] + e[1]) / 2;
        b.quad(a, f, e, d, col(paint(a[0], y, (us[j - 1] + us[j]) / 2)));
      }
    }
    prev = cur;
  }
  { const m = [0, 0.8, Zu(U1)]; for (let i = 0; i < n; i++) b.tri(prev[i + 1], prev[i], m, col(RED)); }
  b.box(SIDE * 1.7, 0.4, 19, BLACK, 0, -0.5, Zu(13.2)); bogie(b, 6.2); bogie(b, 19.5);
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 12).rotateX(Math.PI / 2), 0x77736a, s * 0.8, -0.35, Zu(U0 - 0.1));
  const g = new THREE.Group();
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), M.glow); lamp.position.set(0, 1.0, Zu(U0 - 0.02));
  g.add(b.mesh(M.tin), lamp);
  return { g, k: 1 };
}

// ---------- the board it runs round ----------
function board(M) {
  const r = rng(SEED, USED), p = { x: 0, z: 0 }, g0 = new THREE.Group();
  // (its picture comes later: toy-paint.js)
  const map = new THREE.Texture(); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(BL, BW), new THREE.MeshStandardMaterial({ map, roughness: 0.95 }));
  top.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); top.receiveShadow = true; g0.add(top);
  const b = new Bake(), shiny = new Bake(), q = { x: 0, z: 0 };
  for (const [w, d, x, z] of [[0.012, BL + 0.024, -BW / 2 - 0.006, 0], [0.012, BL + 0.024, BW / 2 + 0.006, 0],
    [BW, 0.012, 0, -BL / 2 - 0.006], [BW, 0.012, 0, BL / 2 + 0.006]]) b.box(w, 0.022, d, 0x5a3218, x, -0.006, z);
  // rails and sleepers
  const RT = 0.0034, gauge = 0.0046, nR = 260;
  for (let i = 0; i < 560; i++) {
    const s = i / 560 * LOOP.len; trackAt(s, p); trackAt(s + 0.001, q);
    b.box(0.0165, 0.0012, 0.0028, 0x43301f, p.x, 0.0008, p.z, Math.atan2(q.x - p.x, q.z - p.z));
  }
  for (const sd of [-1, 1]) for (let i = 0; i < nR; i++) {
    trackAt(i / nR * LOOP.len, p); trackAt((i + 1) / nR * LOOP.len, q);
    const mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz);
    shiny.box(0.0007, 0.0021, l * 1.03, 0xb9b4a8, mx + dz / l * sd * gauge * 1.2, RT - 0.00105, mz - dx / l * sd * gauge * 1.2, Math.atan2(dx, dz));
  }
  // trees, a hill, houses, a church, a halt the train never stops at, sheep
  const blob = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 9),
    trunk = new THREE.CylinderGeometry(0.7, 1, 1, 6), pine = [0x2f4f2a, 0x3a5c2e], leaf = [0x4f7a30, 0x688a36, 0x3f6a34, 0x86923c];
  const tree = (x, z, h) => {
    b.add(trunk, 0x5a4028, x, h * 0.15, z, 0, h * 0.045, h * 0.3, h * 0.045);
    if (r() > 0.55) for (let i = 0; i < 3; i++) b.add(cone, pine[i % 2], x, h * (0.4 + i * 0.21), z, r() * 6,
      h * (0.27 - i * 0.065), h * 0.36, h * (0.27 - i * 0.065));
    else {
      const c0 = leaf[Math.floor(r() * 4)]; b.add(blob, c0, x, h * 0.62, z, r() * 6, h * 0.31, h * 0.33, h * 0.31);
      b.add(blob, c0, x + h * 0.14, h * 0.48, z + h * 0.08, r() * 6, h * 0.2);
    }
  };
  const hill = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), hp = hill.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const k = 1 + 0.12 * Math.sin(hp.getX(i) * 5 + 1) * Math.cos(hp.getZ(i) * 4); hp.setXYZ(i, hp.getX(i) * k, hp.getY(i) ** 1.6 * k, hp.getZ(i) * k);
  }
  hill.computeVertexNormals();
  b.add(hill, 0x6b7d44, 0.02, -0.001, -0.52, 0.4, 0.2, 0.07, 0.17);
  const onHill = (x, z) => { const q0 = 1 - ((x - 0.02) / 0.2) ** 2 - ((z + 0.52) / 0.17) ** 2; return q0 > 0 ? 0.07 * q0 ** 0.8 * 0.94 : 0; };
  for (let i = 0; i < 26; i++) {
    const a = r() * 6.28, d = 0.35 + r() * 0.62, x = 0.02 + Math.cos(a) * 0.2 * d, z = -0.52 + Math.sin(a) * 0.17 * d, y = onHill(x, z), n0 = b.p.length;
    tree(x, z, 0.022 + r() * 0.02);
    for (let j = n0 + 1; j < b.p.length; j += 3) b.p[j] += y - 0.002;
  }
  for (const [x, z, h] of [[-0.24, 0.5, 0.045], [-0.27, 0.45, 0.034], [0.28, 0.36, 0.042], [0.3, 0.42, 0.036], [0.26, 0.62, 0.044],
    [-0.2, 0.66, 0.05], [-0.13, 0.76, 0.036], [0.12, 0.77, 0.043], [0.29, 0.04, 0.036], [-0.3, 0.17, 0.038], [0.05, 0.3, 0.04],
    [0.02, 0.36, 0.033], [-0.02, 0.44, 0.045], [0.31, -0.32, 0.04], [-0.3, -0.36, 0.036], [0.42, 0.83, 0.05], [0.41, -0.84, 0.046],
    [-0.42, 0.83, 0.044], [-0.41, -0.84, 0.052], [-0.43, -0.78, 0.036], [0.43, -0.76, 0.034]]) tree(x, z, h);
  const gable = (w, h, d) => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
  };
  const lit = new Bake(),
    house = (x, z, ry, w, h, d, wall, tiles) => {
      b.box(w, h, d, wall, x, h / 2, z, ry); b.add(gable(w * 1.14, h * 0.62, d * 1.1), tiles, x, h, z, ry);
      const cs = Math.cos(ry), sn = Math.sin(ry), at = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
      for (const s of [-1, 1]) for (const e of [-0.27, 0.27]) {
        const [wx, wz] = at(s * w / 2, d * e); lit.box(0.0012, h * 0.3, d * 0.15, 0xffd27a, wx, h * 0.58, wz, ry);
      }
      const [cx, cz] = at(w * 0.22, d * 0.36); b.box(0.0045, h * 0.5, 0.0045, 0x8a4a34, cx, h * 1.45, cz, ry);
    };
  house(0.04, -0.12, 0.3, 0.036, 0.024, 0.05, 0xe9dcc0, 0x9a4a30);
  house(-0.09, -0.12, -0.2, 0.034, 0.022, 0.044, 0xd9b98c, 0x5a5148);
  house(-0.16, 0.09, 1.2, 0.036, 0.025, 0.055, 0xf0e8d8, 0x8f3f2c);
  house(0.13, 0.03, 0.9, 0.032, 0.022, 0.042, 0xc98a6a, 0x4f4a44);
  house(-0.17, -0.2, 0.7, 0.032, 0.022, 0.04, 0xe9dcc0, 0x6b5a48);
  house(0.17, -0.2, -0.5, 0.034, 0.024, 0.046, 0xdac6a0, 0x9a4a30);
  b.box(0.026, 0.03, 0.05, 0xb8b0a0, -0.02, 0.015, -0.24, 0.2);
  b.add(gable(0.03, 0.02, 0.054), 0x5a5148, -0.02, 0.03, -0.24, 0.2);
  b.box(0.018, 0.05, 0.018, 0xb8b0a0, -0.013, 0.025, -0.205, 0.2);
  b.add(new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4), 0x4d5a5a, -0.013, 0.07, -0.205, 0.2, 0.0135, 0.042, 0.0135);
  const px0 = -LOOP.r + 0.034; b.box(0.024, 0.0058, 0.3, 0xa79c88, px0 + 0.002, 0.0029, 0.18);
  house(px0 + 0.022, 0.2, 0, 0.022, 0.022, 0.07, 0x9a4a38, 0x5a5148);
  for (const z of [0.06, 0.12, 0.27, 0.31]) {
    b.box(0.0012, 0.026, 0.0012, 0x24402c, px0 + 0.006, 0.0185, z); lit.box(0.003, 0.003, 0.003, 0xffe2a0, px0 + 0.006, 0.033, z);
  }
  for (let i = 0; i < 16; i++) {
    const x = 0.14 + r() * 0.13, z = -0.05 - r() * 0.22; b.add(blob, 0xeee8da, x, 0.004, z, r() * 6, 0.0026, 0.0024, 0.0042);
    b.add(blob, 0x2a2622, x + 0.003, 0.005, z + 0.003, 0, 0.0014);
  }
  for (const x of [-LOOP.r + 0.026, LOOP.r - 0.028]) for (let i = 0; i < 8; i++) {
    const z = -0.62 + i * 0.177;
    if (Math.abs(z) > 0.5 || (x < 0 && z > -0.03)) continue;
    b.box(0.0011, 0.036, 0.0011, 0x4a3a28, x, 0.018, z); b.box(0.011, 0.001, 0.001, 0x4a3a28, x, 0.034, z);
  }
  // the halt's name, and a brass plate on the table's edge
  const [sc, sg] = canvas(512, 128); sg.fillStyle = '#24402c'; sg.fillRect(0, 0, 512, 64); sg.fillStyle = '#f4ead2';
  sg.font = 'bold 40px Georgia, serif'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.letterSpacing = '4px';
  sg.fillText('NEVER HALT', 256, 34); sg.fillStyle = '#c39a4c'; sg.fillRect(0, 64, 512, 64); sg.fillStyle = '#2a1a08';
  sg.font = 'bold 26px Georgia, serif'; sg.fillText('THIS TRAIN · ONE TO 160', 256, 97);
  const st = texture(sc),
    sign = (w, h, v0, x, y, z, ry) => {
      const gg = new THREE.PlaneGeometry(w, h), uv = gg.attributes.uv;
      for (let i = 0; i < 4; i++) uv.setY(i, v0 + uv.getY(i) * 0.5);
      const m = new THREE.Mesh(gg, M.sign); m.position.set(x, y, z); m.rotation.y = ry; g0.add(m);
    };
  M.sign = new THREE.MeshStandardMaterial({ map: st, roughness: 0.5 });
  sign(0.05, 0.0062, 0.5, px0 + 0.004, 0.021, 0.18, -Math.PI / 2); sign(0.16, 0.02, 0, -BW / 2 - 0.0128, -0.006, 0, -Math.PI / 2);
  // the box that drives it: a black transformer with a red knob
  b.box(0.05, 0.022, 0.07, 0x1f1d1c, -0.425, 0.011, -0.7); shiny.add(new THREE.CylinderGeometry(0.011, 0.012, 0.01, 18), RED, -0.425, 0.027, -0.69);
  g0.add(b.mesh(M.matt), shiny.mesh(M.tin)); const lm = lit.mesh(M.lit); lm.castShadow = lm.receiveShadow = false; g0.add(lm);
  g0.userData.railY = RT; g0.userData.map = map;
  return g0;
}

// ---------- you: a film camera, hanging in the air where your eyes are, looking (+z) where you look ----------
export function floatingCamera() {
  const b = new Bake(), CASE = 0x34302d, DARK = 0x161413, BRASS = 0xc39a4c,
    across = (r, w, n = 28) => new THREE.CylinderGeometry(r, r, w, n).rotateZ(Math.PI / 2),
    along = (r0, r1, l, n = 24) => new THREE.CylinderGeometry(r1, r0, l, n).rotateX(Math.PI / 2);
  b.box(0.105, 0.15, 0.2, CASE, 0, 0, -0.06);
  for (const s of [-1, 1]) { b.box(0.004, 0.125, 0.172, DARK, s * 0.054, 0, -0.06); b.add(across(0.03, 0.01), BRASS, s * 0.057, -0.015, -0.03); }
  // two reels of film on top, a lens in front with a hood, an eyepiece behind, a crank
  for (const [z, r] of [[-0.135, 0.078], [0.015, 0.078]]) {
    b.add(across(r, 0.05), CASE, 0, 0.135, z);
    for (const s of [-1, 1]) {
      b.add(across(r * 0.86, 0.004), DARK, s * 0.026, 0.135, z); b.add(across(0.018, 0.008), BRASS, s * 0.028, 0.135, z);
      for (let i = 0; i < 5; i++) {
        const q = i * 1.2566; b.add(across(0.012, 0.003, 12), BRASS, s * 0.0285, 0.135 + Math.sin(q) * r * 0.55, z + Math.cos(q) * r * 0.55);
      }
    }
  }
  b.add(along(0.04, 0.036, 0.06), DARK, 0, 0.01, 0.068); b.add(along(0.042, 0.042, 0.012), BRASS, 0, 0.01, 0.1);
  b.add(along(0.034, 0.034, 0.05), DARK, 0, 0.01, 0.125);
  b.box(0.1, 0.078, 0.006, CASE, 0, 0.01, 0.15); b.add(along(0.029, 0.029, 0.008), 0x5f86a8, 0, 0.01, 0.154);
  b.box(0.12, 0.008, 0.05, DARK, 0, 0.058, 0.17); b.add(along(0.017, 0.022, 0.05), DARK, 0.02, 0.035, -0.18);
  b.box(0.008, 0.052, 0.01, BRASS, 0.064, -0.035, -0.09); b.add(across(0.009, 0.03, 12), 0x7a4a26, 0.078, -0.058, -0.09);
  const g = new THREE.Group(), lamp = new THREE.Mesh(new THREE.SphereGeometry(0.007, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff2a14 }));
  lamp.position.set(-0.035, 0.06, 0.044);
  g.add(b.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.15 })), lamp);
  g.rotation.order = 'YXZ'; return g;
}

// the lot. cars: the real train's
export function buildLayout(cars) {
  const M = { tin: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.08 }),
    matt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }),
    pane: new THREE.MeshBasicMaterial({ color: 0x07080a, transparent: true }),
    glow: new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), lit: new THREE.MeshBasicMaterial({ vertexColors: true }) };
  const root = new THREE.Group(); root.name = 'toy'; const top = board(M); root.add(top); const tins = [tinLoco(M), ...cars.map((c) => tinCar(c, c.k, M, c.k === 19))];
  for (const t of tins) { t.g.scale.setScalar(S); root.add(t.g); }
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3018 }));
  for (const s of [-1, 1]) { const m = tail.clone(); m.position.set(s * 1.6, 0.35, Zu(LEN + 0.12)); tins[18].g.add(m); }
  root.traverse(still);                                  // (toy.js moves the cars, and the roofs, itself)
  return { root, tins, M, railY: 0.0034, map: top.userData.map };
}
