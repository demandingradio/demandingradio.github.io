// Carriage, the mice: cool points. Tricks add up in a line, and the line's multiplied by how many different things are in it.
// Do the same thing again in one line and it's worth half as much each time; do it line after line and it wears a bit thin, until you've done something else. Land it and it's yours; fall and you lose the line, never your total.
export const WORTH = { Kickflip: 100, Heelflip: 100, 'Shove-it': 80, Impossible: 150, 'Varial Kickflip': 200, 'Varial Heelflip': 200, '360 Flip': 350, 'Laser Flip': 400,
  '50-50': 100, '5-0': 150, Nosegrind: 150, Boardslide: 150, Indy: 60, Tailgrab: 80, Nosegrab: 80, Manual: 50, Air: 0, Ollie: 0,
  'Loop the Pipe': 300, 'Secret Way': 500, 'Christ Air': 2000, 'Backflip Indy': 1600, Airwalk: 1400, 'The 900': 2500, 'Rocket Air': 1500, McTwist: 2200, Superman: 1800, 'Triple Kickflip': 1700, 'Judo Air': 1300 };
export const EACH = { grind: 130, manual: 90, grab: 150, high: 40 };             // for every second on a rail, on two wheels or holding on; and for each bit of height over the lip
const spin = (deg) => { const h = deg / 180; return 50 + 50 * h * h; }, PLAIN = new Set(['Air', 'Ollie']);
export const COOL = [[600, 'cool'], [2000, 'very cool'], [5000, 'cold'], [12000, 'ice cold'], [30000, 'absolute zero']];

export function makeScore() {
  const P = { total: 0, best: 0, base: 0, times: 1, open: false, airs: 0, seen: new Map(), worn: new Map() };
  const clear = () => { P.base = 0; P.times = 1; P.open = false; P.airs = 0; P.seen.clear(); }, fade = (name) => 0.5 ** Math.max(0, (P.seen.get(name) || 1) - 1) * 0.75 ** (P.worn.get(name) || 0);
  const sum = () => Math.round(P.base) * P.times;
  // what happened, from the skater's events. Gives back { got, word, best } when a line's landed, { lost } when it isn't
  function hear(e) {
    if (e.what === 'trick') { P.open = true; P.seen.set(e.name, (P.seen.get(e.name) || 0) + 1); P.base += (WORTH[e.name] ?? spin(+e.name || 0)) * fade(e.name); P.times = Math.max(1, [...P.seen.keys()].filter((k) => !PLAIN.has(k)).length); }
    if (e.what === 'land' && e.over > 0) P.base += e.over * EACH.high * 0.85 ** P.airs++;
    if (e.what === 'done') { const got = sum(); let word = '', level = -1; COOL.forEach(([n, w], i) => { if (got >= n) { word = w; level = i; } }); const best = got > P.best; P.total += got; if (best) P.best = got; for (const [k, v] of P.worn) P.worn.set(k, Math.max(0, v - 0.34)); for (const k of P.seen.keys()) P.worn.set(k, Math.min(3, (P.worn.get(k) || 0) + 1)); clear(); return got ? { got, word, level, best } : null; }
    if (e.what === 'bail') { const lost = sum(); clear(); return lost ? { lost } : null; }
    return null;
  }
  function step(S, dt) {
    if (S.mode === 'grind') P.base += EACH.grind * fade(S.kind) * dt; else if (S.mode === 'ground' && S.manual) P.base += EACH.manual * fade('Manual') * dt; else if (S.mode === 'air' && S.grab) P.base += EACH.grab * fade(S.grab) * dt;
  }
  return { P, hear, step, sum, clear };
}
