// Outback: getting to Longwater (L.go) and walking about in it (L.tick): you, Midge, and which door you’re standing at.
P.parts.longwater.walk = (place) => {
  const { clamp, H, hyp, L, lots, N, S, scatter, stroll, T, W } = place;

  L.go = () => {
    Object.assign(T.me, { x: L.ute[0] - 62, y: L.ute[1] + 4, face: 1 });
    Object.assign(T.dog, { x: L.ute[0] - 40, y: L.ute[1] + 8, loop: 0 });
    T.people = [];
    T.fete = T.room = T.keys = T.fill = T.race = T.dance = null;
    scatter(S.days || 1);
  };

  // what’s worth pressing the button for, right here
  const nearest = (x, y) => {
    for (const q of lots)
      if (q.say && Math.abs(x - q.door) < 14 && y > q.y - 2 && y < q.y + 19)
        return { k: 'line', say: q.home ? 'knock' : 'try the door', s: q.say, x: q.door, y: q.y };
    const up = L.train.near(x, y);
    if (up) return up;
    if (Math.abs(x - L.ute[0]) < 66 && Math.abs(y - L.ute[1]) < 32) return { k: 'home', x: L.ute[0], y: L.ute[1] - 6 };
    return null;
  };

  L.tick = (dt, k) => {
    const me = T.me,
      mx = (k.r ? 1 : 0) - (k.l ? 1 : 0),
      my = (k.d ? 1 : 0) - (k.u ? 1 : 0),
      v = P.PACE.longwater[k.run ? 1 : 0],
      ox = me.x,
      oy = me.y;
    P.glide(me, mx, my, v, dt, T.t);
    let x = clamp(me.x + me.vx * dt, 22, W - 22),
      y = clamp(me.y + me.vy * dt, 60, 1842);
    if (mx) me.face = mx > 0 ? 0 : 1;
    else if (my) me.face = my > 0 ? 2 : 3;
    const solid = (a, b) => L.wall(a, b) || (Math.abs(a - L.ute[0]) < 38 && b > L.ute[1] - 14 && b < L.ute[1] + 5);
    if (!solid(me.x, me.y)) {
      if (solid(x, me.y)) x = me.x;
      if (solid(x, y)) y = me.y;
    }
    me.x = x;
    me.y = y;
    const went = hyp(x - ox, y - oy);
    me.moving = went > 0.1 ? 1 : 0;
    me.step += went;
    L.vx = me.vx = (x - ox) / (dt || 1);
    L.vy = me.vy = (y - oy) / (dt || 1);
    // Midge
    const g = T.dog,
      // at your heel, or right behind you where it’s narrow
      side = x - (me.face === 1 ? -20 : 20),
      room = !L.wall(side, y + 5),
      dx = (room ? side : x - (mx ? mx * 18 : 0)) - g.x,
      dy = (room ? y + 5 : y - (my || 0) * 16 + 1) - g.y,
      d = hyp(dx, dy);
    g.go = 0;
    if (d > 12) {
      const s = Math.min(v * 1.05, d * 3.2);
      g.x += (dx / d) * s * dt;
      g.y += (dy / d) * s * dt;
      g.step += s * dt;
      g.f = dx < 0 ? 1 : 0;
      g.go = s > 14;
    }
    stroll(dt, me);
    T.act = nearest(x, y);
    if (k.act) T.press();
  };

  // for the map, and for notes: which part of town this is
  L.part = (x, y) => {
    const q = lots.filter((o) => o.name && Math.abs(o.x + o.w / 2 - x) < o.w / 2 + 20 && y > o.y - 4 && y < o.y + 60)[0];
    if (q) return q.k === 'station' ? 'the railway station' : q.name;
    if (L.wet(x, y) > -20 || (L.deck(x, y) && y > 940)) return L.bridge(x) ? 'on the bridge' : L.deck(x, y) ? 'the wharf' : 'by the river';
    if (y > 1590 && x > N.pens[0] - 20 && x < 4440) return 'the saleyards';
    const s = N.streets.find((o) => (o[2] === o[4] ? Math.abs(y - o[2]) < o[5] + 36 : Math.abs(x - o[1]) < o[5] + 16 && y > o[2] && y < o[4]));
    return y > 1790 && x > L.train.left(18) && x < N.train.x + 210
      ? 'beside the train'
      : s
        ? s[0]
        : y > 1200
          ? 'the far bank'
          : y < 380
            ? 'the top of town'
            : 'by the river';
  };
};
