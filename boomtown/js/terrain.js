// Real elevation from the free AWS Terrain Tiles (Terrarium encoding, ~65 m pixels at z11).
// Used to decide which city cells are sea, flat land or too-steep hills.

import { lon2tileX, lat2tileY } from './util.js';

export const DEM_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const Z = 11, TS = 256;
const cache = new Map();

const lon2x = lon => lon2tileX(lon, Z), lat2y = lat => lat2tileY(lat, Z);

function loadTile(x, y) {
  const key = x + '/' + y;
  if (cache.has(key)) return cache.get(key);
  const p = new Promise(res => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = TS;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, TS, TS).data, e = new Float32Array(TS * TS);
      for (let i = 0; i < TS * TS; i++) e[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
      res(e);
    };
    img.onerror = () => res(null);
    img.src = DEM_URL.replace('{z}', Z).replace('{x}', x).replace('{y}', y);
  });
  cache.set(key, p);
  return p;
}

// Fetch all tiles covering a bbox; returns a sampler elev(lon,lat) (NaN where a tile failed)
export async function loadDEM(w, s, e, n) {
  const x0 = Math.floor(lon2x(w)), x1 = Math.floor(lon2x(e)), y0 = Math.floor(lat2y(n)), y1 = Math.floor(lat2y(s));
  const tiles = new Map();
  const jobs = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) jobs.push(loadTile(x, y).then(t => tiles.set(x + '/' + y, t)));
  await Promise.all(jobs);
  return (lon, lat) => {
    const fx = lon2x(lon), fy = lat2y(lat);
    const tx = Math.floor(fx), ty = Math.floor(fy);
    const t = tiles.get(tx + '/' + ty);
    if (!t) return NaN;
    const px = Math.min(TS - 1, Math.floor((fx - tx) * TS)), py = Math.min(TS - 1, Math.floor((fy - ty) * TS));
    return t[py * TS + px];
  };
}

// single-point lookup (site report)
export async function elevAt(lon, lat) {
  const f = await loadDEM(lon, lat, lon, lat);
  return f(lon, lat);
}
