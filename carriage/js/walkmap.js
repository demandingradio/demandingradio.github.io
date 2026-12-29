// Carriage: finding the way through the train, for June and the cast. The floor is a grid, with the furniture
// and walls grown by a person's size (buildGrid); findPath searches it and pulls the way tight round corners.
// Searching the whole train at once is slow, so makeWays does it a car at a time, joined at the gangways, and
// remembers the way straight through each car. Everybody walks by the same map (waysOf).
import * as THREE from '../vendor/three.module.js';
import { carFront, carAt, CX, XC, XW, aisleX, TRAIN_Z0, TRAIN_Z1, ahead, behind } from './train.js';

const CELL = 0.08, RAD = 0.19;
export function buildGrid(train, room) {
  const x0 = XC - 0.12, z0 = TRAIN_Z0, W = Math.ceil((XW + 0.12 - x0) / CELL), Hn = Math.ceil((TRAIN_Z1 - z0) / CELL);
  const g = new Uint8Array(W * Hn);
  const mark = (b, r = RAD) => {
    const i0 = Math.max(0, Math.floor((b[0] - r - x0) / CELL)), i1 = Math.min(W - 1, Math.ceil((b[2] + r - x0) / CELL));
    const j0 = Math.max(0, Math.floor((b[1] - r - z0) / CELL)), j1 = Math.min(Hn - 1, Math.ceil((b[3] + r - z0) / CELL));
    for (let j = j0; j <= j1; j++) { const cz = z0 + (j + 0.5) * CELL; if (cz < b[1] - r || cz > b[3] + r) continue;
      for (let i = i0; i <= i1; i++) { const cx = x0 + (i + 0.5) * CELL; if (cx >= b[0] - r && cx <= b[2] + r) g[j * W + i] = 1; } }
  };
  for (let i = 0; i < W; i++) { const cx = x0 + (i + 0.5) * CELL; if (cx < XC + RAD || cx > XW - RAD) for (let j = 0; j < Hn; j++) g[j * W + i] = 1; }
  for (const car of train.cars) for (const b of car.solids) mark(b);
  for (const b of room.solid) mark(b);
  return { g, W, Hn, x0, z0, cell: (x, z) => [Math.floor((x - x0) / CELL), Math.floor((z - z0) / CELL)],
    at: (i, j) => [x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL] };
}
// a min-heap of cell indices by f
function heap() { const a = [], f = []; return {
  get size() { return a.length; },
  push(v, k) {
    a.push(v); f.push(k); let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (f[p] <= f[i]) break; [a[p], a[i]] = [a[i], a[p]]; [f[p], f[i]] = [f[i], f[p]]; i = p; }
  },
  pop() {
    const top = a[0], lv = a.pop(), lf = f.pop();
    if (a.length) {
      a[0] = lv; f[0] = lf; let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1; let m = i;
        if (l < a.length && f[l] < f[m]) m = l;
        if (r < a.length && f[r] < f[m]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; [f[m], f[i]] = [f[i], f[m]]; i = m;
      }
    }
    return top;
  } };
}
function nearestFree(G, i, j) {
  if (i >= 0 && j >= 0 && i < G.W && j < G.Hn && !G.g[j * G.W + i]) return [i, j];
  for (let r = 1; r < 14; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const a = i + di, b = j + dj;
    if (a >= 0 && b >= 0 && a < G.W && b < G.Hn && !G.g[b * G.W + a]) return [a, b];
  }
  return null;
}
export function findPath(G, from, to) {
  const s = nearestFree(G, ...G.cell(from.x, from.z)), t = nearestFree(G, ...G.cell(to.x, to.z));
  if (!s || !t) return null;
  const W = G.W, N = W * G.Hn, start = s[1] * W + s[0], goal = t[1] * W + t[0];
  const gs = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), done = new Uint8Array(N), open = heap();
  const hq = (c) => { const dx = Math.abs((c % W) - t[0]), dz = Math.abs(Math.floor(c / W) - t[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  gs[start] = 0; open.push(start, hq(start));
  const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false;
  while (open.size) {
    const c = open.pop(); if (done[c]) continue; done[c] = 1;
    if (c === goal) { found = true; break; }
    const ci = c % W, cj = (c - ci) / W;
    for (const [di, dj, w] of NB) {
      const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= W || nj >= G.Hn) continue;
      const n = nj * W + ni; if (G.g[n] || done[n]) continue;
      if (di && dj && (G.g[cj * W + ni] || G.g[nj * W + ci])) continue;          // no cutting corners
      const ng = gs[c] + w; if (ng < gs[n]) { gs[n] = ng; came[n] = c; open.push(n, ng + hq(n)); }
    }
  }
  if (!found) return null;
  const cells = []; for (let c = goal; c !== -1; c = came[c]) cells.push(c); cells.reverse();
  // pull the string: keep only the corners she can't see past
  const free = (a, b) => {
    const [ax, az] = G.at(a % W, Math.floor(a / W)), [bx, bz] = G.at(b % W, Math.floor(b / W)), n = Math.ceil(Math.hypot(bx - ax, bz - az) / (CELL * 0.5));
    for (let k = 1; k < n; k++) { const [i, j] = G.cell(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (G.g[j * W + i]) return false; } return true; };
  const keep = [cells[0]]; let anchor = 0;
  for (let k = 2; k < cells.length; k++) if (!free(cells[anchor], cells[k])) { keep.push(cells[k - 1]); anchor = k - 1; }
  keep.push(cells[cells.length - 1]);
  const pts = keep.map((c) => { const [x, z] = G.at(c % W, Math.floor(c / W)); return new THREE.Vector2(x, z); });
  pts[0].set(from.x, from.z); pts[pts.length - 1].set(to.x, to.z);
  return pts;
}
// where a segment crosses a box, as a fraction along it (or -1)
export function crossT(ax, az, bx, bz, b) {
  let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  for (const [p, d, lo, hi] of [[ax, dx, b[0], b[2]], [az, dz, b[1], b[3]]]) {
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return -1; continue; }
    let u0 = (lo - p) / d, u1 = (hi - p) / d; if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return -1;
  }
  return t0;
}

// the way from one place to another, over any number of cars
export function makeWays(grid) {
  const GX = CX, across = {};
  const gate = (k) => ({ x: GX, z: carFront(k) + 0.5 });                       // the gangway in front of car k
  const V2 = (p) => new THREE.Vector2(p.x, p.z);
  // search just the stretch of the map between two points (and a little either side)
  // (and then a good way either side: out of the back of the galley, say, whose door is at the front)
  const part = (a, b) => partWithin(a, b, 30) || partWithin(a, b, 100);
  function partWithin(a, b, pad) {
    const ja = grid.cell(0, a.z)[1], jb = grid.cell(0, b.z)[1];
    const j0 = Math.max(0, Math.min(ja, jb) - pad), j1 = Math.min(grid.Hn, Math.max(ja, jb) + pad), z0 = grid.z0 + j0 * CELL;
    return findPath({
      g: grid.g.subarray(j0 * grid.W, j1 * grid.W), W: grid.W, Hn: j1 - j0, x0: grid.x0, z0,
      cell: (x, z) => [Math.floor((x - grid.x0) / CELL), Math.floor((z - z0) / CELL)],
      at: (i, j) => [grid.x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL],
    }, a, b);
  }
  // within a car; someone hemmed in by a table and chairs squeezes out to the aisle first
  const aisle = (p) => ({ x: aisleX(carAt(p.z), p.z), z: p.z });
  function leg(a, b) {
    let p = part(a, b); if (p) return p;
    const m = aisle(a), n = aisle(b);
    if ((p = part(m, b))) return [V2(a), ...p];
    if ((p = part(a, n))) return [...p, V2(b)];
    if ((p = part(m, n))) return [V2(a), ...p, V2(b)];
    return null;
  }
  const through = (k) => across[k] || (across[k] = part(gate(k), gate(behind(k))));
  // avoid: [x, z, r] of people to go round, if there's a way that does
  function path(a, b, avoid) {
    if (avoid) return without(avoid, () => path(a, b));
    const ka = carAt(a.z), kb = carAt(b.z); if (ka === kb) return leg(a, b);
    const back = kb > ka, out = [];
    const add = (p) => { if (!p) return false; out.push(...(out.length ? p.slice(1) : p)); return true; };
    if (!add(leg(a, gate(back ? behind(ka) : ka)))) return null;
    if (back) { for (let k = behind(ka); k < kb; k = behind(k)) if (!add(through(k))) return null; }
    else for (let k = ahead(ka); k > kb; k = ahead(k)) { const p = through(k); if (!add(p && [...p].reverse())) return null; }
    return add(leg(gate(back ? kb : behind(kb)), b)) ? out : null;
  }
  // the map with some people stood in it, for as long as f takes
  function without(people, f) {
    const g = grid.g, put = [];
    for (const [x, z, r] of people) {
      const [i0, j0] = grid.cell(x - r, z - r), [i1, j1] = grid.cell(x + r, z + r);
      for (let j = Math.max(0, j0); j <= Math.min(grid.Hn - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(grid.W - 1, i1); i++) {
        const [cx, cz] = grid.at(i, j), c = j * grid.W + i; if (!g[c] && Math.hypot(cx - x, cz - z) < r) { g[c] = 1; put.push(c); }
      }
    }
    try { return f(); } finally { for (const c of put) g[c] = 0; }
  }
  return { path, through, grid };
}
// the train's one map, made the first time it's wanted
const made = new WeakMap();
export function waysOf(train, room) { if (!made.has(train)) made.set(train, makeWays(buildGrid(train, room))); return made.get(train); }
