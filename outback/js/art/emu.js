// Outback: the emus.
P.parts.artMore.emu = (art) => {
  const { easel, rnd } = art;

  const EM = ['#8d745e', '#6d5646', '#4e3c34'],
    NK = ['#8fa3ad', '#6f828d', '#55646f'];

  function emuAt(f, low, k = 1) {
    const e = easel(24, 30, k),
      l = [
        [-4, 4],
        [0, 0],
        [4, -4],
        [1, -1],
      ][f];
    for (const [i, x] of [
      [0, 8],
      [1, 11],
    ]) {
      const kx = x + l[i] * 0.3 - 1;
      e.limb(x, 17, kx, 22, 1, '#7a6350', '#5c4a3e')
        .limb(kx, 22, x + l[i], 28, 1, '#8c7560', '#6b594b')
        .limb(x + l[i], 28, x + l[i] + 2, 28, 1, '#5c4a3e');
    }
    e.blob(9.4, 13, 7.6, 5.4, EM, 2, 0.5);
    for (let i = 0; i < 16; i++) e.dot(3 + rnd() * 11, 10 + rnd() * 8, rnd() < 0.5 ? '#a18a72' : '#4e3c34');
    e.blob(3.2, 15.6, 2.8, 3, EM, 2, 0.5);
    if (low)
      e.limb(14.4, 13, 18, 22, 1.8, NK[1], NK[2])
        .blob(18.8, 23.4, 2, 1.5, ['#4b4348', '#3a3338', '#2a2428'])
        .dot(20.6, 23.6, '#c9a86a', 2, 1)
        .dot(19, 22.8, '#f3c25a');
    else
      e.limb(14, 12, 16.4, 4.4, 1.8, NK[0], NK[2])
        .blob(17.4, 3, 2, 1.7, ['#4b4348', '#3a3338', '#2a2428'])
        .dot(19.2, 2.8, '#c9a86a', 2, 1)
        .dot(17.8, 2.4, '#f3c25a');
    return e.done('#2f2320');
  }

  const emu = { walk: [0, 1, 2, 3].map((f) => emuAt(f)), stand: emuAt(1), graze: emuAt(1, 1) };

  Object.assign(art, { emuAt, emu });
};
