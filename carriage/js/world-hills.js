// Carriage: real mountains. Every leg of the line has six kilometres of a real place behind its fields: heights measured from the air, and an
// aerial photograph laid over them (© swisstopo, free geodata). Which place is where was chosen to suit the country in front
// (carriage-dev/scenery: tools/find-hills.py), and none is used twice. The long hill in every leg, and the sea, are left as they were.
// The heights of all of them are fetched at the start, since world-line.js needs them to know how high the ground is. The photographs
// and the woods come as the train nears them, and go again behind it: there are two stands, and never more than two places near enough to see.
// They stand on a grid of their own that slides by with the land, so their ridges never shimmer.
// loadHills() fetches the heights; makeHills() is called once by world.js; the trees in their woods are drawn by world-plants.js.
import * as THREE from '../vendor/three.module.js';
import { HILLS, LEG, LEGS, LINE, LINE_U, setHills, terrainH } from './world-line.js';
import { plain, small } from './shrink.js';

export async function loadHills(base = 'hills/') {
  const [facts, packed, crag] = await Promise.all([fetch(base + 'hills.json').then((r) => r.json()), fetch(base + 'heights.bin').then((r) => r.arrayBuffer()), small(base + 'crag.webp')]);
  const open = await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
  setHills(facts, open); return { base, photo: crag };
}

export const HILL_TINT = [0.46, 0.44, 0.43];             // how much darker the ground is than the photograph of it
const FIRST = 25, FIRS = 16000, SEEN = 5000, FETCH = 9500;   // (metres before a place begins that it can be seen, and that it's sent for)

export function makeHills(world, HL, travel, drawn, renderer) {
  const { nx, nz, x0, q0, step } = HILLS, w = nx - FIRST, X = (i) => x0 + (i + FIRST) * step, idx = [], uv = new Float32Array(w * nz * 2), up = new Float32Array(w * nz * 3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < w; i++) { const k = j * w + i; uv[k * 2] = (i + FIRST) / (nx - 1); uv[k * 2 + 1] = 1 - j / (nz - 1); up[k * 3 + 1] = 1; }
  // (nearest the train first: what's behind them then needn't be painted)
  for (let i = 0; i < w - 1; i++) for (let j = 0; j < nz - 1; j++) { const a = j * w + i, b = a + 1, c = a + w, d = c + 1; if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, d, b, a, c, d); }
  const index = new THREE.BufferAttribute(new Uint32Array(idx), 1), uvs = new THREE.BufferAttribute(uv, 2), ups = new THREE.BufferAttribute(up, 3), blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); blank.needsUpdate = true;
  const stands = [0, 1].map(() => {
    const s = { leg: -1, hillZ: { value: 0 }, near: { count: 0 }, ready: false, steps: null, firs: new Float32Array(FIRS * 8), fir: null };
    const g = new THREE.BufferGeometry(); s.pos = new THREE.BufferAttribute(new Float32Array(w * nz * 3), 3); g.setAttribute('position', s.pos); g.setAttribute('normal', ups); g.setAttribute('uv', uvs); g.setIndex(index); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4400);
    const m = s.mat = new THREE.MeshStandardMaterial({ map: blank, normalMap: blank, normalMapType: THREE.ObjectSpaceNormalMap, roughness: 1, metalness: 0, color: new THREE.Color(...HILL_TINT) });
    Object.assign(m.userData, { matte: 0, snowLo: 0.35, snowHi: 0.8, far: true, patch: 'the real hills' });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { travel, hillZ: s.hillZ });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float travel, hillZ;').replace('#include <begin_vertex>', 'vec3 transformed = position; transformed.z += hillZ - travel;');
    };
    s.mesh = new THREE.Mesh(g, m); s.mesh.renderOrder = -1; world.add(s.mesh); drawn.set(s.mesh, { list: s.near }); return s;
  });

  // put a place on a stand, a little at a time (a yield is somewhere to stop until the next picture)
  function* put(s, leg, firs) {
    const H = HILLS.of[leg], z0 = leg * LEG + q0, p = s.pos.array, f = s.firs, n = Math.min(FIRS, firs.length / 2), order = [...Array(n).keys()].sort((a, b) => (firs[a * 2] & 8191) - (firs[b * 2] & 8191)); yield;
    // (beyond the ends of what's wanted, everything's gathered in at the end)
    for (let j = 0; j < nz; j++) { const q = Math.min(H.b, Math.max(H.a, q0 + j * step)); for (let i = 0; i < w; i++) { const k = (j * w + i) * 3; p[k] = X(i); p[k + 1] = terrainH(X(i), leg * LEG + q); p[k + 2] = q - q0; } if (!(j & 3)) yield; }
    let c = 0; for (let i = 0; i < n; i++) {
      const k = order[i], x = x0 + (firs[k * 2] & 8191), kind = firs[k * 2] >> 13, q = firs[k * 2 + 1], v = Math.abs(Math.sin(k * 91.7) * 43758.5) % 1; if (q + q0 < H.a + 200 || q + q0 > H.b - 200) continue;
      f.set([x, q, 0.85 + v * 0.55, v * 40, terrainH(x, z0 + q) - 0.8, 0, [4, 0, 2][kind], 0.1 + 0.5 * v], c++ * 8); if (!(i & 127)) yield;
    }
    s.count = c;
  }
  const away = (leg, here) => { const H = HILLS.of[leg]; if (!H) return 1e9; const m = leg * LEG + (H.a + H.b) / 2, d = Math.abs(((here - m) % LINE + LINE * 1.5) % LINE - LINE / 2); return Math.max(0, d - (H.b - H.a) / 2); };
  async function fetchTo(s, leg) {
    s.leg = leg; s.ready = false; s.near.count = 0; s.steps = null; LINE_U.hillOf.value.forEach((v, i) => { if (!stands.some((q) => q.ready && q.leg === i)) v.z = 0; });
    const b = HL.base + leg;
    try {
      const [photo, faces, firs] = await Promise.all([small(b + '.webp', { anisotropy: 8 }), plain(b + 'f.webp'), fetch(b + '.bin').then((r) => r.arrayBuffer())]); faces.anisotropy = 4;
      if (s.leg !== leg) { photo.dispose(); faces.dispose(); return; }
      for (const k of ['map', 'normalMap']) if (s.mat[k] !== blank) s.mat[k].dispose();
      s.mat.map = photo; s.mat.normalMap = faces; s.steps = put(s, leg, new Uint16Array(firs)); s.sent = 0;
    } catch (e) { console.warn('hills', leg, e); s.failed = performance.now(); }
  }
  // each frame: which places are near enough to want, and where they stand
  function update(state) {
    const here = state.leg * LEG + state.travel, want = []; for (let k = 0; k < LEGS; k++) { const d = away(k, here); if (d < FETCH) want.push([d, k]); }
    want.sort((a, b) => a[0] - b[0]); want.length = Math.min(2, want.length);
    for (const [, leg] of want) if (!stands.some((s) => s.leg === leg)) { const s = stands.find((q) => !want.some((v) => v[1] === q.leg)); if (s) fetchTo(s, leg); }
    for (const s of stands) {
      if (s.leg < 0) continue; const d = away(s.leg, here);
      if (s.steps) {                                            // (a thousandth of a second for each picture; all at once if it ought to be in sight already)
        const end = performance.now() + (d < SEEN ? 12 : 1); let r; do r = s.steps.next(); while (!r.done && performance.now() < end);
        if (r.done) { s.steps = null; s.pos.needsUpdate = true; if (s.fir) s.fir(s.count); if (renderer) { renderer.initTexture(s.mat.map); renderer.initTexture(s.mat.normalMap); } s.ready = true; LINE_U.hillOf.value[s.leg].z = 1; }
      }
      const at = ((s.leg * LEG + q0 - state.leg * LEG + LINE * 1.5) % LINE) - LINE / 2; s.hillZ.value = at; s.near.count = s.ready && d < SEEN ? 1 : 0;
      s.mesh.geometry.boundingSphere.center.set(3650, 500, at - state.travel + (nz - 1) * step / 2);
    }
  }
  // (for the tests: is everything that should be in sight here?)
  const ready = (state) => { const here = state.leg * LEG + state.travel; for (let k = 0; k < LEGS; k++) if (away(k, here) < SEEN && !stands.some((s) => s.leg === k && s.ready)) return false; return true; };
  return { stands, update, ready };
}
