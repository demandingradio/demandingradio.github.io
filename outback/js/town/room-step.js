// Outback: going into a room and out again, what’s solid in there, and one step of it (T.roomTick).
P.parts.rooms.roomStep = (insides) => {
  const { go, R0, S, T } = insides;

  const SOLID = {
    kettle: [22, 10],
    cave: 0,
    thermo: 0,
    shelf: [42, 16],
    counter: [0, 14],
    bar: [0, 16],
    till: 0,
    jar: 0,
    pies: 0,
    desk: [46, 15],
    cabinet: [18, 12],
    chair: [14, 8],
    chairs: [40, 8],
    barrel: [15, 9],
    sacks: [30, 12],
    stand: [10, 6],
    piano: [40, 14],
    pstool: 0,
    bstool: [9, 5],
    rtable: [28, 13],
    fire: [34, 8],
    pokie: [24, 12],
    kegs: [32, 18],
    pool: [76, 26],
    lunch: [40, 12],
    stubbies: [24, 10],
    pulpit: [28, 12],
    font: [20, 9],
    pillar: [16, 10],
    candles: [14, 7],
    flowers: [10, 6],
    stage: [0, 24],
    urn: [20, 10],
    radio: [44, 14],
    globe: [16, 9],
    sdesk: [26, 10],
    books: [24, 10],
    bed: [30, 34],
    scales: [14, 8],
    bones: [14, 8],
    altar: [44, 10],
    organ: [36, 14],
    pew: [62, 9],
    workb: [66, 14],
    hoist: [92, 26],
    tyres: [24, 14],
    drum: [15, 9],
    fridge: [24, 10],
    cards: [13, 8],
    case: [34, 14],
    wheel: [26, 12],
    rocks: [28, 10],
    crates: [26, 12],
    pigeon: [44, 8],
    fleeces: [30, 12],
  };

  T.solidIn = (r, x, y) =>
    r.car
      ? T.train.solid(r, x, y)
      : r.items.some(([k, a, b, w]) => {
          const s = SOLID[k];
          if (!s) return false;
          const W = (s[0] || w) / 2 + 4;
          return x > a - W && x < a + W && y > b - s[1] && y < b + 3;
        });

  T.enter = (k) => {
    const L = T.LOTS.find((q) => q.k === k),
      r = R0[k];
    T.back = { x: L.door, y: L.y + 10 };
    T.at = 'room';
    T.t = 0;
    T.act = null;
    T.keys = T.darts = null;
    T.room = { k, ...r, name: L.sign, music: T.room && T.room.k === k ? T.room.music : null, seen: S.seen['r_' + k] };
    S.seen['r_' + k] = 1;
    Object.assign(T.me, { x: r.w / 2, y: r.h - 6, face: 3, moving: 0 });
    Object.assign(T.dog, { x: r.w / 2 - 14, y: r.h - 4 });
  };

  T.exit = () => {
    T.at = 'town';
    T.t = 0;
    T.act = null;
    T.keys = null;
    Object.assign(T.me, T.back, { face: 2, moving: 0 });
    Object.assign(T.dog, { x: T.me.x - 16, y: T.me.y + 4 });
    T.room = null;
  };

  T.inside = () => T.people.filter((p) => p.room === T.room.k);

  // one step, indoors
  T.roomTick = (dt, k) => {
    const r = T.room,
      me = T.me;
    if (T.keys) {
      T.keys.t += dt;
      if (k.act && T.keys.t > 0.3) T.keys = null;
      me.moving = 0;
      return;
    }
    if (T.darts) {
      T.dartTick(dt, k);
      return;
    }
    T.reels(dt);
    const mx = (k.r ? 1 : 0) - (k.l ? 1 : 0),
      my = (k.d ? 1 : 0) - (k.u ? 1 : 0),
      ox = me.x,
      oy = me.y;
    const v = P.PACE.room[k.run ? 1 : 0];
    P.glide(me, mx, my, v, dt, T.t);
    let x = Math.max(12, Math.min(r.w - 12, me.x + me.vx * dt)),
      y = Math.max(70, Math.min(r.h - 4, me.y + me.vy * dt));
    if (mx) me.face = mx > 0 ? 0 : 1;
    else if (my) me.face = my > 0 ? 2 : 3;
    const stuck = T.solidIn(r, me.x, me.y);
    if (!stuck) {
      if (T.solidIn(r, x, me.y)) x = me.x;
      if (T.solidIn(r, x, y)) y = me.y;
    }
    me.x = x;
    me.y = y;
    const mv = Math.hypot(x - ox, y - oy);
    me.vx = (x - ox) / (dt || 1);
    me.vy = (y - oy) / (dt || 1);
    me.moving = mv > 0.1 ? 1 : 0;
    me.step += mv;
    const g = T.dog,
      dx = me.x - (me.face === 1 ? -18 : 18) - g.x,
      dy = me.y + 4 - g.y,
      d = Math.hypot(dx, dy);
    if (d > 14) {
      const s = Math.min(100, d * 3);
      const nx = g.x + (dx / d) * s * dt,
        ny = g.y + (dy / d) * s * dt;
      if (!T.solidIn(r, nx, ny)) {
        g.x = nx;
        g.y = ny;
      }
      g.step += s * dt;
      g.f = dx < 0 ? 1 : 0;
      g.go = s > 14;
    } else g.go = 0;
    g.x = Math.max(10, Math.min(r.w - 10, g.x));
    g.y = Math.max(72, Math.min(r.h - 2, g.y));
    let best = null,
      bd = 99;
    const near = (a, b, q, v) => {
      const e = Math.hypot(a - x, (b - y) * 1.1);
      if (e < q && e - (v || 0) < bd) {
        bd = e - (v || 0);
        return true;
      }
      return false;
    };
    for (const h of r.hot) if (near(h[0], h[1], 17)) best = { k: 'hot', do: h[2], f: h[3], x: h[0], y: h[1] };
    for (const p of T.inside())
      if (near(p.x, p.y + (p.gap || 12), p.gap ? 34 : 24, T.gives(p.id) || T.deals(p.id) ? 20 : T.ready(T.rec(p.id)) ? 9 : -9))
        best = { k: 'talk', p, x: p.x, y: p.y };
    if (!r.car && y > r.h - 12 && Math.abs(x - r.w / 2) < 15 && T.t > 0.4) best = { k: 'out', x: r.w / 2, y: r.h };
    for (const p of T.inside()) {
      p.t += dt;
      const e = Math.hypot(p.x - x, p.y - y);
      p.face = e < 56 ? (Math.abs(p.x - x) > 16 ? (x > p.x ? 0 : 1) : y < p.y ? 3 : 2) : (p.f0 ?? 2);
    }
    T.act = best;
    if (k.act && best) {
      if (best.k === 'out') go('exit');
      else if (best.k === 'hot') {
        best.f();
      } else T.chatTo(best.p);
    }
  };
};
