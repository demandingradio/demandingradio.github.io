// The city's land: a grid of 250 m cells laid over the real terrain around the founding point.
// Cells get zoned by the player (or by developers), then build up in density as demand allows.
import { loadDEM } from './terrain.js';
import { clamp, hash2, fnoise } from './util.js';

export const CELL = 250;          // metres
export const N = 320;             // cells per side (80 km)
export const Z = { NONE: 0, RES: 1, COM: 2, IND: 3, PARK: 4 };
export const F = { BUILD: 1, WATER: 2, EXIST: 4, ROAD: 8, SHORE: 16, STEEP: 32, LOADED: 64, REAL: 128 };
export const RES_CAP = [0, 100, 220, 450, 1000, 2500, 6000];   // residents per 6.25 ha cell (AU suburbs ≈ 35 people/ha)
export const COM_CAP = [0, 120, 350, 900, 2200, 4500, 8000];   // jobs per commercial cell
export const IND_CAP = [0, 90, 200, 340];                       // jobs per industrial cell
const LV_NEED = [0, 0, 0, 0.4, 0.55, 0.68, 0.8];               // land value needed for each density level
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];                 // the four edge neighbours
export const capsFor = z => z === Z.RES ? RES_CAP : z === Z.COM ? COM_CAP : IND_CAP;

export function maxLevelFor(pop, zone) {
  if (zone === Z.IND) return pop < 20000 ? 2 : 3;
  return pop < 15000 ? 2 : pop < 60000 ? 3 : pop < 200000 ? 4 : pop < 600000 ? 5 : 6;
}

export class Grid {
  constructor(lon, lat) {
    this.lon = lon; this.lat = lat;
    this.kx = 111320 * Math.cos(lat * Math.PI / 180); this.ky = 110540;
    const n = N * N;
    this.zone = new Uint8Array(n);
    this.level = new Uint8Array(n);
    this.flags = new Uint8Array(n);
    this.elev = new Float32Array(n);
    this.lv = new Float32Array(n);
    this.near = new Uint8Array(n).fill(7); // distance (cells, capped at 7) to the nearest road
    this.born = new Float32Array(n); // sim time a cell last changed (for animation)
    this.built = new Uint8Array(n);  // year a cell was first built on, minus 1900 (0 = never; 1 = before the game), for the time-lapse
    this.capOv = new Uint16Array(n); // real towns: residents per cell at their actual (low) density
    this.slope = new Float32Array(n);
    this.wfine = null;               // 4×4 sub-cell water mask from the real map (null until loaded)
    this.ready = false;
    this.version = 0;                // bumps whenever anything visible changes
    this.bb = [N, N, -1, -1];        // bounding box of zoned cells, so per-month loops stay local
    this.seedNoise = Math.floor(hash2(Math.round(lon * 100), Math.round(lat * 100)) * 1e4); // per-city layout seed
  }

  // ---- zoned-area bounds
  touch(k) {
    const i = k % N, j = (k / N) | 0, b = this.bb;
    if (i < b[0]) b[0] = i; if (j < b[1]) b[1] = j; if (i > b[2]) b[2] = i; if (j > b[3]) b[3] = j;
  }
  recomputeBB() {
    this.bb = [N, N, -1, -1];
    for (let k = 0; k < N * N; k++) if (this.zone[k]) this.touch(k);
  }
  // [i0, j0, i1, j1] of the zoned area grown by pad (null if nothing is zoned)
  span(pad = 0) {
    const b = this.bb;
    if (b[2] < 0) return null;
    return [Math.max(0, b[0] - pad), Math.max(0, b[1] - pad), Math.min(N - 1, b[2] + pad), Math.min(N - 1, b[3] + pad)];
  }

  // ---- coordinates
  xy(k) { return [k % N, (k / N) | 0]; }
  centre(i, j) { return [this.lon + ((i - N / 2 + 0.5) * CELL) / this.kx, this.lat + ((N / 2 - j - 0.5) * CELL) / this.ky]; }
  corner(i, j) { return [this.lon + ((i - N / 2) * CELL) / this.kx, this.lat + ((N / 2 - j) * CELL) / this.ky]; }
  cellAt(lon, lat) {
    const i = Math.floor((lon - this.lon) * this.kx / CELL + N / 2), j = Math.floor(N / 2 - (lat - this.lat) * this.ky / CELL);
    return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i;
  }
  bounds() { const a = this.corner(0, 0), b = this.corner(N, N); return { w: a[0], n: a[1], e: b[0], s: b[1] }; }
  // canvas-source corner order: TL, TR, BR, BL
  quad() { const b = this.bounds(); return [[b.w, b.n], [b.e, b.n], [b.e, b.s], [b.w, b.s]]; }
  kmFromCentre(k) { const [i, j] = this.xy(k); return Math.hypot(i - N / 2 + 0.5, j - N / 2 + 0.5) * CELL / 1000; }

  // ---- terrain
  async loadTerrain() {
    const b = this.bounds();
    const dem = await loadDEM(b.w, b.s, b.e, b.n);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i;
      let s = 0, cnt = 0, lowest = Infinity;
      for (const [a, c] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75], [0.5, 0.5]]) {
        const [lo, la] = this.corner(i + a, j + c);
        const e = dem(lo, la);
        if (!isNaN(e)) { s += e; cnt++; if (e < lowest) lowest = e; }
      }
      const e = cnt ? s / cnt : 50;
      this.elev[k] = e;
      if (cnt && (e <= 0.5 || lowest <= -2)) this.flags[k] |= F.WATER;
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i;
      let slope = 0;
      for (const [di, dj] of N4) {
        const a = i + di, b2 = j + dj;
        if (a < 0 || b2 < 0 || a >= N || b2 >= N) continue;
        const q = b2 * N + a;
        if (!(this.flags[q] & F.WATER)) slope = Math.max(slope, Math.abs(this.elev[q] - this.elev[k]) / CELL);
      }
      this.slope[k] = slope;
    }
    this.classify();
    this.ready = true;
    this.version++;
  }
  // BUILD / SHORE / STEEP from water + slope (re-run when the real water map arrives)
  classify() {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i;
      this.flags[k] &= ~(F.BUILD | F.SHORE | F.STEEP);
      if (this.flags[k] & F.WATER) continue;
      let shore = this.wfrac ? this.wfrac[k] > 0 : false;
      for (const [di, dj] of N4) {
        const a = i + di, b2 = j + dj;
        if (a >= 0 && b2 >= 0 && a < N && b2 < N && (this.flags[b2 * N + a] & F.WATER)) shore = true;
      }
      if (shore) this.flags[k] |= F.SHORE;
      if (this.slope[k] > 0.11) this.flags[k] |= F.STEEP;
      if (this.slope[k] <= 0.2 && !(this.flags[k] & F.REAL && this.blockReal)) this.flags[k] |= F.BUILD;
    }
  }
  // real sea/lakes/rivers from the map tiles override the elevation guess wherever we have tiles
  applyWater(fine, covered) {
    this.wfine = fine;
    this.wfrac = new Float32Array(N * N);
    const FW = N * 4;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i;
      if (!covered[k]) continue;
      let w = 0;
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) w += fine[(j * 4 + b) * FW + i * 4 + a];
      this.wfrac[k] = w / 16;
      if (w >= 8) this.flags[k] |= F.WATER; else this.flags[k] &= ~F.WATER;
    }
    this.classify();
    this.version++;
  }
  // is a point (local metres from the grid centre) in real water?
  waterAt(x, y) {
    if (!this.wfine) { const k = this.cellAtXY(x, y); return k >= 0 && this.isWater(k); }
    const fi = Math.floor((x / CELL + N / 2) * 4), fj = Math.floor((N / 2 - y / CELL) * 4);
    if (fi < 0 || fj < 0 || fi >= N * 4 || fj >= N * 4) return false;
    return this.wfine[fj * N * 4 + fi] === 1;
  }
  cellAtXY(x, y) {
    const i = Math.floor(x / CELL + N / 2), j = Math.floor(N / 2 - y / CELL);
    return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i;
  }
  buildable(k) { return (this.flags[k] & F.BUILD) !== 0; }
  // built up by the player's city (not parks, not the untouched real town)
  developed(k) { const z = this.zone[k]; return !!z && z !== Z.PARK && this.level[k] > 0 && !(this.flags[k] & F.EXIST); }
  isWater(k) { return (this.flags[k] & F.WATER) !== 0; }

  // ---- zoning
  setZone(k, z) {
    if (k < 0 || !this.buildable(k)) return false;
    if (this.zone[k] === z) return false;
    if (this.flags[k] & F.EXIST && z !== this.zone[k]) this.flags[k] &= ~F.EXIST;
    this.zone[k] = z;
    this.level[k] = z === Z.PARK ? 1 : 0;
    this.capOv[k] = 0;
    if (z) this.touch(k);
    this.version++;
    return true;
  }
  paint(k, radius, z) {
    const [ci, cj] = this.xy(k); let n = 0;
    for (let dj = -radius; dj <= radius; dj++) for (let di = -radius; di <= radius; di++) {
      if (di * di + dj * dj > radius * radius + radius) continue;
      const i = ci + di, j = cj + dj;
      if (i < 0 || j < 0 || i >= N || j >= N) continue;
      if (this.setZone(j * N + i, z)) n++;
    }
    return n;
  }

  // roads: mark distance-to-road for every cell (0 = road passes through it), capped at 7
  rasterRoads(roads) {
    this.near.fill(7);
    const stamp = (lon, lat) => {
      const k = this.cellAt(lon, lat);
      if (k >= 0) this.near[k] = 0;
    };
    for (const r of roads) {
      if (r.type === 'metro') continue; // underground: no frontage
      for (let p = 0; p + 1 < r.pts.length; p++) {
        const [x1, y1] = r.pts[p], [x2, y2] = r.pts[p + 1];
        const steps = Math.ceil(Math.hypot((x2 - x1) * this.kx, (y2 - y1) * this.ky) / (CELL / 3)) + 1;
        for (let s = 0; s <= steps; s++) stamp(x1 + (x2 - x1) * s / steps, y1 + (y2 - y1) * s / steps);
      }
    }
    // chamfer-ish distance transform (two passes)
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const ii = pass ? N - 1 - i : i, jj = pass ? N - 1 - j : j, k = jj * N + ii;
        let v = this.near[k];
        const d = pass ? 1 : -1;
        if (ii + d >= 0 && ii + d < N) v = Math.min(v, this.near[k + d] + 1);
        if (jj + d >= 0 && jj + d < N) v = Math.min(v, this.near[k + d * N] + 1);
        this.near[k] = v;
      }
    }
    for (let k = 0; k < N * N; k++) { if (this.near[k] <= 2) this.flags[k] |= F.ROAD; else this.flags[k] &= ~F.ROAD; }
    this.version++;
  }

  // can a zoned cell start building? needs a road nearby or a developed neighbour (streets extend)
  accessible(k) {
    if (this.flags[k] & F.ROAD) return true;
    const [i, j] = this.xy(k);
    for (const [di, dj] of N4) {
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= N || b >= N) continue;
      const q = b * N + a;
      if (this.level[q] > 0 && this.zone[q] !== Z.PARK) return true;
    }
    return false;
  }

  // ---- land value: closeness to the centre + amenity − nuisances. Recomputed a few times a year.
  computeLandValue(city) {
    const cbd = this.cbdCell(), [ci, cj] = this.xy(cbd);
    const urbanCells = Math.max(30, this.stats.devCells);
    const rCity = Math.max(1.5, Math.sqrt(urbanCells * 0.0625 / Math.PI)); // km
    const stations = city.stations || [];
    const motorways = city.motorwayCells || new Set();
    const sp = this.span(10);
    if (!sp) return;
    for (let j = sp[1]; j <= sp[3]; j++) for (let i = sp[0]; i <= sp[2]; i++) {
      const k = j * N + i;
      if (!(this.flags[k] & F.BUILD)) { this.lv[k] = 0; continue; }
      const dkm = Math.hypot(i - ci, j - cj) * CELL / 1000;
      let v = 0.75 * Math.exp(-dkm / (rCity * 0.75));
      if (this.flags[k] & F.SHORE) v += 0.22;
      else if (this.nearFlag(i, j, 3, F.SHORE)) v += 0.1;
      if (this.nearZone(i, j, 2, Z.PARK)) v += 0.07;
      if (this.nearZone(i, j, 1, Z.IND) && this.zone[k] !== Z.IND) v -= 0.14;
      if (this.flags[k] & F.STEEP) v += 0.03; // views, but only low density allowed
      for (const s of stations) {
        const d = Math.hypot(i - s[0], j - s[1]);
        if (d < 5) v += 0.28 * (1 - d / 5);
      }
      if (motorways.has(k)) v += 0.06;
      this.lv[k] = clamp(v, 0, 1);
    }
  }
  nearFlag(i, j, r, f) {
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const a = i + di, b = j + dj;
      if (a >= 0 && b >= 0 && a < N && b < N && (this.flags[b * N + a] & f)) return true;
    }
    return false;
  }
  nearZone(i, j, r, z) {
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const a = i + di, b = j + dj;
      if (a >= 0 && b >= 0 && a < N && b < N && this.zone[b * N + a] === z && this.level[b * N + a] > 0) return true;
    }
    return false;
  }
  // centre of commercial gravity (falls back to the founding cell)
  cbdCell() {
    let sx = 0, sy = 0, w = 0;
    this.forSpan(0, k => {
      if (this.zone[k] !== Z.COM || !this.level[k]) return;
      const m = COM_CAP[this.level[k]], [i, j] = this.xy(k);
      sx += i * m; sy += j * m; w += m;
    });
    if (w < 500) return (N / 2) * N + N / 2;
    return Math.round(sy / w) * N + Math.round(sx / w);
  }

  // per-city coherent noise (≈1–3 km blobs): which paddocks get subdivided first
  lumpy(k) {
    const i = k % N, j = (k / N) | 0;
    return fnoise(i / 7, j / 7, this.seedNoise);
  }
  forSpan(pad, fn) {
    const sp = this.span(pad);
    if (!sp) return;
    for (let j = sp[1]; j <= sp[3]; j++) for (let i = sp[0], k = j * N + sp[0]; i <= sp[2]; i++, k++) fn(k, i, j);
  }
  hasFree(z) {
    const sp = this.span(0);
    if (!sp) return false;
    for (let j = sp[1]; j <= sp[3]; j++) for (let i = sp[0], k = j * N + sp[0]; i <= sp[2]; i++, k++) if (this.zone[k] === z && !this.level[k] && this.accessible(k)) return true;
    return false;
  }

  // ---- capacities
  tally() {
    let house = 0, com = 0, ind = 0, dev = 0, zR = 0, zC = 0, zI = 0, park = 0, freeR = 0;
    const sp = this.span(0) || [0, 0, -1, -1];
    for (let j = sp[1]; j <= sp[3]; j++) for (let i = sp[0], k = j * N + sp[0]; i <= sp[2]; i++, k++) {
      const z = this.zone[k], l = this.level[k];
      if (!z) continue;
      if (z === Z.RES) { zR++; house += this.capOv[k] || RES_CAP[l]; if (!l && this.accessible(k)) freeR++; }  // only plots a builder can actually reach
      else if (z === Z.COM) { zC++; com += COM_CAP[l]; }
      else if (z === Z.IND) { zI++; ind += IND_CAP[l]; }
      else if (z === Z.PARK) park++;
      if (l && z !== Z.PARK) dev++;
    }
    this.stats = { house, com, ind, devCells: dev, zR, zC, zI, park, freeR };
    return this.stats;
  }

  // ---- development: add up to `need` capacity of zone z this month, best land first
  develop(z, need, pop, t, budget = 160) {
    if (need <= 0) return 0;
    const CAP = capsFor(z);
    const maxL = maxLevelFor(pop, z);
    const cand = [];
    this.forSpan(0, k => {
      if (this.zone[k] !== z) return;
      const l = this.level[k];
      if (l >= maxL) return;
      const steepCap = this.flags[k] & F.STEEP ? 1 : 9;
      if (l >= steepCap) return;
      if (l === 0) {
        if (!this.accessible(k)) return;
        cand.push(k, this.lv[k] + 0.22 * (this.lumpy(k) - 0.5) + 0.02 * hash2(k, 7)); // greenfield
      } else {
        if (z !== Z.IND && this.lv[k] < LV_NEED[l + 1]) return;
        // Australian cities sprawl: cheap edge land usually beats knocking down houses for flats
        cand.push(k, this.lv[k] - (l >= 2 ? 0.38 : 0.12) + 0.03 * hash2(k, l));
      }
    });
    const order = [];
    for (let a = 0; a < cand.length; a += 2) order.push(a);
    order.sort((a, b) => cand[b + 1] - cand[a + 1]);
    let added = 0, changes = 0;
    for (const a of order) {
      if (added >= need || changes >= budget) break;
      const k = cand[a];
      const l = this.level[k];
      this.level[k] = l + 1;
      this.born[k] = t;
      if (!this.built[k]) this.built[k] = Math.max(2, Math.min(255, Math.floor(t) - 1900));
      added += CAP[l + 1] - (this.capOv[k] || CAP[l]);
      this.capOv[k] = 0;
      if (l + 1 >= 3) this.flags[k] &= ~F.EXIST; // redevelopment: our buildings replace the real ones
      changes++;
    }
    if (changes) this.version++;
    return added;
  }

  // decline: empty housing gets demolished/abandoned from the least valuable cells
  decline(z, excess, t) {
    const CAP = capsFor(z);
    const cand = [];
    this.forSpan(0, k => { if (this.zone[k] === z && this.level[k] > 0 && !this.capOv[k] && !(this.flags[k] & F.EXIST && this.level[k] <= 1)) cand.push(k); });
    cand.sort((a, b) => this.lv[a] - this.lv[b]);
    let removed = 0;
    for (const k of cand) {
      if (removed >= excess) break;
      const l = this.level[k];
      removed += CAP[l] - CAP[l - 1];
      this.level[k] = l - 1;
      this.born[k] = t;
    }
    if (removed) this.version++;
    return removed;
  }

  // developers zone new suburbs on their own: grow outward from developed land, best land first
  autoZone(z, cells) {
    const sp = this.span(3) || [N / 2 - 3, N / 2 - 3, N / 2 + 3, N / 2 + 3];
    let cand = this.zoneCandidates(z, sp);
    // nothing next to the town itself (hemmed in by hills or water): try beside any of our roads
    if (!cand.length) cand = this.zoneCandidates(z, [1, 1, N - 2, N - 2]);
    cand.sort((a, b) => b[1] - a[1]);
    let n = 0;
    for (const [k] of cand) {
      if (n >= cells) break;
      if (this.zone[k]) continue;
      this.zone[k] = z; this.level[k] = 0; this.touch(k); n++;
      // every so often sprinkle a local park into new suburbs
      if (z === Z.RES && hash2(k, 3) < 0.07) { this.zone[k] = Z.PARK; this.level[k] = 1; }
    }
    if (n) this.version++;
    return n;
  }
  zoneCandidates(z, sp) {
    const cand = [];
    for (let j = Math.max(1, sp[1]); j <= Math.min(N - 2, sp[3]); j++) for (let i = Math.max(1, sp[0]); i <= Math.min(N - 2, sp[2]); i++) {
      const k = j * N + i;
      if (this.zone[k] || !this.buildable(k)) continue;
      let adj = 0;
      for (const [di, dj] of N4) { const q = k + di + dj * N; if (this.zone[q] && this.zone[q] !== Z.PARK) adj++; }
      const road = this.near[k] <= 2;
      if (!adj && !road) continue;
      let score = this.lv[k] + adj * 0.07 + (road ? 0.03 : 0) - (this.flags[k] & F.STEEP ? 0.15 : 0) - this.slope[k] * 1.2
        + 0.45 * (this.lumpy(k) - 0.5) + 0.03 * hash2(k, 11);
      if (z === Z.RES && this.nearZone(i, j, 1, Z.IND)) score -= 0.2;
      if (z === Z.IND) score = (road ? 0.4 : 0) + adj * 0.1 - this.lv[k] * 0.5 + (this.nearZone(i, j, 1, Z.IND) ? 0.3 : 0) + 0.03 * hash2(k, 5);
      cand.push([k, score]);
    }
    return cand;
  }

}
