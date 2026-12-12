// Umpire's Call — synthesised ground sounds (no audio files).
'use strict';

const Sfx = (() => {
  let ctx = null, master = null, crowdGain = null, muted = false;
  let noiseBuf = null;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.97 * b + 0.03 * w; d[i] = w * 0.5 + b * 3; }
    // crowd bed
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.6;
    crowdGain = ctx.createGain(); crowdGain.gain.value = 0.05;
    src.connect(bp); bp.connect(crowdGain); crowdGain.connect(master); src.start();
  }

  function burst({ f = 1000, type = 'bandpass', q = 1, dur = 0.08, vol = 0.5, at = 0 }) {
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(master);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function tone({ f = 200, f2, dur = 0.1, vol = 0.4, type = 'sine', at = 0 }) {
    if (!ctx) return;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }

  function crowd(level, time = 0.6) {
    if (!ctx) return;
    const t = ctx.currentTime;
    crowdGain.gain.cancelScheduledValues(t);
    crowdGain.gain.setValueAtTime(crowdGain.gain.value, t);
    crowdGain.gain.linearRampToValueAtTime(level, t + time);
  }

  return {
    init,
    step: (v = 0.25) => burst({ f: 180, type: 'lowpass', dur: 0.06, vol: v }),
    bounce: () => { tone({ f: 140, f2: 70, dur: 0.12, vol: 0.5 }); burst({ f: 600, type: 'lowpass', dur: 0.05, vol: 0.35 }); },
    pad: () => { tone({ f: 220, f2: 110, dur: 0.09, vol: 0.55 }); burst({ f: 900, q: 0.8, dur: 0.07, vol: 0.6 }); },
    edge: (v = 0.5) => { tone({ f: 2600, f2: 1800, dur: 0.035, vol: v * 0.5, type: 'triangle' }); burst({ f: 4200, type: 'highpass', dur: 0.025, vol: v }); },
    appeal: () => { crowd(0.32, 0.25); setTimeout(() => crowd(0.12, 1.4), 1300); },
    out: () => { crowd(0.45, 0.2); setTimeout(() => crowd(0.06, 2.5), 1800); },
    notOut: () => { crowd(0.15, 0.2); burst({ f: 300, type: 'lowpass', dur: 0.9, vol: 0.25 }); setTimeout(() => crowd(0.05, 1.5), 900); },
    good: () => { tone({ f: 660, dur: 0.12, vol: 0.2, type: 'triangle' }); tone({ f: 990, dur: 0.2, vol: 0.2, type: 'triangle', at: 0.1 }); },
    bad: () => { tone({ f: 200, f2: 120, dur: 0.35, vol: 0.25, type: 'sawtooth' }); },
    blip: () => tone({ f: 1200, dur: 0.05, vol: 0.12, type: 'square' }),
    crowd,
    setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8; },
    get muted() { return muted; },
  };
})();
