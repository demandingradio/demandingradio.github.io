// Outback: the river over the road: the light moving on it, sticks going past; and the bridge, once there is one.
P.parts.longroadDraw.crossing = (picture) => {
  const { box, can, hash, OUT, R, S } = picture,
    { V } = R,
    MID = R.river(V.y);

  // ---------- the bridge: timber on steel, painted once ----------
  const L = Math.round(V.half + 52),
    long = L * 2,
    deckY = V.deck;

  let deck = null;

  const deckIm = () => {
    if (deck) return deck;
    const [c, g] = can(long, deckY * 2 + 26),
      h = deckY * 2;
    // the piles, and the steel under the near edge
    for (let x = 22; x < long - 12; x += 44) {
      box(g, x, h - 2, 11, 28, OUT);
      box(g, x + 1, h - 2, 9, 27, '#6b4d3c');
      box(g, x + 1, h - 2, 3, 27, '#a07a58');
    }
    box(g, 0, 0, long, h + 7, OUT);
    box(g, 0, h, long, 6, '#9a4a38');
    box(g, 0, h, long, 1, '#d98a62');
    // planks, all across it, and running boards for the wheels
    for (let x = 0; x < long; x += 6) {
      const k = hash(x, 5);
      box(g, x, 1, 5, h - 1, k > 0.7 ? '#cda274' : k > 0.35 ? '#c09468' : '#b2865c');
      box(g, x, 1, 1, h - 1, '#dcb78c');
      for (let q = 0; q < 3; q++) box(g, x + 1 + hash(x, q) * 3, 3 + hash(x, q + 9) * (h - 8), 1, 3, '#94704c');
    }
    for (const y of [deckY - 12, deckY + 5]) {
      box(g, 0, y, long, 7, '#d9b388');
      box(g, 0, y, long, 1, '#efd2a8');
      box(g, 0, y + 6, long, 1, '#8f6a4a');
      for (let x = (y * 7) % 50; x < long; x += 58) box(g, x, y, 1, 7, '#8f6a4a');
      for (let x = 4; x < long; x += 29) box(g, x, y + 2, 1, 1, '#5b4a45');
    }
    return (deck = c);
  };

  const STICK = Array.from({ length: 16 }, (_, i) => ({
    y: hash(i, 71) * R.H,
    o: (hash(i, 72) - 0.5) * 1.5,
    l: (4 + hash(i, 73) * 8) | 0,
    v: 20 + hash(i, 74) * 18,
  }));

  function flood(g, vw, vh, cx, cy) {
    if (R.x > MID - 900 && R.x < MID + 900) {
      const at = (i, v, n) => {
        const y = ((((hash(i, 61) * (vh + 60) + picture.time * v - cy) % (vh + 60)) + vh + 60) % (vh + 60)) - 30,
          wy = y + cy;
        return [R.river(wy) + (hash(i, n) - 0.5) * 1.8 * R.half(wy) - cx, y];
      };
      for (let i = 0; i < 90; i++) {
        const [x, y] = at(i, 20 + hash(i, 5) * 18, 62),
          b = Math.sin(picture.time * 1.7 + i * 1.7);
        if (b < -0.1) continue;
        g.fillStyle = b > 0.6 ? '#e4f0ea' : '#a9c8c8';
        g.fillRect(x | 0, y | 0, (3 + hash(i, 9) * 9) | 0, 1);
      }
      // the edge of it, coming and going
      for (let y = 0; y < vh; y++) {
        const wy = y + cy;
        if (hash(wy, 8) < 0.45) continue;
        const m = R.river(wy) - cx,
          w = R.half(wy) - 3 + Math.sin(picture.time * 1.2 + wy * 0.35) * 2;
        g.fillStyle = '#e8dcc4';
        g.fillRect(Math.round(m - w), y, 4, 1);
        g.fillRect(Math.round(m + w - 4), y, 4, 1);
      }
      for (const s of STICK) {
        const wy = (s.y + picture.time * s.v) % R.H,
          y = wy - cy;
        if (y < -9 || y > vh + 9) continue;
        const x = R.river(wy) + s.o * R.half(wy) * 0.6 - cx,
          r = Math.sin(picture.time * 0.7 + s.l) * 2;
        for (let i = 0; i < s.l; i++) box(g, Math.round(x + i), Math.round(y + i * r * 0.2), 2, 2, i % 3 ? '#4d342c' : '#8a6248');
      }
      picture.works(g, cx, cy);
    }
    // a bit of light on the dams, and on the river by the town
    for (const q of P.LONG.dams) {
      const x0 = R.X(q[0]) - cx,
        y0 = q[1] - cy;
      if (x0 < -140 || x0 > vw + 140 || y0 < -60 || y0 > vh + 60) continue;
      for (let i = 0; i < 12; i++) {
        const o = Math.sin(picture.time * 1.5 + i * 2.1),
          u = hash(i, 31) * 6.28,
          m = Math.sqrt(hash(i, 32)) * 0.8;
        g.fillStyle = '#d9ece6';
        if (o > 0.2) g.fillRect((x0 + Math.cos(u) * m * q[2]) | 0, (y0 + Math.sin(u) * m * q[3]) | 0, o > 0.7 ? 6 : 3, 1);
      }
    }
    if (cx < 1500)
      for (let i = 0; i < 60; i++) {
        const x = cx + ((hash(i, 41) * (vw + 40) + picture.time * 7) % (vw + 40)),
          e = R.bank(x) - 6,
          y = cy + hash(i, 42) * vh,
          o = Math.sin(picture.time * 1.6 + i);
        if (y > e || o < 0.1) continue;
        g.fillStyle = o > 0.7 ? '#e4f0ea' : '#a9c8c8';
        g.fillRect((x - cx) | 0, (y - cy) | 0, o > 0.6 ? 8 : 4, 1);
      }
  }

  // where the water is, for the light: it’s too brown for that to be worked out from its colour
  picture.waters = (q, cx, cy, vw, vh) => {
    if (R.x < MID - 900 || R.x > MID + 900) return;
    for (let y = 0; y < vh; y++) {
      const wy = y + cy,
        w = R.half(wy) - 3;
      q.fillRect(Math.round(R.river(wy) - w - cx), y, Math.round(w * 2), 1);
    }
    // not where the deck is
    const from = S.bridge ? 0 : S.works > 2 ? L - 6 : 0;
    if (S.bridge || S.works > 2) q.clearRect(Math.round(MID - L + from - cx), V.y - deckY - cy, long - from, deckY * 2 + 7);
  };

  // its rails, far side and near side, as [how far down, what draws it], to go in among everything else that stands
  const rails = (box, cx, cy) => [
    ...[V.y - deckY + 3, V.y + deckY + 1].map((y) => [
      y,
      () => {
        const x0 = Math.round(MID - L - cx),
          y0 = y - cy;
        for (const [h, c] of [
          [13, '#fff6e0'],
          [7, '#e4d6b8'],
        ]) {
          box(x0, y0 - h - 1, long, 4, OUT);
          box(x0, y0 - h, long, 2, c);
        }
        for (let x = 0; x <= long; x += 22) {
          box(x0 + x - 1, y0 - 19, 5, 20, OUT);
          box(x0 + x, y0 - 16, 1, 16, '#fffaf0');
          box(x0 + x + 1, y0 - 16, 1, 16, '#e8d3a8');
          box(x0 + x + 2, y0 - 16, 1, 16, '#a5825c');
          box(x0 + x, y0 - 18, 3, 2, '#ffffff');
        }
      },
    ]),
  ];

  Object.assign(picture, { deckIm, flood, rails, MID });
};
