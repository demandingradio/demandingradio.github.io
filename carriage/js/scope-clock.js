// Carriage: the telescope's clock: what moment it is over the train, how light and how cloudy, what's up, and which night a thing can be seen on.
// makeClock is called once, by scope.js, with A (what main.js gave it: getHours() and weather are used here) and V (the view: V.nights is how
// many nights the sky's been turned on, V.run how far the clock's been run from there, in days). It gives back one object, C:
//   dayNow   0 at night to 1 by day; passed: midnights so far; lastH: the hour last frame; t0: seconds since the game started. (All four
//            are changed by scope.js and scope-aim.js as time passes, so read them live, as C.dayNow and so on)
//   today(), night(), when(), tonight(), morning()   moments, in days, for heavens.js
//   cloud(), blocked()   how much is in the way; dateOf(d) a moment's date, in words
//   place_(o, d, h), up(o, d)   where a thing is in the sky, and how high; nightFor(o, d, n0) how many nights on till it's well up
//   runClock(dt, down)   , and . and /; tonightNow() what the computer on the desk is told
import { altAz, daysOf, horizon, msOf, raDec, skyAt, whereIs } from './heavens.js';
import { clamp } from './util.js';

export function makeClock({ A, V }) {
  const now = new Date(), base = daysOf(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const C = { passed: 0, lastH: A.getHours(), dayNow: 0, t0: 0, kept: null };           // (kept: tonightNow's last answer)
  const today = () => base + C.passed + A.getHours() / 24, night = () => today() + V.nights, when = () => night() + V.run;
  const tonight = () => today() + (C.dayNow > 0.35 ? (21.5 - A.getHours()) / 24 : 0);      // when you'd be looking: now, or this evening
  const morning = () => { const d = today(); return Math.floor(d) + (d % 1 > 0.42 ? 1 : 0) + 9.5 / 24; };
  const place_ = (o, d, h) => (o.v ? o.v : whereIs(o.at, d, (h || horizon(d)).up)),
    up = (o, d) => { const h = horizon(d); return altAz(h, place_(o, d, h)).alt; };
  const blocked = () => C.dayNow > 0.35 || cloud() > 0.3;
  const cloud = () => { const w = A.weather.v; return clamp(Math.max(w.ovc, w.rain, w.snow, w.fog * 0.9, (w.cover - 0.6) * 0.9), 0, 1); };
  const dateOf = (d) => new Date(msOf(d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  // the nearest night when it's well up at this hour; 0 if tonight will do. (The search can go through a whole year of
  // nights, and the book asks again each time it draws the planets' page: so each thing's last answer is kept)
  const searched = new WeakMap();
  function nightFor(o, d = today(), n0 = V.nights) {
    const good = 32;
    if (up(o, d + n0) > 20) return n0;
    if (up(o, d) > 20) return 0;
    const was = searched.get(o);
    if (was && Math.abs(was.d - d) < 1e-7) return was.n;
    let best = [-99, 0];
    for (let n = 1; n < 400; n++) { const a = up(o, d + n); if (a > best[0]) best = [a, n]; if (a > good) break; }
    searched.set(o, { d, n: best[1] }); return best[1];
  }
  // the clock, for the planets and their moons: , and . run it back and on, / puts it right
  function runClock(dt, down) {
    const r = (down.has('Period') ? 1 : 0) - (down.has('Comma') ? 1 : 0);
    V.rate = r ? clamp((Math.sign(V.rate) === r ? V.rate : r * 0.012) * Math.exp(dt * 0.85), -3, 3) : 0; V.run += V.rate * dt;
    if (down.has('Slash')) V.run = 0;
  }

  // for the computer on the desk: what's up tonight, and where the telescope points (turning it from there is aim, in scope-aim.js)
  function tonightNow() {
    if (C.kept && Math.abs(C.t0 - C.kept.t) < 0.5) return C.kept;
    const d = night(), hz = horizon(d), s = skyAt(d, hz.up), p = V.c && raDec(V.c);
    return (C.kept = { t: C.t0, date: dateOf(d),
      up: ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'moon'].map((id) => ({ name: id, alt: altAz(hz, s[id].v).alt })),
      pointing: p ? [p[0] / 15, p[1]] : null });
  }
  return Object.assign(C, { today, night, when, tonight, morning, place_, up, cloud, blocked, dateOf, nightFor, runClock, tonightNow });
}
