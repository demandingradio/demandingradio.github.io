/* Murmur — sound. Everything is synthesised.
 * The flock is the band: on every beat a few of them sing, and where each one
 * is decides its note. Lose one and you lose a voice.
 * Air sings (whistles), land keeps time (hooves) and calls low, water rings (glass). */
(function () {
  'use strict';
  let ac = null, out = null, wet = null, dry = null, noiseBuf = null;
  let muted = false;
  try { muted = localStorage.getItem('murmur_muted') === '1'; } catch (e) {}

  const PENT = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] };
  const PROG = { maj: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], min: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]] };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ac) return ac;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ac = new A();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    out = ac.createGain(); out.gain.value = muted ? 0 : 0.85;
    out.connect(comp); comp.connect(ac.destination);
    dry = ac.createGain(); dry.gain.value = 1; dry.connect(out);
    // reverb: a long soft room made from decaying noise
    const conv = ac.createConvolver();
    const len = ac.sampleRate * 3.2, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    conv.buffer = ir;
    wet = ac.createGain(); wet.gain.value = 0.55;
    conv.connect(out); wet.connect(conv);
    // a dotted-eighth echo feeding the reverb
    const dl = ac.createDelay(1); dl.delayTime.value = 0.45;
    const fb = ac.createGain(); fb.gain.value = 0.33;
    const dlf = ac.createBiquadFilter(); dlf.type = 'lowpass'; dlf.frequency.value = 2400;
    dl.connect(dlf); dlf.connect(fb); fb.connect(dl); dlf.connect(wet);
    S.echo = dl;
    // noise
    const n = ac.sampleRate * 2;
    noiseBuf = ac.createBuffer(1, n, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    makeBeds();
    return ac;
  }

  /* ---------- continuous beds: pad, wind, sea, rain ---------- */
  const bed = {};
  function makeBeds() {
    // pad: three voices, two detuned oscillators each, through a slow lowpass
    const padF = ac.createBiquadFilter(); padF.type = 'lowpass'; padF.frequency.value = 900; padF.Q.value = 0.4;
    const padG = ac.createGain(); padG.gain.value = 0;
    padF.connect(padG); padG.connect(dry); padG.connect(wet);
    bed.pad = { f: padF, g: padG, voices: [] };
    for (let v = 0; v < 3; v++) {
      const pair = [];
      for (const det of [-6, 7]) {
        const o = ac.createOscillator(); o.type = v === 0 ? 'triangle' : 'sawtooth';
        o.detune.value = det; o.frequency.value = 220;
        const g = ac.createGain(); g.gain.value = v === 0 ? 0.5 : 0.16;
        o.connect(g); g.connect(padF); o.start();
        pair.push(o);
      }
      bed.pad.voices.push(pair);
    }
    const loop = (freq, q, type) => {
      const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      const g = ac.createGain(); g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(dry); src.start();
      return { f, g };
    };
    bed.wind = loop(500, 0.6);
    bed.sea = loop(300, 0.5, 'lowpass');
    bed.rain = loop(5000, 0.4, 'highpass');
    // the deep: a low hum under the shoal
    const dg = ac.createGain(); dg.gain.value = 0;
    const dlp = ac.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 260;
    dlp.connect(dg); dg.connect(dry); dg.connect(wet);
    bed.drone = { g: dg, os: [] };
    for (const r of [0, 7, 12]) { const o = ac.createOscillator(); o.type = r === 12 ? 'sine' : 'triangle'; o.frequency.value = 73; o.connect(dlp); o.start(); bed.drone.os.push([o, r]); }
    // the murmur itself: a tight flock's wings, a soft rushing that breathes
    bed.wings = loop(1100, 0.9);
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.35;
    const lg = ac.createGain(); lg.gain.value = 350;
    lfo.connect(lg); lg.connect(bed.wings.f.frequency); lfo.start();
  }
  function glide(param, v, t) { if (!ac) return; param.cancelScheduledValues(ac.currentTime); param.setTargetAtTime(v, ac.currentTime, t || 0.6); }

  /* ---------- the song ---------- */
  let key = { root: 62, mode: 'maj' }, chordIdx = 0, tick = 0, nextT = 0, running = false;
  let singersFn = null;      // () => [{x 0..1, y 0..1, id}]
  let level = 0;             // 0..1 how full the flock is
  let song = 0;              // 0 = held close (a hush), 1 = let go (they sing)
  let onSing = null;         // (id, delaySeconds) so the picture can show who sang
  let kinds = { bird: 0, horse: 0, fish: 0 }; // how many of each are with you
  const BEAT = 60 / 92 / 2;  // eighth notes at 92 bpm

  function setChord(i) {
    if (!ac) return;
    const ch = PROG[key.mode][i % 4];
    bed.pad.voices.forEach((pair, v) => {
      const m = key.root - 12 + ch[v];
      for (const o of pair) o.frequency.setTargetAtTime(mtof(m), ac.currentTime, 0.9);
    });
    for (const [o, r] of bed.drone.os) o.frequency.setTargetAtTime(mtof(key.root - 24 + r), ac.currentTime, 1.5);
  }

  function whistle(t, midi, gain, pan) {
    const f = mtof(midi);
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f * 0.94, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
    const vib = ac.createOscillator(); vib.frequency.value = 5.5 + Math.random() * 2;
    const vg = ac.createGain(); vg.gain.value = f * 0.006;
    vib.connect(vg); vg.connect(o.frequency);
    const o2 = ac.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
    const g2 = ac.createGain(); g2.gain.value = 0.12;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(gain * 0.35, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    o.connect(g); o2.connect(g2); g2.connect(g);
    let last = g;
    if (p) { p.pan.value = Math.max(-0.9, Math.min(0.9, pan)); g.connect(p); last = p; }
    last.connect(dry); last.connect(wet); last.connect(S.echo);
    o.start(t); o2.start(t); vib.start(t);
    o.stop(t + 0.75); o2.stop(t + 0.75); vib.stop(t + 0.75);
  }

  // land: a low warm call, two detuned saws through a soft filter
  function horn(t, midi, gain, pan) {
    const f = mtof(midi);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7;
    lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1100, t + 0.15); lp.frequency.exponentialRampToValueAtTime(400, t + 1.2);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.09);
    g.gain.exponentialRampToValueAtTime(gain * 0.5, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    const os = [];
    for (const det of [-7, 6]) {
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.detune.value = det;
      o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.12);
      o.connect(lp); os.push(o);
    }
    lp.connect(g);
    const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    let last = g;
    if (p) { p.pan.value = Math.max(-0.9, Math.min(0.9, pan)); g.connect(p); last = p; }
    last.connect(dry); last.connect(wet);
    for (const o of os) { o.start(t); o.stop(t + 1.5); }
  }
  // water: glass, a bell with a bright inharmonic ring
  function bell(t, midi, gain, pan) {
    const f = mtof(midi);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    const parts = [[1, 1], [2.76, 0.28], [5.4, 0.09]];
    const os = [];
    for (const [m, a] of parts) {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f * m;
      const og = ac.createGain(); og.gain.value = a;
      o.connect(og); og.connect(g); os.push(o);
    }
    const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    let last = g;
    if (p) { p.pan.value = Math.max(-0.9, Math.min(0.9, pan)); g.connect(p); last = p; }
    last.connect(dry); last.connect(wet); last.connect(S.echo);
    for (const o of os) { o.start(t); o.stop(t + 1.9); }
  }
  // a hoof on turf: a low thump with a little grit
  function hoof(t, gain) {
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.16);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.connect(g); g.connect(dry); g.connect(wet);
    o.start(t); o.stop(t + 0.25);
    noiseHit(t, 0.06, 'lowpass', 1600, 0.6, gain * 0.35);
  }
  // the herd's drums, for when they're loose: a big low skin, a hand drum, a slap
  function drum(t, f0, f1, dur, gain, wetAmt) {
    const o = ac.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.5);
    const o2 = ac.createOscillator(); o2.type = 'triangle';
    o2.frequency.setValueAtTime(f0 * 1.52, t); o2.frequency.exponentialRampToValueAtTime(f1 * 1.52, t + dur * 0.4);
    const g = ac.createGain(), g2 = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(gain * 0.18, t + 0.006); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.35);
    const w = ac.createGain(); w.gain.value = wetAmt;
    o.connect(g); o2.connect(g2); g.connect(dry); g2.connect(dry); g.connect(w); w.connect(wet);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  const boom = (t, gain) => { drum(t, 72, 40, 0.75, gain, 0.35); noiseHit(t, 0.05, 'lowpass', 500, 0.7, gain * 0.25); };
  const tom = (t, gain, f) => { drum(t, f || 150, (f || 150) * 0.6, 0.3, gain, 0.25); };
  const slap = (t, gain) => noiseHit(t, 0.045, 'bandpass', 1100, 1.4, gain);
  // one bar of eighths, 3-3-2 in the low drum, the hand drum answering
  function drumLine(t, tick, lv) {
    const q = tick % 8, bar = Math.floor(tick / 8) % 4, h = BEAT / 2;
    const fill = bar === 3 && q >= 4;
    if (q === 0) boom(t, 0.42 * lv);
    else if (q === 3 || q === 6) boom(t, 0.3 * lv);
    if (bar % 2 === 1 && q === 7) boom(t + h, 0.16 * lv);
    if (fill) {
      // a run down the hand drums into the next bar
      const fs = [190, 170, 150, 130, 115, 100, 92, 84];
      tom(t, 0.17 * lv, fs[(q - 4) * 2]); tom(t + h, 0.13 * lv, fs[(q - 4) * 2 + 1]);
    } else {
      if (q === 2 || q === 5) tom(t, 0.16 * lv, q === 2 ? 150 : 125);
      if (q === 4 && Math.random() < 0.5) tom(t + h, 0.08 * lv, 170);
    }
    // the slaps keep it moving: on the offbeats, a breath louder before the downbeat
    slap(t + h + Math.random() * 0.01, (q === 7 ? 0.09 : 0.04 + Math.random() * 0.03) * lv);
    if (q % 2 === 1) slap(t + Math.random() * 0.008, 0.05 * lv);
  }
  function voice(kind, t, step, gain, pan) {
    const sc = PENT[key.mode];
    const m = (base) => base + sc[((step % 5) + 5) % 5] + 12 * Math.floor(step / 5);
    if (kind === 'horse') horn(t, m(key.root - 12), gain * 0.9, pan);
    else if (kind === 'fish') bell(t, m(key.root + 12), gain * 0.75, pan);
    else whistle(t, m(key.root + 12), gain, pan);
  }

  function schedule() {
    if (!running || !ac) return;
    while (nextT < ac.currentTime + 0.12) {
      const t = nextT;
      if (tick % 32 === 0) { setChord(chordIdx++); }
      const birds = singersFn ? singersFn() : [];
      const n = birds.length;
      const strong = tick % 4 === 0;
      const sing = (bd, step, gain, at) => {
        voice(bd.kind, at, step, gain, bd.x * 2 - 1);
        if (onSing) onSing(bd.id, at - ac.currentTime);
      };
      // the herd keeps time whatever it's doing: a gallop when held, the drums when let go
      if (kinds.horse) {
        const q = tick % 4, lv = Math.min(1, 0.35 + kinds.horse / 14);
        if (song < 0.5) { if (q !== 3) hoof(t + Math.random() * 0.012, (q === 2 ? 0.3 : 0.18) * lv); }
        else drumLine(t, tick, lv);
      }
      // the shoal's slow deep pulse while it's held
      if (kinds.fish && song < 0.5 && tick % 16 === 0) bell(t, key.root - 24, 0.05, 0);
      if (n && song < 0.5) {
        // held close: a hush. One soft voice now and then, near the middle.
        if (strong && Math.random() < 0.7) {
          const bd = birds[(tick * 7) % n];
          if (bd.kind !== 'horse') sing(bd, Math.max(0, Math.min(9, Math.floor(bd.x * 10))), 0.03, t + Math.random() * 0.01);
        }
      } else if (n) {
        // let go: they sing. More of them, louder, each in its own place.
        const voices = Math.min(5, 1 + Math.floor(n / 9));
        const p = 0.45 + Math.min(0.45, n / 60);
        if (strong || Math.random() < p) {
          const used = new Set();
          for (let v = 0; v < voices; v++) {
            if (!strong && v > 0 && Math.random() < 0.4) continue;
            const bd = birds[(tick * 7 + v * 13) % n];
            // calls are slower: a horse calls on the strong beats only
            if (bd.kind === 'horse' && (!strong || v > 1)) continue;
            // across the screen = up the scale; the ones out front sing higher
            let st = Math.floor(bd.x * 10) + (bd.id % 3) - 1;
            if (bd.y < 0.4) st += 5;
            st = Math.max(0, Math.min(14, st));
            if (used.has(bd.kind + st)) continue;
            used.add(bd.kind + st);
            const gain = (strong ? 0.1 : 0.075) * (0.7 + 0.3 * (1 - bd.y));
            const at = t + Math.random() * 0.015;
            sing(bd, st, gain, at);
            // sometimes a little two-note phrase
            if (bd.kind !== 'horse' && Math.random() < 0.22) voice(bd.kind, at + BEAT, Math.min(14, st + 1 + (bd.id % 2)), gain * 0.8, bd.x * 2 - 1);
          }
        }
      }
      tick++;
      nextT += BEAT;
    }
  }
  let timer = 0;
  function start() {
    if (!init()) return;
    if (ac.state === 'suspended') ac.resume();
    if (running) return;
    running = true; tick = 0; nextT = ac.currentTime + 0.1;
    clearInterval(timer);
    timer = setInterval(schedule, 40);
  }
  function stop() { running = false; clearInterval(timer); if (ac) glide(bed.pad.g.gain, 0, 0.8); }

  /* ---------- one-shots ---------- */
  function noiseHit(t, dur, type, freq, q, gain, sweepTo) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.05, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dry); g.connect(wet);
    s.start(t, Math.random(), dur + 0.1);
  }

  let kindNow = 'bird';
  const voiceOf = (k) => (k === 'horse' ? horn : k === 'fish' ? bell : whistle);
  const S = {
    setKind(k) { kindNow = k; },
    get muted() { return muted; },
    setMuted(m) {
      muted = m;
      try { localStorage.setItem('murmur_muted', m ? '1' : '0'); } catch (e) {}
      if (out && ac) out.gain.setTargetAtTime(m ? 0 : 0.85, ac.currentTime, 0.1);
    },
    unlock() { const a = init(); if (a && a.state === 'suspended') a.resume(); },
    start, stop,
    setSingers(fn) { singersFn = fn; },
    setOnSing(fn) { onSing = fn; },
    setKey(k) {
      key = k; chordIdx = 0;
      if (ac) setChord(0);
    },
    // continuous mix: flock fullness, wind 0..1, sea 0..1, rain 0..1
    mix(o) {
      if (!ac) return;
      level = o.level;
      song = o.song || 0;
      kinds = o.kinds || { bird: 1, horse: 0, fish: 0 };
      const kb = kinds.bird ? 1 : 0, kf = kinds.fish ? 1 : 0;
      bed.wings.g.gain.setTargetAtTime(kb * (1 - song) * (0.015 + 0.06 * level), ac.currentTime, 0.35);
      bed.drone.g.gain.setTargetAtTime(kf * (0.025 + (1 - song) * 0.06), ac.currentTime, 0.8);
      bed.pad.g.gain.setTargetAtTime(0.02 + 0.05 * level * (0.6 + 0.4 * song), ac.currentTime, 1.2);
      bed.pad.f.frequency.setTargetAtTime(450 + 700 * level + 900 * song * level, ac.currentTime, 1.0);
      bed.wind.g.gain.setTargetAtTime(0.012 + o.wind * 0.12, ac.currentTime, 0.4);
      bed.wind.f.frequency.setTargetAtTime(380 + o.wind * 600, ac.currentTime, 0.6);
      bed.sea.g.gain.setTargetAtTime(o.sea * 0.09, ac.currentTime, 1.2);
      bed.rain.g.gain.setTargetAtTime(o.rain * 0.05, ac.currentTime, 0.8);
    },
    join(x) {
      if (!ac || muted) return;
      const t = ac.currentTime;
      const sc = PENT[key.mode];
      const v = voiceOf(kindNow), dn = kindNow === 'horse' ? 24 : 0;
      v(t, key.root + 24 + sc[2] - dn, 0.07, x * 2 - 1);
      v(t + 0.08, key.root + 24 + sc[4] - dn, 0.06, x * 2 - 1);
    },
    // a resting bird hears the song and answers
    heard(x) {
      if (!ac || muted) return;
      const t = ac.currentTime, sc = PENT[key.mode];
      const v = voiceOf(kindNow), dn = kindNow === 'horse' ? 24 : 0;
      v(t, key.root + 24 + sc[4] - dn, 0.05, x * 2 - 1);
      v(t + 0.12, key.root + 24 + sc[3] - dn, 0.045, x * 2 - 1);
    },
    lost(x) {
      if (!ac || muted) return;
      const t = ac.currentTime;
      const o = ac.createOscillator(); o.type = 'sine';
      const f = mtof(key.root + 19);
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.5, t + 0.9);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g); g.connect(dry); g.connect(wet);
      o.start(t); o.stop(t + 1.2);
    },
    pred(kind) {
      if (!ac || muted) return;
      const t = ac.currentTime;
      if (kind === 'wolf') {
        // a howl, far off
        const o = ac.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(380, t); o.frequency.linearRampToValueAtTime(620, t + 0.6); o.frequency.linearRampToValueAtTime(560, t + 1.6); o.frequency.linearRampToValueAtTime(420, t + 2.3);
        const vib = ac.createOscillator(); vib.frequency.value = 5; const vg = ac.createGain(); vg.gain.value = 9; vib.connect(vg); vg.connect(o.frequency);
        const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        o.connect(g); g.connect(wet); g.connect(dry);
        o.start(t); vib.start(t); o.stop(t + 2.5); vib.stop(t + 2.5);
      } else if (kind === 'shark') {
        // nothing to hear underwater but your own fear: two low pulses
        for (const d of [0, 0.55]) {
          const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = 52;
          const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.22, t + d + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5);
          o.connect(g); g.connect(dry); o.start(t + d); o.stop(t + d + 0.55);
        }
      } else S.hawk();
    },
    splash(near) {
      if (!ac || muted) return;
      const t = ac.currentTime;
      noiseHit(t, 0.35, 'bandpass', 1800, 0.6, 0.18 * near, 500);
      for (let i = 0; i < 7; i++) {
        const o = ac.createOscillator(); o.type = 'sine';
        const at = t + 0.08 + i * 0.05 + Math.random() * 0.04, f = 500 + Math.random() * 700;
        o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 1.8, at + 0.06);
        const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.03 * near, at + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
        o.connect(g); g.connect(dry); g.connect(wet); o.start(at); o.stop(at + 0.08);
      }
    },
    dive() { if (!ac || muted) return; noiseHit(ac.currentTime, 1.3, 'bandpass', 900, 1.2, 0.04, 2600); },
    hawk() {
      if (!ac || muted) return;
      const t = ac.currentTime;
      // a thin descending scream
      for (const [d, f0] of [[0, 3200], [0.28, 2900]]) {
        const o = ac.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(f0, t + d); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + d + 0.5);
        const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 4;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.05, t + d + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5);
        o.connect(bp); bp.connect(g); g.connect(dry); g.connect(wet);
        o.start(t + d); o.stop(t + d + 0.55);
      }
    },
    thunder(near) {
      if (!ac || muted) return;
      const t = ac.currentTime;
      noiseHit(t, 0.12, 'highpass', 2000, 0.5, 0.25 * near);
      noiseHit(t + 0.05, 2.6, 'lowpass', 400, 0.7, 0.5 * near, 60);
    },
    flash() { if (!ac || muted) return; noiseHit(ac.currentTime, 1.2, 'bandpass', 1200, 0.3, 0.05, 300); },
    chime() {
      if (!ac || muted) return;
      const t = ac.currentTime;
      const sc = PENT[key.mode];
      [0, 2, 4, 5, 7].forEach((s, i) => whistle(t + i * 0.16, key.root + 12 + sc[s % 5] + 12 * Math.floor(s / 5), 0.08, (i - 2) / 3));
    },
    cloud() { if (!ac || muted) return; noiseHit(ac.currentTime, 2.4, 'lowpass', 900, 0.5, 0.08, 300); },
  };

  window.Sound = S;
})();
