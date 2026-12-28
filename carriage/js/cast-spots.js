// Carriage: where one of the cast goes: which row of their day they should be on by now, and a row's spot made exact: which seat, how
// it's sat in, whether somebody has it already, where to stand to get into a bed. cast-person.js calls it; the days are cast-day.js.
import { carFront, carAt } from './train.js';
import { nearestSeat } from './moving.js';
import { rowAt, castPlace } from './cast-day.js';
import { yourSeat } from './people-habits.js';

const U = (k, u) => carFront(k) - u;
// how each kind of seat is sat in: how far back the hips go, how high, and with which clips
const SEAT = {
  armchair: [0.07, -0.035, 'chair'], steam: [0.08, 0.02, 'chair'], chair: [0.02, 0, 'table'], sofa: [-0.09, 0.015, 'chair'], bench: [0, -0.02, 'table'],
  stool: [0, 0.34, 'chair'], piano: [0.02, 0.06, 'table'], sauna: [0.08, 0.02, 'chair'], bike: [0.02, 0.4, 'chair'],
};
// where you stand to get into a bed, or out of it: beside a berth, or at the foot of a suite's
export const bedside = (x, z) => { const k = carAt(z); return k === 3 ? { x: 0.98, z: z - 0.65 } : k >= 16 ? { x: 0.98, z } : { x: 0.1, z: z - 1.2 }; };

// them: what the pieces of one person share (cast-person.js); C: what the whole cast shares (cast.js). Gives back { dueRow, resolve, nearestLeg }
export function makeSpots(them, C) {
  const { id, W, me, mem, size, man, girth } = them, { ctx, cast, june } = C, { train } = ctx;
  // the row of their day the clock says
  const outcomeOf = (w) => (C.store.p[w] || {}).outcome;
  const dueRow = (h, day, wx) => (ctx.outings && ctx.outings.row(id)) || rowAt(id, h, day, wx, C.flagOn, mem.outcome, outcomeOf);
  // has somebody else got that seat, or are they about to?
  function taken(s) {
    if (ctx.outings && ctx.outings.kept(s, id)) return true;
    if (cast.some((q) => { const o = q.me; return o !== me && (o.seat && o.seat.src === s || o.mode !== 'idle' && o.T && o.T.src === s) && !q.leaving(); })) return true;
    const j = june(); return !!(j && Math.hypot(j.me.x - s.near.x, j.me.z - s.near.z) < 0.45);
  }
  // both their seats taken for the moment (whoever it was is only just getting up): the nearest free one like it in the same room
  function anyLike(s, yours) {
    const k = carAt(s.near.z), here = castPlace(s.near.x, s.near.z); if (k < 9 || k > 15) return null;          // (not next door's cabin)
    let best = null, bd = 9;
    for (const q of train.cars.find((c) => c.k === k).seats) {
      if (q.kind !== s.kind || q === yours || castPlace(q.near.x, q.near.z) !== here) continue;
      const d = Math.hypot(q.near.x - s.near.x, q.near.z - s.near.z); if (d < bd && !taken(q)) { bd = d; best = q; }
    }
    return best;
  }
  // a spot, made exact: { kind: stand | seat | lie, x, z, y, yaw }, and for a seat { how, src }
  function resolve(sp) {
    if (sp.lie) { const [k, x, y, u] = sp.lie; return { kind: 'lie', x: x + Math.max(0, size[1] - (man ? 1.02 : 1.08)) * 2, y: y + 0.075, z: U(k, u) }; }
    if (!sp.seat) { const [k, x, u, yaw] = sp.walk ? sp.walk[me.leg % sp.walk.length] : sp.at; return { kind: 'stand', x, z: U(k, u), yaw, y: sp.y || 0 }; }
    const yours = yourSeat(ctx.P); let s = nearestSeat(train, sp.seat, 0.6);
    if (s && (yours && s === yours || taken(s))) { const o = sp.or && nearestSeat(train, sp.or, 0.6); s = o && o !== yours && !taken(o) ? o : anyLike(s, yours) || s; }
    if (!s) { console.warn(id, 'no seat', sp.seat); return { kind: 'stand', x: sp.seat[2], z: U(sp.seat[0], sp.seat[3]), y: 0, yaw: 0 }; }
    // the sauna's top bench: sat on the edge of, with the feet on the one below
    const [b0, y0, how] = SEAT[s.kind] || SEAT.armchair, high = s.kind === 'sauna' && s.near.y > 0.7,
      back0 = high ? -0.16 : b0 + (s.kind === 'stool' ? girth.stool : 0);
    const back = back0 + (W.seat ? W.seat[0] - (s.kind === 'sofa' ? 0.07 : 0) : 0);
    const y = y0 + (high ? 0.45 : 0) + (W.seat ? W.seat[1] : 0) + (W.size && sp.seat[0] === 9 ? 0.07 : 0);        // (Nico has a cushion in the dining car)
    return { kind: 'seat', x: s.near.x - Math.sin(s.face) * back, z: s.near.z - Math.cos(s.face) * back, y, yaw: s.face, how, src: s };
  }
  // the nearest stop on a round (or any, if they've only just come aboard)
  function nearestLeg(w) {
    let b = 0, bd = 1e9; w.forEach(([k, , u], i) => { const q = Math.abs(U(k, u) - me.z); if (q < bd) { bd = q; b = i; } });
    return me.settled || me.mode === 'walk' || me.x ? b : Math.floor(Math.random() * w.length);
  }
  return { dueRow, resolve, nearestLeg };
}
