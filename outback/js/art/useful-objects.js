// Outback: small things that stand about: mailbox, lantern, bales, pegs, the Christmas tree.
P.parts.artTown.usefulObjects = (art) => {
  const { A, box, can, OUT } = art;
  const { solid, INK } = A;

  const pic = (w, h, f) => {
    const [c, g] = can(w, h);
    f(g, (x, y, a, b, q) => box(g, x, y, a, b, q));
    return c;
  };

  const mailbox = [0, 1].map((up) =>
      solid(
        20,
        28,
        (s) => {
          s.post(8, 15, 27, INK.wood);
          // a tin with a round top, seen a bit from above: the lid, the front, the flag
          for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) s.lit(2 + i, 4 + j, INK.gal, 0.98 - j * 0.05 - (i > 13 ? 0.2 : 0), 0);
          s.crate(2, 6, 16, 4, 8, INK.gal, { slats: 0 });
          s.box(5, 12, 8, 1, '#55565e');
          s.shadow(8, 18, 3, 3, 0.4);
          s.box(18, up ? 1 : 9, 1, up ? 9 : 2, '#54281f');
          if (up) {
            s.box(14, 1, 4, 4, '#cf5e46');
            s.box(14, 1, 4, 1, '#f6ae8e');
            s.box(6, 10, 7, 3, '#fff6e0');
          }
        },
        60 + up,
      ),
    ),
    lantern = [0, 1].map((on) =>
      solid(
        12,
        24,
        (s) => {
          s.post(4, 10, 23, INK.wood);
          s.drum(6, 11, 4, 8, on ? INK.gold : INK.gal, { ry: 2, hoops: [1, 6] });
          if (on) s.box(4, 5, 3, 4, '#fffbe0');
          s.box(5, 0, 2, 2, '#4f4440');
        },
        62 + on,
      ),
    ),
    bucket = [0, 1].map((on) => solid(15, 14, (s) => s.drum(7, 13, 6, 8, INK.gal, { ry: 3, ribs: 4, inside: on ? INK.glass : INK.dark }), 64 + on));

  const mound = [0, 1].map((f) =>
      solid(
        24,
        14,
        (s) => {
          s.heap(12, 13, 11, 10, INK.brick, 0.24);
          if (!f) {
            for (let y = 0; y < 7; y++)
              for (let x = -5; x <= 5; x++) if ((x / 5) ** 2 + ((y - 4) / 4) ** 2 < 1.1) s.lit(10 + x, 5 + y, INK.dark, y < 2 ? 0 : 0.2, 0);
            for (let x = 5; x < 16; x++) s.lit(x, 12, INK.brick, 0.86, 0.3);
          }
        },
        66 + f,
      ),
    ),
    sand = pic(34, 15, (g, b) => {
      for (let y = 0; y < 14; y++) {
        const w = Math.round(Math.sqrt(1 - ((13 - y) / 14) ** 2) * 16);
        b(17 - w, y, w * 2, 1, y < 4 ? '#f1c08e' : y < 9 ? '#e0a271' : '#c98258');
      }
    }),
    drift = pic(26, 18, (g, b) => {
      for (const [x0, y0, x1, y1, c] of [
        [1, 16, 24, 11, '#6b4d3c'],
        [3, 7, 21, 16, '#8f6a50'],
        [8, 17, 17, 3, '#7a5a48'],
        [0, 12, 15, 9, '#a07a58'],
        [13, 6, 25, 14, '#6b4d3c'],
        [5, 14, 11, 2, '#8f6a50'],
      ])
        for (let i = 0; i <= 24; i++) {
          const x = Math.round(x0 + ((x1 - x0) * i) / 24),
            y = Math.round(y0 + ((y1 - y0) * i) / 24);
          b(x, y + 1, 2, 1, OUT);
          b(x, y - 1, 2, 2, c);
        }
      for (const [x, y] of [
        [4, 11],
        [12, 8],
        [18, 13],
        [9, 15],
      ]) {
        b(x, y, 5, 2, '#8a8a54');
        b(x + 1, y - 1, 3, 1, '#a9a566');
      }
    }),
    bale = [0, 1].map((f) =>
      solid(
        24,
        22,
        (s) => {
          s.crate(1, 1, 22, 7, 13, INK.stone, { slats: 0 });
          // the flaps folded in on top, and the seam down the front
          for (let j = 0; j < 7; j++) s.lit(12, 1 + j, INK.stone, 0.3, 0);
          for (const x of [2, 21]) for (let j = 0; j < 12; j++) s.lit(x, 9 + j, INK.stone, 0.24, 0);
          for (let k = 0; k < 4; k++) s.box(11 + (k & 1), 9 + k * 3, 1, 2, '#a08160');
          if (f) {
            for (const [x, y, w, h] of [
              [6, 11, 12, 1],
              [6, 15, 12, 1],
              [6, 11, 1, 5],
              [17, 11, 1, 5],
              [10, 13, 4, 1],
            ])
              s.box(x, y, w, h, '#4a2f2a');
          }
        },
        68 + f,
      ),
    ),
    peg = pic(5, 18, (g, b) => {
      b(1, 0, 3, 18, OUT);
      for (let i = 0; i < 16; i += 4) {
        b(2, i + 1, 1, 2, '#f7ecd0');
        b(2, i + 3, 1, 2, '#c9543c');
      }
    }),
    mud = pic(28, 12, (g, b) => {
      for (let y = 0; y < 11; y++) {
        const w = Math.round(Math.sqrt(1 - ((y - 5) / 6) ** 2) * 13);
        b(14 - w, y, w * 2, 1, y < 4 ? '#a07858' : '#7d5842');
      }
      b(9, 3, 5, 1, '#c9a583');
    }),
    boat = solid(
      44,
      24,
      (s) => {
        // you look down into it: the far side, the floor and the seats, the near side
        for (let y = 0; y < 13; y++) {
          const w = Math.sqrt(1 - ((y - 6) / 7) ** 2) * 20;
          for (let x = -w; x <= w; x++) {
            const q = P.hyp(x / 20, (y - 6) / 7);
            s.lit(22 + x, 7 + y, q > 0.84 ? INK.cream : INK.wood, q > 0.84 ? 0.9 : 0.2 + (y / 13) * 0.4 + (x < -10 ? -0.1 : 0), 0.1);
          }
        }
        for (const x of [12, 27]) for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) s.lit(x + i, 9 + j, INK.wood, i === 3 ? 0.3 : 0.86, 0);
        for (let x = 3; x < 42; x++) {
          const e = Math.round(13 + Math.sqrt(Math.max(0, 1 - ((x - 22) / 20) ** 2)) * 7);
          for (let j = 0; j < 4; j++) s.lit(x, e + j, INK.navy, j === 0 ? 0.9 : 0.6 - (x / 44) * 0.3, 0.2);
        }
        s.box(21, 0, 1, 11, '#43291f');
        s.box(22, 1, 8, 5, '#cf5e46');
        s.box(22, 1, 8, 1, '#f6ae8e');
      },
      70,
    ),
    stand = pic(16, 24, (g, b) => {
      b(6, 9, 4, 15, OUT);
      b(7, 9, 2, 15, '#8f6a50');
      b(1, 6, 14, 4, OUT);
      b(2, 7, 12, 2, '#6d5646');
      b(4, 1, 8, 6, OUT);
      b(5, 2, 6, 5, '#8d745e');
      b(6, 3, 3, 3, '#f7ecd0');
    });

  Object.assign(art, { pic, mailbox, lantern, bucket, mound, sand, drift, bale, peg, mud, boat, stand });
};
