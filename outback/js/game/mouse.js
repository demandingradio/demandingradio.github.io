// Outback: the mouse and touch.
P.parts.game.mouse = (game) => {
  const { adv, book, c, down, fits, G, go, H, HD, hud, map, mouse, openBook, openMap, pick, S, settings, setTool, shutBook, snd, T, tooling } = game;

  const at = (e) => {
      const b = c.getBoundingClientRect();
      mouse.x = (e.clientX - b.left) / game.k;
      mouse.y = (e.clientY - b.top) / game.k;
    },
    on = (b) => b && mouse.x >= b.x && mouse.x < b.x + b.w && mouse.y >= b.y && mouse.y < b.y + b.h;

  addEventListener('pointermove', (e) => {
    if (e.movementX === 0 && e.movementY === 0) return;
    at(e);
    mouse.moved = 1;
    if (H.up && HD.up) H.mouse = [mouse.x - HD.up[0], mouse.y - HD.up[1]];
    if (G.menu && G.menu.rows)
      G.menu.rows.forEach((r, i) => {
        if (on(r) && G.menu.i !== i) {
          G.menu.i = i;
          snd.swap();
        }
      });
  });

  addEventListener('pointerdown', (e) => {
    snd.start();
    c.focus();
    at(e);
    down.run = e.shiftKey ? 1 : 0;
    mouse.used = 1;
    if (e.button !== 0 && e.button !== 2) return;
    {
      const q = adv();
      if (q && G.advBox && on(G.advBox)) {
        snd.tick(5);
        q.f();
        return;
      }
    }
    const right = e.button === 2;
    if (book.on && book.sell) {
      const n = book.hit(mouse.x, mouse.y);
      if (n && n.sell !== undefined) game.slotPress(n.sell);
      else if (n && n.slot !== undefined) {
        book.sel = n.slot;
        game.slotPress(!right, 1);
      } else if (n === 'out') shutBook();
      return;
    }
    if (right && (book.on || map.on)) {
      if (book.on) shutBook();
      else {
        map.on = false;
        snd.shut();
      }
      return;
    }
    if (H.up && HD.up && e.pointerType === 'touch') H.mouse = [mouse.x - HD.up[0], mouse.y - HD.up[1]];
    if (G.menu) {
      const i = (G.menu.rows || []).findIndex(on);
      if (i >= 0) {
        G.menu.i = i;
        const r = G.menu.rows[i],
          q = G.menu.items[i];
        pick(q.lr && mouse.x < r.x + r.w - 15 && mouse.x > r.x + r.w - 28 ? 'l' : null, 1);
      }
      return;
    }
    if (map.on) {
      const t = map.hit(mouse.x, mouse.y);
      if (t >= 0) {
        map.tab = t;
        snd.paper();
      } else {
        map.on = false;
        snd.shut();
      }
      return;
    }
    if (book.on) {
      const n = book.hit(mouse.x, mouse.y);
      if (n === 'out') shutBook();
      else if (n === 'Map') openMap();
      else if (n && n.slot !== undefined) {
        book.sel = n.slot;
        game.slotPress(1);
      } else if (n === 'set') {
        book.shut();
        settings();
      } else if (typeof n === 'number') {
        book.turn(n);
        snd.paper();
      } else if (n) {
        game.ui.press('tab' + n);
        book.to(n);
        snd.paper();
      }
      return;
    }
    if (G.mode === 'play' && !G.card && !G.night && !T.talk && !H.up) {
      if (on(hud.at2)) {
        openBook();
        return;
      }
      if (on(hud.at3)) {
        openMap();
        return;
      }
      if (tooling()) {
        const i = hud.pick(mouse.x, mouse.y);
        if (i >= 0) {
          const q = hud.slots()[i];
          if (q.tool !== undefined) setTool(i);
          else if (q.n) G.note = { s: `${q.name}. ${q.s}`, t: 5 };
          return;
        }
      }
    }
    if (e.pointerType === 'touch') {
      const a = T.at ? T.act || H.act : S.act;
      go(a ? fits(a) && !T.at : !T.at || tooling());
    } else go(!right);
  });

  addEventListener('pointerup', () => {
    game.held = 0;
  });

  addEventListener('contextmenu', (e) => e.preventDefault());

  addEventListener(
    'wheel',
    (e) => {
      const d = Math.sign(e.deltaY);
      if (!d) return;
      if (book.on) {
        if (book.here() === 'Bag') return;
        book.turn(d);
        snd.paper();
      } else if (G.menu) pick(d > 0 ? 'd' : 'u');
      else if (tooling()) setTool(S.tool + d);
    },
    { passive: true },
  );

  Object.assign(game, { on });
};
