// Carriage: the world outside the window. The train stands still; the world slides past along -z.
// Everything outside shares one height function (in GLSL and in JS), periodic along the track so
// the distance travelled can wrap without a seam.
import * as THREE from '../vendor/three.module.js';
import * as T from './tex.js';
import { SKY_U, hazy, makeSkyDome, skyState } from './sky.js';
import { makeNoise, makePrecip } from './weather.js';
import { CX, TRAIN_X0, TRAIN_Z0, TRAIN_Z1 } from './train.js';

export const PERIOD = 8192;
const K = (n) => (n * 2 * Math.PI) / PERIOD;
const GROUND = -1.6;

const HEIGHT_GLSL = `
float K(float n){ return n * 6.283185307 / ${PERIOD.toFixed(1)}; }
float terrainH(float x, float z){
  float far = smoothstep(16.0, 150.0, x);
  float a = clamp(0.5 + x * 0.0025, 0.5, 2.5);
  float h = sin(x * 0.0043 + 1.3) * sin(z * K(7.0) + 0.7) * 22.0
          + sin(x * 0.011 - 0.4) * sin(z * K(19.0) + 2.1) * 9.0
          + sin(x * 0.023 + z * K(53.0)) * 3.5
          + sin(x * 0.051 - z * K(131.0) + 1.0) * 1.2
          + sin(z * K(3.0) + 0.3) * 6.0;
  h = far * (h + 8.0) * a;
  float m = smoothstep(800.0, 2400.0, x);
  float ridge = 1.0 - abs(sin(z * K(11.0) + x * 0.0012));
  h += m * (160.0 + 140.0 * sin(z * K(5.0) + x * 0.0017) + 120.0 * ridge * ridge + 50.0 * sin(z * K(37.0) - x * 0.009) + 20.0 * sin(z * K(97.0) + x * 0.02));
  return ${GROUND.toFixed(2)} + h;
}`;
export function terrainH(x, z) {
  const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const far = ss(16, 150, x), a = Math.max(0.5, Math.min(2.5, 0.5 + x * 0.0025));
  let h = Math.sin(x * 0.0043 + 1.3) * Math.sin(z * K(7) + 0.7) * 22 + Math.sin(x * 0.011 - 0.4) * Math.sin(z * K(19) + 2.1) * 9
    + Math.sin(x * 0.023 + z * K(53)) * 3.5 + Math.sin(x * 0.051 - z * K(131) + 1) * 1.2 + Math.sin(z * K(3) + 0.3) * 6;
  h = far * (h + 8) * a;
  const m = ss(800, 2400, x), ridge = 1 - Math.abs(Math.sin(z * K(11) + x * 0.0012));
  h += m * (160 + 140 * Math.sin(z * K(5) + x * 0.0017) + 120 * ridge * ridge + 50 * Math.sin(z * K(37) - x * 0.009) + 20 * Math.sin(z * K(97) + x * 0.02));
  return GROUND + h;
}

// patch a standard material: displace by the terrain, scroll with travel
function scrolled(mat, opts) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.travel = opts.travel; sh.uniforms.span = { value: opts.span || 0 };
    if (opts.uniforms) { Object.assign(sh.uniforms, opts.uniforms); if (mat.userData.detail) sh.uniforms.detail.value = mat.userData.detail; }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float travel; uniform float span;\n${HEIGHT_GLSL}\n${opts.vhead || ''}`)
      .replace('#include <beginnormal_vertex>', opts.normal || '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', opts.vertex);
    if (opts.frag) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${opts.fhead || ''}`).replace(opts.fragAt || '#include <color_fragment>', opts.frag);
  };
  return mat;
}

// ground photos (Poly Haven, CC0), loaded before the world is built
export async function loadGround(base = 'tex/') {
  const names = ['grass', 'meadow', 'soil', 'stubble', 'ballast', 'verge', 'turf', 'litter', 'aerial'];
  const means = await (await fetch(base + 'means.json')).json();
  const L = new THREE.TextureLoader(), tex = {};
  await Promise.all(names.map((n) => new Promise((ok, bad) => L.load(base + n + '.jpg', (t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; tex[n] = t; ok(); }, undefined, bad))));
  return { tex, means };
}

// photographed plants (Poly Haven scans baked to 8-view cut-outs in carriage-dev/bake)
export async function loadTrees(base = 'trees/') {
  const list = await (await fetch(base + 'impostors.json')).json();
  const L = new THREE.TextureLoader(), out = {};
  await Promise.all(list.map(async (e) => {
    const ld = (f, srgb) => new Promise((ok, bad) => L.load(base + f, (t) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; ok(t); }, undefined, bad));
    out[e.file] = { ...e, col: await ld(e.file + '_col.webp', true), nor: await ld(e.file + '_nor.webp', false) };
  }));
  return out;
}

export function buildWorld(scene, assets) {
  const { sky: SKY, ground: GR, trees: PLANTS } = assets;
  const world = new THREE.Group(); scene.add(world);
  const travel = { value: 0 }, blurLen = { value: 1 };
  const sky = makeSkyDome(); scene.add(sky);
  SKY_U.skyA.value = SKY.tex[SKY.keys[0]]; SKY_U.skyB.value = SKY.tex[SKY.keys[1]];

  // ---- terrain: one big sheet, dense near the track and sparse far away ----
  const NX = 220, NZ = 260, XMAX = 6000, ZH = 3200;
  const pos = new Float32Array((NX + 1) * (NZ + 1) * 3), idx = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const u = i / NX, v = j / NZ;
    const x = CX + Math.pow(u, 2.2) * XMAX;          // from the train's centre line out (the far side is a mirrored copy)
    const zz = Math.sign(v - 0.5) * Math.pow(Math.abs(v - 0.5) * 2, 1.6) * ZH;
    const k = (j * (NX + 1) + i) * 3; pos[k] = x; pos[k + 1] = 0; pos[k + 2] = zz;
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setIndex(idx);
  tg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(pos.length).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  tg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1e5);
  const gm = GR.means, mv = (k) => new THREE.Vector3(...gm[k]);
  const terrainMat = scrolled(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.97, metalness: 0 }), {
    travel,
    vhead: 'varying vec3 vW;',
    normal: `float zw = position.z + travel; float e = 1.5 + position.x * 0.02;
      float hc = terrainH(position.x, zw);
      vec3 objectNormal = normalize(vec3(-(terrainH(position.x + e, zw) - hc) / e, 1.0, -(terrainH(position.x, zw + e) - hc) / e));`,
    vertex: `vec3 transformed = vec3(position.x, hc, position.z); vW = vec3(position.x, hc, zw);`,
    uniforms: {
      blurLen, tGrass: { value: GR.tex.grass }, tMeadow: { value: GR.tex.meadow }, tSoil: { value: GR.tex.soil }, tStubble: { value: GR.tex.stubble }, tVerge: { value: GR.tex.verge }, tTurf: { value: GR.tex.turf }, tLitter: { value: GR.tex.litter }, tAerial: { value: GR.tex.aerial },
      mGrass: { value: mv('grass') }, mMeadow: { value: mv('meadow') }, mSoil: { value: mv('soil') }, mStubble: { value: mv('stubble') }, mVerge: { value: mv('verge') }, mTurf: { value: mv('turf') }, mLitter: { value: mv('litter') }, mAerial: { value: mv('aerial') },
    },
    fhead: `varying vec3 vW; uniform float travel; uniform float blurLen;
      uniform sampler2D tGrass, tMeadow, tSoil, tStubble, tVerge, tTurf, tLitter, tAerial; uniform vec3 mGrass, mMeadow, mSoil, mStubble, mVerge, mTurf, mLitter, mAerial;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      // a photo sample, normalised by the photo's average colour, smeared along the track by speed:
      // stretching the texture lookup's footprint along z makes the hardware average along the motion
      vec2 gX, gY; float bl;
      vec3 ph(sampler2D t, vec3 m, vec2 p, float sc){
        vec2 uv = p / sc;
        vec2 gx = gX / sc, gy = gY / sc;
        gx.y += bl / sc * (gx.y >= 0.0 ? 1.0 : -1.0);
        return textureGrad(t, uv, gx, gy).rgb / m;
      }
      // a row pattern sin(phase), averaged over what one pixel covers and over the smear along z
      float rowsF(float phase, float dPhaseDz){ float w = fwidth(phase) + abs(dPhaseDz) * bl; float k = w < 0.01 ? 1.0 : clamp(sin(w * 0.5) / (w * 0.5), 0.0, 1.0); return sin(phase) * k * (w < 6.283 ? 1.0 : 0.0); }
      // two scales of the same photo, one turned, so the repeat doesn't show
      vec3 ph2(sampler2D t, vec3 m, vec2 p, float sc){
        vec2 q = mat2(0.8, -0.6, 0.6, 0.8) * p;
        return ph(t, m, p, sc) * mix(vec3(1.0), ph(t, m, q + 13.7, sc * 3.7), 0.45);
      }
      // the same photo laid with no grid: the ground is cut into hexagonal patches, each taking the photo
      // shifted and turned at random, blended softly at the seams (after Mikkelsen's hex-tiling). The blend
      // keeps the photo's own contrast, so the seams don't look washed out.
      vec2 hh2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      vec3 hexPh(sampler2D t, vec3 m, vec2 p, float sc){
        vec2 uv = p / sc, gx = gX / sc, gy = gY / sc;
        gx.y += bl / sc * (gx.y >= 0.0 ? 1.0 : -1.0);
        vec2 st = uv * 1.7;
        vec2 sk = vec2(st.x, -0.57735027 * st.x + 1.15470054 * st.y);
        vec2 base = floor(sk); vec3 tp = vec3(fract(sk), 0.0); tp.z = 1.0 - tp.x - tp.y;
        float s = step(0.0, -tp.z), s2 = 2.0 * s - 1.0;
        vec3 w = vec3(-tp.z * s2, s - tp.y * s2, s - tp.x * s2);
        vec2 v1 = base + vec2(s, s), v2 = base + vec2(s, 1.0 - s), v3 = base + vec2(1.0 - s, s);
        w = pow(max(w, 0.0), vec3(5.0)); w /= dot(w, vec3(1.0));
        vec3 acc = vec3(0.0);
        for (int i = 0; i < 3; i++) {
          vec2 v = i == 0 ? v1 : (i == 1 ? v2 : v3);
          vec2 h = hh2(v);
          float a = h.x * 6.2831853, ca = cos(a), sa = sin(a);
          mat2 R = mat2(ca, -sa, sa, ca);
          vec3 c = textureGrad(t, R * uv + h * 7.31, R * gx, R * gy).rgb / m;
          acc += c * (i == 0 ? w.x : (i == 1 ? w.y : w.z));
        }
        // the plain blend of three patches is greyer than any one of them: give the contrast back
        // (and a touch more, for the crispness the old two-layer version had)
        float k = inversesqrt(dot(w, w)) * 1.3;
        return max(vec3(1.0) + (acc - vec3(1.0)) * k, vec3(0.0));
      }
      float fbm(vec2 p){ float a = 0.5, r = 0.0; for (int i = 0; i < 4; i++) { r += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return r / 0.9375; }
      // big changes of shade across a field, taken from a drone photo of a real hillside (90 m across),
      // crossed with a turned copy at another scale so it never visibly repeats: lightness and warmth only
      vec2 macroLW(vec2 p){
        mat2 Q = mat2(0.6, -0.8, 0.8, 0.6); vec2 q = Q * p;
        // read from a very blurred level of the photo: only its broad patches, never its stones
        vec3 a = textureLod(tAerial, p / 90.0, 5.5).rgb;
        vec3 b = textureLod(tAerial, q / 247.0 + 0.37, 5.0).rgb;
        float lm = dot(mAerial, vec3(0.3, 0.6, 0.1)), wm = mAerial.r / mAerial.g;
        float la = clamp(dot(a, vec3(0.3, 0.6, 0.1)) / lm, 0.55, 1.4), lb = clamp(dot(b, vec3(0.3, 0.6, 0.1)) / lm, 0.55, 1.4);
        float wa = clamp(a.r / max(a.g, 1e-3) / wm, 0.7, 1.4), wb = clamp(b.r / max(b.g, 1e-3) / wm, 0.7, 1.4);
        return vec2(sqrt(la * lb), sqrt(wa * wb));
      }
      // grassland: lush grass and drier tufty turf in drifts that follow no pattern
      vec3 grassland(vec2 p, float seed, float lush){
        vec2 wp = p + 30.0 * vec2(vn(p * 0.008 + seed), vn(p * 0.008 + seed + 4.7));
        float d = smoothstep(0.42, 0.62, fbm(wp * 0.03 + seed * 11.0) + (0.5 - lush) * 0.5);
        vec3 c = vec3(0.0);
        if (d < 0.98) c += (1.0 - d) * vec3(0.058, 0.100, 0.024) * hexPh(tGrass, mGrass, p, 2.6);
        if (d > 0.02) c += d * vec3(0.072, 0.094, 0.030) * hexPh(tTurf, mTurf, p, 3.1);
        // mottling a few metres across (thicker and thinner grass, a damp patch): what makes a field
        // look rich from the window once the photo's own detail is too small to see
        float m1 = fbm(p * 0.11 + seed * 3.0), m2 = vn(p * 0.045 + seed * 5.0);
        c *= 0.62 + 0.76 * m1;
        c *= mix(vec3(1.0), vec3(1.18, 1.06, 0.8), smoothstep(0.55, 0.85, m2));
        return c;
      }`,
    frag: `#include <color_fragment>
      {
        vec2 p = vW.xz;
        gX = dFdx(p); gY = dFdy(p);
        float dist = length(vW.xz - vec2(0.0, travel));
        bl = blurLen * (1.0 - smoothstep(25.0, 90.0, dist));
        // fields: a patchwork of parcels with hedgerows between them
        vec2 cell = vec2(96.0, 128.0);
        vec2 q = vec2(vW.x + 40.0, vW.z) / cell;
        vec2 id = floor(q); id.y = mod(id.y, ${(PERIOD / 128).toFixed(1)});
        vec2 f = fract(q);
        float r = h21(id), r2 = h21(id + 7.3);
        vec3 fc;
        if (r < 0.34)      fc = grassland(p, r2 * 7.0, 0.65);                                       // pasture
        else if (r < 0.46) fc = mix(grassland(p, r2 * 7.0, 0.2), vec3(0.080, 0.100, 0.032) * hexPh(tMeadow, mMeadow, p, 3.2), 0.55);   // meadow
        else if (r < 0.64) fc = vec3(0.330, 0.255, 0.120) * hexPh(tStubble, mStubble, p, 2.4)         // stubble, in rows
                              * (0.94 + 0.06 * rowsF((vW.x * 0.6 + vW.z) * 2.6, 2.6));
        else if (r < 0.79) fc = vec3(0.048, 0.094, 0.020) * hexPh(tGrass, mGrass, p, 1.8)              // young crop, drilled rows
                              * (0.92 + 0.08 * rowsF(vW.z * 9.0 * (0.5 + r2) + r2 * 6.0, 9.0 * (0.5 + r2)));
        else if (r < 0.95) fc = vec3(0.105, 0.068, 0.042) * hexPh(tSoil, mSoil, p, 2.2)                // ploughed
                              * (0.85 + 0.15 * rowsF((vW.x + vW.z * 0.15) * 3.1, 0.465));
        else               fc = mix(vec3(0.43, 0.38, 0.035), vec3(0.06, 0.1, 0.02), 0.25) * hexPh(tGrass, mGrass, p, 2.0).g;   // rapeseed
        // big soft variation inside each field (wetter, thinner patches)
        fc *= 0.9 + 0.2 * vn(p * 0.02 + r * 9.0);
        { vec2 lw = macroLW(p); float k = r < 0.46 || (r >= 0.64 && r < 0.79) ? 1.0 : 0.5;
          fc *= pow(lw.x, 0.85 * k); fc.r *= pow(lw.y, 0.6 * k); fc.b *= pow(lw.y, 0.3 * k); }
        // hedgerows and field margins
        float edge = min(min(f.x, 1.0 - f.x) * cell.x, min(f.y, 1.0 - f.y) * cell.y);
        // under the hedges: grass with twigs and fallen leaves
        fc = mix(fc, vec3(0.055, 0.068, 0.026) * hexPh(tLitter, mLitter, p, 2.0), 1.0 - smoothstep(2.0, 5.0, edge + (vn(p * 0.3) - 0.5) * 2.0));
        fc = mix(fc, vec3(0.03, 0.05, 0.015), (1.0 - smoothstep(0.8, 2.4, edge)) * 0.9);
        // the line's own cutting: stony verge, then rough grass
        fc = mix(vec3(0.085, 0.07, 0.05) * hexPh(tVerge, mVerge, p, 1.6), fc, smoothstep(7.0, 16.0, vW.x));
        // higher up: rock, then snow
        float alt = vW.y;
        fc = mix(fc, vec3(0.16, 0.15, 0.13) * ph2(tAerial, mAerial, p, 18.0) * (0.75 + 0.5 * vn(p * 0.004)), smoothstep(90.0, 240.0, alt + vn(p * 0.01) * 50.0));
        fc = mix(fc, vec3(0.8, 0.82, 0.86), smoothstep(330.0, 420.0, alt + vn(p * 0.01) * 60.0));
        // lying snow: it settles patchily first (tufts and furrows show through), then covers everything;
        // less of it under the hedges
        if (snowK > 0.0) {
          float sp = dot(textureLod(tAerial, p / 23.0 + 0.3, 2.5).rgb / mAerial, vec3(0.33)) * 0.4 + fbm(p * 0.07 + 5.0) * 0.6;
          sp -= (1.0 - smoothstep(1.5, 5.0, edge)) * 0.3;
          if (r >= 0.79 && r < 0.95) sp += rowsF((vW.x + vW.z * 0.15) * 3.1, 0.465) * 0.12;
          float th = 1.0 - snowK * 1.2;
          float grain = 0.9 + 0.1 * vn(p * 4.0) + 0.06 * fbm(p * 0.25 + 9.0);   // wind-smoothed, a little drifted
          fc = mix(fc, vec3(0.80, 0.82, 0.86) * grain, smoothstep(th - 0.1, th + 0.1, sp));
        }
        diffuseColor.rgb = fc;
      }`,
  });
  terrainMat.userData.matte = 0.08; Object.assign(terrainMat.userData, { noSnow: true, ground: 'field', wets: 0.35 });
  const terrain = new THREE.Mesh(tg, terrainMat); terrain.frustumCulled = false; terrain.receiveShadow = false; world.add(terrain);

  // ---- instanced scenery: trees, houses, telegraph poles, wires ----
  function merge(parts) {     // [{geo, color, keepNormals}] -> one non-indexed geometry with vertex colours and uvs
    let n = 0; const gs = parts.map(({ geo, color, keepNormals }) => { const g = geo.index ? geo.toNonIndexed() : geo; n += g.attributes.position.count; return { g, color, keepNormals }; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
    for (const { g, color, keepNormals } of gs) {
      if (!keepNormals) g.computeVertexNormals();
      P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2);
      for (let i = 0; i < g.attributes.position.count; i++) { const k = 0.85 + Math.random() * 0.3; C[(o + i) * 3] = color[0] * k; C[(o + i) * 3 + 1] = color[1] * k; C[(o + i) * 3 + 2] = color[2] * k; }
      o += g.attributes.position.count;
    }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); m.setAttribute('color', new THREE.BufferAttribute(C, 3)); m.setAttribute('uv', new THREE.BufferAttribute(U, 2));
    return m;
  }
  const blob = (r, x, y, z, sy = 0.85, detail = 1) => {
    const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + (Math.random() - 0.5) * 0.35; p.setXYZ(i, p.getX(i) * k + x, p.getY(i) * k * sy + y, p.getZ(i) * k + z); }
    return g;
  };
  // inst: per-instance (x, s, scale, rotation); s is the distance along the line, wrapped over 2L
  function scenery(geo, list, L, mat, opts = {}) {
    const ig = new THREE.InstancedBufferGeometry(); ig.index = geo.index;
    for (const k in geo.attributes) ig.setAttribute(k, geo.attributes[k]);
    const a = new Float32Array(list.length * 4); list.forEach((t, i) => a.set(t, i * 4));
    ig.setAttribute('inst', new THREE.InstancedBufferAttribute(a, 4)); ig.instanceCount = list.length;
    const m = scrolled(mat, {
      travel, span: L,
      vhead: 'attribute vec4 inst;',
      normal: `float cr = cos(inst.w), sr = sin(inst.w);
        vec3 objectNormal = vec3(cr * normal.x + sr * normal.z, normal.y, -sr * normal.x + cr * normal.z);`,
      vertex: `float zv = mod(inst.y - travel + span, 2.0 * span) - span;
        vec3 lp = position * inst.z; lp = vec3(cr * lp.x + sr * lp.z, lp.y, -sr * lp.x + cr * lp.z);
        float baseY = ${opts.flat ? GROUND.toFixed(2) : 'terrainH(inst.x, zv + travel)'};
        vec3 transformed = lp + vec3(inst.x, baseY + ${opts.lift || '0.0'}, zv);`,
    });
    const mesh = new THREE.Mesh(ig, m); mesh.frustumCulled = false; world.add(mesh);
    return mesh;
  }
  // a camera-facing card showing one of 8 photographed views of a plant, chosen by the angle you see it
  // from (and faded into the next); lit with the baked normals, a little light through the leaves when
  // the sun is behind it, a slight sway, and smeared along the line when it's close and fast
  const sway = { value: 0 }, impBlur = { value: 0 }, shadeK = { value: 1 };
  function impostors(e, list, L, mul = 1, opts = {}) {
    const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5 - e.baseV, 0);
    const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index;
    for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]);
    const a = new Float32Array(list.length * 4); list.forEach((t, i) => a.set([t[0], t[1], t[2] * mul * e.frameM, t[3]], i * 4));
    ig.setAttribute('inst', new THREE.InstancedBufferAttribute(a, 4)); ig.instanceCount = list.length;
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
    mat.alphaToCoverage = true; Object.assign(mat.userData, { matte: 0.25, snowLo: 0.3, snowHi: 0.85, snowMax: 0.8, wets: 0.2 });
    const tCol = { value: e.col }, tNor = { value: e.nor };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { travel, span: { value: L }, sway, impBlur, tCol, tNor, bV: { value: e.baseV } });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float travel, span, sway, bV; attribute vec4 inst;
          varying vec2 vUvA, vUvB; varying float vMixAB; varying vec3 vRightV, vUpV, vFwdV; varying float vBlurU;
          uniform float impBlur;
          ${HEIGHT_GLSL}
          vec2 frameUv(float i, vec2 uv){ float c = mod(i, 4.0), r = floor(mod(i, 8.0) / 4.0); return vec2((c + uv.x) / 4.0, 0.5 - 0.5 * r + 0.5 * uv.y); }`)
        .replace('#include <beginnormal_vertex>', `
          float zv = mod(inst.y - travel + span, 2.0 * span) - span;
          vec3 base = vec3(inst.x, terrainH(inst.x, zv + travel), zv);
          vec2 f = normalize(cameraPosition.xz - base.xz);
          vec3 right = vec3(f.y, 0.0, -f.x), fw = vec3(f.x, 0.0, f.y);
          vec3 objectNormal = fw;`)
        .replace('#include <begin_vertex>', `
          float s = inst.z;
          // sway: the top moves, the base stays put
          float sw = sin(sway * 1.3 + inst.y * 0.37 + inst.x * 0.21) * 0.6 + sin(sway * 2.9 + inst.y) * 0.25;
          vec3 transformed = base + right * position.x * s + vec3(0.0, position.y * s, 0.0) + right * sw * 0.012 * s * position.y * position.y;
          // which views: the camera's bearing in the plant's own frame
          float cw = cos(inst.w), swn = sin(inst.w);
          vec2 lf = vec2(cw * f.x - swn * f.y, swn * f.x + cw * f.y);
          float ang = atan(lf.x, lf.y); float fi = mod(ang / 0.785398 + 8.0, 8.0);
          float i0 = floor(fi); vMixAB = fi - i0;
          vec2 uv0 = vec2(position.x + 0.5, position.y + bV);
          vUvA = frameUv(i0, uv0); vUvB = frameUv(i0 + 1.0, uv0);
          vRightV = normalize((viewMatrix * vec4(right, 0.0)).xyz); vUpV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); vFwdV = normalize((viewMatrix * vec4(fw, 0.0)).xyz);
          // motion smear across the card, in card widths (only the part of the motion that crosses it)
          vBlurU = impBlur / s * abs(right.z) * 0.25;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D tCol, tNor; varying vec2 vUvA, vUvB; varying float vMixAB; varying vec3 vRightV, vUpV, vFwdV; varying float vBlurU;
          float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }`)
        .replace('#include <map_fragment>', `
          // the two nearest views, blended
          vec2 auv = vMixAB < 0.5 ? vUvA : vUvB;
          vec4 tc = mix(texture2D(tCol, vUvA), texture2D(tCol, vUvB), smoothstep(0.25, 0.75, vMixAB));
          // keep crowns full at a distance: mip levels average the cut-out away, so lift alpha with the level
          vec2 tsz = vec2(textureSize(tCol, 0)); vec2 dx = dFdx(auv * tsz), dy = dFdy(auv * tsz);
          float lod = 0.5 * log2(max(dot(dx, dx), dot(dy, dy)));
          tc.a *= 1.0 + max(lod, 0.0) * 0.28;
          diffuseColor *= tc;`)
        .replace('#include <normal_fragment_maps>', `
          vec3 nm = mix(texture2D(tNor, vUvA).xyz, texture2D(tNor, vUvB).xyz, smoothstep(0.25, 0.75, vMixAB)) * 2.0 - 1.0;
          normal = normalize(vRightV * nm.x + vUpV * nm.y + vFwdV * nm.z);
          if (!gl_FrontFacing) normal = normalize(vRightV * -nm.x + vUpV * nm.y + vFwdV * nm.z);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          // light coming through the leaves when the sun is behind the plant
          { vec3 vd = normalize(vViewPosition); vec3 sv = normalize((viewMatrix * vec4(sunDirW, 0.0)).xyz);
            float through = pow(max(dot(-vd, sv), 0.0), 4.0);
            totalEmissiveRadiance += sunColW * diffuseColor.rgb * through * 0.18; }`);
    };
    mat.customProgramCacheKey = () => 'imp' + mat.uuid;
    const mesh = new THREE.Mesh(ig, mat); mesh.frustumCulled = false; world.add(mesh);
    if (opts.shadow) world.add(treeShadows(e, ig.attributes.inst, list.length, L));
    return mesh;
  }
  // a soft patch of shade on the ground for each tree, cast away from the sun (longer when it's low);
  // drawn by multiplying what's already there, by the share of light the sun gives
  function treeShadows(e, inst, n, L) {
    const g = new THREE.PlaneGeometry(1, 1);
    const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.setAttribute('position', g.attributes.position);
    ig.setAttribute('inst', inst); ig.instanceCount = n;
    const mat = new THREE.ShaderMaterial({
      uniforms: { travel, span: { value: L }, sunDirW: SKY_U.sunDirW, shadeK, hK: { value: e.heightM / e.frameM }, rK: { value: e.radiusM / e.frameM } },
      vertexShader: `uniform float travel, span, hK, rK; uniform vec3 sunDirW; attribute vec4 inst; varying vec2 vQ; varying float vFade; varying float vSeed;
        ${HEIGHT_GLSL}
        void main(){
          float zv = mod(inst.y - travel + span, 2.0 * span) - span;
          vec3 base = vec3(inst.x, 0.0, zv);
          float h = hK * inst.z, r = rK * inst.z * 0.7;
          vec2 sh = sunDirW.xz; float hl = max(length(sh), 1e-3); vec2 al = -sh / hl, ac = vec2(-al.y, al.x);
          float tanE = max(sunDirW.y, 0.06) / hl;
          float off = h * 0.62 / tanE, len = 2.0 * r / max(sunDirW.y, 0.2) + h * 0.15 / tanE;
          vec2 p = position.xy;
          vec2 xz = base.xz + al * (off * 0.92 + p.y * len) + ac * p.x * 2.0 * r;
          vec3 w = vec3(xz.x, terrainH(xz.x, xz.y + travel) + 0.08, xz.y);
          vQ = p * 2.0; vSeed = inst.w;
          vec4 mv = viewMatrix * modelMatrix * vec4(w, 1.0);
          float d = length(mv.xyz); vFade = exp(-d * 0.0009) * (1.0 - smoothstep(600.0, 1100.0, d));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform float shadeK; varying vec2 vQ; varying float vFade; varying float vSeed;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
        void main(){
          float rr = length(vQ) + (vn(vQ * 2.5 + vSeed * 7.0) - 0.5) * 0.45;
          float m = (1.0 - smoothstep(0.35, 1.0, rr)) * vFade;
          // dappled: light comes through gaps in the crown
          m *= 0.55 + 0.35 * vn(vQ * 5.0 + vSeed * 3.0) + 0.1 * vn(vQ * 13.0);
          gl_FragColor = vec4(mix(vec3(1.0), vec3(shadeK), m), 1.0);
        }`,
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    });
    const m = new THREE.Mesh(ig, mat); m.frustumCulled = false; m.renderOrder = 1; return m;
  }
  const rnd = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  // trees: photographed broadleaf (three kinds) and young firs; thick along hedgerows, and woods in clumps
  const TL = 1800, broad = [[], [], []], fir = [];
  const putTree = (t, firK) => { if (rnd() < firK) fir.push(t); else broad[Math.floor(rnd() * 3)].push(t); };
  for (let i = 0; i < 5200; i++) {
    let x = 14 + Math.pow(rnd(), 1.7) * 1400, s = (rnd() * 2 - 1) * TL;
    if (rnd() < 0.7) { if (rnd() < 0.5) x = Math.round((x + 40) / 96) * 96 - 40 + (rnd() - 0.5) * 4; else s = Math.round(s / 128) * 128 + (rnd() - 0.5) * 4; }
    if (x < 24) x = 24 + rnd() * 10;
    putTree([x, s, 0.75 + rnd() * 0.7, rnd() * 6.28], x > 500 ? 0.45 : 0.18);
  }
  for (let c = 0; c < 70; c++) { const cx = 40 + rnd() * 1100, cs = (rnd() * 2 - 1) * TL, n = 20 + rnd() * 50; for (let i = 0; i < n; i++) putTree([cx + (rnd() - 0.5) * 70, cs + (rnd() - 0.5) * 90, 0.8 + rnd() * 0.6, rnd() * 6.28], 0.4); }
  // the scans are young trees; grown on to hedgerow-tree height
  impostors(PLANTS.island_tree_01, broad[0], TL, 2.2, { shadow: true });
  impostors(PLANTS.island_tree_02, broad[1], TL, 2.4, { shadow: true });
  impostors(PLANTS.tree_small_02, broad[2], TL, 2.3, { shadow: true });
  impostors(PLANTS.fir_sapling_medium, fir, TL, 1.5, { shadow: true });
  // hedgerows: bushes along the field edges near the line
  const hedge = [[], []];
  for (let k = 0; k < 7; k++) { const x = k * 96 - 40 + 96; for (let z = -TL; z < TL; z += 1.6 + rnd() * 1.6) if (rnd() < 0.85) hedge[rnd() < 0.92 ? 0 : 1].push([x + (rnd() - 0.5) * 1.5, z, 0.8 + rnd() * 0.7, rnd() * 6.28]); }
  for (let zc = -TL; zc < TL; zc += 128) for (let x = 18; x < 650; x += 1.6 + rnd() * 1.6) if (rnd() < 0.85) hedge[rnd() < 0.92 ? 0 : 1].push([x, zc + (rnd() - 0.5) * 1.5, 0.8 + rnd() * 0.7, rnd() * 6.28]);
  impostors(PLANTS.shrub_02, hedge[0], TL, 2.1);
  impostors(PLANTS.shrub_04, hedge[1], TL, 7.0);
  const treeMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: false });
  // farm houses and barns
  // a gable roof: a triangle extruded along the building
  const gable = (w, h, len, over = 0.5) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2 - over, 0); sh.lineTo(w / 2 + over, 0); sh.lineTo(0, h); sh.lineTo(-w / 2 - over, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: len + over * 2, bevelEnabled: false }); g.translate(0, 0, -(len + over * 2) / 2); return g; };
  const windowsOn = (w, d, rows, cols, y0, dy) => { const out = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = -w / 2 + (c + 0.5) * w / cols; out.push({ geo: new THREE.BoxGeometry(0.9, 1.1, d + 0.12).translate(x, y0 + r * dy, 0), color: [0.04, 0.05, 0.06] }); } return out; };
  const house = merge([
    { geo: new THREE.BoxGeometry(9, 5, 6).translate(0, 2.5, 0), color: [0.78, 0.74, 0.66] },
    { geo: gable(6, 3.2, 9).rotateY(Math.PI / 2).translate(0, 5, 0), color: [0.33, 0.15, 0.11] },
    { geo: new THREE.BoxGeometry(0.8, 2.4, 0.8).translate(2.6, 7, 1), color: [0.45, 0.33, 0.27] },
    ...windowsOn(9, 6, 2, 3, 1.4, 2.0),
    { geo: new THREE.BoxGeometry(1.1, 2.1, 6.14).translate(-3.4, 1.05, 0), color: [0.2, 0.12, 0.08] },
  ]);
  const barn = merge([
    { geo: new THREE.BoxGeometry(14, 6, 9).translate(0, 3, 0), color: [0.36, 0.13, 0.09] },
    { geo: gable(9, 4, 14, 0.4).rotateY(Math.PI / 2).translate(0, 6, 0), color: [0.22, 0.23, 0.24] },
    { geo: new THREE.BoxGeometry(4, 4.5, 9.1).translate(0, 2.25, 0), color: [0.16, 0.08, 0.05] },
  ]);
  const hs = [], bs = [];
  for (let i = 0; i < 90; i++) { const x = 50 + rnd() * 1300, s = (rnd() * 2 - 1) * TL; hs.push([x, s, 0.9 + rnd() * 0.4, rnd() * 6.28]); if (rnd() < 0.6) bs.push([x + 18 + rnd() * 10, s + (rnd() - 0.5) * 30, 0.9 + rnd() * 0.3, rnd() * 6.28]); }
  scenery(house, hs, TL, treeMat());
  scenery(barn, bs, TL, treeMat());

  // telegraph poles every 50 m, close to the line, with four drooping wires between each pair
  const PL = 1100, gap = 50, px = 8.5;
  const poleGeo = merge([
    { geo: new THREE.CylinderGeometry(0.1, 0.14, 8, 8).translate(0, 4, 0), color: [0.24, 0.18, 0.13] },
    { geo: new THREE.BoxGeometry(1.8, 0.12, 0.12).translate(0, 7.5, 0), color: [0.22, 0.16, 0.12] },
    ...[-0.75, -0.25, 0.25, 0.75].map((x) => ({ geo: new THREE.CylinderGeometry(0.04, 0.05, 0.18, 8).translate(x, 7.65, 0), color: [0.6, 0.62, 0.6] })),
  ]);
  const poles = []; for (let s = -PL; s < PL; s += gap) poles.push([px, s, 1, 0]);
  scenery(poleGeo, poles, PL, treeMat(), { flat: true });
  // each wire runs from this pole's insulator to the next pole's, sagging in the middle
  const wireParts = [-0.75, -0.25, 0.25, 0.75].map((wx) => {
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector3(wx, 7.74 - Math.sin(Math.PI * t) * 0.9, t * gap)); }
    return { geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.014, 4, false), color: [0.07, 0.07, 0.07] };
  });
  scenery(merge(wireParts), poles, PL, treeMat(), { flat: true });

  // ---- the next track over: ballast smeared by speed, two rails ----
  // crushed stone (photo), with the sleepers across it, smeared along the track by speed
  const bMap = GR.tex.ballast.clone(); bMap.needsUpdate = true; bMap.wrapS = bMap.wrapT = THREE.RepeatWrapping;
  const bLen = 2400; bMap.repeat.set(3.4 / 1.6, bLen / 1.6);
  const ballastMat = new THREE.MeshStandardMaterial({ map: bMap, roughness: 0.95, color: 0x9a948c }); ballastMat.userData.matte = 0.3; Object.assign(ballastMat.userData, { ground: 'ballast', wets: 0.35, snowMax: 0.85 });
  const bBlur = { value: 0 }, bSlide = { value: 0 };
  ballastMat.onBeforeCompile = (sh) => {
    sh.uniforms.bBlur = bBlur; sh.uniforms.bSlide = bSlide;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float bBlur, bSlide;')
      .replace('#include <map_fragment>', `
        vec2 buv = vMapUv + vec2(0.0, bSlide);
        vec2 gx = dFdx(buv), gy = dFdy(buv); gx.y += bBlur * (gx.y >= 0.0 ? 1.0 : -1.0);
        vec4 sampledDiffuseColor = textureGrad(map, buv, gx, gy);
        // sleepers every 0.65 m, averaged over the smear
        float sv = buv.y * 1.6 / 0.65; float sw = max(bBlur * 1.6 / 0.65, fwidth(sv));
        float sleeperK = sw >= 1.0 ? 0.35 : mix(step(fract(sv), 0.35), 0.35, smoothstep(0.2, 1.0, sw));
        sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.32, 0.3, 0.28), sleeperK * 0.8 * step(abs(vMapUv.x * 1.6 - 1.7), 1.3));
        diffuseColor *= sampledDiffuseColor;`);
  };
  const ballast = new THREE.Mesh(new THREE.PlaneGeometry(3.4, bLen), ballastMat);
  ballast.rotation.x = -Math.PI / 2; ballast.position.set(4.6, -1.42, 0); world.add(ballast);
  for (const rx of [4.6 - 0.72, 4.6 + 0.72]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.15, bLen), (() => { const m = new THREE.MeshStandardMaterial({ color: 0x6a6460, metalness: 0.9, roughness: 0.35 }); m.userData.noSnow = true; return m; })());
    r.position.set(rx, -1.34, 0); world.add(r);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.005, bLen), (() => { const m = new THREE.MeshStandardMaterial({ color: 0xcfd0d2, metalness: 1, roughness: 0.15 }); m.userData.noSnow = true; return m; })());
    top.position.set(rx, -1.262, 0); world.add(top);
  }
  // our own train's outer side and the bogie skirt, seen when you lean to the glass (the whole train's length)
  const skin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.2, TRAIN_Z1 - TRAIN_Z0), new THREE.MeshStandardMaterial({ color: 0x1d2a3a, metalness: 0.6, roughness: 0.35 }));
  skin.position.set(1.5, -0.25, (TRAIN_Z0 + TRAIN_Z1) / 2); world.add(skin); skin.material.userData.noSnow = true;
  // and the track under the train itself, seen from the window at the very back
  const own = [];
  { const b = new THREE.Mesh(ballast.geometry, ballastMat); b.rotation.x = -Math.PI / 2; b.position.set(CX, -1.42, 0); world.add(b); own.push(b);
    for (const rx of [CX - 0.72, CX + 0.72]) { const r = world.children.find((o) => o.position.x === 4.6 - 0.72 && o.position.y === -1.34);
      const t = world.children.find((o) => o.position.x === 4.6 - 0.72 && o.position.y === -1.262);
      const r2 = new THREE.Mesh(r.geometry, r.material); r2.position.set(rx, -1.34, 0); world.add(r2); own.push(r2);
      const t2 = new THREE.Mesh(t.geometry, t.material); t2.position.set(rx, -1.262, 0); world.add(t2); own.push(t2); } }

  // ---- tunnels: now and then the line runs into one ----
  const tunnelLen = 380, TC = new THREE.Vector2(0.6, 0.6), TR = 4.6, HC = -9, HR = 24;
  const tunnelGeo = new THREE.CylinderGeometry(TR, TR, tunnelLen, 32, 20, true); tunnelGeo.rotateX(Math.PI / 2);
  const rock = new THREE.MeshStandardMaterial({ color: 0x2c2925, roughness: 1, side: THREE.BackSide }); rock.userData.noSnow = true;
  const tunnel = new THREE.Group(); tunnel.position.z = 99999; world.add(tunnel);
  const tube = new THREE.Mesh(tunnelGeo, rock); tube.position.set(TC.x, TC.y, tunnelLen / 2); tube.frustumCulled = false; tunnel.add(tube);
  const hillGeo = new THREE.CylinderGeometry(HR, HR, tunnelLen, 40, 1, true); hillGeo.rotateX(Math.PI / 2);
  const hill = new THREE.Mesh(hillGeo, new THREE.MeshStandardMaterial({ color: 0x2b3a1c, roughness: 1 })); hill.position.set(TC.x, HC, tunnelLen / 2); tunnel.add(hill);
  const ps = new THREE.Shape(); ps.absarc(0, HC - TC.y, HR, 0, Math.PI * 2, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, TR, 0, Math.PI * 2, true); ps.holes.push(hole);
  const portalMat = new THREE.MeshStandardMaterial({ color: 0x5a554c, roughness: 0.95, side: THREE.DoubleSide });
  for (const pz of [0, tunnelLen]) { const p = new THREE.Mesh(new THREE.ShapeGeometry(ps, 48), portalMat); p.position.set(TC.x, TC.y, pz); tunnel.add(p); }
  const tunnelLights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 4.5, 2.2) }), 38);
  for (let i = 0; i < 38; i++) tunnelLights.setMatrixAt(i, new THREE.Matrix4().makeTranslation(TC.x + TR - 0.3, TC.y + 1.6, 10 + i * 10));
  tunnelLights.frustumCulled = false; tunnel.add(tunnelLights);
  // two real lights ride on the lamps either side of the carriage, so pools of light sweep along the wall
  const lampGlow = [0, 1].map(() => { const l = new THREE.PointLight(0xffb060, 0, 14, 2); l.layers.enableAll(); world.add(l); return l; });
  // the schedule: a tunnel every so often, at fixed places along the period
  const TUNNELS = [1400, 4700, 7300];

  // ---- weather: the shared noise (cloud shadows, puddles) and the rain or snow going past ----
  const NOISE = makeNoise(); SKY_U.tNoise.value = NOISE.tex; SKY_U.cloudTex.value = SKY.clouds;
  const precip = makePrecip(); world.add(precip.mesh);
  // the same rain on the corridor side of the train
  const precip2 = new THREE.Mesh(precip.mesh.geometry, precip.mesh.material); precip2.frustumCulled = false; precip2.renderOrder = 5;
  precip2.scale.x = -1; precip2.position.x = 2 * CX; world.add(precip2);

  // ---- lights outside ----
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -3.4; sc.right = 3.4; sc.top = 3.4; sc.bottom = -3.4; sc.near = 0.5; sc.far = 30;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  scene.add(sun); scene.add(sun.target);
  const hemi = new THREE.HemisphereLight(0x8fb0e0, 0x3a3020, 0.4); scene.add(hemi);
  // a token fog: the outdoor materials replace it with the photo haze, indoors it is negligible
  const fog = new THREE.FogExp2(0x9ab0c8, 0.00002); scene.fog = fog;

  const sunDir = new THREE.Vector3(), moonDir = new THREE.Vector3(), col = new THREE.Color(), tmp = new THREE.Color(), tmpCol = new THREE.Color(), SS = {};
  const state = { travel: 0, inTunnel: 0, tunnelNear: 0, sunDir, elevation: 0 };
  function update(dt, t, opts) {
    state.travel = (state.travel + opts.speed * dt) % PERIOD;
    travel.value = state.travel; blurLen.value = opts.speed * 0.03;
    sway.value = t; impBlur.value = opts.speed * 0.02;
    bSlide.value = -((state.travel / 1.6) % 1); bBlur.value = opts.speed * 0.012 / 1.6;
    // which photographs, and the light they measured
    const hrs = ((opts.hours % 24) + 24) % 24;
    skyState(SKY, hrs, SS);
    SKY_U.skyA.value = SKY.tex[SS.A]; SKY_U.skyB.value = SKY.tex[SS.B]; SKY_U.skyMix.value = SS.w;
    SKY_U.skyMul.value.set(SS.mulA, SS.mulB);
    // the sun's bearing: the hour sets it, and the line's slow curves swing it round the carriage
    const heading = Math.sin(state.travel * K(2) * 1) * 0.9 + Math.sin(t * 0.004) * 0.4;
    const az = (hrs / 24) * Math.PI * 2 + heading + 2.1;
    const elev = SS.elev;
    sunDir.set(Math.cos(az) * Math.cos(elev), Math.sin(elev), Math.sin(az) * Math.cos(elev));
    state.elevation = sunDir.y;
    // turn each photo so its sun (or, at night, its moon: opposite the sun) lies where ours is
    const rotFor = (k) => k === 'night' ? az + Math.PI - SKY.info.night.moon.az : az - SKY.info[k].az;
    SKY_U.skyRot.value.set(rotFor(SS.A), rotFor(SS.B));
    const me = SKY.info.night.moon.elev, maz = az + Math.PI;
    moonDir.set(Math.cos(maz) * Math.cos(me), Math.sin(me), Math.sin(maz) * Math.cos(me));
    const vis = THREE.MathUtils.smoothstep(sunDir.y, -0.01, 0.02), sunY = Math.max(0, sunDir.y);

    // ---- the weather over it all ----
    const wx = opts.wx, v = wx.v, ss = THREE.MathUtils.smoothstep;
    SKY_U.cover.value = v.cover; SKY_U.ovc.value = v.ovc; SKY_U.ovcThick.value = v.thick;
    SKY_U.cloudRot.value = heading + wx.drift;
    // how much sun gets through: a thickening overcast takes it first, fog too
    const sunT = Math.pow(1 - v.ovc, 1.6) * (1 - 0.8 * v.fog);
    // light on level ground under the clear sky, and what an overcast lets through of it (greyed)
    const Eh = [0, 1, 2].map((j) => SS.sun[j] * sunY * vis + SS.sky[j]), EhL = SS.lum(Eh);
    const ovT = THREE.MathUtils.lerp(0.34, 0.15, v.thick);
    const Eov = Eh.map((x) => (x + (EhL - x) * 0.55) * ovT + 0.00025);
    Eov[0] *= 1 - 0.04 * v.rain; Eov[2] *= 1 + 0.05 * v.rain;
    SKY_U.cloudSun.value.setRGB(SS.sun[0] * vis, SS.sun[1] * vis, SS.sun[2] * vis);
    SKY_U.cloudAmb.value.setRGB(SS.sky[0], SS.sky[1], SS.sky[2]).multiplyScalar(1 / Math.PI);
    SKY_U.ovcCol.value.setRGB(Eov[0], Eov[1], Eov[2]).multiplyScalar(1.05 / Math.PI);
    // the sky's light on things: the clear sky's, the overcast's, and in fog the sun's, scattered
    const skyIrr = [0, 1, 2].map((j) => SS.sky[j] * (1 - v.ovc) + Eov[j] * v.ovc + SS.sun[j] * sunY * vis * (1 - v.ovc) * v.fog * 0.45);
    // cloud shadows running over the fields; the same pattern read here, where the train is
    const csAmt = 0.82 * ss(v.cover, 0.12, 0.5) * Math.pow(1 - v.ovc, 2) * (1 - v.fog) * vis;
    const csTh = NOISE.cut(v.cover * 0.45);
    SKY_U.csAmt.value = csAmt; SKY_U.csTh.value = csTh; SKY_U.csShift.value.copy(wx.cs); SKY_U.wTravel.value = state.travel;
    const pz = state.travel + (opts.pz || 0);
    const nHere = NOISE.sample(wx.cs.x, pz / 1638.4 + wx.cs.y) * 0.68 + NOISE.sample(wx.cs.x * 2.3 + 0.37, pz / 630.15 + wx.cs.y * 2.3 + 0.37) * 0.32;
    const csHere = 1 - csAmt * ss(nHere, csTh, csTh + 0.09);
    SKY_U.csHere.value = csHere; state.cloudShade = csHere;
    SKY_U.wetK.value = wx.wet; SKY_U.snowK.value = wx.snowCover;

    // direct light: the sun's measured irradiance, or moonlight at night
    const sunL = SS.lum(SS.sun);
    const moonI = 0.05 * SS.moon * sunT;
    let sunI;
    if (sunL * vis * sunT > moonI) {
      sunI = sunL * vis * sunT; sun.color.setRGB(SS.sun[0] / sunL, SS.sun[1] / sunL, SS.sun[2] / sunL);
      sun.position.copy(opts.anchor).addScaledVector(sunDir, 12);
    } else {
      sunI = moonI; sun.color.setRGB(0.62, 0.72, 1.0);
      sun.position.copy(opts.anchor).addScaledVector(moonDir, 12);
    }
    sun.target.position.copy(opts.anchor);
    // the sun's shadow box: tight round the compartment, wider elsewhere in the train
    if (opts.shadowR && opts.shadowR !== sc.right) { sc.left = sc.bottom = -opts.shadowR; sc.right = sc.top = opts.shadowR; sc.updateProjectionMatrix(); }
    SKY_U.sunDirW.value.copy(sunDir);
    SKY_U.sunColW.value.setRGB(SS.sun[0], SS.sun[1], SS.sun[2]).multiplyScalar(vis * sunT);
    sky.material.uniforms.sunVis.value = vis;
    // the sky's light from above, and what the fields (or the snow) throw back up from below
    const skyL = Math.max(1e-5, SS.lum(skyIrr));
    hemi.color.setRGB(skyIrr[0] / skyL, skyIrr[1] / skyL, skyIrr[2] / skyL);
    const sunHere = sunY * sunI * (0.5 + 0.5 * csHere);
    const up = sunHere + skyL;
    state.lightL = up;   // how much light falls on the fields (main.js sets the exposure from it)
    hemi.groundColor.setRGB(0.11, 0.1, 0.06).lerp(tmpCol.setRGB(0.55, 0.56, 0.6), wx.snowCover * 0.8).multiplyScalar(up / skyL);
    hemi.intensity = skyL;
    shadeK.value = THREE.MathUtils.lerp(1, skyL / (skyL + sunY * sunI * csHere + 1e-4) * 0.75 + 0.25, ss(sunDir.y, 0.02, 0.08));
    // the fog colour stands for "the sky by the horizon" (used by the room's reflections)
    const hz = (k) => { const b = SKY.info[k].horizon; const c = [0, 0, 0]; for (const x of b) for (let j = 0; j < 3; j++) c[j] += x[j] / b.length; return c.map((x) => x * SKY.info[k].K); };
    const ha = hz(SS.A), hb = hz(SS.B);
    fog.color.setRGB(...ha.map((x, j) => THREE.MathUtils.lerp(THREE.MathUtils.lerp(x, hb[j], SS.w), Eov[j] / Math.PI * 0.85, v.ovc)));
    // haze thickens under cloud, in rain and snow, and closes right in in fog; mist lies in the fields
    SKY_U.hazeDens.value = 0.00016 * (1 + 3 * v.ovc) + v.fog * 0.0045 + v.rain * 0.0011 + v.snow * 0.0018;
    SKY_U.fogK.value = v.fog;
    SKY_U.mistD.value = wx.mist * 0.026;
    const lit = [0, 1, 2].map((j) => (skyIrr[j] + SS.sun[j] * sunY * vis * sunT) / Math.PI * 0.85);
    SKY_U.mistCol.value.setRGB(...lit).multiplyScalar(1.15);
    // rain shows the bright sky in each drop; a flake is lit like snow on the ground
    precip.update(dt, t, wx, opts.speed, v.snow > v.rain ? tmpCol.setRGB(...lit) : tmpCol.copy(fog.color).multiplyScalar(1.4));
    precip.mesh.position.z = precip2.position.z = opts.pz || 0;
    state.wx = wx;
    const dayK = THREE.MathUtils.smoothstep(sunDir.y, -0.04, 0.25);
    // tunnels
    let near = 1e9, inside = 0;
    for (const s0 of TUNNELS) {
      let d = ((s0 - state.travel) % PERIOD + PERIOD) % PERIOD;   // distance ahead to the mouth
      if (d > PERIOD - tunnelLen) d -= PERIOD;                    // we are inside or just past
      if (d < near && d > -tunnelLen - 400) near = d;
    }
    // (where you are in the train matters: the train is longer than a tunnel)
    const meZ = opts.pz || 0, nearMe = near - meZ;
    if (near < 3000) {
      tunnel.position.z = near;
      inside = THREE.MathUtils.clamp(-nearMe / 8, 0, 1) * THREE.MathUtils.clamp((nearMe + tunnelLen) / 8, 0, 1);
    } else tunnel.position.z = 99999;
    state.inTunnel = inside; state.tunnelNear = nearMe;
    if (nearMe < 20 && nearMe > -tunnelLen - 20) {
      const k = (-nearMe - 10) / 10, i0 = Math.floor(k);   // lamps sit at near + 10 + 10i
      for (let j = 0; j < 2; j++) { const i = i0 + j, ok = i >= 0 && i < 38, z = near + 10 + 10 * i;
        lampGlow[j].position.set(TC.x + TR - 0.6, TC.y + 1.5, z); lampGlow[j].intensity = ok ? 40 * Math.max(0, 1 - Math.abs(z - meZ) / 12) : 0; }
    } else for (const l of lampGlow) l.intensity = 0;
    // in a tunnel the daylight is cut off almost entirely
    sun.intensity = sunI * csHere * (1 - inside);
    SKY_U.hazeDark.value = inside;
    shadeK.value = THREE.MathUtils.lerp(shadeK.value, 1, inside);
    precip.mesh.visible = precip.mesh.visible && inside < 0.5;
    hemi.intensity *= 1 - inside * 0.97;
    sky.visible = inside < 0.999;
    terrain.visible = inside < 0.999;
    for (const m of mirrorTerrain) m.visible = terrain.visible;
    precip2.visible = precip.mesh.visible;
    return state;
  }
  world.traverse((o) => { if (o.material && (o.material.isMeshStandardMaterial || o.material.isMeshLambertMaterial)) hazy(o.material); });
  // ---- the other side of the train: the same countryside, mirrored across the train's centre line and
  // shifted along the line so the two sides don't match (the tunnel, rain and our own track are shared) ----
  const mirror = new THREE.Group(); mirror.scale.x = -1; mirror.position.set(2 * CX, 0, 211);
  const keep = new Set([tunnel, precip.mesh, precip2, skin, ...own, ...lampGlow]);
  const mirrorTerrain = [];
  for (const o of [...world.children]) if (!keep.has(o) && !o.isLight) { const c = o.clone(); mirror.add(c); if (o === terrain) mirrorTerrain.push(c); }
  const skin2 = skin.clone(); skin2.position.x = TRAIN_X0 - 0.2; world.add(skin2);
  world.add(mirror);
  const tmpV = new THREE.Vector3();
  return { world, sun, hemi, fog, sky, update, state, terrainH };
}
