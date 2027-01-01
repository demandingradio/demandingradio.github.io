// Outback: who’s about on the long road today: a few herds, each where it belongs, and galahs.
P.parts.longroad.meet = (trip) => {
  const { at, herd, KINDS, off, R, rnd, X } = trip,
    // where a herd might be crossing (nowhere there’s a fence), and which: roo, emu, goat, sheep, cow, camel
    WHERE = [
      [1300, 2700, [0, 1, 5]],
      [3400, 6000, [0, 1, 5]],
      [6400, 7500, [2, 3]],
      [10200, 13600, [0, 1]],
      [19900, 20100, [3]],
      [23950, 24800, [3, 4]],
      [27600, 28400, [3, 4]],
    ];

  const meet = (o) => {
    R.shut = R.told = R.cut = 0;
    for (const [s0, s1, L] of WHERE) {
      if (rnd() < 0.3) continue;
      R.herds.push(herd(at(X(s0 + rnd() * (s1 - s0))), KINDS[L[(rnd() * L.length) | 0]], o.back));
    }
    R.birds = Array.from({ length: 15 }, (_, q) => {
      const [x, y] = off(at(X(700 + q * 2300 + rnd() * 1500)), (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * 30));
      return {
        x,
        y,
        up: 0,
        b: Array.from({ length: 6 + ((rnd() * 7) | 0) }, () => ({
          x: (rnd() - 0.5) * 60,
          y: (rnd() - 0.5) * 26,
          z: 0,
          f: rnd() < 0.5 ? 0 : 1,
          a: rnd() * 6,
          v: rnd(),
        })),
      };
    }).filter((F) => Math.abs(F.x - X(P.LONG.river.s)) > 300);
    R.devil = R.vern = R.stop = null;
  };

  Object.assign(trip, { meet });
};
