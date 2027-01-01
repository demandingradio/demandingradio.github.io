// Outback: the cottages, the graves and the petrol pump, to the rule in solid.js.
P.parts.artPlaces.cottages = (art) => {
  const { A } = art;
  const { solid, INK } = A;

  // little houses, each with its own shape and its own idea of a garden. The door’s always in the middle
  const cot = (n, f) =>
    solid(
      78,
      94,
      (s) => {
        s.deep = 30;
        f(s);
      },
      20 + n,
    );

  A.cottage = [
    // a hipped roof, a verandah right across, and flowers
    cot(0, (s) => {
      s.roof(3, 50, 72, 38, { hl: 18, hr: 18 });
      s.chimney(53, 26, 9, 15);
      s.wall(6, 52, 66, 32, INK.cream, { shade: 4 });
      s.win(12, 65, 15, 14, { across: 1, frame: INK.green });
      s.win(51, 65, 15, 14, { across: 1, frame: INK.green });
      s.deck(3, 83, 72, 7, 3);
      s.door(32, 84, 14, INK.green, { h: 24, step: 0, pane: 1 });
      s.shadow(6, 60, 66, 6, 0.42);
      s.lean(1, 48, 76, 11, { flare: 4 });
      for (const x of [4, 26, 49, 71]) s.post(x, 62, 91, INK.cream, 3);
      s.posies(5, 91, 20, 2, 4);
      s.steps(31, 88, 16, 2);
    }),
    // blue, its roof plain, with a porch over the door and a rain barrel
    cot(1, (s) => {
      s.roof(3, 52, 72, 36, { ink: INK.gal, rust: 0.12, hl: 8, hr: 8 });
      s.chimney(12, 26, 9, 15);
      s.wall(6, 54, 66, 34, INK.blue, { shade: 7 });
      s.footing(6, 88, 66, 'stump');
      s.win(10, 66, 14, 14, { across: 1, frame: INK.white });
      s.win(55, 66, 14, 14, { across: 1, frame: INK.white });
      s.wall(27, 56, 24, 32, INK.blue, { shade: 0 });
      s.door(32, 89, 14, INK.paint, { h: 25, pane: 1, frame: INK.white });
      s.shadow(28, 60, 22, 6, 0.4);
      s.gable(23, 59, 32, 13, 21, { ink: INK.gal, trim: INK.white, rust: 0.08, wall: (rake) => s.wall(26, 44, 26, 17, INK.blue, { rake, shade: 0, dust: 0 }) });
      for (const x of [25, 50]) s.post(x, 61, 92, INK.white);
      s.drum(65, 93, 5, 11, INK.wood, { hoops: [2, 8], inside: INK.glass });
    }),
    // pink, with its gable to the street, and somewhere to sit
    cot(2, (s) => {
      s.gable(2, 55, 74, 24, 28, { ink: INK.grey, rust: 0.04, wall: (rake) => s.wall(6, 28, 66, 30, INK.pink, { rake, shade: 0, dust: 0 }) });
      s.chimney(56, 28, 9, 15);
      s.wall(6, 57, 66, 31, INK.pink, { shade: 0 });
      s.footing(6, 88, 66, 'brick');
      s.box(34, 42, 10, 9, '#fff6dc');
      s.box(35, 43, 8, 7, '#42697a');
      s.box(36, 43, 2, 6, '#bddcd5');
      s.box(38, 42, 2, 9, '#fff6dc');
      s.win(11, 68, 15, 13, { across: 1, frame: INK.navy, box: 6 });
      s.win(52, 68, 15, 13, { across: 1, frame: INK.navy, box: 8 });
      s.door(32, 89, 14, INK.navy, { h: 24, pane: 1 });
      s.shadow(8, 64, 62, 4, 0.4);
      s.lean(5, 55, 68, 8, { ink: INK.grey, flare: 3 });
      s.crate(12, 86, 14, 3, 3, INK.wood, { slats: 0 });
    }),
  ];

  A.grave = [0, 1].map((k) =>
    solid(
      14,
      19,
      (s) => {
        if (k) {
          for (let j = 0; j < 17; j++) for (let i = 0; i < 4; i++) s.lit(5 + i, 1 + j, INK.stone, i > 2 ? 0.2 : j ? 0.72 : 0.99, 0);
          for (let i = 1; i < 13; i++) for (let j = 0; j < 4; j++) s.lit(i, 4 + j, INK.stone, j === 0 ? 0.99 : j === 3 ? 0.3 : i > 10 ? 0.3 : 0.72, 0);
          s.box(3, 17, 8, 1, '#a08160');
        } else {
          for (let y = 1; y < 18; y++)
            for (let x = 1; x < 13; x++) {
              const e = y < 4 ? [3, 2, 1][y - 1] : 0;
              if (x < 1 + e || x > 12 - e) continue;
              s.lit(x, y, INK.stone, y < 4 ? 0.98 : x > 10 ? 0.22 : 0.62, 0.2);
            }
          for (const y of [7, 9, 11]) s.box(4, y, y === 11 ? 3 : 5, 1, '#8d7560');
        }
      },
      30 + k,
    ),
  );

  // a petrol pump: the lit globe on top, its lid, and one side in shade
  A.pump = solid(
    20,
    38,
    (s) => {
      s.crate(3, 9, 13, 4, 24, INK.paint, { slats: 0 });
      s.drum(9, 12, 5, 7, INK.white, { ry: 2 });
      s.box(6, 7, 2, 4, '#ffffff');
      s.box(5, 16, 9, 8, '#83302a');
      s.box(6, 17, 7, 6, '#fff6e0');
      s.box(7, 19, 4, 1, '#6d5358');
      s.box(9, 18, 1, 3, '#c9543c');
      s.box(5, 26, 9, 1, '#f6ae8e');
      s.box(2, 36, 16, 2, '#87776c');
      s.box(2, 36, 16, 1, '#bcab9b');
      for (let j = 0; j < 14; j++) s.dot(17 + (j > 3 && j < 11 ? 1 : 0), 17 + j, '#2a2329');
      s.box(16, 16, 2, 3, '#645a60');
    },
    33,
  );
};
