// Carriage: what can be seen out of the windows just now, in words the lines can ask for: `out: 'river'` in a line's `when` (talk.js) is only
// true while there's a river to look at, and for long enough to say so. June and the cast all ask the same way.
//   water:     river, lake, sea, marsh, and `water` for any of them
//   country:   woods, moor, orchard, village, high (bare hilltops), hills, fields, gold (autumn trees)
//   buildings: church, castle, mill, lighthouse, stones, works, mast, farm (a house or a barn), and boat
//   animals:   sheep, cows
// In a tunnel there's nothing at all. world: what buildWorld gives (its state, and list(kind): what stands near); z: where they are in the train.
import { LEG, LINE, WATER, SIGHTS_AT, country, terrainH } from './world-line.js';

const EYE = 2.0, AHEAD = [-30, 90, 250];               // (metres along the line: now, and what you'd still see some eight seconds on)
const WET = ['river', 'lake', 'sea', 'marsh'], LAND = { woods: 0.5, moor: 0.7, orchard: 0.7, village: 0.7, high: 0.7, gold: 0.7, arable: 0.4 };
const CALLED = { arable: 'fields', light: 'lighthouse' }, R = {};
const wrap = (d) => ((d + LINE / 2) % LINE + LINE) % LINE - LINE / 2;

// is anything x metres out at z in sight over the ground between?
function inSight(x, z, h) {
  const slope = (h - EYE) / x;
  for (let q = 12; q < x - 4; q += Math.max(6, x * 0.06)) if ((terrainH(q, z) - EYE) / q > slope + 0.004) return false;
  return true;
}
function waterAt(z) {
  for (let x = 40; x < 420; x += 14) { const h = terrainH(x, z); if (terrainH.wet > 0.6 && h < WATER && inSight(x, z, WATER)) return true; }
  return false;
}
export function outside(world, z = 0) {
  const s = new Set(), here = world.where() + z; if (world.state.inTunnel > 0.4) return s;
  const spots = AHEAD.map((d) => here + d), ways = spots.map((at) => ({ ...country(at, R) }));
  if (spots.every(waterAt)) for (const w of WET) if (ways.every((c) => c[w] > 0.6)) { s.add(w); s.add('water'); }
  for (const [k, least] of Object.entries(LAND)) if (ways.every((c) => c[k] > least)) s.add(CALLED[k] || k);
  if (ways.every((c) => c.hills > 0.9)) s.add('hills');
  // the one-off sights: ahead of you, and not past before the words are out
  for (const q of SIGHTS_AT) { const d = wrap(q.z - here); if (d > 60 && d < 520 && inSight(q.x, q.z, terrainH(q.x, q.z) + 7)) s.add(CALLED[q.kind] || q.kind); }
  // what stands in the fields: a few of them, near enough to make out
  const from = world.state.travel + z, near = (kind, far, least) => {
    const l = world.list(kind), a = l.inst.array; let n = 0;
    for (let i = 0; i < l.count && n < least; i++) { const d = a[i * 4 + 1] - from; if (d > 80 && d < 480 && a[i * 4] < far && inSight(a[i * 4], a[i * 4 + 1] + world.state.leg * LEG, terrainH(a[i * 4], a[i * 4 + 1] + world.state.leg * LEG) + 1)) n++; }
    return n >= least;
  };
  if (near('sheep', 260, 5)) s.add('sheep'); if (near('cow', 260, 3)) s.add('cows'); if (near('boat', 700, 1)) s.add('boat');
  if (['house', 'cottage', 'brick', 'barn'].some((k) => near(k, 450, 1))) s.add('farm');
  return s;
}
