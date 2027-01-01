// Outback: the lie of the station: how big it is, the fences and the gate, and everything standing about (trees, tanks, the dam, the yard).
P.parts.station.ground = (station) => {
  const { seed } = station;

  const rnd = P.dice(seed >>> 0);

  const T = 16,
    W = 132,
    H = 54,
    L = 4 * T,
    R = 128 * T,
    TOP = 6 * T,
    BOT = 49 * T,
    MID = 66 * T,
    GY = 26 * T,
    GH = 46,
    GC = GY + GH / 2,
    N = 706,
    YL = 58 * T,
    YR = 74 * T;

  const { clamp, hyp } = P;

  const side = (x) => (x < MID ? 0 : 1),
    zone = (x) => (x < YL ? 0 : x < YR ? 1 : 2);

  // ---------- things standing about: [kind, x, y (its foot), how wide its foot is] ----------
  const things = [],
    put = (k, x, y, r) => things.push({ k, x, y, r, v: rnd() });

  put('mill', 700, 215, 12);

  put('tank', 765, 222, 26);

  put('trough', 825, 262, 17);

  // the yard between the paddocks: everything comes in one gate, past the shed, and out the other
  const yard = { shed: [1010, 398, 150, 46], work: [1136, 398, 60, 40], home: [1108, 622, 112, 46], ute: [985, 530, 84, 20], board: [1062, 516, 24, 7] },
    walls = Object.values(yard);

  const dam = { x: 1660, y: 250, a: 118, b: 52 };

  const young = [];

  const clear = (x, y, d) =>
    things.every((t) => hyp(t.x - x, t.y - y) > d + (t.r > 12 ? 40 : 0)) &&
    hyp((x - dam.x) / (dam.a + 44), (y - dam.y) / (dam.b + 44)) > 1 &&
    Math.abs(x - MID) > 176 &&
    !(Math.abs(y - GC) < 80 && Math.abs(x - MID) < 400);

  for (let i = 0, n = 0; i < 900 && n < 26; i++) {
    const x = L + 40 + rnd() * (R - L - 80),
      y = TOP + 44 + rnd() * (BOT - TOP - 70);
    if (clear(x, y, 88)) {
      put('mulga', x, y, 6);
      n++;
    }
  }

  for (const [x, y] of [
    [1560, 178],
    [1622, 170],
    [1706, 172],
    [1772, 190],
    [1530, 226],
  ])
    put('gum', x, y, 7);

  for (let i = 0, n = 0; i < 2000 && n < 120; i++) {
    const x = L + 16 + rnd() * (R - L - 32),
      y = TOP + 26 + rnd() * (BOT - TOP - 40);
    if (clear(x, y, 34)) {
      put('salt', x, y, 0);
      n++;
    }
  }

  for (const [x, y] of [
    [420, 560],
    [1390, 600],
    [1880, 420],
  ])
    if (clear(x, y, 20)) put('log', x, y, 9);

  for (let i = 0; i < 90; i++) {
    const o = rnd(),
      x = rnd() * W * T,
      y = o < 0.5 ? 20 + rnd() * (TOP - 34) : BOT + 26 + rnd() * (H * T - BOT - 24);
    put(rnd() < 0.4 ? 'mulga' : 'salt', x, y, 0);
  }

  const solid = things.filter((t) => t.r);

  for (let i = 0, n = 0; i < 4000 && n < 150; i++) {
    const x = L + 18 + rnd() * (R - L - 36),
      y = TOP + 28 + rnd() * (BOT - TOP - 44);
    if (clear(x, y, 26) && young.every((t) => hyp(t.x - x, t.y - y) > 26)) {
      young.push({ k: n % 5 === 4 ? 'sapling' : n % 5 === 3 ? 'bloom' : 'salt', x, y, r: 0, v: rnd(), at: 0.06 + (0.9 * n) / 150 });
      n++;
    }
  } // what comes back as the country's rested

  Object.assign(station, { rnd, T, W, H, L, R, TOP, BOT, MID, GY, GH, GC, N, YL, YR, clamp, hyp, side, zone, things, yard, walls, dam, young, solid });
};
