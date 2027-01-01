// Outback: Longwater’s houses, and what stands about its streets, its park and its river: lamps, benches, cars, the bandstand, the fountain, the paddle steamer, ducks. All of it goes on A.lw.
P.parts.artCountry.longwaterHomes = (art) => {
  const {
      A,
      OUT,
      INK,
      shades,
      hyp,
      hash,
      ramp,
      REDS,
      STONE,
      SAND,
      ROSE,
      PALE,
      LIME,
      SLATE,
      COPPER,
      TILE,
      GRN,
      IRED,
      front,
      small,
      box,
      block,
      wall,
      base,
      quoins,
      pane,
      panel,
    } = art,
    { lace, railing, slates, pediment, steps, round, tractorIm, shop } = art;

  // a house with a hipped roof, a verandah and a bit of garden: five sorts
  const VILLAS = [
      [REDS, TILE, '#f2ead6', '#2f5f52'],
      [STONE, SLATE, '#b9d6c4', '#7a3a34'],
      [ROSE, GRN, '#fff6e0', '#3f5f8f'],
      [SAND, TILE, '#a9c8d0', '#4f7c6a'],
      [STONE, GRN, '#f2ead6', '#a5483a'],
    ],
    villa = ([W, R, L, D], k) =>
      front(126, 88, 28, 44, (s) => {
        const bay = k % 3 === 0 ? 0 : k % 3 === 1 ? 82 : -1;
        slates(s, 4, -16, 118, 54, 24, R);
        for (const x of k % 2 ? [22, 92] : [32, 82]) s.chimney(x, 6, 11, 18, W);
        wall(s, 8, 38, 110, 44, W);
        quoins(s, 8, 40, 110, 40);
        for (const x of [18, 38, 78, 98]) if (bay < 0 || Math.abs(x - bay - 16) > 24) pane(s, x, 54, 11, 18, 0);
        panel(s, 57, 49, 14, 31, D);
        // the verandah: its floor, its roof, and the lace
        s.deck(2, 78, 122, 6, 3, INK.wood);
        s.shadow(8, 46, 110, 8, 0.42);
        s.lean(0, 34, 126, 10, { ink: R === SLATE ? INK.gal : R, flare: 4, rust: R === SLATE ? 0.03 : 0 });
        lace(s, 2, 46, 122, 39, 24, L);
        if (bay >= 0) {
          // a room that comes forward, with a gable on it
          const x = bay + 1;
          wall(s, x, 36, 42, 49, W);
          quoins(s, x, 40, 42, 40);
          pediment(s, x - 1, 16, 44, 22, W, { back: 24, ink: R, rust: 'slate' });
          for (const q of [9, 24]) pane(s, x + q, 53, 9, 20, 1);
          base(s, x, 85, 42);
        }
        steps(s, 56, 82, 16, 2);
        for (const [x, w] of [
          [2, 50],
          [76, 48],
        ])
          s.posies(x, 87, w, k + 2, 6);
      });

  const CARS = ['#c9543c', '#8fc0c8', '#f2e6c4', '#5c8a62', '#54607e', '#e2a83c'],
    car = (c, i) =>
      small(
        52,
        31,
        (s) => {
          // a round-backed one, a square one, and one with room in the back. You see its roof, and along the top of its bonnet and its boot
          const R = ramp(c),
            k = i % 3,
            [a, w] = k === 0 ? [13, 23] : k === 1 ? [14, 25] : [5, 35];
          for (let x = 1; x < 51; x++) {
            const e = x < 3 || x > 48 ? 1 : 0;
            for (let j = 0; j < 6; j++) s.lit(x, 11 + e + j, R, 0.9 - (x > 46 ? 0.16 : 0), 0);
            for (let j = 0; j < 9 - e; j++) s.lit(x, 17 + j, R, j === 0 ? 0.98 : 0.6 - j * 0.05 - (j > 6 ? 0.2 : 0) - (x / 52) * 0.08, 0.1);
          }
          for (let j = 0; j < 13; j++) {
            const q = k === 0 ? Math.max(0, Math.round((9 - j) * 0.6)) : k === 1 ? Math.max(0, (9 - j) >> 2) : j < 2 ? 1 : 0;
            for (let x = a + q; x < a + w - q; x++) {
              const post = x < a + q + 2 || x > a + w - q - 3 || Math.abs(x - a - (w >> 1)) < 1 || j === 12;
              s.lit(
                x,
                2 + j,
                j < 5 || post ? R : INK.glass,
                j < 5 ? 0.98 - (x > a + w - q - 4 ? 0.2 : 0) : post ? 0.5 : j === 5 ? 0.05 : 0.5 + ((x + j) % 11 < 3 ? 0.3 : 0),
                0,
              );
            }
          }
          for (let j = 18; j < 25; j++) s.lit(26, j, R, 0.12, 0);
          box(s, 28, 19, 3, 1, '#fff6e0');
          for (let x = 2; x < 50; x++) s.lit(x, 24, INK.gal, 0.9 - (x / 52) * 0.3, 0);
          s.ball(48, 19, 2, 2, INK.gold);
          box(s, 1, 18, 2, 3, '#e0503c');
          for (const x of [10, 41]) {
            for (let u = -6; u < 7; u++) s.dim(x + u, 20 + (Math.abs(u) > 4 ? 2 : 0), 0.4);
            s.wheel(x, 30, 5);
          }
        },
        i + 9,
      ),
    flip = (im) => {
      const [c, g] = A.can(im.width, im.height);
      g.translate(im.width, 0);
      g.scale(-1, 1);
      g.drawImage(im, 0, 0);
      return c;
    },
    // water, looking down at it
    water = (s, mx, my, rx, ry) => {
      for (let j = -ry; j <= ry; j++)
        for (let i = -rx; i <= rx; i++)
          if ((i / rx) ** 2 + (j / ry) ** 2 <= 1)
            s.lit(mx + i, my + j, INK.glass, (j < -ry * 0.55 || i < -rx * 0.86 ? 0.14 : 0.56) + (hash((i + 90) >> 2, j) > 0.86 ? 0.3 : 0), 0.2);
    },
    GREENS = shades('#22392c', '#2f4f2c', '#477038', '#649146', '#8bb45a', '#b9d67c');

  const pictures = {
    villa: () => VILLAS.map(villa),
    car: () => CARS.map((c, i) => car(c, i)).map((im) => [im, flip(im)]),
    // ---------- the street ----------
    lamp: () =>
      small(28, 68, (s) => {
        s.drum(13, 66, 5, 6, INK.green, { ry: 2 });
        s.drum(13, 60, 3, 4, INK.green, { ry: 1.4 });
        for (let y = 14; y < 58; y++) for (let k = 0; k < 3; k++) s.lit(12 + k, y, INK.green, 0.95 - k * 0.38, 0);
        for (let x = 4; x < 24; x++) for (const j of [0, 1]) s.lit(x, 16 + j, INK.green, j ? 0.2 : 0.9, 0);
        s.ball(13, 31, 3, 2, INK.green);
        for (const x of [4, 13, 22]) {
          const y = x === 13 ? 8 : 12;
          s.ball(x, y, 3, 3, INK.gold);
          box(s, x - 1, y - 2, 2, 2, '#fffdf0');
          for (let k = -1; k < 2; k++) s.lit(x + k, y - 4, INK.green, 0.8 - k * 0.3, 0);
        }
      }),
    bench: () =>
      small(36, 21, (s) => {
        for (const x of [3, 30]) s.post(x, 3, 20, INK.green);
        for (const y of [2, 6])
          for (let x = 1; x < 35; x++) for (let j = 0; j < 3; j++) s.lit(x, y + j, INK.wood, j === 0 ? 0.96 : 0.6 - j * 0.16 - (x > 31 ? 0.14 : 0), 0);
        for (let x = 0; x < 36; x++) for (let j = 0; j < 6; j++) s.lit(x, 10 + j, INK.wood, j === 5 ? 0.16 : j % 2 ? 0.7 : 0.92, 0);
        for (const x of [2, 31]) s.post(x, 16, 21, INK.green);
      }),
    tub: () =>
      small(26, 28, (s) => {
        s.drum(13, 26, 9, 9, INK.wood, { ry: 4, hoops: [2, 7], inside: INK.brick });
        s.bush(13, 11, 11, 9, GREENS, 2);
        for (let i = 0; i < 11; i++) {
          const x = 4 + ((i * 7) % 17),
            y = 4 + ((i * 5) % 13);
          box(s, x, y, 2, 2, i % 3 ? '#f08a9a' : '#fff6e0');
          box(s, x, y, 1, 1, '#ffffff');
        }
      }),
    letters: () =>
      small(20, 32, (s) => {
        s.drum(9, 30, 6, 20, INK.paint, { ry: 3 });
        s.drum(9, 10, 8, 4, INK.paint, { ry: 4 });
        box(s, 5, 14, 8, 2, '#1c1218');
        box(s, 6, 19, 6, 6, '#fff6e0');
        for (const y of [20, 22]) box(s, 7, y, 4, 1, '#a08160');
        s.drum(9, 31, 7, 2, INK.dark, { ry: 3 });
        s.drum(9, 28, 6, 3, INK.paint, { ry: 3 });
      }),
    phone: () => A.town.phone,
    hedge: () =>
      small(60, 24, (s) => {
        // clipped square: you see the top of it
        for (let x = 0; x < 60; x++) {
          const r = (hash(x, 3) * 2) | 0;
          for (let j = r; j < 23; j++)
            s.lit(x, j, GREENS, (j < 9 ? 0.86 : 0.44 - (j - 9) * 0.016) + (hash(x >> 1, j >> 1) - 0.5) * 0.28 - (x > 55 ? 0.12 : 0), 0.4);
        }
      }),
    picket: () =>
      small(60, 19, (s) => {
        s.bare = 1;
        for (const y of [8, 14]) for (let x = 0; x < 60; x++) for (const j of [0, 1, 2]) s.lit(x, y + j, INK.white, [0.7, 0.4, 0.06][j], 0);
        for (let x = 0; x < 60; x += 5) {
          for (let j = 2; j < 19; j++) for (let k = 0; k < 3; k++) s.lit(x + 1 + k, j, INK.white, 0.98 - k * 0.24, 0);
          s.lit(x + 2, 1, INK.white, 0.98, 0);
          for (let j = 3; j < 19; j++) s.lit(x + 4, j, INK.dark, 0.7, 0);
          for (const [a, b] of [
            [1, 1],
            [2, 0],
            [3, 1],
          ])
            s.dot(x + a, b, OUT);
        }
      }),
    // ---------- the park, and the lawns ----------
    rotunda: () =>
      front(98, 104, 8, 60, (s) => {
        // the floor, and the back posts and rail, through the front ones
        for (let j = -8; j <= 8; j++)
          for (let i = -41; i <= 41; i++)
            if ((i / 42) ** 2 + (j / 9) ** 2 <= 1) s.lit(48 + i, 80 + j, INK.wood, 0.7 - ((i + 60) % 6 === 0 ? 0.24 : 0) - (j < -2 ? 0.2 : 0), 0.1);
        for (const x of [24, 47, 70]) s.post(x, 46, 74, PALE);
        for (let x = 12; x < 86; x++) for (const y of [64, 70]) s.lit(x, y, PALE, 0.44, 0);
        // the wall under it, curving round
        for (let i = -43; i <= 43; i++) {
          const e = Math.round(Math.sqrt(1 - (i / 43.5) ** 2) * 9);
          for (let j = 0; j < 13; j++)
            s.lit(48 + i, 80 + e + j, j < 2 ? PALE : REDS, j < 2 ? 0.98 : 0.6 - (i / 43) * 0.24 - (j % 4 === 1 ? 0.18 : 0) - (j > 10 ? 0.14 : 0), 0.2);
        }
        for (let i = -41; i <= 41; i++) {
          const e = Math.round(Math.sqrt(1 - (i / 42) ** 2) * 9),
            gap = Math.abs(i) < 12;
          if (!gap) for (let j = 0; j < 9; j++) if (j === 0 || j === 7 || i % 3 === 0) s.lit(48 + i, 71 + e + j, PALE, j ? 0.74 : 0.99, 0);
        }
        for (const i of [-41, -26, -11, 10, 25, 40]) {
          const e = Math.round(Math.sqrt(1 - (i / 42) ** 2) * 9);
          s.post(47 + i, 48, 80 + e, PALE, 5);
        }
        // the roof: eight sides, coming to a point
        const lip = (i) => Math.round(Math.sqrt(1 - (i / 48.5) ** 2) * 9);
        for (let i = -47; i <= 47; i++) {
          for (let j = 0; j < 6; j++) if ((i + j) % 2 || j < 1) s.lit(48 + i, 44 + lip(i) + j, PALE, 0.9 - j * 0.06, 0);
          for (let j = 0; j < 4; j++) s.lit(48 + i, 41 + lip(i) + j, PALE, j < 1 ? 0.99 : 0.6 - (i / 47) * 0.14, 0);
        }
        s.cone(48, 41, 47, 9, 40, COPPER, 12);
        s.drum(48, 7, 7, 6, PALE, { ry: 3 });
        s.cone(48, 2, 8, 3, 8, COPPER, 5);
      }),
    fountain: () =>
      small(86, 76, (s) => {
        s.drum(42, 73, 41, 7, STONE, { ry: 14 });
        water(s, 42, 66, 36, 11);
        s.drum(42, 66, 5, 28, STONE, { ry: 2 });
        s.drum(42, 42, 20, 4, PALE, { ry: 6 });
        water(s, 42, 38, 17, 4);
        s.drum(42, 38, 4, 14, STONE, { ry: 2 });
        s.drum(42, 24, 11, 3, PALE, { ry: 4 });
        water(s, 42, 21, 9, 2);
        s.ball(42, 15, 4, 4, PALE);
        for (const [r, y, n] of [
          [19, 41, 20],
          [10, 24, 13],
        ])
          for (const q of [-1, -0.6, 0.6, 1])
            for (let j = 0; j < n; j++) if ((j + q * 10) % 4) s.dot(Math.round(42 + q * r), y + j + (Math.abs(q) < 1 ? 4 : 0), j % 3 ? '#cfeeee' : '#ffffff');
        for (let i = 0; i < 9; i++) for (const q of [-1, 1]) s.dot(42 + q * (i + 1), 3 + Math.round((i * i) / 5), '#e4f6f6');
        for (let j = 1; j < 11; j++) for (const k of [0, 1]) s.dot(42 + k, j, k ? '#bddcd5' : '#ffffff');
      }),
    soldier: () =>
      small(38, 86, (s) => {
        const B = shades('#34473f', '#4b6257', '#6f8a7c', '#8ca698', '#aac2b4', '#cfe0d6');
        s.crate(1, 70, 35, 6, 8, STONE, { slats: 0 });
        s.crate(5, 64, 27, 5, 6, STONE, { slats: 0 });
        s.crate(8, 34, 21, 5, 28, STONE, { slats: 0 });
        s.crate(6, 32, 25, 5, 4, PALE, { slats: 0 });
        block(s, 11, 45, 15, 14, INK.gold, 0.4);
        for (let i = 0; i < 5; i++) box(s, 13, 47 + i * 2, 11, 1, '#f0dfbd');
        // him
        for (const x of [14, 19]) for (let j = 0; j < 12; j++) for (let k = 0; k < 4; k++) s.lit(x + k, 23 + j, B, 0.86 - k * 0.2, 0.1);
        for (let j = 0; j < 13; j++) for (let k = 0; k < 11; k++) s.lit(13 + k, 11 + j, B, 0.88 - k * 0.07 - (j === 10 ? 0.24 : 0), 0.1);
        s.ball(18, 7, 3, 3, B);
        for (let x = 12; x < 25; x++) for (const j of [0, 1]) s.lit(x, 5 + j, B, j ? 0.14 : 0.96, 0);
        for (let x = 15; x < 22; x++) for (let j = 0; j < 4; j++) s.lit(x, 1 + j, B, 0.92 - (x - 15) * 0.08, 0);
        s.bar(26, 7, 26, 34, 2, B);
      }),
    swings: () =>
      small(70, 48, (s) => {
        for (const x of [6, 61]) {
          s.bar(x, 4, x - 4, 40, 3, INK.gold);
          s.bar(x, 4, x + 5, 47, 3, INK.gold);
        }
        for (let x = 4; x < 65; x++) for (let j = 0; j < 3; j++) s.lit(x, 3 + j, INK.gold, 0.98 - j * 0.36, 0);
        for (const x of [20, 40]) {
          for (const k of [0, 10]) for (let j = 6; j < 34; j++) s.lit(x + k, j, INK.gal, j % 2 ? 0.7 : 0.3, 0);
          s.crate(x - 1, 33, 13, 3, 2, INK.paint, { slats: 0 });
        }
      }),
    slide: () =>
      small(62, 52, (s) => {
        for (const x of [3, 13]) s.post(x, 5, 51, INK.paint);
        for (let y = 12; y < 50; y += 6) for (let x = 5; x < 14; x++) for (const j of [0, 1]) s.lit(x, y + j, INK.paint, j ? 0.2 : 0.9, 0);
        s.crate(1, 6, 17, 5, 3, INK.gold, { slats: 0 });
        // the slide: its bed in the sun, its two sides
        for (let i = 0; i < 44; i++) {
          const y = 9 + Math.round(i < 34 ? i * 1.05 : 35.7 + (i - 34) * 0.4);
          for (let k = 0; k < 7; k++) s.lit(17 + i, y + k, k === 0 || k === 6 ? INK.navy : INK.gal, k === 0 ? 0.95 : k === 6 ? 0.3 : 0.94 - k * 0.06, 0);
          s.lit(17 + i, y + 7, INK.navy, 0.1, 0);
        }
        s.post(44, 44, 51, INK.navy);
      }),
    table: () =>
      small(56, 32, (s) => {
        // the far seat, the table, the near seat, all from above
        s.crate(4, 1, 48, 4, 2, INK.wood, { slats: 0 });
        for (const x of [12, 40]) s.post(x, 16, 30, INK.wood);
        s.crate(3, 7, 50, 11, 3, INK.wood, { slats: 0 });
        for (const y of [10, 14]) for (let x = 4; x < 52; x++) s.lit(x, y, INK.wood, 0.5, 0);
        s.shadow(4, 21, 48, 4, 0.4);
        s.crate(1, 22, 54, 5, 3, INK.wood, { slats: 0 });
      }),
    barbecue: () =>
      small(34, 32, (s) => {
        wall(s, 3, 12, 28, 19, REDS);
        s.crate(1, 3, 32, 8, 3, STONE, { slats: 0 });
        for (let y = 0; y < 5; y++) for (let x = 0; x < 24; x++) s.lit(5 + x, 4 + y, INK.dark, x % 3 === 0 ? 0.9 : 0.4, 0);
        for (let i = 0; i < 4; i++) s.ball(8 + i * 6, 6, 2, 1.4, INK.brick);
        s.bay(11, 31, 12, 14, { frame: INK.brick, floor: INK.brick });
        for (let i = 0; i < 6; i++) box(s, 14 + (i % 4), 24 + (i % 3), 2, 2, i % 2 ? '#ffd060' : '#f08a3c');
      }),
    market: () =>
      small(78, 66, (s) => {
        for (const x of [6, 69]) s.post(x, 14, 46, INK.wood);
        s.crate(3, 34, 72, 11, 19, INK.stone, { slats: 0 });
        for (let x = 4; x < 74; x++) for (let j = 1; j < 18; j++) if (((x - 4) >> 3) & 1) s.lit(x, 45 + j, INK.paint, 0.56 - (j / 18) * 0.1, 0);
        for (let i = 0; i < 26; i++)
          s.ball(7 + (i % 13) * 5.2, 36 + ((i / 13) | 0) * 5, 2.4, 2.4, ramp(['#e8862a', '#8fb34a', '#c9432c', '#e2c04a', '#8a4a7a'][((i % 13) / 3) | 0]), 0.1);
        for (const x of [2, 73]) s.post(x, 14, 65, INK.wood);
        s.lean(0, 2, 78, 13, { stripe: [INK.white, INK.navy, 7], flare: 3 });
        s.shadow(6, 18, 66, 5, 0.4);
      }),
    welcome: () =>
      small(120, 54, (s) => {
        for (const x of [7, 105]) {
          wall(s, x, 10, 8, 42, STONE);
          s.crate(x - 1, 5, 10, 3, 3, PALE, { slats: 0 });
        }
        for (let x = 2; x < 118; x++) for (let j = 0; j < 3; j++) s.lit(x, 4 + j, INK.wood, j < 2 ? 0.98 : 0.4, 0);
        block(s, 2, 7, 116, 25, '#fff6e0');
        block(s, 5, 10, 110, 19, '#2f6f5c', 0.56);
        for (const x of [7, 105]) s.shadow(x, 32, 8, 4, 0.44);
        s.posies(3, 52, 114, 4, 9);
      }),
    // ---------- the river ----------
    steamer: () =>
      small(216, 116, (s) => {
        // two decks, a wheel on the side, a tall funnel, and a lot of white paint. You see down on to each deck
        const HULL = shades('#24383e', '#365058', '#4f6a72', '#688690', '#8aa6ae', '#b6cdd2');
        for (let j = 0; j < 18; j++) {
          const q = Math.round((j * j) / 26);
          for (let x = 4 + q; x < 210 - q; x++)
            s.lit(x, 97 + j, j < 4 ? INK.white : j < 7 ? INK.paint : HULL, j === 0 ? 0.99 : 0.66 - (x / 212) * 0.24 - (j > 7 ? (j - 7) * 0.02 : 0), 0.2);
        }
        // the lower deck
        for (let x = 6; x < 208; x++) for (let j = 0; j < 9; j++) s.lit(x, 88 + j, INK.wood, 0.84 - (x % 7 === 0 ? 0.2 : 0) - (j < 3 ? 0.3 : 0), 0);
        s.wall(24, 68, 164, 21, INK.white, { kind: 'board', shade: 5, dust: 0 });
        for (let i = 0; i < 10; i++)
          if (i < 4 || i > 6) i % 3 ? s.win(30 + i * 16, 72, 10, 11, { frame: INK.wood, bars: 0 }) : s.door(30 + i * 16, 89, 11, INK.wood, { h: 17, step: 0 });
        railing(s, 8, 90, 88);
        railing(s, 122, 90, 84);
        for (let i = 0; i < 9; i++) s.post(14 + i * 23, 62, 92, INK.white);
        // the upper deck, and its roof
        for (let x = 12; x < 202; x++)
          for (let j = 0; j < 9; j++)
            s.lit(x, 54 + j, j < 6 ? INK.wood : INK.white, j < 6 ? 0.84 - (x % 7 === 0 ? 0.2 : 0) - (j < 2 ? 0.3 : 0) : 0.9 - (j - 6) * 0.24, 0);
        s.wall(34, 37, 140, 18, LIME, { kind: 'board', shade: 5, dust: 0 });
        for (let i = 0; i < 9; i++)
          i % 4 === 2 ? s.door(40 + i * 15, 55, 10, INK.wood, { h: 15, step: 0 }) : s.win(40 + i * 15, 41, 9, 9, { frame: INK.wood, bars: 0 });
        lace(s, 22, 34, 166, 24, 21, INK.white);
        railing(s, 22, 53, 166, INK.white);
        s.crate(18, 21, 174, 11, 4, INK.white, { slats: 0 });
        s.shadow(24, 36, 160, 3, 0.36);
        // the wheelhouse and the funnel
        s.wall(120, 11, 30, 16, INK.white, { kind: 'board', shade: 3, dust: 0 });
        for (let i = 0; i < 3; i++) s.win(123 + i * 9, 14, 7, 7, { bars: 0, sill: 0 });
        s.crate(116, 3, 38, 6, 3, INK.paint, { slats: 0 });
        s.drum(103, 28, 6, 24, INK.dark, { ry: 2, inside: INK.dark });
        for (let j = 10; j < 16; j++)
          for (let k = -6; k < 7; k++) s.lit(103 + k, j + Math.round(Math.sqrt(1 - (k / 6.1) ** 2) * 2), INK.paint, 0.66 - Math.abs(k / 6 + 0.4) * 0.4, 0);
        for (let k = 0; k < 14; k++) for (let j = 0; j < 4; j++) s.dim(110 + k, 21 + j + (k >> 2), 0.3);
        // the wheel, in its box
        round(s, 106, 93, 19, INK.white);
        round(s, 106, 93, 15, INK.paint);
        for (let k = 0; k < 10; k++) s.bar(106, 93, 106 + Math.cos(k * 0.628) * 13, 93 + Math.sin(k * 0.628) * 13, 2, INK.white);
        round(s, 106, 93, 3, INK.gold);
        for (let i = -19; i < 20; i++) s.lit(106 + i, 112, INK.dark, 0.4, 0);
        // the flag at the back of her
        for (let j = 60; j < 92; j++) s.lit(207, j, INK.white, 0.8, 0);
        for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) s.lit(195 + i, 61 + j + Math.round(Math.sin(i / 2)), INK.navy, 0.6 + Math.cos(i / 2) * 0.2, 0);
      }),
    dinghy: () =>
      ['#c9543c', '#e2b85a', '#4f8a8a'].map((c, n) =>
        small(
          42,
          20,
          (s) => {
            for (let y = 0; y < 10; y++) {
              const w = Math.sqrt(1 - ((y - 5) / 5.6) ** 2) * 20;
              for (let x = -w; x <= w; x++) {
                const q = hyp(x / 20, (y - 5) / 5.6);
                s.lit(21 + x, 2 + y, q > 0.8 ? INK.white : INK.wood, q > 0.8 ? 0.95 : 0.2 + (y / 10) * 0.4, 0.1);
              }
            }
            for (const x of [12, 26]) for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) s.lit(x + i, 4 + j, INK.wood, i === 3 ? 0.4 : 0.9, 0);
            for (let x = 2; x < 41; x++) {
              const e = Math.round(8 + Math.sqrt(Math.max(0, 1 - ((x - 21) / 20) ** 2)) * 5);
              for (let j = 0; j < 5; j++) s.lit(x, e + j, ramp(c), j === 0 ? 0.95 : 0.66 - (x / 42) * 0.34 - j * 0.05, 0);
            }
          },
          n + 3,
        ),
      ),
    duck: () => [
      [0, 1].map((f) => {
        const im = small(16, 14, (s) => {
          s.ball(6, 9, 6, 4, INK.stone);
          for (let x = 2; x < 9; x++) s.lit(x, 7, INK.wood, 0.4, 0);
          s.ball(12, 4, 2.4, 2.6, INK.green);
          box(s, 10, 7, 3, 1, '#fff6e0');
          box(s, 14, 4, 2, 1, '#f0b04a');
          box(s, 12, 3, 1, 1, OUT);
        });
        return f ? flip(im) : im;
      }),
    ],
    pelican: () => [
      [0, 1].map((f) => {
        const im = small(34, 32, (s) => {
          s.ball(12, 19, 10, 7, INK.white);
          for (let x = 2; x < 12; x++) for (let j = 0; j < 5; j++) if (s.on(x, 17 + j)) s.lit(x, 17 + j, INK.dark, 0.8 - j * 0.12, 0.2);
          s.bar(19, 17, 19, 7, 4, INK.white);
          s.ball(20, 5, 3.4, 3.4, INK.white);
          s.bar(22, 6, 32, 9, 4, INK.pink, 2);
          box(s, 21, 4, 1, 1, OUT);
          for (const x of [9, 14]) {
            box(s, x, 26, 2, 5, '#5b6a70');
            box(s, x, 30, 4, 1, '#5b6a70');
          }
        });
        return f ? flip(im) : im;
      }),
    ],
    pump: () =>
      small(48, 60, (s) => {
        s.deep = 18;
        s.roof(1, 26, 46, 22, { ink: INK.gal, rust: 0.08 });
        s.wall(5, 28, 38, 30, GRN, { kind: 'board', shade: 6 });
        s.drum(35, 14, 3, 12, INK.gal, { ry: 1.4, inside: INK.dark });
        s.bay(12, 58, 14, 21, { frame: INK.wood });
        s.win(30, 38, 9, 9, { bars: 0 });
      }),
    tent: () =>
      small(60, 46, (s) => {
        // the near end of it, open, and the ridge running back
        for (let j = 0; j < 34; j++) {
          const q = j * 0.72;
          for (let k = 0; k < 16; k++) s.lit(Math.round(30 - q) + k * 0, 9 + j - k, INK.gold, 0.8, 0.2);
          for (let k = 0; k < 14; k++) {
            s.lit(Math.round(30 - q), 10 + j - k, INK.gold, 0.84 - (k % 7 === 6 ? 0.1 : 0), 0.3);
            s.lit(Math.round(30 + q), 10 + j - k, INK.gold, 0.4 - (k % 7 === 6 ? 0.1 : 0), 0.3);
          }
        }
        for (let j = 0; j < 34; j++) {
          const q = Math.round(j * 0.72);
          for (let i = -q; i <= q; i++) s.lit(30 + i, 10 + j, INK.gold, Math.abs(i) > q - 2 ? 0.96 : i < 0 ? 0.62 : 0.5, 0.2);
        }
        for (let j = 0; j < 26; j++) {
          const q = Math.round(j * 0.36);
          for (let i = -q; i <= q; i++) s.lit(30 + i, 18 + j, INK.dark, 0.1 + (j > 20 ? 0.24 : 0), 0.2);
          s.lit(30 - q - 1, 18 + j, INK.gold, 0.98, 0);
        }
        for (const [a, b] of [
          [4, 44],
          [55, 44],
        ])
          s.bar(30, 8, a, b, 1, INK.white);
      }),
    caravan: () =>
      small(74, 50, (s) => {
        const w = 56;
        for (let j = 0; j < 12; j++)
          for (let x = 3 + (j < 2 ? 2 - j : 0); x < 3 + w - (j < 2 ? 2 - j : 0); x++)
            s.lit(x, 2 + j, INK.white, 0.98 - (x > 54 ? 0.2 : 0) - (j === 6 ? 0.12 : 0), 0);
        s.crate(24, 3, 13, 4, 2, INK.gal, { slats: 0 });
        s.wall(3, 14, w, 28, LIME, { kind: 'plain', shade: 0, trim: 0, dust: 0 });
        for (let x = 3; x < 3 + w; x++) for (let j = 0; j < 8; j++) s.lit(x, 31 + j, INK.blue, j === 0 ? 0.9 : 0.4 - (x / 60) * 0.12, 0.1);
        s.shadow(3, 14, w, 2, 0.3);
        s.win(8, 18, 15, 9, { bars: 1, frame: INK.white });
        s.win(43, 18, 12, 9, { bars: 0, frame: INK.white });
        s.door(28, 42, 12, INK.paint, { h: 24, step: 0, pane: 1 });
        s.bar(59, 41, 72, 41, 2, INK.gal);
        s.post(69, 41, 48, INK.gal);
        s.wheel(20, 49, 6);
        for (let x = 12; x < 29; x++) s.dim(x, 41, 0.3);
      }),
    fire: () =>
      small(28, 22, (s) => {
        for (let j = -5; j < 6; j++) for (let i = -9; i < 10; i++) if ((i / 10) ** 2 + (j / 5.5) ** 2 < 1) s.lit(13 + i, 15 + j, INK.dark, 0.3, 0.3);
        s.bar(6, 17, 19, 13, 3, INK.wood);
        s.bar(20, 17, 8, 13, 3, INK.wood);
        for (let i = -4; i < 5; i++)
          for (let j = 0; j < 12 - Math.abs(i) * 2.2 + (i % 2) * 2; j++)
            s.dot(13 + i, 15 - j, j < 5 - Math.abs(i) ? '#fff2ba' : j < 8 - Math.abs(i) ? '#ffc85a' : '#f08a3c');
        for (let a = 0; a < 6.2; a += 0.7) s.ball(Math.round(13 + Math.cos(a) * 10), Math.round(15 + Math.sin(a) * 5), 2, 2, INK.grey);
      }),
    // ---------- the yards and the railway ----------
    watertower: () =>
      small(66, 126, (s) => {
        s.deep = 24;
        for (const x of [16, 46]) for (let y = 50; y < 112; y++) for (let k = 0; k < 4; k++) s.lit(x + k, y, INK.wood, 0.5 - k * 0.13, 0.1);
        s.bar(10, 60, 54, 116, 3, INK.wood);
        s.bar(56, 60, 12, 116, 3, INK.wood);
        for (const x of [5, 55]) for (let y = 50; y < 125; y++) for (let k = 0; k < 6; k++) s.lit(x + k, y, INK.wood, 0.95 - k * 0.15, 0.1);
        s.crate(2, 44, 62, 9, 5, INK.wood, { slats: 0 });
        s.shadow(5, 58, 56, 5, 0.4);
        s.drum(32, 52, 28, 33, IRED, { ry: 10, ribs: 8 });
        s.cone(32, 19, 28, 10, 15, IRED, 11);
        for (let y = 24; y < 58; y += 4) for (const x of [50, 55]) for (let k = 0; k < 4; k++) s.lit(x, y + k, INK.gal, 0.8, 0);
        for (let y = 24; y < 58; y += 4) for (let k = 0; k < 5; k++) s.lit(50 + k, y, INK.gal, 0.95, 0);
      }),
    tank: () =>
      small(54, 54, (s) => {
        s.drum(26, 51, 25, 38, INK.gal, { ry: 10, ribs: 6 });
        box(s, 22, 9, 9, 3, '#55565e');
        box(s, 22, 9, 9, 1, '#ecebe0');
        box(s, 25, 50, 4, 2, '#7a5220');
      }),
    crates: () =>
      small(48, 42, (s) => {
        for (const [x, y] of [
          [1, 20],
          [24, 20],
          [12, 2],
        ]) {
          s.crate(x, y, 22, 7, 14, INK.wood);
          box(s, x + 8, y + 12, 6, 6, '#c9543c');
          box(s, x + 8, y + 12, 6, 1, '#f6ae8e');
        }
        s.shadow(12, 23, 24, 3, 0.36);
      }),
    bales: () =>
      small(56, 46, (s) => {
        for (const [x, y] of [
          [1, 25],
          [19, 25],
          [37, 25],
          [10, 6],
          [28, 6],
        ]) {
          s.crate(x, y, 18, 6, 14, INK.stone, { slats: 0 });
          for (let j = 0; j < 6; j++) s.lit(x + 9, y + j, INK.stone, 0.3, 0);
          for (const k of [1, 16]) for (let j = 6; j < 20; j++) s.lit(x + k, y + j, INK.stone, 0.2, 0);
          box(s, x + 5, y + 10, 8, 5, '#8a4a7a');
        }
        s.shadow(10, 26, 38, 3, 0.36);
      }),
    timber: () =>
      small(78, 38, (s) => {
        for (let j = 0; j < 4; j++) {
          const x = 1 + j * 2,
            y = 26 - j * 7,
            w = 76 - j * 4;
          s.crate(x, y, w, 5, 6, INK.wood, { slats: 0 });
          for (let k = 0; k < 3; k++) for (let i = 1; i < w - 1; i++) s.lit(x + i, y + 1 + k, INK.wood, k === 1 ? 0.5 : 0.95, 0);
          for (let i = 12; i < w; i += 13) for (let k = 0; k < 11; k++) s.lit(x + i, y + k, INK.wood, k < 5 ? 0.6 : 0.1, 0);
        }
        for (const x of [6, 66]) s.box(x, 36, 5, 2, '#43291f');
      }),
    churns: () =>
      small(48, 30, (s) => {
        for (let i = 0; i < 4; i++) {
          const y = 28 - (i % 2) * 2;
          s.drum(6 + i * 12, y, 5, 15, INK.gal, { ry: 2.4, hoops: [4] });
          s.drum(6 + i * 12, y - 15, 3, 4, INK.gal, { ry: 1.6 });
          s.drum(6 + i * 12, y - 18, 4, 2, INK.gal, { ry: 1.8 });
        }
      }),
    trolley: () =>
      small(42, 36, (s) => {
        s.crate(1, 16, 38, 8, 3, INK.wood, { slats: 0 });
        s.crate(4, 5, 16, 4, 11, INK.brick, { slats: 0 });
        s.crate(21, 9, 14, 4, 8, INK.green, { slats: 0 });
        for (const x of [9, 26]) box(s, x, x < 20 ? 11 : 14, 4, 2, '#ecc058');
        for (const x of [9, 30]) s.wheel(x, 35, 5);
        s.bar(39, 18, 40, 5, 2, INK.gal);
      }),
    signal: () =>
      small(28, 78, (s) => {
        s.crate(7, 68, 14, 4, 5, STONE, { slats: 0 });
        s.post(12, 6, 70, INK.white);
        for (let x = 1; x < 15; x++) for (let j = 0; j < 6; j++) s.lit(x, 11 + j, x > 2 && x < 6 ? INK.white : INK.paint, j === 0 ? 0.98 : 0.6 - j * 0.06, 0);
        s.crate(16, 9, 7, 2, 8, INK.dark, { slats: 0 });
        s.ball(19, 14, 2, 2, INK.green);
        s.cone(13, 6, 4, 1.6, 5, INK.paint);
        for (let y = 24; y < 66; y += 5) for (let k = 0; k < 6; k++) s.lit(16 + k, y, INK.gal, 0.8, 0);
        for (let y = 24; y < 68; y++) s.lit(21, y, INK.gal, 0.5, 0);
      }),
    // the ramp the sheep walk up into a truck: its boards from above, and a rail each side
    ramp: () =>
      small(64, 50, (s) => {
        for (let i = 0; i < 60; i++) {
          const y = 34 - Math.round(i * 0.3);
          for (const h of [6, 12]) if (i < 59) for (const j of [0, 1]) s.lit(2 + i, y - h + j, INK.wood, j ? 0.2 : 0.8, 0);
          for (let j = 0; j < 9; j++) s.lit(2 + i, y + j, INK.wood, i % 7 === 0 ? 0.96 : 0.68, 0.1);
          for (let j = y + 9; j < 48; j++) s.lit(2 + i, j, INK.wood, (i % 15 < 3 ? 0.5 : 0.14) - (j < y + 11 ? 0.1 : 0), 0.1);
        }
        for (const i of [0, 19, 38, 57]) s.post(2 + i, 34 - Math.round(i * 0.3) - 14, 34 - Math.round(i * 0.3) + 1, INK.wood);
        for (let i = 0; i < 60; i++)
          for (const h of [2, 8]) for (const j of [0, 1]) s.lit(2 + i, 43 - Math.round(i * 0.3) - h + j, INK.wood, j ? 0.24 : 0.98, 0);
        for (const i of [0, 19, 38, 57]) s.post(2 + i, 43 - Math.round(i * 0.3) - 10, 48, INK.wood);
      }),
    pen: () =>
      small(30, 24, (s) => {
        for (const y of [4, 10, 16])
          for (let x = 0; x < 30; x++) for (let j = 0; j < 4; j++) s.lit(x, y + j, j === 3 ? INK.dark : INK.wood, [0.98, 0.7, 0.46, 0.6][j], 0);
        for (let y = 3; y < 24; y++) for (let k = 0; k < 4; k++) s.lit(1 + k, y, INK.wood, 0.92 - k * 0.24, 0);
        for (let k = 0; k < 4; k++) for (const y of [1, 2]) s.lit(1 + k, y, INK.wood, 0.99, 0);
        for (let y = 4; y < 24; y++) s.dim(5, y, 0.4);
      }),
    plough: () =>
      small(68, 30, (s) => {
        for (let i = 0; i < 6; i++) {
          s.ball(9 + i * 10, 21, 6, 7, INK.gal);
          s.ball(10 + i * 10, 21, 2, 2, INK.dark);
        }
        s.crate(2, 5, 62, 4, 4, INK.navy, { slats: 0 });
        for (let i = 0; i < 6; i++) s.bar(9 + i * 10, 13, 9 + i * 10, 20, 2, INK.navy);
        s.bar(60, 10, 67, 26, 3, INK.navy);
      }),
    tractor: () => small(52, 44, (s) => tractorIm(s, 3, 43, '#3f8a4a')),
    header: () => A.far.header,
    truck: () => A.prop.truck,
    // the big wheel on the wharf that winds the boats in
    wheel: () =>
      small(50, 48, (s) => {
        s.crate(6, 34, 38, 7, 6, INK.wood, { slats: 0 });
        for (let y = -17; y <= 17; y++)
          for (let x = -17; x <= 17; x++) {
            const r = hyp(x, y);
            if (r > 17.4) continue;
            if (r > 13) s.lit(24 + x, 19 + y, INK.wood, r > 16 ? 0.24 : 0.74 - (x + y) * 0.02, 0.2);
          }
        for (let k = 0; k < 8; k++) s.bar(24, 19, 24 + Math.cos(k * 0.785) * 14, 19 + Math.sin(k * 0.785) * 14, 3, INK.wood);
        s.ball(24, 19, 4, 4, INK.gal);
        for (const x of [9, 37]) s.post(x, 20, 40, INK.wood);
      }),
    ...A.lwGrand,
    ...A.lwWorking,
  };

  delete A.lwGrand;
  delete A.lwWorking;

  A.lw = P.whenAsked(pictures);

  // the shops along the street are made to order, and kept
  const made = {};

  A.lwShop = ({ w, c, stuff, two }) => (made[[w, c, stuff, two]] ||= shop(w, c, stuff, two));
};
