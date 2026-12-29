// Carriage: what grows and grazes outside: trees, hedges, weeds, sheep, cows and round bales, each a picture on a card that turns
// to face you, and the shade they throw on the ground. Which stand where is in world-line.js; the lists they're drawn from, in
// world-lists.js. All the pictures are on one sheet (carriage-dev/scenery/bake), so everything is drawn in one go, and the shade in another.
// loadTrees() fetches the sheet. growPlants() is called once by world.js, with that and what everything on the land
// is given: { world: the group to add to, travel: how far we've come (a uniform), cards: from world-lists.js, drawn: world.js's
// notes on what's drawn from what, hills: world-hills.js's }. It gives back three uniforms to be set each frame:
//   sway (the time), impBlur (how far to smear them for our speed), shadeK (how much light is left in the shade: 1 is no shade)
import * as THREE from '../vendor/three.module.js';
import { SKY_U } from './sky.js';
import { FIELD_GLSL, GROUND, HEIGHT_GLSL, LINE, LINE_U, PICTURES, dice } from './world-line.js';
import { RISE } from './world-lists.js';
import { small } from './shrink.js';

export async function loadTrees(base = 'trees/') {
  const [facts, col, nor] = await Promise.all([fetch(base + 'plants.json').then((r) => r.json()), small(base + 'plants.webp', { alpha: true }), small(base + 'plants_n.webp', { srgb: false })]);
  return { facts, col, nor };
}

// which of the eight winter pictures: two thorns, then three tall trees, then three broad ones
const WINTER = `
          float winterOf(int kind, float own) { return kind == 6 ? floor(own * 1.99) : (kind == 2 ? 2.0 : 5.0) + floor(own * 2.99); }`;

export function growPlants({ facts, col, nor }, { world, travel, cards, drawn, hills }) {
  const sway = { value: 0 }, impBlur = { value: 0 }, shadeK = { value: 1 }, N = PICTURES.length;
  // where each kind's eight pictures begin on the sheet, how wide one is there, and how wide in metres; where its foot is, its height and reach
  const U = { tCol: { value: col }, tNor: { value: nor }, cell: { value: PICTURES.map((k) => new THREE.Vector4(...facts[k].at, facts[k].frameM)) },
    foot: { value: PICTURES.map((k) => new THREE.Vector4(facts[k].baseV, facts[k].heightM / facts[k].frameM, facts[k].radiusM / facts[k].frameM, 0)) } };
  const quad = new THREE.PlaneGeometry(1, 1); quad.translate(0, 0.5, 0);
  const geometry = (l) => { const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; for (const k in quad.attributes) g.setAttribute(k, quad.attributes[k]); g.setAttribute('inst', l.inst); g.setAttribute('more', l.more); if (l.on) l.on.push(g); return g; };

  // a card showing one of 8 pictures of a plant, chosen by the angle you see it from (and faded into the next); lit by the way each bit
  // of it faces, with light coming through the leaves when the sun's behind, and a slight sway.
  // far: one of the stands of real hills, whose trees stand still in a list of their own and need only the nearest picture
  function cardMat(far) {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide });
    mat.alphaToCoverage = true; Object.assign(mat.userData, { matte: 0.2, snowLo: 0.15, snowHi: 0.65, snowMax: 0.6, wets: 0.2, leaves: true, far: !!far, patch: far ? 'a fir on the hills' : 'a picture of a plant' });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { travel, sway, ...U, ...(far ? { hillZ: far.hillZ } : {}) });
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          uniform float travel, sway, hillZ; uniform vec4 cell[${N}], foot[${N}]; attribute vec4 inst, more; varying vec3 vTint;
          varying vec2 vUvA, vUvB; varying float vMixAB, vBare; varying vec3 vRightV, vUpV, vFwdV;${WINTER}`)
        .replace('#include <beginnormal_vertex>', `
          int kind = int(more.z + 0.5); vec4 ce = cell[kind]; vTint = vec3(more.y, more.w, kind == 4 ? 0.9 : kind < 7 ? 1.0 : 0.0);
          float zv = inst.y - travel${far ? ' + hillZ' : ''};
          vec3 base = vec3(inst.x, more.x, zv);
          // (from here on in the land's own terms: the far side of the train is a mirrored copy, so the eye is mirrored to match)
          mat3 MM = mat3(modelMatrix); vec3 eye = transpose(MM) * (cameraPosition - modelMatrix[3].xyz);
          vec2 f = normalize(eye.xz - base.xz);
          vec3 right = vec3(f.y, 0.0, -f.x), fw = vec3(f.x, 0.0, f.y);
          vec3 objectNormal = fw;`)
        .replace('#include <begin_vertex>', `
          float s = inst.z * ce.w${far ? '' : ' * ' + RISE}, up = position.y - foot[kind].x;
          ${far ? '' : `float sw = kind < 7 ? sin(sway * 1.3 + inst.y * 0.37 + inst.x * 0.21) * 0.6 + sin(sway * 2.9 + inst.y) * 0.25 : 0.0;`}
          vec3 transformed = base + right * position.x * s + vec3(0.0, up * s, 0.0)${far ? '' : ' + right * sw * 0.011 * s * up * up'};
          // which pictures: the eye's bearing in the plant's own frame
          float cw = cos(inst.w), swn = sin(inst.w);
          vec2 lf = vec2(cw * f.x - swn * f.y, swn * f.x + cw * f.y);
          float fi = mod(atan(lf.x, lf.y) / 0.785398 + 8.0, 8.0);
          float i0 = floor(fi); vMixAB = smoothstep(0.3, 0.7, fi - i0);
          // (some are turned over, left for right, so there are twice as many shapes)
          vec2 uv0 = vec2(position.x + 0.5, position.y) * ce.z;
          vUvA = ce.xy + vec2(i0 * ce.z, 0.0) + uv0; vUvB = ce.xy + vec2(mod(i0 + 1.0, 8.0) * ce.z, 0.0) + uv0;
          // as the snow lies, one tree after another goes over to its winter picture, bare and with snow along the boughs: one of three (a thorn, two)
          vBare = 0.0;
          if (snowK > 0.0 && (kind < 3 || kind == 6)) { float own = fract(inst.w * 7.31 + inst.y * 0.37); vBare = smoothstep(0.0, 0.12, snowK - 0.08 - own * 0.5);
            if (vBare > 0.0) { if (vMixAB > 0.5) vUvA = vUvB; vUvB = cell[3].xy + vec2(winterOf(kind, own) * cell[3].z, 0.0) + vec2(own * 32.0 - floor(own * 32.0) < 0.5 ? uv0.x : ce.z - uv0.x, uv0.y); vMixAB = vBare; } }
          ${far ? 'if (vMixAB > 0.5) vUvA = vUvB;' : ''}
          mat3 VM = mat3(modelViewMatrix); vRightV = VM * right; vUpV = VM * vec3(0.0, 1.0, 0.0); vFwdV = VM * fw;`);
      // (all of a card is as far off as its middle: two that cross then stand one before the other, and don't cut each other down a line)
      if (!far) sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
          { vec4 mid = projectionMatrix * modelViewMatrix * vec4(base + vec3(0.0, up * s, 0.0), 1.0); if (mid.w > 1.0) gl_Position.z = mid.z / mid.w * gl_Position.w; }`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D tCol, tNor; varying vec3 vTint; varying vec2 vUvA, vUvB; varying float vMixAB, vBare; varying vec3 vRightV, vUpV, vFwdV;`)
        .replace('#include <map_fragment>', `
          vec2 uA = vUvA * 4096.0; vec2 dx = dFdx(uA), dy = dFdy(uA); float lod = 0.5 * log2(max(dot(dx, dx), dot(dy, dy)));
          // (only one picture is read, save while one is fading into the next)
          vec4 tc = ${far ? 'texture2D(tCol, vUvA)' : 'vMixAB <= 0.0 ? textureLod(tCol, vUvA, lod - 0.35) : vMixAB >= 1.0 ? textureLod(tCol, vUvB, lod - 0.35) : mix(textureLod(tCol, vUvA, lod - 0.35), textureLod(tCol, vUvB, lod - 0.35), vMixAB)'};
          // keep crowns full at a distance: the smaller pictures average the cut-out away, so it's lifted as they shrink
          tc.a *= 1.0 + max(lod, 0.0) * 0.26;
          ${far ? '' : `// close to, the picture is stretched: put back the fine grain of leaf and gap it hasn't room for
          if (lod < 0.4 && vTint.z > 0.5 && vBare < 0.5) { float gr = (texture2D(tNoise, uA / 256.0 * 1.31).g * 0.5 + texture2D(tNoise, uA.yx / 256.0 * 0.57).g * 0.5 - 0.5) * smoothstep(0.4, -1.0, lod); tc.a += gr * 1.1 * step(0.05, tc.a) * (1.0 - smoothstep(0.9, 1.0, tc.a) * 0.6); tc.rgb *= 1.0 + gr * 1.3; }`}
          if (tc.a < 0.35) discard;
          if (vTint.z > 0.5) {
            // no two quite the same green; leaves on the turn, or an orchard in flower
            tc.rgb *= mix(vec3(0.82, 0.86, 0.86), vec3(1.26, 1.12, 0.92), vTint.y);
            float lu = dot(tc.rgb, vec3(0.35, 0.55, 0.1)), green = smoothstep(-0.04, 0.10, (tc.g - tc.r) / (tc.g + tc.r + 0.001));     // (bark isn't green, and keeps its colour)
            if (vTint.x > 0.0) tc.rgb = mix(tc.rgb, lu * mix(vec3(2.7, 1.5, 0.18), vec3(3.0, 0.75, 0.16), fract(vTint.x * 7.3)), min(1.0, vTint.x) * 0.85 * green);
            else if (vTint.x < 0.0) tc.rgb = mix(tc.rgb, vec3(0.66, 0.46, 0.49) * (0.22 + 5.5 * lu), -vTint.x * 0.8 * green);
            if (vTint.z > 0.95) tc.rgb = mix(tc.rgb, lu * vec3(1.25, 0.95, 0.7), 0.75 * snowK * green);      // (in snow, what leaves are left are brown)
          }
          float leafy = step(0.5, vTint.z); diffuseColor *= tc;`)
        .replace('#include <normal_fragment_maps>', `
          vec3 nm = ${far ? 'texture2D(tNor, vUvA).xyz' : 'textureLod(tNor, vMixAB < 0.5 ? vUvA : vUvB, lod - 1.0).xyz'} * 2.0 - 1.0;
          normal = normalize(vRightV * nm.x + vUpV * nm.y + vFwdV * nm.z);
          // (it lies on whole boughs, high and low alike, wherever they stand out from the crown)
          float snowUp = 0.0; if (snowK > 0.0) { nm = textureLod(tNor, vUvA, ${far ? '2.5' : 'max(lod + 2.0, 3.5)'}).xyz * 2.0 - 1.0; snowUp = 0.2 + 1.15 * (textureLod(tNor, vUvA, ${far ? '0.5' : 'max(lod, 0.0)'}).y * 2.0 - 1.0 - 0.95 * nm.y); snowUp *= 1.0 - vBare; }`);
    };
    return mat;
  }
  const add = (g, mat, l, extra) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = false; world.add(m); drawn.set(m, { list: l, ...extra }); return m; };
  const all = cards('cards'), dark = cards('shades');
  add(geometry(all), cardMat(false), all).renderOrder = 0.5;

  // the shade: the plant's own picture, as the sun sees it, laid down along the ground away from the sun (longer when it's low). It's
  // drawn by multiplying what's already there, by the share of light the sun doesn't give
  {
    const g = new THREE.InstancedBufferGeometry(), strip = new THREE.PlaneGeometry(1, 1, 1, 2); strip.translate(0, 0.5, 0); g.index = strip.index; g.setAttribute('position', strip.attributes.position); g.setAttribute('inst', dark.inst); g.setAttribute('more', dark.more); dark.on.push(g);
    const mat = new THREE.ShaderMaterial({
      uniforms: { travel, ...LINE_U, ...U, sunDirW: SKY_U.sunDirW, mistD: SKY_U.mistD, hazeDens: SKY_U.hazeDens, snowK: SKY_U.snowK, shadeK },
      vertexShader: `uniform float travel; uniform vec4 cell[${N}], foot[${N}]; uniform vec3 sunDirW; uniform float mistD, hazeDens, snowK; attribute vec4 inst, more; varying vec2 vU; varying float vFade;${WINTER}
        ${HEIGHT_GLSL}
        void main(){
          int kind = int(more.z + 0.5); vec4 ce = cell[kind], fo = foot[kind]; float zv = inst.y - travel, s = inst.z * ce.w;
          vec3 sd = transpose(mat3(modelMatrix)) * sunDirW; float hl = max(length(sd.xz), 1e-3); vec2 to = sd.xz / hl, ac = vec2(to.y, -to.x);
          float tanE = max(sd.y, 0.07) / hl, h = fo.y * s, r = min(fo.z * s, h) * 0.55 * min(1.0, tanE);
          float along = mix(-r, min(h / tanE, 60.0) + r, position.y);
          vec2 xz = vec2(inst.x, zv) - to * along + ac * position.x * s;
          vec3 w = vec3(xz.x, terrainH(xz.x, xz.y + travel) + 0.07, xz.y);
          float cw = cos(inst.w), sn = sin(inst.w); vec2 lf = vec2(cw * to.x - sn * to.y, sn * to.x + cw * to.y);
          float i = mod(floor(atan(lf.x, lf.y) / 0.785398 + 8.5), 8.0);
          vU = ce.xy + vec2(i * ce.z, 0.0) + vec2(position.x + 0.5, mix(fo.x, fo.x + fo.y, position.y)) * ce.z;
          if (kind < 3 || kind == 6) { float own = fract(inst.w * 7.31 + inst.y * 0.37); if (snowK > 0.14 + own * 0.5) vU += cell[3].xy - ce.xy + vec2((winterOf(kind, own) - i) * ce.z, 0.0); }     // (bare in the snow)
          vec4 mv = modelViewMatrix * vec4(w, 1.0); float d = length(mv.xyz); vFade = (1.0 - smoothstep(500.0, 950.0, d)) * 0.95 * exp(-d * (hazeDens + mistD * 0.8));   // (and it's lost in mist, with the ground it lies on)
          gl_Position = projectionMatrix * mv; { vec4 nr = projectionMatrix * vec4(mv.xyz * (1.0 - min(0.05, 0.9 / d)), 1.0); gl_Position.z = nr.z / nr.w * gl_Position.w; }     // (counted a little nearer than it is, or bumps in the ground poke through)
          if (vFade <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `uniform sampler2D tCol; uniform float shadeK; varying vec2 vU; varying float vFade;
        void main(){
          // (read a little blurred: the sun isn't a point, and light creeps in at the edges)
          float m = smoothstep(0.12, 0.8, texture2D(tCol, vU, 2.2).a) * vFade; if (m < 0.01) discard;
          gl_FragColor = vec4(1.0, 1.0, 1.0, mix(1.0, shadeK, m));
        }`,
      // where shades overlap it's the darkest that counts, not one on top of another: each is noted (in the picture's fourth channel, which
      // nothing else uses), then the land is dimmed by it all at once, and the note wiped
      depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor,
      blendEquationAlpha: THREE.MinEquation, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide,
    });
    const dim = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.DstAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor,
      vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }' }), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    add(g, mat, dark, { shade: true }).renderOrder = 0.2; add(tri, dim, dark, { shade: true }).renderOrder = 0.3;
  }

  // grass and weeds standing up beside the line, thick near the ballast and thinning out toward the fields. They're the same few
  // thousand all along: each slides back past the train and comes round again ahead
  {
    const n = 8480, L = 120, r = dice(808), a = new Float32Array(n * 8), rows = [];
    // a thick verge, in drifts of longer and shorter grass with nettles here and there; past it, the fields are grazed or sown
    for (let i = 0; i < n; i++) { const near = i < 8480, x = near ? 6.5 + Math.pow(r(), 1.25) * 10 : 16 + Math.pow(r(), 1.3) * 45, z = r() * 2 * L, w = Math.PI / L, big = 0.5 + 0.5 * Math.sin(z * w * 9 + Math.sin(z * w * 4) * 2) * Math.sin(x * 0.8 + z * w * 3);
      let k = Math.floor(r() * 8); if (k === 4 && (!near || big < 0.72)) k = r() < 0.5 ? 0 : 1; rows.push([x, z, near ? (0.5 + big * 0.55 + r() * 0.3) * (1.12 - (x - 6.5) * 0.055) : 0.55 + r() * 0.35, k, 0, Math.min(1, r() * 0.7 + 0.35 * big), 10, r()]); }
    rows.sort((p, q) => p[0] - q[0]).forEach((q, i) => a.set(q, i * 8));
    const buf = new THREE.InstancedInterleavedBuffer(a, 8), g = geometry({ inst: new THREE.InterleavedBufferAttribute(buf, 4, 0), more: new THREE.InterleavedBufferAttribute(buf, 4, 4) }); g.instanceCount = n;
    const mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, alphaTest: 0.3, side: THREE.DoubleSide }); mat.alphaToCoverage = true;
    Object.assign(mat.userData, { matte: 0, snowLo: 0.2, snowHi: 0.9, snowMax: 0.3, wets: 0.25, leaves: true, patch: 'grass by the line' });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { travel, sway, impBlur, ...U, ...LINE_U });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
          uniform float travel, sway, impBlur; uniform vec4 cell[${N}], foot[${N}]; attribute vec4 inst, more; varying vec2 vU; varying float vSmear, vUp; varying vec3 vHue;
          ${HEIGHT_GLSL}
          ${FIELD_GLSL}`)
        .replace('#include <beginnormal_vertex>', `
          float ez = dot(modelMatrix[2].xyz, cameraPosition - modelMatrix[3].xyz), zv = mod(inst.y - travel - ez + ${L}.0, ${2 * L}.0) - ${L}.0 + ez, za = zv + travel, x = inst.x; vec4 ce = cell[10];
          vec3 eye = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz); vec2 f = normalize(eye.xz - vec2(x, zv)); vec3 right = vec3(f.y, 0.0, -f.x);
          float d = length(eye.xz - vec2(x, zv)), size = inst.z * ce.w * (1.0 - smoothstep(75.0, 115.0, d)) * (1.0 - snowK * (more.w > 0.2 ? 1.0 : 0.2 + more.w));
          // (past the verge only on pasture, and none where there's water, moor or a wood's floor)
          if (x > 13.0 && size > 0.0) { vec2 q = vec2(x + 40.0, za) / vec2(96.0, 128.0), id = floor(q); float zm = (id.y + 0.5) * 128.0; float k = cropOf(fieldDice(id.x, mod(id.y + leg * 64.0, ${(LINE / 128).toFixed(1)}), 0u), min(1.0, reg(zm, 1.0).y)); if (k >= 0.46) size = 0.0; }
          float y0 = ${GROUND.toFixed(2)}; if (size > 0.0 && x > 15.0) { y0 = terrainH(x, za); if (wetM > 0.03) size = 0.0; }
          vec3 objectNormal = normalize(vec3(f.x * 0.5, 1.0, f.y * 0.5));`)
        .replace('#include <begin_vertex>', `
          float up = position.y - foot[10].x;
          vec3 transformed = vec3(x, y0, zv) + right * (position.x * size * 1.45 + (sin(sway * 2.1 + inst.y * 1.7) * 0.05 + impBlur * 0.03) * up * size) + vec3(0.0, up * size * (0.75 + 0.5 * more.w), 0.0);
          vU = ce.xy + vec2((inst.w + position.x + 0.5) * ce.z, position.y * ce.z);
          vUp = up; vSmear = log2(1.0 + impBlur * abs(right.z) * 40.0 / max(d, 4.0)); vHue = mix(vec3(1.3, 1.36, 0.95), vec3(1.75, 1.6, 1.1), more.y * more.y) * (x > 17.0 ? 0.75 : 1.0); if (inst.w > 1.5 && inst.w < 2.5 || inst.w > 4.5 && inst.w < 5.5) vHue *= vec3(0.55, 0.62, 0.5); vHue *= mix(1.2, 0.95, smoothstep(0.03, 0.2, up)); vHue = mix(vHue, vec3(2.3, 1.42, 0.9), 0.95 * snowK);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tCol; varying vec2 vU; varying float vSmear, vUp; varying vec3 vHue;')
        .replace('#include <normal_fragment_maps>', 'float snowUp = 0.5;')
        .replace('#include <map_fragment>', `vec4 tc = texture2D(tCol, vU, vSmear); vec2 du = dFdx(vU) * 4096.0; tc.a *= 1.0 + 0.4 * max(0.0, 0.5 * log2(dot(du, du))) + 0.3 * vSmear; { float n = texture2D(tNoise, vec2(vU.x * 23.0, vHue.r * 7.0)).g * 0.13; tc.a *= smoothstep(n, n + 0.05, vUp + 0.02); } if (tc.a < 0.25) discard; float leafy = 1.0; diffuseColor *= vec4(tc.rgb * vHue, tc.a);`);
    };
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; world.add(m); m.renderOrder = 0.6; drawn.set(m, { verge: true });
  }

  // the woods on the real hills
  for (const s of hills.stands) {
    const buf = new THREE.InstancedInterleavedBuffer(s.firs, 8), g = geometry({ inst: new THREE.InterleavedBufferAttribute(buf, 4, 0), more: new THREE.InterleavedBufferAttribute(buf, 4, 4) }); g.instanceCount = 0;
    s.fir = (n) => { g.instanceCount = n; buf.clearUpdateRanges(); buf.addUpdateRange(0, n * 8); buf.needsUpdate = true; };
    add(g, cardMat(s), s.near);
  }
  return { sway, impBlur, shadeK };
}
