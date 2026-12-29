// Carriage: the ground outside: one big sheet of land, and the shader that paints it (fields, hedge bottoms, moor, rock,
// shores, lying snow). The heights and the shape of the fields come from world-line.js, which says so twice over: see there.
// loadGround() fetches its photographs. makeGround() is called once by world.js, with the group of everything outside, those
// photographs, and two uniforms world.js changes each frame: how far we've come, and how far to smear things for our speed.
// It adds the sheet to the group and gives nothing back.
// scrolled() is for anything that slides past with the land: the ground here, and what's built on it (world-scenery.js).
import * as THREE from '../vendor/three.module.js';
import { CX } from './train-measure.js';
import { FIELD_GLSL, HEIGHT_GLSL, HILL_GLSL, LINE, LINE_U, WATER } from './world-line.js';
import { HILL_TINT } from './world-hills.js';

// patch a standard material: displace by the terrain, scroll with travel
export function scrolled(mat, opts) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.travel = opts.travel; sh.uniforms.span = { value: opts.span || 0 }; Object.assign(sh.uniforms, LINE_U);
    if (opts.uniforms) { Object.assign(sh.uniforms, opts.uniforms); if (mat.userData.detail) sh.uniforms.detail.value = mat.userData.detail; }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float travel; uniform float span;\n${HEIGHT_GLSL}\n${opts.vhead || ''}`)
      .replace('#include <beginnormal_vertex>', opts.normal || '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', opts.vertex);
    if (opts.frag) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${opts.fhead || ''}`).replace(opts.fragAt
      || '#include <color_fragment>', opts.frag);
  };
  // (for sky.js's hazy: everything in this patch that isn't the same for every material)
  mat.userData.patch = ['scrolled', opts.vhead, opts.normal, opts.vertex, opts.frag, opts.fhead, opts.fragAt].join('|');
  return mat;
}

// ground photos (Poly Haven, CC0), loaded before the world is built
export async function loadGround(base = 'tex/') {
  const names = ['grass', 'soil', 'stubble', 'ballast', 'verge', 'turf', 'litter', 'aerial'];
  const L = new THREE.TextureLoader(), tex = {}, averages = fetch(base + 'means.json').then((r) => r.json());
  const [means, walls] = await Promise.all([averages, loadWalls(base), ...names.map((n) => new Promise((ok, bad) => L.load(base + n + '.jpg', (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; tex[n] = t; ok();
  }, undefined, bad)))]);
  return { tex, means, walls };
}

// what the houses are made of: seven photographs (Poly Haven, CC0) in one strip, laid one behind another on the card: plaster, clay tiles,
// slates, brick, stone, boards, thatch
async function loadWalls(base) {
  const S = 512, N = 7, im = new Image(); im.src = base + 'walls.webp'; await im.decode();
  const c = document.createElement('canvas'); c.width = S; c.height = S * N; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const t = new THREE.DataArrayTexture(new Uint8Array(x.getImageData(0, 0, S, S * N).data.buffer), S, S, N); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

// one big sheet, dense near the track and sparse far away
export function makeGround(world, GR, travel, blurLen, photo) {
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
    vhead: 'varying vec3 vW; varying vec2 vWat;',
    normal: `float zw = position.z + travel; float e = 1.5 + position.x * 0.02;
      land(zw); float hl = ground(position.x, zw), hc = surface(hl); vWat = vec2(hl, wetM);
      float hx = surface(ground(position.x + e, zw)), hz = surface(ground(position.x, zw + e));
      vec3 objectNormal = normalize(vec3(-(hx - hc) / e, 1.0, -(hz - hc) / e));`,
    vertex: `vec3 transformed = vec3(position.x, hc - under(position.x, zw), position.z); vW = vec3(position.x, hc, zw);`,
    uniforms: {
      blurLen, tPhoto: { value: photo }, tGrass: { value: GR.tex.grass }, tSoil: { value: GR.tex.soil }, tStubble: { value: GR.tex.stubble },
        tVerge: { value: GR.tex.verge }, tTurf: { value: GR.tex.turf }, tLitter: { value: GR.tex.litter }, tAerial: { value: GR.tex.aerial },
      mGrass: { value: mv('grass') }, mSoil: { value: mv('soil') }, mStubble: { value: mv('stubble') },
        mVerge: { value: mv('verge') }, mTurf: { value: mv('turf') }, mLitter: { value: mv('litter') }, mAerial: { value: mv('aerial') },
    },
    fhead: `#define HILL_TINT vec3(${HILL_TINT.join()})
      varying vec3 vW; varying vec2 vWat; uniform float travel; uniform float blurLen; uniform highp sampler2D tReg; uniform sampler2D tPhoto; uniform float leg;${HILL_GLSL}
      float isWater, grassy;
      vec4 reg(float z, float row){ return textureLod(tReg, vec2((z / 128.0 + leg * 64.0 + 0.5) / ${(LINE / 128).toFixed(1)}, (row + 0.5) / 3.0), 0.0); }
      ${FIELD_GLSL}
      uniform sampler2D tGrass, tSoil, tStubble, tVerge, tTurf, tLitter, tAerial; uniform vec3 mGrass, mSoil, mStubble, mVerge, mTurf, mLitter, mAerial;
      // (the patchiness of the land comes from three spare channels of the clouds' noise: weather.js, makeNoise)
      float vn(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.0-2.0*f); return textureLod(tNoise, (i + f + 0.5) / 256.0, 0.0).g; }
      float dist;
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
      vec2 hh2(vec2 p){ return texelFetch(tNoise, ivec2(p) & 255, 0).gb; }
      vec3 hexPh(sampler2D t, vec3 m, vec2 p, float sc){
        float gone = smoothstep(170.0, 260.0, dist); if (gone >= 1.0) return vec3(1.0);      // (too far off for the photo's own detail to show)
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
          float wi = i == 0 ? w.x : (i == 1 ? w.y : w.z); if (wi < 0.04) { acc += wi; continue; }   // (a patch that hardly shows isn't read)
          vec2 v = i == 0 ? v1 : (i == 1 ? v2 : v3);
          vec2 h = hh2(v);
          float a = h.x * 6.2831853, ca = cos(a), sa = sin(a);
          mat2 R = mat2(ca, -sa, sa, ca);
          vec3 c = textureGrad(t, R * uv + h * 7.31, R * gx, R * gy).rgb / m;
          acc += c * wi;
        }
        // the plain blend of three patches is greyer than any one of them: give the contrast back
        // (and a touch more, for the crispness the old two-layer version had)
        float k = inversesqrt(dot(w, w)) * (dist < 60.0 ? 1.9 - dist * 0.01 : 1.3);
        acc -= vec3(1.0); acc = mix(vec3(dot(acc, vec3(0.3, 0.6, 0.1))), acc, 0.45);         // (more light and dark than colour, or grass goes speckled)
        return max(vec3(1.0) + acc * k * (1.0 - gone), vec3(0.0));
      }
      float fbm(vec2 p){ return textureLod(tNoise, mat2(0.8, -0.6, 0.6, 0.8) * p / 32.0, 0.0).a; }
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
        if (d < 0.98) c += (1.0 - d) * vec3(0.074, 0.106, 0.030) * hexPh(tGrass, mGrass, p, 2.6);
        if (d > 0.02) c += d * vec3(0.076, 0.100, 0.028) * hexPh(tTurf, mTurf, p, 3.1);
        // mottling a few metres across (thicker and thinner grass, a damp patch): what makes a field
        // look rich from the window once the photo's own detail is too small to see
        float m1 = fbm(p * 0.11 + seed * 3.0), m2 = vn(p * 0.045 + seed * 5.0);
        c *= 0.5 + 0.92 * m1;
        c *= mix(vec3(1.0), vec3(1.18, 1.06, 0.8), smoothstep(0.55, 0.85, m2));
        return c;
      }`,
    frag: `#include <color_fragment>
      {
        vec2 p = vW.xz;
        gX = dFdx(p); gY = dFdy(p);
        dist = length(vW.xz - vec2(0.0, travel)); grassy = 0.0;
        bl = blurLen * (1.0 - smoothstep(25.0, 90.0, dist));
        // fields: a patchwork of parcels with hedgerows between them
        vec2 cell = vec2(96.0, 128.0);
        vec2 q = vec2(vW.x + 40.0, vW.z) / cell;
        vec2 id = floor(q); float zm = (id.y + 0.5) * 128.0; id.y = mod(id.y + leg * 64.0, ${(LINE / 128).toFixed(1)});
        vec4 A = reg(vW.z, 1.0), D = reg(vW.z, 2.0); isWater = vWat.y > 0.1 ? 1.0 - smoothstep(-0.06, 0.1, vWat.x - ${WATER.toFixed(2)}) : 0.0;
        vec2 f = fract(q);
        float r = cropOf(fieldDice(id.x, id.y, 0u), min(1.0, reg(zm, 1.0).y)), r2 = r < 0.46 && A.z < 0.25 ? 0.4 : fieldDice(id.x, id.y, 1u); if (r < 0.46 && A.z < 0.25) r = 0.2;
        float edge = min(min(f.x, 1.0 - f.x) * cell.x, min(f.y, 1.0 - f.y) * cell.y);
        // (a photo is only read where some of it will show: each patch below works out how much of it there is first.
        // It's safe to skip them because their footprints, gX and gY, are worked out up here for every pixel.)
        vec3 fc = vec3(0.012, 0.028, 0.030);       // the dark bed under deep water, where nothing of the land shows
        if (isWater < 1.0) {
        if (r < 0.34)      fc = grassland(p, r2 * 7.0, 0.65);                                       // pasture
        else if (r < 0.46) fc = mix(grassland(p, r2 * 7.0, 0.2), vec3(0.080, 0.102, 0.028) * hexPh(tTurf, mTurf, p, 3.2), 0.55);   // meadow
        else if (r < 0.64) fc = vec3(0.330, 0.255, 0.120) * hexPh(tStubble, mStubble, p, 2.4)         // stubble, in rows
                              * (0.94 + 0.06 * rowsF((vW.x * 0.6 + vW.z) * 2.6, 2.6));
        else if (r < 0.79) fc = vec3(0.064, 0.098, 0.030) * hexPh(tGrass, mGrass, p, 1.8)              // young crop, drilled rows
                              * (0.92 + 0.08 * rowsF(vW.z * 9.0 * (0.5 + r2) + r2 * 6.0, 9.0 * (0.5 + r2)));
        else if (r < 0.95) fc = vec3(0.108, 0.076, 0.052) * hexPh(tSoil, mSoil, p, 2.2)                // ploughed
                              * (0.85 + 0.15 * rowsF((vW.x + vW.z * 0.15) * 3.1, 0.465));
        else               fc = mix(vec3(0.075, 0.1, 0.03), vec3(0.36, 0.31, 0.045), smoothstep(0.2, 0.75, fbm(p * 0.35) + 0.0012 * dist)) * hexPh(tGrass, mGrass, p, 2.0).g;   // rapeseed
        grassy = r < 0.46 || (r >= 0.64 && r < 0.79) || r >= 0.95 ? 1.0 : 0.0;
        // big soft variation inside each field (wetter, thinner patches)
        fc *= 0.9 + 0.2 * vn(p * 0.02 + r * 9.0);
        { vec2 lw = macroLW(p); float k = r < 0.46 || (r >= 0.64 && r < 0.79) ? 1.0 : 0.5;
          fc *= pow(lw.x, 0.85 * k); fc.r *= pow(lw.y, 0.6 * k); fc.b *= pow(lw.y, 0.3 * k); }
        fc = mix(fc, fc * vec3(1.5, 1.16, 0.72), D.z * (0.35 + 0.65 * vn(p * 0.013 + 3.0)));       // dry country: the grass bleached
        // a woodland floor: fallen leaves and needles, moss, grass where the light gets in
        if (D.w > 0.01) { float fl = D.w * smoothstep(14.0, 26.0, vW.x) * smoothstep(0.25, 0.6, fbm(p * 0.045 + 31.0) + 0.12) * (1.0 - smoothstep(700.0, 1200.0, vW.x));
          if (fl > 0.0) fc = mix(fc, mix(vec3(0.088, 0.058, 0.030), vec3(0.046, 0.062, 0.018), smoothstep(0.5, 0.72, fbm(p * 0.12 + 13.0))) * hexPh(tLitter, mLitter, p, 2.0) * (0.7 + 0.6 * vn(p * 0.4)), fl * 0.9); }
        // open moor: heather over rough grass, with peat and paler tracks of grass showing through
        float mk = A.x > 0.01 ? smoothstep(0.0, 1.0, A.x + (vn(p * 0.03) - 0.5) * 0.6 * (1.0 - A.x)) : 0.0;
        if (mk > 0.0) {
          float he = smoothstep(0.38, 0.62, fbm(p * 0.018 + 21.0)), pe = smoothstep(0.6, 0.72, fbm(p * 0.05 + 7.0));
          vec3 mo = mix(vec3(0.105, 0.095, 0.036), vec3(0.088, 0.056, 0.052), he) * hexPh(tTurf, mTurf, p, 2.8) * (0.65 + 0.7 * fbm(p * 0.12)); mo = mix(mo, vec3(0.034, 0.025, 0.018), pe * 0.7);
          fc = mix(fc, mo, mk);
        }
        // hedgerows and field margins
        float hk = smoothstep(0.05, 0.5, A.z) * (1.0 - A.x) * smoothstep(15.0, 24.0, vW.x);
        if (hk > 0.0 && edge < 6.0) {
          // under the hedges: grass with twigs and fallen leaves
          float lk = (1.0 - smoothstep(2.0, 5.0, edge + (vn(p * 0.3) - 0.5) * 2.0)) * hk;
          if (lk > 0.0) fc = mix(fc, vec3(0.055, 0.068, 0.026) * hexPh(tLitter, mLitter, p, 2.0), lk);
          fc = mix(fc, vec3(0.03, 0.05, 0.015), (1.0 - smoothstep(0.8, 2.4, edge)) * 0.9 * hk);
        }
        // the line's own cutting: stony verge, then rough grass
        if (vW.x < 14.0) { float on = vW.x + (vn(p * 0.35) - 0.5) * 2.4; grassy = max(grassy, 1.0 - smoothstep(9.0, 14.0, on));
          fc = mix(vec3(0.066, 0.080, 0.030) * hexPh(tTurf, mTurf, p, 2.7) * (0.75 + 0.5 * vn(p * 0.5)), fc, smoothstep(9.0, 14.0, on));
          if (on < 7.6) fc = mix(vec3(0.095, 0.082, 0.062) * hexPh(tVerge, mVerge, p, 1.6), fc, smoothstep(5.6, 7.6, on)); }
        // toward the real hills the fields give way to the photograph that lies over them
        float rh = 0.0; if (vW.x > 850.0) { vec4 H = hillIn(vW.z); rh = smoothstep(860.0, 1240.0, vW.x + (vn(p * 0.02) - 0.5) * 160.0) * H.x;
          if (rh > 0.0) fc = mix(fc, hillRead(vW.x, H).rgb * HILL_TINT * (0.75 + 0.5 * fbm(p * 0.09)), rh); }
        // higher up: rock, then snow
        float alt = (vW.y + A.w * 330.0 * smoothstep(8.0, 60.0, vW.x)) * (1.0 - rh);
        // (hills with no photograph of their own borrow from the same one: its woods and pastures lower down, its crags on top)
        float rk = alt > 40.0 ? smoothstep(55.0, 110.0, alt + vn(p * 0.02) * 40.0) : 0.0, fr = smoothstep(220.0, 520.0, dist);
        if (rk > 0.0) { vec2 w2 = abs(fract(p / vec2(3200.0, 8200.0)) * 2.0 - 1.0);
          vec3 lo = textureLod(tPhoto, vec2(0.02 + 0.26 * w2.x, w2.y), 1.0).rgb, hi = textureLod(tPhoto, vec2(0.62 + 0.3 * w2.x, w2.y), 1.0).rgb;
          lo = mix(lo, hi, smoothstep(170.0, 300.0, alt + (vn(p * 0.012) - 0.5) * 90.0)) * HILL_TINT;
          // (close to, that photograph is too coarse: bare rock and scree there)
          if (fr < 1.0) lo = mix(vec3(0.16, 0.15, 0.13) * ph2(tAerial, mAerial, p, 18.0) * (0.75 + 0.5 * vn(p * 0.004)), lo, fr);
          fc = mix(fc, lo, rk); grassy *= 1.0 - rk; }
        if (alt > 230.0) fc = mix(fc, vec3(0.8, 0.82, 0.86), smoothstep(330.0, 420.0, alt + vn(p * 0.01) * 60.0 + (vn(p * 0.09) - 0.5) * 60.0 * A.w));
        // the water's edge: wet sand and shingle, then the bed going down dark
        if (vWat.y > 0.02) {
          float up = vWat.x - ${WATER.toFixed(2)}, wk = (1.0 - smoothstep(0.5, 1.5, up + (vn(p * 0.2) - 0.5))) * smoothstep(0.02, 0.2, vWat.y);
          if (wk > 0.0) fc = mix(fc, mix(vec3(0.23, 0.185, 0.115), vec3(0.42, 0.36, 0.25), smoothstep(0.1, 0.7, up)) * hexPh(tVerge, mVerge, p, 1.4), wk);
          fc = mix(fc, vec3(0.012, 0.028, 0.030), isWater);
        }
        }                                          // (the end of: if (isWater < 1.0))
        // lying snow: it settles patchily first (tufts and furrows show through), then covers everything;
        // less of it under the hedges
        if (snowK > 0.0 && isWater < 0.5) {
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
  terrainMat.userData.matte = 0.08; Object.assign(terrainMat.userData, { noSnow: true, ground: 'field', wets: 0.35, water: true });
  const terrain = new THREE.Mesh(tg, terrainMat); terrain.frustumCulled = false; terrain.receiveShadow = false; world.add(terrain);
}
