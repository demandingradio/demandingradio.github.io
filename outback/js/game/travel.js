// Outback: going from one place to another: to the town and back, in at a door, out of it, and what opens when you use something in the yard.
P.parts.game.travel = (game) => {
  const { boardCard, card, D, finish, first, G, goTo, H, keep, letterOf, LW, menu, mus, note, RD, S, snd, T, tell, ui, yearCard, Z } = game;

  // ---------- going from one place to another ----------
  const leave = () => {
      const w = T.at;
      if (w === 'drive') G.note = null;
      T.leave();
      T.ev.length = 0;
      S.rest = 0;
      game.tap = 0;
      D.cam.set = false;
      const me = S.me;
      me.vx = me.vy = 0;
      if (/town|drive|longwater/.test(w)) Object.assign(me, { x: 985, y: 552, face: 2 });
      if (w === 'house' || w === 'sit') Object.assign(me, { x: w === 'sit' ? 1142 : 1108, y: 646, face: 2 });
      if (w === 'shed') Object.assign(me, { x: 1010, y: 420, face: 2 });
      S.dogs.forEach((d, i) => {
        d.x = me.x + 16 + i * 11;
        d.y = me.y + 6;
        d.vx = d.vy = 0;
        d.jobs.length = 0;
      });
      S.trail();
      S.look();
      if (S.sold && !S.tour) keep();
      if (w === 'house' && S.tour === 1) first.yard(true);
    },
    arrive = (at = 'town') => {
      G.note = null;
      S.seen[at] = 1;
      T.go(at);
      Z.reset();
      LW.reset();
    };

  // the petrol for one way, if there’s enough
  const burn = (R) => {
    const need = game.oneWay(R);
    if (S.fuel < need) return false;
    S.fuel -= need;
    return true;
  };

  // to Mullock, or home from it. (There are two roads once you’ve been to Mullock: see setOff)
  const drive = (home) => {
    const n = (S.seen.drives = (S.seen.drives || 0) + 1),
      off = (say) =>
        goTo(() => {
          snd.start_();
          T.go('drive', { back: home });
          RD.reset();
          if (say) note(say, 7);
          else if (n < 3) note('drive', 10);
        }),
      // skipping it still takes the petrol
      skip = () => {
        if (burn(game.R)) goTo(home ? leave : arrive);
        else off('noskip');
      };
    G.menu = null;
    if (n < 4 || G.ask === 'drive') off();
    else if (G.ask === 'skip') skip();
    else
      menu(
        [{ s: home ? 'Home?' : 'Into Mullock?', c: ui.RED }],
        [
          {
            s: 'Drive it',
            f: () => {
              G.menu = null;
              off();
            },
          },
          {
            s: 'Skip the drive',
            f: () => {
              G.menu = null;
              skip();
            },
          },
          ...(home
            ? [
                {
                  s: 'Stay in town',
                  f: () => {
                    S.seen.drives--;
                    G.menu = null;
                  },
                },
              ]
            : [
                {
                  s: 'Stay here',
                  f: () => {
                    S.seen.drives--;
                    G.menu = null;
                  },
                },
              ]),
        ],
      );
  };

  // the long road, either way
  const far = (home, say) => {
      G.menu = null;
      goTo(() => {
        snd.start_();
        T.go('drive', { back: home, way: 'longwater' });
        game.roadDraw().reset();
        if (say) note(say, 7);
        else if (!home && !S.seen.far) note(S.bridge ? 'far' : 'farcut', 9);
        else if (!home && !S.bridge && S.works) note('building', 7);
        S.seen.far = 1;
      });
    },
    close = () => {
      G.menu = null;
    },
    farHome = () =>
      menu(
        [
          { s: 'Home?', c: ui.RED },
          { s: 'It’s two hundred kilometres.', c: ui.FAINT },
        ],
        [
          { s: 'Drive it', f: () => far(true) },
          {
            s: 'Skip the drive',
            f: () => {
              close();
              if (burn(game.LR)) goTo(leave);
              else far(true, 'noskip');
            },
          },
          { s: 'Stay in town', f: close },
        ],
      );

  // you’ve got in the ute at home. Until you’ve been to Mullock there’s only the one place to go. After that it always asks, whatever the setting says:
  // “always drive” leaves out the skipping, “always skip it” leaves out the drive where there’s a skip
  const setOff = () => {
    // the day the bridge opens there’s a ribbon across the road, so there’s no skipping it that once
    const ribbon = S.ribbon();
    if (S.fuel <= 0 && !S.tour) return game.strand();
    if (!S.seen.town || S.tour) return drive(false);
    const n = (S.seen.drives || 0) + 1,
      go = (skip) => () => {
        const was = G.ask;
        G.ask = skip ? 'skip' : 'drive';
        S.seen.drives = Math.max(S.seen.drives || 0, skip ? 4 : 0);
        drive(false);
        G.ask = was;
      };
    menu(
      [{ s: 'Where to?', c: ui.RED }],
      [
        ...(G.ask !== 'skip' ? [{ s: 'Drive to Mullock, 40 km', f: go(0) }] : []),
        ...(G.ask === 'skip' || (n >= 4 && G.ask !== 'drive') ? [{ s: 'Mullock, and skip the drive', f: go(1) }] : []),
        ...(G.ask !== 'skip' || !S.bridge || ribbon ? [{ s: 'Drive to Longwater, 200 km', f: () => far(false) }] : []),
        ...(S.bridge && !ribbon && G.ask !== 'drive'
          ? [
              {
                s: 'Longwater, and skip the drive',
                f: () => {
                  close();
                  if (burn(game.LR)) goTo(() => arrive('longwater'));
                  else far(false, 'noskip');
                },
              },
            ]
          : []),
        { s: 'Stay here', f: close },
      ],
    );
  };

  function going(e) {
    if (e.to === 'shed') {
      snd.door();
      goTo(() => {
        T.go('shed');
        H.go(S.hand.packed || !(S.clear || S.job.k === 'shear') ? 1 : 0);
      });
    } else if (e.to === 'drive') {
      setOff();
      if (S.cut) G.note = { s: 'It’s rained for three days. The creek will be over the road at the floodway, but you can go and have a look.', t: 7 };
    } else if (e.to === 'door') {
      snd.door();
      goTo(() => {
        if (S.tour === 1) first.house();
        else T.go('house');
      });
    } else if (e.to === 'sit') goTo(() => T.go('sit'));
    else if (e.to === 'board') {
      snd.paper();
      card(boardCard());
    } else if (e.to === 'mail') {
      const i = S.read,
        last = i === P.LETTERS.length - 1,
        open = () => {
          S.read++;
          S.mailDay = S.days;
          card(
            letterOf(i),
            last
              ? () =>
                  card(yearCard(), () => {
                    S.ended = 1;
                    S.seen.guest = 1;
                    G.fin = 1;
                    keep();
                    G.adv = {
                      s: 'Advance',
                      f: () => {
                        G.adv = null;
                        finish.start();
                      },
                    };
                  })
              : () => {
                  if (S.sold) keep();
                  if (!i) tell('diary', 7);
                },
          );
        };
      snd.paper();
      if (last)
        menu(
          [{ s: 'It’s the last one.', c: ui.RED }],
          [
            {
              s: 'Sit on the verandah, and read it',
              f: () => {
                G.menu = null;
                goTo(() => {
                  T.go('sit');
                  mus.play('nell');
                  G.due = { t: 2.6, open };
                });
              },
            },
            {
              s: 'Not yet',
              f: () => {
                G.menu = null;
              },
            },
          ],
        );
      else open();
    }
  }

  Object.assign(game, { leave, arrive, drive, farHome, going });
};
