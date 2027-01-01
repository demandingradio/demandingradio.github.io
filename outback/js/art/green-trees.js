// Outback: trees for country with water in it: river gums, mallee, poplars, willows, palms, the street’s planes and jacarandas, orange trees, vines, reeds, roses.
P.parts.artCountry.greenTrees = (art) => {
  const { A } = art,
    { can, box, pic, OUT } = A,
    { hash } = P;

  // a clump of leaf, lit from the top left: five greens, ragged at the edge
  const leaf = (g, rnd, cx, cy, rx, ry, pal, holes = 0.12) => {
      for (let y = -ry - 1; y <= ry + 1; y++)
        for (let x = -rx - 1; x <= rx + 1; x++) {
          const d = Math.hypot(x / rx, y / ry) + (rnd() - 0.5) * 0.3;
          if (d > 1 || (d > 0.7 && rnd() < holes)) continue;
          const l = (-x / rx) * 0.45 - (y / ry) * 0.9 + (rnd() - 0.5) * 0.55;
          box(g, (cx + x) | 0, (cy + y) | 0, 1, 1, pal[l > 0.85 ? 4 : l > 0.42 ? 3 : l > -0.05 ? 2 : l > -0.6 ? 1 : 0]);
        }
    },
    // a limb from here to there, lit down its left side
    limb = (g, x0, y0, x1, y1, w, c, end = 0.45) => {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) * 2;
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          q = Math.max(1, Math.round(w * (1 - t * (1 - end)))),
          x = x0 + (x1 - x0) * t + Math.sin(t * 4 + x0) * w * 0.16,
          y = y0 + (y1 - y0) * t;
        for (let k = 0; k < q; k++) box(g, Math.round(x + k - q / 2), Math.round(y), 1, 1, c[k < q * 0.28 ? 2 : k < q * 0.66 ? 1 : 0]);
      }
    },
    several = (n, f) => () => Array.from({ length: n }, (_, i) => f(P.dice(i * 977 + 13), i));

  const RIVER = ['#2f452e', '#466139', '#617e45', '#86a057', '#b0c075'],
    PALE = ['#8f7466', '#cdb9a2', '#f1e6d2'],
    ROUND = ['#2f4f2c', '#477038', '#649146', '#8bb45a', '#b9d67c'],
    DARK = ['#22392e', '#32523a', '#477048', '#62905a', '#86b070'],
    WILL = ['#4b6a34', '#67883f', '#86a84c', '#a9c462', '#cfdf86'],
    MALLEE = ['#454f34', '#5f6c42', '#7d8a50', '#a0a963', '#c4c683'],
    MAUVE = ['#5a4583', '#7a5fa8', '#9a7cc8', '#bb9fe0', '#dcc8f2'],
    GOLD = ['#8a5a24', '#b07a2c', '#d09c3c', '#e8bf5a', '#f7de8a'],
    BROWN = ['#4a3328', '#745343', '#a07a60'];

  const trees = P.whenAsked({
    // the big ones along the river: a thick pale trunk, and limbs you could sit on
    river: several(4, (rnd, i) => {
      const [c, g] = can(132, 140),
        L = [
          [-40, 62],
          [36, 54],
          [-16, 40],
          [18, 34],
          [48, 76],
          [-50, 84],
        ].map(([a, b]) => [66 + a * 0.88 + rnd() * 8 - 4, b + rnd() * 12 - 6]);
      limb(g, 66, 139, 62 + i * 3, 74, 15, PALE, 0.7);
      for (const [a, b] of L) limb(g, 64 + i, 92 - rnd() * 14, a, b, 7, PALE, 0.35);
      for (let k = 0; k < 26; k++) box(g, (60 + rnd() * 13) | 0, (82 + rnd() * 54) | 0, 2 + rnd() * 3, 1 + rnd() * 3, k % 3 ? '#b39a86' : '#e9b98a');
      for (const [a, b] of L) leaf(g, rnd, a | 0, b | 0, 17 + ((rnd() * 5) | 0), 12 + ((rnd() * 4) | 0), RIVER, 0.3);
      for (const [a, b, r] of [
        [40, 34, 20],
        [66, 22, 22],
        [92, 34, 19],
        [64, 46, 20],
      ])
        leaf(g, rnd, a + rnd() * 6, b + rnd() * 5, r, (r * 0.66) | 0, RIVER, 0.26);
      return c;
    }),
    mallee: several(4, (rnd) => {
      const [c, g] = can(70, 60),
        T = [-22, -11, 0, 11, 22].map((a) => [35 + a + rnd() * 6 - 3, 22 + Math.abs(a) * 0.3 + rnd() * 7]);
      for (const [a, b] of T) limb(g, 35 + (a - 35) * 0.16, 59, a, b, 3, ['#7a5a48', '#b48f74', '#dcc0a0'], 0.5);
      for (const [a, b] of T) leaf(g, rnd, a | 0, (b - 4) | 0, 11, 7, MALLEE, 0.3);
      return c;
    }),
    poplar: several(3, (rnd, i) => {
      const [c, g] = can(30, 104);
      limb(g, 15, 103, 15, 60, 4, BROWN, 0.6);
      for (let k = 0; k < 11; k++) leaf(g, rnd, 15 + rnd() * 3 - 1.5, 90 - k * 8, 4 + Math.sin(((k + 1.6) / 12) * 3.1) * 8, 8, i === 2 ? GOLD : ROUND, 0.18);
      return c;
    }),
    plane: several(4, (rnd) => {
      const [c, g] = can(82, 88);
      limb(g, 41, 87, 41, 48, 7, ['#7a6a5a', '#b3a288', '#dccfb4'], 0.7);
      for (let k = 0; k < 9; k++) box(g, (38 + rnd() * 5) | 0, (56 + rnd() * 28) | 0, 2, 2, '#8f806c');
      for (const [a, b, r] of [
        [24, 42, 17],
        [58, 42, 17],
        [41, 50, 18],
        [30, 27, 17],
        [53, 26, 17],
        [41, 17, 15],
        [41, 34, 18],
      ])
        leaf(g, rnd, a + rnd() * 5 - 2, b + rnd() * 4 - 2, r, (r * 0.72) | 0, ROUND, 0.12);
      return c;
    }),
    jacaranda: several(2, (rnd) => {
      const [c, g] = can(92, 84);
      for (const [a, b] of [
        [20, 40],
        [70, 38],
        [45, 28],
      ])
        limb(g, 46, 83, a, b, 6, BROWN, 0.4);
      for (const [a, b, r] of [
        [20, 38, 17],
        [72, 36, 17],
        [34, 24, 17],
        [58, 22, 17],
        [46, 40, 18],
        [46, 15, 13],
      ])
        leaf(g, rnd, a + rnd() * 4, b + rnd() * 4, r, (r * 0.62) | 0, MAUVE, 0.2);
      return c;
    }),
    willow: several(2, (rnd, i) => {
      const [c, g] = can(104, 92);
      limb(g, 52, 91, 50 + i * 4, 34, 8, BROWN, 0.6);
      for (const [a, b, r] of [
        [30, 28, 18],
        [72, 27, 18],
        [51, 18, 20],
      ])
        leaf(g, rnd, a, b, r, (r * 0.7) | 0, WILL, 0.1);
      for (let k = 0; k < 60; k++) {
        const x = 8 + ((k * 1.5) | 0),
          y0 = 24 + Math.abs(x - 52) * 0.34 + rnd() * 8,
          n = 26 + rnd() * 24 - Math.abs(x - 52) * 0.12;
        for (let t = 0; t < n; t++)
          if (rnd() > 0.1)
            box(g, (x + Math.sin(t / 9 + k) * 1.4) | 0, (y0 + t) | 0, 1, 1, WILL[Math.max(0, Math.min(4, (3.6 - (t / n) * 2.6 + (k % 3) - 1) | 0))]);
      }
      return c;
    }),
    palm: several(2, (rnd, i) => {
      const [c, g] = can(76, 100);
      for (let y = 32; y < 99; y++) {
        const w = 7 + (y > 90 ? 2 : 0);
        box(g, 38 - w / 2, y, w, 1, y % 5 < 1 ? '#5d4336' : '#8a6a52');
        box(g, 38 - w / 2, y, 2, 1, '#b38f6e');
      }
      leaf(g, rnd, 38, 33, 7, 5, GOLD, 0);
      for (let q = 0; q < 17; q++) {
        const a = -Math.PI * (0.02 + 0.96 * (q / 16)) + (q % 2 ? 0.05 : -0.05),
          n = 30 + (q % 3) * 3;
        for (let r = 2; r < n; r++) {
          const x = 38 + Math.cos(a) * r,
            y = 29 + Math.sin(a) * r * 0.95 + (r * r) / (52 - Math.abs(Math.cos(a)) * 18 + i * 4),
            s = 1 + Math.sin((r / n) * 3) * 4;
          box(g, x | 0, y | 0, 1, s | 0, DARK[q % 2 ? 2 : 3]);
          if (r % 2) box(g, x | 0, y | 0, 1, 1, DARK[4]);
          if (r % 3 === 0) box(g, x | 0, (y + s) | 0, 1, 2, DARK[1]);
        }
      }
      return c;
    }),
    // tall and dark, in tiers: somebody planted them a long time ago
    pine: several(2, (rnd) => {
      const [c, g] = can(64, 150);
      limb(g, 32, 149, 32, 8, 6, BROWN, 0.2);
      for (let k = 0; k < 12; k++) {
        const y = 134 - k * 11,
          w = 30 - k * 2.2;
        for (let x = -w; x <= w; x++) {
          const h = 4 + (1 - Math.abs(x) / w) * 3 + rnd() * 2;
          for (let t = 0; t < h; t++) box(g, (32 + x) | 0, (y + Math.abs(x) * 0.12 - t) | 0, 1, 1, DARK[Math.min(4, (t / h) * 3.4 + (x < 0 ? 1 : 0)) | 0]);
        }
      }
      return c;
    }),
    orange: several(3, (rnd) => {
      const [c, g] = can(36, 38);
      limb(g, 18, 37, 18, 24, 4, BROWN, 0.8);
      leaf(g, rnd, 18, 17, 15, 14, DARK, 0.06);
      for (let k = 0; k < 11; k++) {
        const x = (7 + rnd() * 21) | 0,
          y = (7 + rnd() * 20) | 0;
        box(g, x, y, 3, 3, '#e07f24');
        box(g, x, y, 2, 1, '#ffc05a');
      }
      return c;
    }),
    shrub: several(4, (rnd, i) => {
      const [c, g] = can(28, 20);
      leaf(g, rnd, 14, 11, 12, 8, ROUND, 0.1);
      for (let k = 0; k < 12; k++) box(g, (4 + rnd() * 20) | 0, (4 + rnd() * 11) | 0, 2, 2, ['#f3a6b2', '#fff3e0', '#e2685a', '#f0cf4a'][i]);
      return c;
    }),
    reeds: several(3, (rnd) =>
      pic(34, 26, (g) => {
        for (let k = 0; k < 34; k++) {
          const x = 2 + rnd() * 29,
            n = 10 + rnd() * 13,
            l = (rnd() - 0.5) * 5;
          for (let t = 0; t < n; t++)
            box(g, (x + (t / n) ** 2 * l) | 0, (25 - t) | 0, 1, 1, ['#4c6632', '#6c8a3e', '#93ac50', '#c0c872'][(rnd() * 1.4 + (t / n) * 2.4) | 0]);
          if (k % 5 === 0) box(g, (x + l) | 0, (25 - n) | 0, 2, 5, '#7a4a2c');
        }
      }),
    ),
    vine: several(2, (rnd) =>
      pic(46, 24, (g) => {
        for (const x of [1, 42]) {
          box(g, x, 4, 3, 20, OUT);
          box(g, x + 1, 5, 1, 18, '#b08a68');
        }
        box(g, 2, 7, 42, 1, '#8f8780');
        for (const x of [13, 24, 34]) box(g, x, 12, 2, 12, '#5d4238');
        leaf(g, rnd, 23, 9, 21, 7, ROUND, 0.25);
        for (let k = 0; k < 6; k++) {
          const x = (6 + rnd() * 32) | 0;
          box(g, x, 12, 3, 4, '#5a3560');
          box(g, x, 12, 1, 2, '#9a6aa0');
        }
      }),
    ),
    roses: several(3, (rnd, i) =>
      pic(60, 18, (g) => {
        for (let x = 1; x < 59; x++) {
          const h = 7 + hash(x >> 2, i) * 6;
          for (let t = 0; t < h; t++) box(g, x, (15 - t) | 0, 1, 1, ROUND[Math.max(0, Math.min(3, ((t / h) * 3 + rnd() * 1.2) | 0))]);
        }
        for (let k = 0; k < 15; k++) {
          const x = (2 + rnd() * 54) | 0,
            y = (4 + rnd() * 7) | 0,
            q = [
              ['#c9302f', '#f0776a'],
              ['#f3a6b2', '#fff0ee'],
              ['#f0cf4a', '#fff3c0'],
            ][(i + k) % 3];
          box(g, x, y, 3, 3, q[0]);
          box(g, x, y, 2, 1, q[1]);
        }
        box(g, 0, 15, 60, 3, OUT);
        box(g, 1, 15, 58, 2, '#d9c6a8');
      }),
    ),
  });

  // vines, reeds and the rose bed are low and mixed, and stay as they are
  const flat = /vine|reeds|roses/;
  A.trees = P.whenAsked(Object.fromEntries(Object.keys(trees).map((k) => [k, () => (flat.test(k) ? trees[k] : trees[k].map((im) => A.sunSide(im)))])));

  Object.assign(art, { can, box, pic, OUT, hash, leaf, limb, several, RIVER, PALE, ROUND, DARK, WILL, MALLEE, GOLD, BROWN });
};
