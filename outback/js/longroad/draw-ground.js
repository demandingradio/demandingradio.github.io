// Outback: the ground of the long road: how one square of it is painted, from red sand to green lawn, with the road, the railway, the river, the dams and the channel in it. When each gets painted is in js/road/draw-squares.js.
P.parts.longroadDraw.ground = (picture) => {
  const { A, LK, R } = picture;

  const { hyp, clamp, rgb, soft, BAYER: B4 } = P;

  const { can, box, OUT, pic, tone } = A,
    hash = R.hash,
    K = 256,
    D = { cx: 0, cy: 0, set: 0 };

  picture.time = 0;
  picture.camx = 0;
  picture.camy = 0;
  picture.shake = 0;

  const TAR = ['#5a5357', '#686167', '#767076', '#857f84', '#9a9496'].map(rgb),
    LINE = rgb('#f2e7cc'),
    BALLAST = ['#6d5f5a', '#8a7a72', '#a89a8e', '#c4b7a8'].map(rgb),
    SLEEPER = rgb('#5b4236'),
    RAIL = rgb('#d9d6d4'),
    // each kind of country: which soil, how pale, how much grass in a dry year, what green
    LOOK = {
      red: { k: 0, v: 0, g: -0.62, m: 0 },
      dunes: { k: 3, v: 0, g: -0.8, m: 0, waves: 1 },
      flats: { k: 4, v: -0.1, g: -0.75, m: 0 },
      river: { k: 7, v: 0.6, g: 0.3, m: 0.6 },
      mallee: { k: 4, v: 0.7, g: -0.75, m: 0.3 },
      wheat: { k: 8, v: 0.6, g: -3, m: 0, rows: 1 },
      grass: { k: 6, v: 0.9, g: -0.2, m: 1.1 },
      fruit: { k: 7, v: 0.3, g: 0.1, m: 1, orchard: 1 },
      edge: { k: 6, v: 1.3, g: -0.2, m: 1.4 },
    },
    KIND = R.NAMES.map((n) => LOOK[n]);

  const put = (d, o, c) => {
    d[o] = c[0];
    d[o + 1] = c[1];
    d[o + 2] = c[2];
    d[o + 3] = 255;
  };

  // (painting one takes a while, so it's done a few rows at a time, before you get there)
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
      along = new Int16Array(n * n),
      N = 6,
      F = Array.from({ length: N }, () => new Float32Array(n * n)),
      row = Array.from({ length: N }, () => new Float32Array(n));
    // the big soft blotches, and how far it is to a road, worked out every four dots and smoothed between
    for (let b = 0; b < n; b++) {
      if (b % 2 === 1) yield;
      for (let a = 0; a < n; a++) {
        const x = X + a * 4,
          y = Y + b * 4,
          k = b * n + a,
          r = R.road(clamp(x, 0, R.W - 1), clamp(y, 0, R.H - 1));
        dist[k] = Math.min(r.d, 200);
        wide[k] = r.w;
        along[k] = r.l === 0 ? r.i : -1;
        F[0][k] = 1.9 + soft(x, y * 1.3, 74) * 1.5 + soft(x + 900, y * 1.4, 21) * 0.8 + (soft(x + 5000, y, 420) - 0.5) * 1.4;
        F[1][k] = soft(x + 300, y * 1.3, 58) * 1.5 + soft(x, y * 1.4, 17) * 0.7;
        F[2][k] = (soft(x, y, 260) - 0.5) * 900 + (soft(x + 70, y, 60) - 0.5) * 170;
        F[3][k] = (soft(x, y, 23) - 0.5) * 14;
        F[4][k] = soft(x + 50, y, 29) * 2.2;
        F[5][k] = soft(x + 777, y, 190);
      }
    }
    for (let y = 0; y < K; y++) {
      if (y % 6 === 5) yield;
      const b = y >> 2,
        v = (y & 3) / 4,
        wy = Y + y,
        rv = R.river(wy),
        hf = R.half(wy);
      for (let f = 0; f < N; f++) for (let a = 0; a < n; a++) row[f][a] = F[f][b * n + a] + (b + 1 < n ? (F[f][(b + 1) * n + a] - F[f][b * n + a]) * v : 0);
      for (let x = 0; x < K; x++) {
        const a = x >> 2,
          u = (x & 3) / 4,
          k = b * n + a,
          at = (f) => row[f][a] + (row[f][a + 1] - row[f][a]) * u,
          r = b + 1 < n ? (dist[k] * (1 - u) + dist[k + 1] * u) * (1 - v) + (dist[k + n] * (1 - u) + dist[k + n + 1] * u) * v : dist[k],
          w = wide[k],
          wx = X + x,
          o = (y * K + x) * 4,
          dz = B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47,
          h = hash(wx, wy),
          roughen = at(3);
        const L = KIND[R.country(clamp(wx + at(2) + dz * 70, 0, R.W - 1))];
        // water first: the river, the dams, the channel
        const ru = hf - Math.abs(wx - rv) + roughen * 0.5,
          bk = R.bank(wx) - wy + roughen * 0.6,
          wet = Math.max(ru, bk);
        if (wet > 0) {
          P.water(d, o, clamp(wet / 74, 0, 1), wx, wy);
          // the old road going down under it
          if (r < w + dz * 4 && wet < 62) {
            const t = (1 - wet / 62) * 0.62;
            d[o] += (178 - d[o]) * t;
            d[o + 1] += (118 - d[o + 1]) * t;
            d[o + 2] += (84 - d[o + 2]) * t;
          }
          continue;
        }
        const dm = R.dam(wx, wy) + roughen * 0.008;
        if (dm < 1) {
          P.water(d, o, (1 - dm) * 2.2, wx, wy);
          continue;
        }
        const ch = R.channel(wx, wy);
        if (ch < 11 && r > w) {
          if (ch < 7) P.water(d, o, 0.5 + (7 - ch) * 0.07, wx, wy);
          else put(d, o, ch < 8 ? [120, 104, 92] : h > 0.4 ? [222, 210, 188] : [204, 190, 166]);
          continue;
        }
        // the railway
        const rl = Math.abs(wy - R.railY[clamp(wx, 0, R.W)]);
        if (rl < 13 && r > w + 1) {
          if (Math.abs(rl - 5) < 1) {
            put(d, o, RAIL);
            continue;
          }
          if (rl < 9 && wx % 7 < 3) {
            put(d, o, SLEEPER);
            continue;
          }
          if (rl < 9 + dz * 5) {
            put(d, o, BALLAST[clamp(Math.floor(h * 3.2 + dz), 0, 3)]);
            continue;
          }
        }
        // the road: tar with a line down the middle, or dirt with ruts in it
        const sealed = wx < R.TAR && w > 12;
        if (sealed && r + (soft(wx, wy, 11) - 0.5) * 3 < w - 1) {
          const i10 = along[k],
            mid = r < 1.2 && i10 % 6 < 3;
          let z = 1.7 + (soft(wx, wy, 9) - 0.5) * 1.5 + (h > 0.97 ? 1.1 : 0) - clamp(2.6 - Math.abs(r - 8), 0, 2.6) * 0.28 + clamp(r - w + 5, 0, 5) * 0.3;
          if (soft(wx + 400, wy, 47) > 0.86) z -= 1;
          put(d, o, (mid && h > 0.1) || (Math.abs(r - 14) < 0.7 && h > 0.2) ? LINE : TAR[clamp(Math.floor(z + dz), 0, 4)]);
          if (rl < 6 && Math.abs(rl - 5) < 1) put(d, o, RAIL);
          continue;
        }
        let q = at(0) + L.v + (h > 0.985 ? 1 : h < 0.012 ? -1 : 0),
          kind = L.k,
          gr = at(1) + L.g;
        if (L.waves) {
          let p = (wy + wx * 0.22 + at(5) * 130) / 92;
          p -= Math.floor(p);
          q += p < 0.78 ? p * 2.1 - 0.9 : 1.2 - (p - 0.78) * 13;
        } else if (L.rows) {
          // stubble, in the lines the seeder left
          const p = (((wy + Math.sin(wx / 190) * 9) % 5) + 5) % 5;
          q += p < 2 ? -0.9 : 0.5;
          if (at(5) > 0.62) q -= 0.7;
        } else if (L.orchard) {
          const p = (((wy - R.roadY[clamp(wx, 0, R.W)]) % 44) + 44) % 44;
          if (p < 17 || p > 41) {
            kind = 6;
            q += 0.7;
          } else gr -= 0.5;
        } else if (L.k === 6) {
          q += ((wy + (wx >> 3)) % 7 < 2 ? -0.35 : 0) + (at(5) - 0.5) * 1.6;
          if (h > 0.9965) {
            put(d, o, h > 0.9985 ? [255, 244, 214] : [244, 206, 84]);
            continue;
          }
        }
        // sand at the water’s edge
        const bed = Math.min(-ru, -bk, (dm - 1) * 70);
        if (bed < 30) {
          kind = bed < 14 + dz * 6 ? 7 : kind;
          q += bed < 5 ? -1.8 : bed < 14 ? 1.1 : 0;
          gr += bed < 12 ? -2 : 0.9;
        }
        if (r < w + 11) {
          const e = clamp((w + 2.5 - r + dz * 2) / 6, 0, 1),
            big = w > 12;
          if (sealed) {
            // gravel, either side of the tar
            if (r < w + 6 + dz * 4) {
              kind = L.k === 6 || L.k === 7 ? 7 : 4;
              q = 4.4 + (h - 0.5) * 1.6;
              gr = -1;
            }
          } else {
            const rut = Math.abs(r - (big ? 8 : 5));
            q -= clamp((w + 9 - r) / 7, 0, 1) * (1 - e) * (big ? 1.1 : 0.6);
            if (e) {
              q += (4.6 + (soft(wx, wy, 27) - 0.5) * 1.3 + clamp((4 - rut) / 2.4, 0, 1) * 1.2 - q) * e;
              if (kind > 5) kind = kind === 8 ? 1 : 7;
            }
            gr = r < w ? -1 : gr - 0.2;
          }
        }
        P.soil(d, o, q, wx, wy, kind, 0);
        if (L.g > -0.5 && gr > 0.1 && kind !== 8) LK.grass(d, o, (gr - 0.1) * 1.1, at(4) + L.m, wx, wy);
        if (gr > 0) LK.grass(d2, o, gr * 1.5, at(4) + 0.4 + L.m, wx, wy);
      }
    }
    g.putImageData(im, 0, 0);
    g2.putImageData(im2, 0, 0);
    yield;
    // stones and grass, a kind for each kind of country
    const plain = (x, y, m) => {
        const k = (clamp(y, 0, K - 1) >> 2) * n + (clamp(x, 0, K - 1) >> 2),
          wx = X + x,
          wy = Y + y;
        return (
          dist[k] > wide[k] + m &&
          Math.abs(wx - R.river(wy)) > R.half(wy) + 6 &&
          wy > R.bank(wx) + 8 &&
          R.dam(wx, wy) > 1.08 &&
          R.channel(wx, wy) > 15 &&
          Math.abs(wy - R.railY[clamp(wx | 0, 0, R.W)]) > 15
        );
      },
      G = [];
    for (let q = 0; q < 100; q++) {
      const x = 8 + hash(q + i * 61, j * 17 + 5) * (K - 16),
        y = 9 + hash(q + i * 61, j * 17 + 6) * (K - 13),
        v = hash(q + i * 61, j * 17 + 7),
        L = R.NAMES[R.country(clamp(X + x, 0, R.W - 1))];
      if (!plain(x, y, 5)) continue;
      if (q < 34) {
        if (!/red|dunes|flats|mallee/.test(L) || v < 0.4) continue;
        const w = v > 0.95 ? 5 : v > 0.75 ? 3 : 2;
        box(g, x, y + (w > 2 ? 2 : 1), w + 1, 1, '#7a4a34');
        box(g, x, y, w, w > 2 ? 2 : 1, v > 0.6 ? '#c98f68' : '#a8704e');
        box(g, x, y, Math.max(1, w - 2), 1, '#f2d2a8');
      } else if (
        v <
        { red: 0.42, dunes: 0.3, flats: 0.4, river: 0.9, mallee: 0.5, wheat: 0.12, grass: 0.55, fruit: 0.3, edge: 0.3 }[L] *
          (0.45 + soft(X + x, Y + y, 60) * 1.1)
      )
        G.push([x, y, q, /river|grass|fruit|edge/.test(L) ? 1 : 0]);
    }
    yield;
    G.sort((a, b) => a[1] - b[1]);
    for (const [x, y, s, green] of G) {
      if (green) LK.tuss(g, x, y, 10, 7, s + i * 7, LK.GRASS[2]);
      else LK.clump(g, x, y, 0, s + i * 7);
      LK.tuss(g2, x, y, 9, 6, s + i * 7, LK.GRASS[2]);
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
