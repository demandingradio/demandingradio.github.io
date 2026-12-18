// The plate's voice. Only sound: what it sings and how loud is decided in still.wat.
window.Sound = (() => {
  let ac = null, master, tone, tone2, toneG, saw, sawF, sawG, scrF, scrG, hissF, hissG, wet;
  const S = { muted: false };

  function noise(ac) {
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = ac.createBufferSource(); n.buffer = b; n.loop = true; n.start(); return n;
  }

  S.start = () => {
    if (ac) { ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = S.muted ? 0 : 0.9;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ac.destination);
    // a little room: two feedback delays
    wet = ac.createGain(); wet.gain.value = 0.22; wet.connect(master);
    for (const [t, fb] of [[0.067, 0.42], [0.113, 0.38]]) {
      const d = ac.createDelay(1), g = ac.createGain(), lp = ac.createBiquadFilter();
      d.delayTime.value = t; g.gain.value = fb; lp.type = 'lowpass'; lp.frequency.value = 2600;
      wet.connect(d); d.connect(lp); lp.connect(g); g.connect(d); lp.connect(master);
    }
    const out = ac.createGain(); out.connect(master); out.connect(wet);
    // the ringing brass: a pure tone, with a faint beating partner
    tone = ac.createOscillator(); tone.type = 'sine';
    tone2 = ac.createOscillator(); tone2.type = 'sine';
    toneG = ac.createGain(); toneG.gain.value = 0;
    const t2g = ac.createGain(); t2g.gain.value = 0.25;
    tone.connect(toneG); tone2.connect(t2g); t2g.connect(toneG); toneG.connect(out);
    // the bow's buzz: rosin on brass, a bright rasp around the note
    saw = ac.createOscillator(); saw.type = 'sawtooth';
    sawF = ac.createBiquadFilter(); sawF.type = 'bandpass'; sawF.Q.value = 5;
    sawG = ac.createGain(); sawG.gain.value = 0;
    saw.connect(sawF); sawF.connect(sawG); sawG.connect(out);
    const n = noise(ac);
    scrF = ac.createBiquadFilter(); scrF.type = 'bandpass'; scrF.Q.value = 2.5;
    scrG = ac.createGain(); scrG.gain.value = 0;
    n.connect(scrF); scrF.connect(scrG); scrG.connect(out);
    // sand: the hiss of grains landing
    hissF = ac.createBiquadFilter(); hissF.type = 'highpass'; hissF.frequency.value = 5200;
    hissG = ac.createGain(); hissG.gain.value = 0;
    n.connect(hissF); hissF.connect(hissG); hissG.connect(master);
    tone.start(); tone2.start(); saw.start();
  };

  // o: { bowing, captured, hz, env, hops, grains }
  S.update = (o) => {
    if (!ac) return;
    const t = ac.currentTime, hz = Math.max(40, o.hz);
    tone.frequency.setTargetAtTime(hz, t, 0.012);
    tone2.frequency.setTargetAtTime(hz * 1.0021, t, 0.012);
    saw.frequency.setTargetAtTime(hz, t, 0.012);
    sawF.frequency.setTargetAtTime(hz * 1.5, t, 0.02);
    scrF.frequency.setTargetAtTime(Math.min(6000, hz * 2), t, 0.02);
    const soft = 1 / Math.sqrt(Math.max(1, hz / 260));   // high notes are piercing: keep them gentle
    if (o.bowing) {
      const sing = o.captured ? o.env : 0.1 * o.env;
      toneG.gain.setTargetAtTime(0.32 * soft * sing, t, 0.09);
      sawG.gain.setTargetAtTime((o.captured ? 0.035 : 0.02) * soft * (0.4 + o.env), t, 0.05);
      scrG.gain.setTargetAtTime(o.captured ? 0.012 : 0.05, t, 0.05);
    } else {
      toneG.gain.setTargetAtTime(0, t, 1.1);                 // brass rings on after the bow leaves
      sawG.gain.setTargetAtTime(0, t, 0.04);
      scrG.gain.setTargetAtTime(0, t, 0.04);
    }
    hissG.gain.setTargetAtTime(0.09 * Math.min(1, o.hops / Math.max(1, o.grains) * 2.2), t, 0.06);
  };

  // a figure found: the plate's own note, struck softly, low and high
  S.found = (hz) => {
    if (!ac || S.muted) return;
    const t = ac.currentTime;
    for (const [m, a, d] of [[0.5, 0.16, 2.4], [1, 0.08, 1.6], [2.76 / 2, 0.04, 1.1]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = Math.min(4000, hz * m);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(wet); g.connect(master); o.start(t); o.stop(t + d + 0.1);
    }
  };

  S.setMuted = (m) => { S.muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ac.currentTime, 0.05); };
  return S;
})();
