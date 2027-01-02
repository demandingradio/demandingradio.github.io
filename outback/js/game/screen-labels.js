// Outback: the pieces the screens are written with: the arrow, a card, a menu, somebody talking, the button by your head, slips and notes that never sit on each other.
P.parts.game.screenLabels = (game) => {
  const { A, adv, cash, D, g, G, hud, mouse, name, on, S, small, T, ui } = game;

  // ---------- what's written on the screen ----------
  function arrow(x, y, a) {
    const u = Math.cos(a),
      v = Math.sin(a),
      b = Math.round(Math.sin(performance.now() / 160) * 2);
    x += u * b;
    y += v * b;
    for (const [r, col] of [
      [10, '#5b2a22'],
      [8, '#fff3d2'],
    ]) {
      g.fillStyle = col;
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i++) {
          const p = i * u + j * v,
            q = Math.abs(-i * v + j * u);
          if (p < r * 0.85 && p > -r * 0.55 && q < (r * 0.85 - p) * 0.62) g.fillRect(Math.round(x + i), Math.round(y + j), 1, 1);
        }
    }
  }

  // the fishing: keep the light (the bright band) over the roo while the tag fills up
  function rod() {
    const f = S.fish,
      top = under(),
      H1 = Math.min(120, game.vh - top - 44),
      w = 40,
      sx = f.r.x - D.cx,
      side = f.r.x < S.me.x ? -1 : 1, // on the far side of the roo, so you can see yourself
      [x, y] = off(sx + side * 64 - w / 2, f.r.y - D.cy - H1 / 2 - 10, w, H1 + 14);
    ui.wood(g, x, y, w, H1 + 14);
    g.fillStyle = '#2a2348';
    g.fillRect(x + 7, y + 7, 18, H1);
    g.fillStyle = f.in ? '#ffe9a0' : '#c9a86a';
    const bh = Math.round(f.size * H1),
      by = Math.round(y + 7 + (1 - f.b - f.size) * H1);
    g.fillRect(x + 7, by, 18, bh);
    g.fillStyle = f.in ? '#fff8dc' : '#dcc088';
    g.fillRect(x + 9, by + 2, 14, Math.max(1, bh - 4));
    const im = A.roo[f.r.t].look[0];
    g.drawImage(im, 21, 4, 17, 15, x + 7, Math.round(y + 7 + (1 - f.y) * (H1 - 15)), 17, 15);
    g.fillStyle = '#7a5238';
    g.fillRect(x + 28, y + 7, 6, H1);
    const p = Math.round(f.p * H1);
    g.fillStyle = f.p > 0.66 ? '#7fb35c' : f.p > 0.33 ? '#e2a83c' : '#c9543c';
    g.fillRect(x + 28, y + 7 + H1 - p, 6, p);
    const r = { x, y, w: w + 3, h: H1 + 17 };
    game.taken.push(r);
    return r;
  }

  // a card you read: as many pages as it needs, and Space turns them
  function sheet(q) {
    const L = ui.lay(q.b, game.vw, game.vh - 16, Math.min(292, game.vw - 14), 11, 8, 13);
    q.of = L.length;
    const i = Math.min(q.page || 0, L.length - 1),
      p = L[i];
    return ui.paper(g, p, Math.round((game.vw - p.w) / 2), Math.round((game.vh - p.h) / 2), 'slip');
  }

  // a list to pick from
  function list(M, y0) {
    const at1 = [],
      rows = M.items.map((q, i) => ({
        t: 'pic',
        after: 1,
        h: () => 16,
        f: (g1, x, y, w, box) => {
          const s = typeof q.s === 'function' ? q.s() : q.s,
            on1 = i === M.i,
            { dx, dy } = ui.give(q);
          at1[i] = { x: x - 4, y: y - 2, w: w + 8, h: 17 };
          x += dx;
          if (on1) {
            g1.fillStyle = '#c9783f';
            g1.fillRect(x - 5, y - 3 + dy, w + 10, 17 - dy);
            g1.fillStyle = M.shop && on(at1[i]) ? '#fff0c8' : '#ffe2a0';
            g1.fillRect(x - 4, y - 2 + dy, w + 8, 15 - dy);
            g1.fillStyle = '#b4452f';
            const b = Math.round(Math.sin(performance.now() / 130));
            for (let j = 0; j < 4; j++) g1.fillRect(x + j + b, y + 2 + j, 1, 7 - j * 2);
          }
          ui.ink(g1, s, x + 9, y + 1 + (dy >> 1), on1 ? '#b4452f' : ui.INK, box);
          if (on1 && q.lr) for (const d of [0, 1]) for (let j = 0; j < 4; j++) g1.fillRect(d ? x + w - 1 - j : x + w - 14 + j, y + 5 - j, 1, j * 2 + 1);
        },
      })),
      wide = Math.max(...M.items.map((q) => ui.wide(typeof q.s === 'function' ? q.s() : q.s) + (q.lr ? 34 : 12)), ...(M.b.length ? [120] : [80])) + 24;
    const p = ui.lay([...M.b, ...rows], game.vw, game.vh, Math.min(game.vw - 14, Math.max(wide, M.b.length > 1 ? 220 : 0)), 13, 10)[0];
    M.rows = at1;
    return ui.paper(g, p, Math.round((game.vw - p.w) / 2), Math.round(y0 === undefined ? (game.vh - p.h) / 2 : Math.min(game.vh - p.h - 8, y0)), 'card');
  }

  // somebody talking: their face, their name, and what they've got to say
  function say(l) {
    const v = l.face,
      im = A.faceOf(v),
      W2 = Math.min(300, game.vw - 80),
      p = ui.lay([{ s: l.name, c: ui.RED }, { s: l.s }], game.vw, game.vh, W2, 11, 9)[0];
    p.w = Math.max(p.w, Math.min(W2, 220));
    p.h = Math.max(p.h, 56);
    const all = p.w + 58,
      x = Math.round((game.vw - all) / 2) + 58,
      y = game.vh - p.h - 9 - (adv() ? 30 : 0),
      fy = y + p.h - 58;
    const box = { page: 1, x: x - 58, y: fy, w: 56, h: 58 };
    if (ui.watch) ui.log.push(box);
    g.fillStyle = 'rgba(40,14,16,.32)';
    g.fillRect(x - 56, fy + 3, 56, 58);
    ui.frame(g, x - 58, fy, 56, 58, 3);
    ui.inlay(g, x - 54, fy + 4, 48, 50);
    g.drawImage(im, x - 52, fy + 7);
    ui.studs(g, x - 58, fy, 56, 58);
    ui.paper(g, p, x, y, 'card');
    return { x: x - 58, y: Math.min(y, fy), w: all + 2, h: Math.max(p.h, 58) + 3 };
  }

  const more = (r) => {
    if (Math.sin(performance.now() / 160) > -0.4) {
      g.fillStyle = '#b4452f';
      for (let i = 0; i < 3; i++) g.fillRect(r.x + r.w - 16 + i, r.y + r.h - 16 + i, 5 - i * 2, 1);
    }
  };

  const talk = () => {
      const q = T.talk,
        r = say(q.L[Math.min(q.i, q.L.length - 1)]);
      if (q.t > 0.3) more(r);
      return r;
    },
    spoken = () => {
      const v = T.road.talk && T.at === 'drive' ? T.road.talk.L[Math.min(T.road.talk.i, T.road.talk.L.length - 1)] : G.voice;
      if (!v) return null;
      const id = v.id || (T.road.talk && T.road.talk.id);
      return say({ face: id, name: /kit|posy/.test(id) ? id[0].toUpperCase() + id.slice(1) : name(id), s: v.s });
    };

  // the button to press, over whatever it's for
  const press1 = (s, x, y, keys = ['RMB'], col = 14) =>
    slip([{ t: 'keys', k: keys, col, s }], 240, (w, h) => [x - w / 2 + (G.nudge > 0 ? Math.sin(G.nudge * 50) * 3 : 0), y - h]);

  // bottom right: the button for moving on
  const advance = () => {
    const q = adv();
    G.advBox = null;
    if (!q) return;
    const w = ui.wide(q.s) + 28,
      h = 24;
    G.advBox = { x: game.vw - w - 8, y: game.vh - h - 9, w, h };
    ui.push(g, q.s, G.advBox.x, G.advBox.y, w, h, on(G.advBox));
  };

  // boxes on the screen never lie on top of each other: each one is told what's there already, and moves off it
  game.taken = [];

  const off = (x, y, w, h) => {
      x = Math.max(4, Math.min(game.vw - w - 7, x));
      y = Math.max(4, Math.min(game.vh - h - 7, y));
      for (let n = 0; n < 5; n++) {
        const b = game.taken.find((q) => game.cross({ x, y, w, h }, q));
        if (!b) break;
        if (b.y + b.h / 2 > game.vh * 0.55) y = b.y - h - 5;
        else y = b.y + b.h + 5;
      }
      return [Math.round(x), Math.round(y)];
    },
    slip = (b, maxW, f) => {
      const r = ui.slip(g, b, game.vw, game.vh, maxW, (w, h) => off(...f(w, h), w, h));
      game.taken.push(r);
      return r;
    };

  const jot = (dt) => {
    if (!G.note) return;
    G.note.t -= dt;
    if (G.note.t <= 0) {
      G.note = null;
      return;
    }
    slip([{ s: G.note.s }], Math.min(280, game.vw - 20), (w, h) => [(game.vw - w) / 2, game.vh - h - 8]);
  };

  // the top of the screen: the clock on the right, the job on the left
  const heads = (L, icon, p, bare) => {
      game.taken = [];
      const q = hud.clock(g, game.vw, { cash: cash(G.shown), purse: G, small: small(), shop: T.at === 'room' && !T.room.car });
      game.taken.push(q);
      if (!bare) game.taken.push(hud.buttons(g, game.vw, mouse, small()));
      if (L) game.taken.push(hud.job(g, game.vw, L, icon, p, G.pop, q.x));
    },
    under = () => Math.max(...game.taken.filter((b) => b.y < game.vh * 0.4).map((b) => b.y + b.h), 0) + 5;

  Object.assign(game, { arrow, rod, sheet, list, say, talk, spoken, press1, advance, slip, jot, heads, under });
};
