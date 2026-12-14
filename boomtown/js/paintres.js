// God-mode resources: paint oil, gas, ores or fertile farmland anywhere on Earth.
// Paint lives on a world grid of 0.02° cells (about 2 km). Each connected patch of a mineral
// becomes a deposit that mines and processing plants treat exactly like a real one; painted
// farmland adds to the farming hinterland of any city within 60 km.
import { haversine } from './util.js';

export const RES_TYPES = [
  { id: 1, key: 'oil', name: 'Oil', commodity: 'oil', col: '#3a2a1c', icon: '🛢' },
  { id: 2, key: 'gas', name: 'Natural gas', commodity: 'gas', col: '#4d8fd1', icon: '🔥' },
  { id: 3, key: 'iron', name: 'Iron ore', commodity: 'iron ore', col: '#b5482a', icon: '⛏' },
  { id: 4, key: 'gold', name: 'Gold', commodity: 'gold', col: '#e8b923', icon: '🪙' },
  { id: 5, key: 'coal', name: 'Coal', commodity: 'coal', col: '#1c1c1c', icon: '⚫' },
  { id: 6, key: 'lithium', name: 'Lithium', commodity: 'lithium', col: '#b48ae0', icon: '🔋' },
  { id: 7, key: 'farm', name: 'Fertile farmland', farm: true, col: '#5fbf3c', icon: '🌾' },
];
export const RES_BY_ID = Object.fromEntries(RES_TYPES.map(t => [t.id, t]));
export const ERASE = 0;

const DEG = 0.02;
const OFF = 20000;                 // keeps keys positive: key = (iy + OFF) * 2·OFF + (ix + OFF)
const key = (ix, iy) => (iy + OFF) * (2 * OFF) + (ix + OFF);
const unkey = k => [(k % (2 * OFF)) - OFF, Math.floor(k / (2 * OFF)) - OFF];
const cellLon = ix => (ix + 0.5) * DEG, cellLat = iy => (iy + 0.5) * DEG;

export const paint = new Map();    // key → type id
export let version = 0;
let namer = null;                  // (lon, lat) → nearby town name, set by the app
export function setNamer(fn) { namer = fn; cache = null; }

// paint (or erase) a disc of rKm around a point; returns how many cells changed
export function paintDisc(lon, lat, rKm, type) {
  const ry = rKm / 111, rx = ry / Math.max(0.15, Math.cos(lat * Math.PI / 180));
  const x0 = Math.floor((lon - rx) / DEG), x1 = Math.floor((lon + rx) / DEG);
  const y0 = Math.floor((lat - ry) / DEG), y1 = Math.floor((lat + ry) / DEG);
  let n = 0;
  for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
    const dx = (cellLon(ix) - lon) / rx, dy = (cellLat(iy) - lat) / ry;
    if (dx * dx + dy * dy > 1) continue;
    const k = key(ix, iy);
    if (type === ERASE) { if (paint.delete(k)) n++; }
    else if (paint.get(k) !== type) { paint.set(k, type); n++; }
  }
  if (n) { version++; cache = null; }
  return n;
}
export function clearAll() { if (paint.size) { paint.clear(); version++; cache = null; } }

// ---- deposits: connected patches of each mineral
let cache = null;
const SIZE_NAMES = ['', 'small', 'large', 'giant'];
export function deposits() {
  if (cache) return cache;
  const seen = new Set(), out = [];
  for (const [k, t] of paint) {
    if (seen.has(k) || RES_BY_ID[t].farm) continue;
    const stack = [k], cells = [];
    seen.add(k);
    while (stack.length) {
      const q = stack.pop(); cells.push(q);
      const [ix, iy] = unkey(q);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nk = key(ix + dx, iy + dy);
        if (!seen.has(nk) && paint.get(nk) === t) { seen.add(nk); stack.push(nk); }
      }
    }
    let sx = 0, sy = 0, best = null, bd = Infinity;
    for (const q of cells) { const [ix, iy] = unkey(q); sx += cellLon(ix); sy += cellLat(iy); }
    const clon = sx / cells.length, clat = sy / cells.length;
    // the deposit's heart is its cell nearest the middle (a crescent's centroid can sit outside it)
    for (const q of cells) { const [ix, iy] = unkey(q), d = (cellLon(ix) - clon) ** 2 + (cellLat(iy) - clat) ** 2; if (d < bd) { bd = d; best = [cellLon(ix), cellLat(iy)]; } }
    const size = cells.length < 25 ? 1 : cells.length < 90 ? 2 : 3;
    const T = RES_BY_ID[t];
    out.push({ type: t, commodity: T.commodity, lon: best[0], lat: best[1], size, cells: cells.length, keyId: Math.min(...cells) });
  }
  // stable, readable names: "Oil field near Kufra"
  out.sort((a, b) => a.keyId - b.keyId);
  const used = new Map();
  for (const d of out) {
    const T = RES_BY_ID[d.type];
    const kind = d.type === 1 ? 'oil field' : d.type === 2 ? 'gas field' : d.type === 5 ? 'coalfield' : `${T.name.toLowerCase()} deposit`;
    const near = namer?.(d.lon, d.lat);
    // no size in the name: painting more onto a deposit you already mine mustn't rename it
    let name = `${kind[0].toUpperCase() + kind.slice(1)}${near ? ' near ' + near : ''}`;
    d.sizeName = SIZE_NAMES[d.size];
    const n = (used.get(name) || 0) + 1; used.set(name, n);
    if (n > 1) name += ` (${n})`;
    d.name = name + ' ✦';
  }
  cache = out;
  return out;
}
// in the same row format as the real mineral list: [name, lon, lat, commodity, size]
export function depositRows() { return deposits().map(d => [d.name, d.lon, d.lat, d.commodity, d.size]); }

// painted farmland within km of a point, in painted cells (one cell ≈ 4–5 km²)
export function fertileCells(lon, lat, km = 60) {
  if (!paint.size) return 0;
  const ry = km / 111, rx = ry / Math.max(0.15, Math.cos(lat * Math.PI / 180));
  const x0 = Math.floor((lon - rx) / DEG), x1 = Math.floor((lon + rx) / DEG), y0 = Math.floor((lat - ry) / DEG), y1 = Math.floor((lat + ry) / DEG);
  let n = 0;
  if ((x1 - x0 + 1) * (y1 - y0 + 1) > paint.size * 2) {
    for (const [k, t] of paint) { if (t !== 7) continue; const [ix, iy] = unkey(k); if (haversine(lon, lat, cellLon(ix), cellLat(iy)) <= km) n++; }
  } else {
    for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) if (paint.get(key(ix, iy)) === 7 && haversine(lon, lat, cellLon(ix), cellLat(iy)) <= km) n++;
  }
  return n;
}
// extra farming index from painted farmland (on top of the climate's own 0–1)
export const fertileBonus = (lon, lat) => Math.min(1.5, fertileCells(lon, lat) / 250);

// ---- map drawing: one square per cell
export function paintGeo() {
  const f = [];
  for (const [k, t] of paint) {
    const [ix, iy] = unkey(k), a = ix * DEG, b = iy * DEG;
    f.push({ type: 'Feature', properties: { t, c: RES_BY_ID[t].col }, geometry: { type: 'Polygon', coordinates: [[[a, b], [a + DEG, b], [a + DEG, b + DEG], [a, b + DEG], [a, b]]] } });
  }
  return { type: 'FeatureCollection', features: f };
}

// ---- save: per type, sorted keys as deltas (compact for big painted areas)
export function toSave() {
  const by = {};
  for (const [k, t] of paint) (by[t] ||= []).push(k);
  const out = {};
  for (const t in by) { const ks = by[t].sort((a, b) => a - b); let p = 0; out[t] = ks.map(k => { const d = k - p; p = k; return d.toString(36); }).join(','); }
  return out;
}
export function fromSave(d) {
  paint.clear(); cache = null; version++;
  if (!d) return;
  for (const t in d) { let p = 0; for (const s of d[t].split(',')) { if (!s) continue; p += parseInt(s, 36); paint.set(p, +t); } }
}
