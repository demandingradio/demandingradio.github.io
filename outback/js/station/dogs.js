// Outback: the dogs: round the back of whoever you whistled, then along behind the tail of them.
P.parts.station.dogs = (station) => {
  const { back, BOT, clamp, clock, dogCount, dogs, ev, gate, GH, GY, hyp, L, me, order, R, ROW, S, solid, TOP, wide, YL, YR } = station;

  // ---------- the dogs: round the back of whoever you whistled, then along behind the tail of them ----------
  function kelpies(dt) {
    const nd = dogCount();
    for (let n = 0; n < nd; n++) {
      const dog = dogs[n];
      let tx,
        ty,
        sp = 150;
      dog.mode = 'heel';
      if (dog.jobs.length) {
        [tx, ty] = dog.jobs[0];
        sp = 285 + 12 * S.level;
        dog.mode = 'work';
        if (hyp(tx - dog.x, ty - dog.y) < 17 || (dog.jt = (dog.jt || 0) + dt) > 2.2) {
          dog.jobs.shift();
          dog.jt = 0;
          if (dog.jobs.length % 3 === 1) ev.push({ k: 'bark', n });
        }
      } else if (order.length) {
        const [a, b, ux, uy] = back(46 + ((order.length / wide()) | 0) * ROW),
          w = Math.sin(clock.t * 2.1 + n * 2.1) * (30 + n * 8);
        tx = a - uy * w;
        ty = b + ux * w;
        sp = 175;
        dog.mode = 'work';
      } else {
        const u = [
            [-20, 5],
            [20, 5],
            [7, -15],
            [-9, 14],
          ][me.face],
          o = [
            [0, 0],
            [-13, 11],
            [11, 15],
          ][n];
        tx = me.x + u[0] + o[0];
        ty = me.y + u[1] + o[1];
      }
      tx = clamp(tx, L + 6, R - 6);
      ty = clamp(ty, TOP + 8, BOT);
      const dx = tx - dog.x,
        dy = ty - dog.y,
        d = hyp(dx, dy),
        v = d < 5 ? 0 : Math.min(sp, dog.jobs.length ? sp : d * 4),
        e = Math.min(1, dt * 9);
      dog.vx += ((d > 1 ? (dx / d) * v : 0) - dog.vx) * e;
      dog.vy += ((d > 1 ? (dy / d) * v : 0) - dog.vy) * e;
      for (const t of solid) {
        const ox = dog.x - t.x,
          oy = (dog.y - t.y) * 1.5,
          o = hyp(ox, oy);
        if (o < t.r + 7) {
          dog.vx += (ox / (o + 0.01)) * 1600 * dt;
          dog.vy += (oy / (o + 0.01)) * 1600 * dt;
        }
      }
      const was = dog.x;
      dog.x += dog.vx * dt;
      dog.y += dog.vy * dt;
      [dog.x, dog.y] = station.wall(dog.x, dog.y, 4);
      dog.hop = Math.max(0, dog.hop - dt);
      const inGate = gate.open > 0.8 && dog.y > GY && dog.y < GY + GH;
      for (const F1 of [YL, YR])
        if (!inGate && (((was - F1) * (dog.x - F1) <= 0 && was !== dog.x) || (Math.abs(dog.x - F1) < 9 && Math.abs(dog.vx) > 30)) && dog.hop <= 0)
          dog.hop = 0.38;
      const s2 = hyp(dog.vx, dog.vy);
      dog.step += s2 * dt;
      if (s2 > 8) dog.dir = Math.abs(dog.vx) > Math.abs(dog.vy) * 0.7 ? (dog.vx < 0 ? 1 : 0) : dog.vy < 0 ? 3 : 2;
      dog.idle = s2 < 8 && !order.length ? dog.idle + dt : 0;
      dog.lie = clamp(dog.lie + (dog.idle > 5 + n ? 1 : -1) * dt * 4, 0, 1);
    }
  }

  Object.assign(station, { kelpies });
};
