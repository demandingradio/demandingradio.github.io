// One beaver. It walks badly, swims well, and does everything with its mouth.
import { DOOR, DX, NX, LX, LY, clamp } from './terrain.js';
import { LARDER, TREES } from './world.js';
const turn = (a, b) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };

export class Beaver {
  constructor(w, x, y) { this.w = w; this.x = x; this.y = y; this.z = 0; this.a = 0; this.v = 0; this.vz = 0; this.mouth = null; this.mode = 'swim'; this.under = 0; this.work = 0; this.doing = null; this.stun = 0; this.breath = 1; this.slap = 0; this.pitch = 0; this.place(); }
  place() { const d = this.w.depthAt(this.x, this.y); this.z = this.w.topAt(this.x, this.y) + Math.max(0, d - 0.16); }
  home() { this.x = DOOR.x; this.y = DOOR.y; this.a = -1.2; this.v = 0; this.doing = null; this.under = 0; this.place(); }
  wakeAt(x, y) { this.x = x; this.y = y; this.mouth = null; this.doing = null; this.stun = 0; this.place(); }
  get inWater() { return this.mode !== 'walk'; }
  // the one thing E would do here
  focus() {
    const w = this.w, fx = Math.cos(this.a), fy = Math.sin(this.a), near = (x, y, r) => { const dx = x - this.x, dy = y - this.y, d = Math.hypot(dx, dy); if (d > r) return 0; return (1.4 - d / r) * (d < 0.5 ? 1.2 : 1 + 0.55 * (dx * fx + dy * fy) / d); };
    if (w.phase === 'winter') { if (this.mouth && this.mouth.kind === 'mud') { const x = this.x + fx, y = this.y + fy; return { k: 'pack', x, y, ok: w.water.dam[w.at(x, y)] > 0.02 }; } if (!this.mouth && near(LARDER.x, LARDER.y, 2.6)) return { k: 'eat', x: LARDER.x, y: LARDER.y }; return null; }
    if (this.mouth) {
      const m = this.mouth;
      if (m.kind === 'mud') { const x = this.x + fx * 0.9, y = this.y + fy * 0.9; return { k: 'pack', x, y, ok: w.water.dam[w.at(x, y)] > 0.02 || w.water.dam[w.at(this.x, this.y)] > 0.02 }; }
      if (m.kind === 'top' && near(LARDER.x, LARDER.y, 3.2)) return { k: 'store', x: LARDER.x, y: LARDER.y };
      return { k: 'lay', x: this.x + fx * 1.05, y: this.y + fy * 1.05, a: this.a + Math.PI / 2, kind: m.kind };
    }
    let best = null, bs = 0; const see = (s, f) => { if (s > bs) { bs = s; best = f; } };
    for (const l of w.loose) see(near(l.x, l.y, 1.7) * 1.3, { k: 'take', l, x: l.x, y: l.y, kind: l.kind });
    for (const t of w.trees) {
      if (Math.abs(t.x - this.x) > 16 || Math.abs(t.y - this.y) > 16) continue;
      if (t.state === 'up') see(near(t.x, t.y, 1.35 + TREES[t.kind].r), { k: 'gnaw', t, x: t.x, y: t.y });
      else if (t.state === 'down') for (const p of t.left) see(near(p.x, p.y, 1.6) * 1.15, { k: 'cut', t, p, x: p.x, y: p.y, kind: p.kind });
    }
    if (!best && near(DOOR.x, DOOR.y, 1.8) && w.phase === 'night' && (w.placed > 0 || w.night > 1)) return { k: 'sleep', x: DOOR.x, y: DOOR.y };
    return best;
  }
  tick(dt, inp) {
    const w = this.w; if (this.stun > 0) { this.stun -= dt; this.v = 0; this.doing = null; this.place(); return; }
    this.slap = Math.max(0, this.slap - dt);
    const winter = w.phase === 'winter', bed = w.topAt(this.x, this.y), d = w.depthAt(this.x, this.y);
    this.mode = d > 0.3 ? 'swim' : 'walk';
    const f = this.focus(); this.at = f;
    // ---- hands busy ----
    let busy = false;
    if (inp.act && f) {
      const need = f.k === 'gnaw' ? 0 : f.k === 'cut' ? 0.75 : f.k === 'take' ? 0.25 : f.k === 'pack' ? 0.45 : f.k === 'lay' ? 0.4 : f.k === 'sleep' ? 0.9 : 0.3;
      if (this.doing !== f.k) { this.doing = f.k; this.work = this.wait ? -9 : 0; }
      if (!this.wait) {
        busy = true;
        if (f.k === 'gnaw') { w.chew(f.t, dt, this); if (f.t.state !== 'up') this.wait = true; this.work = f.t.cut; } else { this.work += dt; if (this.work >= need) { this.do(f); this.work = 0; this.wait = true; } }
        this.a += turn(this.a, Math.atan2(f.y - this.y, f.x - this.x)) * Math.min(1, dt * 8) * (f.k === 'lay' || f.k === 'pack' ? 0 : 1);
      }
    } else if (inp.mud && !this.mouth && (d > 0.1)) {
      if (this.doing !== 'dig') { this.doing = 'dig'; this.work = 0; } busy = true; this.work += dt; if (this.work > 0.9) { this.mouth = { kind: 'mud' }; this.work = 0; w.ev.push({ k: 'mud', by: this, x: this.x, y: this.y }); }
    } else { this.doing = null; this.work = 0; }
    if (!inp.act) this.wait = false;
    if (inp.pull && !this.mouth && !winter) { const k = w.at(this.x + Math.cos(this.a) * 0.9, this.y + Math.sin(this.a) * 0.9), l = w.stack.get(k); if (l && l.length && !this.pulled) { const s = l[l.length - 1]; w.removeStick(s, 'pulled'); this.mouth = { kind: s.kind }; this.pulled = true; w.ev.push({ k: 'pull', x: s.x, y: s.y }); } } else if (!inp.pull) this.pulled = false;
    if (inp.slap && this.mode === 'swim' && this.slap <= 0 && !this.under) { this.slap = 0.9; w.ev.push({ k: 'slap', x: this.x, y: this.y }); }
    // ---- moving ----
    const mag = Math.min(1, Math.hypot(inp.x || 0, inp.y || 0)), load = this.mouth ? (this.mouth.kind === 'mud' ? 0.9 : 1) : 0;
    let top = this.mode === 'swim' ? 3.5 - 0.5 * load : 2.7 - 1.05 * load; if (inp.dive && this.mode === 'walk') top *= 1.35; if (busy) top = 0;
    if (mag > 0.05 && !busy) { const want = Math.atan2(inp.y, inp.x); this.a += clamp(turn(this.a, want), -dt * 6.5, dt * 6.5); }
    this.v += (top * mag * (mag > 0.05 ? Math.max(0.15, Math.cos(turn(this.a, Math.atan2(inp.y || 0, inp.x || 0)))) : 0) - this.v) * Math.min(1, dt * (this.mode === 'swim' ? 3.2 : 8));
    let vx = Math.cos(this.a) * this.v, vy = Math.sin(this.a) * this.v;
    if (this.mode === 'swim') { const k = w.at(this.x, this.y), q = w.water, dd = Math.max(0.3, q.d[k]), s = this.under > 0.5 ? 0.25 : 0.55; vx += clamp((q.qx[k] + q.qx[k - 1]) / 2 / dd, -2, 2) * s; vy += clamp((q.qy[k] + q.qy[k - NX]) / 2 / dd, -2, 2) * s; }
    const nx = clamp(this.x + vx * dt, 4, LX - 8), ny = clamp(this.y + vy * dt, 4, LY - 4), rise = (w.topAt(nx, ny) - bed) / Math.max(0.001, Math.hypot(nx - this.x, ny - this.y));
    const ok = winter ? w.depthAt(nx, ny) > 0.55 || w.depthAt(nx, ny) > d : true;
    if (ok) { const s = this.mode === 'walk' && rise > 0.6 ? 0.6 / rise : 1; this.x += (nx - this.x) * s; this.y += (ny - this.y) * s; }
    // trunks are solid
    for (const t of w.trees) if (t.state === 'up' && Math.abs(t.x - this.x) < 1 && Math.abs(t.y - this.y) < 1) { const dx = this.x - t.x, dy = this.y - t.y, r = Math.hypot(dx, dy) || 0.01, R = 0.42 + TREES[t.kind].r * t.s; if (r < R) { this.x = t.x + dx / r * R; this.y = t.y + dy / r * R; } }
    // ---- up and down ----
    const b2 = w.topAt(this.x, this.y), d2 = w.depthAt(this.x, this.y), surf = b2 + d2;
    const wantUnder = d2 > 0.55 && (inp.dive || winter) ? 1 : 0;
    this.under += clamp(wantUnder - this.under, -dt * 2, dt * 2);
    const lowest = b2 + 0.16, floatZ = surf - 0.17, depthZ = winter ? Math.max(lowest, Math.min(surf - 1.12, b2 + d2 * 0.4)) : lowest;
    const zt = this.mode === 'walk' && d2 < 0.3 ? Math.max(b2 + 0.02, 0) : floatZ + (depthZ - floatZ) * this.under;
    this.z += (zt - this.z) * Math.min(1, dt * 10);
    if (!winter) { this.breath = this.under > 0.6 ? this.breath - dt / 45 : Math.min(1, this.breath + dt * 0.5); if (this.breath < 0) this.breath = 0; }
  }
  do(f) {
    const w = this.w;
    if (f.k === 'take') { const i = w.loose.indexOf(f.l); if (i >= 0) { w.loose.splice(i, 1); this.mouth = { kind: f.l.kind }; w.ev.push({ k: 'take', by: this, x: f.x, y: f.y }); } }
    else if (f.k === 'cut') { const i = f.t.left.indexOf(f.p); if (i >= 0) { f.t.left.splice(i, 1); this.mouth = { kind: f.p.kind }; if (!f.t.left.length) f.t.state = 'stump'; w.ev.push({ k: 'snip', by: this, x: f.x, y: f.y }); } }
    else if (f.k === 'lay') { w.addStick(f.x, f.y, f.a, this.mouth.kind, this); this.mouth = null; }
    else if (f.k === 'pack') { w.packMud(f.x, f.y, this); this.mouth = null; }
    else if (f.k === 'store') { w.food++; this.mouth = null; w.ev.push({ k: 'store', by: this, n: w.food }); }
    else if (f.k === 'eat') { this.mouth = { kind: 'top' }; w.ev.push({ k: 'take', by: this, x: f.x, y: f.y }); }
    else if (f.k === 'sleep' && this === w.me) w.sleep(false);
  }
}
