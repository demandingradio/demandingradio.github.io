// Outback: what’s under the wheels on the long road, and the river: it stops you, until there’s a bridge.
P.parts.longroad.surface = (trip) => {
  const { bank, channel, clamp, country, dam, half, NAMES, R, river, road, S, V, X } = trip,
    TAR = X(P.LONG.tar);

  const surface = (x, y) => {
    const q = (R.near = road(x, y)),
      u = Math.abs(x - river(y));
    if (u < half(y) + 30 && S.bridge && Math.abs(y - V.y) < V.deck) return 'tar';
    if (u < half(y) || y < bank(x) || dam(x, y) < 0.94 || channel(x, y) < 7) return 'water';
    if (q.d < q.w + 3) return q.l ? 'track' : x < TAR ? 'tar' : 'road';
    return u < half(y) + 34 || NAMES[country(x)] === 'dunes' ? 'sand' : 'dirt';
  };

  // over the bridge if there is one, and between its rails; and if there isn’t, the ute stops at the edge. Called every step
  R.ribbonX = Math.round(river(V.y) + V.half + 88);

  const block = (dt) => {
    // while it’s going up you lean over and have a look at it (see aim in js/road/draw-frame.js)
    R.peek = S.works && !S.bridge && !R.back ? clamp((430 - Math.abs(R.x - river(R.y))) / 180, 0, 1) * 0.34 : 0;
    // the day it’s opened, there’s a ribbon
    if (R.cut) R.cut += dt;
    else if (S.ribbon() && !R.back && R.x < R.ribbonX) {
      S.seen.ribbon = 1;
      R.cut = 0.01;
      R.ev.push({ k: 'opened' });
    }
    const u = R.x - river(R.y),
      e = half(R.y) - 12;
    if (S.bridge && Math.abs(u) < half(R.y) + 40 && Math.abs(R.y - V.y) < V.deck + 8) {
      R.y = clamp(R.y, V.y - V.deck + 11, V.y + V.deck - 11);
      return;
    }
    if (Math.abs(u) < e) {
      R.x = river(R.y) + (u < 0 ? -e : e);
      R.v *= 0.9 ** (dt * 60);
      R.vx *= 0.5;
      if (Math.abs(R.v) > 8 && !R.told) {
        R.told = 1;
        R.ev.push({ k: 'river' });
      }
    } else if (Math.abs(u) > e + 90) R.told = 0;
    // and the barrier, which says so before you get your feet wet
    if (!S.bridge && !R.shut && Math.abs(R.x - X(V.s - V.half - 96)) < 60 && Math.abs(R.y - V.y) < 60) {
      R.shut = 1;
      R.ev.push({ k: 'closed' });
    }
  };

  Object.assign(trip, { surface, block, TAR });
};
