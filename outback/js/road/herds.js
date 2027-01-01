// Outback: animals on the road: where they graze, getting out of the way, pressing up against the ute.
P.parts.road.herds = (trip) => {
  const { hyp, main, off, R, rnd, S } = trip;

  // how much room each one wants, side to side. Up and down the screen they can stand a bit closer
  const ROOM = { roo: 25, emu: 27, goat: 25, sheep: 26, cow: 38, camel: 42 };

  function apart(h, dt) {
    const w = ROOM[h.k],
      L = h.L;
    for (let n = 0; n < 2; n++)
      for (let i = 0; i < L.length; i++)
        for (let j = i + 1; j < L.length; j++) {
          const a = L[i],
            b = L[j],
            dx = b.x - a.x || 0.01,
            dy = (b.y - a.y) * 1.75,
            d = Math.sqrt(dx * dx + dy * dy) || 0.01;
          if (d >= w) continue;
          const p = (w - d) * Math.min(0.5, dt * 9),
            ux = (dx / d) * p,
            uy = ((dy / d) * p) / 1.75,
            ka = a.go || !b.go ? 0.5 : 0.2;
          a.x -= ux * ka * 2 * 0.5;
          a.y -= uy * ka;
          b.x += ux * (1 - ka);
          b.y += uy * (1 - ka);
        }
  }

  const KINDS = [
    ['roo', 5],
    ['emu', 5],
    ['goat', 7],
    ['sheep', 14],
    ['cow', 6],
    ['camel', 3],
  ];

  function herd(i, kind, night) {
    const [k, n] = kind,
      a = main[i],
      s = rnd() < 0.5 ? -1 : 1,
      [ox, oy] = off(i, s * 74),
      [tx, ty] = off(i, -s * 90),
      L = [],
      gap = ROOM[k],
      t0 = rnd() * 6;
    const spot = (j) => {
      const r = gap * 1.12 * Math.sqrt(j + 0.3),
        a = j * 2.4 + t0;
      return [Math.cos(a) * r, Math.sin(a) * r * 0.72];
    };
    for (let j = 0; j < n; j++)
      L.push({
        x: ox + spot(j)[0],
        y: oy + spot(j)[1],
        dx: spot(j)[0],
        dy: spot(j)[1],
        w: rnd() * 1.6 + j * 0.22,
        st: rnd() * 9,
        f: tx < ox ? 1 : 0,
        go: 0,
        z: 0,
        stop: rnd() < 0.3 ? 0.3 + rnd() * 0.4 : 0,
        held: 0.8 + rnd() * 1.6,
        v: rnd(),
      });
    return { k, x: a[0], y: a[1], ox, oy, tx, ty, L, on: 0, t: 0, run: 0, night };
  }

  function beasts(dt) {
    for (const h of R.herds) {
      const d = hyp(h.x - R.x, h.y - R.y);
      if (!h.on && d < 390) {
        h.on = 1;
      }
      if (!h.on || d > 900) continue;
      h.t += dt;
      if (h.run > 0) h.run -= dt;
      const V = { roo: 96, emu: 80, goat: 58, sheep: 44, cow: 36, camel: 40 }[h.k];
      for (const b of h.L) {
        if (h.t < b.w && !h.run) continue;
        const nx = b.x - R.x,
          ny = b.y - R.y,
          m = hyp(nx, ny);
        let tx = h.tx + b.dx,
          ty = h.ty + b.dy,
          v = V * (h.run > 0 ? 2.1 : 1),
          ux = tx - b.x,
          uy = ty - b.y,
          u = hyp(ux, uy);
        const mid = hyp(b.x - h.x - b.dx * 0.5, b.y - h.y - b.dy * 0.5) < 16;
        if (b.stop && mid && b.held > 0 && h.run <= 0 && m > 60) {
          b.held -= dt;
          b.go = 0;
          b.z = 0;
          continue;
        }
        if (m < 62 && R.v > 14) {
          ux = nx + (ux / (u + 1)) * 26;
          uy = ny + (uy / (u + 1)) * 26;
          u = hyp(ux, uy);
          v = V * 2.8;
          if (!b.fled) {
            b.fled = 1;
            R.ev.push({ k: 'shy', b: h.k, x: b.x, y: b.y });
          }
        }
        if (u < 5) {
          b.go = 0;
          b.z = 0;
          continue;
        }
        // where it’s heading comes round smoothly, and it makes up its mind which way to face: no turning back and forth beside the ute
        const e = b.hx === undefined ? 1 : Math.min(1, dt * 5);
        b.hx = (b.hx || 0) + (ux / u - (b.hx || 0)) * e;
        b.hy = (b.hy || 0) + (uy / u - (b.hy || 0)) * e;
        b.x += b.hx * v * dt;
        b.y += b.hy * v * dt;
        b.go = 1;
        b.st += v * dt;
        b.turn = Math.max(0, (b.turn || 0) - dt);
        if (Math.abs(b.hx) > 0.35 && !b.turn && b.f !== (b.hx < 0 ? 1 : 0)) {
          b.f ^= 1;
          b.turn = 0.8;
        }
        b.z = h.k === 'roo' ? P.hopZ(b.st / 26) * 15 : 0;
      }
      apart(h, dt);
    }
  }

  const press = () => {
    const a = R.act;
    if (!a) return;
    if (a.k === 'place') R.ev.push({ k: 'place', p: a.p });
    else if (a.k === 'dotgate') R.ev.push({ k: 'dotgate' });
    else if (a.k === 'lift') {
      S.lifts = S.lifts || {};
      S.lifts[R.stop.k] = 1;
      R.v = 0;
      R.act = null;
      R.ev.push({ k: 'lift', l: R.stop });
      if (R.stop.help) {
        R.stop.helped = 1;
        R.say(R.stop.id, R.stop.t);
      } else {
        R.who = R.stop;
        R.stop = null;
        R.say(R.who.id, R.who.t);
      }
    }
  };

  Object.assign(trip, { ROOM, KINDS, herd, beasts, press });
};
