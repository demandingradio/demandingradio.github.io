// Outback: the lie of the land: the main road, the side tracks, the creek, the lake and the airstrip, the gates and fences, and which road you’re nearest.
P.parts.road.route = (trip) => {
  const { S } = trip;

  const { hyp, clamp, hash } = P;

  const W = 7200,
    H = 2000,
    wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // which road this is, and its two ends
  const ID = 'town',
    NAME = 'Mullock',
    KM = 40,
    HOME = [96, 1180],
    TOWN = [7120, 1080],
    DIR = 1, // town is to the right
    TANK = 36000; // how far a tank of petrol goes

  trip.sd = 77;

  const rnd = () => {
    trip.sd = (trip.sd + 0x6d2b79f5) >>> 0;
    let t = Math.imul(trip.sd ^ (trip.sd >>> 15), 1 | trip.sd);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---------- the lie of the land ----------
  const curve = (P0, gap = 10) => {
    const out = [];
    for (let i = 0; i < P0.length - 1; i++) {
      const a = P0[Math.max(0, i - 1)],
        b = P0[i],
        c = P0[i + 1],
        d = P0[Math.min(P0.length - 1, i + 2)],
        n = Math.ceil(hyp(c[0] - b[0], c[1] - b[1]) / gap);
      for (let k = 0; k < n; k++) {
        const t = k / n,
          f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
        out.push([f(0), f(1)]);
      }
    }
    out.push(P0.at(-1));
    return out;
  };

  const main = curve([
    [0, 1180],
    [240, 1180],
    [540, 1170],
    [860, 1000],
    [1200, 920],
    [1530, 1060],
    [1880, 1180],
    [2280, 1010],
    [2620, 650],
    [3040, 510],
    [3440, 690],
    [3740, 1050],
    [4140, 1300],
    [4600, 1270],
    [4960, 1000],
    [5360, 830],
    [5800, 910],
    [6240, 1100],
    [6700, 1080],
    [7000, 1080],
    [7200, 1080],
  ]);

  const tracks = [
    [
      [720, 1080],
      [740, 1200],
      [780, 1300],
    ],
    [
      [1500, 1050],
      [1440, 1300],
      [1310, 1600],
    ],
    [
      [1790, 1160],
      [1790, 900],
      [1900, 560],
    ],
    [
      [2760, 590],
      [2850, 430],
      [2890, 280],
    ],
    [
      [3040, 510],
      [3200, 380],
      [3320, 240],
    ],
    [
      [3560, 830],
      [3650, 700],
      [3640, 590],
    ],
    [
      [4500, 1280],
      [4470, 1120],
      [4430, 970],
    ],
    [
      [4560, 1280],
      [4640, 1450],
      [4710, 1650],
    ],
    [
      [4890, 1050],
      [5040, 1200],
      [5200, 1290],
    ],
    [
      [5800, 910],
      [5880, 1200],
      [5920, 1500],
    ],
    [
      [6040, 1010],
      [6200, 820],
      [6320, 600],
    ],
  ].map((p) => curve(p));

  const dotTrack = curve([
    [2240, 1030],
    [2350, 1130],
    [2700, 1290],
    [3180, 1390],
    [3700, 1430],
    [4060, 1370],
    [4240, 1300],
  ]);

  const lines = [{ p: main, w: 17 }, ...tracks.map((p) => ({ p, w: 8 })), { p: dotTrack, w: 9 }];

  const creek = (y) => 1890 + Math.sin(y / 260) * 85 + Math.sin(y / 97) * 22,
    HOLE = { x: creek(420), y: 420, a: 96, b: 46 }, // how wide the creek is, each side of its middle: a trickle, then a river. (P.FLOOD is when it's too deep to cross)
    sheet = (y) => {
      const L = S.creek || 0;
      return L < 0.35 ? 0 : 24 + 92 * (L / P.FLOOD) ** 2 + Math.sin(y / 31) * 5 + Math.sin(y / 13 + 2) * 2.5;
    },
    LAKE = { x: 5950, y: 1650, a: 440, b: 215 },
    STRIP = [4960, 1240, 5560, 1300];

  // five sorts of country between here and town: 0 the red, 1 Dot and Merv's grass, 2 the stony rise, 3 the sandhills, 4 the pale flats by the lake
  const roadY = new Float32Array(W + 1);

  {
    let j = 0;
    for (let x = 0; x <= W; x++) {
      while (j < main.length - 2 && main[j + 1][0] < x) j++;
      const a = main[j],
        b = main[j + 1];
      roadY[x] = a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0] + 0.001), 0, 1);
    }
  }

  const land = (x, y, wob = 0) => {
    if (x > 2350 && x < 4080 && y > roadY[x | 0] + 62 + Math.abs(roadY[Math.min(W, (x | 0) + 20)] - roadY[Math.max(0, (x | 0) - 20)]) * 0.55) return 1;
    const s = 1 - hyp((x - 3080) / 800, (y - 230) / 350) + wob;
    if (s > 0) return 2;
    const p = 1 - hyp((x - 6020) / 860, (y - 1330) / 900) + wob,
      d = 1 - hyp((x - 4640) / 600, (y - 1250) / 1250) + wob;
    return p > 0 && p > d - 0.1 + wob * 1.6 ? 4 : d > 0 ? 3 : 0;
  };

  // which bit of road is nearest, kept by squares so it's quick to ask
  const C = 128,
    NX = Math.ceil(W / C),
    NY = Math.ceil(H / C),
    grid = Array.from({ length: NX * NY }, () => []);

  lines.forEach((L, l) => {
    for (let i = 0; i < L.p.length - 1; i++) {
      const [x, y] = L.p[i],
        a = clamp((x / C) | 0, 0, NX - 1),
        b = clamp((y / C) | 0, 0, NY - 1);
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

  // ---------- fences: Dot and Merv's place, all round, with a gate each end ----------
  const off = (i, m) => {
      const a = main[Math.max(0, i - 4)],
        b = main[Math.min(main.length - 1, i + 4)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        q = hyp(dx, dy);
      return [main[i][0] - (dy / q) * m, main[i][1] + (dx / q) * m];
    },
    at = (x) => main.findIndex((p) => p[0] >= x),
    G1 = { x: 2350, y: 1130 },
    G2 = { x: 4080, y: 1366 };

  const fence = (() => {
      const L = [];
      for (let i = at(2380); i < at(4030); i += 5) L.push(off(i, 62));
      return [[2350, 1980], [2350, 1158], null, [2350, 1102], ...L, [4080, 1330], null, [4080, 1400], [4080, 1980]];
    })(),
    segs = [];

  {
    let a = null;
    for (const p of fence) {
      if (a && p) {
        const n = Math.max(1, Math.round(hyp(p[0] - a[0], p[1] - a[1]) / 34));
        for (let k = 0; k < n; k++)
          segs.push([
            a[0] + ((p[0] - a[0]) * k) / n,
            a[1] + ((p[1] - a[1]) * k) / n,
            a[0] + ((p[0] - a[0]) * (k + 1)) / n,
            a[1] + ((p[1] - a[1]) * (k + 1)) / n,
          ]);
      }
      a = p;
    }
  }

  const gates = [
      [G1.x, 1102, G1.x, 1158],
      [G2.x, 1330, G2.x, 1400],
    ],
    dotOpen = () => (S.chats.dot || 0) >= 5 || S.done;

  const wire = () => (dotOpen() ? segs : segs.concat(gates));

  // the last bit of your own fence, along the road as you leave
  const mine = [];

  for (const m of [-58, 58])
    for (let i = 0; i < at(980); i += 4) {
      const a = off(i, m),
        b = off(Math.min(i + 4, main.length - 1), m);
      if (a[0] > 0 && !(m > 0 && a[0] > 660 && a[0] < 820)) mine.push([...a, ...b]);
    }

  Object.assign(trip, {
    ID,
    NAME,
    KM,
    HOME,
    TOWN,
    DIR,
    TANK,
    PLACES: P.PLACES,
    SIGNS: P.SIGNS,
    hyp,
    clamp,
    hash,
    W,
    H,
    wrap,
    rnd,
    main,
    tracks,
    dotTrack,
    lines,
    creek,
    HOLE,
    sheet,
    LAKE,
    STRIP,
    land,
    road,
    off,
    at,
    G1,
    G2,
    segs,
    gates,
    dotOpen,
    wire,
    mine,
  });
};
