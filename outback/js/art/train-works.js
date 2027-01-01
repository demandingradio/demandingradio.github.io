// Outback: the train’s engines and pipes, bathrooms, the piano and the fire, the picture car’s machines, the telescope (see train-seats.js).
P.parts.artCountry.trainWorks = (art) => {
  const { A, trainKit } = art,
    { INK, solid } = A,
    { C, T, thing, table, counter, hash } = trainKit;

  Object.assign(T, {
    generator: (w, d) =>
      thing(w, d, 30, (s) => {
        s.B(0, 0, 0, w, d, 5, C.INKY);
        s.B(3, 3, 5, w - 6, d - 6, 15, INK.green);
        for (let i = 8; i < w - 26; i += 5)
          for (let j = 0; j < 9; j++) (s.lit(i + 2, s.Y(d - 3, 17 - j), INK.green, 0.05, 0), s.lit(i + 3, s.Y(d - 3, 17 - j), INK.green, 0.8, 0));
        s.box(w - 20, s.Y(d - 3, 18), 14, 9, '#d8d0b8');
        for (const x of [w - 18, w - 11]) {
          s.ball(x + 1, s.Y(d - 3, 14), 2, 2, C.INKY, 0);
          s.box(x + 1, s.Y(d - 3, 15), 1, 2, '#e8685a');
        }
        for (const x of [16, 34]) s.R(x, d / 2 + 2, 20, 7, 4, C.STEEL, { ry: 4.4, inside: C.INKY });
        s.R(w - 12, 12, 20, 3, 9, INK.gold, { ry: 1.6 });
      }),
    tank: (w, d) =>
      thing(w, d, 30, (s) => {
        s.R(w / 2, d - 2, 0, w / 2 - 1, 27, INK.gold, { ry: d / 2 - 3, hoops: [6, 19] });
        s.bar(w / 2 + 2, s.Y(4, 30), w / 2 + 2, s.Y(d / 2, 27), 2, C.STEEL);
      }),
    // racks of everybody’s cases
    luggage: (w, d) =>
      thing(w, d, 34, (s) => {
        s.B(0, 0, 0, w, d, 2, C.INKY);
        const CASE = [C.LEATHER, INK.wood, C.OLIVE, INK.navy, C.CEDAR, C.PLUM, INK.dark],
          row = (z, top, sd) => {
            for (let x = 3; x < w - 12;) {
              const a = 10 + ((hash(x, sd) * 12) | 0),
                h = Math.min(top, 7 + ((hash(x, sd + 3) * 6) | 0));
              if (x + a > w - 3) break;
              const ink = CASE[(hash(x, sd + 7) * 7) | 0];
              s.B(x, 3, z, a, d - 5, h, ink);
              s.box(x + 2 + (a >> 1) - 2, s.Y(d - 2, z + h - 2), 4, 1, '#ecc058');
              for (const k of [3, a - 3]) s.box(x + 2 + k, s.Y(d - 2, z + h), 1, h, '#3f2824');
              x += a + 1;
            }
          };
        row(2, 12, w);
        for (let i = 0; i < w; i++) for (let j = 0; j < 3; j++) s.dim(i + 2, s.Y(d - 2, 14 - j), 0.3);
        s.B(0, 0, 16, w, d, 2, C.INKY);
        row(18, 12, w + 5);
        for (let x = 0; x <= w; x += Math.max(30, w / Math.round(w / 48))) s.B(Math.min(w - 2, Math.round(x)), d - 2, 0, 2, 2, 32, C.INKY);
      }),
    washer: (w, d) =>
      thing(w, d, 18, (s) => {
        for (const x of [0, w / 2]) {
          s.B(x, 0, 0, w / 2 - 1, d, 16, C.WHITE);
          s.ball(x + w / 4 + 1, s.Y(d, 7), 5, 5, C.STEEL, 0);
          s.ball(x + w / 4 + 1, s.Y(d, 7), 3.4, 3.4, INK.glass, 0);
          s.box(x + 4, s.Y(d, 14), 4, 1, '#c03c38');
        }
      }),
    kettle: (w, d) =>
      counter(w, d, 12, C.HOG, C.WHITE, (s) => {
        s.R(w / 2, d - 3, 12, 3.6, 5, C.STEEL, { ry: 1.8 });
        s.box(w / 2 + 5, s.Y(d - 3, 16), 3, 1, '#aab6b8');
        s.box(w / 2, s.Y(d - 3, 20), 4, 1, '#201d26');
      }),
    basin: (w, d) =>
      counter(w, d, 11, C.HOG, C.WHITE, (s) => {
        s.ball(w / 2 + 2, s.Y(d / 2 + 1, 11), w / 2 - 2, d / 2 - 2.4, C.STEEL, 0);
        s.ball(w / 2 + 2, s.Y(d / 2 + 2, 11), w / 2 - 3, d / 2 - 3.4, C.WHITE, 0);
        s.box(w / 2 + 1, s.Y(2, 14), 2, 4, '#ecc058');
      }),
    toilet: (w, d) =>
      thing(w, d, 16, (s) => {
        s.B(w / 2 - 5, 0, 0, 10, 3, 14, C.WHITE);
        s.R(w / 2, d - 1, 0, 5, 7, C.WHITE, { ry: 3 });
        s.ball(w / 2 + 2, s.Y(d - 4, 7), 4, 2, C.HOG, 0);
        s.box(w / 2 + 4, s.Y(3, 12), 2, 1, '#ecc058');
      }),
    shower: (w, d) =>
      solid(w + 4, d + 38, (s) => {
        s.clean = 1;
        s.bare = 1;
        const Y = (y, z) => 38 + y - z;
        for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) s.lit(i + 2, Y(j, 0), C.TILE, i % 6 && j % 6 ? 0.66 : 0.34, 0.1);
        for (let j = 0; j < 34; j++) for (let i = 0; i < w; i++) s.lit(i + 2, Y(0, j + 1), C.TILE, i % 6 && j % 6 ? 0.8 : 0.5, 0.1);
        s.drum(w / 2 + 2, Y(5, 29), 4, 2, INK.gold, { ry: 2 });
        s.bar(w / 2 + 2, Y(0, 32), w / 2 + 2, Y(4, 30), 1, INK.gold);
        for (const x of [2, w]) s.bar(x + 1, Y(d - 1, 34), x + 1, Y(d - 1, 0), 2, INK.gold);
        for (const x of [2, w]) s.bar(x + 1, Y(0, 34), x + 1, Y(d - 1, 34), 1, INK.gold);
        s.bar(2, Y(d - 1, 34), w + 2, Y(d - 1, 34), 1, INK.gold);
        // the glass: only its shine
        for (let k = 0; k < 13; k++) for (const o of [5, 7, 15]) s.wash(o + (12 - k) / 2, Y(d - 1, 30 - k * 2), 1, 2, '#ffffff', 0.5);
      }),
    fireplace: (w, d) =>
      thing(w, d, 24, (s) => {
        // you’re behind it: the back of the chimneypiece, with the mantel’s things on top and its light spilling out on the far side
        s.B(2, 0, 0, w - 4, d, 19, C.HOG);
        s.B(0, 0, 19, w, d, 3, INK.gal);
        s.R(w / 2, 6, 22, 3, 2, INK.gold, { ry: 1.6 });
        for (const x of [8, w - 8]) s.bar(x + 2, s.Y(4, 24), x + 2, s.Y(4, 22), 2, C.LINEN);
        for (let i = 8; i < w - 8; i++) for (const k of [4, 15]) s.lit(i + 2, s.Y(d, k), C.HOG, k > 9 ? 0.14 : 0.8, 0);
      }),
    // a grand piano, its keys at the right-hand end, its lid up
    piano: (w, d) =>
      thing(w, d, 34, (s) => {
        for (const [x, y] of [
          [6, d / 2],
          [w - 9, 4],
          [w - 9, d - 3],
        ])
          s.bar(x + 2, s.Y(y, 9), x + 2, s.Y(y, 0), 3, C.INKY);
        const end = (j) => Math.round(4 + (j / d) ** 2 * 22);
        for (let k = 0; k < 8; k++)
          for (let j = 0; j < d; j++)
            for (let i = end(j); i < w - 9; i++)
              if (k === 7 || j === d - 1 || i < end(j) + 2) s.lit(i + 2, s.Y(j, 8 + k), C.INKY, k === 7 ? 0.62 : 0.34 - i / w / 6, 0);
        // the strings
        for (let j = 4; j < d - 4; j++) for (let i = end(j) + 4; i < w - 15; i++) s.lit(i + 2, s.Y(j, 15), INK.gold, (j % 3 ? 0.44 : 0.8) - (i / w) * 0.1, 0);
        s.B(w - 11, 0, 8, 11, d, 4, C.INKY);
        for (let j = 2; j < d - 2; j++) s.T(w - 8, j, 12, 7, 1, j % 3 === 2 ? '#c8c0b0' : '#fffaf0');
        for (let j = 3; j < d - 3; j += 3) if (j % 7) s.T(w - 8, j, 12, 4, 2, '#201d26');
        s.B(w - 13, 0, 12, 2, d, 6, C.INKY);
        s.B(w - 12, d / 2 - 6, 18, 1, 12, 5, C.LINEN);
        // the lid, standing up along the back
        for (let i = 5; i < w - 12; i++)
          for (let k = 0; k < 16; k++) s.lit(i + 2, s.Y(0, 16 + k), C.INKY, k > 14 ? 0.95 : 0.5 + ((i + k) % 23 < 4 ? 0.3 : 0) - (i / w) * 0.14, 0);
        s.bar(34, s.Y(20, 15), 38, s.Y(1, 28), 1, INK.gold);
      }),
    weights: (w, d) =>
      thing(w, d, 22, (s) => {
        s.B(0, 0, 0, w, d, 4, C.INKY);
        s.B(0, 0, 12, w, d - 5, 3, C.INKY);
        for (const [y, z, n] of [
          [d - 8, 15, 5],
          [d - 3, 4, 6],
        ])
          for (let x = 5; x < w - 10; x += 13) {
            for (const q of [0, 7]) s.ball(x + q + 2, s.Y(y, z + n / 2), n / 2, n / 2 + 0.6, C.STEEL, 0);
            s.box(x + 4, s.Y(y, z + n / 2), 4, 1, '#eef4f2');
          }
      }),
    bin: (w, d) => thing(w, d, 9, (s) => s.R(w / 2, d - 1, 0, w / 2 - 0.5, 7, INK.gold, { ry: 2, inside: C.LINEN })),
    telescope: (w, d) =>
      thing(w, d, 40, (s) => {
        s.B(w / 2 - 9, d / 2 - 7, 0, 18, 14, 3, C.HOG);
        for (const [x, y] of [
          [8, d - 4],
          [w - 8, d - 4],
          [w / 2, 5],
        ])
          s.bar(w / 2 + 2, s.Y(d / 2, 20), x + 2, s.Y(y, 0), 3, C.HOG, 2);
        s.ball(w / 2 + 2, s.Y(d / 2, 21), 4, 4, INK.gold, 0);
        s.bar(6, s.Y(d / 2 + 5, 15), w - 1, s.Y(d / 2 - 8, 31), 8, INK.gold, 10);
        s.ball(w - 1, s.Y(d / 2 - 8, 31), 3, 5, INK.glass, 0);
        s.bar(3, s.Y(d / 2 + 6, 14), 8, s.Y(d / 2 + 5, 15), 4, C.INKY);
      }),
    camera: (w, d) =>
      thing(w, d, 28, (s) => {
        for (const x of [0, w - 1, w / 2]) s.bar(w / 2 + 2, s.Y(d / 2, 17), x + 2, s.Y(x === w / 2 ? 2 : d - 1, 0), 1, C.HOG);
        s.B(0, d / 2 - 4, 16, w, 8, 8, C.LEATHER);
        s.ball(w / 2 + 2, s.Y(d / 2 + 4, 20), 3, 3, INK.gold, 0);
        s.ball(w / 2 + 2, s.Y(d / 2 + 4, 20), 1.6, 1.6, C.INKY, 0);
      }),
    // the cinema’s screen, end on: you see how thin it is, and its light on the floor
    screen: (w, d) =>
      thing(w, d, 38, (s) => {
        s.B(0, 0, 0, w, d, 36, C.PLUM);
        for (let j = 3; j < d - 3; j++) s.T(0, j, 36, 3, 1, '#f4ecd8');
        for (let i = 0; i < w; i += 3) s.box(i + 2, s.Y(d, 34), 1, 32, '#33202f');
      }),
    projector: (w, d) =>
      table(
        w,
        d,
        11,
        C.HOG,
        (s, h) => {
          s.B(3, 3, h, 13, 6, 8, C.INKY);
          s.box(16, s.Y(8, h + 6), 3, 3, '#ecc058');
          for (const [x, z] of [
            [5, 13],
            [13, 14],
          ]) {
            s.ball(x + 2, s.Y(6, h + z), 4, 4, C.STEEL, 0);
            s.ball(x + 2, s.Y(6, h + z), 1.6, 1.6, C.INKY, 0);
          }
        },
        22,
      ),
    reels: (w, d) =>
      trainKit.shelves(w, d, 24, 2, (s, x, y, z, a, h) => {
        for (let i = 3; i < a - 2; i += 7) (s.ball(x + i + 2, s.Y(y, z + 3), 3, 3.4, C.STEEL, 0), s.box(x + i + 2, s.Y(y, z + 3), 1, 1, '#201d26'));
      }),
    bill: (w, d) =>
      thing(w, d, 24, (s) => {
        s.legs(1, d - 8, w - 2, 7, 5);
        s.B(0, d - 6, 4, w, 3, 19, C.HOG);
        s.box(4, s.Y(d - 3, 21), w - 4, 15, '#ecd6a8');
        s.box(5, s.Y(d - 3, 19), w - 6, 6, '#8c2024');
        for (const k of [11, 9]) s.box(5, s.Y(d - 3, k), w - 6, 1, '#5a4640');
      }),
    enlarger: (w, d) =>
      counter(w, d, 12, C.HOG, C.HOG, (s) => {
        s.B(12, 3, 12, 12, 9, 1, C.LINEN);
        s.bar(20, s.Y(4, 24), 20, s.Y(4, 12), 2, C.STEEL);
        s.B(14, 5, 19, 8, 6, 5, C.INKY);
        for (const [x, c] of [
          [42, '#d8685a'],
          [62, '#d8d0b8'],
          [82, '#8fbcc0'],
        ]) {
          s.B(x, 3, 12, 16, 10, 2, C.WHITE);
          s.T(x + 2, 5, 14, 12, 6, c);
        }
        for (let i = 0; i < 5; i++) s.box(108 + i * 5, s.Y(5, 20), 3, 7, ['#a8622c', '#4a7a4c'][i & 1]);
      }),
  });
};
