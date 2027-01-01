// Outback: what’s under the wheels, and the creek that stops you when it’s up.
P.parts.road.surface = (trip) => {
  const { creek, HOLE, hyp, lake, R, road, S, sheet, strip } = trip;

  const surface = (x, y) => {
    const q = road(x, y),
      c = Math.abs(x - creek(y));
    R.near = q;
    if (hyp((x - HOLE.x) / HOLE.a, (y - HOLE.y) / HOLE.b) < 1 || c < Math.max(sheet(y) - 6, S.wet > 0.7 && q.l === 0 && q.d < 40 ? 34 : 0)) return 'water';
    if (q.d < q.w + 3) return q.l === 0 ? 'road' : 'track';
    if (c < 42) return 'sand';
    if (strip(x, y)) return 'road';
    if (lake(x, y) < 1) return S.wet > 0.6 ? 'water' : 'salt';
    return 'dirt';
  };

  // too deep to cross: the ute stops at the edge. Called every step
  const block = (dt) => {
    if (S.cut) {
      const c = creek(R.y),
        e = sheet(R.y) - 30,
        u = R.x - c;
      if (Math.abs(u) < e) {
        R.x = c + (u < 0 ? -e : e);
        R.v *= 0.9 ** (dt * 60);
        R.vx *= 0.5;
        if (Math.abs(R.v) > 8 && !R.told) {
          R.told = 1;
          R.ev.push({ k: 'flood' });
        }
      } else if (Math.abs(u) > e + 90) R.told = 0;
    }
  };

  Object.assign(trip, { surface, block });
};
