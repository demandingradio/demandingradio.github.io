// Outback: other people’s cars on the road: Vern coming the other way, and whoever’s broken down. You can’t drive through any of them.
P.parts.road.cars = (trip) => {
  const { clamp, hyp, main, R } = trip;

  // a car’s three circles in a row, nose to tail: where each is along it, and how big
  const AT = [-12, 0, 12],
    SIZE = 10.5;

  // Vern: keeps to his side, pulls over when you’re coming, and if you’re in the way he slows right down and goes round
  function vern(dt) {
    const V = R.vern,
      near = hyp(V.x - R.x, V.y - R.y),
      // where you are from where he sits: how far ahead, and how far to the side
      ahead = (R.x - V.x) * Math.cos(V.a) + (R.y - V.y) * Math.sin(V.a),
      aside = (R.y - V.y) * Math.cos(V.a) - (R.x - V.x) * Math.sin(V.a),
      shut = ahead > -30 && ahead < 84 && Math.abs(aside) < 26;
    V.over ??= 9;
    V.go = clamp((V.go ?? 1) + (shut ? -dt * 2.6 : dt * 0.9), ahead < 42 && Math.abs(aside) < 21 ? 0 : 0.25, 1);
    // how far over he wants to be: and round you, on whichever side there’s more room
    const round = V.over + aside + (aside > 0 ? -29 : 29),
      to = (shut ? round : near < 330 ? 24 : 9) - V.over;
    V.over += clamp(to * 1.6, -26, 26) * dt;
    V.i -= 21 * dt * V.go;
    const q = main[Math.max(0, V.i | 0)],
      q2 = main[Math.max(0, (V.i | 0) - 5)],
      f = V.i % 1;
    V.a = Math.atan2(q2[1] - q[1], q2[0] - q[0]);
    V.x = q[0] + ((q2[0] - q[0]) / 5) * (1 - f) + Math.sin(V.a) * -V.over;
    V.y = q[1] + ((q2[1] - q[1]) / 5) * (1 - f) + Math.cos(V.a) * V.over;
    if (near < 120 && !V.waved) {
      V.waved = 1;
      R.ev.push({ k: 'vern' });
    }
    if (V.i < 12) R.vern = null;
  }

  // you against a car: it doesn’t give, so you do
  function bump(dt, c) {
    if (hyp(c.x - R.x, c.y - R.y) > 60) return;
    let px = 0,
      py = 0;
    for (const a of AT)
      for (const b of AT) {
        const dx = R.x + px + Math.cos(R.a) * a - c.x - Math.cos(c.a) * b,
          dy = R.y + py + Math.sin(R.a) * a - c.y - Math.sin(c.a) * b,
          d = hyp(dx, dy) || 0.01,
          into = SIZE * 2 - d;
        if (into > 0) {
          px += (dx / d) * into;
          py += (dy / d) * into;
        }
      }
    const d = hyp(px, py);
    if (!d) return;
    R.x += px;
    R.y += py;
    // whatever speed you had going into it is gone, and what you had going past it isn’t
    const ux = px / d,
      uy = py / d,
      into = -(R.vx * ux + R.vy * uy);
    if (into > 0) {
      if (into > 45) R.ev.push({ k: 'thud', hit: 1 });
      R.vx += ux * into;
      R.vy += uy * into;
      const left = R.vx * Math.cos(R.a) + R.vy * Math.sin(R.a);
      R.v = Math.sign(R.v) * Math.min(Math.abs(R.v), Math.max(0, Math.sign(R.v) * left));
    }
  }

  const cars = (dt) => {
    if (R.vern) vern(dt);
    if (R.auto) return;
    if (R.vern) bump(dt, R.vern);
    // (its picture’s parked a bit to the right of whoever’s standing by it, nose to the left)
    if (R.stop && R.stop.car) bump(dt, { x: R.stop.x + 30, y: R.stop.y - 5, a: Math.PI * 1.06 });
  };

  Object.assign(trip, { cars });
};
