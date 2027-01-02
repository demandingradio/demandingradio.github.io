// Outback: who’s about today: which herds, the galahs, a willy-willy, Vern coming the other way, somebody wanting a lift.
P.parts.road.meet = (trip) => {
  const { at, eagles, flock, herd, KINDS, main, off, R, rnd, S } = trip;

  const meet = (o) => {
    // first thing, before eight, there’s always something about. After that you might see one lot, or none
    const u = rnd(),
      n = o.auto ? 1 : S.clock.h < 8 ? 2 + (u < 0.5 ? 1 : 0) : u < 0.3 ? 0 : u < 0.84 ? 1 : 2;
    for (let q = 0; q < n; q++) {
      const i = Math.round(main.length * (0.13 + ((q + 0.2 + rnd() * 0.6) / n) * 0.76));
      if (Math.abs(main[i][0] - 1890) < 130) continue;
      const night = o.back,
        list = night ? KINDS.slice(0, 3) : KINDS;
      R.herds.push(herd(i, o.auto ? KINDS[1] : list[(rnd() * list.length) | 0], night));
    }
    // two or three lots in the whole forty kilometres, and an eagle about one drive in three
    R.birds = ['galah', 'crow', ...(rnd() < 0.5 ? [rnd() < 0.5 ? 'galah' : 'crow'] : [])].map((k, q, L) => {
      const i = Math.round(main.length * (0.1 + ((q + rnd() * 0.8) / L.length) * 0.8));
      return flock(k, ...off(i, (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * 30)));
    });
    R.eagles = rnd() < 0.35 ? eagles(...off(Math.round(main.length * (0.25 + rnd() * 0.5)), (rnd() - 0.5) * 120)) : [];
    R.devil = !S.rain && S.wet < 0.5 && rnd() < 0.5 ? { x: 1500 + rnd() * 4500, y: 300 + rnd() * 1300, a: rnd() * 6 } : null;
    R.vern =
      !o.auto && !o.back && S.days > 1 && (!S.seen.waves || rnd() < 0.5)
        ? { i: Math.round(main.length * (0.52 + rnd() * 0.46)), a: Math.PI, x: 0, y: 0, waved: 0 }
        : null;
    if (R.vern) {
      [R.vern.x, R.vern.y] = main[R.vern.i];
    }
    R.stop = null;
    const L =
      !o.auto && !o.back && P.LIFTS && P.LIFTS.find((l) => !(S.lifts || {})[l.k] && S.days >= l.d && (!l.r || S.rained) && !(S.today && !S.been[S.today.k]));
    if (L) {
      const i = at(L.x),
        [sx, sy] = off(i, 30);
      R.stop = { ...L, x: sx, y: sy };
    }
  };

  Object.assign(trip, { meet });
};
