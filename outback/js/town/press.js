// Outback: the one button in town, and ordering from the catalogue.
P.parts.town.press = (town) => {
  const { rec, S, say, T } = town;

  const hit = () => {
    const f = T.fete;
    f.hits++;
    if (f.hits >= f.n && !f.over) {
      f.over = 1;
      S.been[f.k] = 1;
      f.ending = 0.1;
    }
  };

  function press() {
    const a = T.act;
    if (!a) return;
    if (a.k === 'talk') {
      const q = a.p,
        f = T.fete;
      if (T.big() && T.gives(q.id)) T.chatTo(q);
      else if (f && !f.over && f.k === 'dance' && !q.hit) {
        q.hit = 1;
        T.dance = { q, t: 0, x: q.x, y: q.y };
        T.ev.push({ k: 'dance' });
      } else if (f && !f.over && f.k === 'xmas' && !q.hit) {
        q.hit = q.told = 1;
        const s = P.CRACKERS[f.hits % 6];
        T.ev.push({ k: 'cracker' });
        say(q.id, [rec(q.id).ev.xmas], () => {
          T.ev.push({ k: 'card', b: s });
          hit();
        });
      } else T.chatTo(q);
    } else if (a.k === 'spot') {
      const s = a.s,
        f = T.fete,
        i = f.spots.indexOf(s);
      s.done = 1;
      T.ev.push({ k: 'spot', f: f.k });
      if (f.k === 'show') {
        T.ev.push({ k: 'card', b: P.SHOWS[i] });
        hit();
      } else if (f.k === 'races') {
        const mine = (S.days * 7 + S.step) % 5;
        T.race = { t: -1, mine, x: P.HORSES.map(() => 150), v: P.HORSES.map((_, k) => 58 + ((k * 13 + S.days * 5) % 7)), order: [], said: '' };
        T.ev.push({ k: 'card', b: `You’ve drawn ${P.HORSES[mine][0]}. Doug’s sorry for you.` });
      } else {
        if (f.k === 'gym') T.dog.loop = 1;
        hit();
      }
    } else if (a.k === 'order') order();
    else if (a.k === 'fund') T.fund();
    else if (a.k === 'way') T.ev.push({ k: 'enter', r: a.r });
    else if (a.k === 'stone') T.field.pick(a.s);
    else if (a.k === 'line') T.ev.push({ k: 'line', s: a.s });
    else if (a.k === 'pump') T.ev.push({ k: 'fuel' });
    else if (a.k === 'home') T.ev.push({ k: 'home' });
    else if (a.k === 'board') T.ev.push({ k: 'board', i: a.i });
    else if (a.k === 'out') T.ev.push({ k: 'out' });
    else T.ev.push({ k: 'use', what: a.k });
  }

  function order() {
    const F = P.FIXES[S.fix];
    if (!T.asked) {
      T.asked = 1;
      say('nance', [F.say, `That’s $${String(T.price()).replace(/\B(?=(\d{3})+$)/g, ',')}. He can do it overnight, if you leave him a sandwich.`]);
    } else if (S.money >= T.price()) {
      S.money -= T.price();
      S.tally.spent += T.price();
      S.ordered = 1;
      T.ev.push({ k: 'paid' });
      say('nance', ['Done. Leave the sandwich on the step.']);
    } else {
      T.ev.push({ k: 'snd', s: 'nope' });
      say('nance', ['Not today, by the look of it. It’ll keep. The catalogue’s from 1986.']);
    }
  }

  T.press = press;

  Object.assign(town, { hit, press, order });
};
