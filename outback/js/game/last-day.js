// Outback: the end of the year. Vern’s truck comes in the way it came in with you, with somebody new in the other seat. You put the kettle on. After that there’s one more person about the place.
P.makeLastDay = function (S, T, R, X) {
  const E = { on: 0, i: 0, t: 0, said: 0 };
  let L = [];
  E.start = () => {
    L = P.CLOSING.map(([id, a, b]) => ({ id, s: (S.chats[id] || 0) >= P.FOLK.find((p) => p.id === id).chats.length ? a : b }));
    L.unshift({ s: 'February, 1993.' });
    L.push({ s: 'And Vern’s truck’s on the road, with somebody in the other seat.' });
    Object.assign(E, { on: 1, i: 0, t: -1.6 });
    X.goTo(() => {
      T.go('drive', { back: 1, auto: { v: 0.37 }, from: 6950 });
      R.herds.length = 0;
      X.fresh();
    });
  };
  // one line, a bit of road, the next line
  // nothing moves on till you ask it to: the button goes to the next line, and after the last one, it's Get out
  E.last = () => E.i >= L.length - 1;
  E.next = () => {
    if (E.on !== 1) return;
    if (E.i < L.length - 1) {
      E.i++;
      E.t = 0;
    } else E.arrive();
  };
  E.tick = (dt, act) => {
    if (E.on === 1) {
      R.hour = 17.3 + Math.min(1.1, R.t / 80);
      if (E.i < L.length) {
        E.t += dt;
        const d = 1.8 + L[E.i].s.length * 0.058;
        if (E.t > d + 0.8 || (act && E.t > 0.25 && E.i < L.length - 1)) {
          E.i++;
          E.t = act ? 0 : -0.5;
        }
      }
      if (E.i >= L.length - 1 && R.auto) R.auto.v = Math.min(0.8, R.auto.v + dt * 0.1);
    }
  };
  E.line = () => (E.on === 1 && E.i < L.length && E.t > 0 && E.t < 1.8 + L[E.i].s.length * 0.058 ? L[E.i] : null);
  E.arrive = () => {
    if (E.on !== 1) return;
    E.on = 2;
    X.goTo(() => {
      T.at = null;
      T.ev.length = 0;
      X.fresh();
      S.tour = 9;
      S.truck = { x: 1124, y: 722, a: 16 };
      S.guide = { x: 1152, y: 674, tx: 1152, ty: 674, face: 0, step: 0, go: 0 };
      S.extra = { id: 'ash', x: 1174, y: 684, face: 1, step: 0, go: 0 };
      Object.assign(S.me, { x: 1096, y: 680, face: 0 });
      S.trail();
      S.dogs.forEach((d, i) => {
        d.x = 1086 - i * 10;
        d.y = 664;
      });
      T.talk = {
        id: 'vern',
        L: P.TURNUP.flatMap(([w, s]) => T.lines(w, [s])),
        i: 0,
        t: 0,
        then: () => {
          E.on = 3;
        },
      };
    });
  };
  E.door = () => E.on === 3 && Math.hypot(S.me.x - 1108, S.me.y - 640) < 32;
  E.finish = () => {
    E.on = 0;
    X.goTo(() => {
      S.tour = 0;
      S.truck = S.guide = S.extra = null;
      S.seen.guest = 1;
      S.guest();
      X.end();
      X.keep();
    });
  };
  return E;
};
