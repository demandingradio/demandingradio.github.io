// Outback: evening, and the roos: the light, the one clean shot, bringing them in to the ute, three tags a night. And the Old Man, who can’t be shot.
P.parts.station.evening = (station) => {
  const { BOT, clamp, cur, ev, GC, hyp, line, me, MID, okay, rnd, roos, S, side, TOP, zone } = station,
    down = S.downed;

  // ---------- evening, and the roos. Hold the light on one till it stands, then one shot. Three tags a night ----------
  function evening() {
    S.eve = 1;
    ev.push({ k: 'dusk' });
    roos.length = 0;
    for (let n = 0, t = 0; n < 5 && t < 400; t++) {
      const p = n % 2 ? 1 - side(me.x) : side(me.x),
        a = line(p) + (p ? 1 : -1) * (70 + rnd() * 270),
        b = GC + (rnd() - 0.5) * 420;
      if (!okay(a, b, 20) || hyp(a - me.x, b - me.y) < 110) continue;
      const u = rnd(),
        t2 = u < 0.4 ? 0 : u < 0.6 ? 1 : u < 0.85 ? 2 : 3,
        d = P.ROOS[t2],
        old = rnd() < 0.03,
        kg = old ? 91 : Math.round(d.lo + (d.hi - d.lo) * Math.min(rnd(), 0.25 + rnd() * 0.75));
      roos.push({ t: old ? 0 : t2, old, kg, x: a + (p ? 260 : -260), y: b, hx: a, hy: b, z: 0, f: 0, st: 0, wait: rnd() * 3, up: 0, gone: 0 });
      n++;
    }
  }

  function skip(dt) {
    for (const r of roos) {
      const dx = r.hx - r.x,
        dy = r.hy - r.y,
        d = hyp(dx, dy),
        m = hyp(r.x - me.x, r.y - me.y);
      if (S.fish && S.fish.r === r) {
        r.up = 1;
        r.z = Math.max(0, r.z - dt * 60);
        continue;
      }
      if (d > 6) {
        r.st += dt * 1.9;
        const v = 122 * (r.gone ? r.pace : 1);
        r.x += (dx / d) * v * dt;
        r.y += (dy / d) * v * dt;
        r.z = P.hopZ(r.st) * 15;
        r.f = dx < 0 ? 1 : 0;
        r.up = 0;
      } else {
        r.z = 0;
        r.wait -= dt;
        r.up = m < 120 || r.wait < 1.2 ? 1 : 0;
        if (r.wait < 0) {
          r.wait = 2 + rnd() * 5;
          const a = rnd() * 6.283,
            nx = r.x + Math.cos(a) * 34,
            ny = r.y + Math.sin(a) * 24;
          if (okay(nx, ny, 12) && zone(nx) === zone(r.x)) {
            r.hx = nx;
            r.hy = ny;
          }
        }
        if (m < 40 && !r.gone) spook(r);
      }
    }
    for (const q of down) q.fell += dt;
    for (let i = roos.length - 1; i >= 0; i--) if (roos[i].gone && (roos[i].gone += dt) > 4) roos.splice(i, 1);
  }

  const spook = (r, v = 1.5) => {
    const p = r.x > MID ? 1 : -1,
      d = hyp(r.x - me.x, r.y - me.y) + 0.01;
    r.gone = 0.01;
    r.pace = v;
    r.hx = r.x + p * 420;
    r.hy = clamp(r.y + ((r.y - me.y) / d) * 200, TOP + 20, BOT - 20);
    ev.push({ k: 'spook', x: r.x, y: r.y });
  };

  function cast(r) {
    const big = (r.kg - 20) / 71;
    S.fish = { r, y: 0.5, v: 0, b: 0.3, bv: 0, p: 0.32, t: 0, aim: 0.5, wait: 0.7, size: 0.36 - big * 0.12, big };
    r.hx = r.x;
    r.hy = r.y;
    me.face = Math.abs(r.x - me.x) > Math.abs(r.y - me.y) * 0.6 ? (r.x < me.x ? 1 : 0) : r.y < me.y ? 3 : 2;
    ev.push({ k: 'cast' });
  }

  // it's standing in the light: a fresh press shoots, walking off leaves it be. The Old Man looks back at you, and the light goes down
  function standing(f, dt, inp) {
    const r = f.r;
    f.st += dt;
    f.b += (clamp(f.y - f.size / 2, 0, 1 - f.size) - f.b) * Math.min(1, dt * 8);
    f.in = true;
    if (r.old) {
      if (f.st < 1.6) return;
      S.seen.oldman = S.seen.oldman || 1;
      ev.push({ k: 'oldman' });
      off(r, 0.8);
    } else if (f.st > 0.3 && (inp.l || inp.r || inp.u || inp.d)) {
      ev.push({ k: 'let' });
      off(r, 0.8);
    } else {
      if (!inp.hold) f.let = 1;
      if (f.let && inp.hold && f.st > 0.35) shoot(r);
    }
  }

  // away it goes, in its own time
  const off = (r, v) => {
    spook(r, v);
    S.fish = null;
    S.rest = 0;
  };

  function shoot(r) {
    const best = r.kg > S.book[r.t],
      first = !S.book[r.t];
    S.tags++;
    S.tally.tags++;
    S.book[r.t] = Math.max(S.book[r.t], r.kg);
    down.push({ t: r.t, kg: r.kg, x: r.x, y: r.y, f: r.f, fell: 0, best, first, value: Math.max(2, Math.round((cur().pays * 0.06 * r.kg) / 50)) });
    roos.splice(roos.indexOf(r), 1);
    S.fish = null;
    S.rest = 0;
    ev.push({ k: 'shot', x: r.x, y: r.y });
    // the others go off a little way, and settle
    for (const q of roos)
      if (!q.gone && hyp(q.x - me.x, q.y - me.y) < 420) {
        const p = q.x > MID ? 1 : -1;
        for (let t = 0; t < 12; t++) {
          const a = q.x + p * (50 + rnd() * 110),
            b = clamp(q.y + (rnd() - 0.5) * 160, TOP + 40, BOT - 30);
          if (!okay(a, b, 12) || zone(a) !== zone(q.x)) continue;
          q.hx = a;
          q.hy = b;
          q.wait = 3 + rnd() * 4;
          break;
        }
      }
  }

  // what's on your shoulders goes on the ute, and Gaz's chiller pays for it
  function paid(d) {
    S.money += d.value;
    S.earned += d.value;
    S.tally.tagv += d.value;
  }

  function hang() {
    const d = S.roo;
    S.roo = null;
    S.carry = 0;
    S.hung++;
    S.rest = 0;
    paid(d);
    ev.push({ k: 'roo', ...d });
  }

  // any still out in the paddock when you turn in: Gaz finds them. Nothing's lost
  S.bringIn = () => {
    if (S.roo) paid(S.roo);
    down.forEach(paid);
    S.roo = null;
    if (S.carry === 2) S.carry = 0;
    down.length = 0;
  };
  S.owed = () => [...down, ...(S.roo ? [S.roo] : [])].reduce((a, d) => a + d.value, 0);

  function fish(dt, inp) {
    const f = S.fish,
      held = inp.hold;
    f.t += dt;
    if (f.st) {
      standing(f, dt, inp);
      return;
    }
    f.wait -= dt;
    if (f.wait < 0) {
      f.wait = 0.5 + rnd() * (1.5 - f.big * 0.7);
      f.aim = clamp(f.y + (rnd() < 0.15 + f.y * 0.7 ? -1 : 1) * (0.2 + rnd() * (0.32 + f.big * 0.22)), 0.05, 0.95);
    }
    f.v += ((f.aim - f.y) * (5 + f.big * 5) - f.v * 3.6) * dt;
    f.y = clamp(f.y + f.v * dt, 0, 1);
    f.bv += (held ? 2.7 : -2.5) * dt;
    f.bv *= 1 - dt * 1.3;
    f.b += f.bv * dt;
    if (f.b < 0) {
      f.b = 0;
      f.bv *= -0.25;
    }
    if (f.b > 1 - f.size) {
      f.b = 1 - f.size;
      f.bv *= -0.25;
    }
    f.in = f.y > f.b - 0.02 && f.y < f.b + f.size + 0.02;
    f.p = clamp(f.p + (f.in ? 0.2 : f.t < 1 ? 0 : -0.15 - f.big * 0.05) * dt, 0, 1);
    if (f.p >= 1) {
      f.st = 0.001;
      f.let = 0;
      ev.push({ k: 'stands', old: f.r.old });
    } else if (f.p <= 0) {
      spook(f.r);
      S.fish = null;
      S.rest = 0;
      ev.push({ k: 'lost' });
    }
  }

  Object.assign(station, { evening, skip, cast, fish, hang });
};
