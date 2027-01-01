// Outback: one step of town or house (T.tick): walking, the dog, bed, the dance, the races, and what you’re standing nearest.
P.parts.town.step = (town) => {
  const { clamp, DY, hit, hyp, press, pull, rec, S, say, T, tourTick } = town;

  T.PUMPS = [
    [438, 794],
    [482, 794],
  ];

  T.tick = (dt, k) => {
    T.t += dt;
    const me = T.me;
    if (T.at === 'town') T.field.tick(dt);
    if (T.bed) {
      T.bed.t += dt;
      me.moving = 0;
      if (T.bed.dir < 0 && T.bed.t > 2.4) T.bed = null;
      return;
    }
    if (T.at === 'shed' || T.at === 'dark') return;
    if (T.tour && T.at === 'house') tourTick(dt);
    if (T.at === 'drive') {
      const w = T.road.tick(dt, k);
      if (w) T.ev.push({ k: 'arrived', w });
      return;
    }
    if (T.at === 'longwater') {
      T.longwater.tick(dt, k);
      return;
    }
    if (T.at === 'sit') {
      if (k.act && T.t > 0.6) T.ev.push({ k: 'out' });
      return;
    }
    if (T.talk) {
      me.moving = 0;
      T.talkTick(dt, k.act);
      return;
    }
    if (T.at === 'room') {
      T.roomTick(dt, k);
      if (T.room && T.room.car) T.train.step(k);
      return;
    }
    if (T.fill) {
      T.pumpTick(dt, k);
      return;
    }
    if (T.field.dig) {
      me.moving = 0;
      T.act = null;
      return;
    }
    if (T.dance) {
      const d = T.dance;
      d.t += dt;
      const a = d.t * 4.2;
      me.x = 658 + Math.cos(d.t * 0.9) * 24 + Math.cos(a) * 9;
      me.y = 216 + DY + Math.sin(d.t * 0.9) * 10 + Math.sin(a) * 4;
      d.q.x = me.x - Math.cos(a) * 18;
      d.q.y = me.y - Math.sin(a) * 8;
      me.face = Math.cos(a) > 0 ? 1 : 0;
      d.q.face = 1 - me.face;
      me.step += 40 * dt;
      me.moving = 1;
      if (d.t > 3.4) {
        [d.q.x, d.q.y] = [d.x, d.y];
        T.dance = null;
        d.q.told = 1;
        me.moving = 0;
        hit();
        say(d.q.id, [rec(d.q.id).ev.dance]);
      }
      return;
    }
    if (T.race) {
      const r = T.race;
      r.t += dt;
      me.moving = 0;
      if (r.t > 0) {
        for (let i = 0; i < 5; i++)
          if (!r.order.includes(i)) {
            r.x[i] += (r.v[i] + Math.sin(r.t * (1.1 + i * 0.23) + i * 2) * 22 + (r.x[i] > 800 ? Math.sin(i * 5 + S.days) * 9 : 0)) * dt;
            if (r.x[i] > 1090) r.order.push(i);
          }
        if (r.order.length === 5 && !r.done) {
          r.done = 1;
          T.ev.push({ k: 'raced', mine: r.mine, place: r.order.indexOf(r.mine), win: r.order[0] });
          T.race = null;
          T.fete.over = 1;
          S.been.races = 1;
        }
      }
      return;
    }
    if (T.fete && T.fete.ending) {
      T.fete.ending = 0;
      T.ev.push({ k: 'over', e: T.fete });
      return;
    }
    const mx = (k.r ? 1 : 0) - (k.l ? 1 : 0),
      my = (k.d ? 1 : 0) - (k.u ? 1 : 0),
      v = P.PACE[T.at === 'house' ? 'house' : 'town'][k.run ? 1 : 0],
      ox = me.x,
      oy = me.y;
    P.glide(me, mx, my, v, dt, T.t);
    let x = me.x + me.vx * dt,
      y = me.y + me.vy * dt;
    if (mx) me.face = mx > 0 ? 0 : 1;
    else if (my) me.face = my > 0 ? 2 : 3;
    if (T.at === 'house') {
      x = clamp(x, 14, 246);
      y = clamp(y, 70, 146);
      const solid = (a, b) => (a > 72 && a < 130 && b > 92 && b < 116) || (a > 196 && b < 100 && b > 60 && a > 204);
      if (solid(x, me.y)) x = me.x;
      if (solid(x, y)) y = me.y;
    } else {
      x = clamp(x, 22, T.W - 24);
      y = clamp(y, 134, T.H - 30);
      if (!T.wall(me.x, me.y)) {
        if (T.wall(x, me.y)) x = me.x;
        if (T.wall(x, y)) y = me.y;
      }
    }
    me.x = x;
    me.y = y;
    me.vx = (x - ox) / (dt || 1);
    me.vy = (y - oy) / (dt || 1);
    me.moving = hyp(x - ox, y - oy) > 0.1 ? 1 : 0;
    me.step += hyp(x - ox, y - oy);
    if (T.at === 'house') {
      const U = T.tour;
      let b = null,
        bd = U ? 27 : 19;
      for (const q in T.SPOTS) {
        if (U ? !(U.left.includes(q) || (q === 'out' && U.end)) : 0) continue;
        const [a, c] = T.SPOTS[q],
          d = hyp(a - x, (c - y) * 0.9);
        if (d < bd) {
          bd = d;
          b = q;
        }
      }
      T.act = b && T.t > 0.3 ? { k: b, x: T.SPOTS[b][0], y: T.SPOTS[b][1] } : null;
      if (k.act) {
        if (U && T.act && U.left.includes(T.act.k)) pull(T.act.k);
        else press();
      }
      return;
    }
    // Midge comes too, and does her round of the pegs
    const g = T.dog;
    if (g.loop > 0) {
      g.loop -= dt * 0.9;
      const a = (1 - g.loop) * 12.6;
      g.x = me.x + Math.cos(a) * 34;
      g.y = me.y + Math.sin(a) * 18;
      g.f = Math.sin(a) > 0 ? 1 : 0;
      g.step += 160 * dt;
    } else {
      const dx = me.x - (me.face === 1 ? -20 : 20) - g.x,
        dy = me.y + 5 - g.y,
        d = hyp(dx, dy);
      if (d > 12) {
        const s = Math.min(125, d * 3.2);
        g.x += (dx / d) * s * dt;
        g.y += (dy / d) * s * dt;
        g.step += s * dt;
        g.f = dx < 0 ? 1 : 0;
        g.go = s > 14;
      } else g.go = 0;
    }
    for (const p of T.people) {
      if (p.room) continue;
      p.t += dt;
      if (T.big()) p.face = hyp(p.x - x, p.y - y) < 60 ? (Math.abs(p.x - x) > 12 ? (x > p.x ? 0 : 1) : y < p.y ? 3 : 2) : p.x < 500 ? 0 : p.x > 560 ? 1 : 2;
      else if (hyp(p.x - x, p.y - y) < 40) p.face = Math.abs(p.x - x) > 12 ? (x > p.x ? 0 : 1) : y < p.y ? 3 : 2;
      else if (Math.sin(p.t * 0.5) > 0.97) p.face = [0, 1, 2, 2][(p.t * 3) & 3];
    }
    let best = null,
      bd = 30;
    const f = T.fete,
      near = (a, b, r = 30) => {
        const d = hyp(a - x, (b - y) * 1.2);
        if (d < bd && d < r) {
          bd = d;
          return true;
        }
        return false;
      };
    if (f && !f.over) for (const s of f.spots) if (!s.done && near(s.x, s.y, 27)) best = { k: 'spot', s, x: s.x, y: s.y };
    bd = best ? Math.min(bd, 16) : 30;
    for (const p of T.people) if (!p.room && !(T.big() && p.id !== 'doug') && near(p.x, p.y)) best = { k: 'talk', p, x: p.x, y: p.y };
    if (!best)
      for (const L of T.LOTS)
        if (Math.abs(x - L.door) < 13 && y > L.y - 2 && y < L.y + 17)
          best = {
            k: 'way',
            r: L.k,
            say: {
              store: 'go into the store',
              agent: 'go into Doug’s',
              pub: 'go into the pub',
              hall: 'go into the hall',
              school: 'go into the school',
              clinic: 'go into the clinic',
              church: 'go into the church',
              gems: 'go into Lou’s',
              petrol: 'go into Val’s',
              garage: 'go into Stav’s',
              dugout: 'go in, out of the heat',
            }[L.k],
            x: L.door,
            y: L.y,
          };
    if (!best) best = T.byFund();
    if (!best)
      for (const [i, c] of T.COTS.entries())
        if (Math.abs(x - c[0] - 35) < 13 && y > c[1] && y < c[1] + 15)
          best = {
            k: 'line',
            say: 'knock',
            s: [
              'Nobody home. The wireless is on.',
              '“Come back Tuesday,” says a voice. It doesn’t say which Tuesday.',
              'A cat looks at you through the flyscreen. It’s in charge.',
              'Nobody home. There’s a note: “At the pub.”',
              'You can smell a cake. You knock again. Nothing. It’s a guarded cake.',
              'Nobody home, but the garden waves at you.',
              '“We’ve already got one,” says a voice.',
              'Vern’s place. He’s out. He’s always out. He’s the mail.',
            ][i],
            x: c[0] + 35,
            y: c[1],
          };
    if (!best) for (const [a, b] of T.PUMPS) if (hyp(x - a, (y - b - 6) * 1.2) < 31) best = { k: 'pump', x: a, y: b };
    if (!best) best = T.field.act();
    if (!best && Math.abs(x - T.ute[0]) < 64 && Math.abs(y - T.ute[1]) < 32) best = { k: 'home', x: T.ute[0], y: T.ute[1] - 6 };
    T.act = best;
    if (k.act) press();
  };
};
