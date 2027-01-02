// Outback: you: walking, running, climbing a fence, and what you can’t walk through.
P.parts.station.you = (station) => {
  const { BOT, clamp, dam, ev, gate, GC, GH, GY, hyp, L, mark, me, order, R, S, solid, TOP, walls, YL, YR } = station;

  const wall = (a, b, m) => {
    const V = S.truck, // Vern’s, when it’s standing still side on
      parked = V && V.a === 16 && !V.dust ? [[V.x, V.y, 112, 24]] : [];
    for (const [cx, foot, w, d] of [...walls, ...parked]) {
      const l = cx - w / 2 - m,
        r = cx + w / 2 + m,
        t = foot - d - m * 0.5,
        u = foot + m * 0.6;
      if (a > l && a < r && b > t && b < u) {
        const e = [a - l, r - a, b - t, u - b],
          k = e.indexOf(Math.min(...e));
        if (k === 0) a = l;
        else if (k === 1) a = r;
        else if (k === 2) b = t;
        else b = u;
      }
    }
    return [a, b];
  };

  // ---------- you ----------
  // over the wire: this fence, and which way
  const climb = (F1, to) => {
    me.lean = 0;
    me.climb = 0.45;
    me.over = to;
    me.fence = F1;
    me.wire = null;
    ev.push({ k: 'wire' });
  };

  function walk(dt, inp) {
    me.wire = null;
    if (S.fish) {
      me.vx = me.vy = me.moved = 0;
      return;
    }
    let dx = (inp.r ? 1 : 0) - (inp.l ? 1 : 0),
      dy = (inp.d ? 1 : 0) - (inp.u ? 1 : 0);
    const m = hyp(dx, dy),
      v = P.PACE.station[inp.run ? 1 : 0];
    me.run = inp.run && m ? 1 : 0;
    if (m) {
      dx /= m;
      dy /= m;
      me.face = Math.abs(dx) > 0.3 ? (dx < 0 ? 1 : 0) : dy < 0 ? 3 : 2;
    }
    const e = 1 - Math.exp(-dt * (m ? P.WEIGHT.go : P.WEIGHT.stop));
    me.vx += (dx * v - me.vx) * e;
    me.vy += (dy * v * 0.92 - me.vy) * e;
    let nx = clamp(me.x + me.vx * dt, L + 7, R - 7),
      ny = clamp(me.y + me.vy * dt, TOP + 10, BOT - 2);
    [nx, ny] = wall(nx, ny, 6);
    if (me.climb > 0) {
      me.climb -= dt;
      nx = me.x + me.over * 40 * dt;
      ny = me.y;
      if (me.climb <= 0) nx = me.fence + me.over * 9;
    } else
      for (const F1 of [YL, YR]) {
        if (Math.abs(nx - F1) < 24 && dx && gate.open > 0.8 && ny > GY - 16 && ny < GY + GH + 14)
          ny += clamp(GC - ny, -1, 1) * Math.min(Math.abs(GC - ny), 70 * dt);
        const open = gate.open > 0.8 && ny > GY + 6 && ny < GY + GH - 2;
        if (Math.abs(nx - F1) < 8 && !open) {
          if (gate.open > 0.8 && Math.abs(me.x - F1) < 8) ny = clamp(ny, GY + 7, GY + GH - 3);
          else {
            const to = me.x < F1 ? 1 : -1;
            nx = F1 - to * 8;
            // running at it takes you over. Walking, it stops you, and the button’s there if you meant it
            if (!order.length) {
              me.wire = { fence: F1, to };
              if (dx * to > 0.5 && inp.run && (me.lean += dt) > 0.22) climb(F1, to);
            }
          }
        }
      }
    if (!dx || !inp.run) me.lean = 0;
    let round = null; // the tree, tank or dam you're pushing against
    for (const t of solid) {
      const ox = nx - t.x,
        oy = (ny - t.y) * 1.5,
        o = hyp(ox, oy),
        q = t.r + 5;
      if (o < q) {
        nx = t.x + (ox / (o + 0.01)) * q;
        ny = t.y + ((oy / (o + 0.01)) * q) / 1.5;
        round = t;
      }
    }
    {
      const ox = (nx - dam.x) / (dam.a - 2),
        oy = (ny - dam.y) / (dam.b - 2),
        o = hyp(ox, oy);
      if (o < 1) {
        nx = dam.x + (ox / o) * (dam.a - 2);
        ny = dam.y + (oy / o) * (dam.b - 2);
        round = dam;
      }
    }
    if (round && m && hyp(nx - me.x, ny - me.y) < v * dt * 0.5) {
      const k = v * dt * 0.6;
      if (Math.abs(dx) > Math.abs(dy)) ny += ny < round.y ? -k : k;
      else nx += nx < round.x ? -k : k;
    }
    me.moved = hyp(nx - me.x, ny - me.y);
    me.step += me.moved;
    me.still = me.moved > 0.2 ? 0 : me.still + dt;
    me.x = nx;
    me.y = ny;
    mark();
  }

  Object.assign(station, { wall, walk, climb });
};
