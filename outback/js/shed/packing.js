// Outback: after the last one: the press, the loom, the churn, and out of the door to the ute.
P.parts.shed.packing = (shed) => {
  const { H, hyp, MACH, mach, R, S, TABLE } = shed;

  function packTick(dt, act) {
    const q = H.pack,
      mx = MACH[0] - 24 - H.me.x,
      my = MACH[1] + 14 - H.me.y,
      md = hyp(mx, my);
    H.me.moving = md > 2 ? 1 : 0;
    if (md > 2) {
      const s = Math.min(md, 130 * dt);
      H.me.x += (mx / md) * s;
      H.me.y += (my / md) * s;
      H.me.step += s;
    }
    H.me.face = 0;
    const M = P.MACHINE[mach()];
    q.t += dt;
    q.jolt = Math.max(0, q.jolt - dt * 4);
    q.swing += dt;
    if (q.ph === 'fill') {
      if (q.t > 0.16) {
        q.t = 0;
        if (H.table > 0 && q.n < q.per) {
          H.table--;
          q.n++;
          H.ev.push({ k: 'feed', n: q.n });
          H.fly.push({ x0: TABLE[0], y0: TABLE[1] - 14, x: TABLE[0], y: TABLE[1], x1: MACH[0], y1: MACH[1] - 44, t: 0, v: q.n % 3, into: 1 });
        } else {
          q.ph = 'pull';
          q.pull = 0;
        }
      }
    } else if (q.ph === 'pull') {
      if (act && q.t > 0.2) {
        q.t = 0;
        q.pull++;
        q.jolt = 1;
        H.ev.push({ k: 'pull', m: mach(), n: q.pull, of: M.n });
        if (q.pull >= M.n) {
          q.ph = 'pop';
          q.t = 0;
        }
      }
    } else if (q.ph === 'pop') {
      if (q.t > 0.45 && !q.popped) {
        q.popped = 1;
        q.boxes++;
        H.ev.push({ k: 'bale', n: q.boxes, of: S.goods });
        for (let i = 0; i < 16; i++) puff(MACH[0] - 4 + (R() - 0.5) * 26, MACH[1] - 4, 1);
      }
      if (q.t > 1.7) {
        q.popped = 0;
        q.t = 0;
        q.n = 0;
        q.pull = 0;
        if (q.boxes >= S.goods) {
          H.pack = null;
          H.st = 'walk';
          S.shorn();
          H.ev.push({ k: 'packed' });
        } else q.ph = 'fill';
      }
    }
  }

  const puff = (x, y, k = 0) => {
    if (H.dust.length < 90) H.dust.push({ x: x, y: y, vx: (R() - 0.5) * 30, vy: -12 - R() * 22, t: 0, k, v: (R() * 4) | 0 });
  };

  H.puff = puff;

  Object.assign(shed, { packTick, puff });
};
