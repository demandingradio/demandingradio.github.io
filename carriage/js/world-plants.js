// Carriage: what grows outside: trees, bushes and tufts, each a photographed plant on a card that turns to face you, and the
// trees' shade on the ground. Which plants stand where is in world-line.js; the lists they're drawn from, in world-lists.js.
// loadTrees() fetches the photographs. growPlants() is called once by world.js, with those and what everything on the land
// is given: { world: the group to add to, travel: how far we've come (a uniform), list: from world-lists.js, drawn: world.js's
// notes on what's drawn from what }. It gives back three uniforms to be set each frame:
//   sway (the time), impBlur (how far to smear them for our speed), shadeK (how much light is left in the shade: 1 is no shade)
import * as THREE from '../vendor/three.module.js';
import { SKY_U } from './sky.js';
import { HEIGHT_GLSL, LINE_U } from './world-line.js';
import { RISE } from './world-lists.js';

// photographed plants (Poly Haven scans baked to 8-view cut-outs in carriage-dev/bake). The folder has two grasses as well, not used
const PLANTED = ['island_tree_01', 'island_tree_02', 'tree_small_02', 'fir_sapling_medium', 'shrub_02', 'shrub_04'];
export async function loadTrees(base = 'trees/') {
  const L = new THREE.TextureLoader(), out = {}, sizes = fetch(base + 'impostors.json').then((r) => r.json());
  const ld = (f, srgb) => new Promise((ok, bad) => L.load(base + f, (t) => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; ok(t);
  }, undefined, bad));
  await Promise.all(PLANTED.map(async (file) => {
    const [list, col, nor] = await Promise.all([sizes, ld(file + '_col.webp', true), ld(file + '_nor.webp', false)]);
    out[file] = { ...list.find((e) => e.file === file), col, nor };
  }));
  return out;
}

export function growPlants(PLANTS, { world, travel, list, drawn }) {
  const sway = { value: 0 }, impBlur = { value: 0 }, shadeK = { value: 1 };
  // a camera-facing card showing one of 8 photographed views of a plant, chosen by the angle you see it
  // from (and faded into the next); lit with the baked normals, a little light through the leaves when
  // the sun is behind it, a slight sway, and smeared along the line when it's close and fast
  function impostors(e, kind, mul = 1, opts = {}) {
    const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5 - e.baseV, 0);
    const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index;
    for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]);
    const grow = { value: +(mul * e.frameM).toFixed(4) }, sink = { value: opts.shadow ? 0.3 : 0 };
    const l = list(kind); ig.setAttribute('inst', l.inst); ig.setAttribute('tint', l.tint); l.on.push(ig);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
    mat.alphaToCoverage = true; Object.assign(mat.userData, { matte: 0.25, snowLo: 0.3, snowHi: 0.85, snowMax: 0.8, wets: 0.2 });
    const tCol = { value: e.col }, tNor = { value: e.nor };
    mat.userData.patch = 'a photographed plant';         // (the same words for every kind: what differs is all in the uniforms)
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { travel, ...LINE_U, sway, impBlur, tCol, tNor, grow, sink, bV: { value: e.baseV } });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float travel, sway, bV, grow, sink; attribute vec4 inst; attribute float tint; varying float vTint;
          varying vec2 vUvA, vUvB; varying float vMixAB; varying vec3 vRightV, vUpV, vFwdV; varying float vBlurU;
          uniform float impBlur;
          ${HEIGHT_GLSL}
          vec2 frameUv(float i, vec2 uv){ float c = mod(i, 4.0), r = floor(mod(i, 8.0) / 4.0); return vec2((c + uv.x) / 4.0, 0.5 - 0.5 * r + 0.5 * uv.y); }`)
        .replace('#include <beginnormal_vertex>', `
          float zv = inst.y - travel; vTint = tint;
          vec3 base = vec3(inst.x, terrainH(inst.x, zv + travel) - sink, zv);
          vec2 f = normalize(cameraPosition.xz - base.xz);
          vec3 right = vec3(f.y, 0.0, -f.x), fw = vec3(f.x, 0.0, f.y);
          vec3 objectNormal = fw;`)
        .replace('#include <begin_vertex>', `
          float s = inst.z * grow * ${RISE};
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
          vBlurU = impBlur / max(s, 0.01) * abs(right.z) * 0.25;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D tCol, tNor; varying float vTint; varying vec2 vUvA, vUvB; varying float vMixAB; varying vec3 vRightV, vUpV, vFwdV; varying float vBlurU;
          float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }`)
        .replace('#include <map_fragment>', `
          // the two nearest views, blended
          vec2 auv = vMixAB < 0.5 ? vUvA : vUvB;
          vec4 tc = mix(texture2D(tCol, vUvA), texture2D(tCol, vUvB), smoothstep(0.25, 0.75, vMixAB));
          // keep crowns full at a distance: mip levels average the cut-out away, so lift alpha with the level
          vec2 tsz = vec2(textureSize(tCol, 0)); vec2 dx = dFdx(auv * tsz), dy = dFdy(auv * tsz);
          float lod = 0.5 * log2(max(dot(dx, dx), dot(dy, dy)));
          tc.a *= 1.0 + max(lod, 0.0) * 0.28;
          // leaves on the turn, or an orchard in flower
          { float lu = dot(tc.rgb, vec3(0.35, 0.55, 0.1)); if (vTint > 0.0) tc.rgb = mix(tc.rgb, lu * mix(vec3(2.7, 1.5, 0.18), vec3(3.0, 0.75, 0.16), fract(vTint * 7.3)), min(1.0, vTint) * 0.85);
            else if (vTint < 0.0) tc.rgb = mix(tc.rgb, vec3(0.62, 0.40, 0.44) * (0.5 + 3.2 * lu), -vTint * 0.8); }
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
    const mesh = new THREE.Mesh(ig, mat); mesh.frustumCulled = false; world.add(mesh); drawn.set(mesh, { list: l });
    if (opts.shadow) { const s = treeShadows(e, l, mul * e.frameM); world.add(s); drawn.set(s, { list: l, shade: true }); }
    return mesh;
  }
  // a soft patch of shade on the ground for each tree, cast away from the sun (longer when it's low);
  // drawn by multiplying what's already there, by the share of light the sun gives
  function treeShadows(e, l, grow) {
    const g = new THREE.PlaneGeometry(1, 1);
    const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.setAttribute('position', g.attributes.position);
    ig.setAttribute('inst', l.inst); l.on.push(ig);
    const mat = new THREE.ShaderMaterial({
      uniforms: { travel, ...LINE_U, grow: { value: grow }, sunDirW: SKY_U.sunDirW, shadeK, hK: { value: e.heightM / e.frameM }, rK: { value: e.radiusM / e.frameM } },
      vertexShader: `uniform float travel, grow, hK, rK; uniform vec3 sunDirW; attribute vec4 inst; varying vec2 vQ; varying float vFade; varying float vSeed;
        ${HEIGHT_GLSL}
        void main(){
          float zv = inst.y - travel;
          vec3 base = vec3(inst.x, 0.0, zv);
          float h = hK * inst.z * grow, r = rK * inst.z * grow * 0.7;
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
  // the scans are young trees; grown on to hedgerow-tree height
  impostors(PLANTS.island_tree_01, 'tree0', 2.2, { shadow: true });
  impostors(PLANTS.island_tree_02, 'tree1', 2.4, { shadow: true });
  impostors(PLANTS.tree_small_02, 'tree2', 2.3, { shadow: true });
  impostors(PLANTS.fir_sapling_medium, 'fir', 1.5, { shadow: true });
  impostors(PLANTS.shrub_02, 'bush', 2.1);
  impostors(PLANTS.shrub_04, 'tuft', 7.0);
  return { sway, impBlur, shadeK };
}
