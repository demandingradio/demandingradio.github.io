// Outback: the page you write a note on, and the list of them. Real boxes over the game, so typing, pasting and the mouse all work as they do anywhere.
P.parts.notes.page = (pad) => {
  const { facts, game, N } = pad,
    { c, G, S, snd, still, TRAIN, ui } = game;

  let box = null,
    z = 3;

  // ---------- pieces of paper ----------
  const el = (tag, css, kids = []) => {
      const e = document.createElement(tag);
      e.style.cssText = css;
      e.append(...kids);
      return e;
    },
    // words in the game's own lettering
    ink = (s, colour = ui.INK) => {
      const q = el('canvas', `image-rendering:pixelated;display:block;pointer-events:none;`),
        w = ui.wide(s) + 2;
      q.width = w;
      q.height = 12;
      q.style.width = w * z + 'px';
      q.style.height = 12 * z + 'px';
      ui.ink(q.getContext('2d'), s, 1, 1, colour, { x: 0, y: 0, w, h: 12 });
      return q;
    },
    button = (s, f, colour) => {
      const b = el(
        'button',
        `background:#e0bd84;border:${z}px solid #7a4a2c;padding:${z * 2}px ${z * 4}px;cursor:inherit;margin:0 ${z * 2}px ${z * 2}px 0;border-radius:0;outline-offset:${z}px`,
        [ink(s, colour)],
      );
      b.setAttribute('aria-label', s);
      b.onclick = f;
      return b;
    },
    small = (s) => el('div', `font:${z * 5 + 2}px/1.4 monospace;color:#8a5a3c;margin:0 0 ${z * 3}px`, [s]);

  // ---------- up and down ----------
  const down = () => {
      if (!box) return;
      box.remove();
      box = null;
      N.on = false;
      still();
      game.pause(false);
      c.focus();
    },
    up = (kids, wide) => {
      if (box) box.remove();
      z = Math.max(2, Math.min(3, Math.floor(innerHeight / 330)));
      const paper = el(
        'div',
        `background:#f9e8c2;border:${z * 2}px solid #a8683a;outline:${z}px solid #4a2a22;padding:${z * 6}px;box-sizing:border-box;width:${wide ? 'min(1100px,94vw)' : 'min(760px,92vw)'};max-height:92vh;overflow:auto`,
        kids(),
      );
      box = el(
        'div',
        `position:fixed;inset:0;display:grid;place-items:center;background:#2a151899;cursor:${c.style.cursor.replace(/"/g, "'") || 'auto'};z-index:5`,
        [paper],
      );
      // nothing that happens on the paper is the game's business
      for (const k of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'wheel', 'contextmenu'])
        box.addEventListener(k, (e) => e.stopPropagation());
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          down();
        }
      });
      document.body.append(box);
    };

  // ---------- writing one ----------
  const write = () => {
    const F = facts(),
      t = el(
        'textarea',
        `display:block;width:100%;height:${z * 40}px;box-sizing:border-box;resize:none;font:${z * 6 + 2}px/1.4 monospace;color:#3a2420;background:#fff6e0;border:${z}px solid #c9a870;padding:${z * 3}px;margin:0 0 ${z * 3}px;outline:none`,
      ),
      keep = () => {
        const s = t.value.trim();
        if (!s) return down();
        N.add({ id: Date.now(), s, ...F });
        snd.tick(5);
        down();
        G.note = { s: `Note ${N.list.length} kept.`, t: 2.5 };
      };
    t.setAttribute('aria-label', 'Your note');
    t.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        keep();
      }
    });
    up(() => [
      el('div', `margin:0 0 ${z * 3}px`, [ink('A note about the game', ui.RED)]),
      small(`${F.where}, ${F.day}, ${F.time}. The game’s stopped, and there’s a picture of this moment.`),
      t,
      el('div', 'display:flex;flex-wrap:wrap', [
        button('Keep it (Enter)', keep),
        button('Never mind (Esc)', down),
        ...(N.list.length ? [button(`All notes: ${N.list.length}`, list)] : []),
      ]),
    ]);
    t.focus();
  };

  // ---------- all of them ----------
  const list = () => {
    let sure = 0;
    const said = small('When you’ve finished playing, save them as a file. It goes in your Downloads folder.');
    up(
      () => [
        el('div', `margin:0 0 ${z * 3}px`, [ink(N.list.length ? `Your notes: ${N.list.length}` : 'No notes yet', ui.RED)]),
        said,
        el('div', 'display:flex;flex-wrap:wrap', [
          ...(N.list.length
            ? [
                button('Save them as a file', () => {
                  said.textContent = `Saved as ${N.save()}, in your Downloads folder. They’re still here too.`;
                }),
              ]
            : []),
          button('Back to the game', down),
          ...(N.list.length
            ? [
                button(
                  'Throw them all out',
                  () => {
                    if (sure++) {
                      N.clear();
                      list();
                    } else said.textContent = 'Press it again to throw them all out. There’s no getting them back.';
                  },
                  ui.RED,
                ),
              ]
            : []),
        ]),
        ...N.list
          .slice()
          .reverse()
          .map((q) => {
            const pic = el('img', `width:34%;image-rendering:pixelated;flex:none;align-self:flex-start;border:${z}px solid #7a4a2c;box-sizing:border-box`);
            pic.src = q.pic;
            pic.alt = '';
            return el('div', `display:flex;gap:${z * 4}px;border-top:${z}px solid #ddc188;padding:${z * 4}px 0;margin-top:${z * 2}px`, [
              pic,
              el('div', 'min-width:0;flex:1', [
                el('div', `font:${z * 6 + 2}px/1.4 monospace;color:#3a2420;white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 ${z * 2}px`, [q.s]),
                small(`${q.where}, ${q.day}, ${q.time}`),
                button('Throw it out', () => {
                  N.drop(q.id);
                  list();
                }),
              ]),
            ]);
          }),
      ],
      1,
    );
    box.querySelector('button').focus();
  };

  const begin = (f) => () => {
    if (N.on) return;
    // the train passes on key presses but not typing
    if (TRAIN) {
      G.note = { s: 'Notes work when the game’s opened by itself, not from the train.', t: 4 };
      return;
    }
    N.on = true;
    still();
    game.pause(true);
    snd.paper();
    f();
  };

  N.write = begin(write);
  N.all = begin(list);
  N.shut = down;
};
