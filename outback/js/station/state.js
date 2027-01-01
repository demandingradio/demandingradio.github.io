// Outback: everything the station knows: the animals (one slot each in a set of lists), you, the dogs, the gate, the clock, and S itself.
P.parts.station.state = (station) => {
  const { BOT, clamp, dam, GH, GY, hyp, L, MID, N, R, rnd, solid, TOP, YL, YR } = station;

  // ---------- everybody. An animal is grazing (0), following you (1), on its way through (3), or past the shed and done for the day (2) ----------
  const F = () => new Float32Array(N),
    U = () => new Uint8Array(N),
    x = F(),
    y = F(),
    vx = F(),
    vy = F(),
    fear = F(),
    wait = F(),
    hx = F(),
    hy = F(),
    step = F(),
    hop = F(),
    hold = F(),
    face = U(),
    head = U(),
    on = U(),
    kind = U(),
    bare = U(),
    pk = U(),
    grp = new Int16Array(N);

  const DUCHESS = 0,
    BASE = [0, 600, 660, 696],
    RAD = [6, 10, 8, 13],
    order = [],
    ev = [],
    all = [],
    groups = [],
    act = [];

  const S = {
    step: 0,
    turn: 0,
    money: 0,
    moves: 0,
    from: 0,
    act: null,
    job: null,
    rest: 0,
    eve: 0,
    made: 0,
    sold: 0,
    got: 0,
    tags: 0,
    book: [0, 0, 0, 0],
    fish: null,
    downed: [],
    roo: null,
    hung: 0,
    level: 1,
    news: [],
    done: false,
    earned: 0,
    days: 1,
    wet: 0,
    rain: 0,
    rained: 0,
    creek: 0,
    wetDay: 0,
    dust: 0,
    price: [1, 1, 1, 1],
    chore: null,
    chores: 0,
    begun: 0,
    read: 0,
    fix: 0,
    chats: {},
    saw: {},
    been: {},
    walked: 0,
    ended: 0,
    load: [],
    lifts: {},
    caps: {},
    seen: {},
    land: 0,
    visit: null,
    tour: 0,
    tip: {},
    cutAt: {},
    pack: [],
    hand: { n: 0, done: 0, stars: 0, packed: 0 },
    dock: 0,
    goods: 0,
    aboard: 0,
    carry: 0,
    hold: 0,
    bag: {},
    glint: [],
    stood: 0,
  };

  const me = { x: 806, y: 446, vx: 0, vy: 0, face: 1, step: 0, moved: 0, still: 0, climb: 0, lean: 0 },
    dogs = [0, 1, 2].map(() => ({ x: 0, y: 0, vx: 0, vy: 0, dir: 1, step: 0, mode: 'heel', lie: 0, hop: 0, jobs: [], idle: 0 }));

  const gate = { open: 0, want: 0, y: GY, h: GH, used: false },
    clock = { h: 6.8, day: 1, t: 0 },
    roos = [],
    St = P.STEPS;

  const idx = () => (S.done ? [19, 18, 17, 16][S.turn % 4] : S.step),
    yd = () => ((S.days - 1) % P.YEAR) + 1,
    cur = () => St[idx()],
    kindNow = () => cur().k,
    heads = (k) => {
      let r = 0;
      for (let i = 0; i <= S.step; i++) if (St[i].k === k) r = St[i].r;
      return r ? P.HEADS[k][r - 1] : 0;
    },
    take = () => P.TAKE[kindNow()][S.level - 1],
    dogCount = () => (S.level > 6 ? 3 : S.level > 3 ? 2 : 1),
    line = (p) => (p ? YR : YL);

  const okay = (a, b, m) =>
    a > L + 30 &&
    a < R - 30 &&
    b > TOP + 34 &&
    b < BOT - 20 &&
    Math.abs(a - MID) > 128 + 30 &&
    solid.every((t) => hyp(t.x - a, t.y - b) > t.r + m) &&
    hyp((a - dam.x) / (dam.a + 34), (b - dam.y) / (dam.b + 34)) > 1;

  function spots(p, n, far) {
    // n places to stand in paddock p: in tidy-ish rows near the yard, or scattered over the far end for those with the day off
    const out = [],
      c = Math.min(10, Math.ceil(Math.sqrt(n * 1.55))),
      rows = Math.ceil(n / c),
      dx = Math.min(112, 660 / c),
      dy = Math.min(94, 540 / rows),
      near = 105,
      dir = p ? 1 : -1;
    for (let i = 0; i < n; i++) {
      let a = 0,
        b = 0;
      for (let k = 0; k < 60; k++) {
        if (far) {
          a = line(p) + dir * (430 + rnd() * 420);
          b = TOP + 50 + rnd() * (BOT - TOP - 80);
          if (okay(a, b, 22) && out.every((q) => hyp(q[0] - a, q[1] - b) > 58 - k * 0.8)) break;
        } else {
          const w = 7 + k;
          a = line(p) + dir * (near + ((i % c) + 0.5) * dx) + (rnd() - 0.5) * w * 2;
          b = 440 + (((i / c) | 0) - (rows - 1) / 2) * dy + (rnd() - 0.5) * w * 1.4;
          if (okay(a, b, 22)) break;
        }
      }
      out.push([clamp(a, L + 34, R - 34), clamp(b, TOP + 40, BOT - 28)]);
    }
    return out;
  }

  Object.assign(station, {
    x,
    y,
    vx,
    vy,
    fear,
    wait,
    hx,
    hy,
    step,
    hop,
    hold,
    face,
    head,
    on,
    kind,
    bare,
    pk,
    grp,
    DUCHESS,
    BASE,
    RAD,
    order,
    ev,
    all,
    groups,
    act,
    S,
    me,
    dogs,
    gate,
    clock,
    roos,
    St,
    idx,
    yd,
    cur,
    kindNow,
    heads,
    take,
    dogCount,
    line,
    okay,
    spots,
  });
};
