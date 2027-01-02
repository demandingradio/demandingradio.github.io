// Outback: one step of the whole game, a sixtieth of a second (live), and the sounds of the paddocks.
P.parts.game.step = (game) => {
  const { away, book, D, down, finish, first, fits, G, give, goTo, H, hand, hush, map, mouse, near, note, onStation, pan, S, sky, slumber, snd, T, tell } =
    game;

  function live(dt) {
    if (G.freeze > 0) {
      G.freeze -= dt;
      return;
    }
    G.shake = Math.max(0, G.shake - dt);
    G.flash = Math.max(0, G.flash - dt);
    G.tt += dt;
    if (G.menu) G.menu.t += dt;
    if (G.wipe) {
      const q = G.wipe;
      q.t += dt;
      if (q.t > 0.28 && !q.done) {
        q.done = 1;
        q.f();
      }
      if (q.t > 0.56) G.wipe = null;
    }
    if (T.at !== 'shed' || !H.up || G.menu) snd.buzz(0);
    G.nudge = Math.max(0, (G.nudge || 0) - dt);
    if (G.mode === 'end') {
      snd.engine(-1);
      if ((game.tap || game.lef) && G.tt > 2.2 && !G.wipe)
        goTo(() => {
          G.mode = 'play';
          D.cam.set = false;
        });
      game.tap = game.lef = 0;
      return;
    }
    if (G.jig) {
      game.jigsaw.tick(dt);
      return;
    }
    if (G.mode === 'title' || G.menu || book.on || map.on) {
      game.tap = game.lef = game.tl = game.tr = 0;
      snd.engine(-1);
      if (G.mode === 'play') sky.tick(dt);
      if (book.on) game.bagTick(dt);
      return;
    }
    sky.tick(dt);
    for (const e of sky.ev.splice(0))
      if (e.k === 'thunder') {
        snd.thunder(e.far * (T.at === 'house' || T.at === 'room' ? 1.4 : 1));
        if (e.far < 0.35) G.shake = 0.3;
      }
    snd.engine(T.at === 'drive' && !G.card && !G.night ? Math.abs(T.road.v) / 218 : -1, /road|tar/.test(T.road.surf) ? 0 : 1);
    if (G.night) {
      const a = game.tap;
      game.tap = game.lef = 0;
      if (T.bed) T.tick(dt, {});
      slumber(dt, a);
      return;
    }
    if (G.card) {
      G.card.t += dt;
      game.tap = game.lef = 0;
      if (!G.card.wait) {
        if (G.card.t > 3.2) G.card = null;
      } else return;
    }
    if (G.voice && (G.voice.t += dt) > G.voice.d) G.voice = null;
    H.voiced = G.voice ? 1 : 0;
    if (G.pat) G.pat = Math.max(0, G.pat - dt);
    {
      const was = G.shown;
      G.shown += (S.money - G.shown) * Math.min(1, dt * 5);
      if (Math.abs(S.money - G.shown) < 1) G.shown = S.money;
      if (S.money > was + 1) {
        G.cash = 0.4;
        G.ct = (G.ct || 0) - dt;
        if (G.ct < 0) {
          G.ct = 0.07;
          snd.tick((2 + Math.random() * 3) | 0);
        }
      }
      G.cash = Math.max(0, G.cash - dt);
    }
    if (T.at) {
      away(dt);
      return;
    }
    if (G.wipe) {
      game.tap = game.lef = 0;
      return;
    }
    first.drive(dt);
    if (T.talk) {
      const a = game.tap || game.lef;
      game.tap = game.lef = 0;
      T.talkTick(dt, a);
      for (const e of T.ev.splice(0)) if (e.k === 'say') snd.blip(P.FOLK.findIndex((p) => p.id === e.id || (/kit|posy/.test(e.id) && p.id === 'kids')));
      S.me.moved = 0;
      if (S.tour) first.tick(dt);
      return;
    }
    if (S.tour) first.tick(dt);
    if (game.tap && finish.door()) {
      game.tap = 0;
      snd.cup();
      snd.door();
      finish.finish();
      return;
    }
    game.since += dt;
    const a0 = S.act,
      mine = game.lef && (fits(a0) || (a0 && a0.k === 'climb')), // (either button gets you over a fence)
      act = game.tap || mine || (game.held && game.since > 0.38 && a0 && ((a0.k === 'bunch' && !a0.kind) || a0.k === 'chop'));
    if (act) game.since = game.tap || game.lef ? 0 : 0.1;
    const t0 = game.tap || game.lef;
    if (game.lef && !mine && !S.fish && !S.riding) {
      if (S.carry) G.nudge = 0.45;
      else if (hand.name() === 'whistle' && S.order.length && !S.tour && S.clock.t - game.upT > 1.5) {
        // nobody left near you to call, and some at your heels: they stop where they are
        const n = S.loose();
        hand.use(null);
        S.tip.loose = 1;
        G.floats.push({ x: S.me.x, y: S.me.y - 30, s: `${n} let go`, t: 0 });
      } else {
        const f = hand.use(mouse.used ? { x: mouse.x + D.cx, y: mouse.y + D.cy } : null);
        if (f) give(f, S.me.x, S.me.y);
      }
    }
    game.tap = game.lef = game.tl = game.tr = 0;
    S.tick(dt, S.riding ? {} : { l: down.l, r: down.r, u: down.u, d: down.d, run: down.run, act: act && !S.fish, hold: game.held || t0 });
    hand.tick(dt);
    if (finish.on === 3) S.act = finish.door() ? { k: 'kettle', x: S.me.x, y: S.me.y } : null;
    D.tick(dt, snd, game.vw);
    G.walked += S.me.moved;
    game.barkT -= dt;
    if (S.order.length && !S.tour && !S.tip.loose && S.clock.t - game.upT > 4 && !G.note) {
      S.tip.loose = 1;
      note('loose', 8);
    }
    for (const e of S.ev.splice(0)) {
      if (e.k === 'up') game.upT = S.clock.t;
      if (/make|sell|roo|shot/.test(e.k)) hush(1);
      if (onStation[e.k]) onStation[e.k](e);
    }
    if (S.eve && S.rest > 1.6 && !S.tour && !game.quiet()) {
      if (S.visit && S.visit.when === 'eve' && !S.visit.done) tell('visitor', 8);
      else if (S.job.k === 'sleep' && S.load.length && S.days < 5) tell('later', 8);
      else if (!S.tags && S.seen.torch) tell('roos', 9);
    }
    if (S.clock.h > 23.2 && !G.lateDay) {
      G.lateDay = S.days;
      note('late', 7);
    }
    if (G.lateDay && G.lateDay !== S.days) G.lateDay = 0;
    if (G.next && !G.note && !G.card && !G.voice) {
      note(G.next.id, G.next.t);
      G.next = null;
    }
    ambience(dt);
    game.foot += S.me.moved;
    if (game.foot > 22) {
      game.foot = 0;
      snd.step(1.1);
      if (Math.random() < 0.7 || S.me.run) D.puff(S.me.x, S.me.y, 0, S.me.run ? 1 : 0);
      if (S.me.run) S.seen.run = 1;
    }
  }

  // the sounds of the paddocks: hooves, somebody calling, the mill, the chooks, crickets
  function ambience(dt) {
    let mv = 0;
    for (const i of S.active) {
      const v = Math.hypot(S.vx[i], S.vy[i]);
      if (v > 14) mv += (v - 14) * near(S.x[i], S.y[i]) * [1, 5, 4, 7][S.kind[i]];
    }
    snd.air(dt, Math.min(1, mv / 12000), D.gust);
    game.baaT -= dt;
    if (game.baaT < 0) {
      const L2 = Math.random() < 0.65 ? S.active : S.all,
        i = L2[(Math.random() * L2.length) | 0],
        K = S.kind[i],
        v = near(S.x[i], S.y[i]);
      game.baaT = (S.order.length ? 0.25 + Math.random() * 0.8 : 1.6 + Math.random() * 4) * (K ? 1.6 : 1);
      if (v > 0.08) {
        if (K === 0) snd.baa(pan(S.x[i]), v * v * 0.3, i % 7 === 0 || (S.yd() > 13 && S.yd() < 21 && i % 2) ? 1.6 : i % 5 === 0 ? 0.8 : 1);
        else [0, snd.moo, snd.boom, snd.groan][K](pan(S.x[i]), v * v * 0.5);
      }
    }
    game.millT -= dt;
    if (game.millT < 0) {
      game.millT = 2.2 + Math.random() * 2 - D.gust;
      const v = S.chore && S.chore.k === 'mill' && !S.chore.spots[0].done ? 0 : near(700, 200);
      if (v > 0.1) snd.mill(pan(700), v);
    }
    game.chT -= dt;
    if (game.chT < 0) {
      game.chT = 5 + Math.random() * 9;
      const v = near(1190, 660);
      if (v > 0.55 && S.clock.h < 18.5) snd.chook(pan(1190), (v - 0.5) * 1.6);
    }
    if (S.clock.h > 17.6 && !S.rain) {
      game.crT -= dt;
      if (game.crT < 0) {
        game.crT = 0.3 + Math.random() * 0.6;
        snd.cricket(Math.min(1, S.clock.h - 17.6));
      }
    }
  }

  Object.assign(game, { live });
};
