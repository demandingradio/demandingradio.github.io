// Outback: what the rest of the game may use of the long road, all put on R (the names it shares with Mullock’s mean the same things).
P.parts.longroad.handle = (trip) => {
  const { ID, NAME, KM, COLS, ROWS, PLACES, SIGNS, W, H, X, main, tracks, lines, rail, railY, roadY, river, half, bank, V, TAR, NAMES, country, dam, channel } =
      trip,
    { segs, shut, things, cells, caps, poles, herd, road, surface, at, off, hash, R } = trip;

  Object.assign(R, {
    ID,
    NAME,
    KM,
    COLS,
    ROWS,
    PLACES,
    SIGNS,
    W,
    H,
    X,
    main,
    tracks,
    lines,
    rail,
    railY,
    roadY,
    river,
    half,
    bank,
    V,
    TAR,
    NAMES,
    country,
    dam,
    channel,
  });
  // what sort of dirt gets up over the foot of a thing here (see K.turf in js/look/feet.js)
  const TURF = { river: 1, grass: 1, fruit: 1, edge: 1, wheat: 2, flats: 3, mallee: 3 },
    turf = (x) => TURF[NAMES[country(Math.max(0, Math.min(W - 1, x)))]] || 0;

  // the line under how far it is
  const SAYS = {
    red: 'Red country',
    dunes: 'The sandhills',
    flats: 'The clay flats',
    river: 'The river',
    mallee: 'Mallee country',
    wheat: 'Wheat country',
    grass: 'Green country',
    fruit: 'The orchards',
    edge: 'The edge of town',
  };

  R.says = () => SAYS[NAMES[country(R.x)]];

  // it’s too long to paint it all beforehand, so just the first bit from each end
  R.ends = main.slice(0, 260).concat(main.slice(-160));

  Object.assign(R, { turf, segs, barrier: shut, things, cells, caps, poles, herd, road, surface, at, off, hash });
};
