// Outback: selling, wherever you are and whoever to: who’ll take what (T.wares), handing it over (T.sell), and the choice you’re given when you walk up to them.
P.parts.town.selling = (town) => {
  const { rec, S, T } = town;

  const FINDS = { opal: 'lou', bottle: 'lou', shoe: 'lou', coin: 'lou', wood: 'bev' },
    pick = (L) => L[S.days % L.length],
    who = (id) => (id === 'kids' ? 'Kit and Posy' : rec(id).name);

  // everything you’ve got that this one will pay for: what each is worth, and the lot
  T.wares = (id) => {
    const L = [];
    for (const i of new Set(S.load.map((q) => q.i)))
      if (S.step_[i].o.to === id) {
        const M = S.load.filter((q) => q.i === i);
        L.push({
          k: 'load' + i,
          n: M.reduce((a, q) => a + S.parcels(q), 0),
          each: Math.round(M[0].v / S.parcels(M[0])),
          all: M.reduce((a, q) => a + q.v, 0),
        });
      }
    for (const k in FINDS) if (FINDS[k] === id && S.bag[k]) L.push({ k, n: S.bag[k], each: P.FINDS[k][2], all: S.bag[k] * P.FINDS[k][2] });
    if (id === 'lou') {
      if (S.bag.small && S.bag.small.n) L.push({ k: 'small', n: 1, each: S.bag.small.v, all: S.bag.small.v });
      if (S.bag.potch) L.push({ k: 'potch', n: S.bag.potch, each: P.POTCH, all: S.bag.potch * P.POTCH });
    }
    return L;
  };

  // who’d want it, if this one doesn’t
  T.buyer = (k) => (/^load/.test(k) ? S.step_[+k.slice(4)].o.to : FINDS[k] || (/small|potch/.test(k) ? 'lou' : null));

  // one of them, or the lot. Gives back what you were paid
  T.sell = (id, k, all) => {
    const w = T.wares(id).find((q) => q.k === k);
    if (!w) return 0;
    const n = all ? w.n : 1;
    let v = all ? w.all : w.each;
    if (/^load/.test(k)) {
      v = S.paid(id, +k.slice(4), n).v;
      T.ev.push({ k: 'handed', v });
      return v;
    }
    if (k === 'small') S.bag.small = null;
    else S.bag[k] -= n;
    T.ev.push({ k: k === 'wood' || /bottle|shoe|coin/.test(k) ? 'odd' : 'gem', v });
    return v;
  };

  // what they say once you’ve put your bag away
  const AGAIN = [
    'Same again? Good. Here you are.',
    'Lovely. Put it with the others.',
    'You’re getting quick at this.',
    'I was just saying we were nearly out.',
    'That’s the good stuff. You can always tell.',
  ];
  T.thank = (id, L) => {
    const load = L.filter((k) => /^load/.test(k)).map((k) => +k.slice(4)),
      i = load.at(-1);
    let s;
    if (load.length) {
      const first = !S.seen['g' + i];
      for (const j of load) S.seen['g' + j] = 1;
      s = first ? S.step_[i].o.thanks : [AGAIN[(S.days + i) % AGAIN.length]];
      if (!first && id === 'kids') s = ['KIT: ' + s[0]];
    } else if (id === 'bev') s = ['Is that mulga? Oh, you good thing. It burns all night, that.'];
    else if (L.includes('opal')) s = ['No shame in selling it rough. Somebody’s got to be patient, and it can be me.'];
    else if (L.includes('small')) s = ['I’ll polish the little ones up myself, of an evening.'];
    else if (L.includes('potch')) s = ['It’s pretty, for something with nothing in it. I glue it round mirrors.'];
    else s = ['I like these better than the opal, some days. Somebody held them.'];
    for (const p of T.people) if (p.id === id) p.told = 1;
    T.say(id, s);
  };

  // walking up to somebody you could sell to, or buy from: they say hello, and you choose. False if there’s nothing doing but a chat
  T.trade = (q) => {
    const id = q.id,
      sells = T.wares(id).length,
      deals = T.deals(id);
    if (T.big() || !(sells || deals)) return false;
    const name = who(id),
      n = S.offer(),
      ask = () =>
        T.say(id, n.o.offer, () => T.ev.push({ k: 'menu', b: head, items: [{ s: `${n.buy}, ${P.cash(n.cost)}`, f: () => town.deal(q) }], no: 'Not today' })),
      head = [{ s: name, c: '#b03a26' }],
      items = [];
    if (sells) items.push({ s: 'Sell', f: () => T.ev.push({ k: 'sellto', id }) });
    if (deals) items.push({ s: 'What’s the idea?', f: ask });
    items.push({ s: 'Talk', f: () => town.chat(q) });
    T.say(
      id,
      [
        sells
          ? pick(P.GREET[id] || P.GREET.any)
          : id === 'kids'
            ? 'KIT: We were talking about you. In a good way.'
            : 'I was hoping I’d see you. I’ve had an idea.',
      ],
      () => T.ev.push({ k: 'menu', b: head, items, no: 'See you later' }),
    );
    return true;
  };
};
