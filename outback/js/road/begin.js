// Outback: setting off (R.begin): which way, and from where. Who’s about is in meet.js.
P.parts.road.begin = (trip) => {
  const { at, DIR, HOME, main, meet, R, S, TOWN } = trip;

  R.begin = (o = {}) => {
    trip.sd = ((S.days || 1) * 7919 + (o.back ? 31 : 0) + 5) >>> 0;
    const [x, y] = o.from ? main[at(o.from)] : o.back ? TOWN : HOME,
      right = DIR > 0 === !o.back;
    Object.assign(R, {
      on: 1,
      back: o.back ? 1 : 0,
      x,
      y,
      a: right ? 0 : Math.PI,
      v: 60,
      vx: right ? 60 : -60,
      vy: 0,
      t: 0,
      act: null,
      herds: [],
      talk: null,
      who: null,
      auto: o.auto || null,
      lost: 0,
      hoot: 0,
      km: 0,
      slide: 0,
      said: {},
      hour: 17,
    });
    R.ev.length = 0;
    meet(o);
  };
};
