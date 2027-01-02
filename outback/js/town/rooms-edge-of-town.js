// Outback: what’s in the church, the garage, the petrol station, Lou’s and the dugout. (How a room is written down: see rooms-main-street.js.)
P.parts.rooms.roomsEdgeOfTown = (insides) => {
  const { bench, go, line, R0, read, S, spend, T, turn, works } = insides;

  Object.assign(R0, {
    church: {
      w: 256,
      h: 172,
      wall: 'stone',
      floor: 'dark',
      dais: [62, 194, 92],
      who: {},
      items: [
        ['apse', 128, 0],
        ['glass', 128, 48],
        ['glass2', 32, 46],
        ['glass2', 224, 46],
        ['niche', 60, 50],
        ['hymns', 196, 50],
        ['banner', 92, 58],
        ['banner', 164, 58],
        ['plaque', 246, 40],
        ['colours', 128, 96],
        ['truss', 0, 0, 256],
        ['altar', 128, 82],
        ['candles', 84, 86],
        ['candles', 172, 86],
        ['flowers', 98, 88],
        ['flowers', 158, 88],
        ['organ', 32, 84],
        ['pulpit', 200, 98],
        ['rope', 240, 84],
        ['pillar', 11, 126],
        ['pillar', 245, 126],
        ['pew', 66, 118],
        ['pew', 190, 118],
        ['pew', 66, 138],
        ['pew', 190, 138],
        ['font', 40, 164],
        ['aisle', 128, 172],
      ],
      hot: [
        [
          236,
          92,
          'ring the bell',
          () => {
            T.rung = 1;
            go('snd', { s: 'bell' });
            line(
              turn('bell', [
                'It goes right out over the roofs. Somewhere, a dog answers.',
                'You can feel it in the floor.',
                'Birds go up off the roof. They come back. They’re used to it.',
              ]),
            );
          },
        ],
        [34, 96, 'try the organ', () => line('One long note. It’s been waiting in there a while.', 'organ')],
        [
          90,
          126,
          'sit down a while',
          () =>
            line(
              turn('sit', [
                'It’s cool in here. Nobody wants anything.',
                'Someone’s left a jumper on the pew. It’s got a name in it: “God. No, Doug.”',
                'The minister comes every fourth Sunday, if the road’s open. The flowers are fresh anyway.',
              ]),
            ),
        ],
        [66, 160, 'look in the font', () => line('Rainwater. It’s been blessed, and there’s a leaf in it.', 'splash')],
        [
          184,
          102,
          'stand in the pulpit',
          () =>
            line(
              turn('pul', [
                'You look out at the pews. The pews look back. You say, “Well.” It echoes.',
                'The sermon’s still there. It’s about sheep. They’re all about sheep.',
                'Somebody’s carved “TOO LONG” inside, where only the minister can see.',
              ]),
            ),
        ],
        [
          84,
          98,
          'light a candle',
          () => line(turn('cnd', ['You light one for Nell.', 'You light one for whoever had the place before.', 'You light one for rain.']), 'tock'),
        ],
        [128, 94, 'read the open book', () => line('It’s the visitors’ book. The last nine names are all Clarrie.', 'paper')],
      ],
    },
    garage: {
      w: 256,
      h: 150,
      wall: 'iron',
      floor: 'conc',
      who: { stav: [96, 128, 0] },
      items: [
        ['tools', 48, 44],
        ['workb', 48, 78],
        ['hoist', 164, 104],
        ['tyres', 236, 84],
        ['drum', 226, 130],
        ['drum', 242, 136],
        ['window', 236, 36],
        ['boatp', 112, 40],
      ],
      hot: [
        [164, 114, 'see about the ute', works],
        [
          48,
          88,
          'look at the bench',
          () =>
            line(
              turn('wb', [
                'Everything’s got an outline drawn round it. The outlines are full. There’s one shaped like a sandwich.',
                'A clock, in pieces, on a clean cloth. It’s the hall’s.',
                'A little brass propeller, polished. For the boat.',
              ]),
              'hammer',
            ),
        ],
        [112, 78, 'look at the plans', () => line('It’s a boat. We’re a very long way from any water. You don’t say so. He knows.', 'paper')],
        [226, 138, 'bang the drum', () => line('Bong.', 'boom')],
      ],
    },
    petrol: {
      w: 226,
      h: 142,
      wall: 'green',
      floor: 'check',
      who: { val: [160, 80, 2] },
      items: [
        ['window', 34, 38],
        ['bigmap', 88, 42],
        ['fridge', 130, 72],
        ['counter', 166, 96, 66],
        ['till', 146, 84],
        ['pies', 184, 84],
        ['cards', 38, 106],
        ['shelf', 203, 68, 3],
        ['rug', 112, 130],
      ],
      hot: [
        [
          166,
          106,
          'buy a pie, $2',
          () =>
            spend(2, () =>
              line(
                turn('pie', [
                  'Hot. Too hot. You were warned.',
                  'It’s mostly gravy. It’s mostly on you.',
                  'You give the corner to Midge. She’d already worked that out.',
                ]),
                'plop',
              ),
            ),
        ],
        [
          130,
          82,
          'open the fridge',
          () =>
            line(
              turn('fr', [
                'A blast of cold. You stand there as long as is polite.',
                'Four colours of drink. They all taste of blue.',
                'There’s a hat in it. “It’s forty-one out,” says Val.',
              ]),
              'open',
            ),
        ],
        [
          88,
          78,
          'look at the map',
          () => {
            const n = P.PLACES.filter((p) => S.seen['p_' + p.k]).length;
            line(
              n >= 12
                ? 'All twelve places. You’ve been to every one. Val gives you a nod.'
                : `Twelve little pencil crosses, off to the side of the road. You’ve found ${n}.`,
              'paper',
            );
          },
        ],
        [
          38,
          114,
          'spin the postcards',
          () =>
            line(
              turn('pc', [
                '“Greetings from Mullock.” It’s a photo of the sign.',
                '“Mullock by Night.” It’s black.',
                '“Wish You Were Here.” There’s nobody in it.',
              ]),
              'paper',
            ),
        ],
      ],
    },
    gems: {
      w: 220,
      h: 142,
      wall: 'stone',
      floor: 'dirt',
      who: { lou: [150, 88, 2] },
      items: [
        ['lamp', 110, 20],
        ['case', 44, 78, 0],
        ['case', 84, 78, 1],
        ['wheel', 178, 82],
        ['counter', 150, 104, 60],
        ['rocks', 24, 124],
        ['crates', 200, 122],
        ['rug', 110, 130],
        ['window', 190, 36],
      ],
      hot: [
        [150, 114, 'show Lou what you’ve found', bench],
        [
          64,
          88,
          'look in the glass case',
          () =>
            line(
              turn('case', [
                'Green in one light and red in the other. There’s no price on that one.',
                `You’ve had ${S.gems || 0} of yours through here. They’ve each got a little card, with “Percy” on it.`,
                'A fossil shell, turned to opal. It’s a hundred million years old, and it’s from round here. It was all sea.',
              ]),
              'tick',
            ),
        ],
        [
          24,
          132,
          'pick up a rock',
          () =>
            line(
              turn('rock', [
                'It’s a rock.',
                'It’s a rock. But you look at the back of it, too. That’s how it starts.',
                'There’s a thread of blue in it, thin as a hair.',
              ]),
              'tock',
            ),
        ],
      ],
    },
    dugout: {
      w: 256,
      h: 158,
      wall: 'dug',
      floor: 'dirt',
      dug: 1,
      who: {},
      items: [
        ['lamp', 122, 20],
        ['cave', 44, 42],
        ['tapestry', 84, 46],
        ['thermo', 176, 40],
        ['photos', 214, 50],
        ['bed', 46, 122],
        ['books', 100, 76],
        ['kettle', 146, 80],
        ['barrel', 184, 82],
        ['rocks', 222, 88],
        ['rtable', 166, 122],
        ['chair', 198, 122],
        ['crates', 226, 138],
        ['rug', 114, 126],
      ],
      hot: [
        [
          166,
          86,
          'look at the thermometer',
          () =>
            line(
              turn('th', [
                'Twenty-two degrees. It’s forty-one outside.',
                'Twenty-two degrees. It’s the same in July.',
                'Twenty-two. Somebody’s painted the needle on.',
              ]),
              'tick',
            ),
        ],
        [146, 90, 'see if the kettle’s warm', () => line('It’s warm. They can’t have gone far. There’s only the one tunnel.', 'cup')],
        [
          100,
          86,
          'look at the books',
          () =>
            line(
              turn('dg', [
                '“How to Find Opal.” Every page says: “Dig.”',
                'A diary. “Dug. Nothing.” “Dug. Nothing.” “Dug.” Then a drawing of somebody jumping.',
                '“Interior Decorating.” The chapter on windows has been torn out.',
              ]),
              'paper',
            ),
        ],
        [
          166,
          132,
          'read the note on the table',
          () =>
            read([
              'A note',
              'Gone down the hole. Sit as long as you like, it’s the only cool place for forty miles.',
              'If you want another room, there’s a pick behind the door. We were going to put in a wardrobe, and we found eleven hundred dollars.',
            ]),
        ],
        [24, 132, 'look at the wall', () => line('It’s all pick marks. Somebody made this whole room by hand, and then hung up a picture.', 'tock')],
      ],
    },
  });

  T.ROOMS = R0;
};
