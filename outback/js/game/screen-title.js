// Outback: what’s written on the title and at the end.
P.parts.game.screenTitle = (game) => {
  const { g, G, list, ui } = game;

  const logo = {};

  const big = (s, n) =>
    logo[s + n] ||
    (logo[s + n] = (() => {
      const w = ui.wide(s),
        [a, b] = [document.createElement('canvas'), document.createElement('canvas')];
      a.width = w;
      a.height = 9;
      ui.ink(a.getContext('2d'), s, 0, 0, '#fff', { x: 0, y: 0, w, h: 9 });
      const d = a.getContext('2d').getImageData(0, 0, w, 9).data,
        on = (x, y) => x >= 0 && y >= 0 && x < w && y < 9 && d[(y * w + x) * 4 + 3] > 99;
      b.width = w * n + 6;
      b.height = 9 * n + 7;
      const q = b.getContext('2d');
      for (const [o, col] of [
        [5, '#4a1f26'],
        [3, '#8f3f35'],
        [0, 0],
      ])
        for (let y = 0; y < 9; y++)
          for (let x = 0; x < w; x++)
            if (on(x, y)) {
              if (o === 5) {
                q.fillStyle = col;
                q.fillRect(x * n, y * n, n + 5, n + 6);
              } else if (o) {
                q.fillStyle = col;
                q.fillRect(x * n + 2, y * n + 2, n + 1, n + 3);
              } else
                for (let j = 0; j < n; j++) {
                  q.fillStyle = y * n + j < 9 ? '#fff6e0' : y * n + j < 16 ? '#ffe2a0' : '#f6b667';
                  q.fillRect(x * n + 2, y * n + 2 + j, n, 1);
                }
            }
      return b;
    })());

  function titleWords() {
    const n = game.vw > 400 ? 4 : 3,
      im = big('Outback', n),
      y = Math.round(game.vh * 0.12);
    g.drawImage(im, Math.round((game.vw - im.width) / 2), y);
    const s = 'a year on a sheep station',
      w = ui.wide(s),
      shade = (s1, x, y1) => {
        for (const [a, b, col] of [
          [-1, 0, '#4a1f26'],
          [1, 0, '#4a1f26'],
          [0, -1, '#4a1f26'],
          [0, 1, '#4a1f26'],
          [0, 0, '#fff3d2'],
        ])
          ui.ink(g, s1, x + a, y1 + b, col, { x: 0, y: 0, w: game.vw, h: game.vh });
      };
    shade(s, Math.round((game.vw - w) / 2), y + im.height + 5);
    const vx = game.vw - ui.wide(P.VERSION) - 7;
    shade(P.VERSION, vx, game.vh - 14);
    if (G.menu) {
      const b = list(G.menu, y + im.height + 28);
      if (!G.menu.b.length && !G.menu.items.some((q) => q.lr)) {
        const h = 'WASD to walk, Shift to run, and the mouse for the rest',
          hw = ui.wide(h);
        if (b.y + b.h < game.vh - 18) shade(h, Math.min(Math.round((game.vw - hw) / 2), vx - 10 - hw), game.vh - 14); // clear of the version
      }
    }
  }

  function endWords() {
    const im = big('The end', game.vw > 400 ? 4 : 3),
      y = Math.round(game.vh * 0.15);
    g.globalAlpha = Math.min(1, G.tt / 1.2);
    g.drawImage(im, Math.round((game.vw - im.width) / 2), y);
    g.globalAlpha = 1;
    if (G.tt > 1.6)
      ui.slip(
        g,
        [
          { s: 'They stayed.' },
          { s: 'So can you, as long as you like. There’s plenty to do, and nobody’s in a hurry.' },
          ...(G.tt > 2.6 ? [{ t: 'keys', k: ['LMB'], col: 14, s: 'go home' }] : []),
        ],
        game.vw,
        game.vh,
        Math.min(230, game.vw - 20),
        (w, h) => [(game.vw - w) / 2, y + im.height + 14],
      );
  }

  Object.assign(game, { titleWords, endWords });
};
