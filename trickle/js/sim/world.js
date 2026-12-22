// The rules. No drawing in here: a scripted beaver can play a whole year with nothing on screen.
import { NX, NY, N, DX, LX, LY, DAM_X, LODGE_X, DOOR, LODGE, makeBed, streamY, valleyY, rng, clamp, idx } from './terrain.js';
import { Water } from './water.js';
import { START } from './start.js';
import { pack, unpack } from './pack.js';
import { Beaver } from './beaver.js';
import { Helper } from './helper.js';
import { Wolf } from './wolf.js';
import { measure, arrivals } from './life.js';

export const NIGHT = 240, AUTUMN = 8, NEED = 1.6, ICE = 1.0, FOOD = 12;
export const LARDER = { x: LODGE_X + 11, y: streamY(LODGE_X + 11) };
const QC = 0.62; // m2/s over one spot of crest before it starts pulling sticks out
export const TREES = {
  willow: { chew: 1.3, r: 0.05, h: 2.6, logs: 0, tops: 2 },
  aspen: { chew: 4.5, r: 0.13, h: 9, logs: 3, tops: 3 },
  birch: { chew: 6.5, r: 0.16, h: 10.5, logs: 4, tops: 2 },
  spruce: { chew: 13, r: 0.22, h: 13, logs: 5, tops: 0 },
};
export const SIZE = { log: { L: 2.3, th: 0.31 }, top: { L: 1.9, th: 0.22 } };

export class World {
  constructor(o = {}) {
    this.seed = o.seed || 7; this.rand = rng(this.seed * 7919);
    this.bed = makeBed(); this.water = new Water(this.bed);
    unpack(START, this.water.d, 200); // first step looks everywhere, then only where it's wet
    this.d0 = this.water.d.slice();
    this.ev = []; this.sticks = []; this.stack = new Map(); this.loose = []; this.trees = [];
    this.strain = new Float32Array(N); this.nextId = 1;
    this.phase = 'night'; this.t = 0; this.night = 1; this.day = 0; this.food = 0; this.rainK = 0;
    this.placed = 0; this.met = {}; this.log = []; this.leaks = []; this.safe = new Float32Array((NX / 2) * (NY / 2)); this.acc = 0; this.slow = 0;
    this.plantTrees();
    this.me = new Beaver(this, DOOR.x + 1, DOOR.y - 0.4); this.mate = null; this.helper = null; this.wolf = null;
    this.measure(); this.first = { ...this.m };
    this.findSafe();
  }
  at(x, y) { return idx(clamp(x / DX | 0, 1, NX - 2), clamp(y / DX | 0, 1, NY - 2)); }
  // smooth height of any grid at a point
  lerp(a, x, y) {
    const u = clamp(x / DX - 0.5, 1, NX - 3), v = clamp(y / DX - 0.5, 1, NY - 3), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * NX + i;
    return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + NX] * (1 - f) + a[k + NX + 1] * f) * g;
  }
  topAt(x, y) { return this.lerp(this.bed, x, y) + this.lerp(this.water.dam, x, y); }
  depthAt(x, y) { return this.lerp(this.water.d, x, y); }
  get door() { return this.water.d[this.at(DOOR.x, DOOR.y)]; }

  plantTrees() {
    const R = rng(this.seed * 31 + 5), put = (kind, x, y, s) => this.trees.push({ id: this.trees.length, kind, x, y, s, a: R() * 6.28, cut: 0, state: 'up', dir: 0, left: null });
    const free = (x, y, r) => Math.hypot(x - LODGE.x, y - LODGE.y) > 5 && Math.abs(x - DAM_X) > 2.6 && this.trees.every((t) => Math.hypot(t.x - x, t.y - y) > r);
    const tryPut = (kind, n, r, ok) => { for (let c = 0, g = 0; c < n && g < 9000; g++) { const x = 6 + R() * (LX - 12), y = 5 + R() * (LY - 10); if (free(x, y, r) && ok(x, y, Math.abs(y - streamY(x)), Math.abs(y - valleyY(x)))) { put(kind, x, y, 0.8 + R() * 0.45); c++; } } };
    tryPut('willow', 46, 1.8, (x, y, ds) => ds > 2.8 && ds < 9 && R() < (x > 60 && x < 135 ? 1 : 0.5));
    tryPut('aspen', 58, 2.6, (x, y, ds, dv) => ds > 4.5 && dv < 30 && this.bed[this.at(x, y)] < 8);
    tryPut('birch', 44, 3, (x, y, ds, dv) => ds > 9 && dv < 38);
    tryPut('spruce', 150, 2.6, (x, y, ds, dv) => dv > 26);
  }

  // ---- wood ----
  footprint(x, y, a, kind) {
    const { L, th } = SIZE[kind], ca = Math.cos(a), sa = Math.sin(a), hl = L / 2, hw = 0.55, out = [];
    const i0 = Math.floor((x - hl - 1) / DX), i1 = Math.ceil((x + hl + 1) / DX), j0 = Math.floor((y - hl - 1) / DX), j1 = Math.ceil((y + hl + 1) / DX);
    let sum = 0, tw = 0;
    for (let j = Math.max(2, j0); j <= Math.min(NY - 3, j1); j++) for (let i = Math.max(2, i0); i <= Math.min(NX - 3, i1); i++) {
      const px = (i + 0.5) * DX - x, py = (j + 0.5) * DX - y, u = Math.abs(px * ca + py * sa), v = Math.abs(-px * sa + py * ca);
      const w = clamp((hl + 0.25 - u) / 0.5, 0, 1) * clamp((hw + 0.25 - v) / 0.5, 0, 1); if (w < 0.05) continue;
      const k = idx(i, j), T = this.bed[k] + this.water.dam[k]; out.push([k, w, T]); sum += T * w; tw += w;
    }
    const mean = sum / tw, target = mean + th;
    return { cells: out.map(([k, w, T]) => [k, clamp(target - T, 0.03, 0.62) * w]), top: target, mean };
  }
  addStick(x, y, a, kind, by) {
    const f = this.footprint(x, y, a, kind), s = { id: this.nextId++, x, y, a, kind, z: f.mean + 0.12, cells: f.cells, tilt: (this.rand() - 0.5) * 0.22, seed: this.rand() };
    for (const [k, h] of s.cells) { this.water.seal[k] *= this.water.dam[k] / (this.water.dam[k] + h); this.water.dam[k] += h; this.strain[k] = 0; let l = this.stack.get(k); if (!l) this.stack.set(k, l = []); l.push(s); }
    this.sticks.push(s); if (by === this.me) this.placed++;
    this.ev.push({ k: 'lay', x, y, z: s.z, by }); return s;
  }
  removeStick(s, why) {
    const i = this.sticks.indexOf(s); if (i < 0) return; this.sticks.splice(i, 1);
    for (const [k, h] of s.cells) { this.water.dam[k] = Math.max(0, this.water.dam[k] - h); if (this.water.dam[k] < 0.02) { this.water.dam[k] = 0; this.water.seal[k] = 0; } const l = this.stack.get(k); l.splice(l.indexOf(s), 1); if (!l.length) this.stack.delete(k); }
    if (why === 'washed') { this.drop(s.kind, s.x + 1.2, s.y, s.a); this.ev.push({ k: 'washed', x: s.x, y: s.y, z: s.z }); }
  }
  drop(kind, x, y, a) { const l = { id: this.nextId++, kind, x, y, a: a || 0, z: 0, vx: 0, vy: 0, still: 0 }; this.loose.push(l); return l; }
  packMud(x, y, by) {
    const { dam, seal } = this.water; let hit = 0;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const r = Math.hypot(i, j) * DX; if (r > 1.45) continue; const k = this.at(x + i * DX, y + j * DX); if (dam[k] > 0.02) { seal[k] = Math.min(1, seal[k] + 0.75 * (1.2 - r / 1.45)); this.strain[k] = 0; hit++; } }
    this.ev.push({ k: 'pack', x, y, by, hit });
    if (this.phase === 'winter' && this.moon === 2 && !this.mended && Math.hypot(x - this.hole.x, y - this.hole.y) < 2) { this.mended = true; this.ev.push({ k: 'mended' }); }
    return hit;
  }
  // the water pulls at the crest
  crestStep(dt) {
    const w = this.water, leaks = [];
    for (const k of this.stack.keys()) {
      if (w.dam[k] <= 0.02) continue;
      const free = Math.hypot((w.qx[k] + w.qx[k - 1]) / 2, (w.qy[k] + w.qy[k - NX]) / 2), seep = Math.abs(w.sx[k]) + Math.abs(w.sy[k]) * 0.5;
      if (free > 0.18) w.seal[k] = Math.max(0, w.seal[k] - (free - 0.18) * dt * 0.012);
      else if (seep > 0.002) w.seal[k] = Math.min(1, w.seal[k] + dt * 0.0009); // silt finds the gaps by itself, slowly
      const hold = QC * (1 + 0.6 * w.seal[k]); // mud binds the crest
      if (free > hold) { this.strain[k] += (free - hold) * dt * 0.065; if (this.strain[k] > 1 && this.water.t - (this.tore || 0) > 5) { this.tore = this.water.t; this.strain[k] = 0; const l = this.stack.get(k); if (l && l.length) { this.removeStick(l[l.length - 1], 'washed'); break; } } } else this.strain[k] = Math.max(0, this.strain[k] - dt * 0.05);
      const drop = Math.max(0, w.H[k - 1] - w.H[k + 1]) + Math.abs(w.H[k - NX] - w.H[k + NX]) * 0.5, p = (free + seep) * drop;
      if (p > 0.004) leaks.push({ k, p, x: ((k % NX) + 0.5) * DX, y: ((k / NX | 0) + 0.5) * DX, spill: free > seep });
    }
    // gather neighbours into a few places you can point at
    leaks.sort((a, b) => b.p - a.p); const g = [];
    for (const l of leaks) { const n = g.find((q) => Math.hypot(q.x - l.x, q.y - l.y) < 2.6); if (n) n.sum += l.p; else if (g.length < 7) g.push({ ...l, sum: l.p }); }
    this.leaks = g;
  }
  // how far every place is from water deep enough to vanish into
  findSafe() {
    const nx = NX / 2, ny = NY / 2, s = this.safe, d = this.water.d;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) s[j * nx + i] = d[(j * 2 + 1) * NX + i * 2 + 1] > 0.42 ? 0 : 99;
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; s[k] = Math.min(s[k], s[k - 1] + 1, s[k - nx] + 1, s[k - nx - 1] + 1.4, s[k - nx + 1] + 1.4); }
    for (let j = ny - 2; j > 0; j--) for (let i = nx - 2; i > 0; i--) { const k = j * nx + i; s[k] = Math.min(s[k], s[k + 1] + 1, s[k + nx] + 1, s[k + nx + 1] + 1.4, s[k + nx - 1] + 1.4); }
  }
  safeAt(x, y) { return this.safe[clamp(y | 0, 0, NY / 2 - 1) * (NX / 2) + clamp(x | 0, 0, NX / 2 - 1)]; }

  // ---- time ----
  forecast(n) { return n === 5 ? 'rain' : n === AUTUMN ? 'frost' : 'clear'; }
  inflowNow() {
    if (this.phase === 'flood') { const u = this.t / NIGHT; return 1 + 2.2 * Math.sin(Math.PI * clamp(u * 1.1, 0, 1)); }
    if (this.phase === 'winter') return 0.7;
    return clamp(0.55 + 0.1 * this.night, 0.65, 1) + 1.1 * this.rainK; // late summer is low; autumn fills it up
  }
  tick(dt, input) {
    this.input = input || {};
    if (this.phase === 'over') return;
    const speed = this.phase === 'day' ? 24 : 1;
    this.acc += dt * speed; const h = this.phase === 'day' ? 1 / 16 : 1 / 20; let g = 0; this.fresh = false;
    this.water.inflow = this.inflowNow();
    while (this.acc > h && g++ < 14) { this.water.step(h); this.fresh = true; this.acc -= h; this.slow += h; if (this.slow > 0.25) { this.crestStep(this.slow); this.slow = 0; } }
    if (g >= 14) this.acc = 0;
    this.t += dt; this.tick2 = (this.tick2 || 0) + dt; if (this.tick2 > 1) { this.tick2 = 0; this.findSafe(); }
    const wantRain = (this.phase === 'night' && this.forecast(this.night) === 'rain') ? 1 : 0; this.rainK += clamp(wantRain - this.rainK, -dt / 20, dt / 20);
    this.moveLoose(dt); this.fallTrees(dt);
    if (this.phase === 'day') { if (this.t > 13) this.dawnOver(); return; }
    this.me.tick(dt, this.input);
    if (this.mate && this.phase !== 'winter') this.mate.tick(dt, this.helper.think(dt));
    if (this.wolf && this.phase !== 'winter') this.wolf.tick(dt);
    if (this.phase === 'flood') this.floes(dt);
    if (this.phase === 'winter') this.winterTick(dt);
    else if (this.t > NIGHT) this.sleep(true);
    else if (!this.warned && this.t > NIGHT - 30) { this.warned = true; this.ev.push({ k: 'dawn' }); }
  }
  sleep(late) {
    if (this.phase !== 'night' && this.phase !== 'flood') return;
    if (this.phase === 'flood') { if (this.t > NIGHT) { this.measure(); this.news = arrivals(this); this.finish(); } return; }
    this.me.home(); this.after = 'night'; this.phase = 'day'; this.t = 0; this.warned = false; this.ev.push({ k: 'sleep', late });
  }
  hurt() { this.ev.push({ k: 'bitten' }); this.me.mouth = null; this.bites = (this.bites || 0) + 1; if (this.phase === 'flood') { this.me.home(); this.me.stun = 5; } else this.sleep(true); }
  measure() { this.m = measure(this); return this.m; }
  dawnOver() {
    this.measure(); const news = arrivals(this); this.t = 0; this.me.home();
    if (this.free) { this.night++; this.phase = 'night'; this.regrow(0.12); this.startNight(news); return; }
    if (this.night >= AUTUMN || this.early) { this.early = false; return this.freeze(news); }
    this.night++; this.phase = 'night'; this.startNight(news);
  }
  startNight(news) {
    if (this.night >= 2 && !this.wolf) this.wolf = new Wolf(this);
    if (this.wolf) this.wolf.rest();
    if (!this.mate && this.night >= 3 && this.door > 1.05) { this.mate = new Beaver(this, DOOR.x - 14, streamY(DOOR.x - 14)); this.helper = new Helper(this, this.mate, { pace: 0.62 }); this.ev.push({ k: 'mate' }); }
    if (this.mate) { this.mate.wakeAt(DOOR.x - 2, DOOR.y); this.helper.reset(); }
    this.ev.push({ k: 'night', n: this.night, news }); this.saved = this.save();
  }
  freeze(news) {
    const frozen = this.door < NEED - 0.03, hungry = this.food < FOOD;
    if (frozen || hungry) { this.phase = 'over'; this.ending = frozen ? 'frozen' : 'hungry'; this.ev.push({ k: 'over', why: this.ending }); return; }
    this.phase = 'winter'; this.t = 0; this.moon = 1; this.eaten = false; this.me.home(); this.me.breath = 1; this.level = this.water.H[this.at(DOOR.x, DOOR.y)]; this.ev.push({ k: 'winter', news, moon: 1 });
  }
  // under the ice: out of the door, along the bottom to the larder, and back with something to eat
  winterTick(dt) {
    const b = this.me, home = Math.hypot(b.x - DOOR.x, b.y - DOOR.y) < 1.6;
    if (home) b.breath = Math.min(1, b.breath + dt * 0.8); else b.breath -= dt / 34;
    if (b.breath <= 0) { b.home(); b.breath = 1; b.mouth = null; this.ev.push({ k: 'gasp' }); }
    if (this.moon === 2) { // the pond is leaking under the ice
      if (this.mended && home) { this.moon = 3; this.food = Math.max(3, this.food - 4); this.ev.push({ k: 'moon', moon: 3 }); }
      return;
    }
    if (home && b.mouth && b.mouth.kind === 'top') {
      b.mouth = null; this.food = Math.max(0, this.food - 1); this.ev.push({ k: 'ate', moon: this.moon });
      if (this.moon >= 3) this.thaw(); else { this.moon = 2; this.food = Math.max(3, this.food - 3); this.openHole(); this.ev.push({ k: 'moon', moon: 2 }); }
    }
  }
  openHole() {
    // the wettest stretch of dam works loose; nothing has been sealed there since autumn
    let best = null; for (const s of this.sticks) { const v = this.depthAt(s.x - 1.2, s.y); if (!best || v > best.v) best = { v, x: s.x, y: s.y }; }
    this.hole = best || { x: DAM_X, y: streamY(DAM_X) }; this.mended = false;
    for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const k = this.at(this.hole.x + i * DX, this.hole.y + j * DX); this.water.seal[k] = 0; }
  }
  // spring: the ice breaks up and comes down on the water
  floes(dt) {
    const F = this.floe || (this.floe = { next: 30, list: [] });
    if (this.t > F.next && this.t < NIGHT * 0.8) { F.next += 50; const y = valleyY(DAM_X) + (this.rand() - 0.5) * 11; F.list.push({ x: 74, y: streamY(74) * 0.4 + y * 0.6, ty: y, a: this.rand() * 6, r: 1.1 + this.rand() * 0.5, s: 1 }); this.ev.push({ k: 'floe', x: 74, y }); }
    for (const f of F.list) {
      if (f.s < 1) { f.s -= dt * 0.25; continue; }
      f.x += dt * 1.7; f.y += (f.ty - f.y) * dt * 0.12; f.a += dt * 0.15;
      if (f.x > DAM_X - 1.7) { f.s = 0.99; const hit = this.sticks.filter((s) => Math.hypot(s.x - DAM_X, s.y - f.y) < 2.1).sort((a, b) => b.z - a.z).slice(0, 3); for (const s of hit) this.removeStick(s, 'washed'); this.ev.push({ k: 'crash', x: f.x, y: f.y, n: hit.length }); }
    }
    F.list = F.list.filter((f) => f.s > 0);
  }
  thaw() { this.floe = null;  this.phase = 'flood'; this.t = 0; this.food = 0; this.regrow(0.25); this.me.home(); if (this.mate) { this.mate.wakeAt(DOOR.x - 2, DOOR.y); this.helper.reset(); } if (this.wolf) this.wolf.rest(); this.ev.push({ k: 'flood' }); this.saved = this.save(); }
  finish() {
    if (this.door < 1.2) { this.phase = 'over'; this.ending = 'washed'; this.ev.push({ k: 'over', why: 'washed' }); return; }
    this.phase = 'over'; this.ending = 'home'; this.kits = 3; this.measure(); this.ev.push({ k: 'over', why: 'home' });
  }
  stay() { this.free = true; this.phase = 'night'; this.night = AUTUMN + 2; this.t = 0; this.ending = null; this.regrow(0.6); this.startNight([]); }
  regrow(p) { for (const t of this.trees) if (t.state === 'stump' && t.kind !== 'spruce' && this.rand() < p) { t.state = 'up'; t.kind = 'willow'; t.cut = 0; t.left = null; t.s = 0.7 + this.rand() * 0.3; t.sprout = true; } }

  // ---- trees and loose wood ----
  chew(t, dt, b) {
    t.cut += dt / (TREES[t.kind].chew * t.s); t.by = b;
    if (t.cut >= 1) { t.state = 'falling'; t.ft = 0; t.dir = Math.atan2(b.y - t.y, b.x - t.x); this.ev.push({ k: 'creak', x: t.x, y: t.y, t }); }
  }
  fallTrees(dt) {
    for (const t of this.trees) if (t.state === 'falling') {
      t.ft += dt; const T = t.kind === 'willow' ? 0.9 : 2.1;
      if (t.ft > T) {
        const h = TREES[t.kind].h * t.s, c = Math.cos(t.dir), s = Math.sin(t.dir); t.state = 'down'; t.left = [];
        const def = TREES[t.kind], n = def.logs + def.tops;
        for (let i = 0; i < n; i++) { const r = h * (0.12 + 0.8 * (i + 0.5) / n), side = i >= def.logs ? ((i % 2) * 2 - 1) * 0.5 : 0; t.left.push({ kind: i < def.logs ? 'log' : 'top', x: t.x + c * r - s * side, y: t.y + s * r + c * side, i }); }
        const mid = { x: t.x + c * h * 0.5, y: t.y + s * h * 0.5 }, wet = this.depthAt(mid.x, mid.y) > 0.2;
        this.ev.push({ k: 'fell', t, x: mid.x, y: mid.y, wet });
        for (const b of [this.me, this.mate]) if (b && t.kind !== 'willow' && !b.under) { const u = (b.x - t.x) * c + (b.y - t.y) * s, v = -(b.x - t.x) * s + (b.y - t.y) * c; if (u > -0.3 && u < h * 0.95 && Math.abs(v) < 0.75) { b.stun = 2.6; b.mouth = null; if (b === this.me) this.ev.push({ k: 'bonk' }); } }
      }
    }
  }
  moveLoose(dt) {
    const w = this.water;
    for (let i = this.loose.length - 1; i >= 0; i--) {
      const l = this.loose[i], d = this.depthAt(l.x, l.y); l.float = d > 0.12;
      if (l.float) { const k = this.at(l.x, l.y), dd = Math.max(0.15, w.d[k]); l.vx += ((w.qx[k] + w.qx[k - 1]) / 2 / dd - l.vx) * dt * 2; l.vy += ((w.qy[k] + w.qy[k - NX]) / 2 / dd - l.vy) * dt * 2; const nx = l.x + l.vx * dt, ny = l.y + l.vy * dt; if (this.depthAt(nx, ny) > 0.06) { l.x = nx; l.y = ny; } l.z = this.topAt(l.x, l.y) + d - 0.03; } else l.z = this.topAt(l.x, l.y) + 0.08;
      if (l.x > LX - 5) this.loose.splice(i, 1);
    }
  }

  // ---- keeping ----
  save() {
    return { v: 1, seed: this.seed, night: this.night, phase: this.phase, food: this.food, placed: this.placed, met: this.met, free: !!this.free, mate: !!this.mate, bites: this.bites || 0,
      sticks: this.sticks.map((s) => [+s.x.toFixed(2), +s.y.toFixed(2), +s.a.toFixed(2), s.kind === 'log' ? 0 : 1]), loose: this.loose.map((s) => [+s.x.toFixed(1), +s.y.toFixed(1), +s.a.toFixed(2), s.kind === 'log' ? 0 : 1]),
      trees: this.trees.filter((t) => t.state !== 'up' || t.sprout || t.cut).map((t) => [t.id, t.state === 'falling' ? 'down' : t.state, +t.dir.toFixed(2), +t.cut.toFixed(2), t.left ? t.left.map((p) => p.i) : 0, t.sprout ? +t.s.toFixed(2) : 0]),
      d: pack(this.water.d, 200), seal: pack(this.water.seal, 60) };
  }
  static load(o) {
    const w = new World({ seed: o.seed }); w.night = o.night; w.food = o.food; w.met = o.met; w.free = o.free; w.bites = o.bites;
    for (const [x, y, a, k] of o.sticks) w.addStick(x, y, a, k ? 'top' : 'log');
    for (const [x, y, a, k] of o.loose) w.drop(k ? 'top' : 'log', x, y, a);
    for (const [id, st, dir, cut, left, sp] of o.trees) {
      const t = w.trees[id]; if (sp) { t.kind = 'willow'; t.s = sp; t.sprout = true; } t.dir = dir; t.cut = cut;
      if (st === 'down') { t.state = 'falling'; t.ft = 99; w.fallTrees(0); if (left) t.left = t.left.filter((p) => left.includes(p.i)); } else t.state = st;
    }
    unpack(o.d, w.water.d, 200); w.water.a0.set(w.water.i0); w.water.a1.set(w.water.i1); unpack(o.seal, w.water.seal, 60); w.placed = o.placed; w.ev.length = 0;
    if (o.mate) { w.mate = new Beaver(w, DOOR.x - 2, DOOR.y); w.helper = new Helper(w, w.mate, { pace: 0.62 }); }
    if (o.night >= 2) w.wolf = new Wolf(w);
    w.phase = o.phase === 'flood' ? 'flood' : 'night'; w.water.step(1 / 20); w.findSafe(); w.measure(); w.saved = o; return w;
  }
}
