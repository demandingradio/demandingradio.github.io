// Outback: the working side of Longwater: hardware, farm supplies, the wool store, tractors behind glass, the mill, the butter factory, the station and its silos, the saleyard ring, petrol, the motel, and the two by the river.
P.parts.artCountry.longwaterWorking = (art) => {
  const {
      A,
      OUT,
      INK,
      REDS,
      DEEP,
      STONE,
      SAND,
      ROSE,
      PALE,
      TILE,
      GRN,
      IRED,
      ramp,
      front,
      box,
      block,
      wall,
      base,
      quoins,
      ledge,
      pier,
      pane,
      panel,
      show,
      dark,
      slider,
      lace,
    } = art,
    { awning, slates, iron, top, crown, pediment, flag, round, clock, name, board } = art;

  // sacks, in a heap
  const sacks = (s, x, y, n, c) => {
      const R = ramp(c);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n - j; i++) {
          s.ball(x + 5 + i * 11 + j * 5, y - 3 - j * 6, 6, 4, R);
          for (let k = -5; k < 6; k++) s.dim(x + 5 + i * 11 + j * 5 + k, y - j * 6, 0.4);
          box(s, x + 4 + i * 11 + j * 5, y - 3 - j * 6, 3, 1, '#7a5a3a');
        }
    },
    tractorIm = (s, x, y, c) => {
      const R = ramp(c);
      box(s, x + 5, y - 33, 2, 14, OUT);
      box(s, x + 17, y - 33, 2, 12, OUT);
      box(s, x + 7, y - 33, 10, 9, '#bfe0dc');
      s.crate(x + 3, y - 39, 18, 4, 3, R, { slats: 0 });
      s.crate(x + 16, y - 27, 26, 5, 11, R, { slats: 0 });
      box(s, x + 36, y - 20, 4, 5, '#f0d080');
      box(s, x + 28, y - 36, 3, 10, '#4c434a');
      box(s, x + 28, y - 36, 1, 10, '#b9bab6');
      s.crate(x + 5, y - 25, 13, 3, 8, R, { slats: 0 });
      s.wheel(x + 11, y, 10);
      s.wheel(x + 37, y, 6);
    },
    // the big wooden landing outside a shed that trucks back up to
    dock = (s, x, y, w, d = 6, f = 6) => s.deck(x, y - d - f, w, d, f, INK.wood),
    // iron walls
    clad = (s, x, y, w, h, C) => s.wall(x, y, w, h, C, { kind: 'iron', shade: 0, trim: 0 });

  A.lwWorking = {
    hardware: () =>
      front(218, 116, 30, 46, (s) => {
        // the open shed beside it
        iron(s, 140, 32, 76, 36);
        block(s, 146, 66, 70, 50, INK.dark, 0.2);
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 2; i++) {
            const y = 74 + j * 11;
            s.crate(150 + i * 32, y, 31, 3, 5, INK.wood, { slats: 0 });
            for (let k = 0; k < 7; k++) box(s, 151 + i * 32 + k * 4, y + 4, 3, 3, ['#d9ac74', '#c4945e', '#e6c08a'][(k + j) % 3]);
          }
        for (const x of [148, 181, 213]) s.post(x, 71, 116, INK.wood);
        s.shadow(146, 71, 70, 6, 0.45);
        wall(s, 0, 40, 146, 76, REDS);
        pediment(s, -1, 6, 148, 36, REDS, { back: 34, ink: INK.gal, rust: 0.06 });
        quoins(s, 0, 48, 146, 66);
        round(s, 73, 25, 8, PALE);
        s.bar(68, 30, 77, 21, 2, INK.gal);
        s.crate(74, 18, 7, 2, 3, INK.dark, { slats: 0 });
        board(s, 8, 44, 130, 14, '#e2a83c');
        show(s, 9, 76, 42, 30, (a, y) => {
          for (let i = 0; i < 4; i++)
            for (const q of [0, 10]) {
              s.drum(a + 6 + i * 10, y - q, 4, 7, INK.gal, { ry: 1.6 });
              box(s, a + 2 + i * 10, y - 5 - q, 9, 3, ['#c9543c', '#3f7fae', '#5c8a50', '#e2b85a'][(i + q) % 4]);
            }
        });
        show(s, 95, 76, 42, 30, (a, y) => {
          for (let i = 0; i < 5; i++) {
            box(s, a + 3 + i * 8, y - 22, 2, 22, '#b98a5c');
            box(s, a + 1 + i * 8, y - 24 + (i % 2) * 17, 6, 6, i % 2 ? '#8f9a9c' : '#c9543c');
          }
        });
        base(s, 0, 116, 146);
        block(s, 56, 72, 34, 44, INK.dark, 0.2);
        panel(s, 58, 76, 30, 38, '#4f7c6a', 1);
        awning(s, 0, 60, 146, 17, ['#c9782c', '#fff6e0']);
        // a ladder, a wheelbarrow, some buckets
        s.bar(40, 84, 36, 115, 2, INK.gold);
        s.bar(48, 84, 45, 115, 2, INK.gold);
        for (let y = 88; y < 114; y += 5) box(s, 40 - ((y - 84) >> 3), y, 7, 1, '#d9ac74');
        for (let i = 0; i < 3; i++) s.drum(102 + i * 12, 115, 5, 8, i === 1 ? INK.paint : INK.gal, { ry: 2.4, inside: INK.dark });
        s.crate(7, 101, 20, 5, 5, INK.green, { slats: 0 });
        s.wheel(9, 115, 4);
        name(s, 73, 47, 3);
      }),
    supplies: () =>
      front(214, 112, 34, 48, (s) => {
        clad(s, 2, 36, 210, 54, GRN);
        s.gable(0, 40, 214, 36, 32, {
          ink: GRN,
          rust: 0.05,
          trim: PALE,
          wall: (rake) => s.wall(3, 4, 208, 38, GRN, { kind: 'iron', shade: 0, trim: 0, dust: 0, rake }),
        });
        wall(s, 2, 88, 210, 24, STONE);
        base(s, 2, 112, 210);
        board(s, 34, 36, 146, 15, '#fff6e0');
        dark(s, 12, 58, 58, 44);
        sacks(s, 16, 99, 4, '#e6cf9c');
        dock(s, 8, 112, 66);
        show(s, 122, 62, 80, 35, (a, y) => {
          for (let i = 0; i < 9; i++) {
            const c = ['#3f5f4a', '#c9543c', '#3a2f38'][i % 3];
            block(s, a + 3 + i * 8, y - 10, 4, 8, c);
            block(s, a + 3 + i * 8, y - 3, 7, 3, c);
          }
          for (let i = 0; i < 5; i++) {
            block(s, a + 4 + i * 15, y - 26, 11, 13, ['#e2b85a', '#7fb0c8', '#f2ead6'][i % 3]);
            box(s, a + 6 + i * 15, y - 22, 7, 4, ['#7a3a34', '#fff6e0', '#4f7c6a'][i % 3]);
          }
        });
        block(s, 80, 60, 32, 52, INK.dark, 0.2);
        panel(s, 83, 66, 26, 44, '#a5483a', 1);
        awning(s, 76, 51, 134, 14, ['#a5483a', '#fff6e0']);
        for (let i = 0; i < 3; i++) s.drum(185 + i * 11, 111, 5, 14, ramp(['#3f7fae', '#c9543c', '#e2b85a'][i]), { ry: 2.4, hoops: [4, 9] });
        name(s, 107, 40, 8);
      }),
    // the wool store: a saw-toothed roof, to let the light in on the wool
    woolstore: () =>
      front(248, 126, 26, 48, (s) => {
        // each tooth: one long slope in the sun, and the glass on its far side
        for (let i = 0; i < 4; i++) {
          const x = i * 62,
            e = (X) => Math.round(42 - (Math.min(56, X - x) / 56) * 32);
          for (let X = x; X < x + 62; X++) {
            const q = X - x;
            for (let j = 0; j < 30; j++) {
              if (q < 57) s.lit(X, e(X) - 1 - j, INK.gal, 0.76 + [0.12, 0.02, -0.04, -0.14][j & 3] - (q % 14 === 13 ? 0.16 : 0), 0.3);
              else s.lit(X, e(X) - 1 - j + (q - 56) * 5, INK.glass, j % 9 === 8 ? 0.9 : 0.3 - (q - 57) * 0.03, 0.2);
            }
          }
          s.wall(x, 4, 62, 40, DEEP, { kind: 'brick', shade: 0, trim: 0, dust: 0, rake: (X) => (X - x < 57 ? e(X) : 10 + (X - x - 56) * 5) });
          for (let X = x; X < x + 57; X++) for (let j = 0; j < 4; j++) s.lit(X, e(X) - 1 + j, PALE, j < 2 ? 0.98 : 0.5 - j * 0.12, 0);
          round(s, x + 43, 31, 5, '#8fbcc0');
        }
        wall(s, 0, 42, 248, 84, DEEP);
        ledge(s, 0, 41, 248, 4);
        for (let i = 0; i < 8; i++) {
          const x = Math.round(9 + i * 30.6);
          pane(s, x, 70, 14, 12, 1);
          pier(s, x - 9, 47, 5, 79, DEEP);
        }
        board(s, 62, 46, 124, 13, '#f0dfbd');
        slider(s, 22, 92, 40, 34, '#4f7c6a');
        slider(s, 186, 92, 40, 34, '#4f7c6a');
        dark(s, 104, 88, 40, 36);
        for (const [x, y] of [
          [107, 101],
          [123, 101],
          [115, 88],
        ]) {
          s.crate(x, y, 16, 5, 11, INK.stone, { slats: 0 });
          box(s, x + 5, y + 8, 6, 4, '#8a4a7a');
        }
        dock(s, 70, 126, 108);
        name(s, 124, 48, 8);
      }),
    machinery: () =>
      front(252, 108, 26, 46, (s) => {
        s.roof(2, 28, 248, 48, { ink: INK.gal, hl: 20, hr: 20, rust: 0.03 });
        for (const x of [72, 126, 180]) s.drum(x, -4, 6, 7, INK.gal, { ry: 3 });
        for (const x of [16, 235]) flag(s, x, -4, 28, x % 3 ? '#c9543c' : '#3f7fae');
        wall(s, 0, 30, 252, 78, SAND);
        // the green front along the top, standing up in front of the roof
        for (let x = 0; x < 252; x++) for (let j = 0; j < 3; j++) s.lit(x, 20 + j, PALE, j < 2 ? 0.99 : 0.4, 0);
        block(s, 0, 23, 252, 22, '#2f6f4c', 0.56);
        for (let x = 0; x < 252; x++) for (let j = 0; j < 3; j++) s.lit(x, 43 + j, INK.gold, 0.8 - j * 0.26, 0);
        s.shadow(1, 46, 251, 5, 0.42);
        for (const x of [8, 134]) {
          show(
            s,
            x,
            52,
            110,
            47,
            () => {
              tractorIm(s, x + 10, 97, x < 50 ? '#c9432c' : '#3f8a4a');
              tractorIm(s, x + 62, 97, x < 50 ? '#3f7fae' : '#e08a2c');
            },
            '#7fa0a4',
          );
          for (const q of [36, 72]) for (let j = 0; j < 46; j++) s.lit(x + q, 53 + j, PALE, 0.8, 0);
        }
        base(s, 0, 108, 252);
        block(s, 118, 50, 17, 58, INK.dark, 0.2);
        panel(s, 119, 60, 15, 46, '#2f6f4c');
        name(s, 126, 29, 9);
      }),
    // the flour mill: tall, and dusted
    mill: () =>
      front(188, 170, 18, 46, (s) => {
        slates(s, 0, -14, 124, 50, 24, GRN);
        // the bins, and the iron hut along the top of them
        for (const m of [141, 171]) {
          s.drum(m, 168, 15, 114, STONE, { ry: 6, ribs: 16 });
          s.cone(m, 54, 14, 5, 12, INK.gal, 7);
        }
        clad(s, 132, 24, 50, 20, INK.gal);
        iron(s, 129, 8, 56, 17);
        for (const x of [140, 164]) pane(s, x, 31, 9, 7, 0, PALE, 0);
        wall(s, 2, 34, 120, 136, REDS);
        quoins(s, 2, 40, 120, 124);
        ledge(s, 0, 34, 124, 4);
        for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) if (!(j === 3 && i === 2)) pane(s, 13 + i * 21.5, 66 + j * 26, 11, 12, 1);
        for (let j = 40; j < 164; j++) for (let k = 0; k < 5; k++) s.dim(122 + k, j, 0.36 - k * 0.05);
        board(s, 14, 41, 96, 14, '#fff6e0');
        base(s, 2, 170, 120);
        panel(s, 52, 140, 20, 28, '#4a6f8a', 1);
        name(s, 62, 43, 8);
      }),
    dairy: () =>
      front(174, 112, 28, 44, (s) => {
        iron(s, 112, 2, 62, 40);
        s.chimney(140, 14, 15, 32);
        wall(s, 0, 38, 174, 74, ROSE);
        for (const x of [0, 59]) pediment(s, x, 12, 60, 26, ROSE, { back: 28, ink: INK.gal, rust: 0.05 });
        quoins(s, 0, 46, 174, 62);
        s.shadow(119, 46, 55, 6, 0.42);
        board(s, 14, 44, 92, 13, '#f6d878');
        for (const x of [12, 34, 84]) pane(s, x, 70, 12, 20, 1);
        base(s, 0, 112, 174);
        panel(s, 56, 74, 20, 36, '#fff6e0', 1);
        dark(s, 118, 64, 44, 37);
        for (let i = 0; i < 4; i++) {
          s.drum(126 + i * 10, 101, 4, 13, INK.gal, { ry: 2, hoops: [3] });
          s.drum(126 + i * 10, 87, 2.4, 3, INK.gal, { ry: 1.2 });
        }
        dock(s, 110, 112, 60, 6, 5);
        name(s, 60, 44, 8);
      }),
    goods: () =>
      front(240, 94, 18, 46, (s) => {
        s.roof(0, 42, 240, 56, { ink: IRED, rust: 0.09 });
        clad(s, 5, 44, 230, 42, INK.gal);
        s.shadow(5, 44, 230, 6, 0.44);
        for (const x of [24, 98, 172]) slider(s, x, 54, 44, 32, '#a5563f');
        dock(s, 0, 94, 240, 6, 6);
        name(s, 120, 26, 0);
      }),
    coldstore: () =>
      front(204, 100, 30, 46, (s) => {
        top(s, 0, 14, 204, 42, INK.white, INK.white);
        for (const x of [30, 90, 150]) {
          s.crate(x, -16, 26, 9, 12, INK.gal, { slats: 0 });
          for (let k = 0; k < 4; k++) for (let i = 3; i < 23; i++) s.lit(x + i, -5 + k * 2, INK.gal, 0.12, 0);
          for (let k = 0; k < 5; k++) for (let j = 0; j < 14; j++) s.dim(x + 26 + k, -12 + j, 0.3);
        }
        s.wall(0, 14, 204, 86, INK.white, { kind: 'board', shade: 0, trim: 0 });
        ledge(s, 0, 12, 204, 5, INK.white);
        for (let x = 0; x < 204; x++) for (let j = 0; j < 5; j++) s.lit(x, 46 + j, INK.navy, j === 0 ? 0.95 : 0.7 - j * 0.06, 0);
        base(s, 0, 100, 204);
        for (const x of [18, 128]) {
          slider(s, x, 60, 58, 38, '#8fb8c4');
          s.crate(x + 47, 76, 5, 2, 8, INK.dark, { slats: 0 });
        }
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * 6.283;
          s.bar(102, 72, 102 + Math.cos(a) * 9, 72 + Math.sin(a) * 9, 2, INK.navy);
        }
        name(s, 102, 28, 8);
      }),
    // the station: a long verandah to wait under, and a clock to be cross with
    station: () =>
      front(332, 116, 24, 48, (s) => {
        slates(s, 0, -10, 332, 58, 22, TILE);
        for (const x of [94, 222]) s.chimney(x, 8, 13, 18);
        wall(s, 4, 47, 324, 69, REDS);
        for (const x of [2, 126, 250]) {
          pediment(s, x - 1, 10, 82, 36, REDS, { back: 24, ink: TILE });
          if (x === 126) clock(s, 166, 35, 8);
          else round(s, x + 40, 34, 5, '#8fbcc0');
        }
        for (let i = 0; i < 13; i++) {
          const x = Math.round(14 + i * 24.6);
          if (i % 4 === 2) panel(s, x, 84, 15, 30, '#2f5f52');
          else pane(s, x, 84, 13, 20, 0);
        }
        base(s, 4, 116, 324);
        // the verandah, with its scalloped edge
        s.shadow(4, 74, 324, 9, 0.42);
        s.lean(0, 56, 332, 14, { ink: GRN, flare: 4, rust: 0 });
        for (let i = 0; i < 332; i++) {
          const d = 4 + (i % 8 < 4 ? i % 8 : 7 - (i % 8));
          for (let j = 0; j < d; j++) s.lit(i, 72 + j, Math.floor(i / 8) % 2 ? INK.white : INK.paint, (i % 8 === 0 ? 0.3 : 0.74) - j * 0.04, 0);
        }
        for (let i = 0; i < 9; i++) s.post(Math.round(6 + i * 39.5), 74, 116, INK.white, 7);
        for (const x of [62, 262]) {
          s.crate(x, 100, 27, 5, 3, INK.wood, { slats: 1 });
          for (let k = 0; k < 2; k++) s.bar(x, 93 + k * 4, x + 26, 93 + k * 4, 3, INK.wood);
          for (const k of [1, 23]) s.post(x + k, 107, 116, INK.dark);
        }
        name(s, 166, 49, 0);
      }),
    silos: () =>
      front(250, 172, 10, 40, (s) => {
        for (let i = 0; i < 5; i++) s.drum(28 + i * 40, 168, 20, 130, STONE, { ry: 8, ribs: 14 });
        // the long hut the grain runs through, and the tower it comes up
        clad(s, 6, 24, 200, 14, INK.gal);
        for (let x = 14; x < 200; x += 22) pane(s, x, 28, 9, 5, 0, PALE, 0);
        iron(s, 2, 6, 208, 18);
        s.shadow(8, 38, 200, 5, 0.42);
        clad(s, 208, 12, 38, 160, INK.gal);
        iron(s, 205, -6, 44, 18, INK.gal, { hl: 8, hr: 8 });
        for (let y = 24; y < 130; y += 26) pane(s, 221, y, 12, 8, 0, PALE, 0);
        dark(s, 214, 140, 26, 32);
        base(s, 6, 172, 203);
        name(s, 104, -199, 8);
      }),
    ring: () =>
      front(172, 98, 26, 46, (s) => {
        iron(s, 0, -8, 172, 58, INK.gal, { hl: 24, hr: 24, rust: 0.1 });
        clad(s, 62, 0, 48, 8, INK.dark);
        s.shadow(62, 8, 54, 4, 0.4);
        iron(s, 56, -20, 60, 20, INK.gal, { hl: 8, hr: 8 });
        block(s, 6, 53, 160, 45, INK.dark, 0.44);
        for (let j = 0; j < 4; j++)
          for (let x = 10 + j * 6; x < 162 - j * 6; x++)
            for (let k = 0; k < 6; k++) s.lit(x, 62 + j * 9 + k, INK.wood, k < 3 ? 0.6 + j * 0.12 : 0.3 - k * 0.03, 0.1);
        s.shadow(6, 53, 160, 8, 0.45);
        // where the man with the hammer stands
        s.crate(72, 66, 28, 6, 26, IRED, { slats: 1 });
        for (const x of [4, 44, 84 - 21, 104, 124, 164]) s.post(x, 53, 98, INK.wood);
        name(s, 86, 36, 1);
      }),
    pub: () =>
      front(156, 122, 26, 46, (s) => {
        slates(s, 0, -22, 156, 48, 20, TILE);
        for (const x of [22, 122]) s.chimney(x, -4, 11, 15, SAND);
        wall(s, 0, 18, 156, 104, SAND);
        quoins(s, 0, 24, 156, 92);
        crown(s, 0, 18, 156, 2, SAND);
        for (let i = 0; i < 5; i++) pane(s, 14 + i * 29, 42, 12, 20, 1);
        for (const i of [0, 1, 3, 4]) pane(s, 14 + i * 29, 92, 13, 18, 0);
        base(s, 0, 122, 156);
        panel(s, 67, 85, 22, 35, '#7a3a34', 1);
        s.shadow(0, 79, 156, 9, 0.42);
        s.lean(0, 67, 156, 10, { ink: TILE, flare: 3, rust: 'slate' });
        lace(s, 2, 79, 152, 43, 30);
        for (const x of [22, 110]) for (let i = 0; i < 2; i++) s.drum(x + 5 + i * 14, 121, 6, 12, INK.wood, { hoops: [3, 8], bulge: 1 });
        name(s, 78, 23, 8);
      }),
    servo: () =>
      front(182, 92, 28, 44, (s) => {
        top(s, 34, 22, 144, 42, INK.white);
        s.crate(140, -8, 20, 8, 10, INK.gal, { slats: 0 });
        s.wall(34, 22, 144, 70, INK.white, { kind: 'plain', shade: 0, trim: 0, dust: 0 });
        block(s, 34, 22, 144, 13, '#c9432c', 0.56);
        for (let x = 34; x < 178; x++) for (let j = 0; j < 3; j++) s.lit(x, 35 + j, INK.gold, 0.8 - j * 0.26, 0);
        s.shadow(35, 38, 143, 4, 0.36);
        show(s, 112, 48, 56, 34, (a, y) => {
          for (let i = 0; i < 5; i++) {
            s.drum(a + 6 + i * 10, y, 3, 11, ramp(['#e2b85a', '#c9543c', '#3f7fae'][i % 3]), { ry: 1.4 });
            box(s, a + 5 + i * 10, y - 14, 3, 3, OUT);
          }
        });
        base(s, 34, 92, 144);
        dark(s, 42, 46, 44, 46);
        s.car(49, 72, 30, INK.blue);
        panel(s, 92, 54, 16, 36, '#c9432c');
        // the pumps, and the roof out over them
        s.shadow(34, 22, 78, 14, 0.4);
        for (const x of [8, 94]) s.post(x + 1, 14, 92, INK.white);
        for (const x of [22, 62]) {
          s.crate(x, 58, 15, 5, 28, INK.paint, { slats: 0 });
          s.box(x + 3, 66, 9, 7, '#fffaf0');
          s.box(x + 3, 66, 9, 1, '#857a72');
          s.ball(x + 7, 54, 5, 5, INK.gold);
          s.box(x + 5, 52, 3, 2, '#fffbe0');
          s.bar(x + 15, 68, x + 16, 82, 1, INK.dark);
        }
        s.crate(0, -14, 108, 20, 12, INK.white, { slats: 0 });
        for (let x = 0; x < 108; x++) for (let j = 0; j < 4; j++) s.lit(x, 13 + j, INK.paint, 0.66 - j * 0.12 - (x > 104 ? 0.2 : 0), 0);
        for (const y of [-11, 2]) for (let x = 3; x < 105; x++) s.lit(x, y, INK.white, 0.5, 0);
        s.windows.push([1, 13, 106, 4]);
        name(s, 108, 24, 9);
      }),
    motel: () =>
      front(232, 82, 26, 42, (s) => {
        slates(s, 0, -16, 232, 46, 18, TILE);
        wall(s, 4, 30, 224, 52, SAND);
        for (let i = 0; i < 5; i++) {
          const x = 58 + i * 34;
          panel(s, x, 46, 13, 34, ['#3f7fae', '#e2a83c', '#5c8a50', '#c9543c', '#7a6aa0'][i]);
          s.win(x + 16, 50, 14, 13, { frame: INK.white, bars: 0 });
          for (const k of [18, 26]) for (let j = 0; j < 10; j++) for (const q of [0, 1]) s.lit(x + k + q, 52 + j, INK.gold, 0.8 - q * 0.2, 0);
          s.crate(x + 15, 68, 17, 4, 4, INK.wood, { slats: 0 });
          s.posies(x + 16, 69, 15, i + 2, 4);
        }
        show(s, 9, 46, 40, 26, (a, y) => {
          s.crate(a + 4, y - 10, 24, 3, 7, INK.wood, { slats: 0 });
          box(s, a + 12, y - 19, 7, 9, '#e8c8a4');
          box(s, a + 11, y - 21, 9, 3, '#6b4030');
        });
        s.shadow(4, 32, 224, 9, 0.42);
        base(s, 4, 82, 224);
        for (let i = 0; i < 6; i++) s.post(52 + i * 34, 33, 82, INK.white);
        name(s, 116, 16, 2);
      }),
    rowing: () =>
      front(150, 78, 22, 42, (s) => {
        iron(s, 0, -16, 150, 50, GRN);
        s.wall(6, 36, 138, 42, INK.white, { kind: 'board', shade: 6, dust: 0 });
        for (const x of [14, 62]) {
          dark(s, x, 44, 42, 34);
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 36; i++)
              for (let k = 0; k < 5; k++)
                if (Math.abs(i - 17.5) < 18 - Math.abs(k - 1) * 2)
                  s.lit(x + 3 + i, 49 + j * 9 + k, ramp(['#c9543c', '#e2b85a', '#7fb0c8'][j]), 0.95 - k * 0.2, 0);
        }
        panel(s, 112, 48, 14, 28, '#3f5f8f');
        for (let i = 0; i < 4; i++) {
          s.bar(133 + i * 3, 44, 132 + i * 3, 77, 1, INK.gold);
          box(s, 132 + i * 3, 42, 2, 9, i % 2 ? '#c9543c' : '#e58364');
        }
        s.deck(4, 74, 142, 2, 2, INK.wood);
        name(s, 75, 22, 2);
      }),
    kiosk: () =>
      front(70, 62, 16, 26, (s) => {
        slates(s, 0, -12, 70, 38, 22, TILE);
        s.wall(6, 28, 58, 34, INK.blue, { kind: 'board', shade: 6, dust: 0 });
        show(s, 12, 34, 28, 14);
        s.crate(8, 46, 36, 4, 4, INK.white, { slats: 0 });
        s.shadow(9, 54, 34, 2, 0.4);
        panel(s, 46, 36, 13, 25, '#c9543c');
        for (let i = 0; i < 3; i++) round(s, 16 + i * 10, 57, 3, '#fff6e0');
        name(s, 35, 14, 0);
      }),
  };

  Object.assign(art, { tractorIm });
};
