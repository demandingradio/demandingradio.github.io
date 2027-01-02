// Outback: one step of the shed (H.tick): the pen, you, the mate on the next stand. And what comes next (H.next).
P.parts.shed.step = (shed) => {
  const { busy, CHUTE, clamp, DOOR, GATE, H, hyp, K, MACH, MATE, packTick, PEN, press, puff, R, S, STAND, TABLE, throwTo, upTick, workTick } = shed;

  H.tick = (dt, k) => {
    H.t += dt;
    const me = H.me;
    me.moving = 0;
    for (let i = H.dust.length - 1; i >= 0; i--) {
      const q = H.dust[i];
      q.t += dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += 50 * dt;
      if (q.t > 0.8) {
        H.dust[i] = H.dust.at(-1);
        H.dust.pop();
      }
    }
    for (let i = H.fly.length - 1; i >= 0; i--) {
      const f = H.fly[i];
      f.t += dt * (f.into ? 3.4 : 2.1);
      const t = Math.min(1, f.t);
      f.x = f.x0 + (f.x1 - f.x0) * t;
      f.y = f.y0 + (f.y1 - f.y0) * t - Math.sin(t * Math.PI) * (f.into ? 30 : 38);
      f.a = t;
      if (t >= 1) {
        H.fly.splice(i, 1);
        if (!f.into) {
          H.table++;
          S.hand.table = H.table;
          H.ev.push({ k: 'land', n: H.table });
          H.thump = 1;
          for (let q = 0; q < 7; q++) puff(f.x1 + (R() - 0.5) * 24, f.y1 + 6, 0);
        }
      }
    }
    H.thump = Math.max(0, (H.thump || 0) - dt * 5);
    for (let i = H.out.length - 1; i >= 0; i--) {
      const o = H.out[i];
      o.t += dt * (o.via ? 0.55 : 1);
      const [x0, y0] = o.from || STAND,
        t = Math.min(1, o.t / 0.8),
        G1 = [PEN[2] + 12, GATE[1]],
        [ax, ay, bx, by, u] = !o.via ? [x0, y0, ...CHUTE, t] : t < 0.55 ? [x0, y0, ...G1, t / 0.55] : [...G1, ...CHUTE, (t - 0.55) / 0.45];
      o.x = ax + (bx - ax) * u;
      o.y = ay + (by - ay) * u;
      o.up = o.via && t > 0.55 ? 1 : 0;
      o.z = Math.abs(Math.sin(t * 9.4)) * 7;
      if (t >= 1) {
        H.out.splice(i, 1);
        H.ev.push({ k: 'gone', kind: S.kind[o.i] });
      }
    }
    for (const q of H.pen) {
      if (H.work && H.work.q === q) continue;
      {
        const dx = q.x - me.x,
          dy = (q.y - me.y) * 1.5,
          d = hyp(dx, dy) + 0.01;
        if (d < 13) {
          q.x += (dx / d) * (13 - d) * dt * 5;
          q.y += (dy / d) * (13 - d) * dt * 4;
        }
      }
      q.w -= dt;
      if (q.w < 0) {
        q.w = 1 + R() * 3;
        const a = R() * 6.28;
        q.vx = R() < 0.5 ? 0 : Math.cos(a) * 13;
        q.vy = q.vx ? Math.sin(a) * 9 : 0;
      }
      for (const p of H.pen)
        if (p !== q) {
          const dx = q.x - p.x,
            dy = (q.y - p.y) * 1.5,
            d = hyp(dx, dy) + 0.01,
            r0 = K() === 1 ? 26 : K() === 3 ? 30 : 17;
          if (d < r0) {
            q.x += (dx / d) * (r0 - d) * dt * 3;
            q.y += (dy / d) * (r0 - d) * dt * 2;
          }
        }
      q.x = clamp(q.x + q.vx * dt, PEN[0] + 10, PEN[2] - 9);
      q.y = clamp(q.y + q.vy * dt, PEN[1] + 10, PEN[3] - 3);
      q.st += hyp(q.vx, q.vy) * dt;
      if (q.vx) q.f = q.vx < 0 ? 1 : 0;
      q.go = q.vx ? 1 : 0;
    }
    // whoever's on the next stand
    const m = H.mate;
    if (m && !S.hand.packed) {
      m.t -= dt;
      if (m.on === null || m.on === undefined) {
        if (m.t < 0) {
          if (H.pen.length > 1 && (S.hand.by || 0) < Math.floor(S.hand.n * 0.4) && !H.work) {
            const j = H.pen.findIndex((q) => q.i !== S.DUCHESS);
            m.on = H.pen.splice(j, 1)[0].i;
            m.t = 5 + R() * 2;
            H.ev.push({ k: 'matecatch' });
          } else m.t = 1;
        }
      } else if (m.t < 0) {
        S.hand.done++;
        S.hand.stars += 1;
        S.hand.by = (S.hand.by || 0) + 1;
        H.out.push({ i: m.on, x: MATE[0], y: MATE[1], t: 0, from: MATE });
        throwTo(MATE, 1);
        H.ev.push({ k: 'mated', id: m.id, n: S.hand.done, of: S.hand.n });
        m.on = null;
        m.t = 1.6;
      }
    }
    if (H.st === 'up') {
      upTick(dt, k);
      return;
    }
    if (H.st === 'work') {
      workTick(dt);
      return;
    }
    if (H.st === 'pack') {
      packTick(dt, k.act);
      return;
    }
    const mx = (k.r ? 1 : 0) - (k.l ? 1 : 0),
      my = (k.d ? 1 : 0) - (k.u ? 1 : 0),
      n = hyp(mx, my) || 1,
      v = P.PACE.shed[k.run ? 1 : 0];
    if (mx) me.face = mx > 0 ? 0 : 1;
    else if (my) me.face = my > 0 ? 2 : 3;
    const e = 1 - Math.exp(-dt * (mx || my ? P.WEIGHT.go : P.WEIGHT.stop));
    me.vx = (me.vx || 0) + ((mx / n) * v - (me.vx || 0)) * e;
    me.vy = (me.vy || 0) + ((my / n) * v * 0.92 - (me.vy || 0)) * e;
    const solid = (x, y) =>
      (x > PEN[2] - 3 && x < PEN[2] + 9 && y > PEN[1] - 4 && Math.abs(y - GATE[1]) > 16) ||
      (x < PEN[2] + 9 && ((y > PEN[1] - 5 && y < PEN[1] + 6) || y > PEN[3] - 1)) ||
      (Math.abs(x - TABLE[0]) < 38 && y > TABLE[1] - 14 && y < TABLE[1] + 7) ||
      (x > MACH[0] - 20 && y < MACH[1] + 6) ||
      (H.mate && Math.abs(x - MATE[0]) < 20 && y < MATE[1] + 4);
    let x = clamp(me.x + me.vx * dt, 12, H.w - 12),
      y = clamp(me.y + me.vy * dt, H.floor + 14, H.h - 6);
    if (solid(x, me.y)) x = me.x;
    if (solid(x, y)) y = me.y;
    me.moving = hyp(x - me.x, y - me.y) > 0.15 ? 1 : 0;
    me.step += hyp(x - me.x, y - me.y);
    me.x = x;
    me.y = y;
    const near = (p, r) => hyp(p[0] - me.x, (p[1] - me.y) * 1.1) < r,
      done = S.hand.done >= S.hand.n && !H.fly.length;
    let a = null,
      bd = K() === 0 ? 27 : 36;
    if (!S.hand.packed && !H.idle)
      for (const q of H.pen) {
        if (q.i === S.DUCHESS && (H.pen.length > 1 || busy())) continue;
        const d = hyp(q.x - me.x, (q.y - me.y) * 1.1);
        if (d < bd) {
          bd = d;
          a = { k: 'see', q, i: q.i, x: q.x, y: q.y };
        }
      }
    if (a) {
      /* one in front of you */
    } else if (done && !S.hand.packed && !H.idle && near(MACH, 52)) a = { k: 'press', x: MACH[0], y: MACH[1] };
    else if (near(DOOR, 20)) a = { k: 'out', x: DOOR[0], y: DOOR[1] };
    H.act = a;
    if (k.act) press();
  };

  // where the arrow points
  H.next = () => {
    if (H.up || H.pack || H.work) return null;
    if (S.hand.packed && !S.sold) return DOOR;
    if (H.idle) return null;
    if (H.pen.length) {
      const L = H.pen.filter((q) => q.i !== S.DUCHESS || H.pen.length === 1);
      let b = L[0];
      for (const q of L) if (hyp(q.x - H.me.x, q.y - H.me.y) < hyp(b.x - H.me.x, b.y - H.me.y)) b = q;
      return [b.x, b.y - 4];
    }
    if (S.hand.done >= S.hand.n && !H.fly.length) return [MACH[0], MACH[1] - 40];
    return null;
  };
};
