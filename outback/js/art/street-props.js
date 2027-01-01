// Outback: odds and ends for the street, and the shelter over the pumps, to the rule in solid.js.
P.parts.artPlaces.streetProps = (art) => {
  const { A } = art;
  const { solid, INK } = A,
    { hash } = P;

  A.prop = {
    pole: solid(
      20,
      62,
      (s) => {
        s.post(8, 9, 61, INK.wood);
        // the arm, seen from above, and the lamp on it
        for (let x = 1; x < 19; x++) for (let j = 0; j < 4; j++) s.lit(x, 9 + j, INK.wood, j < 2 ? 0.95 : j === 2 ? 0.45 : 0.1, 0);
        s.crate(1, 1, 12, 3, 8, INK.gold, { slats: 0 });
        s.box(1, 1, 12, 3, '#777a80');
        s.box(1, 1, 12, 1, '#b9bab6');
        s.box(3, 5, 8, 5, '#fff2ba');
        s.box(6, 58, 7, 3, '#64402e');
        s.box(6, 58, 5, 1, '#a87853');
      },
      50,
    ),
    // you look down into the water
    trough: solid(
      46,
      23,
      (s) => {
        s.crate(1, 1, 43, 11, 9, INK.gal, { slats: 0 });
        for (let y = 0; y < 8; y++)
          for (let x = 0; x < 39; x++)
            s.lit(
              3 + x,
              3 + y,
              INK.glass,
              y < 2 || x === 0
                ? 0.02
                : y === 2
                  ? 0.2
                  : 0.42 + ((y === 4 && x % 19 > 4 && x % 19 < 13) || (y === 6 && (x + 9) % 23 > 6 && (x + 9) % 23 < 14) ? 0.4 : 0),
              0.05,
            );
        for (const x of [5, 36]) s.box(x, 20, 5, 3, '#43291f');
        for (let i = 0; i < 9; i++) s.dot(6 + i * 4, 14 + ((i * 5) % 5), '#a8623f');
      },
      51,
    ),
    kegs: solid(
      36,
      34,
      (s) => {
        s.drum(9, 25, 7, 13, INK.gal, { hoops: [3, 9], bulge: 1 });
        s.drum(26, 24, 7, 13, INK.gal, { hoops: [3, 9], bulge: 1 });
        s.drum(18, 33, 7, 13, INK.gal, { hoops: [3, 9], bulge: 1 });
        s.drum(18, 20, 7, 13, INK.gal, { hoops: [3, 9], bulge: 1 });
        for (const [x, y] of [
          [9, 12],
          [26, 11],
          [18, 7],
        ])
          s.box(x - 1, y, 3, 1, '#777a80');
      },
      52,
    ),
    crate: solid(
      26,
      29,
      (s) => {
        s.crate(1, 10, 17, 7, 11, INK.wood);
        s.crate(9, 1, 14, 6, 10, INK.wood, { band: INK.paint });
      },
      53,
    ),
    // you look down on the flowers
    planter: solid(
      22,
      23,
      (s) => {
        s.crate(1, 9, 18, 6, 8, INK.brick, { slats: 0 });
        s.box(3, 10, 14, 4, '#43291f');
        s.bush(10, 9, 8, 5, INK.leaf, 3);
        for (const [x, y, c] of [
          [4, 7, 0],
          [9, 5, 1],
          [14, 7, 2],
          [7, 10, 1],
          [12, 10, 0],
          [16, 10, 2],
        ]) {
          s.box(x, y, 3, 2, ['#e2685a', '#f0cf4a', '#fff3e0'][c]);
          s.box(x, y, 1, 1, '#fff6e8');
        }
      },
      54,
    ),
    bike: solid(
      32,
      24,
      (s) => {
        s.bare = 1;
        const ring = (cx, cy) => {
          for (let a = 0; a < 44; a++) {
            const x = Math.round(cx + Math.cos(a / 7) * 6),
              y = Math.round(cy + Math.sin(a / 7) * 5.4);
            s.dot(x, y, '#2a2329');
            s.dot(x, y - 1, a / 7 > 3.1 ? '#81767a' : '#393138');
          }
          s.box(cx, cy, 1, 1, '#b9bab6');
        };
        ring(7, 16);
        ring(24, 16);
        const ln = (x0, y0, x1, y1) => {
          for (let i = 0; i <= 20; i++) {
            const x = Math.round(x0 + ((x1 - x0) * i) / 20),
              y = Math.round(y0 + ((y1 - y0) * i) / 20);
            s.dot(x, y + 1, '#5c1f1a');
            s.dot(x, y, '#cf5e46');
          }
        };
        ln(7, 16, 12, 8);
        ln(12, 8, 21, 7);
        ln(21, 7, 14, 16);
        ln(14, 16, 12, 8);
        ln(7, 16, 14, 16);
        ln(24, 16, 21, 5);
        s.box(9, 5, 6, 2, '#43291f');
        s.box(9, 5, 5, 1, '#865a3f');
        s.box(18, 3, 8, 2, '#777a80');
        s.box(18, 3, 8, 1, '#ecebe0');
        s.crate(24, 5, 7, 3, 4, INK.wood);
      },
      55,
    ),
    bin: solid(
      18,
      26,
      (s) => {
        s.drum(8, 25, 6, 16, INK.gal, { hoops: [5, 11] });
        s.drum(8, 9, 7, 2, INK.gal, { ry: 3 });
        s.box(6, 4, 5, 2, '#55565e');
        s.box(6, 4, 5, 1, '#ecebe0');
      },
      56,
    ),
    // a truck, from above and the side: its load under a sheet, and the top of the cab
    truck: solid(
      76,
      48,
      (s) => {
        s.deep = 14;
        const G = A.shades('#2f4547', '#46605f', '#5f7c7b', '#7f9b97', '#a9c0bc', '#cfdcd6');
        s.crate(2, 5, 48, 15, 16, G, { slats: 0 });
        for (let x = 8; x < 49; x += 8)
          for (let j = 0; j < 31; j++) {
            s.lit(x, 5 + j, G, j < 15 ? 0.98 : 0.66, 0);
            s.lit(x + 1, 5 + j, G, j < 15 ? 0.5 : 0.2, 0);
          }
        s.crate(51, 9, 21, 10, 19, INK.paint, { slats: 0 });
        for (let j = 0; j < 9; j++)
          for (let i = 0; i < 12; i++) s.lit(57 + i, 21 + j, INK.glass, j === 0 || i === 0 ? 0.04 : 0.5 + ((i + j) % 8 < 2 ? 0.36 : 0), 0);
        s.box(68, 33, 4, 3, '#fff2ba');
        s.box(52, 32, 4, 1, '#5c1f1a');
        s.box(2, 36, 71, 3, '#35242a');
        for (const x of [11, 25, 61]) s.wheel(x, 47, 6);
      },
      57,
    ),
    wreck: solid(
      74,
      42,
      (s) => {
        s.deep = 12;
        const R = A.shades('#4b2318', '#6f3320', '#8f4a2e', '#a8623f', '#c07e58', '#d8a07a');
        // the bonnet and the boot from above, the roof higher up, holes where the windows were
        for (let y = 0; y < 13; y++)
          for (let x = 2; x < 71; x++)
            if ((x > 4 || y > 2) && (x < 68 || y > 2)) s.lit(x, 14 + y, R, 0.72 - x * 0.002 + (hash(x >> 2, y >> 1) - 0.5) * 0.36, 0.4);
        for (let y = 0; y < 10; y++)
          for (let x = 2; x < 71; x++) s.lit(x, 27 + y, R, (y === 0 ? 0.86 : 0.42) - (x > 66 ? 0.16 : 0) + (hash(x >> 2, y + 30) - 0.5) * 0.3, 0.4);
        for (let y = 0; y < 12; y++) for (let x = 22; x < 52; x++) s.lit(x, 14 + y, INK.dark, y < 3 ? 0.1 : 0.24, 0.3);
        for (const x of [21, 36, 51]) for (let j = 0; j < 13; j++) for (let i = 0; i < 2; i++) s.lit(x + i, 14 + j, R, i ? 0.3 : 0.8, 0);
        for (let y = 0; y < 11; y++)
          for (let x = 20; x < 54; x++) s.lit(x, 4 + y, R, (y < 9 ? 0.84 : 0.4) - (x > 50 ? 0.2 : 0) + (hash(x >> 2, y >> 1) - 0.5) * 0.36, 0.4);
        s.drum(15, 41, 6, 3, INK.dark, { ry: 3 });
        s.drum(57, 41, 6, 3, INK.dark, { ry: 3 });
        s.tuft(28, 40, 7);
        s.tuft(44, 41, 6);
        s.bush(36, 4, 5, 3, INK.leaf, 5);
      },
      58,
    ),
    tyrepile: solid(
      28,
      29,
      (s) => {
        s.under = 1;
        for (let i = 0; i < 4; i++) s.drum(13 + (i & 1), 28 - i * 5, 11, 5, INK.rubber, { inside: INK.dark, ry: 5, lid: 0.8 });
        for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) s.dot(4 + k * 4 + (i & 1), 24 - i * 5 + (k > 0 && k < 5 ? 3 : 1), '#1d171c');
      },
      59,
    ),
    cart: solid(
      54,
      38,
      (s) => {
        s.crate(2, 7, 37, 11, 9, INK.wood);
        s.box(4, 9, 33, 8, '#43291f');
        for (let i = 0; i < 6; i++) s.bush(7 + i * 5, 10 + (i & 1) * 3, 4, 4, INK.leaf, i);
        for (let i = 0; i < 6; i++) {
          s.box(6 + i * 5, 8 + ((i * 3) % 5), 3, 2, ['#f0cf4a', '#e2685a', '#fff3e0'][i % 3]);
        }
        for (let x = 39; x < 53; x++) for (let j = 0; j < 3; j++) s.lit(x, 21 + j, INK.wood, j === 0 ? 0.95 : j === 1 ? 0.5 : 0.1, 0);
        for (let y = -9; y <= 9; y++)
          for (let x = -9; x <= 9; x++) {
            const q = P.hyp(x, y);
            if (q > 9.3) continue;
            if (q > 6.8 || q < 2 || Math.abs(x) < 0.6 || Math.abs(y) < 0.6 || Math.abs(Math.abs(x) - Math.abs(y)) < 0.6)
              s.lit(19 + x, 28 + y, INK.wood, 0.56 - (x + y) * 0.03, 0.2);
          }
      },
      60,
    ),
    rockring: solid(
      44,
      24,
      (s) => {
        for (let y = -7; y <= 7; y++)
          for (let x = -15; x <= 15; x++) if (P.hyp(x / 15, y / 7) < 1) s.lit(21 + x, 12 + y, INK.dark, 0.3 + hash(x, y) * 0.3, 0.3);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.283 - 1.57 + 0.2;
          s.heap(Math.round(21 + Math.cos(a) * 16), Math.round(15 + Math.sin(a) * 7), 4, 6, INK.stone, 0.1);
        }
        for (const [x, y, w] of [
          [13, 11, 16],
          [16, 14, 13],
        ])
          for (let i = 0; i < w; i++) for (let j = 0; j < 3; j++) s.lit(x + i, y + j - ((i * 0.2) | 0), INK.wood, j === 0 ? 0.8 : j === 1 ? 0.42 : 0.1, 0);
      },
      61,
    ),
    bushes: solid(
      50,
      28,
      (s) => {
        s.bush(35, 16, 12, 10, INK.leaf, 1);
        s.bush(13, 15, 12, 11, INK.leaf, 2);
        s.bush(24, 19, 11, 8, INK.leaf, 4);
        for (let i = 0; i < 9; i++) {
          const x = 5 + ((i * 13) % 38),
            y = 6 + ((i * 7) % 14);
          s.box(x, y, 2, 2, i % 2 ? '#f0cf4a' : '#fff3e0');
        }
      },
      62,
    ),
  };

  // the shelter over the pumps: you see its roof, then the board along the front
  A.canopy = solid(
    154,
    32,
    (s) => {
      s.under = 1;
      for (let y = 0; y < 17; y++)
        for (let x = 1; x < 152; x++)
          s.lit(x, 1 + y, INK.white, 0.82 - (x / 152) * 0.12 + ((x - 1) % 25 === 0 ? -0.24 : (x - 1) % 25 === 1 ? 0.12 : 0) + (y === 0 ? 0.2 : 0), 0.16);
      for (const [x, y] of [
        [30, 5],
        [104, 3],
      ]) {
        s.crate(x, y, 14, 5, 5, INK.gal, { slats: 0 });
        s.shadow(x + 14, y + 4, 4, 7, 0.24);
      }
      for (let x = 1; x < 152; x++)
        for (let j = 0; j < 13; j++) s.lit(x, 18 + j, j > 8 ? INK.paint : INK.white, (j === 0 ? 0.99 : j > 11 ? 0.3 : 0.7) - (x > 146 ? 0.2 : 0), 0);
    },
    63,
  );
};
