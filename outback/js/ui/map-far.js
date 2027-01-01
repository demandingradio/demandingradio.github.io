// Outback: the two sheets of the map you get once you’ve been further than Mullock: the long road, and Longwater. The rest of the map (js/ui/map.js) lends its pen.
P.makeFarMap = (S, T, LR, { box, dot5, flag, hut, label, tree, you, OUT, FAINT }) => {
  const { clamp, hash } = P,
    N = P.LONGWATER,
    LONG = P.LONG;

  // the long road’s far too long for the paper, so it’s drawn squashed: up and down is five times bigger than across
  function road(g, b) {
    const X = (x) => b.x + 8 + (x / LR.W) * (b.w - 16),
      Y = (y) => b.y + 18 + (y / LR.H) * (b.h - 40),
      COLOUR = { edge: '#c3cd86', river: '#cfd08c', fruit: '#b3c476', grass: '#cfd48e', wheat: '#eed27c', mallee: '#d6c98a', dunes: '#e8b684', red: '#e6b88a' },
      country = (x) => LR.NAMES[LR.country(x)];
    // a wash of colour for what sort of country it is
    for (let x = 0; x < b.w; x += 2) {
      const c = COLOUR[country(clamp(((x - 8) / (b.w - 16)) * LR.W, 0, LR.W - 1))];
      if (c) for (let y = (x >> 1) % 2; y < b.h; y += 2) box(g, b.x + x, b.y + y, 1, 1, c);
    }
    for (let y = -90; y < LR.H + 90; y += 8) box(g, Math.round(X(LR.river(y))) - 2, Math.round(Y(y)), 5, 1, '#7fb0bc');
    LR.rail.forEach(([x, y], i) => {
      if (y > -60 && y < LR.H + 60 && i % 70 < 34 && i % 5 === 0) box(g, Math.round(X(x)), Math.round(Y(y)), 1, 1, '#6d5f5a');
    });
    for (let i = 0; i < 46; i++) {
      const x = hash(i, 18) * LR.W,
        y = hash(i, 19) * LR.H;
      if (Math.abs(y - LR.roadY[Math.round(x)]) > 170 && Math.abs(x - LR.river(y)) > 500) tree(g, X(x), Y(y), i % 3 ? 0 : 1);
    }
    for (let i = 0; i < LR.main.length; i += 4)
      box(g, Math.round(X(LR.main[i][0])) - 1, Math.round(Y(LR.main[i][1])) - 1, 3, 3, LR.W - LR.main[i][0] < LONG.tar ? '#b0603c' : '#857a80');
    const gone = LONG.places.filter((p) => S.seen['p_' + p.k]);
    for (const p of LONG.places) dot5(g, X(LR.W - p.s), Y(p.y), gone.includes(p));
    const cx = X(LR.river(LONG.river.y)),
      cy = Y(LONG.river.y);
    if (S.bridge) {
      for (const j of [-3, 3]) box(g, Math.round(cx) - 6, Math.round(cy) + j, 13, 1, OUT);
    } else {
      // crossed out
      for (let i = -3; i <= 3; i++) for (const j of [i, -i]) box(g, Math.round(cx) + i, Math.round(cy) + j, 2, 1, '#c9432c');
    }
    hut(g, X(LR.W - 260), Y(1010), 11, '#c9543c');
    hut(g, X(900), Y(930), 15, '#c26e50');
    hut(g, X(300), Y(960), 9, '#737c94');
    label(g, 'Perseverance', X(LR.W - 260), Y(1130), b);
    label(g, N.name, X(700), Y(1090), b);
    label(g, S.bridge ? 'the bridge' : S.works ? 'bridge going up' : 'river over the road', cx, cy + 14, b, S.bridge ? FAINT : '#a5392c');
    for (const p of gone) label(g, p.name.replace(/^The /, ''), X(LR.W - p.s), Y(p.y) + 3, b, FAINT);
    if (T.at === 'drive' && T.road === LR) you(g, X(LR.x), Y(LR.y));
    else you(g, X(T.at === 'longwater' ? 900 : LR.W - 260), Y(960));
  }

  // roofs, by what’s under them
  const ROOF = {
      villa: '#c9705a',
      cathedral: '#737c94',
      cinema: '#e2a83c',
      grocer: '#5c8a50',
      store: '#6fa48c',
      hospital: '#e0503c',
      bank: '#e4cfa6',
      post: '#6fa48c',
      hall: '#6fa48c',
      silos: '#efe4cc',
      shop: '#a86250',
    },
    SAY = {
      cathedral: 'Cathedral',
      school: 'School',
      hospital: 'Hospital',
      cinema: 'Cinema',
      grocer: 'Grocer',
      store: 'Department store',
      post: 'Post',
      hall: 'Town Hall',
      hardware: 'Hardware',
      supplies: 'Supplies',
      woolstore: 'Wool',
      machinery: 'Machinery',
      station: 'Station',
      silos: 'Silos',
      ring: 'Saleyards',
    };

  function town(g, b) {
    const L = T.longwater,
      kx = b.w / L.W,
      ky = b.h / L.H,
      X = (v) => b.x + v * kx,
      Y = (v) => b.y + v * ky;
    for (let x = 0; x < b.w; x++) {
      const wx = x / kx,
        m = L.mid(wx),
        h = L.half(wx);
      for (let y = x % 2; y < b.h; y += 2) if (y / ky < 1960) box(g, b.x + x, b.y + y, 1, 1, '#c9d08e');
      box(g, b.x + x, Math.round(Y(m - h)) - 1, 1, Math.round(h * 2 * ky) + 2, '#5f98a8');
      box(g, b.x + x, Math.round(Y(m - h)), 1, Math.round(h * 2 * ky), '#8fbcc6');
    }
    for (const r of N.rails) for (let x = 0; x < b.w; x++) box(g, b.x + x, Math.round(Y(r)), 1, x % 4 ? 1 : 2, '#7a6a5e');
    for (const s of L.streets) {
      const w = Math.max(2, Math.round(s.w * 2 * (s.across ? ky : kx)));
      if (s.across) box(g, b.x, Math.round(Y(s.y0)) - (w >> 1), b.w, w, '#b9ab98');
      else box(g, Math.round(X(s.x0)) - (w >> 1), Math.round(Y(s.y0)), w, Math.round((s.y1 - s.y0) * ky), '#b9ab98');
    }
    for (const [x, , k] of N.bridges)
      if (k === 'foot') box(g, Math.round(X(x)) - 1, Math.round(Y(L.mid(x) - L.half(x))) - 1, 2, Math.round(L.half(x) * 2 * ky) + 2, '#8a5a3c');
    L.things.forEach((t, i) => {
      if (/river|plane|jaca|willow|pine|palm/.test(t.k) && i % 3 === 0) tree(g, X(t.x), Y(t.y), 0);
    });
    for (const q of L.lots) hut(g, X(q.x + q.w / 2), Y(q.y) - 1, Math.max(4, Math.round(q.w * kx * 0.9)), ROOF[q.k] || '#a86250');
    for (const q of L.lots) if (SAY[q.k]) label(g, SAY[q.k], X(q.x + q.w / 2), Y(q.y) + 1, b);
    // the train
    const V = P.LONGWATER.train;
    box(g, Math.round(X(L.train.left(18))), Math.round(Y(V.foot)) - 2, Math.round((V.x + 220 - L.train.left(18)) * kx), 2, '#9c3530');
    if (T.at === 'longwater' || (T.at === 'room' && T.room.car)) {
      const at = T.at === 'room' ? L.train.spots[T.room.i] : T.me;
      flag(g, X(L.ute[0]), Y(L.ute[1]));
      you(g, X(at.x), Y(at.y));
    }
  }

  return { road, town };
};
