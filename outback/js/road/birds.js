// Outback: the birds along the road: galahs feeding in a mob, a crow or two on the verge, and now and then a wedge-tailed eagle going round, or a pair of them.
P.parts.road.birds = (trip) => {
  const { hyp, R, rnd, S } = trip;

  // how many in each lot, and how far they spread out
  const LOTS = { galah: [6, 6, 60, 26], crow: [1, 3, 34, 16] };

  const flock = (k, x, y) => {
    const [least, more, w, h] = LOTS[k];
    return {
      k,
      x,
      y,
      up: 0,
      b: Array.from({ length: least + ((rnd() * more) | 0) }, () => ({
        x: (rnd() - 0.5) * w,
        y: (rnd() - 0.5) * h,
        z: 0,
        f: rnd() < 0.5 ? 0 : 1,
        a: rnd() * 6,
        v: rnd(),
      })),
    };
  };

  // over here somewhere, high up. One, or a pair, one on each side of the ring
  const eagles = (x, y) => {
    if (S.clock.h > 17.5) return []; // they’ve gone home to roost
    const two = rnd() < 0.4,
      a = rnd() * 6.28,
      way = rnd() < 0.5 ? 1 : -1;
    return Array.from({ length: two ? 2 : 1 }, (_, i) => ({ cx: x, cy: y, a: a + i * 2.7, way, r: 92 + i * 26, z: 96 + i * 22, x, y, dir: 0, t: rnd() * 9 }));
  };

  const birds = (dt) => {
    for (const F of R.birds) {
      if (!F.up && hyp(F.x - R.x, F.y - R.y) < 96) {
        F.up = 0.01;
        R.ev.push({ k: 'birds', b: F.k, n: F.b.length, x: F.x, y: F.y });
      }
      if (F.up) {
        F.up += dt;
        for (const b of F.b) {
          const t = Math.max(0, F.up - b.v * 0.4);
          b.z = Math.min(120, t * 74);
          b.x += Math.cos(b.a) * t * 80 * dt + 30 * dt;
          b.y += Math.sin(b.a) * t * 46 * dt;
        }
      }
    }
    // round and round on the warm air, hardly moving a wing, and drifting a bit
    for (const e of R.eagles || []) {
      e.t += dt;
      e.a += (e.way * dt * 46) / e.r;
      e.cx += dt * 5;
      const r = e.r + Math.sin(e.t * 0.31) * 16;
      e.x = e.cx + Math.cos(e.a) * r;
      e.y = e.cy + Math.sin(e.a) * r * 0.62;
      e.dir = Math.atan2(Math.cos(e.a) * 0.62 * e.way, -Math.sin(e.a) * e.way);
    }
  };

  Object.assign(trip, { flock, eagles, birds });
};
