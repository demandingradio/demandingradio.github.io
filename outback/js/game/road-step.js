// Outback: what comes of what happens on the road (T.road.ev).
P.parts.game.roadStep = (game) => {
  const { card, G, mus, note, S, snd, T, ui } = game;

  // what happens on the road
  let shyT = 0;

  function road() {
    for (const e of T.road.ev.splice(0)) {
      const p = Math.max(-1, Math.min(1, ((e.x ?? T.road.x) - T.road.x) / (game.vw * 0.5)));
      if (e.k === 'horn') snd.horn();
      else if (e.k === 'thud') {
        snd.thud();
        G.shake = 0.2;
      } else if (e.k === 'squeal') snd.squeal();
      else if (e.k === 'flood') {
        snd.splash();
        G.note = { s: 'It’s too deep. The ute stops by itself, which is very sensible of it. The water will drop once the rain’s gone.', t: 7 };
      } else if (e.k === 'river') {
        snd.splash();
        G.note = {
          s: 'It’s too deep, and it isn’t going down. The ute stops by itself. You can see the road coming out of the water on the other side.',
          t: 7,
        };
      } else if (e.k === 'closed') note(S.works ? 'building' : 'closed', 8);
      else if (e.k === 'opened') {
        snd.cheer();
        snd.horn();
        setTimeout(() => snd.cheer(), 1700);
        mus.play('finale', { again: true });
        note('opened', 9);
      } else if (e.k === 'birds') {
        // half as loud as they were, and not as many of them at it
        // (crows go up without a word, till there’s a real recording of one)
        if (e.b === 'galah') for (let i = 0; i < 3; i++) setTimeout(() => snd.galah(p, 0.3), i * 170);
      } else if (e.k === 'shy') {
        if (performance.now() - shyT > 420) {
          shyT = performance.now();
          ({
            sheep: () => snd.baa(p, 0.3),
            goat: () => snd.baa(p, 0.3, 1.5),
            cow: () => snd.moo(p, 0.35),
            emu: () => snd.boom(p, 0.5),
            camel: () => snd.groan(p, 0.35),
            roo: () => snd.step(1.6),
          })[e.b]();
        }
      } else if (e.k === 'vern') {
        snd.horn();
        note('vern', 3.5);
      } else if (e.k === 'cap') {
        snd.money(e.n === 12);
        G.note = {
          s:
            e.n === 1
              ? 'A hubcap. It’s Vern’s. It’s always Vern’s.'
              : e.n === 12
                ? 'That’s all twelve! Vern will want to know.'
                : `Another of Vern’s hubcaps. That’s ${e.n} of 12.`,
          t: 4.5,
        };
      } else if (e.k === 'dry') game.strand();
      else if (e.k === 'dotgate') {
        snd.tock();
        note('gate', 5);
      } else if (e.k === 'place') {
        T.road.v = 0;
        T.road.vx = T.road.vy = 0;
        S.seen['p_' + e.p.k] = 1;
        snd.paper();
        card([{ s: e.p.name, c: ui.RED }, ...e.p.line.map((s) => ({ s }))]);
      } else if (e.k === 'lift') {
        snd.door();
        if (e.l.help) snd.make();
      } else if (e.k === 'say') snd.blip(P.FOLK.findIndex((q) => q.id === e.id || (/kit|posy/.test(e.id) && q.id === 'kids')));
    }
  }

  Object.assign(game, { road });
};
