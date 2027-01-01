// Outback: the small noises: talking, doors, money, finding something, thunder, the piano.
P.parts.sound.screens = (sfx) => {
  const { env, hiss, metal, R, S, to } = sfx;

  // each of them has a small voice: two soft notes, higher or lower
  S.blip = (n) => {
    if (!S.on) return;
    if (n < 0) n = 6;
    const f = 190 * 2 ** ([7, 0, 9, 3, 11, 16, -3, 10, 2, 12, -1, 0, 5][n] / 12);
    for (let i = 0; i < 3; i++) {
      const t = sfx.a.currentTime + i * 0.075,
        o = sfx.a.createOscillator(),
        b = sfx.a.createBiquadFilter(),
        g = sfx.a.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f * (1 + (R() - 0.4) * 0.22), t);
      b.type = 'lowpass';
      b.frequency.value = 1500;
      o.connect(b).connect(g);
      env(g, t, [
        [0.012, 0.11],
        [0.065, 0],
      ]);
      to(g, 0);
      o.start(t);
      o.stop(t + 0.08);
    }
  };

  S.thud = () => {
    if (S.on) {
      hiss(sfx.a.currentTime, 0.14, 160, 0.7, 1.1, 0, 'lowpass');
      metal(sfx.a.currentTime + 0.02, 190, 0.05, 0.2, 0);
    }
  };

  S.door = () => {
    if (S.on) {
      hiss(sfx.a.currentTime, 0.09, 240, 0.8, 0.9, 0, 'lowpass');
      metal(sfx.a.currentTime, 420, 0.03, 0.12, 0);
    }
  };

  S.sheet = () => {
    if (S.on) {
      hiss(sfx.a.currentTime, 0.4, 1500, 0.5, 0.5, 0);
      hiss(sfx.a.currentTime + 0.22, 0.3, 700, 0.6, 0.35, 0.1);
    }
  };

  S.cheer = () => {
    if (!S.on) return;
    for (let i = 0; i < 26; i++) hiss(sfx.a.currentTime + R() * 2.4, 0.05, 1100 + R() * 900, 2, 0.3, R() * 1.4 - 0.7);
  };

  // ---------- V0.1: small sounds for small things. (tone: one plain note; most of these are a note and a bit of hiss) ----------
  const tone = (t, f, v, len, type = 'triangle', pan = 0, to2) => {
      const o = sfx.a.createOscillator(),
        g = sfx.a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (to2) o.frequency.exponentialRampToValueAtTime(to2, t + len);
      o.connect(g);
      env(g, t, [
        [0.004, v],
        [len, 0],
      ]);
      to(g, pan, 1);
      o.start(t);
      o.stop(t + len + 0.03);
    },
    SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28],
    now = () => sfx.a.currentTime;

  S.board = () => {
    if (S.on) {
      const t = now();
      hiss(t, 0.05, 260 + R() * 90, 1.4, 0.7, 0);
      tone(t, 120 + R() * 25, 0.05, 0.04, 'square');
    }
  };

  S.tick = (n = 0) => {
    if (S.on) {
      const t = now();
      hiss(t, 0.03, 2400, 2.5, 0.8, 0);
      tone(t, 420 * 2 ** (SC[n % 10] / 12), 0.07, 0.12);
    }
  };

  S.ching = () => {
    if (!S.on) return;
    const t = now();
    hiss(t, 0.06, 1900, 1.4, 0.8, 0);
    metal(t + 0.05, 2093, 0.12, 0.9, 0);
    metal(t + 0.1, 2637, 0.1, 0.9, 0);
  };

  S.ding = (v = 1) => {
    if (S.on) metal(now(), 1760, 0.12 * v, 0.9, 0);
  };

  S.swap = () => {
    if (S.on) tone(now(), 700, 0.16, 0.06, 'square');
  };

  S.open = () => {
    if (S.on) {
      const t = now();
      hiss(t, 0.07, 700, 1, 0.7, 0);
      tone(t, 330, 0.07, 0.07);
      tone(t + 0.05, 440, 0.07, 0.1);
    }
  };

  S.shut = () => {
    if (S.on) {
      const t = now();
      hiss(t, 0.06, 600, 1, 0.6, 0);
      tone(t, 440, 0.06, 0.06);
      tone(t + 0.05, 330, 0.06, 0.09);
    }
  };

  S.find = () => {
    if (S.on) [0, 4, 7, 11, 14].forEach((d, i) => metal(now() + i * 0.07, 1046 * 2 ** (d / 12), 0.06, 0.7, 0));
  };

  S.splash = () => {
    if (S.on) {
      const t = now();
      hiss(t, 0.3, 1500, 0.6, 0.7, 0);
      hiss(t + 0.08, 0.3, 2600, 0.8, 0.35, 0);
    }
  };

  S.bounce = (v) => {
    if (S.on) {
      const t = now();
      tone(t, 260, 0.2 * v, 0.07, 'sine', 0, 130);
      hiss(t, 0.03, 900, 1, 0.4 * v, 0);
    }
  };

  S.heart = () => {
    if (S.on) {
      tone(now(), 660, 0.09, 0.12, 'sine');
      tone(now() + 0.1, 990, 0.09, 0.2, 'sine');
    }
  };

  S.thunder = (far) => {
    if (!S.on) return;
    const t = now() + far * 0.8,
      v = 1.25 - far * 0.6;
    hiss(t, 1.9 + far, 130, 0.4, v, R() * 0.8 - 0.4, 'lowpass');
    hiss(t + 0.2, 1.4, 260, 0.5, v * 0.5, R() - 0.5, 'lowpass');
    if (far < 0.4) hiss(t, 0.18, 1700, 0.5, 0.8, 0);
  };

  S.bell = (f = 294) => {
    if (!S.on) return;
    const t = now();
    for (const [k, v, l] of [
      [0.5, 0.12, 4],
      [1, 0.16, 3.2],
      [1.19, 0.09, 2.4],
      [1.5, 0.06, 2],
      [2, 0.08, 1.6],
      [2.74, 0.04, 1],
    ]) {
      const o = sfx.a.createOscillator(),
        g = sfx.a.createGain();
      o.frequency.value = f * k;
      o.connect(g);
      env(g, t, [
        [0.004, v],
        [l, 0],
      ]);
      to(g, 0, 1);
      o.start(t);
      o.stop(t + l);
    }
  };

  S.piano = (m) => {
    if (!S.on) return;
    const t = now(),
      f = 440 * 2 ** ((m - 69) / 12);
    tone(t, f, 0.16, 0.9);
    tone(t, f * 2, 0.05, 0.5, 'sine');
    hiss(t, 0.015, 2600, 1, 0.2, 0);
  };

  S.organ = () => {
    if (!S.on) return;
    const t = now();
    for (const m of [43, 55, 62, 67, 71]) {
      const o = sfx.a.createOscillator(),
        g = sfx.a.createGain();
      o.type = 'triangle';
      o.frequency.value = 440 * 2 ** ((m - 69) / 12);
      o.connect(g);
      env(g, t, [
        [0.12, 0.09],
        [1.6, 0.08],
        [2.6, 0],
      ]);
      to(g, 0, 1);
      o.start(t);
      o.stop(t + 2.7);
    }
  };

  S.shopbell = () => {
    if (S.on) {
      metal(now(), 2349, 0.06, 0.5, 0);
      metal(now() + 0.09, 1975, 0.05, 0.6, 0);
    }
  };

  Object.assign(sfx, { tone, SC, now });
};
