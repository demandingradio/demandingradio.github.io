// Outback: the seasons and the weather: what the sky’s doing (T.tick), the colour it gives things (T.tint), and drawing it over the picture (T.over).
P.makeSky = function (S, A) {
  const { hash } = P;
  const K = { cloud: 0, storm: 0, mist: 0, frost: 0, heat: 0, flash: 0, bolt: 0 };
  let time = 0,
    next = 3;
  S.test = { season: null, weather: null };
  S.season = () => S.test.season ?? Math.floor((S.yd() - 1) / 10) % 4;
  S.dayOf = () => ((S.yd() - 1) % 10) + 1;
  S.weatherNow = () =>
    S.test.weather ||
    (S.rain > 0.25
      ? P.STORMS.includes(S.yd())
        ? 'storm'
        : 'rain'
      : S.dust > 0.3
        ? 'dust'
        : ((w) =>
            (w === 'frost' || w === 'mist') && S.clock.h > 10.5
              ? 'clear'
              : w === 'dust'
                ? 'clear'
                : w === 'heat' && (S.clock.h < 9 || S.clock.h > 18.5)
                  ? 'clear'
                  : w)(P.WEATHER[S.yd()] || 'clear'));
  // how green it is because of the time of year
  S.green = () => [0.08, 0.34, 0.82, 0][S.season()];
  const T = { K, ev: [] };
  T.tick = (dt, now) => {
    time += dt;
    const w = S.weatherNow(),
      e = now ? 1 : 1 - Math.exp(-dt * 0.9),
      to = (k, v) => {
        K[k] += (v - K[k]) * e;
      };
    to('cloud', /cloud|rain|storm/.test(w) ? 1 : 0);
    to('storm', w === 'storm' ? 1 : 0);
    to('mist', w === 'mist' ? 1 : 0);
    to('frost', w === 'frost' ? 1 : 0);
    to('heat', w === 'heat' ? 1 : 0);
    if (S.test.weather) {
      S.rain += ((/rain|storm/.test(w) ? 1 : 0) - S.rain) * e;
      if (S.rain < 0.01) S.rain = 0;
      S.dust += ((w === 'dust' ? 1 : 0) - S.dust) * e;
      if (S.dust < 0.01) S.dust = 0;
    }
    K.flash = Math.max(0, K.flash - dt * 3.4);
    K.bolt = Math.max(0, K.bolt - dt);
    if (K.storm > 0.5) {
      next -= dt;
      if (next < 0) {
        next = 3.5 + Math.random() * 7;
        K.flash = 1;
        K.bolt = 0.22;
        T.seed = (Math.random() * 999) | 0;
        T.ev.push({ k: 'thunder', far: Math.random() });
      }
    }
  };
  T.set = (k, v) => {
    const was = S.test.weather;
    S.test[k] = v;
    if (k === 'weather' && v === null && was) {
      S.rain = S.raining() ? 1 : 0;
      S.dust = P.DUST.includes(S.yd()) ? 0.5 : 0;
    }
    T.tick(0, true);
  };
  // colour: what the season and the sky do to the light, multiplied into the time of day
  const SE = [
    [255, 243, 226],
    [226, 236, 255],
    [250, 255, 240],
    [255, 247, 220],
  ];
  T.tint = (c) => {
    const s = SE[S.season()],
      q = c.map((v, i) => (v * s[i]) / 255),
      m = (k, t) => {
        for (let i = 0; i < 3; i++) q[i] *= 1 + (t[i] / 255 - 1) * k;
      };
    m(K.cloud * 0.8, [214, 220, 232]);
    m(K.storm, [186, 190, 212]);
    m(K.mist * 0.7, [226, 232, 240]);
    m(K.frost, [222, 236, 255]);
    m(K.heat, [255, 240, 206]);
    return q;
  };
  // and what's in the air, on top. cx, cy: where the picture's looking
  const banks = {},
    bank = (v) =>
      banks[v] ||
      (banks[v] = A.pic(150, 40, (g) => {
        for (let y = 0; y < 40; y++)
          for (let x = 0; x < 150; x++) {
            const d = Math.hypot((x - 75) / 74, (y - 20) / 19) + Math.sin(x / 9 + v) * 0.12 + Math.sin(x / 23 + v * 3) * 0.16;
            if (d < 0.9 && (x + y * 2) % 4 < (d < 0.5 ? 4 : d < 0.72 ? 2 : 1)) {
              g.fillStyle = '#f4f6f6';
              g.fillRect(x, y, 1, 1);
            }
          }
      }));
  T.over = (g, vw, vh, cx, cy) => {
    const s = S.season(),
      wet = S.rain > 0.3,
      day = S.clock.h < 18.6;
    if (K.cloud > 0.05 && day)
      for (let i = 0; i < 5; i++) {
        const w = 260 + hash(i, 1) * 180,
          X = ((((hash(i, 2) * 1400 + time * 13 - cx * 1.0) % 1400) + 1400) % 1400) - 350,
          Y = ((((hash(i, 3) * 760 - cy) % 760) + 760) % 760) - 130;
        g.fillStyle = `rgba(40,30,60,${0.085 * K.cloud})`;
        for (let r = 0; r < 3; r++) {
          g.beginPath();
          for (let j = -60; j <= 60; j += 3) {
            const q = Math.sqrt(1 - (j / 62) ** 2) * w * 0.5 * (1 - r * 0.12) + Math.sin(j / 7 + i) * 9;
            g.rect(Math.round(X + w / 2 - q), Math.round(Y + 60 + j), Math.round(q * 2), 3);
          }
          g.fill();
        }
      }
    if (!wet && s === 0)
      for (let i = 0; i < 12; i++) {
        const t = time * (0.24 + hash(i, 5) * 0.2) + hash(i, 6),
          p = t % 1,
          X = ((hash(i + (t | 0) * 13, 7) * (vw + 80) + p * 90) % (vw + 40)) - 20,
          Y = p * (vh + 20) - 10 + Math.sin(t * 9) * 7,
          f = Math.sin(t * 14 + i) > 0;
        g.fillStyle = ['#e08a3c', '#c9543c', '#e2b85a'][i % 3];
        g.fillRect(X | 0, Y | 0, f ? 3 : 2, f ? 1 : 2);
        g.fillRect((X | 0) + 1, (Y | 0) + 1, 1, 1);
      }
    if (!wet && s === 2 && day) {
      for (let i = 0; i < 9; i++) {
        const t = time * 0.13 + hash(i, 8),
          p = t % 1,
          X = ((hash(i + (t | 0) * 7, 9) * (vw + 60) + p * 60) % (vw + 30)) - 15,
          Y = p * (vh + 10) - 5 + Math.sin(t * 20) * 5;
        g.fillStyle = i % 2 ? '#fff6f0' : '#ffd0e0';
        g.fillRect(X | 0, Y | 0, 2, 1);
      }
      for (let i = 0; i < 4; i++) {
        const a = time * 0.5 + i * 9,
          X = vw * (0.2 + 0.2 * i) + Math.sin(a) * 46 + Math.sin(a * 2.7) * 14,
          Y = vh * 0.55 + Math.cos(a * 1.3) * 50,
          o = Math.sin(time * 16 + i) > 0;
        g.fillStyle = ['#ffd35c', '#fff6e0', '#f08ab0', '#8fd0e4'][i];
        g.fillRect((X | 0) - (o ? 2 : 1), Y | 0, o ? 2 : 1, 2);
        g.fillRect((X | 0) + 1, Y | 0, o ? 2 : 1, 2);
        g.fillStyle = '#3a2420';
        g.fillRect(X | 0, Y | 0, 1, 2);
      }
    }
    if (K.heat > 0.05 && day) {
      const n = Math.round(K.heat * 7);
      for (let i = 0; i < n; i++) {
        const Y = (((hash(i, 12) * vh + time * -9) % vh) + vh) % vh;
        g.fillStyle = `rgba(255,232,180,${0.09 * K.heat})`;
        for (let x = 0; x < vw; x += 8) g.fillRect(x, Math.round(Y + Math.sin(x / 26 + time * 3 + i) * 3), 8, 2);
      }
      g.fillStyle = `rgba(255,190,90,${0.06 * K.heat})`;
      g.fillRect(0, 0, vw, vh);
    }
    if (K.mist > 0.03) {
      g.fillStyle = `rgba(232,238,242,${0.24 * K.mist})`;
      g.fillRect(0, 0, vw, vh);
      g.globalAlpha = 0.5 * K.mist;
      for (let i = 0; i < 16; i++) {
        const X = ((((hash(i, 21) * 900 + time * (5 + hash(i, 22) * 7) - cx * 0.9) % 900) + 900) % 900) - 200,
          Y = ((((hash(i, 23) * 460 - cy * 0.9) % 460) + 460) % 460) - 50;
        if (X < vw && Y < vh) g.drawImage(bank(i % 3), X | 0, Y | 0, 230, 54);
      }
      g.globalAlpha = 1;
    }
    if (K.frost > 0.03) {
      g.fillStyle = `rgba(214,236,255,${0.13 * K.frost})`;
      g.fillRect(0, 0, vw, vh);
      g.globalAlpha = K.frost;
      for (let i = 0; i < 70; i++) {
        const X = (((hash(i, 31) * vw * 1.4 - cx) % (vw * 1.4)) + vw * 1.4) % (vw * 1.4),
          Y = (((hash(i, 32) * vh * 1.4 - cy) % (vh * 1.4)) + vh * 1.4) % (vh * 1.4),
          t = Math.sin(time * 2.4 + i * 1.7);
        if (t > 0.2) {
          g.fillStyle = '#fff';
          g.fillRect(X | 0, Y | 0, 1, 1);
          if (t > 0.85) {
            g.fillRect((X | 0) - 1, Y | 0, 3, 1);
            g.fillRect(X | 0, (Y | 0) - 1, 1, 3);
          }
        }
      }
      g.globalAlpha = 1;
    }
    if (K.bolt > 0) {
      let x = vw * (0.15 + hash(T.seed, 1) * 0.7),
        y = 0;
      g.fillStyle = '#fff';
      for (let i = 0; i < 26 && y < vh * 0.75; i++) {
        const nx = x + (hash(T.seed, i + 5) - 0.5) * 26,
          ny = y + 6 + hash(T.seed, i + 40) * 8;
        for (let q = 0; q <= 8; q++) g.fillRect(Math.round(x + ((nx - x) * q) / 8), Math.round(y + ((ny - y) * q) / 8), 2, 2);
        x = nx;
        y = ny;
      }
    }
    if (K.flash > 0) {
      g.fillStyle = `rgba(226,232,255,${(T.soft ? 0.2 : 0.5) * K.flash * K.flash})`;
      g.fillRect(0, 0, vw, vh);
    }
  };
  return T;
};
