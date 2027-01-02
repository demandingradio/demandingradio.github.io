// Outback: the moment something’s sold: it goes over to them, the money comes back, and your tin counts up. Only how it looks and when; what’s paid is T.sell’s business.
P.parts.book.sale = (diary) => {
  const { A, B, S, ui, X } = diary,
    FLY = 0.24, // seconds to go across
    COINS = 14;

  B.sales = [];
  B.shown = 0; // what the tin says while it’s counting
  let beat = 0;

  const box = (g, x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };

  // sold: what, for how much, and from which slot
  B.sale = (q, v) => {
    const z = B.slots ? B.slots.z : 28,
      i = B.sel,
      r = (i / 12) | 0,
      L = P.SOLD[B.sell.id] || P.SOLD.any;
    B.sell.n = (B.sell.n || 0) + 1;
    B.sales.push({
      t: 0,
      v,
      icon: q.icon,
      x: B.slots ? B.slots.x + (i % 12) * z + z / 2 : 0,
      y: B.slots ? B.slots.y + r * z + (r ? 5 : 0) + z / 2 : 0,
    });
    B.says = L[(S.days + B.sell.n) % L.length];
  };

  // gives back 'paid' the moment the money’s on the counter, and 'count' for every click of the tin
  B.tick = (dt) => {
    let out = null;
    for (const s of B.sales) {
      s.t += dt;
      if (!s.paid && s.t >= FLY) {
        s.paid = 1;
        out = 'paid';
      }
    }
    B.sales = B.sales.filter((s) => s.t < 2);
    if (B.sell && B.shown !== S.money && B.sales.every((s) => s.t > FLY + 0.2)) {
      B.shown += (S.money - B.shown) * Math.min(1, dt * 7);
      if (Math.abs(S.money - B.shown) < 1) B.shown = S.money;
      beat -= dt;
      if (beat < 0 && !out) {
        beat = 0.06;
        out = 'count';
      }
    }
    return out;
  };

  const coin = (g, x, y, f) => {
    const w = [5, 3, 1, 3][f & 3],
      l = Math.round(x - w / 2);
    box(g, l - 1, y - 2, w + 2, 5, '#6b2f16');
    box(g, l, y - 3, w, 7, '#6b2f16');
    box(g, l, y - 2, w, 5, '#e2a83c');
    box(g, l, y - 2, Math.max(1, w - 2), 2, '#ffe9a0');
  };

  // the figure, twice as big as any other writing in the book
  const figures = {},
    figure = (s) => {
      if (figures[s]) return figures[s];
      const w = ui.wide(s) + 2,
        [c, g] = A.can(w, 13),
        was = ui.watch;
      ui.watch = false;
      for (const [a, b] of [
        [0, 1],
        [2, 1],
        [1, 0],
        [1, 2],
        [0, 0],
        [2, 2],
        [0, 2],
        [2, 0],
      ])
        ui.ink(g, s, a, b, '#fff6dc', null);
      ui.ink(g, s, 1, 1, '#2f7a3a', null);
      ui.watch = was;
      return (figures[s] = c);
    };

  // over the top of everything else in the book
  B.drawSales = (g) => {
    const F = B.face,
      T1 = B.tin;
    if (!F || !T1 || !B.sell) return;
    for (const s of B.sales) {
      if (s.t < FLY) {
        const p = s.t / FLY,
          e = p * p * (3 - 2 * p),
          im = A.icon[s.icon];
        if (im) g.drawImage(im, Math.round(s.x + (F.x - s.x) * e - im.width / 2), Math.round(s.y + (F.y - s.y) * e - Math.sin(p * Math.PI) * 20 - im.height / 2));
        continue;
      }
      const t = s.t - FLY;
      // a ring of light where it landed
      if (t < 0.18)
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2,
            d = 20 + t * 110;
          box(g, Math.round(F.x + Math.cos(a) * d) - 1, Math.round(F.y + Math.sin(a) * d) - 1, 3, 3, i % 2 ? '#ffe9a0' : '#fffaf0');
        }
      // coins, out in a fountain and then home to the tin
      for (let i = 0; i < COINS; i++) {
        const u = (t - i * 0.022) / 0.62;
        if (u < 0 || u > 1) continue;
        const a = P.hash(i, 3) * 2 - 1,
          e = u * u * (3 - 2 * u),
          out = Math.sin(Math.min(1, u * 1.15) * Math.PI);
        coin(
          g,
          Math.round(F.x + (T1.x - F.x) * e + a * 46 * out),
          Math.round(F.y + (T1.y - F.y) * e - (30 + P.hash(i, 7) * 34) * out),
          Math.floor(t * 16 + i),
        );
      }
      const im = figure('+' + X.cash(s.v)),
        k = t < 0.08 ? 3 : 2,
        up = Math.min(1, t * 3);
      g.globalAlpha = Math.min(1, (1.76 - t) * 4);
      g.drawImage(
        im,
        Math.round(Math.max(B.box.x + 6, F.x - (im.width * k) / 2)),
        Math.round(F.y - 30 - up * 16 - (im.height * k) / 2),
        im.width * k,
        im.height * k,
      );
      g.globalAlpha = 1;
    }
  };
};
