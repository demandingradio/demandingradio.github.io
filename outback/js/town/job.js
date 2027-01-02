// Outback: the line at the top (T.job), where the arrow points (T.next), the petrol pump, and the race caller. The rooms and the opal field are added on here.
P.parts.town.job = (town) => {
  const { hyp, ready, rec, S, T } = town;

  // what the line at the top says
  T.job = () => {
    const f = T.fete;
    if (T.at === 'longwater') return [P.LONGWATER.name, T.longwater.part(T.me.x, T.me.y)];
    if (T.at === 'house') {
      const U = T.tour;
      return U ? (U.left.length ? ['Pull off the dust sheets', `${U.n} of 5`] : ['Follow Vern outside']) : ['Home'];
    }
    const know = T.quiet && T.quiet(),
      G0 = know ? null : S.load[0],
      of = know ? null : S.offer(),
      nm = (id) => (id === 'kids' ? 'Kit and Posy' : rec(id).name);
    if (G0) {
      const o = S.step_[G0.i].o;
      return [
        `Take ${o.load} to ${nm(o.to)}`,
        '$' + String(S.load.filter((q) => S.step_[q.i].o.to === o.to).reduce((a, q) => a + q.v, 0)).replace(/\B(?=(\d{3})+$)/g, ',') + ' worth',
      ];
    }
    if (!(f && !f.over) && of)
      return [`${nm(of.o.from)} ${of.o.from === 'kids' ? 'have' : 'has'} something for you`, `$${String(of.cost).replace(/\B(?=(\d{3})+$)/g, ',')}`];
    if (f && f.k === 'races' && !f.over) return [f.job];
    if (f && !f.over) return [f.job, `${f.hits} of ${f.n}`];
    if (T.room && T.room.car)
      return [T.room.name, T.room.car === 2 ? 'at the front of the train' : T.room.car === 19 ? 'at the very back of the train' : `car ${T.room.no} of 19`];
    const L = T.newsy(),
      n = L.length;
    if (T.field.near()) {
      const c = S.bag.small ? S.bag.small.n : 0;
      return ['The opal field', c ? `${c} chip${c > 1 ? 's' : ''} in your pocket` : 'dig anywhere you like'];
    }
    return [T.at === 'room' ? T.room.name : 'Mullock', n > 2 ? `${n} people have news` : n ? news(L) : 'the ute’s where you left it'];
  };

  // who’s got something new to say. Two or fewer, and it says who, and where you’ll find them
  T.newsy = () => (T.big() || (T.fete && !T.fete.over) ? [] : T.people.filter((p) => ready(rec(p.id))));

  const WHERE = {
      store: 'at the store',
      agent: 'at Doug’s',
      pub: 'at the pub',
      school: 'at the school',
      clinic: 'at the clinic',
      church: 'at the church',
      gems: 'at the gem shop',
      petrol: 'at the petrol',
      garage: 'at the garage',
      hall: 'at the hall',
    },
    news = (L) => {
      const a = L.map((p) => (p.id === 'kids' ? 'Kit and Posy' : rec(p.id).name)),
        one = L.every((p) => p.room === L[0].room) && (!L[0].room || !T.room || T.room.k !== L[0].room);
      return `${a.join(a[0] === 'Kit and Posy' || a[1] === 'Kit and Posy' ? ', and ' : ' and ')} ${
        L.length > 1 || L[0].id === 'kids' ? 'have' : 'has'
      } news${one ? ', ' + (WHERE[L[0].room] || 'out in the street') : ''}`;
    };

  // the nearest thing worth walking to, for the arrow
  // filling up: hold the button, and watch the needle
  T.pumpTick = (dt, k) => {
    const f = T.fill;
    f.t += dt;
    T.me.moving = 0;
    if (k.held && S.fuel < 1 && f.t > 0.5) {
      S.fuel = Math.min(1, S.fuel + dt * 0.24);
      f.v += dt * 0.24;
      f.go = 1;
      if ((f.n = (f.n || 0) + dt) > 0.09) {
        f.n = 0;
        T.ev.push({ k: 'snd', s: 'tick', a: [Math.floor(S.fuel * 9)] });
      }
    } else if (f.go && (!k.held || S.fuel >= 1)) {
      f.done = (f.done || 0) + dt;
      if (S.fuel >= 1 && !f.full) {
        f.full = 1;
        f.done = -0.5;
        T.ev.push({ k: 'snd', s: 'ding', a: [1] });
      }
      if (f.done > 0.9 || (f.full && f.done > 0.3)) {
        const v = Math.min(S.money, Math.max(1, Math.round(f.v * 38)));
        T.fill = null;
        T.ev.push({ k: 'spend', v });
        T.ev.push({ k: 'line', s: S.fuel >= 1 ? `Full. That’s $${v}. Val waves it off to the cent.` : `That’s $${v} worth.` });
      }
    } else if (k.act && !f.go && f.t > 0.6) T.fill = null;
    if (k.held) f.done = f.full ? f.done : 0;
  };

  const door = (p) => {
    if (!p || !p.room) return p;
    const L = T.LOTS.find((q) => q.k === p.room);
    return { x: L.door, y: L.y + 6, room: p.room, id: p.id };
  };

  T.next = () => {
    const f = T.fete,
      me = T.me,
      who = T.quiet && T.quiet() ? null : S.load[0] ? S.step_[S.load[0].i].o.to : !(f && !f.over) && S.offer() ? S.offer().o.from : null,
      W2 = who && T.people.find((p) => p.id === who);
    if (W2) return door(W2);
    const L = f && !f.over ? (f.spots.length ? f.spots.filter((s) => !s.done) : T.people.filter((p) => !p.hit)) : [];
    let b = null;
    for (const q of L) if (!b || hyp(q.x - me.x, q.y - me.y) < hyp(b.x - me.x, b.y - me.y)) b = q;
    return b;
  };

  T.call = () => {
    const r = T.race;
    if (!r || r.t < 0) return 'They’re lined up. One of them’s facing the other way.';
    const o = r.x
        .map((x, i) => [x, i])
        .sort((a, b) => b[0] - a[0])
        .map((q) => P.HORSES[q[1]][0]),
      q = Math.max(...r.x);
    return q < 330
      ? `They’re off. ${o[0]} was off slightly before.`
      : q < 560
        ? `It’s ${o[0]} from ${o[1]}. ${o[4]} has stopped to look at something.`
        : q < 800
          ? `${o[4]} has finished looking. ${o[0]} still in front.`
          : q < 1000
            ? `Round the last drum. ${o[0]}, ${o[1]}, and a dog.`
            : `${o[0]}! ${o[1]}! They’re all still upright!`;
  };

  P.makeRooms(S, T);

  T.field = P.makeField(S, T);

  T.longwater = P.makeLongwater(S, T);
  P.makeTrain(S, T);
};
