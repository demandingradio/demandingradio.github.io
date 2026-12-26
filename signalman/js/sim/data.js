// Signalman: fixed data. Train classes, bell codes, the box layout, the neighbours.
// Distances are metres, speeds metres per second, times seconds.

export const CLASSES = {
  exp: { code: [4], name: 'Express passenger', short: 'Express', vmax: 26, acc: 0.20, dec: 0.55, cars: 8, kind: 'pass' },
  ord: { code: [3, 1], name: 'Ordinary passenger', short: 'Stopping train', vmax: 19, acc: 0.26, dec: 0.55, cars: 4, kind: 'pass' },
  fit: { code: [1, 3, 1], name: 'Fitted freight', short: 'Fitted goods', vmax: 16, acc: 0.12, dec: 0.32, wagons: 22, kind: 'goods' },
  thr: { code: [3, 2], name: 'Through freight', short: 'Goods', vmax: 11, acc: 0.10, dec: 0.16, wagons: 30, kind: 'goods' },
  le: { code: [2, 3], name: 'Light engine', short: 'Light engine', vmax: 17, acc: 0.35, dec: 0.7, kind: 'engine' },
};

export const LOCO_LEN = 18, COACH_LEN = 17, WAGON_LEN = 6, VAN_LEN = 7;
export function trainLength(C) {
  if (C.kind === 'pass') return LOCO_LEN + C.cars * COACH_LEN;
  if (C.kind === 'goods') return LOCO_LEN + C.wagons * WAGON_LEN + VAN_LEN;
  return LOCO_LEN;
}

export const cs = (c) => c.join('-');
export const ceq = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => x === b[i]);
export function classByCode(code) {
  for (const k in CLASSES) if (ceq(CLASSES[k].code, code)) return k;
  return null;
}

export const CA = [1], TES = [2], TOS = [2, 1], CANCEL = [3, 5];
export const OBST = [6], NOLAMP = [9], CLOSE = [7, 5, 5];

// The code card on the wall.
export const CODE_CARD = [
  ['1', 'Call attention'],
  ['4', 'Is line clear for an express passenger train?'],
  ['3-1', '... for an ordinary passenger train?'],
  ['1-3-1', '... for a fitted freight train?'],
  ['3-2', '... for a through freight train?'],
  ['2-3', '... for a light engine?'],
  ['2', 'Train entering section'],
  ['2-1', 'Train out of section'],
  ['3-5', 'Cancelling'],
  ['6', 'Obstruction danger'],
  ['9', 'Train passed without tail lamp'],
  ['7-5-5', 'Closing of signal box'],
];

export function codeMeaning(code) {
  const s = cs(code);
  const row = CODE_CARD.find((r) => r[0] === s);
  if (!row) return 'not a code';
  const k = classByCode(code);
  return k ? 'Is line clear for ' + articled(CLASSES[k].name.toLowerCase()) + '?' : row[1];
}
function articled(s) { return (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s; }

// Positions along each line, measured in the direction of travel ("s").
// The box in rear sends trains to us, the box in advance takes them from us.
// The Down line runs west to east (left to right in the window), the Up line east to west.
export const OVERLAP = 400; // the clearing point lies this far beyond the home signal
export const GEO = {
  rear: { dist: -3950, home: -3150, start: -2650, box: -3000 },
  hm: { dist: -1000, home: -150, start: 180, box: 0 },
  adv: { dist: 2000, home: 2850, start: 3350, box: 3000 },
  exit: 5600,
};
export const SECTION = {
  rear: [GEO.rear.start, GEO.hm.home + OVERLAP],
  adv: [GEO.hm.start, GEO.adv.home + OVERLAP],
};
// The goods loop on the Down side, at the boxes that have one: a train turned in at "in"
// stands clear of the main line and comes out again at "out".
export const LOOP = { line: 'down', in: -130, out: 190, vmax: 7 };
export const LINES = ['down', 'up'];
export const sToX = (line, s) => (line === 'down' ? s : -s);

// Harrow Moor's frame. Distants are yellow, stop signals red, spares white.
export const LEVERS = [
  { n: 1, kind: 'dist', line: 'down', name: 'Down Distant' },
  { n: 2, kind: 'home', line: 'down', name: 'Down Home' },
  { n: 3, kind: 'start', line: 'down', name: 'Down Starting' },
  { n: 4, kind: 'spare', name: 'Spare' },
  { n: 5, kind: 'spare', name: 'Spare' },
  { n: 6, kind: 'start', line: 'up', name: 'Up Starting' },
  { n: 7, kind: 'home', line: 'up', name: 'Up Home' },
  { n: 8, kind: 'dist', line: 'up', name: 'Up Distant' },
];
// "needs": these levers must be reversed (pulled) before this one can be.
// "clear": these must be normal first. "free": these must be normal before it moves either way.
export const LOCKING = { 1: { needs: [2, 3] }, 8: { needs: [7, 6] } };

// The same frame once the goods loop is laid: the two spares are spares no longer.
export const LEVERS_LOOP = LEVERS.map((l) => (
  l.n === 4 ? { n: 4, kind: 'points', name: 'Loop Points' }
    : l.n === 5 ? { n: 5, kind: 'loop', line: 'down', name: 'Loop Starting' } : l));
export const LOCKING_LOOP = {
  1: { needs: [2, 3], clear: [4] },
  2: { clear: [5], still: [4] },
  3: { clear: [4, 5] },
  4: { free: [2, 3, 5] },
  5: { needs: [4], clear: [2, 3] },
  8: { needs: [7, 6] },
};

export const NEIGHBOURS = {
  west: { side: 'west', name: 'Ellerby', man: 'Walter Gaunt', he: 'he', his: 'his', react: [0.9, 2.2], rearLine: 'down', advLine: 'up' },
  east: { side: 'east', name: 'Saltram', man: 'Jos Fairley', he: 'he', his: 'his', react: [1.8, 4.2], rearLine: 'up', advLine: 'down' },
};
