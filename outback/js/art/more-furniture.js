// Outback: the last of the furniture: the piano, the hall’s stage and its curtain, the clinic’s bones, Lou’s grindstone, the rail on the hoist. Drawn like the rest: see furniture.js and INTERIORS.md.
P.parts.artCountry.moreFurniture = (art) => {
  const { A } = art,
    { hash } = P,
    { ROOM, INK } = A,
    { WOOD, CLOTH, LINE, piece, grain } = ROOM,
    { F, leg, LINEN, STEEL, IRON } = A.furnKit;

  Object.assign(F, {
    piano: () =>
      piece(52, 52, (s) => {
        const D = WOOD.dark;
        // its lid, its tall front with two panels and the music, the keys on their shelf, and the board down by your knees
        s.chest(0, 0, 51, 5, 23, D);
        for (const [x, w] of [
          [4, 12],
          [35, 12],
        ])
          s.frame(x, 9, w, 14, D, 2);
        for (let j = 0; j < 11; j++) for (let i = 0; i < 15; i++) s.lit(18 + i, 10 + j, LINEN, i === 7 ? 0.14 : j === 10 ? 0.2 : (j % 3 === 2 && i % 7 > 1 && hash(i, j) > 0.3 ? 0.06 : 0.92) - (i > 7 ? 0.1 : 0), 0);
        for (let i = 17; i < 34; i++) (s.lit(i, 21, WOOD.oak, 0.95, 0), s.lit(i, 22, WOOD.oak, 0.2, 0));
        for (const x of [14, 35]) (s.lit(x, 12, INK.gold, 0.95, 0), s.lit(x, 13, INK.gold, 0.5, 0), s.lit(x, 10, LINEN, 0.95, 0), s.lit(x, 9, LINEN, 0.7, 0));
        s.chest(0, 27, 51, 6, 3, D);
        for (let i = 0; i < 45; i++)
          for (let j = 0; j < 6; j++) {
            const k = ((i / 4) | 0) % 7,
              black = i % 4 > 2 && j < 3 && k !== 2 && k !== 6;
            s.lit(3 + i, 27 + j, black || (i % 4 === 0 && j > 0 && j < 3 && i && k !== 3 && k !== 0) ? IRON : LINEN, black ? 0.14 : i % 4 === 3 ? 0.16 : j === 5 ? 0.3 : j === 0 ? 0.4 : 0.96, 0);
          }
        for (let j = 0; j < 14; j++)
          for (let i = 0; i < 45; i++) s.lit(3 + i, 37 + j, D, j < 2 ? 0 : (i - 1) % 15 === 0 || j === 13 ? 0.05 : 0.3 + grain(i, j, 6) - (j < 4 ? 0.14 : 0), 0);
        for (const x of [0, 47]) leg(s, x, 36, 52, D, 4);
        for (const x of [21, 27]) for (let i = 0; i < 4; i++) (s.lit(x + i, 47, INK.gold, 0.95, 0), s.lit(x + i, 48, INK.gold, 0.2, 0));
      }),

    // behind the stage. n: how wide the stage is
    curtain: (n) =>
      piece(n + 14, 68, (s) => {
        const W = n + 13;
        for (let j = 0; j < 62; j++)
          for (let i = 0; i < W; i++) {
            const side = i < 38 || i > W - 39,
              e = Math.min(i, W - 1 - i);
            // the two halves are drawn back: their folds lean in towards a gold cord, and out again below it
            const lean = side ? (j < 40 ? (j / 40) * 6 : 6 - (j - 40) * 0.2) : 0,
              u = side ? e + lean : i,
              f = (((u % 7) + 7) % 7) / 7,
              fold = f < 0.16 ? 0.9 : f < 0.45 ? 0.62 : f < 0.72 ? 0.4 : 0.12;
            if (side && e > 36 - lean) s.lit(i, 4 + j, CLOTH.plum, 0.02, 0);
            else if (side) {
              const cord = j === 40 || j === 41;
              s.lit(i, 4 + j, cord ? CLOTH.gold : CLOTH.red, cord ? (j === 40 ? 0.9 : 0.3) : fold * 0.86 - (j > 58 ? 0.2 : 0), 0.05);
            } else s.lit(i, 4 + j, CLOTH.plum, fold * 0.44, 0.05);
          }
        // the frill along the top, with its own shadow
        for (let i = 0; i < W; i++) {
          const k = i % 11,
            h = 10 + Math.round(Math.sin((k / 11) * Math.PI) * 4);
          for (let j = 0; j < h; j++) s.lit(i, j, j > h - 3 ? CLOTH.gold : CLOTH.red, j > h - 3 ? (j === h - 1 ? 0.3 : 0.84) : (k < 2 ? 0.9 : k > 8 ? 0.14 : 0.62) - (j < 2 ? 0.2 : 0), 0);
          for (let j = h; j < h + 3; j++) s.dim(i, j, 0.45);
        }
      }),
    // the stage itself: boards you look down on, and its front with the steps nobody uses
    stage: (n) =>
      piece(n + 8, 27, (s) => {
        const w = n + 7;
        for (let j = 0; j < 14; j++) for (let i = 0; i < w; i++) s.lit(i, 1 + j, WOOD.oak, i === w - 1 ? 0.2 : ROOM.upright(i, j + 30, 11, 0) + 0.06 - (j < 3 ? 0.34 : 0), 0.05);
        for (let i = 0; i < w; i++) {
          s.lit(i, 15, WOOD.oak, 0.99, 0);
          for (let j = 0; j < 11; j++) s.lit(i, 16 + j, WOOD.dark, j === 0 ? 0.02 : j === 10 || i === w - 1 || i % 30 === 0 ? 0.05 : i % 30 === 1 ? 0.84 : 0.42 + grain(i, j, 5) - (j < 3 ? 0.16 : 0), 0.05);
        }
        // the footlights
        for (let i = 12; i < w - 8; i += 22) s.chest(i, 13, 6, 1, 2, INK.gold);
      }),

    bones: () =>
      piece(20, 50, (s) => {
        leg(s, 9, 2, 48, STEEL, 2);
        s.drum(10, 48, 7, 1, STEEL, { ry: 1.6 });
        // the skull, in somebody’s hat
        s.ball(9, 9, 5, 5, LINEN, 0);
        s.box(6, 9, 2, 2, LINE);
        s.box(10, 9, 2, 2, LINE);
        s.dot(9, 11, '#7d6a62');
        for (let i = 0; i < 5; i++) s.lit(7 + i, 13, LINEN, i % 2 ? 0.1 : 0.9, 0);
        for (let i = 2; i < 17; i++) (s.lit(i, 5, CLOTH.red, 0.8, 0), s.lit(i, 6, CLOTH.red, 0.2, 0));
        for (let j = 1; j < 5; j++) for (let i = 5; i < 14; i++) s.lit(i, j, CLOTH.red, 0.84 - (i - 5) * 0.06, 0);
        for (let j = 15; j < 32; j++) s.lit(9, j, LINEN, j % 2 ? 0.92 : 0.36, 0);
        for (let k = 0; k < 4; k++) for (let i = -4; i < 5; i++) if (i) s.lit(9 + i, 17 + k * 3 + (Math.abs(i) > 2 ? 1 : 0), LINEN, i < 0 ? 0.9 : 0.5, 0);
        for (let i = -3; i < 4; i++) for (const j of [0, 1, 2]) if (j < 2 || Math.abs(i) > 1) s.lit(9 + i, 30 + j, LINEN, 0.84 - j * 0.24, 0);
        for (const q of [-1, 1]) {
          for (let j = 0; j < 15; j++) s.lit(9 + q * 3, 32 + j, LINEN, j === 7 ? 0.3 : q < 0 ? 0.92 : 0.5, 0);
          for (let j = 0; j < 14; j++) s.lit(9 + q * 6, 17 + j, LINEN, j === 6 ? 0.3 : q < 0 ? 0.92 : 0.5, 0);
          for (let i = 0; i < 3; i++) s.lit(9 + q * (3 + i), 46, LINEN, 0.7, 0);
          s.lit(9 + q * 5, 16, LINEN, 0.8, 0);
        }
      }),

    // Lou’s grindstone. n: how far round it’s got, in eighths
    grind: (n) =>
      piece(22, 21, (s) => {
        for (let j = -9; j < 10; j++)
          for (let i = -9; i < 10; i++) {
            const q = Math.hypot(i, j);
            if (q > 9.2) continue;
            const a = (Math.atan2(j, i) + (n / 8) * 2.094 + 6.2832) % 2.094;
            s.lit(
              10 + i,
              10 + j,
              q < 2 ? IRON : INK.grey,
              q < 2 ? (i + j < 0 ? 0.8 : 0.1) : q > 8 ? (i + j < 0 ? 0.98 : 0.16) : 0.62 - (i + j) * 0.026 + (a < 0.24 && q > 3.4 ? 0.34 : 0) + (hash(i + 20, j + 20) - 0.5) * 0.24,
              0,
            );
          }
        for (let i = 0; i < 3; i++) s.lit(13 + i, 2 + i, LINEN, 0.9, 0);
      }),
    // on the kitchen table: a loaf on a plate, and Bev’s lamp. n: 1 when it’s lit
    loaf: () =>
      piece(13, 8, (s) => {
        s.drum(6, 7, 5, 1, LINEN, { ry: 1.4 });
        for (let j = 0; j < 4; j++) for (let i = -3; i < 4; i++) if (j || Math.abs(i) < 3) s.lit(6 + i, 1 + j, INK.gold, [0.95, 0.6, 0.44, 0.14][j] - (i % 2 ? 0.16 : 0) - (i > 1 ? 0.14 : 0), 0);
      }),
    tablelamp: (n) =>
      piece(15, 21, (s) => {
        s.drum(6, 19, 3, 1, WOOD.oak, { ry: 1.2 });
        leg(s, 5, 8, 18, WOOD.oak, 3);
        for (let j = 0; j < 8; j++) {
          const w = 3 + (j >> 1);
          for (let i = -w; i <= w; i++) s.lit(6 + i, 1 + j, n ? CLOTH.gold : CLOTH.cream, (n ? 0.98 : 0.84) - ((i + w) / (w * 2)) * (n ? 0.3 : 0.5) - (j === 7 ? 0.2 : 0), 0);
        }
      }),
    liftrail: () =>
      piece(75, 8, (s) => {
        for (let i = 0; i < 74; i++) [0.99, 0.84, 0.5, 0.36, 0.24, 0.02].forEach((v, j) => s.lit(i, 1 + j, INK.gold, i % 18 === 9 && j > 1 && j < 5 ? 0 : v, 0));
      }),
  });
};
