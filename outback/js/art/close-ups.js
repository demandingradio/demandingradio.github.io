// Outback: an animal side on, filling the panel, and what’s to come off it. Only the opal is still used by the game.
P.parts.artClose.closeUps = (art) => {
  const { A, can, curls, dust, hair, hash, ramp, sculpt } = art;

  // where a kangaroo is in its hop: a moment on the ground, up, right out, and down again

  // ---------- the close-ups: an animal side on, and what's to come off it ----------
  const BW = 156,
    BH = 118,
    eyeDots = (x, y, k = 3) => [
      [x, y, '#1c1012', k, k + 1],
      [x, y, '#fff6e6', 1, 2],
      [x - 1, y - 2, '#5b3a30', k + 2, 1],
    ],
    big = {};

  const shapes = {
    sheep: (v) => {
      const dark = v === 3,
        SK = dark ? ['#5b484a', '#7c696a', '#9a8886', '#b3a3a0'] : ['#c98f80', '#e6b9a6', '#f6d9ca', '#fff0e6'],
        F = dark ? ['#2a1c20', '#48343a', '#66525a', '#806b72'] : ['#a87a64', '#d2a78f', '#ecccb4', '#fae5d3'],
        W = dark
          ? ['#241a1e', '#3a2c30', '#524146', '#6b585c', '#85716f']
          : [
              ['#9c7350', '#c4a078', '#dcc29a', '#eedcbb', '#fbf0d8'],
              ['#94704f', '#b99872', '#d1b78f', '#e4d0ac', '#f3e6cb'],
              ['#a57a54', '#cda67c', '#e5caa2', '#f5e2c0', '#fff5e0'],
            ][v % 3],
        LN = dark ? '#1a1014' : '#6a4232',
        LG = [
          [46, 78, 45, 106],
          [58, 80, 60, 107],
          [94, 80, 92, 107],
          [106, 78, 108, 106],
        ];
      const base = [
        { p: F, l: LG.map(([a, b, c, d], i) => [a, b, c, d, 6 - (i % 2), 3.4]), line: LN, dots: LG.map(([, , c, d]) => [c - 4, d, '#3a2622', 8, 4]) },
        {
          p: SK,
          e: [
            [60, 61, 31, 22],
            [90, 61, 28, 21],
            [75, 63, 40, 21],
          ],
          line: LN,
          tex: (x, y) => (y % 5 === 0 ? -0.7 : 0) + (hash(x >> 2, y) - 0.5) * 0.4,
          dith: 0.5,
        },
        { p: SK, l: [[104, 52, 118, 38, 12, 8]], tex: (x, y) => ((x + y) % 6 === 0 ? -0.7 : 0) },
        { p: F, l: [[112, 30, 101, 35, 4, 2.4]], line: LN },
        {
          p: F,
          e: [
            [122, 32, 11, 10.5],
            [131, 39, 9.4, 7.6],
          ],
          line: LN,
          dots: [...eyeDots(122, 28), [137, 36, '#7c4d44', 3, 2], [131, 44, '#8f6152', 7, 1]],
        },
      ];
      const over = [
        {
          p: W,
          e: [
            [38, 50, 21, 22],
            [54, 36, 23, 19],
            [76, 32, 24, 18],
            [97, 38, 20, 19],
            [108, 52, 15, 18],
            [48, 68, 24, 19],
            [74, 72, 28, 18],
            [98, 68, 20, 18],
            [74, 52, 40, 28],
          ],
          line: LN,
          tex: curls(8, 1.25, v),
          rough: 0.1,
        },
        { p: W, e: [[116, 24, 10, 7]], tex: curls(6, 1, v), line: LN },
      ];
      return { base, over };
    },
    cow: (v) => {
      const B = ramp(['#b2583a', '#8f4a33', '#4c4041'][v % 3], 5),
        F = ['#b99a82', '#dcc3aa', '#f2dfca', '#fff4e4'],
        LN = '#3a1f1a',
        LG = [
          [36, 76, 35, 107],
          [50, 80, 52, 108],
          [98, 80, 96, 108],
          [110, 76, 112, 107],
        ],
        body = [
          [52, 52, 32, 25],
          [84, 53, 34, 25],
          [68, 58, 42, 25],
          [106, 48, 16, 22],
        ];
      return {
        base: [
          {
            p: B,
            l: [
              [24, 40, 16, 60, 3, 2.4],
              [16, 60, 17, 76, 2, 3.4],
            ],
            line: LN,
          },
          {
            p: B,
            l: LG.map(([a, b, c, d], i) => [a, b, c, d, 9 - (i % 2) * 2, 4.6]),
            line: LN,
            dots: LG.map(([, , c, d]) => [c - 5, d + 1, '#2a1a18', 11, 5]),
          },
          { p: B, e: body, line: LN, tex: hair(0.6) },
          { p: F, e: [[66, 78, 26, 6]], tex: hair(0.5) },
          { p: B, l: [[108, 42, 122, 34, 16, 11]], tex: hair(0.6) },
          { p: ['#cbb48f', '#efe0c0'], l: [[122, 18, 126, 9, 2.4, 1.2]], line: LN },
          { p: B, l: [[113, 22, 101, 25, 4.4, 2.4]], line: LN },
          {
            p: F,
            e: [
              [125, 30, 13, 13],
              [134, 41, 11, 10],
            ],
            line: LN,
            tex: hair(0.5),
            dots: eyeDots(126, 26, 4),
          },
          {
            p: ['#a86a60', '#cf9488', '#eab9ab'],
            e: [[140, 47, 8.4, 6]],
            line: LN,
            dots: [
              [141, 44, '#6b3a36', 3, 2],
              [135, 50, '#8f554c', 9, 1],
            ],
          },
        ],
        over: [
          { p: ['#8f5a3a', '#b3774e', '#cf9263', '#e2ad7c'], e: body, tex: dust, dith: 1.6 },
          { p: ['#8f5a3a', '#b3774e', '#cf9263', '#e2ad7c'], l: [[106, 44, 118, 36, 14, 9]], tex: dust, dith: 1.6 },
        ],
      };
    },
    camel: () => {
      const C = ramp('#c9985f', 5),
        LN = '#4d2f20',
        DK = ['#6b4a30', '#8a6340', '#a97f54'],
        LG = [
          [44, 74, 42, 110],
          [56, 78, 58, 111],
          [94, 78, 92, 111],
          [104, 74, 107, 110],
        ],
        body = [
          [56, 60, 28, 20],
          [86, 60, 28, 20],
          [70, 62, 38, 20],
          [68, 40, 21, 22],
        ];
      return {
        base: [
          { p: C, l: [[30, 50, 24, 74, 2, 1.6]], line: LN, dots: [[22, 74, DK[0], 4, 6]] },
          { p: C, l: LG.map(([a, b, c, d], i) => [a, b, c, d, 7 - (i % 2), 3.6]), line: LN, dots: LG.map(([, , c, d]) => [c - 5, d + 1, DK[0], 11, 3]) },
          {
            p: C,
            e: body,
            l: [
              [104, 58, 122, 58, 12, 8],
              [122, 58, 126, 24, 8, 6],
            ],
            line: LN,
            tex: hair(0.8),
          },
          { p: DK, e: [[68, 22, 12, 6]], tex: hair(1.4), rough: 0.3 },
          { p: C, l: [[122, 14, 119, 8, 2.4, 1.4]], line: LN },
          {
            p: C,
            e: [
              [128, 18, 9, 7.6],
              [138, 23, 9, 6],
            ],
            line: LN,
            tex: hair(0.5),
            dots: [...eyeDots(128, 14), [143, 20, '#5b3a2a', 3, 1], [134, 27, '#7a5236', 11, 1]],
          },
          {
            p: ['#8f2f24', '#b4452f', '#d9694c'],
            l: [
              [122, 26, 132, 28, 1.4],
              [132, 28, 134, 14, 1.4],
            ],
          },
        ],
        over: [
          { p: ['#8f6a48', '#ab8258', '#c69c6e', '#d9b588'], e: body, tex: dust, dith: 1.7 },
          { p: ['#8f6a48', '#ab8258', '#c69c6e', '#d9b588'], l: [[104, 56, 116, 57, 10, 7]], tex: dust, dith: 1.7 },
        ],
      };
    },
    emu: () => {
      const E = ['#3c2e2a', '#54423a', '#6f5a4c', '#8c7462', '#a78d78'],
        N = ['#4d5c66', '#687b86', '#8b9ea8', '#a9bac1'],
        LN = '#241815',
        fe = (x, y) => ((x * 2 + y * 3) % 11 < 3 ? -0.9 : (x * 2 + y * 3) % 11 < 5 ? 0.7 : 0) + (hash(x, y >> 2) - 0.5) * 0.8,
        body = [
          [56, 54, 34, 25],
          [84, 54, 24, 21],
          [36, 62, 18, 17],
        ];
      return {
        base: [
          {
            p: ['#5c4a3e', '#7d6756', '#9c8571'],
            l: [
              [62, 76, 58, 92, 5, 3],
              [58, 92, 63, 112, 2.6, 2.2],
              [63, 113, 74, 114, 2.2, 1.4],
              [78, 74, 82, 92, 5, 3],
              [82, 92, 80, 112, 2.6, 2.2],
              [80, 113, 92, 114, 2.2, 1.4],
            ],
            line: LN,
          },
          { p: E, e: body, line: LN, tex: fe, rough: 0.12 },
          { p: N, l: [[98, 46, 112, 14, 6, 4.4]], line: LN, tex: hair(1.2) },
          {
            p: ['#2a2024', '#40343a', '#5b4d54'],
            e: [[116, 11, 9, 7]],
            line: LN,
            tex: hair(1.4),
            rough: 0.25,
            dots: [
              [117, 8, '#1a0f10', 4, 4],
              [118, 9, '#f0a83c', 2, 2],
            ],
          },
          { p: ['#5b4a45', '#7d6a60'], l: [[123, 12, 132, 14, 2.6, 1.2]], line: LN },
        ],
        over: [
          {
            p: ['#5f4c42', '#83695a', '#a88b76', '#c9ad95'],
            e: body.map(([a, b, c, d]) => [a - 2, b, c + 3, d + 3]),
            tex: (x, y) => ((x + y * 2 + ((hash(x >> 3, y >> 3) * 6) | 0)) % 7 < 2 ? 1.2 : -0.3) + (hash(x, y) - 0.5) * 1.6,
            rough: 0.32,
          },
        ],
      };
    },
    nest: (v) => {
      const eg = [
          [52, 76],
          [82, 70],
          [108, 78],
        ].slice(0, 2 + (v % 2)),
        LN = '#4a2c1c';
      return {
        base: [
          { p: ['#7a4a30', '#94603c', '#b07a4c', '#c9965f'], e: [[78, 84, 62, 26]], line: LN, tex: (x, y) => ((x * 3 + y * 7) % 13 < 4 ? 0.9 : -0.3) },
          { p: ['#3a2320', '#54342a', '#6b4433'], e: [[78, 80, 50, 18]] },
          ...eg.map(([x, y], i) => ({
            p: ['#0f2f33', '#1c4a4c', '#2f6b68', '#4f8f86', '#8cc4b4'],
            e: [[x, y - 6, 15, 19 - i]],
            line: '#0b2024',
            tex: (a, b) => (hash(a, b) > 0.86 ? 0.9 : hash(a, b) < 0.1 ? -0.8 : 0),
          })),
        ],
        over: [
          {
            p: ['#a5763f', '#c99a52', '#e6c078', '#f7dfa0'],
            e: [
              [78, 74, 52, 27],
              [50, 66, 22, 18],
              [104, 66, 24, 19],
            ],
            tex: (x, y) => ((x * 2 + y * 5 + ((hash(x >> 3, y >> 2) * 9) | 0)) % 9 < 3 ? 1.3 : -0.5),
            rough: 0.3,
            dith: 1,
          },
        ],
      };
    },
    opal: (v) => {
      const COL = [
          ['#0f2a5c', '#1c5ca0', '#28a0a8', '#5fd08c', '#f4e27a', '#f08a4c', '#e2566e'],
          ['#3a1658', '#7a2f8a', '#d0487a', '#f08a4c', '#f7d66a', '#6fd0a0', '#3a9ac0'],
          ['#dfe8f0', '#b8d8ee', '#f7c6dc', '#c8f0d0', '#fdf0b8', '#ffd8b8', '#ffffff'],
        ][v % 3],
        LN = '#2a1a24',
        fire = (x, y) => {
          const a = Math.sin(x * 0.13 + v) + Math.sin(y * 0.17 + x * 0.05) + Math.sin((x - y) * 0.09 + v * 2) + hash(x >> 2, y >> 2) * 1.6;
          return a * 1.1;
        };
      return {
        base: [
          { p: ['#6b5a50', '#8f7a6a', '#b39b86', '#d0b89f'], e: [[78, 66, 56, 38]], line: LN, tex: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 1.2, rough: 0.08 },
          { p: COL, e: [[78, 64, 45, 29]], line: LN, tex: fire, dith: 1.2 },
        ],
        over: [{ p: ['#6b5a50', '#8f7a6a', '#b39b86', '#d0b89f'], e: [[78, 64, 47, 31]], tex: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 1.7, dith: 1.2 }],
      };
    },
  };

  A.big = (what, v = 0) => {
    const key = what + v,
      m =
        big[key] ||
        (big[key] = (() => {
          const s = shapes[what](v),
            base = sculpt(BW, BH, s.base),
            over = sculpt(BW, BH, s.over),
            d = over.getContext('2d').getImageData(0, 0, BW, BH).data,
            mask = new Uint8Array(BW * BH);
          let n = 0;
          for (let i = 0; i < mask.length; i++)
            if (d[i * 4 + 3]) {
              mask[i] = 1;
              n++;
            }
          return { base, over, mask, n };
        })()),
      [o, g] = can(BW, BH);
    g.drawImage(m.over, 0, 0);
    return { w: BW, h: BH, base: m.base, over: o, g, src: m.over, mask: m.mask.slice(), n: m.n };
  };

  A.keepBig = () => {
    for (const k of ['sheep0', 'sheep1', 'sheep2']) A.big('sheep', +k[5]);
  };
};
