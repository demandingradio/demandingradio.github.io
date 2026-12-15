/* Crease — sound, all synthesised (no files). Paper rustle, crease tick, a soft chime. */
(function () {
  'use strict';
  let ac = null, master = null, noiseBuf = null;
  let muted = false;
  try { muted = localStorage.getItem('crease_muted') === '1'; } catch (e) {}

  function ctx() {
    if (ac) return ac;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ac = new A();
    master = ac.createGain();
    master.gain.value = 0.9;
    master.connect(ac.destination);
    const n = ac.sampleRate * 1.2;
    noiseBuf = ac.createBuffer(1, n, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let b = 0;
    for (let i = 0; i < n; i++) {
      // crackly noise: white with sparse spikes, like paper fibres
      const spike = Math.random() < 0.02 ? (Math.random() * 2 - 1) * 2.2 : 0;
      b = 0.6 * b + 0.4 * (Math.random() * 2 - 1);
      d[i] = b * 0.7 + spike;
    }
    return ac;
  }

  function unlock() {
    const a = ctx();
    if (a && a.state === 'suspended') a.resume();
  }

  function noise(t, dur, freq, q, gain, sweep) {
    const a = ac;
    const src = a.createBufferSource();
    src.buffer = noiseBuf;
    const bp = a.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq, t);
    if (sweep) bp.frequency.exponentialRampToValueAtTime(freq * sweep, t + dur);
    bp.Q.value = q;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.03, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(t, Math.random() * 0.8, dur + 0.05);
  }

  function tone(t, f, dur, gain, type) {
    const a = ac;
    const o = a.createOscillator();
    o.type = type || 'sine';
    o.frequency.value = f;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  const S = {
    get muted() { return muted; },
    setMuted(m) {
      muted = m;
      try { localStorage.setItem('crease_muted', m ? '1' : '0'); } catch (e) {}
    },
    unlock,
    lift() { if (muted || !ctx()) return; const t = ac.currentTime; noise(t, 0.16, 2600, 0.9, 0.10, 1.6); },
    tick() { if (muted || !ctx()) return; const t = ac.currentTime; noise(t, 0.035, 4200, 3, 0.10); },
    fold(layers) {
      if (muted || !ctx()) return;
      const t = ac.currentTime;
      noise(t, 0.22, 1800, 0.8, 0.16, 0.5);
      // the press: a soft low thump, heavier with more paper
      noise(t + 0.12, 0.12, 380, 1.2, 0.18 + Math.min(0.12, layers * 0.02));
      noise(t + 0.13, 0.05, 5200, 2, 0.05);
    },
    unfold() { if (muted || !ctx()) return; const t = ac.currentTime; noise(t, 0.2, 1400, 0.8, 0.12, 2.0); },
    nope() { if (muted || !ctx()) return; const t = ac.currentTime; tone(t, 150, 0.12, 0.08, 'triangle'); tone(t + 0.07, 120, 0.14, 0.06, 'triangle'); },
    solved() {
      if (muted || !ctx()) return;
      const t = ac.currentTime + 0.05;
      // pentatonic, a little like a wooden chime
      const notes = [659.3, 784, 987.8, 1318.5];
      notes.forEach((f, i) => {
        tone(t + i * 0.11, f, 1.4, 0.10, 'sine');
        tone(t + i * 0.11, f * 2.01, 0.4, 0.025, 'sine');
      });
    },
    page() { if (muted || !ctx()) return; const t = ac.currentTime; noise(t, 0.3, 3000, 0.6, 0.06, 0.4); },
  };

  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  S.buzz = buzz;

  window.CreaseSound = S;
})();
