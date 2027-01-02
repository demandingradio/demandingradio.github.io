// Outback: what the button does when you press it, and whistling for a bunch.
P.parts.station.press = (station) => {
  const {
    act,
    all,
    behind,
    D0,
    dogCount,
    dogs,
    DUCHESS,
    ev,
    gate,
    GH,
    grp,
    GY,
    head,
    hold,
    hop,
    hyp,
    idle,
    kind,
    me,
    MID,
    mouth,
    okay,
    on,
    order,
    rnd,
    roomy,
    S,
    send,
    SPOT,
    x,
    y,
    YL,
    YR,
    zone,
  } = station;

  // whistle for a bunch: sheep fall in behind you, cows get pushed, emus bolt, camels are asked nicely. Then the dogs go round them
  function whistle(a) {
    const lv = S.level;
    S.begun = 1;
    const K = a.kind,
      nd = dogCount();
    let n = 0;
    if (K === 0) {
      const L2 = [];
      for (const q of a.list) {
        q.st = 1;
        for (const i of act) if (!on[i] && grp[i] === q.id) L2.push([hyp(x[i] - me.x, y[i] - me.y), i]);
      }
      L2.sort((p, q) => p[0] - q[0]);
      const last = order.indexOf(DUCHESS);
      if (last >= 0) order.splice(last, 1);
      for (const [d, i] of L2) {
        on[i] = 1;
        head[i] = 0;
        hop[i] = 0.3;
        hold[i] = 0.2 + Math.min(1.2, d * 0.0025);
        if (i !== DUCHESS) order.push(i);
      }
      if (on[DUCHESS] === 1) order.push(DUCHESS);
      n = L2.length;
    } else
      for (const q of a.list) {
        n += q.n;
        if (K === 1) {
          if (q === a.list[0] && !behind(q)) {
            const d = hyp(q.x - me.x, q.y - me.y) + 0.01;
            const [ax, ay] = roomy(q.x + ((q.x - me.x) / d) * 90, q.y + ((q.y - me.y) / d) * 90);
            if (hyp(ax - q.x, ay - q.y) < 46) send(q, 185 + 22 * lv);
            else {
              [q.hx, q.hy] = [ax, ay];
              ev.push({ k: 'wrong', x: q.x, y: q.y });
            }
          } else send(q, 185 + 22 * lv);
        } else if (K === 2) {
          q.cool = 1.4;
          const wrong = rnd() < 0.24 - 0.03 * lv;
          send(q, 170 + 24 * lv, wrong ? (rnd() < 0.5 ? -1 : 1) * 1.5 : 0);
          if (wrong) ev.push({ k: 'wrong', x: q.x, y: q.y });
        } else {
          const [mx, my] = mouth(),
            pt = (t, w) => {
              let p = [q.x + (mx - q.x) * t, q.y + (my - q.y) * t + w];
              p = roomy(...p);
              for (let k = 0; k < 12 && !okay(p[0], p[1], 26); k++) p = roomy(p[0] + D0() * 10, p[1] + 12);
              return p;
            };
          q.st = 1;
          q.route = [pt(0.36, (rnd() < 0.5 ? -1 : 1) * (40 + rnd() * 60)), pt(0.72, (rnd() - 0.5) * 90), [mx + D0() * 14, my]];
          [q.hx, q.hy] = q.route.shift();
          q.pause = 0.15 + a.list.indexOf(q) * 0.5;
        }
      }
    a.list.forEach((q, i) => {
      const g = dogs[i % nd],
        bx = K ? mouth()[0] : me.x,
        by = K ? mouth()[1] : me.y,
        u = hyp(q.x - bx, q.y - by) + 0.01,
        dx = (q.x - bx) / u,
        dy = (q.y - by) / u,
        r = [34, 44, 36, 34][K],
        s = (g.x - q.x) * -dy + (g.y - q.y) * dx > 0 ? 1 : -1;
      if (g.jobs.length > 11) g.jobs.length = 0;
      for (const [f, b] of [
        [0, s],
        [0.8, s * 0.6],
        [0.8, -s * 0.6],
      ])
        g.jobs.push([q.x + (dx * f - dy * b) * r, q.y + (dy * f + dx * b) * r]);
    });
    ev.push({ k: 'up', kind: K, n, list: a.list.map((q) => [q.x, q.y, q.n]), i: S.lots - idle().filter((q) => !a.list.includes(q)).length, of: S.lots });
  }

  function press() {
    const a = S.act;
    if (!a) {
      ev.push({ k: 'nothing' });
      return;
    }
    if (a.k === 'visit') {
      S.visit.done = 1;
      S.rest = 0;
      ev.push({ k: 'visit', v: S.visit });
    } else if (a.k === 'guide') ev.push({ k: 'guide' });
    else if (a.k === 'chore') {
      const q = a.q,
        C = S.chore;
      q.done = 1;
      q.t = 0;
      const n = C.spots.filter((z) => z.done).length;
      if (C.k === 'lambs' || C.k === 'goats') {
        const sh = all.filter((i) => kind[i] === 0);
        let b = sh[0];
        for (const i of sh) if (hyp(x[i] - q.x, y[i] - q.y) < hyp(x[b] - q.x, y[b] - q.y)) b = i;
        q.tx = C.k === 'lambs' ? x[b] : q.x + (q.x > MID ? 500 : -500);
        q.ty = C.k === 'lambs' ? y[b] : q.y + (q.y - me.y) * 3;
      }
      S.rest = 0;
      ev.push({ k: 'chore', c: C.k, x: q.x, y: q.y, n, of: C.spots.length });
      if (n === C.spots.length) {
        S.chores++;
        ev.push({ k: 'chored', c: C.k });
      }
    } else if (SPOT[a.k]) {
      S.rest = 0;
      ev.push({ k: 'go', to: a.k });
    } else if (a.k === 'bunch') whistle(a);
    else if (a.k === 'gate') {
      const busy =
        gate.want &&
        all.some((i) => (on[i] !== 5 && zone(x[i]) === 1) || (y[i] > GY - 8 && y[i] < GY + GH + 8 && (Math.abs(x[i] - YL) < 11 || Math.abs(x[i] - YR) < 11)));
      if (busy) ev.push({ k: 'busy' });
      else {
        gate.want ^= 1;
        gate.used = true;
        S.rest = 0;
        ev.push({ k: 'gate', open: gate.want });
        if (!gate.want) for (const F1 of [YL, YR]) if (Math.abs(me.x - F1) < 9) me.x = F1 + (me.x < F1 ? -9 : 9);
      }
    } else if (a.k === 'shear') ev.push({ k: 'go', to: 'shed' });
    else if (a.k === 'lug') {
      S.carry = 1;
      S.dock--;
      S.rest = 0;
      ev.push({ k: 'lug', x: me.x, y: me.y });
    } else if (a.k === 'haul') {
      S.downed.splice(S.downed.indexOf(a.d), 1);
      S.roo = a.d;
      S.carry = 2;
      S.rest = 0;
      ev.push({ k: 'haul', x: me.x, y: me.y });
    } else if (a.k === 'stow' && S.carry === 2) station.hang();
    else if (a.k === 'stow') {
      S.carry = 0;
      S.aboard++;
      S.rest = 0;
      ev.push({ k: 'stow', n: S.aboard, of: S.goods });
      if (S.aboard >= S.goods) station.sell();
    } else if (a.k === 'climb') station.climb(a.fence, a.to);
    else if (a.k === 'dig') {
      a.g.done = 1;
      S.rest = 0;
      ev.push({ k: 'dug', g: a.g });
    } else if (a.k === 'roo') station.cast(a.r);
    else if (a.k === 'chop') {
      const t = a.t;
      me.face = Math.abs(t.x - me.x) > Math.abs(t.y - me.y) ? (t.x < me.x ? 1 : 0) : t.y < me.y ? 3 : 2;
      t.hits = (t.hits || 0) + 1;
      t.shake = 0.3;
      const left = station.CHOP[t.k][0] - t.hits;
      ev.push({ k: 'chop', t, left });
      if (left <= 0) {
        t.fall = 0.001;
        t.way = me.x < t.x ? 1 : -1;
      }
    }
  }

  Object.assign(station, { press });
};
