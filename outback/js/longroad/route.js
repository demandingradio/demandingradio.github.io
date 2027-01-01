// Outback: the lie of the land on the long road: its bends, the railway, the river, the fences, and what sort of country it is where. (The numbers are in js/data/longroad.js.)
P.parts.longroad.route = (trip) => {
  const { S } = trip,
    { hyp, clamp, hash, LONG } = P;

  const W = LONG.W,
    H = 2000,
    X = (s) => W - s, // home’s at the right, and town’s away to the left
    wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  const ID = 'longwater',
    NAME = LONG.name,
    KM = LONG.km,
    HOME = [X(96), 1080],
    TOWN = [80, 1000],
    DIR = -1,
    TANK = 118000; // she does better on a long straight run: there and back is about two thirds of a tank

  trip.sd = 177;

  const rnd = () => {
    trip.sd = (trip.sd + 0x6d2b79f5) >>> 0;
    let t = Math.imul(trip.sd ^ (trip.sd >>> 15), 1 | trip.sd);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // a smooth line through the points, a dot of it every ten
  const curve = (L) => {
    const out = [];
    for (let i = 0; i < L.length - 1; i++) {
      const [a, b, c, d] = [L[Math.max(0, i - 1)], L[i], L[i + 1], L[Math.min(L.length - 1, i + 2)]],
        n = Math.ceil(hyp(c[0] - b[0], c[1] - b[1]) / 10);
      for (let k = 0; k < n; k++) {
        const t = k / n,
          m0 = (c[1] - a[1]) / (c[0] - a[0] || 1),
          m1 = (d[1] - b[1]) / (d[0] - b[0] || 1),
          w = c[0] - b[0],
          t2 = t * t,
          t3 = t2 * t;
        out.push([b[0] + w * t, (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * w * m0 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * w * m1]);
      }
    }
    out.push(L.at(-1));
    return out.map(([s, y]) => [X(s), y]);
  };

  const main = curve(LONG.bends),
    rail = curve(LONG.rail);

  // how far down the road is, and the railway, at every step across
  const down = (line) => {
      const out = new Float32Array(W + 1);
      let j = 0;
      for (let x = W; x >= 0; x--) {
        while (j < line.length - 2 && line[j + 1][0] > x) j++;
        const a = line[j],
          b = line[j + 1];
        out[x] = x > line[0][0] ? -999 : a[1] + (b[1] - a[1]) * clamp((a[0] - x) / (a[0] - b[0] + 0.001), 0, 1);
      }
      return out;
    },
    roadY = down(main),
    railY = down(rail);

  // short tracks to the places worth stopping at
  const tracks = LONG.places.map((p) => {
    const x = X(p.s),
      y = roadY[x],
      n = Math.ceil(Math.abs(p.y - y) / 10),
      out = [];
    for (let i = 0; i <= n; i++) out.push([x + Math.sin((i / n) * 3) * 9, y + ((p.y + 22 - y) * i) / n]);
    return out;
  });

  const lines = [{ p: main, w: 17 }, ...tracks.map((p) => ({ p, w: 8 }))];

  // ---------- the river: a wide one, and it’s come up over the road ----------
  const V = LONG.river,
    river = (y) => X(V.s) + Math.sin((y - V.y) / 310) * 70 + Math.sin((y - V.y) / 120) * 16,
    half = (y) => V.half + Math.sin(y / 170 + 1) * 14 + Math.sin(y / 47) * 5,
    // and the same river again, a glimpse of it, up beyond the houses as you come in
    bank = (x) => clamp((1500 - x) / 900, 0, 1) * 900 - 40 + Math.sin(x / 130) * 12;

  // ---------- which country this is ----------
  const NAMES = LONG.country.map((q) => q[1]),
    country = (x) => {
      const s = W - x;
      let n = 0;
      while (n < LONG.country.length - 1 && LONG.country[n + 1][0] <= s) n++;
      return n;
    };

  const DAMS = LONG.dams.map(([s, y, a, b]) => ({ x: X(s), y, a, b })),
    // 1 at the edge of the nearest dam, less in it, more out of it
    dam = (x, y) => {
      let m = 9;
      for (const d of DAMS) if (Math.abs(d.x - x) < d.a * 2) m = Math.min(m, hyp((x - d.x) / d.a, (y - d.y) / d.b));
      return m;
    },
    // the channel that waters the fruit: how far you are from the middle of it
    channel = (x, y) => (x < X(28900) && x > X(33700) ? Math.abs(y - roadY[x | 0] - 92) + Math.max(0, 70 - Math.min(X(28900) - x, x - X(33700))) / 6 : 999);

  // ---------- which bit of road is nearest, kept by squares so it’s quick to ask ----------
  const C = 128,
    NX = Math.ceil(W / C),
    NY = Math.ceil(H / C),
    grid = Array.from({ length: NX * NY }, () => []);

  lines.forEach((L, l) => {
    for (let i = 0; i < L.p.length - 1; i++) {
      const a = clamp((L.p[i][0] / C) | 0, 0, NX - 1),
        b = clamp((L.p[i][1] / C) | 0, 0, NY - 1);
      for (let j = Math.max(0, b - 1); j <= Math.min(NY - 1, b + 1); j++)
        for (let k = Math.max(0, a - 1); k <= Math.min(NX - 1, a + 1); k++) grid[j * NX + k].push(l, i);
    }
  });

  const road = (x, y) => {
    const G = grid[clamp((y / C) | 0, 0, NY - 1) * NX + clamp((x / C) | 0, 0, NX - 1)];
    let d = 999,
      w = 17,
      l = -1,
      i = 0,
      e = 999;
    for (let q = 0; q < G.length; q += 2) {
      const L = lines[G[q]],
        a = L.p[G[q + 1]],
        b = L.p[G[q + 1] + 1],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy + 0.001), 0, 1),
        u = hyp(x - a[0] - dx * t, y - a[1] - dy * t);
      if (u - L.w < e) {
        e = u - L.w;
        d = u;
        w = L.w;
        l = G[q];
        i = G[q + 1];
      }
    }
    return { d, w, l, i };
  };

  const off = (i, m) => {
      const a = main[Math.max(0, i - 4)],
        b = main[Math.min(main.length - 1, i + 4)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        q = hyp(dx, dy);
      return [main[i][0] + (dy / q) * m, main[i][1] - (dx / q) * m];
    },
    at = (x) => main.findIndex((p) => p[0] <= x);

  // ---------- fences ----------
  const segs = [];

  for (const [s0, s1, side] of LONG.fences)
    for (let s = s0; s < s1; s += 34) {
      const p = [X(s), X(Math.min(s1, s + 34))].map((x) => [x, roadY[x] + side * 58]);
      if (p.every(([x, y]) => dam(x, y) > 1.3 && Math.abs(y - railY[x]) > 16 && road(x, y).l < 1)) segs.push([...p[0], ...p[1]]);
    }

  // the barrier, until there’s a bridge
  const shut = [[X(V.s - V.half - 96), V.y - 34, X(V.s - V.half - 96), V.y + 34]],
    all = segs.concat(shut),
    wire = () => (S.bridge ? segs : all);

  Object.assign(trip, {
    ID,
    NAME,
    KM,
    HOME,
    TOWN,
    DIR,
    TANK,
    PLACES: LONG.places.map((p) => ({ ...p, x: X(p.s) })),
    SIGNS: LONG.signs.map(([s, y, w, a]) => [X(s), y, w, a]),
    hyp,
    clamp,
    hash,
    W,
    H,
    X,
    wrap,
    rnd,
    main,
    rail,
    roadY,
    railY,
    tracks,
    lines,
    V,
    river,
    half,
    bank,
    NAMES,
    country,
    dam,
    channel,
    road,
    off,
    at,
    segs,
    shut,
    wire,
  });
};
