// Outback: the lie of Longwater: where the river is, which bits are street, and what you can’t walk through. (The town itself is written down in js/data/longwater.js.)
P.parts.longwater.lie = (place) => {
  const { hyp, clamp } = P,
    N = P.LONGWATER,
    { W, H } = N;

  const L = { W, H, name: N.name, ute: N.ute, vx: 0, vy: 0 };

  // the river goes along the middle, not quite straight
  const mid = (x) => N.river.y + Math.sin(x / 610 + 0.6) * 26 + Math.sin(x / 233) * 9,
    half = (x) => N.river.half + Math.sin(x / 340 + 2) * 10 + Math.sin(x / 71) * 3,
    bridge = (x, m = 0) => N.bridges.find(([a, w]) => Math.abs(x - a) < w + m),
    // how far into the river this is: over 0 is wet
    wet = (x, y) => half(x) - Math.abs(y - mid(x));

  // the buildings, each with its foot, its size and its door
  const lots = N.lots.map(([k, x, y, name, say, o], i) => {
    const [w, h, d] = k === 'shop' ? [o.w, o.two ? 122 : 84, o.w >> 1] : N.sizes[k],
      home = k === 'villa';
    return { k, x, y, w, h, door: x + d, o, v: home ? name : 0, name: home ? '' : name, say: home ? N.knocks[i % N.knocks.length] : say, home };
  });

  // the streets, as [x0, y0, x1, y1, half as wide, 1 if it goes across]
  const streets = N.streets.map(([, x0, y0, x1, y1, w]) => ({ x0, y0, x1, y1, w, across: y0 === y1 ? 1 : 0 })),
    // how far outside a street’s edge this is (under 0: you’re on it)
    kerb = (s, x, y) => (s.across ? Math.max(Math.abs(y - s.y0) - s.w, s.x0 - x, x - s.x1) : Math.max(Math.abs(x - s.x0) - s.w, s.y0 - y, y - s.y1)),
    street = (x, y) => {
      let m = 999;
      for (const s of streets) m = Math.min(m, kerb(s, x, y));
      return m;
    };

  // the gravel walks
  const path = (x, y) => {
    let m = 999;
    for (const p of N.paths)
      for (let i = 1; i < p.length; i++) {
        const [ax, ay] = p[i - 1],
          [bx, by] = p[i];
        if (x < Math.min(ax, bx) - 40 || x > Math.max(ax, bx) + 40 || y < Math.min(ay, by) - 40 || y > Math.max(ay, by) + 40) continue;
        const dx = bx - ax,
          dy = by - ay,
          u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
        m = Math.min(m, hyp(x - ax - dx * u, y - ay - dy * u));
      }
    return m;
  };

  // solid: things with a foot, [x, y, half as wide, how deep], kept by squares so it’s quick to ask
  const C = 128,
    NX = Math.ceil(W / C),
    grid = new Map(),
    solid = (x, y, w, d) => {
      const q = [x, y, w, d];
      for (let j = Math.floor((y - d - 6) / C); j <= Math.floor((y + 6) / C); j++)
        for (let i = Math.floor((x - w - 8) / C); i <= Math.floor((x + w + 8) / C); i++) {
          const k = j * NX + i;
          if (!grid.has(k)) grid.set(k, []);
          grid.get(k).push(q);
        }
    },
    hit = (x, y, m = 5) => {
      for (const [a, b, w, d] of grid.get(Math.floor(y / C) * NX + Math.floor(x / C)) || []) if (Math.abs(x - a) < w + m && y < b + 3 && y > b - d) return true;
      return false;
    };

  for (const q of lots) solid(q.x + q.w / 2, q.y, q.w / 2 - 2, q.h - 14);

  // out on the wharf
  const [ax, ay, bx, by] = N.wharf,
    deck = (x, y) => x > ax + 5 && x < bx - 5 && y > ay - 40 && y < by - 4;

  L.wall = (x, y) => (wet(x, y) > -5 && !bridge(x, -6) && !deck(x, y)) || hit(x, y);

  Object.assign(place, { L, N, W, H, hyp, clamp, mid, half, bridge, wet, lots, streets, kerb, street, path, solid, hit });
  Object.assign(L, { mid, half, bridge, deck, wet, lots, streets, kerb, street, path });
};
