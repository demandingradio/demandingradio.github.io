// Outback: the ground as one big picture, repainted tile by tile as it’s eaten, grows, gets wet and dries.
P.parts.stationDraw.ground = (picture) => {
  const { A, S } = picture;

  const { hyp, clamp, hash, soft } = P;

  const { T, W, H, L, R, TOP, BOT, MID, GY, GH, GC, YL, YR } = S,
    { can, shade } = A;

  const [ground, gg] = can(W * T, H * T),
    [base, bg] = can(W * T, H * T);

  const track = (x) => GC + Math.sin(x / 210) * 26 * Math.min(1, Math.abs(x - MID) / 260) + Math.sin(x / 83) * 5 * Math.min(1, Math.abs(x - MID) / 200);

  // ---------- red earth ----------
  // the big soft shapes are worked out every four dots and smoothed between; the grit's put in dot by dot
  const LK = P.makeLook(S, A),
    PW = W * T,
    PH = H * T,
    BLOCKS = Object.entries(S.yard)
      .filter(([k]) => k !== 'ute')
      .map(([, [x, y, w, h]]) => [x, y, w / 2, h])
      .concat(S.things.filter((t) => /tank|trough|mill/.test(t.k)).map((t) => [t.x, t.y, t.k === 'mill' ? 7 : 17, 8]));

  const every = (f, F) => {
    const n = PW / 4 + 1,
      m = PH / 4 + 1,
      a = new Float32Array(n * m);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) a[j * n + i] = F(i * 4, j * 4);
    f.a = a;
    return (x, y) => {
      const i = x >> 2,
        j = y >> 2,
        u = (x & 3) / 4,
        v = (y & 3) / 4,
        k = j * n + i;
      return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + n] * (1 - u) + a[k + n + 1] * u) * v;
    };
  };

  {
    const im = bg.createImageData(PW, PH),
      d = im.data,
      D = S.dam,
      big = every(
        {},
        (x, y) =>
          2.2 +
          soft(x, y * 1.3, 74) * 1.7 +
          soft(x + 900, y * 1.4, 21) * 0.9 +
          (soft(x, y * 1.4, 96) - 0.5) * 1.5 +
          (soft(x + 400, y * 1.5, 27) - 0.5) * 0.8 -
          LK.press(BLOCKS, x, y),
      ),
      och = every({}, (x, y) => clamp((soft(x + 90, y * 1.2, 64) - 0.56) * 2.6, 0, 0.5)),
      shore = every({}, (x, y) => (soft(x, y, 26) - 0.5) * 0.13),
      TR = Array.from({ length: PW }, (_, x) => track(x));
    for (let y = 0; y < PH; y++)
      for (let x = 0; x < PW; x++) {
        let v = big(x, y) + (soft(x, y, 7) - 0.5) * 0.42;
        const h = hash(x, y);
        if (h > 0.985) v += 1;
        else if (h < 0.012) v -= 1;
        const q = Math.abs(y - TR[x]),
          rut = Math.min(Math.abs(q - 7), 9);
        if (q < 17) v += (q < 13 ? 1 : (17 - q) / 4) * (0.5 + clamp((4.4 - rut) / 2, 0, 1) * 1.05);
        for (const F1 of [YL, YR]) {
          const gw = hyp((x - F1) / 1.5, y - GC);
          if (gw < 62) v += (1 - gw / 62) * 1.5;
        }
        if (x > YL - 5 && x < YR + 5)
          v +=
            clamp((x - YL + 5) / 10, 0, 1) *
            clamp((YR + 5 - x) / 10, 0, 1) *
            (0.55 + clamp((34 - Math.abs(y - GC)) / 12, 0, 1) * 0.8 + clamp((50 - hyp((x - 1030) / 2, y - 530)) / 12, 0, 1) * 0.7);
        const tr = hyp(x - 825, (y - 262) * 1.4);
        if (tr < 92) v += (1 - tr / 92) * 2.1;
        if (y > 640) {
          const u = Math.abs(x - 991 - Math.sin(y / 40) * 3),
            ru = Math.min(Math.abs(u - 7), 9),
            f = Math.min(1, (y - 640) / 60);
          if (u < 17) v += (u < 13 ? 1 : (17 - u) / 4) * (0.5 + clamp((4.4 - ru) / 2, 0, 1) * 1.05) * f;
        }
        const i = (y * PW + x) * 4,
          e = hyp((x - D.x) / D.a, (y - D.y) / D.b) + shore(x, y);
        if (e < 1) {
          LK.water(d, i, (1 - e) * 2.6, x, y);
          continue;
        }
        if (e < 1.32) v += (1.32 - e) * 7 * (y > D.y ? 0.8 : 1) - clamp((1.09 - e) / 0.06, 0, 1) * 3.4;
        P.soil(d, i, v, x, y, 0, och(x, y));
      }
    bg.putImageData(im, 0, 0);
    const dry = (x, y, k = 1.14) => hyp((x - D.x) / D.a, (y - D.y) / D.b) > k;
    LK.stones(bg, 1700, PW, PH, 311, (x, y) => dry(x, y));
    // hoofprints through the gates, and down to the water
    for (const F of [YL, YR])
      for (let i = 0; i < 90; i++) {
        const x = (F + (hash(i, 321 + F) - 0.5) * 150) | 0,
          y = (GC + (hash(i, 322) - 0.5) * 40) | 0;
        bg.fillStyle = '#9b4229';
        bg.fillRect(x, y, 1, 2);
        bg.fillRect(x + 2, y, 1, 2);
      }
    for (let i = 0; i < 260; i++) {
      const a = hash(i, 324) * 6.28,
        r = 1.07 + hash(i, 325) * 0.3,
        x = (D.x + Math.cos(a) * D.a * r) | 0,
        y = (D.y + Math.sin(a) * D.b * r) | 0;
      bg.fillStyle = '#8f3f29';
      bg.fillRect(x, y, 1, 2);
      bg.fillRect(x + 2, y, 1, 2);
    }
    // grass: thick along the fences and up against the walls, some in the yard and outside the wire. In the paddocks it's the feed that does it, and that comes and goes
    const bare = (x, y) =>
        Math.abs(y - TR[x | 0]) < 17 ||
        (Math.abs(y - GC) < 34 && x > YL - 90 && x < YR + 90) ||
        (Math.abs(x - 991) < 22 && y > 540) ||
        (Math.abs(x - 1050) < 78 && y > 508 && y < 570) ||
        (Math.abs(x - 1108) < 20 && y > 620 && y < 690) ||
        BLOCKS.some(([a, b, w, h]) => Math.abs(x - a) < w + 2 && y < b + 2 && y > b - h - 6),
      inn = (x, y) => ((x > L && x < YL) || (x > YR && x < R)) && y > TOP && y < BOT,
      spots = [];
    for (let i = 0; i < 6400; i++) {
      const x = hash(i, 331) * PW,
        y = hash(i, 332) * PH,
        r = hash(i, 333);
      if (!dry(x, y, 1.04) || bare(x, y)) continue;
      const f =
          (y > TOP - 6 && y < BOT + 7 && Math.min(Math.abs(x - YL), Math.abs(x - YR), Math.abs(x - L), Math.abs(x - R)) < 7) ||
          (x > L - 5 && x < R + 5 && Math.min(Math.abs(y - BOT), Math.abs(y - TOP)) < 7),
        w = BLOCKS.some(([a, b, q, h]) => Math.abs(x - a) < q + 12 && y < b + 12 && y > b - h - 10),
        wet = !dry(x, y, 1.13),
        pat = soft(x, y * 1.3, 46),
        yd = x > YL && x < YR && y > TOP && y < BOT;
      if (!((f && r < 0.9) || (w && r < 0.75) || (wet && r < 0.8) || (!inn(x, y) && pat > (yd ? 0.72 : 0.5) && r < 0.62))) continue;
      spots.push([x, y, i, f || w || wet ? 1 : 0]);
    }
    spots.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i, b] of spots) LK.clump(bg, x, y, b, i);
  }

  const slots = (k) => {
    const x = k % W,
      y = (k / W) | 0;
    return Array.from({ length: 6 }, (_, i) => ({
      x: hash(x * 7 + i, y * 3 + i * 5),
      y: hash(x * 5 + i * 3, y * 11 + i),
      t: (i + hash(x + i * 31, y) * 0.9) / 6.2,
      v: (hash(x + i, y + i * 17) * 3) | 0,
    })).sort((a, b) => a.y - b.y);
  };

  // the same country after rain: green over the red, thick in the low places and thin on the rises
  const [lush, lg] = can(PW, PH);

  {
    const im = lg.createImageData(PW, PH),
      d = im.data,
      D = S.dam,
      V = every({}, (x0, y0) => {
        let v = soft(x0 + 300, y0 * 1.3, 58) * 1.5 + soft(x0, y0 * 1.4, 17) * 0.7 - 0.52;
        if (x0 > YL - 100 && x0 < YR + 100)
          v -=
            clamp(1.9 - hyp(Math.max(0, Math.abs(x0 - MID) - 105) / 62, Math.abs(y0 - GC) / 34), 0, 1.5) +
            clamp(1.7 - hyp((x0 - 1030) / 78, (y0 - 530) / 42), 0, 1.2);
        v -= clamp((19 - Math.abs(y0 - track(x0))) / 6, 0, 1) * 0.8;
        const e = hyp((x0 - D.x) / D.a, (y0 - D.y) / D.b);
        return Math.min(v + (e < 1.5 ? 0.5 : 0), (e - 1.1) * 6);
      }),
      M = every({}, (x, y) => soft(x + 50, y, 29) * 2.4 + soft(x, y, 9) * 0.8);
    for (let y = 0; y < PH; y++)
      for (let x = 0; x < PW; x++) {
        const v = V(x, y);
        if (v > 0) LK.grass(d, (y * PW + x) * 4, v * 1.5, M(x, y), x, y);
      }
    lg.putImageData(im, 0, 0);
  }

  const damp = () => Math.max(S.wet, (S.land || 0) * 0.52, S.green ? S.green() : 0); // green from the rain, or from a year of being looked after

  const made = [],
    bareTile = (k, w) => {
      const x = (k % W) * T,
        y = ((k / W) | 0) * T;
      gg.drawImage(base, x, y, T, T, x, y, T, T);
      if (w > 0.22) {
        gg.globalAlpha = Math.min(0.95, w * 1.05);
        gg.drawImage(lush, x, y, T, T, x, y, T, T);
        gg.globalAlpha = 1;
      }
      if (w > 0.3) {
        const b = hash(k, 77),
          D2 = S.dam,
          dam = hyp((x + 8 - D2.x) / D2.a, (y + 8 - D2.y) / D2.b) < 1.2;
        if (!dam && !(x > YL - 20 && x < YR && Math.abs(y - GC) < 40) && b < w * 0.95) {
          for (let i = 0; i < 5; i++) {
            const a = (x + hash(k, 80 + i) * 14) | 0,
              c = (y + hash(k, 90 + i) * 14) | 0;
            gg.fillStyle = i % 2 ? '#8fa552' : '#74904a';
            gg.fillRect(a, c, 1, 2);
            gg.fillRect(a + 1, c + 1, 1, 1);
          }
          if (w > 0.45 && b < 0.34)
            for (let i = 0; i < 3; i++) {
              const a = (x + hash(k, 60 + i) * 14) | 0,
                c = (y + hash(k, 65 + i) * 14) | 0;
              gg.fillStyle = ['#fff6e0', '#f0cf4a', '#d98fc0', '#fff6e0'][(k * 7 + ((k / W) | 0)) % 4];
              gg.fillRect(a, c, 2, 2);
              gg.fillStyle = '#e2a04a';
              gg.fillRect(a, c, 1, 1);
            }
        }
      }
    };

  // the feed sits where it likes, over the edges of its tile and into the next, or you'd see it was in rows
  const feedTile = (k, w) => {
    const f = S.feed[k];
    if (f < 0.02) return;
    const x = (k % W) * T,
      y = ((k / W) | 0) * T,
      green = Math.min(w > 0.5 ? 2 : w > 0.25 ? 1 : 0, f > 0.72 ? 2 : f > 0.42 ? 1 : 0) + (w > 0.75 && f > 0.3 && f <= 0.72 ? 1 : 0),
      m0 = f * (0.7 + 0.55 * soft((k % W) * 16, ((k / W) | 0) * 16, 41));
    for (const q of made[k] || (made[k] = slots(k))) {
      const m = m0 - q.t;
      if (m < 0) continue;
      const z = m > 0.34 ? 2 : m > 0.15 ? 1 : 0,
        im = A.tuft[Math.max(0, green - (q.v === 0 ? 1 : 0))][z][q.v];
      gg.drawImage(im, Math.round(x + q.x * 20 - 2 - im.width / 2), Math.round(y + q.y * 20 - 1 - im.height / 2));
    }
  };

  const patch = (i0, j0, i1, j1) => {
      const w = damp();
      i0 = Math.max(0, i0);
      j0 = Math.max(0, j0);
      i1 = Math.min(W, i1);
      j1 = Math.min(H, j1);
      gg.save();
      gg.beginPath();
      gg.rect(i0 * T, j0 * T, (i1 - i0) * T, (j1 - j0) * T);
      gg.clip();
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) bareTile(j * W + i, w);
      for (let j = Math.max(0, j0 - 1); j < Math.min(H, j1 + 1); j++) for (let i = Math.max(0, i0 - 1); i < Math.min(W, i1 + 1); i++) feedTile(j * W + i, w);
      gg.restore();
    },
    tile = (k) => patch(k % W, (k / W) | 0, (k % W) + 1, ((k / W) | 0) + 1);

  {
    const a = 966,
      b = 1019,
      y = BOT;
    bg.fillStyle = '#4a2420';
    bg.fillRect(a, y - 13, b - a, 17);
    for (let j = 0; j < 5; j++) {
      bg.fillStyle = '#d3d5d0';
      bg.fillRect(a, y - 12 + j * 3, b - a, 1);
      bg.fillStyle = '#7d7a80';
      bg.fillRect(a, y - 11 + j * 3, b - a, 1);
    }
    bg.fillStyle = '#c9a27a';
    bg.fillRect(a - 2, y - 14, 2, 19);
    bg.fillRect(b, y - 14, 2, 19);
  }

  picture.wetAt = damp();
  picture.row = H;

  patch(0, 0, W, H);

  Object.assign(picture, { hyp, clamp, hash, T, W, H, L, R, TOP, BOT, GY, GH, YL, YR, can, shade, ground, LK, damp, patch, tile });
};
