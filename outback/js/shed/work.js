// Outback: the button in the shed, and one animal being done: time it takes, and what comes off going on the table.
P.parts.shed.work = (shed) => {
  const { care, H, K, PEN, R, round, S, TABLE } = shed;

  // ---------- on the boards ----------
  const throwTo = (from, v) => {
    H.fly.push({
      x: from[0],
      y: from[1] - 16,
      x0: from[0],
      y0: from[1] - 16,
      x1: TABLE[0] + (R() - 0.5) * 20,
      y1: TABLE[1] - 12 - Math.min(16, H.table * 2),
      t: 0,
      v,
    });
  };

  // how long one takes. You get quicker as the year goes round
  const TIME = [1.15, 1.02, 0.9, 0.8, 0.7];

  function press() {
    const a = H.act;
    if (!a) {
      H.ev.push({ k: 'nothing' });
      return;
    }
    if (a.k === 'see') {
      const q = a.q,
        r = K() === 1 ? 23 : K() === 3 ? 25 : 16,
        s = H.me.x < q.x ? -1 : 1,
        X = q.x + s * r,
        sd = X < PEN[0] + 5 || X > PEN[2] - 3 ? -s : s;
      H.work = { q, i: q.i, t: 0, d: TIME[round() - 1], C: care(), x0: H.me.x, y0: H.me.y, x: q.x + sd * r, y: q.y + 1, side: sd };
      H.st = 'work';
      q.vx = q.vy = q.go = 0;
      q.f = sd < 0 ? 1 : 0;
      H.ev.push({ k: 'catch', kind: S.kind[q.i] });
    } else if (a.k === 'press') {
      H.st = 'pack';
      H.pack = { t: 0, ph: 'fill', n: 0, per: Math.max(1, Math.ceil(S.hand.n / S.goods)), pull: 0, jolt: 0, boxes: 0, swing: 0 };
    } else if (a.k === 'out') H.ev.push({ k: 'out' });
  }

  function workTick(dt) {
    const w = H.work,
      me = H.me,
      q = w.q,
      t = Math.min(1, w.t / 0.16);
    w.t += dt;
    me.x = w.x0 + (w.x - w.x0) * t;
    me.y = w.y0 + (w.y - w.y0) * t;
    me.face = w.side < 0 ? 0 : 1;
    me.moving = t < 1 ? 1 : 0;
    if (R() < dt * (w.C.tool === 'shear' ? 26 : 14)) shed.puff(q.x + (R() - 0.5) * 18, q.y - 6 - R() * 8, w.C.tool === 'shear' ? 0 : 1);
    if (w.t >= w.d) {
      H.work = null;
      H.st = 'walk';
      H.pen.splice(H.pen.indexOf(q), 1);
      S.hand.done++;
      S.hand.stars += 2;
      for (let i = 0; i < 12; i++) shed.puff(q.x + (R() - 0.5) * 22, q.y - 5 - R() * 10, w.C.tool === 'shear' ? 0 : 1);
      throwTo([q.x, q.y], (R() * 3) | 0);
      H.out.push({ i: q.i, x: q.x, y: q.y, t: 0, from: [q.x, q.y], via: q.x < PEN[2] ? 1 : 0, f: 0 });
      H.ev.push({ k: 'shorn', i: q.i, kind: S.kind[q.i], n: S.hand.done, of: S.hand.n });
    }
  }

  Object.assign(shed, { throwTo, press, workTick });
};
