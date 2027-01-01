// Outback: everything standing beside the road: trees, rocks, fences, power poles, Vern’s hubcaps, and the places to stop.
P.parts.road.scenery = (trip) => {
  const { clamp, creek, H, hyp, LAKE, land, main, rnd, road, segs, STRIP, W } = trip;

  // ---------- what grows, and what's lying about ----------
  const things = [],
    // things are kept by squares of 256, so whoever’s asking only looks at the ones close by
    COLS = Math.ceil(W / 256),
    ROWS = Math.ceil(H / 256),
    cells = Array.from({ length: COLS * ROWS }, () => []),
    put = (k, x, y, r, v = rnd()) => {
      const t = { k, x, y, r, v };
      things.push(t);
      cells[clamp((y / 256) | 0, 0, ROWS - 1) * COLS + clamp((x / 256) | 0, 0, COLS - 1)].push(t);
      return t;
    };

  const lake = (x, y) => hyp((x - LAKE.x) / LAKE.a, (y - LAKE.y) / LAKE.b),
    strip = (x, y, m = 0) => x > STRIP[0] - m && x < STRIP[2] + m && y > STRIP[1] - m && y < STRIP[3] + m;

  const free = (x, y, m) => {
    const q = road(x, y);
    return (
      q.d > q.w + m &&
      lake(x, y) > 1.08 &&
      !strip(x, y, 24) &&
      Math.abs(x - creek(y)) > 66 &&
      P.PLACES.every((p) => hyp(p.x - x, p.y - y) > 78) &&
      segs.every((s) => hyp(s[0] - x, s[1] - y) > 22) &&
      things.every((t) => t.r === 0 || hyp(t.x - x, t.y - y) > 58)
    );
  };

  for (const [k, x, y, r] of [
    ['mill', 1236, 1622, 7],
    ['drum', 1330, 1662, 5],
    ['bed', 2836, 266, 7],
    ['slab', 2878, 236, 0],
    ['wheel', 2942, 246, 5],
    ['cairn', 3368, 188, 6],
    ['pole', 3600, 566, 3],
    ['drum', 4470, 936, 5],
    ['drum', 4482, 942, 5],
    ['wheel', 4366, 940, 5],
    ['post', 742, 1322, 3],
    ['post', 822, 1322, 3],
    ['wheel', 846, 1332, 5],
    ['dunny', 5310, 1330, 8],
    ['shed', 3318, 1306, 30],
    ['tank', 3076, 1262, 12],
    ['lemon', 3112, 1300, 5],
    ['winch', 6368, 556, 6],
    ['drum', 6296, 566, 5],
    ['wreck', 6560, 1190, 18],
    ['tank', 6880, 1000, 12],
    ['drum', 6900, 1006, 5],
    ['mill', 6960, 1010, 7],
  ])
    put(k, x, y, r);

  put('_house', 3180, 1262, 44);

  for (let y = 40; y < H; y += 62)
    for (const s of [-1, 1]) {
      const x = creek(y) + s * (58 + rnd() * 26),
        yy = y + rnd() * 30;
      if (rnd() < 0.8 && road(x, yy).d > 46 && hyp(x - 1985, yy - 500) > 70) put('gum', x, yy, 6);
    }

  for (let i = 0, n = 0; i < 5000 && n < 420; i++) {
    const x = 40 + rnd() * (W - 80),
      y = 50 + rnd() * (H - 70);
    if (free(x, y, 24)) {
      const L = land(x, y),
        q = rnd();
      if (L === 1 ? q > 0.34 : L === 4 ? q > 0.3 : L === 3 ? q > 0.62 : 0) continue;
      if (P.SIGNS.some(([a, b]) => Math.abs(x - a) < 66 && y > b - 26 && y < b + 84)) continue;
      put(
        L === 1
          ? q < 0.14
            ? 'gum'
            : 'bale'
          : L === 2
            ? q < 0.3
              ? 'dead'
              : q < 0.75
                ? 'rock'
                : 'mulga'
            : L === 3
              ? q < 0.16
                ? 'dead'
                : q < 0.3
                  ? 'gum'
                  : 'mulga'
              : L === 4
                ? 'mulga'
                : q < 0.78
                  ? 'mulga'
                  : q < 0.9
                    ? 'gum'
                    : 'rock',
        x,
        y,
        6,
      );
      n++;
    }
  }

  for (let i = 0, n = 0; i < 9000 && n < 1250; i++) {
    const x = 20 + rnd() * (W - 40),
      y = 30 + rnd() * (H - 40),
      q = road(x, y);
    if (q.d > q.w + 8 && lake(x, y) > 1.04 && !strip(x, y, 6) && Math.abs(x - creek(y)) > 46) {
      const L = land(x, y);
      if (L === 1 && rnd() < 0.75) continue;
      put(L === 3 ? 'spin' : 'salt', x, y, 0);
      n++;
    }
  }

  for (const [x, y] of [
    [2860, 268],
    [2914, 262],
  ])
    put('rock', x, y, 5);

  for (const [x, y] of [
    [4660, 1650],
    [4690, 1622],
    [4752, 1628],
    [4790, 1664],
    [4778, 1720],
    [4676, 1722],
    [4730, 1748],
  ])
    put('palm', x, y, 5);

  for (const [x, y] of [
    [6240, 480],
    [6290, 440],
    [6400, 470],
    [6440, 540],
    [6260, 600],
    [6420, 620],
    [6500, 450],
    [6190, 540],
  ])
    put('heap', x, y, 17);

  const solidP = { bore: 12, chimney: 16, phone: 7, truck: 18, fridge: 7, dots: 0, chair: 4 };

  for (const p of P.PLACES) if (solidP[p.k]) put('_' + p.k, p.x, p.y - 8, solidP[p.k]);

  // more scrub where there's more of it: spinifex on the sandhills, saltbush on the flats
  for (let i = 0, n = 0; i < 6000 && n < 620; i++) {
    const x = 4000 + rnd() * 2900,
      y = 30 + rnd() * (H - 40),
      L = land(x, y),
      q = road(x, y);
    if (L > 2 && q.d > q.w + 8 && lake(x, y) > 1.05 && !strip(x, y, 6)) {
      put(L === 3 ? 'spin' : 'salt', x, y, 0);
      n++;
    }
  }

  // Merv's cows, and the bits and pieces round each place
  for (let i = 0, n = 0; i < 400 && n < 16; i++) {
    const x = 2450 + rnd() * 1560,
      y = 1420 + rnd() * 460;
    if (land(x, y) === 1 && road(x, y).d > 60 && things.every((t) => hyp(t.x - x, t.y - y) > 34)) {
      put('graze', x, y, 7);
      n++;
    }
  }

  for (let x = 4990; x < 5560; x += 62) for (const y of [1236, 1306]) put('cone', x, y, 0);

  // the power line: it comes out of town, gets as far as the lake turn-off, and gives up
  const poles = [];

  for (let i = main.findIndex((p) => p[0] >= 5740); i < main.length - 6; i += 13) {
    const [x, y] = [main[i][0], main[i][1] - 58];
    if (road(x, y).d > 24) {
      put('pole', x, y, 3);
      poles.push([x, y]);
    }
  }

  const caps = P.CAPS.map(([x, y], i) => ({ x, y, i }));

  Object.assign(trip, { things, cells, COLS, ROWS, lake, strip, poles, caps });
};
