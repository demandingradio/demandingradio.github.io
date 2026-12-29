// Carriage, the mice: the little towns. Every tunnel has one, on the deck at the inside of a bend, so you sweep right round
// it: a few houses made of whatever that car has lying about, lamps, somewhere to sit, and the mice who live there.
// They never say anything. They look up when you come by, and the little ones run about.
import * as THREE from '../vendor/three.module.js';
import { B, C, S, T, D, CONE, LATHE, ICO, put, H, around, brass, wood, dark } from './mice-props.js';
import { makeMouse } from './mice-mouse.js';

const LIT = 0xffd890, half = (r, s = 22) => new THREE.SphereGeometry(r, s, 10, 0, Math.PI * 2, 0, H), R = Math.random;
// a round-topped door and a lit window, on a front that's z in front of the middle
const door = (z, x = 0, c = 0x6b3a24, y = 0) => [[put(B(1.5, 1.7, 0.24), x, y + 0.85, z), c], [put(C(0.75, 0.75, 0.24, 18), x, y + 1.7, z, H), c],
  [put(S(0.12, 8), x + 0.45, y + 1.2, z - 0.18), brass]];
const pane = (x, y, z, r = 0.6, c = LIT, frame = 0xf4e6cc) => [[put(C(r, r, 0.2, 18), x, y, z, H), c, 'glow'], [put(T(r, 0.1, 20), x, y, z - 0.08), frame],
  [put(B(r * 2, 0.08, 0.1), x, y, z - 0.12), frame], [put(B(0.08, r * 2, 0.1), x, y, z - 0.12), frame]];
const wedge = (r, h, y, c, sx = 1, sz = 0.8) => [put(C(0.1, r, h, 4), 0, y + h / 2, 0, 0, H / 2, 0, sx, 1, sz), c];

// every one faces -z and stands on y = 0; about 5 to 9 tall
const HOUSES = {
  // little observatories, with the dome open a crack
  19: [() => [[put(C(2.6, 2.8, 3.6, 24), 0, 1.8, 0), 0x2a3666], [put(half(2.8), 0, 3.6, 0), 0xc9963e], [put(B(0.7, 2.6, 2.2), 0, 4.9, -1.6, -0.6), 0x0a0d20],
    [put(C(0.3, 0.45, 3, 12), 0, 5.6, -1.7, -0.75), 0xe8d3a4], ...door(-2.75), ...pane(1.5, 2.6, -2.3, 0.45)],
    () => [[put(C(1.8, 2, 6, 20), 0, 3, 0), 0x33407a], [put(half(2), 0, 6, 0), 0xe0b050], ...door(-1.95), ...pane(0, 4.2, -1.85, 0.5),
      [put(D(0.5), 0, 8.4, 0), 0xfff0b8, 'glow']]],
  // picture palaces, with their names up in lights and a queue of nobody
  18.5: [() => [[put(B(6, 5, 4), 0, 2.5, 0), 0x7a1c22], [put(B(6.6, 0.5, 5.6), 0, 3, -0.6), 0xf0d8a0], [put(B(5.6, 0.36, 0.14), 0, 3, -3.44), 0xfff0c0, 'glow'], [put(B(1.4, 4.4, 1), 0, 6.4, -1.5), 0xc9963e], ...[0, 1, 2, 3].map((i) => [put(S(0.26, 10), 0, 4.9 + i, -2.1), LIT, 'glow']),
    ...door(-2.1, 0, 0x2a1410), ...pane(1.9, 1.5, -2.1, 0.5), ...pane(-1.9, 1.5, -2.1, 0.5)],
    () => [[put(B(3, 3.4, 3), 0, 1.7, 0), 0x2b2620], [put(CONE(2.6, 1.8, 4), 0, 4.3, 0, 0, H / 2), 0xb8322c], [put(B(1.7, 1, 0.14), 0, 2.4, -1.56), LIT, 'glow'], [put(B(2.2, 0.24, 0.8), 0, 1.7, -1.8), 0xc9963e], ...door(-1.6, 0, 0x5a1a14)]],
  // forts made of pillows
  18: [() => [...[0, 1.5, 3].flatMap((y, i) => [[put(S(1, 18), 0, y + 0.8, 0, 0, i * 0.2, 0, 3.4 - i * 0.35, 0.95, 2.5), [0xfff2ea, 0xf3c9cc, 0xfff8f0][i]]]),
    [put(S(1, 14), 0, 5.1, 0, 0, 0, 0.3, 1.9, 0.7, 1.5), 0xe7a9b0], ...door(-2.4, 0, 0xb87a86), ...pane(0, 3.7, -2.25, 0.5)],
    () => [wedge(3.8, 5.6, 0, 0xf0c4c8, 1, 0.9), [put(T(0.5, 0.12), 0, 5.7, 0), 0xffffff], ...door(-2.35, 0, 0xfff2e4), [put(S(0.3, 10), 1.2, 1.4, -2.4), LIT, 'glow']]],
  // jewel boxes, with the lid for a roof
  17: [() => [[put(B(5.6, 3.4, 4.4), 0, 1.7, 0), 0x7a1236], [put(B(5.8, 0.24, 4.6), 0, 0.2, 0), brass], [put(B(5.8, 0.24, 4.6), 0, 3.4, 0), brass],
    [put(C(2.3, 2.3, 5.6, 24, false), 0, 3.4, 0, 0, 0, H), 0x8e1a42], [put(D(0.8), 0, 6.3, 0), 0xff89a4, 'glow'], ...door(-2.3, 0, 0xc9963e),
    ...pane(1.8, 2.1, -2.3, 0.5), ...pane(-1.8, 2.1, -2.3, 0.5)],
    () => [[put(C(2.2, 2.2, 5, 8), 0, 2.5, 0), 0x2c4a9a], [put(CONE(2.5, 2.6, 8), 0, 6.3, 0), brass], [put(S(0.4, 10), 0, 7.8, 0), 0xfff4e6],
      ...door(-2.15, 0, 0xf4d999), ...pane(0, 3.8, -2.1, 0.55)]],
  16: [() => [[put(B(5, 4, 4), 0, 2, 0), 0x9bbc0f], [put(B(6, 1, 5), 0, 4.5, 0), 0x0f380f], [put(B(4, 1, 5), 0, 5.5, 0), 0x306230],
    [put(B(2, 1, 5), 0, 6.5, 0), 0x0f380f], [put(B(1.4, 2, 0.3), 0, 1, -2.05), 0x0f380f], [put(B(1, 1, 0.3), -1.6, 2.6, -2.05), 0xe0f8a0, 'glow'],
    [put(B(1, 1, 0.3), 1.6, 2.6, -2.05), 0xe0f8a0, 'glow']],
    () => [[put(B(3, 6, 3), 0, 3, 0), 0x8bac0f], [put(B(4, 1, 4), 0, 6.5, 0), 0x0f380f],
      ...[-1.4, 0, 1.4].map((x) => [put(B(0.8, 0.8, 4), x, 7.4, 0), 0x306230]), [put(B(1.4, 2, 0.3), 0, 1, -1.55), 0x0f380f],
      [put(B(1, 1, 0.3), 0, 4.4, -1.55), 0xe0f8a0, 'glow']]],
  // bottles from the shelf by the bath, and a bar of soap
  15: [() => [[LATHE([[0.01, 0], [2.3, 0], [2.4, 0.4], [2.4, 4], [1, 5.2], [1, 6], [0.01, 6]]), 0x9fdcd6], [put(C(1.2, 1.2, 1.3, 18), 0, 6.4, 0), 0xffffff],
    ...door(-2.3, 0, 0x2f8f94), ...pane(0, 3.6, -2.3, 0.5)],
    () => [[put(S(1, 22), 0, 1.7, 0, 0, 0, 0, 3.4, 1.8, 2.4), 0xffe2ea], [put(B(4.6, 1.5, 3.2), 0, 3.9, 0, 0, 0.1), 0xf2cf62],
      ...[[-1.4, 0.6], [0.5, -0.8], [1.5, 0.5], [-0.3, 0.2]].map(([x, z]) => [put(S(0.3, 8), x, 4.62, z), 0xd8ac3c]), ...door(-2.35, 0, 0x7fbab4),
      ...pane(1.7, 1.9, -2.1, 0.45), [put(S(0.5, 12), 2.4, 5.6, 0), 0xdff6ff], [put(S(0.32, 12), 2.8, 6.6, 0.3), 0xdff6ff]]],
  // a kettlebell, and a trainer somebody lost
  14: [() => [[put(S(2.6, 24), 0, 2.4, 0), 0x2b2f38], [put(T(1.5, 0.42, 24), 0, 5.4, 0), 0xff7a1e], ...door(-2.5, 0, 0xff7a1e), ...pane(1.35, 3, -2.15, 0.45),
    ...pane(-1.35, 3, -2.15, 0.45)],
    () => [[put(B(3.2, 0.7, 7), 0, 0.35, 0), 0xf4f4f4], [put(S(1, 20), 0, 1.6, -1.6, 0, 0, 0, 1.6, 1.4, 2), 0x3a7bd8],
      [put(C(1.4, 1.6, 3.6, 18), 0, 2.4, 1.6), 0x3a7bd8], [put(T(1.4, 0.24), 0, 4.2, 1.6, H), 0xffffff],
      ...[0, 0.6, 1.2].map((q) => [put(B(1.7, 0.16, 0.3), 0, 2.9 + q * 0.4, -0.9 + q * 0.6, 0.6), 0xffffff]), ...pane(0, 1.6, -3.55, 0.6)]],
  // clubs
  13: [() => [[put(B(6, 5, 4.4), 0, 2.5, 0), 0x0b0b14],
    ...[[0, 5, 6, 0.16], [0, 0.1, 6, 0.16]].map(([x, y, w, h]) => [put(B(w, h, 0.16), x, y, -2.25), 0xff2bd0, 'glow']),
    ...[-3, 3].map((x) => [put(B(0.16, 5, 0.16), x, 2.5, -2.25), 0xff2bd0, 'glow']), [put(B(1.7, 2.6, 0.2), 0, 1.3, -2.2), 0x27e6ff, 'glow'],
    [put(B(1.3, 2.3, 0.24), 0, 1.15, -2.24), 0x05050a], [put(D(0.7), 0, 6.3, 0, 0, 0, 0, 1, 1.4, 1), 0x39ff6a, 'glow']],
    () => [[put(C(2.2, 2.2, 6.4, 6), 0, 3.2, 0), 0x10101c], ...[1.6, 3.2, 4.8, 6.4].map((y, i) => [put(T(2.3, 0.1, 6), 0, y, 0, H, 0, H / 3), i % 2 ? 0x27e6ff
      : 0x9a5bff, 'glow']), ...door(-2, 0, 0x27e6ff)]],
  // two cards leaning, and a die
  12: [() => [...[-1, 1].map((s) => [put(B(0.12, 6.6, 4.6), s * 1.55, 3, 0, 0, 0, s * 0.5), 0xfbf6ea]),
    ...[-1, 1].map((s) => [put(D(0.7), s * 1.72, 3, 0, 0, 0, s * 0.5, 0.12, 1.3, 1), s < 0
    ? 0xc2192b : 0x1a1a22]), [put(B(3.6, 3, 0.1), 0, 1.5, 1.6), 0x3f8fd8], ...pane(0, 2.9, -0.6, 0.55), ...door(-0.6, 0, 0xe8483f)],
    () => [[put(B(4.2, 4.2, 4.2), 0, 2.1, 0), 0xf7f2e6],
      ...[[-1.3, 3.3], [1.3, 3.3], [0, 3.3]].map(([x, y]) => [put(C(0.34, 0.34, 0.1, 14), x, y, -2.12, H), 0xb81d2d]), wedge(3.4, 2, 4.2, 0xe8483f, 1, 1),
      ...door(-2.15, 0, 0x3f8fd8), ...pane(1.45, 1.6, -2.1, 0.45)]],
  // matchboxes, with matches for a chimney
  11: [() => [[put(B(6, 3.4, 4), 0, 1.7, 0), 0xc9a26a], [put(B(6.1, 2.6, 4.1), 0, 1.7, 0), 0xb8402c], [put(B(5, 1.6, 4.14), 0, 1.7, 0.02), 0xf0d9a4],
    [put(B(6.4, 0.3, 4.6), 0, 3.6, 0, 0, 0, 0.08), 0x4a2a1c], ...[1.6, 2.2].map((x) => [put(B(0.36, 3, 0.36), x, 5, 0.6), 0xe6c890]),
    ...[1.6, 2.2].map((x) => [put(S(0.34, 10), x, 6.6, 0.6), 0xd2351e]), ...door(-2.15, -1.2), ...pane(1.3, 1.9, -2.15, 0.55, 0xffa040)],
    () => [[put(C(2.2, 2.4, 4, 18), 0, 2, 0), 0x5a3024], [put(CONE(2.8, 2.6, 18), 0, 5.3, 0), 0x1f1714], [put(S(0.35, 10), 0, 6.8, 0), 0xff7a24, 'glow'],
      ...door(-2.3), ...pane(0, 3.4, -2.2, 0.4, 0xffa040)]],
  // a barrel, and a tumbler turned over
  10: [() => [[LATHE([[0.01, 0], [2, 0], [2.6, 2.6], [2, 5.2], [0.01, 5.2]]), 0x8a5426],
    ...[0.5, 1.7, 3.5, 4.7].map((y) => [put(T(2.06 + 0.5 * Math.sin(y / 5.2 * Math.PI), 0.12, 26), 0, y, 0, H), 0x2a2622]),
    [put(C(0.3, 0.3, 1.6, 10), 0.8, 5.8, 0.4), brass], ...door(-2.4, 0, 0x3a2214), ...pane(0, 3.6, -2.45, 0.5)],
    () => [[put(B(2.8, 5, 2.8), 0, 2.5, 0), 0x1f6b38], [put(C(0.7, 1.8, 1.5, 18), 0, 5.7, 0), 0x1f6b38], [put(C(0.6, 0.6, 1.8, 14), 0, 7, 0), 0xb8862c],
      [put(B(2.9, 1.7, 0.1), 0, 3.7, -1.42), 0xf0e2bd], ...pane(0, 3.7, -1.5, 0.55), ...door(-1.42, 0, 0xc9963e)]],
  // a teapot, and a cup with its saucer for a hat
  9: [() => [[put(S(2.5, 24), 0, 2.2, 0, 0, 0, 0, 1, 0.9, 1), 0xf7f4ee], [put(T(2.3, 0.12, 30), 0, 2.9, 0, H), 0x3f6fb8],
    [put(half(1.4), 0, 4.1, 0, 0, 0, 0, 1, 0.6, 1), 0x3f6fb8], [put(S(0.35, 10), 0, 5.1, 0), 0xf7f4ee], [put(T(1.1, 0.26, 20), 2.6, 2.5, 0), 0xf7f4ee],
    [put(C(0.3, 0.6, 2.6, 12), -2.8, 3, 0, 0, 0, 0.8), 0xf7f4ee], ...door(-2.4, 0, 0x3f6fb8), ...pane(1.3, 2.4, -2.15, 0.45)],
    () => [[put(C(1.7, 2.4, 3.6, 24), 0, 1.8, 0), 0xffe9d6], [put(T(1.95, 0.12, 30), 0, 2.4, 0, H), 0xd2543a],
      [put(C(3.1, 1.6, 0.5, 28), 0, 3.9, 0, Math.PI), 0xffffff], [put(B(1, 1, 1), 0.3, 4.7, 0, 0, 0.4), 0xffffff], ...door(-2.25, 0, 0xd2543a),
      ...pane(0, 2.95, -1.95, 0.35)]],
  8: [() => [[put(S(2.4, 18), 0, 2, 0), 0xffffff], [put(S(1.7, 16), 2.1, 1.5, 0.2), 0xe9e6ff], [put(S(1.7, 16), -2.1, 1.5, 0.2), 0xf4f1ff],
    [put(S(1.5, 16), 0.6, 3.8, 0.2), 0xffffff], [put(T(0.8, 0.28, 24), -0.5, 5.8, 0, 0, 0, 0.6, 1, 1, 0.7), 0xfff0c2, 'glow'], ...door(-2.35, 0, 0x8f88d8),
    ...pane(1.5, 2.2, -1.75, 0.45), ...pane(-1.5, 2.2, -1.75, 0.45)]],
  // clocks off a mantelpiece
  7: [() => [[put(B(4.6, 5, 3), 0, 2.5, 0), 0x6b3f22], [put(C(2.3, 2.3, 3, 28), 0, 5, 0, H), 0x6b3f22], [put(B(5.4, 0.4, 3.6), 0, 0.2, 0), 0x3a2214],
    [put(C(1.6, 1.6, 0.2, 28), 0, 4.9, -1.55, H), 0xffeebb, 'glow'], [put(T(1.65, 0.16, 28), 0, 4.9, -1.6), brass],
    [put(B(0.14, 1.2, 0.1), 0.3, 5.3, -1.7, 0, 0, -0.5), dark], [put(B(0.14, 0.8, 0.1), -0.25, 5.1, -1.7, 0, 0, 0.8), dark], ...door(-1.55, 0, 0xcaa04e)],
    () => [[put(B(2.8, 8, 2.4), 0, 4, 0), 0x5a3420], wedge(2.5, 1.6, 8, 0x3a2214, 1, 0.9), [put(C(1, 1, 0.2, 24), 0, 6.5, -1.25, H), 0xffeebb, 'glow'],
      [put(T(1.05, 0.12, 24), 0, 6.5, -1.3), brass], [put(C(0.06, 0.06, 1.6, 6), 0, 4.2, -1.3), brass], [put(C(0.45, 0.45, 0.14, 18), 0, 3.4, -1.3, H), brass],
      ...door(-1.25, 0, 0x8a5a34)]],
  6: [() => [[put(half(3.1, 24), 0, 0, 0), 0xf4fbff], ...[0.9, 1.8, 2.5].map((y) => [put(T(Math.sqrt(3.12 ** 2 - y * y), 0.05, 30), 0, y, 0, H), 0xa8d4ea]),
    [put(C(1.2, 1.2, 1.8, 18), 0, 0.5, -3, H), 0xe4f4fc], [put(C(0.85, 0.85, 1.9, 18), 0, 0.5, -3.05, H), 0xffb860, 'glow']],
    () => [[put(half(2.2, 20), 0, 0, 0), 0xe4f4fc], [put(C(0.9, 0.9, 1.4, 16), 0, 0.4, -2.2, H), 0xffffff],
      [put(C(0.65, 0.65, 1.5, 16), 0, 0.4, -2.24, H), 0xffb860, 'glow'], [put(CONE(0.5, 2.4, 8), 2.6, 1.2, 0.5), 0xbfe6fa],
      [put(CONE(0.4, 1.7, 8), -2.5, 0.85, 0.4), 0xcdeeff]]],
  // toadstools, and an acorn
  5: [() => [[put(C(1.4, 1.9, 4, 18), 0, 2, 0), 0xf0e4cc], [put(half(3.5, 24), 0, 3.6, 0, 0, 0, 0, 1, 0.75, 1), 0xd23b2e],
    ...[[0.4, 6, -0.8], [1.9, 5.2, -1.1], [-1.7, 5.3, -1.3], [-0.2, 4.7, -2.7], [2.7, 4.4, 0.4],
      [-2.6, 4.5, 0.5]].map(([x, y, z]) => [put(S(0.42, 10), x, y, z), 0xfff6e6]),
    ...door(-1.75, 0, 0x5f8a3a), ...pane(0, 3, -1.55, 0.4)],
    () => [[put(S(2, 20), 0, 2.2, 0, 0, 0, 0, 1, 1.15, 1), 0xb87a3a], [put(half(2.35, 20), 0, 2.9, 0, 0, 0, 0, 1, 0.8, 1), 0x6b4426],
      [put(C(0.16, 0.22, 1.2, 8), 0, 5.2, 0, 0.2), 0x5a3a20], ...door(-1.9, 0, 0x4d8a34), ...pane(1.1, 2.3, -1.65, 0.35)]],
  3: [() => [[put(C(2.2, 2.2, 5, 26), 0, 2.5, 0), 0xaab2ba], ...[1, 2, 3, 4].map((y) => [put(T(2.22, 0.09, 26), 0, y, 0, H), 0x7d868e]),
    [put(C(2.35, 2.35, 0.3, 26), 0, 5.1, 0), 0xc9d2d8], [put(C(0.08, 0.08, 2, 6), 0.8, 6, 0), dark], [put(S(0.35, 10), 0.8, 7.1, 0), 0xff5a4a, 'glow'],
    ...door(-2.2, 0, 0xc0703a), ...pane(0, 3.7, -2.15, 0.5, 0xa8ffd0)],
    () => [[put(B(5, 3.6, 3.4), 0, 1.8, 0), 0x2c5a4a], [put(B(5.3, 0.4, 3.7), 0, 3.8, 0), 0x9aa4aa], [put(C(0.7, 0.7, 2, 14), 1.3, 5, 0), 0xd07a3c],
      [put(S(0.8, 14), -1.2, 4.8, 0), 0xffe9a8, 'glow'], ...door(-1.75, -1.1, 0xc0703a), ...pane(1.2, 2, -1.75, 0.5, 0xa8ffd0)]],
  // suitcases
  2: [() => [[put(B(6, 4.4, 3), 0, 2.2, 0), 0x8a4f2b], ...[-2, 2].map((x) => [put(B(0.5, 4.5, 3.1), x, 2.2, 0), 0x4a2814]),
    [put(T(0.7, 0.16, 16), 0, 4.8, 0), dark], ...[[-3, 0.2], [3, 0.2], [-3, 4.2], [3, 4.2]].map(([x, y]) => [put(S(0.32, 8), x, y, -1.4), brass]),
    ...door(-1.6, 0, 0xc9963e), ...pane(-1.15, 3.1, -1.6, 0.4), ...pane(1.15, 3.1, -1.6, 0.4)],
    () => [[put(C(2.3, 2.3, 2.6, 26), 0, 1.3, 0), 0x3c4a6a], [put(C(2.45, 2.45, 0.5, 26), 0, 2.8, 0), 0xe2c89a],
      [put(T(2.35, 0.1, 26), 0, 0.3, 0, H), 0xe2c89a], [put(T(0.6, 0.12, 14), 0, 3.5, 0), 0x6b3a24], ...door(-2.3, 0, 0x6b3a24),
      ...pane(1.4, 1.6, -1.85, 0.4)]],
};
HOUSES[4] = ['house', 'shop', 'tower', 'house'];

const LAMP = (c) => () => [[put(C(0.12, 0.16, 5, 8), 0, 2.5, 0), dark], [put(C(0.5, 0.7, 0.24, 14), 0, 0.12, 0), dark],
  [put(S(0.62, 14), 0, 5.4, 0), c, 'glow'], [put(CONE(0.75, 0.5, 14), 0, 6.05, 0), dark]];
// a cotton reel for a table, with some cheese on it, and two buttons to sit on
const TABLE = () => [[put(C(0.8, 0.8, 1, 18), 0, 0.55, 0), 0xd65a5a], [put(C(1.2, 1.2, 0.18, 22), 0, 0.1, 0), 0xe6c890],
  [put(C(1.2, 1.2, 0.18, 22), 0, 1.1, 0), 0xe6c890], [put(C(0.7, 0.7, 0.45, 3), 0.1, 1.42, 0, 0, 0.5), 0xffc93a],
  ...[-1, 1].flatMap((s) => [[put(C(0.7, 0.7, 0.3, 20), s * 2.1, 0.15, 0.2), s < 0
  ? 0x5b8fd0 : 0xe8a0b4]])];
const LINE = (c) => () => {
  const l = [[put(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-5.5, 0, 0), new THREE.Vector3(0, -2.4, 0), new THREE.Vector3(5.5, 0, 0)),
    18, 0.035, 5)),
    dark]];
  for (let i = 1; i < 9; i++) { const k = i / 9; l.push([put(S(0.2, 8), -5.5 + 11 * k, -4.8 * k * (1 - k) - 0.16, 0), c[i % c.length], 'glow']); }
  return l;
};

// where the town goes: the inside of the bend with the most room about it, away from the hidden way out
export function townAt(track) {
  let best = null, bs = -1e9; for (const t of track.turns) {
    if (!t.side || t.part.kind !== 'hall') continue;
    const u = track.runAt(t.mid), sd = -t.side, room = sd < 0 ? u.x - u.wide - u.l : u.r - u.x - u.wide, d = Math.abs(t.mid - track.door.s),
      score = room * 3 + Math.min(d, 90) * 0.15 + Math.min(t.to - t.from, 80) * 0.15 - (track.peeps.some((h) => h[2] !== 'high' && h[0] < t.mid && h[1] > t.mid) ? 4 : 0);
    if (score > bs) { bs = score; best = { s: t.mid, sd, room, long: Math.min(26, (t.to - t.from) * 0.42) }; }
  } return best;
}

// things: what stands there, { form: a name from mice-props.js or a list, s, x (across), turn, size, up }. mice: who lives there
export function makeTown(track, k, lamps) {
  const at = townAt(track); if (!at) return null; const things = [], lights = [], { s: s0, sd, room, long } = at, rows = HOUSES[k];
  const across = (s, deep) => {
    const u = track.runAt(s);
    return u.x + sd * (u.wide + deep);
  }, space = (s) => {
    const u = track.runAt(s);
    return sd < 0 ? u.x - u.wide - u.l : u.r - u.x - u.wide;
  };
  const c = lamps[0], n = Math.max(3, Math.round(long * 2 / 8.5));
  for (let i = 0; i < n; i++) {
    const s = s0 + (i - (n - 1) / 2) * 8.4, r = space(s);
    if (r < 6) continue;
    const size = 0.78 + 0.1 * ((i * 7) % 3) / 2;
    things.push({ form: rows[i % rows.length], s, x: across(s, Math.min(r - 2.6, 9.2) - (i % 2) * 0.6), turn: (R() - 0.5) * 0.3, size: size * Math.min(1, r / 8.5) });
  }
  for (let i = 0; i <= n; i += 2) {
    const s = s0 + (i - n / 2) * 8.4;
    if (space(s) < 5) continue;
    things.push({ form: LAMP(c), s, x: across(s, 3), turn: 0, size: 0.9 });
    lights.push([s, across(s, 3.4), 6]);
  }
  things.push({ form: TABLE, s: s0 + 3.5, x: across(s0 + 3.5, 3.6), turn: 0.5, size: 0.8 });
  for (let i = 0; i < n; i += 2) things.push({ form: LINE([c, lamps[1] || 0xffffff, lamps[2]
    || 0xffe0a0]), s: s0 + (i - n / 2 + 1) * 8.4, x: across(s0 + (i - n / 2 + 1) * 8.4, 3.3), turn: 0, size: 1.55, up: 6.4 });
  // who lives there. do: 'watch' at the edge, 'wash', 'eat' at the table, 'chase' round and round (the little ones), 'stroll' along the front of the houses
  const T1 = [0xffffff, 0xe8d2b8, 0xb8a49a, 0xfff0e0, 0xa89a98, 0xf0dcc8, 0xd8c8c0],
    who = [['watch', -11, 2, 1], ['watch', 7.5, 1.9, 0.85], ['eat', 1.8, 3.4, 0.9], ['wash', 14, 4, 0.95], ['stroll', 0, 5, 1.05], ['chase', -5, 3.6, 0.5],
      ['chase', -5, 3.6, 0.45]].filter(([, a]) => space(s0 + a) > 5);
  return { ...at, things, lights, who, across, tints: T1 };
}
// one of them. place(s, x) gives the spot on the ground, and its way up
export function townsfolk(town, i, place, sleepy, dancing) {
  const [what, a, deep, size] = town.who[i],
    m = makeMouse({ size, tint: town.tints[i % town.tints.length], sleepy: sleepy && what !== 'chase' && what !== 'stroll' }),
    at = (ds, d) => place(town.s + a + ds, town.across(town.s + a + ds, d)), was = [0, 0, 0];
  let t = R() * 9 + (what === 'chase' ? i * 1.35 : 0);
  m.home = m.pose = sleepy && what !== 'chase' && what !== 'stroll' ? 'sleep' : what === 'wash' ? 'wash' : 'sit';
  m.town = true;
  m.busy = what === 'chase' || what === 'stroll';
  const first = at(0, deep), to = at(0, deep - 3);
  m.root.position.set(...first);
  m.root.rotation.y = Math.atan2(-(to[0] - first[0]), -(to[2] - first[2])) + (what === 'eat' ? 1.2 : (R() - 0.5) * 0.5);
  if (dancing && !m.busy) m.home = m.pose = 'sit';
  if (m.busy) m.walk = (dt) => {
    // the little ones run rings; the strolling one goes along, has a look, and comes back
    t += dt;
    let p, v;
    if (what === 'chase') {
      const q = t * 2.3 + i * 0.9;
      p = at(Math.cos(q) * 2.6, deep + Math.sin(q) * 1.3);
      v = 4.6;
      m.pose = 'run';
      if (Math.sin(t * 1.7 + i) > 0.985) m.hop();
    }
    else {
      const q = (t * 0.11) % 1, k = q < 0.4 ? q / 0.4 : q < 0.5 ? 1 : q < 0.9 ? 1 - (q - 0.5) / 0.4 : 0;
      p = at((k - 0.5) * 17, deep);
      v = 4.7;
      m.pose = (q < 0.4) || (q > 0.5 && q < 0.9) ? 'run' : 'sit';
    }
    const d = [p[0] - m.root.position.x, 0, p[2] - m.root.position.z];
    if (m.pose === 'run' && Math.hypot(...d) > 1e-4) m.root.rotation.y = Math.atan2(-d[0], -d[2]);
    m.root.position.set(...p);
    m.speed = m.pose === 'run' ? v : 0;
  };
  return m;
}
