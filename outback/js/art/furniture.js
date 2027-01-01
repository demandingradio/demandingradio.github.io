// Outback: the furniture in every room, to the rule in solid.js: you see the top of it, its front’s darker, it’s lit from the left. A.furn(what, n) draws one the first time it’s wanted and keeps it. Its foot is the bottom of the picture.
P.parts.artCountry.furniture = (art) => {
  const { A, OUT } = art,
    { solid, INK, shades } = A,
    { hash } = P;

  const OAK = shades('#4a2c24', '#7a5236', '#a5714a', '#c4905e', '#dcac74', '#ecc48c'),
    DARK = shades('#331d1c', '#553128', '#7a4630', '#985c3e', '#b87850', '#dca478'),
    CLOTH = shades('#6b2a24', '#943a2f', '#b84c3a', '#d06850', '#e58a6c', '#f6b698'),
    LINEN = shades('#b0a089', '#cdbea4', '#e4d8c0', '#f4ecd8', '#fffaf0', '#ffffff'),
    STEEL = shades('#4a5560', '#6b7880', '#8d9a9e', '#aab6b8', '#c8d2d2', '#eef4f2'),
    ENAMEL = shades('#9aa6ac', '#b8c4c8', '#d2dcde', '#e6eef0', '#f6fafa', '#ffffff'),
    IRON = shades('#1f1c22', '#322f38', '#46434c', '#5c5a62', '#7c7a84', '#aaa8b0'),
    BLUE = shades('#2a4358', '#3a5e7a', '#4f7c9a', '#6896b4', '#8ab4cc', '#b8d8e4'),
    GRASS = shades('#33513c', '#48704e', '#619060', '#7fae78', '#a0c890', '#c8e4b4'),
    GOODS = ['#c9543c', '#e2b85a', '#6da3a6', '#7fa35c', '#8f7ab8', '#fff6e0', '#d98f5e'].map((c) =>
      shades(...[0.5, 0.7, 0.86, 1, 1.14, 1.32].map((k) => A.tone(c, k))),
    );

  // ---------- parts ----------
  // four thin legs with a top on them. x, y: the back left of the top; d how deep, foot: where it stands
  const leg = (s, x, y0, y1, ink, w = 3) => {
      for (let y = y0; y < y1; y++) for (let k = 0; k < w; k++) s.lit(x + k, y, ink, 0.92 - (k / Math.max(1, w - 1)) * 0.74, 0);
    },
    table = (s, x, y, w, d, foot, ink = OAK, { thick = 3, legs = 3 } = {}) => {
      for (const X of [x + 3, x + w - 3 - legs]) leg(s, X, y + 2, foot - 3, ink, legs); // the back ones
      for (let j = y + d + thick; j < foot; j++) for (let i = x + 2; i < x + w - 2; i++) if (j < y + d + thick + 3 && s.on(i, j)) s.dim(i, j, 0.4);
      s.crate(x, y, w, d, thick, ink, { slats: 0 });
      for (const X of [x + 1, x + w - 1 - legs]) {
        leg(s, X, y + d + thick, foot, ink, legs);
        for (const k of [0, 1]) for (let i = 0; i < legs; i++) s.dim(X + i, y + d + thick + k, 0.4);
      }
    },
    // a dark hole in the front of something, with a shadow under its top edge
    hole = (s, x, y, w, h, ink = DARK) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s.lit(x + i, y + j, ink, (j < 2 || i < 1 ? 0 : 0.24) + (j / h) * 0.14, 0.1);
      for (let i = 0; i < w; i++) s.lit(x + i, y + h, OAK, 0.98, 0);
    },
    // a row of tins, boxes and books, standing on y
    row = (s, x, y, w, seed, z) => {
      for (let i = 0, a = x; a < x + w - 2; i++) {
        const q = Math.min(3 + ((hash(i, seed) * 4) | 0), x + w - a),
          h = z - ((hash(i, seed + 5) * 3) | 0),
          C = GOODS[(hash(i, seed + 9) * 7) | 0];
        for (let k = 0; k < q - 1; k++)
          for (let j = 0; j < h; j++) s.lit(a + k, y - h + j, C, (j === 0 ? 0.96 : 0.7) - (k === q - 2 ? 0.34 : 0) + (k === 0 ? 0.14 : 0), 0);
        if (q > 4) for (let k = 0; k < q - 2; k++) for (const j of [0, 1]) s.lit(a + k, y - (h >> 1) - 1 + j, LINEN, 0.9 - k * 0.1, 0);
        for (let j = 1; j < h; j++) s.dot(a + q - 1, y - h + j, '#2f1a1c');
        a += q;
      }
    },
    // drawers down the front of something
    drawers = (s, x, y, w, h, n, ink, knob = INK.gold) => {
      for (let q = 0; q < n; q++) {
        const Y = y + q * h;
        for (let j = 0; j < h - 1; j++)
          for (let i = 0; i < w; i++) s.lit(x + i, Y + j, ink, j === 0 ? 0.92 : i === 0 ? 0.7 : i === w - 1 || j === h - 2 ? 0.14 : 0.5, 0.05);
        for (let i = -2; i < 2; i++) (s.lit(x + (w >> 1) + i, Y + (h >> 1) - 1, knob, 0.9, 0), s.dim(x + (w >> 1) + i, Y + (h >> 1), 0.4));
      }
    },
    // the front of a panelled thing
    panels = (s, x, y, w, h, n, ink) => {
      const q = w / n;
      for (let p = 0; p < n; p++)
        for (let j = 2; j < h - 2; j++)
          for (let i = 2; i < q - 2; i++) {
            const e = j === 2 || i < 3 ? 0.14 : j === h - 3 || i >= q - 3 ? 0.84 : 0.56;
            s.lit(Math.round(x + p * q + i), y + j, ink, e, 0.05);
          }
    },
    sack = (s, x, y, ink) => {
      s.ball(x, y - 6, 9, 7, ink, 0.2);
      for (let i = -6; i < 7; i++) s.lit(x + i, y, ink, 0.1, 0);
      s.ball(x, y - 14, 4, 2, ink, 0);
      for (let i = -2; i < 3; i++) s.lit(x + i, y - 12, OAK, 0.3, 0);
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) s.lit(x - 3 + i, y - 8 + j, CLOTH, 0.7 - i * 0.06, 0);
    },
    // sheets and blankets, from above. x, y is the top left; ends: how high the bed’s foot stands
    bedding = (s, x, y, w, h, quilt) => {
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const roll = i < 2 ? 0.1 : i > w - 4 ? -0.24 : 0;
          if (j < 12) s.lit(x + i, y + j, LINEN, 0.66 + roll + (j === 0 ? 0.2 : 0), 0.1);
          else if (j < 16) s.lit(x + i, y + j, LINEN, 0.92 + roll - (j === 15 ? 0.5 : 0), 0);
          else quilt(x + i, y + j, i, j - 16, roll);
        }
      // the pillow
      s.ball(x + (w >> 1), y + 6, (w >> 1) - 4, 4.4, LINEN, 0.1);
      for (let i = 5; i < w - 4; i++) s.dim(x + i, y + 11, 0.22);
    };

  const F = {
    shelf: (n) =>
      solid(44, 56, (s) => {
        s.crate(0, 0, 43, 6, 49, OAK, { slats: 0 });
        for (let i = 0; i < 3; i++) {
          hole(s, 3, 9 + i * 15, 37, 12);
          row(s, 4, 21 + i * 15, 35, n * 7 + i, 9);
          for (let x = 3; x < 40; x++) (s.dim(x, 9 + i * 15, 0.5), s.dim(x, 10 + i * 15, 0.3));
        }
      }),
    books: () =>
      solid(26, 43, (s) => {
        s.crate(0, 0, 25, 6, 36, OAK, { slats: 0 });
        for (let i = 0; i < 3; i++) {
          hole(s, 3, 9 + i * 11, 19, 9);
          row(s, 3, 18 + i * 11, 19, 60 + i, 8);
          for (let x = 3; x < 22; x++) s.dim(x, 9 + i * 11, 0.5);
        }
        // one left lying on top
        s.crate(5, 0, 10, 3, 2, CLOTH, { slats: 0 });
      }),
    pigeon: () =>
      solid(46, 49, (s) => {
        s.crate(0, 0, 45, 6, 42, OAK, { slats: 0 });
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 6; i++) {
            const x = 2 + i * 7,
              y = 8 + j * 10;
            hole(s, x, y, 6, 8);
            if (hash(i, j + 40) > 0.35) {
              for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) s.lit(x + a, y + 4 + b, LINEN, b === 0 ? 1 : 0.7 - a * 0.08, 0);
              s.dot(x + 3, y + 5, '#c9543c');
            }
          }
      }),
    counter: (w) =>
      solid(w + 4, 21, (s) => {
        for (let j = 0; j < 11; j++)
          for (let i = 2; i < w + 1; i++)
            s.lit(
              i,
              9 + j,
              OAK,
              [0.16, 0.56, 0.5, 0.5, 0.48, 0.46, 0.44, 0.42, 0.4][(i - 2) % 9] - (j < 2 ? 0.34 : 0) - (j > 9 ? 0.2 : 0) - (i > w - 3 ? 0.14 : 0),
              0.1,
            );
        s.crate(0, 0, w + 3, 6, 3, OAK, { slats: 0 });
        for (let i = 2; i < w; i++) if (hash(i >> 3, 4) > 0.5) s.lit(i, 3, OAK, 0.7, 0);
        s.shadow(2, 9, w - 1, 2, 0.4);
      }),
    bar: (w) =>
      solid(w + 4, 37, (s) => {
        const y = 14;
        for (let j = 0; j < 15; j++) for (let i = 2; i < w + 1; i++) s.lit(i, y + 9 + j, DARK, 0.6 - (i > w - 3 ? 0.2 : 0), 0.1);
        panels(s, 2, y + 9, w - 1, 15, Math.round(w / 14), DARK);
        s.crate(0, y, w + 3, 6, 3, DARK, { slats: 0 });
        s.shadow(2, y + 9, w - 1, 2, 0.45);
        // the brass rail for your boots
        for (let i = 2; i < w + 1; i++) (s.lit(i, y + 20, INK.gold, 0.95, 0), s.lit(i, y + 21, INK.gold, 0.2, 0));
        // three taps
        for (const a of [32, 40, 48]) {
          s.drum(a, y + 5, 2, 3, STEEL, { ry: 1 });
          leg(s, a - 1, y - 8, y + 4, INK.gold, 3);
          s.ball(a, y - 9, 2, 3, a === 40 ? GRASS : CLOTH, 0);
        }
        // Merv’s tea
        s.drum(12, y + 5, 3, 5, LINEN, { ry: 1.6, inside: OAK });
        s.lit(16, y + 1, LINEN, 0.6, 0);
        s.lit(16, y + 3, LINEN, 0.4, 0);
        // a towel, and two glasses
        for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) s.lit(w - 34 + i, y + 1 + j, j % 4 === 1 ? CLOTH : LINEN, (j > 4 ? 0.5 : 0.86) - i * 0.012, 0);
        for (const a of [w - 12, w - 6]) s.drum(a, y + 5, 2, 5, INK.glass, { ry: 1, inside: INK.glass });
      }),
    till: () =>
      solid(20, 22, (s) => {
        s.crate(1, 9, 17, 5, 7, INK.gold, { slats: 0 });
        s.crate(3, 0, 13, 3, 6, INK.gold, { slats: 0 });
        s.box(5, 4, 9, 4, '#fff6e0');
        s.box(6, 5, 1, 2, OUT);
        s.box(10, 5, 2, 2, OUT);
        for (let i = 0; i < 6; i++) for (const j of [10, 12]) s.box(3 + i * 2 + (j > 10 ? 1 : 0), j, 1, 1, '#fff6e0');
        for (let i = 3; i < 16; i++) s.lit(i, 17, INK.gold, 0.02, 0);
        s.lit(9, 18, STEEL, 0.9, 0);
      }),
    jar: () =>
      solid(32, 17, (s) => {
        [CLOTH, INK.gold, GRASS].forEach((C, i) => {
          const x = 5 + i * 10;
          s.drum(x, 15, 4, 11, INK.glass, { ry: 1.6 });
          for (let j = 0; j < 7; j++) for (let k = -3; k < 4; k++) s.lit(x + k, 8 + j, C, 0.7 - k * 0.09 + (hash(k + i * 9, j) - 0.5) * 0.5, 0);
          for (let j = 5; j < 13; j++) s.lit(x - 2, j, LINEN, 0.96, 0);
          s.drum(x, 4, 4, 2, DARK, { ry: 1.6 });
          s.dot(x, 1, '#e0b27c');
        });
      }),
    pies: () =>
      solid(26, 27, (s) => {
        s.crate(1, 0, 23, 6, 19, STEEL, { slats: 0 });
        for (let j = 0; j < 16; j++) for (let i = 0; i < 19; i++) s.dot(3 + i, 8 + j, j === 8 ? '#a07a3c' : j < 2 ? '#e0a85a' : '#ffdf96');
        for (let i = 0; i < 3; i++)
          for (const y of [15, 23]) {
            s.ball(6 + i * 6, y - 1, 2.6, 1.6, OAK, 0);
            s.lit(5 + i * 6, y - 2, OAK, 1, 0);
          }
        for (let j = 0; j < 9; j++) s.dot(8 + j, 18 - j, '#fffbe6');
      }),
    sacks: () =>
      solid(38, 36, (s) => {
        sack(s, 17, 25, INK.stone);
        sack(s, 9, 33, INK.stone);
        sack(s, 27, 34, INK.stone);
      }),
    stand: () =>
      solid(28, 42, (s) => {
        s.drum(13, 40, 8, 2, DARK, { ry: 2.6 });
        leg(s, 12, 10, 39, OAK, 3);
        s.drum(13, 13, 5, 1, OAK, { ry: 2 });
        // the hat: a wide brim, and a crown with a dint in it
        for (let j = -4; j <= 4; j++)
          for (let i = -12; i <= 12; i++) if ((i / 12.4) ** 2 + (j / 4.4) ** 2 <= 1) s.lit(13 + i, 9 + j, OAK, 0.8 - i * 0.02 - (j > 2 ? 0.4 : 0), 0.1);
        s.drum(13, 10, 7, 6, OAK, { ry: 2.4, hoops: [5] });
        for (let i = -3; i < 4; i++) s.lit(13 + i, 4, OAK, 0.2, 0);
      }),
    barrel: () =>
      solid(22, 34, (s) => {
        for (const [x, y, C] of [
          [7, 0, OAK],
          [12, 2, STEEL],
          [14, 1, OAK],
        ])
          s.bar(x, y, 10, 16, 2, C);
        s.drum(10, 32, 8, 19, OAK, { ry: 4, hoops: [4, 14], bulge: 2, inside: INK.dark });
        for (const [x, y, C] of [
          [7, 0, OAK],
          [12, 2, STEEL],
          [15, 1, OAK],
        ])
          s.bar(x, y, x + (10 - x) * 0.7, 13, 2, C);
        s.crate(4, 0, 6, 2, 3, STEEL, { slats: 0 });
      }),
    cabinet: () =>
      solid(20, 47, (s) => {
        s.crate(0, 0, 19, 6, 40, STEEL, { slats: 0 });
        for (let q = 0; q < 3; q++) {
          const Y = 9 + q * 12;
          for (let j = 0; j < 11; j++)
            for (let i = 0; i < 15; i++) s.lit(2 + i, Y + j, STEEL, j === 0 ? 0.96 : i === 0 ? 0.7 : i === 14 || j === 10 ? 0.06 : 0.42, 0.05);
          for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) s.lit(6 + i, Y + 3 + j, LINEN, 0.8 - i * 0.04, 0);
          for (let i = 0; i < 5; i++) (s.lit(7 + i, Y + 7, STEEL, 1, 0), s.lit(7 + i, Y + 8, STEEL, 0, 0));
        }
      }),
    desk: (radio) =>
      solid(52, radio ? 44 : 34, (s) => {
        const y = radio ? 21 : 11;
        for (let i = 16; i < 35; i++) for (let j = 0; j < 10; j++) s.lit(i, y + 11 + j, INK.dark, 0.16 + j * 0.02, 0.1);
        for (const x of [2, 33]) {
          for (let j = 0; j < 11; j++) for (let i = 0; i < 16; i++) s.lit(x + i, y + 10 + j, OAK, 0.44, 0.1);
          drawers(s, x + 1, y + 12, 14, 5, 2, OAK);
        }
        s.crate(0, y, 51, 8, 3, OAK, { slats: 0 });
        s.shadow(2, y + 11, 47, 2, 0.42);
        if (radio) {
          // the flying doctor’s radio, and its microphone
          s.crate(4, y - 14, 27, 5, 15, BLUE, { slats: 0 });
          for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) s.lit(7 + i, y - 6 + j, INK.gold, j < 1 ? 0.3 : 0.86, 0);
          s.bar(11, y - 1, 14, y - 5, 1, CLOTH);
          for (let i = 0; i < 3; i++) s.ball(21 + i * 3, y - 4, 1, 1, LINEN, 0);
          for (let i = 0; i < 20; i += 2) for (const j of [3, 5]) s.lit(8 + i, y + j, BLUE, 0.02, 0);
          s.drum(40, y + 7, 4, 1, IRON, { ry: 1.6 });
          leg(s, 39, y - 5, y + 6, STEEL, 2);
          s.ball(40, y - 8, 3, 4, STEEL, 0.4);
          for (let i = -2; i < 3; i++) s.lit(40 + i, y - 7, IRON, 0.3, 0);
        } else {
          // papers, and a telephone
          for (let i = 0; i < 12; i++)
            for (let j = 0; j < 6; j++)
              (s.lit(9 + i, y + 1 + j, LINEN, i === 11 || j === 5 ? 0.4 : 0.92, 0), i > 1 && i < 10 && j % 2 && s.lit(9 + i, y + 1 + j, LINEN, 0.24, 0));
          s.bar(23, y + 6, 27, y + 2, 1, BLUE);
          s.crate(34, y - 3, 12, 4, 6, IRON, { slats: 0 });
          s.ball(40, y + 3, 2, 2, LINEN, 0);
          s.crate(32, y - 6, 16, 2, 2, IRON, { slats: 0 });
          for (const x of [32, 45]) s.crate(x, y - 5, 3, 1, 3, IRON, { slats: 0 });
        }
      }),
    chair: () =>
      solid(20, 29, (s) => {
        for (const x of [2, 15]) leg(s, x, 18, 26, DARK);
        for (let j = 0; j < 15; j++)
          for (let i = 0; i < 17; i++) {
            const e = i < 3 || i > 13 || j < 3;
            s.lit(1 + i, j, OAK, e ? (j === 0 ? 1 : 0.7) - (i > 13 ? 0.3 : 0) : 0.1, 0);
            if (!e) s.lit(1 + i, j, CLOTH, 0.56 - (i - 8) * 0.03 - (j < 5 ? 0.24 : 0), 0.2);
          }
        s.crate(0, 15, 19, 7, 3, OAK, { slats: 0 });
        for (let j = 0; j < 6; j++) for (let i = 0; i < 15; i++) s.lit(2 + i, 15 + j, CLOTH, j < 1 ? 0.24 : 0.86 - i * 0.02, 0.1);
        for (const x of [0, 16]) leg(s, x, 24, 29, OAK, 3);
      }),
    fleeces: () =>
      solid(36, 27, (s) => {
        table(s, 0, 5, 35, 12, 26, OAK);
        [LINEN, INK.stone, OAK].forEach((C, i) => {
          for (let k = 0; k < 5; k++) s.ball(6 + i * 11 + [0, -3, 3, -1, 2][k], 9 + [-3, 0, 0, 2, 2][k], 4, 3.4, C, 0.9);
        });
      }),
    pstool: () =>
      solid(20, 13, (s) => {
        for (const x of [3, 14]) leg(s, x, 5, 12, DARK);
        s.crate(1, 0, 17, 5, 3, CLOTH, { slats: 0 });
      }),
    bstool: () =>
      solid(14, 19, (s) => {
        s.drum(6, 17, 5, 1, STEEL, { ry: 2 });
        leg(s, 5, 5, 16, STEEL, 3);
        s.drum(6, 7, 6, 3, CLOTH, { ry: 3 });
        for (let i = -5; i < 6; i++) s.dot(6 + i, 9 + Math.round(Math.sqrt(1 - (i / 6) ** 2) * 1), '#d8dcd8');
      }),
    rtable: () =>
      solid(36, 33, (s) => {
        s.drum(17, 31, 8, 2, DARK, { ry: 3 });
        leg(s, 15, 16, 29, DARK, 5);
        s.drum(17, 17, 16, 3, OAK, { ry: 8 });
        for (let j = 0; j < 9; j++) for (let i = -10; i < 11; i++) if (j % 3 === 0 && Math.abs(i) < 9 - Math.abs(j - 5)) s.lit(17 + i, 9 + j, OAK, 0.66, 0.2);
        // a beer, with the froth on, and a ring where the last one was
        for (let a = 0; a < 6.3; a += 0.5) s.lit(Math.round(10 + Math.cos(a) * 3), Math.round(15 + Math.sin(a) * 1.6), OAK, 0.4, 0);
        s.drum(23, 14, 3, 7, INK.gold, { ry: 1.4, inside: LINEN });
        for (let i = -2; i < 4; i++) s.lit(23 + i, 8, LINEN, 0.96 - i * 0.05, 0);
      }),
    // the fire’s surround: what burns in it is drawn as it goes (js/town/furniture-pub-hall.js)
    fire: () =>
      solid(46, 50, (s) => {
        s.wall(4, 11, 37, 38, INK.brick, { kind: 'brick', shade: 0, trim: 0, dust: 0 });
        for (let j = 0; j < 23; j++)
          for (let i = 0; i < 23; i++) if (j > 3 || Math.abs(i - 11) < 8 + j) s.lit(11 + i, 26 + j, INK.dark, 0.1 + (i < 3 ? 0.1 : 0), 0);
        for (let i = 0; i < 23; i++) for (let j = 0; j < 5; j++) s.lit(11 + i, 44 + j, INK.stone, 0.24 + j * 0.05, 0.2);
        s.crate(0, 5, 45, 5, 4, OAK, { slats: 0 });
        s.shadow(4, 14, 37, 3, 0.42);
        s.drum(16, 9, 3, 7, BLUE, { ry: 1.2 });
        s.crate(27, 1, 9, 2, 5, INK.gold, { slats: 0 });
        s.ball(31, 5, 2, 2, LINEN, 0);
      }),
    chairs: () =>
      solid(44, 22, (s) => {
        for (const a of [3, 17, 31]) {
          for (const x of [a, a + 8]) leg(s, x, 13, 19, DARK, 2);
          s.chair(a, 21, OAK);
        }
      }),
    urn: () =>
      solid(32, 43, (s) => {
        // a trestle with a cloth on it, right down to the floor
        s.crate(0, 20, 31, 9, 14, LINEN, { slats: 0 });
        for (let i = 0; i < 31; i++) for (let j = 0; j < 13; j++) if (i % 6 === 5) s.lit(i, 30 + j, LINEN, 0.16, 0);
        s.drum(11, 28, 7, 20, STEEL, { ry: 3 });
        s.drum(11, 7, 3, 2, IRON, { ry: 1.4 });
        s.bar(17, 23, 21, 23, 2, INK.gold);
        s.drum(26, 28, 2, 3, BLUE, { ry: 1, inside: OAK });
        s.drum(22, 31, 2, 3, BLUE, { ry: 1, inside: OAK });
      }),
    sdesk: () =>
      solid(32, 24, (s) => {
        table(s, 0, 1, 31, 11, 23, OAK);
        s.drum(27, 5, 2, 1, IRON, { ry: 1.2, inside: BLUE });
        for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) s.lit(9 + i, 4 + j, LINEN, i === 9 || j === 5 ? 0.3 : i === 4 ? 0.5 : 0.94, 0);
        s.bar(22, 10, 26, 7, 1, CLOTH);
      }),
    bed: () =>
      solid(36, 52, (s) => {
        // its head, its side rail, and the blanket hanging over the foot of it
        for (const x of [0, 32]) leg(s, x, 2, 50, STEEL, 3);
        for (let i = 0; i < 35; i++) for (let j = 0; j < 3; j++) s.lit(i, 1 + j, STEEL, 0.98 - j * 0.3, 0);
        for (let i = 6; i < 32; i += 6) for (let j = 4; j < 9; j++) s.lit(i, j, STEEL, 0.7, 0);
        bedding(s, 2, 7, 31, 35, (x, y, i, j, r) => s.lit(x, y, GRASS, 0.72 + r - (i % 8 === 7 ? 0.14 : 0) - (j % 9 === 8 ? 0.14 : 0), 0.1));
        for (let i = 0; i < 31; i++) for (let j = 0; j < 7; j++) s.lit(2 + i, 42 + j, GRASS, j === 0 ? 0.5 : 0.24 - j * 0.02, 0.1);
        for (let i = 0; i < 35; i++) for (let j = 0; j < 3; j++) s.lit(i, 40 + j, STEEL, 0.98 - j * 0.36, 0);
        for (const x of [0, 32]) leg(s, x, 38, 52, STEEL, 3);
      }),
    scales: () =>
      solid(24, 48, (s) => {
        s.crate(1, 38, 20, 6, 3, STEEL, { slats: 0 });
        for (let i = 3; i < 19; i++) for (const j of [39, 41]) s.lit(i, j, IRON, 0.4, 0);
        leg(s, 10, 6, 38, ENAMEL, 3);
        s.crate(2, 1, 19, 3, 6, ENAMEL, { slats: 0 });
        for (let i = 4; i < 20; i += 2) s.lit(i, 6, IRON, 0.2, 0);
        s.box(13, 5, 2, 4, '#c9543c');
      }),
    altar: () =>
      solid(56, 33, (s) => {
        s.crate(0, 9, 55, 9, 14, LINEN, { slats: 0 });
        for (let i = 0; i < 55; i++) {
          for (let j = 0; j < 13; j++) if (i % 7 === 6) s.lit(i, 19 + j, LINEN, 0.14, 0);
          if (i % 3) s.lit(i, 21, INK.gold, 0.7, 0);
        }
        for (let i = 0; i < 15; i++) for (let j = 0; j < 23; j++) s.lit(20 + i, 9 + j, GRASS, j < 9 ? 0.86 : 0.5 - (i > 12 ? 0.2 : 0), 0.1);
        for (let j = 0; j < 9; j++) for (const k of [0, 1]) s.lit(26 + k, 21 + j, INK.gold, 0.94 - k * 0.4, 0);
        for (let i = 0; i < 7; i++) s.lit(24 + i, 24, INK.gold, 0.9, 0);
        // the open book, and two candles in their sticks
        for (let i = 0; i < 17; i++)
          for (let j = 0; j < 7; j++)
            s.lit(19 + i, 9 + j, LINEN, i === 8 ? 0.1 : j === 6 ? 0.2 : (i < 8 ? 0.98 : 0.8) - (j % 2 && i % 8 > 1 && i % 8 < 7 ? 0.36 : 0), 0);
        for (const x of [7, 46]) {
          s.drum(x, 15, 3, 2, INK.gold, { ry: 1.4 });
          leg(s, x - 1, 2, 12, LINEN, 3);
        }
      }),
    organ: () =>
      solid(42, 66, (s) => {
        for (let i = 0; i < 7; i++) {
          const h = 18 + [0, 5, 9, 12, 9, 5, 0][i];
          s.drum(5 + i * 5, 36, 2, h, INK.gold, { ry: 1, inside: INK.dark });
          s.box(4 + i * 5, 30, 2, 2, OUT);
        }
        s.crate(0, 31, 41, 7, 27, DARK, { slats: 0 });
        s.crate(2, 46, 37, 5, 3, DARK, { slats: 0 });
        for (let i = 0; i < 33; i++) for (let j = 0; j < 4; j++) s.lit(4 + i, 46 + j, LINEN, i % 4 === 3 ? 0.1 : 0.96 - (j === 3 ? 0.4 : 0), 0);
        for (let i = 0; i < 8; i++) if (i % 7 !== 2) for (const k of [0, 1]) for (const j of [0, 1]) s.box(7 + i * 4 + k, 46 + j, 1, 1, '#2a1a1e');
        for (let i = 0; i < 11; i++) for (let j = 0; j < 6; j++) s.lit(15 + i, 39 + j, LINEN, j % 2 ? 0.4 : 0.92, 0);
        s.shadow(3, 54, 35, 3, 0.46);
        for (const x of [14, 23]) s.crate(x, 60, 5, 2, 2, INK.gold, { slats: 0 });
      }),
    pew: () =>
      solid(68, 25, (s) => {
        // its back first: the top edge of it, then the seat you look down on, then its front
        for (let i = 0; i < 65; i++) {
          for (let j = 0; j < 10; j++)
            s.lit(1 + i, 2 + j, DARK, j < 2 ? 0.99 - j * 0.14 : 0.52 - (j === 6 ? 0.24 : 0) - (i > 60 ? 0.2 : 0) - (j > 8 ? 0.24 : 0), 0.1);
          for (let j = 0; j < 6; j++) s.lit(1 + i, 12 + j, DARK, j < 1 ? 0.4 : 0.86 - (j === 3 ? 0.12 : 0), 0.1);
          for (let j = 0; j < 5; j++) s.lit(1 + i, 18 + j, DARK, j < 2 ? 0.4 - j * 0.16 : 0.06, 0);
        }
        // hymn books
        for (const x of [16, 40, 47]) s.crate(x, 12, 6, 3, 1, CLOTH, { slats: 0 });
        for (const x of [0, 63]) {
          leg(s, x, 1, 24, DARK, 4);
          for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) s.lit(x + k, j, DARK, 1, 0);
        }
      }),
    workb: () =>
      solid(72, 36, (s) => {
        for (let i = 5; i < 66; i++) for (let j = 0; j < 14; j++) s.lit(i, 20 + j, INK.dark, 0.12 + j * 0.014, 0.1);
        s.crate(12, 25, 17, 3, 6, CLOTH, { slats: 0 });
        s.drum(40, 33, 4, 7, STEEL, { ry: 1.6 });
        s.drum(50, 33, 4, 6, BLUE, { ry: 1.6 });
        table(s, 0, 7, 70, 11, 35, OAK, { thick: 3, legs: 4 });
        // a vice, a cup, some brass things on a sheet of paper
        s.crate(14, 3, 13, 5, 6, BLUE, { slats: 0 });
        s.bar(20, 6, 20, 14, 2, STEEL);
        s.bar(16, 14, 25, 14, 1, STEEL);
        for (let i = 0; i < 20; i++) for (let j = 0; j < 7; j++) s.lit(38 + i, 9 + j, LINEN, 0.9 - (i === 19 || j === 6 ? 0.4 : 0), 0);
        for (const [x, y] of [
          [41, 11],
          [47, 13],
          [53, 11],
        ])
          s.drum(x, y, 2, 2, INK.gold, { ry: 1.2, inside: INK.dark });
        s.bar(60, 14, 66, 10, 2, STEEL);
      }),
    // one side of the hoist
    hoist: () =>
      solid(10, 72, (s) => {
        s.crate(0, 66, 9, 3, 2, STEEL, { slats: 0 });
        for (let j = 0; j < 63; j++) for (let k = 0; k < 7; k++) s.lit(1 + k, 4 + j, ((j + k) >> 3) % 2 ? INK.gold : IRON, 0.86 - k * 0.11, 0);
        s.crate(0, 0, 9, 3, 2, INK.gold, { slats: 0 });
      }),
    tyres: () =>
      solid(30, 44, (s) => {
        for (let i = 0; i < 4; i++) {
          s.drum(14, 42 - i * 7, 13, 6, INK.rubber, { ry: 5, inside: INK.dark, lid: 0.8 });
          for (let k = -12; k < 13; k += 3)
            for (let j = 0; j < 3; j++) s.lit(14 + k, Math.round(38 - i * 7 + Math.sqrt(1 - (k / 13) ** 2) * 5) - 5 + j, INK.rubber, 0.04, 0);
        }
      }),
    drum: () =>
      solid(22, 34, (s) => {
        s.drum(10, 32, 9, 23, BLUE, { ry: 4, hoops: [7, 15] });
        s.drum(13, 8, 2, 1, STEEL, { ry: 1 });
        for (let i = -4; i < 5; i++) for (let j = 0; j < 5; j++) s.lit(9 + i, 22 + j, LINEN, 0.8 - i * 0.05, 0);
        for (let i = -2; i < 3; i++) s.lit(9 + i, 24, CLOTH, 0.6, 0);
      }),
    fridge: () =>
      solid(28, 55, (s) => {
        s.crate(0, 0, 27, 7, 47, ENAMEL, { slats: 0 });
        for (let j = 0; j < 35; j++) for (let i = 0; i < 21; i++) s.lit(3 + i, 10 + j, INK.glass, j < 2 || i < 1 ? 0.1 : 0.72 - (j / 35) * 0.2, 0.1);
        for (let j = 0; j < 4; j++) {
          for (let i = 0; i < 5; i++) {
            s.drum(6 + i * 4, 18 + j * 9, 1.4, 4, [CLOTH, INK.gold, GRASS, LINEN][j], { ry: 0.6 });
            s.box(5 + i * 4, 12 + j * 9, 2, 2, '#3a2a30');
          }
          for (let i = 0; i < 21; i++) s.lit(3 + i, 18 + j * 9, STEEL, 0.96, 0);
        }
        for (let j = 0; j < 34; j++) for (const k of [0, 1]) if (18 - (j >> 1) + k > 3) s.wash(18 - (j >> 1) + k, 11 + j, 1, 1, '#ffffff', 0.5);
        for (let j = 0; j < 9; j++) (s.lit(24, 26 + j, STEEL, 0.3, 0), s.lit(25, 26 + j, STEEL, 0.96, 0));
        for (let i = 2; i < 25; i += 2) for (const j of [48, 50]) s.lit(i, j, STEEL, 0.1, 0);
      }),
    cards: () =>
      solid(24, 42, (s) => {
        s.drum(11, 40, 8, 2, STEEL, { ry: 2.6 });
        leg(s, 10, 0, 39, STEEL, 3);
        for (let j = 0; j < 3; j++)
          for (const x of [1, 12]) {
            const C = [BLUE, OAK, LINEN][(j + (x > 1)) % 3];
            for (let b = 0; b < 9; b++)
              for (let a = 0; a < 9; a++)
                s.lit(x + a, 4 + j * 11 + b, a === 0 || b === 0 || a === 8 || b === 8 ? LINEN : b > 5 ? CLOTH : C, a === 8 || b === 8 ? 0.4 : 0.84, 0);
            for (let a = 0; a < 10; a++) (s.lit(x + a, 13 + j * 11, STEEL, 0.9, 0), s.lit(x + a, 14 + j * 11, STEEL, 0.1, 0));
          }
      }),
    // Lou’s case: you look down through the glass top of it. The stones twinkle as it goes
    case: (n) =>
      solid(38, 34, (s) => {
        for (let j = 0; j < 17; j++) for (let i = 0; i < 37; i++) s.lit(i, 16 + j, DARK, 0.5 - (i > 33 ? 0.2 : 0) - (j < 2 ? 0.2 : 0), 0.1);
        panels(s, 1, 17, 34, 15, 2, DARK);
        s.crate(0, 0, 37, 16, 2, DARK, { slats: 0 });
        for (let j = 0; j < 12; j++) for (let i = 0; i < 33; i++) s.lit(2 + i, 2 + j, INK.plum, j < 2 || i < 2 ? 0 : 0.22, 0.2);
        for (let i = 0; i < 6; i++) {
          const C = GOODS[[2, 4, 0, 3, 2, 1][(i + n * 2) % 6]];
          s.ball(5 + i * 5, 9, 2, 2, C, 0);
          for (let k = 0; k < 4; k++) s.lit(3 + i * 5 + k, 12, INK.gold, 0.7, 0);
        }
        for (let j = 0; j < 12; j++) for (const k of [0, 1, 2]) s.wash(24 - j + k, 2 + j, 1, 1, '#ffffff', 0.34);
      }),
    // the opal wheel’s bench
    wheel: () =>
      solid(34, 24, (s) => {
        table(s, 0, 1, 33, 9, 23, OAK);
        s.drum(27, 8, 3, 4, BLUE, { ry: 1.6, inside: INK.glass });
      }),
    rocks: () =>
      solid(34, 26, (s) => {
        for (const [x, y, a, b, c] of [
          [17, 9, 7, 6, 0],
          [27, 11, 5, 5, 1],
          [8, 18, 8, 7, 0],
          [23, 18, 9, 7, 1],
        ]) {
          s.ball(x, y, a, b, INK.stone, 0.8);
          for (let k = 0; k < 4; k++)
            (s.lit(x - 1 + k, y - 1 + (k >> 1), GOODS[c ? 4 : 2], 0.9 - k * 0.1, 0), s.lit(x - 1 + k, y + (k >> 1), GOODS[c ? 4 : 2], 0.5, 0));
        }
      }),
    crates: () =>
      solid(34, 36, (s) => {
        s.crate(9, 0, 15, 5, 12, OAK);
        s.crate(1, 16, 15, 5, 14, OAK);
        s.crate(16, 17, 15, 5, 13, OAK);
        for (let i = 9; i < 25; i++) s.dim(i, 17, 0.4);
      }),
    kettle: () =>
      solid(30, 38, (s) => {
        s.crate(0, 13, 27, 8, 16, IRON, { slats: 0 });
        s.drum(13, 18, 8, 1, IRON, { ry: 3 });
        for (let i = 0; i < 15; i++) for (let j = 0; j < 9; j++) s.lit(6 + i, 24 + j, IRON, i === 0 || j === 0 ? 0.1 : i === 14 || j === 8 ? 0.9 : 0, 0);
        s.drum(13, 17, 6, 9, CLOTH, { ry: 2.6 });
        s.bar(19, 13, 23, 8, 2, CLOTH);
        s.ball(13, 6, 1.5, 1.5, IRON, 0);
        for (let a = 0; a < 3.2; a += 0.2) s.lit(Math.round(13 + Math.cos(a) * 6), Math.round(7 - Math.sin(a) * 6), IRON, 0.5 - Math.cos(a) * 0.3, 0);
      }),
    globe: () =>
      solid(24, 33, (s) => {
        s.drum(11, 31, 8, 2, DARK, { ry: 3 });
        leg(s, 10, 20, 29, INK.gold, 3);
        s.ball(11, 13, 10, 10, BLUE, 0.3);
      }),

    // ---------- the homestead ----------
    range: () =>
      solid(40, 48, (s) => {
        s.crate(0, 9, 39, 9, 29, IRON, { slats: 0 });
        for (const x of [11, 28]) s.drum(x, 14, 7, 1, IRON, { ry: 2.6 });
        for (let i = 0; i < 39; i++) (s.lit(i, 20, INK.gold, 0.8, 0), s.lit(i, 21, INK.gold, 0.1, 0));
        for (let i = 0; i < 17; i++) for (let j = 0; j < 14; j++) s.lit(4 + i, 25 + j, IRON, i === 0 || j === 0 ? 0.04 : i === 16 || j === 13 ? 0.94 : 0, 0);
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 14; j++) s.lit(24 + i, 25 + j, IRON, i === 0 || j === 0 ? 0.94 : i === 11 || j === 13 ? 0.06 : 0.44, 0);
        s.bar(26, 32, 33, 32, 2, STEEL);
        s.drum(11, 14, 5, 7, CLOTH, { ry: 2 });
        s.bar(16, 11, 20, 7, 2, CLOTH);
        for (let a = 0; a < 3.2; a += 0.25) s.lit(Math.round(11 + Math.cos(a) * 5), Math.round(5 - Math.sin(a) * 4), IRON, 0.5 - Math.cos(a) * 0.3, 0);
        for (const x of [2, 33]) s.crate(x, 45, 4, 1, 2, IRON, { slats: 0 });
      }),
    camp: () =>
      solid(38, 34, (s) => {
        // no stove yet: a box, and a ring on it, and a billy on that
        s.crate(0, 9, 35, 8, 16, OAK);
        s.drum(16, 14, 7, 2, STEEL, { ry: 2.6, inside: IRON });
        s.drum(16, 12, 4, 7, STEEL, { ry: 1.8, inside: IRON });
        for (let a = 0; a < 3.2; a += 0.3) s.lit(Math.round(16 + Math.cos(a) * 4), Math.round(4 - Math.sin(a) * 3), IRON, 0.7, 0);
      }),
    wireless: () =>
      solid(30, 34, (s) => {
        s.crate(0, 9, 28, 7, 17, DARK, { slats: 0 });
        drawers(s, 2, 18, 24, 7, 2, DARK);
        s.crate(3, 0, 21, 4, 10, OAK, { slats: 0 });
        for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) s.lit(5 + i, 6 + j, DARK, (i + j) % 2 ? 0.1 : 0.5, 0);
        for (let i = 0; i < 6; i++) for (const j of [0, 1]) s.lit(16 + i, 7 + j, INK.gold, 0.95 - j * 0.2, 0);
        s.ball(19, 11, 1.5, 1.5, INK.gold, 0);
        s.shadow(2, 16, 24, 1, 0.4);
      }),
    ownbed: () =>
      solid(52, 60, (s) => {
        // the head of it, the bed, and the patchwork: down over the foot as well
        s.crate(0, 0, 50, 3, 7, OAK, { slats: 0 });
        const Q = [
          ['#6b2f28', '#8a4236', '#ac5a48', '#c9705a', '#dc8c74'],
          ['#8a6c3c', '#ab8a54', '#c8a86e', '#e2c48a', '#f2dcac'],
          ['#3f566a', '#546f86', '#6a869e', '#7f9ab0', '#a2bac8'],
          ['#44603f', '#5c7a54', '#76946a', '#8fae82', '#b0c8a2'],
        ].map((c) => shades(...c));
        const patch = (x, y, i, j, r, k) => {
          const a = Math.floor(i / 8),
            b = Math.floor(j / 8),
            e = i % 8 === 7 || j % 8 === 7;
          s.lit(x, y, Q[(a * 7 + b * 3 + ((a + b) >> 1)) % 4], 0.76 + r - (e ? 0.4 : 0) - (i % 8 === 0 || j % 8 === 0 ? -0.12 : 0) - k, 0.15);
        };
        bedding(s, 2, 8, 46, 41, (x, y, i, j, r) => patch(x, y, i, j, r, 0));
        for (let j = 0; j < 8; j++) for (let i = 0; i < 46; i++) patch(2 + i, 49 + j, i, 24 + j, i > 42 ? -0.1 : 0, 0.36);
        for (const x of [0, 46]) leg(s, x, 46, 60, OAK, 4);
        for (let k = 0; k < 4; k++) for (const x of [0, 46]) s.lit(x + k, 45, OAK, 1, 0);
      }),
    kitchen: () =>
      solid(52, 32, (s) => {
        table(s, 0, 4, 51, 15, 31, OAK, { legs: 4 });
        for (const j of [9, 14]) for (let i = 1; i < 49; i++) s.lit(i, j, OAK, 0.62, 0);
        // a book left open, and a jug
        for (let i = 0; i < 15; i++)
          for (let j = 0; j < 8; j++)
            s.lit(7 + i, 7 + j, LINEN, i === 7 ? 0.1 : j === 7 ? 0.2 : (i < 7 ? 0.98 : 0.8) - (j % 2 && i % 8 > 1 && i % 8 < 6 ? 0.34 : 0), 0);
        s.drum(39, 13, 5, 7, BLUE, { ry: 2, inside: INK.glass });
      }),
    seat: () =>
      solid(16, 22, (s) => {
        for (const x of [2, 10]) leg(s, x, 13, 19, DARK, 2);
        s.chair(2, 21, OAK);
      }),
    gift: () =>
      solid(20, 17, (s) => {
        s.crate(1, 0, 17, 5, 10, OAK, { slats: 0 });
        s.box(5, 8, 8, 4, '#fff6e0');
        s.box(6, 9, 6, 1, '#a08160');
      }),
    case2: () =>
      solid(20, 18, (s) => {
        s.crate(1, 4, 17, 4, 8, BLUE, { slats: 0 });
        s.bar(7, 2, 12, 2, 2, DARK);
        for (const x of [4, 13]) for (let j = 4; j < 16; j++) for (const k of [0, 1]) s.lit(x + k, j, OAK, j < 8 ? 0.9 : 0.5, 0);
        s.box(9, 9, 2, 2, '#e2b85a');
      }),
  };

  // ---------- the shed ----------
  F.sorting = () =>
    solid(84, 40, (s) => {
      // slatted, so the bits fall through, and round, so you can walk about it
      for (const x of [16, 62]) leg(s, x, 14, 34, DARK, 4);
      s.drum(41, 17, 39, 4, OAK, { ry: 12 });
      for (let Y = -11; Y < 12; Y++)
        for (let X = -36; X < 37; X++) {
          if ((X / 37) ** 2 + (Y / 10.6) ** 2 > 1) continue;
          const k = (X + 40) % 5;
          s.lit(41 + X, 13 + Y, k === 4 ? DARK : OAK, k === 4 ? 0.14 : (k === 0 ? 0.98 : 0.8) - (X / 37) * 0.1, 0.1);
        }
      for (const x of [10, 38, 66]) leg(s, x, x === 38 ? 30 : 27, x === 38 ? 40 : 38, OAK, 5);
      for (const x of [10, 38, 66]) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) s.dim(x + i, (x === 38 ? 30 : 27) + j, 0.4);
    });
  F.bench = () => solid(56, 38, (s) => table(s, 0, 0, 55, 14, 37, OAK, { thick: 3, legs: 5 }));

  // for the files that add more: pub-and-church.js
  A.furnKit = { F, table, leg, OAK, DARK, CLOTH, LINEN, STEEL, GRASS, BLUE, IRON };

  const made = {};
  A.furn = (k, n = 0) => (made[k + n] ||= ((im) => ((im.deep = 0), im))(F[k](n)));
};
