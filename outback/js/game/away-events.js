// Outback: what comes of each thing that happens anywhere but the station (T.ev): sounds, notes, cards, money. One entry each in onAway.
P.parts.game.awayEvents = (game) => {
  const { arrive, bed, card, CARDS, drive, farHome, FINISH, G, goTo, H, hand, leave, menu, mus, note, openBook, S, snd, still, T, ui, Z } = game;

  // what comes of each thing that happens anywhere else (T.ev), by its k
  const onAway = {
    say: (e) => snd.blip(P.ABOARD[e.id] ? T.train.voice(e.id) : P.FOLK.findIndex((p) => p.id === e.id || (/kit|posy/.test(e.id) && p.id === 'kids'))),
    out: () => {
      snd.door();
      goTo(leave);
    },
    home: () => (T.at === 'longwater' ? farHome() : drive(true)),
    arrived: (e) => {
      if (T.road.auto) T.road.auto.stop = 1;
      else goTo(e.w === 'home' ? leave : () => arrive(e.w));
    },
    sheet: () => snd.sheet(),
    handed: (e) => {
      snd.deal();
      G.pop = 0.6;
      S.tally.town += e.v;
      keepT();
    },
    bought: (e) => {
      snd.deal();
      S.tally.spent += S.step_[e.i].cost;
    },
    cheer: () => {
      snd.cheer();
      mus.play('finale', { again: true });
    },
    finish: () => card(FINISH),
    enter: (e) => {
      snd[/store|agent|garage|petrol|gems/.test(e.r) ? 'shopbell' : 'door']();
      goTo(() => {
        T.enter(e.r);
        Z.reset();
      });
    },
    exit: () => {
      snd.door();
      goTo(() => {
        T.exit();
        Z.reset();
      });
    },
    // the train at Longwater
    board: (e) => {
      snd.door();
      goTo(() => {
        T.train.into(e.i);
        Z.reset();
      });
    },
    offtrain: () => {
      snd.door();
      goTo(() => {
        T.train.off();
        Z.reset();
        game.LW.reset();
      });
    },
    jigsaw: () => game.jigsaw.begin(),
    read: (e) => {
      snd.paper();
      card(e.b);
    },
    line: (e) => {
      G.note = { s: e.s, t: 5.5 };
    },
    snd: (e) => {
      if (snd[e.s]) snd[e.s](...(e.a || []));
    },
    menu: (e) => {
      still();
      snd.open();
      menu(e.b, [
        ...e.items.map((q) => ({
          s: q.s,
          lr: q.lr,
          f:
            q.f &&
            (() => {
              G.menu = null;
              q.f();
            }),
        })),
        {
          s: e.no || 'Nothing today',
          f: () => {
            G.menu = null;
            snd.shut();
          },
        },
      ]);
      G.menu.shop = 1; // (the ones that answer when you press them: js/ui/feel.js)
    },
    sellto: (e) => game.openSell(e.id),
    polish: (e) => {
      H.polish(e.v, e.then);
    },
    dig1: (e) => {
      snd.dig();
      if (e.n >= 7) snd.mill(0, 1);
    },
    dig2: (e) => {
      snd.rise(Math.min(12, e.n - 1), 0.7);
      G.shake = Math.min(0.14, 0.04 + e.n * 0.01);
      if (e.n === 7) snd.make();
    },
    hand: (e) => {
      if (e.tool === 'torch') hand.use(null);
      else if (e.tool === 'whistle') snd.whistle('up');
      else if (e.tool === 'bucket') snd.splash();
      else snd.toss();
    },
    stone: (e) => {
      const w = e.w,
        id = 'f_' + w.k,
        x = w.p.x,
        y = w.p.y,
        nw = !S.seen[id];
      S.seen[id] = 1;
      if (w.k === 'rock') {
        snd.tock();
        if (nw) G.note = { s: 'It’s a rock. Most of them are.', t: 5 };
      } else if (w.k === 'potch') {
        snd.tick(2);
        game.float(x, y - 38, w.v % 4 === 1 ? 'Potch, nearly' : 'Potch');
        if (w.v % 4 === 1) snd.ding(0.5);
        if (!nw && w.v % 4 === 1 && !S.seen.f_thread) {
          S.seen.f_thread = 1;
          G.note = { s: 'Potch, with a thread of colour in it. Not enough to sell. Enough to keep you digging.', t: 6 };
        }
        if (nw) G.note = { s: 'Potch. It’s opal with the colour left out. Lou gives a dollar for it.', t: 6 };
      } else if (w.k === 'chip') {
        snd.find();
        game.float(x, y - 50, 'Field chip');
        G.pop = 0.4;
        if (!S.seen.f_opal) {
          S.seen.f_opal = 1;
          G.note = { s: 'A small chip, but there’s colour in it. Lou will want to see it.', t: 6 };
        }
      } else {
        snd.find();
        snd.whoomph(3);
        game.hush(1.5);
        G.pop = 0.6;
        game.float(x, y - 62, P.GEMS[w.k][0]);
        G.note = { s: P.GEMS[w.k][1] + ' Take it to Lou.', t: 8 };
        if (w.k === 'pine')
          G.due = {
            t: 2.4,
            open: () => {
              snd.cheer();
              card([
                { s: 'The opal pineapple', c: ui.RED },
                { s: 'People have dug their whole lives and never seen one. They’d heard of them. You’re holding it.' },
                { s: 'Somebody down the field has stopped digging, and taken off their hat.' },
              ]);
            },
          };
      }
    },
    odd: (e) => {
      S.money += e.v;
      S.earned += e.v;
      S.tally.odd += e.v;
      snd.deal();
    },
    gem: (e) => {
      S.money += e.v;
      S.earned += e.v;
      S.tally.gems += e.v;
      snd.deal();
      G.pop = 0.5;
    },
    fuel: () => {
      if (S.fuel > 0.96) G.note = { s: 'She’s full.', t: 2.5 };
      else if (S.money < 1) {
        snd.nope();
        G.note = { s: 'Val looks at your empty hands, and puts the nozzle back. “After you’ve sold something, love.”', t: 5 };
      } else if (T.ute[0] === 462) {
        T.fill = { t: 0, v: 0, go: 0 };
      } else
        goTo(() => {
          T.ute = [462, 824];
          Object.assign(T.me, { x: 486, y: 802, face: 1, moving: 0 });
          T.fill = { t: 0, v: 0, go: 0 };
          snd.start_();
        });
    },
    spend: (e) => {
      S.money -= e.v;
      S.tally.spent += e.v;
      snd.deal();
    },
    // money in the tin for the bridge, and what that’s paid for, if it was the last of it
    fund: (e) => {
      snd.ding(0.6);
      if (e.done) {
        setTimeout(() => snd.cheer(), 250);
        card([
          { s: 'The Mullock Bridge Fund', c: ui.RED },
          { s: e.done.paid },
          { s: e.all ? 'They’ll finish it tonight.' : 'It’ll be up by the morning.', c: ui.FAINT },
        ]);
      } else G.note = { s: 'It goes in the tin with a clunk. The red goes up a bit.', t: 4 };
    },
    tune: () => {
      G.dial = (G.dial + 1) % game.DIAL.length;
      T.room.music = game.DIAL[G.dial];
      mus.play(game.DIAL[G.dial], { again: true, fade: 0.6 });
      G.note = { s: `“${P.SONGS[game.DIAL[G.dial]].name}”, ${P.SONGS[game.DIAL[G.dial]].by}.`, t: 5 };
    },
    gift: (e) => {
      card([{ s: e.p.gift[1], c: ui.RED }, { s: e.p.gift[2] }, { s: 'It’ll have its own place, at home.', c: ui.FAINT }]);
      snd.money(1);
    },
    card: (e) =>
      card(
        [{ s: e.b }],
        T.race
          ? () => {
              T.race.t = -1.6;
            }
          : null,
      ),
    spot: (e) =>
      ({
        bee: snd.dig,
        gym: () => {
          snd.whistle('left');
          snd.bark(0, 0.5);
        },
        show: snd.paper,
        races: snd.paper,
      })[e.f](),
    dance: () => snd.whistle('up'),
    cracker: () => snd.crack(),
    paid: () => snd.deal(),
    over: (e) => {
      snd.money(1);
      card([{ s: e.e.name, c: ui.RED }, { s: e.e.end }]);
    },
    raced: (e) => {
      snd.money(1);
      card([
        { s: ['You won!', 'Second.', 'Third.', 'Fourth.', 'Last.'][e.place], c: ui.RED },
        {
          s: e.place
            ? `${P.HORSES[e.win][0]} won it. ${P.HORSES[e.mine][0]} ${['', 'was right there', 'was in the photo, at the edge', 'enjoyed it', 'has only just got in, and got the biggest cheer'][e.place]}.`
            : `${P.HORSES[e.mine][0]}, by a nose. The prize is a jar of pickled onions. It’s a big jar.`,
        },
      ]);
    },
    use: (e) => {
      const w = e.what;
      if (w === 'bed') {
        bed();
      } else if (w === 'book') {
        snd.paper();
        openBook();
      } else if (w === 'pat') {
        snd.bark(0, 0.25);
        note('pat', 3);
        G.pat = 1.2;
      } else if (w === 'wireless') {
        G.dial = (G.dial + 1) % game.DIAL.length;
        const id = game.DIAL[G.dial];
        mus.play(id, { again: true, fade: 0.5 });
        G.radio = id;
        snd.tock();
        G.note = { s: `“${P.SONGS[id].name}”, ${P.SONGS[id].by}.`, t: 5 };
      } else {
        snd.paper();
        card(CARDS[w]());
      }
    },
  };

  const keepT = () => {
    S.seen.sold1 = 1;
  };

  Object.assign(game, { onAway });
};
