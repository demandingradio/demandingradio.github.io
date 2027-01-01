// Outback: the ground of Longwater, painted a square at a time: lawn, tar with white lines, paving, gravel walks, the river, the railway, and wheat beyond it. When each square gets painted is in js/road/draw-squares.js.
P.parts.longwaterDraw.ground = (picture) => {
  const { A, LK, T } = picture;

  const { clamp, rgb, soft, hash, BAYER: B4 } = P,
    { can, box, OUT, pic, tone } = A,
    R = T.longwater,
    N = P.LONGWATER,
    K = 256,
    D = { cx: 0, cy: 0, set: 0, x: 0, y: 0 };

  picture.time = 0;

  // it’s far too big to paint while you wait, so the part you arrive in gets painted beforehand
  R.ends = Array.from({ length: 9 }, (_, i) => [R.ute[0] - 520 + i * 100, R.ute[1] - 40]);

  const TAR = ['#56525a', '#646068', '#726e75', '#817c82', '#96908f'].map(rgb),
    LINE = rgb('#f4ead2'),
    SLAB = ['#b49f84', '#c9b698', '#d9c8aa', '#e6d8bd', '#f2e7d0'].map(rgb),
    BRICK = ['#8f4f42', '#a86250', '#bd7660', '#cf8d74', '#e0a88e'].map(rgb),
    KERB = [rgb('#efe4cc'), rgb('#a8987f')],
    GRAVEL = ['#b08f6c', '#c7a884', '#d9bf9c', '#e8d4b4', '#f4e6cc'].map(rgb),
    CINDER = ['#584d50', '#6b5f60', '#7f7270', '#968884', '#ada09a'].map(rgb),
    RAIL = rgb('#dcdad8'),
    SLEEPER = rgb('#5b4236'),
    PLANK = ['#94704c', '#ad8459', '#c39a6b', '#d6b083'].map(rgb),
    BLOOM = [
      [255, 246, 222],
      [246, 208, 92],
      [240, 160, 170],
    ];

  const put = (d, o, c) => {
      d[o] = c[0];
      d[o + 1] = c[1];
      d[o + 2] = c[2];
      d[o + 3] = 255;
    },
    pick = (C, q) => C[clamp(Math.floor(q), 0, C.length - 1)],
    mod = (a, b) => ((a % b) + b) % b;

  function* paint(i, j) {
    const [c, g] = can(K, K),
      im = g.createImageData(K, K),
      d = im.data,
      X = i * K,
      Y = j * K,
      n = K / 4 + 1,
      M = 5,
      F = Array.from({ length: M }, () => new Float32Array(n * n)),
      row = Array.from({ length: M }, () => new Float32Array(n)),
      near = (x0, y0, x1, y1, m) => x1 > X - m && x0 < X + K + m && y1 > Y - m && y0 < Y + K + m,
      // only what’s anywhere near this square
      walls = R.lots.filter((q) => near(q.x, q.y - q.h, q.x + q.w, q.y, 30)).map((q) => [q.x + q.w / 2, q.y, q.w / 2, Math.min(q.h - 16, 112)]),
      streets = R.streets.filter((s) => near(s.x0 - s.w, s.y0 - s.w, s.x1 + s.w, s.y1 + s.w, 40)),
      zones = N.zones.filter((z) => near(z[1], z[2], z[3], z[4], 8)),
      trees = R.things.filter((t) => /plane|jaca|river|pine|palm|willow|poplar|mallee/.test(t.k) && near(t.x, t.y, t.x, t.y, 30)),
      paths = Y < 440 || (Y + K > 780 && Y < 1500);
    for (let b = 0; b < n; b++) {
      if (b % 3 === 1) yield;
      for (let a = 0; a < n; a++) {
        const x = X + a * 4,
          y = Y + b * 4,
          k = b * n + a;
        F[0][k] = soft(x, y * 1.3, 74) * 1.5 + soft(x + 900, y * 1.4, 21) * 0.8 + (soft(x + 5000, y, 300) - 0.5) * 1.6;
        F[1][k] = paths ? Math.min(60, R.path(x, y)) : 60;
        F[2][k] = (soft(x, y, 23) - 0.5) * 12;
        F[3][k] = LK.press(walls, x, y);
        let m = 0;
        for (const t of trees) m = Math.max(m, 1 - Math.hypot(x - t.x, (y - t.y) * 1.6) / 20);
        F[4][k] = m;
      }
    }
    for (let y = 0; y < K; y++) {
      if (y % 6 === 5) yield;
      const b = y >> 2,
        v = (y & 3) / 4,
        wy = Y + y;
      for (let f = 0; f < M; f++) for (let a = 0; a < n; a++) row[f][a] = F[f][b * n + a] + (b + 1 < n ? (F[f][(b + 1) * n + a] - F[f][b * n + a]) * v : 0);
      for (let x = 0; x < K; x++) {
        const a = x >> 2,
          u = (x & 3) / 4,
          at = (f) => row[f][a] + (row[f][a + 1] - row[f][a]) * u,
          wx = X + x,
          o = (y * K + x) * 4,
          dz = B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47,
          h = hash(wx, wy),
          press = at(3);
        // the river, and the two walks across it
        const wet = Math.abs(wy - N.river.y) < 190 ? R.wet(wx, wy) + at(2) * 0.4 : -99,
          br = wet > -34 ? R.bridge(wx) : null;
        if (br) {
          const e = wx - br[0],
            big = br[2] === 'big';
          if (big && Math.abs(e) < 18) {
            put(d, o, Math.abs(e) < 1 && mod(wy, 22) < 11 ? LINE : pick(TAR, 1.9 + (soft(wx, wy, 9) - 0.5) * 1.5 + dz));
            if (mod(wy, 64) < 1) put(d, o, TAR[0]);
          } else if (big) put(d, o, Math.abs(Math.abs(e) - 18) < 1 ? KERB[1] : mod(wy, 12) < 1 ? SLAB[0] : pick(SLAB, 2 + h * 1.4 + dz));
          else put(d, o, mod(wy, 5) < 1 ? [96, 68, 48] : pick(PLANK, 1.2 + hash(wy / 5, br[0]) * 1.8 + (h - 0.5) + dz));
          continue;
        }
        if (wet > 0) {
          // darker under the edge of a bridge, on the side away from the sun
          const s = R.bridge(wx - 14) || R.bridge(wx - 6);
          P.water(d, o, clamp(wet / 62 + 0.12, 0, 1) + (s ? 0.35 : 0), wx, wy);
          continue;
        }
        let zone = null;
        for (const z of zones) {
          // a yard hasn’t got a straight edge
          const q = z[0] === 'yard' ? at(2) * 0.9 + dz * 3 : 0;
          if (wx + q >= z[1] && wx + q < z[3] && wy + q >= z[2] && wy - q < z[4]) zone = z[0];
        }
        // the streets: tar, a line up the middle, a gutter, a kerb, and paving out to the shops
        let e = 99,
          st = null;
        for (const s of streets) {
          const q = R.kerb(s, wx, wy);
          if (q < e) {
            e = q;
            st = s;
          }
        }
        if (e < 0 && zone !== 'cinder') {
          const off = st.across ? wy - st.y0 : wx - st.x0,
            len = st.across ? wx : wy;
          let cross = 0;
          for (const s of streets) if (s !== st && s.across !== st.across && R.kerb(s, wx, wy) < 14) cross = 1;
          let z = 1.9 + (soft(wx, wy, 9) - 0.5) * 1.5 + (h > 0.975 ? 1 : 0) - clamp(3 - Math.abs(Math.abs(off) - st.w * 0.46), 0, 3) * 0.22;
          if (soft(wx + 300, wy, 41) > 0.84) z -= 0.9;
          if (e > -2.5) z -= 1.5;
          if (!cross && Math.abs(off) < 1.1 && mod(len, 30) < 16 && h > 0.08) put(d, o, LINE);
          else if (!cross && st.w > 30 && mod(len, 64) < 1.6 && e > -14 && e < -3 && h > 0.1) put(d, o, LINE);
          else {
            // stripes, where people cross
            let zebra = 0;
            for (const s of streets)
              if (s.across !== st.across) {
                const q = st.across ? Math.abs(wx - s.x0) - s.w : Math.abs(wy - s.y0) - s.w,
                  meets = st.across ? s.y0 < st.y0 + st.w + 9 && s.y1 > st.y0 - st.w - 9 : s.x0 < st.x0 + st.w + 9 && s.x1 > st.x0 - st.w - 9;
                if (meets && q > 5 && q < 16 && mod(off, 9) < 5) zebra = 1;
              }
            put(d, o, zebra && h > 0.05 ? LINE : pick(TAR, z + dz));
          }
          continue;
        }
        if (e < 3 && zone !== 'cinder' && zone !== 'yard') {
          put(d, o, KERB[e > 1.6 ? 1 : 0]);
          continue;
        }
        const foot = st && (st.across ? (st.y0 === 768 && wy < st.y0 ? 37 : 17) : 13);
        if ((e < foot && zone !== 'yard' && zone !== 'cinder') || zone === 'slab') {
          const p = mod(wx, 16) < 1 || mod(wy + (Math.floor(wx / 16) % 2) * 0, 12) < 1;
          put(d, o, pick(SLAB, (p ? 0.6 : 2.3 + (hash(Math.floor(wx / 16), Math.floor(wy / 12)) - 0.5) * 1.7) + (h - 0.5) * 0.7 + dz - press * 1.1));
          continue;
        }
        if (zone === 'brick') {
          const r = Math.floor(wy / 4),
            p = mod(wy, 4) < 1 || mod(wx + (r % 2) * 4, 8) < 1;
          put(d, o, pick(BRICK, (p ? 0.4 : 1.7 + hash(Math.floor((wx + (r % 2) * 4) / 8), r) * 1.7) + dz * 0.8 - press));
          continue;
        }
        if (zone === 'cinder') {
          let c1 = pick(CINDER, 1.3 + soft(wx, wy, 7) * 1.7 + (h - 0.5) * 1.5 + dz);
          for (const r of N.rails) {
            const q = Math.abs(wy - r);
            if (Math.abs(q - 6) < 1) c1 = RAIL;
            else if (q < 10 && mod(wx, 8) < 4) c1 = SLEEPER;
          }
          put(d, o, c1);
          continue;
        }
        const walk = at(1);
        if (walk < 10 + at(2) * 0.16) {
          put(d, o, pick(GRAVEL, 1.7 + soft(wx, wy, 8) * 1.3 + (h - 0.5) * 1.5 + dz - (walk > 8 ? 1.1 : 0) - press));
          continue;
        }
        let q = at(0) + 1.1 - press * 1.3 - at(4) * 1.6 + (h > 0.985 ? 1 : h < 0.012 ? -1 : 0),
          kind = 6;
        if (zone === 'yard') {
          kind = 7;
          q += 0.9 + (Math.abs(mod(wy + at(2), 46) - 20) < 3 ? 0.8 : 0);
        } else if (zone === 'field') {
          kind = 8;
          const p = mod(wy + Math.sin(wx / 190) * 6, 5);
          q += p < 2 ? -0.7 : 0.6;
        } else {
          // mown in stripes on the lawns, and longer by the water
          if (wy > 830 && wy < 1310) q += mod(wx + wy * 0.3, 52) < 26 ? 0.55 : -0.25;
          if (wy > 100 && wy < 372 && wx > 1720 && wx < 2310) q += mod(wx - wy * 0.5, 44) < 22 ? 0.6 : -0.2;
          if (wet > -16) {
            kind = wet > -7 + dz * 5 ? 7 : 6;
            q -= wet > -5 ? 1.4 : 0.5;
          }
          if (walk < 13) q -= 0.8;
          if (at(4) > 0.45 + dz * 0.3) kind = 7;
          if (kind === 6 && h > 0.9955) {
            put(d, o, BLOOM[h > 0.999 ? 2 : h > 0.9975 ? 1 : 0]);
            continue;
          }
        }
        P.soil(d, o, q, wx, wy, kind, 0);
      }
    }
    g.putImageData(im, 0, 0);
    yield;
    // tufts of grass where nobody mows, and round the feet of things
    const G = [];
    for (let q = 0; q < 150; q++) {
      const x = 6 + hash(q + i * 61, j * 17 + 5) * (K - 12),
        y = 9 + hash(q + i * 61, j * 17 + 6) * (K - 12),
        v = hash(q + i * 61, j * 17 + 7),
        wx = X + x,
        wy = Y + y;
      if (
        R.wet(wx, wy) > -3 ||
        R.street(wx, wy) < 18 ||
        R.path(wx, wy) < 13 ||
        N.zones.some((z) => z[0] !== 'field' && wx > z[1] - 4 && wx < z[3] + 4 && wy > z[2] && wy < z[4] + 6)
      )
        continue;
      if (wy > 640 && wy < 736) continue;
      const wall = walls.some(([a, b1, w]) => Math.abs(wx - a) < w + 10 && wy < b1 + 12 && wy > b1 - 20),
        bank = R.wet(wx, wy) > -26;
      if (v < (wall || bank ? 0.8 : wy > 1960 ? 0 : 0.26)) G.push([x, y, q]);
    }
    G.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s] of G) LK.tuss(g, x, y, 8, 5.5, s + i * 7, LK.GRASS[2]);
    return [c];
  }

  D.reset = () => {
    D.set = 0;
  };

  D.puff = () => {};

  Object.assign(picture, { R, N, K, D, B4, can, box, OUT, pic, tone, hash, clamp, paint });
};
