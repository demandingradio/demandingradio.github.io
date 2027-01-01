// Outback: the bigger things standing about Mullock, to the rule in solid.js: Vern’s caravan, the old shaft, the bench, the phone box, the mail plane, the piano, the long table.
P.parts.artPlaces.mullockBits = (art) => {
  const { A } = art;
  const { solid, INK, town } = A;

  town.caravan = solid(
    60,
    46,
    (s) => {
      s.deep = 14;
      // its roof, rounded off at the ends
      for (let y = 0; y < 17; y++)
        for (let x = 2; x < 56; x++)
          if (y > 3 || (x > 5 - y && x < 52 + y)) s.lit(x, 1 + y, INK.white, 0.86 - (x / 56) * 0.14 - (y > 14 ? 0.2 : 0) - (x > 53 ? 0.3 : 0), 0.2);
      s.box(18, 5, 11, 7, '#ada196');
      s.box(18, 4, 11, 6, '#fffdf6');
      s.box(20, 5, 7, 4, '#bddcd5');
      for (let y = 18; y < 40; y++)
        for (let x = 2; x < 56; x++)
          s.lit(x, y, y > 28 && y < 34 ? INK.green : INK.white, 0.62 - (x > 50 ? 0.2 : 0) + (y === 18 ? 0.3 : 0) - (y > 37 ? 0.2 : 0), 0.15);
      s.shadow(2, 19, 54, 1, 0.3);
      s.win(7, 21, 17, 10, { frame: INK.gal });
      s.door(33, 41, 12, INK.wood, { h: 20, pane: 1, frame: INK.gal, step: 0 });
      s.box(2, 40, 54, 1, '#3f2824');
      s.wheel(16, 45, 5);
      s.box(50, 40, 3, 5, '#645a60');
      s.box(33, 42, 13, 3, '#865a3f');
      s.box(33, 42, 13, 1, '#e2bd90');
      s.box(56, 37, 4, 2, '#645a60');
    },
    41,
  );

  // the first shaft anybody dug, with a frame over it and a bucket. You can see down it a little way
  town.shaft = solid(
    52,
    50,
    (s) => {
      s.heap(26, 50, 25, 19, A.shades('#a8845e', '#c9a478', '#e0c49a', '#f0dcb8', '#fbeed4', '#fffaf0'), 0.16);
      for (let y = -6; y <= 6; y++)
        for (let x = -12; x <= 12; x++) {
          const q = P.hyp(x / 12, y / 6);
          if (q < 1) s.lit(26 + x, 36 + y, q > 0.8 && y < 0 ? INK.wood : INK.dark, q > 0.8 && y < 0 ? 0.5 : 0.04 + (y > 2 ? 0.3 : 0), 0.3);
        }
      for (const x of [11, 38]) s.post(x, 4, 42, INK.wood);
      for (let x = 8; x < 44; x++) for (let j = 0; j < 5; j++) s.lit(x, 3 + j, INK.wood, j < 2 ? 0.95 : j < 4 ? 0.5 : 0.1, 0.2);
      s.drum(26, 11, 4, 5, INK.wood, { ry: 2 });
      s.box(26, 11, 1, 15, '#e2bd90');
      s.drum(26, 34, 5, 7, INK.gal, { inside: INK.dark, ry: 2 });
    },
    42,
  );

  town.bench = solid(
    42,
    25,
    (s) => {
      for (const x of [3, 34]) s.box(x, 2, 4, 21, '#43291f');
      for (const y of [2, 6]) for (let x = 1; x < 40; x++) for (let j = 0; j < 3; j++) s.lit(x, y + j, INK.wood, j === 0 ? 0.98 : j === 1 ? 0.7 : 0.3, 0);
      for (let x = 0; x < 41; x++)
        for (let j = 0; j < 7; j++) s.lit(x, 11 + j, INK.wood, j === 6 ? 0.2 : j === 5 ? 0.45 : j === 2 ? 0.4 : 0.86 - (x > 37 ? 0.2 : 0), 0);
      s.shadow(1, 11, 39, 1, 0.34);
      for (const x of [3, 34]) for (let j = 18; j < 25; j++) for (let i = 0; i < 4; i++) s.lit(x + i, j, INK.wood, i < 2 ? 0.5 : 0.1, 0);
    },
    43,
  );

  town.phone = solid(
    22,
    48,
    (s) => {
      s.deep = 8;
      s.crate(2, 2, 17, 7, 38, INK.paint, { slats: 0 });
      for (let x = 1; x < 20; x++) for (let j = 0; j < 2; j++) s.lit(x, 9 + j, INK.paint, j ? 0.2 : 0.99, 0);
      s.box(5, 12, 11, 4, '#fff6e0');
      for (let x = 6; x < 15; x += 2) s.box(x, 13, 1, 2, '#6d5358');
      s.box(4, 18, 13, 26, '#5c1f1a');
      for (let j = 0; j < 24; j++) for (let i = 0; i < 11; i++) s.lit(5 + i, 19 + j, INK.glass, 0.52 + ((i + j) % 12 < 3 ? 0.3 : 0) - j * 0.006, 0.2);
      s.box(11, 25, 4, 8, '#281a20');
      s.box(12, 26, 2, 3, '#b9bab6');
      for (const y of [18, 27, 36]) s.box(4, y, 13, 1, '#cf5e46');
      s.box(10, 18, 1, 26, '#cf5e46');
    },
    44,
  );

  // the mail plane: the wing nearest you, the one on the far side, and the tail
  town.plane = solid(
    108,
    62,
    (s) => {
      s.deep = 10;
      const W = INK.white,
        wing = (x, y, w, h, lean, v) => {
          for (let j = 0; j < h; j++)
            for (let i = 0; i < w; i++)
              s.lit(Math.round(x + i + j * lean), y + j, W, v - (i > w - 4 ? 0.24 : 0) + (i < 2 ? 0.1 : 0) - ((i === w * 0.7) | 0 ? 0.2 : 0), 0.15);
        };
      wing(44, 2, 24, 20, 0.12, 0.72);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 24; i++) s.lit(44 + i, 1 + j, INK.paint, 0.7 - (i > 20 ? 0.2 : 0), 0);
      // the tail
      wing(3, 17, 11, 8, 0.2, 0.66);
      for (let j = 0; j < 22; j++) for (let i = 0; i < 6 + j * 0.45; i++) s.lit(3 + i, 3 + j, INK.paint, 0.78 - i * 0.03 - (i > 4 + j * 0.45 ? 0.3 : 0), 0.2);
      // its body: round, so the top’s in the sun
      for (let x = 6; x < 98; x++) {
        const t = x < 34 ? 5 + (x - 6) * 0.17 : x > 82 ? 10 - ((x - 82) / 16) ** 2 * 5 : 10;
        for (let y = -Math.round(t); y <= t; y++) {
          const u = y / t;
          s.lit(x, 28 + y, u > 0.12 && u < 0.42 ? INK.paint : W, u < -0.75 ? 0.98 : 0.8 - (u + 0.75) * 0.36, 0.25);
        }
      }
      for (let i = 0; i < 4; i++) {
        s.box(40 + i * 8, 24, 5, 5, '#42697a');
        s.box(40 + i * 8, 24, 5, 1, '#2c4654');
        s.box(41 + i * 8, 25, 2, 2, '#bddcd5');
      }
      for (let y = 0; y < 8; y++) for (let x = 0; x < 10 - (y >> 1); x++) s.lit(75 + x, 19 + y, INK.glass, 0.5 + ((x + y) % 6 < 2 ? 0.36 : 0), 0);
      for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) s.lit(97 + i, 24 + j, INK.gal, i < 1 ? 0.9 : 0.5, 0);
      s.box(101, 15, 2, 27, '#453036');
      s.box(101, 15, 1, 27, '#6d5358');
      // the near wing comes out towards you and throws its shade on the body
      s.shadow(42, 31, 32, 3, 0.3);
      wing(42, 33, 28, 17, 0.1, 0.92);
      for (let i = 0; i < 28; i++) for (let j = 0; j < 3; j++) s.lit(44 + i, 50 + j, INK.paint, j < 2 ? 0.7 : 0.2, 0);
      s.wheel(80, 50, 4);
      s.wheel(47, 60, 5);
      s.wheel(66, 60, 5);
    },
    45,
  );

  // a stall at the show: its awning from above, and what’s on the counter goes on the top of it
  A.stall = solid(
    50,
    48,
    (s) => {
      for (const x of [3, 43]) s.post(x, 8, 40, INK.wood, 3);
      s.crate(1, 26, 46, 9, 10, INK.wood, { slats: 0 });
      for (let x = 1; x < 47; x += 6) for (let j = 0; j < 8; j++) s.lit(x, 37 + j, INK.wood, 0.2, 0);
      s.shadow(1, 26, 46, 4, 0.3);
      s.lean(0, 2, 48, 14, { flare: 2, stripe: [INK.paint, INK.white, 6] });
      for (const x of [3, 42]) s.box(x, 45, 3, 3, '#43291f');
    },
    48,
  );

  town.table = solid(
    154,
    34,
    (s) => {
      for (let x = 1; x < 152; x++) {
        for (let j = 0; j < 14; j++) s.lit(x, 6 + j, INK.white, 0.86 - (x > 148 ? 0.2 : 0), 0.1);
        for (let j = 0; j < 7; j++) s.lit(x, 20 + j, INK.white, (j ? 0.5 : 0.99) - (((x / 5) | 0) & 1 ? 0.14 : 0), 0);
      }
      for (let i = 0; i < 9; i++) {
        s.drum(12 + i * 16, 13, 4, 1, INK.gal, { ry: 2 });
        s.box(10 + i * 16, 10, 4, 2, ['#c9543c', '#e2b85a', '#7fa35c', '#8a5a3c'][i & 3]);
      }
      s.drum(77, 14, 6, 6, A.shades('#33201a', '#4b2d22', '#5c3a2c', '#7a4f3a', '#fff3e0', '#fff8ec'), { lid: 0.95 });
      s.box(76, 3, 2, 3, '#7fa35c');
      for (const x of [6, 144]) s.box(x, 27, 4, 7, '#43291f');
    },
    46,
  );

  town.piano = solid(
    46,
    42,
    (s) => {
      s.crate(2, 1, 40, 7, 14, INK.wood, { slats: 0 });
      for (let x = 2; x < 42; x++) for (let j = 0; j < 7; j++) s.lit(x, 22 + j, INK.white, j < 6 ? 0.9 : 0.3, 0);
      for (let x = 5; x < 41; x += 4) s.box(x, 22, 2, 4, '#1c1218');
      for (let x = 2; x < 42; x++) for (let j = 0; j < 12; j++) s.lit(x, 29 + j, INK.wood, (j === 0 ? 0.8 : 0.2) - (x > 38 ? 0.1 : 0), 0.2);
      s.box(14, 11, 15, 8, '#fff6e0');
      s.box(16, 13, 11, 1, '#8d7c74');
      s.box(16, 15, 9, 1, '#8d7c74');
    },
    47,
  );
};
