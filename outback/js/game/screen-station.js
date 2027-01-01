// Outback: what’s written on the screen on the station, and which of the screen files is wanted (words).
P.parts.game.screenStation = (game) => {
  const {
    arrow,
    awayWords,
    book,
    btn,
    count,
    D,
    does,
    endWords,
    finish,
    g,
    G,
    hand,
    heads,
    hud,
    ICON,
    JOB,
    jot,
    list,
    map,
    nightWords,
    NOTES,
    PART,
    press1,
    quiet,
    rod,
    S,
    sheet,
    slip,
    spoken,
    T,
    talk,
    titleWords,
    ui,
    under,
  } = game;

  const toolbar = (dt) => {
    const b = hud.bar(g, game.vw, game.vh, G.flash);
    game.taken.push({ x: b.x, y: b.y, w: b.w, h: b.h });
    if (G.label && (G.label.t -= dt) > 0) {
      const s = G.label.s,
        x = b.x + 5 + S.tool * b.z + 10 - ui.wide(s) / 2;
      for (const [a, c1, col] of [
        [-1, 0, '#5b2a22'],
        [1, 0, '#5b2a22'],
        [0, -1, '#5b2a22'],
        [0, 1, '#5b2a22'],
        [0, 0, '#fff3d2'],
      ])
        ui.ink(g, s, Math.round(x) + a, b.y - 13 + c1, col, { x: 0, y: 0, w: game.vw, h: game.vh });
    }
  };

  const floaty = (dt, cx, cy, top) => {
    for (const f of G.floats) {
      f.t += dt;
      const y = f.y - cy - f.t * 24 - Math.sin(Math.min(1, f.t * 5) * Math.PI) * 5,
        w = ui.wide(f.s),
        x = f.x - cx - w / 2;
      if (f.t < 0.9 && x > 2 && x < game.vw - w - 3 && y > top && y < game.vh - 14)
        for (const [a, b, col] of [
          [-1, 0, '#5b2a22'],
          [1, 0, '#5b2a22'],
          [0, -1, '#5b2a22'],
          [0, 1, '#5b2a22'],
          [0, 0, '#fff3d2'],
        ])
          ui.ink(g, f.s, Math.round(x) + a, Math.round(y) + b, col, { x: 0, y: 0, w: game.vw, h: game.vh });
    }
    G.floats = G.floats.filter((f) => f.t < 0.9);
  };

  function words(dt) {
    if (G.mode === 'title') {
      titleWords();
      return;
    }
    if (G.mode === 'end') {
      endWords();
      return;
    }
    if (G.night) {
      nightWords();
      return;
    }
    if (map.on || book.on || G.menu) {
      g.fillStyle = 'rgba(30,14,24,.45)';
      g.fillRect(0, 0, game.vw, game.vh);
      if (map.on) map.draw(g, game.vw, game.vh);
      else if (book.on) book.draw(g, game.vw, game.vh);
      else list(G.menu);
      return;
    }
    if (T.at) {
      awayWords(dt);
      return;
    }
    game.taken = [];
    if (G.card && G.card.wait) {
      sheet(G.card);
      return;
    }
    if (T.talk) {
      talk();
      return;
    }
    const j = S.job,
      cx = D.cx,
      cy = D.cy,
      me = S.me,
      L = finish.on ? ['Somebody’s turned up', ''] : S.tour === 1 ? [S.riding ? 'Perseverance' : 'Go inside', ''] : quiet() ? count(j) : JOB[j.k](j);
    G.pop = Math.max(0, G.pop - dt);
    heads(L, finish.on || S.tour === 1 ? 'home' : ICON(j), finish.on || S.tour === 1 ? null : PART(j));
    const top = under();
    floaty(dt, cx, cy, top);
    if (G.card) {
      slip(G.card.b, Math.min(250, game.vw - 20), (w, h) => [(game.vw - w) / 2, game.vh / 2 - 46 - h]);
      return;
    }
    if (S.riding) return;
    if (S.fish) {
      const r = rod();
      const q = S.fish;
      if (q.st && !q.r.old) press1('shoot', q.r.x - cx, q.r.y - cy - 58, ['LMB']);
      if (!S.book.some(Boolean) && !(q.st && q.r.old))
        slip([{ s: q.st ? NOTES.shoot : NOTES.fish }], Math.min(200, game.vw - r.w - 24), (w, h) => [
          r.x > game.vw / 2 ? r.x - w - 8 : r.x + r.w + 6,
          game.vh - h - 10,
        ]);
      return;
    }
    const v = spoken();
    if (v) game.taken.push(v);
    else {
      toolbar(dt);
    }
    const floor = v ? v.y - 4 : game.vh - 38,
      V = S.visit,
      to =
        finish.on || S.tour === 1
          ? { x: 1108, y: 636 }
          : V && V.when !== 'any' && !V.done && !S.tour && (V.when === 'eve' ? S.eve && j.k === 'sleep' : !S.begun && !S.eve)
            ? { x: V.x, y: V.y }
            : j.at || (S.eve && j.k === 'sleep' && !S.tour && S.rest > 2 ? { x: 1108, y: 640 } : null);
    if (to && !S.act && (finish.on || !quiet())) {
      const x = to.x - cx,
        y = to.y - cy,
        m = 20,
        t0 = top + 12;
      if (x < 6 || y < t0 - 14 || x > game.vw - 6 || y > floor) {
        const a = Math.atan2(to.y - me.y, to.x - me.x);
        arrow(Math.max(m, Math.min(game.vw - m, x)), Math.max(t0, Math.min(floor - 14, y)), a);
      } else if (j.k !== 'move' || to !== j.at) arrow(x, y - (j.k === 'chore' && to === j.at ? 34 : 48), Math.PI / 2);
    }
    if (G.walked < 50) press1('walk', me.x - cx, me.y - cy - 36, ['W', 'A', 'S', 'D'], 72);
    else if (!S.act && !S.seen.run && !S.tour && G.walked > 200 && G.walked < 900) press1('hold it to run', me.x - cx, me.y - cy - 36, ['Shift'], 32);
    else if (S.act && !hand.gun) {
      const a = S.act,
        s = does(a),
        o =
          a.k === 'bunch'
            ? [a.x, a.y - [34, 40, 44, 50][a.kind]]
            : a.k === 'haul'
              ? [a.x, a.y - 30]
              : a.k === 'roo'
                ? [a.x, a.y - 58]
                : a.k === 'chore'
                  ? [a.x, Math.min(a.y - 26, me.y - 30)]
                  : a.k === 'visit'
                    ? [a.x, a.y - 44]
                    : /drive|stow/.test(a.k)
                      ? [985, Math.min(478 - (S.aboard > 2 ? 20 : 0), me.y - 36)]
                      : [me.x, me.y - 36];
      press1(s, o[0] - cx, o[1] - cy, btn(a));
    }
    if (!v) jot(dt);
  }

  Object.assign(game, { toolbar, floaty, words });
};
