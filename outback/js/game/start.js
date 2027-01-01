// Outback: the title, starting again, carrying on, and joining on the first day and the last.
P.parts.game.start = (game) => {
  const { card, D, G, goTo, greet, H, keep, kept, menu, mus, once, R, RD, S, settings, snd, T, ui, voice } = game;

  // ---------- starting ----------
  const first = P.makeFirstDay(S, T, R, {
    shed: H,
    voice,
    goTo,
    keep,
    door: () => snd.door(),
    start: () => snd.start_(),
    left: () => {
      G.next = { id: 'letter', t: 7 };
      once.town = 1;
    },
  });

  const finish = P.makeLastDay(S, T, R, {
    goTo,
    keep,
    fresh: () => {
      RD.reset();
      D.cam.set = false;
    },
    end: () => {
      G.mode = 'end';
      G.tt = 0;
    },
  });

  const wakeUp = () => {
      T.go('house', { wake: 1 });
      T.ev.length = 0;
    },
    begin = () => {
      G.menu = null;
      G.card = null;
      mus.stop(2);
      goTo(() => {
        G.mode = 'play';
        card(
          P.LETTER0.map((s, i) => ({ s, c: i ? undefined : ui.FAINT })),
          () => {
            first.ride();
            RD.reset();
          },
        );
        T.at = 'dark';
      });
    },
    carryOn = () => {
      const o = kept();
      G.menu = null;
      goTo(() => {
        S.load_(o);
        G.mode = 'play';
        G.shown = S.money;
        G.walked = 99;
        D.cam.set = false;
        if (S.tour) first.yard(false);
        else {
          if (S.sold) T.go('house');
          else wakeUp();
          greet();
        }
      });
    };

  const title = () => {
    G.mode = 'title';
    const o = kept();
    menu(
      [],
      [
        ...(o ? [{ s: 'Carry on', f: carryOn }] : []),
        {
          s: o ? 'Start again' : 'Start',
          f: () =>
            o
              ? menu(
                  [
                    { s: 'Start from the first day?', c: ui.RED },
                    { s: `You’re at ${P.dateOf(o.days)} in the one you’ve got. It’ll be put away once your first day’s begun.` },
                  ],
                  [
                    { s: 'No, go back', f: title },
                    { s: 'Yes, start again', f: begin },
                  ],
                  title,
                )
              : begin(),
        },
        { s: 'Settings', f: () => settings(title) },
      ],
    );
  };

  Object.assign(game, { first, finish, wakeUp, begin, carryOn, title });
};
