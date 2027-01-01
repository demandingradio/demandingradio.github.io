// Outback: the night: the stars, and what the day came to.
P.parts.game.screenNight = (game) => {
  const { A, cash, g, G, nightCard, S, T, ui } = game;

  // the night: what the day came to, then the date
  const stars = (q) => {
    g.fillStyle = '#171426';
    g.fillRect(0, 0, game.vw, game.vh);
    for (let i = 0; i < 170; i++) {
      const h1 = Math.sin(i * 12.9898 + 4.1) * 43758.5453,
        h2 = Math.sin(i * 78.233 + 1.7) * 24634.6345,
        x = Math.floor((h1 - Math.floor(h1)) * game.vw),
        y = Math.floor((h2 - Math.floor(h2)) * game.vh),
        t = Math.sin(q * 2 + i);
      g.fillStyle = i % 9 ? '#8d8bb0' : '#fff1d6';
      if (t > -0.6) g.fillRect(x, y, i % 23 ? 1 : 2, i % 23 ? 1 : 2);
    }
  };

  function nightWords() {
    const N = G.night,
      t = N.t;
    if (N.ph === 'dim') {
      const from = T.at === 'house' && !N.quick ? 1 : 0;
      g.globalAlpha = Math.max(0, Math.min(1, (t - from) / 0.8));
      g.fillStyle = '#171426';
      g.fillRect(0, 0, game.vw, game.vh);
      g.globalAlpha = 1;
      return;
    }
    if (N.ph === 'wake') {
      const q = Math.max(0, 1 - t / 1.1),
        e = Math.ceil((game.vh / 2) * q * q);
      g.fillStyle = '#171426';
      g.fillRect(0, 0, game.vw, e);
      g.fillRect(0, game.vh - e, game.vw, e + 1);
      return;
    }
    stars(G.tt);
    if (N.ph === 'sum' || N.ph === 'turn') {
      const w = Math.min(270, game.vw - 14),
        rh = 21,
        n = N.rows.length,
        h = 66 + n * rh,
        x = Math.round((game.vw - w) / 2),
        y = Math.round((game.vh - h) / 2),
        box = { x, y, w, h };
      ui.wood(g, x, y, w, h);
      ui.inlay(g, x + 5, y + 5, w - 10, h - 10);
      const T1 = N.date;
      ui.ink(g, T1, Math.round(game.vw / 2 - ui.wide(T1) / 2), y + 12, ui.RED, box);
      g.fillStyle = '#d9b592';
      g.fillRect(x + 14, y + 25, w - 28, 1);
      N.rows.forEach((r, i) => {
        if (i >= N.n) return;
        const Y = y + 31 + i * rh;
        g.fillStyle = '#ecd3a0';
        g.fillRect(x + 12, Y, 18, 18);
        if (A.icon[r.icon]) g.drawImage(A.icon[r.icon], x + 13, Y + 1);
        ui.ink(g, r.s, x + 36, Y + 5, ui.INK, box);
        if (r.v !== null) {
          const s = (r.v < 0 ? '-' : '') + cash(Math.abs(r.v));
          ui.ink(g, s, x + w - 16 - ui.wide(s), Y + 5, r.v < 0 ? ui.FAINT : ui.INK, box);
        }
      });
      if (N.n > n) {
        const Y = y + 34 + n * rh,
          s = cash(S.money);
        g.fillStyle = '#d9b592';
        g.fillRect(x + 14, Y - 2, w - 28, 1);
        ui.ink(g, 'In the tin', x + 36, Y + 6, ui.RED, box);
        ui.ink(g, s, x + w - 16 - ui.wide(s), Y + 6, ui.RED, box);
        if (t > 1 && Math.sin(G.tt * 5) > -0.3) {
          const k1 = 'Click';
          ui.ink(g, k1, Math.round(game.vw / 2 - ui.wide(k1) / 2), y + h - 15, ui.FAINT, box);
        }
      }
      return;
    }
    if (N.ph === 'card') {
      g.globalAlpha = Math.min(1, t * 3);
      const L = nightCard(),
        p = ui.lay(
          L.map((q, i) => (i ? q : { ...q, mid: 1 })),
          game.vw,
          game.vh - 16,
          Math.min(290, game.vw - 20),
          14,
          12,
          13,
        )[0];
      ui.paper(g, p, Math.round((game.vw - p.w) / 2), Math.round((game.vh - p.h) / 2), 'card');
      g.globalAlpha = 1;
    }
  }

  const cross = (a, b) => a && b && a.x < b.x + b.w + 3 && b.x < a.x + a.w + 3 && a.y < b.y + b.h + 3 && b.y < a.y + a.h + 3;

  Object.assign(game, { stars, nightWords, cross });
};
