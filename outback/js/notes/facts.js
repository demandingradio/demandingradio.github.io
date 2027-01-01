// Outback: what goes with a note besides the words: the picture, where you were, the day and the time, and the farm as it stood, so it can be gone back to.
P.parts.notes.facts = (pad) => {
  const { game } = pad,
    { c, G, H, map, book, S, T } = game;

  const AT = { house: 'The homestead', sit: 'The verandah', shed: 'The shearing shed', dark: 'The first letter', town: 'Mullock', longwater: 'Longwater' };

  const { clock } = P;

  // in words, for whoever reads it
  const where = () => {
      if (G.mode === 'title') return 'The title';
      if (G.mode === 'end') return 'The end';
      if (T.at === 'room' && T.room.car) return `Longwater, on the train: ${T.room.name} (car ${T.room.no})`;
      if (T.at === 'room') return 'Mullock, inside: ' + ((T.LOTS.find((q) => q.k === T.room.k) || {}).sign || T.room.k);
      if (T.at === 'drive') return `The ${T.road.ID === 'town' ? 'road' : 'long road'} ${T.road.back ? 'home' : 'to ' + T.road.NAME}`;
      return AT[T.at] || 'The station';
    },
    open = () =>
      [G.menu && 'a menu', G.card && 'a card', G.night && 'the night', book.on && 'the diary', map.on && 'the map', T.talk && 'a talk', H.up && 'a close-up']
        .filter(Boolean)
        .join(', '),
    // in numbers, for going back to the very spot
    spot = () => {
      const q = T.at === 'drive' ? T.road : T.at === 'shed' ? H.me : T.at ? T.me : S.me;
      return { at: T.at || 'station', x: Math.round(q.x), y: Math.round(q.y) };
    },
    // all of it. The picture is whatever's on the screen as you press N
    facts = () => ({
      where: where(),
      day: P.dateOf(S.days),
      time: clock(S.clock.h),
      sky: S.rain > 0.2 ? 'raining' : P.SKYNAME[S.weatherNow()],
      open: open(),
      spot: spot(),
      step: S.step + 1,
      money: S.money,
      version: P.VERSION,
      screen: [game.vw, game.vh, game.k],
      farm: S.save(),
      pic: c.toDataURL('image/png'),
    });

  Object.assign(pad, { facts });
};
