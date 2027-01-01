// Outback: fleeces, bales, crates and the rest of what comes out of the shed.
P.parts.artClose.goods = (art) => {
  const { A, curls, OUT, pic, sculpt } = art;

  // ---------- fleeces, bales and the rest of what comes out of the shed ----------
  const FW = ['#b3926c', '#d9c09a', '#f0e0c0', '#fffaec'];

  A.fleece = [0, 1, 2].map((v) =>
    sculpt(26, 15, [
      {
        p: FW,
        e: [
          [8, 8, 7, 5.6],
          [15, 6.6, 7.4, 5.6],
          [19, 9, 6, 5],
        ],
        line: '#7d5a40',
        tex: curls(4, 0.9, v),
      },
    ]),
  );

  A.fleeceOut = sculpt(56, 22, [
    {
      p: FW,
      e: [
        [14, 11, 13, 8],
        [28, 10, 16, 9],
        [42, 11, 13, 8],
      ],
      line: '#7d5a40',
      tex: curls(5, 0.9, 3),
    },
  ]);

  A.wool = [0, 1, 2, 3].map((v) => sculpt(9, 8, [{ p: FW, e: [[4.4, 4, 3 + v * 0.4, 2.8 + v * 0.2]], tex: curls(3, 0.8, v) }]));

  A.balePercy = pic(26, 24, (g, b) => {
    b(0, 1, 26, 23, OUT);
    b(1, 2, 24, 21, '#dcc9a4');
    b(1, 2, 24, 6, '#f4e8ca');
    for (let y = 8; y < 23; y += 2) for (let x = 1 + ((y >> 1) & 1); x < 25; x += 2) b(x, y, 1, 1, '#cbb58c');
    b(1, 7, 24, 1, '#b79f78');
    for (const x of [5, 12, 19]) b(x, 2, 1, 5, '#b79f78');
    b(4, 11, 18, 1, '#4a2f2a');
    b(4, 17, 18, 1, '#4a2f2a');
    [
      ['##.###.##..##.#.#', 0],
      ['#.##...#.##...#.#', 1],
      ['##.##..##..#...#.', 2],
      ['#..#...#.#.#...#.', 3],
      ['#..###.#.#..##.#.', 4],
    ].forEach(([r, i]) => [...r].forEach((c, x) => c === '#' && b(4 + x, 12 + i, 1, 1, '#4a2f2a')));
  });

  A.crateBig = pic(26, 22, (g, b) => {
    b(0, 0, 26, 22, OUT);
    b(1, 1, 24, 20, '#b98a5c');
    for (const y of [1, 8, 15]) {
      b(1, y, 24, 1, '#e0b684');
      b(1, y + 5, 24, 1, '#7d5638');
    }
    for (const x of [3, 21]) {
      b(x, 1, 2, 20, '#946a45');
      b(x, 4, 1, 1, '#4d342c');
      b(x, 11, 1, 1, '#4d342c');
      b(x, 18, 1, 1, '#4d342c');
    }
  });

  A.goods = (item) => (item === 'fleece' ? A.balePercy : A.crateBig);
};
