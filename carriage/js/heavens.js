// Carriage: where everything in the sky is, at any moment. Plain sums, no drawing: the Sun, the Moon, the
// planets and their moons, which way round each one is turned, and which part of the sky is overhead.
// Directions are unit vectors in the astronomers' fixed frame (J2000: x to the spring equinox, z to the north
// pole of the sky). Times are d, days since noon on 1 January 2000. The orbits are JPL's approximate ones and
// the Moon's the main terms of Meeus: good to about an arcminute, checked against NASA's Horizons.
const D = Math.PI / 180, AU = 149597870.7, sin = Math.sin, cos = Math.cos;
export const daysOf = (ms) => ms / 86400000 - 10957.5;                   // from a clock's milliseconds
export const msOf = (d) => (d + 10957.5) * 86400000;
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const dirOf = (ra, dec) => [cos(dec * D) * cos(ra * D), cos(dec * D) * sin(ra * D), sin(dec * D)];      // degrees in
export const raDec = (v) => { const u = unit(v); return [((Math.atan2(u[1], u[0]) / D) + 360) % 360, Math.asin(Math.max(-1, Math.min(1, u[2]))) / D]; };
export const apart = (a, b) => Math.atan2(len(cross(a, b)), dot(a, b)) / D;                                        // degrees between two directions
const EPS = 23.43928 * D, fromEcl = (v) => [v[0], v[1] * cos(EPS) - v[2] * sin(EPS), v[1] * sin(EPS) + v[2] * cos(EPS)];

// ---------- the planets round the Sun: a, e, i, mean longitude, perihelion, node, each with its drift a century ----------
const ORB = {
  mercury: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749,
    149472.67411175, 0.16047689, -0.12534081],
  venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889,
    58517.81538729, 0.00268329, -0.27769418],
  earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131,
    19140.30268499, 0.44441088, -0.29257343],
  jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714,
    3034.74612775, 0.21252668, 0.20469106],
  saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609,
    1222.49362201, -0.41897216, -0.28867794],
  uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, -0.00196176, -0.00004397, -0.00242939,
    428.48202785, 0.40805281, 0.04240589],
  neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372,
    218.45945325, -0.32241464, -0.00508664],
  pluto: [39.48211675, 0.2488273, 17.14001206, 238.92903833, 224.06891629, 110.30393684, -0.00031596, 0.0000517, 0.00004818,
    145.20780515, -0.04062942, -0.01183482],
};
function round(p, d) {
  const o = ORB[p], T = d / 36525, q = (i) => o[i] + o[i + 6] * T, a = q(0), e = q(1), I = q(2) * D, w = (q(4) - q(5)) * D, N = q(5) * D;
  const M = (((q(3) - q(4)) % 360 + 540) % 360 - 180) * D; let E = M + e * sin(M); for (let i = 0; i < 7; i++) E -= (E - e * sin(E) - M) / (1 - e * cos(E));
  const x = a * (cos(E) - e), y = a * Math.sqrt(1 - e * e) * sin(E), cw = cos(w), sw = sin(w), cN = cos(N), sN = sin(N), cI = cos(I), sI = sin(I);
  return fromEcl([(cw * cN - sw * sN * cI) * x + (-sw * cN - cw * sN * cI) * y,
    (cw * sN + sw * cN * cI) * x + (-sw * sN + cw * cN * cI) * y, sw * sI * x + cw * sI * y]);
}
// the Moon from the middle of the Earth, in kilometres (of date, then turned back to J2000)
const LR = [[0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149], [2, 0, -2, 0, 58793, 246158],
  [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733], [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620],
  [1, 0, 0, 0, -34720, 108743], [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210], [4, 0, -2, 0, 8548, -21636],
  [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824], [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675],
  [2, -1, 1, 0, 4036, -12831], [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403]];
const LB = [[0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237], [2, 0, -1, 1, 55413],
  [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198], [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216],
  [2, 0, -2, -1, 4324], [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211], [2, -1, -1, -1, 2065],
  [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828]];
function moonAt(d) {
  const T = d / 36525, L = 218.3164477 + 481267.88123421 * T, De = 297.8501921 + 445267.1114034 * T,
    M = 357.5291092 + 35999.0502909 * T, Mp = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T,
    E = 1 - 0.002516 * T;
  let l = 0, r = 0, b = 0; const k = (m) => (m ? E : 1);
  for (const [a, m, p, f, sl, cr] of LR) { const x = (a * De + m * M + p * Mp + f * F) * D; l += sl * k(m) * sin(x); r += cr * k(m) * cos(x); }
  for (const [a, m, p, f, sb] of LB) b += sb * k(m) * sin((a * De + m * M + p * Mp + f * F) * D);
  const lon = (L + l * 1e-6 - 1.39697 * T) * D, lat = b * 1e-6 * D, R = 385000.56 + r / 1000;
  return fromEcl([R * cos(lat) * cos(lon), R * cos(lat) * sin(lon), R * sin(lat)]);
}

// ---------- each world: its size (km), which way its pole points, and its turning (degrees, degrees a day) ----------
export const WORLD = {
  sun: { r: 695700, pole: [286.13, 63.87], W: [84.176, 14.1844], name: 'The Sun' },
  mercury: { r: 2440, pole: [281.01, 61.414], W: [329.5988, 6.1385108], name: 'Mercury' },
  venus: { r: 6120, pole: [272.76, 67.16], W: [160.2, -1.4813688], name: 'Venus' },
  moon: { r: 1737.4, name: 'The Moon' },
  mars: { r: 3396, flat: 0.00589, pole: [317.681, 52.887], W: [176.63, 350.89198226], name: 'Mars' },
  jupiter: { r: 71492, flat: 0.06487, pole: [268.057, 64.495], W: [284.95, 870.536], name: 'Jupiter' },
  saturn: { r: 60268, flat: 0.09796, pole: [40.589, 83.537], W: [38.9, 810.7939024], ring: [74500, 140220], name: 'Saturn' },
  uranus: { r: 25559, flat: 0.0229, pole: [257.311, -15.175], W: [203.81, -501.1600928], name: 'Uranus' },
  neptune: { r: 24764, flat: 0.0171, pole: [299.36, 43.46], W: [253.18, 536.3128492], name: 'Neptune' },
  pluto: { r: 1188, pole: [132.993, -6.163], W: [302.695, 56.3625225], name: 'Pluto' },
};
// the Moon rocks a little as it goes round, so its pole and its turning have wobbles of their own
function moonTurn(d) {
  const E = [0, 125.045 - 0.0529921 * d, 250.089 - 0.1059842 * d, 260.008 + 13.0120009 * d, 176.625 + 13.3407154 * d,
    357.529 + 0.9856003 * d, 311.589 + 26.4057084 * d, 134.963 + 13.064993 * d].map((x) => x * D),
    T = d / 36525;
  return { pole: [269.9949 + 0.0031 * T - 3.8787 * sin(E[1]) - 0.1204 * sin(E[2]) + 0.07 * sin(E[3]) - 0.0172 * sin(E[4]) + 0.0072 * sin(E[6]),
    66.5392 + 0.013 * T + 1.5419 * cos(E[1]) + 0.0239 * cos(E[2]) - 0.0278 * cos(E[3]) + 0.0068 * cos(E[4]) - 0.0029 * cos(E[6]) + 0.0009 * cos(E[7])],
    W: 38.3213 + 13.17635815 * d + 3.561 * sin(E[1]) + 0.1208 * sin(E[2]) - 0.0642 * sin(E[3]) + 0.0158 * sin(E[4]) + 0.0252 * sin(E[5]) - 0.0066 * sin(E[6]) - 0.0047 * sin(E[7]) };
}
// a world's own axes in the sky's frame: X through its longitude nought, Z its north pole
export function axes(p, d) {
  const w = WORLD[p], t = p === 'moon' ? moonTurn(d) : { pole: w.pole, W: w.W[0] + w.W[1] * d }, Z = dirOf(...t.pole),
    n = [-sin(t.pole[0] * D), cos(t.pole[0] * D), 0], m = cross(Z, n), W = (t.W % 360) * D;
  const X = add([n[0] * cos(W), n[1] * cos(W), n[2] * cos(W)], m, sin(W)); return { X, Y: cross(Z, X), Z };
}

// ---------- the moons that go round in near enough a circle, level with their planet's middle ----------
// name: [planet, how far out (km), radius (km), degrees a day, degrees on 1 January 2000 at noon (from where the equator crosses the sky's), brightness, colour]
export const MOONS = {
  io: ['jupiter', 421800, 1822, 203.4889583, 20.05, 5.0, 0xf0dc8c, 'Io'], europa: ['jupiter', 671100, 1561, 101.3747242, 214.7, 5.3, 0xf2ead8, 'Europa'],
    ganymede: ['jupiter', 1070400, 2631, 50.3176072, 221.8, 4.6, 0xcfc3ae, 'Ganymede'],
    callisto: ['jupiter', 1882700, 2410, 21.5710728, 80.75, 5.7, 0x9c9284, 'Callisto'],
  tethys: ['saturn', 294670, 531, 190.6979109, 190.35, 10.2, 0xe8e6e0, 'Tethys'], dione: ['saturn', 377420, 561, 131.5349307, 177.0, 10.4, 0xe4e0d8, 'Dione'],
    rhea: ['saturn', 527070, 764, 79.6900459, 52.2, 9.7, 0xe0dcd2, 'Rhea'], titan: ['saturn', 1221870, 2575, 22.5769756, 8.0, 8.4, 0xe8b45c, 'Titan'],
};
export function moonsOf(p, d) {
  const ra = WORLD[p].pole[0] * D, Z = dirOf(...WORLD[p].pole), n = [-sin(ra), cos(ra), 0], m = cross(Z, n), out = [];
  for (const id in MOONS) {
    const o = MOONS[id];
    if (o[0] !== p) continue;
    const a = ((o[4] + o[3] * d) % 360) * D;
    out.push({ id, name: o[7], r: o[2], mag: o[5], col: o[6], at: add([n[0] * cos(a) * o[1], n[1] * cos(a) * o[1], n[2] * cos(a) * o[1]], m, sin(a) * o[1]) });
  }
  return out;
}

// ---------- everything, seen from here ----------
// where you're standing, and the Moon
function standing(d, from) {
  const moon = moonAt(d), earth = add(round('earth', d), moon, -0.0121505844 / AU);
  return { moon, earth, here: from ? add(earth, from, 6378.14 / AU) : earth };
}
// a planet, from the Sun. (You see each one where it was when its light left)
function planetFrom(p, d, here) {
  const lt = len(add(round(p, d), here, -1)) * 0.0057755; return [round(p, d - lt), lt];
}
// from: where on Earth you stand (a unit vector out from its middle), or null for its middle
export function skyAt(d, from) {
  const { moon, earth, here } = standing(d, from), S = {};
  const put = (id, helio, extra) => {
    const v = add(helio, here, -1), au = len(v), w = WORLD[id];
    S[id] = { id, name: w.name, v: unit(v), au, km: au * AU, size: 2 * Math.asin(w.r / (au * AU)) / D,
      sun: unit([-helio[0], -helio[1], -helio[2]]), helio, r: len(helio), ...extra };
  };
  put('sun', [0, 0, 0]); S.sun.sun = S.sun.v;
  for (const p in ORB) if (p !== 'earth') { const [h, lt] = planetFrom(p, d, here); put(p, h, { lag: lt }); }
  put('moon', add(earth, moon, 1 / AU), { lag: 0.0000148 });
  // how much of the face you see is lit, 0 to 1
  for (const id in S) {
    const s = S[id]; s.phase = (1 + dot(s.sun, [-s.v[0], -s.v[1], -s.v[2]])) / 2;
  }
  return S;
}
// just the direction of one of them: the same as skyAt(d, from)[id].v, without working out all the rest
export function whereIs(id, d, from) {
  const { moon, earth, here } = standing(d, from);
  return unit(add(id === 'sun' ? [0, 0, 0] : id === 'moon' ? add(earth, moon, 1 / AU) : planetFrom(id, d, here)[0], here, -1));
}
// how bright each one looks, as astronomers count it (smaller is brighter)
export function magnitude(id, s, d) {
  const a = Math.acos(Math.max(-1, Math.min(1, 2 * s.phase - 1))) / D, k = 5 * Math.log10(Math.max(1e-6, s.r * s.au));
  if (id === 'sun') return -26.7; if (id === 'moon') return -12.7 + 0.026 * a + 4e-9 * a ** 4;
  if (id === 'mercury') return -0.6 + k + 0.0498 * a - 0.000488 * a * a + 0.00000302 * a ** 3;
  if (id === 'venus') return -4.47 + k + 0.0103 * a + 0.000057 * a * a + 0.00000013 * a ** 3;
  if (id === 'mars') return -1.52 + k + 0.016 * a;
  if (id === 'jupiter') return -9.4 + k + 0.005 * a;
  if (id === 'uranus') return -7.19 + k;
  if (id === 'neptune') return -6.87 + k;
  if (id === 'pluto') return -1 + k;
  const B = Math.abs(dot(s.v, dirOf(...WORLD.saturn.pole))); return -8.88 + k + 0.044 * a - 2.6 * B + 1.25 * B * B;
}

// ---------- which part of the sky is overhead ----------
// the line runs along the Equator, so in a day the whole sky goes over. lon: how far round the world, in degrees
export function horizon(d, lon = 0) {
  // (the last turns today's equator back to that of 2000)
  const T = d / 36525, st = 280.46061837 + 360.98564736629 * d + lon, r = (st % 360 + 360) % 360, p = 1.2812 * T;
  const up = dirOf(r - p, 0.557 * T * sin(0)), north = unit(dirOf(180, 90 - 0.5567 * T)), u = unit(add(up, north, -dot(up, north)));
  return { up: u, north, east: cross(north, u), lst: r / 15 };
}
export const altAz = (h, v) => ({ alt: Math.asin(Math.max(-1, Math.min(1, dot(v, h.up)))) / D, az: ((Math.atan2(dot(v, h.east), dot(v, h.north)) / D) + 360) % 360 });
