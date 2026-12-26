// World geography: the WorldClim/Natural Earth grid (data/grid.png, the whole globe at 1/6°), coastline,
// rivers, mineral provinces and tourism draws. Everything here is real data, sampled on demand.
import { COAST } from '../data/coast.js';
import { RIVERS } from '../data/rivers.js';
import { BORDERS } from '../data/borders.js';
import { MINERALS, DRAWS } from '../data/resources.js';
import { depositRows } from './paintres.js';
import { MINERALS_WORLD, DRAWS_WORLD } from '../data/resources_world.js';
import { clamp, haversine, pointSegKm } from './util.js';

export const GRID = { lon0: -180, lat0: 90, res: 1 / 6, cols: 2160, rows: 1080 };
let px = null; // Uint8ClampedArray RGBA of the stacked bands

export async function loadGrid() {
  const img = new Image();
  img.src = 'data/grid.png';
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  px = g.getImageData(0, 0, c.width, c.height).data;
}

function raw(band, ch, r, c) { return px[((band * GRID.rows + r) * GRID.cols + c) * 4 + ch]; }
const wrapCol = c => ((c % GRID.cols) + GRID.cols) % GRID.cols;

// decoded values at a grid cell (encodings: tools/build_world.py)
function cellVals(r, c) {
  const coast = raw(1, 0, r, c);
  if (!coast) return null;
  return {
    rain: raw(0, 0, r, c) * 16,
    tmax: raw(0, 1, r, c) / 4 - 20,
    tmin: raw(0, 2, r, c) / 2.5 - 60,
    coastKm: coast * 4,
    elev: raw(1, 1, r, c) * 25,
    srad: raw(1, 2, r, c) * 100,
    seas: raw(2, 0, r, c),
    tmean: raw(2, 1, r, c) / 4 - 30,
    riverKm: raw(2, 2, r, c) * 2,
  };
}

// bilinear sample of the climate grid; returns null over the sea
export function climateAt(lon, lat) {
  if (!px) return null;
  const fx = (lon - GRID.lon0) / GRID.res - 0.5, fy = (GRID.lat0 - lat) / GRID.res - 0.5;
  const c0 = Math.floor(fx), r0 = Math.floor(fy);
  const out = {}; let wsum = 0;
  for (let dr = 0; dr <= 1; dr++) for (let dc = 0; dc <= 1; dc++) {
    const r = r0 + dr, c = wrapCol(c0 + dc);
    if (r < 0 || r >= GRID.rows) continue;
    const v = cellVals(r, c);
    if (!v) continue;
    const w = (dr ? fy - r0 : 1 - (fy - r0)) * (dc ? fx - c0 : 1 - (fx - c0)) + 1e-6;
    for (const k in v) out[k] = (out[k] || 0) + v[k] * w;
    wsum += w;
  }
  if (!wsum) return null;
  for (const k in out) out[k] /= wsum;
  return out;
}

export function landAt(lon, lat) {
  const r = Math.floor((GRID.lat0 - lat) / GRID.res), c = wrapCol(Math.floor((lon - GRID.lon0) / GRID.res));
  if (r < 0 || r >= GRID.rows || !px) return false;
  return raw(1, 0, r, c) > 0;
}

// every land cell, for the world overlays
export function forEachCell(fn) {
  for (let r = 0; r < GRID.rows; r++) for (let c = 0; c < GRID.cols; c++) {
    const v = cellVals(r, c);
    if (v) fn(r, c, v, GRID.lon0 + (c + 0.5) * GRID.res, GRID.lat0 - (r + 0.5) * GRID.res);
  }
}

// ---- line sets (coast, rivers) with a 1° bucket index, so nearest-point queries stay fast worldwide
function indexLines(lines, getPts) {
  const buckets = new Map();
  lines.forEach((l, li) => {
    const p = getPts(l);
    for (let i = 0; i + 3 < p.length; i += 2) {
      const x0 = Math.floor(Math.min(p[i], p[i + 2])), x1 = Math.floor(Math.max(p[i], p[i + 2]));
      const y0 = Math.floor(Math.min(p[i + 1], p[i + 3])), y1 = Math.floor(Math.max(p[i + 1], p[i + 3]));
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
        const k = x * 1000 + y;
        let b = buckets.get(k);
        if (!b) buckets.set(k, b = []);
        b.push(li, i);
      }
    }
  });
  return { lines, getPts, buckets };
}
// nearest point on an indexed line set, searching outward ring by ring up to maxKm
function nearestIndexed(ix, lon, lat, maxKm = 2000, filter = null) {
  let best = { d: Infinity, line: null, lon: 0, lat: 0 };
  const kmPerDeg = 111 * Math.max(0.15, Math.cos(lat * Math.PI / 180));
  const cx = Math.floor(lon), cy = Math.floor(lat);
  const maxR = Math.ceil(maxKm / 111 / Math.max(0.15, Math.cos(lat * Math.PI / 180))) + 1;
  const seen = new Set();
  for (let r = 0; r <= maxR; r++) {
    // once a hit is closer than anything this ring could hold, stop
    if (best.d < (r - 1) * Math.min(kmPerDeg, 111)) break;
    for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y += (x === cx - r || x === cx + r || r === 0) ? 1 : 2 * r) {
      const xx = ((x + 180) % 360 + 360) % 360 - 180;
      const b = ix.buckets.get(xx * 1000 + y);
      if (!b) continue;
      for (let n = 0; n < b.length; n += 2) {
        const li = b[n], i = b[n + 1], key = li * 1e6 + i;
        if (seen.has(key)) continue;
        seen.add(key);
        const l = ix.lines[li];
        if (filter && !filter(l)) continue;
        const p = ix.getPts(l);
        const s = pointSegKm(lon, lat, p[i], p[i + 1], p[i + 2], p[i + 3]);
        if (s.d < best.d) best = { d: s.d, line: l, lon: p[i] + (p[i + 2] - p[i]) * s.t, lat: p[i + 1] + (p[i + 3] - p[i + 1]) * s.t };
      }
    }
  }
  return best.d <= maxKm ? best : { d: Infinity, line: null, lon: 0, lat: 0 };
}

let coastIx = null, riverIx = null;
export function coastDist(lon, lat) {
  coastIx ??= indexLines(COAST, l => l);
  return nearestIndexed(coastIx, lon, lat, 3000);
}

export function nearestRiver(lon, lat, { perennialOnly = false, cutoffKm = 600 } = {}) {
  riverIx ??= indexLines(RIVERS, r => r[3]);
  const n = nearestIndexed(riverIx, lon, lat, cutoffKm, perennialOnly ? r => r[2] : null);
  if (!n.line) return null;
  const [name, rank, perennial] = n.line;
  return { d: n.d, name: name ? name + (/(River|Creek)$/.test(name) ? '' : ' River') : 'an unnamed river', rank, perennial: !!perennial, lon: n.lon, lat: n.lat };
}

const ALL_MINERALS = MINERALS.concat(MINERALS_WORLD), ALL_DRAWS = DRAWS.concat(DRAWS_WORLD);
export { ALL_MINERALS, ALL_DRAWS };
// real deposits plus any the player has painted (js/paintres.js)
export function nearbyMinerals(lon, lat, km = 300) {
  return ALL_MINERALS.concat(depositRows()).map(m => ({ name: m[0], lon: m[1], lat: m[2], commodity: m[3], size: m[4], d: haversine(lon, lat, m[1], m[2]) }))
    .filter(m => m.d <= km).sort((a, b) => a.d - b.d);
}
export function nearbyDraws(lon, lat, km = 500) {
  return ALL_DRAWS.map(m => ({ name: m[0], lon: m[1], lat: m[2], strength: m[3], d: haversine(lon, lat, m[1], m[2]) }))
    .filter(m => m.d <= km).sort((a, b) => a.d - b.d);
}

// ---- which country is a point in? (Natural Earth 1:50m borders)
function inRing(r, x, y) {
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) inside = !inside;
  }
  return inside;
}
export function countryAt(lon, lat) {
  for (const [a3, name, rings] of BORDERS) {
    let inside = false;
    for (const r of rings) if (inRing(r, lon, lat)) inside = !inside;
    if (inside) return { a3, name };
  }
  return null;
}

// ---- derived indices used by both the site report and the sim (0..1 unless noted)

// how pleasant the climate is to live in: summer heat, winter cold, tropical humidity
export function climateComfort(cl) {
  let s = 1;
  s -= clamp((cl.tmax - 29) / 13, 0, 1) * 0.7;           // hot summers (Alice 36 → -0.38)
  s -= clamp((3 - cl.tmin) / 8, 0, 1) * 0.25;            // frosty winters
  s -= clamp((-8 - cl.tmin) / 25, 0, 1) * 0.35;          // bitter winters (Moscow −12 → −0.06, Yakutsk −43 → −0.35)
  s -= clamp((18 - cl.tmax) / 10, 0, 1) * 0.25;          // no real summer (subarctic, high Andes)
  const tropical = clamp((cl.tmin - 12) / 8, 0, 1) * clamp((cl.rain - 800) / 800, 0, 1);
  s -= tropical * 0.2;                                   // humid wet-season tropics
  s -= clamp((cl.rain - 2500) / 1500, 0, 1) * 0.1;
  s -= clamp((cl.elev - 3000) / 1500, 0, 1) * 0.25;      // thin air
  return clamp(s, 0, 1);
}

// annual litres-per-person multiplier: dry, hot places use more water on gardens and cooling
export function waterUseFactor(cl) {
  return 1 + clamp((600 - cl.rain) / 400, 0, 1) * 0.35 + clamp((cl.tmax - 30) / 10, 0, 1) * 0.2;
}

// farming hinterland potential: needs rain, a growing season, and not too much heat
export function agriIndex(cl) {
  if (!cl) return 0;
  const wet = clamp((cl.rain - 300) / 400, 0, 1) * (cl.rain > 1800 ? 0.75 : 1);
  const season = clamp((cl.tmax - 12) / 8, 0, 1);       // short, cool summers grow little
  return wet * season * (cl.tmax > 38 ? 0.6 : 1) * (cl.elev > 3500 ? 0.5 : 1);
}

// NATURAL city potential for the world overlay: only geography (water, climate, coast, rivers, altitude),
// never existing people, so you can compare it with where the real cities actually are
export function suitability(v) {
  const water = clamp((v.rain - 250) / 650, 0, 1) * 0.7 + (v.riverKm < 30 ? 0.22 : 0) + (v.coastKm < 15 ? 0.12 : 0);
  const comfort = climateComfort(v);
  const coast = v.coastKm < 10 ? 1 : v.coastKm < 60 ? 0.5 : 0;
  const lowland = 1 - clamp((v.elev - 1500) / 2500, 0, 1);
  return clamp(water * 0.42 + comfort * 0.3 + coast * 0.16 + lowland * 0.12, 0, 1);
}

// solar capacity factor (utility PV with tracking): ~0.12 cloudy high latitudes → ~0.29 desert
export function solarCF(cl) { return clamp(0.17 + 0.12 * (cl.srad - 14000) / 9000, 0.1, 0.30); }

// rough wind capacity factor: best in the westerly belts (40–60° N/S) and on coasts
export function windCF(lat, coastKm) {
  const belt = clamp(1 - Math.abs(Math.abs(lat) - 45) / 15, 0, 1);
  return 0.22 + 0.14 * belt * (coastKm < 60 ? 1 : 0.6);
}
