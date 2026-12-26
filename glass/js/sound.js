/* Glass — sound. Everything is made here, from sine waves and a little noise.
 * Struck glass rings with partials that aren't whole multiples of each other (about 1, 2.76
 * and 5.4 times the fundamental), which is why it sounds like a bell and not a flute. */
(function () {
  'use strict';
  let ac = null, out = null, verb = null, muted = false;
  function ctx() {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    out = ac.createGain(); out.gain.value = 0.55;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    out.connect(lp); lp.connect(ac.destination);
    // a small room: two feedback delays, darkened
    verb = ac.createGain(); verb.gain.value = 0.32;
    for (const [t, fb] of [[0.083, 0.42], [0.127, 0.38]]) {
      const d = ac.createDelay(1); d.delayTime.value = t;
      const g = ac.createGain(); g.gain.value = fb;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600;
      verb.connect(d); d.connect(f); f.connect(g); g.connect(d); f.connect(out);
    }
    return ac;
  }
  function resume() { const a = ctx(); if (a && a.state === 'suspended') a.resume(); }

  function chime(freq, vol, when) {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + (when || 0);
    [[1, 1, 2.6], [2.76, 0.42, 1.3], [5.4, 0.2, 0.6], [8.93, 0.07, 0.35]].forEach(([m, g, dec]) => {
      const o = a.createOscillator(), e = a.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(vol * g, t + 0.004);
      e.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      o.connect(e); e.connect(out); e.connect(verb);
      o.start(t); o.stop(t + dec + 0.05);
    });
  }
  // glass set down on an aluminium table
  function tink(soft) {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime, n = Math.floor(a.sampleRate * 0.03);
    const buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
    const s = a.createBufferSource(); s.buffer = buf;
    const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 1.4;
    const g = a.createGain(); g.gain.value = soft ? 0.12 : 0.3;
    s.connect(bp); bp.connect(g); g.connect(out); s.start(t);
    chime(soft ? 2350 : 1980, soft ? 0.025 : 0.05);
  }
  // a quiet tick as glass is turned, like a detent
  let lastTick = 0;
  function tick() {
    const a = ctx(); if (!a || muted) return;
    if (a.currentTime - lastTick < 0.035) return; lastTick = a.currentTime;
    const o = a.createOscillator(), e = a.createGain(), t = a.currentTime;
    o.type = 'triangle'; o.frequency.value = 2900 + Math.random() * 200;
    e.gain.setValueAtTime(0.022, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    o.connect(e); e.connect(out); o.start(t); o.stop(t + 0.04);
  }
  // D major pentatonic, so any two of these sound well together
  const SCALE = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0, 987.77];
  const PITCH = { red: 0, any: 2, green: 3, white: 5, blue: 6, dark: 1 };
  function lit(want, k) { chime(SCALE[Math.min(SCALE.length - 1, (PITCH[want] || 2) + (k || 0) % 2)] , 0.11); }
  function solved(n) {
    for (let i = 0; i < 5; i++) chime(SCALE[[0, 2, 3, 5, 7][i]] * (n % 2 ? 1 : 1), 0.08, i * 0.11);
    chime(SCALE[9], 0.05, 0.62);
  }
  window.Sound = {
    resume, tink, tick, lit, solved,
    get muted() { return muted; },
    set muted(v) { muted = !!v; },
  };
})();
