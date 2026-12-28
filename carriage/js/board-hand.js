// Carriage: the tables you play at. Sit down at one and what's on it comes alive: you lean over it, the mouse is your hand, and you pick things
// up, move them, put them down or throw them. Stand up and it's furniture again: nothing is worked out for a table nobody (you) is sitting at,
// and everything lies where you left it. The weights and knocks are board-solid.js; each game has its own file, a function given these tools:
//   root, world(o)       the table's middle, y = 0 its top; a world of solid things on it (board-solid.js), if it wants one
//   stock(shape, stuff, n)   many of one thing, drawn together; show(body, stock, colour) ties a solid thing to one of them
//   glide(b, to, then)   move one by itself, as the other player does; tell(text)  the line at the foot of the screen
//   keep(what), kept()   what's saved; rival(seat)  who's sitting across from you, if anybody
// and it gives back { sit(seat), step(dt), grab(b), clear(b, x, z), put(b), key(e), help(), save(), lost(b), view(seat, near) … } (what it hasn't got is skipped)
import * as THREE from '../vendor/three.module.js';
import { world as solids, carry, drop, yawTurn } from './board-solid.js';
import { carFront } from './train-measure.js';
import { settings } from './settings.js';
import { clamp, damp, soft } from './util.js';
import { makeChess } from './board-chess.js';
import { makeGammon } from './board-gammon.js';
import { makePoker } from './board-poker.js';
import { makeShuffle } from './board-shuffle.js';
import { makeJigsaw } from './board-jigsaw.js';

const K = 12, KEPT = 'carriage_boards';
const css = `
#boardHand{position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:2px solid rgba(255,240,205,.95);box-shadow:0 0 0 1px rgba(20,10,0,.55),inset 0 0 0 1px rgba(20,10,0,.35);z-index:12;pointer-events:none;opacity:0;transition:opacity .2s,width .12s,height .12s,margin .12s}
#boardHand.on{opacity:1}#boardHand.over{background:rgba(255,226,150,.35)}#boardHand.held{width:10px;height:10px;margin:-5px 0 0 -5px;background:rgba(255,226,150,.9)}
#boardSay{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);max-width:min(80vw,760px);z-index:12;pointer-events:none;text-align:center;font:italic 19px/1.35 Georgia,serif;color:#f6ecd4;text-shadow:0 1px 4px #000,0 0 14px #000;opacity:0;transition:opacity .3s}
#boardSay.on{opacity:1}#boardSay small{display:block;font-size:15px;opacity:.85;white-space:pre-line}`;

export function makeBoards(kit) {
  const { scene, train, A, fx, say } = kit, P = A.P, O = A.outings, cam = A.cam, tables = {}, car = train.cars.find((c) => c.k === K);
  // (what the poker table asks of the rest of the train)
  Object.assign(A, { nameOf: (id) => O.nameOf(id), whoIn: (s) => O.whoIn(s), today: () => (A.june() ? A.june().mem.day : 1), company: (ids, n) => O.company(ids, n), sendTo: (id, what, s) => O.sit(id, what, s), sendHome: (what) => O.home(what), face: (id, tag) => O.face(id, tag) });
  let hints = true, standing = null, now = null, seat = null, k = 0, look = false, held = null, over = null, near = 0, glides = [], hand = null, line = null, told = '', shut = false;
  const cur = { x: 0, y: -0.1 }, v = new THREE.Vector3(), o3 = new THREE.Vector3(), q3 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), none = new THREE.Vector3(1e-6, 1e-6, 1e-6), eye = new THREE.Object3D();
  let all = {}; try { all = JSON.parse(localStorage.getItem(KEPT)) || {}; } catch (e) { /* a new pack */ }
  const write = () => { try { localStorage.setItem(KEPT, JSON.stringify(all)); } catch (e) { /* no room to keep it */ } };

  // ---------- setting a table out ----------
  function table(id, make, { x, u, y, seats, lean }) {
    const root = new THREE.Group(); root.position.set(x, y, carFront(K) - u); root.name = 'board ' + id; root.updateMatrixWorld(true); scene.add(root);
    const T = { id, root, lean, seats, stocks: [], W: null, shown: [] };
    const tools = { root, fx, say, yawTurn, tell, seats, A,
      world: (o) => (T.W = solids({ floor: -y, ...o, hit: (a, b, s) => T.game && T.game.hit && knock(T.game.hit(a, b, s), s) })),
      stock(geo, mat, n, shade = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.castShadow = shade; m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), id === 'shuffle' ? 3.4 : 1.4); m.userData.shade = shade; root.add(m); T.stocks.push(m); return m; },
      show(b, stock, colour, face) { const spare = stock.userData.spare || (stock.userData.spare = []), i = spare.length ? spare.pop() : stock.count++; if (face !== undefined) { const w = stock.geometry.attributes.which; w.setX(i, face); w.needsUpdate = true; } b.look = { stock, i }; if (colour !== undefined) stock.setColorAt(i, new THREE.Color(colour)), stock.instanceColor.needsUpdate = true; T.shown.push(b); draw(b); return b; },
      // it's not there any more; its place in the drawing's kept for the next
      gone(b) { const i = T.shown.indexOf(b); if (i >= 0) T.shown.splice(i, 1); if (b.look) { const { stock: s, i: n } = b.look; s.setMatrixAt(n, m4.makeScale(1e-6, 1e-6, 1e-6)); s.instanceMatrix.needsUpdate = true; s.userData.spare.push(n); b.look = null; } glides = glides.filter((g) => g.b !== b); },
      empty() { for (const s of T.stocks) { s.count = 0; s.userData.spare = []; } T.shown.length = 0; },
      glide, hint, gliding: () => glides.length, busy: () => !!held || glides.length > 0, held: () => (held ? held.list : null),
      keep(what) { all[id] = what; write(); }, kept: () => all[id], rival: (s) => rival(T, s), playing: () => now === T };
    T.game = make(tools); for (const s of seats) s.board = T; for (const b of T.shown) draw(b); tables[id] = T; return T;
  }
  const at = (x, u) => car.seats.filter((s) => s.kind === 'chair').sort((a, b) => Math.hypot(a.near.x - x, a.near.z - carFront(K) + u) - Math.hypot(b.near.x - x, b.near.z - carFront(K) + u));
  const item = (type) => car.items.find((i) => i.type === type), uOf = (i) => carFront(K) - i.z;
  // who's across from you: whoever sits in another of the table's chairs, the nearest to straight across first
  function rival(T, s) { let best = null, d = 1e9; for (const q of T.seats) { if (q === s) continue; const name = A.taken(q); if (!name) continue; const e = Math.hypot(q.near.x - (2 * T.root.position.x - s.near.x), q.near.z - (2 * T.root.position.z - s.near.z)); if (e < d) { d = e; best = name; } } return best; }

  function draw(b) {
    const L = b.look; if (!L) return; const f = b.foot(); v.set(f[0], f[1], f[2]); q3.set(b.q[0], b.q[1], b.q[2], b.q[3]); m4.compose(v, q3, b.look3 ? o3.set(...b.look3) : b.on ? one : none); L.stock.setMatrixAt(L.i, m4); L.stock.instanceMatrix.needsUpdate = true;
  }

  // ---------- your hand ----------
  function build() {
    const st = document.head.appendChild(document.createElement('style')); st.textContent = css; [hand, line] = ['boardHand', 'boardSay'].map((id) => { const e = document.createElement('div'); e.id = id; document.body.appendChild(e); return e; });
    addEventListener('mousedown', (e) => { if (!live()) return; if (e.button === 2) { look = true; letGo(false); } else if (e.button === 0 && !look) take(); });
    addEventListener('mouseup', (e) => { if (e.button === 2) look = false; else if (e.button === 0) letGo(true); });
    addEventListener('contextmenu', (e) => { if (now) e.preventDefault(); }); addEventListener('blur', () => { look = false; letGo(false); });
    addEventListener('wheel', (e) => { if (!live() || look) return; const s = Math.sign(e.deltaY); if (held) held.yaw += s * Math.PI / 12; else near = clamp(near - s * 0.12, 0, 1); }, { passive: true });
    addEventListener('keyup', (e) => { if (held && e.code.startsWith('Shift')) held.low = false; });
  }
  const live = () => !!now && k > 0.6 && !!document.pointerLockElement && !document.body.classList.contains('talking');
  // the line from your eye through the hand, in the table's own metres
  function line3() { v.set(cur.x, cur.y, 0.5).unproject(cam).sub(cam.position).normalize(); const r = now.root.position; return [[cam.position.x - r.x, cam.position.y - r.y, cam.position.z - r.z], [v.x, v.y, v.z]]; }
  function spot(y = 0) { const [o, d] = line3(); if (d[1] > -0.02) return null; const t = (y - o[1]) / d[1]; return [o[0] + d[0] * t, o[2] + d[2] * t]; }
  function find() { const [o, d] = line3(), g = now.game; if (g.find) return g.find(o, d); const may = (b) => !glides.some((q) => q.b === b) && (!g.may || g.may(b)), r = now.W.ray(o, d, may); if (r) return r.b;
    // (nearly on it is near enough)
    const s = spot(0.01); if (!s) return null; let best = null, bd = 0.016; for (const b of now.W.bodies) { if (!b.on || !may(b)) continue; const e = Math.hypot(b.p[0] - s[0], b.p[2] - s[1]); if (e < bd) { bd = e; best = b; } } return best; }
  function take() {
    if (held) return; const b = find(); if (!b) { if (now.game.tap) now.game.tap(spot()); return; } if (now.game.pick) { held = now.game.pick(b, spot); return; }
    const g = now.game, list = g.grab ? g.grab(b) : [b], s = spot() || [b.p[0], b.p[2]], f = b.foot(); if (!list) return;
    held = { list, x: f[0], z: f[2], ox: f[0] - s[0], oz: f[2] - s[1], yaw: 0, flip: b.card !== undefined && b.up() < 0 ? 1 : 0, low: false, t: 0, y: f[1], from: list.map((c) => ({ x: c.p[0] - b.p[0], z: c.p[2] - b.p[2], yaw: g.upright === false ? 0 : yawOf(c) })) };
    list.forEach((c, i) => { const j = i; carry(c, () => { const h = held || {}, off = list.length < 2 ? [0, 0] : g.offset ? g.offset(j) : [(j - 0.5) * 0.022, 0]; const up = h.low ? 0.0015 : (g.lift || 0.04), t = Math.min(1, (h.t || 0) * 5), F = h.from[j], base = g.top ? g.top(h.x, h.z) : 0;
      return { to: [h.x + F.x * (1 - t) + off[0] * t, Math.max(h.y * (1 - t) + (base + up) * t, 0.0012) + off[1] + (h.flip ? c.tall || 0 : 0), h.z + F.z * (1 - t)], q: g.tumbling && g.tumbling(c) ? g.tumble(c, h.t || 0) : turned(F.yaw + h.yaw, h.flip), stiff: h.low ? 34 : 26 }; }); });
    fx.play('pickup'); if (g.taken) g.taken(b);
  }
  const yawOf = (b) => { const m = b.m; return Math.atan2(-m[6], m[0]); };       // (from its sideways line, which turning it over doesn't change)
  const turned = (a, flip) => { const [, y, , w] = yawTurn(a); return flip ? [w, 0, -y, 0] : [0, y, 0, w]; };        // (turned a, and then over on its face)
  // letting go: gently, it's set down where it is; with your hand moving, it's thrown
  function letGo(yours) {
    const h = held; if (!h) return; held = null; const g = now && now.game; if (h.end) { h.end(yours); return; } if (!now) { h.list.forEach(drop); return; }
    const fast = h.list.some((b) => Math.hypot(b.v[0], b.v[2]) > (g.throwAt || 0.45)); if (g.tumbling && g.tumbling(h.list[0])) { h.list.forEach((b) => { drop(b); if (g.thrown) g.thrown(b, yours); }); return; }
    if (fast && yours) { h.list.forEach((b) => { drop(b); if (g.flung) g.flung(b); }); return; }
    for (const [i, b] of h.list.entries()) { const F = h.from[i]; let wait = g.clear ? g.clear(b, h.x, h.z) : 0; settle(b, h.x + (h.list.length > 1 ? F.x : 0), h.z + (h.list.length > 1 ? F.z : 0), turned(F.yaw + h.yaw, h.flip), wait || 0, (h.list.length > 1 && g.offset ? g.offset(i)[1] : 0) + (h.flip ? b.tall || 0 : 0)); }
  }
  // set down by itself, and let go of as it touches
  function settle(b, x, z, q, wait, more) {
    const G = { b, t: -wait, then: null, x, z, last: 9, still: 0 }; glides.push(G); const g = now.game; let y = b.foot()[1];
    carry(b, (_, h = 1 / 240) => { G.t += h; if (G.t > 0) y -= 0.32 * h; const base = g.top ? g.top(x, z) : 0; return { to: [x, Math.max(y, base + more - 0.002), z], q, stiff: 30 }; });
    G.done = () => { const f = b.foot(); if (G.t < 0.02) return false; if (Math.abs(f[1] - G.last) < 0.00004) G.still++; else G.still = 0; G.last = f[1]; return G.still > 3 || G.t > 1; };
    G.end = () => { drop(b); b.v = [0, 0, 0]; b.w = [0, 0, 0]; if (now && now.game.put) now.game.put(b); };
  }
  // the other player's hand: up, across, down. to: { x, z, y (0: the table), yaw, lift, after (seconds before it starts), quick }
  function glide(b, to, then) {
    const f = b.foot(), lift = to.lift || 0.1, y1 = (to.y || 0) + 0.0008, d = Math.hypot(to.x - f[0], to.z - f[2]), up = 0.22, across = 0.18 + d * 1.6, dn = 0.24, T = (up + across + dn) / (to.quick || 1), yaw0 = yawOf(b), yaw = to.yaw ?? yaw0; let q0 = null;
    const G = { b, t: -(to.after || 0), to, end: () => { drop(b); b.v = [0, 0, 0]; b.w = [0, 0, 0]; if (then) then(); }, done: () => G.t >= T + 0.03 }; glides.push(G);
    carry(b, (_, h = 1 / 240) => { G.t += h; const t = clamp(G.t * (to.quick || 1), 0, up + across + dn), a = soft(clamp(t / up, 0, 1)), c = soft(clamp((t - up * 0.7) / across, 0, 1)), e = soft(clamp((t - up * 0.7 - across) / dn, 0, 1));
      return { to: [f[0] + (to.x - f[0]) * c, G.t <= 0 ? f[1] : (f[1] + (lift - f[1]) * a) * (1 - e) + y1 * e, f[2] + (to.z - f[2]) * c], q: G.t <= 0 || to.asIs ? (q0 = q0 || [...b.q]) : turned(yaw0 + Math.atan2(Math.sin(yaw - yaw0), Math.cos(yaw - yaw0)) * c, to.over), stiff: 60 }; });
    G.finish = () => { b.hold = null; b.set(to.x, y1, to.z, to.asIs ? null : turned(yaw, to.over)); if (then) then(); }; return G;
  }
  // small lights on the table: where what's in your hand could go. at: [[x, y, z]…]
  let dots = null; function hint(at) {
    if (!dots) { dots = new THREE.InstancedMesh(new THREE.RingGeometry(0.0085, 0.0115, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.75, depthWrite: false }), 32); dots.frustumCulled = false; scene.add(dots); }
    dots.count = 0; const r = now && now.root.position; if (r && hints) for (const [x, y, z] of at.slice(0, 32)) dots.setMatrixAt(dots.count++, m4.makeTranslation(r.x + x, r.y + y + 0.0006, r.z + z)); dots.instanceMatrix.needsUpdate = true; dots.visible = dots.count > 0;
  }
  let knockAt = 0; function knock(kind, s) { const t = performance.now(); if (!kind || t - knockAt < 28) return; knockAt = t; fx.play(kind, clamp((s - 0.1) * 0.9, 0.06, 1)); }

  // ---------- sitting down, standing up ----------
  function open(T, s) {
    if (!hand) build(); now = T; seat = s; k = 0; look = false; held = null; glides = []; near = 0; cur.x = 0; cur.y = -0.15; told = ''; shut = false; if (T.W) T.W.wakeAll(); if (T.game.sit) T.game.sit(s); hand.classList.add('on'); A.help();
  }
  function close() {
    const T = now; if (!T) return; letGo(false); let n = 0; while (glides.length && n++ < 200) { const g = glides.shift(); if (g.finish) g.finish(); else g.end(); }
    // whatever's still moving comes to rest, and what's gone on the carpet is picked up
    if (T.W) { for (let i = 0; i < 150 && !T.W.quiet(); i++) T.W.step(1 / 30); for (const b of T.W.bodies) { b.hold = null; if (b.on && b.p[1] < -0.05 && T.game.lost) T.game.lost(b); } for (let i = 0; i < 30 && !T.W.quiet(); i++) T.W.step(1 / 30); T.shown.forEach(draw); }
    if (T.game.stand) T.game.stand(); if (T.game.save) { all[T.id] = T.game.save(); write(); } now = null; seat = null; look = false; tell(''); hint([]); hand.classList.remove('on', 'over', 'held'); A.help();
  }
  function tell(text, small = '') { const t = text + '|' + small; if (t === told) return; told = t; if (!line) return; if (text) { line.textContent = text; if (small) { const s = document.createElement('small'); s.textContent = small; line.appendChild(s); } } line.classList.toggle('on', !!text); }

  // E on the table itself: into the nearest chair that's free
  function sitAt(id) {
    const T = tables[id]; if (T.stand) { if (P.mode === 'sit') A.standUp(); const p = T.root.position; standing = { board: T, near: { x: p.x + T.stand.x, z: p.z + T.stand.z } }; P.yaw = 0; P.pitch = -0.35; return; } if (P.mode === 'sit') { if (P.seat.board === T) return; A.standUp(); }
    const free = T.seats.filter((s) => !A.taken(s)).sort((a, b) => (b === T.best) - (a === T.best) || Math.hypot(a.near.x - P.x, a.near.z - P.z) - Math.hypot(b.near.x - P.x, b.near.z - P.z)); if (!free.length) { say('Every chair is taken.', 'Come back when somebody gets up.'); return; } A.sitDown(free[0]);
  }

  // ---------- each frame ----------
  function step(dt) {
    const here = train.visible(K); for (const id in tables) { const T = tables[id], d = Math.abs(P.z - T.root.position.z), n = here && d < 13; T.root.visible = n; if (n) for (const s of T.stocks) s.castShadow = s.userData.shade && d < 3.5; }
    for (const id in tables) if (tables[id] !== now && tables[id].game.away) tables[id].game.away(dt);
    if (standing) { if (P.mode === 'sit') standing = null; else { P.x = standing.near.x; P.z = standing.near.z; } } const s = standing || (P.mode === 'sit' && P.seat && P.seat.board ? P.seat : null); if (now && s !== seat) close(); if (!now && s && (standing || P.sit >= 1) && !shut) open(s.board, s); if (!s) shut = false;
    k = clamp(k + (now && !look && !document.body.classList.contains('talking') ? 1 : -1) * dt * 2.4, 0, 1); if (!now) return;
    if (held) { held.t += dt; const p = spot(now.game.top ? now.game.top(held.x || 0, held.z || 0) : 0); if (held.move) { if (p) held.move(p, dt); } else if (p) { const f = Math.exp(-dt * 9); held.ox *= f; held.oz *= f; const R = now.game.reach || 0.5; held.x = clamp(p[0] + held.ox, -R, R); held.z = clamp(p[1] + held.oz, -R, R); } }
    if (now.W) { now.W.step(dt); for (const b of now.shown) if (b.awake || b.redraw) { draw(b); b.redraw = false; } }
    for (let i = glides.length - 1; i >= 0; i--) { const g = glides[i]; if (g.done()) { glides.splice(i, 1); g.end(); } }
    if (now.game.step) now.game.step(dt, cur);
    over = live() && !held && !look ? find() : null; hand.classList.toggle('over', !!over); hand.classList.toggle('held', !!held); hand.classList.toggle('on', live() && !look);
    hand.style.transform = `translate(${(cur.x + 1) / 2 * innerWidth}px,${(1 - cur.y) / 2 * innerHeight}px)`;
  }
  // the view: from your chair, leaning over
  function place(c) {
    if (k <= 0 || !seat) return; const T = now, r = T.root.position, g = T.game, s = soft(k), L = g.view ? g.view(seat, near) : T.lean(seat, near); const jx = c.position.x - P.x, jy = c.position.y - P.eye, jz = c.position.z - P.z;
    eye.position.set(r.x + L.eye[0], r.y + L.eye[1], r.z + L.eye[2]); m4.lookAt(eye.position, v.set(r.x + L.at[0], r.y + L.at[1], r.z + L.at[2]), o3.set(0, 1, 0)); q3.setFromRotationMatrix(m4);
    c.position.lerp(eye.position.add(o3.set(jx, jy, jz).multiplyScalar(0.5)), s); c.quaternion.slerp(q3, s);
  }
  function mouse(e) { if (!now || look || k < 0.3 || document.body.classList.contains('talking')) return false; const s = settings.mouse * 1.5 / innerHeight * 1.6; cur.x = clamp(cur.x + e.movementX * s * innerHeight / innerWidth, -0.97, 0.97); cur.y = clamp(cur.y - e.movementY * s, -0.94, 0.94); return true; }
  function key(e) {
    if (!now || document.body.classList.contains('talking')) return false; const c = e.code; if (look) return false; e.preventDefault();
    if (c.startsWith('Shift')) { if (held) held.low = true; return true; } if (c === 'KeyF' && held && !held.end) { held.flip ^= 1; return true; }
    if (c === 'KeyH') { if (!e.repeat) { hints = !hints; hint([]); say(hints ? 'Lights show where a piece can go.' : 'No lights.'); } return true; }
    if (now.game.key && now.game.key(e)) return true; if (e.repeat) return true;
    if (c === 'KeyE' || c === 'KeyQ' || c === 'Space' || c === 'Tab' || c === 'Backspace') { leave(); return true; } return c === 'KeyF';
  }
  const leave = () => { if (standing) { standing = null; close(); } else A.standUp(); };
  const help = () => (now ? `<b>hold the button</b> pick up &nbsp; ${now.game.help ? now.game.help() + ' &nbsp; ' : ''}<b>hold right button</b> look about &nbsp; <b>E</b> ${standing ? 'leave it' : 'get up'}` : null);

  // leaning over a small table: eye above your side of it, looking down at the middle. deep: how far out from the middle, high: how far up
  const leanOver = (deep, high, mid = 0.02) => (s, n) => { const T = s.board.root.position, dx = s.near.x - T.x, dz = s.near.z - T.z, l = Math.hypot(dx, dz), x = dx / l, z = dz / l, d = deep * (1 - n * 0.35), h = high * (1 - n * 0.3); return { eye: [x * d, h, z * d], at: [x * mid, 0, z * mid] }; };
  { const t = item('chess'), [a, b] = at(t.x, uOf(t)); table('chess', makeChess, { x: t.x, u: uOf(t), y: 0.74, seats: [a, b], lean: leanOver(0.33, 0.6, 0.02) }); }
  { const t = item('backgammon'), [a, b] = at(t.x, uOf(t)); table('gammon', makeGammon, { x: t.x, u: uOf(t), y: 0.74, seats: [a, b], lean: leanOver(0.36, 0.56, 0.02) }); }

  { const t = item('poker'), p = (x, u) => at(x, u)[0]; table('poker', makePoker, { x: t.x, u: uOf(t), y: 0.785, seats: [[-0.47, 3.45], [-0.47, 5.95], [-1.3, 4.0], [-1.3, 5.4], [0.36, 4.0], [0.36, 5.4]].map((q) => p(...q)) }); const T = tables.poker; T.game.sit(T.seats[2], true); O.hold(T.seats[4]); }      // (chips and a pack lying ready)

  { const t = item('shuffle'); table('shuffle', makeShuffle, { x: t.x, u: uOf(t), y: 0.811, seats: [] }).stand = { x: 0, z: 3.27 }; }
  { const t = item('jigsaw'); table('jigsaw', makeJigsaw, { x: t.x, u: uOf(t), y: 0.74, seats: at(t.x, uOf(t)).slice(0, 3) }); const T = tables.jigsaw; T.best = T.seats.find((s) => s.near.z > T.root.position.z + 0.5); }      // (the side the picture's the right way up from)

  train.boards = [['chess', 0.27, 0.27], ['gammon', 0.36, 0.32]].map(([id, a, b]) => [tables[id].root.position.x, tables[id].root.position.z, a, b]);          // (where nobody's to put their things down: kit.js)
  addEventListener('pagehide', () => { if (now) close(); });
  // the crash: everything loose on the table you're at, each by itself, to be thrown; and you've left it
  function spill() {
    const T = now, out = [], stuff = new Map(), c = new THREE.Color(); if (!T) return out;
    for (const b of T.shown) { const { stock: s, i } = b.look; if (out.length > 31 || s.geometry.attributes.which) continue; if (s.instanceColor) s.getColorAt(i, c); else c.set(0xffffff); const id = s.uuid + c.getHex(); if (!stuff.has(id)) { const m = s.material.clone(); m.color.copy(c); stuff.set(id, m); }
      const m = new THREE.Mesh(s.geometry, stuff.get(id)); s.getMatrixAt(i, m4); m4.premultiply(T.root.matrixWorld).decompose(m.position, m.quaternion, m.scale); scene.add(m); out.push(m); }
    leave(); if (now) close(); if (out.length) for (const s of T.stocks) if (!s.geometry.attributes.which) s.visible = false; return out;
  }
  return { step, place, mouse, key, help, sitAt, spill, close, tables, get on() { return !!now; }, get busy() { return !!standing || (!!now && !look); }, get now() { return now; }, cur, debug: { take, letGo, get held() { return held; }, get glides() { return glides; }, spot, find } };
}
