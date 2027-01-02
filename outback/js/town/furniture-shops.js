// Outback: furniture, each a small function that draws itself standing at x, y: shelves, counters, desks. What stands: js/art/furniture.js. What hangs: js/art/wall-things.js.
P.parts.roomsDraw.furnitureShops = (picture) => {
  const { hang, stand } = picture;

  const F = {
    shelf: (g, x, y, n) => stand(g, 'shelf', x, y, n),
    pigeon: (g, x, y) => stand(g, 'pigeon', x, y),
    // o.out: what it’s like outside: 'day', 'dark' or 'wet'
    window: (g, x, y, _, o) => hang(g, 'window', x, y, o.out),
    calendar: (g, x, y) => hang(g, 'calendar', x, y),
    counter: (g, x, y, n) => stand(g, 'counter', x, y, n),
    till: (g, x, y) => stand(g, 'till', x, y - 2),
    jar: (g, x, y) => stand(g, 'jar', x + 12, y - 2),
    pies: (g, x, y) => stand(g, 'pies', x, y - 2),
    sacks: (g, x, y) => stand(g, 'sacks', x, y),
    stand: (g, x, y) => stand(g, 'stand', x, y),
    barrel: (g, x, y) => stand(g, 'barrel', x, y),
    board: (g, x, y) => hang(g, 'board', x, y),
    cabinet: (g, x, y) => stand(g, 'cabinet', x, y),
    desk: (g, x, y) => stand(g, 'desk', x, y),
    chair: (g, x, y) => stand(g, 'chair', x, y),
    fleeces: (g, x, y) => stand(g, 'fleeces', x, y),
  };

  Object.assign(picture, { F });
};
