// Outback: the start of a day and the end of one: the weather, the creek, the odd jobs, who’s visiting, turning in.
P.parts.station.days = (station) => {
  const {
    BOT,
    clamp,
    clock,
    D0,
    dam,
    dogs,
    ev,
    F0,
    gate,
    GC,
    groups,
    hyp,
    kindNow,
    L,
    line,
    look,
    me,
    okay,
    paint,
    px,
    py,
    R,
    rnd,
    roos,
    S,
    settle,
    side,
    spots,
    things,
    TOP,
    yd,
    YL,
    YR,
    zone,
  } = station;

  // ---------- turning in, and the morning after ----------
  function start() {
    // the morning: who's to be moved, how good the dogs are, where everybody stands
    const lv = P.DOGLEVEL[S.step][Math.min(1, S.turn)];
    S.news = [];
    if (S.dogSeen && lv > S.dogSeen) S.news.push(P.DOGNEWS[lv]);
    S.level = S.dogSeen = Math.max(lv, S.dogSeen || 1);
    S.made = S.sold = S.bought = S.eve = S.tags = S.rest = S.clear = S.stood = 0;
    S.tally = { made: 0, town: 0, tags: 0, tagv: 0, gems: 0, odd: 0, spent: 0 };
    S.fish = S.roo = null;
    S.downed.length = S.hung = 0;
    roos.length = 0;
    S.begun = 0;
    S.saw = {};
    const D1 = yd();
    clock.h = 6;
    S.rain = S.raining() ? 1 : 0;
    S.dust = P.DUST.includes(D1) ? 1 : 0;
    S.today = P.EVENTS[D1] || null;
    {
      const V = S.days <= P.YEAR && P.VISITS && (P.VISITS.find((q) => q.d === D1) || (!S.seen.torch && D1 > 3 && P.VISITS.find((q) => q.id === 'gaz')));
      S.visit = V ? { ...V, x: V.when === 'morn' ? 1046 : 1172, y: V.when === 'morn' ? 470 : 648, done: 0 } : null;
    }
    S.guest();
    S.cut = S.creek >= P.FLOOD;
    for (let k = 0; k < 4; k++) S.price[k] = 1 + 0.13 * Math.sin(S.days * 0.41 + k * 2.1) + 0.05 * Math.sin(S.days * 1.7 + k);
    gate.open = gate.want = 0;
    gate.used = false;
    paint(S.from, 0.16 + 0.3 * S.wet + 0.2 * S.land);
    paint(1 - S.from, 0.5 + 0.38 * S.wet + 0.16 * S.land);
    settle();
    const far = spots(1 - S.from, S.lots, false);
    let n = 0;
    for (const q of groups) if (q.mine) q.next = far[n++];
    clock.h = 6;
    S.hunt();
    const G2 = groups.filter((q) => q.mine),
      b = G2.reduce((a, c) => (hyp(a.hx - F0(), a.hy - GC) < hyp(c.hx - F0(), c.hy - GC) ? a : c));
    me.x = b.hx + D0() * (kindNow() === 2 ? 128 : 84);
    me.x = S.from ? Math.max(YR + 20, me.x) : Math.min(YL - 20, me.x);
    me.y = clamp(b.hy + 8, TOP + 20, BOT - 10);
    me.face = S.from ? 0 : 1;
    me.vx = me.vy = me.climb = 0;
    if (kindNow()) {
      me.x = F0() - D0() * 60;
      me.y = GC + 4;
      me.face = S.from ? 1 : 0;
    }
    px.length = py.length = 0;
    for (let i = 40; i > 0; i--) {
      px.push(me.x + D0() * i * 3);
      py.push(me.y);
    }
    dogs.forEach((d, i) => {
      d.x = me.x + D0() * (18 + i * 14);
      d.y = me.y + 6 + i * 8;
      d.vx = d.vy = 0;
      d.jobs.length = 0;
      d.idle = 0;
    });
    S.chore = null;
    const ck = P.PLAN[D1];
    if (ck) S.chore = { k: ck, spots: places(ck) };
    look();
  }

  // where an odd job is to be done: handy to where you'll be anyway
  function places(k) {
    const n = P.CHORES[k].n,
      p = S.from,
      F1 = line(p),
      d = p ? 1 : -1,
      out = [],
      scat = (a, b, m) => {
        for (let t = 0; t < 400 && out.length < n; t++) {
          const X = F1 + d * (a + rnd() * (b - a)),
            Y = TOP + 60 + rnd() * (BOT - TOP - 110);
          if (okay(X, Y, 16) && out.every((q) => hyp(q.x - X, q.y - Y) > m) && Math.abs(Y - GC) > 30) out.push({ x: X, y: Y });
        }
      };
    if (k === 'mill') out.push({ x: 700, y: 232 });
    else if (k === 'pipe')
      for (const [X, Y] of [
        [790, 300],
        [826, 336],
        [862, 372],
        [898, 408],
      ])
        out.push({ x: X, y: Y });
    else if (k === 'fence' || k === 'drift') for (const Y of [270, 335, 520, 590, 660]) out.push({ x: F1 + d * 13, y: Y });
    else if (k === 'sand')
      for (const [X, Y] of [
        [YL - 17, GC - 12],
        [YL + 17, GC + 14],
        [YR - 17, GC - 12],
        [YR + 17, GC + 14],
      ])
        out.push({ x: X, y: Y });
    else if (k === 'smoko')
      for (const [X, Y] of [
        [1118, 482],
        [1146, 474],
        [1128, 504],
        [1162, 496],
      ])
        out.push({ x: X, y: Y });
    else if (k === 'bales') for (let i = 0; i < 5; i++) out.push({ x: 1086 + i * 20, y: 488 });
    else if (k === 'bog') for (const a of [3.5, 4.1, 2.7, 2.1]) out.push({ x: dam.x + Math.cos(a) * dam.a * 0.98, y: dam.y + Math.sin(a) * dam.b * 0.98 });
    else if (k === 'lantern') for (let i = 0; i < 6; i++) out.push({ x: F1 + d * (60 + (i % 3) * 110), y: i < 3 ? 210 : 680 });
    else if (k === 'shade') {
      const T2 = things
        .filter((t) => t.k === 'mulga' && !t.gone && t.x > L + 30 && t.x < R - 30 && t.y > TOP + 20 && t.y < BOT - 30 && side(t.x) === p && zone(t.x) !== 1)
        .sort((a, b) => Math.abs(a.x - F1) - Math.abs(b.x - F1))
        .slice(0, n);
      for (const t of T2) out.push({ x: t.x + 12, y: t.y + 12 });
    } else scat(70, 420, 90);
    if (out.length < n) scat(60, 500, 40);
    return out.map((q) => ({ ...q, done: 0, t: 0, v: rnd() }));
  }

  // a few things showing in the dirt, every morning
  S.hunt = () => {
    S.glint = [];
    for (let t = 0; t < 300 && S.glint.length < 4; t++) {
      const n = S.glint.length,
        X = n === 3 ? 950 + rnd() * 210 : line(n % 2 ? 1 - S.from : S.from) + ((n % 2 ? 1 - S.from : S.from) ? 1 : -1) * (50 + rnd() * 330),
        Y = n === 3 ? 660 + rnd() * 90 : GC + (rnd() - 0.5) * 420;
      if ((n === 3 || okay(X, Y, 14)) && Math.abs(Y - GC) > 34 && S.glint.every((q) => hyp(q.x - X, q.y - Y) > 60))
        S.glint.push({ x: X, y: Y, v: rnd(), k: P.FIND(rnd()), done: 0 });
    }
  };

  // is it raining, going by the calendar
  S.raining = () => {
    const w = P.WET[yd()];
    return !!w && clock.h >= w[0] && clock.h < w[1];
  };

  // the creek: how many days of rain are in it. While you're up it only ever comes up to the edge of the road, so you can't be caught on the wrong side; it goes over in the night
  const creek = (days, night) => {
    const C = P.CREEK,
      wet = S.rain > 0.3;
    S.creek = wet
      ? night
        ? S.creek + C.over * days
        : Math.max(S.creek, Math.min(P.FLOOD - 0.06, S.creek + C.up * days))
      : Math.max(0, S.creek - (night ? C.away : C.down) * days);
    S.cut = S.creek >= P.FLOOD;
  };

  function night() {
    {
      const w = P.WET[yd()];
      clock.h = 23.9;
      const on = S.raining(),
        left = Math.max(0, 1 - Math.max(0, (S.lastH || 23.8) - 6) / 17.8);
      S.rain = w && (left > 0.1 ? w[1] > 12 : on) ? 1 : 0;
      if (left > 0.02) {
        const c = P.CREEK;
        S.creek = S.rain ? S.creek + c.up * left : Math.max(0, S.creek - c.down * left);
      }
      creek(1, 1);
    }
    // gone to bed with the wool still by the door: Vern puts it on the ute for you. Nothing’s ever lost
    const left = S.hand.packed && !S.sold && !S.tour;
    if (left) {
      S.carry = 0;
      station.sell();
    }
    const wasRain = !!P.WET[yd()],
      all1 = S.got >= S.total;
    S.turn = S.bought ? 0 : S.turn + (S.sold ? 1 : 0);
    if (S.bought) S.step++;
    if (all1) S.from = 1 - S.from;
    S.days++;
    S.wet = wasRain ? 1 : S.wet * 0.87;
    if (wasRain && !S.wetDay) S.rained++;
    S.wetDay = 0;
    clock.day = S.days;
    start();
    S.build();
    if (left) S.news.push('Vern came by early and put the last of it on the ute. He’s left a note. It says “Morning”.');
    ev.push({ k: 'morning' });
  }

  // after the year's out, there's somebody staying
  S.guest = () => {
    if (S.seen.guest && !S.visit) S.visit = { id: 'ash', d: 'ash', when: 'any', x: 1172, y: 648, done: 0, t: [P.ASH[S.days % P.ASH.length]] };
  };

  Object.assign(station, { start, creek, night });
};
