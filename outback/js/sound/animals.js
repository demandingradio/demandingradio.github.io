// Outback: the whistle, and every animal.
P.parts.sound.animals = (sfx) => {
  const { env, hiss, R, S, to, W } = sfx;

  S.whistle = (k, up = 1) => {
    if (!S.on) return;
    const t = sfx.a.currentTime,
      p = W[k].map(([q, f]) => [q, f * up]),
      end = p.at(-1)[0],
      o = sfx.a.createOscillator(),
      g = sfx.a.createGain(),
      v = sfx.a.createOscillator(),
      vg = sfx.a.createGain();
    v.frequency.value = 7;
    vg.gain.value = 18;
    v.connect(vg).connect(o.frequency);
    o.frequency.setValueAtTime(p[0][1], t);
    for (const [q, f] of p.slice(1)) o.frequency.exponentialRampToValueAtTime(f, t + q);
    env(g, t, [
      [0.03, 0.13],
      [end, 0.12],
      [end + 0.09, 0],
    ]);
    o.connect(g);
    to(g, 0, 1);
    hiss(t, end + 0.08, 2600, 2, 0.05, 0);
    for (const n of [o, v]) {
      n.start(t);
      n.stop(t + end + 0.15);
    }
  };

  S.bark = (pan, v = 1) => {
    if (!S.on) return;
    const n = R() < 0.5 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const t = sfx.a.currentTime + i * 0.19,
        o = sfx.a.createOscillator(),
        g = sfx.a.createGain(),
        f = sfx.a.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(330, t);
      o.frequency.exponentialRampToValueAtTime(560, t + 0.03);
      o.frequency.exponentialRampToValueAtTime(250, t + 0.12);
      f.type = 'bandpass';
      f.frequency.value = 950;
      f.Q.value = 1.1;
      o.connect(f).connect(g);
      env(g, t, [
        [0.008, 0.3 * v],
        [0.05, 0.22 * v],
        [0.13, 0],
      ]);
      to(g, pan, 1);
      hiss(t, 0.1, 1400, 0.8, 0.22 * v, pan);
      o.start(t);
      o.stop(t + 0.2);
    }
  };

  // a sheep: a reedy note with a shake in it, let out through a throat
  S.baa = (pan, v, pitch = 1) => {
    if (!S.on) return;
    const t = sfx.a.currentTime,
      len = 0.5 + R() * 0.5,
      o = sfx.a.createOscillator(),
      g = sfx.a.createGain(),
      sh = sfx.a.createOscillator(),
      sg = sfx.a.createGain(),
      am = sfx.a.createGain();
    const f0 = (175 + R() * 90) * pitch;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0 * 0.9, t);
    o.frequency.linearRampToValueAtTime(f0 * 1.08, t + 0.1);
    o.frequency.linearRampToValueAtTime(f0 * 0.88, t + len);
    sh.frequency.value = 7.5 + R() * 2.5;
    sg.gain.value = 0.42;
    am.gain.value = 0.58;
    sh.connect(sg).connect(am.gain);
    const sf = sfx.a.createGain();
    sf.gain.value = f0 * 0.035;
    sh.connect(sf).connect(o.frequency);
    const mix = sfx.a.createGain();
    for (const [f, q, k] of [
      [620, 5, 1],
      [1150, 7, 0.7],
      [2500, 8, 0.28],
    ]) {
      const b = sfx.a.createBiquadFilter(),
        bg = sfx.a.createGain();
      b.type = 'bandpass';
      b.frequency.setValueAtTime(f * 0.7, t);
      b.frequency.linearRampToValueAtTime(f, t + 0.09);
      b.Q.value = q;
      bg.gain.value = k;
      o.connect(b).connect(bg).connect(mix);
    }
    mix.gain.value = 3;
    mix.connect(am).connect(g);
    env(g, t, [
      [0.05, v * 0.5],
      [len * 0.7, v * 0.36],
      [len, 0],
    ]);
    to(g, pan, 1);
    for (const n of [o, sh]) {
      n.start(t);
      n.stop(t + len + 0.05);
    }
  };

  S.galah = (pan, v) => {
    if (!S.on) return;
    for (let i = 0; i < 2; i++) {
      const t = sfx.a.currentTime + i * 0.16 + R() * 0.05,
        o = sfx.a.createOscillator(),
        b = sfx.a.createBiquadFilter(),
        g = sfx.a.createGain(),
        f = 1050 + R() * 350;
      o.type = 'square';
      o.frequency.setValueAtTime(f * 0.8, t);
      o.frequency.linearRampToValueAtTime(f * 1.2, t + 0.04);
      o.frequency.linearRampToValueAtTime(f * 0.9, t + 0.13);
      b.type = 'bandpass';
      b.frequency.value = 2300;
      b.Q.value = 1.4;
      o.connect(b).connect(g);
      env(g, t, [
        [0.01, 0.16 * v],
        [0.14, 0],
      ]);
      to(g, pan, 1);
      o.start(t);
      o.stop(t + 0.16);
    }
  };

  S.cricket = (v) => {
    if (!S.on) return;
    const t = sfx.a.currentTime,
      o = sfx.a.createOscillator(),
      g = sfx.a.createGain();
    o.frequency.value = 4100 + R() * 250;
    g.gain.setValueAtTime(0, t);
    for (let i = 0; i < 3; i++) {
      g.gain.linearRampToValueAtTime(0.018 * v, t + i * 0.045 + 0.008);
      g.gain.linearRampToValueAtTime(0, t + i * 0.045 + 0.034);
    }
    o.connect(g);
    to(g, R() * 1.6 - 0.8);
    o.start(t);
    o.stop(t + 0.2);
  };

  S.moo = (pan, v) => {
    if (!S.on) return;
    const t = sfx.a.currentTime,
      len = 1 + R() * 0.5,
      o = sfx.a.createOscillator(),
      b = sfx.a.createBiquadFilter(),
      g = sfx.a.createGain(),
      f = 92 + R() * 26;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.82, t);
    o.frequency.linearRampToValueAtTime(f * 1.15, t + len * 0.35);
    o.frequency.linearRampToValueAtTime(f * 0.85, t + len);
    b.type = 'lowpass';
    b.Q.value = 3;
    b.frequency.setValueAtTime(260, t);
    b.frequency.linearRampToValueAtTime(720, t + len * 0.35);
    b.frequency.linearRampToValueAtTime(300, t + len);
    o.connect(b).connect(g);
    env(g, t, [
      [0.12, 0.3 * v],
      [len * 0.7, 0.24 * v],
      [len, 0],
    ]);
    to(g, pan, 1);
    o.start(t);
    o.stop(t + len + 0.05);
  };

  S.boom = (pan, v) => {
    if (!S.on) return;
    for (let i = 0; i < 3; i++) {
      const t = sfx.a.currentTime + i * 0.24,
        o = sfx.a.createOscillator(),
        g = sfx.a.createGain();
      o.frequency.setValueAtTime(92, t);
      o.frequency.exponentialRampToValueAtTime(62, t + 0.16);
      o.connect(g);
      env(g, t, [
        [0.02, 0.42 * v],
        [0.2, 0],
      ]);
      to(g, pan, 1);
      o.start(t);
      o.stop(t + 0.24);
    }
  };

  S.groan = (pan, v) => {
    if (!S.on) return;
    const t = sfx.a.currentTime,
      len = 1.1 + R() * 0.5,
      o = sfx.a.createOscillator(),
      b = sfx.a.createBiquadFilter(),
      g = sfx.a.createGain(),
      m = sfx.a.createOscillator(),
      mg = sfx.a.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(120, t);
    o.frequency.linearRampToValueAtTime(165, t + 0.3);
    o.frequency.linearRampToValueAtTime(98, t + len);
    m.frequency.value = 21;
    mg.gain.value = 16;
    m.connect(mg).connect(o.frequency);
    b.type = 'bandpass';
    b.frequency.value = 540;
    b.Q.value = 1.3;
    o.connect(b).connect(g);
    env(g, t, [
      [0.1, 0.34 * v],
      [len * 0.7, 0.26 * v],
      [len, 0],
    ]);
    to(g, pan, 1);
    for (const n of [o, m]) {
      n.start(t);
      n.stop(t + len + 0.05);
    }
  };

  S.grunt = () => {
    if (S.on) {
      hiss(sfx.now(), 0.12, 260, 0.8, 0.5, 0);
      S.step(1.5);
    }
  };

  S.trot = (p) => {
    if (S.on)
      for (let i = 0; i < 3; i++) {
        const t = sfx.now() + i * 0.07;
        hiss(t, 0.035, 700 + R() * 300, 2.4, 0.7, p);
      }
  };

  // the first thing you hear of a morning: a magpie, making it up as it goes
  S.magpie = () => {
    if (!S.on) return;
    let t = sfx.now() + 0.1;
    const N = [0, 4, 7, 5, 9, 7, 12, 9, 5];
    for (let i = 0; i < 9; i++) {
      const f = 620 * 2 ** (N[(i * 4 + ((R() * 3) | 0)) % 9] / 12),
        l = 0.09 + R() * 0.16,
        o = sfx.a.createOscillator(),
        m = sfx.a.createOscillator(),
        mg = sfx.a.createGain(),
        g = sfx.a.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * (R() < 0.5 ? 1.33 : 0.8), t + l);
      m.frequency.value = 34;
      mg.gain.value = f * 0.05;
      m.connect(mg).connect(o.frequency);
      o.connect(g);
      env(g, t, [
        [0.02, 0.07],
        [l, 0],
      ]);
      to(g, 0.35, 1);
      o.start(t);
      m.start(t);
      o.stop(t + l + 0.02);
      m.stop(t + l + 0.02);
      t += l + (i % 3 === 2 ? 0.16 : 0.02);
    }
  };

  S.chook = (p, v) => {
    if (!S.on) return;
    const n = 2 + ((R() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const t = sfx.now() + i * 0.17,
        o = sfx.a.createOscillator(),
        b = sfx.a.createBiquadFilter(),
        g = sfx.a.createGain(),
        f = i === n - 1 ? 560 : 420;
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.7, t + 0.1);
      b.type = 'bandpass';
      b.frequency.value = 1300;
      b.Q.value = 3;
      o.connect(b).connect(g);
      env(g, t, [
        [0.01, 0.12 * v],
        [i === n - 1 ? 0.2 : 0.08, 0],
      ]);
      to(g, p);
      o.start(t);
      o.stop(t + 0.24);
    }
  };

  S.squeal = () => {
    if (S.on) hiss(sfx.now(), 0.24, 1900, 5, 0.5, 0);
  };
};
