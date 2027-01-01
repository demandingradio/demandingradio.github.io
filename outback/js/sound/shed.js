// Outback: the noises of the work in the shed.
P.parts.sound.shed = (sfx) => {
  const { creak, hiss, metal, now, R, S, SC, tone } = sfx;

  let shears = null;

  S.buzz = (v, load = 0) => {
    if (!S.on) return;
    if (!shears) {
      if (v <= 0) return;
      const o = sfx.a.createOscillator(),
        o2 = sfx.a.createOscillator(),
        f = sfx.a.createBiquadFilter(),
        g = sfx.a.createGain(),
        n = sfx.a.createBufferSource(),
        l = sfx.a.createBiquadFilter(),
        g2 = sfx.a.createGain();
      o.type = 'sawtooth';
      o2.type = 'square';
      f.type = 'bandpass';
      f.Q.value = 1.6;
      f.frequency.value = 900;
      o.connect(f);
      o2.connect(f);
      f.connect(g).connect(sfx.out);
      g.gain.value = 0;
      n.buffer = sfx.noise;
      n.loop = true;
      l.type = 'bandpass';
      l.frequency.value = 3800;
      l.Q.value = 1.2;
      n.connect(l).connect(g2).connect(sfx.out);
      g2.gain.value = 0;
      o.start();
      o2.start();
      n.start();
      shears = { o, o2, f, g, l, g2 };
    }
    const s = shears,
      n = now();
    s.o.frequency.setTargetAtTime(118 - load * 26, n, 0.04);
    s.o2.frequency.setTargetAtTime(236 - load * 52, n, 0.04);
    s.f.frequency.setTargetAtTime(1000 - load * 380, n, 0.05);
    s.g.gain.setTargetAtTime(v * (0.035 + load * 0.03), n, 0.04);
    s.g2.gain.setTargetAtTime(v * load * 0.34, n, 0.03);
  };

  S.brush = (v) => {
    if (S.on) hiss(now(), 0.13, 2100 + R() * 900, 0.8, 0.42 * v, 0);
  };

  S.straw = () => {
    if (S.on) hiss(now(), 0.07, 4200 + R() * 1500, 1.4, 0.4, 0);
  };

  S.whoomph = (star) => {
    if (!S.on) return;
    const t = now();
    hiss(t, 0.34, 420, 0.5, 1.1, 0, 'lowpass');
    tone(t, 150, 0.4, 0.22, 'sine', 0, 60);
    for (let i = 0; i < 2 + star; i++) metal(t + 0.06 + i * 0.075, 784 * 2 ** (SC[i * 2] / 12), 0.075, 0.7, 0);
  };

  S.plop = () => {
    if (!S.on) return;
    const t = now();
    hiss(t, 0.2, 300, 0.6, 0.9, 0, 'lowpass');
    tone(t, 110, 0.25, 0.12, 'sine', 0, 70);
  };

  S.toss = () => {
    if (S.on) {
      const t = now();
      hiss(t, 0.2, 1300, 0.6, 0.4, 0);
      tone(t, 260, 0.07, 0.2, 'sine', 0, 620);
    }
  };

  S.rise = (n, v = 1) => {
    if (S.on) {
      const t = now();
      tone(t, 330 * 2 ** (SC[n % 13] / 12), 0.12 * v, 0.22);
      tone(t, 660 * 2 ** (SC[n % 13] / 12), 0.05 * v, 0.3, 'sine');
    }
  };

  S.lever = (n, of) => {
    if (!S.on) return;
    const t = now();
    creak(t, 150 + n * 18, 0.2, 0.3, 0.3);
    hiss(t + 0.16, 0.1, 200, 0.7, 0.75, 0, 'lowpass');
    metal(t + 0.17, 220 + n * 30, 0.16, 0.3, 0.3);
    tone(t + 0.17, 90 + n * 9, 0.4, 0.14, 'sine', 0, 55);
  };

  S.bale = () => {
    if (!S.on) return;
    const t = now();
    hiss(t, 0.26, 170, 0.6, 1.5, 0, 'lowpass');
    tone(t, 95, 0.5, 0.24, 'sine', 0, 45);
    [0, 4, 7, 12].forEach((d, i) => metal(t + 0.1 + i * 0.08, 523 * 2 ** (d / 12), 0.08, 0.8, 0));
  };

  S.shuttle = (n) => {
    if (!S.on) return;
    const t = now();
    hiss(t, 0.1, 1700, 1, 0.4, n % 2 ? 0.4 : -0.4);
    hiss(t + 0.1, 0.05, 700, 2, 1, 0);
    tone(t + 0.1, 180, 0.15, 0.06, 'square');
  };

  S.slosh = () => {
    if (S.on) {
      const t = now();
      hiss(t, 0.2, 480 + R() * 200, 0.8, 0.8, 0);
      hiss(t + 0.12, 0.18, 800, 0.7, 0.45, 0);
      tone(t, 140, 0.12, 0.1, 'sine', 0, 90);
    }
  };

  S.hammer = () => {
    if (S.on) {
      const t = now();
      hiss(t, 0.05, 900, 0.8, 1.5, 0);
      tone(t, 260, 0.2, 0.07, 'square');
      metal(t, 1400, 0.05, 0.12, 0.1);
    }
  };

  S.squirt = (s) => {
    if (S.on) {
      const t = now();
      hiss(t, 0.14, 3100 + s * 300, 1.2, 0.5, s * 0.3);
      tone(t + 0.05, 900 + s * 90, 0.03, 0.1, 'sine', s * 0.3, 1500);
    }
  };
};
