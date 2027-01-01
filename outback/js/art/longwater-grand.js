// Outback: Longwater’s big buildings: the department store, the grocer, the cinema, the bank, the post office and its clock, the hotel, the hall, the library, the court, the school, the hospital and the cathedral.
P.parts.artCountry.longwaterGrand = (art) => {
  const {
      A,
      OUT,
      INK,
      tone,
      REDS,
      DEEP,
      STONE,
      SAND,
      ROSE,
      PALE,
      LIME,
      SLATE,
      COPPER,
      TILE,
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
      awning,
      lace,
      railing,
    } = art,
    { slates, top, column, pediment, steps, flag, dome, round, clock, name, board } = art;

  // somebody made of wood, in a window, in a good coat
  const dummy = (s, x, y, c, h) => {
      box(s, x + 1, y - 21, 4, 5, '#e8c8a4');
      box(s, x - 1, y - 23, 8, 2, h);
      box(s, x + 1, y - 25, 4, 2, h);
      block(s, x, y - 16, 6, 7, c);
      block(s, x - 1, y - 9, 8, 7, tone(c, 0.8));
      box(s, x + 2, y - 2, 2, 2, OUT);
    },
    // a row of little stone posts along the top of a front, with the rail on them
    balusters = (s, x, y, w) => {
      for (let i = 0; i + 4 < w; i += 7) for (let j = 0; j < 8; j++) for (let k = 0; k < 4; k++) s.lit(x + 2 + i + k, y + 3 + j, PALE, 0.94 - k * 0.24, 0);
      for (let i = 0; i < w; i++) for (let j = 0; j < 3; j++) s.lit(x + i, y + j, PALE, j < 2 ? 0.99 : 0.36, 0);
    };

  A.lwGrand = {
    // ---------- the department store: four floors of pale stone, and a dome on each corner ----------
    store: () =>
      front(300, 196, 28, 50, (s) => {
        const T0 = 40;
        top(s, 0, T0, 300, 58, STONE);
        // on the roof: a long glass lantern over the stairs, the lift’s hut, a tank
        s.roof(108, 16, 84, 18, { ink: INK.glass, hl: 8, hr: 8, trim: INK.white, rust: 0 });
        for (let x = 116; x < 186; x += 8) for (let j = 0; j < 16; j++) s.lit(x, -1 + j, INK.white, 0.8, 0);
        s.crate(58, -8, 28, 12, 14, STONE, { slats: 0 });
        s.drum(228, 16, 12, 14, INK.gal, { ry: 5, ribs: 5 });
        for (const x of [96, 150, 204]) flag(s, x, 12, 28, ['#c9543c', '#3f7fae', '#c9543c'][x % 3]);
        wall(s, 0, T0, 300, 156, STONE);
        for (const x of [22, 278]) {
          wall(s, x - 15, 24, 31, 24, STONE);
          for (const k of [-9, 3]) box(s, x + k, 32, 6, 8, '#42697a');
          dome(s, x, 4, 15, 18, COPPER);
          ledge(s, x - 17, 22, 35, 4);
        }
        ledge(s, 0, T0, 300, 6);
        for (let x = 4; x < 296; x += 7) block(s, x, T0 + 8, 4, 3, PALE);
        board(s, 74, T0 + 9, 152, 17, '#2f5f52');
        for (const [y, h, o] of [
          [T0 + 38, 14, 1],
          [T0 + 68, 18, 0],
        ])
          for (let i = 0; i < 11; i++) pane(s, 12 + i * 25.6 + (i ? 0.5 : 0), y, 13, h, o);
        ledge(s, 0, T0 + 58, 300, 2);
        for (let i = 0; i < 12; i++) pier(s, 2 + i * 26.3, T0 + 30, 6, 64);
        ledge(s, 0, T0 + 94, 300, 5);
        // the street windows, somebody’s whole job
        block(s, 4, 144, 292, 46, '#2f5f52', 0.5);
        for (const [x, w, k] of [
          [9, 52, 0],
          [66, 52, 1],
          [182, 52, 2],
          [239, 52, 3],
        ])
          show(s, x, 150, w, 36, (a, y) => {
            const H = [
              ['#c9543c', '#3a2f38'],
              ['#e2b85a', '#c9543c'],
              ['#7fa8d0', '#f2ead6'],
              ['#a583c2', '#4f7c6a'],
            ];
            for (let i = 0; i < 3; i++) dummy(s, a + 5 + i * 16, y, ...H[(k + i) % 4]);
            if (k % 2) round(s, a + 44, y - 6, 4, '#e8bf5a');
          });
        base(s, 0, 196, 300);
        for (const x of [2, 116, 177, 291]) pier(s, x, 144, 7, 52);
        block(s, 123, 148, 54, 48, INK.dark, 0.3);
        for (const x of [125, 151]) panel(s, x, 154, 24, 40, '#c98f44', 1);
        steps(s, 122, 193, 56, 1);
        awning(s, 7, 133, 109, 19, ['#2f6f5c', '#fff6e0']);
        awning(s, 184, 133, 109, 19, ['#2f6f5c', '#fff6e0']);
        // the porch over the doors: gold, and you see the top of it
        s.crate(114, 126, 72, 8, 11, INK.gold, { slats: 0 });
        for (let x = 117; x < 183; x += 5) box(s, x, 140, 2, 2, '#fffbe0');
        s.shadow(118, 145, 64, 6, 0.45);
        s.windows.push([122, 154, 56, 40]);
        name(s, 150, 53, 9);
      }),
    // ---------- the grocer: a great wide brick front, and pyramids of things ----------
    grocer: () =>
      front(244, 118, 32, 50, (s) => {
        s.roof(3, 34, 238, 58, { ink: INK.gal, hl: 26, hr: 26, rust: 0.015 });
        for (const x of [64, 168]) s.drum(x, -4, 6, 8, INK.gal, { ry: 3 });
        wall(s, 0, 26, 244, 92, REDS);
        quoins(s, 0, 30, 244, 86);
        // the big curved top, with its name in it
        const e = (i) => 26 - Math.round(Math.sqrt(Math.max(0, 1 - ((i - 81.5) / 82) ** 2)) * 25);
        s.wall(40, 0, 164, 32, REDS, { kind: 'brick', shade: 0, trim: 0, dust: 0, rake: (X) => e(X - 40) });
        for (let i = 0; i < 164; i++) {
          for (let j = 0; j < 4; j++) s.lit(40 + i, e(i) - 2 + j, PALE, j < 2 ? 0.99 : 0.55, 0);
          s.lit(40 + i, e(i) + 2, PALE, 0.02, 0);
          s.dim(40 + i, e(i) + 3, 0.34);
        }
        ledge(s, 0, 24, 40, 5);
        ledge(s, 204, 24, 40, 5);
        for (const x of [2, 31, 204, 233]) {
          s.crate(x, 11, 9, 3, 10, PALE, { slats: 0 });
          s.ball(x + 4, 9, 3, 3, PALE);
        }
        board(s, 54, 14, 136, 16, '#f0dfbc');
        ledge(s, 0, 40, 244, 4);
        for (let i = 0; i < 9; i++) pane(s, 14 + i * 25, 48, 16, 5, 0, PALE, 0);
        block(s, 5, 60, 234, 52, '#c9a24c', 0.5);
        for (const [x, w, k] of [
          [10, 62, 0],
          [76, 30, 1],
          [138, 30, 2],
          [172, 62, 3],
        ])
          show(s, x, 72, w, 36, (a, y, q) => {
            const C = ['#c9543c', '#e2b85a', '#5c8a50', '#3f7fae', '#e08a3c'];
            for (const m of w > 40 ? [q * 0.27, q * 0.74] : [q / 2])
              for (let j = 0; j < 5; j++)
                for (let i = 0; i < 5 - j; i++) {
                  const X = Math.round(a + m - (5 - j) * 2.5 + i * 5),
                    Y = y - 6 - j * 6;
                  if (k % 3) s.ball(X + 2, Y + 3, 2, 2, art.ramp(C[(j + k) % 5]));
                  else {
                    box(s, X, Y, 5, 6, OUT);
                    block(s, X, Y + 1, 4, 5, C[(j + k) % 5]);
                    box(s, X, Y + 3, 4, 1, '#fff6e0');
                  }
                }
          });
        base(s, 0, 118, 244);
        block(s, 108, 70, 28, 48, INK.dark, 0.2);
        panel(s, 110, 74, 24, 42, '#2f6f5c', 1);
        awning(s, 0, 56, 244, 19, ['#4f8a4a', '#fff6e0']);
        // boxes of fruit out the front, tipped so you can see in
        for (const [x, C] of [
          [14, '#e8862a'],
          [33, '#c9432c'],
          [52, '#8fb34a'],
          [174, '#e2c04a'],
          [193, '#8a4a7a'],
          [212, '#e8862a'],
        ]) {
          s.crate(x, 100, 18, 9, 9, INK.wood, { slats: 1 });
          for (let i = 0; i < 12; i++) s.ball(x + 2 + (i % 5) * 3.4, 102 + ((i / 5) | 0) * 3, 2, 2, art.ramp(C), 0.1);
        }
        name(s, 122, 18, 8);
      }),
    // ---------- the cinema: smooth and curved, with a lit-up sign and a big porch ----------
    cinema: () =>
      front(160, 154, 18, 46, (s) => {
        s.roof(5, 66, 150, 74, { ink: INK.gal, rust: 0.03 });
        const step = [
          [0, 62],
          [18, 46],
          [38, 32],
          [58, 20],
        ];
        for (const [x, y] of step) {
          // each step’s a rounded slab, and you see the top of it
          s.wall(x, y, 160 - x * 2, 154 - y, LIME, { kind: 'plain', shade: 0, trim: 0, dust: 0 });
          for (let X = x; X < 160 - x; X++) for (let j = 0; j < 5; j++) s.lit(X, y - 3 + j, LIME, j < 3 ? 0.99 : 0.5 - j * 0.06, 0);
          for (let j = y; j < 154; j++) {
            for (let k = 0; k < 4; k++) {
              s.lit(x + k, j, LIME, 0.98 - k * 0.07, 0);
              s.lit(159 - x - k, j, LIME, 0.2 + k * 0.1, 0);
            }
            for (let k = 1; k < 4; k++) if (x) s.dim(159 - x + k, j, 0.34 - k * 0.07);
          }
        }
        for (const [x, y] of step.slice(1)) {
          pier(s, x + 6, y + 8, 4, 98 - y, '#c9543c');
          pier(s, 150 - x, y + 8, 4, 98 - y, '#c9543c');
        }
        for (const y of [74, 80, 86])
          for (const x of [4, 141]) for (let i = 0; i < 14; i++) for (const j of [0, 1]) s.lit(x + i, y + j, COPPER, j ? 0.2 : 0.7, 0);
        // the tall sign, with bulbs all the way round. It stands right out from the front
        s.crate(68, -8, 24, 8, 98, INK.paint, { slats: 0 });
        for (let j = 0; j < 98; j++) for (let k = 0; k < 5; k++) s.dim(92 + k, 6 + j, 0.4 - k * 0.06);
        for (let y = 4; y < 98; y += 5) for (const x of [70, 88]) box(s, x, y, 2, 2, '#fff0a0');
        for (let x = 74; x < 88; x += 5) box(s, x, 3, 2, 2, '#fff0a0');
        // under the porch
        block(s, 5, 118, 150, 36, '#4a2f3c', 0.5);
        s.wash(6, 118, 148, 36, '#ffdc8c', 0.14);
        for (const x of [46, 69, 92]) panel(s, x, 125, 21, 27, '#b88048', 1);
        for (const [x, c, d] of [
          [12, '#3f7fae', '#f0cf6a'],
          [29, '#c9543c', '#fff6e0'],
          [118, '#5c8a50', '#f6b8c4'],
          [135, '#e2a83c', '#4a3c5c'],
        ]) {
          block(s, x, 126, 14, 22, INK.gold);
          block(s, x + 1, 127, 12, 19, c);
          box(s, x + 3, 130, 7, 6, d);
          box(s, x + 5, 135, 4, 6, tone(c, 0.7));
          box(s, x + 2, 142, 10, 2, '#fff6e0');
        }
        for (const x of [3, 152]) pier(s, x, 118, 5, 36);
        steps(s, 6, 151, 148, 1);
        // the porch: its top, then the edge with the name along it
        s.crate(3, 88, 154, 13, 19, LIME, { slats: 0 });
        for (let x = 4; x < 156; x++)
          for (const [y, v] of [
            [101, 0.7],
            [102, 0.5],
            [117, 0.6],
            [118, 0.3],
          ])
            s.lit(x, y, INK.paint, v, 0);
        for (let x = 7; x < 154; x += 5) {
          box(s, x, 101, 2, 1, '#fff0a0');
          box(s, x, 118, 2, 1, '#fff0a0');
        }
        s.shadow(5, 120, 150, 6, 0.4);
        s.windows.push([6, 121, 148, 31], [4, 101, 152, 18]);
        name(s, 80, 106, 8);
      }),
    // ---------- the bank: four columns, because it’s a bank ----------
    bank: () =>
      front(132, 122, 30, 44, (s) => {
        wall(s, 2, 32, 128, 84, STONE);
        pediment(s, 2, 4, 128, 28, STONE, { back: 28, ink: COPPER, rust: 0 });
        round(s, 66, 21, 6, '#e8bf5a');
        box(s, 65, 17, 2, 9, '#a8782c');
        block(s, 3, 37, 126, 12, STONE, 0.7);
        ledge(s, 0, 48, 132, 4);
        s.shadow(4, 53, 124, 9, 0.46);
        for (const x of [25, 97]) pane(s, x, 64, 11, 34, 1);
        block(s, 53, 60, 26, 54, PALE);
        panel(s, 57, 70, 18, 43, '#6b4a36', 1);
        box(s, 57, 63, 18, 5, '#6494a0');
        for (const x of [8, 41, 83, 116]) column(s, x, 53, 61);
        steps(s, 6, 113, 120, 3);
        s.windows.push([25, 64, 11, 34], [97, 64, 11, 34]);
        name(s, 66, 38, 8);
      }),
    // ---------- the post office, and the clock everybody looks at ----------
    post: () =>
      front(162, 224, 8, 44, (s) => {
        for (const x of [0, 98]) slates(s, x + (x ? 0 : 3), 64, 61, 50, 0, SLATE);
        for (const x of [12, 138]) s.chimney(x, 78, 11, 16);
        for (const x of [0, 98]) {
          wall(s, x, 122, 64, 102, REDS);
          quoins(s, x, 128, 64, 90);
          ledge(s, x, 122, 64, 5);
          balusters(s, x, 110, 64);
          for (const k of [13, 38]) {
            pane(s, x + k, 138, 12, 20, 1);
            pane(s, x + k, 184, 12, 24, 1);
          }
          ledge(s, x, 168, 64, 3);
        }
        // the tower
        for (let j = 60; j < 218; j++) for (let k = 0; k < 7; k++) s.dim(100 + k, j, 0.4 - k * 0.05);
        wall(s, 62, 40, 38, 184, REDS);
        quoins(s, 62, 43, 38, 110);
        slates(s, 58, 2, 46, 34, 19, COPPER);
        for (let j = 0; j < 9; j++) s.lit(81, -7 + j, INK.gold, 0.9, 0);
        ledge(s, 58, 37, 46, 4);
        clock(s, 81, 62, 12);
        ledge(s, 59, 82, 44, 4);
        for (const x of [68, 85]) {
          pane(s, x, 94, 9, 20, 1, PALE, 0);
          for (let y = 95; y < 113; y += 3) box(s, x + 1, y, 8, 2, '#c9b088');
        }
        ledge(s, 60, 120, 42, 4);
        base(s, 0, 224, 162);
        block(s, 60, 166, 42, 58, PALE, 0.7);
        ledge(s, 57, 164, 48, 5);
        round(s, 81, 188, 12, '#8fbcc0');
        panel(s, 69, 190, 23, 32, '#7a3a34', 1);
        s.windows.push([69, 50, 24, 24]);
        name(s, 81, 169, 1);
      }),
    // ---------- the hotel: two floors of iron lace, all the way along ----------
    hotel: () =>
      front(250, 142, 28, 50, (s) => {
        slates(s, 3, -10, 244, 58, 24);
        for (const x of [92, 150, 208]) {
          s.chimney(x, 2, 13, 20, ROSE);
          for (const k of [3, 8]) box(s, x + k, -24, 2, 4, '#95533f');
        }
        wall(s, 2, 44, 246, 98, ROSE);
        // the turret on its corner
        for (let j = 20; j < 48; j++) for (let k = 0; k < 6; k++) s.dim(46 + k, j, 0.4 - k * 0.05);
        wall(s, 6, 14, 40, 40, ROSE);
        for (const x of [12, 29]) pane(s, x, 24, 11, 15, 1);
        slates(s, 3, -20, 46, 32, 21, COPPER);
        for (let j = 0; j < 7; j++) s.lit(25, -27 + j, INK.gold, 0.9, 0);
        ledge(s, 3, 13, 46, 3);
        for (let i = 0; i < 9; i++) {
          const x = Math.round(12 + i * 26.5);
          pane(s, x, 63, 12, 23, 0);
          if (i !== 4) pane(s, x, 110, 12, 20, 0);
        }
        panel(s, 113, 106, 24, 34, '#2f5f52', 1);
        base(s, 2, 142, 246);
        steps(s, 110, 139, 30, 1);
        // the lace, up and down: the roof of it, the floor of it, and the street
        s.shadow(3, 58, 244, 9, 0.42);
        s.lean(0, 46, 250, 10, { ink: COPPER, flare: 3, rust: 0 });
        lace(s, 2, 58, 246, 33, 27);
        railing(s, 3, 81, 244);
        s.shadow(3, 99, 244, 9, 0.44);
        for (let x = 0; x < 250; x++) for (let j = 0; j < 9; j++) s.lit(x, 90 + j, j < 3 ? INK.wood : PALE, j < 3 ? 0.9 : 0.72 - (j - 3) * 0.08, 0);
        lace(s, 2, 99, 246, 43, 27);
        board(s, 72, 88, 106, 13, '#2f5f52');
        name(s, 125, 91, 9);
      }),
    // ---------- the town hall ----------
    hall: () =>
      front(196, 146, 24, 48, (s) => {
        slates(s, 3, -8, 190, 52, 22);
        wall(s, 74, 6, 48, 26, STONE);
        for (const x of [80, 94, 108]) pane(s, x, 14, 8, 12, 1);
        ledge(s, 71, 4, 54, 4);
        dome(s, 98, -14, 22, 20, COPPER);
        wall(s, 0, 46, 196, 96, SAND);
        quoins(s, 0, 54, 196, 84);
        balusters(s, 0, 37, 196);
        ledge(s, 0, 48, 196, 5);
        for (const x of [14, 36, 148, 170]) {
          pane(s, x, 66, 12, 20, 1);
          pane(s, x, 108, 12, 21, 0);
        }
        ledge(s, 0, 95, 196, 3);
        base(s, 0, 146, 196);
        wall(s, 60, 66, 76, 76, STONE);
        for (const x of [73, 114]) pane(s, x, 94, 9, 32, 1);
        panel(s, 88, 98, 20, 40, '#7a3a34', 1);
        s.shadow(60, 80, 76, 8, 0.44);
        for (const x of [62, 82, 106, 126]) column(s, x, 80, 58);
        block(s, 60, 68, 76, 12, STONE, 0.7);
        pediment(s, 57, 46, 82, 20, STONE, { back: 14, ink: SLATE });
        steps(s, 58, 137, 80, 3);
        flag(s, 98, -24 + 1, 6, '#3f7fae');
        name(s, 98, 71, 8);
      }),
    library: () =>
      front(148, 104, 24, 44, (s) => {
        slates(s, 0, -18, 148, 52, 22);
        for (const x of [18, 120]) s.chimney(x, 0, 11, 15);
        wall(s, 3, 34, 142, 70, REDS);
        quoins(s, 3, 38, 142, 60);
        ledge(s, 0, 33, 148, 4);
        for (const x of [14, 34, 101, 121]) pane(s, x, 58, 13, 30, 1);
        base(s, 3, 104, 142);
        for (let j = 24; j < 98; j++) for (let k = 0; k < 4; k++) s.dim(94 + k, j, 0.36 - k * 0.07);
        wall(s, 54, 22, 40, 82, STONE);
        pediment(s, 50, 2, 48, 19, STONE, { back: 18 });
        round(s, 74, 62, 11, '#8fbcc0');
        panel(s, 64, 66, 20, 36, '#2f5575', 1);
        steps(s, 60, 101, 28, 1);
        // an open book
        block(s, 67, 26, 7, 9, '#c9543c');
        block(s, 75, 26, 7, 9, '#c9543c', 0.5);
        box(s, 74, 26, 1, 9, '#fff6e0');
        for (const x of [68, 77]) box(s, x, 29, 4, 1, '#fff6e0');
        name(s, 74, 40, 8);
      }),
    court: () =>
      front(172, 110, 24, 46, (s) => {
        slates(s, 0, -18, 172, 54, 26);
        s.chimney(30, 2, 12, 16, SAND);
        s.chimney(130, 2, 12, 16, SAND);
        wall(s, 3, 36, 166, 74, SAND);
        quoins(s, 3, 40, 166, 64);
        ledge(s, 0, 35, 172, 4);
        for (const x of [14, 34, 126, 146]) pane(s, x, 60, 12, 25, 1);
        base(s, 3, 110, 166);
        block(s, 54, 44, 64, 62, '#8a6a56', 0.5);
        panel(s, 76, 63, 20, 41, '#4a3c34', 1);
        s.shadow(54, 58, 64, 8, 0.46);
        for (const x of [56, 70, 95, 109]) column(s, x, 58, 47, 7);
        block(s, 53, 45, 66, 13, STONE, 0.7);
        pediment(s, 49, 20, 74, 24, STONE, { back: 20 });
        steps(s, 52, 104, 68, 2);
        name(s, 86, 48, 8);
      }),
    // ---------- the high school: three gables, and a bell ----------
    school: () =>
      front(264, 122, 32, 48, (s) => {
        slates(s, 0, -16, 264, 58, 18, TILE);
        // the bell, in a little house of its own on the ridge
        for (const x of [123, 137]) s.post(x, -16, 6, INK.white);
        s.ball(131, -7, 4, 5, INK.gold);
        slates(s, 118, -30, 27, 14, 12, COPPER);
        wall(s, 3, 43, 258, 79, REDS);
        ledge(s, 0, 41, 264, 4);
        for (let i = 0; i < 12; i++) {
          const x = 14 + i * 20.6;
          if (x > 62 && x < 96) pane(s, x + 2, 62, 11, 36, 0);
          if (x > 162 && x < 198) pane(s, x + 3, 62, 11, 36, 0);
        }
        base(s, 3, 122, 258);
        for (const x of [1, 102, 203]) {
          for (let j = 50; j < 115; j++) for (let k = 0; k < 4; k++) s.dim(x + 60 + k, j, 0.36 - k * 0.07);
          wall(s, x, 48, 60, 74, REDS);
          quoins(s, x, 54, 60, 61);
          pediment(s, x - (x > 1 ? 1 : 1), 18, 62, 32, REDS, { back: 26, ink: TILE });
          round(s, x + 30, 38, 5, '#8fbcc0');
          base(s, x, 122, 60);
        }
        for (const x of [1, 203]) for (const k of [9, 25, 41]) pane(s, x + k, 68, 10, 30, 1);
        block(s, 116, 72, 34, 50, PALE, 0.7);
        panel(s, 121, 80, 24, 40, '#3f5f8f', 1);
        box(s, 121, 74, 24, 4, '#6494a0');
        name(s, 132, 56, 2);
      }),
    // ---------- the hospital: verandahs for getting better on ----------
    hospital: () =>
      front(272, 124, 26, 48, (s) => {
        slates(s, 0, -20, 272, 56, 22, TILE);
        for (const x of [58, 200]) s.chimney(x, 0, 13, 18);
        s.wall(2, 35, 268, 89, LIME, { kind: 'board', shade: 0, trim: 0 });
        for (let i = 0; i < 10; i++) {
          const x = Math.round(12 + i * 25.8);
          if (Math.abs(x - 130) < 24) continue;
          pane(s, x, 50, 12, 20, 0, INK.white);
          pane(s, x, 94, 12, 20, 0, INK.white);
        }
        base(s, 2, 124, 268);
        for (const y of [34, 78]) {
          s.shadow(2, y + 11, 268, 8, 0.42);
          if (y > 40) for (let x = 0; x < 272; x++) for (let j = 0; j < 3; j++) s.lit(x, 77 + j, INK.wood, 0.9 - j * 0.2, 0);
          s.lean(0, y, 272, 8, { ink: INK.red, flare: 3 });
        }
        lace(s, 2, 44, 268, 34, 30, '#cfe4d6');
        railing(s, 3, 69, 266, '#cfe4d6');
        lace(s, 2, 88, 268, 36, 30, '#cfe4d6');
        for (let j = 30; j < 117; j++) for (let k = 0; k < 6; k++) s.dim(166 + k, j, 0.4 - k * 0.05);
        wall(s, 106, 22, 60, 102, REDS);
        quoins(s, 106, 28, 60, 90);
        pediment(s, 101, 4, 70, 20, REDS, { back: 24, ink: TILE });
        round(s, 136, 15, 6, '#fffaf0', '#cfc4b6');
        box(s, 135, 11, 3, 9, '#c9432c');
        box(s, 132, 14, 9, 3, '#c9432c');
        for (const x of [115, 145]) pane(s, x, 52, 12, 20, 1);
        base(s, 106, 124, 60);
        block(s, 118, 84, 36, 40, PALE, 0.7);
        panel(s, 123, 90, 26, 32, '#4f8a8a', 1);
        s.crate(114, 76, 44, 6, 5, PALE, { slats: 0 });
        s.shadow(118, 87, 36, 4, 0.4);
        name(s, 136, 34, 0);
      }),
    // ---------- the cathedral: you can see it from twenty kilometres off ----------
    cathedral: () =>
      front(270, 300, 14, 60, (s) => {
        // the middle, coming to a point, and the long roof running back from it
        pediment(s, 66, 98, 138, 58, DEEP, { back: 64 });
        for (let j = 0; j < 13; j++) for (const k of [0, 1]) s.lit(134 + k, 20 + j, INK.gold, k ? 0.3 : 0.95, 0);
        for (let i = -4; i < 6; i++) s.lit(134 + i, 24, INK.gold, 0.9, 0);
        wall(s, 70, 154, 130, 146, DEEP);
        // the two towers, and their spires
        for (const x of [8, 200]) {
          if (x < 100) for (let j = 130; j < 293; j++) for (let k = 0; k < 9; k++) s.dim(x + 62 + k, j, 0.42 - k * 0.04);
          wall(s, x, 104, 62, 196, DEEP);
          for (let j = 0; j < 96; j++) {
            const q = Math.round((j / 96) * 28);
            for (let i = -q; i <= q; i++) {
              const u = i / (q || 1);
              s.lit(
                x + 31 + i,
                8 + j,
                SLATE,
                (u < -0.42 ? 0.88 : u < 0.36 ? 0.6 : 0.24) + (j % 6 === 5 ? -0.16 : 0) + (Math.abs(u + 0.42) < 0.05 || Math.abs(u - 0.36) < 0.04 ? 0.16 : 0),
                0.3,
              );
            }
          }
          for (let j = 0; j < 16; j++) for (const k of [0, 1]) s.lit(x + 30 + k, -8 + j, INK.gold, k ? 0.3 : 0.95, 0);
          for (let i = -4; i < 6; i++) s.lit(x + 30 + i, -3, INK.gold, 0.9, 0);
          for (const k of [4, 58]) {
            block(s, x + k - 3, 92, 7, 12, PALE);
            for (let j = 0; j < 16; j++) for (let i = -Math.round(j * 0.22); i <= j * 0.22; i++) s.lit(x + k + i, 77 + j, PALE, 0.8 - i * 0.14, 0);
          }
          for (const k of [-1, 53]) {
            pier(s, x + k, 104, 10, 196, STONE);
            for (const q of [160, 224]) ledge(s, x + k - 2, q, 14, 4);
          }
          ledge(s, x - 3, 102, 68, 5);
          for (const k of [17, 35]) {
            pane(s, x + k, 126, 10, 30, 2, PALE, 0);
            for (let j = 0; j < 9; j++) box(s, x + k + 1, 129 + j * 3, 9, 1, '#8a4033');
          }
          ledge(s, x + 9, 170, 44, 4);
          pane(s, x + 24, 192, 14, 42, 2);
          ledge(s, x + 9, 248, 44, 4);
          base(s, x, 300, 62);
          panel(s, x + 21, 270, 20, 28, '#6b4634', 1);
        }
        // the round window
        round(s, 135, 174, 30, PALE);
        round(s, 135, 174, 26, '#3a4460');
        for (let i = 0; i < 12; i++)
          for (let r = 5; r < 25; r++) {
            const a = (i / 12) * 6.283,
              c = ['#c9543c', '#e2b85a', '#3f7fae', '#5c9a5a', '#a583c2', '#e08a6a'][(i + (r > 14 ? 2 : 0)) % 6],
              w = r > 14 ? 2 : 1;
            for (let k = -w; k <= w; k++)
              box(
                s,
                Math.round(135 + Math.cos(a) * r - Math.sin(a) * k),
                Math.round(174 + Math.sin(a) * r + Math.cos(a) * k),
                1,
                1,
                k === -w ? tone(c, 1.35) : c,
              );
          }
        round(s, 135, 174, 5, '#f0cf6a');
        for (let a = 3.3; a < 5.6; a += 0.03) for (const r of [23, 24, 25]) s.dim(Math.round(135 + Math.cos(a) * r), Math.round(174 + Math.sin(a) * r), 0.3);
        ledge(s, 70, 208, 130, 4);
        for (let i = 0; i < 7; i++) {
          const x = Math.round(78 + i * 17.3);
          pane(s, x, 219, 9, 18, 2, PALE, 0);
          s.box(x + 1, 218, 8, 19, '#4a3c48');
          for (let j = 0; j < 14; j++) for (let k = 0; k < 4; k++) s.lit(x + 3 + k, 223 + j, STONE, 0.9 - k * 0.2, 0);
          s.ball(x + 4, 220, 2, 2, PALE);
        }
        ledge(s, 70, 242, 130, 4);
        base(s, 70, 300, 130);
        // the great door, set in four steps deep
        for (let k = 0; k < 4; k++) {
          const w = 62 - k * 9,
            c = [PALE, STONE, PALE, INK.wood][k],
            H = 26 - k * 3;
          for (let i = 0; i < w; i++) {
            const u = Math.abs(i - (w - 1) / 2) / (w / 2),
              r = Math.sqrt(1 - u * u) * H;
            for (let j = Math.round(276 + k - r); j < 298; j++)
              s.lit(135 - w / 2 + i, j, c, (i < w / 2 ? 0.3 : 0.72) - k * 0.06 + (j < 280 - r + k + 1 ? 0.2 : 0), 0.1);
          }
        }
        panel(s, 119, 274, 32, 24, '#8a5640', 1);
        steps(s, 93, 294, 84, 2);
        s.windows.push([111, 150, 48, 48], [32, 192, 14, 42], [224, 192, 14, 42]);
        name(s, 135, -199, 8);
      }),
  };
};
