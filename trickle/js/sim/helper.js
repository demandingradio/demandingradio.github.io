// A beaver that works by itself. It is your mate in the game, and the tester that proves a year can be won.
import { NX, NY, DX, DAM_X, DOOR, streamY, valleyY, clamp } from './terrain.js';
import { LARDER, TREES, FOOD } from './world.js';

export class Helper {
  constructor(w, b, o = {}) { this.w = w; this.b = b; this.pace = o.pace || 1; this.larder = !!o.larder; this.sleeps = !!o.sleeps; this.goal = o.goal || 1.9; this.reset(); }
  reset() { this.job = null; this.wait = 0; this.stuck = 0; this.lx = 0; this.ly = 0; this.ct = 0; this.bad = new Map(); }
  // height of the crest across the narrows, one figure per half metre
  crest() {
    const w = this.w, out = []; const i0 = Math.round((DAM_X - 1.6) / DX), i1 = Math.round((DAM_X + 1.6) / DX);
    for (let j = 4; j < NY - 4; j++) { let m = -9; for (let i = i0; i <= i1; i++) { const k = j * NX + i; m = Math.max(m, w.bed[k] + w.water.dam[k]); } out.push({ y: (j + 0.5) * DX, z: m }); }
    return out;
  }
  lowest() {
    const doorBed = this.w.bed[this.w.at(DOOR.x, DOOR.y)], want = doorBed + this.goal; let best = null;
    // the lowest stick-length of crest, wherever it is
    const c = this.crest().filter((q) => Math.abs(q.y - valleyY(DAM_X)) < 20);
    for (let i = 2; i < c.length - 2; i++) { const m = (c[i - 2].z + c[i - 1].z + c[i].z + c[i + 1].z + c[i + 2].z) / 5; if (m < want && (!best || m < best.m)) best = { y: c[i].y, m }; }
    return best;
  }
  leak() { // the worst bare place under water
    const w = this.w; let best = null;
    for (const k of w.stack.keys()) { const s = Math.abs(w.water.sx[k]) + Math.abs(w.water.sy[k]); if (s > 0.02 && w.water.seal[k] < 0.6 && (!best || s > best.s)) best = { s, x: ((k % NX) + 0.5) * DX, y: ((k / NX | 0) + 0.5) * DX }; }
    return best;
  }
  source(top) {
    const w = this.w, b = this.b; let best = null, bs = 1e9;
    const see = (x, y, extra, o) => { if (this.bad.has(o.id)) return; const cost = Math.hypot(x - b.x, y - b.y) * 0.5 + Math.hypot(x - DAM_X, y - streamY(DAM_X)) * 0.6 + extra + w.safeAt(x, y) * (w.night > 1 ? 1.5 : 0.5); if (cost < bs) { bs = cost; best = { x, y, o }; } };
    for (const l of w.loose) if ((!top || l.kind === 'top') && l.x < 150) see(l.x, l.y, 0, { k: 'take', id: 'l' + l.id });
    for (const t of w.trees) { if (t.state === 'down') { for (const p of t.left) if (!top || p.kind === 'top') see(p.x, p.y, 1, { k: 'cut', id: 't' + t.id + p.i }); } else if (t.state === 'up' && t.kind !== 'spruce' && !(top && t.kind === 'birch')) see(t.x, t.y, 5 + TREES[t.kind].chew * 1.5, { k: 'gnaw', t, id: 'g' + t.id }); }
    return best;
  }
  pick() {
    const w = this.w, b = this.b;
    if (b.mouth) {
      if (b.mouth.kind === 'mud') { const l = this.leak(); return l ? { k: 'pack', x: l.x, y: l.y } : { k: 'pack', x: DAM_X, y: streamY(DAM_X) }; }
      if (b.mouth.kind === 'top' && this.larder && w.phase === 'night' && w.food < FOOD && w.night >= 3) return { k: 'store', x: LARDER.x, y: LARDER.y };
      const l = this.lowest(); return l ? { k: 'lay', x: DAM_X + (Math.random() - 0.5) * 0.7, y: l.y } : { k: 'store', x: LARDER.x, y: LARDER.y };
    }
    const lk = this.leak(); if (lk && lk.s > 0.05 && w.sticks.length > 8 && w.phase !== 'flood') return { k: 'mud', x: DAM_X - 2.6, y: lk.y };
    const low = this.lowest(), needFood = this.larder && w.phase === 'night' && w.food < FOOD && w.night >= 4;
    if (!low && !needFood) return lk ? { k: 'mud', x: DAM_X - 2.6, y: lk.y } : this.sleeps ? { k: 'sleep', x: DOOR.x, y: DOOR.y } : { k: 'idle', x: DOOR.x + 12, y: streamY(DOOR.x + 12) };
    const s = this.source(needFood && (!low || w.night >= 6)); return s ? { k: 'get', x: s.x, y: s.y, o: s.o } : { k: 'idle', x: DOOR.x, y: DOOR.y };
  }
  think(dt) {
    const w = this.w, b = this.b, out = { x: 0, y: 0 };
    if (this.wait > 0) { this.wait -= dt; return out; }
    // get out from under a falling tree
    for (const t of w.trees) if (t.state === 'falling' && t.kind !== 'willow') { const c = Math.cos(t.dir), s = Math.sin(t.dir), u = (b.x - t.x) * c + (b.y - t.y) * s, v = -(b.x - t.x) * s + (b.y - t.y) * c; if (u > -1 && u < 14 && Math.abs(v) < 1.6) { const g = v < 0 ? -1 : 1; return { x: -s * g, y: c * g }; } }
    if (w.wolf && w.wolf.state === 'charge' && w.wolf.prey === b) { const e = this.toWater(); return { x: e.x, y: e.y, dive: b.mode === 'swim' }; }
    if (!this.job) { this.job = this.pick(); this.jt = 0; }
    const j = this.job; this.jt += dt; const f = b.at;
    const dx = j.x - b.x, dy = j.y - b.y, r = Math.hypot(dx, dy); let reach = 0.9;
    const done = () => { this.job = null; this.wait = (1 - this.pace) * 1.2; };
    if (j.k === 'lay') {
      // stand on the upstream side with the nose across the dam, so the stick lies along it
      const sx = j.x - 1.05, d = Math.hypot(sx - b.x, j.y - b.y); if (d > 0.45 && this.jt < 25) { out.x = (sx - b.x) / d; out.y = (j.y - b.y) / d; const m = Math.min(1, d * 0.8); out.x *= m; out.y *= m; return out; }
      if (Math.abs(b.a % 6.283) > 0.25 && Math.abs(Math.abs(b.a % 6.283) - 6.283) > 0.25 && this.jt < 28) { out.x = 0.12; return out; }
      if (!b.mouth) { done(); return out; } out.act = true; return out;
    }
    if (j.k === 'pack') { if (!b.mouth) { done(); return out; } reach = 1.3; if (r < reach || (this.jt > 18)) { if (f && f.k === 'pack' && (f.ok || this.jt > 20)) out.act = true; else { out.x = dx / r; out.y = dy / r; } return out; } }
    else if (j.k === 'mud') { if (b.mouth) { done(); return out; } if (r < 1.2 || w.depthAt(b.x, b.y) > 0.3 && r < 3) { out.mud = true; if (this.jt > 20) done(); return out; } }
    else if (j.k === 'store') { if (!b.mouth) { done(); return out; } if (r < 2.2) { if (f && f.k === 'store') out.act = true; else if (f) out.act = this.jt > 30; return out; } }
    else if (j.k === 'sleep') { if (r < 1.2) { out.act = true; return out; } }
    else if (j.k === 'idle') { if (r < 2 || this.jt > 15) { done(); this.wait = 3; return out; } }
    else if (j.k === 'get') {
      if (b.mouth) { done(); return out; }
      if (j.o.k === 'gnaw' && j.o.t.state !== 'up') { done(); this.wait = Math.max(this.wait, 0.4); return out; }
      const kinds = { gnaw: 1, cut: 1, take: 1 };
      if (r < 1.3 && f && kinds[f.k]) { out.act = !b.wait; if (this.jt > 45) { this.bad.set(j.o.id, 1); done(); } return out; }
      reach = 0.5;
    }
    this.go(out, dx, dy, r, dt); if (this.jt > 60) { if (j.o) this.bad.set(j.o.id, 1); done(); }
    return out;
  }
  go(out, dx, dy, r, dt) {
    const b = this.b; out.x = dx / r; out.y = dy / r;
    this.ct += dt; if (this.ct > 1) { if (Math.hypot(b.x - this.lx, b.y - this.ly) < 0.5) this.stuck = 0.8; this.lx = b.x; this.ly = b.y; this.ct = 0; }
    if (this.stuck > 0) { this.stuck -= dt; const t = out.x; out.x = -out.y * 0.9 + out.x * 0.4; out.y = t * 0.9 + out.y * 0.4; }
  }
  toWater() { const w = this.w, b = this.b; let best = { x: 0, y: 0 }, s = 1e9; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, v = w.safeAt(b.x + Math.cos(a) * 2, b.y + Math.sin(a) * 2); if (v < s) { s = v; best = { x: Math.cos(a), y: Math.sin(a) }; } } return best; }
}
