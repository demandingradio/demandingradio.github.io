// Outback: the cows.
P.parts.artMore.cow = (art) => {
  const { easel, legs } = art;

  const COW = [
    [
      ['#c06a44', '#a34f33', '#7f3a2a'],
      ['#fbeedd', '#eedac4', '#cfae96'],
    ],
    [
      ['#a9573a', '#8c422d', '#6b3024'],
      ['#f6e6d2', '#e4cbb2', '#c4a08a'],
    ],
    [
      ['#5a4a48', '#443738', '#30272a'],
      ['#6b5a57', '#54464a', '#3a3034'],
    ],
  ];

  const cow = COW.map(([B, F]) => {
    const mk = (f, low) => {
      const e = easel(31, 24);
      e.limb(3, 8, 1.4, 15, 1, B[1]).dot(1, 15, B[2], 2, 2);
      legs(e, [5, 8, 18, 21], 14, 22, 2, B[1], B[2], f);
      e.blob(12.5, 10.5, 10.5, 5.6, B, 3.2);
      e.blob(14, 15, 6, 1.4, F);
      if (low)
        e.blob(23, 13, 3.2, 3.4, B)
          .blob(26, 17.4, 2.9, 2.8, F)
          .blob(27.4, 19.6, 1.8, 1.2, ['#e0a493', '#d08f7e', '#b0705f'])
          .dot(26, 16, '#2b1a1a')
          .dot(22.5, 14.8, B[2], 2, 1)
          .dot(24, 13.6, '#e9dcc0', 1, 1);
      else
        e.blob(22, 8.4, 3.6, 3.8, B)
          .blob(25.4, 6.6, 3, 2.9, F)
          .blob(27.8, 8.3, 1.8, 1.4, ['#e0a493', '#d08f7e', '#b0705f'])
          .dot(26, 5.6, '#2b1a1a')
          .dot(21.4, 4.8, B[2], 2, 1)
          .dot(24, 2.6, '#e9dcc0', 1, 2);
      return e.done('#4a2620');
    };
    return { walk: [0, 1, 2, 3].map((f) => mk(f)), stand: mk(1), graze: mk(1, 1) };
  });

  Object.assign(art, { cow });
};
