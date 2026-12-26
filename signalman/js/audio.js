// Every sound is made here, from oscillators and noise. No audio files.

import { sToX } from './sim/data.js';
import { consist } from './view/scene.js';

export class Audio {
  constructor() {
    this.ctx = null;
    this.vol = { master: 0.85, sfx: 1, amb: 0.7 };
    this.trains = new Map();
  }
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.master = C.createGain();
    const comp = C.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(C.destination);
    this.sfx = C.createGain(); this.sfx.connect(this.master);
    this.amb = C.createGain(); this.amb.connect(this.master);
    // a small room for the inside of the box
    this.room = C.createConvolver();
    this.room.buffer = this.impulse(0.6, 3.2);
    const wet = C.createGain(); wet.gain.value = 0.22;
    this.room.connect(wet); wet.connect(this.sfx);
    // a long noise buffer shared by everything
    const len = C.sampleRate * 3;
    this.noise = C.createBuffer(1, len, C.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.brown = C.createBuffer(1, len, C.sampleRate);
    const b = this.brown.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; b[i] = last * 3.5; }
    this.applyVolume();
    this.startAmbience();
  }
  applyVolume() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.vol.master, t, 0.05);
    this.sfx.gain.setTargetAtTime(this.vol.sfx, t, 0.05);
    this.amb.gain.setTargetAtTime(this.vol.amb, t, 0.05);
  }
  impulse(sec, decay) {
    const C = this.ctx, n = Math.floor(C.sampleRate * sec), buf = C.createBuffer(2, n, C.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return buf;
  }
  out(pan = 0, room = 0.5) {
    const C = this.ctx, g = C.createGain(), p = C.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(p); p.connect(this.sfx);
    if (room > 0) { const r = C.createGain(); r.gain.value = room; p.connect(r); r.connect(this.room); }
    return g;
  }
  noiseBurst({ t = 0, dur = 0.08, f = 1000, q = 1, type = 'bandpass', gain = 0.5, pan = 0, attack = 0.002, room = 0.5, brown = false }) {
    const C = this.ctx, at = C.currentTime + t;
    const src = C.createBufferSource(); src.buffer = brown ? this.brown : this.noise;
    const fl = C.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = C.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0005, at + dur);
    src.connect(fl); fl.connect(g); g.connect(this.out(pan, room));
    src.start(at, Math.random() * 2, dur + 0.05);
  }
  tone({ t = 0, f = 440, dur = 0.3, gain = 0.3, type = 'sine', pan = 0, attack = 0.002, room = 0.5, bend = 0 }) {
    const C = this.ctx, at = C.currentTime + t;
    const o = C.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at);
    if (bend) o.frequency.exponentialRampToValueAtTime(f * bend, at + dur);
    const g = C.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0005, at + dur);
    o.connect(g); g.connect(this.out(pan, room));
    o.start(at); o.stop(at + dur + 0.05);
  }

  // ---------- the box ----------
  bell(side) {
    if (!this.ctx) return;
    const west = side === 'west';
    const f = west ? 1046 : 784, pan = west ? -0.55 : 0.55;
    // a struck bell: inharmonic partials, each dying away at its own rate
    const parts = [[1, 0.5, 2.2], [2.01, 0.22, 1.4], [2.76, 0.16, 1.0], [5.4, 0.07, 0.5], [8.93, 0.04, 0.3]];
    for (const [r, g, d] of parts) this.tone({ f: f * r, dur: d * (west ? 1 : 1.25), gain: g * 0.55, pan, attack: 0.001, room: 0.7 });
    this.noiseBurst({ f: 3200, q: 2, dur: 0.03, gain: 0.25, pan });
  }
  tap(side) {
    if (!this.ctx) return;
    const pan = side === 'west' ? -0.5 : 0.5;
    this.noiseBurst({ f: 2400, q: 3, dur: 0.035, gain: 0.5, pan });
    this.tone({ f: 180, dur: 0.06, gain: 0.25, pan, type: 'triangle' });
  }
  lever(n, dir, phase) {
    if (!this.ctx) return;
    const pan = (n - 4.5) / 6;
    if (phase === 'start') {
      this.noiseBurst({ f: 3800, q: 4, dur: 0.03, gain: 0.35, pan });                // the catch handle
      this.noiseBurst({ t: 0.04, f: 700, q: 0.8, dur: 0.5, gain: 0.22, pan, attack: 0.08, brown: true }); // the wire running
      this.noiseBurst({ t: 0.05, f: 2600, q: 6, dur: 0.4, gain: 0.05, pan, attack: 0.1 });
    } else {
      this.tone({ f: 62, dur: 0.28, gain: 0.7, pan, type: 'sine', bend: 0.7 });       // home in the quadrant
      this.noiseBurst({ f: 320, q: 0.9, dur: 0.18, gain: 0.6, pan, type: 'lowpass' });
      this.noiseBurst({ t: 0.01, f: 2100, q: 8, dur: 0.12, gain: 0.12, pan });
    }
  }
  locked(n) {
    if (!this.ctx) return;
    const pan = (n - 4.5) / 6;
    this.tone({ f: 95, dur: 0.18, gain: 0.5, pan, type: 'triangle', bend: 0.8 });
    this.noiseBurst({ f: 1500, q: 5, dur: 0.09, gain: 0.3, pan });
    this.noiseBurst({ t: 0.09, f: 1300, q: 5, dur: 0.06, gain: 0.18, pan });
  }
  handle(side) {
    if (!this.ctx) return;
    const pan = side === 'west' ? -0.5 : 0.5;
    this.noiseBurst({ f: 1800, q: 4, dur: 0.05, gain: 0.45, pan });
    this.noiseBurst({ t: 0.07, f: 1200, q: 4, dur: 0.06, gain: 0.35, pan });
    this.tone({ t: 0.07, f: 140, dur: 0.08, gain: 0.25, pan, type: 'triangle' });
  }
  needle(side) {
    if (!this.ctx) return;
    this.noiseBurst({ f: 5000, q: 6, dur: 0.02, gain: 0.18, pan: side === 'west' ? -0.5 : 0.5 });
  }
  arm(x) {
    if (!this.ctx) return;
    const pan = Math.max(-1, Math.min(1, x / 260));
    this.noiseBurst({ t: 0.25, f: 500, q: 1.5, dur: 0.22, gain: 0.12, pan, type: 'bandpass', room: 0 });
    this.tone({ t: 0.3, f: 210, dur: 0.12, gain: 0.05, pan, type: 'triangle', room: 0 });
  }
  page() { if (this.ctx) this.noiseBurst({ f: 4000, q: 0.5, dur: 0.2, gain: 0.1, attack: 0.05, type: 'highpass' }); }
  click() { if (this.ctx) this.noiseBurst({ f: 2800, q: 3, dur: 0.03, gain: 0.25 }); }
  breach(major) {
    if (!this.ctx) return;
    this.tone({ f: major ? 196 : 262, dur: 0.6, gain: 0.12, type: 'triangle' });
    this.tone({ t: 0.12, f: major ? 185 : 247, dur: 0.6, gain: 0.1, type: 'triangle' });
  }
  crash() {
    if (!this.ctx) return;
    for (let i = 0; i < 14; i++) this.noiseBurst({ t: i * 0.09 + Math.random() * 0.05, f: 200 + Math.random() * 1600, q: 0.7, dur: 0.6, gain: 0.7, brown: i % 2 === 0 });
    this.tone({ f: 48, dur: 2.5, gain: 0.8, bend: 0.5 });
  }
  whistle(x, long) {
    if (!this.ctx) return;
    const C = this.ctx, pan = Math.max(-1, Math.min(1, x / 250));
    const d = Math.abs(x), g = 0.35 / (1 + d / 220);
    const dur = long ? 1.6 : 0.8;
    for (const [f, a] of [[622, 1], [740, 0.8], [932, 0.5]]) {
      const at = C.currentTime;
      const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      const gg = C.createGain();
      gg.gain.setValueAtTime(0, at); gg.gain.linearRampToValueAtTime(g * a * 0.25, at + 0.08);
      gg.gain.setValueAtTime(g * a * 0.25, at + dur - 0.15); gg.gain.exponentialRampToValueAtTime(0.0005, at + dur);
      o.frequency.setValueAtTime(f * 0.97, at); o.frequency.linearRampToValueAtTime(f, at + 0.12);
      o.connect(lp); lp.connect(gg); gg.connect(this.out(pan, 0));
      o.start(at); o.stop(at + dur + 0.1);
    }
    this.noiseBurst({ f: 3000, q: 1, dur, gain: g * 0.2, pan, attack: 0.06, room: 0 });
  }

  // ---------- trains ----------
  // called each frame with the live trains
  updateTrains(w, dtReal) {
    if (!this.ctx) return;
    const C = this.ctx, now = C.currentTime, seen = new Set();
    for (const tr of w.trains) {
      if (tr.gone) continue;
      seen.add(tr.id);
      let s = this.trains.get(tr.id);
      if (!s) {
        const src = C.createBufferSource(); src.buffer = this.brown; src.loop = true;
        const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
        const g = C.createGain(); g.gain.value = 0;
        const p = C.createStereoPanner();
        src.connect(lp); lp.connect(g); g.connect(p); p.connect(this.sfx);
        src.start(now, Math.random() * 2);
        s = { src, lp, g, p, lastS: tr.s, beatAcc: 0, axles: axles(tr), squeal: 0 };
        this.trains.set(tr.id, s);
      }
      const dir = tr.line === 'down' ? 1 : -1;
      const xh = sToX(tr.line, tr.s), xt = sToX(tr.line, tr.tail);
      const lo = Math.min(xh, xt), hi = Math.max(xh, xt);
      const near = lo > 0 ? lo : hi < 0 ? hi : 0; // nearest point of the train
      const dist = Math.hypot(near, tr.line === 'down' ? 14 : 18);
      const prox = 1 / (1 + Math.pow(dist / 45, 1.4));
      const pan = Math.max(-1, Math.min(1, near / 120));
      s.g.gain.setTargetAtTime(prox * (0.08 + 0.5 * Math.min(1, tr.v / 20)), now, 0.15);
      s.lp.frequency.setTargetAtTime(120 + tr.v * 14, now, 0.2);
      s.p.pan.setTargetAtTime(pan, now, 0.1);
      // exhaust beats from the engine
      const xe = xh - dir * 3;
      const de = Math.hypot(xe, 14), pe = 1 / (1 + Math.pow(de / 60, 1.3));
      const working = tr.acc > 0.01 || tr.v > tr.C.vmax * 0.9;
      if (tr.v > 0.2) {
        s.beatAcc += (tr.v * dtReal) / (6.3 / 4);
        while (s.beatAcc >= 1) {
          s.beatAcc -= 1;
          const g = pe * (working ? 0.55 : 0.12) * (0.8 + Math.random() * 0.4);
          if (g > 0.01) this.noiseBurst({ f: 380 + Math.random() * 160, q: 0.9, dur: Math.min(0.22, 0.6 / (1 + tr.v * 0.2)), gain: g, pan: Math.max(-1, Math.min(1, xe / 120)), attack: 0.004, room: 0, brown: true });
        }
      }
      // rail joints: a click as each axle crosses the joints nearest the box
      const ds = tr.s - s.lastS;
      if (ds > 0 && tr.v > 1) {
        for (const ax of s.axles) {
          const a = tr.s - ax - ds, b = tr.s - ax;
          for (const jx of [-36.6, -18.3, 0, 18.3, 36.6]) {
            const js = dir > 0 ? jx : -jx;
            if (a < js && b >= js) {
              const gx = 1 / (1 + Math.abs(jx) / 9);
              this.noiseBurst({ f: 900 + Math.random() * 300, q: 2.2, dur: 0.05, gain: 0.3 * gx * Math.min(1, tr.v / 12), pan: Math.max(-1, Math.min(1, jx / 60)), room: 0 });
              this.tone({ f: 95, dur: 0.07, gain: 0.25 * gx * Math.min(1, tr.v / 12), pan: Math.max(-1, Math.min(1, jx / 60)), room: 0, type: 'triangle' });
            }
          }
        }
      }
      s.lastS = tr.s;
      // brakes
      if (tr.acc < -tr.C.dec * 0.9 && tr.v > 2 && prox > 0.05) {
        s.squeal += dtReal;
        if (s.squeal > 0.25) { s.squeal = 0; this.noiseBurst({ f: 2800 + Math.random() * 600, q: 18, dur: 0.4, gain: 0.05 * prox, pan, attack: 0.1, room: 0 }); }
      }
      // standing: the safety valves sigh now and then
      if (tr.standing && Math.random() < dtReal * 0.08) this.noiseBurst({ f: 5000, q: 0.4, type: 'highpass', dur: 1.8, attack: 0.3, gain: 0.08 * pe, pan: Math.max(-1, Math.min(1, xe / 120)), room: 0 });
    }
    for (const [id, s] of this.trains) {
      if (!seen.has(id)) { s.g.gain.setTargetAtTime(0, now, 0.3); try { s.src.stop(now + 1.5); } catch (e) { /* stopped */ } this.trains.delete(id); }
    }
  }

  // ---------- weather and the moor ----------
  startAmbience() {
    const C = this.ctx;
    const mk = (buf, type, f, q, gain) => {
      const src = C.createBufferSource(); src.buffer = buf; src.loop = true;
      const fl = C.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      const g = C.createGain(); g.gain.value = gain;
      src.connect(fl); fl.connect(g); g.connect(this.amb);
      src.start(0, Math.random() * 2);
      return { src, fl, g };
    };
    this.wind = mk(this.brown, 'bandpass', 420, 0.6, 0.0);
    this.rain = mk(this.noise, 'highpass', 2500, 0.3, 0.0);
    this.roomTone = mk(this.brown, 'lowpass', 160, 0.5, 0.05);
    this.birdT = 0; this.tickT = 0; this.gustT = 0;
  }
  ambience(w, light, dtReal) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime, rain = w.weather === 'rain', snow = w.weather === 'snow', still = w.weather === 'fog';
    this.gustT += dtReal;
    const gust = 0.5 + 0.5 * Math.sin(this.gustT * 0.31) * Math.sin(this.gustT * 0.13 + 1);
    this.wind.g.gain.setTargetAtTime((rain ? 0.22 : snow ? 0.17 : still ? 0.03 : 0.1) * (0.4 + gust), now, 0.6);
    this.wind.fl.frequency.setTargetAtTime(300 + gust * 300, now, 0.6);
    this.rain.g.gain.setTargetAtTime(rain ? 0.1 : 0, now, 1);
    if (rain && Math.random() < dtReal * 6) this.noiseBurst({ f: 3000 + Math.random() * 3000, q: 5, dur: 0.02, gain: 0.05, pan: Math.random() * 2 - 1, room: 0 });
    // birds on the moor, in daylight and fair weather
    this.birdT -= dtReal;
    if (this.birdT < 0) {
      this.birdT = 2 + Math.random() * 9;
      if (light.day > 0.4 && !rain && !snow && !still) this.bird();
    }
    // the clock on the wall
    this.tickT += dtReal;
    if (this.tickT >= 1) { this.tickT -= 1; this.noiseBurst({ f: 4200, q: 8, dur: 0.015, gain: 0.03, pan: 0, room: 0.3 }); }
  }
  bird() {
    const pan = Math.random() * 1.6 - 0.8, base = 2600 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 5);
    const kind = Math.random();
    for (let i = 0; i < n; i++) {
      if (kind < 0.5) this.tone({ t: i * 0.13, f: base, dur: 0.09, gain: 0.025, pan, bend: 1.25, room: 0 });  // a pipit, rising
      else this.tone({ t: i * 0.2, f: base * 0.7, dur: 0.16, gain: 0.02, pan, bend: 0.8, room: 0 });      // a curlew-ish fall
    }
  }
}

function axles(tr) {
  const out = [];
  let u = 0;
  for (const p of consist(tr)) {
    const pts = p.kind === 'loco' ? [1.3, 3.1, 5.6, 8.4] : p.kind === 'tender' ? [1.3, 3.2, 5.1] : p.kind === 'coach' ? [1.6, 3.4, p.len - 3.4, p.len - 1.6] : [1.2, p.len - 1.2];
    for (const q of pts) out.push(u + q);
    u += p.len + 0.6;
  }
  return out;
}
