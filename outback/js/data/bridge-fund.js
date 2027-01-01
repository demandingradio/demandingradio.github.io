// Outback: the Mullock Bridge Fund: what each bit of the bridge costs, and what’s said when it’s paid for and when it’s up. The bits grow about as fast as the farm’s takings do.
P.FUND = [
  {
    s: 'the piles',
    cost: 1000,
    paid: 'That’s the piles paid for. There’s a man in the pub who can swim, and he’s been told.',
    up: 'The piles are in at the river, on the road to Longwater. Two rows, and every one of them straight. Nobody can believe it.',
  },
  {
    s: 'the steel',
    cost: 3000,
    paid: 'That’s the steel paid for. Stav’s counted the bolts, twice. He got two different answers.',
    up: 'The steel’s across the river. Stav walked out to the middle of it, sat down, and had his sandwich.',
  },
  {
    s: 'the first half of the deck',
    cost: 6000,
    paid: 'That’s half a deck paid for. Doug asked which half. There was a vote.',
    up: 'There’s half a bridge over the river. Vern says it’s the best half a bridge he’s ever seen.',
  },
  {
    s: 'the rest of the deck, and the rails',
    cost: 10000,
    paid: 'That’s it. That’s all of it. Somebody’s gone to ring the church bell. Somebody else has gone to find the rope.',
    up: 'The bridge is finished. The road to Longwater’s open, and there’s a ribbon across it. They’re waiting for you to go first.',
  },
];
P.FUNDALL = P.FUND.reduce((a, q) => a + q.cost, 0);
// what you might put in at a time
P.FUNDGIVE = [10, 50, 200, 1000, 5000];
// who comes out to see it opened, and where they stand: how far along from the ribbon, which side of the road, which way they look
P.FUNDCROWD = [
  ['bev', 26, -1],
  ['doug', 48, -1],
  ['nance', 70, -1],
  ['ferris', 94, -1],
  ['stav', 16, 1],
  ['kit', 32, 1],
  ['posy', 44, 1],
  ['tess', 62, 1],
  ['clarrie', 80, 1],
];
