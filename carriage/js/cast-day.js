// Carriage: where the crew and the pianist are, hour by hour (the plan is carriage-dev/people/cast/cast.json;
// here each line of it is given a spot on the train). A row: [from, to, place, act, spot, only].
// A spot is one of (k = the car, x across it, u metres back from its front wall):
//   { seat: [k, kind, x, u], or: [k, kind, x, u] }   the nearest seat of that kind (or, if you're in it, another)
//   { at: [k, x, u, yaw], clip }                     standing there
//   { walk: [[k, x, u, yaw], ...], pause: [a, b], clip, line }   going from one to the next, stopping at each
//   { lie: [k, x, y, u] }                            in bed: where the feet are, how high the mattress is
// `only` is a day it holds on: { wd: 'sun' } or { wx: ['fog'] } or { from: 9 }. The first row that holds wins,
// so the odd days are listed before the ordinary ones.
const FRONT = 0, BACK = Math.PI, WIN = Math.PI / 2, COR = -Math.PI / 2;
const bunk = (n, up) => ({ lie: [3, 0.62, up ? 1.47 : 0.47, 1.5 + (n - 1) * 2 + 0.45] });
const cabin = (n) => ({ at: [3, 1.0, 1.5 + (n - 1) * 2 + 1.12, WIN] });          // on your feet, by your own window
const mess = (x, u) => ({ seat: [3, 'bench', x, u] });
const din = (u, u2) => ({ seat: [9, 'chair', 0.92, u], or: [9, 'chair', 0.92, u2] });
const hall = (cars, yaw = COR, u = 11) => cars.map((k) => (k >= 9 && k <= 14 ? [k, k === 9 ? -0.35 : k === 10 ? -0.85 : k === 12 ? -0.1 : -0.5, k === 14 ? 6.5 : k === 12 ? 12.2 : k === 13 ? 9 : 8.5, yaw] : [k, -1.8, u, yaw]));
const BAR = [[10, 0.84, 5.2, COR], [10, 0.84, 8.0, COR], [10, 0.84, 10.8, COR], [10, 0.84, 6.6, WIN]];        // behind the bar
const bar = (clip = 'work_table', pause = [14, 34]) => ({ walk: BAR, via: [[10, 0.5, 13.85], [10, 0.84, 13.6]], line: true, pause, clip });
const PIANO = { seat: [10, 'piano', -1.25, 14.92], piano: true };
const VEST_O = { at: [4, -0.95, 0.62, WIN] }, VEST_A = { at: [4, 0.05, 0.62, COR] };

export const WHO = {
  odile: { name: 'Odile', role: 'the train manager', sex: 'f', start: 30, scale: [0.95, 0.945, 0.95], stages: 'odile' },
  anselm: { name: 'Anselm', role: 'the night conductor', sex: 'm', start: 35, scale: [1.0, 1.035, 1.0], lamp: true },
  desmond: { name: 'Desmond', role: 'the barman', sex: 'm', start: 40, scale: [1.09, 1.035, 1.12] },
  felix: { name: 'Felix', role: 'the pianist', sex: 'm', start: 40, scale: [0.95, 1.0, 0.94] },
  mina: { name: 'Mina', role: 'the purser', sex: 'f', start: 35, scale: [1.0, 1.02, 1.0], specs: true },
};

export const DAYS = {
  odile: [
    [5.25, 5.67, 'own', 'dressing', cabin(1)],
    [5.67, 6.33, 'dining', 'coffee', din(12.87, 11.02)],
    [6.33, 7, 'luggage', 'inspecting', { walk: [[2, 0.02, 13.2, COR], [2, 0.02, 16.4, WIN], [2, 0.02, 19.4, COR]], pause: [16, 28], clip: 'documents_note' }],
    [7, 8.5, 'dining', 'greeting', { walk: [[9, 0.3, 2.0, BACK + 0.5], [9, -0.35, 7.1, WIN], [9, -0.35, 11.6, COR]], pause: [25, 60] }],
    [8.5, 10.5, 'corridor', 'walking', { walk: hall([5, 7, 9, 11, 13, 15, 17, 14, 12, 10, 8, 6]), pause: [5, 12] }],
    [10.5, 11.5, 'writing', 'logbook', { seat: [13, 'chair', 0.3, 20.55] }],
    [11.5, 12, 'lounge', 'noticeboard', { at: [11, 0.62, 2.2, FRONT], clip: 'documents_note' }],
    [12, 12.75, 'mess', 'lunch', mess(-0.5, 18.5)],
    [12.75, 14.5, 'corridor', 'walking', { walk: hall([5, 7, 9, 11, 13, 15, 17, 14, 12, 10, 8, 6]), pause: [5, 12] }],
    [14.5, 15.5, 'corridor', 'walking', { walk: hall([4, 6, 8, 10, 12, 14, 16]), pause: [5, 12] }, { wx: ['fog', 'snow'] }],
    [14.5, 15.5, 'own', 'resting', cabin(1)],
    [15.5, 17, 'library', 'clock', { walk: [[13, -1.4, 5.35, COR], [13, -1.4, 5.35, COR], [13, -1.15, 12.05, COR]], pause: [50, 90] }],
    [17, 18.25, 'crewcar', 'briefing', { at: [3, -1.98, 15.7, BACK - 0.35], clip: 'documents_note' }],
    [18.25, 20, 'dining', 'dinner', din(12.87, 11.02)],
    [20, 20.25, 'rear', 'window', { at: [18, -0.5, 22.45, BACK] }, { from: 9 }],
    [20, 21.5, 'bar', 'walking', { walk: [[10, -0.85, 3.2, BACK], [10, -0.85, 7.4, WIN], [10, -0.85, 12.6, WIN], [10, -0.1, 16.5, COR], [11, -0.95, 6.4, COR]], pause: [14, 34] }],
    [21.5, 21.75, 'vestibule', 'handover', VEST_O],
    [21.75, 5.25, 'own', 'sleeping', bunk(1)],
  ],
  anselm: [
    [0.5, 1.5, 'cards', 'watching', { at: [12, 0.72, 7.05, -0.45] }],
    [2.5, 3, 'rear', 'rounds', { at: [18, -0.5, 22.45, BACK] }, { wx: ['snow'] }],
    [1.5, 3, 'corridor', 'rounds', { walk: hall([13, 11, 9, 7, 5, 4, 6, 8, 10, 14, 16, 18]), pause: [4, 10] }],
    [3, 3.5, 'luggage', 'counting', { walk: [[2, 0.02, 17.6, COR], [2, 0.02, 14.0, COR]], pause: [20, 30] }],
    [3.5, 4.33, 'galley', 'coffee', { at: [9, 0.05, 18.0, COR], clip: 'drink_idle', prop: 'cup' }],
    [4.33, 6, 'corridor', 'rounds', { walk: hall([8, 6, 4, 5, 7, 10, 12, 14, 16, 18, 15, 11]), pause: [4, 10] }],
    [6, 6.5, 'dining', 'handover', { at: [9, 0.05, 12.95, WIN] }],
    [6.5, 7, 'own', 'undressing', cabin(5)],
    [7, 14.5, 'own', 'sleeping', bunk(5)],
    [14.5, 15.25, 'mess', 'breakfast', mess(1.0, 19.3)],
    [15.25, 16.5, 'library', 'reading', { seat: [13, 'armchair', 0.15, 10.95], or: [13, 'armchair', 0.15, 10.05], prop: 'book' }],
    [16.5, 17.5, 'fitness', 'walking', { at: [14, 0.85, 12.2, FRONT], y: 0.21, clip: 'walk_neutral_01', still: true, via: [[14, 0.2, 12.2]] }],
    [17.5, 18.5, 'sauna', 'sauna', { seat: [15, 'sauna', 0.4, 13.2], or: [15, 'sauna', 0.4, 14.1] }],
    [18.5, 19.25, 'mess', 'dinner', mess(1.0, 19.3)],
    [19.25, 21.5, 'lounge', 'dozing', { seat: [11, 'armchair', -1.6, 10.3], or: [11, 'armchair', -1.6, 11.5], doze: true }],
    [21.5, 21.75, 'vestibule', 'handover', VEST_A],
    [21.75, 22.5, 'bar', 'rounds', { at: [10, -1.6, 2.05, BACK] }, { wd: 'sat' }],
    [21.75, 23.5, 'sleepers', 'rounds', { walk: [[4, -1.8, 6, WIN], [4, -1.8, 16, COR], [5, -1.8, 8, WIN], [6, -1.8, 5, COR], [6, -1.8, 15, WIN], [7, -1.8, 10, COR], [8, -1.8, 6, WIN], [8, -1.8, 17, COR]], pause: [7, 16] }],
    [23.5, 0.5, 'suites', 'rounds', { walk: [[16, -1.8, 5, COR], [16, -1.8, 17, COR], [17, -1.8, 8, WIN], [18, -1.8, 6, COR], [18, -1.8, 19, WIN]], pause: [8, 18] }],
  ],
  desmond: [
    [1.5, 9.25, 'own', 'sleeping', bunk(7), { wd: 'mon' }], [0, 1.5, 'own', 'sleeping', bunk(7), { wd: 'mon' }],
    [22, 22.5, 'bar', 'closing', bar('work_mid'), { wd: 'sun' }], [22.5, 24, 'own', 'resting', cabin(7), { wd: 'sun' }],
    [1.5, 2, 'bar', 'closing', bar('work_mid')],
    [2, 9.25, 'own', 'sleeping', bunk(7)],
    [9.25, 10, 'mess', 'breakfast', mess(1.0, 18.5)],
    [10, 11, 'bar', 'opening', bar('work_mid')],
    [11, 14.5, 'bar', 'serving', bar()],
    [14.5, 15.25, 'mess', 'lunch', mess(1.0, 18.5)],
    [15.25, 16.5, 'own', 'resting', cabin(7)],
    [16.5, 17, 'crewcar', 'safe', { at: [3, -1.98, 17.0, FRONT + 0.35], clip: 'documents_note' }],
    [17, 22.5, 'bar', 'serving', bar()],
    [22.5, 1.5, 'cards', 'banking', { seat: [12, 'chair', -0.47, 3.45], or: [12, 'chair', -0.47, 5.95] }],
  ],
  felix: [
    [1, 9, 'own', 'sleeping', { lie: [4, 0.66, 0.55, 1.98] }],
    [9, 9.75, 'dining', 'breakfast', din(3.7, 4.86)],
    [9.75, 11, 'piano', 'practising', { ...PIANO, tune: 'practice' }],
    [11, 12.5, 'own', 'writing', { seat: [4, 'sofa', -0.65, 1.96] }],
    [12.5, 13.25, 'bar', 'drink', { seat: [10, 'stool', -0.12, 12.4], or: [10, 'stool', -0.12, 11.2] }],
    [13.25, 14.25, 'dining', 'lunch', din(3.7, 4.86)],
    [14.25, 14.75, 'bar', 'listening', { seat: [10, 'armchair', 1.0, 17.9], or: [10, 'armchair', 0.15, 17.9] }],
    [15, 16, 'piano', 'playing', { ...PIANO, tune: 'alone' }, { wd: 'sun' }],
    [14.75, 16.5, 'own', 'sleeping', { lie: [4, 0.66, 0.55, 1.98] }],
    [16.5, 17.5, 'own', 'dressing', { at: [4, 0.1, 3.3, WIN] }],
    [17.5, 18.5, 'bar', 'drink', { seat: [10, 'stool', -0.12, 12.4], or: [10, 'stool', -0.12, 11.2] }, { wd: 'sun' }],
    [17.5, 18.5, 'piano', 'playing', { ...PIANO, tune: 'cocktail' }],
    [18.5, 19.5, 'mess', 'dinner', mess(-0.5, 18.5)],
    [19.5, 21, 'vestibule', 'smoking', { at: [11, 0.85, 0.72, WIN], clip: 'idle_waiting_01' }],
    [21, 24, 'own', 'writing', { seat: [4, 'sofa', -0.65, 1.96] }, { wd: 'sun' }], [0, 1, 'own', 'writing', { seat: [4, 'sofa', -0.65, 1.96] }, { wd: 'mon' }],
    [21, 24, 'piano', 'playing', { ...PIANO, tune: 'dance' }, { wd: 'sat' }],
    [21, 23.5, 'piano', 'playing', { ...PIANO, tune: 'evening' }],
    [23.5, 1, 'piano', 'tuning', { ...PIANO, tune: 'tuning' }],
  ],
  mina: [
    [6.5, 7.25, 'fitness', 'rowing', { at: [14, -0.9, 5.3, COR] }, { wd: 'sun' }],
    [6, 6.75, 'own', 'dressing', cabin(1)],
    [6.75, 7.5, 'mess', 'breakfast', mess(-0.5, 19.3)],
    [7.5, 8.25, 'luggage', 'sorting', { at: [2, 0.02, 18.6, COR], clip: 'work_mid' }],
    [8.25, 9.5, 'library', 'shelving', { walk: [[13, -1.45, 3.75, COR], [13, -1.45, 6.95, COR], [13, -1.45, 10.5, COR]], pause: [30, 60], clip: 'work_mid' }],
    [9.5, 12, 'writing', 'letters', { seat: [13, 'chair', 0.3, 17.75], or: [13, 'chair', 0.3, 19.15] }, { wd: 'sun' }],
    [16, 17, 'library', 'reading', { seat: [13, 'armchair', 0.15, 3.85], or: [13, 'armchair', 0.15, 6.5], prop: 'book' }, { wd: 'sun' }],
    [12, 12.75, 'writing', 'counter', { at: [13, -1.52, 20.0, WIN], clip: 'work_table' }, { wx: ['rain'] }],
    [9.5, 11.5, 'writing', 'counter', { at: [13, -1.52, 20.0, WIN], clip: 'work_table' }],
    [11.5, 12, 'writing', 'franking', { at: [13, -1.52, 20.0, WIN], clip: 'work_mid' }],
    [12, 12.75, 'mess', 'lunch', mess(-0.5, 19.3)],
    [12.75, 14, 'lounge', 'lostproperty', { seat: [11, 'sofa', 0.85, 16.7], or: [11, 'sofa', 0.85, 18.1] }],
    [14, 15, 'games', 'cupboard', { walk: [[12, 0.62, 9.5, WIN], [12, 0.62, 13.0, WIN]], pause: [40, 70], clip: 'work_mid' }],
    [15, 15.67, 'laundry', 'tea', { at: [3, 0.1, 20.75, COR], clip: 'drink_idle', prop: 'cup' }],
    [15.67, 16, 'library', 'clock', { at: [13, -1.2, 4.6, COR - 0.75] }],
    [16, 17, 'writing', 'counter', { at: [13, -1.52, 20.0, WIN], clip: 'work_table' }],
    [17, 18, 'crewcar', 'safe', { at: [3, -1.98, 17.0, FRONT + 0.35], clip: 'documents_note' }],
    [18, 19, 'mess', 'dinner', mess(-0.5, 19.3)],
    [19, 20.5, 'library', 'reading', { seat: [13, 'armchair', 0.15, 3.85], or: [13, 'armchair', 0.15, 6.5], prop: 'book' }],
    [21, 22.5, 'piano', 'recital', { at: [10, 0.62, 21.05, FRONT - 0.4] }, { wd: 'wed' }],
    [20.5, 22.5, 'bar', 'drink', { seat: [10, 'stool', -0.12, 11.2], or: [10, 'stool', -0.12, 10.0] }],
    [22.5, 6, 'own', 'sleeping', bunk(1, true)],
  ],
};
const WD = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const weekdayOf = (day) => WD[((day - 1) % 7 + 7) % 7];
// the row that holds now
export function rowAt(id, h, day, weather) {
  const on = (o) => !o || (o.wd === undefined || o.wd === weekdayOf(day)) && (o.wx === undefined || o.wx.includes(weather)) && (o.from === undefined || day >= o.from);
  return DAYS[id].find((r) => (r[0] < r[1] ? h >= r[0] && h < r[1] : h >= r[0] || h < r[1]) && on(r[5])) || DAYS[id][0];
}

// where a point is, in the cast's own words for places (used for you, and for them on their way)
import { carFront, carAt, LEN } from './train.js';
export function castPlace(x, z) {
  if (x > -1.34 && Math.abs(z) < 2.64) return 'yours';
  const k = carAt(z), u = carFront(k) - z, room = x > -1.34;
  if (k !== 2 && u < 1.5 || u > LEN - 1.5) return k === 18 && u > 20 ? 'rear' : 'vestibule';
  switch (k) {
    case 2: return 'luggage';
    case 3: return room ? (u < 17.5 ? 'own' : u < 20 ? 'mess' : 'laundry') : 'crewcar';
    case 9: return u > 14.9 && room ? 'galley' : 'dining';
    case 10: return u > 14.4 ? 'piano' : 'bar';
    case 11: return 'lounge';
    case 12: return u < 7.85 ? 'cards' : u < 14.55 ? 'games' : 'shuffle';
    case 13: return u > 16.95 ? 'writing' : 'library';
    case 14: return 'fitness';
    case 15: return room && u > 12.5 && u < 15.4 ? 'sauna' : room && u > 15.4 && u < 17.6 ? 'steam' : room && u > 17.6 ? 'relax' : 'spa';
    case 16: case 17: case 18: return 'suites';
    default: return room ? 'own' : 'sleepers';
  }
}
