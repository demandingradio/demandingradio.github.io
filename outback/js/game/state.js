// Outback: what’s going on right now (G: which screen, the card that’s up, the note, the menu…), and keeping the farm in the browser.
P.parts.game.state = (game) => {
  const { KEEP, S, TRY } = game;

  const store = (key, v) => {
      try {
        if (v === undefined) return localStorage.getItem(key);
        localStorage.setItem(key, v);
      } catch {
        /* private window */
      }
      return null;
    },
    kept = () => {
      try {
        const o = JSON.parse(store(KEEP));
        return o && (o.v === 3 || o.v === 4) ? o : null;
      } catch {
        return null;
      }
    },
    keep = () => (TRY ? null : store(KEEP, JSON.stringify(S.save()))),
    // the bridge can be put up or taken away in the middle of a day, without keeping the rest of it
    keepBridge = () => {
      const o = kept();
      if (o && !TRY) store(KEEP, JSON.stringify({ ...o, bridge: S.bridge, works: S.works }));
    };

  const G = {
    mode: 'title',
    tt: 0,
    night: null,
    mute: 0,
    mv: 4,
    walked: 0,
    floats: [],
    pop: 0,
    cash: 0,
    note: null,
    card: null,
    menu: null,
    voice: null,
    shown: 0,
    freeze: 0,
    shake: 0,
    flash: 0,
    buzz: 0,
    ask: store(P.STORE.drive) || 'ask',
    hints: store(P.STORE.hints) || 'learn',
  };

  Object.assign(game, { store, kept, keep, keepBridge, G });
};
