// Carriage: somebody leaves what they're doing to play you at something. For as long as it lasts, their day (cast-day.js, june-day.js) is put aside for
// one row: the chair at that table. They walk there, sit, and when it's over they go back to wherever they should be by then. What each of them is
// out for is a word: 'poker', 'chess', 'aside' (somebody who's had to get up from a chair you need).
import { carFront, carAt } from './train-measure.js';
const K = 12;

export function makeOutings({ cast, june, train, getHours, met }) {
  const out = new Map(), held = new Map(); let n = 0;                 // id → { row, what }; seat → who it's being kept for ('you' too)
  const chair = (s) => [K, 'chair', s.near.x, carFront(K) - s.near.z], find = (id) => (id === 'june' ? june() : cast() && cast().of(id));
  function begin(id, what, place, seat) {
    const w = find(id); if (!w) return false; for (const [s, who] of held) if (who === id) held.delete(s); if (seat) held.set(seat, id);
    const act = what === 'aside' ? 'watching' : 'playing', row = [0, 24, 'games', act, place]; out.set(id, { row, what });
    if (id === 'june') { const o = [0, 24, 'outing' + ++n, 'games', act, []]; if (place.seat) o.spot = { x: seat.near.x, z: seat.near.z, face: seat.face, kind: 'chair', src: seat }; else o.spot = { kind: 'stand', x: place.at[1], z: carFront(place.at[0]) - place.at[2], yaw: place.at[3] }; w.me.outing = o; }
    return true;
  }
  // …or simply goes on with what they're doing, however long it takes, where they are (or, if they were on their way somewhere, standing here)
  function stay(id, what) {
    const w = find(id); if (!w || out.has(id)) return; const me = w.me, still = me.mode === 'idle';
    if (id === 'june') { const o = still && me.act ? me.act : [0, 24, 'outing' + ++n, 'games', 'watching', []]; if (o !== me.act) o.spot = { kind: 'stand', x: me.x, z: me.z, yaw: me.yaw }; out.set(id, { row: me.act, what }); me.outing = o; return; }
    const k = carAt(me.z); out.set(id, { row: still && !me.row[4].walk ? me.row : [0, 24, me.row[2], 'watching', { at: [k, me.x, carFront(k) - me.z, me.yaw] }], what });
  }
  function end(id) { if (!out.delete(id)) return; for (const [s, who] of held) if (who === id) held.delete(s); if (id === 'june') { const j = june(); if (j) j.me.outing = null; } }
  const api = {
    at: null,                                         // the table you're at yourself ('poker'): nobody there holds cards of their own then
    row: (id) => { const o = out.get(id); return o ? o.row : null; }, what: (id) => { const o = out.get(id); return o ? o.what : null; }, find,
    nameOf: (id) => { const w = find(id); return id === 'june' ? 'June' : w ? w.name : 'Somebody'; },
    // is this chair being kept for somebody else?
    kept: (s, id) => held.has(s) && held.get(s) !== id, hold(s, who = 'you') { held.set(s, who); }, free(s) { held.delete(s); },
    sit: (id, what, s) => begin(id, what, { seat: chair(s) }, s), stand: (id, what, at) => begin(id, what, { at }), stay, end,
    home(what) { for (const [id, o] of [...out]) if (o.what === what) end(id); },
    // at once, both of you: you've walked there together
    now(id) { const o = out.get(id), w = find(id); if (!o || !w) return; if (id === 'june') w.beThere(w.me.outing, w.me.outing.spot); else w.beAt(o.row); },
    // who's in that chair, sat down
    whoIn(s) { const c = cast() && cast().cast.find((q) => q.me.seat && q.me.seat.src === s && q.me.pose === 'seat' && q.me.mode === 'idle'); if (c) return c.id; const j = june(); return j && j.me.seat && j.me.seat.src === s && j.me.mode === 'idle' ? 'june' : null; },
    // who has it, or is on the way to it
    claim(s) { const c = cast() && cast().cast.find((q) => q.me.seat && q.me.seat.src === s || q.me.T && q.me.mode !== 'idle' && q.me.T.src === s); return c ? c.id : api.whoIn(s); },
    // are they up, and not in the middle of something with you?
    free4(id) { const w = find(id); return !!w && !out.has(id) && w.me.pose !== 'lie' && !w.me.asleep && !(w.me.row && w.me.row[4].lie); },
    // so many of these who could come over: the nearest cars first
    company: (ids, many) => ids.filter((id) => api.free4(id) && !(find(id).me.row && ['poker', 'cards', 'banking'].includes(find(id).me.row[3]) && carAt(find(id).me.z) === K)).map((id, i) => [Math.abs(carAt(find(id).me.z) - K) * 2.5 + i * 0.5 + Math.random() * 3, id]).sort((a, b) => a[0] - b[0]).slice(0, Math.max(0, many)).map(([, id]) => id),
    face(id, tag) { const w = find(id); if (w && w.gesture) w.gesture(tag, false); },
    get all() { return out; },
  };
  return api;
}
