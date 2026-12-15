// Real imagery for the Pure satellite view: borrows the look of the nearest big real city.
// Fetches a ring of Sentinel-2 cloudless tiles from that city's suburbs, cuts them into small
// patches, keeps the ones that look like housing (textured, with bright roofs; not sea, forest,
// paddocks or CBD), and records the region's roof and ground colours.
// The imagery is CC BY-NC-SA (EOX), already credited on the map.
import { haversine } from './util.js';

const Z = 14, TS = 256;
const URL = (x, y) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/${Z}/${y}/${x}.jpg`;
const cache = new Map();   // place id → Promise<donor | null>

const tileX = lon => Math.floor((lon + 180) / 360 * 2 ** Z);
const tileY = lat => { const r = lat * Math.PI / 180; return Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** Z); };

// the nearest real city big enough to have proper suburbs; else the biggest one in reach
export function pickDonor(places, lon, lat, skip = () => false) {
  let best = null, bd = Infinity;
  for (const p of places) {
    if (p.pop < 150000 || skip(p)) continue;
    const d = haversine(lon, lat, p.lon, p.lat) - Math.log10(p.pop / 150000) * 120;   // a bit of pull towards bigger cities
    if (d < bd) { bd = d; best = p; }
  }
  return best && haversine(lon, lat, best.lon, best.lat) < 2500 ? best : null;
}

export function loadDonor(place) {
  if (!cache.has(place.id)) cache.set(place.id, build(place).catch(() => null));
  return cache.get(place.id);
}

async function fetchTile(x, y) {
  const r = await fetch(URL(x, y), { mode: 'cors' });
  if (!r.ok) throw new Error('tile');
  return createImageBitmap(await r.blob());
}

async function build(place) {
  // suburbs sit a few km out: a bigger city's ring is wider
  const r0 = 2 + 2 * Math.log10(Math.max(1, place.pop / 100000));
  const spots = [];
  for (const [rr, n] of [[r0, 6], [r0 * 1.45, 6]]) for (let i = 0; i < n; i++) {
    const a = (i / n + (rr > r0 ? 0.5 / n : 0)) * Math.PI * 2;
    const lat = place.lat + Math.cos(a) * rr / 111, lon = place.lon + Math.sin(a) * rr / (111 * Math.cos(place.lat * Math.PI / 180));
    spots.push([tileX(lon), tileY(lat)]);
  }
  const uniq = [...new Map(spots.map(s => [s.join(','), s])).values()];
  const bms = (await Promise.allSettled(uniq.map(([x, y]) => fetchTile(x, y)))).filter(r => r.status === 'fulfilled').map(r => r.value);
  if (bms.length < 3) return null;
  const canvas = document.createElement('canvas');
  canvas.width = TS * bms.length; canvas.height = TS;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  bms.forEach((b, i) => ctx.drawImage(b, i * TS, 0));
  const d = ctx.getImageData(0, 0, canvas.width, TS).data, W = canvas.width;

  // judge every 24 px window (about 200 m)
  const S = 24, cands = [], roofs = [], ground = [];
  for (let t = 0; t < bms.length; t++) for (let y = 0; y + S <= TS; y += 12) for (let x = t * TS; x + S <= (t + 1) * TS; x += 12) {
    let sr = 0, sg = 0, sb = 0, sl = 0, sl2 = 0;
    for (let j = 0; j < S; j += 2) for (let i = 0; i < S; i += 2) {
      const o = ((y + j) * W + x + i) * 4, r = d[o], g = d[o + 1], b = d[o + 2], l = 0.3 * r + 0.59 * g + 0.11 * b;
      sr += r; sg += g; sb += b; sl += l; sl2 += l * l;
    }
    const n = (S / 2) ** 2, ml = sl / n, sd = Math.sqrt(Math.max(0, sl2 / n - ml * ml)), mr = sr / n, mg = sg / n, mb = sb / n;
    let bright = 0, hf = 0, sat = 0;
    for (let j = 0; j < S; j += 2) for (let i = 0; i < S; i += 2) { const o = ((y + j) * W + x + i) * 4; if (0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2] > ml + 28) bright++; }
    // fine detail: houses change every pixel, paddocks and forest don't
    for (let j = 0; j < S - 1; j++) for (let i = 0; i < S - 1; i++) {
      const o = ((y + j) * W + x + i) * 4, l0 = 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2];
      hf += Math.abs(l0 - (0.3 * d[o + 4] + 0.59 * d[o + 5] + 0.11 * d[o + 6])) + Math.abs(l0 - (0.3 * d[o + W * 4] + 0.59 * d[o + W * 4 + 1] + 0.11 * d[o + W * 4 + 2]));
      const mx = Math.max(d[o], d[o + 1], d[o + 2]), mn = Math.min(d[o], d[o + 1], d[o + 2]); sat += mx ? (mx - mn) / mx : 0;
    }
    hf /= (S - 1) ** 2; sat /= (S - 1) ** 2;
    const bf = bright / n;
    const water = mb > mg * 0.95 && mb > mr && sd < 22;
    if (water || sd < 15 || ml < 45 || ml > 150 || bf < 0.06 || bf > 0.42) continue;   // sea, paddock, forest, CBD
    cands.push([x, y, ml, sd, hf, sat]);
  }
  // keep the ones with a suburb's fine detail and muted colour (fields are smoother and more colourful);
  // calibrated on Adelaide (suburbs: detail 16–29, colour 0.28–0.44) against Seville's farm belt
  let patches = cands.filter(p => p[4] >= 16 && p[5] <= 0.48);
  if (patches.length < 60) patches = cands.filter(p => p[5] <= 0.55).sort((a, b) => b[4] - a[4]).slice(0, 60);
  if (patches.length < 25) return null;
  // the region's colours: bright pixels are roofs, dark ones trees and yards
  for (let s = 0; s < 400; s++) {
    const p = patches[(s * 7919) % patches.length], i = (s * 31) % S, j = (s * 17) % S, o = ((p[1] + j) * W + p[0] + i) * 4;
    const l = 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2];
    if (l > p[2] + 25) roofs.push([d[o], d[o + 1], d[o + 2]]); else if (l < p[2] - 8) ground.push([d[o], d[o + 1], d[o + 2]]);
  }
  let mr = 0, mg = 0, mb = 0;
  for (const p of patches) { const o = ((p[1] + 12) * W + p[0] + 12) * 4; mr += d[o]; mg += d[o + 1]; mb += d[o + 2]; }
  const k = patches.length;
  return {
    name: place.name, canvas, patches, S,
    mpp: 156543.03 / 2 ** Z * Math.cos(place.lat * Math.PI / 180),    // metres per donor pixel
    roofs: roofs.length > 8 ? roofs : null, ground: ground.length > 8 ? ground : null,
    mean: [mr / k, mg / k, mb / k],
  };
}
