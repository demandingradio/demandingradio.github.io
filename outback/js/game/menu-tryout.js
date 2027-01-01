// Outback: the test page on T: any season, weather and hour, and whether there’s a bridge on the long road.
P.parts.game.menuTryout = (game) => {
  const { D, G, menu, S, sky, T, TRAIN, TRY, HOME, ui } = game;

  // for the demo: any season, any weather, any time of day. It only changes how today looks. Nothing here is saved, except the bridge
  const HOURS = [
      [6.4, 'dawn'],
      [9, 'morning'],
      [12.5, 'midday'],
      [15.5, 'afternoon'],
      [17.9, 'sunset'],
      [19.2, 'dusk'],
      [21.5, 'night'],
    ],
    hourAt = () => {
      let b = 0;
      HOURS.forEach(([h], i) => {
        if (Math.abs(h - S.clock.h) < Math.abs(HOURS[b][0] - S.clock.h)) b = i;
      });
      return b;
    },
    setHour = (h) => {
      S.clock.h = h;
      if (h < 17.2 && S.eve) {
        S.eve = 0;
        S.roos.length = 0;
      }
      S.pass(0.001);
      S.ev.length = 0;
    };

  const trying = (back) => {
    const cyc = (L, v, d) => L[(L.indexOf(v) + (d || 1) + L.length) % L.length];
    menu(
      [
        { s: 'The test page', c: ui.RED },
        { s: 'The bridge stays how you leave it, and gets saved. The rest only changes how today looks.', c: ui.FAINT },
      ],
      [
        {
          s: () => `Season: ${S.test.season === null ? P.SEAS[S.season()][0] + ', as it is' : P.SEAS[S.test.season][0]}`,
          lr: (d) => sky.set('season', cyc([null, 0, 1, 2, 3], S.test.season, d)),
        },
        {
          s: () => `Weather: ${S.test.weather === null ? P.SKYNAME[S.weatherNow()] + ', as it is' : P.SKYNAME[S.test.weather]}`,
          lr: (d) => sky.set('weather', cyc([null, ...P.SKYS], S.test.weather, d)),
        },
        {
          s: () => `Bridge on the long road: ${S.bridge ? 'built' : ['flooded, no bridge', 'the piles', 'the steel too', 'half a deck'][S.works % 4]}`,
          lr: (d) => {
            const n = ((S.bridge ? 4 : S.works % 4) + (d || 1) + 5) % 5;
            S.bridge = n === 4 ? 1 : 0;
            S.works = n;
            game.keepBridge();
          },
        },
        { s: () => `Time of day: ${HOURS[hourAt()][1]}`, lr: (d) => setHour(HOURS[(hourAt() + (d || 1) + HOURS.length) % HOURS.length][0]) },
        {
          s: () => `The clock: ${S.hold ? 'stopped' : 'going'}`,
          lr: () => {
            S.hold = S.hold ? 0 : 1;
          },
        },
        {
          s: () => (D.look.lightable() ? `The light: ${D.look.solid ? 'new' : 'old'}` : 'The light: old (this computer can’t do the new one)'),
          lr: () => {
            D.look.solid = D.look.solid ? 0 : 1;
          },
        },
        ...(T.at === 'shed' || T.tour || S.tour || G.mode !== 'play' || G.night
          ? []
          : [
              {
                s: 'Go straight to the train at Longwater',
                f: () => {
                  G.menu = null;
                  game.goTo(() => {
                    game.arrive('longwater');
                    T.train.wait(10);
                  });
                },
              },
            ]),
        ...(TRAIN
          ? []
          : [
              {
                s: TRY ? 'Back to your own farm' : 'Try the bridge fund, on a farm that isn’t yours',
                f: () => {
                  location.search = TRY ? HOME : '?fund';
                },
              },
            ]),
        {
          s: 'Put it all back',
          f: () => {
            S.hold = 0;
            sky.set('season', null);
            sky.set('weather', null);
          },
        },
        {
          s: 'Done',
          f:
            back ||
            (() => {
              G.menu = null;
            }),
        },
      ],
      back,
    );
  };

  Object.assign(game, { trying });
};
