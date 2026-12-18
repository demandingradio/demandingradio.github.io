// A careful signalman who does whatever the advice says, at a human pace.
// Drives the title screen, and the headless tests.
import { advice } from './advice.js';

export class Autopilot {
  constructor(w, { pace = 0.9 } = {}) { this.w = w; this.pace = pace; this.taps = []; this.busy = { west: 0, east: 0 }; this.next = 0; }
  tapCode(side, code) {
    let t = this.w.t;
    code.forEach((n, gi) => { if (gi) t += 0.75; for (let i = 0; i < n; i++) { this.taps.push({ at: t, side }); t += 0.22; } });
    this.taps.sort((a, b) => a.at - b.at);
    this.busy[side] = t + 1.8;
  }
  tick() {
    const w = this.w;
    while (this.taps.length && this.taps[0].at <= w.t) w.tap(this.taps.shift().side);
    if (w.t < this.next) return;
    for (const a of advice(w)) {
      const act = a.act;
      if (!act || act.optional) continue;
      if (act.tap) { if (w.t < this.busy[act.tap] || w.taps[act.tap].busy) continue; this.tapCode(act.tap, act.code); }
      else if (act.lever) w.pull(act.lever);
      else if (act.handle) w.turnHandle(act.handle, act.pos);
      this.next = w.t + this.pace;
      return a;
    }
  }
}
