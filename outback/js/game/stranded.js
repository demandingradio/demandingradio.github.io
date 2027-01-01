// Outback: out of petrol. The ute stops where it is, and you need somebody: Stav on the radio, who costs money, or whoever comes along, who costs you most of the day. What’s on the back is safe.
P.parts.game.stranded = (game) => {
  const { card, cash, D, G, goTo, S, snd, T, ui } = game;

  // how much of a tank one way takes, for skipping the drive and for a word before you go
  const oneWay = (R) => {
      const p = R.main;
      let d = 0;
      for (let i = 1; i < p.length; i++) d += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      return d / R.TANK / (S.gear && S.gear.tank ? 2 : 1);
    },
    // what Stav wants for coming out: about a third of a load of whatever you’re making
    fee = () => Math.max(30, Math.round((S.step_[S.idx()].pays * 0.35) / 5) * 5);

  const saved = (hours, fuel, cost, words) => () => {
    G.menu = null;
    goTo(() => {
      if (cost) {
        S.money -= cost;
        S.tally.spent += cost;
      }
      S.skip(hours);
      S.fuel = Math.max(S.fuel, fuel);
      if (T.at === 'drive') {
        T.road.dry = T.road.v = T.road.vx = T.road.vy = 0;
        T.road.herds.length = 0;
      }
      snd.splash();
      D.cam.set = false;
      card([{ s: words[0], c: ui.RED }, ...words.slice(1).map((s) => ({ s })), { s: `It’s ${P.clock(S.clock.h)}.`, c: ui.FAINT }], () => snd.start_());
    });
  };

  // at home, or out on the road
  const strand = () => {
    const out = T.at === 'drive',
      long = out && T.road.ID === 'longwater',
      need = oneWay(out ? T.road : game.R),
      c = fee(),
      can = S.money >= c;
    snd.thud();
    G.note = null;
    game.still();
    game.menu(
      [
        { s: out ? 'Out of petrol.' : 'She won’t start. She’s out of petrol.', c: ui.RED },
        { s: out ? 'It coughs twice and rolls to a stop. It’s very quiet out here.' : 'There’s nothing in the tank but the smell.' },
      ],
      [
        ...(can
          ? [
              {
                s: `Get Stav on the radio, ${cash(c)}`,
                f: saved(long ? 4 : 2.5, 0.6, c, [
                  'Stav came out.',
                  long
                    ? 'It took him four hours, and he had a drum on the back and a pie on the dash. He didn’t say anything about the needle. He looked at it, though.'
                    : 'It took him two and a half hours. He put in half a tank, and tapped the needle with one finger, and said nothing. It was worse than saying something.',
                ]),
              },
            ]
          : []),
        {
          s: out ? 'Wait for somebody to come past' : 'See if anybody comes by with a can',
          f: saved(long ? 7 : 5, Math.min(0.5, need * 1.15), 0, [
            long ? 'A road train stopped.' : 'Vern came past, in the end.',
            long
              ? 'Seven hours, and then forty wheels. The driver had a jerry can and wouldn’t take a cent. There’s enough in it to get you there. Fill her up when you do.'
              : 'Five hours. He had a jerry can. He says he always has a jerry can. There’s enough in it to get you there. Fill her up when you do.',
          ]),
        },
        ...(out ? [] : [{ s: 'Leave it for now', f: () => (G.menu = null) }]),
      ],
      out ? () => {} : null,
    );
  };

  Object.assign(game, { strand, oneWay });
};
