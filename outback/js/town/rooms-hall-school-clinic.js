// Outback: what’s in the hall, the school and the clinic. (How a room is written down: see rooms-main-street.js.)
P.parts.rooms.roomsHallSchoolClinic = (insides) => {
  const { line, R0, read, S, T, turn } = insides;

  Object.assign(R0, {
    hall: {
      w: 300,
      h: 156,
      wall: 'cream',
      floor: 'board',
      who: {},
      items: [
        ['stage', 150, 84, 176],
        ['honours', 34, 44],
        ['photos', 268, 40],
        ['piano', 210, 66],
        ['chairs', 70, 122],
        ['chairs', 118, 122],
        ['chairs', 182, 122],
        ['chairs', 230, 122],
        ['urn', 276, 94],
      ],
      hot: [
        [34, 82, 'read the honours board', () => read([...P.HONOURS, ...(S.done ? ['And in new paint: “Perseverance. Finest fleece in the country.”'] : [])])],
        [
          268,
          80,
          'look at the photographs',
          () =>
            line(
              turn('phot', [
                'The 1921 shearing. Forty men and a dog. The dog’s in focus.',
                'A dance, 1956. That’s Nell, at the back. She’s laughing at somebody.',
                'A flood. The hall’s an island. There’s a cow on the stage.',
              ]),
              'paper',
            ),
        ],
        [
          150,
          100,
          'stand on the stage',
          () => {
            T.me.y = 74;
            T.me.x = 150;
            T.me.face = 2;
            line(
              turn('stg', [
                'Rows of empty chairs. You clear your throat. It’s a good room.',
                'You say your own name. It sounds better in here.',
                'You do a bow. A chair creaks.',
              ]),
              'board',
            );
          },
        ],
        [276, 104, 'turn on the urn', () => line('It’ll be hot in about an hour. It’s been about an hour since 1968.', 'slosh')],
      ],
    },
    school: {
      w: 240,
      h: 146,
      wall: 'pink',
      floor: 'board',
      who: { ferris: [132, 98, 2] }, // beside the radio, not behind it: it’s taller than she is
      items: [
        ['black', 118, 44],
        ['bigmap', 48, 42],
        ['window', 206, 38],
        ['radio', 166, 104],
        ['globe', 34, 82],
        ['sdesk', 74, 122],
        ['sdesk', 112, 122],
        ['books', 220, 74],
        ['rug', 118, 138],
      ],
      hot: [
        [
          166,
          114,
          'say hello on the radio',
          () => {
            S.seen.air = 1;
            line(turn('air', P.RADIO), 'tock');
          },
        ],
        [
          34,
          92,
          'spin the globe',
          () =>
            line(
              turn('globe', [
                'Your finger lands on the sea.',
                'Your finger lands on the sea again. There’s a lot of it.',
                'Your finger lands here. Exactly here. You don’t tell anyone.',
                'Your finger lands on Peru. Morning, Peru.',
              ]),
              'whoomph',
            ),
        ],
        [
          118,
          78,
          'read the blackboard',
          () =>
            read([
              'Today',
              turn('bb', [
                'If Percy has 200 sheep and ten follow you, how many are pretending they didn’t hear?',
                '“Because it’s there” is not a reason. Discuss, by radio, one at a time.',
                'Spelling: perseverance. Hint: there is only one “severance” in it.',
              ]),
            ]),
        ],
        [62, 82, 'find yourself on the map', () => line('There’s a pin in Perseverance. It’s green. Everyone else’s is red.', 'tock')],
        [92, 130, 'sit at a desk', () => line('Carved into the lid: KIT WOZ ERE. And under it: SO WAS I.', 'tock')],
      ],
    },
    clinic: {
      w: 220,
      h: 140,
      wall: 'white',
      floor: 'tile',
      who: { tess: [142, 88, 2] },
      items: [
        ['eye', 106, 38],
        ['cabinet', 24, 70],
        ['bones', 52, 74],
        ['window', 176, 36],
        ['bed', 188, 104],
        ['scales', 80, 80],
        ['desk', 142, 104],
        ['chairs', 40, 120],
      ],
      hot: [
        [
          106,
          76,
          'read the eye chart',
          () => read(['The eye chart', 'P', 'E R', 'C Y I', 'S A L O', 'N G W A Y F', 'and then it’s too small, but you think it says “from anywhere”']),
        ],
        [
          80,
          90,
          'get on the scales',
          () =>
            line(
              turn('sc', [
                'Fine. More than when you came. It’s arms, mostly.',
                'Midge gets on too. Together you’re a small calf.',
                'You take your boots off. It’s the dirt that’s heavy.',
              ]),
              'tock',
            ),
        ],
        [
          52,
          84,
          'shake hands with the skeleton',
          () => line(turn('sk', ['He’s called Gary. He’s been waiting a while.', 'Gary’s got a new hat.', 'Good grip, Gary.']), 'tick'),
        ],
        [164, 112, 'have a sticking plaster', () => line('It’s got sheep on it. You weren’t even hurt.', 'paper')],
      ],
    },
  });
};
