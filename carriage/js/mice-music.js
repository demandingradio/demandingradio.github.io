// Carriage, the mice: the music in the tunnels that have a tune of their own, played on recordings of real instruments (../sounds/mice-*.m4a).
// Each tune is four layers that start together and go round together: base (what drives it), band (joins in as you get faster), tune, and drums.
// It follows your ride: slow, and you hear less of the band; off the ground, the drums stop, and slam back in when you land; in a leap through
// a car there's a slow version of the tune and nothing else, and you come out of it into the loudest part.
// A tunnel with no tune here, or whose files don't come, has the music mice-sound.js makes.
//   load(k)     fetches car k's tune (mice-make.js, as the tunnel's made). Only one is kept
//   has(k)      it's here
//   frame(o)    each picture: k the car, on: you're in its tunnel; speed; air: seconds off the ground; leap: seconds into a leap, or -1; quiet: the game's paused
//   key(i)      inside the piano: one of the thirteen notes you play by sliding, low to high. false if they haven't come
//   loud(v)     the pause card's slider
import { settings } from './settings.js';
import { clamp } from './util.js';
import { fetchScore } from './score.js';

// start, end: the seconds it goes round between (the same music is either side of each, so the join can't be heard); drop: where a leap comes out
const TUNES = {
  19: { start: 6.43579, end: 31.69895, drop: 15.90947, leap: true },
  12: { start: 3.59826, end: 31.42435, drop: 14.03304 },
  10: { start: 4.03304, end: 35.33739, drop: 15.77217 },
  9: { start: 3.77854, end: 27.19317, drop: 5.97366, leap: true },
  6: { start: 3.64941, end: 31.88471, drop: 14.23765 },
  2: { start: 6.69534, end: 32.99671, drop: 16.55836 },
}, LAYERS = ['base', 'band', 'tune', 'drums'], LOUD = 0.8, KEY = 2;

export class RideMusic {
  constructor() { this.k = 0; this.set = null; this.now = null; this.slow = null; this.pos = 0; this.air = 0; this.flying = 0; this.extra = {}; this.out = null; }
  has(k) { return !!this.set && this.k === k; }
  async load(k) {
    if (this.k === k) return; this.k = k; this.set = null; if (!TUNES[k]) return;
    const T = TUNES[k], names = LAYERS.map((n) => 'mice-' + k + '-' + n).concat(T.leap ? ['mice-' + k + '-leap'] : []);
    const got = await Promise.all(names.map((n) => fetchScore(n)));
    if (this.k !== k) return; if (got.slice(0, 4).some((b) => !b)) { this.k = 0; return; }
    this.set = { ...T, layers: got.slice(0, 4), slow: got[4] || null };
    for (const n of ['slam'].concat(k === 10 ? ['keys'] : [])) if (!this.extra[n]) this.extra[n] = await fetchScore('mice-' + n);
  }
  plug(snd) {
    if (this.out) return; const a = this.a = snd.a; this.snd = snd; this.out = a.createGain(); this.out.gain.value = LOUD * settings.music; this.out.connect(snd.master);
    // (the train sounds muffled in a leap; the tune doesn't)
    this.clear = a.createGain(); this.clear.gain.value = this.out.gain.value; this.clear.connect(a.destination);
    // (no pictures while the page is hidden, so nobody would stop it)
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.hush(0.2); });
  }
  loud(v) { if (this.out) for (const g of [this.out, this.clear]) g.gain.setTargetAtTime(LOUD * v, this.a.currentTime, 0.05); }
  one(buf, to, at, rise, loop) {
    const a = this.a, src = a.createBufferSource(), g = a.createGain(), t = a.currentTime; src.buffer = buf;
    if (loop) { src.loop = true; src.loopStart = loop.start; src.loopEnd = loop.end; }
    g.gain.setValueAtTime(rise ? 0 : 1, t); if (rise) g.gain.linearRampToValueAtTime(1, t + rise);
    src.connect(g).connect(to); src.onended = () => { src.disconnect(); g.disconnect(); }; src.start(t, at); return { src, g, from: t - at };
  }
  end(n, s) { const t = this.a.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + s); n.src.stop(t + s + 0.05); }
  // where it is in its files (it's gone round, so many times)
  get at() { if (!this.now) return this.pos; const { from, T } = this.now, x = this.a.currentTime - from; return x < T.end ? x : T.start + (x - T.start) % (T.end - T.start); }
  begin(at, rise) {
    const T = this.set, bus = this.a.createGain(); bus.connect(this.out);
    const mix = LAYERS.map((n) => { const g = this.a.createGain(); g.gain.value = n === 'band' || n === 'drums' ? 0 : 1; g.connect(bus); return g; });
    this.now = { T, mix, parts: T.layers.map((b, i) => this.one(b, mix[i], at, rise, T)), bus, from: this.a.currentTime - at, was: [] };
  }
  drop(s) { const n = this.now; if (!n) return; this.pos = this.at; for (const p of n.parts) this.end(p, s); n.parts[0].src.addEventListener('ended', () => { n.bus.disconnect(); n.mix.forEach((g) => g.disconnect()); }); this.now = null; }
  // it stops, and knows where it was
  hush(s) { this.drop(s); if (this.slow) { this.end(this.slow, s); this.slow = null; } }
  slam(v) { if (this.extra.slam) { const n = this.one(this.extra.slam, this.out, 0, 0); n.g.gain.value = v; } }
  // (quick: seconds it takes to get there)
  layer(i, v, quick) { const n = this.now; if (Math.abs((n.was[i] ?? -1) - v) < 0.02) return; n.was[i] = v; n.mix[i].gain.setTargetAtTime(v, this.a.currentTime, quick); }
  frame({ snd, k, on, speed = 0, air = 0, leap = -1, quiet = false }) {
    if (!on || !this.has(k)) { if (this.now || this.slow) this.hush(0.7); this.pos = 0; this.flying = this.air = 0; this.leapt = false; return; }
    this.plug(snd); if (quiet || this.a.state !== 'running') { this.hush(0.15); return; }
    if (leap >= 0 && this.set.slow) {
      if (this.now) this.drop(0.35);
      if (!this.slow && leap < this.set.slow.duration - 0.5) this.slow = this.one(this.set.slow, this.clear, leap, leap < 0.2 ? 0 : 0.15);
      this.leapt = true; return;
    }
    if (this.slow) { this.end(this.slow, 0.25); this.slow = null; }
    // out of the leap: everybody in at once
    if (this.leapt) { this.leapt = false; this.pos = this.set.drop; this.begin(this.pos, 0); this.layer(1, 1, 0.005); this.layer(3, 1, 0.005); this.slam(0.9); this.flying = 0; this.full = this.a.currentTime + 3; }
    if (!this.now) this.begin(this.pos, this.pos ? 0.15 : 0);
    // (a bump isn't flying: a quarter of a second off the ground is)
    const up = air > 0.25, full = this.a.currentTime < (this.full || 0);
    if (this.flying && !up) { if (this.air > 0.55) this.slam(clamp(this.air * 0.5, 0.3, 0.8)); }
    this.layer(0, up ? 0.55 : 1, up ? 0.08 : 0.01);
    this.layer(1, full ? 1 : clamp((speed - 21) / 12, 0, 1), 0.4);
    this.layer(3, up ? 0 : full ? 1 : clamp((speed - 9) / 12, 0, 1), up ? 0.05 : this.flying ? 0.004 : 0.25);
    this.flying = up; this.air = air;
  }
  key(i) {
    const b = this.extra.keys; if (!b || !this.out) return false; const t = this.a.currentTime, n = this.one(b, this.out, 0.1 + i * KEY, 0);
    n.g.gain.value = 0.55; n.g.gain.setTargetAtTime(0, t + 1.1, 0.12); n.src.stop(t + 1.7); return true;
  }
}
