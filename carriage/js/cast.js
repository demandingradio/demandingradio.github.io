// Carriage: the people who work the train, and the pianist: Odile (manager), Anselm (night conductor),
// Desmond (barman), Felix (pianist) and Mina (purser). Each keeps a day (cast-day.js), walks it car to
// car, and talks: a library of lines each (people/<id>-lines.json, joined from carriage-dev/people/cast),
// chosen the way June's are (june.js) by where they are, what they're doing, the hour, the weather, the
// day of the week, how well you know them, what you've learned from the others, and how it stands with
// June. What has passed between you is kept (localStorage). Bodies are loaded one at a time once you're
// aboard; nobody is on the train until theirs has arrived. Since then, five more: Hartwell (butler to the
// suites), Nico (ten, an explorer), Professor Munro, Enid Thackeray (who sets the crossword) and Finch.
import * as THREE from '../vendor/three.module.js';
import { loadPerson, STANDING, FINGERS } from './people.js';
import { carFront, carAt } from './train.js';
import { buildGrid, findPath as pathOn, crossT, HOURS, inHour, inRange, TAG, parseLine, html, CSS } from './june.js';
import { WHO, rowAt, weekdayOf, castPlace } from './cast-day.js';
import { makePianist } from './cast-piano.js';

const SAVE = 'carriage_cast', BASE = new URL('../people/', import.meta.url).href;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const list = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const U = (k, u) => carFront(k) - u;
const UP = new THREE.Vector3(0, 1, 0);

// ---------- the things they work with: the post counter in the writing room, the board in the lounge ----------
// (built with the train, before anyone's walking map is drawn)
export function castFurniture(train) {
  const M = train.M, car = (k) => train.cars.find((c) => c.k === k);
  const add = (c, w, h, d, mat, x, y, u, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, c.Z(u)); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; c.g.add(m); return m; };
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); };
  { const c = car(13), x = -1.02, u = 20.0;
    add(c, 0.32, 0.96, 1.3, M.mWalnut, x, 0.48, u); add(c, 0.42, 0.04, 1.4, M.mWalnutDark, x, 0.98, u); add(c, 0.012, 0.6, 1.1, M.mWalnutDark, x + 0.163, 0.5, u);
    c.solids.push([x - 0.18, c.Z(u + 0.68), x + 0.19, c.Z(u - 0.68)]);
    add(c, 0.24, 0.3, 0.3, M.flower, x + 0.02, 1.15, u + 0.45); add(c, 0.004, 0.02, 0.18, M.rubber, x + 0.142, 1.22, u + 0.45);       // the post box
    add(c, 0.003, 0.07, 0.2, paint(256, 90, (g, w, h) => { g.fillStyle = '#e9d9a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a08'; g.font = 'bold 50px Georgia'; g.textAlign = 'center'; g.fillText('POST', w / 2, 62); }), x + 0.143, 1.12, u + 0.45);
    add(c, 0.2, 0.012, 0.28, M.paper, x, 1.007, u - 0.1); add(c, 0.13, 0.03, 0.18, M.velvet, x - 0.03, 1.015, u - 0.42); add(c, 0.045, 0.08, 0.045, M.mBrass, x + 0.05, 1.04, u - 0.42);     // sheets of stamps, the pad, the hand stamp
  }
  { const c = car(11), x = 0.62, z = c.Z(1.5) - 0.02;
    const b = paint(720, 520, (g, w, h) => {
      g.fillStyle = '#8a6440'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '50,30,15' : '200,160,110'},.18)`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
      const sheet = (x0, y0, w0, h0, r, tone, lines, head) => { g.save(); g.translate(x0 + w0 / 2, y0 + h0 / 2); g.rotate(r); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-w0 / 2 + 4, -h0 / 2 + 5, w0, h0); g.fillStyle = tone; g.fillRect(-w0 / 2, -h0 / 2, w0, h0); g.fillStyle = '#2a2018'; g.textAlign = 'center'; g.font = 'bold 22px Georgia'; g.fillText(head, 0, -h0 / 2 + 32); g.font = '17px Georgia'; lines.forEach((l, i) => g.fillText(l, 0, -h0 / 2 + 62 + i * 25)); g.fillStyle = '#a02818'; g.beginPath(); g.arc(0, -h0 / 2 + 9, 6, 0, 7); g.fill(); g.restore(); };
      sheet(26, 24, 300, 300, -0.012, '#efe6cc', ['Breakfast  07:00 to 09:30', 'Luncheon  12:00 and 13:15', 'Tea in the lounge  16:30', 'Dinner  18:30 and 20:15', 'The bar  from 11:00', 'Post counter  09:30 and 16:00', '', 'O. Maréchal, train manager'], 'MEALS & HOURS');
      sheet(370, 34, 310, 236, 0.018, '#e6ddc6', ['Tuesday  the jigsaw', 'Wednesday  recital, 21:00', 'Thursday  shuffleboard, 15:00', 'Friday  the long table, 19:30', 'Saturday  dancing, from 21:00', 'Sunday  a quiet bar'], 'THIS WEEK');
      sheet(60, 350, 250, 130, 0.02, '#f2edda', ['one grey glove, left', 'enquire at the counter'], 'FOUND'); sheet(400, 306, 260, 170, -0.02, '#dfe6e4', ['The next station', 'is as advised.'], 'NOTICE');
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.65), b); m.position.set(x, 1.45, z - 0.05); m.rotation.y = Math.PI; c.g.add(m);
    train.clueCard = { x, y: 1.925, z: z - 0.045, g: c.g };        // where Enid pins the day's clue, over the board
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.03), M.mWalnutDark); a.position.set(x, 1.45 + s * 0.345, z - 0.05); c.g.add(a); const d = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.73, 0.03), M.mWalnutDark); d.position.set(x + s * 0.47, 1.45, z - 0.05); c.g.add(d); }
  }
  { add(car(9), 0.38, 0.08, 0.38, M.velvet, -1.48, 0.56, 3.07); }                               // the cushion the dining car keeps for Nico
  // Nico's berth, let down: a boarded tray on two straps, a mattress, a pillow, and a ladder up to it
  { const c = car(4), u0 = 11.5, x = -0.33, y = 1.42, u = u0 + 0.5;
    add(c, 1.9, 0.045, 0.72, M.mWalnut, x, y - 0.1, u); add(c, 1.9, 0.12, 0.025, M.mWalnutDark, x, y - 0.05, u + 0.36); add(c, 1.84, 0.09, 0.66, M.white, x, y - 0.035, u);
    const pil = add(c, 0.34, 0.08, 0.5, M.white, -1.0, y + 0.055, u); pil.rotation.z = -0.1;
    for (const s of [-1, 1]) add(c, 0.03, 0.55, 0.008, M.mHide, x + s * 0.88, y + 0.2, u + 0.35).rotation.x = 0;
    for (const s of [-1, 1]) add(c, 0.025, 1.42, 0.025, M.mBrass, 0.42 + s * 0.14, 0.71, u + 0.41); for (let i = 1; i < 5; i++) add(c, 0.28, 0.02, 0.03, M.mBrass, 0.42, i * 0.29, u + 0.41); }
}

// ---------- which lines fit ----------
function holds(w, S) {
  if (!w) return true;
  if (w.chance !== undefined && Math.random() >= w.chance) return false;
  if (w.place !== undefined && !list(w.place).includes(S.place)) return false;
  if (w.act !== undefined && !list(w.act).includes(S.act)) return false;
  if (w.to !== undefined && !list(w.to).includes(S.to)) return false;
  if (w.time !== undefined && !list(w.time).some((t) => inHour(S.hour, HOURS[t]))) return false;
  if (w.hour !== undefined && !inHour(S.hour, w.hour)) return false;
  if (w.weekday !== undefined && !list(w.weekday).includes(S.weekday)) return false;
  if (w.weather !== undefined && !list(w.weather).includes(S.weather)) return false;
  if (w.tunnel !== undefined && !!w.tunnel !== S.tunnel) return false;
  if (w.day !== undefined && !inRange(S.day, w.day)) return false;
  if (w.close !== undefined && !inRange(S.close, w.close)) return false;
  if (w.stage !== undefined && !inRange(S.stage, w.stage)) return false;
  if (w.outcome !== undefined && !list(w.outcome).includes(S.outcome)) return false;
  if (w.flag !== undefined && !list(w.flag).every((f) => S.flag(f))) return false;
  if (w.not !== undefined && list(w.not).some((f) => S.flag(f))) return false;
  if (w.seen !== undefined && !list(w.seen).every((id) => S.seen[id])) return false;
  if (w.unseen !== undefined && list(w.unseen).some((id) => S.seen[id])) return false;
  if (w.later !== undefined && !list(w.later).some((id) => S.seen[id] && S.seen[id][0] < S.day)) return false;       // seen first on an earlier day
  if (w.with !== undefined && !list(w.with).some((id) => S.with.has(id))) return false;
  if (w.june !== undefined && !(S.june && (w.june.stage === undefined || inRange(S.june.stage, w.june.stage)) && (w.june.outcome === undefined || list(w.june.outcome).includes(S.june.outcome)))) return false;
  if (w.other !== undefined && !list(w.other).every((o) => { const q = S.other(o.who); return (o.stage === undefined || inRange(q.stage, o.stage)) && (o.outcome === undefined || list(o.outcome).includes(q.outcome)); })) return false;
  if (w.you !== undefined && !list(w.you).every((y) => S.you.has(y))) return false;
  return true;
}
const specific = (e) => (e.when ? Object.keys(e.when).reduce((n, k) => n + (k === 'you' ? list(e.when.you).length : 1), 0) : 0) + (e.boost || 0);

// ---------- arms that reach: two bones and a hand, bent to put the wrist on a point ----------
const _s = new THREE.Vector3(), _e = new THREE.Vector3(), _w = new THREE.Vector3(), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _e2 = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _qp = new THREE.Quaternion();
const at = (b, v) => v.setFromMatrixPosition(b.matrixWorld);
function turnBone(b, from, to) {        // turn a bone, in the world, so that `from` points along `to`
  _q.setFromUnitVectors(_a.copy(from).normalize(), _b.copy(to).normalize()); b.parent.getWorldQuaternion(_qp);
  b.quaternion.premultiply(_qp.clone().invert().multiply(_q).multiply(_qp)).normalize(); b.updateWorldMatrix(false, true);
}
const kept = new Map();                 // the arms as the clip left them (the mixer only rewrites what it moves)
function letGo(p) { const k = kept.get(p); if (k) { for (const [b, q] of k) b.quaternion.copy(q); kept.delete(p); } }
function reach(p, side, T, fingers, out) {
  const B = p.bones, up = B[side + '_UpperArm'], fo = B[side + '_Forearm'], ha = B[side + '_Hand'];
  const k = kept.get(p) || []; for (const b of [up, fo, ha]) k.push([b, b.quaternion.clone()]); kept.set(p, k);
  at(up, _s); at(fo, _e); at(ha, _w); const l1 = _s.distanceTo(_e), l2 = _e.distanceTo(_w);
  _d.copy(T).sub(_s); const D = Math.min(_d.length(), (l1 + l2) * 0.985); _d.normalize();
  const ca = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  _p.copy(out).multiplyScalar(0.55).addScaledVector(UP, -1); _p.addScaledVector(_d, -_p.dot(_d)).normalize();       // elbows down and a little out
  _e2.copy(_s).addScaledVector(_d, l1 * ca).addScaledVector(_p, l1 * sa);
  turnBone(up, _e.clone().sub(_s), _e2.clone().sub(_s)); at(fo, _e); at(ha, _w);
  turnBone(fo, _w.clone().sub(_e), _s.clone().addScaledVector(_d, D).sub(_e)); at(ha, _w);
  const f2 = B[side + '_Finger2'], f1 = B[side + '_Finger1'], f4 = B[side + '_Finger4'];
  turnBone(ha, at(f2, _e2).clone().sub(_w), fingers);                                    // the fingers forward,
  const across = at(f4, _e2).clone().sub(at(f1, _p)), want = out.clone(); for (const v of [across, want]) v.addScaledVector(fingers, -v.dot(fingers) / fingers.lengthSq());
  turnBone(ha, across, want);                                                            // the little finger outward: palms down
}

// ---------- props ----------
const propMat = { brass: new THREE.MeshStandardMaterial({ color: 0xb08a4a, metalness: 0.85, roughness: 0.35 }), glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 0.6) }), china: new THREE.MeshStandardMaterial({ color: 0xf0ece2, roughness: 0.25 }), cloth: new THREE.MeshStandardMaterial({ color: 0x5a2620, roughness: 0.8 }), page: new THREE.MeshStandardMaterial({ color: 0xe9dfc6, roughness: 0.9 }) };
function makeProp(kind) {
  const g = new THREE.Group(), m = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  if (kind === 'lamp') { m(new THREE.CylinderGeometry(0.045, 0.055, 0.03, 16), propMat.brass, 0, -0.27, 0); m(new THREE.CylinderGeometry(0.036, 0.036, 0.11, 16), propMat.glow, 0, -0.2, 0); m(new THREE.CylinderGeometry(0.02, 0.05, 0.05, 16), propMat.brass, 0, -0.12, 0); m(new THREE.TorusGeometry(0.045, 0.004, 8, 20), propMat.brass, 0, -0.055, 0); }
  if (kind === 'cup') { m(new THREE.CylinderGeometry(0.036, 0.026, 0.075, 18), propMat.china, 0, 0, 0); m(new THREE.TorusGeometry(0.02, 0.004, 8, 14), propMat.china, 0.042, 0, 0); }
  if (kind === 'ball') { const s = m(new THREE.IcosahedronGeometry(0.075, 3), new THREE.MeshStandardMaterial({ color: 0xd8d2c2, roughness: 1 }), 0, 0, 0); const P = s.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + 0.05 * Math.sin(P.getX(i) * 90 + P.getY(i) * 60); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } s.geometry.computeVertexNormals(); const b = m(new THREE.TorusGeometry(0.07, 0.009, 8, 28), propMat.cloth, 0, 0, 0); b.rotation.x = 0.5; }       // a pair of socks, rolled
  if (kind === 'book') { for (const s of [-1, 1]) { const c = m(new THREE.BoxGeometry(0.13, 0.008, 0.19), propMat.cloth, s * 0.064, 0, 0); c.rotation.z = s * 0.22; const pg = m(new THREE.BoxGeometry(0.12, 0.012, 0.18), propMat.page, s * 0.06, 0.011, 0); pg.rotation.z = s * 0.2; } }
  return g;
}

export async function makeCast(ctx) {
  // ctx: what June is given, and { june(): her handle, renderer }
  const { scene, train, room, use } = ctx;
  const grid = buildGrid(train, room), pianist = makePianist();
  const st = document.createElement('style'); st.textContent = CSS.replace(/#juneBark/g, '#castBark').replace(/#june/g, '#cast').replace('bottom: 20vh', 'bottom: 25vh'); document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'cast'; document.body.appendChild(box);
  const barkEl = document.createElement('div'); barkEl.id = 'castBark'; document.body.appendChild(barkEl);
  const june = () => ctx.june && ctx.june();

  // ---------- what has passed between you and each of them ----------
  const blank = (id) => ({ close: WHO[id].start, stage: 0, outcome: undefined, outDay: 0, flags: {}, seen: {}, met: false, gainDay: 0, gain: 0 });
  let store = { k: {}, day: 1, p: {} };
  try { store = { ...store, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch (e) { /* a first journey */ }
  for (const id of Object.keys(WHO)) store.p[id] = { ...blank(id), ...store.p[id] };
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(store)); } catch (e) { /* full, or private */ } };
  // the day is June's (hers turns over at four in the morning, theirs at midnight)
  const dayNow = () => { const j = june(), h = ctx.getHours(); if (j) store.day = j.mem.day + (h < 4 ? 1 : 0); return store.day; };
  const flagOn = (f) => !!(store.k[f] || (june() && june().mem.flags[f]) || Object.values(store.p).some((q) => q.flags[f]));

  // ---------- one conversation at a time, whoever it's with ----------
  let talk = null, talker = null, barkAt = 0, asideT = 20;
  const cast = [];
  function render() {
    if (!talk) { box.classList.remove('on'); return; }
    box.classList.add('on'); const name = WHO[talker.id].name;
    if (talk.menu) box.innerHTML = `<div class="box"><div class="who">${name}</div><div class="text">${html(talk.lastText || '')}</div><ol>${talk.menu.map((m, i) => `<li class="${i === talk.hot ? 'hot' : ''}${m.leave ? ' leave' : ''}"><b>${i + 1}</b>${html(m.ask)}</li>`).join('')}</ol></div>`;
    else { const L = talk.lines[talk.i]; box.innerHTML = `<div class="box"><div class="who${L.you ? ' you' : ''}">${L.you ? 'You' : name}</div><div class="text${L.you ? ' you' : ''}">${html(L.text)}</div><div class="more">E ▸</div></div>`; }
  }

  // ---------- the way from one place to another ----------
  // (searched a car at a time, joined at the gangways; the way straight through each car is worked out once)
  const GX = -0.475, gate = (k) => ({ x: GX, z: carFront(k) + 0.5 }), across = {};       // the gangway in front of car k
  function part(a, b) {
    const pad = 30, C = 0.08, ja = grid.cell(0, a.z)[1], jb = grid.cell(0, b.z)[1], j0 = Math.max(0, Math.min(ja, jb) - pad), j1 = Math.min(grid.Hn, Math.max(ja, jb) + pad), z0 = grid.z0 + j0 * C;
    return pathOn({ g: grid.g.subarray(j0 * grid.W, j1 * grid.W), W: grid.W, Hn: j1 - j0, x0: grid.x0, z0, cell: (x, z) => [Math.floor((x - grid.x0) / C), Math.floor((z - z0) / C)], at: (i, j) => [grid.x0 + (i + 0.5) * C, z0 + (j + 0.5) * C] }, a, b);
  }
  // (someone hemmed in by a table and chairs squeezes out to the aisle first)
  const aisle = (p) => { const k = carAt(p.z); return { x: k >= 9 && k <= 14 ? -0.4 : -1.8, z: p.z }; };
  const V2 = (p) => new THREE.Vector2(p.x, p.z);
  function leg(a, b) { let p = part(a, b); if (p) return p; const m = aisle(a), n = aisle(b); if ((p = part(m, b))) return [V2(a), ...p]; if ((p = part(a, n))) return [...p, V2(b)]; if ((p = part(m, n))) return [V2(a), ...p, V2(b)]; return null; }
  const through = (k) => across[k] || (across[k] = part(gate(k), gate(k + 1)));
  function path(a, b) {
    const ka = carAt(a.z), kb = carAt(b.z); if (ka === kb) return leg(a, b); const back = kb > ka, out = [];
    const add = (p) => { if (!p) return false; out.push(...(out.length ? p.slice(1) : p)); return true; };
    if (!add(leg(a, gate(back ? ka + 1 : ka)))) return null;
    if (back) { for (let k = ka + 1; k < kb; k++) if (!add(through(k))) return null; } else for (let k = ka - 1; k > kb; k--) { const p = through(k); if (!add(p && [...p].reverse())) return null; }
    return add(leg(gate(back ? kb : kb + 1), b)) ? out : null;
  }

  // ---------- one of them ----------
  const SEAT = { armchair: [0.07, -0.035, 'chair'], chair: [0.02, 0, 'table'], sofa: [-0.09, 0.015, 'chair'], bench: [0, -0.02, 'table'], stool: [0, 0.34, 'chair'], piano: [0.02, 0.06, 'table'], sauna: [0.08, 0.02, 'chair'] };
  const CLIP = { chair: ['sit_down_chair_01', 'sit_stand_up_chair_01'], table: ['sit_down_table_right', 'sit_stand_up_table_right'] };
  const seatsOf = (k) => train.cars.find((c) => c.k === k).seats;
  function findSeat([k, kind, x, u]) { let best = null, bd = 0.6; for (const s of seatsOf(k)) { if (s.kind !== kind) continue; const d = Math.hypot(s.near.x - x, s.near.z - U(k, u)); if (d < bd) { bd = d; best = s; } } return best; }
  const playerSeat = () => (ctx.P.mode === 'sit' ? ctx.P.seat : null);
  const lieQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
  const LYING = [...STANDING.filter(([b]) => !/Thigh|Calf|Foot|Pelvis/.test(b)), ['L_UpperArm', [0, 0, 1], 12], ['R_UpperArm', [0, 0, 1], -12], ['Head', [0, 0, 1], 5], ['Neck', [1, 0, 0], 14], ['L_Thigh', [1, 0, 0], -6], ['R_Thigh', [1, 0, 0], -4], ['L_Calf', [1, 0, 0], 9], ['R_Calf', [1, 0, 0], 6], ...FINGERS(14)];

  function makeOne(id, p, LINES) {
    const W = WHO[id], mem = store.p[id], sc = W.scale;
    p.group.scale.set(...sc); scene.add(p.group);
    const E = { greet: [], bark: [], topic: [], beat: [] }; for (const e of LINES) if (E[e.kind]) E[e.kind].push(e);
    const blanket = new THREE.Mesh(new THREE.CapsuleGeometry(0.31, 0.85, 6, 18), train.M.blanket); blanket.rotation.z = Math.PI / 2; blanket.scale.set(0.5, 1, 1.05); blanket.castShadow = blanket.receiveShadow = true; blanket.visible = false; scene.add(blanket);
    const props = {}; let prop = null;
    // a story that waits for somebody who isn't on the train yet goes on without them
    for (const e of E.beat) if (e.stage && e.when && e.when.with && list(e.when.with).every((w) => w !== 'june' && !WHO[w])) delete e.when.with;
    const ball = W.ball ? makeProp('ball') : null; if (ball) { ball.visible = false; scene.add(ball); } let ballX = 0, ballK = 0;
    const me = { id, x: 0, z: 0, y: 0, yaw: 0, mode: 'idle', pose: 'stand', row: null, seat: null, path: null, s: 0, len: 0, doors: [], wait: 0, ghost: 0, t: 0, idleNext: 5, once: 0, after: null, leg: 0, dir: 1, pause: 0, side: 0, settled: false };
    train.movers.push({ get x() { return me.x; }, get z() { return me.z; } });
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.7, 0.5), new THREE.MeshBasicMaterial({ visible: false })); scene.add(hit);
    const worn = W.wears ? hang(p, W.wears) : null;
    if (W.specs) addSpecs(p); if (p.mats.glasses) p.mats.glasses.visible = false; if (W.bald) p.mats.hair.visible = false;
    if (W.lamp) { props.lamp = hold('lamp', 'L'); }

    function hold(kind, side) { const g = makeProp(kind); g.visible = false; g.userData.side = side; scene.add(g); return g; }
    const spot = () => me.row[4];
    const standing = () => me.pose === 'stand';
    const visible = () => train.visible(carAt(me.z)) && !(castPlace(me.x, me.z) === 'yours' && !room.group.visible);
    function setPose() { p.group.position.set(me.x + me.side * Math.cos(me.yaw), me.y, me.z - me.side * Math.sin(me.yaw)); if (me.pose === 'lie') p.group.quaternion.copy(lieQ); else p.group.quaternion.setFromAxisAngle(UP, me.yaw); }
    const idles = () => { const s = spot();
      if (me.pose === 'seat') return me.seat.how === 'table' ? ['sit_table_idle_neutral_01', 'sit_table_idle_relaxed_01'] : ['sit_chair_idle_neutral_01', 'sit_chair_idle_relaxed_01', 'sit_chair_breathe_01'];
      if (s.clip && me.mode !== 'walk' && !(s.walk && s.walk[me.leg][4])) return [s.clip];
      return ['idle_neutral_01', 'idle_neutral_02', 'idle_neutral_03', 'idle_neutral_04', 'idle_neutral_05']; };
    const extras = () => { const s = spot(); if (s.piano || s.still || s.doze) return []; const face = W.sex === 'm' ? 'touch_face' : 'touch_hair';
      if (me.pose === 'seat') return me.seat.how === 'table' ? [] : ['sit_chair_idle_look_around', 'sit_chair_idle_' + face];
      return s.clip ? ['idle_look_around_01', 'idle_neutral_02', 'idle_neutral_03'] : ['idle_look_around_01', W.sex === 'm' ? pick(['idle_touch_face_01', 'idle_scratch_head_01']) : 'idle_touch_hair_01']; };
    function settle(fade = 0.5) { me.mode = 'idle'; me.once = 0; p.play(pick(idles()), { fade }); me.idleNext = 9 + Math.random() * 14; }
    // has somebody else got that seat, or are they about to?
    function taken(s) { if (cast.some((c) => c.id !== id && (c.me.seat && c.me.seat.src === s || c.me.mode !== 'idle' && c.me.T && c.me.T.src === s))) return true; const j = june(); return !!(j && Math.hypot(j.me.x - s.near.x, j.me.z - s.near.z) < 0.45); }
    // a spot, made exact: { x, z, yaw, y, how, src }
    function resolve(sp) {
      if (sp.lie) { const [k, x, y, u] = sp.lie; return { kind: 'lie', x, y: y + 0.075, z: U(k, u) }; }
      if (sp.seat) { const ps = playerSeat(); let s = findSeat(sp.seat); if (s && (ps && s === ps || taken(s))) { const o = sp.or && findSeat(sp.or); if (o && o !== ps && !taken(o)) s = o; } if (!s) { console.warn(id, 'no seat', sp.seat); return { kind: 'stand', x: sp.seat[2], z: U(sp.seat[0], sp.seat[3]), y: 0, yaw: 0 }; }
        const [back0, y0, how] = SEAT[s.kind] || SEAT.armchair, back = back0 + (W.seat ? W.seat[0] - (s.kind === 'sofa' ? 0.07 : 0) : 0), y = y0 + (W.seat ? W.seat[1] : 0) + (W.size && sp.seat[0] === 9 ? 0.07 : 0), fx = Math.sin(s.face), fz = Math.cos(s.face); return { kind: 'seat', x: s.near.x - fx * back, z: s.near.z - fz * back, y, yaw: s.face, how, src: s }; }
      const [k, x, u, yaw] = sp.walk ? sp.walk[me.leg % sp.walk.length] : sp.at; return { kind: 'stand', x, z: U(k, u), yaw, y: sp.y || 0 };
    }
    // where they must stand to begin sitting down there (the clip carries them the rest of the way)
    function startOf(T) { const c = p.clipInfo(CLIP[T.how][0]), v = c.clip.tracks.find((t) => t.name === 'Pelvis.position').values, cs = Math.cos(T.yaw), sn = Math.sin(T.yaw), px = v[0] * sc[0], pz = v[2] * sc[2];
      return { x: T.x + px * cs + pz * sn, z: T.z - px * sn + pz * cs, yaw: T.yaw - (c.turn || 0) * Math.PI / 180 }; }
    function beThere() {                 // put them where they should be at once
      const T = resolve(spot()); me.path = null; me.doors = []; me.settled = true; me.after = null; blanket.visible = false; me.seat = null; me.via = null;
      me.x = T.x; me.z = T.z; me.y = T.y || 0; me.yaw = T.yaw || 0; me.pause = 6 + Math.random() * 20;
      if (T.kind === 'lie') { me.pose = 'lie'; me.mode = 'lie'; letGo(p); p.mixer.stopAllAction(); p.current = null; p.group.quaternion.identity(); p.group.position.set(0, 0, 0); p.group.scale.set(1, 1, 1); p.group.updateMatrixWorld(true); p.pose(LYING); p.group.scale.set(...sc); blanket.scale.set(W.quilt || 0.5, W.size || 1, W.size ? 0.85 : 1.05); blanket.position.set(T.x - 0.55 * (W.size || 1) + (W.quilt ? 0.09 : 0), T.y - 0.01, T.z); setPose(); return; }
      me.pose = T.kind === 'seat' ? 'seat' : 'stand'; if (T.kind === 'seat') me.seat = T; setPose(); settle(0);
    }
    // get up (if sitting or lying) and set off for the row's spot
    function setOff() {
      me.settled = false; me.after = null; blanket.visible = false;
      if (me.pose === 'lie') { me.pose = 'stand'; me.y = 0; const crew = carAt(me.z) === 3; me.x = crew ? 0.98 : 0.1; me.z -= crew ? 0.65 : 1.2; me.yaw = Math.PI / 2; setPose(); p.play('idle_stretch_arms_01', { fade: 0 }); }
      if (me.pose === 'seat') {
        const up = CLIP[me.seat.how][1], c = p.clipInfo(up), v = c.clip.tracks.find((t) => t.name === 'Pelvis.position').values, yaw = me.seat.yaw + (c.turn || 0) * Math.PI / 180, cs = Math.cos(yaw), sn = Math.sin(yaw), px = v[0] * sc[0], pz = v[2] * sc[2];
        me.x = me.seat.x - (px * cs + pz * sn); me.z = me.seat.z - (-px * sn + pz * cs); me.yaw = yaw; me.y0 = me.y; me.pose = 'stand'; me.seat = null; setPose();
        p.play(up, { once: true, fade: 0.2 }); me.mode = 'stand'; me.t = me.t0 = c.dur - 0.15; me.after = walkOn; return;
      }
      walkOn();
    }
    // the walk there: over the map, and by way of any points the spot gives (behind the bar, say)
    function walkOn() {
      const T = resolve(spot()), G = T.kind === 'seat' ? startOf(T) : T.kind === 'lie' ? { x: carAt(T.z) === 3 ? 0.98 : 0.1, z: T.z - (carAt(T.z) === 3 ? 0.65 : 1.2), yaw: Math.PI / 2 } : T;
      me.T = T; me.goal = G; let pts = [new THREE.Vector2(me.x, me.z)];
      const inStrip = me.via && spot().line && spot().via === me.via;
      if (inStrip) pts.push(new THREE.Vector2(G.x, G.z));
      else {
        if (me.via) for (const [k, x, u] of [...me.via].reverse()) pts.push(new THREE.Vector2(x, U(k, u)));       // out the way they came in
        const via = spot().via ? spot().via.map(([k, x, u]) => ({ x, z: U(k, u) })) : [], first = via[0] || G, a = pts[pts.length - 1];
        const way = path({ x: a.x, z: a.y }, first); if (!way) { console.warn(id, 'no way from', a.x.toFixed(2), a.y.toFixed(2), 'to', first.x.toFixed(2), first.z.toFixed(2)); me.via = spot().via || null; beThere(); return; }
        pts.push(...way.slice(1)); for (const v of via.slice(1)) pts.push(new THREE.Vector2(v.x, v.z)); if (via.length) pts.push(new THREE.Vector2(G.x, G.z));
        me.via = spot().via || null;
      }
      pts = pts.filter((q, i) => i === 0 || q.distanceTo(pts[i - 1]) > 0.02); if (pts.length < 2) pts.push(pts[0].clone().add(new THREE.Vector2(0.01, 0)));
      me.path = pts; me.s = 0; me.len = 0; me.seg = []; for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); me.seg.push([me.len, l]); me.len += l; }
      me.doors = []; for (const D of [...use.doors.map((d) => ({ d, box: d.box })), { d: room.door, box: room.door.box }]) for (let i = 1; i < pts.length; i++) { const k = crossT(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, D.box); if (k >= 0) { me.doors.push({ ...D, at: me.seg[i - 1][0] + k * me.seg[i - 1][1] }); break; } }
      me.mode = 'walk'; me.pose = 'stand'; me.y = 0; me.wait = 0; me.walkClip = null;
    }
    function pointAt(s) { let i = 0; while (i < me.seg.length - 1 && s > me.seg[i][0] + me.seg[i][1]) i++; const [a, l] = me.seg[i], k = l > 0 ? Math.min(1, Math.max(0, (s - a) / l)) : 1; return [me.path[i].x + (me.path[i + 1].x - me.path[i].x) * k, me.path[i].y + (me.path[i + 1].y - me.path[i].y) * k]; }
    function arrive() {
      const T = me.T; me.path = null; me.doors = []; me.mode = 'turn'; me.turnTo = me.goal.yaw;
      if (T.kind === 'stand') { me.after = () => { me.settled = true; me.y = T.y || 0; settle(); const ps = spot().pause; me.pause = ps ? ps[0] + Math.random() * (ps[1] - ps[0]) : 1e9; }; }
      else if (T.kind === 'lie') { me.after = () => { settle(); me.waitBed = true; }; }
      else { if (playerSeat() === T.src) { me.after = () => { settle(); me.settled = true; }; return; }          // (you took it: stand about)
        me.after = () => { me.x = T.x; me.z = T.z; me.yaw = T.yaw; me.seat = T; me.pose = 'seat'; me.y0 = 0; const c = CLIP[T.how][0]; p.play(c, { once: true, fade: 0.15 }); me.mode = 'sit'; me.t = me.t0 = p.clipLen(c) - 0.3; me.after = () => { me.y = T.y; me.settled = true; settle(0.4); }; }; }
      if (!visible() && T.kind === 'lie') beThere();
    }

    // ---------- what they say ----------
    let following = 0, leaveWatch = 0, lastPlace = null, lastSeat = null, idleQuiet = 0, awayH = 0, backT = 0, sinceTalk = 99, lastG = null; const lastBark = {};
    const placeNow = () => { const w = me.row[4].walk; return w && me.mode !== 'walk' && w[me.leg % w.length][4] || (w || me.settled ? me.row[2] : 'corridor'); };
    const actNow = () => (me.row[4].walk || me.settled ? me.row[3] : 'walking');
    const youNow = () => { const y = ctx.you(), P = ctx.P; if (following > 8) y.add('following'); if (awayH >= 6 || backT > 0) y.add('away_long'); if (woke > 0) y.add('just_woke'); const s = playerSeat(); if (s && Math.hypot((s.near || s.eye).x - me.x, (s.near || s.eye).z - me.z) < 1.9) y.add('with'); const j = june(); if (j && Math.hypot(j.me.x - P.x, j.me.z - P.z) < 3) y.add('with_june'); return y; };
    const near = (a, b) => a === b || a === 'bar' && b === 'piano' || a === 'piano' && b === 'bar';
    const company = () => { const w = new Set(); for (const o of cast) if (o !== api && near(o.place(), placeNow()) && Math.hypot(o.me.x - me.x, o.me.z - me.z) < 11) w.add(o.id); const j = june(); if (j && carAt(j.me.z) === carAt(me.z) && Math.hypot(j.me.x - me.x, j.me.z - me.z) < 9) w.add('june'); return w; };
    const snapshot = (x = {}) => { const h = ctx.getHours(), day = dayNow(), j = june(), wx = ctx.getWeather();
      return { place: placeNow(), act: actNow(), to: null, hour: h, weekday: weekdayOf(day), weather: wx, tunnel: ctx.getTunnel(), day, close: Math.round(mem.close), stage: mem.stage, outcome: mem.outcome, seen: mem.seen, flag: flagOn, with: company(), you: youNow(),
        june: j ? { stage: j.mem.stage, outcome: j.mem.outcome || 'undecided' } : null, other: (w) => store.p[w] || { stage: 0 }, ...x }; };
    const today = (k) => mem.seen[k] && mem.seen[k][1] === store.day;
    const seenIt = (k) => { const q = mem.seen[k]; if (q) q[1] = store.day; else mem.seen[k] = [store.day, store.day]; };
    function best(entries, S, ok = () => true) {
      let top = -1, out = []; for (const e of entries) { if (!ok(e) || !holds(e.when, S)) continue; const k = specific(e); if (k > top) { top = k; out = [e]; } else if (k === top) out.push(e); }
      if (!out.length) return null; const fresh = out.filter((e) => e.id !== lastG && !today(e.id)), other = out.filter((e) => e.id !== lastG); const e = pick(fresh.length ? fresh : other.length ? other : out); lastG = e.id; return e;
    }
    // a line that has nothing new left today gives way to a plainer one
    const bestFresh = (entries, S, ok = () => true) => best(entries, S, (e) => ok(e) && !today(e.id)) || best(entries, S, ok);
    function effects(o, again) {
      if (o.close) { let c = o.close; if (c > 0) { if (mem.gainDay !== store.day) { mem.gainDay = store.day; mem.gain = 0; } if (again) c = 0; if (o.kind !== 'beat' && !o.outcome) c = Math.max(0, Math.min(c, 10 - mem.gain)); mem.gain += c; } mem.close = Math.max(0, Math.min(100, mem.close + c)); }      // (you can't talk your way into someone's heart in an afternoon)
      if (o.set) for (const [k, v] of Object.entries(o.set)) (k.startsWith('k_') ? store.k : mem.flags)[k] = v;
      if (o.stage > mem.stage) { mem.stage = o.stage; mem.stageDay = store.day; } if (o.outcome) { mem.outcome = o.outcome; mem.outDay = store.day; } save();
    }
    function gesture(tag, speaking) {
      const T = TAG[tag] || {}, F = T.face || {}, own = (c) => c && (W.sex === 'm' ? c.replace('idle_touch_hair', pick(['idle_touch_face'])) : c);
      p.face.smile = F.smile ?? Math.min(0.45, Math.max(0, (mem.close - 35) / 90)); p.face.frown = F.frown || 0; p.face.raise = F.raise || 0;
      const up = standing() && me.mode === 'idle' && !spot().still, clip = own(up ? T.stand : me.pose === 'seat' && me.seat.how !== 'table' && !spot().doze ? T.sit : null);
      if (T.once && clip && p.clipInfo(clip)) { p.play(clip, { fade: 0.3, restart: true }); me.once = T.once; return; }
      if (up && speaking) p.play(T.talk || (mem.close >= 50 ? 'gestic_talk_relaxed_01' : pick(['gestic_talk_neutral_01', 'gestic_talk_neutral_02'])), { fade: 0.4 });
    }
    function sayLines(lines, then) { talk.menu = null; talk.lines = lines.map((s) => (typeof s === 'string' ? { ...parseLine(s), you: false } : s)); talk.i = 0; talk.onDone = then; showLine(); }
    function showLine() { const L = talk.lines[talk.i]; if (!L.you) { talk.lastText = L.text; gesture(L.tag, true); p.face.talking = true; talk.speakT = Math.min(5, 0.6 + L.text.length * 0.045); p.lookAt.weight = L.tag === 'look' ? 0.15 : 1; } else { p.face.talking = false; p.lookAt.weight = 1; } render(); }
    function next() { if (!talk || talk.menu) return; talk.i++; if (talk.i < talk.lines.length) { showLine(); return; } p.face.talking = false; const f = talk.onDone; talk.onDone = null; if (f) f(); }
    const listen = () => { if (standing() && me.mode === 'idle' && !me.once && !spot().still) p.play('gestic_listen_neutral_01', { fade: 0.6 }); };
    function menu(offers = []) {
      const S = snapshot(), c = [];
      for (const e of E.topic) { if (!holds(e.when, S)) continue; const q = mem.seen[e.id]; if (q && (e.once || today(e.id) || (!e.alt && Math.random() < 0.6))) continue; c.push([(e.prio ?? 3) * 10 + specific(e) * 3 + (q ? 0 : 15) + Math.random() * 14 + (offers.includes(e.id) ? 1000 : 0), e]); }
      c.sort((a, b) => b[0] - a[0]);
      talk.menu = [...c.slice(0, 4).map(([, e]) => ({ ask: e.ask, node: e, topic: true })), { ask: pick(['(Leave them to it.)', '(Leave it there.)', 'I\'ll let you get on.']), leave: true }]; talk.hot = 0; listen(); render();
    }
    function run(node, isTopic) {
      const again = !!(node.id && mem.seen[node.id]); effects(node, again); let reply = node.reply; if (isTopic && node.alt && again) reply = pick([node.reply, ...node.alt]); if (node.id) seenIt(node.id); save();
      sayLines(reply && reply.length ? list(reply) : ['Mm.'], () => { const S = snapshot(), cs = (node.choices || []).filter((q) => holds(q.when, S)); if (cs.length) { talk.menu = cs.map((q) => ({ ask: q.ask, node: q })); talk.again = again; talk.hot = 0; listen(); render(); } else menu(list(node.offer)); });
    }
    function choose(i) { const m = talk && talk.menu && talk.menu[i]; if (!m) return; if (m.leave) { end(true); return; } talk.menu = null; sayLines([{ text: m.ask, you: true, tag: null }], () => run(m.node, !!m.topic)); }
    function start() {
      if (talk || june() && june().busy()) return; talker = api; talk = { lines: [], i: 0, menu: null, hot: 0 }; ctx.onTalk && ctx.onTalk(true); barkEl.classList.remove('on');
      p.lookAt.target = ctx.cam.position; p.lookAt.weight = 1; if (me.mode === 'walk') { me.paused = true; p.play('idle_neutral_02', { fade: 0.4 }); }
      const S = snapshot(); sinceTalk = 0; awayH = 0; backT = 0;
      if (me.pose === 'lie') { const b = bestFresh(E.bark, S, (e) => e.trigger === 'wake'); if (b) seenIt(b.id); sayLines(b ? list(b.say) : ['Mm. Tomorrow.'], () => end(false)); return; }
      if (standing() && !spot().still) me.faceYou = Math.atan2(ctx.cam.position.x - me.x, ctx.cam.position.z - me.z);
      if (!mem.met) { mem.met = true; save(); }
      if (spot().doze && me.settled && me.asleep) { me.asleep = false; me.dozeT = 60; const b = bestFresh(E.bark, S, (e) => e.trigger === 'wake'); if (b) { seenIt(b.id); sayLines(list(b.say), () => menu()); return; } }
      const beat = best(E.beat, S, (e) => !mem.seen[e.id] && !(e.stage > mem.stage && mem.stageDay === store.day));       // (one step of a story a day)
      if (beat) { run(beat, false); return; }
      const g = bestFresh(E.greet, S); if (g) { seenIt(g.id); effects(g); sayLines(list(g.say), () => menu()); } else sayLines(['Yes?'], () => menu());
    }
    function end(chose) {
      if (!talk || talker !== api) return; talk = null; talker = null; render(); p.face.talking = false; p.face.raise = p.face.frown = 0; p.lookAt.weight = 0.6; setTimeout(() => { if (talker !== api) p.lookAt.target = null; }, 2500); ctx.onTalk && ctx.onTalk(false);
      if (me.paused) { me.paused = false; me.walkClip = null; } else if (me.mode === 'idle' && !me.once) settle(0.6); if (standing() && me.settled && !spot().still) me.faceBack = me.T ? me.T.yaw : undefined; me.pause = Math.max(me.pause, 6); leaveWatch = chose ? 0.01 + 6 : 6; sinceTalk = 0; save();
    }
    function bark(trigger, x = {}, chance = 1) {
      if (talk || june() && june().busy() || me.pose === 'lie' && trigger !== 'wake') return false; const now = performance.now() / 1000;
      if (now - (lastBark[trigger] || -999) < (trigger === 'idle' ? 70 : trigger === 'near' ? 60 : trigger === 'aside' ? 40 : 25) || now - barkAt < 9 || Math.random() > chance) return false;
      const S = snapshot(x), b = bestFresh(E.bark, S, (e) => e.trigger === trigger); if (!b) return false; lastBark[trigger] = barkAt = now; seenIt(b.id);
      const lines = list(b.say).map(parseLine), to = trigger === 'aside' ? list(b.when && b.when.with).find((w) => S.with.has(w)) : null;
      barkEl.innerHTML = `<small>${W.name.toUpperCase()}${to ? ', TO ' + (to === 'june' ? 'JUNE' : WHO[to].name.toUpperCase()) : ''}</small>${html(lines.map((l) => l.text).join(' '))}`; barkEl.classList.add('on');
      clearTimeout(bark.h); clearTimeout(cast.h); cast.h = setTimeout(() => barkEl.classList.remove('on'), 2800 + lines.reduce((t, l) => t + l.text.length, 0) * 48);
      gesture(lines[0].tag, false); p.face.talking = true; setTimeout(() => { if (talker !== api) p.face.talking = false; }, Math.min(5000, 700 + lines.reduce((t, l) => t + l.text.length, 0) * 45));
      const o = to && to !== 'june' && cast.find((q) => q.id === to); p.lookAt.target = o ? new THREE.Vector3(o.me.x, o.me.pose === 'seat' ? 1.15 : WHO[o.id].size ? 1.2 : 1.55, o.me.z) : ctx.cam.position; p.lookAt.weight = 0.9; setTimeout(() => { if (talker !== api) p.lookAt.target = null; }, 3800); return true;
    }

    // ---------- each frame ----------
    const T3 = new THREE.Vector3(), fwd = new THREE.Vector3(), out = new THREE.Vector3(), wr = { L: new THREE.Vector3(), R: new THREE.Vector3() }; let wristsOn = 0;
    function update(dt, dh) {
      const P = ctx.P, h = ctx.getHours(), day = dayNow(), wx = ctx.getWeather(), seen = visible(), d = Math.hypot(P.x - me.x, P.z - me.z), same = carAt(P.z) === carAt(me.z), mine = talker === api;
      awayH += Math.max(0, dh); if (d < 6 && same) { if (awayH >= 6) backT = 180; awayH = 0; } backT = Math.max(0, backT - dt); me.ghost = Math.max(0, me.ghost - dt);
      // the next thing in their day (they set off a little early, so as to be there on time)
      const want = rowAt(id, h, day, wx), goes = want !== me.row && !mine && !(me.mode === 'sit' || me.mode === 'stand') ;
      if (goes) {
        const first = !me.row, big = Math.abs(dh) > 0.25, was = me.row; me.row = want; me.leg = want[4].walk ? nearestLeg(want[4].walk) : 0; me.waitBed = false; showProp(null);
        const T = resolve(want[4]), there = train.visible(carAt(T.z));
        if (first || big || !seen && !there) { me.via = want[4].via || null; beThere(); }
        else { if (seen && d < 4 && same && was) { me.row = was; bark('invite', { to: want[2] }, 0.8); me.row = want; } following = 0;
          if (!seen && there && d > 30) { me.pose = 'stand'; me.seat = null; me.via = null; me.y = 0; const k = carAt(T.z), kp = carAt(P.z), from = k <= kp ? kp - 2 : kp + 2; if (from >= 2 && from <= 18) { me.x = from >= 9 && from <= 14 ? -0.4 : -1.8; me.z = U(from, 11); } }       // coming from the next car but one, not out of thin air
          setOff(); }
      }
      if (me.waitBed && me.mode === 'idle' && (!seen || d > 5 || ctx.busy())) { me.waitBed = false; beThere(); }
      if (me.mode === 'walk' && me.path && !me.paused) {
        let v = W.sex === 'm' ? 1.12 : 1.16; if (spot().walk && !spot().line) v *= 0.86; if (spot().line) v = 0.8; v *= W.pace || 1; if (!seen) v *= Math.max(9, dh / dt * 180);
        if (seen) for (const D of me.doors) {
          if (!D.done && me.s > D.at - 0.9 && me.s < D.at + 0.5) { if (!D.d.open) { D.d.open = true; D.mine = true; if (d < 8 && ctx.sfx) ctx.sfx('door'); } D.done = true; }
          if (D.done && !D.shut && me.s < D.at + 0.3 && D.d.k < 0.8) v = 0;
          if (D.done && !D.shut && me.s > D.at + 1.1) { D.shut = true; if (D.mine) D.d.open = false; }
        }
        const ax = Math.sin(me.yaw), az = Math.cos(me.yaw), ahead = (P.x - me.x) * ax + (P.z - me.z) * az;
        if (d < 0.8 && ahead > 0.1 && seen && me.ghost <= 0) { v = 0; me.wait += dt; if (me.wait > 1.2 && me.wait - dt <= 1.2) bark('near', {}, 1); if (me.wait > 4) { me.ghost = 3; me.wait = 0; } } else me.wait = 0;       // you, in the way: they wait, then squeeze by
        me.s = Math.min(me.len, me.s + v * dt); const [x, z] = pointAt(me.s), [lx, lz] = pointAt(Math.min(me.len, me.s + 0.45)); me.x = x; me.z = z;
        if (Math.hypot(lx - x, lz - z) > 0.05) me.yaw += wrap(Math.atan2(lx - x, lz - z) - me.yaw) * Math.min(1, dt * 6);
        // passing somebody: a half-step to the right each
        let pass = 0; for (const o of [...cast.map((q) => q.me), june() && june().me]) if (o && o !== me && Math.hypot(o.x - me.x, o.z - me.z) < 1.3) pass = -0.17; me.side += (pass - me.side) * Math.min(1, dt * 3);
        const clip = v > 0 ? (v < 0.95 ? 'walk_slow_01' : 'walk_neutral_01') : 'idle_neutral_02'; if (me.walkClip !== clip) { p.play(clip, { fade: 0.3, speed: v > 0 && W.size ? (W.pace || 1) / W.size : v > 0 ? W.pace || 1 : 1 }); me.walkClip = clip; }
        if (me.s >= me.len - 0.01) { me.walkClip = null; arrive(); }
        if (d < 5 && ahead < -0.3 && same) { following += dt; if (following > 8 && following - dt <= 8) { bark('follow', {}, 0.9); effects({ close: 1 }); } } else following = Math.max(0, following - dt * 0.5);
      } else if (me.mode === 'turn') {
        me.side += (0 - me.side) * Math.min(1, dt * 3); const a = wrap(me.turnTo - me.yaw); me.yaw += Math.sign(a) * Math.min(Math.abs(a), dt * 2.6);
        if (Math.abs(a) > 0.05) { if (p.currentName !== 'walk_slow_01') p.play('walk_slow_01', { fade: 0.25, speed: 0.75 }); } else { me.yaw = me.turnTo; const f = me.after; me.after = null; me.mode = 'idle'; if (f) f(); else settle(); if (me.settled && d < 6 && same && !spot().walk) bark('arrive', {}, 0.7); }
      } else if (me.mode === 'sit' || me.mode === 'stand') {
        me.side = 0; me.t -= dt; const k = 1 - Math.max(0, me.t) / me.t0, e = k * k * (3 - 2 * k); me.y = me.mode === 'sit' ? me.T.y * e : me.y0 * (1 - e);
        if (me.t <= 0) { const f = me.after; me.after = null; const sat = me.mode === 'sit'; me.mode = 'idle'; if (f) f(); else settle(); if (sat && d < 6 && same) bark('arrive', {}, 0.8); }
      } else if (me.mode === 'idle' && !mine) {
        me.side += (0 - me.side) * Math.min(1, dt * 3);
        if (me.once > 0) { me.once -= dt; if (me.once <= 0) settle(0.5); }
        else if ((me.idleNext -= dt) <= 0) { const ex = extras(); if (ex.length && Math.random() < 0.4) { const c = pick(ex); p.play(c, { fade: 0.5, restart: true }); me.once = Math.max(2, p.clipLen(c) - 0.5); } else settle(0.8); me.idleNext = 10 + Math.random() * 14; }
        // on a round: on to the next place
        if (spot().walk && me.settled && (me.pause -= dt * (seen ? 1 : 2)) <= 0 && !(d < 1.6 && sinceTalk < 12)) { me.leg = (me.leg + 1) % spot().walk.length; const s = me.settled; me.faceBack = undefined; walkOn(); me.settled = s; }
      }
      if (mine && me.once > 0) { me.once -= dt; if (me.once <= 0 && standing()) listen(); }
      if (mine && me.faceYou !== undefined && standing()) { const a = wrap(me.faceYou - me.yaw); me.yaw += Math.sign(a) * Math.min(Math.abs(a), dt * 2.4); if (Math.abs(a) < 0.03) me.faceYou = undefined; }
      if (!mine && me.faceBack !== undefined && me.mode === 'idle' && standing() && d > 1.8) { const a = wrap(me.faceBack - me.yaw); me.yaw += Math.sign(a) * Math.min(Math.abs(a), dt * 1.6); if (Math.abs(a) < 0.03) me.faceBack = undefined; }
      if (mine) { talk.speakT -= dt; if (talk.speakT <= 0) p.face.talking = false; p.lookAt.target = ctx.cam.position; if (d > 3.4) end(false); }
      if (me.mode !== 'lie') setPose();
      // asleep, or dropping off by the fire
      if (spot().doze && me.settled) { me.dozeT = (me.dozeT ?? 8) - (mine ? 0 : dt); me.asleep = me.dozeT <= 0; } else me.asleep = me.mode === 'lie'; p.face.sleep = me.asleep ? 1 : 0; if (me.asleep && !mine) p.lookAt.target = null;
      // unprompted
      if (seen && !mine && !me.asleep) {
        const pl = castPlace(P.x, P.z), my = castPlace(me.x, me.z); if (pl !== lastPlace) { if (near(pl, my) && d < 9 && lastPlace) bark('enter', {}, 0.55); lastPlace = pl; }
        if (d < 3 && me.mode === 'idle' && !talk) idleQuiet += dt; else idleQuiet = 0; if (idleQuiet > 60) { idleQuiet = 0; bark('idle', {}, 0.7); }
        if (d < 2.6 && sinceTalk > 40 && me.mode === 'idle') bark('near', {}, dt * 0.15);
        if (leaveWatch > 0) { leaveWatch -= dt; if (d > 3) { leaveWatch = 0; bark('leave', {}, 0.6); } }
        const ps = playerSeat(); if (ps && ps !== lastSeat && youNow().has('with')) bark('sit', {}, 0.9); lastSeat = ps;
        if (!p.lookAt.target && d < 3.5 && me.mode === 'idle' && Math.abs(wrap(Math.atan2(P.x - me.x, P.z - me.z) - me.yaw)) < 1.3 && Math.random() < dt * 0.25) { p.lookAt.target = ctx.cam.position; p.lookAt.weight = 0.8; setTimeout(() => { if (talker !== api) p.lookAt.target = null; }, 1800 + Math.random() * 2500); }
      }
      sinceTalk += dt;
      // a promise kept: the Wednesday after he said he'd sit in, he does, whether or not you were there
      if (id === 'desmond' && mem.outcome === 'played' && !mem.flags.desmond_played_done && (weekdayOf(day) === 'wed' && h >= 22 || day > mem.outDay + 7)) { mem.flags.desmond_played_done = true; save(); }
      const lying = me.pose === 'lie'; hit.position.set(lying ? me.x - 0.75 : me.x, lying ? me.y + 0.12 : me.pose === 'seat' ? me.y + 0.7 : 0.9, me.z); hit.scale.set(lying ? 3 : 1, lying ? 0.3 : (me.pose === 'seat' ? 0.8 : 1) * (W.size && !spot().still ? 0.85 : 1), lying ? 1.2 : 1); if (W.size && !lying) hit.position.y *= 0.86; hit.updateMatrixWorld();
      if (ball) { ball.visible = seen && !!spot().ball; if (ball.visible) { const go = me.mode === 'walk'; ballK += dt * (go ? 1 : 0); const f = go ? 0.42 + 0.22 * Math.abs(Math.sin(ballK * 2.6)) : 0.3; ballX += (f - ballX) * Math.min(1, dt * 8); ball.position.set(me.x + Math.sin(me.yaw) * ballX, 0.075, me.z + Math.cos(me.yaw) * ballX); ball.rotation.set(go ? ballK * 9 : ball.rotation.x, me.yaw, 0, 'YXZ'); } }
      p.group.visible = seen; blanket.visible = seen && lying; if (worn) worn.visible = !lying; const at0 = me.settled && me.mode === 'idle' || me.mode === 'walk' && W.lamp;
      showProp(!seen || !at0 ? null : W.lamp && spot().walk && me.row[3] === 'rounds' ? 'lamp' : me.mode === 'idle' ? spot().prop || null : null);
      if (seen) { letGo(p); p.update(dt); after(dt); }
      // the piano is heard from further off than he's seen
      if (id === 'felix') { const s = ctx.snd && ctx.snd(); if (spot().piano && me.settled && me.pose === 'seat') { if (d < 60) pianist.update(dt, spot().tune, s, { dist: d, sameCar: same, talking: mine, slow: wx === 'rain' || wx === 'drizzle' }); } else { pianist.quiet(s); pianist.stop(); } }
    }
    function nearestLeg(w) { let b = 0, bd = 1e9; w.forEach(([k, x, u], i) => { const q = Math.abs(U(k, u) - me.z); if (q < bd) { bd = q; b = i; } }); return me.settled || me.mode === 'walk' || me.x ? b : Math.floor(Math.random() * w.length); }
    function showProp(kind) { if (kind && !props[kind]) props[kind] = hold(kind, 'R'); prop = kind; for (const [k, g] of Object.entries(props)) g.visible = k === kind; }
    // after the clip: hands on the keys, or on what they're holding
    function after(dt) {
      const B = p.bones;
      if (spot().piano && me.pose === 'seat' && me.settled) {
        wristsOn = Math.min(1, wristsOn + dt * 1.5); fwd.set(Math.sin(me.yaw), 0, Math.cos(me.yaw)); const kz = U(10, 15.46), key = (n) => -1.25 + (n - 64) / 88 * 1.36;
        p.group.updateMatrixWorld(true);
        for (const s of ['L', 'R']) { const H = pianist.hands[s], w = wr[s], sx = s === 'L' ? -1 : 1; let kx = key(H.n) ; if (s === 'L') kx = Math.min(kx, key(pianist.hands.R.n) - 0.16); T3.set(kx, 0.885 - H.down * 0.018, kz + 0.155);
          if (!w.x) w.copy(T3); w.lerp(T3, Math.min(1, dt * 9)); w.y = T3.y; out.set(sx, 0, 0); reach(p, s, w, _d.set(0, -0.22, -1).clone().normalize(), out); }
      } else { wristsOn = 0; wr.L.x = wr.R.x = 0; }
      if (prop) { const g = props[prop], s = g.userData.side; p.group.updateMatrixWorld(true);
        if (prop === 'book') { at(B.L_Hand, _s); at(B.R_Hand, _e); fwd.set(Math.sin(me.yaw), 0, Math.cos(me.yaw)); out.set(fwd.z, 0, -fwd.x);       // read in the lap
          const cx = me.x + fwd.x * 0.36, cz = me.z + fwd.z * 0.36, cy = me.y + 0.8; for (const q of ['L', 'R']) { const k = q === 'L' ? 1 : -1; T3.set(cx + out.x * k * 0.15 - fwd.x * 0.06, cy - 0.03, cz + out.z * k * 0.15 - fwd.z * 0.06); reach(p, q, T3, fwd.clone().addScaledVector(out, -k * 0.55).normalize(), out.clone().multiplyScalar(k)); }
          g.position.set(cx, cy, cz); g.rotation.set(-0.6, me.yaw, 0, 'YXZ'); }
        else { const ha = B[s + '_Hand'], f = B[s + '_Finger2']; at(ha, _s); at(f, _e); g.position.copy(_s).lerp(_e, prop === 'lamp' ? 1.0 : 0.95); g.rotation.set(0, me.yaw, prop === 'lamp' ? Math.sin(performance.now() / 420) * 0.07 : 0); if (prop === 'cup') { g.position.y += 0.02; g.position.addScaledVector(_d.set(Math.sin(me.yaw), 0, Math.cos(me.yaw)), 0.03); } } }
    }
    const api = { id, person: p, me, mem, update, start, end, next, choose, bark, place: () => (me.row ? placeNow() : null), snapshot, best, E, beThere, setOff, get following() { return following; },
      solids: () => (p.group.visible && me.pose !== 'lie' && me.ghost <= 0 ? [[me.x - 0.16, me.z - 0.16, me.x + 0.16, me.z + 0.16]] : []),
      act: { obj: hit, reach: 2.1, label: () => (talk || !p.group.visible ? null : (me.asleep ? 'wake ' : 'talk to ') + (mem.met ? W.name : W.role)), use: () => start() } };
    return api;
  }
  // something on a cord round the neck, lying on the chest: Nico's notebook, Munro's stopwatch, Enid's pencil
  function hang(p, kind) {
    p.group.updateMatrixWorld(true); const B = p.bones, neck = at(B.Neck, new THREE.Vector3()), top = neck.y, k = top / 1.5, ray = new THREE.Raycaster(), g = new THREE.Group();
    const cx = p.group.position.x, cz = p.group.position.z, drop = (kind === 'pencil' ? 0.2 : 0.25) * k;
    const on = (x, y) => { ray.set(new THREE.Vector3(cx + x, y, cz + 1.5), new THREE.Vector3(0, 0, -1)); const h = ray.intersectObject(p.mesh, false)[0]; return new THREE.Vector3(cx + x, y, (h ? h.point.z : neck.z + 0.1) + (kind === 'pencil' ? 0.016 : 0.007)); };
    const cord = new THREE.MeshStandardMaterial({ color: kind === 'pencil' ? 0x15151a : kind === 'notebook' ? 0xb8a88a : 0x7a1a1a, roughness: 0.9 }), end = on(0, top - drop - 0.02 * k);
    for (const s of [-1, 1]) { const pts = [1, 0.75, 0.5, 0.25, 0].map((t) => on(s * 0.062 * k * Math.pow(t, 0.8), top - 0.03 * k - (drop - 0.03 * k) * (1 - t))); for (let i = pts.length - 2; i >= 0; i--) pts[i].z = Math.max(pts[i].z, pts[i + 1].z - 0.004); g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0016, 5), cord)); }
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(end.x + x, end.y + y, end.z + z); m.castShadow = true; g.add(m); return m; };
    if (kind === 'notebook') { add(new THREE.BoxGeometry(0.075, 0.105, 0.012), new THREE.MeshStandardMaterial({ color: 0x2c4a3a, roughness: 0.7 }), 0, -0.05, 0.008); add(new THREE.BoxGeometry(0.069, 0.099, 0.009), propMat.page, 0.004, -0.05, 0.007); add(new THREE.CylinderGeometry(0.003, 0.003, 0.09, 6), new THREE.MeshStandardMaterial({ color: 0xd8a020, roughness: 0.6 }), 0.041, -0.05, 0.01); }
    if (kind === 'stopwatch') { const steel = new THREE.MeshStandardMaterial({ color: 0xc8c8c4, metalness: 0.9, roughness: 0.25 }); add(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 28), steel, 0, -0.03, 0.01).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.0215, 0.0215, 0.0125, 28), propMat.china, 0, -0.03, 0.0105).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 10), steel, 0, 0, 0.01); add(new THREE.BoxGeometry(0.0015, 0.016, 0.001), propMat.cloth, 0, -0.023, 0.0175); }
    if (kind === 'pencil') { const s = new THREE.MeshStandardMaterial({ color: 0xc0a060, metalness: 0.9, roughness: 0.3 }); add(new THREE.CylinderGeometry(0.0035, 0.0035, 0.085, 10), s, 0, -0.045, 0.004); add(new THREE.ConeGeometry(0.0035, 0.014, 10), s, 0, -0.094, 0.004).rotation.x = Math.PI; }
    g.updateMatrixWorld(true); scene.add(g); B.Spine2.attach(g); return g;
  }
  // round wire glasses, hung on the head bone in front of the eyes
  function addSpecs(p) {
    p.group.updateMatrixWorld(true); const B = p.bones, H = B.Head, L = at(B.LEye, new THREE.Vector3()), R = at(B.REye, new THREE.Vector3()), g = new THREE.Group(), wire = new THREE.MeshStandardMaterial({ color: 0x9a7a44, metalness: 0.9, roughness: 0.3 });
    const add = (geo, x, y, z) => { const m = new THREE.Mesh(geo, wire); m.position.set(x, y, z); g.add(m); return m; }, mid = L.clone().add(R).multiplyScalar(0.5), hw = Math.abs(L.x - R.x) / 2;
    for (const s of [-1, 1]) { add(new THREE.TorusGeometry(0.0225, 0.0011, 6, 32), s * (hw + 0.001), -0.003, 0.024); const a = add(new THREE.CylinderGeometry(0.0011, 0.0011, 0.105, 6), s * (hw + 0.031), 0.004, -0.028); a.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.001, 0.001, 0.012, 6), s * (hw + 0.028), 0.003, 0.024).rotation.z = Math.PI / 2; }
    const br = add(new THREE.TorusGeometry(0.0095, 0.0011, 6, 16, Math.PI), 0, 0, 0.025); br.scale.y = 0.6;
    g.position.copy(mid); g.updateMatrixWorld(true); scene.add(g); H.attach(g);
  }

  // ---------- the clue on the board: Enid's, one a day from nine, and the next only when you have solved the last ----------
  const CLUES = [['Teach a line of carriages.', 5], ['Instrument in Utopian orchestra.', 5], ['Silent, disturbed: pay attention.', 6], ['Sleep for each smoked fish.', 6], ['Bridge, turned round: short sleeps.', 4], ['Cow swallows king: a black bird.', 4], ['Visitor guessed aloud.', 5], ['Starts to count all berths in night compartment.', 5]];
  let clueOn = -2, clueT = 0, clue = null;
  function clueCard(dt) {
    if ((clueT -= dt) > 0 || !train.clueCard || !store.p.enid) return; clueT = 3; const q = store.p.enid.flags, h = ctx.getHours(), d = dayNow() - (h < 9 ? 1 : 0); let n = 0; while (n < CLUES.length && q['enid_solved_' + (n + 1)]) n++;
    n = Math.min(n, d - 1, CLUES.length - 1); if (d < 1) n = -1; if (n === clueOn) return; clueOn = n; const C = train.clueCard;
    if (!clue) { const c = document.createElement('canvas'); c.width = 640; c.height = 220; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; clue = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); clue.position.set(C.x, C.y, C.z); clue.rotation.set(0, Math.PI, 0.012); C.g.add(clue); clue.userData.c = c; }
    clue.visible = n >= 0; if (n < 0) return; const c = clue.userData.c, g = c.getContext('2d'), [text, len] = CLUES[n]; g.fillStyle = '#f3ecd6'; g.fillRect(0, 0, 640, 220); g.textAlign = 'center'; g.fillStyle = '#7a5a2a'; g.font = '22px Georgia'; g.fillText('T O D A Y \u2019 S   C L U E', 320, 44); g.fillStyle = '#1a1612'; let s = 38; do { g.font = `${s}px Georgia`; s -= 2; } while (g.measureText(`${text} (${len})`).width > 590); g.fillText(`${text} (${len})`, 320, 118); g.font = 'italic 27px Georgia'; g.fillText('Corvid', 320, 180); g.fillStyle = '#a02818'; g.beginPath(); g.arc(320, 14, 8, 0, 7); g.fill(); clue.material.map.needsUpdate = true;
  }

  // ---------- everyone comes aboard ----------
  let woke = 0, prevH = ctx.getHours(), ready = null;
  async function board(onEach) {
    for (let k = 3; k < 18; k++) { through(k); await new Promise((r) => setTimeout(r, 40)); }
    for (const id of Object.keys(WHO)) {
      try {
        const [p, L] = await Promise.all([loadPerson(id, { smooth: 2 }).then((q) => q.animate(WHO[id].sex, WHO[id].size)), fetch(BASE + id + '-lines.json').then((r) => r.json())]);
        if (ctx.renderer) for (const m of Object.values(p.mats)) for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) { ctx.renderer.initTexture(t); await new Promise((r) => setTimeout(r, 30)); }       // (one at a time, so the train doesn't stutter)
        const one = makeOne(id, p, L); cast.push(one); onEach && onEach(one);
      } catch (e) { console.warn(id, 'missed the train:', e); }
    }
  }
  function update(dt) {
    const h = ctx.getHours(); let dh = h - prevH; if (dh < -12) dh += 24; prevH = h; if (dh > 1) woke = 600; woke = Math.max(0, woke - dt);
    for (const c of cast) c.update(dt, dh); clueCard(dt);
    // two of them in one room, and you near enough to overhear
    if ((asideT -= dt) <= 0) { asideT = 14 + Math.random() * 16; const P = ctx.P, q = cast.filter((c) => c.person.group.visible && Math.hypot(c.me.x - P.x, c.me.z - P.z) < 7 && c.snapshot().with.size); if (q.length && !talk) pick(q).bark('aside', {}, 0.8); }
  }
  function key(e) {
    if (!talk) return false; const c = e.code;
    if (talk.menu) { const n = talk.menu.length, num = /^(?:Digit|Numpad)([1-9])$/.exec(c);
      if (num) { if (+num[1] <= n) talker.choose(+num[1] - 1); } else if (c === 'KeyW' || c === 'ArrowUp') { talk.hot = (talk.hot + n - 1) % n; render(); } else if (c === 'KeyS' || c === 'ArrowDown') { talk.hot = (talk.hot + 1) % n; render(); }
      else if (c === 'KeyE' || c === 'Enter' || c === 'Space') talker.choose(talk.hot); else if (c === 'Escape' || c === 'KeyQ' || c === 'Backspace') talker.end(true); return true; }
    if (c === 'KeyE' || c === 'Enter' || c === 'Space' || c === 'KeyF') talker.next(); else if (c === 'Escape' || c === 'KeyQ' || c === 'Backspace') talker.end(false); return true;
  }
  return { cast, board, update, key, pianist, click() { if (!talk) return false; if (talk.menu) talker.choose(talk.hot); else talker.next(); return true; }, busy: () => !!talk, talk: () => talk, store: () => store,
    solids: () => cast.flatMap((c) => c.solids()), acts: () => cast.map((c) => c.act),
    // is somebody in that seat (or about to be)?
    inSeat: (s) => { const c = cast.find((q) => q.me.seat && q.me.seat.src === s); return c ? WHO[c.id].name : null; },
    of: (id) => cast.find((c) => c.id === id), reset() { localStorage.removeItem(SAVE); for (const id of Object.keys(WHO)) Object.assign(store.p[id], blank(id)); store.k = {}; } };
}
