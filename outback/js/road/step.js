// Outback: one step of the drive (R.tick).
P.parts.road.step = (trip) => {
  const { at, beasts, block, caps, clamp, DIR, GRIP, H, HOME, hyp, ID, lines, main, PLACES, press, R, S, shove, surface, TOP, TOWN, W, wheel, wrap } = trip;

  // how far there is to go, along the ground
  R.toHome = () => (DIR > 0 ? R.x : W - R.x);
  R.toTown = () => W - R.toHome();

  R.tick = (dt, k) => {
    R.t += dt;
    let mx = (k.r ? 1 : 0) - (k.l ? 1 : 0),
      my = (k.d ? 1 : 0) - (k.u ? 1 : 0),
      want = Math.atan2(my, mx),
      any = mx || my;
    if (R.auto) {
      const o = R.near && R.near.l === 0 ? R.near.i : R.back ? main.length - 6 : 6,
        j = clamp(o + (R.back ? -8 : 8), 0, main.length - 1),
        q = main[j];
      want = Math.atan2(q[1] - R.y, q[0] - R.x);
      any = R.auto.stop ? 0 : 1;
    }
    const s = (R.surf = surface(R.x, R.y)),
      n = R.near;
    if (!R.auto) {
      any = k.u ? 1 : 0;
      wheel(dt, k, s);
    }
    if (0 && n.l >= 0 && n.d < n.w + 16 && R.v > 60) {
      const p = lines[n.l].p,
        a = p[Math.max(0, n.i - 1)],
        b = p[Math.min(p.length - 1, n.i + 6)],
        f = Math.atan2(b[1] - a[1], b[0] - a[0]),
        g = Math.abs(wrap(f - want)) < Math.PI / 2 ? f : f + Math.PI,
        u = wrap(g - want);
      if (Math.abs(u) < 1.1) {
        const c = p[clamp(n.i + (g === f ? 4 : -2), 0, p.length - 1)],
          side = clamp(((c[0] - R.x) * -Math.sin(g) + (c[1] - R.y) * Math.cos(g)) / 40, -0.4, 0.4);
        want += (u + side) * 0.72;
      }
    }
    let top = TOP[s] * (R.auto ? R.auto.v || 0.8 : 1);
    if (!R.auto) {
      /* done */
    } else if (any) {
      const u = wrap(want - R.a);
      if (Math.abs(u) > 2.3 && R.v > 70) R.v = Math.max(0, R.v - 420 * dt);
      else {
        R.a = wrap(R.a + clamp(u, -1, 1) * (R.auto ? 3 : 4.4) * clamp(R.v / 70, 0.55, 1) * dt * (s === 'salt' ? 0.8 : 1));
        if (Math.abs(u) > 0.7) top *= 0.72;
      }
      R.v += clamp(top - R.v, -260 * dt, 170 * dt);
      R.turn = clamp(u, -1, 1);
    } else {
      R.v = Math.max(0, R.v - 150 * dt);
      R.turn = 0;
    }
    if (R.auto && R.v > top) R.v = Math.max(top, R.v - 260 * dt);
    if (R.auto) {
      const e = Math.min(1, dt * GRIP[s]);
      R.vx += (Math.cos(R.a) * R.v - R.vx) * e;
      R.vy += (Math.sin(R.a) * R.v - R.vy) * e;
    }
    R.slide = Math.abs(-Math.sin(R.a) * R.vx + Math.cos(R.a) * R.vy);
    let nx = R.x + R.vx * dt,
      ny = R.y + R.vy * dt;
    const [px, py, hit] = shove(clamp(nx, 30, W - 20), clamp(ny, 40, H - 24), 10);
    if (hit) {
      const lost = hyp(px - nx, py - ny) / (dt + 0.001);
      if (lost > 60 && R.v > 60) R.ev.push({ k: 'thud', hit });
      R.v = R.auto ? Math.max(20, R.v - lost * dt * 9) : Math.sign(R.v) * Math.max(0, Math.abs(R.v) - lost * dt * 7);
      R.vx = ((px - R.x) / dt) * 0.8;
      R.vy = ((py - R.y) / dt) * 0.8;
    } // leaning on a fence slides you along it, back towards the road
    const ease = hit === 2 && any && !R.auto ? clamp(main[Math.max(0, at(px))][1] - py, -1, 1) * 46 * dt : 0;
    R.km += hyp(px - R.x, py - R.y);
    R.wheel += R.v * dt;
    R.x = px;
    R.y = py + ease;
    block(dt);
    R.hoot = Math.max(0, R.hoot - dt);
    R.bump = /road|tar/.test(s) ? 0 : s === 'salt' ? 0 : clamp(R.v / 140, 0, 1);
    for (const h of R.herds)
      for (const b of h.L)
        if (b.go || h.on) {
          const m = hyp(b.x - R.x, b.y - R.y);
          if (m < 30) R.v = Math.min(R.v, 70);
        }
    beasts(dt);
    for (const F of R.birds) {
      if (!F.up && hyp(F.x - R.x, F.y - R.y) < 96) {
        F.up = 0.01;
        R.ev.push({ k: 'birds', x: F.x, y: F.y });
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
    if (R.devil) {
      R.devil.a += dt * 0.3;
      R.devil.x += Math.cos(R.devil.a) * 26 * dt;
      R.devil.y += Math.sin(R.devil.a * 1.7) * 18 * dt;
    }
    const V = R.vern;
    if (V) {
      V.i -= 21 * dt;
      const q = main[Math.max(0, V.i | 0)],
        q2 = main[Math.max(0, (V.i | 0) - 5)],
        f = V.i % 1;
      V.a = Math.atan2(q2[1] - q[1], q2[0] - q[0]);
      V.x = q[0] + ((q2[0] - q[0]) / 5) * (1 - f) + Math.sin(V.a) * -9;
      V.y = q[1] + ((q2[1] - q[1]) / 5) * (1 - f) + Math.cos(V.a) * 9;
      const d = hyp(V.x - R.x, V.y - R.y);
      if (d < 90 && !V.waved) {
        V.waved = 1;
        R.ev.push({ k: 'vern' });
      }
      if (d < 26) {
        const u = d + 0.01;
        R.x += ((R.x - V.x) / u) * 60 * dt;
        R.y += ((R.y - V.y) / u) * 60 * dt;
      }
      if (V.i < 12) R.vern = null;
    }
    for (const c of caps)
      if (!(S.caps || {})[c.i] && hyp(c.x - R.x, c.y - R.y) < 24) {
        S.caps = S.caps || {};
        S.caps[c.i] = 1;
        R.ev.push({ k: 'cap', n: Object.keys(S.caps).length, x: c.x, y: c.y });
      }
    R.act = null;
    if (!R.auto && !(R.talk && R.talk.wait)) {
      let bd = 62;
      for (const p of PLACES) {
        const d = hyp(p.x - R.x, p.y - R.y);
        if (d < bd) {
          bd = d;
          R.act = { k: 'place', p, x: p.x, y: p.y };
        }
      }
      for (const q of R.G1 && !R.dotOpen() ? [R.G1, R.G2] : []) if (hyp(q.x - R.x, q.y - R.y) < 62) R.act = { k: 'dotgate', x: q.x, y: q.y };
      if (R.stop && !R.stop.helped && hyp(R.stop.x - R.x, R.stop.y - R.y) < 66) R.act = { k: 'lift', x: R.stop.x, y: R.stop.y };
    }
    if (R.talk) {
      const q = R.talk;
      q.t += dt;
      if (q.t > (q.L[q.i].d || 1.9 + q.L[q.i].s.length * 0.052)) {
        q.i++;
        q.t = 0;
        if (q.i >= q.L.length) {
          R.talk = null;
          if (q.then) q.then();
        } else R.ev.push({ k: 'say', id: q.L[q.i].id || q.id });
      }
    }
    if (k.act && !R.auto) press();
    R.lost = !R.auto && n.d > 260 ? R.lost + dt : 0;
    if (!R.auto) {
      if (R.toTown() < 110 && Math.abs(R.y - TOWN[1]) < 130) {
        if (!R.back || (R.t > 2 && R.toTown() < 58)) return ID;
      }
      if (R.toHome() < 92 && Math.abs(R.y - HOME[1]) < 130) {
        if (R.back || (R.t > 2 && R.toHome() < 70)) return 'home';
      }
    } else if (R.toHome() < 150 && R.back) return 'home';
    return null;
  };
};
