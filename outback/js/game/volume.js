// Outback: how loud, and muting.
P.parts.game.volume = (game) => {
  const { G, mus, snd, store, TRAIN } = game;

  const loud = () => {
    snd.setVol(G.mute === 2 ? 0 : 1);
    mus.setVol(G.mute ? 0 : (G.mv / 5) * 1.15 * (G.lv ?? 1));
    store(P.STORE.sound, G.mute + ',' + G.mv);
  };

  [G.mute, G.mv] = ((v) => (/^[0-2],[0-5]$/.test(v || '') ? v.split(',').map(Number) : [0, 4]))(store(P.STORE.sound));

  if (TRAIN)
    try {
      const v = sessionStorage.getItem(P.STORE.train);
      if (v !== null) G.lv = +v;
    } catch {
      /* no matter */
    }

  loud();

  Object.assign(game, { loud });
};
