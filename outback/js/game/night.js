// Outback: the end of a day and the start of one: into bed, what the day came to, the date, and out of bed.
P.parts.game.night = (game) => {
  const { cash, D, G, keep, note, S, snd, step, still, T, tell, Z } = game;

  const skipDay = () => {
    if (!S.sold) S.money += step().pays;
    if (!S.done && S.step < 19 && S.money >= S.step_[S.step + 1].cost && S.turn > 0 && !S.bought) S.take_();
    if (P.WET[S.yd()] && !S.rain) S.rained++;
    S.sold = 1;
    S.got = S.total;
    note('dayskip', 2);
    bed();
    G.night.quick = 1;
  };

  // ---------- the end of a day, and the start of one: into bed, what the day came to, the date, and out of bed ----------
  const bed = () => {
    if (G.night) return;
    still();
    S.bringIn();
    if (T.at === 'house') {
      T.bed = { t: 0, dir: 1 };
      snd.sheet();
    }
    G.note = G.next = G.voice = null;
    G.night = { ph: 'dim', t: 0 };
  };

  const takings = () => {
    const y = S.tally,
      L = [],
      add = (icon, s, v) => L.push({ icon, s, v });
    if (y.made) add(P.ITEM[S.idx()], `${step().o.load[0].toUpperCase() + step().o.load.slice(1)}, worth ${cash(y.made)}`, null);
    if (y.town) add('coin', 'Sold in Mullock', y.town);
    if (y.tags) add('paw', `${y.tags} ${y.tags > 1 ? 'roos' : 'roo'}, to the chiller`, y.tagv);
    if (y.gems) add('opal', 'Opals and old things, sold', y.gems);
    if (y.odd) add('hand', 'Odd jobs in town', y.odd);
    if (y.spent) add('docket', 'Spent', -y.spent);
    if (!L.length) add('bed', S.got ? 'A quiet day' : 'A day off', null);
    return L;
  };

  function slumber(dt, act) {
    const N = G.night;
    N.t += dt;
    if (N.ph === 'dim') {
      if (N.t > (T.at === 'house' && !N.quick ? 1.9 : 0.9)) {
        N.ph = N.quick ? 'turn' : 'sum';
        N.t = 0;
        N.rows = N.quick ? [] : takings();
        N.n = 0;
        N.date = P.dateOf(S.days);
      }
    } else if (N.ph === 'sum') {
      const n = N.rows.length + 1;
      if (N.n < n && (N.t > 0.55 + N.n * 0.42 || act)) {
        N.n++;
        if (act && N.n < n) N.n = n;
        snd[N.n === n ? 'ching' : 'tick'](N.n * 2);
        act = 0;
      }
      if (N.n >= n && act) {
        N.ph = 'turn';
        snd.paper();
      }
    } else if (N.ph === 'turn') {
      game.first.gone();
      T.at = null;
      Z.reset();
      S.fixed = 0;
      const o = S.ordered;
      S.night();
      if (o) {
        S.ordered = 0;
        S.fix++;
        S.fixed = 1;
      }
      S.ev.length = 0;
      D.cam.set = false;
      keep();
      N.ph = 'card';
      N.t = 0;
      T.bed = null;
    } else if (N.ph === 'card') {
      if (act && N.t > 0.5) {
        N.ph = 'wake';
        N.t = 0;
        T.go('house', { wake: 1 });
        T.ev.length = 0;
        snd.paper();
        setTimeout(() => snd.magpie(), 260);
      }
    } else if (N.t > 1.5) {
      G.night = null;
      greet();
    }
  }

  const greet = () => {
    if (S.visit && !S.visit.done && S.visit.when === 'morn') {
      G.next = { id: 'visit', t: 7 };
      return;
    }
    if (S.letter()) {
      G.next = { id: 'letter', t: 7 };
      return;
    }
    const id = [null, 'cow', 'emu', 'camel'][step().k];
    if (id && S.step < 8) tell(id, 9);
  };

  Object.assign(game, { skipDay, bed, takings, slumber, greet });
};
