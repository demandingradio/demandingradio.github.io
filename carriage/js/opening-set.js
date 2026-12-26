// Carriage: the station in the film before the game (opening.js): a platform at night, the train standing at it, the wet
// ground and the mist. A scene of its own, thrown away when the film's over; nothing here is in the game.
// Metres. The platform's top is y = 0 and its edge x = 0; the train's side stands just past the edge (its floor is FLOOR up),
// and it leaves towards -z. D is where along it the door in the film is (well away from the real compartment, whose lamps
// keep to themselves: cells.js).
import * as THREE from '../vendor/three.module.js';
import { mergeShapes } from './pieces.js';
import { canvas, clamp } from './util.js';

export const D = 100, FLOOR = 0.32, PITCH = 24, LEN = 23, BEHIND = 1;       // BEHIND: how many cars stand behind the film's own
export const WINDOWS = [0, 1, 2, 3, 4, 5, 6].map((i) => 3.25 + i * 2.7), WW = 1.5, SILL = 1.16, HEAD = 2.2;      // (how far back in a car)
const DOOR = 0.75, DW = 0.42, DH = FLOOR + 2.04, SIDE = -0.06, EAVE = 2.62, IN = 1.95, L_UNDER = 3;       // L_UNDER: not in the ground's reflection
const RED = 0x6e1613, CREAM = 0xcbb98f, GOLD = 0xb98a35, BLACK = 0x100f0f;

const std = (color, roughness = 0.6, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
const glow = (r, g, b, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), ...o });
const boxG = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const pic = (w, h, paint, o = {}) => { const [c, x] = canvas(w, h); paint(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return Object.assign(t, o); };

// shapes gathered by what they're made of, then one mesh of each
class Heap {
  constructor() { this.by = new Map(); }
  add(mat, geo, x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0) {
    if (!this.by.has(mat)) this.by.set(mat, []);
    this.by.get(mat).push([geo, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1))]);
  }
  box(mat, x0, x1, y0, y1, z0, z1) { if (x1 - x0 > 1e-4 && y1 - y0 > 1e-4 && z1 - z0 > 1e-4) this.add(mat, boxG(x1 - x0, y1 - y0, z1 - z0), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); }
  build(shade = true, under = false) {
    return [...this.by].map(([mat, list]) => { const m = new THREE.Mesh(mergeShapes(list, true), mat); m.castShadow = shade && !mat.isMeshBasicMaterial && !mat.transparent; m.receiveShadow = !mat.isMeshBasicMaterial; if (under) m.layers.set(L_UNDER); return m; });
  }
}

// ---------- pictures ----------
const walnut = (light) => pic(512, 512, (x, w, h) => {              // a panelled wall, lit by a lamp low in the middle
  x.fillStyle = '#4a2412'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${i % 2 ? '20,8,3' : '140,72,34'},${0.03 + Math.random() * 0.06})`; x.fillRect(Math.random() * w, 0, 1 + Math.random() * 4, h); }
  for (const [a, b] of [[0.04, 0.3], [0.36, 0.64], [0.7, 0.96]]) for (const [c, d] of [[0.05, 0.6], [0.68, 0.95]]) {
    x.strokeStyle = 'rgba(12,5,2,.8)'; x.lineWidth = 6; x.strokeRect(a * w, c * h, (b - a) * w, (d - c) * h);
    x.strokeStyle = 'rgba(214,150,86,.35)'; x.lineWidth = 2; x.strokeRect(a * w + 5, c * h + 5, (b - a) * w - 10, (d - c) * h - 10);
  }
  if (light) { x.fillStyle = '#c9a25c'; x.fillRect(w * 0.4, h * 0.17, w * 0.2, h * 0.24); x.fillStyle = '#33483f'; x.fillRect(w * 0.415, h * 0.19, w * 0.17, h * 0.2); x.fillStyle = '#7d8a5a'; x.fillRect(w * 0.415, h * 0.31, w * 0.17, h * 0.08); }
  const g = x.createRadialGradient(w / 2, h * 0.62, 10, w / 2, h * 0.5, w * 0.72); g.addColorStop(0, 'rgba(255,196,112,.85)'); g.addColorStop(0.4, 'rgba(190,104,44,.25)'); g.addColorStop(1, 'rgba(12,4,0,.72)');
  x.globalCompositeOperation = 'overlay'; x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'multiply'; const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#b0a090'); v.addColorStop(0.5, '#fff'); v.addColorStop(1, '#80604a'); x.fillStyle = v; x.fillRect(0, 0, w, h);
});
const curtain = () => pic(128, 256, (x, w, h) => {
  for (let i = 0; i < w; i++) { const k = 0.5 + 0.5 * Math.sin(i / w * Math.PI * 9); x.fillStyle = `rgb(${46 + 108 * k},${10 + 17 * k},${12 + 15 * k})`; x.fillRect(i, 0, 1, h); }
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(10,2,2,.6)'); g.addColorStop(0.6, 'rgba(255,150,70,.18)'); g.addColorStop(1, 'rgba(10,2,2,.4)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
});
const round = () => pic(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(0.25, 'rgba(255,255,255,.42)'); g.addColorStop(0.6, 'rgba(255,255,255,.09)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
// a car's light on the ground: a slanting patch for each window, falling off away from the train (across: away from it)
const spill = () => pic(1024, 128, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.filter = 'blur(5px)'; x.fillStyle = '#ffb066';
  for (const u of WINDOWS) { const a = (u - WW / 2) / PITCH * w, b = (u + WW / 2) / PITCH * w; x.beginPath(); x.moveTo(a, h * 0.1); x.lineTo(b, h * 0.1); x.lineTo(b + 16, h); x.lineTo(a - 16, h); x.fill(); }
  x.filter = 'none'; x.globalCompositeOperation = 'multiply'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#555'); g.addColorStop(0.25, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h);
});

export function makeSet(renderer) {
  const scene = new THREE.Scene(), night = new THREE.Color(0x0a0f18), kept = [];
  scene.background = night; scene.fog = new THREE.FogExp2(night, 0.021);
  const add = (o, to = scene) => { to.add(o); return o; };
  const M = { red: std(RED, 0.32, 0.1), cream: std(CREAM, 0.36, 0.05), gold: std(GOLD, 0.32, 0.85), black: std(BLACK, 0.6, 0.3), roof: std(0x24262a, 0.5, 0.3), iron: std(0x15211d, 0.45, 0.5), wood: std(0x3b2415, 0.6),
    brick: std(0x4a2c22, 0.9), frame: std(0x24170c, 0.85), glass: std(0x0a1016, 0.08, 0, { transparent: true, opacity: 0.55 }), stone: std(0x6d675d, 0.75), under: std(0x0b0a0a, 0.9), rail: std(0x9a9a9c, 0.22, 1), leather: std(0x5a3219, 0.55), leather2: std(0x1c2430, 0.6),
    wall: [walnut(true), walnut(false)].map((map) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.25, 1.1, 0.92) })), curtain: new THREE.MeshBasicMaterial({ map: curtain() }),
    ceil: glow(0.62, 0.36, 0.17), dark: glow(0.075, 0.032, 0.015), jamb: glow(0.2, 0.085, 0.032), floor: glow(0.12, 0.04, 0.03), shade: glow(3.6, 2.15, 1.0), brass: glow(0.24, 0.12, 0.035), cloth: glow(0.72, 0.55, 0.36), bulb: glow(5.5, 3.9, 2.1), seat: glow(0.15, 0.022, 0.018) };

  // courses of brick, by where on the wall it is
  M.brick.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec3 vB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vB; float bh(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 b = vec2(vB.z / 0.235, vB.y / 0.078); float r = floor(b.y); b.x += 0.5 * mod(r, 2.0); vec2 f = fract(b), id = vec2(floor(b.x), r); float w = fwidth(b.x) + fwidth(b.y) * 0.5, m = max(step(f.x, 0.05), step(f.y, 0.14)) * smoothstep(1.1, 0.2, w);
      diffuseColor.rgb *= mix(1.0, 0.62 + 0.75 * bh(id), smoothstep(1.6, 0.3, w)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.115, 0.1), m * 0.85); diffuseColor.rgb *= vB.y < 1.25 ? vec3(0.5, 0.62, 0.55) : vec3(1.0); if (abs(vB.y - 1.25) < 0.03) diffuseColor.rgb *= 0.35;`); };

  // ---------- a car ----------
  // u: metres back from its front, which is z = 0 here
  function carBody(last) {
    const H = new Heap(), U = new Heap(), ends = [[DOOR - DW, DOOR + DW, FLOOR, DH], [LEN - DOOR - DW, LEN - DOOR + DW, 99, 99]];
    const holes = [ends[0], ...WINDOWS.map((u) => [u - WW / 2, u + WW / 2, SILL, HEAD])].sort((a, b) => a[0] - b[0]);
    const bands = [[-0.3, 1.02, M.red], [1.02, 1.07, M.gold], [1.07, 2.3, M.cream], [2.3, 2.35, M.gold], [2.35, EAVE, M.red]];
    for (const [y0, y1, m] of bands) {
      let from = 0; const out = m === M.gold ? 0.012 : 0;
      for (const [a, b, s, t] of holes) { H.box(m, SIDE - 0.07, SIDE + out, y0, y1, from, a); H.box(m, SIDE - 0.07, SIDE + out, y0, Math.min(y1, s), a, b); H.box(m, SIDE - 0.07, SIDE + out, Math.max(y0, t), y1, a, b); from = b; }
      H.box(m, SIDE - 0.07, SIDE + out, y0, y1, from, LEN);
    }
    for (const [a, b, s, t] of holes) {
      const w = 0.045; for (const [y0, y1, z0, z1] of [[s - w, s, a - w, b + w], [t, t + w, a - w, b + w], [s, t, a - w, a], [s, t, b, b + w]]) H.box(s === FLOOR ? M.frame : M.gold, SIDE - 0.075, SIDE + 0.022, y0, y1, z0, z1);
    }
    for (const s of [-1, 1]) H.box(M.jamb, SIDE - 0.085, SIDE + 0.02, FLOOR, DH, DOOR + s * (DW - 0.006) - 0.006, DOOR + s * (DW - 0.006) + 0.006); H.box(M.jamb, SIDE - 0.085, SIDE + 0.02, DH - 0.012, DH, DOOR - DW, DOOR + DW);
    // the shut door at the back end, drawn on; grab rails either side of the open one
    const e = LEN - DOOR; for (const s of [-1, 1]) { H.box(M.black, SIDE, SIDE + 0.006, FLOOR, DH, e + s * DW - 0.006, e + s * DW + 0.006); H.add(M.gold, new THREE.CylinderGeometry(0.016, 0.016, 1.1, 8), SIDE + 0.075, 1.35, DOOR + s * (DW + 0.11)); }
    H.box(M.black, SIDE, SIDE + 0.008, 1.3, 2.1, e - 0.25, e + 0.25); H.box(M.gold, SIDE, SIDE + 0.05, 1.18, 1.21, e - 0.33, e - 0.2);
    // the roof: a flat arch over the walls, and a gutter
    const arc = new THREE.Shape(), W = 3.3; arc.moveTo(0, 0); for (let i = 0; i <= 20; i++) { const k = i / 20; arc.lineTo(-W * k, 0.62 * Math.pow(Math.max(0, 1 - (2 * k - 1) ** 2), 0.62)); } arc.closePath();
    H.add(M.roof, new THREE.ExtrudeGeometry(arc, { depth: LEN + 0.1, bevelEnabled: false }), SIDE + 0.04, EAVE, -0.05); H.box(M.black, SIDE - 0.02, SIDE + 0.07, EAVE - 0.03, EAVE + 0.02, 0, LEN);
    // its ends, its far side, and the bellows to the next car
    for (const z of [0, LEN - 0.06]) H.box(M.iron, SIDE - 3.22, SIDE - 0.07, z ? 0.6 : -0.3, z ? 0.61 : EAVE, z, z + 0.06);
    const zb = LEN - 0.06; if (!last) H.box(M.iron, SIDE - 3.22, SIDE - 0.07, -0.3, EAVE, zb, LEN);
    H.box(M.red, SIDE - 3.3, SIDE - 3.22, -0.3, EAVE, 0, LEN);
    if (!last) H.box(M.black, SIDE - 2.35, SIDE - 0.95, 0.2, 2.5, LEN, PITCH);
    else {                                                 // the back of the train: a lit window, and its two lamps
      const x0 = SIDE - 3.22, x1 = SIDE - 0.07, a = x0 + 0.95, b = x1 - 0.95; H.box(M.red, x0, x1, -0.3, 1.15, zb, LEN); H.box(M.red, x0, x1, 2.15, EAVE, zb, LEN); H.box(M.red, x0, a, 1.15, 2.15, zb, LEN); H.box(M.red, b, x1, 1.15, 2.15, zb, LEN);
      H.box(M.gold, a - 0.04, b + 0.04, 1.11, 1.15, zb, LEN + 0.02); H.box(M.gold, a - 0.04, b + 0.04, 2.15, 2.19, zb, LEN + 0.02);
      const tail = glow(9, 0.42, 0.16); for (const x of [x0 + 0.34, x1 - 0.34]) { H.add(M.black, new THREE.CylinderGeometry(0.12, 0.12, 0.1, 20), x, 0.78, LEN + 0.03, 0, 0, Math.PI / 2); H.add(tail, new THREE.CylinderGeometry(0.085, 0.085, 0.03, 20), x, 0.78, LEN + 0.09, 0, 0, Math.PI / 2); }
    }
    // what's seen through the windows. Each has a bay of its own: a panelled wall behind, a table and lamp, curtains drawn back
    const X = SIDE - IN, plane = new THREE.PlaneGeometry(1, 1);
    WINDOWS.forEach((u, i) => {
      const bay = 2.7; H.add(M.wall[i % 3 === 1 ? 1 : 0], new THREE.PlaneGeometry(bay, 2.2), X, FLOOR + 1.12, u, Math.PI / 2);
      H.box(M.wall[1], X, SIDE - 0.5, FLOOR, EAVE, u + bay / 2 - 0.03, u + bay / 2 + 0.03);
      H.box(M.cloth, SIDE - 0.62, SIDE - 0.1, 1.05, 1.08, u - 0.3, u + 0.3);
      H.add(M.brass, new THREE.CylinderGeometry(0.02, 0.055, 0.2, 10), SIDE - 0.33, 1.18, u); H.add(M.shade, new THREE.CylinderGeometry(0.065, 0.125, 0.17, 18, 1, true), SIDE - 0.33, 1.36, u);
      for (const s of [-1, 1]) { H.add(M.curtain, new THREE.PlaneGeometry(0.24, HEAD - SILL + 0.1), SIDE - 0.1, (SILL + HEAD) / 2, u + s * (WW / 2 - 0.07), Math.PI / 2); H.box(M.seat, SIDE - 1.25, SIDE - 0.6, FLOOR, 1.42, u + s * 0.86 - 0.08, u + s * 0.86 + 0.08); }
    });
    H.box(M.ceil, X, SIDE - 0.08, EAVE - 0.03, EAVE - 0.01, 0.06, LEN - 0.06); H.box(M.floor, X, SIDE - 0.02, FLOOR - 0.03, FLOOR, 0.06, LEN - 0.06);
    // the lobby inside the open door
    H.add(M.wall[1], new THREE.PlaneGeometry(2.6, 2.3), X + 0.02, FLOOR + 1.12, 1.2, Math.PI / 2); H.add(M.wall[1], new THREE.PlaneGeometry(IN, 2.3), SIDE - IN / 2, FLOOR + 1.12, 0.09, 0);
    H.add(M.bulb, new THREE.SphereGeometry(0.075, 16, 10), SIDE - 0.95, EAVE - 0.1, DOOR);
    // steps, and what's under the floor (which the wet ground mustn't show)
    H.box(M.black, SIDE, 0.22, 0.13, 0.16, DOOR - DW, DOOR + DW); H.box(M.gold, 0.2, 0.225, 0.13, 0.165, DOOR - DW, DOOR + DW);
    U.box(M.under, SIDE - 3.0, SIDE - 0.12, -0.75, -0.3, 0.2, LEN - 0.2); for (const b of [3.5, 19.5]) { U.box(M.under, SIDE - 2.6, SIDE - 0.5, -1.0, -0.6, b - 1.5, b + 1.5); for (const w of [-1.05, 1.05]) U.add(M.under, new THREE.CylinderGeometry(0.46, 0.46, 0.13, 22), SIDE - 0.75, -0.75, b + w, 0, Math.PI / 2); }
    const g = new THREE.Group(); g.add(...H.build(), ...U.build(false, true)); return g;
  }
  // the door that opens: hinged at its back edge, folded flat against the side
  function leaf() {
    const H = new Heap(), w = DW * 2 - 0.02, h = DH - FLOOR - 0.02, t = 0.045; const p = (m, y0, y1, z0, z1, o = 0) => H.box(m, -t - o, o, y0, y1, -z1, -z0);
    p(M.red, 0, 0.7, 0, w); p(M.gold, 0.7, 0.75, 0, w, 0.004); p(M.cream, 0.75, 0.92, 0, w); p(M.cream, 1.72, h, 0, w); p(M.cream, 0.92, 1.72, 0, 0.17); p(M.cream, 0.92, 1.72, w - 0.17, w); p(M.gold, 0.88, 0.92, 0.13, w - 0.13, 0.012); p(M.gold, 1.72, 1.76, 0.13, w - 0.13, 0.012); p(M.gold, 0.8, 0.83, w - 0.15, w - 0.04, 0.04); H.box(M.glass, -t * 0.6, -t * 0.4, 0.92, 1.72, 0.17 - w, -0.17);
    const g = new THREE.Group(); g.add(...H.build()); g.position.set(SIDE, FLOOR + 0.01, DOOR + DW - 0.01); return g;
  }
  const train = add(new THREE.Group()), cars = [], body = carBody(false), tail = carBody(true), hinge = leaf(), patchT = spill();
  const patch = new THREE.MeshBasicMaterial({ map: patchT, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(0.34, 0.3, 0.26) });
  const pool = round(), doorPatch = new THREE.MeshBasicMaterial({ map: pool, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(0.5, 0.33, 0.17) });
  const flat = (m, w, d, x, z, y, to) => { const p = add(new THREE.Mesh(new THREE.PlaneGeometry(w, d), m), to); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.layers.set(L_UNDER); return p; };
  for (let n = -5; n <= BEHIND; n++) {
    const g = (n === BEHIND ? tail : body).clone(), door = hinge.clone(); g.position.z = D - DOOR + n * PITCH; g.add(door); train.add(g);
    const s = flat(patch, PITCH, 3.1, 1.62, PITCH / 2, 0.012, g); s.rotation.set(-Math.PI / 2, 0, Math.PI / 2); s.scale.x = -1; s.material.side = THREE.DoubleSide;
    const c = { n, g, door, open: 0, patch: flat(doorPatch, 4.2, 3.0, 0.9, DOOR, 0.014, g) }; cars.push(c);
  }
  // k: 1 wide open, 0 shut
  const setDoor = (c, k) => { c.open = k; c.door.rotation.y = -k * 2.98; c.patch.visible = k > 0.03; c.patch.scale.set(1, Math.max(0.05, k), 1); };

  // ---------- the platform ----------
  const P = new Heap(), Z0 = D - 130, Z1 = D + 60, CAN = D - 52;
  P.box(M.stone, 0.02, 0.42, -0.06, 0.004, Z0, Z1);
  for (let z = D - 47.5; z < Z1; z += 9) {              // the columns that hold the canopy up, each with its brackets
    const x = 4.35; P.add(M.iron, new THREE.CylinderGeometry(0.085, 0.11, 4.1, 14), x, 2.05, z); P.add(M.iron, new THREE.CylinderGeometry(0.2, 0.24, 0.34, 14), x, 0.17, z); P.add(M.iron, new THREE.CylinderGeometry(0.17, 0.1, 0.24, 14), x, 3.35, z);
    for (const s of [-1, 1]) { P.add(M.iron, new THREE.TorusGeometry(0.85, 0.035, 8, 18, Math.PI / 2), x + s * 0.93, 3.25, z, s < 0 ? 0 : Math.PI); P.box(M.iron, x - 3, x + 2.6, 4.06, 4.2, z - 0.06, z + 0.06); }
  }
  P.box(M.iron, 1.25, 7.2, 4.2, 4.26, CAN, Z1); for (const x of [4.35, 5.8]) P.box(M.iron, x - 0.05, x + 0.05, 4.06, 4.2, CAN, Z1);
  { // the canopy's edge: a row of pointed boards
    const s = new THREE.Shape(), n = 16; s.moveTo(0, 0); for (let i = 0; i < n; i++) { s.lineTo(i / n, -0.3); s.lineTo((i + 0.5) / n, -0.42); } s.lineTo(1, -0.3); s.lineTo(1, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }); g.scale(3, 1, 1);
    for (let z = CAN; z < Z1; z += 3) P.add(M.cream, g, 1.25, 4.3, z + 3, Math.PI / 2);
  }
  P.box(M.brick, 7.1, 7.3, 0, 4.2, CAN, Z1); for (let z = CAN + 2; z < Z1; z += 9) { P.box(M.stone, 7.0, 7.12, 0, 4.2, z - 0.25, z + 0.25); P.box(M.dark, 7.04, 7.11, 0.0, 2.5, z + 3.2, z + 5.4); P.box(M.stone, 7.0, 7.12, 2.5, 2.7, z + 3.0, z + 5.6); }
  for (const z of [D - 14, D + 8.4]) {                  // benches, and a trolley with somebody's trunks
    P.box(M.wood, 5.9, 6.4, 0.42, 0.46, z - 0.9, z + 0.9); P.box(M.wood, 6.4, 6.44, 0.5, 0.95, z - 0.9, z + 0.9); for (const s of [-0.75, 0.75]) P.box(M.iron, 5.95, 6.42, 0, 0.42, z + s - 0.03, z + s + 0.03);
  }
  { const x = 5.3, z = D - 5.6; P.box(M.wood, x - 0.45, x + 0.45, 0.32, 0.38, z - 0.9, z + 0.9); for (const a of [-0.4, 0.4]) for (const b of [-0.65, 0.65]) P.add(M.iron, new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), x + a, 0.16, z + b, 0, Math.PI / 2); P.box(M.iron, x - 0.42, x + 0.42, 0.38, 1.05, z + 0.88, z + 0.92);
    P.box(M.leather, x - 0.35, x + 0.35, 0.38, 0.8, z - 0.75, z + 0.1); P.box(M.gold, x - 0.36, x - 0.355, 0.38, 0.8, z - 0.5, z - 0.45); P.box(M.leather2, x - 0.3, x + 0.28, 0.38, 0.72, z + 0.18, z + 0.78); P.box(M.leather2, x - 0.28, x + 0.25, 0.8, 1.02, z - 0.65, z - 0.02); P.box(M.leather, x - 0.2, x + 0.2, 0.72, 0.98, z + 0.24, z + 0.7); }
  // lamps under the canopy
  const lamps = []; for (let z = D - 43; z < Z1; z += 9) { lamps.push(z); P.add(M.iron, new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), 2.9, 3.95, z); P.add(M.iron, new THREE.CylinderGeometry(0.07, 0.27, 0.17, 24, 1, true), 2.9, 3.66, z); P.add(M.bulb, new THREE.SphereGeometry(0.085, 16, 10), 2.9, 3.58, z); }
  // a clock on a bracket, hanging out from a column
  const zc = D - 20.5; P.add(M.iron, new THREE.CylinderGeometry(0.4, 0.4, 0.16, 32), 3.5, 3.1, zc, 0, 0, Math.PI / 2); P.box(M.iron, 3.48, 4.35, 3.52, 3.57, zc - 0.03, zc + 0.03);
  P.add(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.4, 1.15), map: pic(256, 256, (x, w) => { x.fillStyle = '#f4ead2'; x.fillRect(0, 0, w, w); x.translate(w / 2, w / 2); x.fillStyle = x.strokeStyle = '#1a1410'; for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); x.fillRect(i % 5 ? -1 : -4, -w * 0.46, i % 5 ? 2 : 8, i % 5 ? 8 : 24); x.restore(); } for (const [a, l, t] of [[8.9 / 12, 62, 9], [0.9, 96, 6]]) { x.save(); x.rotate(a * Math.PI * 2); x.fillRect(-t / 2, -l, t, l + 14); x.restore(); } }) }), new THREE.CircleGeometry(0.36, 40), 3.5, 3.1, zc + 0.085);
  scene.add(...P.build());
  // the line, once the train's gone: stones, two rails, and the dark on the far side
  const T = new Heap(); T.box(M.under, -7, 0, -1.3, -1.12, Z0 - 60, Z1); T.box(M.stone, 0, 0.1, -1.2, -0.07, Z0, Z1); for (const x of [-2.4, -0.96]) T.box(M.rail, x - 0.035, x + 0.035, -1.12, -0.98, Z0 - 60, Z1); for (let z = Z0 - 60; z < Z1; z += 0.7) T.box(M.wood, -2.95, -0.4, -1.13, -1.09, z, z + 0.25);
  T.box(M.under, -9, -5.2, -1.2, 1.1, Z0 - 60, Z1); scene.add(...T.build(false, true));

  // the signal, a long way off
  const halo = (x, y, z, size, r, g, b) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pool, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: new THREE.Color(r, g, b) })); s.position.set(x, y, z); s.scale.setScalar(size); return add(s); };
  const signal = halo(-3.6, 3.4, D - 88, 1.7, 0.2, 2.6, 1.1), eye = add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), glow(0.5, 7, 3, { fog: false }))); eye.position.copy(signal.position);
  const halos = lamps.map((z) => halo(2.9, 3.52, z, 3.2, 0.3, 0.2, 0.1)), tails = [0.41, 2.88].map((x) => halo(SIDE - x, 0.78, D - DOOR + BEHIND * PITCH + LEN + 0.15, 1.25, 1.6, 0.07, 0.03)), tailZ = tails[0].position.z;
  // a pool of light under each lamp (the few that matter have real ones, below)
  const pools = new THREE.MeshBasicMaterial({ map: pool, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(0.1, 0.07, 0.04) }); for (const z of lamps) flat(pools, 6.5, 6.5, 2.9, z, 0.01, scene);

  // ---------- light ----------
  const sky = add(new THREE.HemisphereLight(0x5d7ba8, 0x1a1410, 0.24)), back = add(new THREE.DirectionalLight(0x7fa2d8, 0.34)); back.position.set(-5, 9, D - 60); back.target.position.set(0, 0, D); add(back.target);
  const spot = add(new THREE.SpotLight(0xffb468, 62, 11, 0.98, 0.55, 1.6)); spot.position.set(SIDE - 1.5, 2.5, D); spot.target.position.set(1.8, 0, D); add(spot.target);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.camera.near = 0.3; spot.shadow.camera.far = 11; spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.05; spot.shadow.radius = 3;
  const points = [0, 1, 2, 3].map(() => add(new THREE.PointLight(0xffc07a, 0, 12, 1.7)));
  // where the loose lights are for a shot: [x, y, z beyond the door, how strong, colour]
  const setLights = (list) => points.forEach((l, i) => { const a = list[i]; l.intensity = a ? a[3] : 0; if (a) { l.position.set(a[0], a[1], D + a[2]); l.color.set(a[4] || 0xffc07a); } });

  // ---------- the wet ground, which shows what stands on it ----------
  const mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), mCam = new THREE.PerspectiveCamera(), mU = { tMir: { value: mirror.texture }, mirM: { value: new THREE.Matrix4() } };
  const ground = std(0x34343a, 0.8); ground.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, mU);
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vW; uniform sampler2D tMir; uniform mat4 mirM; float wetK = 0.0; float jointK = 0.0;
      float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1, 0)), f.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), f.x), f.y); }\n` + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 q = vW.xz; float row = floor(q.x / 0.62); vec2 s = vec2(fract(q.x / 0.62), fract((q.y + row * 0.37) / 0.93)); float px = fwidth(q.x) + fwidth(q.y);
        jointK = max(smoothstep(0.014 + px, 0.004, min(s.x, 1.0 - s.x) * 0.62), smoothstep(0.014 + px, 0.004, min(s.y, 1.0 - s.y) * 0.93)) * smoothstep(0.12, 0.02, px);
        wetK = smoothstep(0.34, 0.66, gn(q * 0.75) * 0.6 + gn(q * 2.3 + 7.0) * 0.28 + gn(q * 9.0) * 0.12);
        diffuseColor.rgb *= (0.75 + 0.5 * gh(vec2(row, floor((q.y + row * 0.37) / 0.93)))) * (0.85 + 0.3 * gn(q * 34.0)) * (1.0 - 0.6 * jointK) * mix(1.0, 0.5, wetK);
        if (q.x > 0.56 && q.x < 0.66) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.37, 0.24), 0.75 * (0.6 + 0.4 * gn(q * 20.0)));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.72, 0.24, wetK);')
      .replace('#include <opaque_fragment>', `{ vec4 m = mirM * vec4(vW, 1.0); vec2 u = m.xy / m.w; vec2 r = vec2(gn(vW.xz * 5.0) - 0.5, gn(vW.xz * 5.0 + 31.0) - 0.5) * 0.012 * (1.3 - wetK);
          float lod = mix(4.2, 1.1, wetK); vec3 c = vec3(0.0); for (int i = -2; i <= 2; i++) c += textureLod(tMir, u + r + vec2(0.0, float(i) * 0.012 * (1.4 - wetK)), lod).rgb; c = min(c / 5.0, vec3(3.0));
          float f = 0.05 + 0.95 * pow(1.0 - clamp(normalize(cameraPosition - vW).y, 0.0, 1.0), 4.0); outgoingLight += c * f * mix(0.3, 0.95, wetK) * (1.0 - 0.7 * jointK); }
        #include <opaque_fragment>`); };
  { const g = new THREE.PlaneGeometry(7.0, Z1 - Z0).rotateX(-Math.PI / 2); const m = add(new THREE.Mesh(g, ground)); m.position.set(3.6, 0, (Z0 + Z1) / 2); m.receiveShadow = true; m.layers.set(L_UNDER); }

  // ---------- mist ----------
  // soft rounds that face you, drifting. Warm where they're near the train, cold elsewhere; they thin out at the ground and against the train's side
  const N = 130, puffs = [], q = new THREE.InstancedBufferGeometry(); q.index = new THREE.PlaneGeometry(1, 1).index; q.setAttribute('position', new THREE.PlaneGeometry(1, 1).attributes.position); q.setAttribute('uv', new THREE.PlaneGeometry(1, 1).attributes.uv);
  const aP = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), aC = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), aR = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); q.setAttribute('at', aP); q.setAttribute('col', aC); q.setAttribute('turn', aR);
  const cloud = pic(256, 256, (x, w) => { for (let i = 0; i < 90; i++) { const a = Math.random() * 7, r = Math.pow(Math.random(), 0.7) * w * 0.3, s = w * (0.06 + Math.random() * 0.13), g = x.createRadialGradient(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, 0, w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, s); g.addColorStop(0, 'rgba(255,255,255,.11)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); } });
  const mist = add(new THREE.Mesh(q, new THREE.ShaderMaterial({ uniforms: { t: { value: cloud }, side: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 at, col; attribute float turn; varying vec2 vUv; varying vec4 vC; varying vec3 vW; void main(){ vUv = uv; vC = col; float c = cos(turn), s = sin(turn); vec2 p = mat2(c, s, -s, c) * position.xy * at.w;
      vec4 v = viewMatrix * vec4(at.xyz, 1.0); vC.a *= smoothstep(0.8, 3.2, -v.z); v.xy += p; vW = (inverse(viewMatrix) * v).xyz; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform sampler2D t; uniform float side; varying vec2 vUv; varying vec4 vC; varying vec3 vW; void main(){ float a = texture2D(t, vUv).a * vC.a * mix(smoothstep(-1.1, -0.3, vW.y), smoothstep(-0.02, 0.55, vW.y), smoothstep(-0.3, 0.2, vW.x)) * mix(1.0, max(smoothstep(-0.05, 0.6, vW.x), smoothstep(2.5, 3.6, vW.y)), side); gl_FragColor = vec4(vC.rgb, a); }` }))); mist.frustumCulled = false; mist.layers.set(L_UNDER);
  for (let i = 0; i < N; i++) puffs.push({ x: 0, y: 0, z: 0, s: 1, a: 0, r: Math.random() * 7, vr: (Math.random() - 0.5) * 0.12, vx: 0, vy: 0, vz: 0, life: 0, age: 0, grow: 0, jet: i >= 56 });
  let gone = 0; const away = (k) => { mist.material.uniforms.side.value = 1 - k; };       // away: the train's side isn't there to keep the mist off (1)
                                                           // gone: how far the train has moved off
  function born(p, z, any) {
    p.age = any ? Math.random() * 6 : 0;
    if (p.jet) {                                           // out from under the train, by the doors and between the cars
      const k = [-0.6, 0.2, 5.5, -7, 11, -16, -24.5, 17][Math.floor(Math.random() * 8)]; Object.assign(p, { x: 0.08 + Math.random() * 0.1, y: 0.02, z: D + k + (Math.random() - 0.5) * 0.7 - gone, s: 0.35, grow: 0.5 + Math.random() * 0.35, vx: 0.32 + Math.random() * 0.5, vy: 0.2 + Math.random() * 0.24, vz: (Math.random() - 0.5) * 0.3, life: 3 + Math.random() * 3.4, a0: 0.3 });
    } else Object.assign(p, { x: -1 + Math.random() * 8, y: 0.2 + Math.random() * 0.9, z: z - 3 - Math.random() * 46, s: 3.5 + Math.random() * 4, grow: 0.06, vx: (Math.random() - 0.5) * 0.12, vy: 0.015, vz: -0.08 - Math.random() * 0.14, life: 13 + Math.random() * 12, a0: 0.13 });
    if (any) { p.age = Math.random() * p.life; p.x += p.vx * p.age * 0.5; p.y += p.vy * p.age; p.z += p.vz * p.age; p.s += p.grow * p.age; }
  }
  function drift(dt, cam, jets, wind, warm) {
    for (const p of puffs) {
      p.age += dt; if (p.age > p.life || p.life === 0) { if (p.jet && Math.random() > jets * 0.6) { p.a = 0; continue; } born(p, cam.position.z, p.life === 0); }
      p.vx *= Math.exp(-0.35 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.z += (p.vz - wind * Math.exp(-Math.max(0, p.x) * 0.45)) * dt; p.s += p.grow * dt; p.r += p.vr * dt;
      const k = p.age / p.life; p.a = p.a0 * Math.min(1, k * 7) * (1 - k) * (1 - k * 0.3);
      p.d = (p.x - cam.position.x) ** 2 + (p.y - cam.position.y) ** 2 + (p.z - cam.position.z) ** 2;
    }
    puffs.sort((a, b) => b.d - a.d);
    puffs.forEach((p, i) => {
      const near = warm * Math.exp(-Math.max(0, p.x) * 0.75), lit = 0.09 + 0.12 * Math.max(0, Math.cos((p.z - lamps[0]) / 9 * Math.PI * 2)) * Math.exp(-Math.abs(p.x - 2.9) * 0.5);
      aP.setXYZW(i, p.x, p.y, p.z, p.s); aC.setXYZW(i, 0.06 + lit + 0.62 * near, 0.075 + lit * 0.8 + 0.38 * near, 0.1 + lit * 0.62 + 0.18 * near, clamp(p.a, 0, 1)); aR.setX(i, p.r);
    });
    aP.needsUpdate = aC.needsUpdate = aR.needsUpdate = true;
  }

  // ---------- each picture ----------
  const dir = new THREE.Vector3(), up = new THREE.Vector3(), HALF = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  function reflect(cam, w, h) {
    if (mirror.width !== w || mirror.height !== h) mirror.setSize(w, h);
    cam.updateMatrixWorld(); cam.getWorldDirection(dir); up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    mCam.position.set(cam.position.x, -cam.position.y, cam.position.z); mCam.up.set(up.x, -up.y, up.z); mCam.lookAt(mCam.position.x + dir.x, mCam.position.y - dir.y, mCam.position.z + dir.z); mCam.projectionMatrix.copy(cam.projectionMatrix); mCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse); mCam.updateMatrixWorld();
    mCam.layers.set(0); mU.mirM.value.multiplyMatrices(HALF, mCam.projectionMatrix).multiply(mCam.matrixWorldInverse);
    renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(scene, mCam); renderer.shadowMap.autoUpdate = true;
  }
  return { away, scene, train, cars, setDoor, setLights, points, spot, drift, reflect, L_UNDER, M,
    // move the train off: this far
    depart(m) { gone = m; train.position.z = -m; for (const t of tails) t.position.z = tailZ - m; },
    signalRed() { signal.material.color.setRGB(2.6, 0.12, 0.05); eye.material.color.setRGB(7, 0.4, 0.2); },
    restart() { for (const p of puffs) p.life = 0; },
    dispose() {
      const done = new Set(), drop = (x) => { if (x && x.dispose && !done.has(x)) { done.add(x); x.dispose(); } };
      scene.traverse((o) => { drop(o.geometry); for (const m of [o.material].flat()) if (m) { drop(m.map); drop(m); } if (o.isLight && o.shadow) drop(o.shadow.map); if (o.isLight) drop(o); }); drop(cloud); drop(mirror); scene.clear();
    } };
}
