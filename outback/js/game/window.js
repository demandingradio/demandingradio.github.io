// Outback: the size of the window, how big a dot is, and where the pointer is drawn.
P.parts.game.window = (game) => {
  const { c, G, g, S, T, TRAIN } = game;

  game.vw = 480;
  game.vh = 270;
  game.k = 4;

  game.zoomed = false;

  const small = () => /^(house|room|shed)$/.test(T.at || '') && G.mode === 'play',
    fit = () => {
      const w = innerWidth,
        h = innerHeight;
      game.k = Math.max(1, Math.round(h / 270));
      while (game.k > 1 && w / game.k < 330) game.k--;
      game.zoomed = small();
      if (game.zoomed) game.k = Math.max(game.k, Math.min(Math.floor(w / 356), Math.floor(h / 202)));
      game.vw = Math.min(S.W * 16, Math.ceil(w / game.k));
      game.vh = Math.min(S.H * 16, Math.ceil(h / game.k));
      c.width = game.vw;
      c.height = game.vh;
      c.style.width = game.vw * game.k + 'px';
      c.style.height = game.vh * game.k + 'px';
      g.imageSmoothingEnabled = false;
      if (!TRAIN) point();
    };

  // an arrow of our own for the mouse, in the same size dots as everything else
  const point = () => {
    const z = Math.max(2, Math.min(4, game.k - 1)),
      rows = ['o', 'oo', 'owo', 'owwo', 'owwwo', 'owwwwo', 'owwwwwo', 'owwwwwwo', 'owwwwooo', 'owwowo', 'owo owo', 'oo  owo', '     oo'],
      q = document.createElement('canvas');
    q.width = 9 * z;
    q.height = 13 * z;
    const b = q.getContext('2d');
    rows.forEach((r, y) =>
      [...r].forEach((ch, x) => {
        if (ch === ' ') return;
        b.fillStyle = ch === 'o' ? '#4a2a22' : y < 5 ? '#fff9e6' : '#f6dca4';
        b.fillRect(x * z, y * z, z, z);
      }),
    );
    c.style.cursor = `url(${q.toDataURL()}) 0 0, auto`;
  };

  addEventListener('resize', fit);

  fit();

  Object.assign(game, { small, fit });
};
