// Carriage: the ground beside the wreck, close to: grass, stones, the two lines of track, torn earth.
// The game's own land is one sheet with photographs on it, made to be seen from a moving train. After the crash you stand in it, and then
// watch the cats from low down, so here it's laid over with something that can be looked at: a finer sheet of earth and thatch lying a few millimetres above the old
// one, blades of grass standing in it (thinner on the ground the further off they are, till the sheet's enough by itself), weeds, a proper
// bed of crushed stone with sleepers and rails for both lines, and the soil the cars have ploughed up.
// Everything here is placed in the world's own metres, so a point's place in its geometry is its place in the world.
import * as THREE from '../vendor/three.module.js';
import { LINES, outdoor } from './crash-look.js';
import { SIDE } from './crash-train.js';
import { SKY_U } from './sky.js';
import { CX, LEN } from './train-measure.js';
import { dice } from './world-line.js';
import { clamp, lerp, soft } from './util.js';

const smooth = (a, b, x) => soft(clamp((x - a) / (b - a), 0, 1)), TAU = Math.PI * 2;
// soft lumps, 0 to 1, about a metre across; and three sizes of them together
const lump = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = soft(x - i), v = soft(z - j); return lerp(lerp(lump(i, j), lump(i + 1, j), u), lerp(lump(i, j + 1), lump(i + 1, j + 1), u), v); };
const rough = (x, z) => noise(x, z) * 0.55 + noise(x * 2.3 + 7, z * 2.3) * 0.3 + noise(x * 5.1, z * 5.1 + 3) * 0.15;

const BED = 0.18, EDGE = 1.85, RAIL = 0.72, HIGH = 0.152, GAP = 0.65;        // the bed's height and half its width; a rail's place and height; from sleeper to sleeper
const T = { value: 0 }, DEW = { value: 0 };

// ---------- the lie of the land ----------
// a: what makeNearGround was given. high(x, z): the land, as `ground` has it but quicker; way(x, z): how far it is from the line the cats will walk along;
// torn(x, z): how torn up it is by the cars; hits: where each car near by meets the ground
function survey({ ground, mid, you, sun, cars }) {
  // (the corners of the old land's mesh, asked for once each: between them it's flat. As in crash-look.js's drawnGround, which must agree)
  const NX = 220, NZ = 260, X = [], Z = [], kept = [new Float32Array((NX + 1) * (NZ + 1)).fill(NaN), new Float32Array((NX + 1) * (NZ + 1)).fill(NaN)];
  for (let i = 0; i <= NX; i++) X.push(Math.pow(i / NX, 2.2) * 6000); for (let j = 0; j <= NZ; j++) { const v = j / NZ - 0.5; Z.push(Math.sign(v) * Math.pow(Math.abs(v) * 2, 1.6) * 3200); }
  const corner = (s, i, j) => { const k = j * (NX + 1) + i; let h = kept[s][k]; if (h !== h) h = kept[s][k] = ground(s ? CX - X[i] + (i ? 0 : -1e-6) : CX + X[i], Z[j] + (s ? 211 : 0)); return h; };
  const high = (x, z) => {
    const s = x < CX ? 1 : 0, a = s ? CX - x : x - CX, b = s ? z - 211 : z, i = Math.floor(Math.pow(a / 6000, 1 / 2.2) * NX), j = Math.floor((0.5 + Math.sign(b) * Math.pow(Math.abs(b) / 3200, 0.625) / 2) * NZ);
    const u = clamp((a - X[i]) / (X[i + 1] - X[i]), 0, 1), v = clamp((b - Z[j]) / (Z[j + 1] - Z[j]), 0, 1);
    if (u + v <= 1) { const o = corner(s, i, j); return o + u * (corner(s, i + 1, j) - o) + v * (corner(s, i, j + 1) - o); } const o = corner(s, i + 1, j + 1); return o + (1 - u) * (corner(s, i, j + 1) - o) + (1 - v) * (corner(s, i + 1, j) - o);
  };
  // the cats' way, worked out as crash-cats.js does: from under the window, past you, to the sun
  const own = cars.reduce((p, c) => (Math.abs(c.g.position.z - mid) < Math.abs(p.g.position.z - mid) ? c : p)), [sx, sz] = sun, sill = own.g.localToWorld(new THREE.Vector3(-SIDE, 1, you.z + 1.5 - own.g.position.z));
  const side = Math.sign((sill.x - you.x) * sz - (you.z + 1.5 - you.z) * sx) || 1, nx = sz * side, nz = -sx * side, P = (d, off) => new THREE.Vector3(you.x + sx * d + nx * off, 0, you.z + sz * d + nz * off), from = new THREE.Vector3(sill.x - 1.45, 0, you.z + 1.5);
  const line = new THREE.CatmullRomCurve3([from, new THREE.Vector3(lerp(from.x, you.x, 0.45) + nx * 0.9, 0, lerp(from.z, you.z, 0.45) + nz * 0.9), P(-0.4, 1.4), P(4, 0.85), P(10, 0), P(20, 0), P(44, 0)], false, 'centripetal').getSpacedPoints(110);
  const way = (x, z) => { let d = 1e9; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], ux = b.x - a.x, uz = b.z - a.z, k = clamp(((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz), 0, 1), p = a.x + ux * k - x, q = a.z + uz * k - z, e = p * p + q * q; if (e < d) d = e; } return Math.sqrt(d); };
  // where the cars near by meet the ground: slice each across, and see how far out it reaches just above the grass, on either side
  const hits = [], v = new THREE.Vector3();
  for (const c of cars) {
    if (Math.abs(c.g.position.z - mid) > 62) continue; c.g.updateMatrixWorld(true); const e = c.g.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1, ax = e[0] / l, az = e[2] / l, lx = e[8], lz = e[10];     // (across it, and along it)
    const pts = new Map(); for (const [x, y] of c.low) pts.set(x.toFixed(2) + y.toFixed(2), [x, y]); const P = [...pts.values()], row = [];
    for (let i = 0; i <= 46; i++) {
      const z = -LEN / 2 + i * LEN / 46, S = P.map(([x, y]) => { v.set(x, y, z).applyMatrix4(c.g.matrixWorld); return [v.x * ax + v.z * az, v.y]; }), y0 = high(c.g.position.x + lx * z, c.g.position.z + lz * z) + BED + 0.02; let lo = 1e9, hi = -1e9;
      for (const p of S) { if (p[1] <= y0) { lo = Math.min(lo, p[0]); hi = Math.max(hi, p[0]); } for (const q of S) if (p[1] < y0 && q[1] > y0) { const k = (y0 - p[1]) / (q[1] - p[1]), at = p[0] + (q[0] - p[0]) * k; lo = Math.min(lo, at); hi = Math.max(hi, at); } }
      if (lo < hi + 1e-3) { const o = c.g.position.x * ax + c.g.position.z * az; row.push({ x: c.g.position.x + lx * z, z: c.g.position.z + lz * z, lo: lo - o, hi: hi - o }); }
    }
    if (row.length > 3) hits.push({ k: c.k, row, ax, az, lx, lz });
  }
  const near = []; for (const h of hits) for (let i = 0; i < h.row.length; i += 2) { const r = h.row[i]; for (const s of [r.lo, (r.lo + r.hi) / 2, r.hi]) near.push(r.x + h.ax * s, r.z + h.az * s); } for (const h of hits) { const r = h.row[0]; for (let d = 1; d < 8; d++) for (const s of [r.lo, r.hi]) near.push(r.x + h.ax * s - h.lx * d, r.z + h.az * s - h.lz * d); }
  const torn = (x, z) => { let d = 1e9; for (let i = 0; i < near.length; i += 2) { const p = near[i] - x, q = near[i + 1] - z, e = p * p + q * q; if (e < d) d = e; } return 1 - smooth(0.7, 2.1, Math.sqrt(d) + (rough(x * 1.7, z * 1.7) - 0.5) * 1.3); };
  // how much of the bed of stones is here (without the rails)
  const stony = (x) => { let k = 0; for (const m of LINES) k = Math.max(k, smooth(EDGE, 1.6, Math.abs(x - m))); return k; };
  return { X, Z, NX, NZ, corner, high, way, torn, stony, hits, from, line, own };
}

// ---------- surfaces that grow ----------
// Grass isn't lit like a wall: the low sun comes through a blade as well as off it, and only reaches down among the blades as far as they
// let it. leafy() gives an outdoor() surface that light instead of the usual one. Its `colour` text sets: thru (the colour of the light
// that comes through), deep (how much grass the sun has to come down through, straight down), dewy (0 to 1), dim (how much sky it sees),
// and fuzz, for ground with something growing on it: how much of a low sun it catches on what stands up from it
function leafy(o, { vhead = '', fhead = '', shade }) {
  const u = { gT: T, dewK: DEW, catT: shade ? shade.shade : { value: null }, catV: shade ? shade.view : { value: new THREE.Matrix4() }, catM: shade ? shade.mid : { value: new THREE.Vector3() }, catW: shade ? shade.way : { value: new THREE.Vector2(1, 0) }, catK: shade ? shade.k : { value: 0 } };
  const m = outdoor({ ...o, uniforms: { ...u, ...o.uniforms }, head: `${o.head || ''}
    uniform float gT, dewK, catK; uniform sampler2D catT; uniform mat4 catV; uniform vec3 catM; uniform vec2 catW; vec3 thru; float deep, dewy, dim, cat, fuzz = 0.0; ${fhead}
    float gh(vec2 p){ p = fract(p * vec2(0.3183099, 0.3678794) + 0.1); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x * 43.7); }
    // the cats' long shadow, softer the further it falls (the same sums as their sheet's in crash-cats.js)
    float catShade(vec3 at){
      if (catK < 0.01) return 0.0; vec2 uv = (catV * vec4(at, 1.0)).xy; if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
      float back = max(0.0, dot(catM.xz - at.xz, catW)), r = 0.012 + 0.010 * back, s = 0.0, a0 = gh(gl_FragCoord.xy) * 6.28;
      for (int i = 0; i < 6; i++) { float f = float(i), a = a0 + f * 2.4, d = sqrt((f + 0.5) / 6.0) * r; s += textureLod(catT, uv + vec2(cos(a) / 4.8, sin(a) / 1.2) * d, 0.0).r; }
      return s / 6.0 * exp(-back * 0.10) * min(1.0, catK * 1.3);
    }` });
  const was = m.onBeforeCompile, key = m.customProgramCacheKey(), n = `leafy${(vhead + fhead).length}`;
  m.onBeforeCompile = (sh, r) => {
    was(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float gT; ${vhead}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
      void RE_Direct_Leaf(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight){
        vec3 L = directLight.direction; float c = clamp(dot(geometryNormal, L), -1.0, 1.0), up = max(dot(L, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), 0.11), on = max(exp(-max(deep, 0.0) / up), 0.10) * (1.0 - cat), ahead = clamp(dot(-geometryViewDir, L), 0.0, 1.0);
        vec3 lit = material.diffuseColor * (max(c, 0.0) + fuzz) + thru * (max(-c, 0.0) * 0.9 + 0.10 + mix(3.4, 0.9, smoothstep(0.12, 0.45, up)) * pow(ahead, 4.5));
        reflectedLight.directDiffuse += directLight.color * on * lit * RECIPROCAL_PI;
        vec3 H = normalize(L + geometryViewDir); float g = pow(max(dot(geometryNormal, H), 0.0), 26.0) * (0.05 + 0.5 * pow(clamp(1.0 - dot(L, H), 0.0, 1.0), 5.0));
        reflectedLight.directSpecular += directLight.color * on * (g * 0.8 + dewy * (0.15 + 7.0 * pow(ahead, 3.0)));
      }
      #undef RE_Direct
      #define RE_Direct RE_Direct_Leaf`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= dim * (1.0 - 0.45 * cat); reflectedLight.indirectSpecular *= 0.0;');
  };
  m.customProgramCacheKey = () => key + n; return m;
}

// ---------- the photographs ----------
function photos() {
  const L = new THREE.TextureLoader(), get = (f, srgb) => { const t = L.load(f, undefined, undefined, () => {}); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return { value: t }; };
  return { tGrass: get('tex/grass.jpg', true), tStone: get('tex/ballast.jpg', true), tSoil: get('tex/soil.jpg', true), nGrass: get('tex/crash-grass.webp'), nStone: get('tex/crash-stone.webp'), nSoil: get('tex/crash-soil.webp') };
}
// (shader text) a photograph lying on the ground, twice over at two sizes so that it never seems to repeat; and its relief, for a `bump`
const LAID = `
  vec3 laid(sampler2D t, vec3 mean, vec2 p, float size){ vec2 q = mat2(0.8, -0.6, 0.6, 0.8) * p; vec3 a = texture2D(t, p / size).rgb / mean, b = texture2D(t, q / (size * 2.7) + 0.37).rgb / mean; return a * mix(vec3(1.0), b, 0.5); }
  vec3 plain(vec3 c){ return mix(vec3(dot(c, vec3(0.45, 0.55, 0.0))), c, vec3(0.45, 0.45, 0.0)); }       // (there's next to no blue in the grass's photograph: what there is, is speckle)
  vec2 dent(sampler2D t, vec2 p, float size){ vec2 a = texture2D(t, p / size).rg * 2.0 - 1.0; return vec2(a.x, -a.y); }
  vec3 dented(vec3 n, vec2 d, float k){ vec3 w = normalize(transpose(mat3(viewMatrix)) * n); w = normalize(w + vec3(d.x, 0.0, d.y) * k); return normalize(mat3(viewMatrix) * w); }`;
const MEAN = { grass: 'vec3(0.082, 0.0493, 0.0086)', stone: 'vec3(0.4252, 0.4039, 0.3484)', soil: 'vec3(0.0986, 0.0514, 0.0216)' };

const mesh = (root, geo, mat, cast, take = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = take; root.add(m); return m; };
const geometry = (at, more, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); for (const k in more) g.setAttribute(k, new THREE.Float32BufferAttribute(more[k][0], more[k][1])); if (idx) g.setIndex(idx); if (!more.normal) g.computeVertexNormals(); return g; };

// ---------- the sheet of ground ----------
// It's cut along the same lines as the old land's mesh, only finer, so that it lies on it exactly. Out at the edge it thins away; towards the
// sun it goes on much further than elsewhere, as there the light comes through all the grass there is
function laySheet(A, S, tex) {
  const { root, you, sun } = A, at = [], nor = [], mix = [], idx = [], reach = (dx, dz, d) => { const c = (dx * sun[0] + dz * sun[1]) / Math.max(d, 1e-3); return lerp(60, 170, smooth(0.55, 0.92, c)); };
  for (const s of [1, 0]) for (let j = 0; j < S.NZ; j++) for (let i = 0; i < (s ? S.NX : 22); i++) {
    const xa = s ? CX - S.X[i] : CX + S.X[i], xb = s ? CX - S.X[i + 1] : CX + S.X[i + 1], off = s ? 211 : 0, za = S.Z[j] + off, zb = S.Z[j + 1] + off, cx = clamp(you.x, Math.min(xa, xb), Math.max(xa, xb)) - you.x, cz = clamp(you.z, za, zb) - you.z, d = Math.hypot(cx, cz);
    if (d > 170 || d > reach(cx, cz, d) + 12) continue;
    const near = d < 16 ? 0.4 : d < 30 ? 0.9 : 9, nu = Math.ceil((S.X[i + 1] - S.X[i]) / near), nv = Math.ceil((zb - za) / near), o = at.length / 3, h00 = S.corner(s, i, j), h10 = S.corner(s, i + 1, j), h01 = S.corner(s, i, j + 1), h11 = S.corner(s, i + 1, j + 1);
    for (let q = 0; q <= nv; q++) for (let p = 0; p <= nu; p++) {
      const u = p / nu, v = q / nv, x = lerp(xa, xb, u), z = lerp(za, zb, v), y = u + v <= 1 ? h00 + u * (h10 - h00) + v * (h01 - h00) : h11 + (1 - u) * (h01 - h11) + (1 - v) * (h10 - h11), dx = x - you.x, dz = z - you.z, D = Math.hypot(dx, dz), R = reach(dx, dz, D);
      at.push(x, y + 0.005, z); const gx = -(S.high(x + 1, z) - y), gz = -(S.high(x, z + 1) - y), l = Math.hypot(gx, 1, gz); nor.push(gx / l, 1 / l, gz / l);
      mix.push(D < 45 && x > CX - 15 ? S.torn(x, z) : 0, 1 - smooth(R * 0.6, R, D), D < 40 ? smooth(0.95, 0.3, S.way(x, z)) : 0);
    }
    for (let q = 0; q < nv; q++) for (let p = 0; p < nu; p++) { const a = o + q * (nu + 1) + p, b = a + 1, c = a + nu + 1, e = c + 1; if (s) idx.push(a, b, c, b, e, c); else idx.push(a, c, b, b, c, e); }
  }
  const m = leafy({ transparent: true, roughness: 0.95, matte: 0.1, wets: 0.35, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, uniforms: tex, vert: 'vMix = mixes;', head: `uniform sampler2D tGrass, tStone, tSoil, nGrass, nStone, nSoil; ${LAID}`,
    colour: `vec3 vM = clamp(vMix, 0.0, 1.0); vec2 p = vAt.xz; float far = length(vViewPosition), clump = texture2D(tNoise, p * 0.55 + 0.7).r, big = texture2D(tNoise, p / 23.0).r, mid = texture2D(tNoise, p / 5.3 + 0.4).r, fine = texture2D(tNoise, p * 1.7).r;
      vec3 g = plain(laid(tGrass, ${MEAN.grass}, p, 2.6)), s = laid(tSoil, ${MEAN.soil}, p, 2.2), c = laid(tStone, ${MEAN.stone}, p, 2.4); float canopy = smoothstep(9.0, 34.0, far);
      vec3 thatch = mix(vec3(0.076, 0.069, 0.032), vec3(0.052, 0.086, 0.022), smoothstep(0.35, 0.7, mid)) * g, sward = mix(vec3(0.050, 0.088, 0.021), vec3(0.082, 0.094, 0.030), smoothstep(0.45, 0.75, big)) * g * (0.7 + 0.6 * mid);
      vec3 col = mix(thatch, sward, canopy); float line = min(abs(p.x - ${LINES[0].toFixed(3)}), abs(p.x - ${LINES[1].toFixed(3)}));
      col = mix(col, vec3(0.074, 0.062, 0.046) * c, smoothstep(3.0, 1.7, line + (mid - 0.5) * 1.4 + (fine - 0.5) * 0.7) * 0.8);
      float bare = smoothstep(0.35, 0.62, vM.x + (dot(s, vec3(0.33)) - 1.0) * 0.5); col = mix(col, vec3(0.046, 0.029, 0.017) * s, bare); col = mix(col, vec3(0.072, 0.074, 0.028) * g * (0.6 + 0.8 * mid), vM.z * 0.7);
      float open = max(bare, smoothstep(2.9, 1.8, line)); diffuseColor.rgb = col; diffuseColor.a = vM.y; canopy = max(canopy, 0.4 * vM.z) * (1.0 - open);
      thru = mix(vec3(0.0), vec3(0.150, 0.190, 0.028) * (0.55 + 0.9 * big) * (0.25 + 0.75 * g.g) * (0.35 + 1.1 * clump) * (0.6 + 0.8 * fine), canopy); deep = mix(0.055 * (1.0 - open), 0.035, canopy); dewy = 0.0; dim = max(mix(mix(0.62, 1.0, open), 0.9, canopy), vM.z); cat = 0.0; fuzz = mix(0.32, 0.12, open);`,
    bump: `vec2 p = vAt.xz; vec2 d = mix(dent(nGrass, p, 2.6), dent(nSoil, p, 2.2) * 1.3, smoothstep(0.3, 0.7, vMix.x)); normal = dented(normal, d, 0.9 * (1.0 - smoothstep(10.0, 60.0, length(vViewPosition)) * 0.7));` },
  { vhead: 'attribute vec3 mixes; varying vec3 vMix;', fhead: 'varying vec3 vMix;', shade: null });
  mesh(root, geometry(at, { normal: [nor, 3], mixes: [mix, 3] }, idx), m, false).name = 'ground';
}

// ---------- grass ----------
// A tuft: n blades, each a narrow strip of so many steps. Only which blade and where along it are in the geometry; the shader bends it, and no two
// tufts come out alike. wide: a blade's half width; spread: the tuft's
function tuft(n, steps, wide, spread, r) {
  const at = [], bl = [], idx = []; let v = 0;
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * spread, yaw = a + (r() - 0.5) * 2.4, seed = r(), w = wide * (0.6 + r() * 0.8);
    for (let k = 0; k < steps; k++) { for (const s of [-1, 1]) { at.push(s, k / steps, w); bl.push(Math.cos(a) * d, Math.sin(a) * d, yaw, seed); } if (k) idx.push(v - 2, v - 1, v, v - 1, v + 1, v); v += 2; }
    at.push(0, 1, w); bl.push(Math.cos(a) * d, Math.sin(a) * d, yaw, seed); idx.push(v - 2, v - 1, v); v++;
  }
  return { at: new THREE.Float32BufferAttribute(at, 3), bl: new THREE.Float32BufferAttribute(bl, 4), nor: new THREE.Float32BufferAttribute(new Float32Array(v * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3), idx: new THREE.Uint16BufferAttribute(idx, 1) };
}
const GREEN = `vec3 blade(float t, float dry, float seed){ vec3 g = mix(mix(vec3(0.026, 0.052, 0.011), vec3(0.040, 0.060, 0.012), seed), mix(vec3(0.062, 0.112, 0.024), vec3(0.098, 0.128, 0.032), seed), t), s = mix(vec3(0.13, 0.095, 0.045), vec3(0.30, 0.235, 0.115), t); return mix(g, s, dry); }`;
function sow(A, S, more) {
  const { root, you, stand, sun, shade } = A, r = dice(4177), kinds = [tuft(18, 3, 0.0021, 0.085, r), tuft(14, 2, 0.0028, 0.12, r), tuft(12, 1, 0.0046, 0.22, r)], beds = new Map();
  // how many tufts to a square metre: thickest where the cats are watched from; out to 55 m towards the sun; and a good way round about where you first stand
  const dx = stand.x - you.x, dz = stand.z - you.z, l2 = dx * dx + dz * dz || 1, from = (x, z) => { const k = clamp(((x - you.x) * dx + (z - you.z) * dz) / l2, 0, 1); return Math.hypot(you.x + dx * k - x, you.z + dz * k - z) + 9 * k; };        // (standing, you see it from higher up: it needn't be so thick)
  const thick = (x, z, d, D) => { const c = ((x - you.x) * sun[0] + (z - you.z) * sun[1]) / Math.max(D, 0.01), strip = smooth(0.66, 0.84, c); let n = d < 5 ? 106 : d < 14 ? lerp(106, 26, (d - 5) / 9) : d < 30 ? lerp(27, 10, (d - 14) / 16) : lerp(10, 7, (d - 30) / 25); n *= Math.max(strip * (1 - smooth(50, 64, d)), (1 - smooth(8, 27, d)) * lerp(1, 0.55, smooth(0, 13, Math.hypot(x - you.x, z - you.z)))); return n; };
  const put = (x, z, y, high, flat, dry, lod) => { const q = lod === 2 ? 22 : lod ? 9 : 6, key = lod + '|' + Math.floor(x / q) + '|' + Math.floor(z / q); let b = beds.get(key); if (!b) beds.set(key, b = { lod, a: [], b: [] }); b.a.push(x, y, z, high); b.b.push(r() * TAU, flat, dry, r()); };
  for (let z = Math.floor(you.z - 66); z < you.z + 66; z++) for (let x = Math.floor(you.x - 66); x < CX + 7; x++) {
    const mx = x + 0.5, mz = z + 0.5, d = from(mx, mz); if (d > 66) continue; const line = Math.min(Math.abs(mx - LINES[0]), Math.abs(mx - LINES[1])); let n = thick(mx, mz, d, Math.hypot(mx - you.x, mz - you.z)); if (n < 0.3) continue;
    const patch = noise(x * 0.23 + 40, z * 0.23), dryish = smooth(0.5, 0.8, noise(x * 0.17, z * 0.17 + 9)), tall = 0.066 + 0.05 * rough(x * 0.31, z * 0.31 + 5) + 0.014 * patch, lod = d < 4.8 ? 0 : d < 21 ? 1 : 2, path = S.way(mx, mz), earth = x > CX - 15 && d < 45 ? 1 : 0;
    n = Math.floor(n * (0.72 + 0.56 * patch) * (path < 1 ? 1.5 : 1) + r());         // (trodden, there's as much of it, only lower)
    for (let i = 0; i < n; i++) {
      const px = x + r(), pz = z + r(), s = Math.min(Math.abs(px - LINES[0]), Math.abs(px - LINES[1])); let keep = 1, h = tall * (0.7 + 0.6 * r()), flat = 0;
      if (s < 4) { const weed = smooth(0.52, 0.74, noise(px * 0.9 + 3, pz * 0.9)); keep = s < 1.8 ? 0.05 * weed : lerp(0.3 + 0.6 * weed, 1, smooth(1.8, 2.7, s)); if (s < 1.8) h *= 0.8; }
      if (keep < 1 && r() > keep) continue; if (earth) { const e = S.torn(px, pz); if (e > 0.25 && r() < e * 0.93) continue; flat += e * 0.6; }
      if (r() < 0.035) h *= 1.9;                                          // (now and then a taller one)
      if (path < 2.4) { const k = smooth(0.95, 0.42, S.way(px, pz) + (noise(px * 2, pz * 2) - 0.5) * 0.4); flat += k * (0.1 + 0.5 * r()); h *= 1 - 0.5 * k; }        // trodden down along their way
      const me = Math.hypot(px - you.x, pz - you.z); if (me < 0.9) { h *= lerp(0.45, 1, smooth(0.3, 0.9, me)); }
      put(px, pz, S.high(px, pz) + BED * S.stony(px) - 0.006, h, Math.min(1, flat), Math.min(1, dryish * 0.45 + (r() < 0.08 ? 0.45 : 0)), lod);
    }
  }
  for (const q of more) put(...q);
  const mat = leafy({ side: THREE.DoubleSide, roughness: 0.6, noSnow: false, snowMax: 0.6, wets: 0.2, vert: `
      float s1 = gl2(blade.w * 17.31 + inst2.w * 91.7), s2 = gl2(blade.w * 53.7 + inst2.w * 37.9), s3 = gl2(blade.w * 29.1 + inst2.w * 71.3), t = position.y, y1 = inst2.x + blade.z + (s3 - 0.5) * 1.4;
      float len = inst.w * mix(0.40, 1.5, s1 * s1 * 0.6 + s2 * 0.4), a0 = 0.06 + 0.34 * s3 + inst2.y * 0.75, b = mix(0.25, 1.65, s2 * s2) + inst2.y * 0.45, c1 = cos(inst2.x), s4 = sin(inst2.x);
      vec2 dir = vec2(cos(y1), sin(y1)); float a = a0 + b * t, out1 = (cos(a0) - cos(a)) / b * len, up1 = (sin(a) - sin(a0)) / b * len; vec3 across = vec3(-dir.y, 0.0, dir.x), along = vec3(dir.x * sin(a), cos(a), dir.y * sin(a));
      vec3 at = vec3(inst.x + blade.x * c1 - blade.y * s4 + dir.x * out1, inst.y + up1, inst.z + blade.x * s4 + blade.y * c1 + dir.y * out1);
      float gust = sin(gT * 1.05 + inst.x * 0.45 + inst.z * 0.31) + 0.5 * sin(gT * 2.3 - inst.x * 0.9 + inst.z * 1.3) + 0.35 * sin(gT * 5.1 + inst2.w * 40.0 + s1 * 9.0); at.xz += vec2(0.8, 0.6) * (0.05 + 0.075 * gust) * len * t * t * (1.0 - 0.7 * inst2.y);
      // (never narrower than about a dot of the picture: it would only flicker)
      float dot1 = length(cameraPosition - at) * 2.0 / (projectionMatrix[1][1] * 720.0), wide = max(position.z, dot1 * 0.42) * (1.0 - t * t * t) * (0.62 + 0.38 * min(1.0, t * 3.0));
      transformed = at + across * position.x * wide; vNormal = normalize(normalMatrix * (cross(along, across) + across * position.x * 0.45)); vAt = transformed;
      vLeaf = vec4(t, clamp(inst2.z + step(0.93, s1) * 0.65 + smoothstep(0.75, 1.0, t) * step(0.7, s3) * 0.4, 0.0, 1.0), s2, max(0.0, inst.w * 0.92 - up1) * (1.0 - 0.8 * inst2.y)); vSide = vec3(position.x, len, blade.w * 91.0 + inst2.w * 57.0);`,
    // (along the edge of a thin triangle, what its corners say can overshoot: hence the clamp)
    colour: `vec4 vL = clamp(vLeaf, 0.0, 1.0); float big = texture2D(tNoise, vAt.xz / 23.0).r; diffuseColor.rgb = blade(vL.x, vL.y, vL.z) * (0.8 + 0.4 * big) * (0.88 + 0.12 * smoothstep(0.0, 0.35, abs(vSide.x)));
      thru = mix(vec3(0.170, 0.300, 0.030), vec3(0.38, 0.29, 0.10), vL.y) * (0.55 + 0.6 * vL.x) * (0.8 + 0.4 * vL.z); deep = vL.w * 2.6; dim = mix(0.36, 1.0, smoothstep(0.0, 0.75, vL.x)); cat = catShade(vAt);
      float d = length(vViewPosition); vec2 cell = vec2(vSide.x * 1.5, vL.x * vSide.y / 0.0042); float w = gh(floor(cell) + floor(vSide.z * 13.0)); vec2 q = fract(cell) - 0.5; dewy = dewK * step(0.972, w) * smoothstep(0.42, 0.2, length(q)) * (1.0 - smoothstep(3.0, 11.0, d)) * smoothstep(0.25, 0.6, vL.x);`,
    bump: 'if (dot(normal, vViewPosition) < 0.0) normal = -normal;' },
  { vhead: 'attribute vec4 blade, inst, inst2; varying vec4 vLeaf; varying vec3 vSide; float gl2(float n){ return fract(sin(n) * 4375.5453); }', fhead: `varying vec4 vLeaf; varying vec3 vSide; ${GREEN}`, shade });
  for (const { lod, a, b } of beds.values()) {
    const k = kinds[lod], g = new THREE.InstancedBufferGeometry(), box = new THREE.Box3(), v = new THREE.Vector3(); g.setAttribute('position', k.at); g.setAttribute('blade', k.bl); g.setAttribute('normal', k.nor); g.setIndex(k.idx);
    g.setAttribute('inst', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute('inst2', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); g.instanceCount = a.length / 4;
    for (let i = 0; i < a.length; i += 4) box.expandByPoint(v.set(a[i], a[i + 1], a[i + 2])); g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 0.5; mesh(root, g, mat, false).name = 'grass';
  }
}

// ---------- weeds ----------
// Small plants built leaf by leaf, each kind one geometry drawn many times: grasses in seed, clover, dandelions (some gone to clocks), broad leaves lying flat
function weeds(A, S) {
  const { root, you, sun, shade } = A, r = dice(911), V = () => ({ at: [], col: [], idx: [] }), v3 = (x, y, z) => new THREE.Vector3(x, y, z), up = v3(0, 1, 0);
  const quad = (g, a, b, c, d, col, col2 = col) => { const o = g.at.length / 3; for (const p of [a, b, c, d]) g.at.push(p.x, p.y, p.z); g.col.push(...col, ...col, ...col2, ...col2); g.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  // a leaf from a, `long` that way (turn), rising at `rise` and falling over by `bend`; half as wide as wide
  const leaf = (g, a, turn, long, wide, rise, bend, col, jag = 0, n = 5) => { const dir = v3(Math.cos(turn), 0, Math.sin(turn)), s = v3(-dir.z, 0, dir.x), p = a.clone(); let was = null, an = rise; for (let i = 0; i <= n; i++) { const t = i / n, w = wide * Math.pow(Math.sin(Math.PI * (0.06 + 0.92 * Math.pow(t, 0.75))), 0.8) * (1 - jag * (i % 2)), l = p.clone().addScaledVector(s, -w), q = p.clone().addScaledVector(s, w); q.y += w * 0.25; l.y += w * 0.25; if (was) quad(g, was[0], was[1], q, l, col.map((c) => c * (0.8 + 0.3 * t))); was = [l, q]; an -= bend / n; p.addScaledVector(dir, Math.cos(an) * long / n); p.y += Math.sin(an) * long / n; } return p; };
  const stalk = (g, a, turn, long, w, lean, col, col2) => { let p = a.clone(); const n = long > 0.09 ? 4 : 2, s = v3(-Math.sin(turn), 0, Math.cos(turn)), f = v3(Math.cos(turn), 0, Math.sin(turn)); for (let i = 0; i < n; i++) { const an = lean * (i + 0.5) / n, q = p.clone().addScaledVector(f, Math.sin(an) * long / n); q.y += Math.cos(an) * long / n; const k = 1 - 0.12 * i, c = col.map((x, j) => lerp(x, (col2 || col)[j], i / n)); quad(g, p.clone().addScaledVector(s, -w * k), p.clone().addScaledVector(s, w * k), q.clone().addScaledVector(s, w * k), q.clone().addScaledVector(s, -w * k), c); quad(g, p.clone().addScaledVector(f, -w * k), p.clone().addScaledVector(f, w * k), q.clone().addScaledVector(f, w * k), q.clone().addScaledVector(f, -w * k), c); p = q; } return p; };
  const seed = V(), clover = V(), lion = V(), clock = V(), dock = V(), straw = [0.27, 0.215, 0.11], pale = [0.17, 0.17, 0.065], O = v3(0, 0, 0);
  for (let i = 0; i < 4; i++) { const a = r() * TAU, long = 0.2 + r() * 0.14, lean = 0.2 + r() * 0.5, tip = stalk(seed, v3(Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02), a, long, 0.0007, lean, pale, straw); for (let k = 0; k < 11; k++) { const t = k / 11, b = k * 2.4, p = tip.clone().addScaledVector(v3(Math.cos(a) * Math.sin(lean), Math.cos(lean), Math.sin(a) * Math.sin(lean)), (t - 0.25) * 0.075); leaf(seed, p, b, 0.013 * (1.25 - t), 0.0016, 1.15, 0.5, straw, 0, 2); } }
  for (let i = 0; i < 9; i++) { const a = r() * TAU, d = 0.09 * Math.sqrt(r()), g = [0.034 + r() * 0.012, 0.088 + r() * 0.03, 0.022], top = stalk(clover, v3(Math.cos(a) * d, 0, Math.sin(a) * d), a, 0.045 + r() * 0.04, 0.0006, 0.4, [0.05, 0.09, 0.03]); for (let k = 0; k < 3; k++) leaf(clover, top, a + k * TAU / 3, 0.012 + r() * 0.004, 0.0062, 0.3, 0.35, g, 0, 3); }
  for (let i = 0; i < 9; i++) { const g = [0.040, 0.092 + r() * 0.03, 0.018], a = i * 2.4 + r(); leaf(lion, O, a, 0.09 + r() * 0.05, 0.011, 0.55 + r() * 0.3, 0.9, g, 0.45, 8); leaf(dock, O, a, 0.08 + r() * 0.06, 0.019, 0.5 + r() * 0.35, 0.8, [0.045, 0.098, 0.024], 0, 5); }
  for (const [a, h] of [[0.4, 0.10], [2.6, 0.07]]) { const p = stalk(lion, O, a, h, 0.0013, 0.35, [0.09, 0.11, 0.04], [0.13, 0.10, 0.05]); for (let k = 0; k < 26; k++) leaf(lion, p, k * 2.4, 0.007 + 0.011 * (k % 13) / 13, 0.0017, 1.2 - 1.1 * (k % 13) / 13, 0.2, [0.62, 0.43, 0.025], 0, 1); }
  { const p = stalk(clock, O, 1, 0.17, 0.0012, 0.18, [0.09, 0.11, 0.05], [0.14, 0.12, 0.07]); for (let k = 0; k < 80; k++) { const y = 1 - 2 * (k + 0.5) / 80, q = Math.sqrt(1 - y * y), a = k * 2.39996, d = v3(Math.cos(a) * q, y, Math.sin(a) * q), s = d.clone().cross(up).normalize(), e = p.clone().addScaledVector(d, 0.016), s2 = d.clone().cross(s); quad(clock, p.clone().addScaledVector(s, 0.0002), p.clone().addScaledVector(s, -0.0002), e.clone().addScaledVector(s, -0.0003), e.clone().addScaledVector(s, 0.0003), [0.3, 0.27, 0.2]); for (const w of [s, s2]) quad(clock, e, e.clone().addScaledVector(w, 0.0055).addScaledVector(d, 0.0045), e.clone().addScaledVector(d, 0.0012), e.clone().addScaledVector(w, -0.0055).addScaledVector(d, 0.0045), [0.5, 0.48, 0.44]); } }
  const mat = leafy({ side: THREE.DoubleSide, vertexColors: true, snowMax: 0.5, vert: `
      float c1 = cos(inst2.x), s1 = sin(inst2.x); vec3 at = vec3(position.x * c1 - position.z * s1, position.y, position.x * s1 + position.z * c1) * inst.w, nn = vec3(normal.x * c1 - normal.z * s1, normal.y, normal.x * s1 + normal.z * c1);
      float gust = sin(gT * 1.05 + inst.x * 0.45 + inst.z * 0.31) + 0.6 * sin(gT * 2.9 + inst2.w * 30.0); at.xz += vec2(0.8, 0.6) * (0.3 + gust) * at.y * at.y * 0.22; transformed = at + inst.xyz; vNormal = normalize(normalMatrix * (nn + vec3(0.0, 0.002, 0.0))); vAt = transformed; vTall = vec2(at.y, inst2.w);`,
    colour: 'diffuseColor.rgb *= 0.8 + 0.4 * vTall.y; thru = diffuseColor.rgb * vec3(1.7, 1.55, 0.95); deep = max(0.0, 0.085 - vTall.x) * 2.4; dim = mix(0.35, 1.0, smoothstep(0.0, 0.09, vTall.x)); cat = catShade(vAt); dewy = 0.0;',
    bump: 'if (dot(normal, vViewPosition) < 0.0) normal = -normal;' }, { vhead: 'attribute vec4 inst, inst2; varying vec2 vTall;', fhead: 'varying vec2 vTall;', shade });
  // (more of them the way you'll be looking, and none where the cats walk)
  const strew = (g, n, reach, lo, hi, clump, free) => {
    const a = [], b = [], box = new THREE.Box3(), v = v3(0, 0, 0); for (let tries = 0; tries < n * 6 && a.length < n * 4; tries++) {
      const d = 1.0 + Math.pow(r(), 0.75) * reach, sunny = r() < 0.72, t = sunny ? Math.atan2(sun[1], sun[0]) + (r() - 0.5) * 1.5 : r() * TAU, x = you.x + Math.cos(t) * d, z = you.z + Math.sin(t) * d; if (clump && noise(x * 0.8 + clump, z * 0.8) < 0.56) continue; const s = Math.min(Math.abs(x - LINES[0]), Math.abs(x - LINES[1]));
      if (s < 1.7 || x > CX || S.way(x, z) < free || (x > CX - 14 && S.torn(x, z) > 0.4)) continue; a.push(x, S.high(x, z) + BED * S.stony(x) - 0.004, z, lerp(lo, hi, r())); b.push(r() * TAU, 0, 0, r()); box.expandByPoint(v.set(x, a[a.length - 3], z));
    }
    const q = new THREE.InstancedBufferGeometry(), f = geometry(g.at, { color: [g.col, 3] }, g.idx); q.setIndex(f.index); for (const k of ['position', 'color', 'normal']) q.setAttribute(k, f.attributes[k]); q.setAttribute('inst', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); q.setAttribute('inst2', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); q.instanceCount = a.length / 4; q.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); q.boundingSphere.radius += 0.6; mesh(root, q, mat, false).name = 'weeds';
  };
  strew(seed, 230, 24, 0.75, 1.15, 0, 1.2); strew(clover, 250, 11, 0.8, 1.3, 11, 0.55); strew(lion, 60, 15, 0.8, 1.2, 0, 0.8); strew(dock, 90, 14, 0.7, 1.3, 5, 0.75);
}

// ---------- the track ----------
// a bar with this outline ([x, y, how worn]...) swept along a path: frames of { p, r, u } (where, which way is across it, which way is up)
function sweep(outline, frames, out) {
  const n = outline.length, d = new THREE.Vector3(), q = new THREE.Vector3(); for (let k = 0; k < n; k++) {
    const a = outline[k], b = outline[(k + 1) % n], nx = b[1] - a[1], ny = a[0] - b[0], l = Math.hypot(nx, ny) || 1, o = out.at.length / 3, worn = Math.min(a[2], b[2]);
    frames.forEach((f, i) => { for (const e of [a, b]) { d.copy(f.p).addScaledVector(f.r, e[0]).addScaledVector(f.u, e[1]); out.at.push(d.x, d.y, d.z); q.copy(f.r).multiplyScalar(nx / l).addScaledVector(f.u, ny / l); out.nor.push(q.x, q.y, q.z); out.col.push(worn, e[1] / HIGH, f.s || 0); } if (i) { const c = o + i * 2; out.idx.push(c - 2, c - 1, c, c - 1, c + 1, c); } });
  }
  for (const [f, s] of [[frames[0], -1], [frames[frames.length - 1], 1]]) { const o = out.at.length / 3, w = q.crossVectors(f.r, f.u).multiplyScalar(s).clone(); for (const e of outline) { d.copy(f.p).addScaledVector(f.r, e[0]).addScaledVector(f.u, e[1]); out.at.push(d.x, d.y, d.z); out.nor.push(w.x, w.y, w.z); out.col.push(0, 0.5, 0); } for (let i = 1; i < n / 2; i++) { const a = o + i - 1, b = o + i, c = o + n - i, e = o + ((n - i + 1) % n); out.idx.push(...(s > 0 ? [a, b, c, a, c, e] : [a, c, b, a, e, c])); } }
}
const HALF = [[0.070, 0, 0], [0.070, 0.010, 0], [0.024, 0.025, 0], [0.010, 0.040, 0], [0.008, 0.103, 0], [0.034, 0.117, 0], [0.036, 0.139, 0], [0.030, 0.1485, 1], [0.014, HIGH, 1]], OUTLINE = [...HALF, ...HALF.map(([x, y, w]) => [-x, y, w]).reverse()];
const across = new THREE.Vector3(1, 0, 0), upright = new THREE.Vector3(0, 1, 0);

function layTrack(A, S, tex) {
  const { root, you } = A, r = dice(77), top = -1.6 + BED, bar = { at: [], nor: [], col: [], idx: [] }, straight = (x, z0, z1) => sweep(OUTLINE, [{ p: new THREE.Vector3(x, top, z0), r: across, u: upright }, { p: new THREE.Vector3(x, top, z1), r: across, u: upright }], bar);
  // the line that's whole
  for (const s of [-RAIL, RAIL]) straight(LINES[1] + s, -1200, 1200);
  // the line the train was on: whole under your window; before and behind that it's sprung out from under the cars, bent and twisted
  const z0 = S.from.z, bent = (x, za, zb, side, rise, twist, seed) => { const f = [], n = 34, d = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), P = (t) => { const k = Math.pow(t, 2.1); return d.set(x + side * k + 0.16 * Math.sin(t * 7 + seed) * t, top + rise * Math.pow(t, 2.6) + 0.05 * Math.sin(t * 9 + seed) * t, lerp(za, zb, t * (1 - 0.06 * t))).clone(); };
    for (let i = 0; i <= n; i++) { const t = i / n; a.copy(P(Math.min(1, t + 0.01))).sub(P(Math.max(0, t - 0.01))).normalize(); if (zb < za) a.negate(); const w = twist * t * t, ri = b.crossVectors(upright, a).normalize().clone(), u = a.clone().cross(ri).normalize(), c = Math.cos(w), e = Math.sin(w); f.push({ p: P(t), r: ri.clone().multiplyScalar(c).addScaledVector(u, e), u: u.clone().multiplyScalar(c).addScaledVector(ri, -e), s: 1 }); }
    if (zb < za) f.reverse(); sweep(OUTLINE, f, bar); };
  const L0 = LINES[0]; straight(L0 - RAIL, z0 - 5, z0 + 3.2); straight(L0 + RAIL, z0 - 9, z0 + 6); bent(L0 - RAIL, z0 + 3.2, z0 + 14.5, -2.0, 0.95, 0.9, 1); bent(L0 + RAIL, z0 + 6, z0 + 18, 1.2, 0.3, -0.5, 2); bent(L0 - RAIL, z0 - 5, z0 - 14, -1.5, 0.42, -0.7, 3); bent(L0 - RAIL, z0 + 30, z0 + 17.5, -1.9, 0.6, 1.2, 4); bent(L0 + RAIL, z0 + 32, z0 + 40, -2.6, 1.35, 0.8, 5); straight(L0 - RAIL, z0 + 30, z0 + 36);
  bent(L0 - RAIL, z0 + 36, z0 + 47, -2.2, 0.5, 0.6, 6); for (const s of [-RAIL, RAIL]) { straight(L0 + s, z0 + 60, 1200); straight(L0 + s, -1200, z0 - 30); }
  const rust = outdoor({ vertexColors: true, roughness: 1, sky: 1, blur: 2.5, noSnow: true, colour: `float n = texture2D(tNoise, vAt.zy * vec2(0.8, 5.0) + vAt.x).r, m = texture2D(tNoise, vAt.zx * vec2(0.13, 1.0)).r, w = vColor.r * smoothstep(0.1, 0.35, n + 0.35 * m + 0.1);
      vec3 c = mix(vec3(0.034, 0.026, 0.021), vec3(0.068, 0.043, 0.030), smoothstep(0.25, 0.75, n * 0.6 + m * 0.4)); c = mix(c, vec3(0.055, 0.045, 0.036), smoothstep(0.35, 0.0, vColor.g) * 0.7); diffuseColor.rgb = mix(c, vec3(0.20, 0.19, 0.18), w); roughnessFactor = mix(1.2, 0.42 + 0.35 * m, w);` });
  mesh(root, geometry(bar.at, { normal: [bar.nor, 3], color: [bar.col, 3] }, bar.idx), rust, true).name = 'rails';

  // sleepers, and what holds the rails to them. Each is turned, sunk and worn a little differently
  const box = new THREE.BoxGeometry(2.55, 0.13, 0.25, 9, 1, 3), p = box.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = Math.abs(x) > 1.27 ? 1 : 0, c = Math.abs(z) > 0.12 && Math.abs(y) > 0.06; p.setXYZ(i, x + (e ? (noise(y * 40 + x * 9, z * 22) - 0.6) * 0.05 : 0), y * (c ? 0.86 : 1) + (y > 0.06 ? (noise(x * 5, z * 30) - 0.5) * 0.012 : 0), z * (c ? 0.93 : 1) + (noise(x * 4 + 9, y * 20) - 0.5) * 0.014); } box.computeVertexNormals();
  const wood = outdoor({ roughness: 0.9, matte: 0.3, wets: 0.3, colour: `float run = texture2D(tNoise, vec2(vAt.x * 0.22, vAt.z * 5.0 + vAt.y * 4.0) + vTint).r, fine = texture2D(tNoise, vec2(vAt.x * 0.9, vAt.z * 21.0 + vAt.y * 17.0) + vTint * 3.0).r, blot = texture2D(tNoise, vAt.xz * 0.7 + vTint * 5.0).r, crack = smoothstep(0.30, 0.22, run) * step(0.5, abs(vNo.y) + abs(vNo.z));
      vec3 c = mix(vec3(0.052, 0.038, 0.027), vec3(0.155, 0.126, 0.096), 0.65 * run + 0.5 * fine); c = mix(c, vec3(0.026, 0.021, 0.017), smoothstep(0.5, 0.2, abs(abs(vAt.x) - 0.72)) * 0.55 * blot + smoothstep(0.55, 0.8, blot) * 0.35); c *= 0.75 + 0.5 * fract(vTint * 7.0); diffuseColor.rgb = c * (1.0 - 0.8 * crack);`,
    bump: 'float run = texture2D(tNoise, vec2(vAt.x * 0.22, vAt.z * 5.0 + vAt.y * 4.0) + vTint).r; vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), e = cross(py, normal), f = cross(normal, px); float det = dot(px, e); if (abs(det) > 1e-12) normal = normalize(abs(det) * normal - sign(det) * 0.012 * (dFdx(run) * e + dFdy(run) * f));', head: 'varying float vTint;', vert: 'vTint = fract(instanceMatrix[3].z * 0.37 + instanceMatrix[3].x * 0.61);' });
  const was = wood.onBeforeCompile; wood.onBeforeCompile = (sh, q) => { was(sh, q); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTint;'); };
  const beams = [], far = [], chairs = [], O = new THREE.Object3D(), put = (list, x, y, z, a, b, c, s = 1, t = 1) => { O.position.set(x, y, z); O.rotation.set(a, b, c, 'YXZ'); O.scale.set(s, 1, t); O.updateMatrix(); list.push(O.matrix.clone()); };
  const at0 = Math.round((you.z - 46) / GAP), at1 = Math.round((you.z + 50) / GAP);
  for (let i = -1 * Math.round(190 / GAP) + at0; i < at1 + 190 / GAP; i++) for (const m of LINES) {
    const z = i * GAP + (r() - 0.5) * 0.05, near = i >= at0 && i < at1, own = m === L0, d = z - z0, whole = !own || d < -30 || d > 60 || (d > -4.6 && d < 2.9), y = top - 0.075; if (!near) { put(far, m, y, z, 0, (r() - 0.5) * 0.03, 0); continue; }
    if (whole) { put(beams, m + (r() - 0.5) * 0.06, y - r() * 0.012, z, (r() - 0.5) * 0.03, (r() - 0.5) * 0.035, (r() - 0.5) * 0.012, 0.98 + r() * 0.04, 0.92 + r() * 0.16); for (const s of [-RAIL, RAIL]) put(chairs, m + s, top - 0.004, z, 0, r() < 0.5 ? 0 : Math.PI, 0); }
    // (where it's torn up, some are still about in their places, some thrown out on your side, some broken in two)
    else { const u = r(); if (u < 0.45) put(beams, m + (r() - 0.6) * 0.9, y + r() * 0.12, z, (r() - 0.5) * 0.5, (r() - 0.5) * 0.9, (r() - 0.5) * 0.12); else if (u < 0.78) { const x = m - 1.1 - r() * 1.1; if (S.way(x, z) > 2.0 && z > z0 + 3) put(beams, x, S.high(x, z) + 0.1 + r() * 0.12, z, (r() - 0.5) * 1.6, r() * 3, (r() - 0.5) * 0.28, r() < 0.4 ? 0.45 : 1); } }
  }
  const many = (geo, mat, list, cast) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = cast; m.receiveShadow = true; m.computeBoundingSphere(); root.add(m); return m; };
  many(box, wood, beams, true); many(new THREE.BoxGeometry(2.55, 0.13, 0.25), wood, far, false);
  // a chair: the iron plate, its two jaws, the wooden key, the bolts
  { const g = { at: [], nor: [], col: [], idx: [] }, block = (x, y, z, w, h, d, worn = 0, slope = 0) => { const b = new THREE.BoxGeometry(w, h, d), q = b.attributes.position, o = g.at.length / 3; for (let i = 0; i < q.count; i++) { const hi = q.getY(i) > 0; g.at.push(q.getX(i) * (hi ? 1 - slope : 1) + x, q.getY(i) + y, q.getZ(i) * (hi ? 1 - slope * 0.5 : 1) + z); g.nor.push(b.attributes.normal.getX(i), b.attributes.normal.getY(i), b.attributes.normal.getZ(i)); g.col.push(worn, 0.6, 0); } for (const i of b.index.array) g.idx.push(o + i); };
    block(0, 0.006, 0, 0.36, 0.022, 0.17, 0, 0.06); block(0.055, 0.045, 0, 0.055, 0.07, 0.10, 0, 0.45); block(-0.065, 0.045, 0, 0.055, 0.07, 0.10, 0, 0.45); block(-0.034, 0.066, 0.01, 0.03, 0.04, 0.17); for (const x of [-0.14, 0.14]) for (const z of [-0.045, 0.045]) block(x, 0.028, z, 0.026, 0.026, 0.026, 0, 0.3);
    many(geometry(g.at, { normal: [g.nor, 3], color: [g.col, 3] }, g.idx), rust, chairs, false);
    // where one length of rail ends and the next begins: two plates and four bolts, on either side
    g.at = []; g.nor = []; g.col = []; g.idx = []; for (const s of [-1, 1]) { block(s * 0.018, 0.068, 0, 0.016, 0.062, 0.52); for (const z of [-0.2, -0.07, 0.07, 0.2]) block(s * 0.032, 0.068, z, 0.018, 0.026, 0.026); } block(0, 0.09, 0, 0.0745, 0.126, 0.007);
    const joints = []; for (let k = -4; k < 6; k++) for (const s of [-RAIL, RAIL]) put(joints, LINES[1] + s, top, z0 + 2.9 + k * 13.2 + (s > 0 ? 6.6 : 0), 0, 0, 0); many(geometry(g.at, { normal: [g.nor, 3], color: [g.col, 3] }, g.idx), rust, joints, false); }

  // the beds: a photograph of crushed stone over a heaped shape, fine near by, plain far off
  const at = [], idx = [], zs = []; for (let z = -1200; z < you.z - 200; z += 200) zs.push(z); for (let z = you.z - 200; z < you.z - 40; z += 8) zs.push(z); for (let z = you.z - 40; z < you.z + 46; z += 0.17) zs.push(z); for (let z = you.z + 46; z < you.z + 206; z += 8) zs.push(z); for (let z = you.z + 206; z <= 1201; z += 195) zs.push(z);
  const xs = []; for (let x = -2.15; x < 2.16; x += 0.172) xs.push(x); const own = (x, z) => S.bedTop(x, z);
  for (const m of LINES) { const o = at.length / 3; for (const z of zs) for (const x of xs) at.push(m + x, Math.abs(z - you.z) < 48 ? own(m + x, z) : -1.6 - 0.02 + (BED - 0.015) * smooth(EDGE + 0.1, 1.45, Math.abs(x)) + 0.02, z); const w = xs.length; for (let j = 1; j < zs.length; j++) for (let i = 1; i < w; i++) { const a = o + (j - 1) * w + i - 1, b = a + 1, c = a + w, d = c + 1; idx.push(a, c, b, b, c, d); } }
  const stone = outdoor({ roughness: 0.95, matte: 0.25, wets: 0.35, uniforms: tex, head: `uniform sampler2D tStone, nStone, tSoil; ${LAID}`,
    colour: `vec2 p = vAt.xz; float a = texture2D(tNoise, p / 7.0).r, b = texture2D(tNoise, p * 0.9 + 0.3).r, l = min(abs(p.x - ${LINES[0].toFixed(3)}), abs(p.x - ${LINES[1].toFixed(3)})); vec3 s = laid(tStone, ${MEAN.stone}, p, 2.9); s = pow(s, vec3(1.35));
      vec3 c = mix(vec3(0.098, 0.086, 0.071), vec3(0.070, 0.056, 0.042), smoothstep(0.35, 0.7, a)); c = mix(c, vec3(0.115, 0.066, 0.038), smoothstep(0.35, 0.05, abs(l - 0.72)) * 0.6); c = mix(c, vec3(0.055, 0.050, 0.030), smoothstep(1.2, 2.0, l + b * 0.5) * 0.7); diffuseColor.rgb = c * s;`,
    bump: 'normal = dented(normal, dent(nStone, vAt.xz, 2.9), 1.3);' });
  const bm = mesh(root, geometry(at, {}, idx), stone, false); bm.name = 'bed';
}

// ---------- stones ----------
// thousands of small sharp ones, each the same rough lump squashed and turned its own way; and clods of earth among them
function scatter(A, S) {
  const { root, you } = A, r = dice(2003), g = new THREE.IcosahedronGeometry(1, 0), q = g.attributes.position, z0 = S.from.z; for (let i = 0; i < q.count; i++) { const k = Math.round(q.getX(i) * 50) * 7 + Math.round(q.getY(i) * 50) * 13 + Math.round(q.getZ(i) * 50) * 29, h = (n) => lump(k, n) - 0.5, s = 0.84 + h(1) * 0.5; q.setXYZ(i, q.getX(i) * s + h(2) * 0.4, q.getY(i) * s + h(3) * 0.4, q.getZ(i) * s + h(4) * 0.4); } g.computeVertexNormals();
  const patches = new Map(), E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), put = (x, y, z, size, c, flat = 0.75) => { const k = (x < -7.7 ? 'g' + Math.floor((z - you.z) / 24) : 't' + Math.floor((z - you.z) / 10)); let p = patches.get(k); if (!p) patches.set(k, p = { m: [], c: [] }); Q.setFromEuler(E.set(r() * TAU, r() * TAU, r() * TAU)); M.compose(V.set(x, y, z), Q, W.set(size * (0.75 + r() * 0.6), size * (flat + r() * 0.35), size * (0.8 + r() * 0.5))); p.m.push(...M.elements); p.c.push(...c); };
  const grey = () => { const v = 0.45 + r() * 1.0, w = r(); return w < 0.5 ? [0.108 * v, 0.096 * v, 0.080 * v] : w < 0.86 ? [0.092 * v, 0.068 * v, 0.046 * v] : w < 0.97 ? [0.074 * v, 0.078 * v, 0.080 * v] : [0.19 * v, 0.18 * v, 0.16 * v]; }, soil = () => { const v = 0.6 + r() * 0.8; return [0.050 * v, 0.031 * v, 0.018 * v]; };
  for (let z = Math.floor(you.z - 24); z < you.z + 34; z++) for (let x = -8; x <= 2; x++) {
    const d = Math.min(Math.abs(z + 0.5 - z0), 99), thick = d < 7 ? 200 : d < 13 ? lerp(200, 60, (d - 7) / 6) : lerp(62, 12, (d - 14) / 18), far = x < CX - 0.5 ? 1 : 0.6;
    for (let i = Math.floor(Math.max(0, thick) * far + r()); i > 0; i--) {
      const px = x + r(), pz = z + r(), a = Math.abs(px - LINES[0]), b = Math.abs(px - LINES[1]), l = Math.min(a, b), own = a < b, ploughed = own && (pz > z0 + 3 || pz < z0 - 5); if (l > 1.65 && r() > Math.exp(-(l - 1.65) * (ploughed ? 2.0 : 3.0)) * 0.9 || px > 1.9) continue; if (Math.abs(l - RAIL) < 0.06) continue;
      // (hardly any lie on the sleepers, and those are small)
      const on = l < 1.28 && !ploughed && Math.abs(((pz / GAP + 0.5) % 1 + 1) % 1 - 0.5) * GAP < 0.13; if (on && r() > 0.06) continue; const s = (on ? 0.011 : 0.014 + 0.017 * r() * r() + 0.008 * r()) * (d > 14 ? 1.25 : 1), y = l < 2.12 ? S.bedTop(px, pz) : S.high(px, pz) + 0.004; if (S.way(px, pz) < 0.5 && s > 0.03) continue; put(px, y + (on ? 0.02 : s * 0.25 + 0.016 * r() * (l < 1.5 ? 1 : 0)), pz, s, grey());
    }
  }
  // stones and clods flung into the grass, most of them near the cars
  for (const h of S.hits) for (let i = 0; i < 200; i++) {
    const w = h.row[Math.floor(r() * h.row.length)], s = r() < 0.7 ? -1 : 1, d = 0.1 + Math.pow(r(), 2) * 2.6, e = s < 0 ? w.lo - d : w.hi + d, x = w.x + h.ax * e, z = w.z + h.az * e + (r() - 0.5) * 0.5; if (S.way(x, z) < 1.0) continue; const clod = r() < 0.68, size = clod ? 0.018 + 0.075 * Math.pow(r(), 3) : 0.015 + 0.02 * r();
    put(x, S.high(x, z) + S.heap(x, z) + BED * S.stony(x) + size * 0.35, z, size, clod ? soil() : grey(), 0.8);
  }
  for (let i = 0; i < 160; i++) { const a = r() * TAU, d = 1.2 + r() * 12, x = you.x + Math.cos(a) * d, z = you.z + Math.sin(a) * d; if (x < -8 && S.way(x, z) > 0.8) put(x, S.high(x, z) + 0.006, z, 0.012 + 0.018 * r(), grey()); }
  const mat = outdoor({ roughness: 0.92, matte: 0.4, wets: 0.3, colour: 'float n = texture2D(tNoise, vAt.xy * 0.31 + vAt.z * 0.2).r, m = texture2D(tNoise, vAt.zy * 1.3 + 0.2).r; diffuseColor.rgb *= 0.62 + 0.5 * n + 0.3 * m;' });
  for (const p of patches.values()) { const n = p.m.length / 16, m = new THREE.InstancedMesh(g, mat, n); m.instanceMatrix.array.set(p.m); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(p.c), 3); m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'stones'; root.add(m); }
}

// ---------- torn earth ----------
// Along each side of every car near by, and on behind it, the soil it has pushed up as it slid: a heap that hugs the car, steep against it and
// falling away outward, lumpy, with the torn edge of the turf along its foot
function plough(A, S, tex, grass) {
  const at = [], col = [], idx = [], r = dice(515), outs = [-0.75, -0.42, -0.2, -0.04, 0.1, 0.22, 0.34, 0.48, 0.64, 0.82, 1.02, 1.25, 1.5], shape = [0.1, 0.55, 0.85, 1, 1.02, 0.9, 0.72, 0.52, 0.34, 0.2, 0.09, 0.02, -0.12];
  S.heaps.forEach((e) => {
    const o = at.length / 3, w = outs.length; e.pts.forEach((c, j) => { outs.forEach((s, i) => { const x = c.x + e.nx * s, z = c.z + e.nz * s, b = shape[i], y = S.high(x, z) + BED * S.stony(x) * 0.9 + c.big * (b + (i > 0 && i < w - 1 ? (rough(x * 3.1, z * 3.1) - 0.5) * 1.1 * (0.35 + b) + (noise(x * 11, z * 11) - 0.5) * 0.22 : 0)) - 0.012; at.push(x, y, z); col.push(smooth(0.62, 1.15, s + (rough(x * 2, z * 2) - 0.5) * 0.9), 0, 0); if (j && i) { const q = o + j * w + i; if (e.flip) idx.push(q - w - 1, q - w, q - 1, q - w, q, q - 1); else idx.push(q - w - 1, q - 1, q - w, q - w, q - 1, q); } });
      // grass still growing out of the turf at its foot, pushed over
      if (c.big > 0.05) for (let k = 0; k < 5; k++) { const s = 0.72 + r() * 0.8, x = c.x + e.nx * s + (r() - 0.5) * 0.2, z = c.z + e.nz * s + (r() - 0.5) * 0.2; if (S.stony(x) < 0.3 && S.way(x, z) > 1) grass(x, z, S.high(x, z) + c.big * Math.max(0, lerp(0.4, 0, (s - 0.5) / 0.7)), 0.06 + r() * 0.06, 0.3 + r() * 0.6, r() * 0.7, 1); } }); });
  if (!at.length) return;
  const m = outdoor({ vertexColors: true, roughness: 0.9, matte: 0.5, wets: 0.3, side: THREE.DoubleSide, uniforms: tex, head: `uniform sampler2D tSoil, nSoil, tGrass; ${LAID}`,
    colour: `vec2 p = vAt.xz + vAt.y * 0.7; float n = texture2D(tNoise, p * 0.6).r; vec3 s = laid(tSoil, ${MEAN.soil}, p, 1.7), c = mix(vec3(0.030, 0.019, 0.011), vec3(0.066, 0.043, 0.026), n) * pow(s, vec3(1.3)); c = mix(c, vec3(0.040, 0.046, 0.017) * plain(laid(tGrass, ${MEAN.grass}, p, 2.6)), smoothstep(0.4, 0.6, vColor.r)); diffuseColor.rgb = c; roughnessFactor = mix(0.72, 0.95, n);`, bump: 'normal = dented(normal, dent(nSoil, vAt.xz + vAt.y * 0.7, 1.7), 1.2);' });
  mesh(A.root, geometry(at, { color: [col, 3] }, idx), m, true).name = 'torn earth';
}
// where those heaps lie and how big they are, and how high the bed of stones is, lumps and all: worked out first, as other things lie on them
function shapeUp(S) {
  const z0 = S.from.z, clear = (x, z) => smooth(1.0, 2.3, S.way(x, z)); S.heaps = [];
  for (const h of S.hits) for (const s of [-1, 1]) {
    const pts = [], step = 0.22, first = h.row[0], last = h.row[h.row.length - 1], L = Math.hypot(last.x - first.x, last.z - first.z), tail = 8, e = { nx: h.ax * s, nz: h.az * s, flip: s < 0, pts };
    for (let d = -tail; d < L + 0.9; d += step) { const k = clamp(d / L, 0, 1) * (h.row.length - 1), i = Math.min(h.row.length - 2, Math.floor(k)), a = h.row[i], b = h.row[i + 1], f = k - i, side = s < 0 ? lerp(a.lo, b.lo, f) : lerp(a.hi, b.hi, f), past = d < 0 ? d : Math.max(0, d - L), x = lerp(a.x, b.x, f) + h.ax * side + h.lx * past, z = lerp(a.z, b.z, f) + h.az * side + h.lz * past;
      const big = (0.13 + 0.34 * Math.pow(rough(d * 0.35 + h.k * 9, s * 5), 1.6)) * smooth(-tail, -1, d) * smooth(L + 0.9, L, d) * (1 + 0.6 * smooth(L - 4, L - 0.5, d)) * clear(x + e.nx * 0.6, z + e.nz * 0.6); pts.push({ x, z, big }); }
    S.heaps.push(e);
  }
  S.heap = (x, z) => { let y = 0; for (const e of S.heaps) for (let i = 0; i < e.pts.length; i += 2) { const p = e.pts[i], a = x - p.x, b = z - p.z, out = a * e.nx + b * e.nz, l = Math.abs(a * e.nz - b * e.nx); if (l < 0.3 && out > -0.6 && out < 1.2) y = Math.max(y, p.big * (out < 0.15 ? 0.9 : 0.9 * (1 - (out - 0.15) / 1.05))); } return y; };
  S.bedTop = (x, z) => {
    const m = Math.abs(x - LINES[0]) < Math.abs(x - LINES[1]) ? LINES[0] : LINES[1], d = Math.abs(x - m), edge = smooth(EDGE + 0.12, 1.45, d + (noise(x * 2, z * 2) - 0.5) * 0.16), torn = m === LINES[0] ? Math.max(smooth(z0 + 2.6, z0 + 4.5, z), smooth(z0 - 4.6, z0 - 6.5, z)) * (1 - smooth(z0 + 55, z0 + 60, z)) * clamp(S.way(x, z) - 0.8, 0, 1) : 0;
    return S.high(x, z) - 0.02 + (BED + 0.004) * edge + (noise(x * 9, z * 9) - 0.5) * 0.022 * edge + torn * edge * (rough(x * 1.3, z * 0.8) - 0.55) * 0.42;
  };
}

// root: put things in it; world: world.js's; ground(x, z): the land's height as it's drawn; bed(x): how much higher it is on the track's stones; mid: the middle of your car (z);
// stand: where you stand at first; you: where the cats are watched from, { x, y, z }; sun: [x, z], the way to the sunrise from there; cars: the wreck's; shade: the cats' shadow (crash-cats.js's U), or null;
// Gives { update(t) }: every frame
export function makeNearGround(A) {
  const { root, world } = A; root.updateMatrixWorld(true); const S = survey(A), tex = photos(); shapeUp(S);
  // the old track goes: its stones and rails are known by where they lie (the mirrored ones hang from world.js's mirror). It's put on no layer
  // at all, as world.js says again every frame what's visible
  world.world.traverse((o) => { if (!o.isMesh) return; const y = o.position.y; if ((y === -1.42 || y === -1.34 || y === -1.262) && o.geometry.parameters) o.layers.mask = 0; });
  const later = []; plough(A, S, tex, (...q) => later.push(q)); laySheet(A, S, tex); layTrack(A, S, tex); scatter(A, S); sow(A, S, later); weeds(A, S);
  return { update(t) { T.value = t % 5000; DEW.value = smooth(0.4, 0.12, Math.abs(SKY_U.sunDirW.value.y)); } };
}
