// Carriage: how a person looks: their shape, their one picture and the material that wears it.
// Everybody is about 1,500 triangles with a much heavier person's surface photographed onto them (made by
// carriage-dev/people/light-build.html from Microsoft Rocketbox avatars, MIT). Each is three files in ../people/:
//   <id>.person        the mesh in metres in its bind pose, two bones a corner, and the skeleton at rest
//   <id>_color.webp    everything in one picture: the head on top, then loose hair, an eye and the mouth, then clothes and hands
//   <id>_bumps.webp    the head's small bumps (wrinkles, strands), for the top of that picture
import { bytes } from './ahead.js';
import * as THREE from '../vendor/three.module.js';

const PEOPLE = new URL('../people/', import.meta.url).href;
const HEAD = 416 / 1024;            // how much of the picture is head: the bump map covers only that

async function readPerson(url) {
  const buf = await bytes(url), dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x4e535250) throw new Error('not a .person file');
  const hlen = dv.getUint32(4, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hlen)));
  const body = Math.ceil((hlen + 8) / 4) * 4, T = { Float32Array, Uint8Array, Uint16Array, Uint32Array };
  const a = {}; for (const [k, d] of Object.entries(head.attrs)) a[k] = new T[d.type](buf, body + d.offset, d.length);
  return { head, a };
}

// ---------- pictures ----------
// squeezed by a worker (squeeze.js) into the graphics card's own form; as they are, on a machine that can't take that, or if
// the worker can't be started or falls over
const FORM = { holes: THREE.RGBA_S3TC_DXT1_Format, bumps: THREE.RED_GREEN_RGTC2_Format }, asked = new Map(), plain = new THREE.TextureLoader();
let worker = null, last = 0, idle = 0, broken = false;
// no more squeezing: everybody still waiting gets their picture as it is
function giveUp(why) {
  console.warn('the picture worker stopped:', why); broken = true; clearTimeout(idle);
  if (worker) worker.terminate(); worker = null;
  const waiting = [...asked.values()]; asked.clear(); for (const res of waiting) res({ error: why });
}
function squeeze(url, kind) {
  if (!worker && !broken) {
    try { worker = new Worker(new URL('./squeeze.js', import.meta.url)); } catch (e) { giveUp(e.message); }
  }
  if (broken) return Promise.resolve({ error: 'no worker' });
  if (!worker.onmessage) {
    worker.onerror = (e) => giveUp(e.message || 'it would not start');
    worker.onmessageerror = () => giveUp('its answer could not be read');
    worker.onmessage = (e) => {
      if (!asked.has(e.data.id)) return;
      asked.get(e.data.id)(e.data); asked.delete(e.data.id); clearTimeout(idle);
      if (!asked.size) idle = setTimeout(() => { if (!asked.size && worker) { worker.terminate(); worker = null; } }, 20000);
    };
  }
  return new Promise((res) => { asked.set(++last, res); worker.postMessage({ id: last, url, kind }); });
}
async function picture(renderer, file, kind) {
  const url = PEOPLE + file + '.webp', X = renderer.extensions; let t = null;
  if (X.has('WEBGL_compressed_texture_s3tc') && X.has('WEBGL_compressed_texture_s3tc_srgb') && X.has('EXT_texture_compression_rgtc')) {
    const r = await squeeze(url, kind);
    if (r.mips) {
      t = new THREE.CompressedTexture(r.mips, r.mips[0].width, r.mips[0].height, FORM[kind]);
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    }
  }
  t ||= await plain.loadAsync(url);
  t.colorSpace = kind === 'bumps' ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
}

// ---------- the material ----------
// One for the whole person. The whole number in a corner's u says what it's part of: 0 cloth, 1 head, 2 loose hair, 3 eye or
// mouth, 4 skin (the picture repeats, so it changes nothing else). On skin, light wraps a little past the line where it would
// fall off, and more in red than in blue: the soft, warm edge light takes on going through it. Cloth takes light the same way.
function dress(map, bumps) {
  bumps.repeat.set(1, 1 / HEAD); bumps.offset.set(0, 1 - 1 / HEAD);
  const m = new THREE.MeshStandardMaterial({ map, normalMap: bumps, roughness: 0.8, metalness: 0, alphaTest: 0.5,
    alphaToCoverage: true, side: THREE.DoubleSide, forceSinglePass: true });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = 'float skinK = 0.0;\n' + sh.fragmentShader
    .replace('#include <map_fragment>', `#include <map_fragment>
      float zone = floor( vMapUv.x ); if ( zone != 2.0 ) diffuseColor.a = 1.0;
      if ( zone == 1.0 && ! gl_FrontFacing ) diffuseColor.rgb *= vec3( 0.14, 0.09, 0.08 );   // the inside of a head, seen past the teeth
      skinK = zone == 4.0 || zone == 0.0 ? 1.0 : zone == 1.0 ? smoothstep( 0.08, 0.22, diffuseColor.r ) : 0.0;`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor = zone == 3.0 ? 0.16 : zone == 0.0 ? 0.62 : mix( 0.62, 0.5, skinK );`)
    .replace('#include <normal_fragment_maps>',
      'vec3 plainN = normal;\n#include <normal_fragment_maps>\n  if ( zone == 2.0 ) normal = normalize( vNormal ); else if ( zone != 1.0 ) normal = plainN;')
    .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(
      'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
      `vec3 skinW = vec3( 0.55, 0.24, 0.13 ) * skinK;
       float skinNL = dot( geometryNormal, directLight.direction );
       vec3 skinIrr = clamp( ( vec3( skinNL ) + skinW ) / ( 1.0 + skinW ), 0.0, 1.0 ) * directLight.color;
       reflectedLight.directDiffuse += mix( irradiance, skinIrr, skinK ) * diffuseBRDF * ( 1.0 - F );`)); };
  m.customProgramCacheKey = () => 'person'; return m;
}

// Ana's front, after the baby: most of what stands out between hip and rib drawn in
export function afterBaby(geo) {
  const P = geo.attributes.position, N = geo.attributes.normal, FLAT = 0.1, KEEP = 0.34, ramp = (a, b, y) => {
    const t = Math.max(0, Math.min(1, (y - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i), z = P.getZ(i); if (z <= FLAT || Math.abs(P.getX(i)) > 0.26) continue;
    const s = 1 - (1 - KEEP) * ramp(0.6, 0.82, y) * (1 - ramp(1.14, 1.34, y)); if (s === 1) continue;
    P.setZ(i, FLAT + (z - FLAT) * s);
    const x = N.getX(i), v = N.getY(i), q = N.getZ(i) / s, l = Math.hypot(x, v, q) || 1; N.setXYZ(i, x / l, v / l, q / l);
  }
  P.needsUpdate = N.needsUpdate = true;
}

// ---------- a look ----------
export async function loadLook(id, renderer) {
  const [{ head, a }, map, bumps] = await Promise.all([readPerson(PEOPLE + id + '.person'),
    picture(renderer, id + '_color', 'holes'), picture(renderer, id + '_bumps', 'bumps')]);
  const geo = new THREE.BufferGeometry(), put = (n, k, unit) => geo.setAttribute(n, new THREE.BufferAttribute(a[n], k, unit));
  put('position', 3); put('normal', 3); put('uv', 2); put('skinIndex', 4); put('skinWeight', 4, true); geo.setIndex(new THREE.BufferAttribute(a.index, 1));
  return { head, geo, mat: dress(map, bumps) };
}
