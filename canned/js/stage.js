// The stage manager. Keeps time, listens to the one button, and lets the play be written as a play.
// Nothing in here draws or makes a sound: it asks `view` to, so the whole show can also run on its own for testing.
export class End extends Error { constructor(id, note = {}) { super(id); this.id = id; this.note = note; } }

const REST = { x: 0, y: 0, face: 0, px: 0, py: 0, lid: 0.12, brow: 0, smile: 0, open: 0, tilt: 0, arm: 0, up: 1 };
export class Stage {
  constructor(view) {
    this.view = view; this.t = 0; this.pace = 1; this.waiting = []; this.held = false; this.heldT = 0; this.pressId = 0; this.seen = 0; this.onAir = false; this.speak = false;
    this.count = { lord: 0, iris: 0, butler: 0, joan: 0, total: 0 }; this.words = []; this.longest = 0; this.quips = 0; this.once = {};
    const a = (o) => ({ ...REST, on: true, prop: '', talk: 0, ...o, to: { ...REST, ...o } });
    this.cast = { lord: a({ x: 225, y: 0, face: 0.5 }), iris: a({ x: 545, face: -0.6 }), butler: a({ x: 930, face: -0.7, on: false }), you: a({ x: 640, on: false, face: -0.3 }) };
    this.set = { curtain: 1, light: 0, flash: 0, bowls: 0, dead: 0, trolley: 0, geese: [], hour: 0, booth: 0, swap: 0, boom: 400, year: 0, letter: 0, shake: 0, cleaner: -1, plaque: 0, broken: 0 };
  }
  // ---- time ----
  tick(dt) {
    this.t += dt; if (this.held) this.heldT += dt;
    for (const n in this.cast) { const c = this.cast[n], k = 1 - Math.exp(-dt * 13); for (const p in REST) if (p !== 'x') c[p] += (c.to[p] - c[p]) * k; const dx = c.to.x - c.x, st = (c.pace || 260) * dt; c.walk = Math.abs(dx) > 1 ? (c.walk || 0) + dt : 0; c.x += Math.abs(dx) < st ? dx : Math.sign(dx) * st; }
    for (const g of this.set.geese) { g.x += Math.max(-g.v * dt, Math.min(g.v * dt, g.to - g.x)); g.honk = Math.max(0, (g.honk || 0) - dt); }
    const go = this.waiting.filter((w) => this.t >= w.end || w.pred()); if (go.length) { this.waiting = this.waiting.filter((w) => !go.includes(w)); for (const w of go) w.done(w.pred()); }
  }
  until(pred, max = 1e9) { return pred() ? Promise.resolve(true) : new Promise((done) => this.waiting.push({ pred, end: this.t + max, done })); }
  // ---- the button ----
  press() { if (this.held) return; this.held = true; this.heldT = 0; this.pressId++; if (!this.speak) this.view.laugh(true); }
  release() { if (!this.held) return; this.held = false; this.longest = Math.max(this.longest, this.heldT); if (!this.speak) this.view.laugh(false); }
  // ---- the cast ----
  pose(who, o) { const c = this.cast[who]; if ('on' in o) c.on = o.on; if ('prop' in o) c.prop = o.prop; if ('pace' in o) c.pace = o.pace; for (const k in o) if (k in REST) c.to[k] = o[k]; if ('at' in o) { c.x = c.to.x = o.at; } }
  look(who, at) { const me = this.cast[who], L = { you: [0, 0, 0.1], lord: [-0.9, -0.9, 0.2], iris: [0.7, 0.8, 0], door: [0.9, 1, 0], up: [0.1, 0.1, -1], down: [0.1, 0.1, 1], away: [0.8, 0.7, -0.4] }[at] || [0, 0, 0]; let [f, px, py] = L; if (at in this.cast) { f = Math.sign(this.cast[at].x - me.x) * 0.75; px = f; } this.pose(who, { face: f, px, py }); }
  all(fn) { for (const n in this.cast) if (this.cast[n].on) fn(n); }
  async walk(who, x, pace = 260) { this.pose(who, { x, pace, face: Math.sign(x - this.cast[who].x) * 0.8, px: Math.sign(x - this.cast[who].x) }); await this.until(() => Math.abs(this.cast[who].x - x) < 2, 9); }
  sfx(n, o) { this.view.sfx(n, o); }
  // a silence. If you laugh into it, that counts
  async wait(s) { this.seen = this.pressId; if (await this.until(() => this.pressId > this.seen, s)) return this.laughing(null, ''); return { n: 0, dur: 0 }; }
  async beat(s) { await this.until(() => false, s); }
  // everybody stops for the laugh, because that's what you do
  async laughing(who, word) {
    const r = { n: 0, dur: 0, word }, c = this.cast[who]; if (c && !this.speak) { c.talk = 0; this.look(who, 'you'); this.pose(who, { lid: 0, brow: 0.35 }); }
    do { this.seen = this.pressId; r.n++;
      if (await this.until(() => !this.held, 1.3) === false && this.onAir) { this.all((n) => { if (n !== 'you') { this.look(n, 'you'); this.pose(n, { lid: 0 }); } });
        const say = async (t, s) => { if (this.held) await this.over('joan', 'JOAN', t, s); };
        await this.until(() => !this.held, 2.6); await say('That’s plenty.', 3); await say('You can let go now.', 3); await say('Let go.', 2.6); if (this.held && this.long) await this.long(); }
      else if (!this.onAir) await this.until(() => !this.held, 60);
      r.dur += this.heldT; } while (await this.until(() => this.pressId > this.seen, 0.55));
    r.big = r.dur > 1.5; if (this.onAir) { this.count.total++; if (who) this.count[who] = (this.count[who] || 0) + 1; if (word) this.words.push(word); }
    await this.beat(0.25); return r;
  }
  // somebody talking over a laugh that won't stop. True if you're still holding at the end of it
  async over(who, label, text, s) { const rec = this.view.clip?.(label, text); this.view.caption(who, label, text); if (rec) this.view.speak(rec, 0, who, false, true); if (!await this.until(() => !this.held, Math.max(s, rec ? rec.dur + 0.7 : 0))) return true; this.view.hush?.(); return false; }
  // one line. Words arrive at the speed of talking; a laugh stops it dead wherever it had got to
  async line(who, label, text, { pause = 1.35, pace = 1, stop = false, look, keep = false } = {}) {
    const c = this.cast[who], words = text.split(' '), out = { n: 0, dur: 0, cut: false, word: '' }; if (look) this.look(who, look); this.seen = this.pressId; if (who !== 'joan' && c) this.set.boom = c.to.x; let shown = '';
    const add = (r) => { out.n += r.n; out.dur += r.dur; out.big = out.dur > 1.5; out.word = r.word || out.word; }, hit = () => this.pressId > this.seen;
    const rec = this.view.clip?.(label, text), at = rec && rec.w; let t0 = null, again = -1;
    for (let i = 0; i < words.length; i++) {
      const w = words[i], last = i === words.length - 1; if (again !== i) shown += (i ? ' ' : '') + w; this.view.caption(who, label, shown, text); if (c) c.talk = 1;
      // a recorded actor: the caption follows the voice. A word you laughed over gets said again
      if (rec) {
        if (t0 === null) { t0 = this.t - at[i * 2]; this.view.speak(rec, at[i * 2], who, who === 'iris' && this.set.booth > 0); }
        if (await this.until(hit, t0 + (last ? rec.dur : at[i * 2 + 1]) - this.t)) {
          const over = this.t - t0 > at[i * 2] * 0.3 + at[i * 2 + 1] * 0.7;
          if (!last) { this.view.hush(); t0 = null; out.cut = true; this.view.caption(who, label, shown.replace(/[.,]$/, '') + ' —', text); }
          add(await this.laughing(who, w)); if (stop) break; if (!last && !over && again !== i) { again = i; i--; } continue;
        }
        if (last) break; if (c && at[i * 2 + 2] - at[i * 2 + 1] > 0.09) c.talk = 0;
        if (await this.until(hit, t0 + at[i * 2 + 2] - this.t)) { this.view.hush(); t0 = null; add(await this.laughing(who, w)); }
        continue;
      }
      this.view.voice(who, w, i, words.length, text);
      const d = (0.115 + 0.034 * w.length) / pace / this.pace; if (await this.until(hit, d)) { if (!last) { out.cut = true; this.view.caption(who, label, shown.replace(/[.,]$/, '') + ' —', text); } add(await this.laughing(who, w)); if (stop) break; }
      if (/[.,?!…:]$/.test(w) && !last) { if (c) c.talk = 0; if (await this.until(hit, /,$/.test(w) ? 0.2 : 0.48)) add(await this.laughing(who, w)); }
    }
    if (c) c.talk = 0; if (!out.n || out.cut) { if (await this.until(() => this.pressId > this.seen, pause + (keep ? 1 : 0))) add(await this.laughing(who, words.at(-1))); }
    if (c && out.n) this.pose(who, { lid: 0.12, brow: 0 });
    if (out.n > 5 && !this.once.morse && this.onAir) { this.once.morse = 1; await this.line('joan', 'JOAN', 'Is that Morse code?'); }
    return out;
  }
}
