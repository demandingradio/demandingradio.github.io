// Outback: the ground of the road to Mullock: how one square of it is painted. When each gets painted is in draw-squares.js.
P.parts.roadDraw.ground = (picture) => {
  const { A, LK, R } = picture;

  const { hyp, clamp, rgb, soft, BAYER: B4 } = P;

  const { can, box, OUT, pic, tone } = A,
    hash = R.hash,
    D = { cx: 0, cy: 0, set: 0 };

  picture.time = 0;
  picture.camx = 0;
  picture.camy = 0;
  picture.shake = 0;

  const SALT = ['#d9b9a0', '#e2cbb6', '#ecdccb', '#f4eadc', '#fbf6ec'].map(rgb),
    WAT = ['#8c7a68', '#a08d77', '#b5a288', '#c9b89b'].map(rgb),
    K = 256;

  // ---------- ground, a square at a time: [dry, after rain] ----------
  // (painting one takes a while, so it's done a few rows at a time, before you get there: see ahead)
  function* paint(i, j) {
    const [c, g] = can(K, K),
      im = g.createImageData(K, K),
      d = im.data,
      [c2, g2] = can(K, K),
      im2 = g2.createImageData(K, K),
      d2 = im2.data,
      X = i * K,
      Y = j * K,
      n = K / 4 + 1,
      dist = new Float32Array(n * n),
      wide = new Float32Array(n * n),
      main = new Uint8Array(n * n);
    // the big soft blotches, worked out every four dots and smoothed between
    const F = Array.from({ length: 8 }, () => new Float32Array(n * n)),
      row = Array.from({ length: 8 }, () => new Float32Array(n)),
      pool = [0, 0, 0];
    for (let b = 0; b < n; b++) {
      if (b % 3 === 2) yield;
      for (let a = 0; a < n; a++) {
        const x = X + a * 4,
          y = Y + b * 4,
          k = b * n + a;
        F[0][k] = 0.5 + soft(x, y * 1.3, 74) * 1.5 + soft(x + 900, y * 1.4, 21) * 0.8 + (soft(x + 5000, y, 420) - 0.5) * 1.6;
        F[1][k] = soft(x + 300, y * 1.3, 58) * 1.5 + soft(x, y * 1.4, 17) * 0.7 - 0.62;
        F[2][k] =
          (soft(x + y * 0.37, y - x * 0.31, 84) - 0.5) * 0.3 + (soft(x * 0.8 - y * 0.6, x * 0.6 + y * 0.8, 27) - 0.5) * 0.16 + (soft(x, y, 9) - 0.5) * 0.05;
        F[3][k] = (soft(x, y, 23) - 0.5) * 14;
        F[4][k] = (soft(x, y, 34) - 0.5) * 0.16;
        F[5][k] = (soft(x, y, 22) - 0.5) * 0.16;
        F[6][k] = (soft(x, y * 1.4, 130) - 0.5) * 1.1 + (soft(x + 40, y, 9) - 0.5) * 0.5;
        F[7][k] = clamp((soft(x + 90, y * 1.2, 64) - 0.56) * 2.6, 0, 0.5);
      }
    }
    for (let b = 0; b < n; b++)
      for (let a = 0; a < n; a++) {
        const r = R.road(clamp(X + a * 4, 0, R.W - 1), clamp(Y + b * 4, 0, R.H - 1));
        dist[b * n + a] = Math.min(r.d, 200);
        wide[b * n + a] = r.w;
        main[b * n + a] = r.l === 0 ? 1 : 0;
        if (a === n - 1 && b % 4 === 3) yield;
      }
    for (let y = 0; y < K; y++) {
      if (y % 4 === 3) yield;
      const b = y >> 2,
        v = (y & 3) / 4;
      for (let f = 0; f < 8; f++) for (let a = 0; a < n; a++) row[f][a] = F[f][b * n + a] + (b + 1 < n ? (F[f][(b + 1) * n + a] - F[f][b * n + a]) * v : 0);
      const at = (f, a, u) => row[f][a] + (row[f][a + 1] - row[f][a]) * u,
        creek = R.creek(Y + y);
      for (let x = 0; x < K; x++) {
        const a = x >> 2,
          u = (x & 3) / 4,
          k = b * n + a,
          r = (dist[k] * (1 - u) + dist[k + 1] * u) * (1 - v) + (dist[k + n] * (1 - u) + dist[k + n + 1] * u) * v,
          w = wide[k],
          wx = X + x,
          wy = Y + y,
          dith = B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
        let q = at(0, a, u),
          gr = at(1, a, u),
          col = null,
          wet = null;
        const h = hash(wx, wy);
        if (h > 0.985) q += 1;
        else if (h < 0.012) q -= 1;
        const cr = Math.abs(wx - creek) + at(3, a, u),
          lk = R.lake(wx, wy) + at(4, a, u),
          hl = hyp((wx - R.HOLE.x) / R.HOLE.a, (wy - R.HOLE.y) / R.HOLE.b) + at(5, a, u);
        if (cr < 60) {
          q += cr < 40 ? 2.2 + (soft(wx * 1.4, wy * 0.7, 13) - 0.5) * 1.5 : 1.4 - (cr - 40) / 9 - (cr < 46 ? 1.6 : 0);
          gr += cr < 44 ? -1.4 : 0.5;
        }
        const L = R.land(wx, wy, at(2, a, u) + dith * 0.03);
        if (L === 1) {
          q += 0.3 + ((wy + ((soft(wx, wy, 40) * 6) | 0)) % 6 < 2 && h > 0.3 ? 0.7 : 0);
          gr += 0.45;
        } else if (L === 2) {
          const p = hash(wx >> 1, wy >> 1);
          q += p > 0.955 ? 2 : p < 0.06 ? -1.7 : 0;
          gr -= 0.35;
        } else if (L === 3) {
          let p = (wy + wx * 0.22 + soft(wx, wy, 130) * 120 + soft(wx, wy, 37) * 14) / 92;
          p -= Math.floor(p);
          q += p < 0.78 ? p * 2.1 - 0.9 : 1.2 - (p - 0.78) * 13;
          gr -= 0.2;
        } else if (L === 4) {
          const k1 = Math.abs(soft(wx + 90, wy, 26) - 0.5);
          q += k1 < 0.014 ? -1.5 : 0.2;
        }
        if (R.strip(wx, wy)) {
          q += 1.3 + (Math.abs(wy - 1270) < 1 && (wx >> 4) % 2 ? 1.6 : 0);
          gr -= 2;
        }
        if (lk < 1) {
          const z = (1 - lk) * 9;
          col = SALT[clamp(Math.floor(z * 1.3 + soft(wx, wy, 40) * 1.6 + dith * 1.3), 0, 4)];
          const crack = Math.min(Math.abs(soft(wx, wy, 31) - 0.5), Math.abs(soft(wx + 700, wy + 90, 19) - 0.5));
          if (crack < 0.012 && lk < 0.93) col = SALT[0];
          wet = lk < 0.9 ? WAT[clamp(3 - Math.floor((0.9 - lk) * 7 + dith), 0, 3)] : col;
        } else if (lk < 1.1) q += (1.1 - lk) * 22;
        if (r < w + 9 && lk > 1) {
          const rut = Math.abs(r - (w > 12 ? 8 : 5)),
            e = clamp((w + 2.5 - r + dith * 2) / 6, 0, 1);
          q -= clamp((w + 9 - r) / 7, 0, 1) * (1 - e) * (w > 12 ? 1.1 : 0.6);
          if (e) {
            let z = 3 + (soft(wx, wy, 27) - 0.5) * 1.3 + clamp((4 - rut) / 2.4, 0, 1) * 1.2 + clamp((3.6 - r) / 2, 0, 1) * 0.5;
            if (w > 12 && r > 4 && hash((wx + wy) >> 1, 7) > 0.9 && (wx * 3 + wy) % 7 < 2) z -= 0.7;
            q += (z - q) * e;
          }
          gr = r < w ? (r < 2.6 && w < 12 ? gr - 0.1 : -1) : gr - 0.2;
        }
        if (hl < 1) {
          wet = col = pool;
          P.water(pool, 0, (1 - hl) * 2.4, wx, wy);
        } else if (hl < 1.3) {
          q += (1.3 - hl) * 5 - (hl < 1.06 ? 2.4 : 0);
          gr += 0.6;
        }
        const o = (y * K + x) * 4;
        if (col) {
          d[o] = col[0];
          d[o + 1] = col[1];
          d[o + 2] = col[2];
          d[o + 3] = 255;
        } else P.soil(d, o, q + 1.65 + at(6, a, u), wx, wy, L && r > w + 5 + dith * 5 && cr > 46 + dith * 6 ? L : 0, L ? 0 : at(7, a, u));
        if (!wet && cr < 30) wet = WAT[clamp(3 - Math.floor((30 - cr) / 9 + dith), 0, 3)];
        if (!wet && gr > 0) LK.grass(d2, o, gr * 1.5, soft(wx + 50, wy, 29) * 2.4 + 0.4, wx, wy);
        if (wet) {
          d2[o] = wet[0];
          d2[o + 1] = wet[1];
          d2[o + 2] = wet[2];
          d2[o + 3] = 255;
        }
      }
    }
    g.putImageData(im, 0, 0);
    g2.putImageData(im2, 0, 0);
    yield;
    // stones and grass, a kind for each kind of country. The grass is gold on the first picture and green on the second
    const plain = (x, y, m) => {
      const k = clamp(y, 0, K - 1) >> 2,
        q = k * n + (clamp(x, 0, K - 1) >> 2);
      return (
        dist[q] > wide[q] + m &&
        R.lake(X + x, Y + y) > 1.06 &&
        Math.abs(X + x - R.creek(Y + y)) > 34 &&
        !R.strip(X + x, Y + y) &&
        hyp((X + x - R.HOLE.x) / R.HOLE.a, (Y + y - R.HOLE.y) / R.HOLE.b) > 1.04
      );
    };
    for (let i2 = 0; i2 < 60; i2++) {
      const x = (3 + hash(i2 + i * 97, j * 31 + 1) * (K - 9)) | 0,
        y = (3 + hash(i2 + i * 97, j * 31 + 2) * (K - 6)) | 0,
        v = hash(i2 + i * 97, j * 31 + 3);
      if ((v < 0.5 && R.land(X + x, Y + y) !== 2) || !plain(x, y, 3)) continue;
      const w = v > 0.95 ? 5 : v > 0.75 ? 3 : 2;
      box(g, x, y + (w > 2 ? 2 : 1), w + 1, 1, '#6f3022');
      box(g, x, y, w, w > 2 ? 2 : 1, v > 0.6 ? '#c98560' : '#a45b3e');
      box(g, x, y, Math.max(1, w - 2), 1, '#f2c39a');
    }
    yield;
    const G = [];
    for (let i2 = 0; i2 < 84; i2++) {
      const x = 8 + hash(i2 + i * 61, j * 17 + 5) * (K - 16),
        y = 9 + hash(i2 + i * 61, j * 17 + 6) * (K - 13),
        v = hash(i2 + i * 61, j * 17 + 7),
        L = R.land(X + x, Y + y);
      if (!plain(x, y, 5) || v > [0.42, 0.95, 0.12, 0.3, 0.22][L] * (0.45 + soft(X + x, Y + y, 60) * 1.1)) continue;
      G.push([x, y, i2, L === 1 && i2 % 3 ? 1 : 0]);
    }
    G.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s, b] of G) {
      LK.clump(g, x, y, b, s + i * 7);
      LK.tuss(g2, x, y, b ? 13 : 9, b ? 8 : 6, s + i * 7, LK.GRASS[2]);
      if (s % 9 === 8) yield;
    }
    return [c, c2];
  }

  D.reset = () => {
    picture.warm = [picture.A.rooRoad, picture.A.wild.crow, picture.A.wild.eagle]; // (drawn now, while it’s dark, and not the moment you meet one)
    D.set = 0;
    picture.dust.length = 0;
  };

  Object.assign(picture, { hyp, clamp, B4, can, box, OUT, pic, tone, hash, D, K, paint });
};
