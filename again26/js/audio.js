// Again '26: sound, all made here with Web Audio (no files). Soft, short and in key, so it can't grate.
let ctx = null, master = null, sfxBus = null, padBus = null, verb = null;
let vol = 0.8, musicOn = true;
const NOTES = [0, 2, 4, 7, 9];   // a major pentatonic: anything played together agrees

export function audioInit() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(comp);
  padBus = ctx.createGain(); padBus.gain.value = musicOn ? 0.16 : 0; padBus.connect(comp);
  // a small reverb from decaying noise
  verb = ctx.createConvolver();
  const len = ctx.sampleRate * 1.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  verb.buffer = ir;
  const vg = ctx.createGain(); vg.gain.value = 0.35; verb.connect(vg); vg.connect(comp);
  startPad();
}
export function setVolume(v) { vol = v; if (master) master.gain.value = v; }
export function setMusic(on) { musicOn = on; if (padBus) padBus.gain.setTargetAtTime(on ? 0.16 : 0, ctx.currentTime, 0.3); }
const hz = (semi) => 220 * Math.pow(2, semi / 12);

function tone(freq, dur, { type = 'sine', gain = 0.3, attack = 0.005, slide = 0, wet = 0.3, when = 0, bus = sfxBus } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); if (wet) { const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, { gain = 0.2, freq = 1200, q = 1, type = 'bandpass', when = 0, slide = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const len = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t);
}

// ghosts are quieter and a little higher, so you can tell your own steps from theirs
export function sfx(name, o = {}) {
  if (!ctx) return;
  const ghost = o.ghost ? 1 : 0, gg = ghost ? 0.35 : 1;
  switch (name) {
    case 'jump': tone(hz(7 + ghost * 5), 0.14, { type: 'triangle', gain: 0.16 * gg, slide: 1.5, wet: 0.1 }); break;
    case 'land': noise(0.08, { gain: 0.12 * gg * Math.min(1, (o.v || 0.2) * 3), freq: 380, q: 0.7, type: 'lowpass' }); break;
    case 'plateOn': tone(hz(12 + (o.kind || 0) * 4), 0.25, { type: 'sine', gain: 0.22 }); tone(hz(19 + (o.kind || 0) * 4), 0.3, { gain: 0.1, when: 0.04 }); break;
    case 'plateOff': tone(hz(7 + (o.kind || 0) * 4), 0.18, { type: 'sine', gain: 0.14 }); break;
    case 'doorOpen': noise(0.35, { gain: 0.18, freq: 500, slide: 4, q: 2 }); tone(hz(-5), 0.4, { type: 'sawtooth', gain: 0.04, slide: 2 }); break;
    case 'doorShut': noise(0.3, { gain: 0.18, freq: 1800, slide: 0.25, q: 2 }); tone(hz(-12), 0.25, { type: 'square', gain: 0.03 }); break;
    case 'lever': tone(hz(16), 0.06, { type: 'square', gain: 0.07, wet: 0 }); noise(0.05, { gain: 0.1, freq: 3000 }); break;
    case 'key': [0, 4, 7, 12].forEach((n, i) => tone(hz(24 + n), 0.35, { gain: 0.12, when: i * 0.05 })); break;
    case 'lock': tone(hz(12), 0.5, { type: 'triangle', gain: 0.18 }); noise(0.4, { gain: 0.12, freq: 900, slide: 0.3 }); break;
    case 'crack': noise(0.12, { gain: 0.1, freq: 2400, q: 3 }); break;
    case 'crumble': noise(0.6, { gain: 0.25, freq: 300, type: 'lowpass', slide: 0.4 }); break;
    case 'poof': tone(hz(19), 0.4, { type: 'sine', gain: 0.12, slide: 0.5 }); noise(0.3, { gain: 0.08, freq: 4000, slide: 0.3 }); break;
    case 'die': tone(hz(0), 0.6, { type: 'sawtooth', gain: 0.09, slide: 0.35 }); noise(0.5, { gain: 0.15, freq: 700, slide: 0.3 }); break;
    case 'keep': tone(hz(12), 0.18, { type: 'triangle', gain: 0.16 }); tone(hz(19), 0.3, { type: 'triangle', gain: 0.12, when: 0.07 }); break;
    case 'rewind': {   // the tape spooling back: a falling whir with flutter
      const t = ctx.currentTime, d = o.dur || 0.8;
      const s = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      s.type = 'sawtooth'; s.frequency.setValueAtTime(900, t); s.frequency.exponentialRampToValueAtTime(160, t + d);
      lfo.frequency.value = 23; lg.gain.value = 60; lfo.connect(lg); lg.connect(s.frequency);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.05); g.gain.setValueAtTime(0.05, t + d - 0.1); g.gain.linearRampToValueAtTime(0, t + d);
      s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t); lfo.start(t); s.stop(t + d + 0.05); lfo.stop(t + d + 0.05);
      noise(d, { gain: 0.05, freq: 2500, q: 0.5, slide: 0.3 });
      break;
    }
    case 'win': [0, 4, 7, 11, 14, 19].forEach((n, i) => tone(hz(12 + n), 0.9, { type: 'triangle', gain: 0.12, when: i * 0.07, wet: 0.6 })); break;
    case 'err': tone(hz(-2), 0.12, { type: 'square', gain: 0.06, wet: 0 }); tone(hz(-3), 0.14, { type: 'square', gain: 0.06, when: 0.1, wet: 0 }); break;
    case 'tick': tone(hz(24), 0.04, { type: 'sine', gain: 0.07, wet: 0 }); break;
    case 'ui': tone(hz(19), 0.06, { type: 'sine', gain: 0.08, wet: 0.1 }); break;
    case 'glitch': [0, 0.045, 0.09].forEach((w, i) => tone(hz(31 - i * 7), 0.05, { type: 'square', gain: 0.045, wet: 0.05, when: w })); noise(0.12, { gain: 0.05, freq: 5000, q: 4 }); break;
    case 'forget': tone(hz(14), 0.3, { type: 'sine', gain: 0.12, slide: 0.6 }); break;
  }
}

// a slow pad that drifts through the scale; quiet under everything
function startPad() {
  const base = 110;
  const voices = [0, 7, 12, 16].map((semi, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = base * Math.pow(2, semi / 12);
    o.detune.value = (i - 1.5) * 6;
    f.type = 'lowpass'; f.frequency.value = 900;
    g.gain.value = 0.0;
    o.connect(f); f.connect(g); g.connect(padBus); const w = ctx.createGain(); w.gain.value = 0.6; g.connect(w); w.connect(verb);
    o.start();
    return { o, g };
  });
  let step = 0;
  const chords = [[0, 7, 12, 16], [-3, 4, 9, 12], [2, 9, 14, 17], [-5, 2, 7, 14]];
  const next = () => {
    const ch = chords[step++ % chords.length];
    const t = ctx.currentTime;
    voices.forEach((v, i) => {
      v.o.frequency.setTargetAtTime(base * Math.pow(2, ch[i] / 12), t, 1.2);
      v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0.25 - i * 0.04, t, 1.5);
    });
    setTimeout(next, 8000);
  };
  next();
  void NOTES;
}
