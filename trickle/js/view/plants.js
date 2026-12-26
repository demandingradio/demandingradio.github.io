// Trees, sticks, grass and reeds. Leaves are loose cards with round normals, so a crown reads as one soft thing.
import { THREE, geo, merge, tint, C } from './kit.js';
import { rng, noise, NX, NY, DX, DAM_X, streamY, valleyY, LODGE } from '../sim/terrain.js';
import { TREES } from '../sim/world.js';

function trunk(h, r, bark, bend, marks) {
  const g = new THREE.CylinderGeometry(r * 0.22, r, h, 7, 9, true); g.translate(0, h / 2, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setX(i, p.getX(i) * (1 + 0.5 * Math.exp(-y * 26)) + bend * Math.sin(y * 2.6) * r * 2); p.setZ(i, p.getZ(i) * (1 + 0.5 * Math.exp(-y * 26))); }
  g.computeVertexNormals(); const a = C(bark), b = C(marks || bark); return tint(g, (x, y, z) => (noise(y * 5 + 3, Math.atan2(z, x) * 1.5 + 9) > 0.68 || y < h * 0.03 ? b : a), 0.12, 8);
}
function crown(R, n, place, size, cols, cy, droop = 0) {
  const pos = [], nor = [], col = [], idx = [], cs = cols.map(C);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = place(i / n, R), s = size * (0.6 + R() * 0.8), a = R() * 6.28, b = (R() - 0.5) * 1.6 + droop, u = [Math.cos(a), 0, Math.sin(a)], v = [-Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], c = cs[(R() * cs.length) | 0], k = 0.82 + R() * 0.32;
    const nx = x, ny = (y - cy) * 0.8 + 0.6, nz = z, l = Math.hypot(nx, ny, nz) || 1, q = pos.length / 3;
    for (const [p, w] of [[-1, 0], [0, -0.75], [1, 0], [0, 0.75]]) { pos.push(x + (u[0] * p + v[0] * w) * s, y + (u[1] * p + v[1] * w) * s, z + (u[2] * p + v[2] * w) * s); nor.push(nx / l, ny / l, nz / l); col.push(c.r * k, c.g * k, c.b * k); }
    idx.push(q, q + 1, q + 2, q, q + 2, q + 3);
  }
  return geo(pos, idx, col, nor);
}
const oval = (h, y0, y1, r, hollow = 0.35) => (_, R) => { const t = R(), y = y0 + (y1 - y0) * t, w = r * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.7, a = R() * 6.28, q = w * (hollow + (1 - hollow) * Math.sqrt(R())); return [Math.cos(a) * q, y * h, Math.sin(a) * q]; };
export const wind = { value: 0 };
export function leafMat(o = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o });
  m.onBeforeCompile = (s) => { s.uniforms.uT = wind; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    float ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .5; float am = ${o.sway || '.012'} * position.y;
    transformed.x += sin(uT * 1.3 + ph + position.y * .6) * am + sin(uT * 4.1 + position.x * 5. + ph) * ${o.flut || '.02'};
    transformed.z += cos(uT * 1.1 + ph) * am * .7;
    #endif`); }; delete m.sway; return m;
}
const mkLeaf = (sway, flut) => { const o = { sway, flut }; const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); const f = leafMat({}); m.onBeforeCompile = (s) => { f.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('.012 * position.y', `${o.sway} * position.y`).replace('* .02;', `* ${o.flut};`); }; { const g = m.onBeforeCompile; m.onBeforeCompile = (s) => { g(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;').replace('#include <color_fragment>', `#include <color_fragment>
    { float nd = length(vViewPosition); if (nd < 3.4 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > smoothstep(1.2, 3.4, nd)) discard; }`); }; } m.customProgramCacheKey = () => 'leaf' + sway + flut; return m; };

export function branchGeo(leafy) {
  const R = rng(5), parts = [], L = 1.9, st = (x0, y0, z0, x1, y1, z1, r) => { const g = new THREE.CylinderGeometry(r * 0.5, r, 1, 5, 1); const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), d = b.clone().sub(a), l = d.length(); g.scale(1, l, 1); g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(x0, y0, z0); return tint(g, '#95795a', 0.3, 9); };
  parts.push(st(-L / 2, 0, 0, L / 2, 0.05, 0.05, 0.06)); for (let i = 0; i < 7; i++) { const x = -0.5 + i * 0.2, s = i % 2 ? 1 : -1; parts.push(st(x, 0.02, 0, x + 0.42, 0.08 + R() * 0.16, s * (0.22 + R() * 0.16), 0.02)); }
  if (leafy) parts.push(crown(R, 110, () => { const x = -0.35 + R() * 1.35; return [x, 0.02 + R() * 0.26, (R() - 0.5) * 0.75]; }, 0.062, ['#b9a23c', '#8f9a3e', '#c9b04a', '#74883c'], 0));
  return merge(parts);
}
export function logGeo(L = 2.3, r = 0.115) {
  const g = new THREE.CylinderGeometry(r * 0.88, r, L, 8, 4); g.rotateZ(Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, p.getY(i) + Math.sin(x * 2) * 0.03); }
  // chewed to a point at both ends
  const pt = (s) => { const c = new THREE.ConeGeometry(r * 0.9, 0.2, 8); c.rotateZ(-s * Math.PI / 2); c.translate(s * (L / 2 + 0.09), Math.sin(s * L) * 0.03, 0); return tint(c, '#d8b98a', 0.18, 14); };
  return merge([tint(g, '#8d8272', 0.24, 5), pt(1), pt(-1)]);
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), E = new THREE.Euler();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

export class Plants {
  constructor(scene, w) {
    this.w = w; this.scene = scene; this.kinds = {}; this.season = 'autumn';
    const wood = new THREE.MeshLambertMaterial({ vertexColors: true }), bark = new THREE.MeshLambertMaterial({ vertexColors: true }); bark.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    { float nd = length(vViewPosition); if (nd < 3.2 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > smoothstep(1.6, 3.2, nd)) discard; }`); }; const leaf = mkLeaf('.012', '.02'), fir = mkLeaf('.006', '.006'), R = rng(11);
    const T = TREES, mk = (kind, tg, lg, n, lm = leaf) => { const a = new THREE.InstancedMesh(tg, bark, n), b = lg && new THREE.InstancedMesh(lg, lm, n); for (const m of [a, b]) if (m) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); } this.kinds[kind] = { a, b, n: 0 }; };
    const count = (k) => w.trees.filter((t) => t.kind === k).length;
    mk('aspen', trunk(T.aspen.h, 0.15, '#d9d6c4', 1, '#5a5548'), crown(R, 1000, oval(9, 0.34, 1.03, 1.7), 0.135, ['#e8b52e', '#f0c648', '#d99a24', '#e2c25a'], 6.4), count('aspen'));
    mk('birch', trunk(T.birch.h, 0.18, '#e6e2d6', -1, '#4b4740'), crown(R, 1050, oval(10.5, 0.3, 1.02, 2.0), 0.14, ['#c9892a', '#d9a035', '#b8742a', '#9d9438'], 7), count('birch'));
    const wl = []; for (let i = 0; i < 9; i++) { const a = i * 0.7, g = trunk(2.1 + R() * 0.7, 0.03, '#8a6f42', 0.5); g.rotateZ(0.16 + R() * 0.3); g.rotateY(a); wl.push(g); }
    mk('willow', merge(wl), crown(R, 560, (_, r) => { const a = r() * 6.28, t = 0.3 + r() * 0.72, q = (0.2 + t * 0.75) * Math.sqrt(r()); return [Math.cos(a) * q, t * 2.7, Math.sin(a) * q]; }, 0.07, ['#8fa04a', '#a9b058', '#7b9146', '#c2b04c'], 1.3), 140);
    mk('spruce', trunk(T.spruce.h, 0.24, '#54463a', 0), crown(R, 900, (_, r) => { const t = r() ** 1.25, y = 0.09 + t * 0.93, layer = 0.72 + 0.28 * Math.abs(Math.sin(y * 34)), q = 2.35 * (1 - t) ** 0.85 * layer * (0.45 + 0.55 * Math.sqrt(r())) + 0.05, a = r() * 6.28; return [Math.cos(a) * q, y * 13 - q * 0.28, Math.sin(a) * q]; }, 0.24, ['#23402f', '#2b4c36', '#1d3629', '#355a3c'], 4, 0.5), count('spruce'), fir);
    const inst = (g, m, n, sh = true) => { const i = new THREE.InstancedMesh(g, m, n); i.count = 0; i.castShadow = sh; i.receiveShadow = true; i.frustumCulled = false; scene.add(i); return i; };
    this.logG = logGeo(); this.topG = branchGeo(true); this.bareG = branchGeo(false); this.wood = wood;
    this.logs = inst(this.logG, wood, 900); this.tops = inst(this.topG, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 700); this.bare = inst(this.bareG, wood, 2700);
    const st = new THREE.LatheGeometry([[0.25, 0], [0.19, 0.1], [0.18, 0.26], [0.172, 0.264], [0.13, 0.33], [0.05, 0.43], [0, 0.45]].map((p) => new THREE.Vector2(...p)), 10); this.stumps = inst(tint(st, (x, y) => C(y > 0.262 ? (y > 0.34 ? '#d9b27a' : '#c2965e') : '#5d5146'), 0.15, 9), wood, 260);
    this.grass = this.makeGrass(leaf); this.reeds = this.makeReeds();
    this.dress('autumn'); this.key = '';
  }
  makeGrass() {
    const pos = [], col = [], nor = [], idx = [], R = rng(3); for (let i = 0; i < 7; i++) { const a = R() * 6.28, r = R() * 0.13, h = 0.2 + R() * 0.3, x = Math.cos(a) * r, z = Math.sin(a) * r, l = (R() - 0.5) * 0.3, m = (R() - 0.5) * 0.3, q = pos.length / 3, wd = 0.022, c = Math.cos(a) * wd, s = Math.sin(a) * wd; pos.push(x - s, 0, z + c, x + s, 0, z - c, x + l, h, z + m); for (let k = 0; k < 3; k++) { nor.push(0, 1, 0); const b = k === 2 ? 1.15 : 0.55; col.push(b, b, b); } idx.push(q, q + 1, q + 2); }
    const m = new THREE.InstancedMesh(geo(pos, idx, col, nor), mkLeaf('.25', '.0'), 15000); m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m); return m;
  }
  makeReeds() {
    const pos = [], col = [], nor = [], idx = [], R = rng(4); for (let i = 0; i < 8; i++) { const a = R() * 6.28, r = R() * 0.22, h = 0.8 + R() * 0.7, x = Math.cos(a) * r, z = Math.sin(a) * r, l = (R() - 0.5) * 0.35, q = pos.length / 3, wd = 0.02; pos.push(x - wd, 0, z, x + wd, 0, z, x + l * 0.4 + wd * 0.8, h * 0.6, z, x + l * 0.4 - wd * 0.8, h * 0.6, z, x + l, h, z); const g = R() < 0.3 ? [0.5, 0.42, 0.2] : [0.3, 0.42, 0.18]; for (let k = 0; k < 5; k++) { nor.push(0, 0.9, 0.4); col.push(...g); } idx.push(q, q + 1, q + 2, q, q + 2, q + 3, q + 3, q + 2, q + 4); }
    const m = new THREE.InstancedMesh(geo(pos, idx, col, nor), mkLeaf('.05', '.0'), 1600); m.castShadow = true; m.count = 0; m.frustumCulled = false; this.scene.add(m); return m;
  }
  // grass drowns, reeds follow the shallows
  dress(season) {
    this.season = season; const w = this.w, d = w.water.d, R = rng(21), c = new THREE.Color(); let n = 0, m = 0;
    const base = { autumn: ['#8d8f45', '#a8954a', '#6f7f3d'], winter: ['#8b8570', '#b5b0a0', '#777463'], spring: ['#6f9a45', '#85a94c', '#5d8a40'], summer: ['#668f45', '#80a04e', '#557d3e'] }[season].map(C);
    for (let i = 0; i < 40000 && n < 15000; i++) { const x = 4 + R() * 150, y = valleyY(x) + (R() + R() - 1) * 46, r = R(), s0 = 0.7 + R() * 0.7; if (y < 3 || y > 109 || noise(x / 3, y / 3) < 0.36) continue; const k = w.at(x, y); if (w.d0[k] > 0.02 || d[k] > 0.3 || w.water.dam[k] > 0.05 || Math.hypot(x - LODGE.x, y - LODGE.y) < 2.4) continue; const s = s0 * (season === 'winter' ? 0.45 : 1); M.compose(V.set(x, w.lerp(w.bed, x, y) - 0.02, y), Q.setFromAxisAngle(UP, r * 6), S.set(s, s, s)); this.grass.setMatrixAt(n, M); c.copy(base[(r * 3) | 0]).multiplyScalar(0.8 + 0.5 * noise(x / 6, y / 6)); this.grass.setColorAt(n, c); n++; }
    this.grass.count = n; this.grass.instanceMatrix.needsUpdate = true; this.grass.instanceColor.needsUpdate = true;
    if (season !== 'winter') for (let i = 0; i < 22000 && m < 1600; i++) { const x = 4 + R() * 118, y = valleyY(x) + (R() - 0.5) * 80, r = R(); if (y < 3 || y > 109) continue; const k = w.at(x, y), h = d[k]; if (h < 0.1 || h > 0.5 || noise(x / 4 + 7, y / 4) < 0.5 || Math.hypot(x - LODGE.x, y - LODGE.y) < 7 || Math.abs(x - DAM_X) < 4 || Math.hypot(w.water.qx[k], w.water.qy[k]) / h > 0.14) continue; const s = 0.45 + r * 0.45; M.compose(V.set(x, w.lerp(w.bed, x, y), y), Q.setFromAxisAngle(UP, r * 6), S.set(s, s, s)); this.reeds.setMatrixAt(m++, M); }
    this.reeds.count = m; this.reeds.instanceMatrix.needsUpdate = true;
    const lc = { autumn: '#ffffff', winter: '#ffffff', spring: '#9fd06a', summer: '#7fc05a' }[season];
    for (const k of ['aspen', 'birch', 'willow']) { const b = this.kinds[k].b; b.visible = season !== 'winter'; b.material = b.material.isOwn ? b.material : Object.assign(mkLeaf('.012', '.02'), { isOwn: true }); b.material.color.set(lc); }
    this.kinds.spruce.b.material.color.set(season === 'winter' ? '#c9d6e0' : '#ffffff'); this.key = '';
  }
  // the falling angle: slow, then all at once
  static lean(t) { const T = t.kind === 'willow' ? 0.9 : 2.1, u = Math.min(1, t.ft / T); return u ** 3.2 * 1.52; }
  update(force) {
    const w = this.w; let key = w.trees.length + ':'; for (const t of w.trees) if (t.state !== 'up') key += t.id + t.state[0] + (t.left ? t.left.length : ''); key += '|' + w.trees.reduce((a, t) => a + (t.sprout && t.state === 'up' ? 1 : 0), 0);
    const falling = w.trees.some((t) => t.state === 'falling');
    if (falling || key !== this.key || force) {
      this.key = falling ? '' : key; let n = 0; const used = { aspen: 0, birch: 0, willow: 0, spruce: 0 }; this.pieces = [];
      for (const t of w.trees) {
        const g = w.lerp(w.bed, t.x, t.y);
        if (t.state === 'up' || t.state === 'falling') { const K = this.kinds[t.kind], i = used[t.kind]++; Q.setFromAxisAngle(UP, t.a); if (t.state === 'falling') { V.set(Math.sin(t.dir), 0, -Math.cos(t.dir)); Q2.setFromAxisAngle(V, Plants.lean(t)); Q2.set(Q2.x, Q2.y, Q2.z, Q2.w); Q.premultiply(Q2.invert()); } M.compose(V.set(t.x, g - 0.05 + (t.state === 'falling' ? 0.25 : 0), t.y), Q, S.setScalar(t.s)); K.a.setMatrixAt(i, M); if (K.b) K.b.setMatrixAt(i, M); }
        if (t.state === 'down' || t.state === 'stump' || (t.state === 'falling' && t.kind !== 'willow')) { M.compose(V.set(t.x, g - 0.03, t.y), Q.setFromAxisAngle(UP, t.a), S.setScalar(t.s * (t.kind === 'willow' ? 0.4 : t.kind === 'spruce' ? 1.25 : 0.95))); this.stumps.setMatrixAt(n++, M); }
        if (t.state === 'down') for (const p of t.left) this.pieces.push({ t, p });
      }
      this.stumps.count = n; this.stumps.instanceMatrix.needsUpdate = true;
      for (const k in used) { const K = this.kinds[k]; for (const m of [K.a, K.b]) if (m) { m.count = used[k]; m.instanceMatrix.needsUpdate = true; } }
    }
    // sticks: in the dam, on the ground, afloat
    let a = 0, b = 0, c = 0; const put = (kind, dam, x, z, y, ang, tilt, roll, s = 1) => { E.set(roll, -ang, tilt, 'YXZ'); M.compose(V.set(x, z, y), Q.setFromEuler(E), S.set(s, 1, 1)); if (kind === 'log') this.logs.setMatrixAt(a++, M); else if (dam) this.bare.setMatrixAt(b++, M); else this.tops.setMatrixAt(c++, M); };
    for (const s of w.sticks) if (a < 890 && b < 2600) { const r = s.seed, ca = Math.cos(s.a), sa = Math.sin(s.a); put(s.kind, true, s.x, s.z, s.y, s.a + (r - 0.5) * 0.35, s.tilt, r * 6); for (let q = 0; q < 2; q++) { const o = (q ? -1 : 1) * (0.22 + 0.2 * ((r * 7 + q * 0.37) % 1)), l = ((r * 13 + q * 0.51) % 1 - 0.5) * 0.7; put('bare', true, s.x - sa * o + ca * l, s.z - 0.03 - q * 0.05, s.y + ca * o + sa * l, s.a + ((r * 17 + q * 0.6) % 1 - 0.5) * 0.9, -s.tilt * 1.3, r * 9 + q, 0.9); } }
    for (const l of w.loose) if (a < 890) put(l.kind, false, l.x, l.z, l.y, l.a, 0, l.id);
    for (const { t, p } of this.pieces || []) { const g = Math.max(w.topAt(p.x, p.y) + 0.1, w.topAt(p.x, p.y) + w.depthAt(p.x, p.y) - 0.02); if (p.kind === 'log') put('log', false, p.x, g, p.y, t.dir, 0, p.i, TREES[t.kind].h * t.s * 0.8 / (TREES[t.kind].logs + TREES[t.kind].tops) / 2.3 + 0.02); else put('top', false, p.x, g + 0.1, p.y, t.dir + (p.i % 2 ? 0.4 : -0.4), 0.12, p.i); }
    this.logs.count = a; this.bare.count = b; this.tops.count = c; this.logs.instanceMatrix.needsUpdate = this.bare.instanceMatrix.needsUpdate = this.tops.instanceMatrix.needsUpdate = true;
  }
}
