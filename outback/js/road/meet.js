// Outback: who’s about today: which herds, the galahs, a willy-willy, Vern coming the other way, somebody wanting a lift.
P.parts.road.meet = (trip) => {
  const { at, herd, KINDS, main, off, R, rnd, S } = trip;

  const meet = (o) => {
    const n = o.auto ? 1 : 3 + ((rnd() * 2) | 0);
    for (let q = 0; q < n; q++) {
      const i = Math.round(main.length * (0.13 + ((q + 0.2 + rnd() * 0.6) / n) * 0.76));
      if (Math.abs(main[i][0] - 1890) < 130) continue;
      const night = o.back,
        list = night ? KINDS.slice(0, 3) : KINDS;
      R.herds.push(herd(i, o.auto ? KINDS[1] : list[(rnd() * list.length) | 0], night));
    }
    R.birds = Array.from({ length: 5 }, (_, q) => {
      const i = Math.round(main.length * (0.08 + q * 0.19 + rnd() * 0.08)),
        [bx, by] = off(i, (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * 30));
      return {
        x: bx,
        y: by,
        up: 0,
        b: Array.from({ length: 6 + ((rnd() * 6) | 0) }, () => ({
          x: (rnd() - 0.5) * 60,
          y: (rnd() - 0.5) * 26,
          z: 0,
          f: rnd() < 0.5 ? 0 : 1,
          a: rnd() * 6,
          v: rnd(),
        })),
      };
    });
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
