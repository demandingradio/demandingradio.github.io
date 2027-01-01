// Outback: what there is to eat, tile by tile. 0 is bare dirt, 1 is as good as it gets.
P.parts.station.feed = (station) => {
  const { clamp, dam, H, hyp, rnd, T, W } = station;

  // ---------- feed: 0 is bare dirt, 1 is as good as it gets ----------
  const feed = new Float32Array(W * H),
    cap = new Float32Array(W * H),
    stale = new Set();

  const inPad = (tx, ty) => tx >= 4 && tx < 128 && ty >= 6 && ty < 49;

  {
    const g = [];
    for (let i = 0; i < 24 * 12; i++) g.push(rnd());
    const at = (x, y) => {
      x = x / 6;
      y = y / 6;
      const i = x | 0,
        j = y | 0,
        u = x - i,
        v = y - j,
        q = (a, b) => g[(b % 12) * 24 + (a % 24)],
        S = (t) => t * t * (3 - 2 * t);
      return (q(i, j) * (1 - S(u)) + q(i + 1, j) * S(u)) * (1 - S(v)) + (q(i, j + 1) * (1 - S(u)) + q(i + 1, j + 1) * S(u)) * S(v);
    };
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const n = at(x, y),
          k = y * W + x;
        cap[k] = clamp(0.62 + n * 0.5, 0.3, 1);
        let v = inPad(x, y) ? (x < 66 ? 0.1 + n * 0.32 : cap[k] * (0.78 + rnd() * 0.22)) : cap[k] * 0.7;
        const px = x * T + 8,
          py = y * T + 8;
        if (hyp((px - dam.x) / (dam.a + 14), (py - dam.y) / (dam.b + 14)) < 1) {
          cap[k] = 0;
          v = 0;
        }
        if (hyp(px - 825, (py - 262) * 1.3) < 84) {
          cap[k] = 0.14;
          v = 0.02;
        }
        if (inPad(x, y) && x >= 58 && x < 74) {
          cap[k] = 0.06;
          v = rnd() < 0.3 ? 0.05 : 0;
        }
        feed[k] = v;
      }
  }

  const tile = (x, y) => clamp((y / T) | 0, 0, H - 1) * W + clamp((x / T) | 0, 0, W - 1),
    lvl = (v) => (v * 14) | 0;

  const setFeed = (k, v) => {
    if (lvl(v) !== lvl(feed[k])) stale.add(k);
    feed[k] = v;
  };

  const padFeed = (p) => {
    let a = 0,
      b = 0;
    for (let y = 6; y < 49; y++)
      for (let x = p ? 74 : 4; x < (p ? 128 : 58); x++) {
        const k = y * W + x;
        a += feed[k];
        b += cap[k];
      }
    return a / b;
  };

  Object.assign(station, { feed, cap, stale, tile, setFeed, padFeed });
};
