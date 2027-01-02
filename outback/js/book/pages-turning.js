// Outback: opening it, turning the pages, and drawing it.
P.parts.book.pagesTurning = (diary) => {
  const { B, CH, FAINT, INK, pic, S, T, ui, X } = diary;

  // the tabs along the top, each with its title. The last isn’t a page: it opens the map
  const names = Object.keys(CH),
    TABS = [...names, 'Map'];

  B.build = (vw, vh) => {
    const W = Math.min(410, vw - 16),
      H1 = Math.min(226, vh - 36);
    B.w = W;
    B.h = H1;
    ui.lay(
      [
        pic(
          (w) => {
            diary.inner = w;
            return 1;
          },
          () => {},
        ),
      ],
      vw,
      H1 + 18,
      W,
      16,
      25,
    );
    B.sheets = names.flatMap((n) => ui.lay(CH[n](), vw, H1 + 18, W, 16, 25).map((p, i) => ({ n, i, p: Object.assign(p, { w: W, h: H1 }) })));
    B.at = vw + 'x' + vh;
  };

  B.open = (n, sell) => {
    B.on = true;
    B.sell = sell ? { id: sell, done: [] } : null;
    B.sel = sell
      ? Math.max(
          0,
          B.things().findIndex((q) => T.wares(sell).some((v) => v.k === q.k)),
        )
      : 0;
    B.last = X.mouse().join();
    B.sales = [];
    B.buttons = [];
    B.had = [];
    B.shown = S.money;
    B.purse = null;
    B.t = 0;
    B.at = '';
    B.go = n || null;
    if (!n) B.i = 0;
  };

  B.shut = () => {
    B.on = false;
  };

  B.here = () => (B.sheets[B.i] || {}).n;

  B.to = (n) => {
    const i = B.sheets.findIndex((q) => q.n === n);
    if (i >= 0) B.i = i;
  };

  B.hit = (x, y) => {
    const b = B.box,
      t = !B.sell && B.tabs && B.tabs.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
    if (t) return t.n;
    if (!b || x < b.x || y < b.y || x > b.x + b.w || y > b.y + b.h || (x > b.x + b.w - 70 && y > b.y + b.h - 16)) return 'out';
    const p = B.sell && B.buttons.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
    if (p) return { sell: p.all };
    if (B.here() === 'Bag') return B.slotAt(x, y) >= 0 ? { slot: B.slotAt(x, y) } : null;
    if (B.here() === 'Help' && y > b.y + b.h - 40) return 'set';
    return x < b.x + b.w * 0.4 ? -1 : 1;
  };

  B.turn = (d) => {
    // only through this tab’s own pages
    if (!B.at) return;
    const L = B.sheets.flatMap((q, i) => (q.n === B.here() ? [i] : []));
    B.i = L[(L.indexOf(B.i) + d + L.length) % L.length];
  };

  B.chapter = (d) => {
    if (!B.at) return;
    const k = names[(names.indexOf(B.here()) + d + names.length) % names.length];
    B.i = B.sheets.findIndex((q) => q.n === k);
    if (k === 'Bag') B.sel = -1;
  };

  const LONG = { Bag: 'Your bag', Year: 'The year', Place: 'The place', Town: 'Mullock', Road: 'The road', Letters: 'Nell’s letters', Help: 'How it goes' };

  const SHORT = { Letters: 'Mail', Today: 'Day', Place: 'Farm' };

  // the tabs behind the page, then (front) the open one joined on to it
  const tabs = (g, x, y, front) => {
    const w = Math.floor((B.w - 12) / TABS.length),
      here = B.here(),
      [mx, my] = X.mouse();
    if (!front) B.tabs = [];
    TABS.forEach((n, i) => {
      const on = n === here,
        X0 = x + 6 + i * w,
        up = on ? 20 : 17,
        b = { x: X0, y: y - up, w: w - 1, h: up + 4 },
        over = mx >= b.x && mx < b.x + b.w && my >= b.y && my < y;
      if (!front) B.tabs.push({ n, ...b });
      if (on !== !!front) return;
      const { dy } = ui.give('tab' + n);
      b.y += dy;
      b.h -= dy;
      ui.frame(g, b.x, b.y, b.w, b.h, 2);
      g.fillStyle = on ? '#fbeecb' : over ? '#f0d09c' : '#e3bd84';
      g.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - (on ? 0 : 4));
      if (!on) {
        g.fillStyle = 'rgba(90,40,30,.18)';
        g.fillRect(b.x + 2, y - 4, b.w - 4, 4);
      }
      const s = ui.wide(n) <= b.w - 4 ? n : SHORT[n] || n.slice(0, 4);
      ui.ink(g, s, b.x + ((b.w - ui.wide(s)) >> 1), b.y + 5, on ? (here === 'Bag' && B.sel < 0 ? '#c43a20' : ui.RED) : INK, b);
    });
  };

  B.draw = (g, vw, vh) => {
    if (B.at !== vw + 'x' + vh) {
      B.build(vw, vh);
      if (B.go)
        B.i = Math.max(
          0,
          B.sheets.findIndex((q) => q.n === B.go),
        );
      B.go = null;
    }
    B.i = Math.min(B.i, B.sheets.length - 1);
    const q = B.sheets[B.i],
      x = Math.round((vw - B.w) / 2),
      y = Math.round((vh - B.h) / 2) + 9;
    if (!B.sell) tabs(g, x, y, 0);
    const box = ui.paper(g, q.p, x, y, 'page'),
      n = B.sheets.filter((s) => s.n === q.n).length,
      t = B.sell ? 'Selling' : (LONG[q.n] || q.n) + (n > 1 ? `, ${q.i + 1} of ${n}` : ''),
      w = ui.wide(t),
      mx = x + (B.w >> 1);
    ui.ink(g, t, mx - (w >> 1), y + 9, INK, box);
    if (!B.sell) tabs(g, x, y, 1);
    for (const s of n > 1 ? [-1, 1] : [])
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#b4452f';
        g.fillRect(mx + s * ((w >> 1) + 14 - i), y + 13 - i, 1, i * 2 + 1);
      }
    g.fillStyle = '#d9b592';
    g.fillRect(x + 14, y + 20, B.w - 28, 1);
    B.box = { x, y, w: B.w, h: B.h };
    B.mx = mx;
    B.tw = w;
    const here = B.here() === 'Bag',
      s = B.sell ? 'E: done' : 'E shuts it';
    ui.ink(g, s, x + B.w - 14 - ui.wide(s), here ? y + 9 : y + B.h - 13, FAINT, box);
    B.drawSales(g);
    return box;
  };
};
