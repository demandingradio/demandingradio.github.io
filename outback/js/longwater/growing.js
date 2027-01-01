// Outback: what grows in Longwater and what’s been put along its streets: avenues, gums down the banks, the park, fences and lamps. The same every time, from dice of its own.
P.parts.longwater.growing = (place) => {
  const { H, half, hit, hyp, L, lots, mid, N, path, solid, street, W, wet } = place,
    rnd = P.dice(4711),
    things = [],
    lamps = [];

  // how much room its foot takes up: [half as wide, how deep]; nothing here: you walk straight past
  const ROOM = {
      river: [8, 7],
      mallee: [6, 6],
      plane: [5, 6],
      jacaranda: [5, 6],
      willow: [8, 7],
      palm: [5, 6],
      pine: [7, 7],
      poplar: [4, 5],
      orange: [6, 6],
      lamp: [3, 5],
      bench: [15, 7],
      tub: [9, 7],
      hedge: [27, 7],
      picket: [29, 5],
      rotunda: [46, 24],
      fountain: [40, 24],
      soldier: [15, 10],
      swings: [30, 6],
      slide: [22, 6],
      market: [34, 16],
      watertower: [28, 12],
      phone: [11, 9],
      letters: [7, 7],
      welcome: [58, 8],
      caravan: [32, 12],
      fire: [9, 6],
      signal: [3, 5],
    },
    put = (k, x, y, v = rnd()) => {
      const t = { k, x: Math.round(x), y: Math.round(y), v };
      things.push(t);
      const [w, d] = ROOM[k] || (/shrub|reeds|roses/.test(k) ? [0, 0] : [22, 12]);
      if (w) solid(t.x, t.y, w, d);
      if (k === 'lamp') lamps.push(t);
      return t;
    };

  // is there room to grow here: r is how far from anything solid
  const zone = (x, y, m = 0) => N.zones.some(([k, a, b, c, d]) => k !== 'field' && x > a - m && x < c + m && y > b - m && y < d + m),
    behind = (x, y, r) => lots.some((q) => x > q.x - r && x < q.x + q.w + r && y > q.y - q.h - 4 && y < q.y + 16),
    clear = (x, y, r = 14) =>
      x > 14 &&
      x < W - 14 &&
      street(x, y) > 14 &&
      path(x, y) > 9 + r * 0.5 &&
      wet(x, y) < -8 &&
      !zone(x, y, 6) &&
      !behind(x, y, 8) &&
      !hit(x, y, r) &&
      !hit(x, y + 8, r) &&
      N.bridges.every(([a, w]) => Math.abs(x - a) > w + r + 6 || Math.abs(y - N.river.y) > 210);

  for (const [k, x, y] of N.props) put(k, x, y, 0);

  for (const [x, y] of N.cars) solid(x, y, 25, 8);

  // the saleyards, all rails
  {
    const [x0, y0, nx, ny, w, d] = N.pens;
    solid(x0 + (nx * w) / 2, y0 + ny * d, (nx * w) / 2, ny * d);
  }

  // front fences, with a gap for the gate
  for (const q of lots)
    if (q.home)
      for (const x of [q.door - 47, q.door + 47]) {
        put(q.v % 2 ? 'hedge' : 'picket', x, q.y + 19, 0);
      }

  // lamps down both sides of the big streets, and along the river
  for (let x = 70; x < W - 40; x += 160) {
    if (street(x, 731) > -4 && Math.abs(x - 4110) > 70) put('lamp', x, 731);
    if (Math.abs(x + 60 - 2350) > 50 && Math.abs(x + 60 - N.ute[0]) > 80) put('lamp', x + 60, 810);
  }
  for (let x = 130; x < W; x += 230) {
    for (const y of [371, 1471]) if (N.streets.every((s) => s[1] !== s[3] || Math.abs(x - s[1]) > s[5] + 9)) put('lamp', x, y);
    for (const s of [-1, 1]) {
      const y = mid(x) + s * (half(x) + 34);
      if (N.bridges.every(([a, w]) => Math.abs(x - a) > w + 20) && !zone(x, y, 10) && !hit(x, y, 12) && !hit(x, y - 40, 12)) put('lamp', x, y);
    }
  }

  // Main Street: tubs of flowers between the shops, and planes all along the river side
  for (const q of lots)
    if (q.y === 700 && q.k !== 'servo' && q.w > 80)
      for (const x of [q.x + 9, q.x + q.w - 9]) if (Math.abs(x - q.door) > 26 && !hit(x, 711, 12)) put('tub', x, 709);
  for (let x = 90; x < W; x += 128) if (clear(x, 878, 22)) put('plane', x, 878 + rnd() * 6);

  // Church Street: jacarandas; Station Street: planes and gums
  for (let x = 60, i = 0; x < W; x += 116, i++) {
    if (clear(x, 505, 16)) put(i % 3 === 1 ? 'plane' : 'jacaranda', x, 505 + rnd() * 6);
    if (clear(x + 40, 1612, 16)) put(i % 3 ? 'plane' : 'poplar', x + 40, 1612 + rnd() * 8);
  }

  // the park
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283 + 0.3,
      x = 2010 + Math.cos(a) * 215,
      y = 218 + Math.sin(a) * 112;
    if (clear(x, y, 10)) put(i % 5 === 2 ? 'pine' : 'palm', x, y);
  }
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283,
      x = 2010 + Math.cos(a) * 82,
      y = 196 + Math.sin(a) * 48;
    if (path(x, y) > 12 && !hit(x, y, 6)) put('roses', x, y);
  }
  for (const x of [2592, 2964]) put('pine', x, 338);

  // down both banks: gums and willows, a bit unevenly, with somewhere to see the water between them
  for (let x = 40; x < W; x += 104) {
    for (const s of [-1, 1]) {
      const a = x + rnd() * 60,
        y = mid(a) + s * (half(a) + (s < 0 ? 15 : 22) + rnd() * 9);
      // not in front of the market, the boats or the fountain
      if (s < 0 && ((a > 2660 && a < 3080) || (a > 1590 && a < 1740) || (a > 2050 && a < 2240))) continue;
      if (rnd() < 0.86 && clear(a, y, 26)) put(rnd() < 0.27 ? 'willow' : 'river', a, y);
    }
  }
  for (let x = 6; x < W; x += 15)
    for (const s of [-1, 1]) {
      const a = x + rnd() * 10;
      if (rnd() < 0.5 && !N.bridges.some(([b, w]) => Math.abs(a - b) < w + 14) && !(s < 0 && a > 1700 && a < 2010))
        put('reeds', a, mid(a) + s * (half(a) - 1 + rnd() * 7) + (s < 0 ? 0 : 5));
    }

  // seats along the river walk
  for (let x = 220; x < W; x += 310)
    for (const s of [-1, 1]) {
      const y = s < 0 ? 890 : 1296;
      if (clear(x, y, 18)) put('bench', x, y);
    }

  // the top of town, where the houses stop
  for (let i = 0; i < 230; i++) {
    const x = rnd() * W,
      y = 52 + rnd() * 190;
    if (x > 1716 && x < 2310) continue;
    if (clear(x, y, 34)) put(rnd() < 0.5 ? 'river' : rnd() < 0.6 ? 'mallee' : 'plane', x, y);
  }

  // out the back, between the rows; and the lawns
  for (const [n, y0, y1, L0] of [
    [150, 452, 590, ['orange', 'shrub', 'shrub', 'plane', 'hedge']],
    [110, 1546, 1640, ['shrub', 'orange', 'mallee', 'shrub']],
    [120, 1300, 1430, ['shrub', 'mallee', 'orange', 'plane', 'shrub']],
    [90, 842, 960, ['roses', 'shrub']],
    [70, 1220, 1300, ['shrub', 'roses']],
    [60, 90, 330, ['shrub', 'roses']],
  ])
    for (let i = 0; i < n; i++) {
      const x = rnd() * W,
        y = y0 + rnd() * (y1 - y0),
        k = L0[(rnd() * L0.length) | 0];
      if (clear(x, y, /shrub|roses/.test(k) ? 10 : 26)) put(k, x, y);
    }

  // over the line it’s paddocks again
  for (let x = 60; x < W; x += 90 + rnd() * 190) put(rnd() < 0.7 ? 'mallee' : 'river', x, 2000 + rnd() * 60);

  things.sort((a, b) => a.y - b.y);
  Object.assign(L, { things, lamps, H });
  Object.assign(place, { things, lamps });
};
