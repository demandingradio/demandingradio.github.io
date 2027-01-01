// Outback: what people have put beside the long road (A.far): the bridge works, silos and a grain train, farmhouses, a church with no roof, an honesty box, big signs.
P.parts.artCountry.farThings = (art) => {
  const { A, OUT, hash } = art;

  const { solid, INK, shades } = A,
    STRAW = shades('#8a5f24', '#b08636', '#c99c44', '#dcb458', '#f0d078', '#fbe9a8'),
    WALL = shades('#7c6046', '#a5825c', '#c0a274', '#dcc294', '#ecd8ac', '#f8eccc'),
    HAZARD = [INK.paint, INK.white],
    CON = shades('#857d6c', '#a49b86', '#bfb6a0', '#d8d0bc', '#ebe5d4', '#fbf8ee'),
    // the wheels and the frame under anything that runs on rails
    bogies = (s, w, y, L) => {
      for (let x = 1; x < w - 1; x++) for (let k = 0; k < 4; k++) s.lit(x, y - 9 + k, INK.dark, 0.7 - k * 0.2, 0);
      for (const x of L) s.wheel(x, y, 4);
    };

  A.far = P.whenAsked({
    // ---------- the crossing ----------
    closed: () =>
      solid(
        70,
        44,
        (s) => {
          for (const x of [8, 57]) {
            s.bar(x - 4, 43, x, 30, 2, INK.wood);
            s.bar(x + 7, 43, x + 3, 30, 2, INK.wood);
            s.post(x, 8, 41, INK.wood);
          }
          for (const y of [11, 24])
            for (let x = 1; x < 69; x++)
              for (let j = 0; j < 9; j++) s.lit(x, y + j, HAZARD[(((x + j) / 7) | 0) & 1], j < 2 ? 0.98 : j === 8 ? 0.14 : 0.56 - (x / 70) * 0.12, 0);
          for (const x of [7, 57]) {
            s.shadow(x, 33, 4, 3, 0.45);
            s.ball(x + 2, 6, 4, 4, INK.gold);
            s.box(x, 4, 2, 2, '#fffbe0');
          }
        },
        120,
      ),
    // big squared timbers, stacked: you see the tops of them and the ends
    beams: () =>
      solid(
        98,
        46,
        (s) => {
          s.crate(0, 40, 98, 2, 3, INK.wood, { slats: 0 });
          for (const [x, y, n] of [
            [3, 27, 3],
            [9, 15, 3],
            [15, 3, 3],
          ])
            for (let k = 0; k < n; k++) {
              const X = x + k * 27;
              s.crate(X, y, 26, 5, 10, INK.wood, { slats: 0 });
              for (let a = 0; a < 26; a += 1) if (hash(a, y + k) > 0.6) s.lit(X + a, y + 8 + ((a * 3) % 6), INK.wood, 0.24, 0);
              // the sawn end
              for (let a = 0; a < 7; a++) for (let b = 0; b < 9; b++) s.lit(X + 18 + a, y + 5 + b, INK.stone, a === 0 || b === 0 ? 0.3 : 0.7, 0);
              s.box(X + 20, y + 8, 3, 3, '#a08160');
            }
        },
        121,
      ),
    steel: () =>
      solid(
        108,
        34,
        (s) => {
          for (let k = 0; k < 3; k++) {
            const y = 21 - k * 9,
              x = 2 + k * 5;
            for (let X = x; X < x + 94; X++) {
              for (let b = 0; b < 4; b++) s.lit(X, y + b, INK.brick, 0.94 - (X > x + 90 ? 0.2 : 0), 0.1);
              for (let b = 0; b < 8; b++) s.lit(X, y + 4 + b, INK.brick, b === 0 ? 0.2 : b < 6 ? 0.36 - (X - x) * 0.0012 : b === 6 ? 0.8 : 0.1, 0.1);
            }
            for (let X = x + 5; X < x + 90; X += 9) s.box(X, y + 7, 1, 1, '#e0a382');
          }
        },
        122,
      ),
    crane: () =>
      solid(
        104,
        116,
        (s) => {
          // the arm, all crossed bars
          for (let k = 0; k < 2; k++) s.bar(38 + k * 7, 78 + k * 2, 92 + k * 3, 6 + k * 2, 2, INK.gold);
          for (let i = 0; i < 12; i++) {
            const a = i / 12;
            s.bar(39 + a * 54, 77 - a * 71, 46 + (a + 0.06) * 51, 79 - (a + 0.06) * 71, 1, INK.gold);
          }
          s.bar(94, 8, 94, 64, 1, INK.dark);
          s.crate(89, 64, 9, 3, 6, INK.gal, { slats: 0 });
          s.bar(93, 73, 93, 78, 2, INK.gal);
          // the house of it
          s.crate(8, 56, 50, 12, 22, INK.gold, { slats: 0 });
          s.win(35, 71, 17, 13, { frame: INK.gold, bars: 0, sill: 0 });
          for (const y of [72, 76, 80]) for (let x = 13; x < 29; x++) s.lit(x, y, INK.gold, 0.1, 0);
          s.box(13, 60, 7, 4, '#35242a');
          s.box(13, 60, 7, 1, '#6d5358');
          // the tracks
          s.crate(3, 88, 62, 9, 16, INK.rubber, { slats: 0 });
          for (let x = 5; x < 64; x += 4) for (let j = 0; j < 9; j++) s.lit(x, 88 + j, INK.rubber, 0.3, 0);
          for (let x = 11; x < 62; x += 12) s.wheel(x, 111, 5);
        },
        123,
      ),
    // the foreman’s hut, on blocks
    hutch: () =>
      solid(
        66,
        58,
        (s) => {
          s.deep = 20;
          s.roof(1, 22, 64, 18, { ink: INK.green, rust: 0.02 });
          s.wall(4, 24, 58, 25, INK.cream, { kind: 'iron', shade: 5, trim: 0 });
          s.footing(4, 49, 58, 'stump', 6);
          s.win(10, 31, 17, 11, { frame: INK.white, across: 0 });
          s.door(39, 49, 14, INK.green, { h: 21, step: 0 });
          s.steps(38, 50, 16, 2, INK.wood);
        },
        124,
      ),
    gauge: () =>
      solid(
        11,
        42,
        (s) => {
          for (let y = 3; y < 42; y++) for (let k = 0; k < 7; k++) s.lit(2 + k, y, INK.white, 0.86 - k * 0.1, 0);
          for (let k = 0; k < 7; k++) for (const y of [1, 2]) s.lit(2 + k, y, INK.white, 0.99, 0);
          for (let y = 5; y < 40; y += 5) s.box(2, y, y % 2 ? 5 : 3, 1, '#b0432f');
        },
        125,
      ),
    // ---------- the wheat ----------
    silo: () =>
      solid(
        172,
        158,
        (s) => {
          s.deep = 34;
          const H = 104;
          // the lift, behind: a tall square tower with a hut on top, and the pipe down from it
          s.wall(134, 24, 24, 130, CON, { kind: 'board', shade: 0, trim: 1 });
          s.roof(130, 24, 32, 14, { ink: INK.gal, hl: 7, hr: 7 });
          s.win(140, 33, 12, 12, { frame: INK.white });
          for (const m of [24, 68, 112]) {
            s.drum(m, 154, 22, H, CON, { ry: 9, ribs: 13 });
            s.cone(m, 154 - H, 21, 8, 17, INK.gal, 9);
            s.box(m - 3, 154 - H - 19, 6, 4, '#777a80');
            s.box(m - 3, 154 - H - 19, 6, 1, '#ecebe0');
          }
          s.bar(134, 30, 114, 40, 4, INK.gal);
          s.bar(134, 24, 72, 32, 3, INK.gal);
          // somebody’s painted a galah on them, right across all three. It bends round them like the walls do
          const BIRD = [
              shades('#a0505c', '#c46a78', '#e58a94', '#f0a2aa', '#f8bcc0', '#ffd8d8'),
              shades('#c07a84', '#dc969e', '#f3b3b8', '#fac8ca', '#ffdcdc', '#fff0ee'),
              shades('#c8a8a4', '#e2c6c2', '#fbe3e0', '#fff0ee', '#fffaf8', '#ffffff'),
              shades('#5f6470', '#7c828f', '#9aa0ab', '#b2b8c2', '#cacfd6', '#e2e6ea'),
            ],
            bend = (x) => {
              const m = x < 46 ? 24 : x < 90 ? 68 : 112;
              return 0.62 - Math.abs((x - m) / 22 + 0.42) * 0.4;
            };
          for (const [cx, cy, rx, ry, c] of [
            [68, 98, 21, 28, 0],
            [66, 82, 13, 13, 1],
            [64, 73, 12, 7, 2],
            [92, 108, 26, 21, 3],
            [104, 121, 27, 12, 3],
          ])
            for (let y = -ry; y <= ry; y++)
              for (let x = -rx; x <= rx; x++)
                if (Math.hypot(x / rx, y / ry) + (hash(x + cx, y + cy) - 0.5) * 0.12 < 1 && s.on(cx + x, cy + y))
                  s.lit(cx + x, cy + y, BIRD[c], bend(cx + x) + (c === 3 && (y + x) % 6 === 0 ? -0.14 : 0), 0.4);
          s.box(59, 81, 5, 5, OUT);
          s.box(60, 82, 2, 2, '#fff6e0');
          s.ball(53, 87, 4, 3, INK.stone);
          for (const x of [64, 74]) s.box(x, 124, 3, 9, '#5b4a45');
          for (let x = 42; x < 122; x++) for (let j = 0; j < 3; j++) s.lit(x, (133 + Math.sin(x / 9) * 1.6 + j) | 0, INK.wood, 0.7 - j * 0.24, 0);
          for (const x of [22, 66, 110]) {
            s.box(x, 144, 7, 9, '#55565e');
            s.box(x, 144, 7, 1, '#ecebe0');
          }
          for (let x = 3; x < 160; x += 22) s.tuft(x, 157, 7);
          s.windows = []; // nobody in it
        },
        126,
      ),
    engine: () =>
      solid(
        114,
        58,
        (s) => {
          s.crate(1, 14, 112, 10, 25, INK.green, { slats: 0 });
          for (let x = 1; x < 113; x++) for (let j = 0; j < 6; j++) s.lit(x, 32 + j, INK.gold, 0.66 - (x / 113) * 0.2 - (j === 5 ? 0.3 : 0), 0);
          // what’s on top of it: fans and a funnel
          for (const x of [48, 78, 94]) s.drum(x, 21, 6, 2, INK.dark, { ry: 3, inside: INK.gal });
          s.crate(60, 11, 9, 4, 6, INK.gal, { slats: 0 });
          for (let x = 40; x < 108; x += 9)
            for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) s.lit(x + i, 26 + j, INK.green, j === 0 || i === 0 ? 0.04 : 0.24, 0);
          // the cab
          s.crate(5, 2, 30, 9, 28, INK.green, { slats: 0 });
          for (const x of [8, 21]) s.win(x, 14, 11, 10, { bars: 0, frame: INK.cream, sill: 0 });
          for (let x = 5; x < 35; x++) for (let j = 0; j < 6; j++) s.lit(x, 32 + j, INK.gold, 0.7 - (j === 5 ? 0.3 : 0), 0);
          s.box(1, 40, 5, 5, '#fff2ba');
          bogies(s, 114, 57, [12, 23, 34, 80, 91, 102]);
        },
        127,
      ),
    // you look down into the wheat
    hopper: () =>
      solid(
        76,
        50,
        (s) => {
          s.crate(2, 5, 72, 12, 21, INK.brick, { slats: 0 });
          for (let y = 0; y < 8; y++)
            for (let x = 0; x < 68; x++)
              s.lit(4 + x, 7 + y, STRAW, y < 1 ? 0.1 : 0.72 + Math.sin(x / 11) * 0.12 - (hash(x, y) > 0.7 ? 0.16 : 0) - (x > 60 ? 0.14 : 0), 0.4);
          for (let x = 9; x < 72; x += 8) for (let j = 0; j < 20; j++) for (const k of [0, 1]) s.lit(x + k, 17 + j, INK.brick, k ? 0.16 : 0.72, 0);
          for (let i = 0; i < 6; i++) for (let x = 16 + i * 2; x < 60 - i * 2; x++) s.lit(x, 38 + i, INK.brick, 0.3 - i * 0.04, 0);
          bogies(s, 76, 49, [10, 21, 55, 66]);
        },
        128,
      ),
    cross: () =>
      solid(
        30,
        56,
        (s) => {
          s.post(13, 6, 55, INK.white);
          for (const q of [1, -1])
            for (let i = -12; i <= 12; i++)
              for (let j = 0; j < 5; j++)
                s.lit(14 + i, Math.round(13 + i * 0.6 * q + j - 2), Math.abs(i) > 9 ? INK.paint : INK.white, j === 0 ? 0.99 : j === 4 ? 0.2 : 0.7, 0);
          for (const x of [8, 21]) {
            s.ball(x, 29, 4, 4, INK.paint);
            s.box(x - 2, 27, 2, 1, '#fff0e8');
          }
          s.bar(8, 33, 21, 33, 2, INK.dark);
          s.crate(9, 48, 11, 3, 4, CON, { slats: 0 });
        },
        129,
      ),
    header: () =>
      solid(
        90,
        62,
        (s) => {
          s.crate(24, 16, 56, 11, 20, INK.paint, { slats: 0 });
          for (let y = 0; y < 7; y++) for (let x = 0; x < 24; x++) s.lit(52 + x, 18 + y, STRAW, y < 1 ? 0.1 : 0.7 - (hash(x, y) > 0.7 ? 0.2 : 0), 0.3);
          s.crate(29, 2, 24, 8, 20, INK.paint, { slats: 0 });
          s.win(32, 12, 18, 12, { bars: 1, frame: INK.white, sill: 0 });
          s.box(72, 8, 3, 10, '#55565e');
          s.box(72, 8, 1, 10, '#b9bab6');
          s.bar(76, 16, 88, 6, 4, INK.paint);
          for (let x = 26; x < 78; x += 6) s.box(x, 38, 3, 1, '#ecc058');
          // the front of it, that does the cutting
          s.crate(1, 40, 32, 6, 9, INK.gold, { slats: 0 });
          for (let k = 0; k < 4; k++) for (let x = 2; x < 32; x++) s.lit(x, 37 + k, INK.gold, (x + k * 3) % 8 < 2 ? 0.1 : 0.9 - k * 0.12, 0);
          for (let x = 2; x < 32; x += 4) s.box(x, 54, 2, 3, '#7a5220');
          s.wheel(42, 61, 12);
          s.wheel(72, 61, 8);
          for (let x = 28; x < 80; x++) s.dim(x, 46, 0.4);
        },
        130,
      ),
    haystack: () =>
      solid(
        82,
        58,
        (s) => {
          for (const [x, y] of [
            [2, 37],
            [28, 37],
            [54, 37],
            [15, 20],
            [41, 20],
            [28, 3],
          ]) {
            s.crate(x, y, 26, 7, 13, STRAW, { slats: 0 });
            for (let i = 0; i < 26; i++) s.lit(x + 1 + ((hash(i, x) * 24) | 0), y + 1 + ((hash(i, y + 3) * 18) | 0), STRAW, hash(i, 7) > 0.5 ? 0.2 : 0.95, 0);
            for (const q of [7, 18]) for (let j = 0; j < 20; j++) s.lit(x + q, y + j, INK.brick, j < 7 ? 0.7 : 0.3, 0);
          }
          for (const [x, y, w] of [
            [15, 37, 52],
            [28, 20, 26],
          ])
            s.shadow(x + w - 3, y, 7, 5, 0.3);
          s.tuft(1, 57, 7);
          s.tuft(72, 57, 7);
        },
        131,
      ),
    farm: () =>
      solid(
        148,
        118,
        (s) => {
          s.deep = 46;
          s.roof(12, 58, 124, 42, { ink: INK.gal, hl: 24, hr: 24, rust: 0.05 });
          s.chimney(98, 32, 12, 17, INK.brick);
          s.chimney(32, 34, 11, 15, INK.brick);
          s.wall(16, 60, 116, 42, WALL, { kind: 'brick', shade: 5 });
          s.footing(16, 100, 116, 'stone', 3);
          for (const x of [24, 47, 105]) s.win(x, 78, 14, 17, { across: 1, frame: INK.green });
          s.door(76, 103, 15, INK.paint, { h: 27, step: 0, pane: 1 });
          s.deck(4, 102, 140, 8, 4, INK.wood);
          s.shadow(16, 72, 116, 8, 0.42);
          s.lean(3, 56, 142, 14, { ink: INK.red, flare: 5 });
          for (const x of [6, 38, 68, 96, 139]) s.post(x, 73, 113, INK.green, 5);
          for (const [x, w] of [
            [9, 29],
            [99, 40],
          ])
            s.rail(x, 97, w, 9, INK.green);
          s.steps(75, 111, 18, 2);
          s.posies(8, 116, 58, 3, 6);
          s.posies(102, 116, 38, 4, 6);
        },
        132,
      ),
    // ---------- the green ----------
    // a stone church with its roof gone. You see over the front wall to the back one
    church: () =>
      solid(
        116,
        122,
        (s) => {
          s.deep = 40;
          const S = INK.stone,
            green = (n, x, y, w, h) => {
              for (let i = 0; i < n; i++) s.lit((x + hash(i, n) * w) | 0, (y + hash(i, n + 3) * h) | 0, INK.leaf, 0.3 + hash(i, 8) * 0.6, 0);
            };
          // the far wall, and the grass inside
          s.ruin(8, 36, 74, 40, S, (x) => 2 + hash(x >> 2, 3) * 9 + (x > 30 && x < 58 ? 5 : 0), { dust: 0 });
          for (let y = 40; y < 76; y++) for (let x = 8; x < 82; x++) s.dim(x, y, 0.3);
          for (let x = 34; x < 54; x++)
            for (let y = 48; y < 68; y++) if (Math.hypot((x - 43.5) / 9, (y - 57) / 9) < 1) s.lit(x, y, INK.glass, 0.9 - (y - 48) * 0.012, 0);
          for (let y = 66; y < 90; y++) for (let x = 11; x < 80; x++) s.lit(x, y, INK.leaf, 0.5 + hash(x >> 1, y) * 0.24 - (x < 20 ? 0.16 : 0), 0.4);
          s.bush(26, 64, 9, 9, INK.leaf, 3);
          // the near wall
          s.ruin(6, 74, 78, 44, S, (x) => hash((x + 1) >> 2, 5) * 10 + (x < 20 ? 0 : x < 40 ? 7 : x > 62 ? -4 : 3));
          for (const x of [17, 40, 62]) {
            for (let y = -5; y < 24; y++)
              for (let i = 0; i < 12; i++) {
                if (y < 0 && Math.abs(i - 5.5) > 6 + y * 1.1) continue;
                if (i < 2 || y < -3) s.lit(x + i, 86 + y, S, i === 0 ? 0.9 : 0.16, 0);
                else if (i > 9) s.lit(x + i, 86 + y, S, 0.8, 0);
                else s.lit(x + i, 86 + y, INK.leaf, 0.34 + hash(x + i, y) * 0.3, 0.3);
              }
            for (let i = -1; i < 13; i++) for (const k of [0, 1]) s.lit(x + i, 110 + k, S, k ? 0.3 : 0.98, 0);
          }
          // the tower
          s.ruin(82, 12, 32, 106, S, (x) => hash(x >> 2, 8) * 10);
          for (let y = 14; y < 118; y++) for (let k = 0; k < 6; k++) s.dim(113 - k, y, 0.05 + 0.04 * (6 - k));
          for (let y = -4; y < 14; y++)
            for (let i = 0; i < 12; i++) if (y >= 0 || Math.abs(i - 5.5) <= 6 + y * 1.3) s.lit(92 + i, 34 + y, i < 2 ? S : INK.dark, i < 2 ? 0.14 : 0.2, 0);
          s.door(91, 117, 15, INK.dark, { h: 32, frame: S, step: 1 });
          for (let y = 88; y < 116; y++) for (let x = 94; x < 104; x++) s.lit(x, y, INK.leaf, 0.2 + ((y - 88) / 28) * 0.4 + hash(x, y) * 0.2, 0.3);
          green(130, 82, 40, 12, 76);
          green(70, 7, 90, 9, 26);
          s.bush(14, 114, 10, 6, INK.leaf, 1);
          s.bush(74, 115, 9, 5, INK.leaf, 5);
          s.tuft(36, 120, 8);
        },
        133,
      ),
    pumphouse: () =>
      solid(
        60,
        74,
        (s) => {
          s.deep = 24;
          s.roof(2, 32, 56, 26, { ink: INK.gal, rust: 0.08 });
          s.wall(6, 34, 48, 37, INK.brick, { kind: 'brick', shade: 6 });
          s.footing(6, 69, 48, 'stone', 3);
          s.door(12, 71, 15, INK.navy, { h: 26 });
          s.win(33, 48, 14, 12, { frame: INK.white, across: 1 });
          s.bar(54, 62, 59, 62, 4, INK.gal);
          s.bar(57, 62, 57, 73, 4, INK.gal);
          s.windows = []; // nobody in it
        },
        134,
      ),
    stall: () =>
      solid(
        80,
        66,
        (s) => {
          for (const x of [6, 71]) s.post(x, 14, 48, INK.wood);
          // the shelf, seen from above, with the boxes on it
          s.crate(3, 34, 74, 12, 17, INK.wood, { slats: 1 });
          for (let k = 0; k < 4; k++) {
            const x = 6 + k * 17.4,
              C = [INK.gold, shades('#8a3f12', '#b45a18', '#e07f24', '#f09a44', '#ffc05a', '#ffe2a0'), INK.plum, INK.paint][k];
            s.crate(x | 0, 32, 16, 8, 6, INK.wood, { slats: 0 });
            for (let i = 0; i < 8; i++) s.ball((x + 2.5 + (i % 4) * 3.6) | 0, 34 + (i >> 2) * 3, 2, 2, C, 0.1);
          }
          for (const x of [2, 75]) s.post(x, 14, 64, INK.wood);
          s.lean(0, 2, 80, 13, { stripe: [INK.white, INK.gold, 8], flare: 3 });
          s.shadow(6, 18, 66, 4, 0.4);
          // the honesty box
          s.crate(31, 50, 17, 3, 7, INK.green, { slats: 0 });
          s.box(36, 51, 7, 1, '#1c1218');
        },
        135,
      ),
    mound: () =>
      solid(
        74,
        28,
        (s) => {
          s.heap(37, 27, 35, 24, INK.stone, 0.4);
          for (let i = 0; i < 60; i++) {
            const x = 8 + hash(i, 5) * 56,
              y = 8 + hash(i, 6) * 18;
            for (let k = 0; k < 5; k++) if (s.on(x + k, y)) s.lit((x + k) | 0, y | 0, INK.wood, i % 2 ? 0.2 : 0.7, 0);
          }
          for (let x = -13; x < 13; x++)
            for (let y = 0; y < 5; y++) if (Math.hypot(x / 13, (y - 2) / 3) < 1) s.lit(36 + x, 4 + y, INK.wood, y < 2 ? 0.1 : 0.34, 0.2);
        },
        136,
      ),
    fowl: () =>
      solid(
        28,
        24,
        (s) => {
          s.ball(13, 11, 8, 5, INK.wood);
          for (let x = 6; x < 21; x++) for (let y = 7; y < 16; y++) if (s.on(x, y) && (x + y * 2) % 5 < 2) s.lit(x, y, INK.white, 0.9 - (x + y - 13) * 0.04, 0);
          for (let k = 0; k < 6; k++) s.bar(7, 9 + k * 0.6, 1, 8 + k, 1, INK.grey);
          s.bar(20, 10, 22, 4, 3, INK.grey);
          s.box(24, 4, 3, 1, '#5b4a45');
          s.box(23, 3, 1, 1, OUT);
          for (const x of [11, 16]) s.box(x, 16, 1, 7, '#64402e');
        },
        137,
      ),
    hut: () =>
      solid(
        92,
        84,
        (s) => {
          s.deep = 30;
          s.roof(2, 38, 72, 32, { ink: INK.grey, rust: 0.24, trim: INK.grey });
          s.wall(6, 40, 64, 40, INK.grey, { shade: 6 });
          s.wall(70, 14, 14, 66, INK.stone, { kind: 'stone', shade: 0, trim: 0 });
          for (let x = 69; x < 86; x++) for (let j = 0; j < 3; j++) s.lit(x, 11 + j, INK.stone, j === 2 ? 0.4 : 0.98, 0);
          s.box(72, 12, 10, 1, '#2a1a1e');
          s.bay(16, 80, 16, 29, { frame: INK.grey, floor: INK.brick });
          s.win(44, 52, 15, 13, { across: 1, frame: INK.grey, dim: 0.2 });
          s.tuft(6, 83, 8);
          s.tuft(60, 83, 8);
          s.windows = []; // nobody in it
        },
        138,
      ),
  });
};
