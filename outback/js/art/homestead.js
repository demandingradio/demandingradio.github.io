// Outback: the homestead from outside, getting better: 0 as you found it, up to 6. To the rule in solid.js.
P.parts.artTown.homestead = (art) => {
  const { A } = art;
  const { solid, INK } = A;

  const LAMP = ['#ffe08a', '#ff9d7a', '#a8e0c0', '#ffd0e0'];
  // 0 as found: rust, a board over the hole, a sagging edge. 1 a sound roof. 2 paint, and a green door. 3 the verandah mended, two chairs. 4 a garden and the lemon tree. 5 the stove lit. 6 lights
  const home = [0, 1, 2, 3, 4, 5, 6].map((n) =>
    solid(
      132,
      118,
      (s) => {
        s.deep = 46;
        const roof = { ink: n ? INK.red : INK.grey, rust: n ? 0.03 : 0.2 },
          wall = n > 1 ? INK.cream : INK.grey,
          trim = n > 1 ? INK.cream : INK.grey,
          timber = n > 2 ? INK.wood : INK.grey;
        s.roof(12, 60, 108, 44, { ...roof, hl: 24, hr: 24, trim });
        s.chimney(84, 27, 11, 18, INK.brick);
        s.smoke = [89, 6];
        if (!n) {
          // the hole, and the board nailed over it
          s.box(45, 29, 14, 9, '#1c1218');
          for (let k = 0; k < 2; k++)
            for (let i = 0; i < 17; i++)
              for (let j = 0; j < 4; j++) s.lit(43 + i, 28 + k * 5 + j + ((i * (k ? -1 : 1)) >> 3), INK.wood, j === 3 ? 0.14 : 0.8 - (i > 14 ? 0.3 : 0), 0.1);
          for (let i = 0; i < 18; i++) s.dim(44 + i, 39, 0.4);
        }
        s.wall(16, 62, 100, 40, wall, { shade: 5 });
        for (const x of [26, 86]) {
          s.win(x, 80, 20, 15, { across: 1, frame: n > 1 ? INK.white : INK.grey, blind: n > 2 ? 2 : 0 });
          if (!n && x < 60)
            for (const [y, d] of [
              [82, 1],
              [89, -1],
            ])
              for (let i = -2; i < 22; i++)
                for (let j = 0; j < 4; j++) s.lit(x + i, y + j + ((i * d) >> 3), INK.wood, j === 0 ? 0.9 : j === 3 ? 0.16 : 0.6, 0.2);
        }
        s.door(58, 103, 16, n > 1 ? INK.green : INK.grey, { h: 27, step: 0, pane: n > 1 ? 1 : 0, frame: n > 1 ? INK.white : INK.grey });
        s.deck(5, 102, 122, 8, 4, timber);
        if (n < 3)
          for (const [x, w] of [
            [22, 6],
            [84, 6],
          ])
            s.box(x, 103, w, 7, '#1c1218'); // boards gone
        s.shadow(16, 72, 100, 7, 0.42);
        s.lean(3, 57, 126, 14, { ...roof, flare: 5, trim });
        // what’s on the verandah
        s.chair(99, 110, INK.wood);
        if (n > 2) {
          s.chair(111, 110, INK.wood);
          s.drum(40, 111, 5, 7, INK.paint, { inside: INK.leaf });
          s.posies(36, 103, 9, 5, 5);
        }
        for (const x of n > 2 ? [6, 30, 53, 76, 123] : [6, 53, 76, 123]) s.post(x, 74 + (n ? 0 : x === 6 ? 1 : 0), 113, trim, n > 1 ? 4 : 0);
        if (n > 2)
          for (const [x, w] of [
            [9, 21],
            [79, 16],
          ])
            s.rail(x, 97, w, 9, trim);
        s.steps(57, 111, 19, 2, n > 2 ? INK.wood : INK.stone);
        if (!n) {
          s.box(78, 97, 3, 15, '#43291f');
          s.tuft(18, 116, 6);
          s.tuft(106, 116, 7);
        }
        if (n > 3) {
          s.posies(6, 116, 23, 2, 5);
          s.posies(32, 116, 22, 4, 4);
          s.posies(80, 116, 42, 3, 5);
        }
        if (n > 5)
          for (let i = 0; i < 16; i++) {
            const x = Math.round(7 + i * 7.7),
              y = Math.round(75 + Math.sin((i / 15) * Math.PI * 4) ** 2 * 4);
            s.box(x, y, 2, 2, LAMP[i % 4]);
            s.dot(x, y - 1, '#3f2824');
          }
      },
      40 + n,
    ),
  );

  // the lemon tree Nell planted, in half a barrel
  const tree = solid(
    30,
    40,
    (s) => {
      s.drum(15, 39, 8, 8, INK.wood, { hoops: [2, 6], inside: INK.brick, ry: 3 });
      for (let j = 0; j < 12; j++) for (let i = 0; i < 3; i++) s.lit(14 + i, 19 + j, INK.wood, 0.7 - i * 0.26, 0);
      s.bush(15, 13, 13, 11, INK.leaf, 3);
      for (const [x, y] of [
        [6, 11],
        [12, 5],
        [19, 9],
        [10, 18],
        [22, 16],
        [15, 13],
      ]) {
        s.box(x, y, 3, 3, '#f0cf4a');
        s.box(x, y, 1, 1, '#fff6c8');
        s.box(x + 1, y + 3, 2, 1, '#26402c');
      }
    },
    50,
  );

  Object.assign(art, { home, tree });
};
