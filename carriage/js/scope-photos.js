// Carriage: the photographs you keep at the telescope. The last six hang in the chart room, and are saved in
// localStorage 'carriage_sky' (don't rename it): [{ name, date, img }], the newest first.
import * as THREE from '../vendor/three.module.js';
import { canvas } from './util.js';

const SAVE = 'carriage_sky', MOST = 6, W = 840, H = 480;

export function makePhotos(frames) {
  let kept = []; try { kept = JSON.parse(localStorage.getItem(SAVE) || '[]'); } catch { kept = []; }
  function putUp(m, img) {
    const mat = m.material, was = m.userData.img || null; if (was === img) return;
    m.userData.img = img; if (mat.map) mat.map.dispose();
    mat.map = mat.emissiveMap = null; mat.emissive.setHex(0); mat.color.setHex(img ? 0xffffff : 0x08090b); mat.needsUpdate = true;
    if (!img) return;
    const im = new Image();
    im.onload = () => {
      const x = new THREE.Texture(im); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; x.needsUpdate = true;
      mat.map = mat.emissiveMap = x; mat.emissive.setHex(0xffffff); mat.emissiveIntensity = 0.22; mat.needsUpdate = true;
    };
    im.src = img;
  }
  const hangAll = () => frames.forEach((m, i) => putUp(m, kept[i] ? kept[i].img : null));
  hangAll();
  // the middle of what's on the screen now, kept; true if the oldest had to come down for it
  function take(view, name, date) {
    const [c, g] = canvas(W, H), w = view.width, h = view.height, s = Math.min(w / W, h / H);
    g.drawImage(view, (w - W * s) / 2, (h - H * s) / 2, W * s, H * s, 0, 0, W, H);
    kept.unshift({ name, date, img: c.toDataURL('image/jpeg', 0.82) }); const full = kept.length > MOST; kept.length = Math.min(kept.length, MOST);
    try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch { /* no room to save: it still hangs there until you go */ }
    hangAll(); return full;
  }
  return { take, get: (i) => kept[i] };
}
