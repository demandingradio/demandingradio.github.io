// Outback: the little sums every part of the game uses. Loaded first. Take what you need with: const { clamp, hyp } = P;
globalThis.P = globalThis.P || {};
// keep v between a and b
P.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// how far, for a step of a across and b down
P.hyp = (a, b) => Math.sqrt(a * a + b * b);
// the same "random" number, 0 to 1, for the same square every time
P.hash = (x, y) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
// hash, blurred into soft patches about k across
P.soft = (x, y, k) => {
  const { hash } = P;
  x /= k;
  y /= k;
  const i = Math.floor(x),
    j = Math.floor(y),
    f = (t) => t * t * (3 - 2 * t),
    u = f(x - i),
    v = f(y - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
// a set of dice that always rolls the same numbers from the same start
P.dice = (s) => () => {
  s = (s + 0x6d2b79f5) >>> 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
// your feet: it takes a moment to get going and a moment to pull up. Leaves how fast you’re going on me.vx and me.vy. now: a clock, so an old walk isn’t carried on after a chat
P.glide = (me, mx, my, v, dt, now) => {
  if (!(Math.abs(now - me.gt) < 0.1)) me.vx = me.vy = 0;
  me.gt = now;
  const n = P.hyp(mx, my),
    e = 1 - Math.exp(-dt * (n ? P.WEIGHT.go : P.WEIGHT.stop));
  me.vx += ((n ? mx / n : 0) * v - me.vx) * e;
  me.vy += ((n ? my / n : 0) * v - me.vy) * e;
  if (!n && P.hyp(me.vx, me.vy) < 5) me.vx = me.vy = 0;
};
// 1234 to $1,234
P.cash = (n) => '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
// 14.5 to 2:30pm
P.clock = (h) => `${((Math.floor(h) + 11) % 12) + 1}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}${h % 24 < 12 ? 'am' : 'pm'}`;
// '#c9805a' to [201, 128, 90]
P.rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// the 4 by 4 pattern that turns a slope of colour into dots
P.BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// The big pieces of the game (the station, the road, the glue that joins them) are each split over several files in a folder. A file hangs its part on P.parts.<folder>.<name>,
// a function that's handed one shared object, takes what it needs from it at the top, and leaves what others need on it at the bottom. build runs them in order.
P.parts = {
  game: {},
  station: {},
  stationDraw: {},
  road: {},
  roadDraw: {},
  longroad: {},
  longroadDraw: {},
  longwater: {},
  longwaterDraw: {},
  town: {},
  rooms: {},
  train: {},
  trainDraw: {},
  townDraw: {},
  roomsDraw: {},
  shed: {},
  shedDraw: {},
  opalDraw: {},
  art: {},
  artMore: {},
  artTown: {},
  artClose: {},
  artPlaces: {},
  artCountry: {},
  look: {},
  sound: {},
  ui: {},
  hud: {},
  book: {},
  notes: {},
};
P.build = (set, order, shared) => {
  for (const name of order) P.parts[set][name](shared);
  return shared;
};
// what an animal or a person is covered in: 'wool', 'hide', 'feather' or 'cloth' (STUFF in js/look/stuff.js). Said once, where the picture’s made, for every picture in the list, and the light goes by it wherever it’s drawn
P.coat = (kind, ...list) => {
  for (const x of list)
    if (x.getContext) x.coat = kind;
    else if (x.get) for (const d of [0, 1, 2, 3]) for (const k of ['stand', 'walk', 'graze']) for (const f of [0, 1, 2, 3]) P.coat(kind, x.get(d, k, f));
    else P.coat(kind, ...Object.values(x));
};
// a list of pictures that each get drawn the first time somebody asks for them, so there can be a great many without the game being slow to open
P.whenAsked = (defs) => {
  const out = {};
  for (const k of Object.keys(defs)) {
    // (kept here, not on the list: the list’s been copied into A in places, and the copy has to remember as well)
    let value;
    Object.defineProperty(out, k, { enumerable: true, configurable: true, get: () => (value ??= defs[k]()) });
  }
  return out;
};
