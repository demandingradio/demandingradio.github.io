// Outback: more furniture: the pub’s poker machine, kegs and pool table, and the church’s pulpit, font, candles, pillars and flowers. Drawn like the rest: see furniture.js.
P.parts.artCountry.pubAndChurch = (art) => {
  const { A, OUT } = art,
    { solid, INK } = A,
    { F, table, leg, OAK, DARK, CLOTH, LINEN, STEEL, GRASS, BLUE, IRON } = A.furnKit;

  Object.assign(F, {
    // one arm, three reels. The reels and the arm are drawn over it, as they move
    pokie: () =>
      solid(30, 54, (s) => {
        s.crate(1, 22, 24, 6, 25, DARK, { slats: 0 });
        s.crate(3, 9, 20, 5, 14, CLOTH, { slats: 0 });
        // the lit sign on top, rounded
        for (let j = 0; j < 9; j++) {
          const w = j < 3 ? 6 + j * 2 : 11;
          for (let i = -w; i < w; i++) s.lit(13 + i, 1 + j, INK.gold, 0.96 - Math.abs(i) * 0.03 - (j > 7 ? 0.4 : 0), 0.1);
        }
        // the window the reels go round behind, in a chrome frame
        for (let j = 0; j < 11; j++) for (let i = 0; i < 18; i++) s.lit(4 + i, 14 + j, STEEL, j === 0 || i === 0 ? 0.98 : j === 10 || i === 17 ? 0.2 : 0.6, 0);
        s.box(6, 16, 14, 7, '#fffaf0');
        // the slot, a button, and the tray it pays into
        for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) s.lit(4 + i, 29 + j, BLUE, 0.7 - j * 0.03 - (i > 15 ? 0.2 : 0), 0.1);
        s.box(17, 31, 1, 4, OUT);
        s.ball(8, 33, 2, 2, CLOTH, 0);
        s.crate(4, 40, 18, 4, 4, STEEL, { slats: 0 });
        for (let i = 0; i < 14; i++) s.box(6 + i, 41, 1, 2, '#3a3038');
        for (const x of [10, 11, 15]) s.lit(x, 42, INK.gold, 0.95, 0);
        for (let j = 48; j < 53; j++) for (let i = 2; i < 24; i++) s.dim(i, j, 0.2);
        // where the arm goes in
        s.drum(26, 29, 2, 6, STEEL, { ry: 1 });
      }),
    kegs: () =>
      solid(40, 38, (s) => {
        s.drum(20, 20, 8, 17, STEEL, { ry: 3, hoops: [4, 12] });
        s.drum(10, 36, 8, 17, STEEL, { ry: 3, hoops: [4, 12] });
        s.drum(29, 37, 8, 17, STEEL, { ry: 3, hoops: [4, 12] });
        for (const [x, y] of [
          [20, 3],
          [10, 19],
          [29, 20],
        ])
          s.drum(x, y + 1, 2, 2, INK.gold, { ry: 1 });
      }),
    pool: () =>
      solid(82, 46, (s) => {
        for (const x of [4, 70]) leg(s, x, 30, 45, DARK, 7);
        s.crate(0, 0, 81, 27, 9, OAK, { slats: 0 });
        for (let j = 0; j < 20; j++) for (let i = 0; i < 73; i++) s.lit(4 + i, 3 + j, GRASS, j < 2 || i < 2 ? 0.16 : 0.62 - (i / 73) * 0.12, 0.12);
        for (const [x, y] of [
          [4, 3],
          [40, 2],
          [76, 3],
          [4, 22],
          [40, 23],
          [76, 22],
        ])
          s.ball(x, y, 2.4, 1.9, IRON, 0);
        for (const [x, y, c] of [
          [24, 13, LINEN],
          [52, 9, CLOTH],
          [56, 12, INK.gold],
          [56, 7, BLUE],
          [60, 10, DARK],
          [60, 14, CLOTH],
          [47, 17, INK.gold],
        ]) {
          s.dim(x + 1, y + 2, 0.4);
          s.ball(x, y, 1.6, 1.6, c, 0);
        }
        // somebody’s left the cue on it
        s.bar(12, 18, 38, 10, 1, OAK);
        for (let i = 2; i < 79; i++) s.dim(i, 36, 0.3);
      }),
    pulpit: () =>
      solid(32, 58, (s) => {
        // two steps up the side, the box you stand in, and the book on its slope
        s.crate(22, 44, 9, 5, 8, OAK, { slats: 0 });
        s.crate(23, 36, 7, 5, 14, OAK, { slats: 0 });
        s.crate(0, 16, 23, 9, 31, OAK, { slats: 0 });
        s.box(3, 18, 17, 6, '#4a2c24');
        for (const x of [2, 9, 16])
          for (let j = 0; j < 20; j++) for (let i = 0; i < 5; i++) s.lit(x + i, 30 + j, OAK, (j < 2 ? 0.14 : j === 19 ? 0.9 : 0.42) - (i > 3 ? 0.16 : 0), 0.05);
        for (let i = 0; i < 11; i++) for (let j = 0; j < 15; j++) s.lit(6 + i, 22 + j, CLOTH, (j < 3 ? 0.9 : 0.6) - (i > 8 ? 0.2 : 0), 0.1);
        for (let j = 0; j < 8; j++) s.lit(11, 27 + j, INK.gold, 0.9, 0);
        for (let i = 0; i < 5; i++) s.lit(9 + i, 29, INK.gold, 0.9, 0);
        s.crate(4, 10, 15, 6, 2, OAK, { slats: 0 });
        for (let i = 0; i < 13; i++)
          for (let j = 0; j < 5; j++) s.lit(5 + i, 10 + j, LINEN, i === 6 ? 0.1 : (i < 6 ? 0.98 : 0.8) - (j % 2 && i % 6 > 1 ? 0.3 : 0), 0);
      }),
    font: () =>
      solid(28, 38, (s) => {
        s.drum(14, 37, 10, 4, INK.stone, { ry: 3.4 });
        s.drum(14, 33, 4, 14, INK.stone, { ry: 1.6 });
        s.drum(14, 21, 12, 11, INK.stone, { ry: 4.4, inside: INK.glass, hoops: [3] });
        for (const [x, y] of [
          [10, 9],
          [17, 11],
        ])
          s.lit(x, y, LINEN, 0.95, 0);
      }),
    candles: () =>
      solid(24, 44, (s) => {
        // an iron stand, three branches, and what’s run down them
        for (const [x, y] of [
          [5, 43],
          [18, 43],
        ])
          s.bar(11, 36, x, y, 2, IRON);
        leg(s, 10, 14, 41, IRON, 3);
        s.bar(3, 18, 20, 18, 2, IRON);
        for (const [x, h] of [
          [4, 9],
          [11, 12],
          [19, 8],
        ]) {
          s.drum(x, 18, 3, 2, INK.gold, { ry: 1 });
          leg(s, x - 1, 16 - h, 16, LINEN, 3);
          s.lit(x + 1, 13, LINEN, 0.98, 0);
        }
      }),
    pillar: () =>
      solid(22, 112, (s) => {
        s.crate(2, 96, 18, 6, 9, INK.stone, { slats: 0 });
        s.drum(11, 100, 6, 86, INK.stone, { ry: 2 });
        for (let j = 18; j < 96; j++) if (j % 13 === 5) for (let i = 5; i < 17; i++) s.dim(i, j, 0.2);
        s.drum(11, 97, 8, 5, INK.stone, { ry: 2.4 });
        s.drum(11, 20, 8, 5, INK.stone, { ry: 2 });
        s.crate(0, 4, 21, 4, 8, INK.stone, { slats: 0 });
      }),
    flowers: () =>
      solid(20, 34, (s) => {
        s.drum(10, 33, 5, 13, BLUE, { ry: 2, bulge: 1 });
        for (const [x, y] of [
          [4, 14],
          [15, 13],
          [10, 9],
          [7, 17],
          [13, 18],
        ])
          s.ball(x, y, 4, 3, GRASS, 0.6);
        for (const [x, y, c] of [
          [3, 10, CLOTH],
          [8, 5, INK.gold],
          [14, 8, CLOTH],
          [17, 13, LINEN],
          [11, 12, LINEN],
          [6, 14, INK.gold],
        ])
          s.ball(x, y, 2.4, 2.2, c, 0.1);
      }),
    // one long bench and a table with the remains of lunch on it
    lunch: () =>
      solid(46, 32, (s) => {
        table(s, 0, 4, 45, 12, 31, OAK, { thick: 3, legs: 4 });
        s.drum(10, 10, 5, 1, LINEN, { ry: 2 });
        s.box(8, 8, 5, 2, '#a5714a');
        s.drum(22, 10, 2, 7, INK.gold, { ry: 1, inside: LINEN });
        s.drum(33, 11, 2, 5, INK.glass, { ry: 1, inside: INK.gold });
        for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) s.lit(36 + i, 7 + j, i % 3 ? LINEN : CLOTH, 0.86 - i * 0.03, 0);
      }),
  });
};
