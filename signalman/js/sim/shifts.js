// The working timetables. Times are when each train is booked to pass Harrow Moor box.

const T = (s) => { const [h, m] = s.split(':').map(Number); return h * 3600 + m * 60; };

function shift(def) {
  const start = T(def.start);
  return {
    ...def,
    start,
    notes: (def.notes || []).map(([at, side, text]) => ({ at: T(at) - start, side, text: ': “' + text + '”' })),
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
    start: '06:00', weather: 'clear', notes: [['06:20', 'west', 'Morning. Kettle’s on at this end. How’s yours?'], ['07:10', 'east', 'Don’t rush me. I’ll answer when I’ve looked.']],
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
    ],
  }),
  shift({
    id: 'late', box: 'harrow', title: 'Late turn', sub: 'Dusk into dark, rain coming in off the moor',
    start: '17:40', weather: 'rain', sun: [5.8, 18.6], notes: [['18:10', 'west', 'It’s coming down in rods here. You’ll have it in ten minutes.'], ['18:48', 'east', 'Can’t see my own signals. Can you see yours?']],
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
      ['19:08', 'up', 'exp', '6.42 Northgate \u2013 Kingsport express'],
    ],
  }),
  shift({
    id: 'loop', box: 'harrow', title: 'The new loop', sub: 'A place to put a slow train while a fast one goes by',
    start: '14:00', weather: 'clear', sun: [4.0, 20.6], loop: true,
    notes: [['14:05', 'west', 'Coal for you, and the express right behind it. That’s your trouble now, not mine.'], ['14:44', 'east', 'Very smart, a loop. We asked for one in ’89.']],
    trains: [
      ['14:07', 'down', 'thr', 'Coal, Kingsport Docks \u2013 Northgate', { late: 0 }],
      ['14:11', 'down', 'exp', '1.40 Kingsport \u2013 Northgate express', { late: 0 }],
      ['14:16', 'up', 'ord', '1.50 Northgate \u2013 Kingsport stopping train'],
      ['14:27', 'up', 'fit', 'Fitted goods, Northgate \u2013 Kingsport'],
      ['14:29', 'down', 'thr', 'Biscuits and soap, Kingsport \u2013 Northgate', { late: 0 }],
      ['14:33', 'down', 'exp', '2.05 Kingsport \u2013 Northgate "The Moorman"', { late: 0 }],
      ['14:43', 'up', 'exp', '2.15 Northgate \u2013 Kingsport express'],
      ['14:52', 'down', 'thr', 'Through goods, Kingsport \u2013 Saltram Jn', { late: 0 }],
      ['14:56', 'down', 'exp', '2.31 Kingsport \u2013 Northgate express', { late: 0 }],
      ['15:06', 'up', 'thr', 'Coal empties, Northgate \u2013 Kingsport Docks'],
    ],
  }),
  shift({
    id: 'lamp', box: 'harrow', title: 'The tail lamp', sub: 'Goods all evening, and one thing to look for',
    start: '16:30', weather: 'clear', sun: [6.6, 17.3], loop: true, trouble: { divide: 1, lamp: 1 },
    notes: [['16:36', 'west', 'You’ll have read about Kingsport. I look three times now.'], ['17:20', 'east', 'Dark early. Easier to see a lamp, if there is one.']],
    trains: [
      ['16:36', 'up', 'ord', '4.10 Northgate \u2013 Kingsport stopping train'],
      ['16:41', 'down', 'thr', 'Coal empties, Kingsport \u2013 Fell End'],
      ['16:49', 'up', 'thr', 'Coal, Fell End \u2013 Kingsport'],
      ['16:56', 'down', 'exp', '4.25 Kingsport \u2013 Northgate express'],
      ['17:05', 'up', 'fit', 'Fish, Northgate Quay \u2013 Kingsport'],
      ['17:10', 'down', 'fit', 'Market goods, Kingsport \u2013 Northgate'],
      ['17:20', 'up', 'thr', 'Stone, Saltram Jn \u2013 Kingsport Docks'],
      ['17:27', 'down', 'ord', '5.00 Kingsport \u2013 Northgate stopping train'],
      ['17:36', 'up', 'exp', '5.08 Northgate \u2013 Kingsport express'],
    ],
  }),
  shift({
    id: 'lambs', box: 'harrow', title: 'Lambing time', sub: 'A bright cold morning, and gaps in the walls',
    start: '08:00', weather: 'clear', sun: [5.4, 18.9], loop: true, trouble: { obst: 1 },
    notes: [['08:08', 'east', 'Dawson’s ewes were on my bank at six. He says they aren’t his.'], ['08:42', 'west', 'Lovely morning for it.']],
    trains: [
      ['08:07', 'down', 'ord', '7.40 Kingsport \u2013 Northgate stopping train'],
      ['08:13', 'up', 'ord', '7.45 Northgate \u2013 Kingsport stopping train'],
      ['08:19', 'down', 'thr', 'Coal, Kingsport Docks \u2013 Northgate'],
      ['08:23', 'down', 'exp', '7.52 Kingsport \u2013 Northgate express'],
      ['08:28', 'up', 'exp', '8.00 Northgate \u2013 Kingsport "The Moorman"'],
      ['08:38', 'up', 'thr', 'Through goods, Northgate \u2013 Kingsport'],
      ['08:44', 'down', 'exp', '8.15 Kingsport \u2013 Northgate express'],
      ['08:53', 'down', 'le', 'Light engine to Saltram shed'],
      ['08:57', 'up', 'ord', '8.30 Northgate \u2013 Kingsport stopping train'],
    ],
  }),
  shift({
    id: 'fog', box: 'harrow', title: 'Fog', sub: 'Nothing outside the window but white',
    start: '07:00', weather: 'fog', sun: [6.8, 16.3], loop: true, trouble: { lamp: 1, divide: 1 },
    notes: [['07:09', 'west', 'I can’t see the far rail. If I say it’s gone, it’s gone. That’s all I can tell you.'], ['07:47', 'east', 'Albert’s been in. Asked after you. Didn’t look well.']],
    trains: [
      ['07:08', 'down', 'fit', 'Fitted goods, Kingsport \u2013 Northgate'],
      ['07:12', 'down', 'exp', '6.40 Kingsport \u2013 Northgate express'],
      ['07:18', 'up', 'thr', 'Coal, Fell End \u2013 Kingsport'],
      ['07:28', 'up', 'ord', '7.00 Northgate \u2013 Kingsport stopping train'],
      ['07:33', 'down', 'thr', 'Through goods, Kingsport \u2013 Saltram Jn'],
      ['07:38', 'down', 'ord', '7.10 Kingsport \u2013 Northgate stopping train'],
      ['07:44', 'up', 'fit', 'Milk, Saltram Jn \u2013 Kingsport'],
      ['07:55', 'up', 'exp', '7.27 Northgate \u2013 Kingsport express'],
      ['08:01', 'down', 'le', 'Light engine to Northgate'],
    ],
  }),
  shift({
    id: 'long', box: 'harrow', title: 'The long night', sub: 'Snow, Christmas traffic, and everything you know',
    start: '22:00', weather: 'snow', sun: [8.2, 15.8], loop: true, trouble: { lamp: 1, divide: 1, obst: 1 },
    notes: [['22:07', 'west', 'Drifts at the cutting. They’re all running, God knows how.'], ['22:52', 'east', 'If I’m slow tonight it’s because I’m digging out my own steps.'], ['23:20', 'west', 'Still there? Good. It’s nice to hear the bell.']],
    trains: [
      ['22:07', 'up', 'thr', 'Christmas goods, Northgate \u2013 Kingsport'],
      ['22:12', 'down', 'thr', 'Coal, Kingsport Docks \u2013 Northgate'],
      ['22:16', 'down', 'exp', '9.45 Kingsport \u2013 Northgate "Night Moorman"'],
      ['22:22', 'up', 'exp', '9.55 Northgate \u2013 Kingsport express'],
      ['22:32', 'up', 'fit', 'Fish, Northgate Quay \u2013 Kingsport'],
      ['22:37', 'down', 'fit', 'Parcels, Kingsport \u2013 Northgate'],
      ['22:41', 'down', 'exp', '10.10 Kingsport \u2013 Northgate relief express'],
      ['22:47', 'up', 'ord', '10.18 Northgate \u2013 Kingsport stopping train'],
      ['22:57', 'up', 'thr', 'Coal empties, Fell End \u2013 Kingsport'],
      ['23:03', 'down', 'thr', 'Christmas goods, Kingsport \u2013 Saltram Jn'],
      ['23:08', 'down', 'exp', '10.36 Kingsport \u2013 Northgate mail'],
      ['23:16', 'up', 'exp', '10.48 Northgate \u2013 Kingsport mail'],
    ],
  }),
  shift({
    id: 'last', box: 'harrow', title: 'Last turn', sub: 'Six trains, and then a code you\u2019ve never rung',
    start: '22:50', weather: 'clear', sun: [8.2, 15.9], loop: true, closing: true,
    men: {
      west: { man: 'Nell Gaunt', he: 'she', his: 'her', farewell: ': “Goodnight, Harrow Moor. Dad always said you rang a clean bell.”' },
      east: { man: 'Tom Fairley', farewell: ': “Goodnight. I looked twice. There’s nothing left on the line.”' },
    },
    notes: [['22:56', 'west', 'It’s Nell. I’ve got Dad’s chair and Dad’s kettle. Let’s do this properly.'], ['23:22', 'east', 'Grandad’s register is still here. 1874 on the first page.']],
    trains: [
      ['22:57', 'down', 'thr', 'The last goods, Kingsport \u2013 Northgate', { late: 0 }],
      ['23:01', 'down', 'exp', '10.30 Kingsport \u2013 Northgate "Night Moorman"', { late: 0 }],
      ['23:08', 'up', 'exp', '10.40 Northgate \u2013 Kingsport mail', { late: 0 }],
      ['23:18', 'up', 'fit', 'Milk, Saltram Jn \u2013 Kingsport', { late: 0 }],
      ['23:29', 'up', 'le', 'Light engine, going home', { late: 0 }],
      ['23:36', 'down', 'ord', 'The last train, Kingsport \u2013 Northgate', { late: 0 }],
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
export function freeShift({ start = 6 * 3600, hours = 2, traffic = 'busy', weather = 'clear', trouble = true, seed = 1 } = {}) {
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
    start, weather, trains, loop: true, notes: [],
    sun: weather === 'snow' ? [8.2, 15.8] : weather === 'fog' ? [6.8, 16.3] : null,
    trouble: trouble ? { lamp: 1, divide: hours > 1 ? 1 : 0, obst: 1 } : null,
  };
}
