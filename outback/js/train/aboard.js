// Outback: who’s in which car at this hour, sitting, standing or in bed, just as they’d be in Carriage. (Their days are in js/data/train-made.js, what they say in train-people.js.)
P.parts.train.aboard = (train) => {
  const { car, S, X, Y } = train,
    ids = Object.keys(P.ABOARD),
    FACE = { R: 0, L: 1, D: 2, U: 3 };

  // the row of somebody’s day that holds at h
  const now = (id, h) => {
    const L = P.TRAIN_MADE.days[id];
    let r = L[L.length - 1];
    for (const q of L) if (q[0] <= h) r = q;
    return r;
  };

  // everybody in car k. Two people never get the same chair: whoever’s first in the list has it, and the other takes their second choice, or the nearest that’s free
  const crowd = (k) => {
    const h = S.clock.h % 24,
      gone = new Set(),
      out = [],
      sit = (c, x, u) => {
        const r = car(c),
          free = r.seats.filter((q) => !gone.has(q)).sort((a, b) => Math.hypot(a.x0 - x, a.u - u) - Math.hypot(b.x0 - x, b.u - u))[0];
        return free && Math.hypot(free.x0 - x, free.u - u) < 0.4 ? free : null;
      };
    ids.forEach((id, n) => {
      const [, how, ...o] = now(id, h),
        p = { id, room: 'car' + k, t: n * 1.7, face: 2, f0: 2, n: 0, gap: 1 };
      let place = null;
      if (how === 's') {
        let c = o[0],
          q = sit(...o.slice(0, 3));
        if (!q && o.length > 3) {
          c = o[3];
          q = sit(...o.slice(3, 6));
        }
        if (!q) {
          c = o[0];
          q = car(c).seats.find((s) => !gone.has(s) && /chair|sofa|bench|stool/.test(s.k));
        }
        if (q) gone.add(q);
        if (c !== k) return;
        if (q) Object.assign(p, { x: q.x, y: q.y, f0: FACE[q.f], sit: q });
        // not a chair left: they stand
        else place = [c, o[1], o[2], 'D'];
      } else if (how === 'l') {
        if (o[0] !== k) return;
        const x = X(o[2]),
          y = Y(o[1]),
          bed = car(k).things.find((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1);
        // (you talk to them from the foot of the bed)
        Object.assign(p, { x, y, lie: 1, gap: bed ? bed.y1 - y + 6 : 1 });
      }
      // going round: a different stop each half hour, and only seen if it’s in this car
      else place = how === 'w' ? o[(Math.floor(h * 2) + n) % o.length] : o;
      if (place) {
        const q = place;
        if (q[0] !== k) return;
        Object.assign(p, { x: X(q[2]), y: Math.max(70, Math.min(166, Y(q[1]))), f0: FACE[q[3]] });
        // not inside the furniture, and not inside each other
        const r = car(k),
          bad = (x, y) => train.solid(r, x, y) || out.some((b) => Math.abs(b.x - x) < 13 && Math.abs(b.y - y) < 9);
        for (let i = 1; i < 60 && bad(p.x, p.y); i++) {
          const a = i * 2.4,
            x = X(q[2]) + Math.cos(a) * i * 0.9,
            y = Y(q[1]) + Math.sin(a) * i * 0.6;
          if (x > 14 && x < r.w - 14 && y > 70 && y < 167 && !bad(x, y)) Object.assign(p, { x, y });
        }
      }
      // the crew’s bench is behind their table: you talk across it
      if (k === 3 && p.sit && p.y < 80) p.gap = 40;
      p.face = p.f0;
      out.push(p);
    });
    return out;
  };

  // how they sound when they talk: one of the thirteen voices there are
  const voice = (id) => (ids.indexOf(id) * 5) % 13;

  Object.assign(train, { crowd, ids, voice });
};
