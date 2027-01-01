// Outback: furniture, each a small function that draws itself standing at x, y: shelves, counters, desks.
P.parts.roomsDraw.furnitureShops = (picture) => {
  const { box, bx, hash, stand, INK, OUT, tone } = picture;

  const F = {
    shelf: (g, x, y, n) => stand(g, 'shelf', x, y, n),
    pigeon: (g, x, y) => stand(g, 'pigeon', x, y),
    window: (g, x, y, _, o) => {
      box(g, x - 16, y - 24, 32, 26, OUT);
      g.drawImage(o.view, x - 15, y - 23);
      box(g, x - 1, y - 23, 2, 24, '#f4e6c6');
      box(g, x - 15, y - 12, 30, 1, '#f4e6c6');
      box(g, x - 18, y + 1, 36, 3, OUT);
      box(g, x - 17, y + 1, 34, 1, '#e8d2ab');
    },
    calendar: (g, x, y) => {
      bx(g, x - 7, y - 16, 15, 19, '#fff6e0');
      box(g, x - 6, y - 15, 13, 5, '#c9543c');
      for (let i = 0; i < 12; i++) box(g, x - 5 + (i % 4) * 3, y - 8 + ((i / 4) | 0) * 3, 1, 1, '#8a6047');
    },
    counter: (g, x, y, n) => stand(g, 'counter', x, y, n),
    till: (g, x, y) => stand(g, 'till', x, y - 2),
    jar: (g, x, y) => stand(g, 'jar', x + 12, y - 2),
    pies: (g, x, y) => stand(g, 'pies', x, y - 2),
    sacks: (g, x, y) => stand(g, 'sacks', x, y),
    stand: (g, x, y) => stand(g, 'stand', x, y),
    barrel: (g, x, y) => stand(g, 'barrel', x, y),
    board: (g, x, y) => {
      bx(g, x - 40, y - 32, 80, 36, '#2f4a42');
      box(g, x - 40, y - 32, 80, 2, '#8f6a4c');
      box(g, x - 40, y + 2, 80, 2, '#8f6a4c');
      for (let i = 0; i < 4; i++) {
        box(g, x - 34, y - 25 + i * 6, 14 + hash(i, 3) * 18, 1, '#e6ece0');
        box(g, x + 12, y - 25 + i * 6, 6 + hash(i, 4) * 8, 1, '#f0cf6a');
      }
      for (const [a, b] of [
        [24, -10],
        [27, -12],
        [30, -9],
        [33, -5],
      ])
        box(g, x + a, y + b, 3, 1, '#e58a72');
    },
    cabinet: (g, x, y) => stand(g, 'cabinet', x, y),
    desk: (g, x, y) => stand(g, 'desk', x, y),
    chair: (g, x, y) => stand(g, 'chair', x, y),
    fleeces: (g, x, y) => stand(g, 'fleeces', x, y),
  };

  Object.assign(picture, { F });
};
