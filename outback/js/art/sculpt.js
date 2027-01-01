// Outback: modelling a thing out of balls and limbs, lit from the top left and stepped into a few colours.
P.parts.artClose.sculpt = (art) => {
  const { A } = art;

  const { hash, BAYER: B4, clamp } = P;

  const { can, OUT, pic, tone } = A;

  const ramp = (c, n = 5) => {
    const D = [0.5, 0.68, 0.86, 1, 1.16, 1.3];
    return D.slice(0, n).map((k) => tone(c, k));
  };

  // groups: { p: colours dark to light, e: [[x, y, rx, ry]...], l: [[x0, y0, x1, y1, r0, r1]...], line: edge colour, tex: (x, y) => -1 to 1, up: brighter or darker }
  function sculpt(w, h, groups, flip) {
    const px = Array(w * h).fill(null),
      L = [-0.5, -0.68, 0.54];
    for (const G of groups) {
      const pal = G.p,
        n = pal.length,
        own = new Uint8Array(w * h),
        put = [];
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          let W = 0,
            nx = 0,
            ny = 0,
            nz = 0,
            top = -1;
          const jig = G.rough ? (hash(x >> 1, (y >> 1) + n * 31) - 0.5) * G.rough : 0;
          for (const [cx, cy, rx, ry] of G.e || []) {
            const u = (x + 0.5 - cx) / rx,
              v = (y + 0.5 - cy) / ry,
              q = u * u + v * v + jig;
            if (q >= 1) continue;
            const z = Math.sqrt(1 - Math.max(0, q)),
              r = Math.min(rx, ry),
              k = Math.exp(z * r * 0.22);
            W += k;
            nx += u * k;
            ny += v * k;
            nz += z * k;
            top = Math.max(top, z * r);
          }
          for (const [x0, y0, x1, y1, r0, r1 = r0] of G.l || []) {
            const dx = x1 - x0,
              dy = y1 - y0,
              t = clamp(((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / (dx * dx + dy * dy + 0.001), 0, 1),
              r = r0 + (r1 - r0) * t,
              u = (x + 0.5 - x0 - dx * t) / r,
              v = (y + 0.5 - y0 - dy * t) / r,
              q = u * u + v * v + jig;
            if (q >= 1) continue;
            const z = Math.sqrt(1 - Math.max(0, q)),
              k = Math.exp(z * r * 0.22);
            W += k;
            nx += u * k;
            ny += v * k;
            nz += z * k;
            top = Math.max(top, z * r);
          }
          if (!W) continue;
          const m = Math.hypot(nx, ny, nz) || 1,
            lit = (nx * L[0] + ny * L[1] + nz * L[2]) / m,
            d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * (G.dith ?? 0.75),
            t = G.tex ? G.tex(x, y) : 0;
          own[y * w + x] = 1;
          put.push([y * w + x, pal[clamp(Math.floor((lit * 0.56 + 0.46 + (G.up || 0)) * n + d + t), 0, n - 1)]]);
        }
      for (const [k, c] of put) px[k] = c;
      if (G.line)
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            if (own[y * w + x]) continue;
            if ((x && own[y * w + x - 1]) || (x < w - 1 && own[y * w + x + 1]) || (y && own[(y - 1) * w + x]) || (y < h - 1 && own[(y + 1) * w + x]))
              px[y * w + x] = G.line;
          }
      if (G.dots)
        for (const [x, y, c, a = 1, b = 1] of G.dots)
          for (let j = 0; j < b; j++)
            for (let i = 0; i < a; i++) if (x + i >= 0 && x + i < w && y + j >= 0 && y + j < h) px[((y + j) | 0) * w + ((x + i) | 0)] = c;
    }
    const [c, g] = can(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const q = px[y * w + x];
        if (q) {
          g.fillStyle = q;
          g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
        }
      }
    return c;
  }

  // wool, in curls: little rounded clumps, each lit on its top left
  const curls =
    (k = 6, a = 1.3, seed = 0) =>
    (x, y) => {
      let b = 9,
        bx = 0,
        by = 0;
      const i = Math.floor(x / k),
        j = Math.floor(y / k);
      for (let v = -1; v <= 1; v++)
        for (let u = -1; u <= 1; u++) {
          const cx = (i + u + 0.2 + hash(i + u + seed, j + v) * 0.6) * k,
            cy = (j + v + 0.2 + hash(i + u, j + v + 77 + seed) * 0.6) * k,
            d = Math.hypot(x - cx, y - cy) / k;
          if (d < b) {
            b = d;
            bx = x - cx;
            by = y - cy;
          }
        }
      return ((-(bx + by * 1.3) / k) * 1.1 - b * 0.8 + 0.3) * a;
    };

  const hair =
      (a = 0.5) =>
      (x, y) =>
        (hash(x >> 2, y) - 0.5) * a,
    dust = (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 1.8;

  Object.assign(art, { hash, can, OUT, pic, ramp, sculpt, curls, hair, dust });
};
