// Carriage: June's day: where she is at each hour and doing what (DAY), which room a point is in, and the spots she goes to:
// how she sits in each kind of seat, her side of the bed. june.js gives makeJuneDay the game (ctx) and herself (me); it gives back
// which of a row's spots to take (chooseSpot) and where she should be by now (wanted). june-talk.js asks placeAt too.
import { carFront, carAt, LEN } from './train.js';
import { nearestSeat } from './moving.js';
import { yourSeat } from './people-habits.js';

const XK = -1.34;                                    // the corridor wall, where the cars have one
const U = (k, u) => carFront(k) - u;                 // a car's own measure (metres back from its front wall) to z

// ---------- her day ----------
// [from, to, id, place, act, spots]: a spot is { seat: [car, kind, x, u] } (the nearest seat of that kind),
// { stand: [x, z, yaw] }, or 'bed'. She sets off early enough to be there on time.
const DAY = [
  [23.25, 30.5, 'sleep', 'bedroom', 'sleeping', ['bed']],
  [6.5, 7.33, 'wake', 'bedroom', 'waking', [{ stand: 'bedWin' }]],
  [7.5, 8.5, 'breakfast', 'dining', 'breakfast', [{ seat: [9, 'chair', 0.92, 7.37] }, { seat: [9, 'chair', 0.92, 9.2] }]],
  [8.75, 11, 'library', 'library', 'reading', [{ seat: [13, 'armchair', 0.15, 6.5] }, { seat: [13, 'armchair', 0.15, 2.95] }]],
  [11, 12, 'writing', 'writing', 'writing', [{ seat: [13, 'chair', 0.3, 19.15] }, { seat: [13, 'chair', 0.3, 17.75] }]],
  [12.5, 13.5, 'lunch', 'dining', 'lunch', [{ seat: [9, 'chair', 0.92, 7.37] }, { seat: [9, 'chair', 0.92, 9.2] }]],
  [13.75, 14.75, 'tuning', 'piano', 'tuning', [{ stand: 'piano' }]],
  [14.75, 16, 'fire', 'lounge', 'fire', [{ seat: [11, 'armchair', -2.1, 4.9] }, { seat: [11, 'armchair', -2.1, 3.7] }]],
  [16, 16.75, 'window', 'compartment', 'window', [{ stand: 'roomWin' }]],
  [16.75, 17.5, 'armchair', 'compartment', 'reading', [{ seat: 'roomA' }, { seat: 'roomB' }]],
  [17.5, 18.33, 'dress', 'bedroom', 'dressing', [{ stand: 'bedWin' }]],
  [18.5, 20, 'dinner', 'dining', 'dinner', [{ seat: [9, 'chair', 0.92, 7.37] }, { seat: [9, 'chair', 0.92, 9.2] }]],
  [20, 22.5, 'bar', 'bar', 'drink', [{ seat: [10, 'armchair', 0.15, 20.3] }, { seat: [10, 'armchair', 1.0, 20.3] }]],
  [22.5, 23.25, 'nightcap', 'compartment', 'nightcap', [{ seat: 'roomA' }, { seat: 'roomB' }]],
];
// day 2's afternoon: the jigsaw instead of the fire; in heavy rain she keeps to the fire longer
const JIGSAW = [14.75, 16, 'jigsaw', 'games', 'jigsaw', [{ seat: [12, 'chair', -1.07, 13.15] }]];
export function dayAt(h, day, rainy) {
  // whatever began most recently (so between two things she's still at the first, or on her way)
  const hh = h < 4 ? h + 24 : h; let best = null, bestA = -1;
  for (const e of DAY) {
    if (rainy && e[2] === 'window') continue;
    const a = e[0] < 4 ? e[0] + 24 : e[0];
    if (a <= hh && a > bestA) { best = e; bestA = a; }
  }
  if (!best) best = DAY[0];                               // 4 till 6.30: asleep
  return day === 2 && best[2] === 'fire' ? JIGSAW : best;
}

// which place a point is in (for the player and for her)
export function placeAt(x, z) {
  if (x > XK && Math.abs(z) < 2.64) return 'compartment';
  const k = carAt(z), u = carFront(k) - z;
  if (u < 1.5 || u > LEN - 1.5) return 'vestibule';
  switch (k) {
    case 16: if (x > XK && u > 8.46 && u < 11.5) return 'bedroom'; if (x > XK && x < -0.24 && u > 6.86 && u < 8.46) return 'ensuite'; return 'corridor';
    case 9: return 'dining'; case 10: return 'bar'; case 11: return 'lounge'; case 12: return 'games';
    case 13: return u > 16.95 ? 'writing' : 'library'; case 14: return 'fitness'; case 15: return 'spa';
    default: return 'corridor';
  }
}
// how she sits in each kind of seat: how far back her hips go, how high, and with which clips
const SEAT = { armchair: { back: 0.07, y: -0.035, how: 'chair' }, chair: { back: 0.02, y: 0.0, how: 'table' }, sofa: { back: 0.1, y: -0.02, how: 'chair' } };
export function seatPlace(s) {
  const c = SEAT[s.kind] || SEAT.armchair;
  return { x: s.x - Math.sin(s.face) * c.back, z: s.z - Math.cos(s.face) * c.back, y: c.y, yaw: s.face, how: c.how, src: s.src };
}
// bed: lying on her back on her side of your bed, under a fold of the duvet
export const BED = { x: 0.54, y: 0.71, z: U(16, 9.98) + 0.36 };

// ctx: what makeJune is given (june.js); me: her state
export function makeJuneDay({ ctx, me }) {
  const { train, room } = ctx;
  // ---------- her spots ----------
  const roomSeat = (i) => {
    const s = room.seats.filter((x) => x.name === 'armchair')[i]; return s && { x: s.near.x, z: s.near.z, face: s.yaw - Math.PI, kind: 'armchair', src: s };
  };
  function resolveSpot(sp) {
    if (sp === 'bed') return { kind: 'bed' };
    if (sp.stand === 'bedWin') return { kind: 'stand', x: 0.98, z: U(16, 9.6), yaw: Math.PI / 2 };
    if (sp.stand === 'roomWin') return { kind: 'stand', x: 0.06, z: -0.4, yaw: Math.PI / 2 - 0.25 };
    if (sp.stand === 'piano') return { kind: 'stand', x: -0.72, z: U(10, 14.4 + 1.25), yaw: -Math.PI / 2, clip: 'work_table' };
    if (sp.seat === 'roomA') return roomSeat(0); if (sp.seat === 'roomB') return roomSeat(1);
    const seat = nearestSeat(train, sp.seat, 1e9); return seat && { x: seat.near.x, z: seat.near.z, face: seat.face, kind: sp.seat[1], src: seat };
  }
  const SPOTS = new Map(); for (const e of [...DAY, JIGSAW]) SPOTS.set(e[2], e[5].map(resolveSpot).filter(Boolean));
  function chooseSpot(e) {
    if (e.spot) return e.spot;                          // (she's come to play you at something: outings.js)
    const spots = SPOTS.get(e[2]) || [], ps = yourSeat(ctx.P);
    return spots.find((s) => !(s.src && ps === s.src)) || spots[0];
  }
  // where she should be: where her day has her now, or its next place if she must set off now to be there in time
  function wanted(h, day) {
    if (me.outing) return me.outing;
    const rainy = ['rain', 'drizzle'].includes(ctx.getWeather()), now = dayAt(h, day, rainy);
    const row = now === JIGSAW ? DAY.find((e) => e[2] === 'fire') : now, next = DAY[(DAY.indexOf(row) + 1) % DAY.length],
      z = (SPOTS.get(next[2])[0] || {}).z ?? BED.z;
    const eta = (Math.abs(carAt(z) - carAt(me.z)) * 24 + Math.abs(z - me.z) * 0.15 + 6) / 1.21 / 180;       // (hours to walk there)
    let from = next[0]; if (from < h - 12) from += 24;
    return from > h && from - h < eta ? dayAt(from + 0.01, day, rainy) : now;
  }
  return { chooseSpot, wanted };
}
