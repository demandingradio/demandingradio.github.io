// Outback: lambs, goats and the race horses.
P.parts.artTown.lambGoatHorse = (art) => {
  const { easel, legs, tone } = art;

  // drawn a step at a time, each step both ways round. Handed over the other way about, like the sheep: [which way it faces][which step]
  const facing = (steps) => [0, 1].map((d) => steps.map((s) => s[d]));

  // ---------- small beasts and useful objects ----------
  const lambs = [0, 1].map((f) => {
    const e = easel(12, 10),
      W = ['#fffaf0', '#f1e3cf', '#cfb39c'];
    legs(e, [3, 7], 6, 9, 1, '#cfae96', '#a98a78', f ? 0 : 1, 0.5);
    return e
      .blob(5.4, 4.8, 4, 2.8, W, 2.2, 0.3)
      .blob(9.4, 3, 1.9, 1.8, ['#f8e6d2', '#e9cdb4', '#c9a48c'])
      .dot(10, 2.6, '#2b1a1a')
      .dot(8, 1, '#c9a48c')
      .done('#6b4a40');
  });

  const goats = [0, 1].map((f) => {
    const e = easel(20, 17),
      C = ['#e4d8c4', '#c3b39c', '#94826e'];
    legs(e, [4, 6, 12, 14], 10, 16, 1, C[1], C[2], f ? 0 : 1);
    return e
      .blob(9, 8, 6.4, 3.6, C, 2.6)
      .blob(5, 8, 3, 3.4, ['#7a5a48', '#5c4236', '#40302a'])
      .blob(15.6, 5, 2.4, 2.2, C)
      .limb(15, 3, 12.6, 0, 1, '#6b5a4c')
      .limb(15.6, 7, 15.4, 9.6, 1, C[2])
      .dot(16.4, 4.4, '#2b1a1a')
      .done('#43302a');
  });

  const horse = P.HORSES.map(([, c]) =>
    [0, 1, 2, 3].map((f) => {
      const C = [tone(c, 1.25), c, tone(c, 0.7)],
        e = easel(38, 32),
        W = [
          [-5, 4, 5, -4],
          [-1, 1, 1, -1],
          [5, -4, -5, 4],
          [1, -1, -1, 1],
        ][f];
      [8, 10, 22, 24].forEach((x, i) => e.limb(x, 19, x + W[i], 30 - (Math.abs(W[i]) > 3 ? 2 : 0), 1.6, i % 2 ? C[2] : C[1], C[2]));
      return e
        .limb(5, 13, 0, 18, 1.6, C[2])
        .blob(15.6, 15.6, 10.6, 5, C, 2.6)
        .limb(24, 13, 30, 6, 4, C[1], C[2])
        .blob(32.4, 6.6, 3.6, 2, C)
        .limb(24, 9, 28, 3, 1.4, '#2f2024')
        .dot(32, 5.6, '#1c1114')
        .blob(16, 7.6, 2.6, 3.6, ['#e2b85a', '#c9543c', '#8f3a2c'])
        .blob(17.6, 3, 2, 2, ['#eab993', '#d99a76', '#b97a5c'])
        .blob(17.4, 1.6, 2.4, 1.2, ['#fff', '#d9d4cc', '#a39a94'])
        .done('#33201e')[0];
    }),
  );

  Object.assign(art, { lamb: facing(lambs), goat: facing(goats), horse });
};
