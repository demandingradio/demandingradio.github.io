// Outback: one step of the station (stepAll), the clock going round (S.pass), and starting on any step of the ladder (jump).
P.parts.station.step = (station) => {
  const {
    act,
    animals,
    bare,
    clamp,
    clock,
    creek,
    dogs,
    ev,
    evening,
    fellTick,
    fish,
    gate,
    groups,
    grp,
    hyp,
    kelpies,
    kind,
    look,
    lots,
    me,
    on,
    order,
    pk,
    press,
    S,
    side,
    skip,
    start,
    walk,
    x,
    y,
  } = station;

  // opened again part way through an evening: the work's done, and they're all where you left them
  function done(o) {
    for (const i of act) {
      const q = groups[grp[i]],
        [a, b] = q.next || [q.hx, q.hy];
      x[i] += a - q.hx;
      y[i] += b - q.hy;
      on[i] = 2;
      if (pk[i] && kind[i] === 0) bare[i] = 1;
    }
    for (const q of groups)
      if (q.mine) {
        q.st = 9;
        if (q.next) [q.hx, q.hy] = q.next;
      }
    S.hand = o.hand || { n: S.hand.n, done: S.hand.n, stars: S.hand.n * 2, packed: 1 };
    Object.assign(S, { got: S.total, clear: true, begun: 1, made: 1, sold: 1, aboard: S.goods, bought: o.bought, tags: o.tags || 0 });
    if (S.visit) S.visit.done = o.met;
    if (S.chore && o.odd)
      for (const q of S.chore.spots) {
        q.done = 1;
        q.t = 9;
      }
    Object.assign(me, { x: 985, y: 552, face: 2 });
    dogs.forEach((d, i) => {
      d.x = 965 - i * 12;
      d.y = 560;
    });
    S.trail();
    clock.h = o.h || 18.6;
    if (clock.h >= 17.2) {
      evening();
      ev.length = 0;
    }
    look();
  }

  S.gear = {};

  S.fuel = 1;

  const jump = (n) => {
    S.done = false;
    S.step = clamp(n, 0, 19);
    S.turn = 0;
    S.dogSeen = 0;
    S.tour = 0;
    S.load = [];
    S.land = S.step / 19;
    start();
  };

  start();

  const none = {};

  // whoever’s following you stops where they are, and goes back to eating
  S.loose = () => {
    const n = order.length;
    for (const i of order) {
      on[i] = 0;
      const q = groups[grp[i]];
      q.st = 0;
      q.hx = x[i];
      q.hy = y[i];
    }
    order.length = 0;
    return n;
  };

  function stepAll(dt, inp = none) {
    clock.t += dt;
    S.rest += dt;
    walk(dt, inp);
    gate.open = clamp(gate.open + (gate.want ? 1 : -1) * dt * 2.4, 0, 1);
    if (gate.open < 0.3 && order.length && side(me.x) !== S.from) S.loose();
    if (S.fish) fish(dt, inp);
    look();
    if (inp.act) {
      press();
      look();
    }
    lots(dt);
    kelpies(dt);
    animals(dt);
    if (S.eve) skip(dt);
    fellTick(dt);
    if (S.chore)
      for (const q of S.chore.spots) {
        q.t += q.done ? dt : 0;
        if (q.tx !== undefined && q.done && q.t < 3) {
          const dx = q.tx - q.x,
            dy = q.ty - q.y,
            d = hyp(dx, dy);
          if (d > 6) {
            q.x += (dx / d) * 95 * dt;
            q.y += (dy / d) * 95 * dt;
          }
          q.f = dx < 0 ? 1 : 0;
        }
      }
    S.pass(dt);
  }

  // the day goes by whatever you're doing, six in the morning to nearly midnight in fifteen minutes. Nothing bad happens at the end of it.
  S.HOUR = P.DAY.hours / P.DAY.seconds;

  // some of the day, gone at once
  S.skip = (h) => {
    const was = clock.h;
    clock.h = Math.min(23.8, was + h);
    creek((clock.h - was) / 17.8, 0);
  };

  S.pass = (dt) => {
    if (!S.hold && !(S.tour && S.tour < 5 && clock.h > 15)) {
      const was = clock.h;
      clock.h = Math.min(23.8, clock.h + dt * S.HOUR);
      creek((clock.h - was) / 17.8, 0);
    }
    S.lastH = clock.h;
    if (!S.eve && clock.h >= 17.2) evening();
    if (!S.test || !S.test.weather) {
      if (S.raining()) {
        if (!S.wetDay) {
          S.wetDay = 1;
          S.rained++;
          if (S.rain < 0.5) ev.push({ k: 'rain' });
        }
        S.rain = Math.min(1, S.rain + dt * 0.16);
        S.wet = Math.min(1, S.wet + dt * 0.006);
      } else if (S.rain) S.rain = S.rain < 0.02 ? 0 : Math.max(0, S.rain - dt * 0.1);
    }
    if (S.dust) S.dust = Math.max(0.25, S.dust - dt * 0.012);
  };

  Object.assign(station, { done, jump, stepAll });
};
