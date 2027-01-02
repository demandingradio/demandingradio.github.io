// Outback: loading the ute, getting paid in Mullock, and taking on the next step.
P.parts.station.money = (station) => {
  const { bare, cur, ev, groups, grp, hop, idx, kind, kindNow, line, on, S, St, worth, x, y } = station;

  const others = () => {
    let t = 0;
    for (let k = 0; k < 4; k++)
      if (k !== kindNow()) {
        let e = 0;
        for (let i = 0; i <= S.step; i++) if (St[i].k === k) e = St[i].pays;
        t += e;
      }
    return Math.round((t * 0.2) / 5) * 5;
  };

  function sell() {
    const e = Math.round((cur().pays * S.price[kindNow()] * (0.94 + (0.04 * S.hand.stars) / Math.max(1, S.hand.n))) / 5) * 5,
      o = others();
    S.sold = 1;
    S.rest = 0;
    S.load.push({ i: idx(), v: e + o, b: S.goods });
    S.tally.made += e + o;
    if (!S.done) S.land = Math.min(1, S.land + 1 / 36);
    ev.push({ k: 'sell', pays: e + o, others: o });
  }

  // out of the shed: everybody who's been done is let go into the fresh paddock, and what you made is by the door
  S.shorn = () => {
    S.hand.packed = 1;
    S.made = 1;
    S.dock = S.goods;
    S.rest = 0;
    const p = 1 - S.from,
      F1 = line(p),
      d = p ? 1 : -1;
    S.pack.forEach((i, n) => {
      on[i] = 2;
      if (kind[i] === 0) {
        bare[i] = 1;
        S.cutAt[i] = S.days;
      }
      x[i] = F1 + d * (22 + (n % 3) * 12);
      y[i] = 366 + ((n * 7) % 34) + ((n / 5) | 0) * 9;
      hop[i] = 0.3;
      const q = groups[grp[i]];
      if (q.next) [q.hx, q.hy] = q.next;
    });
  };

  // how many there are in a load: two bales to a shearing, one crate of anything else
  S.parcels = (q) => q.b ?? (St[q.i].k ? 1 : 2);

  // in town: hand something over, or put your name to the next lot of animals
  // (i, n: only so many bales or crates of the one sort)
  S.paid = (id, i, n = 99) => {
    let v = 0;
    const L = [];
    for (const q of S.load) {
      if (n < 1 || St[q.i].o.to !== id || (i !== undefined && q.i !== i)) continue;
      const has = S.parcels(q),
        k = Math.min(has, n),
        part = k === has ? q.v : Math.round((q.v * k) / has);
      v += part;
      q.v -= part;
      q.b = has - k;
      n -= k;
      L.push(q);
    }
    S.load = S.load.filter((q) => S.parcels(q) > 0);
    S.money += v;
    S.earned += v;
    return { v, i: L.length ? L.at(-1).i : -1, L };
  };

  S.worth = worth;

  // the next thing comes up when you can pay for it, and once you’ve had a few goes at what you’ve got
  S.due = () => S.turn + (S.sold ? 1 : 0) >= (P.GOES[S.step] ?? 2);

  S.offer = () => (S.step < 19 && !S.bought && !S.done && S.due() && S.money >= St[S.step + 1].cost ? St[S.step + 1] : null);

  S.take_ = () => {
    S.money -= St[S.step + 1].cost;
    S.bought = 1;
  };

  Object.assign(station, { others, sell });
};
