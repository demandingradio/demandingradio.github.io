// Carriage: what each of them has with them just now, there to be seen. cast-kit.js says who has what as they do what they do; this puts it down in
// front of them or beside them (on a table that's really there, the arm of an armchair, or the floor by their feet), serves the tables at mealtimes
// (kit-food.js), sets out what always stands in a room (kit-rooms.js), and says what's in their hands (cast-things.js shows it, cast-hold.js holds
// it). And it's how a line knows what's so: has(person, thing) is whether it's in sight with them, by any name a line might call it (`has` in talk.js).
import * as THREE from '../vendor/three.module.js';
import { carAt, carFront, aisleX, CX } from './train.js';
import { THINGS, shapeOf, kitStuff, kitGlass } from './kit-things.js';
import { serving } from './kit-food.js';
import './kit-more.js';
import './kit-last.js';
import { STANDING } from './kit-rooms.js';
import { SURFACES } from './kit-surfaces.js';
import { kitFor, ROOMS, WORN } from './cast-kit.js';

const MOST = 70, MEALS = { breakfast: 1, lunch: 1, dinner: 1 }, NONE = new Set(), DRINKS = ['glass', 'cup'], EVERY = 0.12;
// what the older things they hold (cast-props.js) are called
const OLD = { book: ['book', 'page'], camera: ['camera'], tripod: ['tripod', 'camera'], cards: ['cards', 'card'], cup: ['cup', 'tea', 'coffee'], glass: ['glass', 'brandy', 'whisky', 'wine'], lamp: ['lamp', 'light'] };
// where a thing goes that isn't put on a table: how far in front, how far to their right
const GROUND = new Set(['toolbox', 'basket', 'case', 'shoebox', 'linen', 'bag']);
// (and what somebody working on their feet or their knees would put by them on the floor, with no room for a table)
const LOW = new Set(['polishtin', 'chalkcloth', 'logbookby', 'sewingbox', 'spannerlaid', 'filmkit', 'photograph', 'papers', 'booklaid', 'mat', 'notelaid', 'biscuittin', 'towelslaid']);
const FLOOR = { floor: [[0.2, 0.46], [0.2, -0.46]], stand: [[0.5, 0.4]], foot: [[0.62, 0]], under: [[0, 0]], hang: [[0.62, 0]] };

export function makeKit({ scene, train, cast, getHours, day, flag, june, outings }) {
  const root = new THREE.Group(); root.name = 'what people have with them'; scene.add(root); const drawn = {}, m = new THREE.Matrix4(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), full = new THREE.Vector3(1, 1, 1);
  const TABLES = train.cars.flatMap((c) => c.items.filter((i) => i.type === 'table').map((t) => ({ ...t, car: c.k })));
  // everything put down is drawn in two goes, the solid and the clear, whatever there is of it: each kind of thing goes in the first time it's wanted
  function batch(material, verts, index) {
    const b = new THREE.BatchedMesh(256, verts, index, material), kinds = new Map(), ids = []; let used = 0, v = 0, i = 0; b.frustumCulled = false; b.castShadow = false; b.sortObjects = false; root.add(b);
    return {
      mesh: b, start() { used = 0; }, end() { for (let n = used; n < ids.length; n++) b.setVisibleAt(ids[n], false); b.visible = used > 0; },
      put(name, g, mat) {
        if (!kinds.has(name)) { const nv = g.attributes.position.count, ni = g.index.count; if (v + nv > verts || i + ni > index) { verts = Math.ceil(Math.max(verts * 1.6, v + nv)); index = Math.ceil(Math.max(index * 1.6, i + ni)); b.setGeometrySize(verts, index); } v += nv; i += ni; kinds.set(name, b.addGeometry(g)); }
        const kind = kinds.get(name); if (used === ids.length) { if (ids.length === b.maxInstanceCount) b.setInstanceCount(b.maxInstanceCount * 2); ids.push(b.addInstance(kind)); } const id = ids[used++]; b.setGeometryIdAt(id, kind); b.setMatrixAt(id, mat); b.setVisibleAt(id, true);
      },
    };
  }
  let solid = null, clear = null; const ALONE = new Set(['trolley', 'barshade']);
  // (but these two are drawn by themselves: the one that's pushed about, and the lamps' shades, which glow)
  function meshes(name) {
    if (drawn[name]) return drawn[name]; const g = shapeOf(name), make = (geo, mat) => { const o = new THREE.InstancedMesh(geo, mat, MOST); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; o.castShadow = false; root.add(o); return o; };
    const out = []; if (g.attributes.position.count) out.push(make(g, name === 'barshade' ? new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.05, 0.55), side: THREE.DoubleSide }) : kitStuff())); if (g.clear) { const c = make(g.clear, kitGlass()); c.receiveShadow = false; out.push(c); } return drawn[name] = out;
  }

  // ---------- somewhere to put things ----------
  const armchair = (me) => me.pose === 'seat' && me.seat && me.seat.src.kind === 'armchair', soft = (me) => me.pose === 'seat' && me.seat && ['armchair', 'sofa'].includes(me.seat.src.kind);
  const known = new Map();
  // where they are has these, the best first: [x, y, z, 1 if it's in front of them]
  function surfaceAt(me) {
    const seat = me.pose === 'seat' && me.seat && me.seat.src; if (seat && seat.board) return [];      // (at a games table there's a game on it: their things go beside them)
    const x = seat ? seat.near.x : me.x, z = seat ? seat.near.z : me.z, k = x.toFixed(1) + ',' + z.toFixed(1); if (known.has(k)) return known.get(k);
    let best = null, bd = 0.35; for (const s of SURFACES[carAt(z)] || []) { if (!!s[3] !== !!seat) continue; const d = Math.hypot(s[0] - x, s[1] - z); if (d < bd) { bd = d; best = s; } }
    let pts = best ? best[4].map(([a, y, b, f]) => [best[0] + a / 100, y / 1000, best[1] + b / 100, f]) : [];
    if (soft(me)) { const T = lowTable(me); pts = T ? near(T, x, z).map(([a, b]) => [a, T.h + 0.001, b, 0]) : []; }
    known.set(k, pts); return pts;
  }
  // a little table within reach of an armchair or a sofa; and places on it, the nearest first
  function lowTable(me) { const x = me.seat.src.near.x, z = me.seat.src.near.z, k = carAt(z); let b = null, bd = 1.05; for (const t of TABLES) if (t.car === k && t.h < 0.8) { const d = Math.hypot(Math.max(0, Math.abs(t.x - x) - t.w / 2), Math.max(0, Math.abs(t.z - z) - t.d / 2)); if (d < bd) { bd = d; b = t; } } return b; }
  const within = (v, c, half) => Math.max(c - half, Math.min(c + half, v));
  function near(T, x, z) { const w = Math.max(0, T.w / 2 - 0.12), d = Math.max(0, T.d / 2 - 0.12), px = within(x, T.x, w), pz = within(z, T.z, d); return [[px, pz], [px, within(pz + 0.22, T.z, d)], [px, within(pz - 0.22, T.z, d)], [within(px + 0.2, T.x, w), pz], [within(px - 0.2, T.x, w), pz], [T.x, T.z]].filter(([a, b], i, l) => l.findIndex((e) => Math.hypot(e[0] - a, e[1] - b) < 0.06) === i); }
  function tableFor(me) { const k = carAt(me.z); let b = null, bd = 1.1; for (const t of TABLES) if (t.car === k) { const d = Math.hypot(t.x - me.x, (t.z - me.z) * 0.8); if (d < bd) { bd = d; b = t; } } return b; }

  // room on the floor by them for a little table: where, clear of the furniture and the walls
  function floorBy(me, fx, fz, rx, rz, taken) {
    const here = carAt(me.z), solid = train.cars.filter((c) => Math.abs(c.k - here) <= 1).flatMap((c) => c.solids), out = me.pose === 'seat' ? [[0.42, 0.5], [0.42, -0.5], [0.05, 0.62], [0.05, -0.62], [0.72, 0.3], [0.72, -0.3]] : [[0.1, 0.5], [0.1, -0.5], [0.45, 0.42], [0.45, -0.42], [-0.3, 0.45], [-0.3, -0.45], [0.36, 0], [0.62, 0]];
    for (const [f, r] of out) { const x = me.x + fx * f + rx * r, z = me.z + fz * f + rz * r, w = Math.abs(fx) > 0.7 ? 0.17 : 0.23, d = Math.abs(fx) > 0.7 ? 0.23 : 0.17; if (x + w < 1.36 && x - w > (aisleX(here, me.z) === CX ? -1.86 : -1.36) && taken.every(([a, b]) => Math.hypot(a - x, b - z) > 0.42) && solid.every(([a, b, c, e]) => x + w < a || x - w > c || z + d < b || z - d > e)) return [x, z]; } return null;
  }

  // ---------- what one of them has, now they're there ----------
  // { hold, laid: [[thing, x, y, z, turn]], has: Set, mid }
  const said = (set, n) => { if (THINGS[n]) for (const t of THINGS[n].has) set.add(t); else for (const t of OLD[n] || []) set.add(t); set.add(n); };
  const place = (c) => { const w = c.me.row && c.me.row[4].walk; return c.place ? c.place() : w ? c.me.row[2] : c.me.row[2]; };
  const always = (c, p) => { const s = new Set([...ROOMS.any, ...(ROOMS[p] || []), ...(WORN[c.id] || [])]); if (c.id === 'bert' && c.mem.seen.bert_s_after_saw_miriam) s.add('scarf'); if (c.id === 'odile' && p !== 'own') s.add('hat'); if (p === 'bar' || p === 'piano') for (const t of ROOMS[p === 'bar' ? 'piano' : 'bar']) s.add(t); return s; };
  // (what they hold: the kit's, or else what their day gives them, unless they've the like of it by them)
  function inHand(c) { if (outings && (outings.row(c.id) && outings.what(c.id) !== 'cards' || outings.at === 'poker' && ['poker', 'banking'].includes(c.me.row[3]))) return { K: { hold: null, by: [] }, hold: null }; const K = kitFor(c.id, c.me.row[3], c.me.row[2], flag), p = c.me.row[4].prop, by = K.by.some((n) => ['glass', 'cup', 'stand'].includes((THINGS[n] || {}).how)); return { K, hold: K.hold || (by && DRINKS.includes(p) ? null : p || null) }; }
  function kitOf(c) {
    const me = c.me, row = me.row, act = row[3], h = getHours(), d = day(), { K, hold } = inHand(c), out = { hold, laid: [], has: always(c, row[2]) };
    const seated = me.pose === 'seat', yaw = seated && me.seat ? me.seat.src.face : me.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), rx = -fz, rz = fx, toMe = yaw + Math.PI, used = [];
    const lay = (name, x, y, z, turn = toMe) => { out.laid.push([name, x, y, z, turn]); said(out.has, name); if (THINGS[name].how !== 'floor') used.push([x, z, THINGS[name].r]); };
    // at table: their plate, their glass, and what's in the middle
    const table = row[2] === 'dining' && seated && tableFor(me), T = MEALS[act] && table; let side = null;
    if (table) {
      const len = (row[1] - row[0] + 24) % 24 || 1, s = serving(c.id, act, ((h - row[0] + 24) % 24) / len, d, (d - 1) % 7 === 6), across = Math.abs(fx) > 0.7, sg = Math.sign(me.z - table.z) || 1, y = 0.7535;
      const x = across ? table.x - fx * (table.w / 2 - 0.14) : table.x < 0 ? table.x + (me.x > table.x ? 0.2 : -0.2) : table.x - 0.05, z = across ? within(me.z, table.z, table.d / 2 - 0.12) : table.z + sg * 0.24, turn = across ? toMe : sg > 0 ? 0 : Math.PI;
      if (!T) side = [[0, 0.02, 1], [0.21, 0.03, 0], [-0.21, 0.03, 0], [0.2, -0.1, 0]].map(([a, b, f]) => [x + rx * a + fx * b, y, z + rz * a + fz * b, f]); else {
      lay(s.plate, x, y, z, turn); lay(s.side, x + rx * 0.155 + fx * 0.09, y, z + rz * 0.155 + fz * 0.09, turn); said(out.has, s.mid); out.mid = [s.mid, T, y]; for (const t of ['meal', 'cutlery', 'fork', 'knife', 'spoon', 'napkin', 'plate']) out.has.add(t);
      if (h >= 17.5 || h < 1) out.has.add('candle'); side = [[-0.175, 0.085], [-0.175, -0.07], [0.17, -0.06]].map(([a, b]) => [x + rx * a + fx * b, y, z + rz * a + fz * b, 1]); }
    }
    let pts = side || surfaceAt(me); if (!pts.length && seated && (row[2] === 'cards' || row[2] === 'games')) { const t = tableFor(me); if (t) pts = near(t, me.x + fx * 0.4, me.z + fz * 0.4).map(([a, b], i) => [a, t.h + 0.004, b, i ? 0 : 1]); }
    if (train.boards) pts = pts.filter((p) => !train.boards.some(([x, z, rx1, rz1]) => Math.abs(p[0] - x) < rx1 && Math.abs(p[2] - z) < rz1));          // (not on somebody's game)
    const front = pts.find((p) => p[3] && p[1] > 0.6 && p[1] < 1.1), flat = hold && THINGS[hold] && (THINGS[hold].how === 'write' || !HELD.has(THINGS[hold].how));
    if (flat && !T && front && seated) { lay(hold, front[0], front[1] + 0.0015, front[2]); out.hold = null; }
    else if (hold) { if (THINGS[hold] && !HELD.has(THINGS[hold].how)) { K.by.includes(hold) || K.by.unshift(hold); out.hold = null; } else said(out.has, hold); }
    // the rest, put down
    let arm = 0, floors = 0, side3 = null;
    for (let name of K.by) {
      if (T && (['plate', 'cup', 'glass', 'side', 'stand'].includes(THINGS[name].how) || !side)) continue;
      if (name === 'teatable' && pts.length) name = 'teathings';
      const t = THINGS[name], F = FLOOR[t.how]; if (t.how === 'push') { out.push = name; said(out.has, name); continue; }
      if (F) {
        const [f, r] = F[t.how === 'floor' ? Math.min(floors++, 1) : 0], wide = name === 'screen' ? 1.9 : soft(me) ? 1 : 0.86; if (t.how === 'under' && seated) continue;
        lay(name, me.x + fx * f + rx * r * wide, t.how === 'hang' ? 1.92 : 0, me.z + fz * f + rz * r * wide, t.how === 'under' ? yaw : toMe); continue;
      }
      let spot = null; if (t.how === 'messplate' && front) spot = front; else for (const p of pts) if (used.every(([x, z, r]) => Math.hypot(p[0] - x, p[2] - z) > (r + t.r) * 0.92)) { spot = p; break; }
      if (!spot && armchair(me) && arm < 2 && t.r <= 0.1) { const s = me.seat.src, k = arm++ ? 1 : -1; spot = [s.near.x + fz * k * 0.29 + fx * 0.17, 0.692, s.near.z - fx * k * 0.29 + fz * 0.17]; }
      if (spot) { lay(name, spot[0], spot[1] + 0.0015, spot[2]); continue; }
      // nowhere: a drink stays in the hand, a heavy box goes on the floor, and anything else on a little table of its own
      if (DRINKS.includes(t.how) && !out.hold && !seated) { out.hold = name; said(out.has, name); continue; }
      if (GROUND.has(name) || LOW.has(name) && side3 === false) { const [f, r] = FLOOR.floor[Math.min(floors++, 1)]; lay(name, me.x + fx * f + rx * r, 0, me.z + fz * f + rz * r); continue; }
      if (side3 === null) { const p = floorBy(me, fx, fz, rx, rz, out.laid.filter((l) => l[2] === 0).map((l) => [l[1], l[3]])); side3 = p ? { p, n: 0, r: 0 } : false; if (p) lay('sidetable', p[0], 0, p[1], toMe); else if (LOW.has(name)) { const [f, r] = FLOOR.floor[Math.min(floors++, 1)]; lay(name, me.x + fx * f + rx * r * 0.8, 0.002, me.z + fz * f + rz * r * 0.8); continue; } }
      if (side3 && side3.n < 3 && side3.r + t.r < 0.34) { const o = side3.n ? 0.15 * (side3.n > 1 ? -1 : 1) : 0; lay(name, side3.p[0] + rx * (o + (side3.n ? 0 : -0.05)), 0.622, side3.p[1] + rz * (o + (side3.n ? 0 : -0.05))); side3.n++; side3.r += t.r * 0.8; }
    }
    return out;
  }

  // ---------- each frame ----------
  let key = '', wait = 0; const kits = new Map(), EMPTY = { hold: null, laid: [], has: NONE };
  const there = (c) => c.me.row && c.me.settled && c.me.mode === 'idle' && c.me.pose !== 'lie';
  const partOf = (c, h) => { const r = c.me.row; if (!MEALS[r[3]]) return 0; const p = ((h - r[0] + 24) % 24) / ((r[1] - r[0] + 24) % 24 || 1); return p < 0.22 ? 0 : p < 0.28 ? 1 : p < 0.75 ? 2 : 3; };
  const seen = (z) => train.visible(carAt(z));
  function update(dt = 1) {
    push(dt); if ((wait -= dt) > 0) return; wait = EVERY;
    const h = getHours(), here = []; let now = day() + ' ' + (h >= 17.5);
    for (const c of cast) { if (!there(c) || !seen(c.me.z)) continue; here.push(c); now += c.id + c.me.row[3] + c.me.x.toFixed(1) + c.me.z.toFixed(1) + partOf(c, h) + (c.id === 'ana' && flag('k_baby') ? 'b' : ''); }
    for (let k = 2; k < 20; k++) now += train.visible(k) ? 1 : 0;
    if (now === key) return; key = now; kits.clear(); for (const k in drawn) for (const o of drawn[k]) if (k !== 'trolley') o.count = 0; if (!solid) { solid = batch(kitStuff(), 90000, 260000); solid.mesh.receiveShadow = true; clear = batch(kitGlass(), 12000, 36000); } solid.start(); clear.start();
    const all = [], mids = new Set();
    for (const c of here) { const k = kitOf(c); kits.set(c.id, k); all.push(...k.laid); if (k.mid && !mids.has(k.mid[1])) { mids.add(k.mid[1]); const T = k.mid[1]; all.push([k.mid[0], T.x + (T.w > 1 ? 0 : T.x < 0 ? -0.02 : 0.17), k.mid[2], T.z - 0.02, T.x < 0 ? 0 : Math.PI / 2]); } }
    const airing = here.some((c) => c.id === 'amara' && c.me.row[3] === 'airing');
    for (const [n, k, x, y, u, turn, only] of STANDING) if (train.visible(k) && !(only === 'nodress' && airing)) all.push([n, x, y, carFront(k) - u, turn]);
    for (const [name, x, y, z, turn] of all) if (!ALONE.has(name)) { const g = shapeOf(name); m.compose(at.set(x, y, z), q.setFromAxisAngle(UP, turn), full); if (g.attributes.position.count) solid.put(name, g, m); if (g.clear) clear.put(name, g.clear, m); } else for (const o of meshes(name)) if (o.count < MOST) { o.setMatrixAt(o.count++, m.compose(at.set(x, y, z), q.setFromAxisAngle(UP, turn), full)); o.instanceMatrix.needsUpdate = true; }
    solid.end(); clear.end(); for (const k in drawn) for (const o of drawn[k]) o.visible = o.count > 0;
  }
  // the linen trolley, pushed along in front of whoever has it, and left beside them when they stop
  const carts = new Map();
  function push() {
    const T = drawn.trolley; let n = 0;
    for (const c of cast) {
      if (!c.me.row || !c.me.row[4].walk || !seen(c.me.z) || inHand(c).K.by[0] !== 'trolley') { carts.delete(c.id); continue; }
      const me = c.me; let t = carts.get(c.id); if (!t) carts.set(c.id, t = { x: me.x - 0.12, z: me.z + 0.78, r: Math.PI });
      if (me.mode === 'walk') { t.x = me.x + Math.sin(me.yaw) * 0.66; t.z = me.z + Math.cos(me.yaw) * 0.66; t.r = me.yaw; }
      for (const o of T || meshes('trolley')) { o.setMatrixAt(n, m.compose(at.set(t.x, 0, t.z), q.setFromAxisAngle(UP, t.r), full)); o.instanceMatrix.needsUpdate = true; } n++;
    }
    if (drawn.trolley) for (const o of drawn.trolley) { o.count = n; o.visible = n > 0; }
  }
  // what they're holding as things are (for their hands): only when they're there, or going about their work from one stop to the next
  // what goes everywhere with them, in a hand as they walk: a stick, a box, a baby
  const carries = (c) => { const h = kitFor(c.id, 'walking', 'corridor', flag).hold; return h && THINGS[h] && HELD.has(THINGS[h].how) ? h : null; };
  function holding(c) { const me = c.me; if (me.row && me.mode === 'walk' && !me.row[4].walk) return carries(c); if (!me.row || me.pose === 'lie') return null; const busy = me.mode === 'walk' && me.row[4].walk; if (!busy && !there(c)) return null; if (busy) { const { K, hold } = inHand(c); return K.by[0] === 'trolley' ? 'pushing' : hold && THINGS[hold] && HELD.has(THINGS[hold].how) ? hold : null; } return kits.has(c.id) ? kits.get(c.id).hold : null; }
  // everything in sight with one of them. A thing with somebody's name before it (miriam:knitting) is theirs, and they must be here
  function sees(c) {
    if (!c.me.row) return NONE; if (kits.has(c.id)) return kits.get(c.id).has;
    if (there(c)) { const k = kitOf(c); return k.has; }
    const s = always(c, c.me.pose === 'lie' ? 'own' : place(c)), { K, hold } = inHand(c); const me = c.me; if (me.mode === 'walk' && !me.row[4].walk) { const own = carries(c); if (own) said(s, own); } else if (me.mode === 'walk' && me.pose !== 'lie') { if (hold && (!THINGS[hold] || HELD.has(THINGS[hold].how))) said(s, hold); if (K.by[0] === 'trolley') said(s, 'trolley'); } return s;
  }
  // people dancing where they are; and what June has with her
  const dancing = (c) => cast.some((o) => o !== c && o.me.settled && o.me.row && /danc/.test(o.me.row[3]) && Math.hypot(o.me.x - c.me.x, o.me.z - c.me.z) < 11);
  const JUNE = { writing: ['paper', 'pen', 'letter'], tuning: ['lever', 'hammer', 'pin'], reading: ['book'], fire: ['book'], jigsaw: ['jigsaw', 'lid'], drink: ['gin', 'glass'], breakfast: ['kippers', 'fish', 'cup'], bag: ['bag'] };
  function has(c, token) {
    const [who, what] = token.includes(':') ? token.split(':') : [null, token]; if (!who) return what === 'dancers' ? dancing(c) : sees(c).has(what);
    if (who === 'june') { const j = june && june(); return !!j && Math.hypot(j.me.x - c.me.x, j.me.z - c.me.z) < 9 && (what === 'bag' || !!j.me.act && (JUNE[j.me.act[4]] || []).includes(what)); } const o = cast.find((k) => k.id === who); return !!o && carAt(o.me.z) === carAt(c.me.z) && Math.hypot(o.me.x - c.me.x, o.me.z - c.me.z) < 11 && sees(o).has(what); }
  return { update, has, sees, holding, root, kits, kitOf };
}
// the ways of holding that cast-hold.js knows; anything else is put down
export const HELD = new Set(['cup', 'glass', 'onehand', 'read', 'broad', 'write', 'needle', 'onework', 'carry', 'wipe', 'polish', 'stick', 'smoke', 'cards', 'cradle']);
