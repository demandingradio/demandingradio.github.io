// Outback: chopping: how many swings, how much firewood. What you clear stays cleared.
P.parts.station.clearing = (station) => {
  const { ev, S, solid, things, young } = station;

  // ---------- clearing: how many swings each thing takes, and how much firewood's in it. What you clear stays cleared ----------
  const CHOP = { mulga: [8, 3], gum: [14, 6], log: [4, 2], sapling: [2, 1], salt: [1, 0], bloom: [1, 0] };

  const drop = (t, quiet) => {
    t.gone = 1;
    t.fall = 0;
    const i = solid.indexOf(t);
    if (i >= 0) solid.splice(i, 1);
    if (!quiet) ev.push({ k: 'felled', t, wood: CHOP[t.k][1] });
  };

  S.cleared = () => [things.flatMap((t, i) => (t.gone ? [i] : [])), young.flatMap((t, i) => (t.gone ? [i] : []))];

  const reclear = (c) => {
    if (c) [things, young].forEach((L, k) => (c[k] || []).forEach((i) => L[i] && drop(L[i], 1)));
  };

  const fellTick = (dt) => {
    for (const L of [things, young])
      for (const t of L) {
        if (t.shake > 0) t.shake -= dt;
        if (t.fall) {
          t.fall += P.FALL[t.k] ? dt / P.FALL[t.k] : dt * (CHOP[t.k][0] > 2 ? 1.25 : 4);
          if (t.fall >= 1) drop(t);
        }
      }
  };

  Object.assign(station, { CHOP, reclear, fellTick });
};
