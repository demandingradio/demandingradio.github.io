// Outback: Mullock’s main street, to the rule in solid.js: the store, Doug’s, the pub, the hall, the school, the clinic, Stav’s. Each picture is four dots wider than its lot on both sides, for the eaves.
P.parts.artPlaces.mullockShops = (art) => {
  const { A } = art;
  const { solid, INK, town } = A;
  // (for the files after this one)
  const { pic, box, OUT } = A;
  Object.assign(art, { pic, box, OUT, town });

  // the store: a verandah the whole way along, a front with the name on it, and the roof going up behind
  town.store = solid(
    112,
    110,
    (s) => {
      s.deep = 40;
      s.roof(3, 50, 106, 42, { hl: 20, hr: 20 });
      s.chimney(82, 24, 10, 15);
      s.wall(6, 52, 100, 42, INK.cream, { shade: 4 });
      s.parapet(16, 26, 80, 22, INK.cream, { step: 9 });
      s.sign = [56, 31, 0];
      s.deck(2, 93, 108, 10, 5);
      s.win(14, 71, 27, 17, { bars: 2, frame: INK.green, blind: 3 });
      s.win(71, 71, 27, 17, { bars: 2, frame: INK.green, blind: 3 });
      s.door(48, 94, 16, INK.green, { h: 25, pane: 1, step: 0 });
      s.shadow(6, 62, 100, 8, 0.4);
      s.lean(0, 48, 112, 14, { flare: 4 });
      // what’s for sale out the front
      s.crate(12, 90, 11, 4, 6, INK.wood);
      s.posies(13, 91, 9, 2, 3);
      s.drum(33, 101, 5, 9, INK.wood, { hoops: [2, 7], inside: INK.gold });
      s.crate(82, 91, 13, 4, 6, INK.wood, { band: INK.paint });
      for (const x of [3, 38, 71, 106]) s.post(x, 65, 105, INK.cream, 3);
      s.steps(47, 103, 18, 2);
    },
    1,
  );

  // Doug’s: one big window with a canvas blind over it, and a tank round the side
  town.agent = solid(
    86,
    104,
    (s) => {
      s.deep = 40;
      s.roof(3, 52, 80, 40, { ink: INK.gal, hl: 16, hr: 16, rust: 0.09 });
      s.wall(6, 54, 74, 44, INK.blue, { shade: 7 });
      s.footing(6, 98, 74, 'stump');
      s.parapet(12, 30, 60, 22, INK.blue);
      s.sign = [42, 34, 0];
      s.door(16, 98, 15, INK.wood, { h: 28, pane: 1, frame: INK.white });
      s.win(40, 72, 30, 18, { bars: 2, frame: INK.white });
      s.shadow(39, 72, 34, 6, 0.4);
      s.lean(37, 60, 36, 9, { flare: 3, stripe: [INK.white, INK.navy, 6] });
      s.lean(12, 62, 23, 6, { ink: INK.gal, flare: 2, rust: 0.08, trim: INK.white });
      s.shadow(15, 71, 17, 4, 0.4);
      s.crate(56, 95, 12, 4, 5, INK.wood);
    },
    2,
  );

  // the pub: two floors, a balcony all the way along with a railing, two chimneys, and shade under everything
  town.pub = solid(
    178,
    150,
    (s) => {
      s.deep = 44;
      s.roof(2, 50, 174, 46, { hl: 34, hr: 34 });
      s.chimney(42, 20, 11, 17);
      s.chimney(124, 20, 11, 17);
      // upstairs
      s.wall(9, 52, 160, 40, INK.brick, { kind: 'brick', shade: 7, dust: 0 });
      for (const x of [20, 50, 114, 144]) s.win(x, 62, 16, 20, { across: 1, blind: 4 });
      s.door(82, 90, 15, INK.wood, { h: 28, pane: 1, step: 0 });
      s.deck(4, 84, 170, 8, 4);
      // downstairs
      s.wall(9, 96, 160, 42, INK.brick, { kind: 'brick', shade: 11, dust: 0 });
      s.win(18, 112, 24, 19, { bars: 2 });
      s.win(50, 112, 20, 19, { bars: 1 });
      s.win(110, 112, 20, 19, { bars: 1 });
      s.win(138, 112, 24, 19, { bars: 2 });
      s.door(79, 138, 22, INK.green, { h: 30, pane: 1, two: 1, step: 0 });
      s.deck(4, 137, 170, 7, 4);
      // the front of the balcony, and the iron under it
      for (let x = 5; x < 173; x++) s.lit(x, 96, INK.cream, 0.7, 0);
      for (const [a, b] of [
        [5, 37],
        [38, 70],
        [71, 107],
        [108, 140],
        [141, 173],
      ]) {
        s.shadow(a, 82, b - a, 2, 0.2);
        s.rail(a, 83, b - a + 1, 10);
        for (let x = a; x < b; x++) {
          const u = Math.abs((x - (a + b) / 2) / ((b - a) / 2)),
            n = 1 + Math.round(u ** 3 * 7);
          for (let j = 0; j < n; j++) if ((x + j) & 1 || j === n - 1) s.lit(x, 97 + j, INK.cream, 0.8 - j * 0.05, 0);
        }
      }
      for (const x of [4, 37, 70, 106, 139, 171]) {
        s.post(x, 53, 94, INK.cream, 3);
        s.post(x, 97, 147, INK.cream);
      }
      // a point in the middle of the roof with the name on a board below it
      s.gable(66, 45, 46, 15, 14, { wall: (rake) => s.wall(68, 28, 42, 20, INK.cream, { rake, shade: 0, dust: 0 }) });
      s.box(86, 37, 6, 5, '#3f2824');
      s.box(87, 38, 4, 4, '#6494a0');
      s.sign = [89, 45, 0];
      s.steps(77, 144, 26, 2);
      s.drum(160, 143, 5, 9, INK.wood, { hoops: [2, 7] });
      s.drum(150, 145, 5, 9, INK.wood, { hoops: [2, 7] });
    },
    3,
  );

  // the hall: its gable faces the street, with a little porch over the doors
  town.hall = solid(
    124,
    118,
    (s) => {
      s.deep = 40;
      s.gable(2, 60, 120, 27, 32, { ink: INK.gal, rust: 0.08, wall: (rake) => s.wall(6, 30, 112, 32, INK.cream, { rake, shade: 0, dust: 0 }) });
      s.wall(6, 62, 112, 50, INK.cream, { shade: 0 });
      s.footing(6, 112, 112, 'stump');
      s.box(6, 63, 112, 1, '#d0b48c');
      s.box(6, 64, 112, 1, '#b08f6c');
      s.sign = [62, 50, 0];
      s.win(16, 77, 18, 22, { frame: INK.green, across: 1 });
      s.win(90, 77, 18, 22, { frame: INK.green, across: 1 });
      s.door(50, 112, 24, INK.paint, { h: 31, two: 1, frame: INK.white });
      s.shadow(46, 80, 34, 9, 0.42);
      s.gable(42, 80, 40, 11, 10, { ink: INK.red, wall: (rake) => s.wall(45, 66, 34, 14, INK.cream, { rake, shade: 0, dust: 0 }) });
      for (let x = 43; x < 81; x++) {
        s.lit(x, 80, INK.cream, 0.7, 0);
        s.lit(x, 81, INK.cream, 0.1, 0);
      }
      for (const x of [44, 77]) s.post(x, 81, 115, INK.cream);
    },
    4,
  );

  // the school: a wing coming forward with the windows in it, a bell, and a tank at the end
  town.school = solid(
    94,
    106,
    (s) => {
      s.deep = 40;
      s.roof(3, 54, 88, 40, { hl: 18, hr: 16 });
      s.wall(6, 56, 82, 44, INK.pink, { shade: 7 });
      s.footing(6, 100, 82, 'stump');
      s.door(18, 100, 15, INK.navy, { h: 28, pane: 1, frame: INK.white });
      s.lean(8, 60, 34, 9, { flare: 3 });
      s.shadow(9, 73, 32, 5, 0.42);
      for (const x of [9, 38]) s.post(x, 72, 103, INK.white);
      // the wing
      s.gable(42, 62, 50, 18, 26, { wall: (rake) => s.wall(45, 40, 44, 24, INK.pink, { rake, shade: 0, dust: 0 }) });
      s.wall(45, 64, 44, 37, INK.pink, { shade: 0 });
      s.footing(45, 100, 44, 'stump');
      for (let j = 66; j < 100; j++) for (let k = 1; k < 4; k++) if (k < 3 || j & 1) s.dim(45 - k, j, 0.2);
      s.win(50, 73, 16, 17, { frame: INK.white, across: 1 });
      s.win(69, 73, 16, 17, { frame: INK.white, across: 1 });
      s.sign = [67, 50, 0];
      // the bell
      s.post(24, 6, 18, INK.white);
      s.post(33, 6, 18, INK.white);
      s.gable(20, 7, 21, 6, 3, { ink: INK.red });
      s.box(28, 9, 4, 4, '#e2b85a');
      s.box(27, 12, 6, 2, '#c08a3c');
      s.box(29, 14, 2, 1, '#7a5220');
    },
    5,
  );

  // the clinic: white, with a gable over the door and a red cross on it
  town.clinic = solid(
    74,
    104,
    (s) => {
      s.deep = 40;
      s.roof(3, 52, 68, 40, { ink: INK.gal, hl: 16, hr: 16, rust: 0.05, trim: INK.white });
      s.wall(6, 54, 62, 44, INK.white, { shade: 7 });
      s.footing(6, 98, 62, 'stone');
      s.win(40, 70, 21, 17, { frame: INK.navy, bars: 1, box: 4 });
      s.wall(10, 54, 24, 44, INK.white, { shade: 0 });
      s.door(14, 98, 15, INK.paint, { h: 28, pane: 1, frame: INK.white });
      s.shadow(12, 63, 20, 8, 0.36);
      s.gable(6, 60, 32, 16, 26, { ink: INK.gal, trim: INK.white, rust: 0.05, wall: (rake) => s.wall(9, 42, 26, 21, INK.white, { rake, shade: 0, dust: 0 }) });
      s.box(20, 51, 4, 10, '#c9543c');
      s.box(17, 54, 10, 4, '#c9543c');
      s.box(20, 51, 4, 1, '#e58364');
      for (const x of [8, 33]) s.post(x, 62, 101, INK.white);
    },
    6,
  );

  // Stav’s: a high door with a car behind it, glass in the roof, and a bench of bits under a lean-to
  town.garage = solid(
    100,
    106,
    (s) => {
      s.deep = 40;
      // the side shed first, lower
      s.roof(58, 66, 39, 30, { ink: INK.gal, hr: 9, rust: 0.2 });
      s.wall(64, 68, 30, 32, INK.grey, { shade: 6 });
      s.roof(3, 52, 66, 42, { ink: INK.gal, hl: 13, rust: 0.12 });
      for (let j = 12; j < 66; j++) for (let k = 0; k < 4; k++) s.dim(69 + k, j + k, 0.34);
      for (const x of [22, 46]) {
        s.box(x, 14, 16, 12, '#55565e');
        for (let j = 0; j < 10; j++) for (let i = 0; i < 14; i++) s.lit(x + 1 + i, 15 + j, INK.glass, 0.6 + ((i + j) % 8 < 2 ? 0.3 : 0), 0.2);
        s.box(x + 7, 15, 1, 10, '#777a80');
      }
      s.wall(6, 54, 60, 46, INK.grey, { shade: 7 });
      s.footing(6, 100, 88, 'stone');
      s.parapet(4, 32, 64, 20, INK.grey);
      s.sign = [36, 36, 0];
      // the big door
      s.box(13, 64, 46, 41, '#4f4440');
      s.box(14, 65, 44, 40, '#1c1218');
      for (let j = 0; j < 40; j++)
        for (let i = 0; i < 44; i++) s.lit(14 + i, 65 + j, INK.dark, j > 32 ? 0.7 - i * 0.008 : 0.06 + (j > 6 ? 0.1 : 0) - i * 0.002, 0.4);
      s.box(16, 70, 6, 1, '#6d5358');
      s.box(18, 71, 1, 7, '#87776c');
      s.box(28, 70, 1, 9, '#a07a58');
      s.box(25, 78, 7, 2, '#a07a58');
      s.car(20, 86, 32, INK.navy);
      s.lean(10, 57, 53, 7, { ink: INK.gal, flare: 2, rust: 0.12, trim: INK.grey });
      s.shadow(14, 68, 44, 4, 0.5);
      s.door(69, 100, 14, INK.wood, { h: 27, pane: 1, frame: INK.grey });
      s.tyre(88, 104, 6);
      s.tyre(89, 100, 6);
    },
    7,
  );
};
