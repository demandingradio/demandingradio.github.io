// Carriage: the photographs you've taken and the prints you've made: what's kept of them, and how a print's worked out from its negative.
// PHOTO: { own, left, shots: [{ id, who, k, h, day, wx, mean, odd, tank }], prints: [{ id, shot, T, t, un, fix, fog, where, day }], found: [names in ODDS] }
//   tank: the film's been through it. T: seconds under the enlarger; t: in the developer; un: how unevenly; fix: 0 to 1, how long it was fixed; fog: how much white light got at it
//   where: 'line' (drying), 'you', 'frame:3' (the gallery's), 'given:enid'
// Kept in localStorage `carriage_camera`; the pictures themselves in the browser's database `carriage_photos` (nothing's sent anywhere).
import { canvas, clamp } from './util.js';
const KEY = 'carriage_camera', MOST = 144;
export const PHOTO = { own: false, left: 0, shots: [], prints: [], found: [] };
try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && Array.isArray(o.shots)) Object.assign(PHOTO, o); } catch (e) { /* (a new roll, then) */ }
export function keep() { try { localStorage.setItem(KEY, JSON.stringify(PHOTO)); } catch (e) { console.warn('the photographs aren’t kept:', e.message); } }

const held = new Map(); let db = null;
const open = () => db || (db = new Promise((ok, no) => { const r = indexedDB.open('carriage_photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('shots'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
const ask = async (mode, f) => { const d = await open(); return new Promise((ok, no) => { const r = f(d.transaction('shots', mode).objectStore('shots')); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
export function store(id, cv) {
  held.set(id, Promise.resolve(cv)); cv.toBlob((b) => ask('readwrite', (s) => s.put(b, id)).catch((e) => console.warn('a negative isn’t kept:', e)), 'image/jpeg', 0.9);
  // (the oldest go, if nothing was ever printed from them)
  while (PHOTO.shots.length > MOST) { const i = PHOTO.shots.findIndex((s) => !PHOTO.prints.some((p) => p.shot === s.id)); if (i < 0) break; const [o] = PHOTO.shots.splice(i, 1); held.delete(o.id); ask('readwrite', (s) => s.delete(o.id)).catch(() => {}); }
}
// a negative's picture (a canvas, the right way round), or null if it's gone
export function negative(id) {
  if (!held.has(id)) held.set(id, ask('readonly', (s) => s.get(id)).then(async (b) => { if (!b) return null; const im = await createImageBitmap(b), [c, g] = canvas(im.width, im.height); g.drawImage(im, 0, 0); return c; }).catch(() => null));
  return held.get(id);
}
export const shot = (id) => PHOTO.shots.find((s) => s.id === id);

// ---------- the chemistry ----------
// how dark the paper goes, from how bright the subject was (v, 0 to 1), the seconds under the lamp and the seconds in the tray
const G = 6.4, T0 = 6, t0 = 12;
export const shift = (T, t) => Math.log(Math.max(T, 0.05) / T0) * 1.7 + Math.log(Math.max(t, 0.05) / t0) * 1.5;
const masks = {};
function mask(w, h) { const k = w + 'x' + h; if (masks[k]) return masks[k]; const m = masks[k] = new Float32Array(w * h); for (let y = 0; y < h; y++) { const b = y / h * 32, c = Math.sin(b * 0.3) * 1.4; for (let x = 0; x < w; x++) { const a = x / w * 48; m[y * w + x] = Math.sin(a * 0.21 + c) * Math.cos(b * 0.27 + a * 0.06); } } return m; }
// grey: brightness of each spot of the negative (Uint8, w × h). Fills `out` (RGBA) with the print as it is
export function paper(grey, w, h, p, out, grain = 1) {
  const s = shift(p.T, p.t), come = clamp(p.t / 2.6, 0, 1) ** 1.4 * clamp(p.T * 4, 0, 1), N = 1024, lut = new Float32Array(N), un = p.un || 0, M = un ? mask(w, h) : null, fog = p.fog || 0, st = p.stain || 0;
  for (let i = 0; i < N; i++) { const v = (i / N - 0.5) * 2 + 0.5, z = (0.45 - v) * G + s, d = 1 / (1 + Math.exp(-z)); lut[i] = clamp((d - 0.05) * 1.1, 0, 1) * come; }
  for (let y = 0, i = 0; y < h; y++) { for (let x = 0; x < w; x++, i++) {
    const n = ((Math.imul(i ^ 0x5bd1e995, 0x27d4eb2d) >>> 15) & 255) / 255 - 0.5, v = grey[i] / 255 + n * 0.055 * grain + (un ? M[i] * un : 0); let d = lut[clamp(((v - 0.5) / 2 + 0.5) * N | 0, 0, N - 1)]; d = d + (1 - d) * fog;
    const l = 1 - d * 0.955, o = i * 4, b = 246 * l; out[o] = b * (1 - st * 0.06) + 3; out[o + 1] = b * (0.985 - st * 0.2) + 2; out[o + 2] = b * (0.945 - st * 0.42) + 2; out[o + 3] = 255; } }
}
export function greyOf(cv, w, h) { const [c, g] = canvas(w, h); g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, o = new Uint8Array(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4]; void c; return o; }
// a finished print, with its white border: a canvas `w` wide
const made = new Map();
export async function print(p, w = 1080) {
  const key = p.id + w; if (made.has(key)) return made.get(key); const cv = await negative(p.shot); if (!cv) return null;
  const rim = Math.round(w * 0.032), iw = w - rim * 2, ih = Math.round(iw / 1.5), [c, g] = canvas(w, ih + rim * 2), d = g.createImageData(iw, ih); const st = clamp(1 - p.fix, 0, 1); g.fillStyle = `rgb(${248 - (p.fog || 0) * 200},${244 - st * 50 - (p.fog || 0) * 200},${234 - st * 100 - (p.fog || 0) * 200})`; g.fillRect(0, 0, w, c.height);
  paper(greyOf(cv, iw, ih), iw, ih, { ...p, stain: st }, d.data); g.putImageData(d, rim, rim); made.set(key, c); if (made.size > 60) made.delete(made.keys().next().value); return c;
}
// how it came out: 'dark', 'pale' or 'good'
export function came(p) { const s = shot(p.shot); if (!s) return 'good'; if ((p.fog || 0) > 0.35) return 'dark'; const m = ((s.mean || 0.42) - 0.45) * G - shift(p.T, p.t); return m < -1.5 ? 'dark' : m > 1.75 ? 'pale' : 'good'; }
export const NICE = { 2: 'the power car', 3: 'the crew’s car', 9: 'the dining car', 10: 'the bar', 11: 'the lounge', 12: 'the games car', 13: 'the library', 14: 'the fitness car', 15: 'the spa', 16: 'car 16', 17: 'car 17', 18: 'car 18', 18.5: 'the picture car', 19: 'the observatory' };
export const clock = (h) => { const m = Math.floor(h * 60 + 0.5) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`; };
