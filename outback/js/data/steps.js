// Outback: the twenty steps, and what goes with each: which animals, how many, what they make, how many dogs. (A step’s customer and words are added in orders.js.)
P.KINDS = ['sheep', 'cow', 'emu', 'camel'];
P.STEPS = [
  { k: 0, r: 1, sells: 'the wool' },
  { k: 1, r: 1, buy: 'Buy 20 cows', sells: 'the calves' },
  { k: 2, r: 1, buy: 'Buy 12 emus', sells: 'the eggs' },
  { k: 3, r: 1, buy: 'Take on 3 camels', sells: 'rides at the Mullock show' },
  { k: 0, r: 2, buy: 'Learn to sort the wool', sells: 'the sorted wool' },
  { k: 1, r: 2, buy: 'Let the calves grow up', sells: 'the full-grown cattle' },
  { k: 2, r: 2, buy: 'Start saving the feathers', sells: 'the feathers' },
  { k: 3, r: 2, buy: 'Buy the camels a cart', sells: 'a week of carting' },
  { k: 0, r: 3, buy: 'Buy a loom', make: 'weave the blankets', sells: 'the blankets' },
  { k: 1, r: 3, buy: 'Buy a butter churn', make: 'churn the butter', sells: 'the butter and cheese' },
  { k: 2, r: 3, buy: 'Buy a duster bench', make: 'tie the feather dusters', sells: 'the feather dusters' },
  { k: 3, r: 3, buy: 'Buy a soap kettle', make: 'cook up the soap', sells: 'the camel milk soap' },
  { k: 0, r: 4, buy: 'Buy a prize ram', sells: 'the young rams' },
  { k: 1, r: 4, buy: 'Enter the cattle show', sells: 'the ribbon winners' },
  { k: 2, r: 4, buy: 'Buy an egg hatcher', sells: 'the emu chicks' },
  { k: 3, r: 4, buy: 'Enter the Mullock Camel Cup', sells: 'the winner’s photo' },
  { k: 3, r: 5, buy: 'Offer camel treks', sells: 'seats on the trek' },
  { k: 2, r: 5, buy: 'Build the Big Emu', sells: 'Big Emu tickets' },
  { k: 1, r: 5, buy: 'Buy the champion bull', sells: 'the champion’s calves' },
  { k: 0, r: 5, buy: 'Enter Duchess for finest fleece', sells: 'Duchess’s fleece' },
];
// how many loads you sell before anybody offers you the next thing: five before cows, then two, and here and there a bargain that only takes one. They add up to 38, so the last step comes the day before the year’s out
P.GOES = [5, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2];
{
  const two = (v) => {
    const p = 10 ** (Math.floor(Math.log10(v)) - 1);
    return Math.round(v / p) * p;
  };
  P.STEPS.forEach((s, i) => {
    s.pays = two(100 * 1.5 ** i);
    s.cost = i ? two(P.STEPS[i - 1].pays * (P.GOES[i - 1] === 1 ? 0.95 : i < 4 ? 1.7 : 2.25)) : 0;
  });
}
P.HEADS = [
  [200, 200, 350, 350, 600],
  [20, 25, 30, 40, 60],
  [12, 18, 24, 30, 36],
  [3, 4, 5, 6, 8],
]; // how many of each, round by round
P.EACH = [10, 5, 3, 1]; // to a bunch
P.TAKE = [
  [1, 2, 3, 5, 6, 7, 10, 12, 15],
  [1, 1, 1, 2, 2, 3, 3, 4, 5],
  [1, 1, 1, 2, 2, 3, 3, 4, 5],
  [1, 1, 1, 2, 2, 2, 3, 3, 4],
]; // bunches to a whistle, as the dogs get better
P.DOGLEVEL = [
  [1, 2],
  [2, 2],
  [2, 3],
  [2, 3],
  [3, 3],
  [3, 3],
  [3, 3],
  [3, 3],
  [4, 5],
  [5, 5],
  [5, 5],
  [5, 5],
  [6, 6],
  [6, 6],
  [6, 6],
  [6, 6],
  [7, 7],
  [8, 8],
  [8, 8],
  [9, 9],
]; // first time at a step, and after
P.DOGNEWS = {
  2: 'Midge has worked something out. She brings 2 bunches at a whistle now.',
  3: 'Midge is getting good at this. 3 bunches at a whistle.',
  4: 'Pip has arrived, a pup from behind the Mullock pub. Two dogs, 5 bunches at a whistle.',
  5: 'Pip has stopped chasing her tail. 6 bunches at a whistle.',
  6: 'Midge and Pip barely need you. 7 bunches at a whistle.',
  7: 'A stray was sitting at the bore this morning. He answers to Diesel. Three dogs, 10 bunches at a whistle.',
  8: 'Diesel has done this before, somewhere. 12 bunches at a whistle.',
  9: 'Three dogs who know exactly what you want. 15 bunches at a whistle.',
};
// the shed: how many bunches a day, what comes off each of them, and what it's packed up with
P.PACK = [1, 1, 2, 3];
P.ITEM = [
  'fleece',
  'docket',
  'egg',
  'saddle',
  'fleece',
  'docket',
  'feathers',
  'saddle',
  'fleece',
  'pail',
  'feathers',
  'pail',
  'fleece',
  'rosette',
  'egg',
  'rosette',
  'saddle',
  'feathers',
  'docket',
  'fleece',
];
P.MACH = [
  'press',
  'bench',
  'bench',
  'bench',
  'press',
  'bench',
  'press',
  'bench',
  'loom',
  'churn',
  'bench',
  'kettle',
  'press',
  'bench',
  'bench',
  'bench',
  'bench',
  'press',
  'bench',
  'press',
];
P.FIND = (v) => (v < 0.42 ? 'opal' : v < 0.6 ? 'bottle' : v < 0.75 ? 'shoe' : v < 0.9 ? 'coin' : 'bone');
P.hopAt = (t) => {
  t -= Math.floor(t);
  return t < 0.2 ? 0 : t < 0.42 ? 1 : t < 0.74 ? 2 : 3;
};
P.hopZ = (t) => {
  t -= Math.floor(t);
  return t < 0.2 ? 0 : Math.sin(((t - 0.2) / 0.8) * Math.PI);
};
P.ROOS = [
  { name: 'Red kangaroo', lo: 45, hi: 82 },
  { name: 'Eastern grey', lo: 38, hi: 64 },
  { name: 'Western grey', lo: 33, hi: 53 },
  { name: 'Euro', lo: 28, hi: 46 },
];
P.TAGS = 3;
