// Outback: one step of the world anywhere but the station: the town, the rooms, the house, the drive.
P.parts.game.awayStep = (game) => {
  const { down, either, finish, first, G, H, mouse, note, onAway, once, roadDraw, S, snd, T, tooling, Z } = game;

  // everywhere that isn't the paddocks
  function away(dt) {
    let act = game.tap || (either() && game.lef);
    if (game.lef && !act) {
      if (tooling() && !S.tour) T.field.use(P.TOOLS[S.tool][0], mouse.used ? { x: mouse.x + Z.cx, y: mouse.y + Z.cy } : null);
      else G.nudge = 0.45;
    }
    game.tap = game.lef = 0;
    const L1 = game.tl,
      R1 = game.tr;
    game.tl = game.tr = 0;
    if (G.wipe || T.at === 'dark') return;
    if (G.due) {
      act = 0;
      if ((G.due.t -= dt) <= 0) {
        const o = G.due.open;
        G.due = null;
        o();
      }
    }
    S.pass(T.at === 'sit' ? dt * 4 : T.tour || (T.road.auto && T.at === 'drive') ? 0 : dt);
    for (const e of S.ev.splice(0)) skyward(e);
    if (T.at === 'shed') {
      game.barn(dt, act, L1, R1);
      return;
    }
    if (T.at === 'room' && H.up) {
      game.barn(dt, act, L1, R1);
      return;
    }
    if (T.at === 'drive') {
      if (T.road.auto && finish.on) {
        finish.tick(dt, act);
        act = 0;
        if (G.wipe) return;
      } else if (T.road.auto) {
        if (act && T.road.t > 0.6 && !first.last()) first.hurry();
        act = 0;
      } else {
        T.road.hour = S.clock.h;
        if (S.fuel > 0.2) once.fuel = 0;
        else if (S.fuel > 0 && !once.fuel) {
          once.fuel = 1;
          snd.tock();
          note('fuel', 7);
        }
        if (T.road.lost > 2.5 && !G.note) note('road', 3);
        if (T.road.herds.some((h) => h.on && Math.hypot(h.x - T.road.x, h.y - T.road.y) < 260) && !S.tip.horn) {
          S.tip.horn = 1;
          note('horn', 5);
        }
        for (const q of T.road.G1 ? [T.road.G1, T.road.G2] : [])
          if (Math.hypot(q.x - T.road.x, q.y - T.road.y) < 110) {
            // each is said once, ever. After that it’s there if you look at the gate
            const id = T.road.dotOpen() ? 'gate' : 'gateshut';
            if (!S.tip[id]) {
              S.tip[id] = 1;
              note(id === 'gate' ? 'gateopen' : 'gate', 5);
            }
          }
      }
    }
    T.tick(dt, { l: down.l, r: down.r, u: down.u, d: down.d, run: down.run, brake: down.brake, act, held: game.held, mouse: pointed() });
    if (T.at === 'drive') {
      roadDraw().tick(dt);
      game.road();
    }
    game.foot += T.at !== 'drive' && T.me.moving ? dt * 90 : 0;
    if (game.foot > 22) {
      game.foot = 0;
      snd.step(T.at === 'house' || T.at === 'room' ? 0.8 : 1.1);
      if (T.at === 'town') Z.puff(T.me.x, T.me.y);
    }
    for (const e of T.ev.splice(0)) {
      if (onAway[e.k]) onAway[e.k](e);
    }
  }

  // at the dartboard the mouse is your hand
  const pointed = () => {
    if (!T.darts || !mouse.moved) return null;
    mouse.moved = 0;
    const b = T.dartboard(game.vw, game.vh);
    return [(mouse.x - b.x) / b.r, (mouse.y - b.y) / b.r];
  };

  // what the sky does, wherever you are
  const skyward = (e) => {
    if (e.k === 'rain') {
      note('rain', 6);
    } else if (e.k === 'dusk' && !S.tour) {
      if (!once.dusk) {
        once.dusk = 1;
        G.next = { id: 'dusk', t: 7 };
      }
    }
  };

  Object.assign(game, { away, skyward });
};
