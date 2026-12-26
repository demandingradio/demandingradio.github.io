// Carriage: the things on the train that change as the days and the stories go: the clue Enid pins over the notice
// board, the shoes put out at night, and the three gentlemen's table on a Wednesday (a fourth glass, and in the end
// a fourth chair, yours). They're built with the cast's furniture (cast-furniture.js); makeStory, which cast.js
// runs each frame, says when they're there.
import * as THREE from '../vendor/three.module.js';
import { weekdayOf } from './cast-day.js';
import { painted } from './util.js';

export const pin = (g, x, y, r) => { g.fillStyle = '#a02818'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };      // a drawing pin

// ---------- the shoes ----------
// what's been left outside the doors, on newspaper at the attendant's feet
export function shoesOut(c, add, M) {
  const g = new THREE.Group(), L = [M.mHide, M.rubber, M.velvet, M.mHide, M.rubber],
    put = (geo, mat, x, y, u) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, c.Z(u)); m.castShadow = m.receiveShadow = true; g.add(m); };
  put(new THREE.BoxGeometry(0.34, 0.004, 1.15), M.paper, -2.04, 0.004, 18.15);
  L.forEach((mat, i) => {
    for (const s of [-1, 1]) {
      const u = 17.72 + i * 0.215 + s * 0.045; put(new THREE.BoxGeometry(0.25, 0.022, 0.072), M.rubber, -2.04, 0.018, u);
      put(new THREE.CapsuleGeometry(0.034, 0.13, 4, 10).rotateZ(Math.PI / 2), mat, -2.02, 0.047, u);
      put(new THREE.CylinderGeometry(0.032, 0.036, 0.055, 12), mat, -2.12, 0.068, u);
    }
  });
  c.g.add(g); g.visible = false; return g;
}

// ---------- Wednesday lunch ----------
const GENTLEMEN = ['aubrey', 'jocelyn', 'reggie'];
// The big table on a Wednesday: Perry's glass of claret at the window. And, once Aubrey has asked you, a chair that doesn't match.
// Returns what's to be done each frame: ({ glass, chair }) says which of them should be there now
export function wednesdayTable(c, M) {
  const glass = new THREE.Group(),
    clear = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.25, clearcoat: 1 }),
    wine = new THREE.MeshPhysicalMaterial({ color: 0x3a0410, roughness: 0.1, clearcoat: 1 });
  const put = (g, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  put(glass, new THREE.SphereGeometry(0.04, 20, 14, 0, Math.PI * 2, 0.8, Math.PI - 0.8), clear, 0, 0.125, 0);
  put(glass, new THREE.SphereGeometry(0.0375, 20, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), wine, 0, 0.125, 0);
  put(glass, new THREE.CircleGeometry(0.037, 20), wine, 0, 0.131, 0).rotation.x = -Math.PI / 2;
  put(glass, new THREE.CylinderGeometry(0.0035, 0.0035, 0.085, 8), clear, 0, 0.045, 0);
  put(glass, new THREE.CylinderGeometry(0.033, 0.035, 0.004, 24), clear, 0, 0.003, 0);
  glass.position.set(-1.9, 0.752, c.Z(13.45)); glass.userData.keep = true; glass.visible = false; c.g.add(glass);
  // a kitchen chair, painted green a long time ago
  const chair = new THREE.Group(), green = new THREE.MeshStandardMaterial({ color: 0x5c7a62, roughness: 0.75 }), x = -0.96,
    z = c.Z(12.6), face = Math.atan2(-0.72, -0.8), box = (...a) => new THREE.BoxGeometry(...a),
    legs = (r) => new THREE.CylinderGeometry(r, r * 0.8, 0.45, 10);
  for (const [a, b] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) put(chair, legs(0.018), green, a, 0.225, b);
  put(chair, box(0.42, 0.035, 0.41), green, 0, 0.46, 0); put(chair, box(0.4, 0.075, 0.022), green, 0, 0.93, -0.235).rotation.x = -0.1;
  for (let i = 0; i < 5; i++) put(chair, new THREE.CylinderGeometry(i % 4 ? 0.009 : 0.015, i % 4 ? 0.009 : 0.015, 0.46, 8), green,
    (i - 2) * 0.085, 0.7, -0.212).rotation.x = -0.1;
  chair.traverse((o) => { o.castShadow = o.receiveShadow = true; }); chair.position.set(x, 0, z); chair.rotation.y = face;
  chair.userData.keep = true; chair.visible = false; c.g.add(chair);
  const seat = { kind: 'chair', name: 'chair', car: c.k, eye: new THREE.Vector3(x, 1.15, z), yaw: face + Math.PI, pitch: -0.12,
    near: new THREE.Vector3(x, 0.5, z), box: [0.46, 1, 0.46], face, stand: { x: -0.52, z }, off: true };
  c.seats.push(seat);
  const solid = [[x - 0.24, z - 0.24, x + 0.24, z + 0.24]], none = [];
  return { seat, solids: () => (chair.visible ? solid : none), set(o) { glass.visible = o.glass; chair.visible = o.chair; seat.off = !o.chair; } };
}

// ---------- the clue on the board: Enid's, one a day from nine, and the next only when you have solved the last ----------
const CLUES = [
  ['Teach a line of carriages.', 5], ['Instrument in Utopian orchestra.', 5], ['Silent, disturbed: pay attention.', 6], ['Sleep for each smoked fish.', 6],
  ['Bridge, turned round: short sleeps.', 4], ['Cow swallows king: a black bird.', 4], ['Visitor guessed aloud.', 5],
    ['Starts to count all berths in night compartment.', 5],
];
function drawClue(g, [text, len]) {
  const line = `${text} (${len})`; g.fillStyle = '#f3ecd6'; g.fillRect(0, 0, 640, 220); g.textAlign = 'center';
  g.fillStyle = '#7a5a2a'; g.font = '22px Georgia'; g.fillText('T O D A Y ’ S   C L U E', 320, 44);
  g.fillStyle = '#1a1612'; let size = 38; do { g.font = `${size}px Georgia`; size -= 2; } while (g.measureText(line).width > 590); g.fillText(line, 320, 118);
  g.font = 'italic 27px Georgia'; g.fillText('Corvid', 320, 180); pin(g, 320, 14, 8);
}
// the clue that's up: -1 for none. flags: what's happened with Enid (enid_solved_1 and so on); day: the day of the journey
function clueFor(flags, day, h) {
  const d = day - (h < 9 ? 1 : 0); let n = 0; while (n < CLUES.length && flags['enid_solved_' + (n + 1)]) n++;
  return d < 1 ? -1 : Math.min(n, d - 1, CLUES.length - 1);
}

// ---------- each frame ----------
// people: what has passed between you and each of the cast; find(id): one of them, if they're aboard; you(): ctx.P (main.js)
export function makeStory(train, { people, find, day, getHours, you }) {
  let shown = -2, clueT = 0, tableT = 0, card = null, canvas = null;
  function shoesAndClue() {
    const h = getHours(), enid = people().enid;
    for (const s of train.shoes || []) s.visible = h >= 18.6 && h < 20.1;             // they come in at supper, and go back
    if (!train.clueCard || !enid || !enid.flags) return;
    const n = clueFor(enid.flags, day(), h); if (n === shown) return; shown = n;
    if (!card) {
      const C = train.clueCard, map = painted(640, 220, (g) => { canvas = g; });
      card = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), new THREE.MeshStandardMaterial({ map, roughness: 0.85 }));
      card.position.set(C.x, C.y, C.z); card.rotation.set(0, Math.PI, 0.012); C.g.add(card);
    }
    card.visible = n >= 0; if (n >= 0) { drawClue(canvas, CLUES[n]); card.material.map.needsUpdate = true; }
  }
  const lunching = (id) => { const c = find(id); return c && c.me.mode === 'idle' && c.me.row && c.me.row[3] === 'lunch'; };
  // the glass is Perry's, at lunch on a Wednesday. The chair is there once Aubrey has asked you (and while you're in it)
  function wednesday() {
    const T = train.wednesday, P = you(), wed = weekdayOf(day()) === 'wed', h = getHours(), A = people().aubrey;
    const sat = GENTLEMEN.every(lunching), yours = P.mode === 'sit' && P.seat === T.seat;
    T.set({ glass: wed && h >= 13 && h < 15, chair: yours || sat && (A.stage >= 5 || wed && A.stage === 4 && !!A.outcome) });
  }
  return function update(dt) {
    if ((clueT -= dt) <= 0) { clueT = 3; shoesAndClue(); }
    if ((tableT -= dt) <= 0) { tableT = 0.5; wednesday(); }
  };
}
