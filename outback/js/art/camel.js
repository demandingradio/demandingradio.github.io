// Outback: the camels.
P.parts.artMore.camel = (art) => {
  const { easel, legs } = art;

  const CM = ['#dcb27c', '#c39460', '#9d7147'];

  const camelAt = (f, low) => {
    const e = easel(40, 37);
    e.limb(4, 14, 2.6, 22, 1, CM[2]);
    legs(e, [7, 10, 22, 25], 19, 34, 2, CM[1], CM[2], f, 1.4);
    e.blob(16, 16, 11.4, 5.4, CM, 2.6).blob(15.4, 9.4, 5.6, 5.4, CM).blob(15, 5.6, 2.6, 1.6, ['#a97f54', '#94693f', '#94693f'], 2, 0.5);
    if (low)
      e.limb(25.6, 15, 30, 21, 3.4, CM[1], CM[2])
        .limb(30, 21, 32, 27, 2.6, CM[1], CM[2])
        .blob(34, 28, 3.2, 2, CM)
        .dot(34, 27, '#2b1a1a')
        .dot(36.6, 28.6, CM[2]);
    else
      e.limb(25.6, 14.4, 29.6, 16, 3.6, CM[1], CM[2])
        .limb(29.6, 16, 31.4, 6, 2.8, CM[0], CM[2])
        .blob(34, 5.4, 3.4, 2.1, CM)
        .dot(34, 4.6, '#2b1a1a')
        .dot(36.8, 6, CM[2])
        .dot(31.4, 2.4, CM[2], 1, 2)
        .limb(31, 9, 33.6, 9, 1, '#b4452f')
        .limb(26, 10.8, 31, 8.6, 1, '#b4452f');
    e.limb(9.4, 11.6, 21.6, 11.6, 1, '#b4452f').dot(10, 12.6, '#e2b85a', 1, 3).dot(20, 12.6, '#e2b85a', 1, 3);
    return e.done('#57382a');
  };

  const camel = { walk: [0, 1, 2, 3].map((f) => camelAt(f)), stand: camelAt(1), graze: camelAt(1, 1) };

  Object.assign(art, { camel });
};
