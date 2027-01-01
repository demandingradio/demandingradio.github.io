// Outback: top left, what you’re meant to be doing; along the bottom, the tool bar; and in the ute, the tank.
P.parts.hud.hudJobTools = (topbar) => {
  const { A, box, clamp, H, S, tiny, ui } = topbar;

  // in the ute: how much is in the tank, and how fast you're going
  H.fuel = (g, vw, vh, f, v) => {
    const w = 92,
      h = 34,
      x = 6,
      y = vh - h - 7,
      b = { x, y, w, h };
    box(g, x + 2, y + 3, w, h, 'rgba(40,14,16,.32)');
    ui.frame(g, x, y, w, h, 3);
    ui.inlay(g, x + 4, y + 4, w - 8, h - 8);
    if (ui.watch) ui.log.push({ page: 1, ...b });
    const n = Math.round((v / 218) * 110),
      s = String(n);
    ui.ink(g, s, x + 26 - ui.wide(s), y + 7, ui.INK, b);
    ui.ink(g, 'km/h', x + 30, y + 7, ui.FAINT, b);
    ui.ink(g, 'Fuel', x + 8, y + 19, f < 0.15 ? ui.RED : ui.INK, b);
    ui.meter(g, x + 36, y + 22, 46, 4, clamp(f, 0, 1), f < 0.15 ? '#c9543c' : f < 0.4 ? '#e2a83c' : '#7fb35c');
    return b;
  };

  // ---------- top left: what you're meant to be doing ----------
  H.job = (g, vw, L, icon, p, pop, room) => {
    const mw = Math.min(188, room - 10),
      tx = 24,
      R1 = ui.wrap(L[0], mw - tx - 9),
      R2 = L[1] ? ui.wrap(L[1], mw - tx - 9) : [],
      bar = p !== undefined && p !== null,
      w = Math.max(60, Math.min(mw, Math.max(...[...R1, ...R2].map(ui.wide)) + tx + 10)),
      h = Math.max(24, (R1.length + R2.length) * 12 + 10 + (bar ? 8 : 0)),
      x = 5,
      y = 5 + (pop ? Math.round(Math.sin(pop * 20) * 1.5) : 0),
      b = { x, y, w, h };
    box(g, x + 2, y + 3, w, h, 'rgba(40,14,16,.32)');
    ui.frame(g, x, y, w, h, 3);
    ui.inlay(g, x + 4, y + 4, w - 8, h - 8);
    if (ui.watch) ui.log.push({ page: 1, ...b });
    const im = A.icon[icon] || A.icon.hand;
    box(g, x + 4, y + 4, 18, h - 8, '#e6c48c');
    g.drawImage(im, x + 5, y + 4 + ((h - 24) >> 1));
    let q = y + 6;
    for (const l of R1) {
      ui.ink(g, l, x + tx, q, ui.INK, b);
      q += 12;
    }
    for (const l of R2) {
      ui.ink(g, l, x + tx, q, ui.RED, b);
      q += 12;
    }
    if (bar) ui.meter(g, x + tx + 2, q + 1, w - tx - 13, 3, clamp(p, 0, 1), p >= 1 ? '#7fb35c' : '#e2a83c');
    return b;
  };

  // ---------- along the bottom ----------
  H.slots = () => [
    ...P.TOOLS.map((t, i) => ({ k: t[0], tool: i, name: t[1], s: t[2] })),
    ...Object.keys(P.FINDS)
      .filter((k) => k !== 'bone')
      .map((k) => ({ k, n: S.bag[k] || 0, name: P.FINDS[k][0], s: P.FINDS[k][1] })),
  ];

  H.at = null;

  H.bar = (g, vw, vh, flash) => {
    const L = H.slots(),
      z = 21,
      w = L.length * z + 11,
      h = 30,
      x = Math.round((vw - w) / 2),
      y = vh - h - 4;
    H.at = { x, y, w, h, z, n: L.length };
    box(g, x + 2, y + 3, w, h, 'rgba(40,14,16,.32)');
    ui.frame(g, x, y, w, h, 3);
    if (ui.watch) ui.log.push({ page: 1, x, y, w, h });
    L.forEach((q, i) => {
      const X = x + 5 + i * z + (q.tool === undefined ? 1 : 0),
        Y = y + 5,
        on = q.tool !== undefined && q.tool === S.tool;
      box(g, X, Y, 20, 20, '#8a5230');
      box(g, X + 1, Y + 1, 19, 19, q.tool === undefined ? '#e0bd84' : '#f4d9a4');
      box(g, X + 1, Y + 1, 19, 1, '#fff0cc');
      const none = q.tool === undefined && !q.n;
      g.globalAlpha = none ? 0.22 : 1;
      g.drawImage(A.icon[q.k], X + 2, Y + 2 - (on && flash > 0 ? Math.round(Math.sin(flash * 9) * 3) : 0));
      g.globalAlpha = 1;
      if (q.tool !== undefined) tiny(g, i + 1, X + 2, Y + 2, '#a8744a');
      else if (q.n) tiny(g, q.n, X + 18 - String(q.n).length * 4, Y + 14, '#fff6e0', '#4a2a22');
      if (on) {
        for (const [a, b, c, d] of [
          [-1, -1, 22, 2],
          [-1, 19, 22, 2],
          [-1, -1, 2, 22],
          [19, -1, 2, 22],
        ])
          box(g, X + a, Y + b, c, d, '#c43a20');
        box(g, X - 1, Y - 1, 22, 1, '#ff8a5c');
      }
    });
    return H.at;
  };

  H.pick = (mx, my) => {
    const b = H.at;
    if (!b || my < b.y || my > b.y + b.h) return -1;
    const i = Math.floor((mx - b.x - 5) / b.z);
    return i >= 0 && i < b.n ? i : -1;
  };
};
