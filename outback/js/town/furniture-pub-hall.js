// Outback: furniture: the bar, the piano, the fire, the stage, the radio, the globe.
P.parts.roomsDraw.furniturePubHall = (picture) => {
  const { box, F, hang, stand, time } = picture;

  Object.assign(F, {
    bottles: (g, x, y) => hang(g, 'bottles', x, y),
    bar: (g, x, y, n) => stand(g, 'bar', x, y, n),
    darts: (g, x, y) => hang(g, 'darts', x, y),
    piano: (g, x, y) => stand(g, 'piano', x, y),
    pstool: (g, x, y) => stand(g, 'pstool', x, y),
    bstool: (g, x, y) => stand(g, 'bstool', x, y),
    rtable: (g, x, y) => stand(g, 'rtable', x, y),
    fire: (g, x, y) => {
      stand(g, 'fire', x, y);
      const t = time();
      for (let i = 0; i < 6; i++) {
        const h = 5 + Math.sin(t * 9 + i * 2) * 3 + (i % 3) * 2;
        box(g, x - 9 + i * 3, y - 3 - h, 3, h, i % 2 ? '#ffb04a' : '#f0702c');
        box(g, x - 8 + i * 3, y - 3 - h * 0.5, 1, h * 0.5, '#ffe79a');
      }
      box(g, x - 10, y - 4, 19, 2, '#8a5a44');
      box(g, x - 10, y - 2, 19, 2, '#4d2c28');
    },
    // the curtain behind it, then the boards
    stage: (g, x, y, w) => {
      if (!g.shade) stand(g, 'curtain', x, y - 21, w);
      stand(g, 'stage', x, y, w);
    },
    honours: (g, x, y) => hang(g, 'honours', x, y),
    photos: (g, x, y) =>
      [
        [-20, -30],
        [2, -34],
        [-18, -13],
        [0, -13],
      ].forEach(([a, b], n) => hang(g, 'photo', x + a, y + b, n)),
    chairs: (g, x, y) => stand(g, 'chairs', x, y),
    urn: (g, x, y) => stand(g, 'urn', x, y),
    black: (g, x, y) => hang(g, 'black', x, y),
    bigmap: (g, x, y) => hang(g, 'bigmap', x, y),
    radio: (g, x, y) => {
      stand(g, 'desk', x, y, 1);
      if (Math.sin(time() * 5) > 0) box(g, x + 2, y - 25, 2, 2, '#ff5a3c');
    },
    globe: (g, x, y) => {
      stand(g, 'globe', x, y);
      // the land goes round, in the sun on one side and not on the other
      const o = ((time() * 3) | 0) % 14;
      for (const [a, b, w] of [
        [-4, -4, 5],
        [1, 0, 5],
        [-5, 3, 4],
      ]) {
        const q = (((a + 7 + o * 0.5) % 12) - 6) | 0;
        for (let i = 0; i < Math.min(w, 6 - q); i++) box(g, x + q + i, y - 19 + b, 1, 3, q + i < -1 ? '#a0c890' : q + i < 3 ? '#7fae78' : '#48704e');
      }
    },
  });
};
