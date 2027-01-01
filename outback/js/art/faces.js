// Outback: their faces, for when they’re talking.
P.parts.artTown.faces = (art) => {
  const { box, can, easel, tone } = art;

  // ---------- faces, for when they're talking ----------
  function portrait(k) {
    const L = P.LOOKS[k] || P.ABOARD[k].look,
      bald = L.head === 'bald',
      falls = L.head === 'long' || L.head === 'bob' || L.under === 'bob',
      S = [tone(L.skin, 1.12), L.skin, tone(L.skin, 0.8)],
      H = [tone(L.hair, 1.3), L.hair, tone(L.hair, 0.7)],
      C = [tone(L.shirt, 1.2), L.shirt, tone(L.shirt, 0.72)],
      e = easel(44, 44),
      T = L.hat && [tone(L.hat, 1.18), L.hat, tone(L.hat, 0.68)],
      w = L.big ? 1.12 : L.kid ? 0.94 : 1,
      y = L.kid ? 3 : 0;
    if (falls) e.blob(22, L.head === 'long' ? 28 : 24, 14.4, L.head === 'long' ? 18 : 13.5, H, 2.2, 0.08);
    if (L.head === 'tail') e.blob(33.4, 30, 3.2, 10, H, 2, 0.1);
    if (bald) e.blob(22, 22 + y, 11 * w, 6.4, H, 2.2, 0.1);
    else if (L.head !== 'hat' && L.head !== 'cap') e.blob(22, 18 + y, 12.4 * w, 13, H, 2.2, L.head === 'curls' ? 0.35 : 0.08);
    else e.blob(22, 21 + y, 11.4 * w, 9, H, 2.2, 0.1);
    if (L.head === 'bun') e.blob(27, 5, 5.4, 4.6, H, 2, 0.08);
    e.blob(22, 45, 17 * w, 11, C, 2.6);
    e.blob(22, 33, 5, 6, [S[1], S[2], S[2]]);
    if (L.in) e.limb(21, 35, 21, 44, 7, L.in, tone(L.in, 0.8));
    if (L.stripes) for (const a of [9, 14, 29, 34]) e.limb(a, 37, a, 44, 2, L.stripes, L.stripes);
    if (L.tie) e.limb(21, 35, 21, 44, 3, L.tie, tone(L.tie, 0.7));
    if (L.cross) {
      e.dot(29, 39, '#c9543c', 5, 2);
      e.dot(30.5, 37.5, '#c9543c', 2, 5);
    }
    e.blob(11.4, 23 + y, 1.8, 2.8, S)
      .blob(32.6, 23 + y, 1.8, 2.8, S)
      .blob(22, 22 + y, 9.8 * w, 11.2, S, 2.5);
    if (bald) e.blob(22, 14 + y, 9.4 * w, 5.4, S, 2.5);
    if (/^(bare|bun|curls|tail|long|bob)$/.test(L.head)) {
      e.blob(20, 12.4 + y, 10.4 * w, 4.2, H, 2.4, 0.12);
      e.blob(30.6, 16 + y, 2, 5, H, 2, 0.1);
      e.blob(12.6, 16 + y, 1.8, 5, H, 2, 0.1);
    }
    if (L.beard) {
      const B = [tone(L.beard, 1.15), L.beard, tone(L.beard, 0.75)];
      e.blob(22, 30 + y, 9.4, 6.4, B, 2.3, 0.14).blob(22, 27, 3.4, 1.2, [S[2], S[2], S[2]]);
    }
    if (L.tash) e.blob(18.6, 27.4 + y, 3.8, 1.5, H).blob(25.4, 27.4 + y, 3.8, 1.5, H);
    e.dot(17, 21 + y, '#241618', 2, 3)
      .dot(26, 21 + y, '#241618', 2, 3)
      .dot(17, 21 + y, '#fff3e0')
      .dot(26, 21 + y, '#fff3e0')
      .limb(15.6, 18 + y, 19, 17.6 + y, 1, H[2])
      .limb(25, 17.6 + y, 28.4, 18 + y, 1, H[2])
      .limb(22, 22 + y, 23, 25 + y, 1, S[2])
      .dot(21, 25.4 + y, S[2], 2, 1);
    if (L.kid)
      for (const [a, b] of [
        [16, 25],
        [18, 26],
        [27, 25],
        [25.4, 26],
      ])
        e.dot(a, b + y, S[2]);
    if (typeof L.specs === 'string') for (const a of [15, 24]) for (let i = 0; i < 4; i++) e.dot(a + 0.5, 20 + i + y, L.specs, 5, 1);
    if (L.specs)
      for (const a of [15, 24]) {
        for (let i = 0; i < 7; i++) e.dot(a + i - 0.5, 19.6 + y, '#5b4038').dot(a + i - 0.5, 24.6 + y, '#5b4038');
        for (let i = 0; i < 5; i++) e.dot(a - 0.5, 20 + i + y, '#5b4038').dot(a + 5.6, 20 + i + y, '#5b4038');
        e.dot(22, 21 + y, '#5b4038', 2, 1);
      }
    if (!L.beard && !L.tash) {
      e.limb(19.4, 29 + y, 24.4, 29 + y, 1, L.lips ? '#b4452f' : S[2]).dot(25, 28.2 + y, S[2]);
    }
    if (L.head === 'hat') {
      e.blob(22, 8 + y, 9.6, 7, T, 3.4)
        .limb(12.6, 12, 31, 12, 2, T[2], T[2])
        .blob(22, 15 + y, 20, 2.6, T, 2);
    }
    if (L.head === 'cap') {
      e.blob(22, 11 + y, 11.4 * w, 7, T, 3).blob(23, 16 + y, 13, 1.9, [T[1], T[2], T[2]], 2);
    }
    if (L.head === 'beret') e.blob(20, 9 + y, 13.4, 4.8, T, 2.6);
    if (L.head === 'scarf') {
      e.blob(22, 11.6 + y, 11.6, 6.4, T, 2.4)
        .blob(32.4, 22, 2.8, 9, T, 2)
        .blob(11.6, 22, 2.8, 9, T, 2);
    }
    const im = e.done('#3a2220')[0],
      [c, g] = can(44, 42),
      sky = ['#e9b98a', '#efc79a', '#f3d3a8'];
    for (let j = 0; j < 42; j++) box(g, 0, j, 44, 1, sky[Math.min(2, (j / 15) | 0)]);
    g.drawImage(im, -1, 0);
    return c;
  }

  const faces = {};

  for (const k in P.LOOKS) faces[k] = portrait(k);

  // anybody else’s is drawn the first time they talk to you
  art.A.faceOf = (k) => (faces[k] ||= portrait(k));

  Object.assign(art, { faces });
};
