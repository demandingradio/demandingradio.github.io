// Outback: one step of the world in the shed, and what comes of what happens there (H.ev).
P.parts.game.shedStep = (game) => {
  const { down, first, G, goTo, H, HD, isWool, leave, mouse, S, snd, voice } = game;

  // in the shed
  function barn(dt, act, L1, R1) {
    const was = H.up;
    H.tick(dt, { l: down.l, r: down.r, u: down.u, d: down.d, run: down.run, act, tl: L1, tr: R1 });
    HD.tick(dt);
    const u = H.up,
      pan = 0;
    if (S.tour) first.shed(dt);
    const w = H.work;
    G.buzz = w && w.C.tool === 'shear' ? 1 : 0;
    snd.buzz(G.buzz, w ? 0.9 : 0);
    if (w && w.C.tool !== 'shear') {
      G.br = (G.br || 0) - dt;
      if (G.br < 0) {
        G.br = w.C.do === 'milk' ? 0.2 : 0.15;
        if (w.C.do === 'milk') {
          G.sq = -(G.sq || 1);
          snd.squirt(G.sq);
        } else snd[w.C.tool === 'hand' ? 'straw' : 'brush'](0.9);
      }
    }
    if (u && !u.end && u.C.tool !== 'shear' && !u.milk && u.on > 0.3 && u.moving) {
      G.br = (G.br || 0) - dt;
      if (G.br < 0) {
        G.br = 0.13;
        snd[u.C.tool === 'hand' ? 'straw' : 'brush'](0.9);
      }
    }
    if (was && !u) H.mouse = null;
    if (H.me.moving && H.st === 'walk') {
      game.foot += dt * 90;
      if (game.foot > 21) {
        game.foot = 0;
        snd.board();
      }
    }
    const cry = (n, v = 0.4) => {
      if (n === 0) snd.baa(pan, v, 0.9 + Math.random() * 0.4);
      else [0, snd.moo, snd.boom, snd.groan][n](pan, v);
    };
    for (const e of H.ev.splice(0)) {
      if (e.k === 'lift') {
        snd.open();
        if (H.up && mouse.moved) H.mouse = null;
      } else if (e.k === 'fidget') {
        snd.grunt();
        if (e.kind >= 0 && Math.random() < 0.5) cry(e.kind, 0.3);
      } else if (e.k === 'squirt') snd.squirt(e.s);
      else if (e.k === 'off') {
        snd.whoomph(e.star);
        G.freeze = 0.07;
        G.shake = 0.22;
      } else if (e.k === 'shorn') {
        snd.whoomph(2);
        snd.rise(e.n - 1);
        G.pop = 0.5;
        G.shake = 0.1;
        G.note = { s: H.nameOf(e.i).join(' '), t: 2.6 };
      } else if (e.k === 'gone') {
        snd.trot(0.2);
        if (e.kind === 0 && Math.random() < 0.4) cry(0, 0.25);
      } else if (e.k === 'catch') {
        cry(e.kind, 0.4);
      } else if (e.k === 'throw') snd.toss();
      else if (e.k === 'land') {
        snd.plop();
        G.shake = 0.08;
      } else if (e.k === 'feed') {
        snd.tick(e.n - 1);
      } else if (e.k === 'pull') {
        ({ press: () => snd.lever(e.n, e.of), loom: () => snd.shuttle(e.n), churn: snd.slosh, kettle: snd.slosh, bench: snd.hammer })[e.m]();
        snd.rise(e.n + 1, 0.6);
        G.shake = 0.1;
      } else if (e.k === 'bale') {
        snd.bale();
        G.shake = 0.3;
        G.pop = 0.5;
      } else if (e.k === 'packed') {
        G.note = {
          s: isWool() ? `${S.goods} bales, by the door outside. Carry them to the ute.` : 'One crate, by the door outside. Carry it to the ute.',
          t: 7,
        };
      } else if (e.k === 'matecatch') snd.trot(0.3);
      else if (e.k === 'mated') {
        snd.toss();
        snd.rise(e.n - 1, 0.7);
        G.pop = 0.4;
        if (e.id === 'vern' && !S.tour) voice('vern', 'Another one for the pile.');
      } else if (e.k === 'out') {
        snd.door();
        goTo(leave);
      } else if (e.k === 'nothing') snd.swap();
    }
  }

  Object.assign(game, { barn });
};
