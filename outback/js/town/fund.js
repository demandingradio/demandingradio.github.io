// Outback: the board outside Mullock Hall where you pay for the bridge: reading it, and putting money in.
P.parts.town.fund = (town) => {
  const { hyp, S, T } = town,
    { cash } = P,
    [, X, Y] = P.TOWN.PROPS.find(([k]) => k === 'fund');

  // are you near enough to read it?
  T.byFund = () => (hyp(T.me.x - X, (T.me.y - Y - 6) * 1.2) < 24 ? { k: 'fund', say: 'read the board', x: X, y: Y - 64 } : null);

  const give = (v) => {
    T.ev.push({ k: 'spend', v });
    const done = S.give(v);
    T.ev.push({ k: 'fund', done, all: !S.owing() });
  };

  T.fund = () => {
    const q = S.owing(),
      head = { s: 'The Mullock Bridge Fund', c: '#b03a26' };
    if (!q) {
      T.ev.push({
        k: 'read',
        b: [
          head,
          {
            s:
              S.works < P.FUND.length
                ? 'Paid in full. Somebody’s painted the top of the thermometer, and some of the wall. They’re finishing the bridge tonight.'
                : 'Paid in full. “With thanks to the people of Mullock, and to Perseverance, who was most of it.”',
          },
          { s: 'Chair: M. Kinsella. (Apologies.)' },
        ],
      });
      return;
    }
    const w = P.FUND[q.i],
      next = S.step < 19 && !S.bought && !S.done ? S.step_[S.step + 1].cost : 0,
      can = P.FUNDGIVE.filter((v) => v < q.left && v <= S.money).slice(-3),
      items = can.map((v) => ({ s: `Put in ${cash(v)}`, f: () => give(v) }));
    if (S.money >= q.left) items.push({ s: `${q.left < w.cost ? 'Pay off' : 'Pay for'} ${w.s}, ${cash(q.left)}`, f: () => give(q.left) });
    T.ev.push({
      k: 'menu',
      b: [
        head,
        {
          s: S.fund
            ? `${cash(S.fund)} of ${cash(P.FUNDALL)}. It’s saving up for ${w.s}, and needs ${cash(q.left)} more.`
            : `The river took the old bridge, and the road to Longwater with it. A new one’s ${cash(P.FUNDALL)}. First they need ${w.s}: ${cash(q.left)}.`,
        },
        {
          s: items.length
            ? `You’ve got ${cash(S.money)}.` + (next ? ` The next thing for the farm is ${cash(next)}.` : '')
            : 'You’ve got nothing to spare today. It’ll keep.',
          c: '#8a6a52',
        },
      ],
      items,
      no: 'Not today',
    });
  };
};
