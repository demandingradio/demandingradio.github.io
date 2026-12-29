// Carriage, the mice: what you hear when you're small, all of it made as it plays: the rush of air, the scrape of a slide,
// squeaks, being sucked in and popping out, and each tunnel's own music (SONGS). A song is played a sixteenth of a beat at a
// time, a moment ahead, so it keeps time; the techno one's beat drives the lasers.
const hz = (n) => 440 * 2 ** ((n - 69) / 12), R = Math.random, some = (l) => l[Math.floor(R() * l.length)];

// each: how loud, bpm, and what to play on sixteenth number i at time t. k: how far through the tunnel (0 to 1). S: the MiceSound
const chords = { stars: [[45, 57, 64, 71], [41, 57, 60, 67], [48, 55, 64, 67], [43, 59, 62, 69]],
  dream: [[48, 60, 64, 71], [45, 60, 64, 67], [41, 57, 60, 64], [43, 55, 62, 65]], ice: [[45, 64, 69, 76], [43, 62, 67, 74]] };
const pad = (S, l, t, long, v) => l.forEach((n) => S.note(hz(n), hz(n), long, v, 'triangle', t, long * 0.35));
const MUSICBOX = [76, 0, 79, 0, 84, 0, 79, 0, 77, 0, 81, 0, 84, 0, 0, 0, 74, 0, 77, 0, 83, 0, 77, 0, 76, 0, 79, 0, 84, 0, 0, 0],
  CHIP = [64, 0, 67, 71, 0, 76, 0, 71, 69, 0, 72, 76, 0, 81, 0, 76, 67, 0, 71, 74, 0, 79, 0, 74, 66, 0, 69, 74, 72, 71, 69, 66],
  WALTZ = [72, 0, 76, 0, 79, 0, 77, 0, 76, 0, 74, 0, 76, 0, 72, 0, 67, 0, 69, 0, 71, 0, 74, 0];
// the waltz from the film: the top note's a little flat, as it is on the piano it was written at
const REEL = [81, 0, 0, 84, 84, 82, 79, 0, 0, 77, 0, 0, 81, 0, 0, 84, 82, 81, 82, 0, 0, 77, 0, 0, 86, 0, 0, 86, 84, 82, 84, 0, 81, 77, 0, 0, 82, 0, 0, 86, 84, 82, 92, 0, 0, 89, 0, 0], REEL_LOW = [[53, 57, 60], [48, 55, 58], [53, 57, 60], [53, 57, 60], [53, 57, 60], [46, 58, 62], [48, 55, 58], [53, 57, 60], [46, 58, 62], [46, 58, 62], [53, 57, 60], [53, 57, 60], [55, 58, 62], [48, 55, 58], [49, 56, 60], [53, 57, 60]];
const SONGS = {
  // (a projector running, and a tired piano playing to the picture: the sixteenths are counted three beats to the bar)
  reel: { loud: 1.7, bpm: 168, step(S, i, t) {
    S.hiss(3400, 3000, 0.012, i % 2 ? 0.035 : 0.07, 'bandpass', 5, t); if (i % 4) return; const b = (i >> 2) % 48, l = REEL_LOW[Math.floor(b / 3)], key = (n, v, long) => { S.note(hz(n), hz(n), long, v, 'triangle', t); S.note(hz(n) * 2.004, hz(n) * 2.004, long * 0.5, v * 0.28, 'sine', t); };
    if (REEL[b]) key(REEL[b], 0.05, 0.5); if (b % 3 === 0) key(l[0] - 12, 0.055, 0.36); else { key(l[1], 0.02, 0.16); key(l[2], 0.02, 0.16); }
  } },
  stars: { loud: 3.5, bpm: 60, step(S, i, t) {
    if (i % 16 === 0) pad(S, chords.stars[(i >> 4) % 4], t, 4.6, 0.045);
    if (R() < 0.13) S.bell(some([84, 88, 91, 95, 96]), t, 0.03, 1.6);
  } },
  soft: { loud: 1.5, bpm: 72, step(S, i, t) {
    if (i % 8 === 0) pad(S, [[53, 60, 65, 69], [50, 57, 62, 65]][(i >> 4) % 2], t, 2, 0.03);
    if (R() < 0.05) { const f = 160 + R() * 160; S.note(f, f * 1.8, 0.18, 0.06, 'triangle', t); S.note(f * 1.8, f * 1.3, 0.3, 0.035, 'triangle', t + 0.17); }
  } },
  glass: { loud: 1.6, bpm: 80, step(S, i, t) {
    if (i % 2 === 0 && R() < 0.42) S.bell(some([72, 76, 79, 83, 84, 88, 91]), t, 0.045, 1.8);
    if (i % 32 === 0) pad(S, [48, 55, 64], t, 5, 0.03);
  } },
  chip: { loud: 1.3, bpm: 138, step(S, i, t) {
    const n = CHIP[i % 32];
    if (n) S.note(hz(n + 12), hz(n + 12), 0.11, 0.028, 'square', t);
    if (i % 4 === 0) S.note(hz([40, 45, 43, 38][(i >> 3) % 4]), hz([40, 45, 43, 38][(i >> 3) % 4]), 0.16, 0.05, 'square', t);
    if (i % 4 === 2) S.hiss(6000, 6000, 0.03, 0.03, 'highpass', 0.7, t);
  } },
  water: { loud: 4, bpm: 90, step(S, i, t) {
    if (R() < 0.2) { const f = 500 + R() * 1500; S.note(f, f * 2.1, 0.07, 0.06, 'sine', t); }
    if (i % 32 === 0) pad(S, [50, 57, 62, 66], t, 5, 0.03);
    if (R() < 0.05) S.hiss(300, 900, 0.7, 0.07, 'bandpass', 3, t);
  } },
  gym: { loud: 0.9, bpm: 122, step(S, i, t) {
    if (i % 8 === 0) S.kick(t, 0.32);
    if (i % 8 === 4) S.hiss(1800, 900, 0.1, 0.09, 'bandpass', 0.8, t);
    if (i % 4 === 2) S.note(hz([40, 40, 43, 38][(i >> 5) % 4]), hz(40), 0.12, 0.06, 'sawtooth', t);
    if (R() < 0.03) { S.note(1900, 1880, 0.3, 0.03, 'triangle', t); S.note(2870, 2850, 0.2, 0.02, 'triangle', t); }
  } },
  toys: { loud: 1.8, bpm: 108, step(S, i, t) {
    const n = MUSICBOX[i % 32];
    if (n) S.bell(n + 12, t, 0.045, 0.7);
    if (i % 8 === 0) S.note(hz([48, 53, 43, 48][(i >> 3) % 4]), hz([48, 53, 43, 48][(i >> 3) % 4]), 0.35, 0.06, 'triangle', t);
  } },
  fire: { loud: 2.2, bpm: 90, step(S, i, t) {
    if (R() < 0.5) S.hiss(1200 + R() * 3000, 600, 0.02 + R() * 0.04, 0.08 + R() * 0.12, 'bandpass', 1.5, t + R() * 0.1);
    if (i % 8 === 0) S.hiss(130, 200, 1.4, 0.3, 'lowpass', 0.7, t);
    if (i % 32 === 0) pad(S, [38, 45, 53], t, 5, 0.05);
  } },
  piano: { loud: 2, bpm: 96, step(S, i, t) { if (i % 32 === 0) S.piano([38, 43, 36, 41][(i >> 5) % 4], t, 0.09); } },
  kitchen: { loud: 3, bpm: 116, step(S, i, t) {
    if (R() < 0.14) { const f = 2200 + R() * 2600; S.note(f, f, 0.25, 0.025, 'sine', t); S.note(f * 1.47, f * 1.47, 0.18, 0.016, 'sine', t); }
    if (i % 16 === 0) S.hiss(4200, 3400, 1.2, 0.07, 'highpass', 0.5, t);
    if (i % 8 === 0) S.note(hz([48, 52, 55, 53][(i >> 3) % 4]), hz(48), 0.2, 0.05, 'triangle', t);
    if (i % 8 === 4) S.note(hz([64, 67, 71, 69][(i >> 3) % 4]), hz(64), 0.12, 0.03, 'triangle', t);
  } },
  dream: { loud: 1.6, bpm: 54, step(S, i, t) {
    if (i % 16 === 0) pad(S, chords.dream[(i >> 4) % 4], t, 5.4, 0.045);
    if (i % 4 === 0 && R() < 0.7) S.bell(chords.dream[(i >> 4) % 4][1 + Math.floor(R() * 3)] + 24, t, 0.03, 2.4);
  } },
  clock: { loud: 1.4, bpm: 120, step(S, i, t) {
    if (i % 4 === 0) {
      const up = i % 8 === 0;
      S.hiss(up ? 2600 : 1900, up ? 2300 : 1700, 0.025, 0.3, 'bandpass', 4, t);
      S.note(up ? 900 : 700, 600, 0.03, 0.05, 'square', t);
    }
    if (i % 2 === 1) S.hiss(5200, 5000, 0.012, 0.05, 'bandpass', 6, t);
    if (i % 64 === 0) for (const n of [48, 60, 67]) S.bell(n, t, 0.07, 4);
    if (i % 16 === 8) S.bell([60, 64, 67, 65][(i >> 4) % 4], t, 0.03, 1.5);
  } },
  ice: { loud: 4, bpm: 66, step(S, i, t) {
    if (i % 32 === 0) pad(S, chords.ice[(i >> 5) % 2], t, 8, 0.03);
    if (R() < 0.16) S.bell(some([88, 91, 93, 96, 100, 103]), t, 0.02, 1.1);
    if (R() < 0.018) S.note(300 + R() * 500, 120, 0.35, 0.05, 'sawtooth', t);
    if (i % 24 === 0) S.hiss(700, 1300, 3, 0.05, 'bandpass', 2, t);
  } },
  garden: { loud: 4, bpm: 84, step(S, i, t) {
    if (i % 3 === 0 && (i >> 4) % 2) for (let j = 0; j < 3; j++) S.note(4300, 4250, 0.018, 0.022, 'sine', t + j * 0.028);
    if (R() < 0.03) { S.note(hz(some([65, 68, 72])), hz(64), 0.4, 0.045, 'sine', t); }
    if (i % 32 === 0) pad(S, [[45, 57, 60, 64], [43, 55, 59, 62]][(i >> 5) % 2], t, 6, 0.035);
    if (R() < 0.08) S.note(900 + R() * 900, 2200, 0.04, 0.03, 'sine', t);
  } },
  town: { loud: 1.4, bpm: 126, step(S, i, t) {
    const b = i % 24, n = WALTZ[b];
    if (n) S.note(hz(n), hz(n), 0.2, 0.04, 'triangle', t);
    if (b % 12 === 0) S.note(hz([48, 43][(i / 12 | 0) % 2]), hz(48), 0.2, 0.07, 'triangle', t);
    if (b % 12 === 4 || b % 12 === 8) for (const m of [64, 67]) S.note(hz(m), hz(m), 0.09, 0.022, 'triangle', t);
    if (R() < 0.05) S.squeak(0.03);
  } },
  electric: { loud: 1.2, bpm: 112, step(S, i, t) {
    if (i % 16 === 0) { S.note(100, 100, 2.2, 0.05, 'sawtooth', t, 0.2); S.note(50, 50, 2.2, 0.09, 'sine', t, 0.2); }
    if (R() < 0.2) S.hiss(3500, 3000, 0.012, 0.16, 'bandpass', 3, t);
    if (R() < 0.035) for (let j = 0; j < 5; j++) S.hiss(5000 + R() * 3000, 2500, 0.03, 0.15, 'highpass', 0.7, t + j * (0.02 + R() * 0.03));
    if (i % 8 === 4) S.note(hz(some([64, 67, 71])), hz(64), 0.06, 0.02, 'square', t);
  } },
  engine: { loud: 0.9, bpm: 150, step(S, i, t, k) {
    if (i % 4 === 0) { S.hiss(900, 200, 0.16, 0.22 + 0.12 * (i % 16 === 0), 'bandpass', 0.8, t); S.kick(t, 0.28); }
    if (i % 4 === 2) S.note(620, 580, 0.05, 0.05, 'square', t);
    if (i % 2 === 0) S.note(hz(33 + [0, 0, 3, 5][(i >> 4) % 4] + (k > 0.7 ? 2 : 0)), hz(33), 0.1, 0.07, 'sawtooth', t);
    if (i % 32 === 0) S.hiss(2600, 1800, 0.9, 0.1, 'highpass', 0.6, t);
  } },
  // builds up, drops, breathes, and drops again
  techno: { loud: 1, bpm: 128, step(S, i, t, k) {
    const bar = i >> 4, b = i % 16, part = k < 0.1 ? 0 : k < 0.3 ? 1 : k < 0.5 ? 2 : k < 0.6 ? 3 : 4, root = [33, 33, 36, 31][(bar >> 1) % 4];
    if (b % 4 === 0 && part !== 3) { S.kick(t, 0.75); S.hit = t; } if (part === 3 && b === 0) S.hit = t;
    if (b % 4 === 2 && part > 0) S.hiss(8000, 7000, 0.05, 0.13, 'highpass', 0.8, t); if (part > 1 && b % 2 === 1) S.hiss(9500, 9000, 0.02, 0.05, 'highpass', 0.8, t);
    if ((b === 4 || b === 12) && (part === 2 || part === 4)) {
      S.hiss(1700, 1100, 0.14, 0.2, 'bandpass', 0.7, t);
      S.hiss(1900, 1200, 0.05, 0.12, 'bandpass', 0.7, t - 0.012);
    }
    const line = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1][b];
    if (line
      && b % 4) S.acid(root + [0, 0, 12, 0, 0, 7, 0, 12, 0, 0, 3, 0, 0, 10, 0, 12][b], t, 0.1, 260 + 2600 * (part === 3 ? 0.3 + 0.05 * b
        : 0.25 + 0.7 * Math.sin(k * 9 + bar * 0.2) ** 2), 0.15);
    if (part > 1
      && [0, 3, 6, 11, 14].includes(b)) for (const n of [0, 3, 7, 10]) S.note(hz(root + 36 + n), hz(root + 36 + n), part === 3 ? 0.5 : 0.13, 0.022, 'sawtooth', t);
    if (part === 3 && b % 2 === 0) S.hiss(400 + 3000 * (k - 0.5) * 10, 4000, 0.1, 0.06, 'bandpass', 2, t);
    if (part === 4 && b % 2 === 0) S.note(hz(root + 48 + [0, 7, 10, 12, 15, 12, 10, 7][(b >> 1) % 8]), hz(root + 48), 0.12, 0.025, 'square', t);
  } },
};

export class MiceSound {
  // snd: the train's own sounds (audio.js)
  constructor(snd) {
    this.snd = snd; const a = this.a = snd.a, gain = (v, to) => { const g = a.createGain(); g.gain.value = v; g.connect(to); return g; }; this.noise = snd.noise;
    this.out = gain(0.75, snd.master); this.tunes = gain(0, this.out); this.fx = this.out; this.to = this.out;
    const loop = (type, f, q, rate = 1) => {
      const s = a.createBufferSource(), b = a.createBiquadFilter(), g = gain(0, this.out);
      s.buffer = this.noise;
      s.loop = true;
      s.playbackRate.value = rate;
      b.type = type;
      b.frequency.value = f;
      b.Q.value = q;
      s.connect(b).connect(g);
      s.start();
      return { s, b, g };
    };
    this.air = loop('bandpass', 600, 0.6);
    this.scrape = loop('bandpass', 1900, 1.2, 0.8);
    this.rumble = loop('lowpass', 110, 0.8, 0.5);
    this.i = 0;
    this.at = 0;
    this.k = 0;
    this.beat = 0;
    this.bar = 0;
    this.hit = 0;
    this.key = 0;
    this.awake = true; this.until = this.wanted = a.currentTime;
    // the open vent: a thin breathy whistle, from where it is
    const pan = this.pan = snd.panner(); pan.refDistance = 1; pan.rolloffFactor = 1.6; pan.connect(this.out); this.whis = gain(0, pan);
    const tone = a.createOscillator(), wob = a.createOscillator(), wg = a.createGain();
    tone.frequency.value = 1180;
    tone.connect(gain(0.2, this.whis));
    tone.start();
    wob.frequency.value = 0.7;
    wg.gain.value = 70;
    wob.connect(wg).connect(tone.frequency);
    wob.start();
    const s = a.createBufferSource(), b = a.createBiquadFilter();
    s.buffer = this.noise;
    s.loop = true;
    b.type = 'bandpass';
    b.frequency.value = 1300;
    b.Q.value = 5;
    s.connect(b).connect(gain(0.9, this.whis));
    s.start();
  }
  // With no open vent near and you your own size there's nothing to hear, but the browser would still work out every noise above and where
  // it's coming from. So after a few quiet seconds it's all unplugged, and plugged in again for the next sound. till: when that one ends
  wake(till = 0) { this.until = Math.max(this.until, till); if (!this.awake) { this.awake = true; this.out.connect(this.snd.master); } }
  // each frame. on: you're in a tunnel. slide: whether you're on the ground, and how hard you're pressing into it; skid: how much your edge is slipping. song: its music. k: how far through. slow: 1, or less while time runs slow
  frame({ on, speed = 0, slide = 0, skid = 0, song, k = 0, slow = 1, quiet = false, vent = 0, ventAt }) {
    const t = this.a.currentTime, set = (p, v, q = 0.06) => p.setTargetAtTime(v, t, q), v = Math.min(1, speed / 36); this.k = k;
    if (on || vent > 0) { this.wanted = t; this.wake(); }
    else if (!this.awake) return;
    else if (t > Math.max(this.wanted, this.until) + 3) { this.awake = false; this.out.disconnect(); return; }
    set(this.air.g.gain, on ? v * v * 0.5 : 0);
    set(this.air.b.frequency, 320 + v * 1500);
    set(this.scrape.g.gain, on ? slide * (0.02 + v * 0.07) + skid * Math.min(1, slide) * v * 0.3 : 0, 0.04);
    set(this.scrape.b.frequency, 700 + v * 1500 + skid * 1500);
    set(this.rumble.g.gain, on ? slide * v * 0.34 : 0, 0.04);
    set(this.rumble.b.frequency, 70 + v * 90);
    set(this.whis.gain, vent);
    set(this.tunes.gain, on && !quiet ? (slow < 0.9 ? 0.25 : 1) * ((SONGS[song] || {}).loud || 1) : 0, 0.25);
    if (ventAt) { this.pan.positionX.value = ventAt.x; this.pan.positionY.value = ventAt.y; this.pan.positionZ.value = ventAt.z; }
    const S = on && SONGS[song]; if (!S) { this.at = 0; this.i = 0; this.beat = 0; return; }
    const step = 15 / S.bpm / Math.max(0.3, slow); if (!this.at || this.at < t - 0.3) this.at = t + 0.05;
    this.to = this.tunes; while (this.at < t + 0.16) { S.step(this, this.i, this.at, k); this.i++; this.at += step; } this.to = this.out;
    if (song === 'techno') {
      const since = (this.at - t) / step, now = this.i - since;
      this.beat = Math.exp(-((now % 4 + 4) % 4) * 0.55);
      this.bar = Math.floor(Math.max(0, now) / 32);
    }
    else this.beat = 0;
  }
  // ---------- what the songs are made of ----------
  note(f0, f1, long, loud, type = 'sine', at = this.a.currentTime, rise = 0.006) {
    const a = this.a, t = Math.max(at, a.currentTime), o = a.createOscillator(), g = a.createGain();
    this.wake(t + long);
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + long);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(loud, t + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    o.connect(g).connect(this.to);
    o.start(t);
    o.stop(t + long + 0.03);
  }
  hiss(f0, f1, long, loud, type = 'bandpass', q = 0.8, at = this.a.currentTime) {
    const a = this.a, t = Math.max(at, a.currentTime), s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain();
    this.wake(t + long);
    s.buffer = this.noise;
    s.loop = true;
    b.type = type;
    b.Q.value = q;
    b.frequency.setValueAtTime(f0, t);
    b.frequency.exponentialRampToValueAtTime(f1, t + long);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(loud, t + Math.min(0.02, long / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + long);
    s.connect(b).connect(g).connect(this.to);
    s.start(t, R() * 3);
    s.stop(t + long + 0.03);
  }
  bell(n, t, loud, long) { const f = hz(n); this.note(f, f, long, loud, 'sine', t); this.note(f * 2.76, f * 2.76, long * 0.35, loud * 0.35, 'sine', t); }
  piano(n, t = this.a.currentTime, loud = 0.08) {
    const f = hz(n);
    this.note(f, f * 0.999, 1.5, loud, 'triangle', t);
    this.note(f * 2, f * 1.998, 0.8, loud * 0.4, 'sine', t);
    this.note(f * 3.01, f * 3, 0.35, loud * 0.2, 'sine', t);
  }
  kick(t, loud) { this.note(150, 42, 0.22, loud, 'sine', t, 0.002); }
  acid(n, t, long, cut, loud) {
    const a = this.a, o = a.createOscillator(), b = a.createBiquadFilter(), g = a.createGain();
    t = Math.max(t, a.currentTime);
    this.wake(t + long);
    o.type = 'sawtooth';
    o.frequency.value = hz(n);
    b.type = 'lowpass';
    b.Q.value = 9;
    b.frequency.setValueAtTime(cut * 1.8, t);
    b.frequency.exponentialRampToValueAtTime(Math.max(80, cut * 0.4), t + long);
    g.gain.setValueAtTime(loud, t);
    g.gain.linearRampToValueAtTime(0.0001, t + long);
    o.connect(b).connect(g).connect(this.to);
    o.start(t);
    o.stop(t + long + 0.02);
  }
  // ---------- you ----------
  thud(f, loud, long = 0.16, when = 0) { this.note(f * 1.7, f * 0.6, long, loud, 'sine', this.a.currentTime + when); }
  squeak(loud = 0.07, up = 1) {
    const f = (2300 + R() * 900) * up, t = this.a.currentTime;
    this.note(f, f * (1.25 + R() * 0.3), 0.06, loud);
    if (R() < 0.6) this.note(f * 1.2, f * 0.95, 0.07, loud * 0.8, 'sine', t + 0.085);
  }
  step() { this.hiss(3200, 1600, 0.03, 0.03); }
  land(k) { this.hiss(900, 120, 0.2, 0.15 + k * 0.4, 'lowpass'); this.thud(95, 0.18 + k * 0.45, 0.2); this.note(310, 170, 0.05, 0.05 + k * 0.1, 'triangle'); }
  hop() { this.squeak(0.045, 0.85); this.hiss(500, 1700, 0.12, 0.09); }
  blow() { this.hiss(300, 2600, 0.55, 0.4); }
  open() { for (const w of [0, 0.05, 0.11]) this.hiss(2600, 1500, 0.04, 0.3, 'bandpass', 5, this.a.currentTime + w); this.hiss(300, 1600, 0.7, 0.16); }
  suck() {
    const t = this.a.currentTime;
    this.hiss(180, 3400, 1.25, 0.55, 'bandpass', 1.6);
    this.note(240, 2100, 1.2, 0.09);
    this.hiss(2600, 200, 0.5, 0.6, 'bandpass', 0.7, t + 1.2);
    this.thud(60, 0.5, 0.4, 1.22);
  }
  strain() { this.note(420, 1500, 0.34, 0.08, 'triangle'); this.hiss(500, 2600, 0.34, 0.2, 'bandpass', 4); }
  // into slow time, and out of it again
  slower() {
    const t = this.a.currentTime;
    this.note(300, 42, 1.4, 0.4, 'sine', t);
    this.hiss(3000, 160, 1.3, 0.35, 'bandpass', 1, t);
    for (let i = 0; i < 9; i++) { this.thud(46, 0.4, 0.3, 1.2 + i * 1.05); this.thud(40, 0.26, 0.26, 1.48 + i * 1.05); }
  }
  quicker() { this.hiss(160, 3600, 0.5, 0.5, 'bandpass', 1); this.note(60, 420, 0.45, 0.25); }
  // what: what you came out of
  pop(what) {
    const t = this.a.currentTime; this.note(170, 900, 0.07, 0.6); this.note(900, 240, 0.12, 0.35, 'sine', t + 0.06); this.hiss(1400, 300, 0.22, 0.45);
    if (what === 'piano') { for (const [i, n] of [43, 47, 54, 58, 61, 65, 70, 73].entries()) this.piano(n, t + 0.03 + i * 0.012, 0.09); this.thud(85, 0.4, 0.3, 1.5); }
    else if (['fire', 'sauna', 'oven', 'locker', 'washer', 'cabinet'].includes(what)) {
      for (const f of [523, 1187, 1730, 2410]) this.note(f, f * 0.99, 0.7, 0.05, 'sine', t + 0.02);
      this.hiss(500, 90, 0.7, 0.4, 'lowpass');
    }
    else if (what === 'computer' || what === 'tv') for (let i = 0; i < 7; i++) this.note(200 + R() * 1800, 100 + R() * 900, 0.05, 0.08, 'square', t + i * 0.05);
    else if (['toilet', 'basin', 'shower'].includes(what)) {
      this.hiss(400, 1600, 0.8, 0.4, 'bandpass', 1.4);
      for (let i = 0; i < 8; i++) this.note(400 + R() * 900, 1500 + R() * 900, 0.06, 0.06, 'sine', t + 0.1 + i * 0.08);
    }
    else if (what) for (let i = 0; i < 4; i++) this.thud(90 + R() * 60, 0.25, 0.12, 0.25 + i * (0.09 + R() * 0.08));
  }
}
