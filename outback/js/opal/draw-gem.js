// Outback: the good stones, drawn big with the colour moving in them.
P.parts.opalDraw.gem = (picture) => {
  const { box, F, fire, GREY, hash, lump, OUT, R, wetC } = picture;

  const gem = {
    rock: (g, x, y, t, v) => {
      const C = wetC[v % 5];
      lump(g, x, y, 6, 5, v, (i, j) => (j < -2 && i < 1 ? '#c9b8a8' : hash(i, j + v) > 0.75 ? C[1] : j > 2 ? C[1] : C[0]));
    },
    potch: (g, x, y, t, v) => {
      const C = GREY[v % 4];
      lump(g, x, y, 6, 5, v, (i, j, w) =>
        Math.abs(i) > w - 2
          ? '#7a5a48'
          : v % 4 === 1 && Math.abs(j - R(Math.sin(i * 0.6 + v))) < 1
            ? fire(i, j, t, v)
            : ((i + j * 2 + t * 6) | 0) % 11 === 0
              ? '#ffffff'
              : hash(i >> 1, (j >> 1) + v) > 0.6
                ? C[0]
                : j > 1
                  ? C[2]
                  : C[1],
      );
    },
    chip: (g, x, y, t, v) =>
      lump(g, x, y, 7, 6, v, (i, j, w) => (i < -w + 3 || j > 3 ? '#8f6a52' : (i + 3) ** 2 + (j + 3) ** 2 < 2 ? '#ffffff' : fire(i, j, t, v))),
    seam: (g, x, y, t, v) =>
      lump(g, x, y, 14, 10, v, (i, j) => {
        const q = j - R(Math.sin(i * 0.28 + v) * 2.2);
        return Math.abs(q) < 4
          ? q === -3
            ? '#eafff4'
            : fire(i, j, t, v)
          : Math.abs(q) < 5
            ? '#4a3a40'
            : hash(i >> 1, j + v) > 0.6
              ? '#a87f62'
              : j < 0
                ? '#c09a78'
                : '#8a6048';
      }),
    shell: (g, x, y, t, v) => {
      for (let j = -11; j <= 9; j++) {
        const w = j < 6 ? R(Math.sqrt(Math.max(0, 1 - ((j + 1) / 11.5) ** 2)) * 14) : [6, 5, 5, 4][j - 6];
        if (!w) continue;
        box(g, x - w - 1, y + j, w * 2 + 2, 1, OUT);
        if (j === -11 || j === 9) continue;
        for (let i = -w; i < w; i++) {
          const an = Math.atan2(i, 10 - j) * 9,
            rib = Math.abs(an - Math.round(an)) > 0.36;
          box(g, x + i, y + j, 1, 1, rib ? '#2c5a80' : (Math.hypot(i, 10 - j) | 0) % 6 === 0 ? '#eafff4' : fire(R(an * 2), R(Math.hypot(i, 10 - j) / 2), t, v));
        }
      }
    },
    pine: (g, x, y, t, v) => {
      const S1 = Array.from({ length: 17 }, (_, i) => {
        const a = (i / 17) * 6.283 + 0.2,
          r = 12 + hash(i, 5) * 7;
        return [a, r, 1];
      }).concat(Array.from({ length: 9 }, (_, i) => [(i / 9) * 6.283, 8 + hash(i, 6) * 4, 0]));
      for (const [a, r, back] of S1)
        for (let k = 0; k <= r; k++) {
          const w = Math.max(1, R((1 - k / r) * 6)),
            X = R(x + Math.cos(a) * k),
            Y = R(y + Math.sin(a) * k * 0.95);
          if (back) box(g, X - (w >> 1) - 1, Y - (w >> 1) - 1, w + 2, w + 2, OUT);
        }
      for (const [a, r] of S1)
        for (let k = 0; k <= r; k++) {
          const w = Math.max(1, R((1 - k / r) * 6)),
            X = R(x + Math.cos(a) * k),
            Y = R(y + Math.sin(a) * k * 0.95);
          box(g, X - (w >> 1), Y - (w >> 1), w, w, fire(R(a * 3), k >> 1, t, v));
          if (w > 2) box(g, X - (w >> 1), Y - (w >> 1), 1, w, 'rgba(255,255,255,.55)');
        }
    },
  };

  F.gem = gem;

  Object.assign(picture, { gem });
};
