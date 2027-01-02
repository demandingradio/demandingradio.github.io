// Outback: R, everything the road knows: the ute, where it is and how fast, and who’s about.
P.parts.road.state = (trip) => {
  // ---------- the drive itself ----------
  const R = {
    on: 0,
    back: 0,
    x: 0,
    y: 0,
    a: 0,
    v: 0,
    vx: 0,
    vy: 0,
    t: 0,
    act: null,
    ev: [],
    herds: [],
    stop: null,
    who: null,
    talk: null,
    vern: null,
    auto: null,
    surf: 'road',
    slide: 0,
    bump: 0,
    wheel: 0,
    lost: 0,
    birds: [],
    eagles: [],
    devil: null,
    hoot: 0,
    km: 0,
  };

  Object.assign(trip, { R });
};
