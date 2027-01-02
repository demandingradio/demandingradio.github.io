// Outback: the loop: a step, a picture, the words over it. Pausing, and stopping when nobody’s looking.
P.parts.game.loop = (game) => {
  const { advance, book, D, dj, fit, g, G, greet, H, HD, list, live, loud, LRD, LW, mus, Q, RD, S, small, snd, stars, T, title, TRAIN, ui, words, Z } = game;

  let last = 0,
    acc = 0,
    paused = false; // (the next picture is asked for before this one's made, and a slip in one is put aside, so nothing can ever stop the game)

  const slips = {};

  function frame(t) {
    requestAnimationFrame(frame);
    if (paused) return;
    try {
      beat(t);
    } catch (e) {
      const s = String((e && e.stack) || e).slice(0, 300);
      if (!slips[s]) {
        slips[s] = 1;
        console.error('slip', e);
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }

  function beat(t) {
    const dt = Math.min(0.1, (t - last) / 1000 || 0);
    last = t;
    acc += dt;
    let n = 0;
    while (acc >= 1 / 60 && n++ < 6) {
      live(1 / 60);
      acc -= 1 / 60;
    }
    if (n > 5) acc = 0;
    if (game.zoomed !== small()) fit();
    if (T.at !== 'drive') RD.idle(G.mode === 'title' || G.night ? 4 : 1.6) || LRD.idle(1.6) || (S.bridge && LW.idle(1.6));
    Z.tick(dt);
    if (T.at === 'longwater') LW.tick(dt);
    g.save();
    if (G.shake > 0 && G.mode === 'play') g.translate(Math.round(Math.sin(G.tt * 90) * G.shake * 8), Math.round(Math.cos(G.tt * 77) * G.shake * 6));
    if (G.mode !== 'play') Z.title(g, game.vw, game.vh, G.mode === 'end');
    else if (T.at === 'dark') {
      stars(G.tt);
    } else if (T.at) {
      Z.frame(g, game.vw, game.vh);
      if (T.at === 'room' && H.up) HD.close(g, game.vw, game.vh);
    } else D.frame(g, game.vw, game.vh, dt);
    g.restore();
    if (!G.jig) {
      words(dt);
      advance();
      if (!G.menu && !book.on && G.gone && G.gone.shop && ui.pressed(G.gone.items[G.gone.i])) list(G.gone);
    }
    game.jigsaw.draw();
    if (G.wipe) {
      const q = G.wipe.t / 0.28,
        v = q < 1 ? q : 2 - q;
      g.fillStyle = '#171426';
      const m = Math.ceil(game.vh / 12);
      for (let i = 0; i < m; i++) g.fillRect(i % 2 ? game.vw - game.vw * v : 0, i * 12, Math.ceil(game.vw * v), 12);
    }
    dj(dt);
    mus.tick(document.hidden ? 0 : 0.35);
    snd.wet(G.night || G.mode !== 'play' ? 0 : S.rain * (/house|room|shed/.test(T.at || '') ? 0.5 : 1));
  }

  // straight into the paddock for the tests (?new), or the title
  if (/[?&]new\b/.test(Q)) {
    G.mode = 'play';
    S.seen.torch = 1;
    greet();
  } else if (game.TRY) {
    // the bridge fund, to try out: late in the year, with money, outside the hall
    G.mode = 'play';
    G.walked = 99;
    Object.assign(S, { days: 26, step: 12, turn: 1, tour: 0, read: 6, money: 25000 });
    Object.assign(S.seen, { torch: 1, town: 1, far: 1, drives: 9 });
    S.start();
    S.clock.h = 9;
    G.shown = S.money;
    game.arrive('town');
    Object.assign(T.me, { x: 748, y: 496, face: 3 });
    G.note = { s: 'This isn’t your farm. It’s one to try the bridge fund with, and nothing in it’s kept. T takes you back to yours.', t: 12 };
  } else title();

  D.look.warm();
  HD.warm();
  {
    const w = document.getElementById('w');
    if (w) w.remove();
  }

  requestAnimationFrame(frame);

  // opened from the train: it says when to stop and start, and how loud
  const pause = (v) => {
      paused = v;
      const a = snd.ctx();
      if (a) v ? a.suspend() : a.resume();
      last = performance.now();
      acc = 0;
    },
    level = (v) => {
      G.lv = v;
      try {
        sessionStorage.setItem(P.STORE.train, v);
      } catch {
        /* no matter */
      }
      loud();
    };

  if (TRAIN) {
    document.body.style.cursor = 'none';
  }

  document.addEventListener('visibilitychange', () => {
    const a = snd.ctx();
    if (a) document.hidden || paused ? a.suspend() : a.resume();
  });

  Object.assign(game, { pause, level });
};
