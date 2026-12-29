// Carriage: big pictures, made small for the graphics card on their way in, by a worker, so the game never stops for one.
// small(url, { alpha, srgb }) promises a texture. alpha: it has cut-out parts. srgb: it's colours, not numbers.
// Where the card (a phone's, mostly) can't read packed pictures, it's the plain picture instead.
import * as THREE from '../vendor/three.module.js';

let can = null, worker = null, count = 0; const waiting = new Map();
function able() {
  if (can === null) { const gl = document.createElement('canvas').getContext('webgl2'); can = !!(gl && gl.getExtension('WEBGL_compressed_texture_s3tc') && gl.getExtension('WEBGL_compressed_texture_s3tc_srgb') && window.OffscreenCanvas); if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  return can;
}
function ask(job) {
  if (!worker) {
    worker = new Worker(new URL('./shrink-worker.js', import.meta.url));
    worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); if (data.wrong) w.bad(new Error(data.wrong)); else w.ok(data.levels); };
    worker.onerror = (e) => { can = false; for (const w of waiting.values()) w.bad(e); waiting.clear(); };
  }
  return new Promise((ok, bad) => { const id = ++count; waiting.set(id, { ok, bad }); worker.postMessage({ ...job, id }); });
}
export async function small(url, { alpha = false, srgb = true, anisotropy = 2 } = {}) {
  let t; url = new URL(url, document.baseURI).href;
  if (able()) try {
    t = new THREE.CompressedTexture(await ask({ url, alpha, srgb }), 0, 0, alpha ? THREE.RGBA_S3TC_DXT5_Format : THREE.RGB_S3TC_DXT1_Format); t.image = { width: t.mipmaps[0].width, height: t.mipmaps[0].height }; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  } catch (e) { console.info('unpacked instead:', url, e); can = false; t = null; }
  t = t || await plain(url); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = anisotropy; t.needsUpdate = true; return t;
}
// a picture as it is, unpacked out of the way of the game
export async function plain(url, srgb = false) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const t = new THREE.Texture(await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t;
}
