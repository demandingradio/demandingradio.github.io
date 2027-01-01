// Outback: Longwater’s own way of building, to the rule in solid.js: brick and pale stone, slates, columns, domes, tall windows, iron lace, striped awnings, shop windows with things in them, flat roofs you can see the top of.
P.parts.artCountry.longwaterKit = (art) => {
  const { A, OUT, hash } = art,
    { solid, INK, shades, tone } = A,
    { hyp } = P;

  // ---------- what it’s all made of: six shades each, dark to light ----------
  const REDS = INK.brick,
    DEEP = shades('#4a231d', '#6f342b', '#8a4033', '#a2523f', '#bb6c54', '#d99478'),
    STONE = shades('#8a7350', '#b39c72', '#d2ba8c', '#e4cfa6', '#f0dfbd', '#fcf2d8'),
    SAND = shades('#7c5a34', '#a67d4c', '#c49c66', '#d9b27c', '#e8c998', '#f6dfb4'),
    ROSE = shades('#70392c', '#95533f', '#b56e56', '#c98066', '#d9967a', '#efb89c'),
    PALE = shades('#9a805a', '#bfa47a', '#dcc69c', '#f0dfbc', '#faf0d8', '#fffaf0'),
    LIME = shades('#a08a66', '#c4ac84', '#dcc8a2', '#f0e0c0', '#fbf0d8', '#fffaf0'),
    SLATE = shades('#3c4258', '#525a72', '#69728a', '#808aa2', '#9aa4ba', '#bcc6d8'),
    COPPER = shades('#2f5450', '#42706a', '#588c80', '#70a690', '#92c2a8', '#bcdcc4'),
    TILE = shades('#6a2f22', '#8c4230', '#aa5840', '#c67254', '#dc8e6c', '#f2b494'),
    GRN = shades('#3c5a4c', '#517462', '#698c78', '#83a48e', '#a0bca6', '#c4d8c4'),
    IRED = shades('#642c22', '#83402f', '#a0543e', '#ba6a50', '#d08668', '#eaaa8c'),
    GLASS = '#5f8f9c',
    MASONRY = new Map([
      [REDS, 'brick'],
      [DEEP, 'brick'],
      [ROSE, 'brick'],
      [STONE, 'stone'],
      [SAND, 'stone'],
    ]);

  // any one colour, made into six
  const kept = new Map(),
    ramp = (c) => {
      if (typeof c !== 'string') return c;
      let q = kept.get(c);
      if (!q) kept.set(c, (q = shades(...[0.46, 0.64, 0.82, 1, 1.16, 1.36].map((k) => tone(c, k)))));
      return q;
    };

  // a building w wide. h: how high its front is; up: how far its roof goes on above that; deep: how far back it goes
  const front = (w, h, up, deep, f) =>
      solid(
        w,
        h + up,
        (s) => {
          s.up = up;
          s.clean = 1;
          s.deep = deep;
          f(s);
        },
        w + h,
      ),
    small = (w, h, f, seed = w + h) => solid(w, h, (s) => ((s.clean = 1), f(s)), seed),
    // a flat patch of one colour, or a block of something, lit on its left and along its top
    box = (s, x, y, w, h, c) => {
      if (typeof c === 'string') return s.box(x, y, w, h, c);
      block(s, x, y, w, h, c);
    },
    block = (s, x, y, w, h, c, v = 0.62) => {
      const R = ramp(c);
      x = Math.round(x);
      y = Math.round(y);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++)
          s.lit(
            x + i,
            y + j,
            R,
            v +
              (j === 0 ? 0.32 : 0) +
              (i === 0 ? 0.2 : 0) -
              (i === w - 1 && w > 2 ? 0.28 : i > w - 4 && w > 8 ? 0.12 : 0) -
              (j === h - 1 && h > 3 ? 0.3 : 0) -
              (j / h) * 0.08,
            0.1,
          );
    },
    wall = (s, x, y, w, h, C, shade = 0) => s.wall(x, y, w, h, C, { kind: MASONRY.get(C) || 'board', shade, trim: 0 }),
    // what it stands on: y is the very bottom
    base = (s, x, y, w, C = STONE) => {
      for (let X = x - 1; X < x + w + 1; X++)
        for (let j = 0; j < 7; j++)
          s.lit(
            X,
            y - 7 + j,
            C,
            j === 0 ? 0.98 : j === 1 ? 0.74 : ((X - x + (j > 3 ? 6 : 0)) % 13 === 0 ? 0.1 : 0.4) - (j === 6 ? 0.24 : 0) - (X > x + w - 5 ? 0.12 : 0),
            0.1,
          );
    },
    // pale blocks up the corners
    quoins = (s, x, y, w, h, c = PALE) => {
      for (let j = 0; j < h; j++) {
        const n = ((j / 6) | 0) % 2 ? 4 : 6;
        for (const [a, v] of [
          [x, 0.72],
          [x + w - n, 0.46],
        ])
          for (let i = 0; i < n; i++) s.lit(a + i, y + j, c, v + (j % 6 === 0 ? 0.24 : j % 6 === 5 ? -0.32 : 0) + (i === 0 ? 0.1 : i === n - 1 ? -0.14 : 0), 0);
      }
    },
    // a ledge that sticks out: the top of it, its front, and the shadow it throws
    ledge = (s, x, y, w, h = 4, c = PALE) => {
      for (let X = Math.round(x); X < Math.round(x + w); X++) {
        for (let j = 0; j < h; j++) s.lit(X, y + j, c, j < Math.max(1, h >> 1) ? 0.98 : 0.62 - (X > x + w - 5 ? 0.16 : 0), 0);
        s.lit(X, y + h, c, 0.02, 0);
      }
      s.shadow(Math.round(x) + 1, y + h + 1, Math.round(w) - 1, h > 3 ? 3 : 2, 0.4);
    },
    // a post of the wall that stands out from it, and its shadow to the right
    pier = (s, x, y, w, h, c = PALE) => {
      c = ramp(c);
      x = Math.round(x);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) s.lit(x + i, y + j, c, 0.94 - (i / (w - 1)) * 0.6 - (j % 12 === 11 ? 0.12 : 0), 0.1);
        for (const k of [0, 1]) s.dim(x + w + k, y + j, 0.34 - k * 0.12);
      }
    },
    // ---------- windows and doors ----------
    // a tall window set back in a pale surround; top: 0 flat, 1 round, 2 pointed
    arch = (top, w) => (i) => {
      const u = Math.abs(i - (w - 1) / 2) / (w / 2);
      return top === 1 ? Math.sqrt(Math.max(0, 1 - u * u)) * (w / 2) : top === 2 ? (1 - u) * w * 0.9 : 0;
    },
    pane = (s, x, y, w, h, top = 0, trim = PALE, lit = 1) => {
      x = Math.round(x);
      const o = arch(top, w + 4),
        a = arch(top, w);
      for (let i = 0; i < w + 4; i++)
        for (let j = Math.round(-o(i)) - 2; j < h + 1; j++) s.lit(x - 2 + i, y + j, trim, i < 2 ? 0.86 : i > w + 1 ? 0.5 : j < 0 ? 0.9 : 0.6, 0);
      for (let i = 0; i < w; i++) {
        const e = Math.round(-a(i));
        for (let j = e; j < h; j++) {
          const z = (i + j + 40) % 15;
          if (i === 0 || j - e < 2) s.lit(x + i, y + j, INK.glass, 0.02, 0);
          else s.lit(x + i, y + j, INK.glass, 0.54 - (j / h) * 0.2 + (z > 4 && z < 7 ? 0.34 : z > 8 && z < 9.5 ? 0.22 : 0), 0.3);
          if (i > 0 && (i === w >> 1 || (j === h >> 1 && h > 9))) s.lit(x + i, y + j, trim, 0.76, 0);
        }
      }
      for (let i = -3; i < w + 3; i++) {
        s.lit(x + i, y + h, trim, 0.98, 0);
        s.lit(x + i, y + h + 1, trim, 0.7, 0);
        s.lit(x + i, y + h + 2, trim, 0.16, 0);
      }
      s.shadow(x - 2, y + h + 3, w + 5, 1, 0.34);
      if (lit && hash(x + 3, y + 7) > 0.36) s.windows.push([x, y, w, h]);
    },
    // a door with glass in the top; two: a pair of them. y: the top of it
    panel = (s, x, y, w, h, c, two = 0) => {
      const R = ramp(c);
      s.door(Math.round(x) - 1, y + h, w + 2, R, { h: h + 1, frame: PALE, pane: 1, two, step: 0 });
      s.shadow(Math.round(x) + 1, y + 1, w - 2, 2, 0.4);
    },
    // a shop’s window, with a light on inside and whatever f puts in it
    show = (s, x, y, w, h, f, back = '#54505c') => {
      const R = ramp(back);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const e = i === 0 || j === 0 ? 0.9 : i === w - 1 || j === h - 1 ? 0.5 : -1;
          if (e >= 0) s.lit(x + i, y + j, PALE, e, 0);
          else if (j > h - 6) s.lit(x + i, y + j, INK.wood, 0.62 - (j === h - 2 ? 0.3 : 0), 0.2);
          else s.lit(x + i, y + j, R, 0.5 - (j / h) * 0.12, 0.4);
        }
      s.wash(x + 1, y + 1, w - 2, h - 2, '#ffdc96', 0.3);
      if (f) f(x + 1, y + h - 3, w - 2);
      for (let i = 1; i < w - 1; i++) for (const j of [1, 2]) s.dim(x + i, y + j, 0.5);
      for (let j = 1; j < h - 1; j++) s.dim(x + 1, y + j, 0.5);
      // the light on the glass
      for (let j = 3; j < h - 1; j++) {
        for (const [a, b] of w > 34
          ? [
              [4, 4],
              [(w >> 1) + 5, 3],
            ]
          : [[3, 3]]) {
          const q = x + a + ((h - j) >> 1);
          if (q + b < x + w - 1) s.wash(q, y + j, b, 1, '#eafaf4', 0.36);
        }
      }
      for (let i = -1; i < w + 1; i++) {
        s.lit(x + i, y + h, PALE, 0.98, 0);
        s.lit(x + i, y + h + 1, PALE, 0.2, 0);
      }
      s.windows.push([x + 1, y + 1, w - 2, h - 2]);
    },
    // a big dark opening: you see a bit of the floor. y: the top of it
    dark = (s, x, y, w, h) => s.bay(x, y + h, w, h, { frame: INK.wood, floor: INK.stone }),
    // big sliding doors of upright boards, on a rail
    slider = (s, x, y, w, h, c) => {
      const R = ramp(c);
      for (let i = -3; i < w + 3; i++) for (let j = 0; j < 3; j++) s.lit(x + i, y - 4 + j, INK.gal, j === 0 ? 0.95 : 0.4 - j * 0.12, 0);
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const d = (i / w) * h,
            b = Math.abs(j - d) < 2.2 || j < 3 || j > h - 4 || i < 3 || i > w - 4;
          s.lit(x + i, y + j, R, b ? 0.78 - (i > w - 4 || j > h - 4 ? 0.3 : 0) : 0.5 + [-0.26, 0.12, 0, 0, 0, -0.04][i % 6], 0.1);
        }
      s.shadow(x, y, w, 3, 0.4);
      for (let j = 0; j < h; j++) for (const k of [0, 1]) s.dim(x + w + k, y + j, 0.34);
    },
    // ---------- iron, canvas and lace ----------
    // posts, and iron lace between them, like a doily
    lace = (s, x, y, w, h, gap, c = PALE) => {
      const R = ramp(c),
        n = Math.max(1, Math.round(w / gap));
      for (let i = 0; i < w; i++) {
        const u = ((i % (w / n)) / (w / n)) * 2 - 1,
          d = Math.round(3 + 6 * u * u);
        for (let j = 0; j < d; j++) if ((i + j) % 2 || !j || j === d - 1) s.lit(x + i, y + j, R, 0.94 - j * 0.05, 0);
      }
      for (let i = 0; i <= n; i++) s.post(Math.round(x + (i * (w - 3)) / n), y, y + h, R);
    },
    railing = (s, x, y, w, c = PALE) => {
      const R = ramp(c);
      for (let i = 0; i < w; i++) {
        s.lit(x + i, y, R, 0.98, 0);
        s.lit(x + i, y + 1, R, 0.36, 0);
        s.lit(x + i, y + 8, R, 0.8, 0);
        if (i % 3 === 1) for (let j = 2; j < 8; j++) s.lit(x + i, y + j, R, (i + j) % 6 === 1 ? 0.98 : 0.7, 0);
      }
    },
    // an awning in two colours, sloping down over the path
    awning = (s, x, y, w, h, [a, b]) => {
      s.lean(x, y, w, h - 4, { stripe: [ramp(a), ramp(b), 6], flare: 2 });
      s.shadow(x + 2, y + h, w - 3, 5, 0.42);
    },
    // ---------- tops ----------
    slates = (s, x, y, w, h, inn, C = SLATE, trim = PALE) => s.roof(x, y + h, w, h, { ink: C, hl: inn, hr: inn, rust: 'slate', trim }),
    iron = (s, x, y, w, h, C = INK.gal, o = {}) => s.roof(x, y + h, w, h, { ink: C, rust: 0.05, ...o }),
    // a flat roof, seen from above: the walls coming up round it, and their shadow on it. y: where the front of the building starts
    top = (s, x, y, w, d, C = STONE, floor = INK.grey) => {
      for (let j = 0; j < d; j++)
        for (let i = 0; i < w; i++) {
          const X = x + i,
            Y = y - d + j;
          if (i < 3 || i > w - 4 || j < 3) s.lit(X, Y, C, i > w - 4 ? 0.8 : 0.96, 0);
          else if (j < 8)
            s.lit(X, Y, C, j === 3 ? 0.06 : 0.4, 0.2); // the inside of the back wall
          else if (i < 9 - (j < 12 ? 3 : 0))
            s.lit(X, Y, floor, 0.16, 0.2); // and the left one’s shadow
          else s.lit(X, Y, floor, 0.56 + (i % 26 === 0 || j % 15 === 14 ? -0.16 : 0) + (hash((i / 26) | 0, (j / 15) | 0) - 0.5) * 0.1, 0.3);
        }
    },
    // the top of a front: 0 straight, 1 a gable, 2 a curve, 3 steps. y: where the straight part of it is
    crown = (s, x, y, w, kind, C) => {
      const up = (u) =>
          kind === 1
            ? Math.max(0, 1 - Math.abs(u) * 1.8) * 13
            : kind === 2
              ? Math.sqrt(Math.max(0, 1 - (u * 1.5) ** 2)) * 12
              : kind === 3
                ? Math.abs(u) < 0.34
                  ? 10
                  : Math.abs(u) < 0.6
                    ? 5
                    : 0
                : 0,
        at = (i) => y - Math.round(up((i / (w - 1)) * 2 - 1));
      s.wall(x, y - 14, w, 18, C, { kind: MASONRY.get(C), shade: 0, trim: 0, dust: 0, rake: (X) => at(X - x) });
      for (let i = 0; i < w; i++) {
        const e = at(i);
        for (let j = 0; j < 4; j++) s.lit(x + i, e - 3 + j, PALE, j < 2 ? 0.99 : 0.6 - (i > w * 0.6 ? 0.1 : 0), 0);
        s.lit(x + i, e + 1, PALE, 0.02, 0);
        for (const j of [2, 3]) s.dim(x + i, e + j, 0.34);
      }
      for (const q of [x, x + w - 7]) {
        s.crate(q, y - 10, 7, 3, 8, PALE, { slats: 0 });
        s.ball(q + 3, y - 12, 2, 2, PALE);
      }
    },
    column = (s, x, y, h, w = 8) => {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const u = (i / (w - 1)) * 2 - 1;
          s.lit(x + i, y + j, STONE, 0.78 - Math.abs(u + 0.4) * 0.42 - (i % 3 === 2 ? 0.08 : 0), 0.2);
        }
        for (const k of [0, 1, 2]) s.dim(x + w + k, y + j, 0.38 - k * 0.1);
      }
      for (const q of [y, y + h - 5]) block(s, x - 2, q, w + 4, 5, PALE, 0.66);
    },
    // the pointed front of a porch or a hall, its roof running back from it. y: its point
    pediment = (s, x, y, w, h, C = STONE, { back = 22, ink = SLATE, rust = 'slate' } = {}) => {
      s.gable(Math.round(x), y + h, w, h, back, {
        ink,
        rust,
        trim: PALE,
        lip: 4,
        wall: (rake) => s.wall(Math.round(x) + 3, y, w - 6, h + 1, C, { kind: MASONRY.get(C), rake, shade: 0, trim: 0, dust: 0 }),
      });
      ledge(s, x - 1, y + h - 1, w + 2, 5);
    },
    steps = (s, x, y, w, n) => {
      for (let i = 0; i < n; i++)
        for (let X = x - i * 3; X < x + w + i * 3; X++) {
          s.lit(X, y + i * 3, STONE, 0.96, 0);
          s.lit(X, y + i * 3 + 1, STONE, 0.8, 0);
          s.lit(X, y + i * 3 + 2, STONE, 0.26, 0);
        }
    },
    flag = (s, x, y, h, c) => {
      const R = ramp(c);
      for (let j = 0; j < h; j++) {
        s.lit(x, y + j, INK.white, 0.95, 0);
        s.lit(x + 1, y + j, INK.white, 0.2, 0);
      }
      for (let i = 0; i < 14; i++)
        for (let j = 0; j < 8; j++)
          s.lit(x + 2 + i, y + 1 + j + Math.round(Math.sin(i / 2.4)), i < 4 ? INK.white : R, 0.62 + Math.cos(i / 2.4) * 0.26 - (j === 7 ? 0.2 : 0), 0);
    },
    // y: the top of it
    dome = (s, cx, y, r, h, C) => {
      for (let j = 0; j < h + 4; j++)
        for (let i = -r; i <= r; i++) {
          const q = Math.sqrt(Math.max(0, 1 - ((h - Math.min(j, h)) / (h + 0.5)) ** 2)) * r;
          if (Math.abs(i) > q || (j > h && j - h > Math.sqrt(1 - (i / (r + 0.1)) ** 2) * 4)) continue;
          const u = i / (q || 1);
          s.lit(cx + i, y + j, C, 0.66 - u * 0.4 - (j / h) * 0.12 - (Math.abs((u * 3) % 1) < 0.12 ? 0.14 : 0), 0.3);
        }
      s.drum(cx, y + 1, 3, 4, C, { ry: 1.4 });
      for (let j = 0; j < 7; j++) s.lit(cx, y - 10 + j, INK.gold, 0.9, 0);
      s.ball(cx, y - 8, 1.5, 1.5, INK.gold);
    },
    // anything round, seen flat on: an edge, and a face lit from the left
    round = (s, x, y, r, c, d = OUT) => {
      const R = ramp(c);
      for (let j = -r; j <= r; j++) {
        const q = Math.round(Math.sqrt(r * r - j * j + 0.5));
        for (let i = -q; i <= q; i++) {
          if (Math.abs(i) === q || Math.abs(j) === r) s.dot(Math.round(x) + i, Math.round(y) + j, d);
          else s.lit(Math.round(x) + i, Math.round(y) + j, R, 0.62 - ((i + j) / (r * 2)) * 0.4, 0.2);
        }
      }
    },
    clock = (s, cx, cy, r) => {
      round(s, cx, cy, r + 3, PALE);
      round(s, cx, cy, r, '#fffaf0');
      for (let i = 0; i < 12; i++)
        s.box(Math.round(cx + Math.sin((i / 6) * Math.PI) * (r - 2)), Math.round(cy - Math.cos((i / 6) * Math.PI) * (r - 2)), 1, 1, OUT);
      s.box(cx, cy - r + 3, 1, r - 2, OUT);
      s.box(cx, cy, r - 3, 1, OUT);
      for (let i = -r + 2; i < r - 2; i++) s.dim(cx + i, cy - r + 1, 0.4);
    },
    // where the name goes: the middle, the top, and what sort (see js/longwater/draw-things.js)
    name = (s, x, y, k = 0) => (s.sign = [x, y, k]),
    // a painted board for a name to go on, standing out from the wall
    board = (s, x, y, w, h, c) => {
      block(s, x, y, w, h, c, 0.56);
      for (let i = 0; i < w; i++) s.lit(x + i, y, ramp(c), 0.99, 0);
      for (let j = 0; j < h; j++) (s.dot(x - 1, y + j, OUT), s.dot(x + w, y + j, OUT));
      for (let i = 0; i < w; i++) s.dot(x + i, y + h, OUT);
      s.shadow(x, y + h + 1, w + 1, 2, 0.4);
    };

  Object.assign(art, {
    solid,
    INK,
    shades,
    hyp,
    tone,
    REDS,
    DEEP,
    STONE,
    SAND,
    ROSE,
    PALE,
    LIME,
    SLATE,
    COPPER,
    TILE,
    GRN,
    IRED,
    GLASS,
    ramp,
    front,
    small,
    box,
    block,
    wall,
    base,
    quoins,
    ledge,
    pier,
    pane,
    panel,
    show,
    dark,
    slider,
    lace,
    railing,
    awning,
    slates,
    iron,
    top,
    crown,
    column,
    pediment,
    steps,
    flag,
    dome,
    round,
    clock,
    name,
    board,
  });
};
