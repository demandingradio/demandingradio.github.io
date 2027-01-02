// Outback: everything that hangs on a wall indoors: windows, boards, pictures, shelves, coloured glass. A.hang(what, n) draws one the first time it’s wanted and keeps it. Each leaves .mid and .foot on its picture: where its x and y are. They follow INTERIORS.md: dark line, lit from the left, a shadow on the wall.
P.parts.artCountry.wallThings = (art) => {
  const { A } = art,
    { INK, shades } = A,
    { hash } = P,
    { ROOM } = A,
    { WOOD, CLOTH, WALL, LINE, hung, brick } = ROOM,
    { OAK, DARK, LINEN, STEEL, GRASS, BLUE, IRON, GOODS } = A.furnKit;

  const SLATE = shades('#0f201e', '#1c3430', '#284a42', '#386054', '#54806e', '#8ab0a0'),
    PAPER = shades('#7a5a48', '#b89a78', '#dcc8a4', '#f2e6ca', '#fcf6e4', '#ffffff'),
    CORK = shades('#5a3420', '#8f5e38', '#b47e4c', '#cc9a64', '#e0b684', '#f4d8ac'),
    SEA = shades('#234a60', '#3c6f88', '#6098ac', '#88bac4', '#b0d8da', '#e0f4f0'),
    LAND = shades('#6e2e1e', '#a04e2e', '#c87444', '#de965e', '#eeb884', '#fcdcb0');

  // a patch, lit along its top and left, dark along the other two sides
  const slab = (s, x, y, w, h, ink, v = 0.56, rough = 0) => {
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const up = j === 0 || i === 0,
            low = j === h - 1 || i === w - 1;
          s.lit(x + i, y + j, ink, v + (low ? -0.28 : up ? 0.26 : 0) + (rough ? (hash(x + i, (y + j) * 3) - 0.5) * rough : 0), 0);
        }
    },
    flat = (s, x, y, w, h, ink, v = 0.56, mess = 0) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s.lit(x + i, y + j, ink, typeof v === 'number' ? v : v(i, j), mess);
    },
    // a framed thing: its frame, and the shadow the frame throws on what’s in it
    framed = (s, x, y, w, h, ink, back, v, t = 2) => {
      flat(s, x + t, y + t, w - t * 2, h - t * 2, back, v);
      s.frame(x, y, w, h, ink, t);
      for (let i = t; i < w - t; i++) s.dim(x + i, y + t, 0.34);
      for (let j = t + 1; j < h - t; j++) s.dim(x + t, y + j, 0.24);
    },
    // a shelf on brackets: its top, its edge, and its shadow under it
    shelf = (s, x, y, w, ink = WOOD.oak) => {
      for (let i = 0; i < w; i++) {
        s.lit(x + i, y, ink, 0.98, 0);
        s.lit(x + i, y + 1, ink, 0.66 + ROOM.grain(i, 1, x), 0);
        s.lit(x + i, y + 2, ink, 0.1, 0);
      }
      for (const a of [x + 3, x + w - 6]) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (i <= 3 - j) s.lit(a + i, y + 3 + j, ink, i ? 0.24 : 0.6, 0);
    },
    PIN = (s, x, y) => s.dot(x, y, '#f6e2b0');

  // what’s out of the window: the sky going nearly white down to the ranges, the red plain, a tree
  const SKY = {
      day: ['#6fb4d2', '#8cc8dc', '#aedbe4', '#d0ece8', '#eff8ee', '#fffdf0'],
      dark: ['#150f2a', '#1d1538', '#281d48', '#382858', '#4c3666', '#6a4a72'],
      wet: ['#5f6f7e', '#70808c', '#84949c', '#9aa8ac', '#b0babb', '#c8cec8'],
    },
    GROUND = { day: ['#b88878', '#dc9468', '#c87850'], dark: ['#1e1430', '#2e1a30', '#200f20'], wet: ['#5e5058', '#8e4e3e', '#6e362c'] },
    view = (s, x, y, w, h, n) => {
      const S = SKY[n],
        G = GROUND[n],
        land = Math.round(h * 0.8);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const hill = land - 2 - Math.round(Math.abs(Math.sin((i + 5) * 0.21)) * 3);
          if (j >= land) s.dot(x + i, y + j, j === land ? G[1] : hash((i / 4) | 0, j) > 0.7 ? G[2] : G[1]);
          else if (j >= hill) s.dot(x + i, y + j, G[0]);
          else s.dot(x + i, y + j, S[Math.min(5, Math.floor((j / land) * 6 + ((i + j) & 1 ? 0.25 : -0.25)) | 0)] || S[0]);
        }
      if (n === 'dark') for (let i = 0; i < 9; i++) s.dot(x + ((hash(i, 1) * w) | 0), y + ((hash(i, 2) * land * 0.6) | 0), i % 3 ? '#c8b8e0' : '#fff6e0');
      // a tree, out on the plain
      const t = x + Math.round(w * 0.76),
        b = y + land + 2,
        T = n === 'day' ? ['#3c5236', '#6f8a4a'] : ['#140d1c', '#1f162a'];
      for (let j = 0; j < 5; j++) s.dot(t, b - j, '#4a2a26');
      for (let j = 0; j < 3; j++) for (let i = -3 + j; i <= 3 - (j >> 1); i++) s.dot(t + i, b - 5 - j, j > 1 || i < -1 ? T[1] : T[0]);
      // light lying across the glass
      if (n !== 'dark')
        for (let j = 0; j < h; j++)
          for (const [a, q] of [
            [0.42, 5],
            [0.78, 2],
          ])
            for (let k = 0; k < q; k++) {
              const i = Math.round(w * a + h * 0.3 - j * 0.7 + k);
              if (i >= 0 && i < w) s.wash(x + i, y + j, 1, 1, '#ffffff', n === 'day' ? 0.42 : 0.2);
            }
    },
    window = (n) => [
      42,
      35,
      20,
      27,
      (s) => {
        view(s, 6, 5, 29, 21, n);
        // the frame: a deep timber surround, a sash across and another down
        s.frame(2, 1, 37, 28, LINEN, 3);
        for (let j = 1; j < 29; j++) for (const x of [2, 38]) s.lit(x, j, WOOD.oak, x < 9 ? 0.8 : 0.3, 0);
        for (let i = 2; i < 39; i++) s.lit(i, 1, WOOD.oak, 0.96, 0);
        for (let j = 4; j < 26; j++) (s.lit(19, j, LINEN, 0.95, 0), s.lit(20, j, LINEN, 0.5, 0), s.lit(21, j, LINEN, 0.02, 0));
        for (let i = 5; i < 36; i++) (s.lit(i, 14, LINEN, 0.95, 0), s.lit(i, 15, LINEN, 0.3, 0));
        for (let i = 5; i < 36; i++) s.dim(i, 4, 0.42);
        for (let j = 5; j < 26; j++) s.dim(5, j, 0.3);
        // the sill, sticking out, and its shadow
        s.chest(1, 28, 39, 2, 3, WOOD.oak);
      },
      { cast: 3 },
    ];

  // ---------- keepsakes at the homestead: [w, h, 0, 0, how it’s drawn] ----------
  const keep = (w, h, f, cast = 2) => [w, h, 0, 0, f, { cast }],
    KEPT = {
      // postcards from a wheel that went round the country, pegged on two strings
      ferris: keep(44, 20, (s) => {
        for (let i = 0; i < 14; i++) {
          const x = 2 + Math.floor((i % 7) * 5.6),
            y = i < 7 ? 2 : 11,
            C = [BLUE, CLOTH.red, GRASS, CLOTH.gold, CLOTH.plum][i % 5];
          slab(s, x, y, 5, 6, LINEN, 0.72);
          flat(s, x + 1, y + 1, 3, 3, C, (a, b) => 0.84 - b * 0.24);
          s.dot(x + 2, y - 1, '#e4ae72');
        }
      }),
      dot: keep(12, 14, (s) => {
        slab(s, 1, 2, 8, 10, PAPER, 0.74);
        for (let j = 5; j < 10; j += 2) for (let i = 0; i < 4 + ((j >> 1) & 1); i++) s.lit(3 + i, j, PAPER, 0.1, 0);
        s.box(4, 1, 2, 2, '#d06248');
        s.dot(4, 1, '#fac09a');
      }),
      ronnie: keep(18, 14, (s) => {
        // a stockwhip, coiled
        for (let a = 0; a < 6.3; a += 0.08) for (const r of [3.2, 4.8]) s.lit(Math.round(8 + Math.cos(a) * r), Math.round(6 + Math.sin(a) * r * 0.8), DARK, 0.66 - Math.cos(a) * 0.2 - Math.sin(a) * 0.3, 0);
        s.bar(11, 9, 15, 12, 2, OAK);
      }),
      stav: keep(40, 15, (s) => {
        shelf(s, 1, 7, 28);
        slab(s, 24, 1, 12, 6, BLUE, 0.56);
        for (let i = 0; i < 10; i++) s.lit(25 + i, 4, LINEN, 0.9 - i * 0.05, 0);
      }),
      tess: keep(24, 20, (s) => {
        framed(s, 1, 1, 20, 16, OAK, LAND, (i, j) => (j < 6 ? 0.86 : 0.5 + (hash(i, j) - 0.5) * 0.3), 2);
        flat(s, 3, 9, 7, 6, GRASS, (i, j) => 0.66 - j * 0.06);
        flat(s, 10, 9, 2, 6, CLOTH.cream, 0.66);
        slab(s, 13, 7, 5, 4, CLOTH.red, 0.5);
        s.lit(15, 12, CLOTH.cream, 0.95, 0);
      }),
      gaz: keep(19, 22, (s) => {
        slab(s, 1, 1, 15, 18, PAPER, 0.74);
        for (const [x, y, w, h] of [
          [7, 4, 2, 2],
          [6, 6, 3, 3],
          [5, 9, 5, 5],
          [9, 8, 2, 1],
          [4, 14, 3, 1],
          [8, 14, 3, 1],
          [10, 12, 3, 1],
        ])
          flat(s, x, y, w, h, IRON, (i, j) => 0.7 - i * 0.1 - j * 0.06);
        s.dot(7, 3, '#5c5a64');
        PIN(s, 8, 1);
      }),
      doug: keep(13, 14, (s) => {
        slab(s, 1, 1, 9, 11, PAPER, 0.74);
        flat(s, 2, 2, 7, 2, CLOTH.red, 0.56);
        for (const y of [6, 8, 10]) flat(s, 3, y, 5, 1, PAPER, 0.12);
      }),
      nance: keep(11, 13, (s) => {
        for (let j = 0; j < 7; j++) for (let i = -2 - (j > 4 ? 1 : 0); i < 3 + (j > 4 ? 1 : 0); i++) s.lit(4 + i, 3 + j, INK.gold, 0.86 - (i + 2) * 0.15 - (j === 5 ? 0.24 : 0), 0);
        s.lit(4, 2, INK.gold, 0.6, 0);
        s.box(4, 10, 1, 2, '#6b3a28');
      }),
      lou: keep(12, 9, (s) => {
        s.ball(5, 4, 4, 3, INK.grey, 0);
        for (let i = 0; i < 4; i++) s.lit(3 + i, 4 - (i & 1), [BLUE, GRASS, CLOTH.plum][i % 3], 0.84, 0);
      }, 0),
      kids: keep(14, 8, (s) => {
        slab(s, 1, 1, 11, 5, CLOTH.red, 0.5);
        flat(s, 4, 3, 5, 2, CLOTH.gold, (i, j) => 0.9 - j * 0.3);
      }, 0),
      clarrie: keep(16, 7, (s) => {
        s.bar(2, 3, 12, 3, 3, LINEN);
        for (const x of [1, 13]) for (const y of [2, 4]) s.lit(x, y, LINEN, y < 3 ? 0.95 : 0.4, 0);
        for (const x of [4, 10]) s.lit(x, 3, DARK, 0.3, 0);
      }, 0),
    };

  const D = {
    window,
    calendar: () => [
      19,
      23,
      8,
      19,
      (s) => {
        flat(s, 1, 2, 15, 18, PAPER, (i, j) => (i === 14 || j === 17 ? 0.34 : j > 15 ? 0.7 : 0.88));
        for (let j = 0; j < 6; j++) for (let i = 0; i < 15; i++) s.lit(1 + i, 2 + j, CLOTH.red, j === 0 ? 0.9 : j === 5 ? 0.16 : 0.58 - (i > 12 ? 0.2 : 0), 0);
        for (let i = 0; i < 5; i++) s.lit(5 + i, 4, PAPER, 0.9, 0);
        for (const x of [4, 12]) (s.dot(x, 1, '#8d9a9e'), s.dot(x, 2, LINE));
        for (let i = 0; i < 20; i++) {
          const x = 3 + (i % 5) * 2 + ((i % 5) >> 1),
            y = 9 + ((i / 5) | 0) * 3;
          s.lit(x, y, i < 8 ? CLOTH.red : PAPER, i < 8 ? 0.5 : 0.1, 0);
          if (i < 8) s.lit(x + 1, y + 1, CLOTH.red, 0.5, 0);
        }
        s.lit(15, 19, PAPER, 0.1, 0);
        s.lit(14, 18, PAPER, 1, 0);
      },
    ],
    // the agent’s prices, in chalk
    board: () => [
      84,
      40,
      41,
      34,
      (s) => {
        framed(s, 1, 1, 81, 36, WOOD.oak, SLATE, (i, j) => 0.44 + (hash((i / 9) | 0, (j / 3) | 0) - 0.5) * 0.22 + (i + j * 2 > 96 ? -0.1 : 0), 3);
        for (let i = 0; i < 4; i++) {
          const y = 9 + i * 6,
            a = 14 + hash(i, 3) * 18,
            b = 6 + hash(i, 4) * 8;
          for (let q = 0; q < a; q++) if (q % 7 !== 5) for (const j of [0, 1]) if (j || hash(q, i) > 0.5) s.lit(8 + q, y + j, LINEN, hash(q, i * 9) > 0.3 ? 0.9 : 0.4, 0);
          for (let q = 0; q < b; q++) for (const j of [0, 1]) if (j || hash(q, i + 5) > 0.4) s.lit(54 + q, y + j, CLOTH.gold, hash(q, i * 5) > 0.3 ? 0.86 : 0.5, 0);
        }
        for (let q = 0; q < 12; q++) s.lit(66 + q, Math.round(24 - q * 0.3 + Math.sin(q) * 2 + (q > 7 ? (q - 7) * 1.6 : 0)), CLOTH.red, 0.84, 0);
        // the ledge, with the chalk on it
        s.chest(0, 34, 83, 2, 2, WOOD.oak);
        flat(s, 30, 33, 5, 1, LINEN, 0.95);
        flat(s, 44, 32, 8, 2, CLOTH.red, 0.6);
      },
      { cast: 3 },
    ],
    bottles: () => [
      128,
      40,
      63,
      34,
      (s) => {
        // a mirror at the back, and what’s in front of it
        framed(s, 1, 1, 124, 35, WOOD.dark, SEA, (i, j) => 0.62 - j * 0.014 - ((i + j) % 31 < 5 ? -0.22 : 0), 3);
        const B = [GRASS, INK.gold, CLOTH.red, INK.glass, CLOTH.plum, OAK];
        for (const y of [17, 32]) {
          for (let i = 0; i < 19; i++) {
            const x = 6 + i * 6,
              C = B[(hash(i, y + 90) * 6) | 0],
              h = 8 + ((hash(i, y + 70) * 3) | 0),
              fat = hash(i, y + 20) > 0.6;
            for (let j = 0; j < h; j++)
              for (let k = 0; k < 4; k++) {
                const neck = j < 3;
                if (neck && (k < 1 || k > 2)) continue;
                s.lit(x + k, y - h + j, j === 0 ? LINEN : C, j === 0 ? 0.6 : k === 0 || (neck && k === 1) ? 0.95 : k === 3 || (neck && k === 2) ? 0.14 : 0.56, 0);
              }
            if (fat) for (let k = 0; k < 4; k++) for (const j of [3, 2]) s.lit(x + k, y - j - 1, LINEN, j === 3 ? 0.9 : 0.5 - k * 0.1, 0);
            for (let j = 1; j < h - 2; j++) s.lit(x + 4, y - j, WOOD.dark, 0, 0);
          }
          for (let i = 4; i < 122; i++) (s.lit(i, y, WOOD.oak, 0.95, 0), s.lit(i, y + 1, WOOD.oak, 0.3, 0), y < 30 && s.dim(i, y + 2, 0.5), y < 30 && s.dim(i, y + 3, 0.26));
        }
      },
      { cast: 3 },
    ],
    darts: () => [
      32,
      34,
      14,
      27,
      (s) => {
        // the cupboard back it hangs on, the black ring with the numbers, then the twenty wedges
        const X = 14,
          Y = 15;
        for (let j = -13; j < 14; j++)
          for (let i = -13; i < 14; i++) {
            const q = Math.hypot(i, j);
            if (q > 13.2) continue;
            if (q > 10.4) {
              s.lit(X + i, Y + j, IRON, q > 12.3 ? (i + j < 0 ? 0.66 : 0.1) : 0.22, 0);
              if (q < 12 && Math.floor(((Math.atan2(j, i) + 6.44) / 6.2832) * 20) % 2 && hash(i, j) > 0.4) s.lit(X + i, Y + j, LINEN, 0.7, 0);
              continue;
            }
            const k = Math.floor(((Math.atan2(j, i) + 6.44) / 6.2832) * 20) & 1,
              ring = q > 9.2 || (q > 5 && q < 6.4);
            if (q < 1.3) s.lit(X + i, Y + j, CLOTH.red, 0.8, 0);
            else if (q < 2.6) s.lit(X + i, Y + j, GRASS, 0.5, 0);
            else s.lit(X + i, Y + j, ring ? (k ? CLOTH.red : GRASS) : k ? IRON : PAPER, (ring ? 0.56 : k ? 0.12 : 0.78) - (i + j) * 0.014, 0);
          }
        // three darts, one of them nowhere near
        for (const [x, y] of [
          [16, 11],
          [9, 18],
          [26, 27],
        ]) {
          s.dot(x, y, '#fff6e0');
          s.dot(x + 1, y + 1, '#8a8a90');
          s.dot(x + 2, y + 2, '#c9543c');
          s.dot(x + 3, y + 2, '#842a26');
        }
      },
      { cast: 3 },
    ],
    honours: () => [
      41,
      44,
      20,
      38,
      (s) => {
        framed(s, 1, 2, 37, 39, WOOD.oak, WOOD.dark, (i, j) => 0.34 + ROOM.grain(j, i, 4), 3);
        for (let i = 0; i < 20; i++) (s.lit(10 + i, 8, INK.gold, 0.92, 0), s.lit(10 + i, 9, INK.gold, 0.5, 0), s.lit(10 + i, 10, INK.gold, 0.06, 0));
        for (let i = 0; i < 6; i++)
          for (let q = 0; q < 16 + hash(i, 8) * 8; q++) if (q !== 9 && q !== 10) s.lit(7 + q, 14 + i * 4, INK.gold, hash(q, i) > 0.3 ? 0.84 : 0.4, 0);
        // a crest on top
        s.ball(19, 3, 5, 3, INK.gold, 0);
        s.ball(19, 3, 2, 1.5, CLOTH.red, 0);
      },
      { cast: 3 },
    ],
    // teams nobody can name. n: which size
    photo: (n) => {
      const [w, h] = [
        [18, 13],
        [14, 17],
        [14, 13],
        [20, 13],
        [13, 11],
        [11, 9],
        [10, 13],
        [12, 8],
        [9, 12],
      ][n];
      return [
        w + 4,
        h + 4,
        1,
        1,
        (s) => {
          framed(s, 1, 1, w, h, n & 1 ? WOOD.oak : WOOD.dark, CORK, (i, j) => (j < h * 0.34 ? 0.84 - j * 0.03 : 0.5), 2);
          for (let r = 0; r < (h > 11 ? 2 : 1); r++)
            for (let i = 0; i < Math.floor((w - 5) / 3); i++) {
              const x = 4 + i * 3 - (r & 1 ? 0 : 0),
                y = h - 5 - (1 - r) * (h > 11 ? 3 : 0),
                C = (i + n) % 3 ? BLUE : CLOTH.red;
              s.lit(x, y, LAND, 0.86, 0);
              s.lit(x + 1, y, LAND, 0.5, 0);
              for (const j of [1, 2]) (s.lit(x, y + j, C, 0.56, 0), s.lit(x + 1, y + j, C, 0.2, 0));
            }
        },
      ];
    },
    black: () => [
      74,
      44,
      36,
      36,
      (s) => {
        framed(s, 1, 1, 71, 37, WOOD.oak, SLATE, (i, j) => 0.42 + (hash((i / 8) | 0, (j / 4) | 0) - 0.5) * 0.2, 3);
        ['Good morning', 'Percy'].forEach((t, i) => {
          for (let q = 0; q < t.length; q++)
            if (t[q] !== ' ') {
              const x = 10 + q * 4,
                y = 9 + i * 11 + ((hash(q, i) * 2) | 0);
              for (let k = 0; k < 3; k++) s.lit(x + k, y, LINEN, 0.9 - k * 0.1, 0);
              for (let k = 0; k < 3; k++) s.lit(x + (q % 3), 10 + i * 11 + k, LINEN, 0.8, 0);
            }
        });
        // a sun, by somebody in the front row
        s.ball(53, 24, 4, 4, CLOTH.gold, 0);
        for (let a = 0; a < 8; a++) s.lit(Math.round(53 + Math.cos(a * 0.785) * 6.4), Math.round(24 + Math.sin(a * 0.785) * 6.4), CLOTH.gold, 0.8, 0);
        s.chest(0, 37, 73, 2, 3, WOOD.oak);
        flat(s, 14, 36, 4, 1, LINEN, 0.95);
        flat(s, 20, 36, 3, 1, CLOTH.gold, 0.8);
        flat(s, 50, 35, 9, 2, WOOD.dark, (i, j) => (j ? 0.3 : 0.8));
      },
      { cast: 3 },
    ],
    bigmap: () => [
      56,
      46,
      26,
      38,
      (s) => {
        // rolled down off a stick: sea, and the whole country
        flat(s, 3, 4, 48, 37, SEA, (i, j) => 0.66 + ((i % 12 === 0 || j % 9 === 0) ? -0.16 : 0) - (i > 44 ? 0.16 : 0) - (j > 34 ? 0.2 : 0) + (i < 2 ? 0.16 : 0));
        const on = (x, y) =>
          [
            [-19, -22, 36, 14],
            [-14, -27, 12, 6],
            [2, -29, 9, 8],
            [-20, -17, 38, 7],
            [2, -9, 13, 5],
            [8, 0, 4, 2],
          ].some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
        for (let y = -32; y < 4; y++)
          for (let x = -23; x < 22; x++)
            if (on(x, y)) {
              const edge = !on(x - 1, y) || !on(x, y - 1),
                low = !on(x + 1, y) || !on(x, y + 1);
              s.lit(26 + x, 38 + y, LAND, edge ? 0.9 : low ? 0.14 : 0.56 + (hash((x + 40) >> 2, (y + 40) >> 1) - 0.5) * 0.3, 0);
            } else if (on(x - 1, y) || on(x, y - 1)) s.lit(26 + x, 38 + y, SEA, 0.34, 0);
        for (let x = -18; x < 16; x++) if (x % 3) s.lit(26 + x, Math.round(23 + Math.sin(x * 0.3) * 2), LAND, 0.1, 0);
        for (const [a, b] of [
          [-4, -16],
          [6, -20],
          [-12, -14],
          [10, -12],
        ]) {
          s.box(26 + a, 38 + b, 2, 2, '#c9372c');
          s.dot(26 + a, 38 + b, '#ff9a84');
        }
        s.box(27, 25, 2, 2, '#2f6a3a');
        s.dot(27, 25, '#a0d890');
        s.bar(1, 3, 53, 3, 3, WOOD.oak);
        s.bar(2, 41, 52, 41, 2, WOOD.oak);
      },
      { cast: 3 },
    ],
    eye: () => [
      34,
      44,
      15,
      36,
      (s) => {
        flat(s, 1, 2, 28, 38, LINEN, (i, j) => (i > 25 || j > 35 ? 0.5 : 0.96));
        s.frame(1, 2, 28, 38, STEEL, 1);
        [
          [1, 6],
          [2, 4],
          [3, 3],
          [4, 2],
          [6, 1],
        ].forEach(([n, z], j) => {
          const y = 5 + [0, 9, 16, 22, 27][j];
          for (let i = 0; i < n; i++) {
            const x = 15 - ((n * (z + 2)) >> 1) + i * (z + 2);
            s.box(x, y, z, 1, LINE);
            s.box(x, y, 1, z, LINE);
            if (z > 2) s.box(x, y + z - 1, z, 1, LINE);
            if (z > 4) (s.box(x + 1, y, 1, z, LINE), s.box(x + 2, y + 2, 2, 1, LINE));
          }
        });
        flat(s, 4, 36, 22, 1, GRASS, 0.5);
        flat(s, 12, 0, 5, 2, STEEL, 0.7);
      },
      { cast: 3 },
    ],
    // the church’s big window. Its glass is lit from behind, so each piece has a light middle and a deep edge
    glass: () => [
      42,
      48,
      20,
      43,
      (s) => {
        const C = [CLOTH.red, INK.gold, BLUE, GRASS, CLOTH.plum, CLOTH.gold];
        for (let j = -2; j < 42; j++) {
          const w = j < 14 ? (Math.sqrt(Math.max(0, 196 - (14 - j) ** 2)) + 3) | 0 : 17,
            W = j < 14 ? Math.sqrt(Math.max(0, 20 ** 2 - (18 - j - 2) ** 2)) | 0 : 20;
          for (let i = -W; i <= W - 1; i++) {
            const inside = j > 0 && j < 40 && i >= -w && i < w;
            if (!inside) {
              s.lit(20 + i, 3 + j, INK.stone, j > 39 ? 0.9 - (j - 39) * 0.3 : i < 0 ? 0.86 - (hash(0, j >> 2) * 0.2) : 0.4, 0);
              continue;
            }
            const a = Math.atan2(j - 18, i),
              d = Math.hypot(i, j - 18),
              t = (((a + 6.283) * 1.273 + 0.5) % 1) - 0.02,
              lead = Math.abs(d - 7) < 0.7 || (d > 8 && Math.abs(t) < 0.05) || (d > 12.4 && d < 13.2) || i === -w || i === w - 1 || j === 39 || j === 1;
            if (lead) s.dot(20 + i, 3 + j, '#1c0f1a');
            else if (d < 7) s.lit(20 + i, 3 + j, CLOTH.gold, 0.98 - d * 0.06, 0);
            else s.lit(20 + i, 3 + j, C[(Math.floor((a + 6.283) * 1.273) + (d > 13 ? 3 : 0)) % 6], 0.9 - Math.abs(t - 0.5) * 0.5 - (d > 13 ? 0.16 : 0) + (hash(i >> 1, j >> 1) - 0.5) * 0.16, 0);
          }
        }
      },
      { cast: 2 },
    ],
    glass2: () => [
      22,
      40,
      10,
      35,
      (s) => {
        const C = [BLUE, CLOTH.gold, CLOTH.red, GRASS];
        for (let j = -2; j < 34; j++) {
          const w = j < 7 ? Math.sqrt(Math.max(0, 49 - (7 - j) ** 2)) | 0 : 7,
            W = j < 7 ? Math.sqrt(Math.max(0, 100 - (8 - j) ** 2)) | 0 : 9;
          for (let i = -W; i <= W; i++) {
            if (j < 1 || j > 31 || Math.abs(i) > w) {
              s.lit(10 + i, 3 + j, INK.stone, j > 31 ? 0.9 - (j - 31) * 0.3 : i < 0 ? 0.84 : 0.4, 0);
              continue;
            }
            const k = Math.abs(i) + (j % 8);
            if (i === 0 || j % 8 === 0 || Math.abs(i) === w || k === 7) s.dot(10 + i, 3 + j, '#1c0f1a');
            else s.lit(10 + i, 3 + j, C[(((j / 8) | 0) + (k > 7 ? 2 : 0)) % 4], 0.84 - (i > 0 ? 0.16 : 0) + (hash(i, j) - 0.5) * 0.14, 0);
          }
        }
      },
      { cast: 2 },
    ],
    tools: () => [
      70,
      40,
      34,
      36,
      (s) => {
        // pegboard, and everything with its own shape painted behind it
        framed(s, 1, 1, 66, 36, WOOD.oak, CORK, (i, j) => (i % 3 === 1 && j % 3 === 1 ? 0.16 : 0.6), 2);
        for (let i = 0; i < 9; i++) {
          const x = 7 + i * 6,
            h = 9 + ((hash(i, 2) * 9) | 0),
            kind = i % 3;
          s.dot(x, 4, '#e8e0c8');
          for (let j = 0; j < h + 5; j++) s.dim(x + 3, 6 + j, 0.3);
          if (kind === 0) {
            // a screwdriver
            for (let j = 0; j < h; j++) (s.lit(x, 5 + j + 5, STEEL, 0.95, 0), s.lit(x + 1, 5 + j + 5, STEEL, 0.2, 0));
            for (let j = 0; j < 6; j++) for (let k = -1; k < 3; k++) s.lit(x + k, 4 + j, CLOTH.red, k < 0 ? 0.9 : k > 1 ? 0.1 : 0.56, 0);
          } else if (kind === 1) {
            // a spanner
            for (let j = 0; j < h + 3; j++) (s.lit(x, 6 + j, STEEL, 0.9, 0), s.lit(x + 1, 6 + j, STEEL, 0.3, 0));
            for (const y of [4, 8 + h]) {
              flat(s, x - 1, y, 4, 3, STEEL, (a) => 0.86 - a * 0.2);
              s.dot(x, y + (y < 6 ? 0 : 2), '#3a2026');
            }
          } else {
            // a hammer
            for (let j = 0; j < h + 4; j++) (s.lit(x, 7 + j, WOOD.oak, 0.86, 0), s.lit(x + 1, 7 + j, WOOD.oak, 0.24, 0));
            flat(s, x - 2, 4, 6, 3, IRON, (a, b) => (b === 0 ? 0.95 : 0.4 - a * 0.05));
          }
        }
        // a drawing somebody’s kid did
        flat(s, 55, 24, 9, 9, PAPER, (i, j) => (i === 8 || j === 8 ? 0.4 : 0.9));
        flat(s, 57, 28, 5, 2, CLOTH.red, 0.7);
        PIN(s, 59, 24);
      },
      { cast: 3 },
    ],
    boatp: () => [
      40,
      31,
      18,
      27,
      (s) => {
        framed(s, 1, 1, 35, 25, WOOD.dark, BLUE, (i, j) => (j < 15 ? 0.8 - j * 0.03 : 0.34 + (hash((i / 3) | 0, j) > 0.7 ? 0.3 : 0)), 2);
        for (let j = 0; j < 12; j++) for (let k = 0; k < j * 0.8; k++) (s.lit(20 + k, 4 + j, LINEN, 0.96 - k * 0.05, 0), k < j * 0.5 && s.lit(17 - k, 5 + j, LINEN, 0.6 - k * 0.04, 0));
        for (let j = 3; j < 18; j++) s.lit(18, j, WOOD.dark, 0.1, 0);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 18 - j * 3; i++) s.lit(10 + j + i, 17 + j, CLOTH.red, j ? 0.3 : 0.84, 0);
        s.ball(29, 7, 2.2, 2.2, CLOTH.gold, 0);
      },
      { cast: 3 },
    ],
    // a shelf cut into the rock, with their books on it
    cave: () => [
      44,
      20,
      21,
      15,
      (s) => {
        for (let j = 0; j < 14; j++) {
          const w = 20 - (j < 4 ? (4 - j) * 2 : 0);
          for (let i = -w - 1; i < w + 1; i++) s.lit(21 + i, 1 + j, WALL.dug, i === -w - 1 || j === 0 ? 0.04 : i === w ? 0.86 : (j < 4 ? 0.1 : 0.26) + (hash(i >> 1, j >> 1) - 0.5) * 0.14, 0);
        }
        A.furnKit.row(s, 4, 14, 34, 77, 9);
        for (let i = 0; i < 41; i++) (s.lit(1 + i, 14, WALL.dug, 0.98, 0), s.lit(1 + i, 15, WALL.dug, 0.74, 0), s.lit(1 + i, 16, WALL.dug, 0.2, 0));
      },
      { cast: 1 },
    ],
    thermo: () => [
      16,
      30,
      6,
      20,
      (s) => {
        flat(s, 1, 1, 12, 25, PAPER, (i, j) => (i === 11 || j === 24 ? 0.16 : i === 0 || j === 0 ? 1 : 0.8));
        for (let j = 4; j < 20; j++) (s.lit(6, j, STEEL, 0.96, 0), s.lit(7, j, STEEL, 0.4, 0));
        for (let j = 11; j < 20; j++) s.lit(6, j, CLOTH.red, 0.66, 0);
        s.ball(6, 21, 2, 2, CLOTH.red, 0);
        for (let i = 0; i < 6; i++) for (let k = 0; k < (i % 2 ? 2 : 3); k++) s.lit(9 + k, 4 + i * 3, PAPER, 0, 0);
      },
    ],
    // hanging on its wire
    lamp: () => [
      17,
      32,
      7,
      22,
      (s) => {
        for (let j = 0; j < 23; j++) s.dot(7, j, j % 3 ? '#2a1a20' : '#6a5458');
        for (let j = 0; j < 6; j++) {
          const w = 2 + j;
          for (let i = -w; i <= w; i++) s.lit(7 + i, 21 + j, CLOTH.teal, j === 5 ? 0.14 : 0.72 - (i / w) * 0.34 + (i === -w + 1 ? 0.2 : 0), 0);
        }
        for (let i = -4; i < 5; i++) for (const j of [27, 28]) if (Math.abs(i) < 5 - (j - 27) * 2) s.lit(7 + i, j, CLOTH.gold, 0.96, 0);
      },
      { cast: 0 },
    ],
    niche: () => [
      24,
      36,
      11,
      30,
      (s) => {
        for (let j = 0; j < 30; j++) {
          const w = j < 7 ? Math.round(Math.sqrt(Math.max(0, 49 - (7 - j) ** 2))) : 7,
            W = w + 2;
          for (let i = -W; i <= W; i++) {
            const inn = Math.abs(i) <= w && j > 1;
            s.lit(11 + i, 1 + j, INK.stone, inn ? (i < -w + 3 ? 0.02 : 0.2 + (i / w) * 0.1 - (j < 6 ? 0.1 : 0)) : i < 0 ? 0.9 : 0.44, 0);
          }
        }
        s.chest(1, 29, 21, 2, 3, INK.stone, { grain: 0 });
        // the saint nobody’s been able to name
        for (let j = 0; j < 15; j++) for (let i = -3; i < 4; i++) s.lit(11 + i, 15 + j, Math.abs(i) < 2 && j > 1 ? LINEN : BLUE, 0.74 - i * 0.12 - ((i + j) % 4 === 0 ? 0.16 : 0), 0);
        s.ball(11, 11, 3, 3.4, LAND, 0);
        for (let i = -3; i < 4; i++) s.lit(11 + i, 8 + (Math.abs(i) > 2 ? 1 : 0), BLUE, 0.66 - i * 0.1, 0);
        for (const i of [-1, 1]) s.dot(11 + i, 11, LINE);
        for (let i = -4; i < 5; i++) s.lit(11 + i, i % 4 ? 5 : 6, INK.gold, 0.95, 0);
      },
      { cast: 2 },
    ],
    banner: () => [
      24,
      42,
      10,
      37,
      (s) => {
        for (let i = 0; i < 15; i++) {
          const h = 29 + (i < 7 ? i >> 1 : (14 - i) >> 1);
          for (let j = 0; j < h; j++) {
            const edge = i < 2 || i > 12 || j > h - 3;
            s.lit(3 + i, 4 + j, edge ? INK.gold : CLOTH.red, edge ? (i < 2 ? 0.9 : j > h - 2 ? 0.2 : 0.56) : 0.4 - ((i + (j >> 4)) % 5 === 4 ? 0.26 : 0) + (i % 5 === 2 ? 0.16 : 0) - j * 0.004, 0);
          }
          if (i % 2 === 0) s.lit(3 + i, 4 + h, INK.gold, 0.66, 0);
        }
        flat(s, 9, 10, 3, 15, INK.gold, (i) => 0.96 - i * 0.34);
        flat(s, 6, 14, 9, 3, INK.gold, (i, j) => 0.96 - j * 0.34);
        s.bar(0, 2, 20, 2, 3, WOOD.oak);
        for (const x of [0, 20]) s.ball(x, 2, 1.4, 1.6, INK.gold, 0);
      },
      { cast: 3 },
    ],
    hymns: () => [
      29,
      40,
      13,
      35,
      (s) => {
        framed(s, 1, 1, 24, 33, WOOD.oak, WOOD.dark, 0.2, 2);
        ['41', '7', '203'].forEach((t, i) => {
          const y = 5 + i * 9;
          flat(s, 4, y, 18, 8, PAPER, (a, b) => (b === 7 ? 0.16 : b === 0 ? 1 : 0.84 - a * 0.008));
          for (let q = 0; q < t.length; q++) {
            const X = 13 - (t.length * 4) / 2 + 1 + q * 4,
              on = { 4: ['101', '111', '001'], 1: ['010', '010', '010'], 7: ['111', '001', '010'], 2: ['110', '010', '011'], 0: ['111', '101', '111'], 3: ['111', '011', '111'] }[t[q]];
            on.forEach((r, j) => [...r].forEach((c, a) => +c && (s.dot(X + a, y + 1 + j * 2, LINE), j < 2 && s.dot(X + a, y + 2 + j * 2, LINE))));
          }
        });
      },
      { cast: 3 },
    ],
    plaque: (n) => [
      25,
      21,
      11,
      16,
      (s) => {
        slab(s, 1, 1, 21, 17, INK.gold, 0.5);
        for (let i = 0; i < 4; i++) for (let q = 0; q < 10 + ((hash(i, n) * 4) | 0); q++) if (q % 5 !== 4) (s.lit(5 + q, 4 + i * 3, INK.gold, 0.02, 0), s.lit(5 + q, 5 + i * 3, INK.gold, 0.8, 0));
        for (const [x, y] of [
          [2, 2],
          [20, 2],
          [2, 16],
          [20, 16],
        ])
          s.dot(x, y, '#5a3414');
      },
    ],
    tapestry: () => [
      36,
      38,
      16,
      28,
      (s) => {
        const C = [CLOTH.red, CLOTH.gold, BLUE, CLOTH.gold, CLOTH.red, CLOTH.cream, CLOTH.teal];
        for (let j = 0; j < 25; j++)
          for (let i = 0; i < 27; i++) {
            const k = ((j * 7) / 25) | 0;
            s.lit(3 + i, 4 + j, C[k], 0.6 + ((i + j) & 1 ? -0.07 : 0.07) + (i < 2 ? 0.16 : i > 24 ? -0.24 : 0) - ((j * 7) % 25 < 7 ? 0.16 : 0) + Math.sin(i * 0.7) * 0.06, 0);
          }
        for (let i = 0; i < 27; i++) {
          const v = Math.abs((i % 8) - 4);
          (s.lit(3 + i, 13 + v, CLOTH.cream, 0.84, 0), s.lit(3 + i, 14 + v, CLOTH.red, 0.3, 0));
        }
        for (let i = 0; i < 27; i += 2) for (let j = 0; j < 4; j++) s.lit(3 + i, 29 + j, CLOTH.gold, 0.84 - j * 0.14, 0);
        s.bar(1, 3, 31, 3, 3, WOOD.oak);
      },
      { cast: 3 },
    ],
    // the arch behind the altar: a hollow in the wall, in dressed stone, with a little column each side
    apse: () => [
      112,
      64,
      55,
      0,
      (s) => {
        s.bare = 1;
        const X = 55,
          R = 40;
        for (let y = 1; y < 64; y++) {
          const w = y < 26 ? Math.round(Math.sqrt(Math.max(0, 1 - ((26 - y) / 25) ** 2)) * R) : R;
          if (w < 2) continue;
          for (let i = -w - 5; i < w + 5; i++) {
            const out = i < -w || i >= w;
            if (out) {
              // the stones it’s made of, fanned round
              const a = y < 26 ? Math.floor(Math.atan2(26 - y, Math.abs(i)) * 9) : Math.floor(y / 7),
                a1 = y < 26 ? Math.floor(Math.atan2(25 - y, Math.abs(i)) * 9) : Math.floor((y + 1) / 7),
                rim = i === -w - 5 || i === w + 4;
              s.lit(X + i, y, INK.stone, rim ? 0.02 : a !== a1 ? 0.14 : (i < 0 ? 0.84 : 0.56) + (hash(a + 9, i < 0 ? 1 : 2) - 0.5) * 0.24, 0);
            } else s.lit(X + i, y, INK.stone, y > 53 ? (y === 54 ? 0.84 : 0.12) : Math.max(0.02, brick(i + 90, y, 16, 7, 3) * 0.5 - (i < -w + 4 ? 0.4 : i < -w + 10 ? 0.16 : 0) - (y < 6 ? 0.1 : 0)), 0.05);
          }
        }
        slab(s, X - 5, 0, 11, 8, INK.stone, 0.66);
        for (const q of [-45, 45]) {
          for (let y = 24; y < 64; y++) for (let i = -3; i < 4; i++) s.lit(X + q + i, y, INK.stone, Math.abs(i) === 3 ? 0.02 : 0.78 - i * 0.2 - (y % 13 === 4 ? 0.3 : 0), 0);
          slab(s, X + q - 5, 20, 11, 4, INK.stone, 0.7);
          slab(s, X + q - 5, 60, 11, 4, INK.stone, 0.6);
        }
      },
      { cast: 0 },
    ],

    // ---------- the pub: forty years of other people’s things ----------
    // everything nailed to the back wall that doesn’t move, in one picture the width of the room
    pubwall: () => [
      328,
      60,
      0,
      0,
      (s) => {
        s.bare = 1;
        const edge = (x, y, w, h) => {
            // a dark line round it, and its shadow
            s.box(x - 1, y - 1, w + 2, h + 2, LINE);
          },
          NOTE = [GRASS, CLOTH.plum, CLOTH.cream, BLUE, CLOTH.gold];
        for (let i = 0; i < 34; i++) {
          // banknotes and cards, pinned any old how
          const x = 5 + ((hash(i, 1) * 310) | 0),
            y = 7 + ((hash(i, 2) * 40) | 0);
          edge(x, y, 8, 5);
          slab(s, x, y, 8, 5, NOTE[(hash(i, 3) * 5) | 0], 0.66);
          flat(s, x + 2, y + 1, 3, 3, NOTE[(hash(i, 3) * 5) | 0], 0.24);
          PIN(s, x + 6, y + 1);
        }
        const plate = (x, y, a, b) => {
          edge(x, y, 20, 8);
          slab(s, x, y, 20, 8, a, 0.72);
          for (let i = 0; i < 5; i++) if (i !== 2) for (let j = 0; j < 3; j++) for (const k of [0, 1]) if (j !== 1 || hash(i + k, x) > 0.4) s.lit(x + 3 + i * 3 + k, y + 2 + j, b, 0.2, 0);
          for (const k of [1, 18]) s.dot(x + k, y + 1, LINE);
        };
        plate(155, 9, LINEN, BLUE);
        plate(287, 45, CLOTH.gold, IRON);
        plate(155, 45, STEEL, GRASS);
        // a yellow road sign that used to be on a road
        for (let j = -14; j < 15; j++)
          for (let k = 14 - Math.abs(j), i = -k; i <= k; i++) {
            const q = Math.abs(i) + Math.abs(j);
            s.lit(163 + i, 30 + j, q > 13 ? IRON : q > 10 && q < 12 ? IRON : CLOTH.gold, q > 13 ? 0 : q > 10 && q < 12 ? 0.1 : 0.62 - (i + j) * 0.018, 0);
          }
        for (const [a, b, c, d] of [
          [161, 24, 3, 3],
          [160, 27, 5, 5],
          [158, 31, 5, 3],
          [156, 34, 4, 1],
          [160, 34, 5, 2],
          [164, 24, 1, 1],
        ])
          s.box(a, b, c, d, LINE);
        // two bullet holes
        for (const [a, b] of [
          [170, 27],
          [157, 26],
        ])
          (s.dot(a, b, LINE), s.dot(a - 1, b, '#fff2ba'));
        // the fish that Clarrie caught
        edge(244, 8, 36, 13);
        flat(s, 244, 8, 36, 13, WOOD.oak, (i, j) => (j === 0 || i === 0 ? 0.95 : j === 12 || i === 35 ? 0.1 : 0.42 + ROOM.grain(i, j, 1)));
        for (let i = 0; i < 24; i++) {
          const h = Math.round(Math.sin(((i + 2) / 27) * Math.PI) * 4);
          s.dim(249 + i, 15 + h, 0.5);
          for (let j = -h; j < h; j++) s.lit(249 + i, 14 + j, GRASS, 0.5 + (-j / h) * 0.3 + (j > h * 0.3 ? 0.44 : 0) - (i % 4 === 0 ? 0.14 : 0), 0);
        }
        for (let j = -4; j < 5; j++) for (let i = 0; i < 1 + Math.abs(j); i++) s.lit(273 + i, 14 + j, GRASS, j < 0 ? 0.6 : 0.24, 0);
        s.box(252, 12, 2, 2, LINE);
        s.dot(252, 12, '#ffffff');
        // a great pair of horns over the fire
        for (const q of [-1, 1])
          for (let i = 0; i < 18; i++) {
            const y = 19 - Math.round((i / 16) ** 2 * 11) + (i < 5 ? 1 : 0),
              t = Math.max(2, 6 - (i >> 2));
            for (let j = -1; j < t; j++) s.lit(184 + q * i, y + j, i > 13 ? IRON : LINEN, j === -1 || j === t - 1 ? -1 : 0.86 - (j / t) * 0.9, 0);
            s.dot(184 + q * i, y - 1, LINE);
            s.dot(184 + q * i, y + t - 1, LINE);
          }
        edge(180, 17, 9, 12);
        for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) s.lit(180 + i, 17 + j, CLOTH.cream, 0.84 - i * 0.07 - (j > 9 ? 0.3 : 0), 0);
        for (const x of [181, 186]) s.box(x, 21, 2, 2, LINE);
        s.box(183, 26, 1, 2, LINE);
        s.box(185, 26, 1, 2, LINE);
        // a football jumper in a frame
        edge(292, 7, 27, 27);
        framed(s, 292, 7, 27, 27, WOOD.oak, CLOTH.cream, 0.66, 2);
        for (let j = 0; j < 17; j++)
          for (let i = -11; i < 12; i++) {
            if (j > 5 && Math.abs(i) > 7) continue;
            if (j < 3 && Math.abs(i) < 3 - j) continue;
            const g = (i + 21) % 6 < 3 && Math.abs(i) < 8;
            s.lit(305 + i, 12 + j, g ? CLOTH.gold : BLUE, (g ? 0.66 : 0.4) - i * 0.016 - ((i + j) % 7 === 0 ? 0.12 : 0), 0);
          }
        // a clock that’s wrong
        for (let j = -7; j < 8; j++)
          for (let i = -7; i < 8; i++) {
            const q = Math.hypot(i, j);
            if (q < 7.6) s.lit(291 + i, 36 + j, q > 6.6 ? WOOD.dark : q > 5 ? WOOD.oak : LINEN, q > 6.6 ? 0 : q > 5 ? 0.66 - (i + j) * 0.05 : 0.86, 0);
          }
        for (let a = 0; a < 4; a++) s.dot(291 + [0, 4, 0, -4][a], 36 + [-4, 0, 4, 0][a], '#8a6a58');
        s.box(291, 33, 1, 4, LINE);
        s.box(291, 36, 3, 1, '#c43a20');
      },
      { cast: 2 },
    ],
    // what hangs off the ceiling. n: which hat and which colour
    hat: (n) => [
      19,
      12,
      8,
      3,
      (s) => {
        const C = [OAK, IRON, CLOTH.cream, DARK, CLOTH.teal, CLOTH.red, BLUE][n % 7];
        for (let j = 0; j < 3; j++) for (let i = -7 + (j === 1 ? 0 : 1); i <= 7 - (j === 1 ? 0 : 1); i++) s.lit(8 + i, 7 + j, C, 0.8 - j * 0.3 - i * 0.02, 0);
        for (let j = 0; j < 6; j++) for (let i = -4; i < 5; i++) if (j || Math.abs(i) < 4) s.lit(8 + i, 2 + j, j > 3 ? GOODS[n % 5] : C, 0.72 - i * 0.09 - (j === 0 && Math.abs(i) < 2 ? 0.4 : 0), 0);
      },
      { cast: 0 },
    ],
    cap: (n) => [
      16,
      11,
      6,
      2,
      (s) => {
        const C = [CLOTH.red, BLUE, CLOTH.teal][n % 3];
        for (let j = 0; j < 6; j++) for (let i = -4; i < 5; i++) if (j > 1 || Math.abs(i) < 4) s.lit(6 + i, 2 + j, i > -2 && i < 2 && j > 1 ? LINEN : C, 0.76 - i * 0.1, 0);
        for (let i = 2; i < 9; i++) for (const j of [6, 7]) s.lit(6 + i, 1 + j, C, j < 7 ? 0.7 : 0.1, 0);
      },
      { cast: 0 },
    ],
    thong: (n) => [
      9,
      15,
      4,
      2,
      (s) => {
        const C = [CLOTH.red, BLUE, CLOTH.teal][n % 3];
        for (let j = 0; j < 11; j++) for (let i = -2; i < 3; i++) if ((j > 0 && j < 10) || Math.abs(i) < 2) s.lit(4 + i, 2 + j, C, 0.8 - (i + 2) * 0.16, 0);
        for (const [x, y] of [
          [4, 4],
          [3, 5],
          [5, 5],
          [2, 6],
          [6, 6],
        ])
          s.lit(x, y, LINEN, 0.9, 0);
      },
      { cast: 0 },
    ],
    mug: () => [
      12,
      11,
      4,
      2,
      (s) => {
        s.drum(4, 9, 3, 6, STEEL, { ry: 1.4, inside: IRON });
        for (const [x, y] of [
          [8, 4],
          [9, 5],
          [9, 6],
          [8, 7],
        ])
          s.lit(x, y, STEEL, 0.5, 0);
      },
      { cast: 0 },
    ],
    // the beam along the front of a ceiling. n: how wide
    beam: (n) => [
      n,
      8,
      0,
      0,
      (s) => {
        s.bare = 1;
        for (let i = 0; i < n; i++) {
          [0.95, 0.66, 0.5, 0.36, 0.16, -1].forEach((v, j) => s.lit(i, j, WOOD.dark, i % 61 === 0 ? 0 : v + (j && v > 0 ? ROOM.grain(i, j, 2) : 0), 0));
          s.dot(i, 6, LINE);
        }
      },
      { cast: 0 },
    ],
    // a church roof’s brace, leaning in from the left or (n: 1) the right
    brace: (n) => [
      34,
      36,
      0,
      0,
      (s) => {
        for (let i = 0; i < 27; i++) {
          const x = n ? 30 - i : 3 + i,
            y = 31 - i;
          for (let j = -2; j < 4; j++) s.lit(x, y + j, WOOD.dark, j === -2 ? 0.92 : j === 3 ? 0.04 : 0.6 - j * 0.12 + ROOM.grain(i, j, 3) - (i % 13 === 0 ? 0.3 : 0), 0);
        }
      },
      { cast: 0 },
    ],

    // ---------- the homestead ----------
    // a small painted tile for each step you’ve finished. n: which
    tally: (n) => [
      9,
      10,
      0,
      0,
      (s) => {
        slab(s, 1, 1, 5, 6, [CLOTH.red, CORK, CLOTH.teal, CLOTH.gold][n % 4], 0.64);
        for (let i = 0; i < 5; i++) for (const j of [4, 5]) s.lit(1 + i, 1 + j, CLOTH.red, 0.34 - (j - 4) * 0.14, 0);
        s.dot(2, 2, '#fffaf0');
      },
      { cast: 1 },
    ],
    // what friends have given you, each in the place it would end up. n: who from
    gift: (n) => KEPT[n],
    // the lamp on the table, a hubcap, and bread on a plate
    // the opal pineapple, on its shelf. n: which way the colours are running
    pine: (n) => [
      19,
      16,
      0,
      0,
      (s) => {
        const C = [BLUE, GRASS, CLOTH.gold, CLOTH.plum, CLOTH.red];
        for (let i = 0; i < 11; i++) {
          const a = Math.PI + (i / 10) * Math.PI,
            r = 5 + (i % 2) * 2.4;
          s.bar(8, 9, 8 + Math.cos(a) * r, 9 + Math.sin(a) * r, 3, C[(i + n) % 5], 1);
        }
        s.ball(8, 10, 5, 4, C[n % 5], 0);
        for (let i = 0; i < 9; i++) s.lit(4 + ((i * 5) % 9), 7 + ((i * 3) % 6), C[(i + n * 2) % 5], i % 3 ? 0.6 : 0.98, 0);
      },
      { cast: 0 },
    ],
    hubcap: () => [
      15,
      15,
      0,
      0,
      (s) => {
        for (let j = -5; j < 6; j++)
          for (let i = -5; i < 6; i++) {
            const q = Math.hypot(i, j);
            if (q < 5.6) s.lit(6 + i, 6 + j, q < 1.8 ? INK.gold : STEEL, q > 4.5 ? (i + j < 0 ? 0.98 : 0.2) : 0.66 - (i + j) * 0.07 - (q > 3 && q < 4 ? 0.2 : 0), 0);
          }
      },
    ],
    ledge: (n) => [n + 3, 12, 0, 0, (s) => shelf(s, 1, 1, n), { cast: 2 }],
    // the curtains either side of the window, on their rod
    curtains: () => [
      42,
      36,
      0,
      0,
      (s) => {
        for (const [x, q] of [
          [3, 0],
          [29, 1],
        ])
          for (let j = 0; j < 28; j++) {
            const w = j < 19 ? 8 : j < 21 ? 6 : 8;
            for (let i = 0; i < w; i++) {
              const X = q ? x + 7 - i : x + i,
                fold = [0.86, 0.6, 0.3, 0.7, 0.84, 0.5, 0.26, 0.5][i],
                hem = j > 25;
              s.lit(X, 4 + j, hem ? CLOTH.red : CLOTH.gold, (hem ? 0.5 : fold) - (q ? 0.1 : 0) - (j < 2 ? 0.3 : 0), 0);
              // little red flowers
              if (!hem && (i + j * 3) % 17 === 3) s.lit(X, 4 + j, CLOTH.red, 0.6, 0);
              if (!hem && (i + j * 3) % 17 === 9) s.lit(X, 4 + j, CLOTH.cream, 0.95, 0);
            }
            if (j === 19 || j === 20) for (let i = 0; i < 6; i++) s.lit(q ? x + 7 - i : x + i, 4 + j, CLOTH.red, j === 19 ? 0.7 : 0.2, 0);
          }
        s.bar(1, 3, 38, 3, 3, WOOD.oak);
        for (const x of [1, 38]) s.ball(x, 3, 1.5, 2, INK.gold, 0);
      },
      { cast: 2 },
    ],
  };

  const made = {};
  A.hang = (k, n = 0) =>
    (made[k + n] ||= ((d) => {
      const im = hung(d[0], d[1], d[4], d[5]);
      im.mid = d[2];
      im.foot = d[3];
      return im;
    })(D[k](n)));
  A.hangs = Object.keys(D);
};
