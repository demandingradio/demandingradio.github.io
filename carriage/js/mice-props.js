// Carriage, the mice: the things standing, hanging and floating in the tunnels, as big as they'd look to a mouse. Each is
// a few simple shapes stuck together, in colour; the ones marked 'glow' give off light. About 4 to 10 units tall, standing on y = 0
// (the hanging ones hang down from it).
import * as THREE from '../vendor/three.module.js';

export const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), C = (a, b, h, s = 14, open = false) => new THREE.CylinderGeometry(a, b, h, s, 1, open),
  S = (r, s = 14) => new THREE.SphereGeometry(r, s, Math.ceil(s * 0.7));
export const T = (r, t, s = 24) => new THREE.TorusGeometry(r, t, 8, s), D = (r, k = 0) => new THREE.OctahedronGeometry(r, k),
  ICO = (r, k = 1) => new THREE.IcosahedronGeometry(r, k), LATHE = (p, s = 18) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), s);
export const CONE = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);
export const put = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
  new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
export const H = Math.PI / 2, around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2, i)).flat();
export const brass = 0xc9963e, steel = 0xaab2ba, dark = 0x2a2622, wood = 0x8a5a34;
const spin = (r, h, n, col, teeth = 0.22) => [[put(C(r, r, h, 28), 0, 0, 0, H), col], [put(C(r * 0.3, r * 0.3, h * 1.7, 14), 0, 0, 0, H), dark],
  ...around(n, (a) => [[put(B(r * teeth, r * 0.24, h), Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0, 0, 0, a), col]]),
  ...around(5, (a) => [[put(C(r * 0.16, r * 0.16, h * 1.06, 12), Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0, H), dark]])];

// name: () => [[shape, colour, 'glow'?], …]
export const PROPS = {
  gear: () => spin(4, 0.9, 14, brass), cog: () => spin(2.2, 0.8, 10, steel), bigGear: () => spin(7, 1.1, 22, 0xa8772e, 0.16),
  planet: () => [[S(2.6, 24), 0xd99a5b], [put(T(2.64, 0.12, 40), 0, 0.7, 0, H, 0, 0, 0.94, 0.94, 1), 0x9c5f36],
    [put(T(4.2, 0.35, 48), 0, 0, 0, H * 0.8, 0, 0, 1, 1, 0.25), 0xe8d3a4]],
  world: () => [[S(2, 24), 0x3f78c8], [put(S(2, 10), 0.35, 0.3, 0.3, 0, 0, 0, 0.93), 0x4d9a5a], [put(S(0.5, 10), 3.8, 0.8, 0), 0xd8d8d8]],
  star: () => [[D(1), 0xfff0b8, 'glow'], [put(D(0.8), 0, 0, 0, 0, H / 2, 0, 0.5, 2, 0.5), 0xfff0b8, 'glow']],
  lens: () => [[put(T(6.4, 0.5, 40), 0, 0, 0), brass], [put(T(5.8, 0.18, 40), 0, 0, 0.4), 0xf4d999], [put(C(0.4, 0.4, 3.4, 10), 0, -7.8, 0), brass]],
  spring: () => [[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 70 },
    (_, i) => new THREE.Vector3(Math.cos(i * 0.55) * (1.5 + 0.5 * Math.cos(i / 69 * Math.PI * 2)), i * 0.13,
      Math.sin(i * 0.55) * (1.5 + 0.5 * Math.cos(i / 69 * Math.PI * 2))))),
    200, 0.17, 6),
    0xd8dde2]],
  feather: () => [[put(S(1, 12), 0, 0, 0, 0, 0, 0, 2.6, 0.12, 0.75), 0xffffff], [put(C(0.05, 0.09, 6.4, 6), 0.5, 0, 0, 0, 0, H), 0xe8dccb]],
  pillow: () => [[put(S(1, 18), 0, 1.3, 0, 0, 0, 0, 4, 1.4, 2.8), 0xfff6ee], [put(T(1, 0.06, 40), 0, 1.3, 0, H, 0, 0, 3.8, 2.65, 2), 0xe7a9b0]],
  gem: () => [[put(C(2, 1.4, 0.8, 8), 0, 4, 0), 0xd23a5c], [put(CONE(2, 3.2, 8), 0, 2, 0, Math.PI), 0xb01c44], [put(C(1.3, 2, 0.4, 8), 0, 4.55, 0), 0xff89a4]],
  emerald: () => [[put(C(1.7, 1.7, 3, 6), 0, 1.6, 0), 0x25a86b], [put(CONE(1.7, 1.3, 6), 0, 3.75, 0), 0x6fe3a6]],
  sapphire: () => [[put(D(2.1), 0, 2.4, 0, 0, 0.4, 0, 0.8, 1.15, 0.8), 0x3a6de0]],
  pearls: () => around(18, (a) => [[put(S(0.55, 10), Math.cos(a) * 3.3, -3.6 + Math.sin(a) * 3.2, 0), 0xfff4e6]]),
  chandelier: () => [[put(C(0.12, 0.12, 4, 6), 0, -2, 0), brass], [put(T(3, 0.2), 0, -4, 0, H), brass],
    ...around(8,
      (a) => [[put(C(0.22, 0.3, 1, 8), Math.cos(a) * 3, -3.4, Math.sin(a) * 3), 0xfffbe8],
        [put(S(0.34, 8), Math.cos(a) * 3, -2.6, Math.sin(a) * 3, 0, 0, 0, 1, 1.6, 1), 0xffd68a, 'glow'],
        [put(D(0.35), Math.cos(a) * 2.4, -5.2, Math.sin(a) * 2.4, 0, 0, 0, 0.8, 1.7, 0.8), 0xe8f4ff]])],
  pixelTree: () => [[put(B(1, 3, 1), 0, 1.5, 0), 0x306230], [put(B(4, 2, 4), 0, 4, 0), 0x8bac0f], [put(B(2, 2, 2), 0, 6, 0), 0x9bbc0f]],
  pixelHeart: () => [[0, 0], [-1, 1], [1, 1], [0, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2], [-2, 3], [-1, 3], [1, 3],
    [2, 3]].map(([x, y]) => [put(B(0.96, 0.96, 0.96), x, y, 0), 0xc4d84a, 'glow']),
  pixelBlock: () => [[put(B(4, 4, 4), 0, 2, 0), 0x8bac0f], [put(B(4.2, 0.6, 4.2), 0, 3.9, 0), 0x0f380f], [put(B(4.2, 0.6, 4.2), 0, 0.3, 0), 0x0f380f]],
  duck: () => [[put(S(1, 18), 0, 1.5, 0, 0, 0, 0, 1.7, 1.3, 2.3), 0xffd02a], [put(S(1.25, 16), 0, 3.6, -1.1), 0xffd02a],
    [put(S(1, 12), 0, 3.4, -2.3, 0, 0, 0, 0.7, 0.3, 0.7), 0xff7a1a], [put(S(0.2, 8), 0.65, 3.95, -2.1), 0x111111],
    [put(S(0.2, 8), -0.65, 3.95, -2.1), 0x111111], [put(CONE(0.8, 1.6, 8), 0, 2.2, 2.2, 1), 0xffd02a]],
  towels: () => [0, 1, 2].flatMap((i) => [[put(C(1, 1, 5, 14), 0, 1 + i * 1.7, (i % 2) * 0.4, 0, 0, H), [0xffffff, 0x9fd8d2, 0xffffff][i]]]),
  tap: () => [[put(C(0.7, 0.9, 4, 14), 0, 2, 0), steel], [put(T(1.6, 0.55, 20), 0, 4, -1.6, 0, H), steel], [put(T(1, 0.28, 16), 0, 5.4, 1.2), 0xd9e2e6]],
  bubble: () => [[S(1, 18), 0xbfeff2]],
  plates: () => [0, 1, 2, 3].map((i) => [put(C(3.4 - i * 0.12, 2.2, 0.5, 26), 0, 0.4 + i * 0.62, 0), i % 2 ? 0xffffff : 0xe8eef4]),
  weight: () => [[put(C(3, 3, 1, 26), 0, 3, -2.4, H), 0x24262b], [put(C(3, 3, 1, 26), 0, 3, 2.4, H), 0x24262b], [put(C(0.5, 0.5, 9, 12), 0, 3, 0, H), steel],
    [put(T(2.3, 0.14), 0, 3, -2.95), 0xff7a1e], [put(T(2.3, 0.14), 0, 3, 2.95), 0xff7a1e]],
  bag: () => [[put(C(0.1, 0.1, 3, 6), 0, -1.5, 0), steel], [put(C(1.9, 1.9, 7, 20), 0, -6.5, 0), 0xb3261d], [put(C(1.93, 1.93, 0.6, 20), 0, -4, 0), 0xf4f0e6],
    [put(S(1.9, 18), 0, -10, 0, 0, 0, 0, 1, 0.4, 1), 0x7e1812]],
  skittle: () => [[LATHE([[0.01, 0], [1, 0], [1.4, 2], [1.1, 4], [0.55, 5.4], [0.8, 6.6], [0.5, 7.4], [0.01, 7.6]]), 0xf6f1e6],
    [put(T(0.62, 0.16), 0, 5.4, 0, H), 0xd22f2f]],
  speaker: () => [[put(B(6, 9, 3.4), 0, 4.5, 0), 0x0c0d11], [put(C(2.2, 1.2, 0.7, 26), 0, 3, -1.8, -H), 0x2b2e36],
    [put(C(1.1, 0.6, 0.5, 20), 0, 7, -1.8, -H), 0x2b2e36], [put(T(2.25, 0.13, 32), 0, 3, -2.1), 0xff2bd0, 'glow'],
    [put(T(1.15, 0.1, 24), 0, 7, -2), 0x27e6ff, 'glow']],
  tube: () => [[put(C(0.28, 0.28, 15, 8), 0, 0, 0), 0x27e6ff, 'glow'], [put(C(0.5, 0.5, 0.8, 8), 0, 7.6, 0), 0x111217], [put(C(0.5, 0.5, 0.8, 8), 0, -7.6, 0), 0x111217]],
  mirrorball: () => [[put(C(0.1, 0.1, 5, 6), 0, -2.5, 0), 0x333333], [put(ICO(2.6, 2), 0, -7.2, 0), 0xe8f0ff]],
  die: () => [[put(B(4, 4, 4), 0, 2, 0), 0xf7f2e6],
    ...[[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]].flatMap(([a, b]) => [[put(C(0.36, 0.36, 0.06, 12), a, 2 + b, -2.01, H), 0xb81d2d],
      [put(C(0.36, 0.36, 0.06, 12), -2.01, 2 + b, a, 0, 0, H), 0xb81d2d], [put(C(0.36, 0.36, 0.06, 12), 2.01, 2 + b, a, 0, 0, H), 0xb81d2d]]),
    [put(C(0.5, 0.5, 0.06, 12), 0, 4.01, 0), 0xb81d2d]],
  domino: () => [[put(B(3.4, 7, 1), 0, 3.5, 0), 0x17171c], [put(B(3, 0.14, 1.04), 0, 3.5, 0), 0xf6f0e2],
    ...[[-0.8, 1.2], [0.8, 2.4], [0, 1.8], [-0.8, 5.8], [0.8, 4.6], [0.8, 5.8], [-0.8, 4.6]].map(([x, y]) => [put(C(0.32, 0.32, 1.06, 12), x, y, 0, H), 0xf6f0e2])],
  pawn: () => [[LATHE([[0.01, 0], [2, 0], [2, 0.6], [1.2, 1.2], [0.7, 4], [1.2, 4.6], [0.6, 5], [0.01, 5]]), 0xe9d3a5], [put(S(1.25, 16), 0, 6, 0), 0xe9d3a5]],
  card: () => [[put(B(5, 7, 0.08), 0, -4, 0), 0xfbf6ea], [put(D(1.2), 0, -4, 0, 0, 0, 0, 1, 1.35, 0.1), 0xc2192b]],
  marble: () => [[put(S(1.8, 22), 0, 1.8, 0), 0x3aa6d8], [put(T(1.5, 0.32, 24), 0, 1.8, 0, 0.6, 0.5), 0xffd23f]],
  log: () => [[put(C(1.6, 1.7, 9, 12), 0, 1.6, 0, 0, 0, H), 0x3a241a], [put(C(1.35, 1.35, 9.1, 12), 0, 1.6, 0, 0, 0, H), 0xff6a1e, 'glow'],
    [put(C(1.5, 1.4, 8, 10), 0.4, 4, 0.8, 0, 0.5, H), 0x2c1a13]],
  ember: () => [[put(ICO(1.5, 0), 0, 0.9, 0), 0xff5a14, 'glow'], [put(ICO(1.6, 0), 1.8, 0.8, 0.6, 1), 0x1c1210], [put(ICO(1.3, 0), -1.5, 0.7, 0.9, 2), 0x241512]],
  flame: () => [[put(S(1, 12), 0, 1.6, 0, 0, 0, 0, 1, 2, 1), 0xff7a1a, 'glow'], [put(CONE(0.75, 2.8, 10), 0, 3.8, 0), 0xffb43a, 'glow'],
    [put(S(0.6, 10), 0, 1.4, 0, 0, 0, 0, 1, 1.8, 1), 0xfff0b0, 'glow']],
  hammer: () => [[put(C(0.28, 0.28, 8, 8), 0, -4, 0), wood], [put(B(1.4, 1.5, 3.4), 0, -8.2, -0.6), 0xe8dcc8],
    [put(S(1, 12), 0, -8.2, -2.4, 0, 0, 0, 0.75, 0.9, 1), 0xfaf4e8], [put(B(1.5, 0.5, 1.2), 0, -7.4, 0.4), 0x9c2323]],
  bottle: () => [[LATHE([[0.01, 0], [1.5, 0], [1.6, 0.4], [1.6, 5], [0.6, 6.6], [0.55, 8.6], [0.75, 8.7], [0.75, 9.2], [0.01, 9.2]]), 0x1f6b38],
    [put(C(1.63, 1.63, 2.2, 18, true), 0, 2.8, 0), 0xf0e2bd], [put(C(0.8, 0.8, 0.9, 12), 0, 9, 0), 0xb8862c]],
  tumbler: () => [[put(C(1.7, 1.4, 3.6, 18, true), 0, 1.8, 0), 0xcfe6ea], [put(C(1.5, 1.35, 1.8, 18), 0, 1, 0), 0xe08a1c],
    [put(B(1.1, 1.1, 1.1), 0.2, 2, 0, 0.4, 0.5), 0xeaf6ff]],
  fork: () => [[put(C(0.3, 0.4, 7, 8), 0, -3.5, 0, 0, 0, 0, 1, 1, 0.5), 0xdfe5ea], [put(B(2.4, 1.2, 0.4), 0, -7.4, 0), 0xdfe5ea],
    ...[-0.9, -0.3, 0.3, 0.9].map((x) => [put(B(0.3, 3, 0.3), x, -9.4, 0), 0xdfe5ea])],
  spoon: () => [[put(C(0.3, 0.4, 8, 8), 0, -4, 0, 0, 0, 0, 1, 1, 0.5), 0xdfe5ea], [put(S(1, 16), 0, -9.4, 0, 0, 0, 0, 1.5, 2.2, 0.4), 0xdfe5ea]],
  pan: () => [[put(C(2.6, 2.3, 2.2, 24), 0, -5.2, 0, H), 0xb9683a], [put(B(0.6, 3.6, 0.3), 0, -1.6, 0), 0x33291f]],
  cloche: () => [[put(new THREE.SphereGeometry(3.4, 24, 10, 0, Math.PI * 2, 0, H), 0, 0.4, 0), 0xe9eef2], [put(C(4, 4, 0.4, 28), 0, 0.2, 0), 0xcfd6dc],
    [put(S(0.5, 10), 0, 4.1, 0), brass]],
  cloud: () => [[S(2, 14), 0xe9e6ff], [put(S(1.6, 12), 2.1, -0.3, 0.3), 0xdcd8ff], [put(S(1.7, 12), -2, -0.2, -0.2), 0xf4f1ff],
    [put(S(1.2, 12), 0.7, 1.3, 0), 0xffffff], [put(S(1, 10), 3.5, -0.6, 0), 0xcfcaf5]],
  moon: () => [[put(T(2.4, 0.9, 30), 0, 0, 0, 0, 0, 0.6, 1, 1, 0.7), 0xfff0c2, 'glow']],
  reel: () => [[put(C(4, 4, 0.16, 36), 0, 0, 0.7, H), 0xb8b4aa], [put(C(4, 4, 0.16, 36), 0, 0, -0.7, H), 0xb8b4aa], [put(C(3.3, 3.3, 1.2, 30), 0, 0, 0, H), 0x1c1713], [put(C(0.7, 0.7, 1.9, 16), 0, 0, 0, H), brass],
    ...around(5, (a) => [[put(C(0.92, 0.92, 1.66, 18), Math.cos(a) * 2.2, Math.sin(a) * 2.2, 0, H), 0x4a4038]])],
  tickets: () => [[put(C(1.5, 1.5, 1.5, 24), 0, 0.75, 0), 0xe0584a], [put(C(0.5, 0.5, 1.54, 14), 0, 0.75, 0), 0x3a2018], ...[0, 1, 2, 3].map((i) => [put(B(1.5, 0.07, 1.4), 2 + i * 1.5, 0.06 + (i % 2) * 0.05, -0.75 + i * 0.12, 0, i * 0.1, 0), i % 2 ? 0xf0d8a8 : 0xe0584a])],
  clock: () => [[put(C(4.2, 4.2, 1, 36), 0, 0, 0, H), brass], [put(C(3.8, 3.8, 1.06, 36), 0, 0, 0, H), 0xf6efdc],
    ...around(12, (a) => [[put(B(0.26, 0.8, 1.12), Math.sin(a) * 3.2, Math.cos(a) * 3.2, 0, 0, 0, -a), dark]]),
    [put(B(0.3, 2.8, 1.2), 0.5, 1.2, 0, 0, 0, -0.4), dark], [put(B(0.36, 2, 1.2), -0.8, -0.5, 0, 0, 0, 2.1), dark]],
  pendulum: () => [[put(C(0.16, 0.16, 11, 8), 0, -5.5, 0), 0xd8b25a], [put(C(2, 2, 0.6, 26), 0, -11.6, 0, H), brass],
    [put(C(1.4, 1.4, 0.7, 26), 0, -11.6, 0, H), 0xf0cf85]],
  icicle: () => [[put(CONE(0.9, 7, 8), 0, -3.5, 0, Math.PI), 0xcdeeff], [put(CONE(0.6, 4.4, 8), 1.3, -2.2, 0.3, Math.PI), 0xe6f8ff],
    [put(CONE(0.5, 3.2, 8), -1.1, -1.6, -0.2, Math.PI), 0xb6e2fb]],
  crystal: () => [[put(C(0.9, 1.1, 5, 6), 0, 2.5, 0), 0x9fdcff], [put(CONE(0.9, 1.6, 6), 0, 5.8, 0), 0xdff5ff],
    [put(C(0.6, 0.8, 3.4, 6), 1.5, 1.5, 0, 0, 0, -0.45), 0x79c4f2], [put(C(0.5, 0.7, 3, 6), -1.3, 1.3, 0.3, 0.2, 0, 0.5), 0xbfeaff]],
  snowman: () => [[put(S(2, 16), 0, 1.7, 0), 0xffffff], [put(S(1.4, 14), 0, 4.4, 0), 0xffffff], [put(CONE(0.25, 1.4, 8), 0, 4.5, -1.9, -H), 0xff8a2a],
    [put(S(0.18, 8), 0.5, 4.9, -1.25), 0x111111], [put(S(0.18, 8), -0.5, 4.9, -1.25), 0x111111], [put(T(1.3, 0.35), 0, 3.4, 0, H), 0xc22c2c]],
  mushroom: () => [[put(C(0.6, 0.9, 4, 12), 0, 2, 0), 0xe9dcc4],
    [put(new THREE.SphereGeometry(2.7, 20, 8, 0, Math.PI * 2, 0, H), 0, 3.6, 0, 0, 0, 0, 1, 0.8, 1), 0x3bd6b4, 'glow'],
    [put(C(2.6, 0.8, 0.5, 20), 0, 3.45, 0), 0xbdeee0], [put(C(0.3, 0.45, 2, 10), 2.4, 1, 0.8), 0xe9dcc4],
    [put(new THREE.SphereGeometry(1.2, 14, 6, 0, Math.PI * 2, 0, H), 2.4, 1.8, 0.8), 0x7be88a, 'glow']],
  fern: () => around(7,
    (a, i) => [[put(S(1, 8), Math.cos(a) * 1.9, 2 + (i % 3) * 0.6, Math.sin(a) * 1.9, 0, -a, 0.75, 2.6, 0.1, 0.5), [0x4d8a34, 0x6cab40, 0x35702c][i % 3]]]),
  root: () => [[new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.8, -3, 0.5], [-0.6, -6, 0], [0.7, -9, -0.6],
    [0.2, -11, 0.2]].map((p) => new THREE.Vector3(...p))),
    24, 0.42, 7),
    0x7a5636],
    [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.8, -3, 0.5], [2, -5, 1], [2.3, -7, 0.4]].map((p) => new THREE.Vector3(...p))), 12, 0.22, 6), 0x8c6744]],
  flower: () => [[put(C(0.2, 0.26, 5, 8), 0, 2.5, 0), 0x4d8a34],
    ...around(7, (a) => [[put(S(0.9, 10), Math.cos(a) * 1.3, 5.2 + Math.sin(a) * 1.3, 0, 0, 0, a, 1, 0.55, 0.3), 0xff8fb8]]),
    [put(S(0.8, 12), 0, 5.2, -0.2), 0xffd34a]],
  house: () => [[put(B(6, 6, 5), 0, 3, 0), 0xc56b4a], [put(C(0.1, 4.7, 3.4, 4), 0, 7.7, 0, 0, H / 2, 0, 1, 1, 0.86), 0x4a3b52],
    [put(B(1.5, 2.8, 0.2), 0, 1.4, -2.52), 0x3b5d78], [put(S(0.14, 6), 0.5, 1.4, -2.7), brass],
    ...[[-1.9, 3.6], [1.9, 3.6], [0, 4.6]].map(([x, y]) => [put(B(1.2, 1.3, 0.2), x, y, -2.52), 0xffd58a, 'glow']),
    [put(B(0.9, 2.6, 0.9), 1.7, 8.4, 0.8), 0x8a4b38]],
  shop: () => [[put(B(7, 5, 5), 0, 2.5, 0), 0x5f8f86], [put(B(7.6, 0.6, 5.8), 0, 5.2, 0), 0xefe2c4],
    [put(B(4.4, 2.3, 0.2), -0.9, 2.3, -2.52), 0xffdf9c, 'glow'], [put(B(1.2, 2.8, 0.2), 2.4, 1.4, -2.52), 0x7a3b2e],
    ...[-3, -1.8, -0.6, 0.6, 1.8, 3].map((x, i) => [put(B(1.2, 0.16, 1.8), x, 4, -3.2, 0.4), i % 2
    ? 0xffffff : 0xcc3d3d])],
  tower: () => [[put(C(2, 2.3, 10, 16), 0, 5, 0), 0xe6d3a8], [put(CONE(2.9, 3.6, 16), 0, 11.8, 0), 0x94423a],
    ...[2.6, 5.2, 7.8].map((y, i) => [put(B(0.9, 1.2, 0.3), Math.sin(i) * 0.8, y, -2.05), 0xffd58a, 'glow'])],
  bunting: () => [[put(C(0.06, 0.06, 9, 5), 0, -0.6, 0, 0, 0, H), 0x55453a],
    ...[-3.6, -1.8, 0, 1.8, 3.6].map((x, i) => [put(CONE(0.85, 1.9, 3), x, -1.6, 0, 0, 0, Math.PI, 1, 1, 0.12), [0xd64545, 0xf2c14e, 0x4e9f8a, 0x5b7fc7, 0xe88bb0][i]])],
  washing: () => [[put(C(0.06, 0.06, 11, 5), 0, -0.4, 0, 0, 0, H), 0xd9cbb2],
    ...[[-3.6, 0xf4f0e6], [-1.2, 0x8fb7d9], [1.2, 0xe2a6b2], [3.4, 0xf0d894]].flatMap(([x, c]) => [[put(B(1.7, 2, 0.12), x, -1.6, 0), c],
      [put(B(0.7, 0.8, 0.12), x - 1, -1.1, 0, 0, 0, 0.6), c], [put(B(0.7, 0.8, 0.12), x + 1, -1.1, 0, 0, 0, -0.6), c]])],
  bulb: () => [[put(C(0.07, 0.07, 3, 5), 0, -1.5, 0), dark], [put(C(0.4, 0.4, 0.8, 10), 0, -3.2, 0), brass], [put(S(0.85, 14), 0, -4.2, 0), 0xffdf9a, 'glow']],
  relay: () => [[put(B(5, 7, 2.4), 0, 3.5, 0), 0x3d4650], [put(B(4.4, 1.6, 0.2), 0, 5.7, -1.25), 0x11161a],
    ...[-1.5, -0.5, 0.5, 1.5].map((x, i) => [put(S(0.28, 8), x, 5.7, -1.4), i % 2
    ? 0xff3a2a
    : 0x3aff6a, 'glow']),
      ...[-1.4, 0, 1.4].flatMap((x) => [[put(C(0.35, 0.35, 0.4, 10), x, 3.6, -1.3, H), 0x0f0f12], [put(B(0.24, 1.2, 0.5), x, 3.7, -1.5, 0.5), 0xd8d8d8]]),
      [put(B(3.6, 0.9, 0.2), 0, 1.6, -1.25), 0xe8c24a]],
  coil: () => [[put(C(1.1, 1.1, 5, 14), 0, 2.8, 0), 0x1b1b20],
    ...Array.from({ length: 9 }, (_, i) => [put(T(1.25, 0.22, 20), 0, 0.9 + i * 0.5, 0, H), 0xd07a3c]), [put(S(0.8, 12), 0, 6, 0), 0xbfe4ff, 'glow']],
  cable: () => [[new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-7, 0, 0], [-4, -2.6, 0.3], [0, -3.8, 0], [4, -2.6, -0.3],
    [7, 0, 0]].map((p) => new THREE.Vector3(...p))),
    26, 0.34, 7),
    0xc23b2e],
    [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-7, 0, 0.8], [-3, -3.8, 0.9], [1, -5, 0.8], [5, -2.6, 0.6], [7, 0, 0.8]].map((p) => new THREE.Vector3(...p))),
      26, 0.28, 7),
      0x2f6fc0]],
  piston: () => [[put(C(1.7, 1.7, 2.4, 20), 0, 9, 0), steel], [put(C(0.7, 0.7, 9, 14), 0, 4.5, 0), 0xe3e8ec], [put(T(1.75, 0.2), 0, 8.4, 0, H), 0xff7a2a]],
  fan: () => [[put(C(1, 1, 1.2, 16), 0, 0, 0, H), 0x8b2f22], ...around(6, (a) => [[put(B(5.2, 1.7, 0.14), Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0, 0, 0, a), 0xb7a58b]])],
  gauge: () => [[put(C(2.4, 2.4, 1, 28), 0, 0, 0, H), brass], [put(C(2.1, 2.1, 1.06, 28), 0, 0, 0, H), 0xfaf5e6],
    [put(B(0.2, 1.9, 1.2), 0.5, 0.6, 0, 0, 0, -0.7), 0xc2221c], [put(C(0.4, 0.4, 2, 10), 0, -3, 0), brass]],
  suitcase: () => [[put(B(7, 5, 2.6), 0, 2.5, 0), 0x8a4f2b], [put(B(7.1, 0.5, 2.7), 0, 4, 0), 0x5d3218], [put(B(7.1, 0.5, 2.7), 0, 1, 0), 0x5d3218],
    [put(T(0.8, 0.16, 16), 0, 5.2, 0), dark]],
  drip: () => [[put(S(0.4, 8), 0, -0.5, 0, 0, 0, 0, 1, 1.6, 1), 0x9fe6ee]],
};

// stick one together: { lit, glow } (either may be missing)
export function shapeOf(name) {                                    // (its name, or something that gives a list like those above)
  const out = {}; for (const glow of [false, true]) {
    const l = (PROPS[name] || name)().filter((q) => !!q[2] === glow); if (!l.length) continue; const P = [], N = [], K = [], c = new THREE.Color();
    for (const [g0, col] of l) {
      const g = g0.index ? g0.toNonIndexed() : g0;
      P.push(...g.attributes.position.array);
      N.push(...g.attributes.normal.array);
      c.setHex(col);
      for (let i = 0; i < g.attributes.position.count; i++) K.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
    out[glow ? 'glow' : 'lit'] = g;
  }
  return out;
}
