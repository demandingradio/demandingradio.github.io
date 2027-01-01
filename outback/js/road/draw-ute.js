// Outback: the ute, Vern’s truck and other people’s cars, from every side.
P.parts.roadDraw.ute = (picture) => {
  const { can, D, tone } = picture;

  // ---------- things on wheels, in layers ----------
  function wheels(L, W, Hh, paint) {
    const V = new Array(L * W * Hh).fill(null),
      set = (x0, y0, z0, x1, y1, z1, c) => {
        for (let z = z0; z <= z1; z++)
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < L && y < W && z < Hh) V[(z * W + y) * L + x] = c;
      };
    paint(set);
    const N = 32,
      out = [],
      cols = {},
      dk = (c, k) => cols[c + k] || (cols[c + k] = tone(c, k));
    for (let a = 0; a < N; a++) {
      const th = (a / N) * Math.PI * 2,
        co = Math.cos(th),
        si = Math.sin(th),
        w = 58,
        h = 58,
        px = new Array(w * h).fill(null);
      for (let z = 0; z < Hh; z++)
        for (let sy = 0; sy < h; sy++)
          for (let sx = 0; sx < w; sx++) {
            const ry = (sy + z * 0.92 - 36) / 0.74,
              rx = sx - 29,
              u = Math.round(rx * co + ry * si + L / 2 - 0.5),
              v = Math.round(-rx * si + ry * co + W / 2 - 0.5);
            if (u < 0 || v < 0 || u >= L || v >= W) continue;
            const c = V[(z * W + v) * L + u];
            if (!c) continue;
            const lid = z + 1 < Hh && V[((z + 1) * W + v) * L + u];
            px[sy * w + sx] = dk(c, lid ? 0.74 : 1);
          }
      const [c, g] = can(w, h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          let q = px[y * w + x];
          if (!q && ((x && px[y * w + x - 1]) || (x < w - 1 && px[y * w + x + 1]) || (y && px[(y - 1) * w + x]) || (y < h - 1 && px[(y + 1) * w + x])))
            q = '#33201e';
          if (q) {
            g.fillStyle = q;
            g.fillRect(x, y, 1, 1);
          }
        }
      out.push(c);
    }
    return out;
  }

  const tyres = (set, xs, W) => {
    for (const x of xs)
      for (const y of [0, W - 2]) {
        set(x, y, 0, x + 5, y + 1, 5, '#2f2527');
        set(x + 2, y, 2, x + 3, y + 1, 3, '#8d8c8f');
      }
  };

  const uteModel = (load, dog) =>
    wheels(40, 18, 19, (set) => {
      tyres(set, [5, 28], 18);
      set(1, 2, 3, 38, 15, 5, '#5b4a45');
      set(0, 1, 6, 20, 16, 6, '#8a6a52');
      set(0, 1, 7, 20, 1, 9, '#a98060');
      set(0, 16, 7, 20, 16, 9, '#a98060');
      set(0, 1, 7, 0, 16, 9, '#a98060');
      set(20, 1, 7, 21, 16, 11, '#8a6a52');
      set(22, 1, 5, 30, 16, 9, '#f2e6c8');
      set(22, 2, 10, 30, 15, 13, '#6d9aa6');
      for (const [x, y] of [
        [22, 2],
        [22, 15],
        [30, 2],
        [30, 15],
      ])
        set(x, y, 10, x, y, 13, '#f2e6c8');
      set(22, 2, 14, 30, 15, 14, '#fff6e0');
      set(22, 1, 8, 30, 1, 8, '#b4452f');
      set(22, 16, 8, 30, 16, 8, '#b4452f');
      set(23, 5, 15, 23, 6, 15, '#fff2b0');
      set(23, 11, 15, 23, 12, 15, '#fff2b0');
      set(21, 2, 10, 21, 2, 15, '#d3d5d0');
      set(21, 15, 10, 21, 15, 15, '#d3d5d0');
      set(21, 8, 10, 21, 9, 15, '#d3d5d0');
      set(21, 2, 15, 21, 15, 15, '#eef0ea');
      set(31, 1, 5, 38, 16, 9, '#e6d6b2');
      set(32, 2, 9, 37, 15, 9, '#f2e6c8');
      set(39, 3, 6, 39, 5, 7, '#ffe9a8');
      set(39, 12, 6, 39, 14, 7, '#ffe9a8');
      set(39, 6, 5, 39, 11, 7, '#8d9198');
      set(0, 2, 5, 0, 3, 5, '#c9543c');
      set(0, 14, 5, 0, 15, 5, '#c9543c');
      const bale = (x, y, z) => {
        set(x, y, z, x + 7, y + 5, z + 6, '#d2b485');
        set(x, y, z + 6, x + 7, y + 5, z + 6, '#f1dfba');
        set(x + 1, y + 1, z + 3, x + 6, y + 1, z + 3, '#5b3630');
        set(x, y, z + 2, x + 7, y, z + 3, '#8a5a44');
        set(x, y + 5, z + 2, x + 7, y + 5, z + 3, '#8a5a44');
        set(x, y + 2, z + 2, x, y + 3, z + 4, '#5b3630');
        set(x + 3, y, z + 6, x + 4, y + 5, z + 6, '#d9c096');
        set(x, y, z + 6, x + 1, y + 1, z + 6, '#fffdf2');
        set(x + 7, y + 4, z + 6, x + 7, y + 5, z + 6, '#fffdf2');
      };
      if (load > 0) bale(2, 2, 7);
      if (load > 1) bale(2, 10, 7);
      if (load > 2) bale(3, 6, 12);
      if (dog) {
        const c = '#a34f2a';
        set(12, 7, 7, 17, 10, 11, c);
        set(16, 7, 11, 19, 10, 14, '#b35a30');
        set(19, 8, 11, 20, 9, 12, '#dba262');
        set(16, 7, 15, 16, 7, 16, '#7c3820');
        set(16, 10, 15, 16, 10, 16, '#7c3820');
        set(10, 8, 9, 11, 9, 10, '#7c3820');
      }
    });

  const truck = wheels(46, 20, 23, (set) => {
      tyres(set, [5, 33], 20);
      set(1, 2, 3, 44, 17, 5, '#4a3f40');
      set(0, 1, 6, 27, 18, 18, '#6d8f7a');
      set(0, 1, 11, 27, 18, 12, '#f4e6c6');
      set(1, 2, 19, 26, 17, 19, '#86a892');
      set(29, 2, 6, 37, 17, 11, '#f4e6c6');
      set(29, 3, 12, 36, 16, 15, '#6d9aa6');
      set(29, 3, 16, 36, 16, 16, '#fff6e0');
      set(38, 2, 6, 44, 17, 10, '#e6d6b2');
      set(45, 3, 6, 45, 5, 8, '#ffe9a8');
      set(45, 14, 6, 45, 16, 8, '#ffe9a8');
      set(45, 7, 5, 45, 12, 9, '#8d9198');
    }),
    utes = {},
    uteIm = (l, d) => utes[l + '' + d] || (utes[l + '' + d] = uteModel(l, d)),
    turned = (a) => ((Math.round((a / (Math.PI * 2)) * 32) % 32) + 32) % 32;

  uteIm(0, 1);

  D.truckIm = truck;

  const carIm = {};

  const truckOr = (c) =>
    carIm[c] ||
    (carIm[c] =
      c === 'truck'
        ? truck[17]
        : wheels(38, 17, 15, (set) => {
            tyres(set, [5, 27], 17);
            set(0, 1, 4, 37, 15, 8, c);
            set(8, 2, 9, 26, 14, 12, '#6d9aa6');
            set(9, 2, 13, 25, 14, 13, tone(c, 1.1));
          })[17]);

  Object.assign(picture, { truck, uteIm, turned, truckOr });
};
