// Outback: gates, wire, the windmill, footsteps, wind, and the noises of odd jobs.
P.parts.sound.station = (sfx) => {
  const { env, hiss, R, S, to } = sfx;

  const metal = (t, f, v, len, pan) => {
    for (const [k, q] of [
      [1, 1],
      [2.76, 0.5],
      [5.4, 0.22],
    ]) {
      const o = sfx.a.createOscillator(),
        g = sfx.a.createGain();
      o.frequency.value = f * k;
      o.connect(g);
      env(g, t, [
        [0.003, v * q],
        [len / k ** 0.5, 0],
      ]);
      to(g, pan, 1);
      o.start(t);
      o.stop(t + len);
    }
  };

  const creak = (t, f, len, v, pan) => {
    const o = sfx.a.createOscillator(),
      b = sfx.a.createBiquadFilter(),
      g = sfx.a.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f, t);
    o.frequency.linearRampToValueAtTime(f * 1.35, t + len * 0.5);
    o.frequency.linearRampToValueAtTime(f * 1.1, t + len);
    b.type = 'bandpass';
    b.frequency.value = f * 5;
    b.Q.value = 9;
    o.connect(b).connect(g);
    env(g, t, [
      [len * 0.3, v],
      [len * 0.8, v * 0.7],
      [len, 0],
    ]);
    to(g, pan, 1);
    o.start(t);
    o.stop(t + len + 0.02);
  };

  S.gate = (open, pan) => {
    if (!S.on) return;
    const t = sfx.a.currentTime;
    if (open) {
      metal(t, 620, 0.1, 0.35, pan);
      creak(t + 0.08, 190, 0.42, 0.22, pan);
    } else {
      creak(t, 230, 0.4, 0.2, pan);
      metal(t + 0.46, 340, 0.2, 0.6, pan);
      metal(t + 0.52, 610, 0.1, 0.4, pan);
    }
  };

  S.wire = (pan) => {
    if (S.on) {
      metal(sfx.a.currentTime, 210, 0.07, 0.7, pan);
      creak(sfx.a.currentTime + 0.1, 300, 0.2, 0.07, pan);
    }
  };

  S.mill = (pan, v) => {
    if (S.on) {
      creak(sfx.a.currentTime, 330 + R() * 40, 0.34, 0.32 * v, pan);
      if (R() < 0.5) metal(sfx.a.currentTime + 0.4, 180, 0.04 * v, 0.3, pan);
    }
  };

  S.step = (v) => {
    if (S.on) hiss(sfx.a.currentTime, 0.05, 520 + R() * 160, 0.8, 0.34 * v, 0);
  };

  S.tock = () => {
    if (S.on) hiss(sfx.a.currentTime, 0.035, 1900, 3, 1.4, 0);
  };

  // a dart going into the board, or into the bricks
  S.dart = (v) => {
    if (!S.on) return;
    const t = sfx.a.currentTime;
    if (v) {
      hiss(t, 0.05, 520, 1.6, 1.5, 0, 'lowpass');
      hiss(t, 0.02, 2600, 2, 0.5, 0);
    } else {
      hiss(t, 0.03, 3200, 3, 0.9, 0);
      hiss(t + 0.22, 0.04, 1500, 3, 0.6, 0);
    }
  };

  S.air = (t, moving, gust) => {
    if (!S.on) return;
    const n = sfx.a.currentTime;
    sfx.wind[0].gain.setTargetAtTime(0.045 + gust * 0.065, n, 0.8);
    sfx.wind[1].frequency.setTargetAtTime(330 + gust * 300, n, 1);
    sfx.hoof.gain.setTargetAtTime(Math.min(0.17, moving * 0.17), n, 0.18);
    sfx.hoofF.frequency.setTargetAtTime(190 + moving * 260, n, 0.3);
  };

  S.snip = (pan) => {
    if (S.on) {
      hiss(sfx.a.currentTime, 0.03, 4200, 3, 0.5, pan);
      hiss(sfx.a.currentTime + 0.05, 0.03, 5200, 3, 0.4, pan);
    }
  };

  S.money = (big) => {
    if (!S.on) return;
    const t = sfx.a.currentTime;
    [0, 0.09, 0.18, ...(big ? [0.27, 0.36] : [])].forEach((d, i) => metal(t + d, [660, 880, 990, 1320, 1760][i], 0.09, 0.6, 0));
  };

  S.make = () => {
    if (S.on)
      for (let i = 0; i < 5; i++) {
        hiss(sfx.a.currentTime + i * 0.16, 0.07, 700 + (i % 2) * 260, 2, 0.55, 0.2);
        metal(sfx.a.currentTime + i * 0.16, 240 + (i % 2) * 90, 0.035, 0.18, 0.2);
      }
  };

  // the rifle, and the country handing it back
  S.shot = () => {
    if (!S.on) return;
    const t = sfx.a.currentTime;
    hiss(t, 0.05, 2800, 0.5, 1, 0);
    hiss(t, 0.3, 260, 0.6, 1.5, 0, 'lowpass');
    [
      [0.34, 0.4, 700, 0.3, -0.6],
      [0.72, 0.6, 480, 0.18, 0.6],
      [1.25, 0.9, 320, 0.1, 0],
    ].forEach(([d, len, f, v, p]) => hiss(t + d, len, f, 0.6, v, p, 'lowpass'));
  };

  S.crack = () => {
    if (!S.on) return;
    const t = sfx.a.currentTime;
    hiss(t, 0.16, 900, 0.5, 0.9, 0);
    hiss(t + 0.22, 0.5, 420, 0.6, 0.3, 0.3);
  };

  S.wet = (v) => {
    if (S.on) sfx.patter[0].gain.setTargetAtTime(v * 0.62, sfx.a.currentTime, 0.7);
    if (S.on && v > 0.2 && R() < v * 0.16) hiss(sfx.a.currentTime, 0.02, 1400 + R() * 1800, 5, 0.22 * v, R() * 2 - 1);
  };

  S.chop = (p = 1) => {
    if (!S.on) return;
    const t = sfx.a.currentTime;
    hiss(t, 0.05, 1900 * p, 1.1, 0.8, 0);
    hiss(t + 0.012, 0.12, 520 * p, 1.2, 1.4, 0);
  };

  S.creak = () => {
    if (!S.on) return;
    for (let i = 0; i < 9; i++) hiss(sfx.a.currentTime + i * i * 0.009 + 0.05, 0.03, 700 - i * 40, 0.35, 5, 0);
  };

  S.dig = () => {
    if (S.on) {
      hiss(sfx.a.currentTime, 0.12, 900, 0.7, 0.6, 0);
      hiss(sfx.a.currentTime + 0.16, 0.16, 420, 0.8, 0.6, 0);
    }
  };

  S.mud = () => {
    if (!S.on) return;
    for (let i = 0; i < 3; i++) {
      const t = sfx.a.currentTime + i * 0.07,
        o = sfx.a.createOscillator(),
        g = sfx.a.createGain();
      o.frequency.setValueAtTime(180 + i * 60, t);
      o.frequency.exponentialRampToValueAtTime(420 + i * 90, t + 0.07);
      o.connect(g);
      env(g, t, [
        [0.01, 0.12],
        [0.09, 0],
      ]);
      to(g, 0);
      o.start(t);
      o.stop(t + 0.12);
    }
    hiss(sfx.a.currentTime, 0.2, 600, 0.6, 0.4, 0);
  };

  S.cup = () => {
    if (S.on) {
      metal(sfx.a.currentTime, 1900, 0.05, 0.25, 0);
      metal(sfx.a.currentTime + 0.09, 2300, 0.035, 0.2, 0.1);
    }
  };

  S.paper = () => {
    if (S.on) {
      hiss(sfx.a.currentTime, 0.09, 3600, 0.7, 0.28, 0);
      hiss(sfx.a.currentTime + 0.1, 0.06, 2900, 0.9, 0.2, 0);
    }
  };

  Object.assign(sfx, { metal, creak });
};
