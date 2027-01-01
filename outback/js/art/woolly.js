// Outback: the sheep with all its wool on.
P.parts.artClose.woolly = (art) => {
  const { A, curls, sculpt } = art;

  // ---------- the sheep with everything on: the ones that are ready ----------
  const FL = ['#a3764f', '#c9a57d', '#e2c9a2', '#f4e6c8', '#fff6e2'],
    FA = ['#8f6650', '#c49780', '#e3c1a8', '#f3dcc6'],
    EDG = '#5f3c2b';

  const woolSide = (f, low) => {
    const s = [
      [-2, 1],
      [0, 0],
      [2, -1],
      [0, 0],
    ][f];
    return [0, 1].map((fl) =>
      sculpt(
        27,
        23,
        [
          {
            p: ['#6b4a3a', '#8f6a55', '#a98672'],
            l: [
              [7 + s[0], 15, 7 + s[0], 21, 1.2],
              [10 - s[0], 15, 10 - s[0], 21, 1.2],
              [16 + s[0], 15, 16 + s[0], 21, 1.2],
              [19 - s[0], 15, 19 - s[0], 21, 1.2],
            ],
            line: EDG,
          },
          {
            p: FL,
            e: [
              [7, 10, 6, 6.6],
              [12, 8.6, 7, 7.4],
              [17, 9.6, 6, 6.6],
              [12, 12, 9.6, 5.6],
            ],
            line: EDG,
            tex: curls(4, 0.8),
            rough: 0.25,
          },
          low
            ? { p: FA, e: [[22, 16, 2.6, 3.4]], line: EDG, dots: [[23, 15, '#2b1a1a']] }
            : {
                p: FA,
                e: [[22.4, 9, 3, 2.7]],
                line: EDG,
                dots: [
                  [23, 8, '#2b1a1a'],
                  [19, 8, '#c49780', 2, 1],
                ],
              },
          { p: FL.slice(1), e: [[20, low ? 12 : 5.6, 3, 2.4]], tex: curls(3, 0.6) },
        ],
        fl,
      ),
    );
  };

  const woolFr = (f, face, low) => {
    const s = [1, 0, -1, 0][f];
    return sculpt(21, 23, [
      {
        p: ['#6b4a3a', '#8f6a55', '#a98672'],
        l: [
          [6, 15, 6, 21 - Math.max(0, s), 1.3],
          [14, 15, 14, 21 - Math.max(0, -s), 1.3],
        ],
        line: EDG,
      },
      {
        p: FL,
        e: [
          [10.5, 10, 9, 8.4],
          [10.5, 7.5, 7, 6.4],
        ],
        line: EDG,
        tex: curls(4, 0.8, 5),
        rough: 0.25,
      },
      ...(face
        ? [
            {
              p: FA,
              e: [[10.5, low ? 15 : 10.6, 3.2, 3.6]],
              line: '#8f6650',
              dots: [
                [8, low ? 14 : 10, '#2b1a1a'],
                [12, low ? 14 : 10, '#2b1a1a'],
                [5, low ? 13 : 9, '#c49780', 2, 1],
                [14, low ? 13 : 9, '#c49780', 2, 1],
              ],
            },
            { p: FL.slice(1), e: [[10.5, low ? 11 : 6.4, 3.8, 2.2]], tex: curls(3, 0.6) },
          ]
        : []),
    ]);
  };

  const wo = {
    walk: [0, 1, 2, 3].map((f) => woolSide(f)),
    stand: woolSide(1),
    graze: woolSide(1, 1),
    f: [0, 1, 2, 3].map((f) => woolFr(f, 1)),
    fg: woolFr(1, 1, 1),
    b: [0, 1, 2, 3].map((f) => woolFr(f, 0)),
  };

  A.woolly = {
    get: (d, k, f) =>
      d < 2 ? (k === 'walk' ? wo.walk[f] : wo[k])[d] : d === 2 ? (k === 'graze' ? wo.fg : wo.f[k === 'walk' ? f : 1]) : wo.b[k === 'walk' ? f : 1],
  };
};
