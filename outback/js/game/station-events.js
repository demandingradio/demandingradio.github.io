// Outback: what comes of each thing that happens on the station (S.ev): sounds, dust, notes, saving. One entry each in onStation.
P.parts.game.stationEvents = (game) => {
  const { cash, D, G, going, hand, hush, keep, name, note, NOTES, rooCard, S, skyward, snd, step, T, tell } = game;

  // ---------- one step of the world, and what comes of it ----------
  game.baaT = 2;
  game.upT = -9; // when you last called some up
  game.millT = 1;
  game.crT = 0;
  game.foot = 0;
  game.barkT = 0;
  game.chT = 3;

  const pan = (x) => (x - S.me.x) / (game.vw * 0.6),
    near = (x, y) => Math.max(0, 1 - Math.hypot(x - S.me.x, y - S.me.y) / 620),
    float = (x, y, s) => G.floats.push({ x, y, s, t: 0 });

  const give = (kd, x, y) => {
    S.bag[kd] = (S.bag[kd] || 0) + 1;
    const F = P.FINDS[kd];
    snd.find();
    float(x, y - 34, F[0]);
    G.pop = 0.3;
    if (!S.seen['f_' + kd]) {
      S.seen['f_' + kd] = 1;
      G.note = { s: F[1], t: 6 };
    }
    if (kd === 'bone') {
      S.bag.bone = 0;
      hand.heart(S.dogs[0].x, S.dogs[0].y - 14);
      snd.bark(0, 0.4);
    }
  };

  // what comes of each thing that happens on the station (S.ev), by its k: sounds, dust, notes, saving
  const onStation = {
    up: (e) => {
      snd.whistle('up', 2 ** ((e.i / Math.max(1, e.of)) * 0.8 - 0.25));
      if (!e.kind) for (const [x, y, n] of e.list) float(x, y - 24, '+' + n);
      G.pop = 0.3;
      game.baaT = Math.min(game.baaT, 0.15);
      if (!e.kind && e.i === e.of) {
        G.pop = 0.6;
        snd.whistle('bring');
      }
    },
    bark: (e) => {
      if (game.barkT <= 0) {
        game.barkT = 0.12;
        const d = S.dogs[e.n];
        snd.bark(pan(d.x), near(d.x, d.y) * 0.6);
      }
    },
    gate: (e) => {
      snd.gate(e.open, pan(S.me.x));
      G.shake = 0.1;
      if (!e.open) snd.ding(1);
    },
    busy: () => note('busy', 1.8),
    wire: () => snd.wire(0),
    go: (e) => going(e),
    visit: (e) => {
      const v = e.v;
      T.say(v.id, v.t, () => {
        S.seen['v' + v.d] = 1;
        if (v.id === 'gaz') {
          S.seen.torch = 1;
          snd.tock();
          tell('roos', 9);
        }
        if (S.sold) keep();
      });
    },
    rain: (e) => {
      skyward(e);
      hush(1);
    },
    chore: (e) => {
      const s = P.CHORES[e.c].snd;
      hush(0.5);
      if (s === 'baa') snd.baa(pan(e.x), 0.5, 1.6);
      else if (s === 'shoo') {
        snd.whistle('push');
        snd.baa(pan(e.x), 0.4, 0.7);
      } else if (s === 'wire') snd.wire(0);
      else if (s === 'mend') {
        snd.make();
        if (e.c === 'mill') snd.mill(0, 1);
      } else if (s === 'mud') snd.mud();
      else if (s === 'cup') snd.cup();
      else if (s === 'stamp') snd.tock();
      else snd.dig();
      snd.rise(e.n, 0.6);
      G.shake = 0.1;
      if (!/lambs|goats|lantern|smoko|bales/.test(e.c)) for (let i = 0; i < 6; i++) D.puff(e.x + (Math.random() - 0.5) * 20, e.y, 4, 1);
      G.pop = 0.3;
    },
    chored: (e) => {
      snd.ding(1);
      G.note = { s: P.CHORES[e.c].end, t: 5 };
    },
    nothing: () => {
      /* nothing in front of you. That's all right */
    },
    wrong: (e) => {
      float(e.x, e.y - 34, NOTES[e.k]);
      if (Math.random() < 0.5) snd.boom(pan(e.x), 0.5);
    },
    through: (e) => {
      D.puff(S.x[e.i], S.y[e.i], 5, 0);
      if (S.got % 10 === 0) {
        snd.rise(Math.min(12, S.got / 10 - 1), 0.7);
        G.pop = 0.2;
      } else if (S.got % 3 === 0) snd.tick(0);
      if (e.i === S.DUCHESS && !e.kind && !G.met && S.step < 5 && !S.tour) {
        G.met = 1;
        note('duchess', 5);
      }
    },
    ramp: (e) => {
      snd.trot(pan(e.x || 1009));
      if (S.got % 3 === 0) snd.rise(((S.got / 3) % 9) | 0, 0.5);
      if (!S.tip.ramp && !S.tour) {
        S.tip.ramp = 1;
        note(S.kind[e.i] ? 'rampbig' : 'ramp', 8);
      }
    },
    in: (e) => {
      snd.board();
      D.puff(1009, 396, 6, 0);
      if (e.n === e.of) {
        snd.ding(1);
        snd.gate(0, 0);
      }
    },
    lug: () => {
      snd.grunt();
      hush(0.3);
    },
    stow: (e) => {
      snd.thud();
      snd.rise(e.n + 3);
      G.shake = 0.16;
      G.pop = 0.5;
      for (let i = 0; i < 8; i++) D.puff(1006 + (Math.random() - 0.5) * 40, 526, 12, 1);
    },
    dug: (e) => {
      S.tool = 1;
      hand.tool = 'shovel';
      hand.swing = 0.34;
      snd.dig();
      hand.holes.push({ x: e.g.x, y: e.g.y, t: 0 });
      give(e.g.k, e.g.x, e.g.y);
    },
    chop: (e) => {
      hand.tool = 'axe';
      hand.swing = 0.34;
      snd.chop(e.t.k === 'gum' ? 0.8 : 1);
      hush(0.3);
      e.t.shake = 0.3;
      G.shake = 0.06;
      for (let i = 0; i < 4; i++) D.puff(e.t.x + (Math.random() - 0.5) * 16, e.t.y - 2, 4 + Math.random() * 24, 0);
      if (!e.left && !/salt|bloom|sapling/.test(e.t.k)) snd.fell(e.t.k);
    },
    felled: (e) => {
      const big = !/salt|bloom|sapling|log/.test(e.t.k),
        w = big ? e.t.way * 26 : 0;
      if (big) {
        snd.land(e.t.k);
        G.shake = 0.22;
      }
      for (let i = 0; i < (big ? 22 : 7); i++) D.puff(e.t.x + w + (Math.random() - 0.5) * (big ? 64 : 18), e.t.y + (Math.random() - 0.5) * 12, 3, i & 1);
      if (e.wood) {
        S.bag.wood = (S.bag.wood || 0) + e.wood;
        snd.rise(2);
        float(e.t.x, e.t.y - 20, `${e.wood} firewood`);
        if (!S.seen.wood) {
          S.seen.wood = 1;
          G.note = { s: 'Firewood. Bev’s got a fire that’s never been out, and she pays for it. Take it when you go in.', t: 7 };
        }
      }
      keep();
    },
    dusk: (e) => skyward(e),
    sell: (e) => {
      snd.ching();
      float(985, 484, step().o.load);
      if (!S.tour) keep();
      if (e.others) G.note = { s: `That’s the ute loaded. The other animals put in ${cash(e.others)} worth as well.`, t: 6 };
      else if (!S.tour && !game.quiet()) G.note = { s: 'That’s the ute loaded. ' + name(step().o.to) + ' will want that, in Mullock.', t: 7 };
    },
    cast: () => {
      snd.tock();
    },
    stands: () => snd.tick(4),
    shot: (e) => {
      hand.fire();
      snd.shot();
      G.shake = 0.22;
      for (let i = 0; i < 9; i++) D.puff(e.x + (Math.random() - 0.5) * 26, e.y, Math.random() * 5, 1);
      for (let i = 0; i < S.dogCount(); i++) S.dogs[i].hop = 0.3;
      if (!S.seen.shot) {
        S.seen.shot = 1;
        note('down', 6);
      }
      keep();
    },
    haul: () => {
      snd.tick(1);
      snd.grunt();
      hush(0.3);
    },
    let: () => note('let', 3),
    oldman: () => {
      note('oldman', 8);
      hush(2);
      keep();
    },
    lost: () => note('lost', 2),
    spook: () => snd.step(2),
    roo: (e) => {
      snd.thud();
      snd.ching();
      G.shake = 0.12;
      keep();
      for (let i = 0; i < 6; i++) D.puff(1006 + (Math.random() - 0.5) * 40, 526, 12, 1);
      G.card = { b: rooCard(e), t: 0 };
      if (S.tags >= P.TAGS && !S.downed.length) G.next = { id: 'tags', t: 5 };
    },
  };

  onStation.bolt = onStation.wrong;

  Object.assign(game, { pan, near, float, give, onStation });
};
