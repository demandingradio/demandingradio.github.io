// Umpire's Call — synthesised sounds: gentle elevator music + ball sounds (no audio files).
'use strict';

const Sfx = (() => {
  let ctx = null, master = null, musicBus = null, sfxBus = null, muted = false, noiseBuf = null;
  // volume steps 0-10 for each bus; music 5 = the old fixed level, effects 8 = the old 0.8
  const lvl = { music: 5, sfx: 8 };
  const musicGain = () => 0.0144 * lvl.music;
  const sfxGain = () => 0.1 * lvl.sfx;
  let nextBar = 0, bar = 0, timer = null;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
    // soft room reverb for the music
    const verb = ctx.createConvolver();
    const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = ir;
    musicBus = ctx.createGain(); musicBus.gain.value = musicGain();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
    const wet = ctx.createGain(); wet.gain.value = 0.35;
    musicBus.connect(lp); lp.connect(master); lp.connect(verb); verb.connect(wet); wet.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = sfxGain(); sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    nextBar = ctx.currentTime + 0.2;
    timer = setInterval(schedule, 200);
  }

  // ---------- music ----------
  // A slow bossa-ish loop: Cmaj9 - Am9 - Dm9 - G13, electric piano + bass + vibes + brushes.
  const BPM = 84, BEAT = 60 / BPM, BARLEN = BEAT * 4;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const CHORDS = [
    { bass: 36, notes: [52, 55, 59, 62] },  // Cmaj9 (E G B D)
    { bass: 45, notes: [52, 55, 60, 59] },  // Am9  (E G C B)
    { bass: 38, notes: [53, 57, 60, 64] },  // Dm9  (F A C E)
    { bass: 43, notes: [53, 57, 59, 64] },  // G13  (F A B E)
    { bass: 36, notes: [52, 55, 59, 62] },
    { bass: 40, notes: [50, 55, 59, 62] },  // Em7
    { bass: 41, notes: [52, 57, 60, 64] },  // Fmaj7
    { bass: 43, notes: [53, 57, 59, 62] },  // G7
  ];
  const SCALE = [72, 74, 76, 79, 81, 84, 83, 77];

  function epiano(m, t, dur, vol) {
    const f = mtof(m);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    const trem = ctx.createGain(); trem.gain.value = 1;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 4.5; const lg = ctx.createGain(); lg.gain.value = 0.18;
    lfo.connect(lg); lg.connect(trem.gain);
    for (const [mul, v, type] of [[1, 1, 'sine'], [2.001, 0.18, 'sine'], [1.003, 0.4, 'triangle']]) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f * mul;
      const og = ctx.createGain(); og.gain.value = v;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05);
    }
    g.connect(trem); trem.connect(musicBus);
    lfo.start(t); lfo.stop(t + dur + 0.05);
  }
  function bass(m, t, dur) {
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.55, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + 0.05);
  }
  function vibe(m, t) {
    const f = mtof(m);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    for (const [mul, v] of [[1, 1], [4, 0.08]]) {
      const o = ctx.createOscillator(); o.frequency.value = f * mul;
      const og = ctx.createGain(); og.gain.value = v; o.connect(og); og.connect(g); o.start(t); o.stop(t + 1.7);
    }
    g.connect(musicBus);
  }
  function brush(t, v) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 5000; f.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    s.connect(f); f.connect(g); g.connect(musicBus); s.start(t, Math.random() * 0.5); s.stop(t + 0.3);
  }

  function playBar(t) {
    const ch = CHORDS[bar % CHORDS.length];
    // bossa comping: chord on 1 and the "and" of 2, softer on 4
    ch.notes.forEach((n, i) => epiano(n, t + i * 0.012, BEAT * 1.6, 0.09));
    ch.notes.forEach((n) => epiano(n, t + BEAT * 1.5, BEAT * 1.2, 0.06));
    ch.notes.slice(1).forEach((n) => epiano(n, t + BEAT * 3, BEAT * 1.0, 0.05));
    bass(ch.bass, t, BEAT * 1.4);
    bass(ch.bass + 7, t + BEAT * 1.5, BEAT * 0.9);
    bass(ch.bass, t + BEAT * 2, BEAT * 1.4);
    bass(ch.bass + 7, t + BEAT * 3.5, BEAT * 0.5);
    for (let b = 0; b < 8; b++) brush(t + b * BEAT / 2, b % 2 ? 0.035 : 0.06);
    // a few lazy vibraphone notes, never too busy
    if (bar % 2 === 0 || Math.random() < 0.5) {
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const pick = SCALE[Math.floor(Math.random() * SCALE.length)];
        vibe(pick, t + BEAT * (Math.floor(Math.random() * 7) / 2));
      }
    }
    bar++;
  }
  function schedule() {
    if (!ctx) return;
    while (nextBar < ctx.currentTime + 0.6) {
      if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + 0.05;
      playBar(nextBar);
      nextBar += BARLEN;
    }
  }

  // ---------- sound effects ----------
  function burst({ f = 1000, type = 'bandpass', q = 1, dur = 0.08, vol = 0.5, at = 0 }) {
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(sfxBus);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  function tone({ f = 200, f2, dur = 0.1, vol = 0.4, type = 'sine', at = 0 }) {
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + 0.02);
  }

  return {
    init,
    step: (v = 0.25) => burst({ f: 180, type: 'lowpass', dur: 0.06, vol: v }),
    bounce: () => { tone({ f: 140, f2: 70, dur: 0.12, vol: 0.5 }); burst({ f: 600, type: 'lowpass', dur: 0.05, vol: 0.35 }); },
    pad: () => { tone({ f: 220, f2: 110, dur: 0.09, vol: 0.55 }); burst({ f: 900, q: 0.8, dur: 0.07, vol: 0.6 }); },
    // k: 0 = a feather (faint, short, high tick) to 1 = a thick inside edge (loud woody crack)
    edge: (k = 0.5) => {
      const v = 0.12 + 0.65 * k;
      tone({ f: 3400 - 1600 * k, f2: 2500 - 1000 * k, dur: 0.018 + 0.04 * k, vol: v * 0.5, type: 'triangle' });
      burst({ f: 5000 - 1600 * k, type: 'highpass', dur: 0.012 + 0.03 * k, vol: v });
    },
    good: () => { tone({ f: 660, dur: 0.12, vol: 0.2, type: 'triangle' }); tone({ f: 990, dur: 0.2, vol: 0.2, type: 'triangle', at: 0.1 }); },
    bad: () => { tone({ f: 200, f2: 120, dur: 0.35, vol: 0.25, type: 'sawtooth' }); },
    blip: () => tone({ f: 1200, dur: 0.05, vol: 0.12, type: 'square' }),
    setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.9; },
    get muted() { return muted; },
    level: (bus) => lvl[bus],
    setLevel(bus, v) {
      lvl[bus] = Math.max(0, Math.min(10, Math.round(v)));
      if (musicBus) musicBus.gain.setTargetAtTime(musicGain(), ctx.currentTime, 0.03);
      if (sfxBus) sfxBus.gain.setTargetAtTime(sfxGain(), ctx.currentTime, 0.03);
    },
  };
})();
