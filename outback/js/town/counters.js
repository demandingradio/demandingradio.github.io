// Outback: buying and selling indoors: Bev’s firewood, Lou’s bench, Stav’s list for the ute.
P.parts.rooms.counters = (insides) => {
  const { S, T } = insides;

  const { cash } = P;

  const go = (k, o) => T.ev.push({ k, ...o }),
    line = (s, snd, a) => go('line', { s, snd: 0 }) || (snd && go('snd', { s: snd, a })),
    cyc = {},
    turn = (k, L) => {
      const i = (cyc[k] = ((cyc[k] ?? (S.days % L.length) - 1) + 1) % L.length);
      return L[i];
    },
    read = (L) => go('read', { b: L.map((s, i) => ({ s, c: i ? undefined : '#b03a26' })) });

  // Bev's fire
  T.wood = () => {
    const n = S.bag.wood || 0;
    if (!n) return 0;
    S.bag.wood = 0;
    const v = n * P.FINDS.wood[2];
    S.money += v;
    S.tally.town += v;
    return v;
  };

  const old = () => ['bottle', 'shoe', 'coin'].reduce((a, k) => a + (S.bag[k] || 0) * P.FINDS[k][2], 0),
    junk = () => ['bottle', 'shoe', 'coin'].reduce((a, k) => a + (S.bag[k] || 0), 0);

  const spend = (v, f) => {
    if (S.money < v) {
      line('You haven’t got that on you. It’ll keep.');
      go('snd', { s: 'nope' });
      return;
    }
    go('spend', { v });
    f();
  };

  // Lou's bench: the ordinary bit of rock, and what's in it
  const LOU = {
    seam: ['That’s a seam. That’s a proper seam. Somebody walked over that for years.', 'Look at it go. It’s like a street at night.'],
    shell: [
      'It was a shell. Something lived in it. Then it was sea for a while, then it wasn’t, then it was this.',
      'I’ll be thinking about this one tonight.',
    ],
    pine: ['I’m going to have to sit down.', 'My mother told me about these. I thought she was making it up.'],
  };

  const sold = (q, star) => {
    const v = Math.round(q.p * [0.9, 1, 1.15][star]);
    S.bag.big.splice(S.bag.big.indexOf(q), 1);
    S.gems = (S.gems || 0) + 1;
    go('gem', { v });
    T.say('lou', [...LOU[q.k], cash(v) + '. Don’t argue.']);
  };

  function bench() {
    const n = S.bag.opal || 0,
      j = junk(),
      big = S.bag.big || [],
      pot = S.bag.potch || 0,
      L = [
        { s: 'Lou’s bench', c: '#b03a26' },
        {
          s: n
            ? `You’ve got ${n} opal chip${n > 1 ? 's' : ''}. Rough, they’re $${P.FINDS.opal[2]} each. Polished, they’re worth a lot more.`
            : 'You’ve got no opal on you. There’s some about, if you dig where it shines, and there’s the field, out past the church.',
        },
      ],
      I = [];
    const best = big.length && big.reduce((a, q) => (q.p > a.p ? q : a));
    if (best) {
      L[1] = {
        s: {
          seam: 'Lou’s put down the tea. “Is that a seam?”',
          shell: 'Lou’s got both hands flat on the bench. “Give it here. Gently.”',
          pine: 'Lou’s looking at it, and hasn’t said anything for a while.',
        }[best.k],
      };
      I.push({
        s: `Polish the ${{ seam: 'seam', shell: 'shell', pine: 'pineapple' }[best.k]}, and sell it, about ${cash(best.p)}`,
        f: () => go('polish', { v: best.v, then: (star) => sold(best, star) }),
      });
      if (best.k === 'pine')
        I.push({
          s: 'Keep it. It’s going on the shelf at home',
          f: () => {
            big.splice(big.indexOf(best), 1);
            S.seen.pine = 1;
            T.say('lou', ['Good.', 'Can I come and look at it, on Sundays?']);
          },
        });
    }
    if (n)
      I.push(
        {
          s: 'Polish one on the wheel',
          f: () =>
            go('polish', {
              v: S.days * 7 + (S.gems = (S.gems || 0) + 1),
              then: (star) => {
                S.bag.opal--;
                const v = [55, 80, 120][star] + ((S.gems * 37) % 5) * 9;
                go('gem', { v });
                T.say('lou', [
                  [
                    'Hm. There’s something in there. ' + cash(v) + '.',
                    'That’s come up nicely. See the green? ' + cash(v) + '.',
                    'Oh, look at that. Hold it to the window. It’s got the whole sky in it. ' + cash(v) + '.',
                  ][star],
                ]);
              },
            }),
        },
        {
          s: `Sell ${n > 1 ? 'them' : 'it'} rough, ${cash(n * P.FINDS.opal[2])}`,
          f: () => {
            S.bag.opal = 0;
            go('gem', { v: n * P.FINDS.opal[2] });
            T.say('lou', ['No shame in it. Somebody’s got to be patient, and it can be me.']);
          },
        },
      );
    const sm = S.bag.small;
    if (sm && sm.n) {
      if (!best && !n) L[1] = { s: `Lou tips the field chips into a dish. “${sm.n > 1 ? 'Little ones' : 'A little one'}. Little’s still opal.”` };
      I.push({
        s: `Sell the field chip${sm.n > 1 ? 's' : ''}, ${sm.n} for ${cash(sm.v)}`,
        f: () => {
          const v = sm.v;
          S.bag.small = null;
          go('gem', { v });
          T.say('lou', ['I’ll polish these up myself, of an evening. ' + cash(v) + '.']);
        },
      });
    }
    if (pot)
      I.push({
        s: `Sell the potch, ${cash(pot * P.POTCH)}`,
        f: () => {
          S.bag.potch = 0;
          go('gem', { v: pot * P.POTCH });
          T.say('lou', ['It’s pretty, for something with nothing in it. I glue it round mirrors.']);
        },
      });
    if (j)
      I.push({
        s: `Sell the old things you’ve dug up, ${cash(old())}`,
        f: () => {
          const v = old();
          for (const k of ['bottle', 'shoe', 'coin']) S.bag[k] = 0;
          go('odd', { v });
          T.say('lou', ['I like these better than the opal, some days. Somebody held them.']);
        },
      });
    go('menu', { b: L, items: I, no: n || j || pot || best ? 'Keep them for now' : 'Righto' });
  }

  // the poker machine: a dollar, one pull. It gives back a bit less than it takes, over a long night. T.pokie: { t: how long since, r: where the reels stop, win }
  T.pull = () => {
    if (T.pokie && T.pokie.t < 2.2) return;
    if (S.money < 1) {
      line('It wants a dollar. So do you.');
      go('snd', { s: 'nope' });
      return;
    }
    go('spend', { v: 1 });
    const n = P.REELS.length,
      r = [0, 1, 2].map(() => (Math.random() * n) | 0),
      top = r[0] === r[1] && r[1] === r[2],
      two = !top && (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]);
    T.pokie = { t: 0, r, win: top ? P.PAYS[P.REELS[r[0]]] : two ? 1 : 0, top };
    go('snd', { s: 'lever', a: [2] });
  };
  T.reels = (dt) => {
    const q = T.pokie;
    if (!q) return;
    const was = q.t;
    q.t += dt;
    for (const [i, t] of [0.9, 1.4, 1.9].entries()) if (was < t && q.t >= t) go('snd', { s: 'tick', a: [4 + i * 2] });
    if (was < 1.95 && q.t >= 1.95) {
      if (q.win) go('odd', { v: q.win });
      if (q.top) go('snd', { s: 'ding', a: [1] });
      const w = P.REELS[q.r[0]];
      line(
        q.top
          ? `Three ${{ sheep: 'sheep', boot: 'boots', beer: 'beers', ute: 'utes', opal: 'opals', roo: 'roos' }[w]}! ${cash(q.win)}. The whole bar looks round.`
          : q.win
            ? 'Two the same. You get your dollar back. It feels like winning.'
            : turn('lose', [
                'Nothing. It makes a sad little noise.',
                'Nothing. Bev says it’s due. Bev’s said that since Easter.',
                'Nothing. That’s a dollar toward the new roof.',
                'Nothing. So close. It’s always so close.',
              ]),
      );
    }
  };

  // Stav's: what can be done to a 1974 ute
  const JOBS = [
    ['tyres', 'New tyres, all four', 340, 'She’ll hold on in the dirt now. She won’t know herself.'],
    ['engine', 'A proper going-over for the engine', 1200, 'I found a bird’s nest, a spanner, and about forty horses. She’ll go now.'],
    ['tank', 'A second fuel tank', 700, 'There. Twice the petrol. You’ll run out of road first.'],
  ];

  function works() {
    const I = JOBS.filter((j) => !S.gear[j[0]]).map(([k, s, v, say]) => ({
      s: `${s}, ${cash(v)}`,
      f: () =>
        spend(v, () => {
          S.gear[k] = 1;
          go('snd', { s: 'make' });
          T.say('stav', [say]);
        }),
    }));
    go('menu', {
      b: [
        { s: 'On the hoist', c: '#b03a26' },
        { s: I.length ? 'Your ute’s on Stav’s list. It’s been on it since 1974.' : 'There’s nothing left on her that Stav hasn’t fixed. He’s a bit lost.' },
      ],
      items: I,
      no: 'Leave her be',
    });
  }

  P.REELS = ['sheep', 'boot', 'beer', 'ute', 'roo', 'opal'];
  P.PAYS = { sheep: 4, boot: 6, beer: 8, ute: 15, roo: 20, opal: 50 };

  Object.assign(insides, { cash, go, line, turn, read, spend, bench, works });
};
