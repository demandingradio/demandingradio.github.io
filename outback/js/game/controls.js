// Outback: what’s held down, what a press or a click means, and opening and shutting the diary and the map. keys.js and mouse.js call these.
P.parts.game.controls = (game) => {
  const { A, cash, D, errand, G, goTo, H, hand, JOB, letterOf, map, R, S, snd, T, TRAIN, ui } = game;

  const book = P.makeBook(S, T, R, A, ui, {
    train: TRAIN,
    cash,
    letter: letterOf,
    mouse: () => [game.mouse.x, game.mouse.y],
    job: () =>
      T.at
        ? T.at === 'drive'
          ? [T.road.back ? 'Drive home' : `Drive into ${T.road.NAME}`, errand()]
          : T.at === 'shed'
            ? H.job()
            : T.job()
        : JOB[S.job.k](S.job),
  });

  T.diaryKey = 'Press E.';
  T.quiet = game.quiet;

  // ---------- keys, and the mouse ----------
  // walk: WASD or the arrows, and Shift to run. Left click (or C) uses what you're holding. Right click (or X, or Enter) is for whatever's in front of you: doors, people, animals. Pockets and diary: E. Map: M. What to hold: 1 to 6, Tab, or the wheel
  const down = {},
    MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' },
    ACT = /^(Enter|NumpadEnter|KeyX)$/,
    USE = /^KeyC$/,
    RUN = /^Shift/,
    BACK = /^(KeyE|Escape|KeyB)$/,
    busy = () => G.night || G.wipe || G.mode !== 'play' || game.finish.on || (T.road.auto && T.at === 'drive');

  game.tap = 0;
  game.lef = 0;
  game.held = 0;
  game.since = 0;
  game.tl = 0;
  game.tr = 0;

  const mouse = { x: -99, y: -99, over: 0, used: 0 };

  // what's in your hand does this job, so it's the left button's
  const fits = (a) =>
      !!a &&
      ((a.k === 'bunch' && hand.name() === 'whistle') ||
        (a.k === 'dig' && hand.name() === 'shovel') ||
        (a.k === 'roo' && hand.name() === 'torch') ||
        a.k === 'chop' ||
        a.k === 'stow'),
    btn = (a) => [fits(a) ? 'LMB' : 'RMB'];

  // where there's only one thing to do, either button does it
  const either = () => T.talk || T.at === 'sit' || T.fill || T.darts || H.up || (H.pack && T.at === 'shed') || (T.road.auto && T.at === 'drive');

  const pick = (m, a) => {
    const M = G.menu,
      n = M.items.length,
      q = M.items[M.i];
    if (M.shop && a) ui.press(q);
    if (m === 'u' || m === 'd') {
      M.i = (M.i + (m === 'd' ? 1 : -1) + n) % n;
      snd.swap();
    } else if ((m || a) && q.lr) {
      q.lr(m === 'l' ? -1 : m ? 1 : 0);
      snd.tick(3);
    } else if (a && M.t > 0.15 && q.f) {
      snd.tick(5);
      G.gone = M; // (still there for a blink, to be squished or shaken)
      q.f();
      if (M.shop && T.ev.some((e) => e.s === 'nope')) ui.press(q, 1);
    }
  };

  const shutBook = () => {
      const q = book.sell;
      book.shut();
      snd.shut();
      if (q && q.done.length) T.thank(q.id, q.done);
    },
    still = () => {
      for (const q in down) down[q] = 0;
      game.held = game.lef = game.tap = 0;
    },
    openBook = (n) => {
      if (G.mode !== 'play' || busy() || G.card || T.talk || S.fish || G.menu || H.up || T.tour) return;
      still();
      map.on = false;
      book.open(n);
      snd.open();
    },
    // selling something: your bag, with them on the other side of it
    openSell = (id) => {
      still();
      map.on = false;
      book.open('Bag', id);
      snd.open();
    },
    // something’s just gone across the counter: the rest of the game stands still while your bag’s open, so what comes of a sale is seen to here
    bagTick = (dt) => {
      const k = book.tick(dt);
      if (k === 'count') snd.tick((2 + Math.random() * 3) | 0);
      if (k !== 'paid') return;
      for (const e of T.ev.splice(0)) if (game.onAway[e.k]) game.onAway[e.k](e);
      G.shown = S.money; // (it’s counted up already)
    },
    // a press on a slot, or (selling) on one of the buttons, or the key that does the same
    slotPress = (all, slot) => {
      const k = 'slot' + book.sel;
      ui.press(book.sell && !slot ? 'sell' + (all ? 1 : 0) : k);
      const v = book.pressSlot(all);
      if (v === 'held') snd.swap();
      else if (v) snd.paper();
      else if (book.sell) {
        ui.press(k, 1);
        snd.nope();
      } else snd.tock();
    },
    openMap = () => {
      if (G.mode !== 'play' || busy() || G.card || T.talk || S.fish || G.menu || H.up || T.tour) return;
      still();
      if (book.on) book.shut();
      map.open();
      snd.paper();
    };

  const setTool = (i) => {
      const n = P.TOOLS.length;
      i = ((i % n) + n) % n;
      if (i === S.tool) return;
      S.tool = i;
      G.flash = 0.33;
      snd.swap();
      G.label = { s: P.TOOLS[i][1], t: 1.5 };
    },
    tooling = () => G.mode === 'play' && (!T.at || T.field.near()) && !busy() && !G.card && !G.menu && !book.on && !map.on && !T.talk && !S.fish;

  // moving on: the only way the game ever takes you somewhere, and it waits till you ask
  const adv = () =>
    G.mode !== 'play' || G.card || G.menu || G.wipe || G.night || book.on || map.on || T.talk
      ? null
      : T.at === 'drive' && T.road.auto
        ? game.finish.on
          ? { s: game.finish.last() ? 'Get out' : 'Advance', f: game.finish.next }
          : {
              s: game.first.last() ? 'Get out' : 'Advance',
              f: () => {
                if (game.first.hurry())
                  goTo(() => {
                    game.first.arrive();
                    D.cam.set = false;
                  });
              },
            }
        : G.adv || null;

  // a click, or a key that stands in for one. (Cards turn with either.)
  const go = (left) => {
    if (G.night) {
      game.tap = 1;
      return;
    }
    if (G.card) {
      if (G.card.t > 0.35) {
        const q = G.card;
        if (q.of > (q.page || 0) + 1) {
          q.page = (q.page || 0) + 1;
          q.t = 0.1;
          snd.paper();
          return;
        }
        G.card = null;
        if (q.then) q.then();
      }
      if (G.mode === 'play') return;
    }
    if (left) game.lef = 1;
    else game.tap = 1;
    game.held = 1;
    game.since = 0;
  };

  Object.assign(game, {
    book,
    down,
    MAP,
    ACT,
    USE,
    RUN,
    BACK,
    busy,
    mouse,
    fits,
    btn,
    either,
    pick,
    shutBook,
    still,
    openBook,
    openMap,
    openSell,
    slotPress,
    bagTick,
    setTool,
    tooling,
    adv,
    go,
  });
};
