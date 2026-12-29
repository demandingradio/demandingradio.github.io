// Carriage, the mice: how each car's tunnel looks and sounds. Nothing here changes the ride (that's mice-lines.js).
//   pipe, hall, floor, ramp, under, edge: surfaces, [what it's painted as, its colours, how it shines] (mice-paint.js)
//   frame: the ribs across the open stretches, [colour, how thick, one every so many units, does it shine]; hoop: the same round the pipes
//   sky, ground, fill: the light from everywhere, and how much; lamps: the colours of the lamps, in turn; fog: [colour, how thick]
//   dust: what's in the air, { color, size, how: 'streak' | 'fall' | 'rise' | 'drift' }
//   things: [which (mice-props.js), where: 'foot' | 'hang' | 'side' | 'air', one every so many units, how big, how it moves: 'spin' | 'swing' | 'bob' | 'pump' | 'sway' | 'thump' | 'flame']
//   mice: how many are sitting about; special: 'rave' | 'pixels'; sound: what you hear besides the train (mice-sound.js)
const gold = '#b98a3a';

export const THEMES = {
  19: { pipe: ['metal', { a: '#26345c', b: '#d8a850' }, { rough: 0.4, metal: 0.3 }],
    hall: ['stars', { a: '#0b1130', b: '90,110,220', big: 3 }, { rough: 0.9, glow: 0.75 }], floor: ['velvet', { a: '#1b2350', b: '#c79a45' }],
    ramp: ['brushed', { a: '#c08d3c', b: '#ffe0a0' }, { rough: 0.3, metal: 0.5 }],
    frame: [0xb98a3a, 0.8, 26, 1], hoop: [0xd8a850, 0.35, 24, 1], sky: 0x8fa2ff, ground: 0x40304a, fill: 1.0, lamps: [0xffd08a, 0x86a0ff, 0xffd08a],
      fog: [0x070a1c, 0.0035], dust: { color: 0xdfe6ff, size: 0.4, how: 'drift' },
    things: [['planet', 'air', 60, 1.1, 'spin'], ['world', 'air', 85, 1.1, 'spin'], ['gear', 'side', 34, 0.9, 'spin'], ['star', 'hang', 15, 0.7, 'spin'],
      ['lens', 'pipe', 70, 1]],
      mice: 2, sound: 'stars' },

  18.5: { pipe: ['film', { a: '#17120e', b: '#f0e2c2', c: '#8f7a5c' }, { rough: 0.35, glow: 0.35 }], hall: ['film', { a: '#14100c', b: '#f3e6c8', c: '#a48c68', big: 2 }, { rough: 0.4, glow: 0.4 }],
    floor: ['velvet', { a: '#5a0f18', b: '#c79a45' }], ramp: ['brushed', { a: '#b9b2a4', b: '#ffffff' }, { rough: 0.2, metal: 0.4 }],
    frame: [0x2a241e, 1.2, 30, 1], hoop: [0xd8c8a0, 0.4, 24, 1], sky: 0xfff0d8, ground: 0x4a2418, fill: 1.1, lamps: [0xfff2d8, 0xffd8a0, 0xf4f0ff], fog: [0x120c08, 0.0032],
      dust: { color: 0xfff0d0, size: 0.4, how: 'drift' },
    things: [['reel', 'side', 34, 1, 'spin'], ['reel', 'air', 70, 1.2, 'spin'], ['tickets', 'foot', 19, 1], ['bulb', 'hang', 13, 1, 'swing'], ['lens', 'pipe', 80, 1]], mice: 3, sound: 'reel' },

  18: { pipe: ['quilt', { a: '#f3d9d6', b: '#c98f95' }, { rough: 0.55 }], hall: ['quilt', { a: '#f7ebe0', b: '#d9a4a0', big: 2 }, { rough: 0.6 }],
    floor: ['quilt', { a: '#e9c9cc', b: '#b77a86', big: 1.5 }], ramp: ['brushed', { a: '#d98ea0', b: '#ffe9ee' }, { rough: 0.25 }],
    frame: [0xf2e3d4, 1.6, 30], sky: 0xfff0f0, ground: 0xc99a9a, fill: 1.5, lamps: [0xffd9b8, 0xffb8c8], fog: [0xe8cfcb, 0.0028],
      dust: { color: 0xffe8e8, size: 0.4, how: 'fall' },
    things: [['spring', 'foot', 13, 1.1, 'pump'], ['pillow', 'foot', 31, 1.1], ['feather', 'air', 12, 0.9, 'bob'], ['spring', 'hang', 27, 0.9, 'pump']],
      mice: 3, sound: 'soft' },

  17: { pipe: ['metal', { a: '#a87a2c', b: '#ffe3a0' }, { rough: 0.25, metal: 0.55 }], hall: ['velvet', { a: '#5c0f2b', b: '#d2a24c', big: 2 }],
    floor: ['velvet', { a: '#3d0a22' }], ramp: ['marble', { a: '#f1e6d6', b: '#c79a4c' }, { rough: 0.2, tint: 0xa8968a }],
    frame: [0xd9a94a, 1, 24, 1], hoop: [0xffdf95, 0.4, 20, 1], sky: 0xffe2b8, ground: 0x6b1c38, fill: 1.0, lamps: [0xffc870, 0xffe9c0, 0xff8aa8],
      fog: [0x240613, 0.003], dust: { color: 0xffe0a0, size: 0.45, how: 'fall' },
    things: [['gem', 'foot', 17, 1.1], ['emerald', 'foot', 23, 1.2], ['sapphire', 'foot', 29, 1.2], ['chandelier', 'hang', 34, 1.2, 'swing'],
      ['pearls', 'hang', 21, 1, 'swing']],
      mice: 2, sound: 'glass' },

  16: { pipe: ['pixels', { a: '#8bac0f', b: '#306230', c: '#9bbc0f', n: 1 }], hall: ['pixels', { a: '#306230', b: '#0f380f', c: '#8bac0f', n: 1, big: 2 }],
    floor: ['pixels', { a: '#8bac0f', b: '#306230', c: '#9bbc0f' }], ramp: ['stripes', { a: '#e0f8a0', b: '#c4e060', n: 4 }],
    frame: [0x0f380f, 2, 40], sky: 0xffffff, ground: 0xb0c080, fill: 2.6, lamps: [0xffffff], fog: [0x9bbc0f, 0.0022], dust: { color: 0xe0f8a0, size: 0.6, how: 'drift' },
    things: [['pixelTree', 'foot', 19, 1.2], ['pixelBlock', 'foot', 43, 1.1], ['pixelHeart', 'air', 41, 0.8, 'bob']], mice: 2, special: 'pixels', sound: 'chip' },

  15: { pipe: ['tiles', { a: '#58b8b4', b: '#d7ece8', n: 4 }, { rough: 0.12 }],
    hall: ['tiles', { a: '#e8f5f1', b: '#7fbab4', c: '#bfe4de', n: 4, big: 1.5 }, { rough: 0.15 }],
    floor: ['tiles', { a: '#2f8f94', b: '#bfe4de', n: 6 }, { rough: 0.05 }], ramp: ['ice', { a: '#59c3dd' }, { rough: 0.05 }],
    frame: [0xc07a4a, 0.9, 28, 1], hoop: [0xd08a55, 0.45, 30, 1], sky: 0xe8ffff, ground: 0x3f8f90, fill: 1.4, lamps: [0xbff4ff, 0xffd9b0],
      fog: [0xcfeeee, 0.0075], dust: { color: 0xffffff, size: 1.6, how: 'rise' }, flow: 0.9,
    things: [['duck', 'foot', 33, 1.1, 'bob'], ['towels', 'foot', 41, 1.1], ['tap', 'foot', 53, 1.2], ['bubble', 'air', 9, 0.8, 'bob'], ['drip', 'hang', 7, 1]],
      mice: 2, sound: 'water' },

  14: { pipe: ['rubber', { a: '#1c1e23', b: 'rgba(255,122,30,.8)' }, { rough: 0.6 }],
    hall: ['stripes', { a: '#23262d', b: '#2c3038', n: 2, big: 2 }, { rough: 0.5 }], floor: ['rubber', { a: '#15171b', b: 'rgba(90,150,255,.7)' }],
    ramp: ['chevron', { a: '#23252b', b: '#ff7a1e' }, { rough: 0.5 }],
    frame: [0xff7a1e, 0.9, 30], hoop: [0xff7a1e, 0.4, 22], sky: 0xf4f7ff, ground: 0x5a5a68, fill: 2, lamps: [0xfff2dc, 0xffa050], fog: [0x14161b, 0.003],
      dust: { color: 0xffd0a0, size: 0.4, how: 'streak' }, flow: 1.6,
    things: [['weight', 'foot', 23, 1], ['bag', 'hang', 29, 1, 'swing'], ['skittle', 'foot', 11, 0.9]], mice: 2, sound: 'gym' },

  13: { pipe: ['grid', { a: '#05040c', b: '#7a2bff', big: 1.5 }, { rough: 0.4, glow: 0.9 }],
    hall: ['grid', { a: '#04030a', b: '#2b18a8', big: 3 }, { rough: 0.5, glow: 0.8 }],
    floor: ['grid', { a: '#030208', b: '#ff2bd0', big: 1.5 }, { rough: 0.2, glow: 1 }],
    ramp: ['brushed', { a: '#0c2c3a', b: '#27e6ff' }, { rough: 0.15, glow: 0.8 }], under: ['paint', { a: '#07070d' }],
    frame: [0x101018, 1.2, 46], sky: 0x5a48c0, ground: 0x1a0838, fill: 0.5, lamps: [0xff2bd0, 0x27e6ff, 0x7a4bff], fog: [0x05030d, 0.0042],
      dust: { color: 0xbfa8ff, size: 0.35, how: 'drift' },
    things: [['speaker', 'foot', 37, 1.3, 'thump'], ['tube', 'side', 23, 1], ['mirrorball', 'hang', 92, 1.4, 'spin']], mice: 5, dancing: true, special: 'rave',
      sound: 'techno' },

  12: { pipe: ['stripes', { a: '#e8483f', b: '#fff4e0', c: '#3f8fd8', n: 6 }, { rough: 0.3 }], hall: ['checks', { a: '#f2c14e', b: '#e8a93a', n: 2, big: 2 }],
    floor: ['velvet', { a: '#1f7a48' }], ramp: ['cards', { big: 1.4 }, { rough: 0.4, tint: 0xc8c4bc }],
    frame: [0x3f8fd8, 1.3, 32], hoop: [0xf2c14e, 0.6, 26], sky: 0xffffff, ground: 0x8fb070, fill: 1.7, lamps: [0xfff0d0, 0xffe0a0], fog: [0xf0d090, 0.0018],
      dust: { color: 0xffffff, size: 0.4, how: 'drift' },
    things: [['domino', 'foot', 5, 1], ['die', 'foot', 27, 1.2], ['pawn', 'foot', 31, 1.3], ['marble', 'foot', 19, 1], ['card', 'hang', 15, 1, 'swing']],
      mice: 3, sound: 'toys' },

  11: { pipe: ['bricks', { a: '#6a3a2a', b: '#1d1210' }], hall: ['bricks', { a: '#5a3024', b: '#17100e', big: 1.6 }],
    floor: ['coals', {}, { rough: 1, glow: 1.3 }], ramp: ['brushed', { a: '#5e4038', b: '#ffae5a' }, { rough: 0.35, metal: 0.5 }],
    frame: [0x2a2624, 1.4, 30, 1], sky: 0xffc890, ground: 0xff7a30, fill: 1.4, lamps: [0xff7a24, 0xffa040, 0xff5a14], fog: [0x1c0a05, 0.0045],
      dust: { color: 0xffa040, size: 0.5, how: 'rise' }, flicker: 1,
    things: [['ember', 'foot', 7, 1.1], ['log', 'foot', 27, 1.2], ['flame', 'foot', 17, 1.1, 'flame']], mice: 2, sound: 'fire' },

  10: { pipe: ['paint', { a: '#2e241b', b: 'rgba(216,168,80,.35)' }, { rough: 0.1 }],
    hall: ['strings', { a: '#7a5524', b: '#d8a850', big: 1.5 }, { rough: 0.3, metal: 0.35 }], floor: ['velvet', { a: '#7a1720' }],
    ramp: ['keys', { big: 1.6 }, { rough: 0.3, tint: 0xb4aca0 }],
    frame: [0x1a1512, 1.3, 26, 1], hoop: [0xd8a850, 0.4, 18, 1], sky: 0xffe6c0, ground: 0x6a3420, fill: 1.1, lamps: [0xffc070, 0x9fe0a0, 0xffb050],
      fog: [0x1a0f08, 0.003], dust: { color: 0xffdf9a, size: 0.4, how: 'drift' },
    things: [['hammer', 'hang', 6, 1, 'swing'], ['bottle', 'foot', 14, 1], ['tumbler', 'foot', 19, 1.1]], mice: 2, sound: 'piano' },

  9: { pipe: ['metal', { a: '#8f979d', b: '#dfe5ea' }, { rough: 0.25, metal: 0.5 }], hall: ['tiles', { a: '#f4f1e8', b: '#b8b2a4', n: 4 }, { rough: 0.2 }],
    floor: ['checks', { a: '#f0ece0', b: '#23242a', n: 2 }, { rough: 0.15 }],
    ramp: ['brushed', { a: '#c8d0d6', b: '#ffffff' }, { rough: 0.28, metal: 0.55, tint: 0xc4c4c8 }],
    frame: [0xb9683a, 0.9, 25, 1], hoop: [0xff5a24, 0.35, 28], sky: 0xfff4e4, ground: 0x94705a, fill: 1.3, lamps: [0xfff0d8, 0xff6a30],
      fog: [0xd8c8b8, 0.0035], dust: { color: 0xffffff, size: 1.3, how: 'rise' },
    things: [['fork', 'hang', 9, 1, 'swing'], ['spoon', 'hang', 11, 1, 'swing'], ['pan', 'hang', 17, 1, 'swing'], ['plates', 'foot', 16, 1], ['cloche', 'foot', 37, 1.1]],
      mice: 2, sound: 'kitchen' },

  8: { pipe: ['clouds', { a: '#2a2f6e', b: '150,140,235' }, { rough: 1, glow: 0.3 }],
    hall: ['clouds', { a: '#1b2056', b: '120,110,220', big: 3 }, { rough: 1, glow: 0.4 }],
    floor: ['clouds', { a: '#a9a4e6', b: '255,255,255' }, { rough: 1, glow: 0.2 }], ramp: ['brushed', { a: '#c9c6f2', b: '#fff6d8' }, { rough: 0.3 }],
    under: ['clouds', { a: '#6c68b8', b: '230,225,255' }],
    frame: null, sky: 0xc9c4ff, ground: 0x6a60b0, fill: 1.3, lamps: [0xfff0c0, 0xb0a8ff], fog: [0x2a2c68, 0.0055], dust: { color: 0xffffff, size: 0.8, how: 'fall' },
    things: [['cloud', 'air', 8, 1.3, 'bob'], ['cloud', 'foot', 7, 1.3], ['star', 'hang', 9, 0.8, 'spin'], ['moon', 'air', 110, 1.6, 'bob']], mice: 2,
      asleep: true, sound: 'dream' },

  7: { pipe: ['metal', { a: '#8c682c', b: '#f2d28a' }, { rough: 0.35, metal: 0.5 }], hall: ['planks', { a: '#4a2f1d' }],
    floor: ['planks', { a: '#38241a', n: 6 }], ramp: ['brushed', { a: '#caa04e', b: '#fff0c0' }, { rough: 0.2, metal: 0.55 }],
    frame: [0x6b4526, 1.5, 34], hoop: [0xf2d28a, 0.35, 16, 1], sky: 0xffe2b0, ground: 0x5a3a22, fill: 1.0, lamps: [0xffc070, 0xffdca8],
      fog: [0x1a100a, 0.0032], dust: { color: 0xffe0a8, size: 0.35, how: 'drift' },
    things: [['bigGear', 'side', 26, 1, 'spin'], ['cog', 'side', 17, 1.2, 'spin'], ['pendulum', 'hang', 23, 1, 'swing'], ['clock', 'air', 38, 1, 'bob']],
      mice: 2, sound: 'clock' },

  6: { pipe: ['ice', { a: '#8fcdec' }, { rough: 0.05 }], hall: ['ice', { a: '#79b8e0', big: 2 }, { rough: 0.08 }],
    floor: ['ice', { a: '#e4f4fc' }, { rough: 0.7 }], ramp: ['brushed', { a: '#b8e4f8', b: '#ffffff' }, { rough: 0.03 }],
    big: ['ice', { a: '#a6dcf4', big: 2 }, { rough: 0.04 }],
    frame: null, hoop: [0xffffff, 0.4, 34], sky: 0xe4f6ff, ground: 0x4a88c0, fill: 1.4, lamps: [0xcdeeff, 0xffe8c8, 0x90c8ff], fog: [0xa8d8f0, 0.0045],
      dust: { color: 0xffffff, size: 0.7, how: 'fall' },
    things: [['icicle', 'hang', 6, 1], ['crystal', 'foot', 13, 1], ['snowman', 'foot', 44, 0.9]], mice: 2, sound: 'ice' },

  5: { pipe: ['bark', { a: '#5a3f28' }], hall: ['soil', { a: '#3d2b1d', big: 2 }], floor: ['moss', { a: '#3f6a28', b: '#6f9a3a' }],
    ramp: ['bark', { a: '#8a6238' }, { rough: 0.6 }],
    frame: null, sky: 0xc8f0d0, ground: 0x3a5a2a, fill: 1.0, lamps: [0x60e8c0, 0xc8ff90, 0x80d8ff], fog: [0x0c1a12, 0.0045],
      dust: { color: 0xd8ff80, size: 0.7, how: 'drift' },
    things: [['mushroom', 'foot', 13, 1], ['fern', 'foot', 9, 1.2], ['flower', 'foot', 17, 1.1, 'sway'], ['root', 'hang', 7, 1.1]], mice: 3, sound: 'garden' },

  4: { pipe: ['planks', { a: '#9a6a42' }], hall: ['paint', { a: '#4a5f86' }], floor: ['bricks', { a: '#a08a72', b: '#5c4f44', big: 1.5 }],
    ramp: ['planks', { a: '#d2a05c', n: 3 }, { rough: 0.4 }],
    frame: [0x6b4a2e, 1.3, 40], sky: 0xc8d8ff, ground: 0x8a6a50, fill: 1.1, lamps: [0xffc070, 0xffd898], fog: [0x26304c, 0.0032],
      dust: { color: 0xffe8c0, size: 0.4, how: 'drift' },
    things: [['house', 'foot', 15, 1], ['shop', 'foot', 34, 1], ['tower', 'foot', 41, 1], ['bunting', 'hang', 13, 1.2, 'swing'],
      ['washing', 'hang', 29, 1, 'swing'], ['bulb', 'hang', 11, 1, 'swing']],
      mice: 3, sound: 'town' },

  3: { pipe: ['circuit', { a: '#0f3a2a', b: '#d8a850' }, { rough: 0.35 }], hall: ['circuit', { a: '#0c2e34', b: '#58c8a0', big: 2 }, { rough: 0.4 }],
    floor: ['metal', { a: '#4a5258' }, { rough: 0.4, metal: 0.4 }], ramp: ['brushed', { a: '#c0703a', b: '#ffd0a0' }, { rough: 0.2, metal: 0.55 }],
    frame: [0x59646b, 1, 26, 1], hoop: [0xc23b2e, 0.5, 20], sky: 0xd0f0ff, ground: 0x2a5a4a, fill: 1.0, lamps: [0x70ffb0, 0xff6050, 0xffe0a0],
      fog: [0x061410, 0.0035], dust: { color: 0xa8e8ff, size: 0.45, how: 'streak' }, sparks: 1,
    things: [['relay', 'foot', 19, 1], ['coil', 'foot', 27, 1.1], ['bulb', 'hang', 9, 1, 'swing'], ['cable', 'hang', 14, 1, 'swing']], mice: 2, sound: 'electric' },

  2: { pipe: ['metal', { a: '#4a2a20', b: '#c86a3a' }, { rough: 0.45, metal: 0.45 }],
    hall: ['metal', { a: '#3a3430', b: '#8a7a68', big: 2 }, { rough: 0.5, metal: 0.4 }], floor: ['chevron', { a: '#1c1a18', b: '#d8a020' }, { rough: 0.5 }],
    ramp: ['brushed', { a: '#a8a49c', b: '#ffb060' }, { rough: 0.2, metal: 0.6 }],
    frame: [0x6a3226, 1.6, 22, 1], hoop: [0xff6a24, 0.45, 26], sky: 0xffc8a0, ground: 0x9a4828, fill: 1.4, lamps: [0xff5a20, 0xffb060, 0xff3a14],
      fog: [0x1c0c06, 0.0035], dust: { color: 0xffa050, size: 0.45, how: 'streak' }, flicker: 0.6,
    things: [['piston', 'foot', 11, 1.1, 'pump'], ['fan', 'side', 31, 1, 'spin'], ['gauge', 'side', 13, 1], ['suitcase', 'foot', 37, 1]], mice: 2, sound: 'engine' },
};
