// Outback: tables, shelves, counters and lamps aboard the train, each made to fit its place (see train-seats.js).
P.parts.artCountry.trainThings = (art) => {
  const { A, trainKit } = art,
    { INK } = A,
    { C, T, thing, hash } = trainKit;

  const OUTL = '#3f2824',
    SPINE = ['#8c2f2a', '#2f4f5c', '#5a6b3a', '#c49a4a', '#6a4668', '#d8c8a0', '#40302c', '#b0623c'],
    // books standing in a row, b high, their feet at z
    books = (s, x, y, z, w, b, seed) => {
      for (let i = 0, a = 0; a < w - 1; i++) {
        const q = Math.min(2 + ((hash(i, seed) * 2.4) | 0), w - a),
          h = b - ((hash(i, seed + 4) * 3) | 0),
          c = SPINE[(hash(i, seed + 8) * 8) | 0];
        if (hash(i, seed + 2) > 0.06) {
          s.box(x + a + 2, s.Y(y, z + h), q, h, c);
          s.box(x + a + 2, s.Y(y, z + h), 1, h, A.tone(c, 1.35));
          if (q > 2) s.box(x + a + 2, s.Y(y, z + h - 2), q - 1, 1, '#e8c874');
        }
        a += q;
      }
    },
    // a case with shelves in its front, filled by row(x, z, w, height, n)
    shelves = (w, d, h, n, row, ink = C.HOG) =>
      thing(w, d, h, (s) => {
        s.B(0, 0, 0, w, d, h, ink);
        const g = (h - 3) / n,
          bays = Math.max(1, Math.round(w / 44));
        for (let i = 0; i < n; i++)
          for (let b = 0; b < bays; b++) {
            const x = Math.round((b * w) / bays) + 2,
              a = Math.round(((b + 1) * w) / bays) - 1 - x,
              z = Math.round(2 + i * g),
              H = Math.round(g) - 2;
            for (let j = 0; j < H; j++) for (let q = 0; q < a; q++) s.lit(x + q + 2, s.Y(d, z + H - j), C.HOG, j < 2 ? 0 : 0.16, 0);
            row(s, x, d, z, a, H, i * 7 + b * 3);
            for (let q = 0; q < a; q++) s.dim(x + q + 2, s.Y(d, z + H), 0.5);
          }
        for (let i = 0; i < w; i++) s.lit(i + 2, s.Y(d, h), INK.gold, 0.6, 0);
      }),
    // flat-topped, panelled in front
    counter = (w, d, h, ink = C.HOG, top = ink, f = () => {}) =>
      thing(w, d, h + 12, (s) => {
        s.B(0, 0, 0, w, d, h - 2, ink);
        const n = Math.max(1, Math.round(w / 26));
        for (let p = 0; p < n; p++)
          for (let j = 3; j < h - 4; j++)
            for (let i = 3; i < w / n - 3; i++)
              s.lit(Math.round((p * w) / n + i) + 2, s.Y(d, j), ink, j === h - 5 || i === 3 ? 0.16 : j === 3 || i >= w / n - 4 ? 0.82 : 0.5, 0);
        s.B(0, 0, h - 2, w, d, 2, top);
        f(s);
      }),
    // four legs and a top
    table = (w, d, h, ink = C.HOG, f = () => {}, up = 14) =>
      thing(w, d, h + up, (s) => {
        s.legs(1, 0, w - 2, d, h - 2, ink);
        s.B(0, 0, h - 2, w, d, 2, ink);
        f(s, h);
      }),
    // a little lamp with a white shade
    lamp = (s, x, y, z) => {
      s.bar(x + 2, s.Y(y, z + 5), x + 2, s.Y(y, z), 1, INK.gold);
      s.cone(x + 2, s.Y(y, z + 5), 4, 1.5, 6, INK.cream);
    },
    glass = (s, x, y, z, c = '#d8ecec') => {
      s.box(x + 2, s.Y(y, z + 4), 2, 3, c);
      s.box(x + 2, s.Y(y, z + 4), 1, 1, '#ffffff');
    },
    bottles = (s, x, y, z, w, h, seed) => {
      for (let a = 1, i = 0; a < w - 2; a += 4, i++) {
        const c = ['#4a7a4c', '#a8622c', '#d8d0b8', '#7a2c30', '#c49a3c', '#3f6a80'][(hash(i, seed) * 6) | 0],
          b = Math.min(h - 1, 6 + ((hash(i, seed + 3) * 4) | 0));
        s.box(x + a + 2, s.Y(y, z + b - 2), 3, b - 2, c);
        s.box(x + a + 3, s.Y(y, z + b), 1, 2, c);
        s.box(x + a + 2, s.Y(y, z + b - 2), 1, b - 3, A.tone(c, 1.5));
      }
    };

  Object.assign(T, {
    table: (w, d, f, car) =>
      car === 9
        ? thing(w, d, 24, (s) => {
            // a white cloth to the floor, laid for dinner
            s.B(0, 0, 0, w, d, 10, C.LINEN);
            for (let i = 3; i < w; i += 5) s.box(i + 2, s.Y(d, 7), 1, 7, '#cdbea4');
            for (const y of w > 21 ? [5, d - 4] : [d - 4]) {
              s.ball(7, s.Y(y, 10), 2.6, 1.8, C.WHITE, 0);
              s.ball(w - 4, s.Y(y, 10), 2.6, 1.8, C.WHITE, 0);
              glass(s, 9, y, 10);
            }
            lamp(s, w / 2, 4, 10);
          })
        : table(w, d, 9, C.HOG, (s, h) => {
            if (car === 3)
              for (const [x, y] of [
                [8, 7],
                [22, 14],
                [34, 8],
              ])
                s.R(x, y, h, 3, 2, C.WHITE, { ry: 1.8, inside: INK.wood });
            else if (car >= 4 && car <= 8) lamp(s, w / 2, 5, h);
            else if (w > 14) {
              glass(s, 4, d / 2, h);
              s.box(w - 6, s.Y(d / 2, h), 6, 4, '#e4d8c0');
              s.box(w - 5, s.Y(d / 2 + 1, h), 4, 1, '#8c2f2a');
            }
          }),
    cardTable: (w, d) =>
      table(w, d, 10, C.HOG, (s, h) => {
        for (let j = 2; j < d - 2; j++) for (let i = 2; i < w - 2; i++) s.lit(i + 2, s.Y(j, h), C.FELT, 0.56 - (i / w) * 0.14, 0.2);
        for (const [x, y] of [
          [7, 5],
          [11, 6],
          [20, 11],
          [30, 16],
          [33, 5],
        ])
          s.T(x, y, h, 3, 4, '#fffaf0');
      }),
    poker: (w, d) =>
      thing(w, d, 12, (s) => {
        s.B(w / 2 - 9, d / 2 - 3, 0, 18, 8, 7, C.HOG);
        for (let k = 0; k < 3; k++)
          for (let j = 0; j < d; j++)
            for (let i = 0; i < w; i++)
              if (((i - w / 2) / (w / 2)) ** 4 + ((j - d / 2) / (d / 2)) ** 4 < 1) s.lit(i + 2, s.Y(j, 7 + k), C.HOG, 0.3 + k * 0.28, 0);
        for (let j = 0; j < d; j++)
          for (let i = 0; i < w; i++)
            if (((i - w / 2) / (w / 2 - 3)) ** 4 + ((j - d / 2) / (d / 2 - 3)) ** 4 < 1) s.lit(i + 2, s.Y(j, 9), C.FELT, 0.58 - (i / w) * 0.16, 0.2);
        for (let i = 0; i < 5; i++) s.T(20 + i * 5, d / 2 - 2, 9, 3, 4, i < 3 ? '#fffaf0' : '#a83a34');
        for (const [x, y, c] of [
          [10, 9, '#c03c38'],
          [14, 11, '#3f62a0'],
          [48, 9, '#e8c058'],
          [44, 19, '#c03c38'],
          [13, 20, '#fff6e0'],
        ])
          (s.R(x, y, 9, 2, 2, C.STEEL, { ry: 1 }), s.T(x - 1, y - 1, 11, 3, 1, c));
      }),
    chess: (w, d) =>
      table(w, d, 10, C.HOG, (s, h) => {
        for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) s.T(2 + i * 2, 2 + j * 2, h, 2, 2, (i + j) & 1 ? '#6a3a2c' : '#ecd6a8');
        for (const [x, y, c] of [
          [2, 4, '#fffaf0'],
          [6, 3, '#fffaf0'],
          [10, 5, '#fffaf0'],
          [4, 11, '#241c22'],
          [8, 12, '#241c22'],
          [12, 10, '#241c22'],
        ])
          s.box(x + 2, s.Y(y, h + 3), 2, 4, c);
      }),
    backgammon: (w, d) =>
      table(w, d, 10, C.HOG, (s, h) => {
        s.T(2, 2, h, w - 4, d - 4, '#3f6a4c');
        for (let i = 0; i < 8; i++) for (const y of [2, d - 7]) s.T(3 + i * 2, y, h, 1, 5, i & 1 ? '#a83a34' : '#ecd6a8');
        s.T(w / 2, 2, h, 1, d - 4, '#4f2822');
        for (const [x, y, c] of [
          [4, 4, '#fffaf0'],
          [7, 12, '#241c22'],
          [15, 4, '#241c22'],
          [13, 13, '#fffaf0'],
        ])
          s.T(x, y, h, 2, 2, c);
      }),
    // the jigsaw: a train in the snow, all but one piece
    jigsaw: (w, d) =>
      table(w, d, 10, C.HOG, (s, h) => {
        const a = w - 4,
          b = d - 6;
        for (let j = 0; j < b; j++)
          for (let i = 0; i < a; i++) {
            const m = 5 + Math.abs(((i + 3) % 14) - 7) * 0.9,
              c =
                j < m
                  ? '#8fbcd8'
                  : j < m + 3
                    ? '#ffffff'
                    : j < b * 0.58
                      ? hash(i, j) > 0.6
                        ? '#5c7a78'
                        : '#7f9c9c'
                      : j < b * 0.58 + 4
                        ? i > 3 && i < a - 2
                          ? j < b * 0.58 + 2
                            ? '#e8d6a8'
                            : '#8c2024'
                          : '#dce8ee'
                        : hash(i >> 1, j) > 0.86
                          ? '#c4d6e2'
                          : '#f2f8fa';
            s.T(2 + i, 2 + j, h, 1, 1, c);
          }
        for (let i = 4; i < a; i += 5) for (let j = 1; j < b; j += 3) s.dim(4 + i, s.Y(2 + j, h), 0.14);
        // the gap, and the piece
        s.T(2 + ((a * 0.6) | 0), 2 + ((b * 0.62) | 0), h, 3, 3, '#4f2822');
        s.T(w - 7, d - 3, h, 3, 2, '#8c2024');
      }),
    toy: (w, d) =>
      table(w, d, 9, C.HOG, (s, h) => {
        for (let j = 1; j < d - 1; j++) for (let i = 1; i < w - 1; i++) s.lit(i + 2, s.Y(j, h), INK.leaf, 0.5 + (hash(i, j) - 0.5) * 0.12, 0.3);
        for (let t = 0; t < 90; t++)
          s.T(
            Math.round(w / 2 + Math.cos(t / 14.3) * (w / 2 - 6)),
            Math.round(d / 2 + Math.sin(t / 14.3) * (d / 2 - 5)),
            h,
            1,
            1,
            t % 3 ? '#8a7a70' : '#5a4640',
          );
        s.heap(18, s.Y(17, h), 8, 9, INK.stone, 0.2);
        for (const x of [28, 34]) s.B(x, 11, h, 4, 3, 4, INK.brick);
        s.ball(41, s.Y(13, h + 2), 2.4, 3, INK.leaf);
      }),
    map: (w, d) =>
      table(w, d, 10, C.HOG, (s, h) => {
        s.T(2, 2, h, w - 4, d - 4, '#ecd6a8');
        for (let j = 2; j < d - 2; j++)
          for (let i = 2; i < w - 2; i++) if (Math.sin(i / 6) * 3 + Math.sin(i / 3.1 + 2) + d / 2 > j) s.T(i, j, h, 1, 1, '#a8c8c4');
        s.box(5, s.Y(d - 5, h), w - 9, 1, '#a83a34');
        s.T(w - 8, 3, h, 3, 3, '#c49a4a');
      }),
    lamp: (w, d) =>
      thing(w, d, 34, (s) => {
        s.R(w / 2, d - 1, 0, 3, 1, INK.gold, { ry: 1.4 });
        s.bar(w / 2 + 2, s.Y(d - 2, 22), w / 2 + 2, s.Y(d - 2, 0), 1, INK.gold);
        s.cone(w / 2 + 2, s.Y(d - 2, 22), w / 2 + 1, 2, 9, INK.cream);
      }),
    books: (w, d) => shelves(w, d, 38, 4, (s, x, y, z, a, h, n) => books(s, x, y, z, a, h - 1, n + w)),
    lowbooks: (w, d) => shelves(w, d, 16, 1, (s, x, y, z, a, h, n) => books(s, x, y, z, a, h - 1, n + w + 40)),
    gameShelf: (w, d) =>
      thing(w, d, 40, (s) => {
        s.B(0, 0, 0, w, d, 15, C.HOG);
        for (let i = 0; i < w - 6;) {
          const q = 8 + ((hash(i, 5) * 8) | 0),
            c = SPINE[(hash(i, 9) * 8) | 0];
          if (i + q > w - 5) break;
          for (const z of [3, 7]) {
            s.box(i + 5, s.Y(d, z + 3), q - 1, 3, A.tone(c, z === 3 ? 1 : 1.2));
            s.box(i + 5, s.Y(d, z + 3), q - 1, 1, '#fff0d0');
          }
          i += q;
        }
        // the television, and the cartridges beside it
        const x = Math.round(w * 0.42);
        s.B(x, 0, 15, 34, d - 1, 22, C.INKY);
        for (let j = 0; j < 17; j++)
          for (let i = 0; i < 24; i++)
            s.lit(x + 5 + i, s.Y(d - 1, 34 - j), INK.glass, 0.5 - Math.hypot(i - 9, j - 7) * 0.02 + ((i + j) % 9 < 2 ? 0.2 : 0), 0.2);
        for (const z of [31, 27]) s.box(x + 32, s.Y(d - 1, z), 2, 2, '#c8c0b0');
        for (let i = 0; i < 7; i++) s.B(x + 40 + i * 4, 2, 15, 3, 4, 5, i & 1 ? C.STEEL : INK.paint);
        s.R(24, 7, 15, 4, 5, INK.gold);
        books(s, 40, d - 1, 15, 24, 8, 77);
      }),
    shuffle: (w, d) =>
      table(w, d, 10, C.HOG, (s, h) => {
        for (let j = 2; j < d - 2; j++)
          for (let i = 3; i < w - 3; i++) s.lit(i + 2, s.Y(j, h), C.CEDAR, 0.76 - (j % 4 === 0 ? 0.12 : 0) + (hash(i >> 3, j) - 0.5) * 0.08, 0.1);
        for (const x of [14, 26, 38, w - 14, w - 26, w - 38]) s.T(x, 2, h, 1, d - 4, '#7c2c2c');
        for (const [x, y, c] of [
          [20, 5, INK.navy],
          [31, 9, INK.paint],
          [70, 7, INK.navy],
          [w - 9, 5, INK.paint],
          [w - 9, 10, INK.navy],
        ])
          s.R(x, y, h, 2.4, 1, c, { ry: 1.6 });
      }),
    bar: (w, d) =>
      counter(w, d, 14, C.HOG, INK.brick, (s) => {
        for (let i = 0; i < w; i++) for (const k of [0, 1]) s.lit(i + 2, s.Y(d + 0, 3 - k), INK.gold, k ? 0.3 : 0.9, 0);
        for (let i = 0; i < 12; i++) if (hash(i, 6) > 0.35) glass(s, 14 + i * 25, (6 + hash(i, 7) * 5) | 0, 14, i % 3 ? '#d8ecec' : '#d8a048');
        const x = Math.round(w * 0.46);
        for (const q of [0, 5, 10]) s.bar(x + q, s.Y(5, 22), x + q, s.Y(5, 14), 2, INK.gold);
        s.B(x - 4, 3, 20, 18, 3, 2, INK.gold);
      }),
    backBar: (w, d) => shelves(w, d, 36, 3, (s, x, y, z, a, h, n) => bottles(s, x, y, z, a, h, n)),
    sinks: (w, d) =>
      counter(w, d, 13, C.STEEL, C.STEEL, (s) => {
        for (const x of [12, 40]) {
          for (let j = 3; j < d - 3; j++) for (let i = 0; i < 20; i++) s.lit(x + i + 2, s.Y(j, 13), C.STEEL, j < 5 ? 0.02 : 0.24, 0);
          s.bar(x + 11, s.Y(3, 19), x + 11, s.Y(3, 13), 1, C.STEEL);
        }
        for (let i = 0; i < 5; i++) s.R(76 + i * 3, 11, 13 + i, 5, 1, C.WHITE, { ry: 2.6 });
        s.B(100, 5, 13, 22, 9, 2, C.CEDAR);
        s.R(107, 11, 15, 3, 2, INK.gold, { ry: 1.8 });
        s.box(116, s.Y(11, 16), 8, 1, '#eef4f2');
      }),
    range: (w, d) =>
      counter(w, d, 13, C.INKY, C.INKY, (s) => {
        for (const x of [10, 24, 38, 50]) s.R(x, 9, 13, 5, 1, C.STEEL, { ry: 2.8, inside: INK.paint });
        s.R(10, 10, 14, 5, 6, INK.gold, { ry: 2.6, inside: INK.gold });
        s.R(38, 10, 14, 5, 5, C.STEEL, { ry: 2.6, inside: INK.paint });
        for (const x of [6, 32]) s.box(x + 2, s.Y(d, 8), 18, 1, '#eef4f2');
        for (let i = 0; i < 6; i++) s.box(8 + i * 9, s.Y(d, 11), 2, 1, '#d8ba6a');
      }),
    coldStore: (w, d) =>
      thing(w, d, 36, (s) => {
        s.B(0, 0, 0, w, d, 35, C.STEEL);
        for (const x of [1, w / 2]) {
          for (let j = 3; j < 32; j++)
            for (const [i, v] of [
              [2, 0.2],
              [Math.round(w / 2) - 3, 0.9],
            ])
              s.lit(Math.round(x + i) + 2, s.Y(d, j), C.STEEL, v, 0);
          s.box(Math.round(x + w / 2 - 8), s.Y(d, 21), 2, 8, '#55565e');
        }
      }),
    desk: (w, d, f, car) =>
      table(w, d, 10, C.HOG, (s, h) => {
        s.T(4, 3, h, 8, Math.max(3, d - 7), '#fffaf0');
        s.T(5, 4, h, 5, 1, '#8a8078');
        s.box(w - 5, s.Y(5, h + 3), 3, 3, '#2f4f5c');
        lamp(s, w - 7, 4, h);
      }),
    typewriter: (w, d) =>
      table(w, d, 10, C.HOG, (s, h) => {
        s.B(14, 3, h, 17, 9, 4, C.INKY);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) s.T(16 + i * 2 + (j & 1), 8 + j, h + 3, 1, 1, '#e8e0d0');
        s.box(18, s.Y(3, h + 11), 12, 8, '#fffaf0');
        for (const k of [9, 7]) s.box(20, s.Y(3, h + k), 8 - (k & 3), 1, '#8a8078');
        s.B(13, 2, h + 3, 20, 2, 2, C.STEEL);
        s.B(35, 4, h, 7, 8, 2, C.LINEN);
      }),
    computer: (w, d) =>
      table(
        w,
        d,
        10,
        C.HOG,
        (s, h) => {
          s.B(10, 1, h, 22, 9, 3, INK.cream);
          s.B(12, 1, h + 3, 18, 8, 13, INK.cream);
          s.box(16, s.Y(9, h + 14), 12, 9, '#1c2a22');
          for (const [k, n] of [
            [12, 7],
            [10, 5],
            [8, 8],
          ])
            s.box(17, s.Y(9, h + k), n, 1, '#7fe89c');
          s.B(11, 11, h, 20, 3, 1, INK.cream);
          for (let i = 0; i < 4; i++) s.B(38, 3, h + i * 2, 8, 7, 1, [C.INKY, INK.paint, C.STEEL, INK.navy][i]);
        },
        20,
      ),
    bookstand: (w, d) =>
      table(w, d, 11, C.HOG, (s, h) => {
        s.T(3, 3, h, w - 7, d - 7, '#fffaf0');
        s.T(w / 2, 3, h, 1, d - 7, '#b0a089');
        for (let j = 5; j < d - 6; j += 2) for (const x of [5, w / 2 + 2]) s.T(x, j, h, w / 2 - 6, 1, '#b8ac98');
      }),
    globe: (w, d) =>
      thing(w, d, 22, (s) => {
        s.legs(3, 2, w - 6, d - 4, 7);
        s.R(w / 2, d - 3, 7, w / 2 - 1, 2, INK.gold, { ry: 4 });
        s.ball(w / 2 + 2, s.Y(d - 5, 13), 6, 7, INK.navy, 0.1);
        for (const [x, y] of [
          [-3, -2],
          [-2, -1],
          [-3, 0],
          [1, 1],
          [2, 2],
          [2, 0],
          [-1, -4],
          [3, -2],
        ])
          s.box(w / 2 + 2 + x, s.Y(d - 5, 13) + y, 2, 1, '#9cb468');
      }),
    clock: (w, d) =>
      thing(w, d, 42, (s) => {
        s.B(0, 0, 0, w, d, 10, C.HOG);
        s.B(1, 1, 10, w - 2, d - 2, 18, C.HOG);
        s.B(0, 0, 28, w, d, 12, C.HOG);
        s.ball(w / 2 + 2, s.Y(d, 33), 3, 3, C.LINEN, 0);
        s.box(w / 2 + 2, s.Y(d, 35), 1, 3, OUTL);
        s.box(4, s.Y(d - 1, 25), w - 4, 12, '#281a20');
        s.box(w / 2 + 2, s.Y(d - 1, 24), 1, 8, '#e8c058');
        s.box(w / 2 + 1, s.Y(d - 1, 17), 3, 2, '#e8c058');
      }),
    cabinet: (w, d) =>
      shelves(w, d, 26, 2, (s, x, y, z, a, h, n) => {
        for (let i = 1; i < a - 2; i += 5) s.box(x + i + 2, s.Y(y, z + 4), 3, 4, ['#e8c058', '#d8ecec', '#a8c8c4', '#d8a0a0'][(i + n) % 4]);
        s.box(x + 3, s.Y(y, z + h - 1), 1, h - 2, '#cfe4e4');
      }),
    wardrobe: (w, d) =>
      thing(w, d, 36, (s) => {
        s.B(0, 0, 0, w, d, 34, C.HOG);
        s.box(w / 2 + 2, s.Y(d, 32), 1, 30, '#33191a');
        for (const x of [w / 2, w / 2 + 3]) s.box(x, s.Y(d, 18), 1, 2, '#ecc058');
      }),
    locker: (w, d) =>
      thing(w, d, 34, (s) => {
        s.B(0, 0, 0, w, d, 33, C.TILE);
        const n = Math.round(w / 12);
        for (let i = 0; i < n; i++) {
          const x = Math.round((i * w) / n) + 2;
          s.box(x, s.Y(d, 31), 1, 30, '#4c7478');
          for (const z of [28, 26]) s.box(x + 4, s.Y(d, z), 5, 1, '#4c7478');
          s.box(x + 9, s.Y(d, 17), 1, 3, '#eef4f2');
        }
      }),
    reception: (w, d) =>
      counter(w, d, 14, C.CEDAR, C.TILE, (s) => {
        s.R(8, 9, 14, 3, 4, C.WHITE, { ry: 1.6 });
        for (let i = 0; i < 6; i++) s.bar(10, s.Y(8, 18), 5 + i * 2, s.Y(8, 23 + (i % 3)), 1, INK.leaf);
        for (let i = 0; i < 3; i++) s.B(24, 4, 14 + i * 2, 12, 8, 2, C.LINEN);
      }),
    decanter: (w, d) =>
      counter(w, d, 12, C.HOG, C.HOG, (s) => {
        s.B(6, 2, 12, 20, 7, 1, C.STEEL);
        s.R(12, 8, 13, 2.6, 4, INK.gold, { ry: 1.3 });
        s.box(13, s.Y(7, 20), 2, 3, '#e8f4f2');
        glass(s, 18, 7, 13);
        glass(s, 22, 7, 13);
      }),
  });
  A.trainKit = trainKit;
  Object.assign(trainKit, { shelves, counter, table, lamp, glass, books, bottles });
};
