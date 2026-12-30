// Carriage: a first-class compartment on a train that never stops, and a Game Boy to play.
import * as THREE from '../vendor/three.module.js';
import './cells.js';
import { buildRoom } from './room.js';
import { buildWorld, loadGround, loadTrees } from './world.js';
import { buildTrain, carAt, carFront, CX } from './train.js';
import { loadSky } from './sky.js';
import { makeGameBoy } from './handheld.js';
import { CARTS } from './gameboy.js';
import { ask } from './ahead.js';
import { painted } from './tex.js';
import { Sound } from './audio.js';
import { makeRealSounds } from './real-sounds.js';
import { crossT } from './walkmap.js';
import { makeTV } from './tv.js';
import { makeReflections } from './reflections.js';
import { L_ROOM, L_HAND, L_OUT, setLayer } from './layers.js';
import { Post } from './post.js';
import { Passes, within } from './passes.js';
import { Library } from './library.js';
import { makeJune } from './june.js';
import { makeCast } from './cast.js';
import { outside as outOfWindow } from './outside.js';
import { layTables } from './places.js';
import { castFurniture } from './cast-furniture.js';
import { buildUse } from './use.js';
import { Weather, WX_U, STATES } from './weather.js';
import { makeYou } from './you.js';
import { makePurse } from './purse.js';
import { makeRatings } from './ratings.js';
import { makeOutings } from './outings.js';
import { makeDealings } from './dealings.js';
import { makeCinema } from './cinema.js';
import { makeTinyBand } from './band.js';
import { makeCases } from './cases.js';
import { makeCamera } from './photo.js';
import { makeDarkroom } from './darkroom.js';
import { makeLook } from './photo-look.js';
import { makePhotoTalk } from './photo-talk.js';
import { PHOTO, print } from './photo-store.js';
import { makeJourney } from './journey.js';
import { makeSleepers } from './sleepers.js';
import { makeToy } from './toy.js';
import { makeScope } from './scope.js';
import { makeComputer } from './old-computer.js';
import { makeTypewriter } from './typewriter.js';
import { makeOwnBooks } from './own-books.js';
import { makeMice } from './mice.js';
import { makeCats, CATS } from './cats.js';
import { settings, pauseMenu } from './settings.js';
import { voices } from './voices.js';
import { hold, steady } from './mouse.js';
import { makeFullScreen } from './full-screen.js';
import { early, makeOpening } from './opening.js';
import { clamp, damp, lerp, soft, wrap } from './util.js';

const $ = (id) => document.getElementById(id);
// (nothing's said while it loads: a line grows. The last few steps are the slow ones)
let steps = 0; const status = (s) => { $('loadmsg').textContent = s + '…'; $('bar').style.transform = `scaleX(${1 - Math.exp(-(++steps) / 14)})`; };
// wait for the next frame, or a moment if the tab is in the background (frames stop there)
const nextFrame = () => new Promise((r) => {
  let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(go); setTimeout(go, 120);
});

// ---------- renderer, cameras ----------
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(52, 1, 0.012, 40); cam.rotation.order = 'YXZ';
const farCam = new THREE.PerspectiveCamera(52, 1, 0.5, 16000); farCam.rotation.order = 'YXZ';
scene.add(cam);
const post = new Post(renderer), passes = post.passes = new Passes(scene, renderer);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  cam.aspect = farCam.aspect = w / h; cam.updateProjectionMatrix(); farCam.updateProjectionMatrix();
  post.setSize(w, h, renderer.getPixelRatio());
}
addEventListener('resize', resize);

let room, train, world, snd, shine;      // shine: the reflections (reflections.js)
let hand = null;         // the Game Boy, in your hands or on the table (handheld.js)
let tv = null;           // the games car's console, and sitting at it (tv.js)
let tables = null, use = null;          // everything else on the train you can use: doors, blinds, seats, food, games (use.js)
let lib = null;          // the library car's books (library.js): lib.reading while one is open in your hands
let cast = null;         // the crew and the pianist (cast.js)
let wife = null;         // your wife, June, who keeps her own day on the train (june.js)
let toy = null;          // the toy train in the games car, which is this train (toy.js)
let scope = null;        // the big telescope at the back of the train (scope.js)
let computer = null;     // the old computer you can write programs on, in the same car (old-computer.js)
let books = null;        // the books you make yourself, and where you've put them (own-books.js)
let typewriter = null;   // the typewriter you write them on, in the library car (typewriter.js)
let mice = null;         // the tunnels all round the train, and being a mouse in them (mice.js)
let cats = null;         // the two cats (cats.js)
let cases = null;        // everybody's suitcases (cases.js)
let photo = null, dark = null, look = null, photoTalk = null;      // the camera, the darkroom, your prints, and giving them away (photo.js, darkroom.js, photo-look.js, photo-talk.js)
let cinema = null;       // the pictures, in the picture car (cinema.js)
let band = null;         // the tiny orchestra in the bar car's piano, from nine (band.js)
let crash = null, skyArt = null, laid = null;      // the train crash, once it has begun (crash.js), and what it needs from here
let film = null, dawn = 0.35;       // the film before the game (opening.js); how dark the picture is until you begin
let inTunnel = 0;
const you = makeYou((a, b) => toast(a, b));       // your energy, and what you've had to drink (you.js)
// how long till the crash (journey.js): not while you're a mouse, or have let go of the game
const journey = makeJourney({ day: () => (wife ? wife.mem.day : 0), hour: () => hours, clear: () => started && locked && !(mice && mice.on) && !(cards && cards.on), crash: () => setOff() });
const purse = makePurse(), ratings = makeRatings(); let outings = null, dealings = null, cards = null;       // your money; how good everybody is at chess and cards; who's away from their day to play you
const tmpV = new THREE.Vector3(), handsFree = () => !hand || hand.G.at === 'table', reading = () => !!(lib && lib.reading), atTV = () => !!(tv && tv.on);
// something that has you, and your keys: a book, a menu, a machine, somebody talking
const busy = () => reading() || !!(use && use.busy()) || !!(mice && mice.on) || !!(band && band.on), free = () => handsFree() && !atTV() && !busy();

// ---------- player ----------
const P = { x: -0.45, z: 1.55, yaw: -0.65, pitch: -0.12, eye: 1.62, mode: 'walk', seat: null, bob: 0, stepAcc: 0, sit: 0, sitFrom: null };
const keys = new Set();
// the weather: changes by itself; ?weather=rain (or snow, fog, overcast, cloudy, fair, clear, drizzle) starts in it
const wqs = new URLSearchParams(location.search).get('weather');
const weather = new Weather(STATES[wqs] ? wqs : 'fair');
let locked = false, started = false, hours = 16.7, travelAbs = 0, speed = 31, speedHold = null, glassMat = null;

// ---------- interaction ----------
const ray = new THREE.Raycaster(); ray.layers.enableAll();
const actMap = new Map();
let acts = [], focus = null, pickAt = 0, seatActs = null;
// your compartment's seats: an invisible box round each, a little larger than the furniture
function roomSeats() {
  return room.seats.map((s) => {
    const big = s.name === 'daybed';
    const m = new THREE.Mesh(new THREE.BoxGeometry(big ? 0.8 : 0.74, 1.1, big ? 0.7 : 0.74), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.copy(s.near); m.position.y = 0.55; if (big) m.position.x += 0.02;
    scene.add(m);
    return { obj: m, reach: 1.9,
      label: () => P.mode === 'sit' ? null : (s.name === 'daybed' ? 'sit on the daybed' : 'sit in the armchair'),
      use: () => sitDown(s) };
  });
}
function registerActs() {
  acts = [...room.act, ...(seatActs = seatActs || roomSeats())];
  if (tv) acts.push(...tv.acts());
  if (lib) acts.push(...lib.acts);
  if (books) acts.push(books.act);
  if (use) acts.push(...use.acts);
  if (wife) acts.push(wife.act);
  if (cast) acts.push(...cast.acts());
  if (mice) acts.push(...mice.acts);
  if (cats) acts.push(...cats.acts());
  acts.push(...hand.acts());
  actMap.clear();
  for (const a of acts) { actMap.set(a.obj, a); if (a.extra) for (const e of a.extra) actMap.set(e, a); }
}
function findAct() {
  ray.setFromCamera({ x: 0, y: 0 }, cam); ray.far = 2.2;
  const hits = ray.intersectObjects([...(room.group.visible ? room.feel : []), ...hand.targets,
    ...acts.filter((a) => !a.obj.parent || a.obj.parent === scene).map((a) => a.obj), ...(use ? use.targets() : [])], true);
  // a book of yours comes first, whatever it's lying on
  {
    const a = books.act, h = hits.find((q) => { let o = q.object; while (o && o !== a.obj) o = o.parent; return o; });
    if (h && h.distance <= a.reach && !use.occluded(h.point)) { a.pick(h); if (a.label()) return a; }
  }
  // so does a cat
  { const q = cats && cats.under(hits); if (q && q.h.distance <= q.act.reach && !use.occluded(q.h.point) && q.act.label()) return q.act; }
  for (const h of hits) {
    let o = h.object;
    while (o && !actMap.has(o)) o = o.parent;
    // look through glass (but not a glass you can pick up)
    if (h.object.material && h.object.material.transparent && (h.object.material.opacity < 0.3 || h.object.material.blending === THREE.AdditiveBlending) && !o) continue;
    if (o) { const a = actMap.get(o); if (a.pick) a.pick(h); if (h.distance <= a.reach && !(a.occl && use.occluded(h.point)) && a.label()) return a; }
    // seats' boxes are invisible: let a hit on furniture fall through to the box behind it
    if (!h.object.material || h.object.material.visible !== false) {
      if (!o) {
        const box = hits.find((q) => actMap.has(q.object) && q.distance - h.distance < 0.5);
        if (box) { const a = actMap.get(box.object); if (box.distance <= a.reach && a.label()) return a; }
        return null;
      }
    }
  }
  return null;
}

// ---------- doing things ----------
// the sound, once: made for the film, or when you begin. The recordings are told each frame who's about you, and what you can't see for a wall
// (the compartment's own walls and door aren't among the train's: use.occluded doesn't know of them)
const walled = (me) => { const c = cam.position, hit = (b) => crossT(c.x, c.z, me.x, me.z, b) >= 0; return Math.abs(c.z) < 12 && (room.solid.slice(0, 6).some(hit) || (room.door.k < 0.5 && hit(room.door.box))); };
const makeSound = () => {
  if (snd) return snd; snd = new Sound(); voices.start(snd); const folk = [], met = new Map();
  const note = (id, me, asleep) => { let f = met.get(id); if (!f) met.set(id, f = { me, asleep, behind: () => !!use && (use.occluded(me) || walled(me)) }); folk.push(f); };
  const about = { P, folk, hours: 0, elsewhere: false, drowsy: 0 };
  snd.real = makeRealSounds(snd, () => {
    folk.length = 0; if (cast) for (const c of cast.cast) note(c.id, c.me, () => c.me.asleep); if (wife) note('june', wife.me, () => wife.me.pose === 'lie');
    about.hours = hours; about.elsewhere = !!(mice && mice.on) || !!(crash && crash.on); about.drowsy = use && use.sleeping ? 1 : 0; about.hush = cinema ? cinema.hush : 0; about.lower = band ? band.hush : 0; return about;
  });
  return snd;
};
const sfx = (k) => snd && snd.sfx(k);
function toast(text, sub) {
  const t = $('toast'); t.innerHTML = text + (sub ? `<small>${sub}</small>` : ''); t.classList.add('on');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600);
}
function sitDown(s) { P.mode = 'sit'; P.seat = s; P.sitFrom = { x: P.x, z: P.z, eye: P.eye, yaw: P.yaw, pitch: P.pitch }; P.sit = 0; sfx('sit'); }
function standUp() {
  if (P.mode !== 'sit') return;
  const s = P.seat; P.mode = 'walk';
  // stand up a step in front of the seat
  const fx = -Math.sin(s.yaw), fz = -Math.cos(s.yaw);
  // (a machine or a bed says where you get off)
  if (s.stand) { P.x = s.stand.x; P.z = s.stand.z; } else { P.x = s.eye.x + fx * 0.45; P.z = s.eye.z + fz * 0.45; }
  P.eye = s.eye.y; collide();
  P.seat = null; sfx('sit');
}

// ---------- input ----------
addEventListener('keydown', (e) => {
  if (!started || e.target.tagName === 'INPUT') return;
  if (fullScreen.paused(e)) return;
  // (small, in the tunnels)
  if (mice && mice.on) { if (e.code !== 'Escape') e.preventDefault(); if (!e.repeat) mice.key(e); keys.add(e.code); if (snd) snd.a.resume(); return; }
  if (band && band.on) { if (e.code !== 'Escape') e.preventDefault(); band.key(e); if (/^(Key[WASD]|Arrow)/.test(e.code)) keys.add(e.code); return; }       // (leaning in to the piano)
  if (cast && cast.key(e)) { e.preventDefault(); return; }
  if (wife && wife.key(e)) { e.preventDefault(); return; }             // talking to June: the numbers choose, E goes on
  const pad = atTV() && !busy() && tv.takes(e.code);             // (at the console its buttons come first: not the camera, nor a book you carry)
  if (use && !pad && use.key(e)) { if (snd) snd.a.resume(); return; }        // a menu open, the piano, shuffleboard, a sip
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.code)) e.preventDefault();
  if (e.repeat) { keys.add(e.code); return; }
  keys.add(e.code);
  if (snd) snd.a.resume();
  if (lib && !pad && lib.key(e.code)) { updateHelp(); return; }          // a book open in your hands (or R to open the one you carry)
  if (atTV()) { tv.key(e.code); return; }
  if (hand.key(e.code)) return;
  if (e.code === 'KeyE' && focus) focus = findAct();              // (as you're looking now)
  if (e.code === 'KeyE' && focus) {
    const r = focus.use();
    if (r === 'door') snd.sfx('blind');
    else if (focus.obj && focus.obj.parent === room.group && !room.seats.includes(focus)) snd.sfx(focus.sound || 'switch');
  }
  else if ((e.code === 'Space' || e.code === 'KeyE' || e.code === 'KeyQ') && P.mode === 'sit') standUp();
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (use) use.keyUp(e); if (tv) tv.keyUp(e.code); });
addEventListener('blur', () => { keys.clear(); if (tv) tv.ps.releaseAll(); });
addEventListener('mousemove', (ev) => {
  if (!locked) return;
  const e = steady(ev);
  if (mice && mice.mouse(e)) return;
  if (use && use.mouse(e)) return;           // the pointer on a menu, or aiming a puck
  const s = 0.0022 * settings.mouse * (photo ? photo.slow() : 1) * (cinema ? cinema.slow() : 1); if (cinema) cinema.mouse(e);
  if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) facing.free = true;
  P.yaw -= e.movementX * s; P.pitch = clamp(P.pitch - e.movementY * s, -1.45, 1.45);
  hand.sway(e);
});
addEventListener('wheel', (e) => {
  if (cast && cast.wheel(e) || wife && wife.wheel(e) || photo && photo.wheel(e)) return;
  if (atTV()) tv.wheel(e); else if (hand) hand.wheel(e);
}, { passive: true });
canvas.addEventListener('click', () => { if (started && !locked) lockPointer(); else if (photo && photo.up) photo.take(); else if (!(cast && cast.click()) && wife) wife.click(); });
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  $('paused').classList.toggle('hidden', locked || !started);
});
pauseMenu(lockPointer, voices.loud, (v) => { if (score) score.loud(v); if (mice) mice.music.loud(v); if (crash && crash.score) crash.score.loud(v); });
const fullScreen = makeFullScreen($('full'), canvas);

const talking = () => !!((wife && wife.busy()) || (cast && cast.busy()));
function updateHelp() {
  let h;
  if (mice && mice.on) { $('help').innerHTML = mice.help(); return; }
  if (band && band.on) h = band.help();
  else if (reading()) h = lib.help();
  else if (atTV()) h = tv.helpNow();
  else if (hand && hand.G.swap) h = hand.helpNow();
  else if (talking()) h = '<b>wheel</b> or <b>W</b> <b>S</b> move &nbsp; <b>click</b> or <b>E</b> choose, go on &nbsp; <b>Page Up</b> look back &nbsp; <b>Q</b> leave it';
  else if (handsFree() && use && use.helpNow() !== null) h = use.helpNow();
  else if (hand && hand.helpNow() !== null) h = hand.helpNow();
  else h = '<b>WASD</b> walk &nbsp; <b>hold Shift</b> run &nbsp; <b>mouse</b> look &nbsp; <b>E</b> use &nbsp; <b>Space</b> stand up &nbsp; <b>hold C</b> crouch &nbsp; <b>hold T</b> let the hours pass';
  if (lib && lib.carrying && !lib.reading && handsFree() && !atTV()) h = (h ? h + '<br>' : '') + lib.carryHelp();
  if (books && books.carrying && !reading() && handsFree() && !atTV() && !busy() && !talking()) h = (h ? h + '<br>' : '') + books.carryHelp();
  $('help').innerHTML = h;
}

// ---------- the crash ----------
// it can begin at any moment once you're aboard; from then on it runs in place of a frame (crash.js, fetched only when it's wanted).
// To try it: put ?crash on the end of the address, and press K when you're ready. (Without that there's no key for it)
async function setOff() {
  if (crash || setOff.on || !started || film) return; setOff.on = true;
  if (photo) { photo.raise(false); dark.shut(); look.shut(); cases.drop(); cinema.stop(); } if (band) band.stop();
  try {
    const { makeCrash } = await import('./crash.js');
    crash = makeCrash({ C: window.CARRIAGE, farCam, passes, collide, sky: skyArt, tables: () => laid, snd,
      now: () => ({ t, speed, hours, travelAbs, inTunnel, exposure: frame.exp || 1, wet: frame.wet || 0, drops: room.winDrops.some((d) => d.visible) }) });
  } catch (err) { console.warn('no crash:', err); setOff.on = false; }
}
if (new URLSearchParams(location.search).has('crash')) {
  import('./crash.js').catch(() => {});
  addEventListener('keydown', (e) => { if (e.code === 'KeyK' && started && !setOff.on) { e.stopImmediatePropagation(); setOff(); } }, true);
}

// ---------- movement ----------
function collide() {
  const r = 0.22;
  const boxes = [...train.solidsNear(P.z), ...(Math.abs(P.z) < 12 ? room.solid : [])];
  if (room.door.k < 0.85) boxes.push(room.door.box);
  if (use) boxes.push(...use.solids());
  if (wife) boxes.push(...wife.solids());
  if (cast) boxes.push(...cast.solids()); if (cases) boxes.push(...cases.solids());
  for (const [a, b, c, d] of boxes) {
    const nx = clamp(P.x, a, c), nz = clamp(P.z, b, d), dx = P.x - nx, dz = P.z - nz, l = Math.hypot(dx, dz);
    if (l < r) {
      if (l > 1e-5) { P.x = nx + dx / l * r; P.z = nz + dz / l * r; }
      else {
        const o = [P.x - a, c - P.x, P.z - b, d - P.z], m = Math.min(...o);
        if (m === o[0]) P.x = a - r; else if (m === o[1]) P.x = c + r; else if (m === o[2]) P.z = b - r; else P.z = d + r;
      }
    }
  }
}
function move(dt) {
  you.still();
  if (P.mode === 'sit') {
    P.sit = Math.min(1, P.sit + dt * 2.2);
    const s = P.seat, k = soft(P.sit);
    P.x = lerp(P.sitFrom.x, s.eye.x, k); P.z = lerp(P.sitFrom.z, s.eye.z, k); P.eye = lerp(P.sitFrom.eye, s.eye.y, k);
    if (P.sit < 1) {        // turn to face the way the seat faces as you sit
      P.yaw = P.sitFrom.yaw + wrap(s.yaw - P.sitFrom.yaw) * k; P.pitch = lerp(P.sitFrom.pitch, s.pitch, k);
    }
    // keep the head turned roughly the way the seat faces
    P.yaw = s.yaw + clamp(wrap(P.yaw - s.yaw), -1.9, 1.9);
    const go = ['KeyW', 'KeyS', 'KeyA', 'KeyD'].some((c) => keys.has(c));
    if (go && handsFree() && !atTV() && !reading() && P.sit >= 1 && !P.seat.keep) standUp();
    return;
  }
  const crouch = keys.has('KeyC') && handsFree();         // hold C to crouch: the low shelves, under tables
  P.eye = damp(P.eye, crouch ? 1.0 : 1.62, 7, dt);
  if (!handsFree() || busy() || talking()) return;
  let fx = 0, fz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) fz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) fz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) fx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) fx += 1;
  const l = Math.hypot(fx, fz);
  if (l > 0) {
    fx /= l; fz /= l;
    const sp = you.pace(crouch, keys.has('ShiftLeft') || keys.has('ShiftRight')) * dt, a = P.yaw + you.veer(), c = Math.cos(a), s = Math.sin(a);
    const ox = P.x, oz = P.z;
    P.x += (fx * c + fz * s) * sp; P.z += (-fx * s + fz * c) * sp;
    collide();
    const moved = Math.hypot(P.x - ox, P.z - oz);
    if (moved < sp * 0.3) you.still();                          // (running at a wall isn't running)
    P.bob += moved * lerp(7.5, 4.4, you.runK); P.stepAcc += moved;
    if (P.stepAcc > lerp(0.62, 1.05, you.runK)) { P.stepAcc = 0; snd.sfx('step', you.runK); }
  }
}

function lockPointer() { hold(canvas); fullScreen.go(); }

// ---------- boot ----------
async function boot() {
  // (sent for now, used further down: they come while the train's being built)
  const outside = Promise.all([loadSky(), loadGround(), loadTrees()]); outside.catch(() => {});
  const straightIn = location.hash === '#auto'; if (!straightIn) early();
  ask((new URLSearchParams(location.search).get('lib')
    || '../carriage-library/') + 'catalogue.json', 'people/wife.person', 'people/anims.bin', ...CARTS.map((c) => c.file), ...CATS.map((id) => `cats/${id}.cat`));
  status('waking the renderer'); await nextFrame();
  resize();
  room = buildRoom(scene, status); await nextFrame();
  // the compartment's lamps live at the top of the scene, so its furniture can be hidden while you're far off
  scene.updateMatrixWorld(true); for (const l of room.roomLights) scene.attach(l);
  room.lampLight.shadow.camera.far = 6;
  train = buildTrain(scene, room.M, status, castFurniture); await nextFrame();
  toy = makeToy({ scene, train, room, post, renderer, P, cam, cast: () => cast, june: () => wife, freeHands: () => use.freeHands(), play: (k) => use.play(k) });
  scope = makeScope({ scene, toast, train, renderer, exposure: () => frame.exp || 1, P, weather, getHours: () => hours,
    setHours: (h) => { hours = h; }, freeHands: () => use.freeHands(), fx: () => use.fx });
  computer = makeComputer({ ratings, journey, train, P, sitDown, standUp, scope, weather, exposure: () => frame.exp || 1, getHours: () => hours,
    speed: () => speed, cast: () => cast, june: () => wife, taken: (s) => (cast ? cast.inSeat(s) : null), snd: () => snd,
    fx: () => use.fx, use: () => use, freeHands: () => use.freeHands(), say: toast, help: () => updateHelp() });
  books = makeOwnBooks({ scene, train, room, cam, P, lib: () => lib, free: () => started && locked && free() && !hand.G.swap
    && !talking(), handsFull: () => !handsFree() || atTV() || busy(),
    say: toast, help: () => updateHelp(), fx: () => use.fx });
  typewriter = makeTypewriter({ train, P, sitDown, standUp, snd: () => snd, say: toast, help: () => updateHelp(), freeHands: () => use.freeHands() }, books);
  if (train.tv) tv = makeTV({ scene, train, cam, P, toast, sfx, help: updateHelp, sitDown, standUp, collide, handsFree });
  status('shelving the books'); await nextFrame();
  try {
    lib = new Library(scene, train, cam);
    lib.handsFull = () => !!books.carrying; lib.toast = toast; lib.sfx = sfx; lib.toCard = (t) => renderer.initTexture(t); lib.onChange = updateHelp;
    await lib.load();
  } catch (err) { console.warn('the library stays shut:', err.message); }      // (it can still open a book of your own)
  status('laying the line'); await nextFrame();
  status('fetching the sky'); await nextFrame();
  const [sky, ground, trees] = await outside, assets = { sky, ground, trees }; skyArt = sky;
  world = buildWorld(scene, assets, renderer); setLayer(world.world, L_OUT); setLayer(world.sky, L_OUT);
  world.world.traverse((o) => { if (o.material) o.material.envMapIntensity = 0; });
  world.hemi.layers.set(L_OUT);
  scene.traverse((o) => {
    if (o.isLight && o !== world.hemi) { if (o.userData.indoor) { o.layers.set(L_ROOM); o.layers.enable(L_HAND); } else o.layers.enableAll(); }
  });
  world.sun.layers.enableAll();
  // (nothing outside your compartment can stand between its lamp and anything the lamp lights)
  passes.shade(room.lampLight, (z, k, x) => (k ? k === 16 : z === null || (Math.abs(z) < 3.6 && x > -2.4)), () => room.lights.lamp && room.group.visible);
  passes.shade(world.sun, within(() => P.z, 11), () => world.sun.intensity > 0.001); passes.peep = train.peep; passes.gates = train.shut;
  status('finding the Game Boy'); await nextFrame();
  hand = await makeGameBoy({ scene, cam, room, keys, toast, sfx, help: updateHelp, freeHands: () => use && use.freeHands() });
  shine = makeReflections(renderer, scene, room);
  room.group.traverse((o) => { if (o.material && o.material.userData && o.material.userData.isWindow) glassMat = o.material; });
  outings = makeOutings({ cast: () => cast, june: () => wife, train, getHours: () => hours });
  use = buildUse(scene, train, room,
    { band: () => band, cards: () => cards, photo: () => photo, dark: () => dark, look: () => look, cinema: () => cinema, cases: () => cases || { on: false }, talking: () => talking(), you, toy, scope, computer, typewriter, books, taken: (s) => (cast ? cast.inSeat(s) : null), met: (id) => !!(cast && cast.knows(id)), P, cam, purse, ratings, outings, cast: () => cast, june: () => wife,
      keys, sitDown, standUp, toast, snd: () => snd, getHours: () => hours, setHours: (h) => { hours = h; },
      help: () => updateHelp() });
  cards = makeSleepers({ ratings, outings, purse, fx: () => use.fx, toast, day: () => (wife ? wife.mem.day : 1), knows: (id) => id === 'june' || !!(cast && cast.knows(id)), help: () => updateHelp(),
    // (what's going by when you begin is what's really going by)
    outside: () => (inTunnel > 0.5 ? 'tunnel' : { fog: 'fog', mist: 'fog', snow: 'snow', storm: 'thunder', thunder: 'thunder' }[weather.name] || (speed < 2 ? 'station' : weather.name === 'clear' && (hours > 21 || hours < 4) ? 'moon' : 'fields')) });
  cinema = makeCinema({ train, P, scene, snd: () => snd, fx: () => use.fx, say: toast, menu: use.food.menu, exposure: () => frame.exp || 1, help: () => updateHelp() });
  band = makeTinyBand({ train, scene, P, keys, snd: () => snd, hours: () => hours, day: () => (wife ? wife.mem.day : 1), act: use.act, hitBox: use.hitBox, running: () => you.runK, elsewhere: () => !!(mice && mice.on) || !!(crash && crash.on) || !!(use && use.sleeping), help: () => updateHelp() });
  look = makeLook({ fx: () => use.fx, say: toast, help: () => updateHelp(), changed: () => dark.changed() });
  dark = makeDarkroom({ train, scene, cam, P, use: () => use, snd: () => snd, fx: () => use.fx, say: toast, look, day: () => (wife ? wife.mem.day : 1), exposure: () => frame.exp || 1, talking: () => talking(), help: () => updateHelp() });
  photo = makeCamera({ train, scene, cam, P, use: () => use, cast: () => cast, june: () => wife, snd: () => snd, fx: () => use.fx, say: toast, hours: () => hours, day: () => (wife ? wife.mem.day : 1), weather: () => weather.name, tunnel: () => inTunnel > 0.5, exposure: () => frame.exp || 1, help: () => updateHelp(), talking: () => talking() });
  photoTalk = makePhotoTalk({ cast: () => cast, june: () => wife, changed: () => dark.changed() });
  cases = makeCases({ prints: (id) => photoTalk.given(id).map((p) => ({ id: p.id, get: () => print(p, 760) })), scene, train, cam, P, use: () => use, cast: () => cast, june: () => wife, snd: () => snd, day: () => (wife ? wife.mem.day : 1), talking: () => talking(), help: () => updateHelp() });
  dealings = makeDealings({ photo: () => photoTalk, outings, ratings, purse, use: () => use, toast, P, standUp, sitDown, day: () => (wife ? wife.mem.day : 1), cards: () => cards });
  mice = makeMice({ scene, train, renderer, post, cam, P, keys, settings, collide, cast: () => cast, june: () => wife, snd: () => snd, help: updateHelp,
    started: () => started, running: () => locked, free: () => locked && free() && !hand.G.swap && !talking(), freeHands: () => use.freeHands() });
  status('your wife is getting ready'); await nextFrame();
  try {
    const ctx = { scene, train, room, use, P, cam, renderer, outings, purse, ratings, dealings: () => dealings, getHours: () => hours, getWeather: () => weather.name, getTunnel: () => inTunnel > 0.5,
      busy: () => !free(), sfx, onTalk: updateHelp, getOutside: (z) => outOfWindow(world, z),
      you: () => { const y = new Set(); y.add(P.mode === 'sit' ? 'sitting' : 'standing'); if (keys.has('KeyC') && P.mode !== 'sit') y.add('crouching');
        if ((lib && lib.carrying !== null) || (books && books.carrying)) y.add('book');
        if (hand.G.at === 'hand') y.add('gameboy');
        if (use.holding()) y.add('food');
        if (use.dripping()) y.add('wet');
        if (keys.has('KeyT') && !atTV()) y.add('fast'); for (const s of you.states()) y.add(s); return y; } };
    try { cast = await makeCast({ ...ctx, june: () => wife, snd: () => snd, band: () => band }); } catch (err) { console.warn('no crew:', err); cast = null; }
    wife = await makeJune({ ...ctx, quiet: () => !!(cast && cast.busy()), cast: () => cast, snd: () => snd, bookTitle: () => (lib && lib.carrying !== null ? lib.books[lib.carrying].w.title : books && books.carrying ? books.carrying.title || (books.title && books.title()) : null), fov: () => cam.fov });
    tables = layTables(scene, train); laid = scene.children[scene.children.length - 1];
  } catch (err) { console.warn('she missed the train:', err); wife = null; }
  status('letting the cats out'); await nextFrame();
  try {
    cats = await makeCats({ scene, train, room, P, cam, cast: () => cast, june: () => wife, snd: () => snd, getHours: () => hours, running: () => you.running,
      dark: () => 1 - THREE.MathUtils.smoothstep(hours, 5.5, 8) * (1 - THREE.MathUtils.smoothstep(hours, 16.5, 19.5)) });
  } catch (err) { console.warn('no cats:', err); cats = null; }
  registerActs();
  // (the film's made ready beside the rest)
  const making = straightIn ? null : makeOpening({ renderer, post, getSound: makeSound }); if (making) making.catch(() => {});
  status('warming the compartment'); await nextFrame();
  // compile everything once before the doors open
  placeCamera(0, { x: 0, y: 0, z: 0 }, 0);
  world.update(0.016, 0, { speed, hours, wx: weather, anchor: tmpV.set(0, 1, 0), pz: 0, shadowR: 3.8 });
  train.update(0.016, P, cam.position, 1, 0);
  shine.refresh(1, new THREE.Color(0.6, 0.7, 0.9), 0);
  await post.prepare(scene, passes, cam, farCam);
  await painted();
  if (!straightIn) try {
    film = await making; await film.rehearse(nextFrame);
  } catch (err) { console.warn('no film:', err); film = null; }
  // a page is silent until it's clicked on, and the film has music: one word in the dark, and a click or a key starts it (#look: straight in, for tests)
  if (film && location.hash !== '#look') await asked();
  frame(performance.now());
  $('loading').classList.add('hidden');
  if (straightIn) { dawn = 0; begin(); return; }
  $('start').classList.remove('hidden');
  if (!film) { $('start').classList.add('named', 'ready'); return; }
  score = film.roll(() => $('start').classList.add('named'), (skipped) => {
    // the platform melts into your compartment (or, if you skipped it, that comes up out of the dark)
    if (skipped) dawn = 1; else { post.keep(); melting = 1; }
    film.drop(); film = null; frame.exp = 0;
    setTimeout(() => $('start').classList.add('ready'), skipped ? 900 : 2600);
  });
}
let melting = 0, score = null;      // (the film's music, which rings on after it: score.js)
const asked = () => new Promise((go) => {
  const box = $('loading'), yes = (e) => { if (e.type === 'keydown' && (e.repeat || e.ctrlKey || e.altKey || e.metaKey || /^(Tab|Shift|Control|Alt|Meta|Escape|F\d+)/.test(e.key))) return; box.removeEventListener('click', yes); removeEventListener('keydown', yes); box.classList.remove('asking'); makeSound().a.resume(); go(); };
  box.classList.add('asking'); box.addEventListener('click', yes); addEventListener('keydown', yes);
});
// a click or a key during the film goes straight to the name
for (const e of ['keydown', 'pointerdown']) addEventListener(e, (ev) => { if (film && film.on && !ev.repeat) { film.skip(); if (snd) snd.a.resume(); } });
async function begin() {
  if (started) return;
  started = true; document.body.classList.remove('film');
  $('start').classList.add('gone'); setTimeout(() => $('start').classList.add('hidden'), 1300);
  makeSound(); snd.a.resume(); if (score) score.fade(4);
  if (cast) cast.board(() => registerActs());
  updateHelp();
  lockPointer();
  try { await hand.start(snd); } catch (err) { console.warn('the Game Boy won\'t start:', err); }      // (the rest of the train doesn't wait for it)
  updateHelp();
}
$('start').addEventListener('click', () => { if ($('start').classList.contains('ready')) begin(); });

// ---------- the loop ----------
let last = 0, t = 0, shade = 1;
const shake = { x: 0, z: 0 };
const fwd = new THREE.Vector3(), up = new THREE.Vector3(), gbPos = new THREE.Vector3(), skyCol = new THREE.Color();
// when you start talking, the view leans in a little and their face comes to a good height over the words, and again if they
// sit up or lie back; once you move the mouse you look where you like. k: how far in, 0 to 1; t: seconds left of finding their face
const facing = { k: 0, t: 0, who: null, free: false }, LEAN = 12;
function faceThem(dt) {
  const box = cast && cast.busy() ? cast.box : wife && wife.busy() ? wife.box : null, who = box && box.with;
  if (who !== facing.who) { facing.who = who; facing.free = false; facing.t = who ? 1.6 : 0; document.body.classList.toggle('talking', !!who); }
  facing.k += ((who ? 1 : 0) - facing.k) * (1 - Math.exp(-2.6 * dt)); if (!who || facing.free) return;
  who.person.bones.Head.getWorldPosition(tmpV);
  const dx = tmpV.x - P.x, dz = tmpV.z - P.z, k = 1 - Math.exp(-3 * dt), a = Math.atan2(-dx, -dz) - P.yaw, turn = Math.atan2(Math.sin(a), Math.cos(a)),
    nod = clamp(Math.atan2(tmpV.y + 0.075 - P.eye, Math.hypot(dx, dz)) - THREE.MathUtils.degToRad(cam.fov) * 0.2, -1.2, 1.2) - P.pitch;
  if ((facing.t -= dt) < 0) { if (Math.abs(turn) + Math.abs(nod) < 0.16) return; facing.t = 1.2; }
  P.yaw += turn * k; P.pitch += nod * k;
}
// the line under the dot in the middle of the picture
let said = '';
function say(html) { if (html !== said) $('prompt').innerHTML = said = html; }
function setFov(fov) {
  if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = farCam.fov = fov; cam.updateProjectionMatrix(); farCam.updateProjectionMatrix(); }
}
function placeCamera(dt, jolt, sway) {
  const bob = P.mode === 'walk' ? Math.sin(P.bob) * (0.018 + 0.014 * you.runK) : 0;
  cam.position.set(P.x + (jolt.x || 0), P.eye + bob + jolt.y, P.z + (jolt.z || 0));
  const z = tv ? tv.lean() : 0, calm = 1 - 0.85 * z;      // (closer in, the train rocks the picture less and the view settles on the middle of the screen)
  const [yaw, pitch] = tv ? tv.aim(P.yaw, P.pitch) : [P.yaw, P.pitch];
  cam.rotation.set(pitch + jolt.p * calm, yaw + (jolt.yaw || 0) * calm, sway * calm);
  if (toy) toy.place(cam);
  if (use) use.boards.place(cam); if (cases) cases.place(cam); if (dark) dark.place(cam);
  if (scope) scope.place(cam);
  if (computer) computer.place(cam);
  if (typewriter) { typewriter.place(cam); books.place(cam); }
  if (band) band.place(cam);
  if (mice) mice.place(cam);
  cam.updateMatrixWorld();
  farCam.position.copy(cam.position); farCam.quaternion.copy(cam.quaternion); farCam.updateMatrixWorld();
}
function frame(ms) {
  requestAnimationFrame(frame);
  // (time runs slow in the mice's leap)
  const gap = last ? (ms - last) / 1000 : 0, real = last ? clamp(gap, 0.0001, 0.05) : 0.016, dt = real * (mice ? mice.slow : 1); last = ms; t += dt;
  if (!room) return;
  if (film && film.on) { film.step(Math.max(real, Math.min(0.25, gap))); return; }        // (the train waits: no time passes)
  if (crash && crash.frame(crash.state === 'out' ? clamp(gap, 0.0001, 0.1) : real)) return;      // (the music there is written to the second: no falling behind)
  if (melting > 0) post.oldK = melting = Math.max(0, melting - real / 3.2);
  dawn = damp(dawn, started ? 0 : 0.35, started ? 2.2 : 1.1, real);
  // the train: steady, with a slow breathing in speed
  speed = speedHold !== null ? speedHold : 31 + Math.sin(t * 0.021) * 2.5;
  travelAbs += speed * dt;
  const dh = dt / 180 * (keys.has('KeyT') && handsFree() && !atTV() ? 40 : 1);
  hours = (hours + dh) % 24;
  weather.update(dh, hours);
  if (started && !crash) { journey.update(dt); if (wife) ratings.day(wife.mem.day); }
  if (started) { if (!(mice && mice.on)) move(dt); you.update(dt, dh, use && use.gym ? use.gym.eff : 0); }
  you.show(started && free());
  // the carriage's movement: a slow roll, a lateral sway, and a knock at each rail joint under the near bogie
  let j = 0;
  const pzRel = P.z - (carFront(carAt(P.z)) - carFront(16));
  for (const ax0 of [5.25, 7.75, -11.25, -13.75]) {
    const ax = ax0 - pzRel, ph = ((travelAbs + ax) % 25 + 25) % 25; j += Math.exp(-ph / (speed * 0.05)) * (ax > 0 ? 1 : 0.4);
  }
  shake.x = Math.sin(t * 0.83) * 0.004 + Math.sin(t * 2.1) * 0.0015; shake.z = Math.sin(t * 0.61 + 1) * 0.003;
  // holding the handheld to play, the view keeps still (the knocks are still heard)
  const still = 1 - hand.hold;
  const jolt = { y: -j * 0.0025 * still, p: j * 0.0012 * still };
  // a drink or two, a rowing machine: use.js moves the view a little too
  const uv = use && started ? use.view(t) : null;
  if (uv) { jolt.x = uv.x; jolt.y += uv.y; jolt.z = uv.z; jolt.p += uv.p; jolt.yaw = uv.yaw; }
  if (toy) toy.step(dt);
  if (scope && use) scope.step(dt, t, world.state);
  if (computer && use) computer.step(dt, t, started);
  if (cases) cases.step(dt);
  if (photo) { photo.step(real); dark.step(dt, t); photoTalk.step(); }
  if (typewriter && use) { typewriter.step(dt); books.step(dt); }
  if (band && started) band.step(dt);
  if (mice) mice.step(real, locked);
  faceThem(dt);
  placeCamera(dt, jolt, shake.x * 0.6 * still + (uv ? uv.roll : 0));
  // in the compartment the sun's shadows are drawn tight round it; elsewhere a wider box follows you
  const inRoom = P.x > -1.34 && P.x < 2 && Math.abs(P.z) < 2.64;
  const ws = world.update(dt, t,
    { speed, hours, wx: weather, anchor: inRoom ? tmpV.set(0.3, 1.0, 0) : tmpV.set(CX, 1.0, P.z), pz: P.z, shadowR: inRoom ? 3.8 : 6.5 });
  // (no daylight gets into the cinema or the darkroom)
  shade = damp(shade, train.roomAt(P) ? 0 : 1, 6, dt); if (shade < 0.995) world.sun.intensity *= shade < 0.01 ? 0 : shade;
  train.update(dt, P, cam.position, THREE.MathUtils.smoothstep(ws.sunDir.y, -0.05, 0.3), ws.inTunnel);
  room.group.visible = train.visible(16);
  inTunnel = ws.inTunnel;
  if (wife && started) wife.update(dt);
  if (wife) wife.things.place3d(dt); if (tables) tables(hours);
  if (cast && started) cast.update(dt);
  if (cats) cats.update(dt);
  if (mice) mice.stare(real);
  // the window glass: wet in rain, frosted in snow
  WX_U.gRain.value = weather.glass * (1 - ws.inTunnel * 0.5); WX_U.gFrost.value = weather.frost; WX_U.gSnow.value = weather.v.snow;
  WX_U.gTime.value = t; WX_U.gRun.value += dt * speed / 31; WX_U.gSpeed.value = speed;
  WX_U.hiCol.value.copy(world.fog.color).multiplyScalar(2.2 * (1 - ws.inTunnel)).addScalar((room.lights.ceiling ? 0.25 : 0) + (room.lights.lamp ? 0.1 : 0));
  const dropsOn = weather.glass > 0.01 || weather.frost > 0.01 || weather.v.snow > 0.05;
  for (const d of room.winDrops) d.visible = dropsOn;
  for (const d of train.drops) d.visible = dropsOn;
  room.update(dt, t, j, shake);
  if (use) use.update(dt, t, { speed });
  if (cinema) cinema.step(real, t);
  if (band && started) band.update(dt, cam);
  const day = THREE.MathUtils.smoothstep(ws.sunDir.y, -0.05, 0.3) * (1 - ws.inTunnel);
  hand.step(dt, { reading: reading(), light: day });
  if (tv) tv.step(dt, t, started);
  if (cinema) cinema.watch(real, cam.aspect);
  setFov((mice && mice.fov()) || (photo && photo.up ? photo.fov() : cinema ? cinema.fov(tv ? tv.fov() : 52) : 52) + you.runK * 6 - toy.k * 10 - (band ? band.k * 8 : 0) - facing.k * LEAN);
  // the library car's books, and the one in your hands
  if (lib) lib.update(dt, train.visible(13), !handsFree() || atTV());
  if (books) books.carry();
  if (use) use.dripping();
  // reflections refresh every couple of seconds (and at once when a light changes)
  const dayK = THREE.MathUtils.smoothstep(ws.sunDir.y, -0.08, 0.3);
  // the dust on the windows glows with the daylight outside, more when the sun is on the glass
  if (glassMat) { const out = world.fog.color, sunOn = Math.max(0, ws.sunDir.x) * world.sun.intensity * (1 - ws.inTunnel);
    glassMat.emissive.copy(out).multiplyScalar(0.22 * (1 - ws.inTunnel)).addScalar(sunOn * 0.02); }
  shine.keepUp(t, dayK, () => world.fog.color.clone().lerp(skyCol.setRGB(0.5, 0.65, 0.9), 0.3 * dayK), ws.inTunnel);
  // what you are looking at
  if (started && locked && free() && !hand.G.swap && !talking() && !(photo && photo.up)) {
    // (twenty times a second is as quick as anyone can tell)
    if ((pickAt -= real) <= 0) { pickAt = 0.05; focus = findAct(); }
    say([focus ? `<b>E</b> ${focus.label()}` : '', books.prompt()].filter(Boolean).join(' &nbsp; '));
    $('dot').classList.toggle('hot', !!focus);
  } else { focus = null; pickAt = 0; say(reading() ? lib.status() : ''); }
  $('dot').classList.toggle('hidden', !free());
  // sound
  if (snd && snd.a.state === 'running') {
    snd.muffle(Math.max(you.blur, mice ? mice.muffle : 0));
    cam.getWorldDirection(fwd); up.set(0, 1, 0).applyQuaternion(cam.quaternion);
    hand.obj.getWorldPosition(gbPos);
    const shower = use ? use.showerSound(room.shower) : { pos: room.shower.head, on: room.shower.on };
    // (the train isn't heard under the end of the film's music: it comes up as you begin)
    if (started || !score) snd.update(dt, { speed, travelAbs, pz: pzRel, tunnel: ws.inTunnel, rain: weather.v.rain,
      snow: weather.v.snow, glass: weather.glass, cam: cam.position, fwd, up, gbPos, showerPos: shower.pos, shower: shower.on });
    if (mice) mice.hear();
  }
  // under the shower?
  const sh = room.shower, wet = Math.max(sh.on && Math.hypot(P.x - sh.head.x, P.z - sh.head.z) < 0.45 && P.mode === 'walk' ? 1 : 0, use ? use.wet() : 0);
  frame.wet = damp(frame.wet || 0, wet, 3, dt);
  // exposure: the eye adapts between bright day and lamplight
  const lampsOn = (room.lights.lamp ? 0.4 : 0) + (room.lights.ceiling ? 0.6 : 0);
  // by day, open up as the light outside fades (a bright afternoon has about 2.2 units falling on the fields)
  const dayExp = 0.82 * THREE.MathUtils.clamp(Math.pow(2.2 / Math.max(ws.lightL || 2.2, 0.05), 0.4), 1, 1.9);
  const target = lerp(1.9 - lampsOn * 0.5, dayExp, dayK * (1 - ws.inTunnel));
  frame.exp = damp(frame.exp || target, target, 1.2, dt);
  if (crash) crash.dim();
  if (scope && scope.draw(dt, ws.inTunnel)) return;            // (at the eyepiece there's only the sky)
  passes.through = !!(mice && mice.on); world.see(farCam);
  const small = mice ? mice.look(frame.exp) : null; if (small) mice.cut(cam);
  if (photo) photo.before();
  post.render(passes, cam, farCam,
    { wetGlass: dropsOn, hold: Math.max(hand.hold, mice ? mice.blur : 0), time: t, exposure: small ? small.exposure
      : frame.exp * (mice ? mice.open(frame.exp) : 1), wet: small ? 0 : frame.wet, drunk: you.blur, lids: Math.max(you.lids, mice ? mice.lids : 0),
      fade: Math.max(dawn, started ? Math.max(THREE.MathUtils.smoothstep(scope ? scope.k : 0, 0.6, 1), mice ? mice.fade : 0) : 0), small });
  if (photo) photo.after(renderer.domElement);
  if (small) mice.uncut(cam); else if (started) post.rehearse(passes);
}
boot().catch((e) => { $('loading').classList.add('wrong'); document.body.classList.remove('film'); $('loadmsg').textContent = 'something went wrong: ' + e.message; console.error(e); });
// a handle for testing from the console
window.CARRIAGE = {
  you, purse, ratings, get outings() { return outings; }, get dealings() { return dealings; }, get journey() { return journey; }, get cards() { return cards; }, settings, P, keys, post, renderer, scene, cam, weather, sitDown, standUp,
  get room() { return room; }, get train() { return train; }, get world() { return world; }, get use() { return use; }, get lib() { return lib; },
  get cast() {
    return cast;
  }, get wife() {
    return wife;
  }, get toy() {
    return toy;
  }, get scope() {
    return scope;
  }, get computer() {
    return computer;
  }, get books() {
    return books;
  }, get photo() { return photo; }, get dark() { return dark; }, get look() { return look; }, get photoTalk() { return photoTalk; }, PHOTO, get cases() {
    return cases;
  }, get typewriter() {
    return typewriter;
  },
  get crash() { return crash; }, setOff,
  get cinema() { return cinema; }, get band() { return band; }, get film() { return film; }, get focus() { return focus; }, get hand() { return hand; }, get tv() { return tv; }, get mice() { return mice; }, get cats() { return cats; },
  // the Game Boy and the console, by the names the tests know
  get G() { return hand.G; }, get C() { return hand.C; }, get emu() { return hand.emu; }, get ps() { return tv.ps; }, get PSM() { return tv.PSM; },
  pickUp: () => hand.pickUp(), putDown: () => hand.putDown(), startSwap: () => hand.startSwap(), chooseCart: (d) => hand.chooseCart(d),
    confirmCart: () => hand.confirmCart(),
  sitTV: () => tv.sit(), leaveTV: () => tv.leave(),
  step(n = 1) { for (let i = 0; i < n; i++) frame(performance.now() + 50 * (i + 1)); last = 0; },
  skip(m) { travelAbs += m; world.place(world.where() + m); },
  setLocked(v) { locked = v; $('paused').classList.toggle('hidden', true); },
  get hours() { return hours; }, setHours(h) { hours = h; }, setWeather(name, instant = true) { weather.set(name, instant); }, setSpeed(v) { speedHold = v; },
};
