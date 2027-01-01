// Outback: mulga, gums, saltbush, logs: small clumps of leaf, lit from the top left.
P.parts.art.bushes = (art) => {
  const { can, draw, R, rnd } = art;

  // ---------- the country: bushes and trees made of small clumps of leaf, lit from the top left ----------
  const shade = (g, x, y, c) => {
    g.fillStyle = c;
    g.fillRect(x | 0, y | 0, 1, 1);
  };

  function clump(g, cx, cy, rx, ry, pal, holes = 0.1) {
    for (let y = -ry - 1; y <= ry + 1; y++)
      for (let x = -rx - 1; x <= rx + 1; x++) {
        const d = Math.hypot(x / rx, y / ry) + (rnd() - 0.5) * 0.34;
        if (d > 1 || (d > 0.66 && rnd() < holes)) continue;
        const l = (-x / rx) * 0.42 - (y / ry) * 0.85 + (rnd() - 0.5) * 0.62;
        shade(g, cx + x, cy + y, pal[l > 0.52 ? 3 : l > 0.05 ? 2 : l > -0.5 ? 1 : 0]);
      }
  }

  const MUL = ['#3d4638', '#56634a', '#748059', '#97a06f'],
    GUM = ['#3f5243', '#5b7355', '#7f9566', '#a9b67e'],
    SALT = ['#5f7375', '#84989a', '#a9bab4', '#cbd6c9'],
    BARK = ['#3b2a28', '#5d4238', '#83604c'];

  const limb = (g, x0, y0, x1, y1, w, c = BARK) => {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        q = Math.max(1, Math.round(w * (1 - t * 0.55))),
        x = x0 + (x1 - x0) * t + Math.sin(t * 5 + x0) * 0.8,
        y = y0 + (y1 - y0) * t;
      for (let k = 0; k < q; k++) shade(g, x + k - q / 2, y, c[k === 0 && q > 1 ? 2 : k === q - 1 ? 0 : 1]);
    }
  };

  const mulga = Array.from({ length: 5 }, (_, i) => {
    const w = 72,
      h = 58,
      [c, g] = can(w, h),
      tips = [
        [-17, -30],
        [-6, -37],
        [8, -39],
        [18, -30],
        [1, -29],
      ].map(([a, b]) => [a + rnd() * 6 - 3, b + rnd() * 7 - 2]);
    for (const [a, b] of tips) limb(g, 36 + a * 0.1, 56, 36 + a, 56 + b, 3);
    for (const [a, b] of tips.sort((p, q) => p[1] - q[1])) clump(g, (36 + a) | 0, (54 + b) | 0, 8 + ((rnd() * 4) | 0), 6 + ((rnd() * 3) | 0), MUL, 0.22);
    return c;
  });

  const gum = Array.from({ length: 3 }, () => {
    const w = 76,
      h = 88,
      [c, g] = can(w, h),
      PB = ['#8a6f62', '#c9b39c', '#efe0c8'];
    limb(g, 38, 86, 36, 44, 7, PB);
    for (const [a, b] of [
      [-19, 30],
      [17, 27],
      [-4, 20],
      [24, 40],
    ])
      limb(g, 37, 54, 38 + a, b, 4, PB);
    for (const [a, b, r] of [
      [-3, 15, 15],
      [-20, 26, 14],
      [18, 24, 15],
      [1, 33, 15],
      [27, 38, 9],
      [-29, 38, 8],
    ])
      clump(g, 38 + a, b, r, (r * 0.68) | 0, GUM, 0.3);
    return c;
  });

  const salt = Array.from({ length: 6 }, (_, i) => {
    const w = 24,
      h = 17,
      [c, g] = can(w, h),
      r = 6 + (i % 3) * 2;
    clump(g, 12, (16 - r * 0.55) | 0, r, (r * 0.62) | 0, SALT, 0.35);
    clump(g, (12 - r * 0.4) | 0, (15 - r * 0.5) | 0, (r * 0.5) | 0, (r * 0.42) | 0, SALT, 0.3);
    for (let k = 0; k < 4; k++) shade(g, 10 + k, 16, BARK[1]);
    return c;
  });

  const log = draw(
    R(`
    ......................oo....
    ....................ooJJo...
    ..oooooooooooooooooohJJJo...
    .oJJHHHHJJJHHHHHJJJHHhoo....
    oJbJHHHHHHHHHhHHHHHHHo......
    oJbJhhhHHHhhhhhHHhhhho......
    .oohhhhhhhhhhhhhhhhoo.......
    ...ooooooooooooooooo........`),
    { o: '#4b3730', J: '#c9b7a1', H: '#a28d7c', h: '#7a6559', b: '#4b3730' },
  );

  Object.assign(art, { shade, mulga, gum, salt, log });
};
