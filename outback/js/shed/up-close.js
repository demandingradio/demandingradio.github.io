// Outback: the close-up, where you do the work by hand. Only polishing opal still comes here; the animals are one press.
P.parts.shed.upClose = (shed) => {
  const { A, care, clamp, H, hyp, nm, R, round, S, STAND } = shed;

  // ---------- up close ----------
  // the tool has a point (x, y) and takes off everything within r of it. (Real shearers mind the second cut: going back over bare skin. So does this, but only to say well done.)
  function lift(i, what, v) {
    const pic = A.big(what, v),
      C = what === 'opal' ? { tool: 'cloth', do: 'polish' } : care(),
      milk = C.do === 'milk',
      r = C.tool === 'shear' ? [11, 12.5, 14, 16, 20][round() - 1] : C.tool === 'cloth' ? 11 : 12 + round() * 1.6;
    H.up = {
      i,
      what,
      C,
      pic,
      milk,
      x: what === 'sheep' ? 44 : 30,
      y: 50,
      vx: 0,
      vy: 0,
      r,
      cut: 0,
      t: 0,
      end: 0,
      on: 0,
      path: 0,
      good: 0,
      fell: [],
      pile: 0,
      name: i >= 0 ? nm(i) : null,
      kick: 0,
      side: 0,
      fill: 0,
      kg: 3.4 + R() * 2.1,
      star: 0,
      blink: R() * 3,
      quarter: 0,
    };
    H.st = 'up';
    H.t = 0;
    H.ev.push({ k: 'lift', kind: i >= 0 ? S.kind[i] : -1 });
  }

  H.polish = (v, then) => {
    lift(-1, 'opal', v);
    H.up.then = then;
  };

  const bit = (u, x, y, k = 1) => {
    if (u.fell.length < 220) u.fell.push({ x, y, vx: (R() - 0.5) * 46 * k + u.vx * 0.12, vy: -20 * k - R() * 46 * k, t: 0, v: (R() * 4) | 0, s: R() });
  };

  function clip(u, x, y, r) {
    const P1 = u.pic,
      x0 = Math.max(0, (x - r - 2) | 0),
      x1 = Math.min(P1.w - 1, (x + r + 2) | 0),
      y0 = Math.max(0, (y - r - 2) | 0),
      y1 = Math.min(P1.h - 1, (y + r + 2) | 0);
    let n = 0;
    const rim = u.C.tool === 'shear';
    for (let j = y0; j <= y1; j++)
      for (let i = x0; i <= x1; i++) {
        const k = j * P1.w + i;
        if (!P1.mask[k]) continue;
        const d = hyp(i - x, j - y);
        if (d <= r) {
          P1.mask[k] = 0;
          P1.g.clearRect(i, j, 1, 1);
          n++;
        } else if (rim && d < r + 1.8) {
          P1.g.fillStyle = (i + j) % 3 ? '#fffaf0' : '#f3e3c6';
          P1.g.fillRect(i, j, 1, 1);
        }
      }
    if (n) {
      u.cut += n;
      const many = Math.min(3, n / 34 + R()) | 0;
      for (let q = 0; q < many; q++) bit(u, x + (R() - 0.5) * r, y + (R() - 0.5) * r);
    }
    return n;
  }

  function finish(u) {
    u.end = 0.001;
    u.v = u.pic.n - u.cut;
    u.star = u.milk ? 2 : u.good > 0.6 ? 2 : u.good > 0.4 ? 1 : 0;
    const P1 = u.pic;
    if (!u.milk) {
      for (let j = 0; j < P1.h; j += 4) for (let i = 0; i < P1.w; i += 4) if (P1.mask[j * P1.w + i]) bit(u, i, j, 1.5);
      P1.g.clearRect(0, 0, P1.w, P1.h);
      for (let q = 0; q < 16; q++) bit(u, 40 + R() * 80, 40 + R() * 40, 2.2);
    }
    H.ev.push({ k: 'off', star: u.star, kind: u.i >= 0 ? S.kind[u.i] : -1, tool: u.C.tool });
  }

  function upTick(dt, k) {
    const u = H.up;
    u.t += dt;
    u.blink -= dt;
    if (u.blink < -0.14) u.blink = 1 + R() * 3;
    u.kick = Math.max(0, u.kick - dt);
    for (let i = u.fell.length - 1; i >= 0; i--) {
      const q = u.fell[i];
      q.t += dt;
      q.vy += (u.C.tool === 'comb' ? 60 : 190) * dt;
      q.vx *= 1 - dt * 1.4;
      q.x += (q.vx + (u.C.tool === 'comb' ? Math.sin(q.t * 7 + q.s * 9) * 20 : 0)) * dt;
      q.y += q.vy * dt;
      if (q.y > 110 + q.s * 5) {
        u.fell[i] = u.fell.at(-1);
        u.fell.pop();
        u.pile++;
      }
    }
    if (u.end) {
      u.end += dt;
      if (u.end > 1.5 || (u.end > 0.7 && k.act)) {
        const i = u.i;
        H.up = null;
        H.st = 'walk';
        if (i < 0) {
          if (u.then) u.then(u.star);
          return;
        }
        S.hand.done++;
        S.hand.stars += u.star;
        H.arms = 1;
        H.out.push({ i, x: STAND[0], y: STAND[1] - 2, t: 0 });
        H.ev.push({ k: 'shorn', kind: S.kind[i], n: S.hand.done, of: S.hand.n });
        H.t = 0;
      }
      return;
    }
    if (u.t < 0.3) return;
    if (u.milk) {
      const s = k.tl ? -1 : k.tr ? 1 : k.act ? (u.side < 0 ? 1 : -1) : 0;
      u.side0 = Math.max(0, (u.side0 || 0) - dt);
      if (s && s !== u.side) {
        u.side = s;
        u.side0 = 0.16;
        u.fill = Math.min(1, u.fill + 1 / 14);
        H.ev.push({ k: 'squirt', s });
        if (u.fill > 0.99) finish(u);
      }
      return;
    }
    let ax = (k.r ? 1 : 0) - (k.l ? 1 : 0),
      ay = (k.d ? 1 : 0) - (k.u ? 1 : 0);
    const m = hyp(ax, ay),
      top = 116 + round() * 7,
      was = [u.x, u.y];
    if (H.mouse && !m) {
      const dx = H.mouse[0] - u.x,
        dy = H.mouse[1] - u.y,
        d = hyp(dx, dy),
        v = Math.min(270, d * 14);
      if (d > 1) {
        u.vx = (dx / d) * v;
        u.vy = (dy / d) * v;
      } else u.vx = u.vy = 0;
    } else {
      if (m) H.mouse = null;
      const e = Math.min(1, dt * 11);
      u.vx += ((ax / (m || 1)) * top - u.vx) * e;
      u.vy += ((ay / (m || 1)) * top - u.vy) * e;
    }
    const drag = u.on > 0.3 ? 0.84 : 1;
    u.x = clamp(u.x + u.vx * dt * drag, 4, u.pic.w - 4);
    u.y = clamp(u.y + u.vy * dt * drag, 4, u.pic.h - 10);
    const gone = hyp(u.x - was[0], u.y - was[1]);
    let n = 0;
    const steps = Math.max(1, Math.ceil(gone / 4));
    for (let s = 1; s <= steps; s++) n += clip(u, was[0] + ((u.x - was[0]) * s) / steps, was[1] + ((u.y - was[1]) * s) / steps, u.r);
    if (gone > 0.2) {
      u.path += gone;
      if (n > gone * 2) u.clean = (u.clean || 0) + gone;
    }
    u.good = u.path > 30 ? (u.clean || 0) / u.path : 1;
    u.on += ((n > 0 ? 1 : 0) - u.on) * Math.min(1, dt * 12);
    u.moving = gone > 0.2 ? 1 : 0;
    const p = u.cut / u.pic.n;
    if (((p * 4) | 0) > u.quarter && p < 0.9) {
      u.quarter = (p * 4) | 0;
      u.kick = 0.3;
      H.ev.push({ k: 'fidget', kind: u.i >= 0 ? S.kind[u.i] : -1 });
    }
    if (p > 0.93) finish(u);
  }

  Object.assign(shed, { upTick });
};
