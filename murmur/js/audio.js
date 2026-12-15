/* Murmur — sound. Everything is synthesised.
 * The flock is the band: on every beat a few birds sing, and where each bird
 * flies decides its note. Lose a bird and you lose a voice. */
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
  }
  function glide(param, v, t) { if (!ac) return; param.cancelScheduledValues(ac.currentTime); param.setTargetAtTime(v, ac.currentTime, t || 0.6); }

  /* ---------- the song ---------- */
  let key = { root: 62, mode: 'maj' }, chordIdx = 0, tick = 0, nextT = 0, running = false;
  let singersFn = null;      // () => [{x 0..1, y 0..1, id}]
  let level = 0;             // 0..1 how full the flock is
  const BEAT = 60 / 92 / 2;  // eighth notes at 92 bpm

  function setChord(i) {
    if (!ac) return;
    const ch = PROG[key.mode][i % 4];
    bed.pad.voices.forEach((pair, v) => {
      const m = key.root - 12 + ch[v];
      for (const o of pair) o.frequency.setTargetAtTime(mtof(m), ac.currentTime, 0.9);
    });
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

  function schedule() {
    if (!running || !ac) return;
    while (nextT < ac.currentTime + 0.12) {
      const t = nextT;
      if (tick % 32 === 0) { setChord(chordIdx++); }
      const birds = singersFn ? singersFn() : [];
      const n = birds.length;
      if (n) {
        // fuller flocks sing more often and in more voices
        const voices = Math.min(4, 1 + Math.floor(n / 14));
        const p = 0.32 + Math.min(0.5, n / 80);
        const strong = tick % 4 === 0;
        if (strong || Math.random() < p) {
          const used = new Set();
          for (let v = 0; v < voices; v++) {
            if (!strong && v > 0 && Math.random() < 0.5) continue;
            const b = birds[(tick * 7 + v * 13) % n];
            const sc = PENT[key.mode];
            // across the screen = up the scale, two octaves
            const step = Math.max(0, Math.min(9, Math.floor(b.x * 10)));
            if (used.has(step)) continue;
            used.add(step);
            const midi = key.root + 12 + sc[step % 5] + 12 * Math.floor(step / 5);
            whistle(t + Math.random() * 0.015, midi, (strong ? 0.085 : 0.06) * (0.6 + 0.4 * (1 - b.y)), b.x * 2 - 1);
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

  const S = {
    get muted() { return muted; },
    setMuted(m) {
      muted = m;
      try { localStorage.setItem('murmur_muted', m ? '1' : '0'); } catch (e) {}
      if (out && ac) out.gain.setTargetAtTime(m ? 0 : 0.85, ac.currentTime, 0.1);
    },
    unlock() { const a = init(); if (a && a.state === 'suspended') a.resume(); },
    start, stop,
    setSingers(fn) { singersFn = fn; },
    setKey(k) {
      key = k; chordIdx = 0;
      if (ac) setChord(0);
    },
    // continuous mix: flock fullness, wind 0..1, sea 0..1, rain 0..1
    mix(o) {
      if (!ac) return;
      level = o.level;
      bed.pad.g.gain.setTargetAtTime(0.02 + 0.05 * level, ac.currentTime, 1.2);
      bed.pad.f.frequency.setTargetAtTime(500 + 1400 * level, ac.currentTime, 1.5);
      bed.wind.g.gain.setTargetAtTime(0.012 + o.wind * 0.12, ac.currentTime, 0.4);
      bed.wind.f.frequency.setTargetAtTime(380 + o.wind * 600, ac.currentTime, 0.6);
      bed.sea.g.gain.setTargetAtTime(o.sea * 0.09, ac.currentTime, 1.2);
      bed.rain.g.gain.setTargetAtTime(o.rain * 0.05, ac.currentTime, 0.8);
    },
    join(x) {
      if (!ac || muted) return;
      const t = ac.currentTime;
      const sc = PENT[key.mode];
      whistle(t, key.root + 24 + sc[2], 0.07, x * 2 - 1);
      whistle(t + 0.08, key.root + 24 + sc[4], 0.06, x * 2 - 1);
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
