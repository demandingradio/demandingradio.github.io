// Outback: the pictures of everything beside the road (X), and the signs.
P.parts.roadDraw.things = (picture) => {
  const { A, box, can, D, hash, hyp, OUT, pic, ui } = picture;

  // ---------- the odd things out there ----------
  const { solid, INK, shades } = A,
    ROCK = shades('#54302e', '#743f38', '#965646', '#b8735a', '#d99a76', '#f2c4a0'),
    SALT = shades('#a88a6c', '#c4a684', '#dcc6a4', '#f1e2c8', '#fff8ea', '#ffffff'),
    STRAW = shades('#7a5a2c', '#a98046', '#c9a256', '#e0c27c', '#f0d898', '#fbeebc'),
    // one picture on top of another, both standing on the bottom edge
    over = (w, h, ...L) => {
      const [c, g] = can(w, h);
      for (const [im, x, y] of L) g.drawImage(im, x, y);
      return c;
    };

  const X = {
    rock: [0, 1, 2].map((q) =>
      solid(
        26,
        20,
        (s) => {
          s.heap(13 - q, 19, 11 - q, 14 - q, ROCK, 0.3);
          // the flat of it, on top, and a crack
          for (let x = -6; x < 5; x++) for (let y = 0; y < 3; y++) if (s.on(12 - q + x, 6 + y + q)) s.lit(12 - q + x, 6 + y + q, ROCK, 0.9, 0.4);
          for (let y = 0; y < 7; y++) s.lit(14 + (hash(y, q) > 0.5 ? 1 : 0), 10 + y, ROCK, 0.05, 0);
          if (q) s.heap(21, 19, 4, 5, ROCK, 0.3);
        },
        80 + q,
      ),
    ),
    palm: A.sunSide(
      solid(
        44,
        64,
        (s) => {
          s.bare = 1;
          for (let y = 22; y < 63; y++) {
            const x = 20 + Math.sin(y / 17) * 2;
            for (let k = 0; k < 5; k++) s.lit((x + k) | 0, y, INK.wood, 0.9 - k * 0.19 - (y % 5 === 0 ? 0.3 : 0), 0.2);
          }
          for (let i = 0; i < 11; i++) {
            const a = (i / 11) * 6.283 + 0.2;
            for (let r = 0; r < 20; r++) {
              const x = 22 + Math.cos(a) * r,
                y = 17 + Math.sin(a) * r * 0.55 + r * r * 0.035;
              for (let k = 0; k < 4 - (r > 15 ? 2 : 0); k++) s.lit(x | 0, (y + k) | 0, INK.leaf, 0.76 - k * 0.2 - Math.cos(a) * 0.1 - (i % 2) * 0.1, 0.3);
            }
          }
          for (const [x, y] of [
            [19, 24],
            [25, 25],
            [22, 27],
          ])
            s.ball(x, y, 2, 2, INK.gold);
        },
        83,
      ),
      0.5,
    ),
    heap: [0, 1].map((q) =>
      solid(
        56,
        32,
        (s) => {
          for (let y = 0; y < 30; y++) {
            const w = Math.round((y / 30) ** 0.8 * 25 + hash(y, q) * 2);
            for (let x = -w; x <= w; x++) s.lit(28 + x, y + 1, SALT, 0.62 - (x / 26) * 0.42 - (y / 30) * 0.16 + (hash(x + 60, y + q * 50) - 0.5) * 0.24, 0.5);
          }
          // what rolled down it
          for (let i = 0; i < 7; i++) {
            const x = 8 + hash(i, q + 3) * 40;
            s.box(x, 26 + hash(i, q) * 4, 3, 2, '#fff8ea');
            s.box(x, 28 + hash(i, q) * 4, 3, 1, '#a88a6c');
          }
        },
        84 + q,
      ),
    ),
    bore: solid(
      50,
      42,
      (s) => {
        s.box(4, 4, 6, 37, '#64402e');
        for (let y = 4; y < 41; y++) for (let k = 0; k < 6; k++) s.lit(4 + k, y, INK.wood, 0.9 - k * 0.16, 0.2);
        for (let k = 0; k < 6; k++) for (const y of [2, 3]) s.lit(4 + k, y, INK.wood, 0.98, 0);
        for (const y of [12, 18, 25, 30]) s.box(6, y, 2, 1, '#43291f');
        s.crate(14, 22, 34, 9, 9, INK.gal, { slats: 0 });
        for (let y = 0; y < 6; y++)
          for (let x = 0; x < 30; x++) s.lit(16 + x, 24 + y, INK.glass, y < 1 || x < 1 ? 0.02 : 0.5 + (x % 13 < 5 && y === 3 ? 0.36 : 0), 0.1);
        for (let x = 18; x < 48; x += 6) for (let y = 32; y < 40; y++) s.lit(x, y, INK.gal, 0.2, 0);
        s.tuft(12, 41, 5);
      },
      86,
    ),
    chimney: solid(
      46,
      62,
      (s) => {
        s.wall(6, 14, 24, 46, INK.brick, { kind: 'brick', shade: 0, trim: 0 });
        s.wall(10, 4, 16, 12, INK.brick, { kind: 'brick', shade: 0, trim: 0, dust: 0 });
        for (let x = 6; x < 30; x++) for (let j = 0; j < 3; j++) if (x < 10 || x > 25) s.lit(x, 13 + j, INK.brick, 0.95, 0);
        for (let x = 9; x < 27; x++) for (let j = 0; j < 4; j++) s.lit(x, 1 + j, INK.brick, j === 3 ? 0.3 : 0.98 - (x > 24 ? 0.2 : 0), 0);
        s.box(12, 2, 12, 1, '#2a1a1e');
        for (let y = 5; y < 60; y++) for (let k = 0; k < 4; k++) s.dim(y < 14 ? 25 - k : 29 - k, y, 0.3);
        // the hearth
        s.bay(10, 60, 16, 17, { frame: INK.stone, floor: INK.stone });
        s.box(9, 40, 18, 3, '#ecd6b0');
        s.box(9, 43, 18, 1, '#7c6046');
        // the step, and the rose
        s.crate(28, 52, 15, 4, 5, INK.stone, { slats: 0 });
        s.bush(35, 48, 5, 6, INK.leaf, 2);
        s.ball(34, 44, 3, 2.4, INK.paint);
        s.box(33, 43, 1, 1, '#fff0e8');
      },
      87,
    ),
    phone: A.town.phone,
    fridge: solid(
      24,
      42,
      (s) => {
        s.post(9, 28, 41, INK.wood);
        s.post(12, 28, 41, INK.wood);
        s.crate(2, 1, 20, 5, 25, INK.white, { slats: 0 });
        for (let x = 3; x < 22; x++) {
          s.lit(x, 14, INK.white, 0.1, 0);
          s.lit(x, 15, INK.white, 0.9, 0);
        }
        for (const [y, h] of [
          [9, 4],
          [18, 6],
        ])
          s.box(17, y, 1, h, '#777a80');
        for (let i = 0; i < 9; i++) s.lit(3 + ((i * 5) % 9), 27 + (i % 4), INK.brick, 0.6, 0);
      },
      88,
    ),
    chair: solid(16, 22, (s) => s.chair(3, 20, INK.wood), 89),
    truck: over(
      84,
      92,
      [A.gum[1], 12, 2],
      [
        solid(
          84,
          48,
          (s) => {
            const R = INK.brick;
            s.crate(2, 14, 34, 9, 15, R, { slats: 1 });
            for (let y = 0; y < 5; y++) for (let x = 0; x < 28; x++) s.lit(5 + x, 16 + y, INK.dark, 0.2 + y * 0.05, 0.2); // you see into the tray
            s.crate(36, 0, 20, 7, 31, R, { slats: 0 });
            s.win(40, 11, 13, 10, { frame: INK.brick, bars: 0, sill: 0, dim: 0.3 });
            s.crate(56, 16, 22, 8, 14, R, { slats: 0 });
            for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) s.lit(60 + x, 17 + y, INK.dark, 0.1, 0.2); // where the engine was
            for (let i = 0; i < 40; i++) s.lit((4 + hash(i, 3) * 72) | 0, (24 + hash(i, 4) * 12) | 0, INK.brick, hash(i, 9) > 0.5 ? 0.05 : 0.8, 0);
            for (const x of [15, 66]) {
              s.wheel(x, 47, 7);
              for (let k = -7; k <= 7; k++) s.dim(x + k, 34, 0.5);
            }
            s.tuft(28, 46, 8);
            s.tuft(48, 46, 6);
          },
          90,
        ),
        0,
        44,
      ],
      [solid(84, 30, (s) => ((s.bare = 1), s.bar(66, 29, 60, 0, 6, INK.stone, 5)), 91), 0, 34],
    ),
    wells: solid(
      44,
      30,
      (s) => {
        s.drum(22, 28, 19, 10, ROCK, { ry: 7, inside: INK.dark, ribs: 5 });
        for (let x = -11; x < 12; x++)
          for (let y = 0; y < 3; y++) if (Math.abs(x) < 11 - y) s.lit(22 + x, 20 + y, INK.glass, 0.4 + (x % 7 === 1 ? 0.4 : 0), 0.1);
        for (let a = 0; a < 6.3; a += 0.42) s.lit(Math.round(22 + Math.cos(a) * 17.6), Math.round(18 + Math.sin(a) * 6.4), ROCK, 0.2, 0);
      },
      92,
    ),
    strip: solid(
      32,
      48,
      (s) => {
        s.post(5, 2, 47, INK.white);
        for (let i = 0; i < 6; i++)
          for (let k = 0; k < 4; k++) {
            const r = 5 - i * 0.5;
            for (let y = -r; y <= r; y++) s.lit(8 + i * 4 + k, Math.round(8 + i * 0.8 + y), i % 2 ? INK.white : INK.paint, 0.6 - (y / r) * 0.4, 0.2);
          }
        s.crate(1, 40, 11, 3, 4, INK.white, { slats: 0 });
      },
      93,
    ),
    lake: solid(
      13,
      32,
      (s) => {
        for (let y = 3; y < 31; y++) for (let k = 0; k < 4; k++) s.lit(4 + k, y, y > 4 && y < 12 ? INK.navy : INK.wood, 0.9 - k * 0.24, 0);
        for (let k = 0; k < 4; k++) s.lit(4 + k, 2, INK.wood, 0.98, 0);
        s.ball(3, 14, 2.4, 2.4, INK.paint);
      },
      94,
    ),
    claim: A.town.shaft,
    dots: solid(
      26,
      30,
      (s) => {
        s.drum(13, 29, 4, 16, INK.white, { ry: 2 });
        s.crate(4, 1, 18, 5, 8, INK.paint, { slats: 0 });
        s.box(7, 8, 9, 2, '#281a20');
        s.shadow(9, 14, 8, 2, 0.4);
        s.box(23, 4, 1, 6, '#83302a');
      },
      95,
    ),
    cap: [0, 1, 2, 3].map((f) =>
      solid(
        13,
        13,
        (s) => {
          const w = [5, 4, 2, 4][f];
          s.under = 1;
          s.ball(6, 6, w, 5, INK.gal);
          s.ball(6, 6, Math.max(1, w * 0.5), 2.4, INK.gold);
        },
        96 + f,
      ),
    ),
    spin: [0, 1, 2].map((q) =>
      pic(20, 13, (g) => {
        for (let i = 0; i < 46; i++) {
          const a = -Math.PI * (0.06 + 0.88 * hash(i, q + 3)),
            r = 5 + hash(i, q + 9) * 5,
            C = ['#6b6836', '#7d7a3e', '#a39a4e', '#c9b862', '#e6d68a', '#f4eab0'];
          for (let t = 1.5; t < r; t++)
            box(
              g,
              (10 + Math.cos(a) * t * 0.95) | 0,
              (12 + Math.sin(a) * t) | 0,
              1,
              1,
              C[P.clamp((2.6 - Math.cos(a) * 1.5 - Math.sin(a) * (t / 10) * 1.6 + hash(i, q + 21) * 1.4 - 1) | 0, 0, 5)],
            );
        }
      }),
    ),
    dead: [0, 1].map((q) =>
      solid(
        42,
        52,
        (s) => {
          const BONE = shades('#6b554e', '#8f786c', '#ab9486', '#c9b3a0', '#e2d0bd', '#f6ead8');
          const limb = (x, y, a, n, w) => {
            for (let i = 0; i < n; i++) {
              x += Math.cos(a);
              y += Math.sin(a);
              a += (hash(i + n, q * 9 + w) - 0.5) * 0.34;
              const u = Math.max(1, Math.round(w * (1 - (i / n) * 0.6)));
              for (let k = 0; k < u; k++) s.lit((x + k) | 0, y | 0, BONE, u === 1 ? 0.7 : 0.95 - (k / (u - 1)) * 0.8, 0.2);
              if (w > 1 && i > n * 0.35 && i % 6 === q) limb(x, y, a + (i % 12 < 6 ? 0.8 : -0.8), (n * 0.42) | 0, w - 1);
            }
          };
          limb(19, 51, -1.6, 33, 5);
          s.bar(16, 51, 20, 45, 2, BONE);
          s.bar(27, 51, 23, 45, 2, BONE);
        },
        100 + q,
      ),
    ),
    // a round bale on its side: you see the end of it, and along the top
    bale: solid(
      28,
      21,
      (s) => {
        for (let y = 0; y < 19; y++) {
          const e = Math.sqrt(1 - ((y - 9) / 9.6) ** 2) * 6;
          for (let x = 8 - e; x <= 20 + e * 0.6; x++)
            s.lit(x | 0, y + 1, STRAW, 0.98 - (y / 19) * 0.8 - (((x | 0) + y) % 5 === 0 ? 0.1 : 0) - (x > 20 ? 0.12 : 0), 0.4);
        }
        for (let y = -9; y <= 9; y++)
          for (let x = -6; x <= 6; x++) {
            const r = hyp(x / 6, y / 9);
            if (r <= 1) s.lit(8 + x, 10 + y, STRAW, 0.7 - (((r * 4) | 0) % 2) * 0.24 - y * 0.014, 0.3);
          }
      },
      102,
    ),
    drum: solid(15, 20, (s) => s.drum(7, 19, 6, 13, INK.brick, { ry: 3, hoops: [4, 8], inside: INK.dark }), 103),
    bed: solid(
      34,
      24,
      (s) => {
        for (let y = 0; y < 9; y++) for (let x = 0; x < 26; x++) if (y % 4 === 0 || x % 4 === 0) s.lit(4 + x, 8 + y, INK.gal, 0.5 + (y === 0 ? 0.3 : 0), 0);
        for (let x = 0; x < 28; x++) {
          s.lit(3 + x, 7, INK.gal, 0.95, 0);
          s.lit(3 + x, 17, INK.gal, 0.9, 0);
          s.lit(3 + x, 18, INK.gal, 0.2, 0);
        }
        for (const [x, y] of [
          [1, 1],
          [1, 11],
          [29, 1],
          [29, 11],
        ])
          s.post(x, y, y + 12, INK.gal);
        for (const x of [2, 30]) for (let y = 2; y < 13; y++) s.lit(x, y, INK.gal, 0.6, 0);
      },
      104,
    ),
    slab: solid(
      56,
      28,
      (s) => {
        for (let y = 3; y < 24; y++) for (let x = 4; x < 52; x++) if (hash(x >> 2, y >> 1) > 0.4) s.lit(x, y, INK.stone, 0.3 + hash(x, y) * 0.12, 0.3);
        for (const y of [1, 20])
          for (let i = 0; i < 7; i++) if (hash(i, y) > 0.2) s.crate(1 + i * 7, y + (hash(i, 2) > 0.6 ? 1 : 0), 7, 3, 3, INK.stone, { slats: 0 });
        for (const x of [1, 46]) for (let j = 0; j < 3; j++) s.crate(x, 5 + j * 5, 7, 3, 3, INK.stone, { slats: 0 });
        s.tuft(20, 17, 7);
        s.tuft(36, 13, 5);
      },
      105,
    ),
    wheel: solid(
      21,
      21,
      (s) => {
        for (let y = -9; y <= 9; y++)
          for (let x = -9; x <= 9; x++) {
            const r = hyp(x, y);
            if (r > 9.3) continue;
            if (r > 6.6) s.lit(10 + x, 10 + y, INK.wood, r > 8.4 ? 0.2 : 0.72 - (x + y) * 0.04, 0.2);
            else if (r < 2.6) s.lit(10 + x, 10 + y, INK.wood, 0.8 - (x + y) * 0.1, 0);
            else if (Math.abs(x) < 1 || Math.abs(y) < 1 || Math.abs(Math.abs(x) - Math.abs(y)) < 1) s.lit(10 + x, 10 + y, INK.wood, 0.6 - (x + y) * 0.04, 0.2);
          }
      },
      106,
    ),
    cairn: solid(
      26,
      26,
      (s) => {
        for (const [x, y, r, h] of [
          [6, 25, 5, 6],
          [13, 25, 5, 6],
          [20, 25, 5, 6],
          [9, 19, 5, 6],
          [17, 19, 5, 6],
          [13, 13, 5, 6],
          [13, 7, 3, 5],
        ])
          s.heap(x, y, r, h, ROCK, 0.24);
        for (const [x, y] of [
          [6, 25],
          [13, 25],
          [20, 25],
          [9, 19],
          [17, 19],
        ])
          for (let k = -4; k < 5; k++) s.dim(x + k, y - 1, 0.35);
      },
      107,
    ),
    pole: solid(
      28,
      76,
      (s) => {
        for (let y = 3; y < 75; y++) for (let k = 0; k < 4; k++) s.lit(12 + k, y, INK.wood, 0.92 - k * 0.24, 0.1);
        s.box(12, 2, 4, 1, '#e2bd90');
        for (let x = 1; x < 27; x++) for (let j = 0; j < 4; j++) s.lit(x, 9 + j, INK.wood, j < 2 ? 0.92 : j === 2 ? 0.46 : 0.14, 0);
        s.bar(5, 13, 12, 21, 2, INK.wood);
        s.bar(23, 13, 16, 21, 2, INK.wood);
        for (const x of [2, 8, 18, 24]) {
          s.box(x, 5, 2, 5, '#dfeae4');
          s.box(x + 1, 6, 1, 4, '#88a09f');
        }
      },
      108,
    ),
    post: solid(
      9,
      28,
      (s) => {
        for (let y = 3; y < 27; y++) for (let k = 0; k < 5; k++) s.lit(2 + k, y, INK.wood, 0.92 - k * 0.19, 0.2);
        for (let k = 0; k < 5; k++) for (const y of [1, 2]) s.lit(2 + k, y, INK.wood, 0.98, 0);
      },
      109,
    ),
    dunny: solid(
      32,
      50,
      (s) => {
        s.deep = 14;
        s.gable(1, 20, 29, 9, 9, { rust: 0.14, wall: (rake) => s.wall(4, 11, 23, 12, INK.blue, { rake, shade: 0, dust: 0 }) });
        s.wall(4, 22, 23, 26, INK.blue, { shade: 0 });
        s.door(9, 48, 14, INK.green, { h: 25, step: 0, frame: INK.blue });
        s.box(14, 26, 4, 3, '#1f3a30');
        s.box(15, 26, 2, 1, '#fadd85');
        s.tuft(2, 49, 5);
      },
      110,
    ),
    cone: solid(
      15,
      11,
      (s) => {
        s.ball(7, 6, 6, 4, INK.white);
        for (let x = 1; x < 14; x += 3) s.lit(x, 8, INK.stone, 0.3, 0);
      },
      111,
    ),
    // a shed with somebody’s car still in it
    shed: solid(
      84,
      78,
      (s) => {
        s.deep = 32;
        s.roof(2, 32, 80, 28, { ink: INK.brick, rust: 0.16, trim: INK.grey });
        s.wall(5, 34, 74, 41, INK.gal, { kind: 'iron', shade: 0, trim: 0 });
        s.bay(13, 75, 58, 37, { frame: INK.wood });
        s.car(24, 55, 36, INK.green);
        // something orange has been asleep in there for years
        s.ball(40, 51, 5, 2.6, INK.gold);
        s.shadow(5, 34, 74, 7, 0.45);
        s.tuft(4, 77, 7);
        s.tuft(73, 77, 6);
      },
      112,
    ),
    tank: solid(
      38,
      44,
      (s) => {
        s.drum(18, 42, 16, 31, INK.gal, { ry: 7, ribs: 5 });
        for (let i = 0; i < 24; i++) s.lit((6 + hash(i, 1) * 25) | 0, (20 + hash(i, 2) * 24) | 0, INK.brick, 0.6, 0);
        s.box(17, 9, 6, 2, '#55565e');
        s.box(17, 41, 4, 2, '#7a5220');
      },
      113,
    ),
    lemon: A.lemon,
    winch: solid(
      32,
      34,
      (s) => {
        s.post(3, 8, 33, INK.wood);
        s.post(25, 8, 33, INK.wood);
        s.bar(3, 33, 8, 14, 2, INK.wood);
        s.bar(28, 33, 23, 14, 2, INK.wood);
        for (let x = 1; x < 30; x++)
          for (let j = 0; j < 7; j++) s.lit(x, 6 + j, x > 9 && x < 21 ? INK.stone : INK.wood, 0.96 - j * 0.13 - (x > 9 && x < 21 && x % 2 ? 0.2 : 0), 0);
        s.bar(15, 13, 15, 26, 1, INK.stone);
        s.drum(15, 32, 4, 6, INK.gal, { ry: 2, inside: INK.dark });
        s.bar(29, 9, 31, 15, 2, INK.gal);
      },
      114,
    ),
    wreck: solid(
      54,
      34,
      (s) => {
        const R = INK.brick;
        s.crate(1, 12, 52, 7, 10, R, { slats: 0 });
        s.crate(13, 1, 25, 7, 9, R, { slats: 0 });
        for (const x of [16, 27]) for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) s.lit(x + i, 10 + j, INK.dark, 0.1 + (i + j) * 0.02, 0.1);
        for (let i = 0; i < 46; i++) s.lit((2 + hash(i, 1) * 49) | 0, (13 + hash(i, 2) * 15) | 0, INK.brick, hash(i, 5) > 0.5 ? 0.04 : 0.86, 0);
        for (const x of [11, 43]) s.wheel(x, 33, 5);
        for (let x = 2; x < 52; x++) s.dim(x, 28, 0.4);
        s.box(48, 20, 3, 3, '#281a20');
        s.tuft(20, 33, 9);
      },
      115,
    ),
    pelican: solid(
      24,
      22,
      (s) => {
        s.ball(8, 14, 7, 5, INK.white);
        for (let x = 2; x < 9; x++) for (const y of [11, 12]) s.lit(x, y, INK.dark, 0.7, 0.2);
        s.bar(13, 14, 12, 5, 3, INK.white);
        s.ball(13, 5, 2.6, 2.6, INK.white);
        s.bar(15, 6, 22, 8, 3, INK.pink, 1);
        s.box(13, 4, 1, 1, OUT);
        for (const x of [7, 10]) s.box(x, 19, 1, 3, '#c98262');
      },
      116,
    ),
  };

  // a sign: a board with a top to it, on two posts, the board’s shadow falling down them
  const signIm = {},
    sign = (s, arrow) =>
      signIm[s] ||
      (signIm[s] = (() => {
        const w = ui.wide(s) + 14,
          im = solid(
            w,
            32,
            (k) => {
              for (const x of [5, w - 9]) k.post(x, 15, 31, INK.wood);
              const R = arrow ? INK.green : INK.cream;
              for (let x = 1; x < w - 1; x++) {
                for (let y = 0; y < 14; y++)
                  k.lit(
                    x,
                    1 + y,
                    R,
                    y < 2 ? 0.99 : y === 13 ? 0.2 : (arrow ? 0.36 : 0.76) - (x > w - 4 ? 0.2 : 0) + (x === 1 ? 0.14 : 0) + (hash(x >> 3, y >> 2) - 0.5) * 0.06,
                    0,
                  );
              }
              k.shadow(5, 15, 3, 3, 0.45);
              k.shadow(w - 9, 15, 3, 3, 0.45);
              k.tuft(3, 31, 5);
              k.tuft(w - 10, 31, 5);
            },
            w,
          );
        ui.ink(im.getContext('2d'), s, 7, 5, arrow ? '#fff6e0' : '#4a2f2a', { x: 0, y: 0, w, h: 16 });
        return im;
      })());

  // pictures the long road uses too, so they’re only made once
  const { truck, truckOr, turned, uteIm } = picture;

  D.kit = { X, sign, truck, truckOr, turned, uteIm };

  Object.assign(picture, { X, sign });
};
