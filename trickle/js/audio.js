// All made here. Running water really is thousands of tiny ringing bubbles, so that is how it's built.
export class Sound {
  constructor() { this.on = false; this.vol = 0.8; }
  start() {
    if (this.on) { this.c.resume(); return; } const c = this.c = new (window.AudioContext || window.webkitAudioContext)(); this.on = true;
    this.out = c.createGain(); this.out.gain.value = this.vol; const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; this.out.connect(lim); lim.connect(c.destination);
    const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.97 * b + 0.03 * w; d[i] = w * 0.35 + b * 4; } this.noise = n;
    const v = c.createConvolver(), ir = c.createBuffer(2, c.sampleRate * 1.8, c.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2); } v.buffer = ir; this.wet = c.createGain(); this.wet.gain.value = 0.22; v.connect(this.wet); this.wet.connect(this.out); this.rev = v;
    this.bed = this.loop(420, 0.5, 0); this.windN = this.loop(260, 0.4, 0); this.rainN = this.loop(3800, 0.3, 0);
    this.em = Array.from({ length: 5 }, () => { const e = this.loop(1300, 0.8, 0); e.next = 0; return e; }); this.t1 = 0; this.t2 = 0; this.t3 = 0;
  }
  loop(f, q, g) { const c = this.c, s = c.createBufferSource(), bp = c.createBiquadFilter(), ga = c.createGain(), p = c.createStereoPanner(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = 0.9 + Math.random() * 0.2; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; ga.gain.value = g; s.connect(bp); bp.connect(ga); ga.connect(p); p.connect(this.out); s.start(0, Math.random() * 2); return { bp, g: ga.gain, p: p.pan }; }
  set(p, v, t = 0.25) { p.setTargetAtTime(v, this.c.currentTime, t); }
  tone(f0, f1, dur, vol, type = 'sine', pan = 0, rev = 0.5, when = 0, att = 0.004) { if (!this.on || vol < 0.001) return; const c = this.c, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0002, t + dur); p.pan.value = Math.max(-1, Math.min(1, pan)); o.connect(g); g.connect(p); p.connect(this.out); if (rev) { const r = c.createGain(); r.gain.value = rev; p.connect(r); r.connect(this.rev); } o.start(t); o.stop(t + dur + 0.05); }
  burst(f, q, dur, vol, pan = 0, type = 'bandpass', rev = 0.4, when = 0, f1) { if (!this.on || vol < 0.001) return; const c = this.c, t = c.currentTime + when, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = this.noise; b.type = type; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + dur); b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0002, t + dur); p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(b); b.connect(g); g.connect(p); p.connect(this.out); if (rev) { const r = c.createGain(); r.gain.value = rev; p.connect(r); r.connect(this.rev); } s.start(t, Math.random() * 2, dur + 0.1); }
  // the ear: near the camera, turned the way it looks
  where(x, y) { const e = this.ear || { x: 0, y: 0, a: 0 }, dx = x - e.x, dy = y - e.y, r = Math.hypot(dx, dy); return { v: 1 / (1 + (r / 7) ** 2), pan: r < 0.5 ? 0 : (-Math.sin(e.a) * dx + Math.cos(e.a) * dy) / r * 0.8, r }; }
  tick(dt, w, ear, listen, quiet) {
    if (!this.on) return; this.ear = ear; const T = this.c.currentTime, winter = w.phase === 'winter', day = w.phase === 'day';
    const sp = w.water.flow(w.at(ear.x, ear.y)); this.set(this.bed.g, quiet ? 0 : (winter ? 0.02 : 0.02 + Math.min(0.09, sp * 0.16)) * (listen ? 0.3 : 1)); this.bed.bp.frequency.value = winter ? 160 : 420;
    this.set(this.windN.g, quiet ? 0.01 : 0.018 + 0.014 * Math.sin(T * 0.23) + (winter ? 0.02 : 0)); this.set(this.rainN.g, (w.rainK || 0) * 0.05);
    this.em.forEach((e, i) => { const l = !quiet && w.leaks[i]; if (!l) { this.set(e.g, 0); return; } const q = this.where(l.x, l.y), a = Math.min(1, Math.sqrt(l.sum) * 0.7) * (listen ? Math.max(q.v, 0.35) * 1.5 : q.v); this.set(e.g, a * 0.13); this.set(e.p, q.pan); this.set(e.bp.frequency, l.spill ? 900 : 1700);
      e.next -= dt; if (e.next < 0) { e.next = 0.02 + Math.random() * 0.12 / (0.3 + a); const f = 500 + Math.random() ** 2 * 1900; this.tone(f, f * (1.15 + Math.random() * 0.5), 0.03 + Math.random() * 0.05, a * 0.06 * Math.random(), 'sine', q.pan, 0.15); } });
    if (quiet || day) return; this.t1 -= dt; this.t2 -= dt; this.t3 -= dt;
    if (this.t1 < 0 && !winter) { this.t1 = 0.25 + Math.random() * 1.6; if (w.met.frog && w.rainK < 0.6) { const p = Math.random() * 1.6 - 0.8, f = 360 + Math.random() * 160; for (let i = 0; i < 3 + Math.random() * 3; i++) this.tone(f, f * 1.18, 0.07, 0.018, 'triangle', p, 0.7, i * 0.1); } }
    if (this.t2 < 0) { this.t2 = 14 + Math.random() * 26; if (!winter && w.phase !== 'over') { const p = Math.random() * 1.4 - 0.7; for (const [t, d] of [[0, 0.3], [0.5, 0.14], [0.72, 0.14], [1.0, 0.55]]) this.tone(340, 318, d, 0.022, 'sine', p, 1.4, t, 0.05); } }
    if (this.t3 < 0) { this.t3 = 0.7 + Math.random(); if (!winter && w.phase === 'night' && w.night < 6) for (let i = 0; i < 4; i++) this.tone(4300, 4250, 0.035, 0.004, 'sine', 0.6, 0.1, i * 0.055); }
  }
  gnaw() { this.burst(1500 + Math.random() * 1300, 2.5, 0.05, 0.22, 0, 'bandpass', 0.15); this.burst(420, 2, 0.04, 0.13); }
  event(e, w) {
    if (!this.on) return; const q = e.x !== undefined ? this.where(e.x, e.y) : { v: 1, pan: 0 }, v = Math.max(0.12, q.v), p = q.pan;
    switch (e.k) {
      case 'creak': for (let i = 0; i < 9; i++) this.tone(150 + Math.random() * 90 - i * 4, 95, 0.07 + Math.random() * 0.08, 0.05 * v, 'sawtooth', p, 0.5, i * 0.13 * (1.1 - i * 0.05)); break;
      case 'fell': if (e.wet) { this.burst(700, 0.5, 1.1, 0.7 * v, p, 'lowpass', 0.8, 0, 200); this.burst(2600, 0.6, 0.8, 0.25 * v, p); } this.tone(85, 34, 0.5, 0.55 * v, 'sine', p, 0.7); this.burst(1900, 0.5, 0.7, 0.2 * v, p, 'highpass', 0.6); break;
      case 'lay': this.tone(210, 120, 0.09, 0.22 * v, 'triangle', p, 0.4); this.tone(330, 190, 0.06, 0.12 * v, 'triangle', p, 0.4, 0.07); this.burst(900, 1, 0.16, 0.1 * v, p); break;
      case 'pack': for (let i = 0; i < 3; i++) this.burst(330, 1.5, 0.09, 0.3 * v, p, 'bandpass', 0.2, i * 0.11, 160); break;
      case 'mud': this.burst(420, 1, 0.3, 0.2, 0, 'lowpass', 0.2, 0, 150); break;
      case 'snip': case 'take': case 'pull': this.burst(1500, 2, 0.05, 0.16 * v, p); this.tone(260, 170, 0.05, 0.1 * v, 'triangle', p); break;
      case 'store': this.burst(600, 0.8, 0.3, 0.2, 0, 'lowpass', 0.4, 0, 200); this.pluck([64, 71]); break;
      case 'slap': this.burst(1800, 0.4, 0.28, 0.75 * v, p, 'lowpass', 1, 0, 300); this.tone(130, 50, 0.16, 0.6 * v, 'sine', p, 0.9); break;
      case 'washed': this.burst(700, 0.6, 0.5, 0.2 * v, p, 'lowpass', 0.4, 0, 250); this.tone(180, 90, 0.12, 0.12 * v, 'triangle', p); break;
      case 'growl': this.howl(p); break;
      case 'charge': for (let i = 0; i < 6; i++) this.tone(95 + Math.random() * 25, 70, 0.12, 0.11, 'sawtooth', p, 0.3, i * 0.09); break;
      case 'bitten': this.burst(500, 0.6, 0.4, 0.5, 0, 'lowpass', 0.4); break;
      case 'bonk': this.tone(160, 60, 0.25, 0.4, 'triangle'); break;
      case 'crash': this.burst(500, 0.4, 0.9, 0.8 * v, p, 'lowpass', 0.9, 0, 120); for (let i = 0; i < 5; i++) this.tone(300 + Math.random() * 300, 120, 0.08, 0.16 * v, 'triangle', p, 0.5, Math.random() * 0.3); break;
      case 'floe': this.tone(70, 48, 1.6, 0.16, 'sine', p, 1, 0, 0.3); break;
      case 'mate': this.pluck([60, 64, 67, 71]); break; case 'mended': this.pluck([64, 67, 72]); break; case 'ate': this.pluck([60, 67]); break; case 'news': this.pluck([67, 71, 74]); break; case 'step': this.pluck([67, 74]); break;
      case 'sleep': this.pluck([72, 67, 64, 60, 55], 0.3); break; case 'home': this.pluck([55, 60, 64, 67, 71, 72, 76, 79], 0.24); break; case 'lost': this.pluck([60, 58, 55], 0.4); break;
    }
  }
  howl(p) { for (const [d, k] of [[0, 1], [0.8, 0.79]]) { const c = this.c, t = c.currentTime + d, o = c.createOscillator(), g = c.createGain(), pn = c.createStereoPanner(); o.type = 'triangle'; o.frequency.setValueAtTime(290 * k, t); o.frequency.linearRampToValueAtTime(430 * k, t + 0.5); o.frequency.setValueAtTime(430 * k, t + 1.3); o.frequency.linearRampToValueAtTime(300 * k, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.5); g.gain.linearRampToValueAtTime(0, t + 2.4); pn.pan.value = p; o.connect(g); g.connect(pn); pn.connect(this.rev); pn.connect(this.out); o.start(t); o.stop(t + 2.5); } }
  pluck(notes, gap = 0.13) { notes.forEach((n, i) => { const f = 440 * 2 ** ((n - 69) / 12); this.tone(f, f * 0.999, 1.7, 0.085, 'sine', (i % 2) * 0.4 - 0.2, 1.2, i * gap); this.tone(f * 2.76, f * 2.75, 0.35, 0.02, 'sine', 0, 0.6, i * gap); }); }
  volume(v) { this.vol = v; if (this.on) this.set(this.out.gain, v, 0.05); }
}
