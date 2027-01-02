// Outback: who’s about on the long road today: a few herds, each where it belongs, and galahs.
P.parts.longroad.meet = (trip) => {
  const { at, eagles, flock, herd, KINDS, off, R, rnd, S, X } = trip,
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
      if (rnd() > (S.clock.h < 8 ? 0.45 : 0.17)) continue; // (they’re about first thing, and not much after eight)
      R.herds.push(herd(at(X(s0 + rnd() * (s1 - s0))), KINDS[L[(rnd() * L.length) | 0]], o.back));
    }
    // five lots in two hundred kilometres, and an eagle somewhere out in the empty part, more often than not
    R.birds = Array.from({ length: 5 }, (_, q) =>
      flock(q % 2 ? 'crow' : 'galah', ...off(at(X(1500 + q * 6600 + rnd() * 4200)), (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * 30))),
    ).filter((F) => Math.abs(F.x - X(P.LONG.river.s)) > 300);
    R.eagles = rnd() < 0.6 ? eagles(...off(at(X(3000 + rnd() * 11000)), (rnd() - 0.5) * 120)) : [];
    R.devil = R.vern = R.stop = null;
  };

  Object.assign(trip, { meet });
};
