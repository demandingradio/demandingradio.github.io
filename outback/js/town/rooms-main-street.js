// Outback: what’s in the store, the agent’s and the pub, and what you can put your hands on there. items: [what, x, y, more]. hot: [x, y, what the button says, what it does].
P.parts.rooms.roomsMainStreet = (insides) => {
  const { cash, line, read, S, spend, T, turn } = insides;

  const R0 = {
    store: {
      w: 276,
      h: 150,
      wall: 'cream',
      floor: 'board',
      who: { nance: [206, 82, 2] },
      items: [
        ['shelf', 34, 68, 0],
        ['shelf', 78, 68, 1],
        ['pigeon', 128, 66],
        ['window', 168, 38],
        ['calendar', 196, 34],
        ['shelf', 240, 68, 2],
        ['counter', 206, 98, 74],
        ['till', 180, 86],
        ['jar', 214, 85],
        ['sacks', 28, 126],
        ['stand', 92, 118],
        ['barrel', 252, 134],
        ['rug', 138, 136],
      ],
      hot: [
        [206, 108, 'ask about the catalogue', () => T.order()],
        [
          56,
          78,
          'look at the shelves',
          () =>
            line(
              turn('tins', [
                'Tinned peaches, tinned pears, tinned “fruit”.',
                'Forty tins of beetroot. You feel watched.',
                'One birthday candle. It’s a 7.',
                'Boot polish, next to the jam. The labels are the same colour.',
              ]),
              'tock',
            ),
        ],
        [128, 78, 'look in the pigeonholes', () => read(['Post', turn('post', P.POSTCARDS)])],
        [92, 126, 'spin the hat stand', () => line('One hat. It’s been tried on by everybody.', 'whoomph')],
        [238, 108, 'take a jelly baby, 5c', () => line(turn('jelly', ['Red. Good.', 'Green. Fine.', 'Black. You put it back. She saw you.']), 'plop')],
      ],
    },
    agent: {
      w: 236,
      h: 146,
      wall: 'blue',
      floor: 'board',
      who: { doug: [156, 88, 2] },
      items: [
        ['board', 118, 42, 0],
        ['cabinet', 24, 72],
        ['cabinet', 44, 72],
        ['window', 200, 38],
        ['desk', 156, 106],
        ['chair', 72, 104],
        ['fleeces', 210, 78],
        ['barrel', 214, 128],
        ['rug', 118, 134],
      ],
      hot: [
        [
          118,
          78,
          'read the price board',
          () =>
            read([
              'Today’s prices',
              ...S.step_
                .slice(Math.max(0, S.step - 2), S.step + 2)
                .map((s, i, L) => `${s.sells.replace(/^the /, '').replace(/^./, (c) => c.toUpperCase())}: ${cash(s.pays)}`),
              'Somebody has written “for now” underneath.',
            ]),
        ],
        [
          34,
          82,
          'open the filing cabinet',
          () =>
            line(
              turn('files', [
                'Under N, for Nell: one sheet of paper. It says, “She knows.”',
                `Under P, for Percy: you’ve sold ${cash(S.earned)} so far. He’s underlined it.`,
                'Under C, for Chair: eleven drafts.',
              ]),
              'open',
            ),
        ],
        [72, 112, 'look at the chair', () => line('It’s the chair from the poem. You don’t sit in it.', 'tock')],
        [
          210,
          88,
          'feel the wool samples',
          () =>
            line(turn('wool', ['Fine. Soft as anything.', 'This one’s yours. You’d know it anywhere now.', 'This one’s a jumper. It’s Doug’s.']), 'whoomph'),
        ],
      ],
    },
    pub: {
      w: 328,
      h: 172,
      wall: 'brick',
      floor: 'dark',
      who: { bev: [90, 80, 2] },
      items: [
        ['pubwall', 0, 0, 328],
        ['bottles', 90, 40],
        ['window', 262, 44],
        ['darts', 222, 46],
        ['ceil', 0, 0, 328],
        ['stubbies', 14, 86],
        ['bar', 90, 98, 140],
        ['fire', 184, 72],
        ['piano', 262, 78],
        ['pstool', 262, 88],
        ['pokie', 308, 84],
        ['bstool', 40, 108],
        ['bstool', 66, 108],
        ['bstool', 114, 108],
        ['bstool', 140, 108],
        ['rug', 186, 102],
        ['rtable', 200, 128],
        ['jar', 128, 86],
        ['pies', 146, 86],
        ['barmat', 70, 0],
        ['kegs', 24, 138],
        ['barrel', 238, 168],
        ['sacks', 24, 166],
        ['crates', 306, 170],
        ['lunch', 84, 148],
        ['pstool', 56, 146],
        ['pstool', 112, 146],
        ['pool', 270, 150],
      ],
      hot: [
        [
          262,
          94,
          'play the piano',
          () => {
            T.keys = { t: 0, n: 0 };
            T.me.x = 262;
            T.me.y = 88;
            T.me.face = 3;
          },
        ],
        [222, 84, 'play darts', () => T.oche()],
        [
          166,
          108,
          'have a lemonade, $4',
          () =>
            spend(4, () =>
              line(
                turn('lem', [
                  'Cold. That’s all you wanted.',
                  'It’s got a little umbrella in it. Bev won’t discuss it.',
                  'You drink it in one go. So does everybody.',
                ]),
                'cup',
              ),
            ),
        ],
        [308, 94, 'put a dollar in', () => T.pull()],
        [
          16,
          98,
          'look up',
          () =>
            line(
              turn('up', [
                'Two hundred hats. Everybody who left one said they’d be back for it.',
                'There’s a thong up there with a wedding date on it. Just the one thong.',
                'You count the banknotes. Somebody in 1962 was having a very good night.',
                'The fan makes one more noise than it did last week.',
              ]),
            ),
        ],
        [
          270,
          158,
          'have a shot at pool',
          () =>
            line(
              turn('pool', [
                'In. You’d never do it twice.',
                'The white goes down. It knows the way.',
                'The table’s got a lean on it. Bev says it’s the floor. It’s the hill.',
              ]),
              'tock',
            ),
        ],
        [28, 108, 'look at the tea on the bar', () => line('Merv’s tea. It’s got a note on it: “Thursday.”', 'cup')],
        [184, 82, 'warm your hands', () => line('It’s thirty degrees out. It’s still nice.', 'whoomph')],
      ],
    },
  };

  Object.assign(insides, { R0 });
};
