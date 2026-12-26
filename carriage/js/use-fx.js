// Carriage: the little sounds of using things, made on the spot: a door, a switch, a tap, a bell. use.js makes
// this once. Given A (main.js's things; only A.snd is used, which gives the sound once it's started), it gives back
//   play(kind)                 one sound, by name: 'door', 'clink', 'pour'…
//   loop(name, vol, freq, q)   a steady noise that's turned up and down: call it each frame with how loud it should be
export function makeFx(A) {
  const loops = {};
  function play(kind) {
    const s = A.snd(); if (!s) return;
    const a = s.a, t = a.currentTime, out = a.createGain(); out.connect(s.master);
    const tone = (f, d, vol, type = 'sine', f2, at = 0) => {
      const o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t + at);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + at + d);
      const e = a.createGain(); e.gain.setValueAtTime(0.0001, t + at); e.gain.exponentialRampToValueAtTime(vol, t + at + 0.004);
      e.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(e).connect(out); o.start(t + at);
      o.stop(t + at + d + 0.05);
    };
    const hiss = (d, f, vol, q = 1, at = 0, att = 0.004, type = 'bandpass') => {
      const n = a.createBufferSource(); n.buffer = s.noise; const b = a.createBiquadFilter(); b.type = type;
      b.frequency.value = f; b.Q.value = q; const e = a.createGain(); e.gain.setValueAtTime(0.0001, t + at);
      e.gain.exponentialRampToValueAtTime(vol, t + at + att); e.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
      n.connect(b).connect(e).connect(out); n.start(t + at, Math.random() * 3); n.stop(t + at + d + 0.05);
    };
    switch (kind) {
      case 'door': hiss(0.55, 380, 0.32, 0.6, 0, 0.12); hiss(0.05, 1700, 0.3, 3, 0.5); tone(150, 0.08, 0.12, 'triangle', null, 0.5); break;
      case 'switch': hiss(0.04, 1800, 0.6, 3); hiss(0.03, 900, 0.3, 2, 0.03); break;
      case 'blind': hiss(0.5, 900, 0.25, 0.6, 0, 0.05); hiss(0.08, 2000, 0.3, 2, 0.45); break;
      case 'window': hiss(0.7, 500, 0.3, 0.7, 0, 0.1); tone(90, 0.15, 0.25, 'sine', 60, 0.65); break;
      case 'tap': hiss(2.6, 3000, 0.1, 0.5, 0, 0.12); hiss(2.6, 900, 0.06, 0.6, 0, 0.12); break;
      case 'flush': hiss(2.4, 500, 0.45, 0.5, 0, 0.08, 'lowpass'); hiss(1.6, 2200, 0.12, 0.7, 0.3, 0.1); tone(70, 0.3, 0.2, 'sine', 50); break;
      case 'ding': tone(1568, 1.3, 0.1); tone(2093, 1.1, 0.04); break;
      case 'bell': tone(2637, 1.7, 0.14); tone(3951, 0.9, 0.04); break;
      case 'knock': for (const at of [0, 0.24, 0.46]) { tone(120, 0.14, 0.5, 'sine', 70, at); hiss(0.05, 420, 0.35, 1, at); } break;
      case 'clink': tone(3100, 0.3, 0.05); tone(4700, 0.18, 0.03); break;
      case 'sip': hiss(0.3, 650, 0.1, 1.4, 0, 0.06); break;
      case 'chew': hiss(0.07, 1100, 0.09, 2); hiss(0.07, 900, 0.09, 2, 0.2); break;
      case 'clack': tone(880, 0.04, 0.18, 'triangle'); hiss(0.03, 2600, 0.22, 3); break;
      case 'cards': for (let i = 0; i < 6; i++) hiss(0.04, 3200, 0.14, 2, i * 0.05); break;
      case 'book': hiss(0.06, 380, 0.4, 1); tone(110, 0.09, 0.18, 'triangle'); hiss(0.12, 2400, 0.05, 0.6, 0.02); break;
      case 'cloth': hiss(0.12, 1500, 0.12, 0.7, 0, 0.03); break;
      case 'screw': for (let i = 0; i < 9; i++) hiss(0.05, 900 + i * 40, 0.09, 6, i * 0.13, 0.015); tone(210, 0.9, 0.018, 'sawtooth', 260, 0.1); break;
      case 'squeeze': tone(150, 0.5, 0.05, 'sawtooth', 105); tone(70, 0.2, 0.3, 'sine', 50); hiss(0.4, 500, 0.12, 1.4, 0.05, 0.08); break;
      case 'tick': hiss(0.02, 4200, 0.25, 3); break;
      case 'dice': for (let i = 0; i < 6; i++) {
        tone(700 + Math.random() * 500, 0.03, 0.12, 'triangle', null, i * 0.06 + Math.random() * 0.02); hiss(0.03, 2400, 0.15, 4, i * 0.06);
      }
      break;
      case 'slide': hiss(1.4, 260, 0.22, 0.6, 0, 0.02); break;
      case 'hammer': hiss(0.02, 1800, 0.05, 1); break;
      case 'loyly': hiss(1.8, 2600, 0.38, 0.4, 0, 0.01); hiss(1.2, 700, 0.2, 0.5, 0.05, 0.02); break;
      case 'locker': hiss(0.06, 1500, 0.4, 4); tone(620, 0.25, 0.07, 'triangle'); break;
      case 'kettle': hiss(3.2, 3600, 0.05, 2, 0, 2.6); tone(1200, 0.05, 0.1, 'square', null, 3.1); break;
      case 'pour': hiss(1.0, 1100, 0.14, 1.2, 0, 0.05); break;
      case 'paper': hiss(0.3, 2600, 0.12, 0.6); break;
      case 'fire': for (let i = 0; i < 9; i++) hiss(0.03, 1500 + Math.random() * 2500, 0.2 + Math.random() * 0.2, 3, Math.random() * 1.2);
      hiss(1.2, 300, 0.15, 0.6, 0, 0.1); break;
      case 'thud': tone(85, 0.22, 0.45, 'sine', 55); break;
      case 'gas': hiss(0.4, 1800, 0.12, 0.6, 0, 0.05); tone(1400, 0.02, 0.1, 'square'); break;
      case 'cold': hiss(1.0, 900, 0.12, 0.5, 0, 0.1); hiss(0.05, 1500, 0.3, 3, 0.9); break;
      case 'pen': for (let i = 0; i < 5; i++) hiss(0.08, 5000, 0.04, 2, i * 0.12); break;
    }
  }
  // a steady noise that can be turned up and down: machines, the draught at an open window, the steam room
  function loop(name, vol, freq = 600, q = 0.7) {
    const s = A.snd(); if (!s) return;
    let L = loops[name];
    if (!L) {
      if (vol < 0.001) return;
      const a = s.a, n = a.createBufferSource(); n.buffer = s.noise; n.loop = true; const f = a.createBiquadFilter();
      f.type = 'bandpass'; f.Q.value = q; const g = a.createGain(); g.gain.value = 0;
      n.connect(f).connect(g).connect(s.master); n.start(); L = loops[name] = { f, g };
    }
    if (L.vol === vol && L.freq === freq) return;          // (it's on its way there already)
    L.vol = vol; L.freq = freq;
    const t = s.a.currentTime; L.g.gain.setTargetAtTime(vol, t, 0.12); L.f.frequency.setTargetAtTime(freq, t, 0.12);
  }
  return { play, loop };
}
