// Outback: the church, Lou’s, Val’s, the water tank and the white heaps, to the rule in solid.js.
P.parts.artPlaces.churchGemsPetrol = (art) => {
  const { A } = art;
  const { solid, INK, town } = A,
    { hash } = P;

  // a window with a pointed top and coloured glass
  const COL = ['#e2b85a', '#c9543c', '#7fa35c', '#8f7ab8', '#6c9dbb'],
    lancet = (s, x, y, w, h, n) => {
      for (let j = 0; j < h; j++) {
        const a = j < 4 ? [(w * 0.36) | 0, (w * 0.2) | 0, 1, 1][j] : 0;
        for (let i = a; i < w - a; i++) {
          const e = i === a || i === w - 1 - a || j === 0 || j === h - 1;
          if (e) s.lit(x + i, y + j, INK.stone, i <= a || j < 3 ? 0.95 : 0.6, 0);
          else if (i === a + 1 || j === 1) s.dot(x + i, y + j, '#5a3a38');
          else s.dot(x + i, y + j, i === w >> 1 || j % 6 === 0 ? '#3f2824' : COL[(hash((i > w >> 1 ? 1 : 0) + n, (j / 6) | 0) * 5) | 0]);
        }
      }
      for (let i = -1; i <= w; i++) {
        s.lit(x + i, y + h, INK.stone, 0.98, 0);
        s.lit(x + i, y + h + 1, INK.stone, 0.2, 0);
      }
      s.windows.push([x, y, w, h]);
    };

  // a small stone church, its roof running back from the street, and the bell in a little house on the front of the ridge
  town.church = solid(
    96,
    134,
    (s) => {
      s.deep = 46;
      s.gable(2, 82, 92, 40, 30, {
        rust: 0.02,
        lip: 4,
        trim: INK.stone,
        wall: (rake) => s.wall(8, 40, 80, 46, INK.stone, { kind: 'stone', rake, shade: 0, dust: 0 }),
      });
      s.wall(8, 84, 80, 42, INK.stone, { kind: 'stone', shade: 0 });
      s.footing(8, 126, 80, 'stone');
      // buttresses at the corners, sloping back at the top
      for (const x of [5, 81]) {
        s.wall(x, 92, 10, 38, INK.stone, { kind: 'stone', shade: 0, dust: 4 });
        for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) s.lit(x + i, 89 + j, INK.stone, 0.96 - j * 0.06 - (i > 7 ? 0.3 : 0), 0);
        for (let j = 96; j < 128; j++) for (let k = 0; k < 3; k++) if (x < 40) s.dim(x + 10 + k, j, 0.28);
      }
      // the bell’s house
      s.wall(38, 24, 20, 24, INK.stone, { kind: 'stone', shade: 0, dust: 0 });
      s.box(42, 28, 12, 14, '#281a20');
      s.box(41, 30, 1, 12, '#a08160');
      s.box(46, 31, 4, 3, '#fadd85');
      s.box(45, 34, 6, 4, '#ecc058');
      s.box(44, 38, 8, 2, '#d09a3c');
      s.box(47, 40, 2, 2, '#7a5220');
      s.gable(35, 25, 26, 10, 7, { trim: INK.stone });
      s.box(47, -1, 2, 11, '#fff6dc');
      s.box(44, 2, 8, 2, '#fff6dc');
      s.box(49, 0, 1, 10, '#b08f6c');
      lancet(s, 41, 58, 14, 21, 3);
      lancet(s, 18, 94, 11, 24, 1);
      lancet(s, 67, 94, 11, 24, 7);
      // the doors, in a porch of their own
      s.wall(34, 92, 28, 38, INK.stone, { kind: 'stone', shade: 0, dust: 0 });
      s.door(38, 128, 20, INK.wood, { h: 30, two: 1, frame: INK.stone });
      s.shadow(35, 95, 26, 5, 0.4);
      s.gable(31, 95, 34, 12, 11, { trim: INK.stone, rust: 0 });
      for (let j = 98; j < 130; j++) for (let k = 0; k < 4; k++) s.dim(62 + k, j, 0.3);
    },
    8,
  );

  // Lou’s: half of it’s dug into the hill. The hill’s the roof
  town.gems = solid(
    100,
    96,
    (s) => {
      s.deep = 40;
      for (let y = 4; y < 56; y++)
        for (let x = 1; x < 99; x++) {
          const u = (x - 50) / 48,
            t = 50 - 46 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) + (hash(x >> 1, 3) - 0.5) * 2;
          if (y < t || Math.abs(u) > 1) continue;
          const q = (y - t) / 46;
          s.lit(x, y, INK.stone, 0.84 - u * 0.2 - q * 0.26 + (hash((x / 3) | 0, (y / 2) | 0) - 0.5) * 0.16 - (hash(x, y * 3) > 0.97 ? 0.3 : 0), 0.6);
        }
      for (const [x, y] of [
        [16, 34],
        [30, 16],
        [58, 12],
        [82, 34],
        [44, 24],
      ])
        s.tuft(x, y, 6);
      s.drum(74, 24, 4, 12, INK.gal, { inside: INK.dark, ry: 2 });
      for (let k = 0; k < 8; k++) for (let i = 0; i < 5; i++) s.dim(79 + k, 16 + k + i, 0.3);
      // the front of it: stone, with a log across the top
      s.wall(8, 50, 84, 39, INK.stone, { kind: 'stone', shade: 9 });
      s.footing(8, 89, 84, 'stone');
      for (let x = 3; x < 97; x++) {
        for (let j = 0; j < 7; j++) s.lit(x, 45 + j, INK.wood, 0.9 - j * 0.11 - (x > 92 ? 0.2 : 0) + (hash((x / 7) | 0, j) - 0.5) * 0.14, 0.2);
        s.dot(x, 52, '#3f2824');
      }
      for (let x = 12; x < 92; x += 15) s.drum(x, 53, 3, 3, INK.wood, { ry: 2 });
      s.sign = [50, 31, 0];
      s.door(19, 89, 16, INK.plum, { h: 27, pane: 1, frame: INK.wood });
      s.win(46, 63, 38, 18, { bars: 2, frame: INK.wood });
      for (let i = 0; i < 6; i++) {
        s.box(50 + i * 6, 76, 4, 3, ['#6cd0c0', '#8f7ab8', '#e2785a', '#7fc06c', '#6cabd0', '#f0cf6a'][i]);
        s.box(50 + i * 6, 76, 2, 1, '#ffffff');
      }
      s.box(46, 79, 37, 1, '#a87853');
    },
    9,
  );

  // Val’s
  town.petrol = solid(
    112,
    104,
    (s) => {
      s.deep = 40;
      s.roof(3, 52, 106, 40, { ink: INK.gal, hl: 18, hr: 18, rust: 0.05, trim: INK.white });
      s.wall(6, 54, 100, 44, INK.white, { shade: 7 });
      s.footing(6, 98, 100, 'stone');
      for (let y = 86; y < 98; y++) for (let x = 6; x < 106; x++) s.lit(x, y, INK.green, (y === 86 ? 0.95 : 0.6) - (x > 98 ? 0.2 : 0), 0.1);
      s.parapet(12, 30, 88, 21, INK.paint, { kind: 'board', step: 10 });
      for (let x = 12; x < 100; x++) for (let j = 0; j < 3; j++) s.lit(x, 46 + j, INK.white, j ? 0.7 : 0.95, 0);
      s.sign = [56, 33, 0];
      s.door(23, 98, 15, INK.paint, { h: 28, pane: 1, frame: INK.white });
      s.win(48, 66, 44, 20, { bars: 2, frame: INK.paint });
      for (let i = 0; i < 6; i++)
        s.box(52 + i * 6 + (i > 1 ? 1 : 0) + (i > 3 ? 1 : 0), 78, 4, 7, ['#e2b85a', '#c9543c', '#6cabd0', '#7fa35c', '#e2b85a', '#c9543c'][i]);
      s.shadow(47, 66, 47, 4, 0.36);
      s.lean(45, 57, 50, 8, { flare: 3, stripe: [INK.paint, INK.white, 5] });
      // the ice box
      s.crate(94, 76, 13, 5, 22, INK.white, { slats: 0 });
      s.box(96, 84, 9, 7, '#5b9fd0');
      s.box(96, 84, 9, 1, '#a9d8f0');
      s.box(98, 87, 5, 1, '#ffffff');
    },
    10,
  );

  // the town’s water: a round tank on legs. You can see into the top of the stand
  town.tank = solid(
    46,
    92,
    (s) => {
      for (const x of [9, 33]) s.post(x, 44, 84, INK.wood);
      for (const x of [4, 38]) s.post(x, 46, 91, INK.wood);
      for (let i = 0; i < 30; i++) {
        for (const q of [0, 1]) {
          s.lit(7 + i, 52 + i + q, INK.wood, q ? 0.24 : 0.7, 0);
          s.lit(38 - i, 52 + i + q, INK.wood, q ? 0.14 : 0.5, 0);
        }
      }
      s.deck(2, 40, 42, 6, 4);
      s.drum(23, 47, 17, 31, INK.gal, { ry: 6, ribs: 4 });
      for (const [x, y] of [
        [14, 34],
        [28, 28],
        [31, 40],
      ])
        for (let j = 0; j < 6; j++) s.box(x + (j & 1), y + j, 2, 1, j & 1 ? '#a8623f' : '#8a4a30');
      s.box(20, 14, 8, 3, '#777a80');
      s.box(20, 14, 8, 1, '#ecebe0');
    },
    11,
  );

  const PALE = A.shades('#a8845e', '#c9a478', '#e0c49a', '#f0dcb8', '#fbeed4', '#fffaf0');
  town.heap = solid(50, 26, (s) => s.heap(25, 26, 24, 23, PALE, 0.16), 12);
};
