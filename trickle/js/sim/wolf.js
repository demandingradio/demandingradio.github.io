// It can't swim after you. That is the whole of what you need to know about it.
import { LX, LY, clamp, valleyY } from './terrain.js';
export class Wolf {
  constructor(w) { this.w = w; this.rest(); }
  rest() { const s = this.w.rand() < 0.5 ? -1 : 1; this.x = 30 + this.w.rand() * 90; this.y = clamp(valleyY(this.x) + s * 42, 5, LY - 5); this.a = 0; this.v = 0; this.state = 'roam'; this.t = 0; this.goal = null; this.hold = 25; this.prey = null; }
  tick(dt) {
    const w = this.w; this.t += dt; this.hold -= dt; let tx = this.x, ty = this.y, sp = 0;
    const prey = [w.me, w.mate].filter((b) => b && b.mode === 'walk').map((b) => ({ b, safe: w.safeAt(b.x, b.y), d: Math.hypot(b.x - this.x, b.y - this.y) })).filter((q) => q.safe > 6.5 && q.d < 46).sort((a, b) => a.d - b.d)[0];
    if (this.state === 'roam') {
      if (!this.goal || Math.hypot(this.goal.x - this.x, this.goal.y - this.y) < 2) { const x = clamp(w.me.x + (w.rand() - 0.5) * 60, 10, LX - 10), s = w.rand() < 0.5 ? -1 : 1; this.goal = { x, y: clamp(valleyY(x) + (Math.sign(this.y - valleyY(this.x)) || s) * (27 + w.rand() * 12), 5, LY - 5) }; }
      tx = this.goal.x; ty = this.goal.y; sp = 1.6;
      if (prey && this.hold < 0) { this.state = 'stalk'; this.t = 0; this.prey = prey.b; w.ev.push({ k: 'growl', x: this.x, y: this.y, me: prey.b === w.me }); }
    } else if (this.state === 'stalk') {
      const b = this.prey, d = Math.hypot(b.x - this.x, b.y - this.y); tx = b.x; ty = b.y; sp = d > 13 ? 3.4 : 0.8;
      if (b.mode !== 'walk' || w.safeAt(b.x, b.y) < 4) { this.state = 'roam'; this.goal = null; this.hold = 9; }
      else if (this.t > 5 && d < 15) { this.state = 'charge'; this.t = 0; w.ev.push({ k: 'charge', x: this.x, y: this.y, me: b === w.me }); }
    } else if (this.state === 'charge') {
      const b = this.prey, d = Math.hypot(b.x - this.x, b.y - this.y); tx = b.x; ty = b.y; sp = 5.6;
      if (w.depthAt(this.x, this.y) > 0.3 || b.mode !== 'walk' || this.t > 9) { this.state = 'roam'; this.goal = null; this.hold = 22; w.ev.push({ k: 'balked', x: this.x, y: this.y }); }
      else if (d < 0.9) { this.state = 'roam'; this.goal = null; this.hold = 60; if (b === w.me) w.hurt(); else { b.stun = 1; b.x += 0; w.mate.wakeAt(w.mate.x, w.mate.y); const h = w.helper; h.reset(); h.wait = 6; } }
    }
    const dx = tx - this.x, dy = ty - this.y, r = Math.hypot(dx, dy); if (r > 0.3) { const want = Math.atan2(dy, dx); let k = (want - this.a) % 6.283; if (k > 3.1416) k -= 6.283; if (k < -3.1416) k += 6.283; this.a += clamp(k, -dt * 4, dt * 4); }
    this.v += (sp - this.v) * Math.min(1, dt * 3); const nx = this.x + Math.cos(this.a) * this.v * dt, ny = this.y + Math.sin(this.a) * this.v * dt;
    if (w.depthAt(nx, ny) < 0.35) { this.x = nx; this.y = ny; } else this.v = 0;
  }
}
