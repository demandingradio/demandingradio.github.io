// Carriage: how things look out of doors after the crash. Shared by the wreck (crash-train.js), the ground (crash-ground.js) and what's strewn
// about (crash-litter.js): a surface that stands in the haze, takes the sun's shadows and has the sky in it; the sun's shadows themselves,
// for the whole of the wreck; and how high the ground is, exactly as it's drawn.
import * as THREE from '../vendor/three.module.js';
import { hazy } from './sky.js';
import { CX } from './train-measure.js';
import { terrainH } from './world-line.js';
import { clamp, soft } from './util.js';

// a lit surface for outdoors. o: any of MeshStandardMaterial's settings, and
//   sky: how much of the sky is mirrored in it (0 none, 1 like varnish; at a glance all of it is), blur: how blurred (0 sharp to 7)
//   matte, wets, noSnow, snowMax: as sky.js's hazy has them
//   head, colour, bump: shader text: declarations; what changes diffuseColor.rgb (or roughnessFactor); what changes `normal` (it's in the
//     camera's space). In all three there's vAt (the point in the thing's own metres) and vNo (its own normal); uniforms: { name: { value } }
// Text that differs makes a program of its own, so share materials where you can
export function outdoor(o = {}) {
  const { sky = 0, blur = 3, matte, wets, noSnow, snowMax, head = '', colour = '', bump = '', vert = '', uniforms = {}, ...rest } = o, m = new THREE.MeshStandardMaterial({ envMapIntensity: 0, roughness: 0.8, ...rest });
  if (matte !== undefined) m.userData.matte = matte; if (wets) m.userData.wets = wets; if (noSnow) m.userData.noSnow = true; if (snowMax) m.userData.snowMax = snowMax;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt, vNo;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = position; vNo = normal;\n${vert}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt, vNo;\n${head}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n{ ${colour} }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ ${bump} }`);
    // (the lamps' and sky's rule for the compartment as it stood before the crash: nothing outside keeps to it now)
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('inCompartment( toWorld( geometryPosition ) )', 'false'));
    if (sky) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{
      vec3 lookW = normalize(transpose(mat3(viewMatrix)) * (-vViewPosition)), noW = normalize(transpose(mat3(viewMatrix)) * normal), rdW = reflect(lookW, noW);
      float seen = smoothstep(-0.22, 0.1, rdW.y), glance = pow(1.0 - clamp(dot(-lookW, noW), 0.0, 1.0), 5.0);
      vec3 mir = mix(mistCol * 0.10, skyAt(normalize(vec3(rdW.x, max(rdW.y, 0.02), rdW.z)), ${blur.toFixed(1)}), seen);
      outgoingLight = mix(outgoingLight, mir, ${sky.toFixed(3)} * (0.045 + 0.955 * glance) * (1.0 - 0.8 * roughnessFactor)); }
      #include <opaque_fragment>`);
  };
  m.userData.patch = [sky, blur, head, colour, bump, vert].join('~');
  // (three.js keeps the material's own patch; hazy adds the haze and the weather to it)
  return hazy(m);
}

// the sun's shadows, over the wreck and the ground on your side of it. Call after world.update, every frame
export function sunShadows(renderer, sun, mid) {
  const c = sun.shadow.camera, dir = new THREE.Vector3(), at = new THREE.Vector3(CX - 7, -1, mid); let on = false;
  return () => {
    if (!on) { on = true; c.left = -27; c.right = 27; c.top = 17; c.bottom = -17; c.near = 1; c.far = 150; c.updateProjectionMatrix(); sun.shadow.mapSize.set(4096, 2048); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.045; sun.shadow.radius = 2; }
    dir.copy(sun.position).sub(sun.target.position).normalize(); sun.target.position.copy(at); sun.position.copy(at).addScaledVector(dir, 75); sun.shadow.needsUpdate = true;
  };
}

const smooth = (a, b, x) => soft(clamp((x - a) / (b - a), 0, 1));
// how high the ground is as it's drawn: flat between the corners of its mesh (world-ground.js), so that nothing floats or sinks. where: world.where()
export function drawnGround(where) {
  const NX = 220, NZ = 260, X = (i) => Math.pow(i / NX, 2.2) * 6000, Z = (j) => { const v = j / NZ - 0.5; return Math.sign(v) * Math.pow(Math.abs(v) * 2, 1.6) * 3200; };
  return (x, z) => {
    const far = x < CX, a = far ? CX - x : x - CX, b = far ? z - 211 : z, i = Math.floor(Math.pow(a / 6000, 1 / 2.2) * NX), j = Math.floor((0.5 + Math.sign(b) * Math.pow(Math.abs(b) / 3200, 1 / 1.6) / 2) * NZ);
    const h = (p, q) => terrainH(CX + X(p), where + Z(q)), u = clamp((a - X(i)) / (X(i + 1) - X(i)), 0, 1), v = clamp((b - Z(j)) / (Z(j + 1) - Z(j)), 0, 1);
    if (u + v <= 1) { const o = h(i, j); return o + u * (h(i + 1, j) - o) + v * (h(i, j + 1) - o); } const o = h(i + 1, j + 1); return o + (1 - u) * (h(i, j + 1) - o) + (1 - v) * (h(i + 1, j) - o);
  };
}
// the bed of stones under a line, and its two rails to step over: how much higher it is there than the land (sleepers and stones: 0.18)
export const LINES = [CX, 2 * CX - 4.6];
export const bed = (x) => { let h = 0; for (const mid of LINES) { const d = Math.abs(x - mid); h = Math.max(h, 0.18 * smooth(1.85, 1.6, d) + 0.15 * smooth(0.45, 0.24, Math.abs(d - 0.72))); } return h; };
