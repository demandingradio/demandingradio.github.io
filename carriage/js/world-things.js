// Carriage: the plain built things that stand in the country outside: houses, barns, churches, mills, ruins,
// sheep, hay. Each is one shape with its colours in it, seen from a moving train, so they're kept simple.
// (Where they stand is in world-line.js; world-scenery.js draws them.)
import * as THREE from '../vendor/three.module.js';

const box = (w, h, d, x = 0, y = h / 2, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z),
  rod = (a, b, h, x = 0, y = h / 2, z = 0, n = 10) => new THREE.CylinderGeometry(a, b, h, n).translate(x, y, z);
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 7, b = 5) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
// a gable roof: a triangle extruded along the building
const gable = (w, h, len, over = 0.5) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2 - over, 0); s.lineTo(w / 2 + over, 0); s.lineTo(0, h); s.lineTo(-w / 2 - over, 0);
  return new THREE.ExtrudeGeometry(s, { depth: len + over * 2, bevelEnabled: false }).translate(0, 0, -(len + over * 2) / 2);
};
const roofX = (w, h, len, y, over) => gable(w, h, len, over).rotateY(Math.PI / 2).translate(0, y, 0);     // (its ridge along x)
// (the glass of the windows in windows() is known by its green and blue: world-scenery.js lights it at night, some and not others by its red)
const DARK = [0.04, 0.05, 0.06], DOOR = [0.2, 0.12, 0.08];
const windows = (w, d, rows, cols, y0, dy, wide = 0.9, tall = 1.1) => {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push([box(wide, tall, d + 0.12, -w / 2 + (c + 0.5) * w / cols, y0 + r * dy),
    [0.005 + 0.04 * ((c * 7 + r * 5 + cols * 3) % 11) / 10, 0.03, 0.06, 1]]);
  return out;
};

export function makeThings() {
  const stone = [0.27, 0.25, 0.21], slate = [0.15, 0.16, 0.185], T = {};
  // [shape, colour, what it's made of]: 1 plaster, 2 clay tiles, 3 slates, 4 brick, 5 stone, 6 boards, 7 thatch (world-ground.js: loadWalls)
  const WHITE = [0.72, 0.71, 0.67], roofs = (w, h, len, y, over, col, made, thick = 0.2) => {   // two slopes with eaves, ridge along x
    const a = Math.atan2(h, w / 2), s = Math.hypot(h, w / 2) + over;
    return [0, Math.PI].map((turn) => [new THREE.BoxGeometry(len + over * 1.6, thick, s).translate(0, thick / 2, s / 2).rotateX(a).rotateY(turn).translate(0, y + h, 0), col, made]);
  };
  const ends = (w, h, len, y, col, made) => [gable(w, h, len, 0).rotateY(Math.PI / 2).translate(0, y, 0), col, made];
  // windows with frames, bars and sills, set in the wall
  const framed = (w, d, rows, cols, y0, dy, wide = 0.9, tall = 1.15, frame = WHITE, shut = null) => {
    const out = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = -w / 2 + (c + 0.5) * w / cols, y = y0 + r * dy + tall / 2;
      out.push([box(wide + 0.22, tall + 0.22, d + 0.06, x, y), frame], [box(wide, tall, d + 0.08, x, y), [0.005 + 0.04 * ((c * 7 + r * 5 + cols * 3) % 11) / 10, 0.03, 0.06, 1]],
        [box(0.06, tall, d + 0.12, x, y), frame], [box(wide, 0.05, d + 0.12, x, y + tall * 0.12), frame], [box(wide + 0.36, 0.09, d + 0.3, x, y - tall / 2 - 0.12), frame]);
      if (shut) for (const k of [-1, 1]) out.push([box(wide * 0.5, tall + 0.1, d + 0.1, x + k * (wide * 0.75 + 0.14), y), shut, 6]); }
    return out;
  };
  const chimney = (x, y, z, h, col, made) => [[box(0.8, h, 0.7, x, y + h / 2, z), col, made], [box(0.96, 0.14, 0.86, x, y + h - 0.05, z), col, made], [rod(0.13, 0.16, 0.45, x, y + h + 0.2, z, 8), [0.36, 0.17, 0.1]]];
  const red = [0.40, 0.155, 0.085], tile = [0.42, 0.165, 0.085];
  T.house = [[box(10, 5.4, 7), [0.66, 0.63, 0.55], 1], ends(7, 3, 10, 5.4, [0.27, 0.19, 0.125], 6), ...roofs(7, 3, 10, 5.4, 0.8, tile, 2), ...chimney(2.6, 6.6, 0.9, 2.5, [0.55, 0.5, 0.42], 1),
    ...framed(10, 7, 2, 4, 1.05, 2.55, 0.85, 1.15, WHITE, [0.10, 0.19, 0.12]), ...framed(5, 10, 2, 2, 1.05, 2.55).map(([g, c, m]) => [g.rotateY(Math.PI / 2), c, m]),
    [box(1.15, 2.15, 7.1, -3.75, 1.07), [0.19, 0.115, 0.07], 6], [box(2, 0.12, 9, -3.75, 2.5), tile, 2], [box(4.2, 2.7, 3.2, 6.4, 1.35, -1.2), [0.27, 0.2, 0.14], 6], [box(4.6, 0.16, 3.7, 6.4, 2.85, -1.2).rotateZ(0), tile, 2]];
  T.cottage = [[box(11, 2.9, 5.8), [0.64, 0.61, 0.55], 1], ends(5.8, 3.6, 11, 2.9, [0.62, 0.59, 0.52], 1), ...roofs(5.8, 3.6, 11, 2.95, 0.75, [0.27, 0.21, 0.135], 7, 0.42), [box(11.6, 0.3, 0.7, 0, 6.75), [0.24, 0.18, 0.11], 7],
    ...chimney(-4.9, 4.2, 0, 3.6, stone, 5), ...chimney(4.9, 4.2, 0, 3.6, stone, 5), ...framed(11, 5.8, 1, 5, 0.95, 1, 0.8, 0.95).filter((_, i) => i < 10 || i > 14), [box(1, 2, 5.9, 0, 1), [0.1, 0.19, 0.2], 6], [box(1.7, 0.14, 7.2, 0, 2.3), [0.27, 0.21, 0.13], 7]];
  T.brick = [[box(13, 5.8, 7.4), red, 4], ends(7.4, 3, 13, 5.8, red, 4), ...roofs(7.4, 3, 13, 5.8, 0.45, slate, 3), ...chimney(0, 8, 0, 2.2, red, 4), ...chimney(5.9, 7, 0, 3, red, 4), ...chimney(-5.9, 7, 0, 3, red, 4),
    ...framed(13, 7.4, 2, 5, 1.1, 2.7, 0.95, 1.5).filter((_, i) => i < 10 || i > 14), [box(13.1, 0.22, 7.5, 0, 3.25), stone, 5], [box(1.15, 2.3, 7.5, 0, 1.15), [0.07, 0.12, 0.09]], [box(1.9, 0.3, 8.2, 0, 2.6), WHITE], [box(1.6, 0.18, 8.6, 0, 0.09), stone, 5]];
  T.barn = [[box(15, 1.1, 9.4), stone, 5], [box(14.8, 5, 9.2, 0, 3.4), [0.25, 0.18, 0.125], 6], ends(9.2, 3.6, 14.8, 5.9, [0.25, 0.18, 0.125], 6), ...roofs(9.2, 3.6, 14.8, 5.9, 0.75, [0.31, 0.15, 0.095], 2),
    [box(4, 4.3, 9.36, 0, 2.15), [0.14, 0.095, 0.065], 6], [box(0.1, 4.3, 9.42, 0, 2.15), [0.05, 0.04, 0.03]], [box(4.4, 0.25, 9.44, 0, 4.4), [0.12, 0.085, 0.06], 6], [box(14.9, 1.4, 1.6, 2, 7.6).scale(0.16, 0.6, 5.2), [0.04, 0.04, 0.04]]].slice(0, -1);
  T.church = [[box(20, 8, 9), stone], [roofX(9, 5.5, 20, 8, 0.4), slate], [box(6, 17, 6, -12.5, 8.5), stone],
    [new THREE.ConeGeometry(4.5, 14, 4).rotateY(Math.PI / 4).translate(-12.5, 24, 0), slate],
    ...[-6, -1, 4, 8].map((x) => [box(1.2, 4, 9.15, x, 4.4), DARK]), [box(1.6, 2.6, 6.15, -12.5, 13.4), DARK], [box(6.15, 2.6, 1.6, -12.5, 13.4), DARK],
      [box(8, 6, 6, 13.5, 3), stone, 5], [roofX(6, 3.6, 8, 6, 0.3).translate(13.5, 0, 0), slate],
    ...Array.from({ length: 14 }, (_, i) => [box(0.7, 1.1, 0.2, -8 + (i % 7) * 3 + (i % 3) * 0.4, 0.55, 9 + (i > 6 ? 4 : 0)), [0.36, 0.36, 0.33]])];
  const sail = (a) => {
    const l = [];
    for (const [x, y, w, h] of [[0, 5.6, 0.28, 11.2],
      [0.95, 6.4, 1.7, 8.6]]) l.push(new THREE.BoxGeometry(w, h, 0.14).translate(x, y, 0).rotateZ(a).translate(0, 13, 4.1));
    return l;
  };
  T.mill = [[rod(2.9, 4.6, 13, 0, 6.5, 0, 10), [0.55, 0.53, 0.47]], [ball(3.1, 0, 13, 0, 1, 0.9, 1, 10, 6), [0.15, 0.13, 0.12]],
    [rod(0.3, 0.3, 2.6, 0, 0, 0, 6).rotateX(Math.PI / 2).translate(0, 13, 3), DARK],
    ...[0, 1, 2, 3].flatMap((i) => sail(0.4 + i * Math.PI / 2).map((q, j) => [q, j
    ? [0.66, 0.62, 0.52] : [0.3, 0.24, 0.18]])), [box(1.3, 2.3, 9.2, 0, 1.15), DOOR], [box(0.9, 1.2, 8, 0, 6.6), DARK]];
  const teeth = (cx, cz, r, y, n, miss = 9) => Array.from({ length: n }, (_, i) => i % miss === 3 ? null
    : [box(1.3, 1.5, 1.3, cx + Math.cos(i / n * 6.283) * r, y, cz + Math.sin(i / n * 6.283) * r), stone]).filter(Boolean);
  T.castle = [[rod(6.5, 7.4, 21, -11, 10.5, 0, 14), stone], ...teeth(-11, 0, 6, 21.6, 10), [rod(4.6, 5.2, 12, 14, 6, -9, 12), stone],
    ...teeth(14, -9, 4.1, 12.5, 8, 4), [box(20, 8, 2, 2, 4, -9), stone], [box(2, 6, 17, 15, 3, 1), stone], [box(6, 3, 2, 5, 9, -9), stone],
    [box(14, 4.5, 2, 6, 2.2, 10), stone], [box(4, 2.6, 2, 1, 5.6, 10), stone], [box(1, 2.4, 14.3, -11, 14), DARK], [box(1, 2.4, 14.6, -11, 7), DARK],
    [new THREE.ConeGeometry(34, 7, 20, 1).translate(1, -3.6, 0), [0.1, 0.14, 0.05]]];
  T.light = [[ball(17, 0, -4.5, 0, 1.3, 0.55, 1, 11, 7), [0.2, 0.19, 0.17]], [ball(9, 9, -2, 5, 1.2, 0.6, 1, 8, 6), [0.17, 0.16, 0.15]],
    ...[0, 1, 2, 3, 4].map((i) => [rod(2.7 - i * 0.27, 2.97 - i * 0.27, 4.4, 0, 6.4 + i * 4.4, 0, 14), i % 2
    ? [0.55, 0.06, 0.05]
    : [0.85, 0.84, 0.8]]), [rod(2.5, 2.5, 0.4, 0, 26.6, 0, 14), [0.12, 0.12, 0.13]], [rod(1.3, 1.3, 2.6, 0, 28, 0, 10), [0.95, 0.86, 0.55]],
      [new THREE.ConeGeometry(1.8, 1.7, 12).translate(0, 30.1, 0), [0.5, 0.06, 0.05]], [box(6, 3, 4, 6.4, 5.4, 1), [0.8, 0.79, 0.75]],
      [roofX(4, 1.8, 6, 6.9, 0.3).translate(6.4, 0, 1), slate]];
  T.stones = [...Array.from({ length: 13 }, (_, i) => {
    const a = i / 13 * 6.283, h = 2.6 + ((i * 7) % 5) * 0.5;
    return i === 5 ? [box(3.8, 0.9, 1.5, Math.cos(a) * 11, 0.4, Math.sin(a) * 11), [0.3, 0.3, 0.28]]
      : [new THREE.BoxGeometry(1.5, h, 0.8).rotateY(-a + 1.57).rotateZ(((i * 5) % 7 - 3) * 0.03).translate(Math.cos(a) * 11, h / 2 - 0.1, Math.sin(a) * 11),
        [0.3, 0.3, 0.28]];
  }), [box(1.8, 4.6, 1.1), [0.27, 0.27, 0.26]]];
  T.works = [[box(34, 9, 14), [0.33, 0.16, 0.11]], ...[0, 1, 2, 3].map((i) => [gable(8.5, 3.6, 14, 0).translate(-12.75 + i * 8.5, 9, 0), slate]),
    ...windows(34, 14, 2, 9, 2.6, 3.4, 1.7, 2.1), [rod(1.3, 2.3, 34, 23, 17, 2, 12), [0.36, 0.18, 0.13]],
    [rod(1.6, 1.6, 1, 23, 33.6, 2, 12), [0.3, 0.29, 0.27]], [rod(1.1, 2, 27, 23, 13.5, -7, 12), [0.36, 0.18, 0.13]],
    [box(12, 5, 9, -25, 2.5, 0), [0.3, 0.15, 0.11]], [roofX(9, 2.6, 12, 5, 0.3).translate(-25, 0, 0), slate]];
  const hull = new THREE.BoxGeometry(7, 1.3, 2.2, 6, 1, 2);
  {
    const p = hull.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = Math.abs(p.getX(i)) / 3.5, y = p.getY(i);
      p.setZ(i, p.getZ(i) * (1 - k * k * 0.85) * (y < 0 ? 0.6 : 1));
      p.setY(i, y + k * k * 0.35 + 0.35);
    }
  }
  const cloth = (a, b, c) => {
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...b], 3));
    q.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2));
    return q;
  };
  T.boat = [[hull, [0.2, 0.09, 0.06]], [rod(0.07, 0.09, 9, 0.4, 5.2, 0, 6), [0.3, 0.22, 0.14]],
    [cloth([0.2, 1.7, 0], [0.2, 9.2, 0], [-3.3, 1.9, 0.7]), [0.8, 0.76, 0.66]], [cloth([0.6, 1.6, 0], [0.5, 8.4, 0], [3.5, 1.5, -0.3]), [0.62, 0.22, 0.12]]];
  T.bale = [[new THREE.CylinderGeometry(0.75, 0.75, 1.3, 12).rotateX(Math.PI / 2).translate(0, 0.7, 0), [0.52, 0.41, 0.19]]];
  T.sheep = [[ball(0.42, 0, 0.72, 0, 1.45, 0.95, 0.9), [0.72, 0.7, 0.62]], [ball(0.17, 0.68, 0.78, 0, 1.3, 1, 0.8, 5, 4), [0.08, 0.07, 0.06]],
    ...[[-0.3, 0.16], [-0.3, -0.16], [0.3, 0.16], [0.3, -0.16]].map(([x, z]) => [box(0.09, 0.45, 0.09, x, 0.22, z), [0.08, 0.07, 0.06]])];
  T.cow = [[box(1.9, 0.85, 0.72, 0, 1.12), [0.26, 0.11, 0.06]], [box(0.62, 0.42, 0.36, 1.2, 1.32), [0.62, 0.56, 0.48]],
    [box(0.55, 0.5, 0.74, -0.2, 1.05), [0.62, 0.56, 0.48]],
    ...[[-0.75, 0.22], [-0.75, -0.22], [0.72, 0.22], [0.72, -0.22]].map(([x, z]) => [box(0.17, 0.75, 0.17, x, 0.37, z), [0.2, 0.09, 0.05]])];
  T.ricks = [[rod(2.6, 2.3, 3, -3.5, 1.5, 0, 12), [0.44, 0.34, 0.16]], [new THREE.ConeGeometry(3, 2.8, 12).translate(-3.5, 4.3, 0), [0.36, 0.28, 0.14]],
    [rod(2.6, 2.3, 3, 3.5, 1.5, 1, 12), [0.44, 0.34, 0.16]], [new THREE.ConeGeometry(3, 2.8, 12).translate(3.5, 4.3, 1), [0.36, 0.28, 0.14]]];
  {
    const leg = [], c = [0.32, 0.33, 0.34], w = (y) => 3 * (1 - y / 46) + 0.25;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < 4; i++) {
      const y0 = i * 11, y1 = y0 + 11, p = new THREE.Vector3(a * w(y0), y0, b * w(y0)), q = new THREE.Vector3(a * w(y1), y1, b * w(y1)),
        g = new THREE.BoxGeometry(0.22, p.distanceTo(q), 0.22);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
      g.translate(...p.add(q).multiplyScalar(0.5).toArray());
      leg.push([g, i % 2 ? [0.6, 0.6, 0.6] : [0.5, 0.08, 0.06]]);
    }
    for (let i = 0; i < 9; i++) {
      const y = 3 + i * 4.8, s = w(y) * 2;
      for (const [x, z, a, b] of [[0, s / 2, s, 0.13], [0, -s / 2, s, 0.13], [s / 2, 0, 0.13, s], [-s / 2, 0, 0.13, s]]) leg.push([box(a, 0.13, b, x, y, z), c]);
    }
    T.mast = [...leg, [rod(0.07, 0.12, 11, 0, 49, 0, 6), c], [box(4, 2.6, 3, 6, 1.3, 0), stone]];
    }
  const isBrick = (c) => c[0] > c[1] * 1.8 && c[0] < 0.4 && c[0] > 0.2;
  for (const k of ['church', 'mill', 'castle', 'light', 'stones', 'works']) T[k] = T[k].map(([g, c, m]) => [g, c, m ?? (c === stone ? 5 : c === slate ? 3 : k === 'works' && isBrick(c) ? 4 : k === 'mill' && c[0] > 0.5 && c[2] < 0.5 ? 1 : k === 'light' && c[0] > 0.5 ? 1 : 0)]);
  return T;
}
