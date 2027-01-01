// Outback: the Mullock Bridge Fund: how much is in it (S.fund), and how much of the bridge is standing (S.works, 0 to 4). What’s paid for goes up overnight.
P.parts.station.fund = (station) => {
  const { S } = station;

  S.fund = S.works = 0;

  // the bit being paid for now: which, and how much it still needs. Null when it’s all paid
  S.owing = () => {
    let t = 0;
    for (const [i, q] of P.FUND.entries()) {
      t += q.cost;
      if (S.fund < t) return { i, left: t - S.fund };
    }
    return null;
  };

  // put some in. Gives back what’s just been paid for, if that did it
  S.give = (v) => {
    const q = S.owing();
    if (!q) return null;
    S.fund += Math.min(v, q.left);
    return v >= q.left ? P.FUND[q.i] : null;
  };

  // overnight
  S.build = () => {
    const q = S.owing(),
      n = q ? q.i : P.FUND.length;
    if (n === P.FUND.length) S.bridge = 1;
    if (n <= S.works) return;
    S.works = n;
    S.news.push(P.FUND[n - 1].up);
  };

  // it’s up, they’ve hung the ribbon, and nobody’s been through it yet
  S.ribbon = () => !!S.bridge && !S.owing() && !S.seen.ribbon;
};
