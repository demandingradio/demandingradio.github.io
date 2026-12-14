// Organic streets and buildings for a player city.
// The simulation thinks in 250 m cells; this file draws them the way real Australian suburbs look:
// an irregular web of main roads every ~1.5 km, and inside each "superblock" its own street pattern
// (curving estates with cul-de-sacs, gently warped grids, or contour-hugging streets on hills).
// Streets only appear over developed land and never over water, so the city spreads street by street.
// Coordinates here are local metres from the grid centre: x east, y north.
import { N, CELL, Z } from './city.js';
import { hash2, mulberry, polyFeat, lineFeat } from './util.js';

const SB = 6;                 // superblock size in cells (1.5 km)
const SBM = SB * CELL;
const STEP = 20;              // sampling distance along streets (m)

// ---------------- network generation
// cache: Map(superblock key -> { sig, lines }) kept by the caller; only neighbourhoods whose cells
// changed get regenerated, so big cities stay cheap.
export function buildStreets(g, cache = new Map()) {
  const seed = g.seedNoise;
  const dev = k => g.developed(k);
  const devXY = (x, y) => { const k = g.cellAtXY(x, y); return k >= 0 && dev(k) && !g.waterAt(x, y); };
  const devNear = (x, y) => {
    if (g.waterAt(x, y)) return false;
    const k = g.cellAtXY(x, y);
    if (k < 0) return false;
    if (dev(k)) return true;
    const i = k % N, j = (k / N) | 0;
    return (i > 0 && dev(k - 1)) || (i < N - 1 && dev(k + 1)) || (j > 0 && dev(k - N)) || (j < N - 1 && dev(k + N));
  };
  const corner = (a, b) => [
    (a * SB - N / 2) * CELL + (hash2(a, b, seed + 101) - 0.5) * 0.55 * SBM,
    (N / 2 - b * SB) * CELL + (hash2(a, b, seed + 202) - 0.5) * 0.55 * SBM,
  ];
  // superblocks that hold development (plus neighbours: jittered borders wander)
  const used = new Set();
  const nb = Math.ceil(N / SB) + 1;
  g.forSpan(0, k => {
    if (!dev(k)) return;
    const a = Math.floor((k % N) / SB), b = Math.floor(((k / N) | 0) / SB);
    for (let db = -1; db <= 1; db++) for (let da = -1; da <= 1; da++) {
      const A = a + da, B = b + db;
      if (A >= 0 && B >= 0 && A < nb && B < nb) used.add(B * nb + A);
    }
  });
  const lines = [];
  for (const key of used) {
    const a = key % nb, b = Math.floor(key / nb);
    // signature of everything this superblock's streets depend on
    let sig = 0;
    for (let j = b * SB - 3; j < (b + 1) * SB + 3; j++) for (let i = a * SB - 3; i < (a + 1) * SB + 3; i++) {
      if (i < 0 || j < 0 || i >= N || j >= N) continue;
      const k = j * N + i;
      if (dev(k)) sig = (sig * 31 + k * 7 + g.zone[k] * 3 + g.level[k]) | 0;
    }
    const hit = cache.get(key);
    if (hit && hit.sig === sig) { for (const l of hit.lines) lines.push(l); continue; }
    const mine = [];
    const quad = [corner(a, b), corner(a + 1, b), corner(a + 1, b + 1), corner(a, b + 1)];
    // each superblock owns its top and left main roads, so every edge is drawn exactly once
    for (const [p, q] of [[0, 1], [0, 3]]) {
      const path = bezier(quad[p], quad[q], hash2(a * 7 + p, b * 13 + q, seed + 5) - 0.5);
      for (const run of clip(path, devNear)) mine.push({ k: 'art', pts: run });
    }
    const style = pickStyle(g, a, b, dev);
    if (style) {
      const inside = (x, y) => inQuad(quad, x, y) && devXY(x, y);
      const rng = mulberry((a * 73856093) ^ (b * 19349663) ^ seed);
      const raw = style.kind === 'loop' ? loopStreets(quad, rng) : gridStreets(quad, rng, style);
      for (const st of raw) for (const run of clip(st.pts, inside)) if (run.length >= 4) mine.push({ k: st.k, pts: run });
    }
    for (const l of mine) bbox(l);
    cache.set(key, { sig, lines: mine });
    for (const l of mine) lines.push(l);
  }
  for (const k of cache.keys()) if (!used.has(k)) cache.delete(k);
  return { lines };
}

// what kind of neighbourhood is this superblock?
function pickStyle(g, a, b, dev) {
  let n = 0, com = 0, ind = 0, lvl = 0, lo = Infinity, hi = -Infinity, gx = 0, gy = 0;
  for (let j = b * SB - 1; j < (b + 1) * SB + 1; j++) for (let i = a * SB - 1; i < (a + 1) * SB + 1; i++) {
    if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1) continue;
    const k = j * N + i;
    if (!dev(k)) continue;
    n++; lvl += g.level[k];
    if (g.zone[k] === Z.COM) com++; else if (g.zone[k] === Z.IND) ind++;
    const e = g.elev[k];
    if (e < lo) lo = e; if (e > hi) hi = e;
    gx += g.elev[k + 1] - g.elev[k - 1]; gy += g.elev[k - N] - g.elev[k + N]; // y points north
  }
  if (!n) return null;
  lvl /= n;
  const r = hash2(a, b, 909);
  if (ind > n * 0.5) return { kind: 'grid', su: 170, sv: 240, warp: 0, rot: 0.1 };
  if (com > n * 0.4 || lvl >= 3.6) return { kind: 'grid', su: 85, sv: 125, warp: 0, rot: 0.08 };
  if (hi - lo > 45) return { kind: 'grid', contour: Math.atan2(gy, gx) + Math.PI / 2, su: 95, sv: 320, warp: 28, rot: 0 };
  if (r < 0.62) return { kind: 'loop' };
  return { kind: 'grid', su: 84, sv: 200, warp: 10, rot: 0.35 };
}

// modern estate: a rounded loop road, curving streets off it that either join another street
// (T-junction) or end in a cul-de-sac, plus crescents in the deep middle
function loopStreets(quad, rng) {
  const C = centroid(quad), out = [];
  const occ = new Occupancy(26);
  const ring = (shrink, k) => {
    let r = quad.map(p => [C[0] + (p[0] - C[0]) * shrink, C[1] + (p[1] - C[1]) * shrink]);
    for (let it = 0; it < 3; it++) r = chaikin(r);
    r.push(r[0]);
    const pts = wobble(densify(r), 12 + rng() * 10, 300 + rng() * 300, rng() * 6.28);
    out.push({ k, pts }); occ.addPath(pts);
    return pts;
  };
  const loop = ring(0.6 + rng() * 0.08, 'col');
  if (rng() < 0.7) ring(0.26 + rng() * 0.08, 'loc');
  const add = p => { if (p.length >= 6) { out.push({ k: 'loc', pts: p }); occ.addPath(p); return true; } return false; };
  // streets off the loop roughly every 80 m, inward and (sometimes) out to the main road
  let acc = 0;
  for (let i = 2; i + 2 < loop.length; i += 2) {
    acc += Math.hypot(loop[i] - loop[i - 2], loop[i + 1] - loop[i - 1]);
    if (acc < 68 + rng() * 26) continue;
    acc = 0;
    const px = loop[i], py = loop[i + 1];
    const toC = Math.atan2(C[1] - py, C[0] - px);
    add(walk(px, py, toC + (rng() - 0.5) * 0.9, Math.hypot(C[0] - px, C[1] - py) * (0.4 + rng() * 0.6), (rng() - 0.5) * 0.008, occ, quad, rng));
    if (rng() < 0.4) add(walk(px, py, toC + Math.PI + (rng() - 0.5) * 0.5, 900, (rng() - 0.5) * 0.004, occ, quad, rng, true));
  }
  // side streets and crescents fill what's left
  const firsts = out.filter(st => st.k === 'loc').slice(0, 40);
  for (const st of firsts) {
    const p = st.pts;
    for (let m = 8; m + 4 < p.length; m += 8 + ((rng() * 4) | 0) * 2) {
      const h = Math.atan2(p[m + 1] - p[m - 1], p[m] - p[m - 2]) + (rng() < 0.5 ? 1 : -1) * (Math.PI / 2 + (rng() - 0.5) * 0.5);
      add(walk(p[m], p[m + 1], h, 90 + rng() * 160, (rng() - 0.5) * 0.012, occ, quad, rng));
    }
  }
  return out;
}

// older suburbs, CBDs, industrial estates: a (gently warped) rotated grid; on hills it follows the contours
function gridStreets(quad, rng, st) {
  const C = centroid(quad), out = [];
  const th = st.contour ?? (Math.atan2(quad[1][1] - quad[0][1], quad[1][0] - quad[0][0]) + (rng() - 0.5) * st.rot);
  const ux = Math.cos(th), uy = Math.sin(th), vx = -uy, vy = ux;
  const R = SBM * 0.95;
  const ph = rng() * 6.28, lam = 450 + rng() * 300;
  const fam = (sx, sy, nx, ny, sp, isMain) => {
    const off = rng() * sp;
    for (let o = -R + off; o <= R; o += sp) {
      const pts = [];
      for (let s = -R; s <= R; s += STEP) {
        const w = st.warp * Math.sin(s / lam * 6.283 + ph + o * 0.004);
        pts.push(C[0] + sx * s + nx * (o + w), C[1] + sy * s + ny * (o + w));
      }
      out.push({ k: isMain(o) ? 'col' : 'loc', pts });
    }
  };
  fam(ux, uy, vx, vy, st.su, o => Math.abs(o % (st.su * 4)) < st.su * 0.5);
  fam(vx, vy, ux, uy, st.sv, () => false);
  return out.map(s => ({ k: s.k, pts: s.pts.flat() }));
}

// a street that wanders forward until it meets another street (joining it, or stopping short as a
// cul-de-sac), leaves the superblock, or runs its length
function walk(x, y, h, len, curve, occ, quad, rng, toEdge = false) {
  const pts = [x, y];
  let d = 0;
  while (d < len) {
    h += curve * STEP;
    x += Math.cos(h) * STEP; y += Math.sin(h) * STEP; d += STEP;
    if (!inQuad(quad, x, y)) { if (toEdge) pts.push(x, y); break; }
    if (d > 40) {
      const hit = occ.nearPt(x, y);
      if (hit) { if (rng() < 0.65) pts.push(hit[0], hit[1]); break; }
    }
    pts.push(x, y);
  }
  return pts;
}

// ---------------- geometry helpers
function centroid(q) { return [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4]; }
function inQuad(q, x, y) {
  let inside = false;
  for (let i = 0, j = 3; i < 4; j = i++) {
    const [xi, yi] = q[i], [xj, yj] = q[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function chaikin(ring) {
  const out = [];
  for (let i = 0; i < ring.length; i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[(i + 1) % ring.length];
    out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
  }
  return out;
}
function densify(pts) {
  const out = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / STEP));
    for (let s = 0; s < n; s++) out.push(ax + (bx - ax) * s / n, ay + (by - ay) * s / n);
  }
  const l = pts[pts.length - 1];
  out.push(l[0], l[1]);
  return out;
}
function wobble(p, amp, lam, ph) {
  const out = p.slice();
  let s = 0;
  for (let i = 2; i + 2 < p.length; i += 2) {
    s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    const tx = p[i + 2] - p[i - 2], ty = p[i + 3] - p[i - 1], tl = Math.hypot(tx, ty) || 1;
    const w = amp * Math.sin(s / lam * 6.283 + ph);
    out[i] = p[i] - ty / tl * w; out[i + 1] = p[i + 1] + tx / tl * w;
  }
  return out;
}
function bezier(a, b, bend) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
  const cx = mx - dy * bend * 0.22, cy = my + dx * bend * 0.22;
  const n = Math.max(2, Math.ceil(Math.hypot(dx, dy) / 25));
  const out = [];
  for (let s = 0; s <= n; s++) {
    const t = s / n, u = 1 - t;
    out.push(u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]);
  }
  return out;
}
// split a flat polyline into the runs where keep(x,y) holds
function clip(p, keep) {
  const runs = [];
  let cur = null;
  for (let i = 0; i + 1 < p.length; i += 2) {
    if (keep(p[i], p[i + 1])) { if (!cur) cur = []; cur.push(p[i], p[i + 1]); }
    else if (cur) { if (cur.length >= 4) runs.push(cur); cur = null; }
  }
  if (cur && cur.length >= 4) runs.push(cur);
  return runs;
}

// coarse occupancy grid so new streets stop short of existing ones (T-junctions, cul-de-sacs)
class Occupancy {
  constructor(r) { this.r = r; this.m = new Map(); }
  key(x, y) { return Math.floor(x / this.r) * 100003 + Math.floor(y / this.r); }
  addPath(p) { for (let i = 0; i + 1 < p.length; i += 2) this.m.set(this.key(p[i], p[i + 1]), [p[i], p[i + 1]]); }
  nearPt(x, y) { return this.m.get(this.key(x, y)); }
}

function bbox(l) {
  const p = l.pts;
  let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
  for (let i = 0; i + 1 < p.length; i += 2) {
    const x = p[i], y = p[i + 1];
    if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
  }
  l.bbox = [minx, miny, maxx, maxy];
}

// spatial index of street sample points near the view (for keeping buildings off other streets)
function indexLines(sel) {
  const BK = 40, index = new Map();
  for (const { l, li } of sel) {
    const p = l.pts;
    for (let i = 0; i + 1 < p.length; i += 2) {
      const key = Math.floor(p[i] / BK) * 100003 + Math.floor(p[i + 1] / BK);
      let b = index.get(key);
      if (!b) index.set(key, b = []);
      b.push(li, i);
    }
  }
  return { index, BK };
}

// ---------------- buildings along the streets
// [frontage width, depth, setback, gap, min height, height range]
const SPEC = {
  [Z.RES]: [null, [16, 17, 9, 12, 4, 2], [12, 15, 7, 6, 4, 3], [34, 12, 5, 6, 7, 3], [34, 18, 6, 10, 10, 6], [32, 26, 8, 16, 22, 28], [30, 30, 10, 22, 60, 120]],
  [Z.COM]: [null, [22, 16, 4, 8, 5, 2], [28, 22, 3, 6, 6, 4], [34, 28, 4, 8, 12, 12], [36, 32, 4, 10, 25, 30], [38, 36, 5, 12, 50, 70], [40, 40, 6, 14, 100, 160]],
  [Z.IND]: [null, [40, 30, 12, 20, 7, 3], [60, 40, 12, 18, 8, 4], [80, 55, 14, 20, 10, 6]],
};
const COLORS = {
  [Z.RES]: ['hsl(35,8%,86%)', 'hsl(28,12%,82%)', 'hsl(18,14%,80%)', 'hsl(40,6%,88%)', 'hsl(200,6%,84%)'],
  [Z.COM]: ['hsl(210,12%,80%)', 'hsl(200,10%,74%)', 'hsl(220,8%,84%)', 'hsl(35,8%,82%)'],
  [Z.IND]: ['hsl(30,6%,76%)', 'hsl(200,6%,72%)', 'hsl(40,10%,78%)'],
};
// roofs as seen from orbit: terracotta, dark tile, pale metal (satellite view)
const ROOFS = {
  [Z.RES]: ['#a8674e', '#8f5a48', '#6e6a68', '#9a9690', '#b9b2a6', '#7d4c3e'],
  [Z.COM]: ['#b8bcbf', '#9ea3a7', '#d4d4cf', '#8a8f94'],
  [Z.IND]: ['#d9dcdc', '#c4ccd2', '#a9b4bb', '#9a7c66'],
};

// view: [minx, miny, maxx, maxy] in local metres. Returns GeoJSON features (lon/lat).
export function placeBuildings(g, net, view, max = 24000) {
  const dev = k => k >= 0 && g.developed(k);
  const cx = (view[0] + view[2]) / 2, cy = (view[1] + view[3]) / 2;
  const pad = 120;
  const near = net.lines.map((l, li) => ({ l, li }))
    .filter(({ l }) => l.bbox[2] >= view[0] - pad && l.bbox[0] <= view[2] + pad && l.bbox[3] >= view[1] - pad && l.bbox[1] <= view[3] + pad);
  const { index, BK } = indexLines(near);
  const lines = near
    .filter(({ l }) => l.bbox[2] >= view[0] && l.bbox[0] <= view[2] && l.bbox[3] >= view[1] && l.bbox[1] <= view[3])
    .sort((a, b) => Math.hypot((a.l.bbox[0] + a.l.bbox[2]) / 2 - cx, (a.l.bbox[1] + a.l.bbox[3]) / 2 - cy) - Math.hypot((b.l.bbox[0] + b.l.bbox[2]) / 2 - cx, (b.l.bbox[1] + b.l.bbox[3]) / 2 - cy));
  const placed = new Map(), PB = 30;
  const out = [];
  const nearStreet = (x, y, r, li, idx) => {
    const x0 = Math.floor((x - r) / BK), x1 = Math.floor((x + r) / BK), y0 = Math.floor((y - r) / BK), y1 = Math.floor((y + r) / BK);
    for (let bx = x0; bx <= x1; bx++) for (let by = y0; by <= y1; by++) {
      const b = index.get(bx * 100003 + by);
      if (!b) continue;
      for (let n = 0; n < b.length; n += 2) {
        const L = b[n], I = b[n + 1];
        if (L === li && Math.abs(I - idx) < 8) continue;
        const p = net.lines[L].pts;
        if (Math.hypot(p[I] - x, p[I + 1] - y) < r) return true;
      }
    }
    return false;
  };
  const crowded = (x, y, r) => {
    const bx0 = Math.floor((x - r) / PB), bx1 = Math.floor((x + r) / PB), by0 = Math.floor((y - r) / PB), by1 = Math.floor((y + r) / PB);
    for (let bx = bx0; bx <= bx1; bx++) for (let by = by0; by <= by1; by++) {
      const b = placed.get(bx * 100003 + by);
      if (b) for (let n = 0; n < b.length; n += 3) if (Math.hypot(b[n] - x, b[n + 1] - y) < Math.min(r, b[n + 2])) return true;
    }
    return false;
  };
  const mark = (x, y, r) => { const key = Math.floor(x / PB) * 100003 + Math.floor(y / PB); let b = placed.get(key); if (!b) placed.set(key, b = []); b.push(x, y, r); };
  const toLL = (x, y) => [g.lon + x / g.kx, g.lat + y / g.ky];
  for (const { l, li } of lines) {
    if (out.length >= max) break;
    const p = l.pts, art = l.k === 'art';
    const roadHalf = art ? 9 : l.k === 'col' ? 6 : 5;
    let carry = (hash2(li, 3) * 10) | 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const x = p[i], y = p[i + 1];
      const tx0 = p[i + 2] - x, ty0 = p[i + 3] - y, tl = Math.hypot(tx0, ty0) || 1;
      const tx = tx0 / tl, ty = ty0 / tl;
      carry += tl;
      if (x < view[0] - 60 || x > view[2] + 60 || y < view[1] - 60 || y > view[3] + 60) continue;
      let used = 0;
      for (const side of [1, -1]) {
        const nx = -ty * side, ny = tx * side;
        const k = g.cellAtXY(x + nx * (roadHalf + 14), y + ny * (roadHalf + 14));
        if (k < 0 || !dev(k)) continue;
        const z = g.zone[k], lv = Math.min(g.level[k], SPEC[z].length - 1);
        if (art && z === Z.RES && lv <= 2) continue; // houses don't front the main roads
        const [w, d, set, gap, h0, hv] = SPEC[z][lv];
        if (carry < w + gap) continue;
        const off = roadHalf + set + d / 2;
        const bx = x + nx * off + tx * w / 2, by = y + ny * off + ty * w / 2;
        if (!dev(g.cellAtXY(bx, by)) || g.waterAt(bx, by) || g.waterAt(bx + nx * d / 2, by + ny * d / 2)) continue;
        if (nearStreet(bx, by, d / 2 + 5, li, i)) continue;
        const r = Math.max(w, d) * 0.62;
        if (crowded(bx, by, r)) continue;
        mark(bx, by, r);
        used = Math.max(used, w + gap);
        const hw = w / 2, hd = d / 2;
        const ring = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [-hw, -hd]].map(([a, b]) => toLL(bx + tx * a + nx * b, by + ty * a + ny * b));
        const hh = hash2(Math.round(bx), Math.round(by), 5);
        out.push(polyFeat(ring, { h: Math.round(h0 + hh * hh * hv), c: COLORS[z][Math.floor(hash2(Math.round(by), Math.round(bx), 9) * COLORS[z].length)], s: ROOFS[z][Math.floor(hash2(Math.round(bx), Math.round(by), 5) * ROOFS[z].length)] }));
        if (out.length >= max) break;
      }
      if (used) carry = 0;
    }
  }
  return out;
}

// GeoJSON for the map (each line converted once, then reused while its neighbourhood is unchanged)
export function streetFeatures(g, net) {
  return net.lines.map(l => {
    if (l.feat) return l.feat;
    const c = [];
    for (let i = 0; i + 1 < l.pts.length; i += 2) c.push([g.lon + l.pts[i] / g.kx, g.lat + l.pts[i + 1] / g.ky]);
    return (l.feat = lineFeat(c, { k: l.k }));
  });
}
