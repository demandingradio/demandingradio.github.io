// Carriage: every sound of the crash. The cars going, and the three great blows to yours, are recordings (../sounds/crash-*.m4a: real drums, gongs,
// metal and glass, slowed right down, with a sub-bass drop under them); the rest is made here. It has its own way out, past the train's sounds, so
// those can be cut off dead. ear: how much gets through to you (after the crash, not much, for a while).
import { fetchScore } from './score.js';

export function crashSound(snd) {
  const a = snd.a, now = () => a.currentTime, G = (v) => { const g = a.createGain(); g.gain.value = v; return g; };
  const F = (type, f, q = 0.7) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const out = G(1), ear = F('lowpass', 20000, 0.5), lim = a.createDynamicsCompressor(), end = G(0.92);
  lim.threshold.value = -10; lim.ratio.value = 14; lim.attack.value = 0.002; lim.release.value = 0.22; lim.knee.value = 6;
  // (at the very end, whatever's too loud for the speakers is rounded off, not chopped)
  const round = a.createWaveShaper(); { const c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, y = Math.abs(x); c[i] = Math.sign(x) * (y < 0.7 ? y : 0.7 + 0.28 * Math.tanh((y - 0.7) / 0.28)); } round.curve = c; round.oversample = '2x'; }
  out.connect(ear).connect(lim).connect(end).connect(G(0.5)).connect(round).connect(a.destination);
  // the recorded blows go round the limiter, which would squash them flat
  const blows = G(1), ear2 = F('lowpass', 20000, 0.5), had = {}, going = []; blows.connect(ear2).connect(end);
  for (const n of ['car', 'hit', 'over', 'end']) fetchScore('crash-' + n).then((b) => { had[n] = b; });
  // gives back false if it never came. top: nothing above this pitch (far off)
  function blow(n, { v = 1, rate = 1, top = 20000, echo = 0 } = {}) {
    if (!had[n]) return false; const s = a.createBufferSource(), g = G(v), f = F('lowpass', top, 0.4); s.buffer = had[n]; s.playbackRate.value = rate; s.connect(f).connect(g).connect(blows);
    if (echo) { const e = G(echo); g.connect(e).connect(farIn); } s.start(); going.push({ n, s, g }); return true;
  }
  const hushed = (k, but) => { for (const q of going) if (q.n !== but) { q.g.gain.setTargetAtTime(0, now(), k); try { q.s.stop(now() + k * 8); } catch { /* it had ended */ } } going.length = 0; };
  // the open country's echo, for what happens a long way up the line
  const far = a.createConvolver(); { const n = Math.floor(a.sampleRate * 2.6), b = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * 0.14; d[i] = l * Math.exp(-i / a.sampleRate * 2.1) * (i < 900 ? i / 900 : 1); } } far.buffer = b; }
  const farIn = G(1); farIn.connect(far).connect(G(0.9)).connect(out);
  // hard metal: a sound pushed until it breaks up
  const crush = a.createWaveShaper(); { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 5) * 0.9; } crush.curve = c; } crush.connect(out);
  const all = [];
  const loop = (type, f, q = 0.7, rate = 1, to = out) => { const s = a.createBufferSource(); s.buffer = snd.noise; s.loop = true; s.playbackRate.value = rate; const b = F(type, f, q), g = G(0); s.connect(b).connect(g).connect(to); s.start(0, Math.random() * 3); all.push(s); return { s, b, g, to: (v, k = 0.1) => g.gain.setTargetAtTime(v, now(), k), hz: (v, k = 0.1) => b.frequency.setTargetAtTime(v, now(), k) }; };
  const osc = (type, f, to) => { const o = a.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); all.push(o); return o; };
  const burst = (type, f, d, v, { q = 0.8, at = 0, rise = 0.002, to = out, end: f2 } = {}) => { const t = now() + at, s = a.createBufferSource(); s.buffer = snd.noise; const b = F(type, f, q), e = G(0); if (f2) { b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); }
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + rise); e.gain.exponentialRampToValueAtTime(0.0001, t + rise + d); s.connect(b).connect(e).connect(to); s.start(t, Math.random() * 3); s.stop(t + rise + d + 0.05); };
  const tone = (type, f, f2, d, v, { at = 0, rise = 0.003, to = out } = {}) => { const t = now() + at, o = a.createOscillator(), e = G(0); o.type = type; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + rise); e.gain.exponentialRampToValueAtTime(0.0001, t + rise + d); o.connect(e).connect(to); o.start(t); o.stop(t + rise + d + 0.05); };

  // the whistle: a chord, from the front of the train, through all the cars between
  const horn = G(0), hornF = F('lowpass', 900, 0.6); horn.connect(hornF); hornF.connect(out); hornF.connect(farIn); let blowing = [];
  // the brake: steel held against steel. Several voices that waver, and the floor under them
  const sq = [2150, 2790, 3380, 4310].map((f, i) => { const g = G(0), b = F('bandpass', f, 34); const s = a.createBufferSource(); s.buffer = snd.noise; s.loop = true; s.playbackRate.value = 1.3; s.connect(b).connect(g).connect(out); s.start(0, i); all.push(s); const o = a.createOscillator(); o.frequency.value = 3.1 + i * 1.7; const w = G(f * 0.018); o.connect(w).connect(b.frequency); o.start(); all.push(o); return { g, b, f }; });
  const grind = loop('bandpass', 420, 0.8, 0.8, crush), judder = loop('lowpass', 70, 0.8, 0.8), gravel = loop('bandpass', 900, 0.4, 1.4, crush), tear = loop('bandpass', 2600, 1.2, 1.2), roar = loop('lowpass', 150, 0.6, 0.8);
  const wind = loop('bandpass', 520, 0.5, 0.7), high = loop('highpass', 3600, 0.4, 1), rain = loop('bandpass', 2600, 0.4), breath = loop('bandpass', 1050, 0.9, 1);
  const ringG = G(0), r1 = osc('sine', 3960, ringG), r2 = osc('sine', 4012, ringG); ringG.connect(lim); void r1; void r2;
  let pur = null, sliding = false; const lerpTo = (p, q, k) => p + (q - p) * k;
  const heart = () => { tone('sine', 58, 40, 0.16, 0.5, { to: lim }); tone('sine', 50, 36, 0.14, 0.34, { at: 0.27, to: lim }); };

  return {
    ear: (f, k = 0.1) => { for (const q of [ear, ear2]) q.frequency.setTargetAtTime(f, now(), k); }, heart,
    whistle(v = 0.12) { blowing = [277, 330, 415, 494, 554].map((f, i) => { const o = a.createOscillator(); o.type = i % 2 ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f * 0.94, now()); o.frequency.setTargetAtTime(f, now(), 0.12); o.connect(horn); o.start(now()); return o; }); horn.gain.setTargetAtTime(v, now(), 0.16); hornF.frequency.setTargetAtTime(1500, now(), 1.5); },
    whistleStops() { const t = now(); horn.gain.setTargetAtTime(0, t, 0.02); for (const o of blowing) { o.frequency.setTargetAtTime(120, t, 0.12); o.stop(t + 0.5); } blowing = []; },
    brake(v) { sq.forEach((s, i) => { s.g.gain.setTargetAtTime(v * [0.8, 0.55, 0.35, 0.15][i], now(), 0.25); s.b.frequency.setTargetAtTime(s.f * (0.9 + 0.12 * v), now(), 0.6); }); grind.to(v * 0.09, 0.2); judder.to(v * 1.7, 0.2); },
    // one of the cars ahead going. k: 0 far off, 1 the next one
    boom(k) {
      if (blow('car', { v: 0.1 + 0.3 * k ** 1.5, rate: 0.84 + Math.random() * 0.3, top: 260 + 11000 * k * k, echo: 0.5 * (1 - k) })) return;
      tone('sine', 78, 27, 0.9, 0.2 + 0.6 * k); burst('lowpass', 180 + 900 * k * k, 0.8, 0.1 + 0.8 * k);
    },
    // your own car: 'hit' (struck), 'over' (down on its side, and three seconds along the ground), 'end' (struck again from behind, and all of it rolling away)
    impact(which) {
      hushed(which === 'hit' ? 0.02 : 0.06); if (blow(which, { v: 1.35 })) { sliding = which === 'over'; return; } sliding = false;
      tone('sine', 96, 22, 1.5, 2.2); burst('lowpass', 2600, 0.9, 2.2, { end: 160, to: crush }); this.glass(24, 0.1, 1.2);
    },
    glass(n = 26, v = 0.1, over = 1.1) { burst('highpass', 4200, 0.45, v * 5); for (let i = 0; i < n; i++) { const at = Math.random() ** 1.6 * over; tone('sine', 2600 + Math.random() * 6200, 2500 + Math.random() * 6000, 0.05 + Math.random() * 0.22, v * (0.3 + Math.random() * 0.7), { at }); } },
    clatter(n = 10, v = 0.3) { for (let i = 0; i < n; i++) { const at = Math.random() * 1.2; burst('bandpass', 500 + Math.random() * 2200, 0.05 + Math.random() * 0.07, v * Math.random(), { q: 3, at }); } },
    // on its side, along the ground
    // (it's in the recording, if that came)
    slide(v) { if (sliding) v = 0; gravel.to(v * 0.22, 0.06); gravel.hz(500 + 900 * v, 0.2); tear.to(v * 0.4, 0.05); tear.hz(1500 + 1700 * v, 0.15); roar.to(v * 1.8, 0.08); },
    groan(v = 0.16, f = 74) { const t = now(), o = a.createOscillator(), b = F('bandpass', 420, 5), e = G(0); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.22, t + 0.9); o.frequency.linearRampToValueAtTime(f * 0.82, t + 2.3); b.frequency.setValueAtTime(320, t); b.frequency.linearRampToValueAtTime(760, t + 1); b.frequency.linearRampToValueAtTime(300, t + 2.3); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + 0.5); e.gain.exponentialRampToValueAtTime(0.0001, t + 2.4); o.connect(b).connect(e).connect(out); o.start(t); o.stop(t + 2.5); },
    ringing(v, k = 0.4) { ringG.gain.setTargetAtTime(v, now(), k); },
    air(v, k = 1) { wind.to(v * 0.3, k); high.to(v * 0.006, k); }, gust(f) { wind.hz(f, 1.4); }, rain(v, k = 1) { rain.to(v * 0.09, k); },
    breathe(v, inward) { breath.hz(inward ? 1250 : 820, 0.2); breath.to(v, inward ? 0.22 : 0.3); },
    crunch(v = 0.3) { for (let i = 0; i < 5; i++) burst('bandpass', 1800 + Math.random() * 3600, 0.03 + Math.random() * 0.04, v * (0.3 + Math.random() * 0.7), { q: 1.6, at: Math.random() * 0.14 }); burst('lowpass', 190, 0.12, v); },
    grass(v = 0.2) { burst('bandpass', 1500, 0.2, v, { q: 0.5, rise: 0.05 }); burst('lowpass', 130, 0.1, v); },
    tick(v = 0.05) { tone('sine', 2100 + Math.random() * 1700, 1900, 0.05, v); },
    drip(v = 0.05) { tone('sine', 900 + Math.random() * 500, 1700, 0.05, v); },
    bird(v = 0.03) { const f = 2700 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4), gap = 0.09 + Math.random() * 0.08; for (let i = 0; i < n; i++) tone('sine', f * (1 + (i % 2) * 0.16), f * (0.86 + Math.random() * 0.4), 0.07, v, { at: i * gap, rise: 0.012, to: i % 2 ? out : farIn }); },
    // a cat calling: a voice that opens from ee to ah and closes on oo. high: how small a cat; from: how far off it seems (1: through a wall, a way away)
    miaow({ v = 0.1, high = 1, long = 0.75, from = 0.5 } = {}) {
      const t = now() + 0.02, o = a.createOscillator(), o2 = a.createOscillator(), e = G(0), mix = G(1), wall = F('lowpass', lerpTo(7000, 3600, from), 0.4), hz = 560 * high, end2 = t + long; o.type = 'sawtooth'; o2.type = 'triangle';
      for (const q of [o, o2]) { q.frequency.setValueAtTime(hz * 0.86, t); q.frequency.linearRampToValueAtTime(hz * 1.16, t + long * 0.32); q.frequency.linearRampToValueAtTime(hz * 1.08, t + long * 0.55); q.frequency.exponentialRampToValueAtTime(hz * 0.72, end2); }
      const wob = a.createOscillator(), wg = G(hz * 0.012); wob.frequency.value = 6.5; wob.connect(wg); wg.connect(o.frequency); wg.connect(o2.frequency); wob.start(t); wob.stop(end2 + 0.1);
      for (const [k, q, f0, f1, f2] of [[1, 4, 700, 1250, 700], [1.1, 5, 2500, 1900, 1100], [0.4, 6, 3600, 3300, 2900]]) { const b = F('bandpass', f0, q), g = G(k); b.frequency.setValueAtTime(f0, t); b.frequency.linearRampToValueAtTime(f1, t + long * 0.42); b.frequency.linearRampToValueAtTime(f2, end2); o.connect(b); b.connect(g); g.connect(mix); } const low = G(0.1); o2.connect(low); low.connect(mix);
      const air = a.createBufferSource(); air.buffer = snd.noise; const ab = F('bandpass', 2400, 1.2), ag = G(0.05); air.connect(ab); ab.connect(ag); ag.connect(mix); air.start(t, Math.random() * 2); air.stop(end2 + 0.1);
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + long * 0.16); e.gain.setValueAtTime(v, t + long * 0.45); e.gain.linearRampToValueAtTime(v * 0.45, t + long * 0.75); e.gain.exponentialRampToValueAtTime(0.0001, end2); mix.connect(e); e.connect(wall); wall.connect(out); const f = G(0.5 * from); wall.connect(f); f.connect(farIn); o.start(t); o2.start(t); o.stop(end2 + 0.1); o2.stop(end2 + 0.1);
    },
    // claws on a window sill
    scrabble(v = 0.05) { for (let i = 0; i < 9; i++) burst('bandpass', 2600 + Math.random() * 1800, 0.03, v * (0.4 + Math.random() * 0.6), { q: 2.5, at: i * 0.075 + Math.random() * 0.04 }); },
    // purring, as they go by: a low rough breath, in and out, twenty-five beats to the second
    purr(v) {
      if (!pur) { if (!(v > 0)) return; const s = a.createBufferSource(), b = F('lowpass', 270, 1.4), beat = G(0.5), g = G(0), o = a.createOscillator(), d = G(0.5); s.buffer = snd.noise; s.loop = true; o.frequency.value = 25; o.connect(d); d.connect(beat.gain); s.connect(b); b.connect(beat); beat.connect(g); g.connect(out); s.start(); o.start(); all.push(s, o); pur = g; }
      const k = (now() / 1.35) % 1; pur.gain.setTargetAtTime(v * Math.sqrt(Math.sin(k * Math.PI)), now(), 0.05);
    },
    quiet(k = 0.05, but) { hushed(k, but); for (const g of [grind, judder, gravel, tear, roar]) g.to(0, k); for (const s of sq) s.g.gain.setTargetAtTime(0, now(), k); },
    fade(k = 1.2) { end.gain.setTargetAtTime(0, now(), k); }, stop() { for (const s of all) try { s.stop(); } catch { /* already */ } end.disconnect(); },
  };
}
