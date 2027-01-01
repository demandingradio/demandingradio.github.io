// Outback: who’s walking about in Longwater, and the birds on the river. They’re for company: they stop, they look about, they go on. They step round you.
P.parts.longwater.people = (place) => {
  const { hyp, L, N } = place;

  const walkers = N.walks.map(([id, way, stay], i) => ({
      id,
      way,
      stay,
      n: 1,
      dir: 1,
      x: way[0][0],
      y: way[0][1],
      t: 0,
      wait: (i * 3.7) % stay,
      step: i * 9,
      face: 2,
      moving: 0,
    })),
    ducks = Array.from({ length: 13 }, (_, i) => {
      const x = [300, 330, 352, 960, 990, 1010, 1440, 2090, 2740, 2770, 2800, 3900, 4240][i];
      return { x, y: 0, off: ((i * 37) % 90) - 50, v: i % 2 ? 1 : -1, t: i * 2.3, big: i % 6 === 3 };
    });

  // somewhere else along their way each time you come, so it isn’t the same street twice
  const scatter = (seed) => {
    const rnd = P.dice(seed * 131 + 7);
    for (const w of walkers) {
      w.n = 1 + ((rnd() * (w.way.length - 1)) | 0);
      w.dir = rnd() < 0.5 ? 1 : -1;
      const a = w.way[w.n - 1],
        b = w.way[w.n],
        u = rnd();
      w.x = a[0] + (b[0] - a[0]) * u;
      w.y = a[1] + (b[1] - a[1]) * u;
      if (w.dir < 0) w.n--;
      w.wait = rnd() * w.stay * 0.6;
    }
  };

  const stroll = (dt, me) => {
    for (const w of walkers) {
      w.t += dt;
      w.moving = 0;
      const d = hyp(me.x - w.x, me.y - w.y);
      // you’re in the way: they stop, and nod
      if (d < 26) {
        w.face = Math.abs(me.x - w.x) > 10 ? (me.x > w.x ? 0 : 1) : me.y < w.y ? 3 : 2;
        w.met = (w.met || 0) + dt;
        if (w.met < 2.5) continue;
      } else if (d > 60) w.met = 0;
      if (w.wait > 0) {
        w.wait -= dt;
        if (Math.sin(w.t * 0.7) > 0.96) w.face = [0, 1, 2, 2][(w.t * 3) & 3];
        continue;
      }
      const q = w.way[w.n],
        dx = q[0] - w.x,
        dy = q[1] - w.y,
        n = hyp(dx, dy);
      if (n < 3) {
        if (w.n + w.dir < 0 || w.n + w.dir >= w.way.length) {
          w.dir = -w.dir;
          w.wait = w.stay;
          w.face = 2;
        }
        w.n += w.dir;
        continue;
      }
      const v = 46;
      w.x += (dx / n) * v * dt;
      w.y += (dy / n) * v * dt;
      w.step += v * dt;
      w.moving = 1;
      w.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 1) : dy > 0 ? 2 : 3;
    }
    for (const b of ducks) {
      b.t += dt;
      const go = Math.sin(b.t * 0.31) > -0.3 ? 1 : 0;
      b.x += b.v * (b.big ? 9 : 14) * go * dt;
      if (Math.sin(b.t * 0.13 + b.off) > 0.995) b.v = -b.v;
      if (N.bridges.some(([a, w]) => Math.abs(b.x + b.v * 20 - a) < w + 16) || b.x < 40 || b.x > L.W - 40) b.v = b.x < 40 ? 1 : b.x > L.W - 40 ? -1 : -b.v;
      b.y = L.mid(b.x) + b.off + Math.sin(b.t * 0.4) * 6;
    }
  };

  Object.assign(L, { walkers, ducks });
  Object.assign(place, { scatter, stroll });
};
