// Outback: what’s written on the screen in town, in the rooms, on the road and in the shed.
P.parts.game.screenAway = (game) => {
  const {
    arrow,
    count,
    does,
    errand,
    quiet,
    finish,
    first,
    g,
    G,
    H,
    HD,
    heads,
    hud,
    ICON,
    JOB,
    jot,
    name,
    NOTES,
    press1,
    S,
    say,
    sheet,
    slip,
    spoken,
    T,
    talk,
    ui,
    under,
    Z,
  } = game;

  const captionBox = (q) => {
    if (q.id) say({ face: q.id === 'kids' ? 'kit' : q.id, name: name(q.id), s: q.s });
    else ui.slip(g, [{ s: q.s }], game.vw, game.vh, Math.min(270, game.vw - 20), (w, h) => [(game.vw - w) / 2, game.vh * 0.72 - h / 2]);
  };

  // at the dartboard: what just happened, and how to throw
  const darts = () => {
    const q = T.darts,
      s = q.say || (q.thrown ? (q.id ? `${q.left[0]} to go.` : 'Your throw.') : 'Hold still, and your hand steadies.'),
      press = q.over ? 'good game' : q.who ? '' : q.done ? (q.id ? `${q.name}’s go` : 'pull them out') : 'throw';
    slip([{ s }], Math.min(300, game.vw - 20), (w, h) => [(game.vw - w) / 2, game.vh - h - 5]);
    slip([...(press ? [{ t: 'keys', k: ['RMB'], col: 18, s: press }] : []), { t: 'keys', k: ['E'], col: 18, s: 'leave' }], 150, (w) => [game.vw - w - 4, 4]);
  };

  function awayWords(dt) {
    G.pop = Math.max(0, G.pop - dt);
    game.taken = [];
    if (G.card) {
      sheet(G.card);
      return;
    }
    if (T.at === 'dark') return;
    if (T.at === 'sit') {
      if (T.t > 1 && T.t < 6 && !(S.done && S.read === 8 && !S.ended))
        ui.slip(g, [{ s: NOTES.sit }], game.vw, game.vh, 200, (w, h) => [(game.vw - w) / 2, game.vh - h - 8]);
      return;
    }
    if (T.at === 'shed' || H.up) {
      shedWords(dt);
      return;
    }
    if (T.at === 'drive') {
      if (T.road.auto && finish.on) {
        const q = finish.line();
        if (q) captionBox(q);
        return;
      }
      if (T.road.auto) {
        const q = first.caption();
        if (q) captionBox(q);
        return;
      }
      const R = T.road,
        RD = game.roadDraw(),
        far = R.back ? R.toHome() : R.toTown(),
        km = Math.max(1, Math.round((R.KM * far) / R.W)),
        e = R.says ? R.says() : R.back || quiet() ? '' : errand();
      heads([`${R.back ? 'Home' : R.NAME}, ${km} km`, e || ''], 'ute', 1 - far / R.W, 1);
      if (!R.talk) game.taken.push(hud.fuel(g, game.vw, game.vh, S.fuel, Math.abs(R.v)));
      const top = under(),
        v = spoken(),
        a = R.act,
        x = R.x - RD.cx,
        y = R.y - RD.cy;
      if (v) game.taken.push(v);
      if (a) press1(does(a), x, y - 30);
      if (R.lost > 1.2 && R.near) {
        const p = R.main[R.near.l === 0 ? R.near.i : 0];
        let b = p,
          bd = 1e9;
        for (let i = 0; i < R.main.length; i += 8) {
          const q = R.main[i],
            d = Math.hypot(q[0] - R.x, q[1] - R.y);
          if (d < bd) {
            bd = d;
            b = q;
          }
        }
        const an = Math.atan2(b[1] - R.y, b[0] - R.x);
        arrow(
          Math.max(20, Math.min(game.vw - 20, x + Math.cos(an) * game.vw * 0.4)),
          Math.max(top + 14, Math.min(game.vh - 20, y + Math.sin(an) * game.vh * 0.38)),
          an,
        );
      }
      if (!v) jot(dt);
      return;
    }
    if (T.darts) {
      darts();
      return;
    }
    const inside = T.at === 'house',
      L = T.job();
    if (T.tour) {
      if (!T.talk) {
        game.taken.push(hud.job(g, game.vw, L, 'home', T.tour.n / 5, G.pop, game.vw));
      }
    } else
      heads(
        inside && quiet() ? count(S.job) || L : inside ? (S.job.k === 'sleep' || S.eve ? JOB.sleep(S.job) : JOB[S.job.k](S.job)) : L,
        inside ? ICON(S.job) : T.icon ? T.icon() : 'home',
        T.part ? T.part() : null,
      );
    if (T.talk) {
      talk();
      return;
    }
    if (T.keys) {
      for (const l in T.keys.d || {}) T.keys.d[l] -= dt;
      jot(dt);
      return;
    }
    if (T.fill) {
      const f = S.fuel;
      slip(
        [
          { t: 'keys', k: ['LMB'], col: 14, s: T.fill.full ? 'full' : 'hold, to fill her up' },
          { t: 'pic', h: () => 14, f: (g1, x, y, w) => ui.meter(g1, x, y + 4, w - 2, 6, f, f < 0.3 ? '#c9543c' : f < 0.7 ? '#e2a83c' : '#7fb35c') },
        ],
        200,
        (w, h) => [(game.vw - w) / 2, game.vh - h - 34],
      );
      return;
    }
    if (T.race) {
      slip([{ s: T.call() }], Math.min(280, game.vw - 20), (w, h) => [(game.vw - w) / 2, game.vh - h - 8]);
      return;
    }
    if (T.dance) return;
    const me = T.me,
      cx = Z.cx,
      cy = Z.cy,
      a = T.act,
      top = under(),
      field = T.field.near();
    if (field) game.toolbar(dt);
    game.floaty(dt, cx, cy, top);
    if (field && (T.field.dig || T.field.wash.length || (a && a.k === 'stone' && S.seen.wash > 5))) {
      jot(dt);
      return;
    }
    if (a) {
      // (what’s in front of you stays in sight: for the door behind you and the poker machine, the button’s at your feet)
      if (a.k === 'hot' || (a.k === 'out' && T.at === 'room' && !T.room.car)) press1(does(a), me.x - cx, me.y - cy + 30);
      else if (a.y !== undefined && /door|out|exit/.test(a.k)) press1(does(a), me.x - cx, me.y - cy - 34);
      else if (a.k === 'fund') press1(does(a), a.x - cx, a.y - cy);
      else press1(does(a), (a.p ? a.p.x : me.x) - cx, Math.min(a.p ? a.p.y : me.y, me.y) - cy - 36);
    } else if (T.tour && T.t < 60 && !me.step) press1('walk', me.x - cx, me.y - cy - 38, ['W', 'A', 'S', 'D'], 72);
    else if (T.tour) {
      const U = T.tour;
      if (!U.left.length && U.end && !G.wipe) arrow(130 - cx, 128 - cy, Math.PI / 2);
    } else if (field) {
      if ((S.seen.dug || 0) < 3 && P.TOOLS[S.tool][0] === 'shovel') press1('dig', me.x - cx, me.y - cy - 36, ['LMB']);
    } else if (T.at === 'town') {
      const q = T.next();
      if (q) point2(q.x - cx, q.y - cy - 46, q.x - me.x, q.y - me.y, top);
    }
    if (G.pat && inside) {
      const x = Math.round(164 - cx),
        y = Math.round(104 - cy - (1.2 - G.pat) * 14);
      g.fillStyle = '#c9543c';
      g.fillRect(x - 3, y, 3, 3);
      g.fillRect(x + 1, y, 3, 3);
      g.fillRect(x - 3, y + 2, 7, 2);
      g.fillRect(x - 2, y + 4, 5, 1);
      g.fillRect(x - 1, y + 5, 3, 1);
      g.fillRect(x, y + 6, 1, 1);
    }
    jot(dt);
  }

  // an arrow over a thing, or at the edge of the screen on the way to it
  const point2 = (x, y, dx, dy, top) => {
    if (x < 8 || x > game.vw - 8 || y + 40 < top || y > game.vh - 10) {
      arrow(Math.max(20, Math.min(game.vw - 20, x)), Math.max(top + 14, Math.min(game.vh - 20, y + 40)), Math.atan2(dy, dx));
    } else arrow(x, Math.max(top + 8, y), Math.PI / 2);
  };

  function shedWords(dt) {
    if (H.up) {
      const u = H.up;
      if (u.t < 9 && !u.end && !S.seen['c_' + u.C.do]) {
        if (u.t > 8 || u.cut / u.pic.n > 0.4 || u.fill > 0.4) S.seen['c_' + u.C.do] = 1;
        slip([{ s: u.C.hint || 'Rub it till it shines. Move the mouse, or use WASD.' }], Math.min(260, game.vw - 20), (w, h) => [
          (game.vw - w) / 2,
          game.vh - h - 5,
        ]);
      }
      return;
    }
    const J = H.job(),
      h = S.hand;
    heads(J, h.packed && !S.sold ? 'ute' : H.idle ? 'home' : P.ITEM[S.idx()], H.idle ? null : h.packed ? 1 : H.pack ? H.pack.boxes / S.goods : h.done / h.n, 1);
    if (T.talk) {
      talk();
      return;
    }
    const v = spoken();
    if (v) game.taken.push(v);
    const cx = HD.cx,
      cy = HD.cy,
      me = H.me,
      top = under(),
      a = H.act;
    if (H.pack) {
      const q = H.pack;
      if (q.ph === 'pull') press1(P.MACHINE[H.mach()].pull, H.MACH[0] - cx - 40, H.MACH[1] - cy - 78, ['LMB']);
    } else if (a && H.st === 'walk') press1(does(a), (a.k === 'see' ? a.x : me.x) - cx, Math.min(a.k === 'see' ? a.y : me.y, me.y) - cy - 34);
    else {
      const q = H.next();
      if (q) {
        const x = q[0] - cx,
          y = q[1] - cy - 26;
        arrow(x, Math.max(top + 8, y), Math.PI / 2);
      }
    }
    if (!v) jot(dt);
  }

  Object.assign(game, { awayWords });
};
