// Outback: the keyboard.
P.parts.game.keys = (game) => {
  const {
    ACT,
    adv,
    BACK,
    book,
    busy,
    D,
    down,
    full,
    G,
    go,
    H,
    MAP,
    map,
    mouse,
    note,
    openBook,
    openMap,
    pick,
    Q,
    RUN,
    S,
    settings,
    setTool,
    shutBook,
    snd,
    step,
    still,
    T,
    tooling,
    TOOLS,
    TRAIN,
    trying,
    USE,
  } = game;

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const m = MAP[e.code],
      a = ACT.test(e.code),
      b = BACK.test(e.code),
      u = USE.test(e.code);
    down.run = e.shiftKey ? 1 : 0;
    if (m || a || b || u || /^(Tab|Space)$/.test(e.code)) e.preventDefault();
    snd.start();
    if (e.repeat) return;
    if (e.code === 'Space') {
      down.brake = 1;
      return;
    }
    if (RUN.test(e.code)) {
      down.run = 1;
      return;
    }
    if (T.darts && b && !G.menu && !G.card) {
      T.leaveDarts();
      snd.shut();
      return;
    }
    if (T.keys && T.at === 'room' && !G.menu && !G.card) {
      const l = e.code.slice(3),
        n = T.NOTES[l];
      if (e.code.startsWith('Key') && n !== undefined) {
        const flat = (S.chats.bev || 0) >= 6 ? 0 : Math.sin(n * 7.3) * 0.42;
        snd.piano(60 + n + flat);
        (T.keys.d ||= {})[l] = 0.22;
        if (++T.keys.n === 12) note(flat ? 'flatpiano' : 'piano', 4);
        return;
      }
      if (a || b || e.code.startsWith('Arrow')) {
        T.keys = null;
        game.tap = 0;
        return;
      }
      return;
    }
    if (e.code === 'KeyN') {
      e.preventDefault();
      game.notes.write();
      return;
    }
    if (e.code === 'Minus' || e.code === 'Equal') {
      G.mv = Math.max(0, Math.min(5, G.mv + (e.code === 'Equal' ? 1 : -1)));
      G.mute = 0;
      game.loud();
      G.note = { s: `Music ${G.mv} of 5.`, t: 1.5 };
    }
    if (e.code === 'F4' && !TRAIN) {
      e.preventDefault();
      full();
    }
    if (G.menu) {
      if (b) {
        if (G.menu.back) G.menu.back();
        else if (G.mode === 'play') {
          G.menu = null;
          snd.shut();
        }
      } else pick(m, a);
      return;
    }
    if (map.on) {
      if (e.code === 'KeyM' || b || a) {
        map.on = false;
        snd.shut();
      } else if (m) {
        map.turn(m === 'l' || m === 'u' ? -1 : 1);
        snd.paper();
      }
      return;
    }
    if (book.on) {
      if (b) shutBook();
      else if (book.here() === 'Bag' && m && book.move(m)) snd.tick(3);
      else if (book.here() === 'Bag' && (a || e.code === 'KeyC')) game.slotPress(a);
      else if (book.sell) return;
      else if (e.code === 'KeyM') openMap();
      else if (m === 'l' || m === 'r') {
        book.chapter(m === 'r' ? 1 : -1);
        snd.paper();
      } else if (m) {
        book.turn(m === 'd' ? 1 : -1);
        snd.paper();
      } else if (a) {
        if (book.here() === 'Help') {
          book.shut();
          settings();
        } else {
          book.turn(1);
          snd.paper();
        }
      }
      return;
    }
    if (b && G.mode === 'play' && !busy() && !G.card && !T.talk && !S.fish) {
      if (H.up) return;
      openBook();
      return;
    }
    if (e.code === 'KeyM') {
      openMap();
      return;
    }
    if (e.code === 'KeyT' && TOOLS && G.mode === 'play' && !busy() && !G.card && !T.talk && !H.up) {
      still();
      trying();
      snd.open();
      return;
    }
    if (tooling()) {
      if (/^Digit[1-9]$/.test(e.code) && +e.code[5] <= P.TOOLS.length) setTool(+e.code[5] - 1);
      else if (e.code === 'Tab') setTool(S.tool + (e.shiftKey ? -1 : 1));
    }
    if (e.code === 'KeyP' && /[?&]test\b/.test(Q) && G.mode === 'play' && !busy() && !T.at && !G.card) {
      game.skipDay();
      return;
    }
    if ((e.code === 'BracketRight' || e.code === 'BracketLeft') && /[?&]test\b/.test(Q) && !busy() && !T.at) {
      S.jump(S.step + (e.code === 'BracketRight' ? 1 : -1));
      S.money = Math.max(S.money, step().pays);
      G.shown = S.money;
      D.cam.set = false;
      G.card = null;
      G.note = { s: `Test key: step ${S.step + 1} of 20, ${step().sells}.`, t: 3 };
      game.greet();
    } // for trying things out: jump up and down the ladder
    if (m) {
      down[m] = 1;
      if (m === 'l') game.tl = 1;
      if (m === 'r') game.tr = 1;
    }
    if (a) {
      const q = adv();
      if (q) {
        snd.tick(5);
        q.f();
      } else go();
    }
    if (u) {
      mouse.used = 0;
      go(1);
    }
    if (e.code === 'KeyH' && T.at === 'drive' && !busy()) T.road.horn();
  });

  addEventListener('keyup', (e) => {
    const m = MAP[e.code];
    if (m) down[m] = 0;
    if (e.code === 'Space') down.brake = 0;
    down.run = e.shiftKey ? 1 : 0;
    if (ACT.test(e.code) || USE.test(e.code)) game.held = 0;
  });

  addEventListener('blur', still);
};
