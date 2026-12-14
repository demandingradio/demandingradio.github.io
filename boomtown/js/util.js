// Small shared helpers: maths, geography, formatting, seeded randomness.

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const R_EARTH = 6371;
export function haversine(lon1, lat1, lon2, lat2) {
  const r = Math.PI / 180;
  const dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R_EARTH * Math.asin(Math.sqrt(a));
}

// km from point to segment in a local flat frame (fine for < ~500 km legs)
export function pointSegKm(lon, lat, ax, ay, bx, by) {
  const kx = 111.32 * Math.cos(lat * Math.PI / 180), ky = 110.57;
  const px = (lon - ax) * kx, py = (lat - ay) * ky;
  const vx = (bx - ax) * kx, vy = (by - ay) * ky;
  const l2 = vx * vx + vy * vy;
  const t = l2 ? clamp((px * vx + py * vy) / l2, 0, 1) : 0;
  const dx = px - vx * t, dy = py - vy * t;
  return { d: Math.sqrt(dx * dx + dy * dy), t };
}

// nearest distance from a point to a set of flat [lon,lat,lon,lat,...] polylines
export function nearestOnLines(lon, lat, lines, getPts = l => l, cutoffKm = Infinity) {
  let best = Infinity, bestLine = null, bx = 0, by = 0;
  const degCut = cutoffKm / 80;
  for (const l of lines) {
    const p = getPts(l);
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i], ay = p[i + 1], cx = p[i + 2], cy = p[i + 3];
      if (cutoffKm < Infinity && (Math.min(ax, cx) - degCut > lon || Math.max(ax, cx) + degCut < lon ||
        Math.min(ay, cy) - degCut > lat || Math.max(ay, cy) + degCut < lat)) continue;
      const r = pointSegKm(lon, lat, ax, ay, cx, cy);
      if (r.d < best) { best = r.d; bestLine = l; bx = ax + (cx - ax) * r.t; by = ay + (cy - ay) * r.t; }
    }
  }
  return { d: best, line: bestLine, lon: bx, lat: by };
}

// 16-point compass bearing name from a to b
export function bearingName(lon1, lat1, lon2, lat2) {
  const r = Math.PI / 180;
  const y = Math.sin((lon2 - lon1) * r) * Math.cos(lat2 * r);
  const x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lon2 - lon1) * r);
  const b = (Math.atan2(y, x) / r + 360) % 360;
  return ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][Math.round(b / 22.5) % 16];
}

// Web Mercator tile coordinates at zoom z (used by the terrain and real-map tile readers)
export const lon2tileX = (lon, z) => (lon + 180) / 360 * (1 << z);
export const lat2tileY = (lat, z) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * (1 << z); };
export const tileX2lon = (x, z) => x / (1 << z) * 360 - 180;
export const tileY2lat = (y, z) => { const n = Math.PI - 2 * Math.PI * y / (1 << z); return 180 / Math.PI * Math.atan(Math.sinh(n)); };

// GeoJSON feature builders
export const ptFeat = (lon, lat, props = {}) => ({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: [lon, lat] } });
export const lineFeat = (coords, props = {}) => ({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: coords } });
export const polyFeat = (ring, props = {}) => ({ type: 'Feature', properties: props, geometry: { type: 'Polygon', coordinates: [ring] } });

export function fmtPop(n) {
  n = Math.round(n);
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M';
  if (n >= 1e4) return Math.round(n / 1e3) + 'k';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}
export const fmtInt = n => Math.round(n).toLocaleString('en-AU');
export function fmtMoney(m) { // m in $ millions
  if (!isFinite(m)) return '∞';
  const s = m < 0 ? '-' : ''; m = Math.abs(m);
  if (m >= 1000) return s + '$' + (m / 1000).toFixed(m >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'B';
  if (m >= 1) return s + '$' + Math.round(m) + 'M';
  return s + '$' + Math.round(m * 1000) + 'k';
}
export const fmtKm = d => d < 10 ? d.toFixed(1) + ' km' : fmtInt(d) + ' km';
export function fmtHours(h) {
  if (!isFinite(h)) return 'no link';
  if (h < 1) return Math.round(h * 60) + ' min';
  if (h < 10) return h.toFixed(1).replace(/\.0$/, '') + ' h';
  return Math.round(h) + ' h';
}
export const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
export const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

// deterministic hash → [0,1)
export function hash2(a, b, s = 0) {
  let h = (a * 374761393 + b * 668265263 + s * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
// smooth value noise in [0,1): coherent blobs about 1 unit across
export function vnoise(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// two octaves, roughly mean 0.5
export const fnoise = (x, y, s = 0) => vnoise(x, y, s) * 0.65 + vnoise(x * 2.7, y * 2.7, s + 17) * 0.35;

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
  return e;
}
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Uint8Array <-> base64 for saves
export function b64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
export function unb64(s, Type = Uint8Array) {
  const bin = atob(s), u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return Type === Uint8Array ? u8 : new Type(u8.buffer);
}
