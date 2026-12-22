// Trickle: the game around the water. Camera, hands, words, nights.
import { THREE } from './view/kit.js';
import { World, NIGHT, AUTUMN, NEED, ICE, FOOD, LARDER, TREES } from './sim/world.js';
import { DAM_X, DOOR, LODGE, NX, NY, DX, streamY, valleyY, clamp } from './sim/terrain.js';
import { Helper } from './sim/helper.js';
import { LIFE } from './sim/life.js';
import { Land } from './view/land.js';
import { Plants, wind, logGeo } from './view/plants.js';
import { BeaverModel, Visitors, makeWolf } from './view/animals.js';
import { Sky } from './view/sky.js';
import { Sound } from './audio.js';

const $ = (s) => document.querySelector(s), KEY = 'trickle.v1';
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* private window: it just won't remember */ } } };
let mem = store.get(); mem.opt = { vol: 0.8, sens: 1, q: 1, ...mem.opt };
const renderer = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const cam = new THREE.PerspectiveCamera(55, 1, 0.12, 420), snd = new Sound(); snd.vol = mem.opt.vol;
const V = new THREE.Vector3(), app = { screen: 'title', yaw: 2.4, pitch: 0.36, dist: 5.4, T: 0, listen: 0, tut: 0, hist: {} };
let w, scene, land, plants, sky, me, mate, wolf, zoo, floeM, kits, chips, lodge, larderM;

function build(world) {
  if (scene) scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); });
  w = world; scene = new THREE.Scene(); sky = new Sky(scene); land = new Land(scene, w); plants = new Plants(scene, w); me = new BeaverModel(scene, 0); mate = new BeaverModel(scene, 1, 1.14); mate.root.visible = false; wolf = makeWolf(); wolf.visible = false; scene.add(wolf); zoo = new Visitors(scene, w); kits = [];
  floeM = Array.from({ length: 5 }, () => { const g = new THREE.CylinderGeometry(1, 1.06, 0.34, 9, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.2 * Math.sin(a * 3) + 0.12 * Math.sin(a * 5 + 1); if (Math.hypot(p.getX(i), p.getZ(i)) > 0.1) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#dcebf5', roughness: 0.35, flatShading: true })); m.castShadow = true; m.visible = false; scene.add(m); return m; });
  // the lodge: a heap of old sticks with a mud coat
  lodge = new THREE.Group(); const wood = new THREE.MeshLambertMaterial({ vertexColors: true }), dome = new THREE.SphereGeometry(1, 20, 10, 0, 6.3, 0, 1.6), dp = dome.attributes.position; for (let i = 0; i < dp.count; i++) { const n = 1 + 0.12 * Math.sin(dp.getX(i) * 9 + dp.getZ(i) * 7); dp.setXYZ(i, dp.getX(i) * 2.3 * n, dp.getY(i) * 1.45 * n, dp.getZ(i) * 2.1 * n); } dome.computeVertexNormals(); const dm = new THREE.Mesh(dome, new THREE.MeshLambertMaterial({ color: '#75593c' })); dm.castShadow = dm.receiveShadow = true; lodge.add(dm);
  const lg = logGeo(1.6, 0.05), li = new THREE.InstancedMesh(lg, wood, 150), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < 150; i++) { const a = i * 2.4, t = (i / 150) ** 0.6 * 1.45, y = Math.cos(t) * 1.45, r = Math.sin(t); V.set(Math.cos(a) * r * 2.3, y + 0.03, Math.sin(a) * r * 2.1); e.set(0, -a + (i % 5 - 2) * 0.35 + (i % 2) * 1.2, (i % 2 ? 0.2 : -0.75) * r, 'YXZ'); li.setMatrixAt(i, M.compose(V, q.setFromEuler(e), new THREE.Vector3(1, 1, 1))); } li.castShadow = li.receiveShadow = true; lodge.add(li); lodge.position.set(LODGE.x, w.lerp(w.bed, LODGE.x, LODGE.y) - 0.15, LODGE.y); scene.add(lodge);
  larderM = new THREE.Group(); for (let i = 0; i < FOOD; i++) { const b = new THREE.Mesh(plants.topG, plants.tops.material); b.position.set((i % 4 - 1.5) * 0.35, 0.15 + (i / 4 | 0) * 0.2, (i * 7 % 5 - 2) * 0.22); b.rotation.set(0.2, i * 1.9, 0.25); larderM.add(b); } larderM.position.set(LARDER.x, w.lerp(w.bed, LARDER.x, LARDER.y), LARDER.y); scene.add(larderM);
  chips = { n: 0, p: [] }; const cg = new THREE.PlaneGeometry(0.05, 0.03); chips.m = new THREE.InstancedMesh(cg, new THREE.MeshBasicMaterial({ color: '#e6c795', side: THREE.DoubleSide }), 120); chips.m.frustumCulled = false; chips.m.count = 0; scene.add(chips.m);
  if (w.free) addKits(); app.season = ''; season(); land.dirty = true; land.fill(); plants.update(true); sky.update(w, 0, 0, V.set(DOOR.x, 0, DOOR.y).clone(), land, true); app.hist = mem.hist || {}; size();
}
function season() { const s = w.phase === 'winter' ? 'winter' : w.phase === 'flood' ? 'spring' : w.phase === 'over' && w.ending === 'home' ? 'summer' : w.free ? 'summer' : 'autumn'; if (s !== app.season) { app.season = s; land.season(s); plants.dress(s); } }
function size() { const W = innerWidth, H = innerHeight, r = Math.min(devicePixelRatio || 1, [1, 1.5, 2][mem.opt.q]); renderer.setPixelRatio(r); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); if (land) land.rt.setSize(Math.round(W * r * 0.5), Math.round(H * r * 0.5)); } addEventListener('resize', size);

// ---- hands ----
const K = {}, down = (c) => !!K[c]; let drag = false;
addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; K[e.code] = 1; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (e.code === 'Escape' || e.code === 'KeyP') { if (app.screen === 'play') pause(); else if (app.screen === 'pause') resume(); } if (e.code === 'Enter' && app.screen === 'card') { const b = $('#card button'); if (b && document.activeElement !== b) b.click(); } });
addEventListener('keyup', (e) => { K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; app.rmb = false; });
const cv = $('#view'); cv.addEventListener('mousedown', (e) => { if (app.screen !== 'play') return; if (e.button === 2) app.rmb = true; else if (document.pointerLockElement !== cv) { drag = true; const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } else K.mouse = 1; });
addEventListener('mouseup', (e) => { if (e.button === 2) app.rmb = false; else { drag = false; K.mouse = 0; } }); addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('mousemove', (e) => { if (app.screen !== 'play' || !(drag || document.pointerLockElement === cv)) return; const s = 0.0026 * mem.opt.sens; app.yaw += clamp(e.movementX, -200, 200) * s; app.pitch = clamp(app.pitch + clamp(e.movementY, -200, 200) * s, -0.02, 1.35); app.looked = app.T; });
addEventListener('wheel', (e) => { app.dist = clamp(app.dist * (1 + Math.sign(e.deltaY) * 0.1), 2.6, 15); }, { passive: true });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && app.screen === 'play' && app.locked && w.phase !== 'day') pause(); app.locked = !!document.pointerLockElement; });
function input() {
  const f = (down('KeyW') || down('ArrowUp') ? 1 : 0) - (down('KeyS') || down('ArrowDown') ? 1 : 0), s = (down('KeyD') || down('ArrowRight') ? 1 : 0) - (down('KeyA') || down('ArrowLeft') ? 1 : 0), c = Math.cos(app.yaw), n = Math.sin(app.yaw), l = Math.hypot(f, s) || 1;
  return { x: (c * f - n * s) / l, y: (n * f + c * s) / l, act: down('KeyE') || down('mouse'), mud: down('KeyQ'), dive: down('ShiftLeft') || down('ShiftRight'), pull: down('KeyX'), slap: down('Space') };
}

// ---- words ----
let sayT = 0; function say(t, s = 6) { const e = $('#say'); e.textContent = t; e.style.opacity = 1; sayT = s; }
const name = { willow: 'willow', aspen: 'aspen', birch: 'birch', spruce: 'spruce' };
function prompt() {
  const b = w.me, f = b.at, el = $('#do'); let k = 'E', t = '';
  if (b.stun > 0) { el.className = 'hud off'; return; }
  if (f) t = f.k === 'gnaw' ? `Hold to chew through the ${name[f.t.kind]}` : f.k === 'cut' ? (f.kind === 'log' ? 'Cut off a log' : 'Cut off a leafy branch') : f.k === 'take' ? 'Pick it up' : f.k === 'lay' ? (w.water.dam[w.at(f.x, f.y)] > 0.02 || Math.abs(f.x - DAM_X) < 4 ? 'Lay it on the dam' : 'Put it down here') : f.k === 'pack' ? (f.ok ? 'Pack the mud on' : 'Drop the mud') : f.k === 'store' ? 'Sink it in the larder' : f.k === 'eat' ? 'Take a branch' : f.k === 'sleep' ? 'Hold to go in and sleep until dusk' : '';
  else if (!b.mouth && b.inWater && (w.phase === 'winter' ? w.moon === 2 && !w.mended : w.night > 1 || w.placed > 5)) { k = 'Q'; t = 'Hold for a mouthful of mud'; }
  el.className = 'hud' + (t ? '' : ' off'); if (t) { el.children[0].textContent = k; el.children[1].textContent = t; } const need = { gnaw: 1, cut: 0.75, take: 0.25, pack: 0.45, lay: 0.4, sleep: 0.9, dig: 0.9 }[b.doing] || 0.3; el.children[2].style.transform = `scaleX(${b.doing ? clamp(b.work / need, 0, 1) : f && f.k === 'gnaw' ? f.t.cut : 0})`;
}
const near = (x, y, r) => Math.hypot(w.me.x - x, w.me.y - y) < r, gapY = streamY(DAM_X);
// what to do next, worked out from what's true rather than from a script
function goal() {
  const b = w.me, tree = () => { let best = null, s = 1e9; for (const t of w.trees) if ((t.state === 'up' && (t.kind === 'aspen' || t.kind === 'willow')) || t.state === 'down') { const d = Math.hypot(t.x - b.x, t.y - b.y) + 0.8 * Math.hypot(t.x - DAM_X, t.y - gapY) + (t.kind === 'willow' ? 3 : 0) - (t.state === 'down' ? 12 : 0); if (d < s) { s = d; best = t; } } return best; };
  if (w.phase === 'winter') {
    if (w.moon === 2) return w.mended ? ['It holds. Swim home.', DOOR.x, DOOR.y, 'your door'] : b.mouth ? ['Take the mud to the leak and pack it in.', w.hole.x, w.hole.y, 'the leak'] : ['The pond is leaking under the ice. Hold Q for mud, then swim to the sound.', w.hole.x, w.hole.y, 'the leak'];
    return b.mouth ? ['Take it home to eat.', DOOR.x, DOOR.y, 'your door'] : [w.moon === 1 ? 'You’re hungry. Swim along the bottom to your larder and bring a branch home. Mind your breath.' : 'One last month. Fetch another branch.', LARDER.x, LARDER.y, 'your larder'];
  }
  if (w.phase === 'flood') return ['The snow is melting. Keep the dam standing until morning.'];
  if (w.free) return [''];
  if (w.night === 1) {
    if (!app.sawDam && w.placed === 0 && !b.mouth) { if (near(DAM_X, gapY, 13)) app.sawDam = true; else return ['Someone built a dam here once. Swim downstream and see what’s left of it.', DAM_X, gapY, 'the old dam']; }
    if (w.placed === 0) { if (b.mouth && b.mouth.kind !== 'mud') return ['Take it to the gap. Press E to lay it across the stream.', DAM_X, gapY, 'the gap']; const t = tree(); if (t && t.state === 'down') return ['Now cut it up. Press E on any piece.', t.left[0].x, t.left[0].y, 'the fallen tree']; if (t) return ['All the water is getting away through the gap. You need wood. A tree falls toward whoever is chewing it, so move when it creaks.', t.x, t.y, name[t.kind]]; }
    if (w.placed < 6) return [w.placed < 3 ? 'The water is already rising behind it. Lay sticks right across the gap.' : 'Keep going. Fill the lowest place first, because that’s where it all runs out.', b.mouth ? DAM_X : (tree() || {}).x, b.mouth ? gapY : (tree() || {}).y, b.mouth ? 'the gap' : 'more wood'];
    if (!app.packed) return b.mouth && b.mouth.kind === 'mud' ? ['Now pack it onto the sticks with E.', DAM_X - 1, gapY, 'the dam'] : ['Bare sticks leak. In the water, hold Q for a mouthful of mud.'];
    if (!app.heard) return ['Hold the right mouse button to listen. Gold rings are where the water is getting out.'];
    return ['Build until dawn, or go home and sleep. Water takes its time, and it rises all day.', DOOR.x, DOOR.y, 'your door'];
  }
  if (w.door >= NEED && w.food >= FOOD) return ['Deep enough, and enough to eat. Go home and sleep.', DOOR.x, DOOR.y, 'your door'];
  if (w.door >= NEED) return [`Deep enough for winter. Now sink ${FOOD - w.food} more leafy branches in the larder.`, LARDER.x, LARDER.y, 'the larder'];
  if (w.night === 2) return ['Raise the whole crest, a little everywhere. The deeper the pond, the further you can swim to safe wood.'];
  if (w.night === 3 && w.food < 2) return ['Leafy branches are food. Sink some in the larder, beside the lodge, before the ice.', LARDER.x, LARDER.y, 'the larder'];
  return [''];
}
function hud(dt) {
  const play = app.screen === 'play' && w.phase !== 'day' && w.phase !== 'over', b = w.me; for (const i of ['#when', '#now', '#do', '#gauge', '#mark']) $(i).style.opacity = play ? '' : 0;
  if (sayT > 0 && (sayT -= dt) <= 0) $('#say').style.opacity = 0; $('#air').style.opacity = play && (w.phase === 'winter' || b.breath < 0.95) ? 1 : 0; $('#air i').style.transform = `scaleX(${clamp(b.breath, 0, 1)})`;
  if (!play) { $('#far').style.opacity = 0; $('#vig').style.opacity = 0; return; }
  const left = Math.max(0, NIGHT - w.t) / NIGHT, clock = left > 0.8 ? 'dusk' : left > 0.55 ? 'before midnight' : left > 0.4 ? 'midnight' : left > 0.14 ? 'after midnight' : 'nearly dawn', n = AUTUMN - w.night;
  $('#when').innerHTML = w.phase === 'winter' ? `Under the ice<small>month ${w.moon} of 3</small>` : w.phase === 'flood' ? `The melt<small>${clock}</small>` : w.free ? `Night ${w.night}<small>${clock}</small>` : `Night ${w.night}, ${clock}<small>${n > 0 ? `ice in ${n} night${n > 1 ? 's' : ''}` : 'the ice comes tomorrow'}</small>`;
  const g = goal(); if ($('#now').textContent !== g[0]) $('#now').textContent = g[0]; prompt();
  const mk = $('#mark'); if (g[1]) { V.set(g[1], w.topAt(g[1], g[2]) + w.depthAt(g[1], g[2]) + 1.3, g[2]); const d = Math.hypot(g[1] - b.x, g[2] - b.y); V.project(cam); let x = V.x, y = V.y; const back = V.z > 1; if (back) { x = -x; y = -1; } const m = Math.max(Math.abs(x) / 0.9, Math.abs(y) / 0.78); if (m > 1) { x /= m; y /= m; } if (y < -0.5) y = -0.5; mk.style.opacity = d < 3 ? 0 : 1; mk.style.transform = `translate(${(x * 0.5 + 0.5) * innerWidth}px, ${(-y * 0.5 + 0.5) * innerHeight}px) translate(-50%, -50%)`; mk.firstElementChild.textContent = `${g[3]}, ${d | 0} m`; } else mk.style.opacity = 0;
  const s = w.safeAt(b.x, b.y), far = $('#far'), hunt = w.wolf && w.wolf.state !== 'roam' && w.wolf.prey === b; far.style.opacity = w.wolf && b.mode === 'walk' && s > 5 && w.phase !== 'winter' ? 1 : 0; far.className = 'hud' + (s > 6.5 ? ' bad' : ''); far.textContent = hunt ? `Wolf! ${s | 0} m to deep water` : `${s | 0} m to deep water`; $('#vig').style.opacity = hunt ? (w.wolf.state === 'charge' ? 0.9 : 0.4) : 0;
  gauge();
}
// the one picture you need: how deep it is at your door, and how far down the ice will come
function gauge() {
  const c = $('#gauge').getContext('2d'), W = 500, H = 380, d = w.door, m = 118, floor = 330, y = (h) => floor - h * m; c.clearRect(0, 0, W, H);
  c.fillStyle = 'rgba(14,22,30,.78)'; c.beginPath(); c.roundRect(0, 0, W, H, 22); c.fill(); c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 22); c.clip();
  c.fillStyle = '#5a4632'; c.fillRect(0, floor, W, H); c.fillStyle = '#2f6f86'; c.fillRect(0, y(d), 330, d * m);
  const top = w.phase === 'winter' || w.free || w.phase === 'flood' ? null : ICE; if (top || w.phase === 'winter') { const surf = y(Math.max(d, 0.02)), b = Math.min(floor, surf + ICE * m); c.fillStyle = 'rgba(214,234,246,.34)'; c.fillRect(0, surf, 330, b - surf); c.setLineDash([12, 9]); c.strokeStyle = '#e4f2fb'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, b); c.lineTo(330, b); c.stroke(); c.setLineDash([]); }
  c.fillStyle = '#6b5138'; c.beginPath(); c.moveTo(250, floor + 2); c.lineTo(300, y(1.0)); c.quadraticCurveTo(350, y(2.5), 420, y(2.55)); c.lineTo(500, y(2.5)); c.lineTo(500, floor + 2); c.fill(); c.fillStyle = '#1b130d'; c.beginPath(); c.ellipse(424, y(1.9), 56, 32, 0, 0, 7); c.fill(); c.lineWidth = 40; c.lineCap = 'round'; c.strokeStyle = '#1b130d'; c.beginPath(); c.moveTo(254, floor - 24); c.lineTo(330, floor - 24); c.lineTo(404, y(1.9)); c.stroke(); if (y(d) < floor - 4) { c.save(); c.beginPath(); c.rect(0, y(d), W, H); c.clip(); c.lineWidth = 34; c.strokeStyle = '#2f6f86'; c.beginPath(); c.moveTo(254, floor - 24); c.lineTo(330, floor - 24); c.lineTo(404, y(1.9)); c.stroke(); c.restore(); }
  c.restore(); c.fillStyle = '#f3ead8'; c.font = '30px Candara, "Gill Sans", sans-serif'; c.textBaseline = 'top'; const ok = d >= NEED; c.fillText(w.phase === 'flood' ? `${d.toFixed(2)} m at your door` : w.free ? `${d.toFixed(2)} m at your door` : `${d.toFixed(2)} of ${NEED.toFixed(1)} m at your door`, 18, 14); if (!w.free && w.phase === 'night') { c.fillStyle = ok ? '#a8e6a0' : '#e4f2fb'; c.font = '24px Candara, "Gill Sans", sans-serif'; c.fillText(ok ? 'open under the ice' : 'the ice would shut it', 18, 50); } if (w.phase !== 'flood' && !w.free) { c.fillStyle = '#ffc864'; c.font = '26px Candara, "Gill Sans", sans-serif'; c.fillText(`larder ${w.food}${w.phase === 'winter' ? '' : ' of ' + FOOD}`, 18, 340); }
}

// ---- cards ----
function card(html, buttons, cls = '') { if (document.pointerLockElement) { app.locked = false; document.exitPointerLock(); } const c = $('#card'); c.className = 'on'; c.innerHTML = `<div class="box ${cls}">${html}<div class="row"></div></div>`; for (const [t, f, alt] of buttons) { const b = document.createElement('button'); b.textContent = t; if (alt) b.className = 'alt'; b.onclick = () => { b.blur(); f(); }; c.querySelector('.row').append(b); } }
function play() { $('#card').className = ''; $('#card').innerHTML = ''; app.screen = 'play'; K.mouse = 0; const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); snd.start(); }
const resume = play;
const keys = () => `<table><tr><td><span class="key">W A S D</span></td><td>walk and swim</td></tr><tr><td><span class="key">Mouse</span></td><td>look around, wheel to move closer</td></tr><tr><td><span class="key">E</span></td><td>chew, take, lay, pack, sleep. Or click</td></tr><tr><td><span class="key">Q</span></td><td>mud, when you’re in the water</td></tr><tr><td><span class="key">Right mouse</span></td><td>listen for leaks. Or L</td></tr><tr><td><span class="key">Shift</span></td><td>dive, or run on land</td></tr><tr><td><span class="key">X</span></td><td>pull a stick back out</td></tr><tr><td><span class="key">Space</span></td><td>slap your tail</td></tr></table>`;
function pause() { app.screen = 'pause'; card(`<h1>Paused</h1>${keys()}<p><label>Sound <input type="range" id="ov" min="0" max="1" step=".05" value="${mem.opt.vol}"></label></p><p><label>Mouse speed <input type="range" id="os" min=".3" max="2.5" step=".1" value="${mem.opt.sens}"></label></p>`, [['Keep going', resume], [`Picture: ${['fast', 'fine', 'finest'][mem.opt.q]}`, () => { mem.opt.q = (mem.opt.q + 1) % 3; store.set(mem); size(); pause(); }, 1], ['Back to the start', () => title(), 1]]); $('#ov').oninput = (e) => { mem.opt.vol = +e.target.value; snd.volume(mem.opt.vol); store.set(mem); }; $('#os').oninput = (e) => { mem.opt.sens = +e.target.value; store.set(mem); }; }
function title() {
  app.screen = 'title'; const s = mem.save; card(`<div class="big">Trickle</div><p style="font-size:24px">You’re a beaver, and you can’t stand the sound of running water.</p>${matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches ? '<p>This one needs a keyboard and a mouse.</p>' : ''}`, [...(s ? [[s.phase === 'flood' ? 'Carry on: the melt' : `Carry on: night ${s.night}`, () => { build(World.load(s)); enter(); }]] : []), [s ? 'New valley' : 'Begin', () => { mem.save = null; mem.hist = {}; build(new World({ seed: s ? 1 + (Math.random() * 900 | 0) : 7 })); app.sawDam = app.packed = app.heard = false; enter(); play(); }, !!s]]); $('#card').firstElementChild.style.cssText = 'background:none;text-align:center;text-shadow:0 2px 16px rgba(0,0,0,.8)'; $('#card .row').style.justifyContent = 'center';
}
function enter() { app.yaw = 0.05; app.pitch = 0.3; season(); $('#dark').style.opacity = 0; if (w.night > 1 || w.phase === 'flood') nightCard([]); }
const newsHtml = (n) => (n || []).map((q) => `<div class="news"><b>${q.name} ${/s$/.test(q.name) || q.name === 'Trout' ? 'have' : 'has'} moved in.</b><br>${q.why}</div>`).join('');
function nightCard(news) {
  app.screen = 'card'; zoo.sync(); const f = w.forecast(w.night), up = w.door - (app.lastDoor || w.door); app.lastDoor = w.door; const ready = w.door >= NEED && w.food >= FOOD && !w.free;
  if (w.phase === 'flood') { card(`<h1>The melt</h1><p>The ice is breaking up, and all the snow in the hills is coming down the stream at once.</p><p>Ice floes will knock holes in the dam. A hole pulls in all the water, so it gets worse quickly. Have wood ready, fill the lowest place first, and keep the crest level.</p><p>If there’s still ${(1.2).toFixed(1)} m at your door in the morning, you’ve done it.</p>`, [['Begin', play]]); return; }
  card(`<h1>Night ${w.night}</h1>${Math.abs(up) > 0.02 ? `<p>The water ${up > 0 ? 'rose' : 'fell'} ${Math.abs(up * 100).toFixed(0)} cm while you slept. There’s ${w.door.toFixed(2)} m at your door.</p>` : `<p>There’s ${w.door.toFixed(2)} m at your door.</p>`}${app.newMate ? '<div class="news"><b>You’re not alone.</b><br>Another beaver has come down the stream and found deep water. She’ll build with you.</div>' : ''}${newsHtml(news)}${w.night === 2 && !w.free ? '<p>Something is moving in the trees tonight. It can’t swim after you, so stay close to deep water.</p>' : ''}${f === 'rain' && !w.free ? '<p>It’s raining in the hills. Twice as much water will come down tonight. A level crest shares it out; a low place gets all of it.</p>' : ''}${w.night === AUTUMN && !w.free ? '<p>The air has gone still and very cold. This is the last night before the ice.</p>' : ''}`, [['Out into the dusk', play], ...(ready ? [['Let the ice come', () => { w.early = true; w.after = 'night'; w.dawnOver(); app.newMate = false; events(); }, 1]] : [])]); app.newMate = false;
}
function map(d) { const c = document.createElement('canvas'); c.width = NX; c.height = NY; const g = c.getContext('2d'), im = g.createImageData(NX, NY); for (let k = 0; k < NX * NY; k++) { const h = d[k], b = w.bed[k], s = clamp((b - w.bed[Math.max(0, k - NX)]) * 0.9, -0.2, 0.2), l = 0.62 + clamp((b - 3) * 0.035, 0, 0.3) - s; let r = 128 * l, v = 142 * l, u = 82 * l; if (h > 0.04) { const t = clamp(h / 1.4, 0, 1); r = 120 - 92 * t; v = 176 - 88 * t; u = 190 - 62 * t; } if (d === w.water.d && w.water.dam[k] > 0.05) { r = 92; v = 62; u = 38; } im.data.set([r, v, u, 255], k * 4); } for (const t of w.trees) { const k = w.at(t.x, t.y); if (d !== w.d0 && t.state !== 'up') continue; im.data.set(t.kind === 'spruce' ? [40, 66, 48, 255] : [74, 104, 48, 255], k * 4); im.data.set(t.kind === 'spruce' ? [40, 66, 48, 255] : [74, 104, 48, 255], (k + 1) * 4); im.data.set(t.kind === 'spruce' ? [40, 66, 48, 255] : [74, 104, 48, 255], (k + NX) * 4); } g.putImageData(im, 0, 0); return c; }
function over() {
  app.screen = 'card'; const e = w.ending; if (e !== 'home') {
    snd.event({ k: 'lost' }); const T = { frozen: ['The door froze shut', `There was ${w.door.toFixed(2)} m of water at your door, and the ice came down a metre. The way out has to stay open underneath it, and that takes ${NEED.toFixed(1)} m.`], hungry: ['Not enough to eat', `You sank ${w.food} branches in the larder. It takes ${FOOD} to see out a winter, because nothing grows under the ice.`], washed: ['The pond went out', `The flood found a low place in the dam and took the rest with it. There’s only ${w.door.toFixed(2)} m left at your door. You got out, and the wood is still lying about downstream.`] }[e];
    const back = e === 'washed' ? mem.save : mem.hist && (mem.hist[Math.max(1, w.night - 2)] || mem.hist[w.night]) || mem.save; card(`<h1>${T[0]}</h1><p>${T[1]}</p>`, [[back ? (e === 'washed' ? 'Try the melt again' : `Go back to night ${back.night}`) : 'Start again', () => { build(back ? World.load(back) : new World({ seed: w.seed })); enter(); }], ['Back to the start', title, 1]]); return; }
  snd.event({ k: 'home' }); const m = w.m, f = w.first, who = LIFE.filter((l) => w.met[l.id]).map((l) => l.name.toLowerCase());
  card(`<h1>Three kits, born in May</h1><div class="maps"><div><span></span>Before you came</div><div><span></span>Now</div></div><p>You laid ${w.placed} sticks and turned ${f.area | 0} square metres of stream into ${m.area | 0} of pond, holding back ${(m.vol - f.vol) | 0} tonnes of water.</p>${who.length ? `<p>Because of that: ${who.join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>` : ''}<p>In thirty years the pond will fill with silt and turn to meadow, and you’ll be long gone. The meadow will still be shaped like your pond.</p>`, [['Stay a while', () => { w.stay(); events(); }], ['Back to the start', () => { mem.save = null; store.set(mem); title(); }, 1]]);
  const s = $('#card').querySelectorAll('.maps span'); s[0].replaceWith(map(w.d0)); s[1].replaceWith(map(w.water.d)); mem.won = (mem.won || 0) + 1; mem.save = null; store.set(mem);
}
function events() {
  for (const e of w.ev) {
    snd.event(e, w); const mine = !e.by || e.by === w.me;
    if (['lay', 'pack', 'washed', 'pull'].includes(e.k)) land.dirty = true;
    if (e.x !== undefined && w.depthAt(e.x, e.y) > 0.1) { if (e.k === 'fell' || e.k === 'crash') for (let i = 0; i < 4; i++) land.ring(e.x + i - 1.5, e.y + (i % 2) - 0.5, 1.6); if (e.k === 'slap') { land.ring(e.x, e.y, 2.2); } if (e.k === 'lay' || e.k === 'mud' || e.k === 'store') land.ring(e.x, e.y, 0.7); }
    if (e.k === 'fell' && e.t.kind !== 'willow') app.shake = Math.max(app.shake || 0, 0.5 / (1 + Math.hypot(e.x - w.me.x, e.y - w.me.y) / 8));
    if (e.k === 'pack' && mine) { app.packed = true; if (!e.hit) say('There were no sticks there to pack it on.', 4); }
    if (e.k === 'creak' && e.t.by === w.me && e.t.kind !== 'willow') say('It’s coming down your way. Move!', 2.4);
    if (e.k === 'fell' && e.wet && e.t.by === w.me && !app.wet) { app.wet = true; say('Into the water. Everything you cut from it will float.', 5); }
    if (e.k === 'bonk') say('That was the tree.', 3);
    if (e.k === 'washed' && w.phase !== 'flood') say(app.washed ? 'The water has pulled a stick out.' : 'The water has pulled a stick out. It runs hardest through the lowest place, so fill that first.', app.washed ? 3 : 7), app.washed = true;
    if (e.k === 'washed' && w.phase === 'flood' && !(app.fw > app.T)) { app.fw = app.T + 25; say('It’s tearing through the low place. Fill it!', 4); }
    if (e.k === 'growl' && e.me) say('Something has seen you. Get to deep water.', 4); if (e.k === 'charge' && e.me) say('Run!', 2);
    if (e.k === 'bitten') say('It got hold of you. You tore loose, dropped everything and slept until dusk.', 6);
    if (e.k === 'dawn' && w.phase === 'night') say('The sky is getting light. Go home soon.', 5); if (e.k === 'floe') say('Ice is coming down.', 4); if (e.k === 'crash') { app.shake = 0.5; say(e.n ? 'The ice has broken a hole in the dam!' : 'The ice slid over the top.', 4); }
    if (e.k === 'gasp') say('You ran out of air and only just got back.', 5); if (e.k === 'mended') say('The sound stops.', 4); if (e.k === 'moon') { say(e.moon === 2 ? 'A month goes by. You wake up. Water is running somewhere.' : 'Another month goes by in the dark.', 6); fade(); }
    if (e.k === 'mate') app.newMate = true; if (e.k === 'sleep') { app.lastDoor = app.lastDoor || w.door; app.lastDoor = w.door; if (document.pointerLockElement) { app.locked = false; app.lapse = true; document.exitPointerLock(); } fade(); }
    if (e.k === 'store' && e.n === FOOD) say('The larder is full.', 4);
    if (e.k === 'night' || e.k === 'flood') { season(); mem.save = w.saved; mem.hist = mem.hist || {}; if (e.k === 'night') mem.hist[w.night] = w.saved; store.set(mem); if (e.k === 'night') plants.dress(app.season); if ((e.news || []).length) snd.event({ k: 'news' }); app.lastRise = 0; fade(); nightCard(e.news); app.yaw = 0.05; app.pitch = 0.3; }
    if (e.k === 'winter') { season(); fade(); zoo.sync(); app.screen = 'card'; app.yaw = 0; app.pitch = 0.85; card(`<h1>Ice</h1>${newsHtml(e.news)}<p>It came in the night, a metre thick. You can’t come up for air anywhere except at home, so go out along the bottom, do what you need to, and get back.</p>`, [['Slip out of the door', play]]); }
    if (e.k === 'over') { season(); fade(); if (e.why === 'home') addKits(); over(); }
  } w.ev.length = 0;
}
function addKits() { for (let i = 0; i < 3; i++) kits.push({ m: new BeaverModel(scene, i % 3, 0.55), b: { w, x: DOOR.x - 1 - i, y: DOOR.y - 0.5, z: 0, a: 0, v: 1, mode: 'swim', under: 0, stun: 0, slap: 0, mouth: null, ph: i * 2 } }); }
function fade() { const d = $('#dark'); d.style.transition = 'none'; d.style.opacity = 1; d.offsetWidth; d.style.transition = ''; d.style.opacity = 0; }

// ---- every frame ----
function camera(dt) {
  const b = w.me, T = app.T; let tx, ty, tz, px, py, pz; const surf = (x, y) => w.topAt(x, y) + w.depthAt(x, y);
  if (app.screen === 'title' || w.phase === 'day' || w.phase === 'over') { const day = w.phase === 'day', a = day ? 3.5 + w.t * 0.045 : 3.75 + Math.sin(T * 0.05) * 0.35, r = day ? 27 : w.phase === 'over' ? 19 : 17, cx = w.phase === 'over' ? 97 : app.screen === 'title' ? 104 : 105, cy = valleyY(cx) + (day ? 0 : 1); px = cx + Math.cos(a) * r; pz = cy + Math.sin(a) * r; py = w.water.H[w.at(DOOR.x, DOOR.y)] + (day ? 14 : 4.2); tx = cx + 4; tz = cy; ty = w.water.H[w.at(DOOR.x, DOOR.y)] + 0.4; app.cut = true; }
  else { const winter = w.phase === 'winter', p = clamp(app.pitch, winter ? 0.6 : -0.02, 1.35), r = app.dist * (winter ? 1.25 : 1); tx = b.x; tz = b.y; ty = Math.max(b.z, winter ? 0 : b.z) + 0.55; px = tx - Math.cos(app.yaw) * Math.cos(p) * r; pz = tz - Math.sin(app.yaw) * Math.cos(p) * r; py = ty + Math.sin(p) * r + 0.35; }
  const floor = surf(px, pz) + 0.45; if (py < floor) py = floor;
  const k = app.cut || !app.cp ? 1 : 1 - Math.exp(-dt * 11); if (!app.cp) { app.cp = new THREE.Vector3(); app.ct = new THREE.Vector3(); } app.cp.lerp(V.set(px, py, pz), k); app.ct.lerp(V.set(tx, ty, tz), k); if (app.screen === 'play' && w.phase !== 'day') app.cut = false;
  cam.position.copy(app.cp); if (app.shake > 0.01) { app.shake *= Math.exp(-dt * 5); cam.position.y += Math.sin(T * 60) * app.shake * 0.12; cam.position.x += Math.sin(T * 47) * app.shake * 0.08; } cam.lookAt(app.ct);
}
function frame(dt) {
  app.T += dt; const T = app.T, run = app.screen === 'play'; wind.value = T; land.wu.uT.value = T;
  if (run) { const i = input(); app.listenOn = app.rmb || down('KeyL'); if (app.listenOn && w.placed > 5) app.heard = true; w.tick(dt, app.bot ? app.bot.think(dt) : i); events(); } else if (app.screen === 'title') { app.wa = (app.wa || 0) + dt; while (app.wa > 0.05) { w.water.step(0.05); app.wa -= 0.05; } }
  app.listen += ((run && app.listenOn ? 1 : 0) - app.listen) * Math.min(1, dt * 6); land.wu.uListen.value = app.listen; land.leaks.forEach((v, i) => { const l = w.leaks[i]; if (l) v.set(l.x, l.y, 0, clamp(Math.sqrt(l.sum) * 0.8, 0.12, 1)); else v.w = 0; });
  for (const r of land.rings) if (r.z >= 0) { r.z += dt; if (r.z > 4) r.z = -1; }
  const b = w.me; if (run && b.mode === 'swim' && b.under < 0.5 && Math.abs(b.v) > 0.4) { app.wk = (app.wk || 0) - dt * Math.abs(b.v); if (app.wk < 0) { app.wk = 0.9; land.ring(b.x + Math.cos(b.a) * 0.4, b.y + Math.sin(b.a) * 0.4, 0.4); } }
  if (run && (b.doing === 'gnaw' || b.doing === 'cut')) { app.ch = (app.ch || 0) - dt; if (app.ch < 0) { app.ch = 0.075; snd.gnaw(); for (let i = 0; i < 2; i++) chips.p.push({ x: b.x + Math.cos(b.a) * 0.62, y: b.z + 0.42, z: b.y + Math.sin(b.a) * 0.62, vx: (Math.random() - 0.5) * 2 - Math.cos(b.a) * 1.2, vy: 1 + Math.random() * 1.4, vz: (Math.random() - 0.5) * 2 - Math.sin(b.a) * 1.2, t: 0, r: Math.random() * 6 }); } }
  const M = new THREE.Matrix4(), E = new THREE.Euler(); chips.p = chips.p.filter((c) => c.t < 0.9).slice(-120); chips.p.forEach((c, i) => { c.t += dt; c.vy -= dt * 7; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; M.makeRotationFromEuler(E.set(c.r + T * 9, c.r, T * 7)); M.setPosition(c.x, c.y, c.z); chips.m.setMatrixAt(i, M); }); chips.m.count = chips.p.length; chips.m.instanceMatrix.needsUpdate = true;
  me.update(b, dt, T); me.root.visible = w.phase !== 'day' && app.screen !== 'title'; mate.root.visible = !!w.mate && w.phase !== 'winter' && w.phase !== 'day'; if (w.mate) mate.update(w.mate, dt, T);
  if (w.wolf) { wolf.visible = w.phase === 'night' || w.phase === 'flood'; wolf.position.set(w.wolf.x, w.topAt(w.wolf.x, w.wolf.y), w.wolf.y); wolf.rotation.y = -w.wolf.a; wolf.userData.ph = (wolf.userData.ph || 0) + dt * w.wolf.v * 3.2; wolf.userData.legs.forEach((l, i) => { l.rotation.z = Math.sin(wolf.userData.ph + [0, 3.1, 3.1, 0][i]) * 0.5 * Math.min(1, w.wolf.v); }); } else wolf.visible = false;
  for (const k of kits) { const q = k.b, a = T * 0.5 + q.ph; q.x = DOOR.x + 6 + Math.cos(a) * (3 + q.ph * 0.4); q.y = DOOR.y - 1 + Math.sin(a) * 2.2; q.a = Math.atan2(Math.cos(a) * 2.2, -Math.sin(a) * 3); const d = w.depthAt(q.x, q.y); q.z = w.topAt(q.x, q.y) + Math.max(0, d - 0.1); q.mode = d > 0.2 ? 'swim' : 'walk'; k.m.update(q, dt, T); k.m.root.visible = w.phase === 'over' || w.free; }
  const fl = (w.phase === 'flood' && w.floe && w.floe.list) || []; floeM.forEach((m, i) => { const f = fl[i]; m.visible = !!f; if (f) { m.position.set(f.x, w.topAt(f.x, f.y) * (f.s < 1 ? 1 : 0) + (f.s < 1 ? 0 : w.lerp(w.water.H, f.x, f.y)) + 0.02 - (1 - f.s) * 0.5, f.y); m.scale.set(f.r, 1, f.r); m.rotation.y = f.a; } });
  larderM.children.forEach((c, i) => { c.visible = i < w.food && w.phase !== 'flood'; }); zoo.update(dt, T, b, land);
  if (w.fresh || app.screen === 'title' || land.dirty) land.fill(); plants.update(false); camera(dt); const foc = app.screen === 'title' || w.phase === 'day' || w.phase === 'over' ? app.ct : V.set(b.x, b.z, b.y).clone(); sky.update(w, dt, T, foc, land); land.wu.uMe.value.set(b.x, b.z, b.y); hud(dt);
  snd.tick(dt, w, w.phase === 'day' || app.screen === 'title' ? { x: app.ct.x, y: app.ct.z, a: 3 } : { x: b.x, y: b.y, a: app.yaw }, app.listen > 0.5, app.screen === 'pause' || app.screen === 'card' && w.phase !== 'over');
  land.reflect(renderer, scene, cam, w.lerp(w.water.H, clamp(foc.x, 5, 150), clamp(foc.z, 5, 105)), [plants.grass, chips.m]); renderer.render(scene, cam);
}
let last = 0; function loop(t) { requestAnimationFrame(loop); if (app.hold) return; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; frame(dt); }
build(mem.save ? World.load(mem.save) : new World({ seed: 7 })); title(); $('#dark').style.opacity = 0; requestAnimationFrame(loop);
window.TRICKLE = { app, frame, build, play, World, Helper, K, get w() { return w; }, get land() { return land; }, renderer, title, size, cam };
