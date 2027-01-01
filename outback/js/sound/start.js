// Outback: the sound machinery: it starts at the first key, and env, to and hiss are what every noise is built from.
P.parts.sound.start = (sfx) => {
  sfx.a = null;
  sfx.lim = undefined;
  sfx.out = undefined;
  sfx.patter = undefined;
  sfx.noise = undefined;
  sfx.wind = undefined;
  sfx.hoof = undefined;
  sfx.hoofF = undefined;
  let rev;

  const S = { on: false, vol: 1 },
    R = Math.random;

  S.start = () => {
    if (sfx.a) {
      sfx.a.resume();
      return;
    }
    sfx.a = new (window.AudioContext || window.webkitAudioContext)();
    sfx.out = sfx.a.createGain();
    sfx.out.gain.value = 0.8 * S.vol;
    sfx.lim = sfx.a.createDynamicsCompressor();
    sfx.lim.threshold.value = -14;
    sfx.out.connect(sfx.lim).connect(sfx.a.destination);
    sfx.noise = sfx.a.createBuffer(1, sfx.a.sampleRate * 4, sfx.a.sampleRate);
    const d = sfx.noise.getChannelData(0);
    let b = 0;
    for (let i = 0; i < d.length; i++) {
      b = b * 0.96 + (R() * 2 - 1) * 0.28;
      d[i] = b;
    }
    rev = sfx.a.createConvolver();
    const ir = sfx.a.createBuffer(2, sfx.a.sampleRate * 1.1, sfx.a.sampleRate);
    for (let c = 0; c < 2; c++) {
      const q = ir.getChannelData(c);
      for (let i = 0; i < q.length; i++) q[i] = (R() * 2 - 1) * Math.exp((-i / q.length) * 6) * (i < 900 ? i / 900 : 1);
    }
    rev.buffer = ir;
    const rg = sfx.a.createGain();
    rg.gain.value = 0.16;
    rev.connect(rg).connect(sfx.out);
    const loop = (f, q, type) => {
      const s = sfx.a.createBufferSource();
      s.buffer = sfx.noise;
      s.loop = true;
      const l = sfx.a.createBiquadFilter();
      l.type = type;
      l.frequency.value = f;
      l.Q.value = q;
      const g = sfx.a.createGain();
      g.gain.value = 0;
      s.connect(l).connect(g).connect(sfx.out);
      s.start(0, R() * 3);
      return [g, l];
    };
    sfx.wind = loop(420, 0.7, 'bandpass');
    sfx.patter = loop(2600, 0.4, 'bandpass');
    [sfx.hoof, sfx.hoofF] = loop(210, 0.6, 'lowpass');
    S.on = true;
  };

  const env = (g, t, pts) => {
      g.gain.setValueAtTime(0.0001, t);
      for (const [dt, v] of pts) g.gain.linearRampToValueAtTime(Math.max(0.0001, v), t + dt);
    },
    to = (g, pan, wet) => {
      const p = sfx.a.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      g.connect(p);
      p.connect(sfx.out);
      if (wet) p.connect(rev);
    };

  const hiss = (t, len, f, q, v, pan, type = 'bandpass') => {
    const s = sfx.a.createBufferSource(),
      l = sfx.a.createBiquadFilter(),
      g = sfx.a.createGain();
    s.buffer = sfx.noise;
    l.type = type;
    l.frequency.value = f;
    l.Q.value = q;
    s.connect(l).connect(g);
    env(g, t, [
      [0.004, v],
      [len, 0],
    ]);
    to(g, pan);
    s.start(t, R() * 3, len + 0.05);
  };

  // two fingers in the mouth
  const W = {
    up: [
      [0, 1350],
      [0.09, 1950],
      [0.17, 1750],
    ],
    bring: [
      [0, 1500],
      [0.12, 2300],
      [0.26, 1700],
      [0.4, 2600],
    ],
    sit: [
      [0, 2300],
      [0.5, 2150],
    ],
    push: [
      [0, 1700],
      [0.1, 2050],
      [0.16, 1700],
      [0.28, 2050],
    ],
    heel: [
      [0, 2400],
      [0.18, 1700],
      [0.36, 1450],
    ],
    left: [
      [0, 1500],
      [0.24, 2500],
    ],
    right: [
      [0, 2500],
      [0.24, 1500],
    ],
  };

  Object.assign(sfx, { S, R, env, to, hiss, W });
};
