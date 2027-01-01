// Outback: the engine and the horn.
P.parts.sound.ute = (sfx) => {
  const { env, S, to } = sfx;

  // the ute: one low engine note that goes up as you do, a rumble for the dirt, and a horn that was never the ute's own
  let motor = null;

  S.engine = (v, rough = 0) => {
    if (!S.on) return;
    const n = sfx.a.currentTime;
    if (!motor) {
      if (v < 0) return;
      const o = sfx.a.createOscillator(),
        o2 = sfx.a.createOscillator(),
        f = sfx.a.createBiquadFilter(),
        g = sfx.a.createGain(),
        s = sfx.a.createBufferSource(),
        l = sfx.a.createBiquadFilter(),
        g2 = sfx.a.createGain();
      o.type = 'sawtooth';
      o2.type = 'square';
      f.type = 'lowpass';
      f.Q.value = 1.2;
      o.connect(f);
      o2.connect(f);
      f.connect(g).connect(sfx.out);
      g.gain.value = 0;
      s.buffer = sfx.noise;
      s.loop = true;
      l.type = 'bandpass';
      l.Q.value = 0.5;
      s.connect(l).connect(g2).connect(sfx.out);
      g2.gain.value = 0;
      o.start();
      o2.start();
      s.start();
      motor = { o, o2, f, g, l, g2 };
    }
    const m = motor,
      on = v >= 0 ? 1 : 0,
      w = Math.max(0, v),
      gear = w < 0.3 ? w / 0.3 : w < 0.62 ? 0.45 + ((w - 0.3) / 0.32) * 0.55 : 0.6 + ((w - 0.62) / 0.38) * 0.5,
      hz = 34 + gear * 34;
    m.o.frequency.setTargetAtTime(hz, n, 0.09);
    m.o2.frequency.setTargetAtTime(hz * 0.5, n, 0.09);
    m.f.frequency.setTargetAtTime(150 + gear * 230, n, 0.1);
    m.g.gain.setTargetAtTime(on * (0.024 + gear * 0.022), n, 0.12);
    m.l.frequency.setTargetAtTime(260 + w * 500 + rough * 200, n, 0.1);
    m.g2.gain.setTargetAtTime(on * w * (0.05 + rough * 0.09), n, 0.1);
  };

  S.horn = () => {
    if (!S.on) return;
    const t = sfx.a.currentTime;
    for (const f of [311, 392]) {
      const o = sfx.a.createOscillator(),
        b = sfx.a.createBiquadFilter(),
        g = sfx.a.createGain();
      o.type = 'sawtooth';
      o.frequency.value = f;
      b.type = 'lowpass';
      b.frequency.value = 1500;
      o.connect(b).connect(g);
      env(g, t, [
        [0.02, 0.09],
        [0.26, 0.08],
        [0.34, 0],
      ]);
      to(g, 0, 1);
      o.start(t);
      o.stop(t + 0.4);
    }
  };
};
