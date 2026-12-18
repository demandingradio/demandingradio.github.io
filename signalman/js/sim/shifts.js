// The working timetables. Times are when each train is booked to pass Harrow Moor box.

const T = (s) => { const [h, m] = s.split(':').map(Number); return h * 3600 + m * 60; };

function shift(def) {
  const start = T(def.start);
  return {
    ...def,
    start,
    trains: def.trains.map(([at, line, cls, label, extra]) => ({ at: T(at) - start, line, cls, label, ...(extra || {}) })),
  };
}

export const SHIFTS = [
  shift({
    id: 'first', box: 'harrow', title: 'First morning', sub: 'Learning the box with Albert Ince',
    start: '06:00', weather: 'clear', tutorial: true,
    trains: [
      ['06:09', 'down', 'exp', '5.20 Kingsport \u2013 Northgate express', { manual: true, late: 0 }],
      ['06:20', 'up', 'ord', '5.55 Northgate \u2013 Kingsport stopping train', { manual: true, late: 0 }],
      ['06:31', 'down', 'thr', 'Coal, Kingsport Docks \u2013 Saltram Junction', { manual: true, late: 0 }],
      ['06:40', 'up', 'exp', '6.10 Northgate \u2013 Kingsport express', { manual: true, late: 0 }],
    ],
  }),
  shift({
    id: 'early', box: 'harrow', title: 'Early turn', sub: 'A spring morning, both lines busy',
    start: '06:00', weather: 'clear',
    trains: [
      ['06:07', 'down', 'ord', '5.40 Kingsport \u2013 Northgate stopping train'],
      ['06:12', 'up', 'thr', 'Through goods, Northgate \u2013 Kingsport Docks'],
      ['06:27', 'up', 'ord', '6.00 Northgate \u2013 Kingsport stopping train'],
      ['06:34', 'down', 'exp', '6.05 Kingsport \u2013 Northgate express'],
      ['06:46', 'down', 'thr', 'Coal empties, Kingsport \u2013 Fell End'],
      ['06:58', 'up', 'exp', '6.30 Northgate \u2013 Kingsport "The Moorman"'],
      ['07:06', 'down', 'le', 'Light engine to Saltram shed'],
      ['07:15', 'up', 'fit', 'Fish, Northgate Quay \u2013 Kingsport'],
      ['07:24', 'down', 'ord', '6.58 Kingsport \u2013 Northgate stopping train'],
      ['07:38', 'up', 'ord', '7.10 Northgate \u2013 Kingsport stopping train'],
      ['07:47', 'down', 'exp', '7.20 Kingsport \u2013 Northgate express'],
      ['07:55', 'up', 'thr', 'Through goods, Saltram Jn \u2013 Kingsport Docks'],
    ],
  }),
  shift({
    id: 'late', box: 'harrow', title: 'Late turn', sub: 'Dusk into dark, rain coming in off the moor',
    start: '17:40', weather: 'rain',
    trains: [
      ['17:46', 'up', 'ord', '5.18 Northgate \u2013 Kingsport stopping train'],
      ['17:52', 'down', 'thr', 'Through goods, Kingsport Docks \u2013 Northgate'],
      ['18:01', 'down', 'exp', '5.32 Kingsport \u2013 Northgate express'],
      ['18:06', 'up', 'fit', 'Fitted goods, Northgate \u2013 Kingsport'],
      ['18:13', 'up', 'exp', '5.45 Northgate \u2013 Kingsport express'],
      ['18:22', 'down', 'ord', '5.55 Kingsport \u2013 Northgate stopping train'],
      ['18:31', 'up', 'thr', 'Coal, Fell End \u2013 Kingsport'],
      ['18:37', 'down', 'le', 'Light engine to Northgate'],
      ['18:44', 'down', 'fit', 'Market goods, Kingsport \u2013 Northgate'],
      ['18:52', 'up', 'ord', '6.25 Northgate \u2013 Kingsport stopping train'],
      ['19:03', 'down', 'exp', '6.35 Kingsport \u2013 Northgate "Night Moorman"'],
      ['19:09', 'up', 'le', 'Light engine to Kingsport shed'],
      ['19:18', 'down', 'thr', 'Through goods, Kingsport \u2013 Saltram Jn'],
      ['19:26', 'up', 'exp', '7.00 Northgate \u2013 Kingsport express'],
    ],
  }),
];

export const shiftById = (id) => SHIFTS.find((s) => s.id === id);

// A free turn: a timetable made up to order.
const PLACES = {
  down: ['Kingsport \u2013 Northgate', 'Kingsport Docks \u2013 Saltram Jn', 'Kingsport \u2013 Fell End', 'Ellerby \u2013 Northgate'],
  up: ['Northgate \u2013 Kingsport', 'Saltram Jn \u2013 Kingsport Docks', 'Fell End \u2013 Kingsport', 'Northgate Quay \u2013 Kingsport'],
};
const NAMES = { exp: 'express', ord: 'stopping train', fit: 'fitted goods', thr: 'through goods', le: 'light engine' };
export function freeShift({ start = 6 * 3600, hours = 2, traffic = 'busy', weather = 'clear', seed = 1 } = {}) {
  let a = seed | 0;
  const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gap = { light: [9, 16], busy: [6, 11], heavy: [4.5, 8] }[traffic];
  const mixw = [['ord', 0.3], ['exp', 0.2], ['thr', 0.24], ['fit', 0.16], ['le', 0.1]];
  const pick = () => { let r = R(); for (const [k, p] of mixw) { if ((r -= p) <= 0) return k; } return 'ord'; };
  const trains = [];
  for (const line of ['down', 'up']) {
    let t = 4 * 60 + R() * gap[1] * 60;
    while (t < hours * 3600 - 5 * 60) {
      const cls = pick();
      const clock = start + t, hh = Math.floor(clock / 3600) % 24, mm = Math.floor(clock / 60) % 60;
      const d0 = clock - (22 + Math.floor(R() * 20)) * 60, dh = Math.floor(d0 / 3600) % 12 || 12, dm = Math.floor(d0 / 60) % 60;
      const dep = cls === 'exp' || cls === 'ord' ? `${dh}.${String(dm).padStart(2, '0')} ` : '';
      const where = PLACES[line][Math.floor(R() * PLACES[line].length)];
      trains.push({ at: Math.round(t), line, cls, label: dep + where + ' ' + NAMES[cls] });
      t += (gap[0] + R() * (gap[1] - gap[0])) * 60 * (cls === 'thr' ? 1.2 : 1);
    }
  }
  trains.sort((p, q) => p.at - q.at);
  const hh = Math.floor(start / 3600), mm = Math.floor(start / 60) % 60;
  return {
    id: 'free', box: 'harrow', title: 'Free turn', free: true,
    sub: `${traffic[0].toUpperCase() + traffic.slice(1)} traffic, ${weather === 'clear' ? 'fair weather' : weather}, from ${hh}.${String(mm).padStart(2, '0')}`,
    start, weather, trains,
  };
}
