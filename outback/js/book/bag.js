// Outback: your bag: everything you’ve got in rows of slots, what each thing is and what it fetches. When you’re selling, the same slots with the person you’re selling to underneath.
P.parts.book.bag = (diary) => {
  const { A, B, CH, FAINT, INK, S, T, ui, X } = diary,
    { RED } = ui,
    COLS = 12,
    ROWS = 3,
    cap = (s) => s[0].toUpperCase() + s.slice(1),
    box = (g, x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };

  B.sel = 0;
  B.had = []; // the buttons it had, last time there were any
  B.sell = null; // who you’re selling to: { id, done: [what’s gone] }

  // what’s in it, in order: what you hold, what you’ve picked up, what’s on the ute
  B.things = () => {
    const L = P.TOOLS.map((t, i) => ({ k: t[0], icon: t[0], name: t[1], s: t[2], tool: i }));
    for (const k in P.FINDS) if (S.bag[k] && k !== 'bone') L.push({ k, icon: k, name: P.FINDS[k][0], s: P.FINDS[k][1], n: S.bag[k], each: P.FINDS[k][2] });
    const sm = S.bag.small;
    if (sm && sm.n) L.push({ k: 'small', icon: 'opal', name: 'Field chips', s: 'Small, but there’s colour in every one.', n: sm.n, all: sm.v });
    if (S.bag.potch) L.push({ k: 'potch', icon: 'opal', grey: 1, name: 'Potch', s: 'Opal without the colour.', n: S.bag.potch, each: P.POTCH });
    for (const q of S.bag.big || [])
      L.push({ k: 'big', icon: 'opal', big: 1, name: P.GEMS[q.k][0], s: P.GEMS[q.k][1] + ' Too good to sell rough. Polish it at Lou’s bench.' });
    for (const i of new Set(S.load.map((q) => q.i))) {
      const M = S.load.filter((q) => q.i === i);
      L.push({
        k: 'load' + i,
        icon: P.ITEM[i],
        name: cap(S.step_[i].o.load.replace(/^the /, '')),
        s: 'On the ute.',
        n: M.reduce((a, q) => a + S.parcels(q), 0),
        all: M.reduce((a, q) => a + q.v, 0),
        ute: 1,
      });
    }
    return L;
  };

  const who = (id) => (id === 'kids' ? 'Kit and Posy' : P.FOLK.find((p) => p.id === id).name.split(' ')[0]),
    // small enough that there’s always room under them for you, and what it is
    size = (w) => Math.min(28, Math.floor(w / COLS), Math.floor((B.h - 109) / ROWS));

  // which slot’s at this spot of the screen, or -1
  B.slotAt = (mx, my) => {
    const q = B.slots;
    if (!q || B.here() !== 'Bag') return -1;
    const c = Math.floor((mx - q.x) / q.z),
      r = my < q.y + q.z ? Math.floor((my - q.y) / q.z) : Math.floor((my - q.y - 5) / q.z);
    return c >= 0 && c < COLS && r >= 0 && r < ROWS && my >= q.y ? r * COLS + c : -1;
  };

  // the arrows go round the slots. Up off the top row takes you to the tabs
  B.move = (m) => {
    if (B.sel < 0) {
      if (m !== 'd') return false;
      B.sel = 0;
      return true;
    }
    const c = B.sel % COLS,
      r = (B.sel / COLS) | 0;
    if (m === 'u' && !r && !B.sell) B.sel = -1;
    else if (m === 'u') B.sel = Math.max(0, r - 1) * COLS + c;
    else if (m === 'd') B.sel = Math.min(ROWS - 1, r + 1) * COLS + c;
    else B.sel = r * COLS + ((c + (m === 'r' ? 1 : -1) + COLS) % COLS);
    return true;
  };

  // press on a slot: hold it, or sell it (all of them, or one). Gives back 'held', what you were paid, or 0
  B.pressSlot = (all) => {
    const q = B.things()[B.sel];
    if (!q) return 0;
    if (B.sell) {
      const v = T.sell(B.sell.id, q.k, all);
      if (v) {
        B.sell.done.push(q.k);
        B.sale(q, v);
      }
      return v;
    }
    if (q.tool === undefined) return 0;
    S.tool = q.tool;
    return 'held';
  };

  // (h: a bit less than z while it’s being pressed. over: the mouse is on it)
  const slot = (g, x, y, z, h, on, first, over) => {
    box(g, x, y, z, h, on ? '#c43a20' : '#a8744a');
    box(g, x + 1, y + 1, z - 2, h - 2, over ? '#fff0c8' : first ? '#f4d9a4' : '#ecca94');
    box(g, x + 1, y + 1, z - 2, 2, '#c99a62');
    box(g, x + 1, y + 1, 2, h - 2, '#d3a870');
    box(g, x + 3, y + h - 2, z - 4, 1, '#fff0cc');
    if (on) {
      for (const [a, b, c, d] of [
        [-1, -1, z + 2, 2],
        [-1, h - 1, z + 2, 2],
        [-1, -1, 2, h + 2],
        [z - 1, -1, 2, h + 2],
      ])
        box(g, x + a, y + b, c, d, '#c43a20');
      box(g, x - 1, y - 1, z + 2, 1, '#ff8a5c');
    }
  };

  const number = (g, n, x, y, b) => {
    const s = String(n),
      w = ui.wide(s);
    for (const [a, c] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ])
      ui.ink(g, s, x - w + a, y + c, '#fff3d2', b);
    ui.ink(g, s, x - w, y, '#4a2a22', b);
  };

  const words = (g, L, x, y, w, b, most) => {
    let n = 0;
    for (const [s, c] of L)
      for (const l of ui.wrap(s, w)) {
        if (n >= most || y + n * 12 + 11 > b.y + b.h - 2) return;
        ui.ink(g, l, x, y + n++ * 12, c || INK, b);
      }
  };

  // a button to sell with: { all, x, y, w, h }
  const button = (g, s, x0, y0, all, b) => {
    const { dx, dy } = ui.give('sell' + all),
      x = x0 + dx,
      y = y0 + dy,
      w = ui.wide(s) + 14,
      h = 18 - dy,
      [mx, my] = X.mouse(),
      on = mx >= x && mx < x + w && my >= y && my < y + h;
    box(g, x + 1, y + 2, w, h, 'rgba(70,24,16,.3)');
    box(g, x, y, w, h, '#4a2a22');
    box(g, x + 1, y + 1, w - 2, h - 2, all ? (on ? '#8fcf66' : '#6fae4b') : on ? '#ffe9b0' : '#f0cf92');
    box(g, x + 1, y + 1, w - 2, 1, all ? '#c9efa0' : '#fff6dc');
    box(g, x + 1, y + h - 3, w - 2, 2, all ? '#4c8434' : '#cf9f5c');
    ui.ink(g, s, x + 7, y + 4 - (dy >> 1), all ? '#17340f' : '#5b2c1a', b);
    return { all, s, x: x0, y: y0, w, h: 18 };
  };

  // you and the dog, out in front of the place
  const you = (g, x, y, w, h) => {
    ui.frame(g, x, y, w, h, 2);
    box(g, x + 2, y + 2, w - 4, h - 4, '#8fc7d8');
    box(g, x + 2, y + 16, w - 4, 10, '#b9dcd8');
    box(g, x + 2, y + 26, w - 4, 6, '#f0cf9a');
    box(g, x + 2, y + 32, w - 4, h - 34, '#cf6a3a');
    box(g, x + 2, y + 32, w - 4, 2, '#e58d55');
    for (let i = 0; i < 9; i++) box(g, x + 5 + ((i * 23) % (w - 12)), y + 37 + ((i * 11) % (h - 44)), 3, 1, i % 2 ? '#e58d55' : '#a84a2c');
    const im = A.you[2][1];
    box(g, x + 17, y + h - 10, 18, 3, 'rgba(70,20,20,.35)');
    g.drawImage(im, x + 26 - (im.width >> 1), y + h - 8 - im.height);
  };

  CH.Bag = () => [
    {
      t: 'pic',
      h: () => 1,
      f: (g, x, y, w, b) => {
        const L = B.things(),
          z = size(w),
          sx = x + ((w - z * COLS) >> 1),
          V = B.sell && T.wares(B.sell.id);
        B.slots = { x: sx, y, z };
        const o = B.slotAt(...X.mouse());
        // (selling, only what they’d want lights up under the mouse, so you can get from it down to the button)
        if (o >= 0 && X.mouse().join() !== B.last && (!V || (L[o] && V.some((a) => a.k === L[o].k)))) {
          B.sel = o;
          B.last = X.mouse().join();
        }
        for (let i = 0; i < COLS * ROWS; i++) {
          const { dx, dy } = ui.give('slot' + i),
            X0 = sx + (i % COLS) * z + dx,
            r = (i / COLS) | 0,
            Y0 = y + r * z + (r ? 5 : 0),
            q = L[i],
            want = !V || (q && V.some((v) => v.k === q.k));
          slot(g, X0, Y0 + dy, z - 2, z - 2 - dy, i === B.sel, !r, i === o);
          if (!q) continue;
          g.globalAlpha = want ? 1 : 0.28;
          const im = A.icon[q.icon],
            p = (z - 2 - im.width) >> 1;
          if (q.grey) g.filter = 'grayscale(1)';
          g.drawImage(im, X0 + p, Y0 + p + (dy >> 1));
          g.filter = 'none';
          if (q.big)
            for (const [a, c] of [
              [4, 5],
              [z - 8, 8],
              [z - 11, z - 9],
            ])
              box(g, X0 + a, Y0 + c, 1, 1, '#ffffff');
          if (q.n > 1) number(g, q.n, X0 + z - 4, Y0 + z - 13, b);
          if (q.tool === S.tool) box(g, X0 + 4, Y0 + z - 5, z - 10, 1, '#c43a20');
          g.globalAlpha = 1;
        }
        const low = y + z * ROWS + 12,
          q = L[B.sel],
          v = V && q && V.find((a) => a.k === q.k),
          left = Math.min(168, (w * 0.46) | 0);
        box(g, x, low - 4, w, 1, '#d9b592');
        if (B.sell) {
          const id = B.sell.id,
            im = A.faces[id === 'kids' ? 'kit' : id];
          ui.frame(g, x, low + 3, 56, 58, 3);
          ui.inlay(g, x + 4, low + 7, 48, 50);
          const nod = B.sales.some((s) => s.paid && s.t < 0.5) ? 2 : 0; // pleased with it
          g.drawImage(im, 0, 0, im.width, im.height - nod, x + 6, low + 10 + nod, im.width, im.height - nod);
          B.face = { x: x + 28, y: low + 32 };
          const tin = X.cash(B.shown);
          words(g, [[who(id), RED], ['You’ve got']], x + 63, low + 6, left - 66, b, 2);
          ui.ink(g, tin, x + 63, low + 46, B.shown !== S.money ? '#2f7a3a' : INK, b);
          B.tin = { x: x + 63 + (ui.wide(tin) >> 1), y: low + 50, end: x + 63 + ui.wide(tin) };
        } else {
          you(g, x, low + 3, 52, 58);
          words(g, [['Perseverance', RED], [`${X.cash(S.money)} in the tin`], [`${X.cash(S.earned)} all up`, FAINT]], x + 60, low + 5, left - 62, b, 5);
        }
        const M = [],
          fresh = B.sell && B.sales.length > 0; // just sold something
        B.buttons = [];
        if (q) {
          M.push([q.n > 1 ? `${q.name}, ${q.n}` : q.name, RED]);
          if (B.sell && v) {
            const w1 = w - left - 12,
              X1 = x + left + 10,
              lot = `Sell ${v.n > 2 ? `all ${v.n}` : v.n > 1 ? 'both' : 'it'}, ${X.cash(v.all)}`,
              one = v.n > 1 ? `Sell one, ${X.cash(v.each)}` : null,
              side = !one || ui.wide(lot) + ui.wide(one) + 34 <= w1;
            if (side) M.push([fresh ? `“${B.says}”` : `${who(B.sell.id)} pays ${X.cash(v.each)}${v.n > 1 ? ' for each' : ' for it'}.`]);
            const Y1 = low + (side ? 33 : 18);
            B.buttons.push(button(g, lot, X1, Y1, 1, b));
            if (one) B.buttons.push(button(g, one, side ? X1 + ui.wide(lot) + 20 : X1, side ? Y1 : Y1 + 21, 0, b));
          } else {
            const to = T.buyer(q.k);
            if (B.sell)
              M.push([
                q.tool !== undefined ? 'You’ll be wanting that.' : to && to !== B.sell.id ? `Not for ${who(B.sell.id)}. ${who(to)} might want it.` : q.s,
                FAINT,
              ]);
            else {
              if (q.tool !== undefined) M.push([q.tool === S.tool ? 'It’s in your hand.' : 'Click to hold it.', FAINT]);
              M.push([q.s]);
              if (to) M.push([`${who(to)} pays ${q.each && q.n > 1 ? X.cash(q.each) + ' each' : X.cash(q.all || q.each)}.`, FAINT]);
            }
          }
        } else if (fresh) M.push([`“${B.says}”`], ['Sold.', FAINT]);
        else if (B.sell && !V.length) M.push([B.sell.done.length ? 'That’s the lot. E when you’re done.' : 'Nothing they’d want.', FAINT]);
        else M.push([B.sell ? 'Point at something to see what it fetches.' : B.sel < 0 ? 'Down, for what’s in your bag.' : 'Nothing in there yet.', FAINT]);
        words(g, M, x + left + 10, low + 5, w - left - 12, b, 6);
        // a button you’ve just pressed stays to be squished, though there’s nothing left for it to sell
        if (B.buttons.length) B.had = B.buttons;
        for (const q of B.had) if (ui.pressed('sell' + q.all) && !B.buttons.some((a) => a.all === q.all)) button(g, q.s, q.x, q.y, q.all, b);
      },
    },
  ];
};
