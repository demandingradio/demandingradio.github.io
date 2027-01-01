// Outback: the bridge fund’s board, with its thermometer (A.fundBoard(0 to 23)), the posts for the ribbon, and the bridge half built (A.works(1 or 2, how long, how deep)).
P.parts.artCountry.bridgeFund = (art) => {
  const { A, hash } = art,
    { solid, INK } = A,
    boards = {},
    works = {};

  A.fundBoard = (n) =>
    (boards[n] ||= solid(
      44,
      64,
      (s) => {
        s.clean = 1;
        for (const x of [5, 35]) s.post(x, 12, 63, INK.wood);
        // the board, and the little roof that keeps the rain off it
        for (let y = 0; y < 40; y++)
          for (let x = 0; x < 38; x++) s.lit(3 + x, 11 + y, y > 37 || x > 36 ? INK.wood : INK.cream, y > 37 ? 0.3 : 0.86 - x * 0.006 - (y < 4 ? 0.3 : 0), 0.2);
        for (let y = 0; y < 9; y++)
          for (let x = 0; x < 44; x++)
            s.lit(x, 2 + y, INK.red, (y < 6 ? 0.9 - y * 0.05 : y === 6 ? 0.98 : 0.24) - (x % 6 === 0 ? 0.16 : 0) - (x > 40 ? 0.2 : 0), 0.2);
        // the thermometer: a glass with red in it, a mark for each bit of the bridge
        for (let y = 0; y < 28; y++) for (let x = 0; x < 7; x++) if ((y > 0 && y < 27) || (x > 0 && x < 6)) s.dot(8 + x, 19 + y, '#5b3a30');
        for (let y = 0; y < 26; y++) for (let x = 0; x < 5; x++) s.lit(9 + x, 20 + y, 22 - y <= n ? INK.paint : INK.white, x === 0 ? 0.98 : 0.66 - x * 0.06, 0);
        for (let y = -5; y <= 5; y++)
          for (let x = -5; x <= 5; x++) {
            const r = P.hyp(x, y);
            if (r < 5.4) s.dot(11 + x, 47 + y, '#5b3a30');
            if (r < 4.4) s.lit(11 + x, 47 + y, INK.paint, 0.66 - (x + y) * 0.07, 0);
          }
        let t = 0;
        for (const q of P.FUND) {
          t += q.cost;
          s.box(15, 43 - Math.round((t / P.FUNDALL) * 23), 3, 1, '#5b3a30');
        }
        // BRIDGE, in somebody’s best capitals
        ['110101110101110', '110101110101101', '111010010010111', '110101101101110', '011100101101011', '111100110100111'].forEach((q, i) => {
          for (let k = 0; k < 15; k++) if (q[k] === '1') s.box(10 + i * 4 + (k % 3), 13 + ((k / 3) | 0), 1, 1, '#8f3226');
        });
        // and the bridge as it’ll be
        for (let y = 0; y < 17; y++)
          for (let x = 0; x < 18; x++)
            s.lit(20 + x, 28 + y, y < 9 ? INK.glass : INK.navy, y < 9 ? 0.92 - y * 0.02 : 0.62 + ((x * 3 + y * 5) % 11 < 3 ? 0.2 : 0), 0.1);
        for (let x = 0; x < 18; x++) {
          s.box(20 + x, 36, 1, 1, '#e2bd90');
          s.box(20 + x, 37, 1, 2, '#865a3f');
          if (x % 3 === 1) s.box(20 + x, 33, 1, 3, '#fffdf6');
          s.box(20 + x, 33, 1, 1, '#fffdf6');
        }
        for (const x of [22, 28, 34]) s.box(x, 39, 2, 5, '#64402e');
        // the tin, on a shelf of its own
        s.shadow(24, 51, 12, 3, 0.3);
        s.crate(21, 50, 16, 4, 2, INK.wood, { slats: 0 });
        s.drum(28, 52, 4, 7, INK.green, { ry: 2 });
        s.box(27, 43, 3, 1, '#1c1218');
      },
      140,
    ));

  const posts = P.whenAsked({ ribbon: () => solid(9, 34, (s) => s.post(2, 3, 33, INK.white), 141) });
  A.ribbonPost = () => posts.ribbon;

  // what’s standing in the river: 1 the piles, 2 the steel on top of them. The same size as the finished deck, so they sit under it
  A.works = (n, long, deep) =>
    (works[n] ||= solid(
      long,
      deep + 32,
      (s) => {
        s.bare = 1;
        const at = [];
        for (let x = 66; x < long - 60; x += 44) at.push(x);
        const row = (foot) => {
          for (const x of at) {
            s.drum(x, foot, 6, 21, INK.wood, { ry: 3, hoops: [7] });
            // the water going round it
            for (let i = -9; i < 10; i++) if (hash(x + i, foot) < 0.7) s.dot(x + i, foot + (Math.abs(i) > 6 ? 0 : 2), i % 3 ? '#a9c8c8' : '#e4f0ea');
          }
        };
        const beam = (y) => {
          for (let x = 26; x < long - 26; x++) {
            for (let j = 0; j < 4; j++) s.lit(x, y + j, INK.brick, 0.94, 0.14);
            for (let j = 0; j < 8; j++) s.lit(x, y + 4 + j, INK.brick, j === 0 ? 0.18 : j === 6 ? 0.78 : j === 7 ? 0.08 : 0.36, 0.14);
            if (x % 9 === 0) s.dot(x, y + 7, '#e0a382');
          }
        };
        row(25);
        if (n > 1) {
          beam(1);
          for (const x of [34, ...at, long - 34])
            for (let y = 5; y < deep - 2; y++) for (let i = 0; i < 6; i++) s.lit(x - 3 + i, y, INK.brick, i < 4 ? 0.84 - i * 0.05 : 0.16, 0.14);
        }
        row(deep + 22);
        if (n > 1) beam(deep - 3);
      },
      142 + n,
    ));
};
