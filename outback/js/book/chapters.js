// Outback: what’s in the diary, chapter by chapter, each a list of blocks.
P.parts.book.chapters = (diary) => {
  const { A, R, S, T, ui, X } = diary;

  const B = { on: false, i: 0, sheets: [], t: 0 },
    { RED, FAINT, INK } = ui,
    H = (s) => ({ s, c: RED }),
    F = (s) => ({ s, c: FAINT }),
    pic = (h, f) => ({ t: 'pic', h, f }),
    name = (id) => (id === 'kids' ? 'Kit and Posy' : P.FOLK.find((p) => p.id === id).name),
    met = (p) => P.about(p, S);

  // a grid of small things with a line of writing under or beside each
  diary.inner = 300;

  const grid = (L, min, h, f) => {
    const n = Math.max(1, Math.floor(diary.inner / min));
    return Array.from({ length: Math.ceil(L.length / n) }, (_, r) => ({
      t: 'pic',
      after: 0,
      h: () => h,
      f: (g, x, y, w, box) => {
        const cw = (w / n) | 0;
        L.slice(r * n, r * n + n).forEach((q, i) => f(g, q, x + i * cw, y, cw, box, r * n + i));
      },
    }));
  };

  const small = (g, s, x, y, w, col, box, rows = 2) =>
    ui
      .wrap(s, w)
      .slice(0, rows)
      .forEach((l, i) => ui.ink(g, l, x, y + i * 11, col, box));

  const beast = [() => A.sheep[0].get(0, 'stand', 0), () => A.cow[0].stand[0], () => A.emu.stand[0], () => A.camel.stand[0]];

  const CH = {
    Bag: null, // js/book/bag.js
    Today: () => {
      const d = S.yd(),
        nx = S.step < 19 && !S.done ? S.step_[S.step + (S.bought ? 2 : 1)] : null,
        ev = S.today && !S.been[S.today.k] ? S.today : null,
        L = [H(`${P.dateOf(S.days)}.`)];
      const j = X.job();
      L.push({ s: 'The job: ' + j[0][0].toLowerCase() + j[0].slice(1) + (j[1] ? ` (${j[1]})` : '') + '.' });
      L.push({
        s: S.load.length
          ? `In the ute: ${[...new Set(S.load.map((q) => `${S.step_[q.i].o.load} for ${name(S.step_[q.i].o.to)}`))].join(', ')}. That’s worth ${X.cash(S.worth())}.`
          : 'There’s nothing in the ute.',
      });
      if (S.bought) L.push({ s: `Coming in the morning: ${S.step_[S.step + 1].buy.replace(/^\S+ (on )?/, '').replace(/^to /, '')}.` });
      else if (nx)
        L.push({
          s: `Next: ${nx.buy[0].toLowerCase() + nx.buy.slice(1)}. ${name(nx.o.from)} can help with that, for ${X.cash(nx.cost)}. You’ve got ${X.cash(S.money)}.`,
        });
      else if (S.done) L.push({ s: 'Next: whatever you like.' });
      else L.push({ s: 'Next: Duchess’s fleece. That’s the last thing on Nell’s list.' });
      if (ev) L.push({ s: `In town today: ${ev.name[0].toLowerCase() + ev.name.slice(1)}.` });
      if (S.cut) L.push({ s: 'The creek’s over the road at the floodway. You can’t get to town till it drops.' });
      else if (S.creek > 1.2) L.push({ s: 'The creek’s up at the floodway. You can get through, if you take it slowly.' });
      if (S.letter()) L.push({ s: 'There’s a letter from Nell in the mailbox.' });
      if (S.fix < 6) L.push(F(`Nance’s catalogue: ${P.FIXES[S.fix].name}, ${X.cash(T.price())}${S.ordered ? '. It’s ordered' : ''}.`));
      return L;
    },
    Year: () => {
      const d = S.yd(),
        past = S.days > P.YEAR;
      return [
        H('Forty working mornings'),
        pic(
          () => 74,
          (g, x, y, w, box) => {
            const c = Math.min(30, (w / 10) | 0),
              x0 = (x + (w - c * 10) / 2) | 0;
            for (let i = 0; i < 40; i++) {
              const a = x0 + (i % 10) * c,
                b = y + ((i / 10) | 0) * 18,
                e = P.EVENTS[i + 1],
                on = i + 1 === d,
                gone = i + 1 < d;
              g.fillStyle = on ? '#b4452f' : '#c9a987';
              g.fillRect(a, b, c - 2, 16);
              g.fillStyle = on ? '#fff6e0' : gone ? '#e6d2a8' : '#fbf1da';
              g.fillRect(a + 1, b + 1, c - 4, 14);
              if (e) {
                g.fillStyle = '#e2b85a';
                g.fillRect(a + 1, b + 11, c - 4, 4);
              }
              if (P.WET[i + 1] && gone) {
                g.fillStyle = '#7f9ab0';
                g.fillRect(a + c - 8, b + 3, 3, 4);
              }
              ui.ink(g, String((i % 10) + 1), a + 4, b + 3, gone ? FAINT : INK, box);
            }
          },
        ),
        F('A row for each season: autumn, winter, spring, summer. Yellow: something on in town. Blue: it rained.'),
        ...Object.entries(P.EVENTS).map(([k, e]) => ({
          s: `${e.name}: ${S.been[e.k] ? 'you were there.' : +k < d || past ? 'it went on without you.' : +k === d ? 'today.' : P.dateOf(+k) + '.'}`,
          c: S.been[e.k] ? FAINT : INK,
          after: 2,
        })),
      ];
    },
    Place: () => {
      const n = S.step + (S.bought || S.done ? 1 : 0);
      return [
        H('What Perseverance makes'),
        ...grid(
          S.step_.map((s, i) => [s, i]),
          94,
          27,
          (g, [s, i], x, y, w, box) => {
            const on = i <= S.step,
              im = beast[s.k]();
            g.globalAlpha = on ? 1 : 0.22;
            g.drawImage(
              im,
              0,
              0,
              im.width,
              Math.min(im.height, 22),
              x + 18 - (im.width >> 1),
              y + 22 - Math.min(im.height, 22),
              im.width,
              Math.min(im.height, 22),
            );
            g.globalAlpha = 1;
            small(g, on ? s.sells.replace(/^the /, '') : i === n ? 'next' : '. . .', x + 39, y + 3, w - 40, on ? INK : FAINT, box);
          },
        ),
        {
          s: `${[0, 1, 2, 3]
            .map((k) => [S.heads(k), ['sheep', 'cows', 'emus', 'camels'][k]])
            .filter((q) => q[0])
            .map((q) => q.join(' '))
            .join(', ')}. ${['', 'One dog: Midge', 'Two dogs: Midge and Pip', 'Three dogs: Midge, Pip and Diesel'][S.dogCount()]}.`,
        },
        {
          s: [
            'The country’s bare. It’ll come back, if it’s rested.',
            'There’s some saltbush coming back.',
            'It’s greener inside your fence than out.',
            'There’s young mulga up. Nobody’s seen that in years.',
            'You can see your fence line from the air.',
          ][Math.min(4, (S.land * 5) | 0)],
        },
      ];
    },
    Town: () => [
      H('Everybody'),
      ...grid(P.FOLK.filter(met), 104, 31, (g, p, x, y, w, box) => {
        const n = S.chats[p.id] || 0,
          m = p.chats.length,
          im = p.id === 'kids' ? A.folk.kit[2][1] : A.folk[p.id][2][1];
        g.drawImage(im, x + 9 - (im.width >> 1), y + 27 - im.height);
        small(g, name(p.id), x + 22, y + 4, w - 24, n >= m ? RED : INK, box, 1);
        for (let i = 0; i < m; i++) {
          g.fillStyle = i < n ? '#c9543c' : '#dcc6a0';
          g.fillRect(x + 22 + i * 7, y + 17, 5, 4);
          g.fillRect(x + 23 + i * 7, y + 21, 3, 1);
        }
      }),
      F('A mark for every good talk. When they’re all in, there’s something for the house.'),
    ],
    Road: () => {
      const n = Object.keys(S.caps).length;
      return [
        H('Between here and Mullock'),
        pic(
          (w) => Math.round((w * R.H) / R.W) + 2,
          (g, x, y, w, box) => {
            const k = w / R.W,
              h = R.H * k,
              dot = (a, b, c, r = 1) => {
                g.fillStyle = c;
                g.fillRect(Math.round(x + a * k) - (r >> 1), Math.round(y + b * k) - (r >> 1), r, r);
              };
            g.fillStyle = '#ecd3a0';
            g.fillRect(x, y, w, h | 0);
            for (let b = 0; b < R.H; b += 12) dot(R.creek(b), b, '#a9bcc0', 2);
            for (let j = -1; j <= 1; j += 0.06)
              for (let i = -1; i <= 1; i += 0.03) if (i * i + j * j < 1) dot(R.LAKE.x + i * R.LAKE.a, R.LAKE.y + j * R.LAKE.b, '#fbf1da', 2);
            for (const t of [...R.tracks, ...(S.tip.gate ? [R.dotTrack] : [])]) for (let i = 0; i < t.length; i += 7) dot(...t[i], '#c9a070');
            for (const q of R.main) dot(...q, '#a5583c', 2);
            for (const p of P.PLACES)
              if (S.seen['p_' + p.k]) {
                dot(p.x, p.y, '#6b2f2a', 5);
                dot(p.x, p.y, '#f0cf4a', 3);
              } else dot(p.x, p.y, '#c9a070', 2);
            for (const [s, a] of [
              ['Percy', 2],
              ['Mullock', w - ui.wide('Mullock') - 2],
            ])
              ui.ink(g, s, Math.round(x + a), Math.round(y + (a < 9 ? 1180 : 1080) * k) - 13, INK, box);
          },
        ),
        {
          s: ((L) =>
            L.length
              ? `${L.length} of 12 places: ${L.map((p) => p.name.replace(/^The /, 'the ')).join(', ')}.`
              : 'There are twelve places off to the side. Vern knows them all. He isn’t saying.')(P.PLACES.filter((p) => S.seen['p_' + p.k])),
        },
        pic(
          () => 20,
          (g, x, y, w) => {
            for (let i = 0; i < 12; i++) {
              const a = x + 8 + i * Math.min(20, (w - 16) / 12);
              for (let j = -6; j <= 6; j++) {
                const q = Math.round(Math.sqrt(1 - (j / 6.5) ** 2) * 6);
                g.fillStyle = i < n ? '#6e717a' : '#dcc6a0';
                g.fillRect((a - q) | 0, y + 9 + j, q * 2 + 1, 1);
                if (i < n && Math.abs(j) < 5) {
                  g.fillStyle = j < 0 ? '#fffdf4' : '#c3c5c4';
                  g.fillRect(((a - q) | 0) + 2, y + 9 + j, q * 2 - 3, 1);
                }
              }
            }
          },
        ),
        {
          s: n ? `${n} of Vern’s 12 hubcaps.${n === 12 && !S.seen.caps ? ' He’ll want to know.' : ''}` : 'Vern’s been losing hubcaps on this road since 1980.',
        },
        H('The roo book'),
        ...P.ROOS.map((q, i) => ({
          s: S.book[i] ? `${q.name}: your biggest is ${Math.round(S.book[i])} kg` : `${['One', 'Another', 'A third', 'A very big one'][i]} you haven’t got yet`,
          c: S.book[i] ? INK : FAINT,
          after: 1,
        })),
        ...(S.seen.oldman ? [{ s: 'The Old Man of the back paddock: seen, and let be' }] : []),
      ];
    },
    Letters: () =>
      S.read
        ? Array.from({ length: S.read }, (_, i) => X.letter(i)).flatMap((L, i) => (i ? [{ t: 'rule' }, ...L] : L))
        : [F('None yet. Vern’s got a shoebox of them.')],
    Help: () => [
      H('Every day'),
      {
        s: 'Whistle up the animals and walk them through the yard to the fresh paddock. The ones that are ready turn off into the shed. Do them by hand, press what you get, and carry it out to the ute.',
      },
      { s: 'Sheep follow you till they’re through. To let them go, whistle again when there’s nobody else near enough to hear.' },
      { s: 'Drive it to Mullock when you like. Whoever wants it will pay you. When you can afford the next thing, somebody in town will have it.' },
      {
        s: 'If you’ve an afternoon to spare, there’s the opal field, at the far end of town. Dig, and wash what comes up. Lou will tell you if it’s anything.',
      },
      { s: 'The day ends when you go to bed.' },
      H('Keys'),
      { t: 'keys', k: ['W', 'A', 'S', 'D'], col: 76, s: 'walk. The arrows work too' },
      { t: 'keys', k: ['Shift'], col: 76, s: 'hold it to run' },
      { t: 'keys', k: ['LMB'], col: 76, s: 'left click: use what you’re holding, wherever you’re pointing' },
      { t: 'keys', k: ['RMB'], col: 76, s: 'right click: doors, people, animals, and anything else in front of you' },
      { t: 'keys', k: ['1', String(P.TOOLS.length)], col: 76, s: 'pick what to hold. Tab and the mouse wheel go along the row' },
      { t: 'keys', k: ['E'], col: 76, s: 'your bag, and everything behind the tabs' },
      { t: 'keys', k: ['M'], col: 76, s: 'the map' },
      { t: 'keys', k: ['T'], col: 76, s: 'try out the weather, the seasons and the time of day' },
      { t: 'keys', k: ['-', '='], col: 76, s: 'music down, and up' },
      H('In the ute'),
      { t: 'keys', k: ['W', 'S'], col: 76, s: 'go, and stop. Hold S to back up' },
      { t: 'keys', k: ['A', 'D'], col: 76, s: 'turn the wheel' },
      { t: 'keys', k: ['Space'], col: 76, s: 'the handbrake. That’s all it does now' },
      { t: 'keys', k: ['RMB'], col: 76, s: 'right click: pull over, or stop for somebody' },
      { t: 'keys', k: ['H'], col: 76, s: 'the horn' },
      H('No mouse?'),
      { t: 'keys', k: ['C', 'X'], col: 76, s: 'the same as left click and right click' },
      F('Click down here for the settings.'),
    ],
  };

  Object.assign(diary, { B, FAINT, INK, pic, CH });
};
