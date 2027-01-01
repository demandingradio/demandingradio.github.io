// Outback: the notes that come up as you go (NOTES), and what’s written on every card: letters, the board, the year, the stove, the end.
P.parts.game.wordsCards = (game) => {
  const { cash, errand, low, name, S, step, ui } = game;

  const NOTES = {
    busy: 'Mind. There’s still some in the yard.',
    duchess: 'The dark one’s Duchess. She goes last.',
    cow: 'Cows don’t follow. Get in behind and push.',
    emu: 'Emus bolt if you walk up to them. Stand off, and send the dog.',
    camel: 'A camel goes when you’ve asked, and stops when you wander off. Stay with it.',
    roos: 'The roos are out. Walk up slowly with the light, if you’ve a mind to. Three tags a night.',
    fish: 'Hold left click to lift the light. Let go to drop it. Keep it on the roo till it stands.',
    shoot: 'It’s standing. Click once to shoot. Or walk off, and leave it be.',
    oldman: 'It’s the Old Man. He looked straight down the light at you. You put it down.',
    let: 'You put the light down. It had a scratch, and went.',
    down: 'A clean shot. Tag it, and bring it in to the ute.',
    lost: 'It hopped off.',
    tags: 'That’s your three tags for tonight.',
    wrong: 'wrong way!',
    bolt: '!',
    cut: 'The road’s under water. Give it a day or two.',
    rain: 'It’s raining.',
    letter: 'There’s a letter in the mailbox.',
    later: 'You needn’t go to town every day. It’ll keep in the ute.',
    sit: 'Right click to get up',
    bad: 'The music’s off. The sheep aren’t.',
    dayskip: 'Test key: that’s the day done.',
    loose: 'They’ll follow you anywhere. To let them go, whistle again when there’s nobody else near enough to hear.',
    visit: 'There’s somebody in the yard.',
    visitor: 'There’s somebody at your door.',
    dusk: 'The sun’s going. Your bed’s in the house, when you want it.',
    late: 'It’s very late. Midge has gone to look at the bed.',
    ramp: 'The woolly ones peel off into the shed. The rest are walking to the grass.',
    rampbig: 'A few of them turn off into the shed. That’s your next job.',
    fuel: 'The needle’s nearly on empty. If it runs out, you’ll stop where you are. Val’s got the pumps, in Mullock.',
    noskip: 'There isn’t the petrol in it for that. You’ll have to drive, and see how far you get.',
    piano: 'Bev’s stopped wiping the bar. She’s not looking at you. She’s listening.',
    flatpiano: 'It’s a bit out. It’s been a bit out since 1974.',
    pat: [
      'She leaned on your leg.',
      'She rolled over. It’s a trap. You fell for it.',
      'She put one paw on your boot, and left it there.',
      'Her whole back end went.',
    ],
    far: 'It’s a long way. There’s a bit more than half a tank in it, there and back.',
    farcut: 'The river’s been over this road since the wet. You won’t get through, but you can go and have a look.',
    closed: 'Road closed. The river took the bridge. There’s timber for a new one, and a board about it outside Mullock Hall.',
    building: 'Road closed. But there’s a bit more bridge than there was.',
    opened: 'You’re through the ribbon. Doug had a speech. He’s cheering instead.',
    drive: 'W goes, S stops and backs up, A and D steer. Space is the handbrake. H is the horn.',
    horn: 'Something’s crossing. H is the horn.',
    road: 'The road’s back that way.',
    vern: [
      'Vern lifted one finger off the wheel.',
      'One finger, off the wheel. You lifted one back.',
      'Two fingers today. Something good must have happened.',
      'Vern slowed right down, found he had nothing to say, and drove on.',
      'You both lifted a finger at the same moment. That’s about as close as it gets.',
      'Vern had his hat up on the dash, and his window down, and was singing.',
      'One finger. You’d miss it, if it wasn’t there.',
      'Vern lifted his whole hand. Then he looked at it, and put it back.',
    ],
    gate: 'Dot and Merv’s gate. It’s chained. You don’t know them well enough yet.',
    gateopen: 'Dot’s left the gate open. It’s a short cut.',
    diary: 'E opens your pockets and the diary, any time. M is the map.',
  };

  const rooCard = (e) => [
    { s: P.ROOS[e.t].name, c: ui.RED },
    { s: `${e.kg} kg. The chiller pays ${cash(e.value)}.` + (e.first ? ' Your first of these.' : e.best ? ' Your biggest yet.' : '') },
  ];

  const PRICE = [
    ['Wool’s', 'Cattle are', 'Emus are', 'Camels are'],
    ['fetching a good price today.', 'down today. Doug says he saw it coming.'],
  ];

  const ARRIVE = {
    1: 'The cows came off the truck looking unimpressed.',
    2: 'Twelve emus. Everyone says they’re the future.',
    3: 'Three camels, on loan. They haven’t agreed to anything.',
    4: 'The sorting table’s in the shed. It’s very level. Stav checked it with an egg.',
    5: 'Forty bags of feed, and a brother-in-law. The calves can take their time now.',
    6: 'Nance’s sacks are on the fence. The emus have already dropped enough for one.',
    7: 'The cart’s in the yard. The lead camel’s walked round it twice.',
    8: 'The loom’s in the shed. It takes up most of the shed.',
    9: 'Dot’s mother’s churn is on the bench. It’s heavier than Dot let on.',
    10: 'Gaz’s bench has come, with every tool on its own hook.',
    11: 'The soap kettle’s here. It’s the size of a bath. It may have been a bath.',
    12: 'The ram’s arrived. He does look like a bishop.',
    13: 'It’s show day for the cattle. Somebody’s brushed them. It wasn’t you.',
    14: 'The hatcher’s humming in the shed. It’s got a dodgy lid.',
    15: 'It’s the Camel Cup. The lead camel knows. It’s been standing side on all morning.',
    16: 'Clarrie’s maps are on the table. He’s marked the good places to be quiet.',
    17: 'The Big Emu is up. You can see it from the highway.',
    18: 'The champion bull has his own opinion of the paddock.',
    19: 'Today it’s Duchess. She’ll go last, of course.',
  };

  const nightCard = () => {
    const d = S.yd(),
      k1 = S.step_[S.idx()].k,
      p = S.price[k1],
      one = S.dayOf() === 1,
      line =
        P.MORNINGS[d] && (S.days <= P.YEAR || !/year\.|trucks/.test(P.MORNINGS[d]))
          ? P.MORNINGS[d]
          : 'The ' + ['Windmill', 'Dam'][S.from] + ' Paddock’s eaten down again.';
    return [
      { s: `${P.dateOf(S.days)}`, c: ui.RED },
      ...(one && S.days > 1 ? [{ s: P.TURNS[S.season()] }] : []),
      { s: line },
      ...(S.fixed ? [{ s: P.FIXES[S.fix - 1].done }] : []),
      ...S.news.map((s) => ({ s })),
      ...(S.turn === 0 && S.step ? [{ s: ARRIVE[S.step] || 'Today: ' + step().sells + '.' }] : []),
      ...(S.today && !S.been[S.today.k] ? [{ s: S.today.call }] : p > 1.11 || p < 0.9 ? [{ s: PRICE[0][k1] + ' ' + PRICE[1][p > 1 ? 0 : 1] }] : []),
    ];
  };

  const STOVE = [
      'Toast. You had it standing up.',
      'The kettle’s on. It’s always on. That’s the point of a stove.',
      'Something’s in the oven. It might be a fruitcake. It might be a brick.',
    ],
    CAMP = 'A camp stove and one saucepan. It does two things: cold, and burnt.';

  const letterOf = (i) => [{ s: `“${P.LETTERS[i].on}”`, c: ui.FAINT }, ...P.LETTERS[i].t.map((s) => ({ s }))],
    friends = () => P.FOLK.filter((p) => (S.chats[p.id] || 0) >= p.chats.length),
    capsN = () => Object.keys(S.caps).length;

  const yearCard = () => [
    { s: 'A year at Perseverance', c: ui.RED },
    { s: `${S.days} working days. ${Math.round(S.walked).toLocaleString('en')} animals through one gate.` },
    {
      s: `${S.chores} odd jobs. ${S.book.filter(Boolean).length} of 4 sorts of roo in the book. ${P.PLACES.filter((p) => S.seen['p_' + p.k]).length} of 12 places off the road, and ${capsN()} of 12 hubcaps.`,
    },
    {
      s: `${friends().length} of ${P.FOLK.length} good friends. ${['The roof still leaks', 'The roof’s sound', 'The door’s green', 'There are two chairs on the verandah', 'The lemon tree’s alive', 'The stove’s lit', 'The lights are on'][S.fix]}.`,
    },
    { s: 'One very fine fleece.' },
    { s: 'There’s no more to finish. There’s plenty more to do. Nobody’s in a hurry.' },
  ];

  const boardCard = () => {
    const n = !S.done && S.step < 19 ? S.step_[S.step + 1] : null;
    return [
      { s: 'The noticeboard', c: ui.RED },
      {
        s: S.done
          ? 'Nell’s list. Every line’s crossed off. Somebody’s written “Good” at the bottom.'
          : S.bought
            ? `${n.buy}: done. It’s coming in the morning.`
            : n
              ? `Next on Nell’s list: ${low(n.buy)}. See ${name(n.o.from)} in Mullock, with ${cash(n.cost)}.`
              : 'The last line on Nell’s list just says “Duchess”.',
      },
      { s: S.load.length ? `In the ute: ${cash(S.worth())} worth. ${errand()}.` : 'There’s nothing in the ute.' },
    ];
  };

  const CARDS = {
    board: boardCard,
    photos: () => [
      { s: 'The wall of photos', c: ui.RED },
      {
        s:
          S.step || S.done
            ? `Everything you’ve got going: ${S.step_
                .slice(0, S.step + (S.done ? 1 : 0))
                .map((q) => q.sells)
                .join(', ')}.`
            : 'There’s one of the farm, and nineteen nails.',
      },
    ],
    calendar: () => {
      const d = S.yd(),
        nx = Object.keys(P.EVENTS)
          .map(Number)
          .find((e) => e > d || (e === d && !S.been[P.EVENTS[e].k]));
      return [
        { s: P.dateOf(S.days), c: ui.RED },
        {
          s: nx
            ? `${P.EVENTS[nx].name}: ${nx === d ? 'today' : nx - d === 1 ? 'next time you’re up' : `in ${nx - d} working days`}.`
            : 'Nothing on. Somebody’s written “Good” next to it.',
        },
      ];
    },
    shelf: () => {
      const L = friends();
      return L.length ? L.flatMap((p) => [{ s: p.gift[1], c: ui.RED }, { s: p.gift[2] }]) : [{ s: P.SHELFLINE }];
    },
    stove: () => [{ s: S.fix >= 5 ? STOVE[S.days % 3] : CAMP }],
    tin: () => (S.read ? Array.from({ length: S.read }, (_, i) => letterOf(i)).flat() : [{ s: 'An empty biscuit tin. It says LETTERS on the lid, in pen.' }]),
  };

  const FINISH = [
    { s: 'The finest fleece in the country', c: ui.RED },
    { s: 'It was Duchess. It was always going to be Duchess. She’d been standing at the back of the line since your first morning.' },
    { s: 'That’s a year. Perseverance is yours now, properly. Stay as long as you like.' },
  ];

  Object.assign(game, { NOTES, rooCard, PRICE, ARRIVE, nightCard, letterOf, yearCard, boardCard, CARDS, FINISH });
};
