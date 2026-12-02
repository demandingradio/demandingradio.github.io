// World geometry: the app draws the map; the DM only names and describes it.
import { TONE_TERRAIN, DEFAULT_TERRAIN } from './rules.js';
import { die, shuffle } from './dice.js';

export const MAP_W = 1000;
export const MAP_H = 1400;

function clip(poly, a, b) {
  // Keep the half-plane of points closer to a than to b.
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const nx = b[0] - a[0], ny = b[1] - a[1];
  const side = (p) => (p[0] - mx) * nx + (p[1] - my) * ny; // <= 0 is a's side
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const sp = side(p), sq = side(q);
    if (sp <= 0) out.push(p);
    if ((sp <= 0) !== (sq <= 0)) {
      const t = sp / (sp - sq);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return out;
}

export function centroid(poly) {
  let x = 0, y = 0, a = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length];
    const f = x0 * y1 - x1 * y0; a += f; x += (x0 + x1) * f; y += (y0 + y1) * f;
  }
  a *= 0.5;
  return Math.abs(a) < 1e-6 ? poly[0] : [x / (6 * a), y / (6 * a)];
}

export function pointIn(poly, [x, y]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function makeWorld(toneName) {
  const cols = 3, rows = 3;
  const seeds = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cw = MAP_W / cols, ch = MAP_H / rows;
    seeds.push([cw * c + cw * (0.25 + (die(50) / 100)), ch * r + ch * (0.25 + (die(50) / 100))]);
  }
  const box = [[0, 0], [MAP_W, 0], [MAP_W, MAP_H], [0, MAP_H]];
  const pool = (TONE_TERRAIN[toneName] || DEFAULT_TERRAIN).slice();
  while (pool.length < seeds.length) pool.push(...shuffle(DEFAULT_TERRAIN));
  const terrains = shuffle(pool).slice(0, seeds.length);
  if (!terrains.some((t) => t === 'city' || t === 'farmland')) terrains[die(terrains.length) - 1] = 'farmland';

  const regions = seeds.map((s, i) => {
    let poly = box;
    seeds.forEach((o, j) => { if (i !== j) poly = clip(poly, s, o); });
    poly = poly.map(([x, y]) => [Math.round(x), Math.round(y)]);
    const [cx, cy] = centroid(poly);
    return { id: 'r' + (i + 1), terrain: terrains[i], poly, cx: Math.round(cx), cy: Math.round(cy), name: '', blurb: '', known: false, visited: false, locations: [] };
  });
  // Adjacency: two cells are neighbours if they share at least two (near-)equal vertices.
  const near = (p, q) => Math.abs(p[0] - q[0]) < 3 && Math.abs(p[1] - q[1]) < 3;
  regions.forEach((r) => {
    r.adj = regions.filter((o) => o !== r && r.poly.filter((p) => o.poly.some((q) => near(p, q))).length >= 2).map((o) => o.id);
  });
  // Start somewhere civilised and fairly central.
  const civil = regions.filter((r) => ['city', 'farmland'].includes(r.terrain));
  const start = (civil.length ? civil : regions).sort((a, b) => dist(a, { cx: MAP_W / 2, cy: MAP_H / 2 }) - dist(b, { cx: MAP_W / 2, cy: MAP_H / 2 }))[0];
  return { regions, startId: start.id };
}
const dist = (a, b) => Math.hypot(a.cx - b.cx, a.cy - b.cy);

// Place a new location inside a region, away from existing ones.
export function placeLocation(region) {
  const xs = region.poly.map((p) => p[0]), ys = region.poly.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  let best = null, bestD = -1;
  for (let i = 0; i < 60; i++) {
    let p = [minX + Math.random() * (maxX - minX), minY + Math.random() * (maxY - minY)];
    // pull toward the middle so labels stay inside
    p = [p[0] * 0.7 + region.cx * 0.3, p[1] * 0.7 + region.cy * 0.3];
    if (!pointIn(region.poly, p)) continue;
    const d = region.locations.length ? Math.min(...region.locations.map((l) => Math.hypot(l.x - p[0], l.y - p[1]))) : 999;
    if (d > bestD) { bestD = d; best = p; }
  }
  best = best || [region.cx, region.cy];
  return { x: Math.round(best[0]), y: Math.round(best[1]) };
}
