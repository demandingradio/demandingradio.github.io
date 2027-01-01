// Outback: getting on the train at Longwater, walking through it from car to car, talking to whoever’s aboard, the jigsaw, and getting off.
P.parts.train.ride = (train) => {
  const { car, crowd, voice, GATE, KS, L, M, S, solid, T, X, Y } = train;

  // where each car stands at the platform, and where on the ground its door is. The engine’s at the right-hand end
  const N = P.LONGWATER.train,
    left = (i) => N.x - (i + 1) * N.pitch,
    spot = (i) => left(i) + 1 + N.doors[KS[i] === 19 ? 1 : 0],
    spots = KS.map((k, i) => ({ i, k, x: spot(i), y: N.y }));

  // into car i. from: 'off' the platform, or through the door at the 'l'eft or the 'r'ight of it
  const into = (i, from, y) => {
    const r = car(KS[i]),
      me = T.me;
    T.at = 'room';
    T.t = 0;
    T.act = T.talk = T.keys = T.darts = null;
    T.room = { ...r, i, music: 'shops', hot: hots(r, i), seen: 1 };
    T.people = crowd(r.car);
    Object.assign(
      me,
      from === 'l' ? { x: 13, y, face: 0 } : from === 'r' ? { x: r.w - 13, y, face: 1 } : { x: r.door, y: 78, face: 2, moving: 0, vx: 0, vy: 0 },
    );
    Object.assign(T.dog, { x: me.x + (from === 'l' ? -6 : from === 'r' ? 6 : 12), y: me.y + 3, go: 0 });
    S.seen.train = 1;
  };

  // what you can use in a car: the way off, the engine’s door, and the jigsaw. Everything else is only for looking at
  function hots(r, i) {
    const H = [[r.door, 72, 'step down', () => T.ev.push({ k: 'offtrain' })]];
    if (!i)
      H.push([
        X(0.25),
        Y(-2.04),
        'try the engine’s door',
        () => T.ev.push({ k: 'line', s: 'Shut. Behind it, somebody says they’re waiting on a signal. They don’t sound worried.' }),
      ]);
    const j = r.things.find((q) => q.k === 'jigsaw');
    if (j)
      for (const [x, y] of [
        [j.x0 - 9, j.y - 8],
        [j.x1 + 9, j.y - 8],
        [j.x, j.y0 - 5],
        [j.x, j.y + 7],
      ])
        H.push([x, y, 'put the last piece in', () => T.ev.push({ k: 'jigsaw' })]);
    return H;
  }

  // through to the next car, when you walk into the end of this one
  const step = (k) => {
    const r = T.room,
      me = T.me;
    if (T.talk || T.at !== 'room' || T.t < 0.12 || me.y < GATE[0] || me.y > GATE[1]) return;
    const d = me.x < 13 && k.l ? 1 : me.x > r.w - 13 && k.r ? -1 : 0,
      i = r.i + d;
    if (!d || i < 0 || i >= KS.length) return;
    T.ev.push({ k: 'snd', s: 'door' });
    into(i, d > 0 ? 'r' : 'l', me.y);
  };

  // on the platform, by the door of car i
  const wait = (i) => {
    const q = spots[i];
    T.at = 'longwater';
    T.t = 0;
    T.act = T.room = T.talk = null;
    T.people = [];
    Object.assign(T.me, { x: q.x, y: q.y - 3, face: 3, moving: 0, vx: 0, vy: 0 });
    Object.assign(T.dog, { x: q.x - 16, y: q.y - 6, go: 0 });
  };

  const off = () => wait(T.room.i);

  // on the platform: the door you’re standing at
  const near = (x, y) => {
    if (y < N.y - 15) return null;
    const q = spots.find((s) => Math.abs(s.x - x) < 15);
    return q ? { k: 'board', i: q.i, say: `step up: ${car(q.k).name}`, x: q.x, y: q.y } : null;
  };

  const chat = (p) => {
    if (p.lie) {
      T.ev.push({ k: 'line', s: P.ABED[(train.ids.indexOf(p.id) + S.days) % P.ABED.length] });
      return;
    }
    const q = P.ABOARD[p.id];
    T.say(p.id, [q.say[(S.days + p.n++) % q.say.length]]);
  };

  const N0 = { KS, car, spots, left, into, wait, off, near, step, chat, solid, crowd, voice };
  // (kept out of what gets listed when the game’s compared with its record: it never changes)
  for (const o of [T, L]) Object.defineProperty(o, 'train', { value: N0 });
};
