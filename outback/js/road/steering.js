// Outback: how the wheels grip, bumping into things, the horn, and turning the wheel.
P.parts.road.steering = (trip) => {
  const { cells, clamp, COLS, hyp, lines, R, ROWS, S, TANK, wire, wrap } = trip;

  const TOP = { road: 218, tar: 226, track: 176, dirt: 142, salt: 250, sand: 104, water: 66 },
    GRIP = { road: 5, tar: 5.6, track: 5, dirt: 4.2, salt: 1.5, sand: 6, water: 6 };

  const shove = (x, y, m) => {
    let hit = 0;
    const cx = (x / 256) | 0,
      cy = (y / 256) | 0;
    for (let j = Math.max(0, cy - 1); j <= Math.min(ROWS - 1, cy + 1); j++)
      for (let i = Math.max(0, cx - 1); i <= Math.min(COLS - 1, cx + 1); i++)
        for (const t of cells[j * COLS + i]) {
          if (!t.r) continue;
          const dx = x - t.x,
            dy = (y - t.y) * 1.25,
            d = hyp(dx, dy),
            b = t.r + m;
          if (d < b) {
            x = t.x + (dx / (d + 0.01)) * b;
            y = t.y + ((dy / (d + 0.01)) * b) / 1.25;
            hit = 1;
          }
        }
    for (const s of wire()) {
      if (Math.abs(s[0] - x) > 60 || Math.abs(s[1] - y) > 90) continue;
      const dx = s[2] - s[0],
        dy = s[3] - s[1],
        t = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy), 0, 1),
        px = x - s[0] - dx * t,
        py = y - s[1] - dy * t,
        d = hyp(px, py);
      if (d < m) {
        x += (px / (d + 0.01)) * (m - d);
        y += (py / (d + 0.01)) * (m - d);
        hit = 2;
      }
    }
    return [x, y, hit];
  };

  R.say = (id, L, then) => {
    R.talk = { id, L, i: 0, t: 0, then };
  };

  R.TANK = TANK;

  R.horn = () => {
    R.hoot = 0.5;
    R.ev.push({ k: 'horn' });
    for (const h of R.herds) if (hyp(h.x - R.x, h.y - R.y) < 330 && h.on) h.run = 1.6;
  };

  // you, at the wheel: W goes, S brakes and then backs up, A and D turn the wheels, Space pulls the handbrake. Let the wheel go and the ruts will carry you along a bit.
  function wheel(dt, k, s) {
    const st = (k.r ? 1 : 0) - (k.l ? 1 : 0),
      G = S.gear || {},
      hb = k.brake ? 1 : 0;
    R.st = (R.st || 0) + (st - (R.st || 0)) * Math.min(1, dt * (st ? 8 : 12));
    let top = TOP[s] * (G.engine ? 1.18 : 1) * (G.tyres && /track|dirt|sand/.test(s) ? 1.22 : 1);
    const sp = Math.abs(R.v);
    // nothing in the tank: the engine’s off, and you roll to a stop
    const dry = S.fuel <= 0;
    if (k.u && !dry) R.v += (R.v < 0 ? 380 : 172 * (1.08 - 0.72 * clamp(R.v / top, 0, 1)) * (G.engine ? 1.2 : 1)) * dt;
    else if (k.d) R.v = R.v > 4 ? Math.max(0, R.v - 330 * dt) : dry ? 0 : Math.max(-66, R.v - 120 * dt);
    else R.v -= Math.sign(R.v) * Math.min(sp, 58 * dt);
    if (hb) R.v -= Math.sign(R.v) * Math.min(sp, 190 * dt);
    if (R.v > top) R.v = Math.max(top, R.v - 270 * dt);
    const bite = clamp(sp / 62, 0, 1) * (1 - 0.5 * clamp(sp / 230, 0, 1)),
      n = R.near;
    if (!st && sp > 40 && R.v > 0 && n && n.l >= 0 && n.d < n.w + 8) {
      const p = lines[n.l].p,
        a = p[Math.max(0, n.i - 1)],
        b = p[Math.min(p.length - 1, n.i + 3)],
        f = Math.atan2(b[1] - a[1], b[0] - a[0]),
        u = Math.abs(wrap(f - R.a)) < 1.57 ? wrap(f - R.a) : wrap(f + Math.PI - R.a);
      if (Math.abs(u) < 0.75) R.a = wrap(R.a + u * Math.min(1, dt * 2.6));
    }
    R.a = wrap(R.a + R.st * 2.35 * bite * Math.sign(R.v || 1) * (hb ? 1.45 : 1) * dt);
    R.turn = R.st;
    const grip = (GRIP[s] + (G.tyres ? 1.4 : 0)) * (hb ? 0.28 : 1),
      e = Math.min(1, dt * grip);
    R.vx += (Math.cos(R.a) * R.v - R.vx) * e;
    R.vy += (Math.sin(R.a) * R.v - R.vy) * e;
    if (hb && sp > 90 && !R.sq) {
      R.sq = 0.5;
      R.ev.push({ k: 'squeal' });
    }
    R.sq = Math.max(0, (R.sq || 0) - dt);
    if (dry && !R.auto) {
      if (!k.d && sp < 9) R.v = 0;
      if (sp < 2 && !R.dry) {
        R.dry = 1;
        R.ev.push({ k: 'dry' });
      }
    } else R.dry = 0;
    S.fuel = Math.max(0, (S.fuel ?? 1) - (sp * dt) / (G.tank ? TANK * 2 : TANK));
  }

  Object.assign(trip, { TOP, GRIP, shove, wheel });
};
