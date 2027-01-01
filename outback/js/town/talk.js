// Outback: talking: who says what, handing over what you’ve brought, being paid, presents, and orders.
P.parts.town.talk = (town) => {
  const { ready, rec, S, T } = town;

  // ---------- talking ----------
  const FACE = { KIT: 'kit', POSY: 'posy' },
    lines = (id, arr) =>
      arr.flatMap((s) =>
        id === 'kids'
          ? s.split(/(?=KIT: |POSY: )/).map((q) => {
              const m = /^(KIT|POSY): (.*)$/.exec(q.trim()) || [0, 'KIT', q.trim()];
              return { face: FACE[m[1]], name: m[1] === 'KIT' ? 'Kit' : 'Posy', s: m[2] };
            })
          : [{ face: id, name: id === 'tiny' ? 'Tiny' : rec(id).name, s }],
      );

  T.lines = lines;

  T.talkTick = (dt, act) => {
    const q = T.talk;
    q.t += dt;
    if (act && q.t > 0.15) {
      q.i++;
      q.t = 0;
      if (q.i >= q.L.length) {
        T.talk = null;
        if (q.then) q.then();
      } else T.ev.push({ k: 'say', id: q.L[q.i].face });
    }
  };

  const say = (T.say = (id, arr, then) => {
    T.talk = { id, L: lines(id, arr), i: 0, t: 0, then };
    T.ev.push({ k: 'say', id });
  });

  // the work: hand over what's on the ute, or take on the next thing. Again and again gets a shorter word
  const AGAIN = [
    'Same again? Good. Here you are.',
    'Lovely. Put it with the others.',
    'You’re getting quick at this.',
    'I was just saying we were nearly out.',
    'That’s the good stuff. You can always tell.',
  ];

  T.gives = (id) => S.load.some((q) => S.step_[q.i].o.to === id);

  const kidsay = (id, s) => (id === 'kids' ? 'KIT: ' + s : s);

  function hand(q) {
    const id = q.id,
      big = T.big(),
      r = S.paid(id),
      o = S.step_[r.i].o,
      key = 'g' + r.i,
      first = !S.seen[key];
    S.seen[key] = 1;
    T.ev.push({ k: 'handed', v: r.v });
    q.told = 1;
    if (big) {
      say(id, o.thanks, () => {
        S.done = true;
        T.ev.push({ k: 'cheer' });
        T.talk = { id: 'bev', L: P.FINALE.flatMap(([w, s]) => lines(w, [s])), i: 0, t: 0, then: () => T.ev.push({ k: 'finish' }) };
      });
      return;
    }
    say(id, first ? o.thanks : [kidsay(id, AGAIN[(S.days + r.i) % AGAIN.length])]);
  }

  function deal(q) {
    if (!S.offer()) return;
    S.take_();
    T.ev.push({ k: 'bought', i: S.step + 1 });
    say(q.id, [kidsay(q.id, S.step + 1 < 4 ? 'Done. They’ll be out at your place in the morning.' : 'Done. It’ll be out at your place in the morning.')]);
  }

  T.deals = (id) => {
    const n = S.offer();
    return !!n && n.o.from === id;
  };

  const CAPS = [
    'Twelve! That’s the lot. That’s every one I’ve ever lost.',
    'I’ve only ever had four wheels. I don’t know what I was thinking.',
    'I said there was a reward. It’s this. It’s a hubcap. It’s the best one, though.',
  ];

  function chat(q) {
    const p = rec(q.id),
      e = T.fete;
    if (q.id === 'vern' && Object.keys(S.caps).length >= 12 && !S.seen.caps) {
      S.seen.caps = 1;
      say('vern', CAPS, () =>
        T.ev.push({ k: 'gift', p: { gift: ['cap', 'Vern’s best hubcap', 'It’s on the wall over the stove. When the sun comes in, it goes round the room.'] } }),
      );
      return;
    }
    // you had the light on the Old Man, and put it down
    if (q.id === 'gaz' && S.seen.oldman === 1) {
      S.seen.oldman = 2;
      say('gaz', [
        'Big old red, out past your dam? Big as a door? …And you put the light down.',
        'I’ve done that eleven times. That makes twelve, between us.',
      ]);
      return;
    }
    if (e && !q.told) {
      q.told = 1;
      say(q.id, [p.ev[e.k] || p.small[S.days % p.small.length]]);
      return;
    }
    const c = ready(p);
    if (c) {
      S.saw[q.id] = 1;
      S.chats[q.id] = (S.chats[q.id] || 0) + 1;
      const last = S.chats[q.id] === p.chats.length;
      say(q.id, c.t, last ? () => T.ev.push({ k: 'gift', p }) : null);
    } else say(q.id, [p.small[(S.days + (q.n = (q.n || 0) + 1)) % p.small.length]]);
  }

  // in a room or out in the street, it’s the same: business first if there’s any, and a chat if there isn’t
  T.chatTo = (p) => {
    if (T.room && T.room.car) T.train.chat(p);
    else if (T.big() && T.gives(p.id)) hand(p);
    else if (!T.trade(p)) chat(p);
  };

  T.order = () => {
    if (S.fix >= 6) {
      say('nance', ['That’s everything in it. You’ve finished the catalogue. Nobody’s ever finished the catalogue.']);
      return;
    }
    if (S.ordered) {
      say('nance', ['It’s on its way. He’ll be round tonight. Did you leave the sandwich?']);
      return;
    }
    town.order();
  };

  Object.assign(town, { lines, say, hand, chat, deal });
};
