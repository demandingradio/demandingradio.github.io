// Outback: everything standing beside the long road, a kind for each kind of country: mulga, spinifex, river gums, mallee, silos and bales, big shady trees and cows, then rows of oranges and vines.
P.parts.longroad.scenery = (trip) => {
  const { bank, channel, clamp, country, dam, H, half, hyp, main, NAMES, PLACES, rail, railY, river, rnd, road, roadY, segs, SIGNS, V, W, X } = trip;

  const things = [],
    COLS = Math.ceil(W / 256),
    ROWS = Math.ceil(H / 256),
    cells = Array.from({ length: COLS * ROWS }, () => []),
    cell = (x, y) => clamp((y / 256) | 0, 0, ROWS - 1) * COLS + clamp((x / 256) | 0, 0, COLS - 1),
    put = (k, x, y, r, v = rnd()) => {
      const t = { k, x, y, r, v };
      things.push(t);
      cells[cell(x, y)].push(t);
      return t;
    },
    // nothing solid closer than m to here
    roomy = (x, y, m) => {
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) for (const t of cells[cell(x + i * 256, y + j * 256)]) if (t.r && hyp(t.x - x, t.y - y) < m) return false;
      return true;
    };

  // how far below the road each has to be, so its leaves don’t hide you
  const TALL = { river: 142, gum: 92, mallee: 74, mulga: 66, dead: 50, plane: 92, jacaranda: 92, palm: 84 };

  // m: how far off the road. Not in water, on the railway, in a fence, over a sign or at one of the places
  const free = (x, y, m, k) => {
    const q = road(x, y),
      under = y - roadY[x | 0];
    if (under > 0 && under < (TALL[k] || 0)) return false;
    return (
      q.d > q.w + m &&
      Math.abs(x - river(y)) > half(y) + 30 &&
      y > bank(x) + 26 &&
      dam(x, y) > 1.25 &&
      channel(x, y) > 16 &&
      Math.abs(y - railY[x | 0]) > 24 &&
      Math.abs(y - roadY[x | 0] - 58) > 9 &&
      Math.abs(y - roadY[x | 0] + 58) > 9 &&
      PLACES.every((p) => hyp(p.x - x, p.y - y) > 96) &&
      !SIGNS.some(([a, b]) => Math.abs(x - a) < 70 && y > b - 30 && y < b + 90)
    );
  };

  // ---------- put there by hand ----------
  const by = (k, s, y, r) => put(k, X(s), y, r);

  // the bridge works
  by('hutch', V.s - 300, 928, 26);
  by('beams', V.s - 262, 1088, 34);
  by('steel', V.s - 420, 1078, 34);
  by('crane', V.s - 226, 934, 24);
  // the train at the silos, and what’s about in the wheat
  by('engine', 16500, 1006, 0);
  for (let i = 0; i < 7; i++) by('hopper', 16594 + i * 75, 1006, 0);
  by('farm', 15000, 990, 44);
  by('poplar', 14900, 980, 5);
  by('poplar', 14872, 988, 5);
  by('poplar', 14844, 980, 5);
  by('mill', 15260, 1262, 7);
  by('header', 18560, 1118, 26);
  by('haystack', 19150, 1060, 26);
  by('haystack', 18330, 1140, 26);
  by('cross', 20210, 895, 4);
  by('cross', 20330, 1026, 4);
  // the green
  by('farm', 23200, 1010, 44);
  by('plane', 23110, 1030, 7);
  by('plane', 23300, 1020, 7);
  by('mill', 24440, 1072, 7);
  by('farm', 27250, 960, 44);
  by('jacaranda', 27140, 980, 7);
  // the fruit
  by('pumphouse', 28896, 1066, 20);
  by('farm', 30200, 850, 44);
  by('palm', 30110, 870, 5);
  by('palm', 30290, 870, 5);
  by('farm', 33000, 960, 44);
  by('jacaranda', 32890, 974, 7);
  // the last of it: an avenue, and the first houses
  for (let s = 33800; s < 35960; s += 120)
    for (const side of [-1, 1]) if (Math.abs(s - 34300) > 90 || side > 0) put('plane', X(s), roadY[X(s)] + (side > 0 ? 104 : -50), 7);
  for (const [s, y] of [
    [34420, 860],
    [34780, 1180],
    [35100, 1190],
    [35420, 1180],
    [35740, 1190],
  ])
    by('farm', s, y, 44);

  for (const p of PLACES) put('_' + p.k, p.x, p.y - 8, { hut: 26, mound: 24, silo: 62, church: 40, stall: 28 }[p.k]);

  // ---------- rows, where somebody’s planted them ----------
  for (let s = 28950; s < 33700; s += 46)
    for (let r = 0; r < 9; r++)
      for (const side of [-1, 1]) {
        const x = X(s),
          y = roadY[x] + side * (76 + r * 44) + (side > 0 ? 62 : 0),
          vines = Math.floor(s / 900) % 2 === (side > 0 ? 1 : 0);
        if (y > 60 && y < H - 60 && y < 1500 && free(x, y, 20) && roomy(x, y, 40) && Math.floor(s / 900) !== Math.floor((s + 46) / 900) - 0.5)
          put(vines ? 'vine' : 'orange', x, y, vines ? 8 : 6);
      }

  // ---------- both sides of the river: gums, as thick as they’ll grow ----------
  for (let y = 40; y < H; y += 46)
    for (const side of [-1, 1])
      for (let n = 0; n < 3; n++) {
        const yy = y + rnd() * 34,
          x = river(yy) + side * (half(yy) + 36 + n * 84 + rnd() * 50);
        if (free(x, yy, 46, 'river') && roomy(x, yy, 50)) put('river', x, yy, 9);
      }
  for (let y = 30; y < H; y += 17)
    for (const side of [-1, 1]) {
      const x = river(y) + side * (half(y) + 4 + rnd() * 12);
      if (rnd() < 0.62 && Math.abs(y - V.y) > 44) put('reeds', x, y, 0);
    }
  for (let x = 20; x < 1500; x += 26) if (bank(x) > 40) put('reeds', x, bank(x) + 6 + rnd() * 8, 0);

  // round each dam, a few to sit under
  for (const [s, y, a, b] of P.LONG.dams)
    for (let i = 0; i < 9; i++) {
      const u = rnd() * 6.283,
        x = X(s) + Math.cos(u) * a * 1.4,
        yy = y + Math.sin(u) * b * 1.7;
      if (i < 4) {
        const k = s < 20000 ? 'mallee' : 'river';
        if (free(x, yy, 30, k) && roomy(x, yy, 60)) put(k, x, yy, 7);
      } else put('reeds', X(s) + Math.cos(u) * a * 1.02, y + Math.sin(u) * b * 1.04 + 4, 0);
    }

  // ---------- and the rest, scattered: [what, how likely, how solid] for each kind of country, and how many tries ----------
  const GROW = {
    red: [
      [
        ['mulga', 0.78, 6],
        ['gum', 0.1, 6],
        ['rock', 0.12, 6],
      ],
      190,
      ['salt', 1],
    ],
    dunes: [
      [
        ['mulga', 0.6, 6],
        ['dead', 0.25, 6],
        ['gum', 0.15, 6],
      ],
      120,
      ['spin', 1.5],
    ],
    flats: [
      [
        ['mulga', 0.55, 6],
        ['gum', 0.45, 6],
      ],
      90,
      ['salt', 1.4],
    ],
    river: [
      [
        ['river', 0.6, 9],
        ['gum', 0.4, 6],
      ],
      120,
      ['salt', 0.4],
    ],
    mallee: [[['mallee', 1, 6]], 420, ['spin', 1.2]],
    wheat: [
      [
        ['bale', 0.72, 7],
        ['gum', 0.28, 6],
      ],
      150,
      ['spin', 0],
    ],
    grass: [
      [
        ['river', 0.3, 9],
        ['gum', 0.2, 6],
        ['graze', 0.36, 7],
        ['bale', 0.14, 7],
      ],
      260,
      ['spin', 0],
    ],
    fruit: [[['gum', 1, 6]], 20, ['spin', 0]],
    edge: [
      [
        ['plane', 0.5, 7],
        ['jacaranda', 0.2, 7],
        ['palm', 0.3, 5],
      ],
      46,
      ['shrub', 1],
    ],
  };

  P.LONG.country.forEach(([s0, name], n) => {
    const s1 = P.LONG.country[n + 1] ? P.LONG.country[n + 1][0] : W,
      [kinds, many, [low, often]] = GROW[name];
    for (let i = 0, got = 0; i < many * 5 && got < many; i++) {
      const x = X(s0 + rnd() * (s1 - s0)) | 0,
        // thicker near the road, where you’ll see it
        y = rnd() < 0.62 ? roadY[x] + (rnd() - 0.5) * 520 : 40 + rnd() * (H - 70);
      let q = rnd();
      const [k, , r] = kinds.find((z) => (q -= z[1]) <= 0) || kinds[0];
      if (y < 40 || y > H - 30 || !free(x, y, 26, k) || !roomy(x, y, name === 'mallee' ? 44 : 60)) continue;
      put(k, x, y, r);
      got++;
    }
    for (let i = 0; i < ((s1 - s0) / 9) * often; i++) {
      const x = X(s0 + rnd() * (s1 - s0)) | 0,
        y = roadY[x] + (rnd() - 0.5) * 700,
        q = road(x, y);
      if (y > 30 && q.d > q.w + 9 && Math.abs(x - river(y)) > half(y) + 24 && y > bank(x) + 20) put(low, x, y, 0);
    }
  });

  // the power line comes out as far as the wheat
  const poles = [];

  for (let i = main.length - 8; i > 0 && main[i][0] < X(14050); i -= 15) {
    const [x, y] = [main[i][0], main[i][1] + 74];
    if (x > X(33760) && road(x, y).d > 24 && Math.abs(y - railY[x | 0]) > 20 && channel(x, y) > 12) {
      put('pole', x, y, 3);
      poles.push([x, y]);
    }
  }

  Object.assign(trip, { things, cells, COLS, ROWS, poles, caps: [], rail, segs, NAMES, country });
};
