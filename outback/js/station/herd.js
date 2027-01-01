// Outback: making up the mob for a day: how many of what, in what bunches, and where they live.
P.parts.station.herd = (station) => {
  const {
    act,
    all,
    bare,
    BASE,
    cap,
    clamp,
    DUCHESS,
    face,
    fear,
    groups,
    grp,
    head,
    heads,
    hold,
    hop,
    kind,
    kindNow,
    on,
    order,
    pk,
    rnd,
    S,
    setFeed,
    spots,
    vx,
    vy,
    W,
    wait,
    x,
    y,
  } = station;

  function settle() {
    groups.length = 0;
    act.length = all.length = order.length = 0;
    on.fill(0);
    bare.fill(0);
    const K = kindNow();
    for (let k = 0; k < 4; k++) {
      const n = heads(k),
        e = P.EACH[k],
        m = Math.ceil(n / e),
        mine = k === K,
        p = mine ? S.from : 1 - S.from,
        sp = m ? spots(p, m, !mine) : [];
      for (let g = 0; g < m; g++)
        groups.push({ id: groups.length, k, x: sp[g][0], y: sp[g][1], hx: sp[g][0], hy: sp[g][1], n: 0, st: 0, cool: 0, route: null, pause: 0, mine });
      for (let j = 0; j < n; j++) {
        const i = BASE[k] + j,
          q = groups[groups.length - m + ((j / e) | 0)],
          w = rnd() * 6.283,
          r = Math.sqrt(rnd()) * [21, 25, 17, 2][k];
        grp[i] = q.id;
        kind[i] = k;
        x[i] = q.hx + Math.cos(w) * r;
        y[i] = q.hy + Math.sin(w) * r * 0.8;
        vx[i] = vy[i] = hop[i] = hold[i] = fear[i] = 0;
        pk[i] = 0;
        head[i] = 1;
        wait[i] = rnd() * 6;
        face[i] = rnd() < 0.5 ? 0 : 1;
        all.push(i);
        if (mine) act.push(i);
        if (k === 0 && S.cutAt[i] && S.days - S.cutAt[i] < 9 && i !== DUCHESS) bare[i] = 1;
      }
    }
    S.got = 0;
    S.total = act.length;
    S.lots = groups.filter((q) => q.mine).length;
    count();
    // today's pack for the shed: the bunch with the most on. (Duchess waits for the last day.)
    const M = groups.filter((q) => q.mine),
      last = S.step === 19 && !S.done,
      rest = M.filter((q) => K || last || !act.some((i) => i === DUCHESS && grp[i] === q.id)),
      sore = (q) => act.reduce((a, i) => a + (grp[i] === q.id && bare[i] ? 1 : 0), 0),
      P2 =
        last && !K
          ? [M[0]]
          : rest
              .map((q, i) => [sore(q) * 99 + ((i * 7 + S.days * 5) % rest.length), q])
              .sort((a, b) => a[0] - b[0])
              .slice(0, P.PACK[K])
              .map((q) => q[1]);
    S.pack = act.filter((i) => P2.some((q) => q.id === grp[i]));
    for (const q of P2) q.ready = 1;
    for (const i of S.pack) {
      pk[i] = 1;
      bare[i] = 0;
    }
    S.hand = { n: S.pack.length, done: 0, stars: 0, packed: 0 };
    S.goods = K ? 1 : 2;
    S.dock = S.aboard = S.carry = 0;
  }

  const count = () => {
    for (const q of groups) {
      q.n = 0;
      q.sx = q.sy = 0;
    }
    for (const i of act)
      if (!on[i]) {
        const q = groups[grp[i]];
        q.n++;
        q.sx += x[i];
        q.sy += y[i];
      }
    for (const q of groups)
      if (q.n) {
        q.x = q.sx / q.n;
        q.y = q.sy / q.n;
      }
  };

  const idle = () => groups.filter((q) => q.mine && q.st === 0 && q.n);

  const paint = (p, level) => {
    for (let ty = 6; ty < 49; ty++)
      for (let tx = p ? 74 : 4; tx < (p ? 128 : 58); tx++) {
        const k = ty * W + tx;
        if (cap[k]) setFeed(k, cap[k] * clamp(level * (0.72 + rnd() * 0.56), 0.01, 1));
      }
  };

  Object.assign(station, { settle, count, idle, paint });
};
