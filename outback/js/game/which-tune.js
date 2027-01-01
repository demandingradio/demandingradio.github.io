// Outback: which tune, and when.
P.parts.game.whichTune = (game) => {
  const { book, G, map, mus, S, T } = game;

  // ---------- which tune, and when. There's always one going: when a piece gets to its end it starts again, or hands over to the next on the list ----------
  const DIAL = Object.keys(P.SONGS).filter((q) => q !== 'drive');

  G.dial = -1;

  let quiet = 0;

  const tunes = () => {
    const f = T.fete,
      k1 = S.step_[S.idx()].k,
      h = S.clock.h,
      dry = S.wet < 0.3 && S.season() !== 1;
    if (G.mode === 'title') return ['morning'];
    if (G.mode === 'end') return ['nell', 'finale'];
    if (G.night) return ['nell'];
    if (G.fin) return ['finale'];
    if (T.at === 'dark') return ['nell'];
    if (S.tour === 1) return T.at === 'drive' ? ['morning'] : ['morning', 'nell'];
    if (T.at === 'house' && G.radio) return [G.radio];
    if (T.at === 'sit' && S.done && S.read >= 8) return [S.read === 8 || (G.card && !S.ended) ? 'nell' : 'finale'];
    if (T.at === 'shed') return ['shed'];
    if (T.at === 'drive') return T.road.back && h > 16 ? ['evening', 'drive'] : ['drive'];
    if (T.at === 'longwater') return h > 18.5 ? ['evening', 'town'] : ['town', 'shops', 'morning'];
    if (T.at === 'town' || T.at === 'room')
      return f && !f.over ? [f.music] : T.at === 'room' ? [T.room.music || 'shops'] : h > 18.5 ? ['evening', 'town'] : ['town', 'shops'];
    if (S.fish) return ['spotlight'];
    if (S.rain > 0.2) return ['rain'];
    if (h > 17.2 || T.at === 'sit') return ['evening', 'nell'];
    if (T.at === 'house') return ['morning', 'paddock'];
    if (k1) return ['standoff', 'paddock'];
    return h < 9 ? ['morning', 'paddock'] : dry ? ['paddock', 'dry', 'morning'] : ['paddock', 'morning'];
  };

  function dj(dt) {
    if (T.at !== 'house') G.radio = null;
    const L = tunes();
    if (G.fin && mus.loops > 0) G.fin = 0;
    if (!mus.id) mus.play(L[0], { again: true });
    else if (!L.includes(mus.id)) mus.play(L[0], { fade: G.night ? 2.4 : 1.3 });
    mus.follow = (id) => {
      const N = tunes(),
        i = N.indexOf(id);
      return N[(i + 1) % N.length];
    };
    mus.mob = S.active.length ? S.order.length / S.active.length : 0;
    quiet = Math.max(0, quiet - dt);
    mus.duck(quiet > 0 || T.talk || G.voice || T.road.talk || book.on || map.on ? 0.62 : G.night ? 0.55 : T.at === 'drive' ? 0.78 : 1);
  }

  const hush = (t = 0.7) => {
    quiet = Math.max(quiet, t);
  };

  Object.assign(game, { DIAL, tunes, dj, hush });
};
