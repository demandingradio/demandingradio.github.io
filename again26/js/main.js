// Again '26: the game around the simulation: takes, the visible rewind, input, the tape, menus, saves.
import { World, Take, parseLevel, NOIN, FPS } from './sim.js?v=4';
import { LEVELS } from './levels.js?v=4';
import { View, GHOST_COL, LIVE_COL } from './render.js?v=4';
import { audioInit, sfx, setMusic, setVolume } from './audio.js?v=4';
import { DEMO } from './demo.js?v=4';

const $ = (id) => document.getElementById(id);
const canvas = $('gl');
const view = new View(canvas);
const LV = LEVELS.map(parseLevel);
const STEP = 1 / FPS;

// ---------------------------------------------------------------- save
const SAVE_KEY = 'again26.v1';
let save = { solved: {}, tops: {}, initials: '', opts: { music: true, trails: true, vol: 0.8 } };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.solved) save = { ...save, ...s, opts: { ...save.opts, ...(s.opts || {}) } }; } catch (e) { /* fresh */ }
const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
const unlocked = (i) => i === 0 || !!save.solved[i - 1] || !!save.solved[i] || location.search.includes('all');

// ---------------------------------------------------------------- input
const keys = new Set();
const pressed = new Set();   // edges this frame (for menus and one-shot actions)
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' && e.target.type === 'text') { if (e.code === 'Enter') { e.target.blur(); } return; }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace', 'Tab'].includes(e.code)) e.preventDefault();
  if (!e.repeat) pressed.add(e.code);
  keys.add(e.code);
  audioInit();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());
let pad = { x: 0, y: 0, rx: 0, ry: 0, jump: false, btn: [] }, padPrev = [];
function pollPad() {
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected) : null;
  if (!gp) { pad = { x: 0, y: 0, rx: 0, ry: 0, jump: false, btn: [] }; return; }
  const dz = (v) => Math.abs(v) < 0.18 ? 0 : v;
  const b = gp.buttons.map((x) => x.pressed);
  pad = { x: dz(gp.axes[0] || 0), y: dz(gp.axes[1] || 0), rx: dz(gp.axes[2] || 0), ry: dz(gp.axes[3] || 0), jump: !!b[0], btn: b };
  if (b[14]) pad.x = -1; if (b[15]) pad.x = 1; if (b[12]) pad.y = -1; if (b[13]) pad.y = 1;
  const map = { 0: 'PadA', 1: 'PadB', 2: 'PadX', 3: 'PadY', 8: 'PadBack', 9: 'PadStart', 12: 'PadUp', 13: 'PadDown', 14: 'PadLeft', 15: 'PadRight' };
  for (const k in map) if (b[k] && !padPrev[k]) { pressed.add(map[k]); audioInit(); }
  padPrev = b;
}
const hit = (...codes) => codes.some((c) => pressed.has(c));
function liveInput() {
  let ix = 0, iy = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iy += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iy -= 1;
  ix += pad.x; iy -= pad.y;
  // the camera decides what "forward" means; the tape stores world directions, so replays never depend on it
  const yaw = view.camYaw();
  const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  let wx = rx * ix + fx * iy, wz = rz * ix + fz * iy;
  const m = Math.hypot(wx, wz); if (m > 1) { wx /= m; wz /= m; }
  const q = (v) => Math.max(-127, Math.min(127, Math.round(v * 127)));
  const j = (keys.has('Space') || keys.has('KeyK') || pad.jump) ? 1 : 0;
  return { mx: q(wx), mz: q(wz), j: G.swallow && j ? 0 : (G.swallow = false, j) };
}
// drag to look, wheel to zoom
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); audioInit(); });
canvas.addEventListener('pointermove', (e) => { if (!drag) return; view.orbit(-(e.clientX - drag.x) * 0.005, (e.clientY - drag.y) * 0.004); drag = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', () => { drag = null; });
canvas.addEventListener('wheel', (e) => { view.zoom(e.deltaY > 0 ? 1.08 : 1 / 1.08); e.preventDefault(); }, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('dblclick', () => view.resetCamera());

// ---------------------------------------------------------------- game state
const G = {
  mode: 'title', li: 0, lv: null, world: null, takes: [], cur: null, hist: [], prev: null, now: null, acc: 0,
  time: 0, timed: true, rew: null, dieT: 0, flash: 0, flashCol: null, coach: null, practice: false, swallow: false,
  ghostDeaths: [], replay: null, introT: 0, shared: null, trailsOn: true, tapeOut: false,
  started: false,   // the tape waits for your first move
  scrub: null,      // holding Shift: winding back inside this take
  expect: [], offScript: [], glitch: [],   // where each ghost should be, and which ones you have knocked off their recorded path
};

function loadLevel(i, { intro = true } = {}) {
  G.li = i; G.lv = LV[i];
  G.world = new World(G.lv);
  // the room is framed between the title band and the tape (which grows a lane per ghost)
  view.margins = { top: 112, bottom: 18 + 20 + 17 + 26 * (G.lv.coach ? 1 : G.lv.max + 1) + 8 };
  view.build(G.world);
  G.takes = []; G.time = 0; G.timed = !G.lv.coach;
  G.coach = G.lv.coach ? { step: 0, moved: 0, wasOn: false, msgT: 0 } : null;
  G.practice = !!G.lv.coach;
  $('lvNum').textContent = `LEVEL ${i + 1} / ${LV.length}`;
  $('lvName').textContent = G.lv.name;
  $('lvHint').textContent = G.lv.hint;
  startTake();
  if (intro) {
    setMode('intro'); G.introT = 0;
    $('inNum').textContent = `LEVEL ${i + 1}`; $('inName').textContent = G.lv.name; $('inHint').textContent = G.lv.hint;
    $('inMeta').textContent = G.lv.coach ? 'a lesson' : `${G.lv.tape.toFixed(1)} s of tape · up to ${G.lv.max} ghost${G.lv.max === 1 ? '' : 's'} · par ${G.lv.par}`;
    view.cam.dist = view.cam.baseDist * 1.5; view.cam.yaw = 0.55; view.cam.pitch = 1.25;
  } else setMode('play');
}

function startTake() {
  const n = G.takes.length + 1;
  G.world.reset(n);
  view.setBodies(n);
  G.cur = new Take(G.lv.frames);
  G.now = G.prev = G.world.snap();
  G.hist = [G.now];
  G.acc = 0; G.ghostDeaths = []; G.tapeOut = false; G.started = false; G.offScript = []; G.glitch = [];
  G.swallow = true;   // a jump held from before the take began is not a jump in it
  computeTrails();
  buildLanes();
}

// the future, as far as we can know it: where each ghost will go if nobody new gets in the way
// With fromNow, it re-runs what you have actually done so far and predicts on from here (you standing still).
function computeTrails(fromNow = false) {
  const w = new World(G.lv);
  w.reset(G.takes.length + 1);
  const upto = fromNow ? G.world.t : 0;
  const paths = G.takes.map(() => []);
  G.expect = G.takes.map(() => new Map());
  for (let f = 0; f < G.lv.frames; f++) {
    const ins = G.takes.map((t) => t.at(w.t)); ins.push(f < upto ? G.cur.at(f) : NOIN);
    w.step(ins);
    if (w.t % 4 === 0) G.takes.forEach((t, i) => {
      const b = w.bodies[i];
      G.expect[i].set(w.t, [b.x, b.y, b.z, b.alive]);
      if (b.alive && w.t > upto) paths[i].push([b.x, b.y, b.z, w.t]);
    });
  }
  view.setTrails(paths);
}
// A ghost replays its inputs, not its positions: if you change its world (hold a door, take its key) it can go off script.
// When it does, it glitches and the predicted paths are worked out again from now.
function checkScript() {
  const w = G.world;
  for (let i = 0; i < G.takes.length; i++) {
    const b = w.bodies[i], e = G.expect[i] && G.expect[i].get(w.t);
    if (!e) continue;
    const off = b.alive !== e[3] || (b.alive && Math.hypot(b.x - e[0], b.y - e[1], b.z - e[2]) > 0.3);
    if (!off) continue;
    if (G.offScript[i] == null) G.offScript[i] = w.t;
    G.glitch[i] = 1; sfx('glitch');
    computeTrails(true);
    return;
  }
}

function setMode(m) {
  G.mode = m;
  $('hud').classList.toggle('hidden', !['play', 'rewind', 'dying', 'intro', 'paused', 'scrub'].includes(m) || !!G.replay);
  $('title').classList.toggle('hidden', m !== 'title');
  $('select').classList.toggle('hidden', m !== 'select');
  $('intro').classList.toggle('hidden', m !== 'intro');
  $('solved').classList.toggle('hidden', m !== 'solved');
  $('pause').classList.toggle('hidden', m !== 'paused');
  $('replayBar').classList.toggle('hidden', m !== 'replay' || G.replay?.demo);
  $('hud').style.opacity = m === 'intro' ? 0 : 1;
}

let toastT = 0;
function toast(big, small = '', dur = 1.3) {
  $('toast').innerHTML = big + (small ? `<small>${small}</small>` : '');
  $('toast').classList.add('on'); toastT = dur;
}

// ---------------------------------------------------------------- actions
function keepTake() {
  if (G.practice) { sfx('err'); coachSay('Not yet: this is practice, the tape isn\'t running.'); return; }
  if (G.takes.length >= G.lv.max) {
    sfx('err');
    toast('No room', `This level allows ${G.lv.max} ghost${G.lv.max === 1 ? '' : 's'}. Backspace forgets one.`, 2);
    return;
  }
  sfx('keep');
  toast('Kept', `ghost ${G.takes.length + 1}`, 0.8);
  rewind(true);
}
function forgetLast() {
  if (!G.takes.length) { sfx('err'); return; }
  forgetTake(G.takes.length - 1);
}
function forgetTake(i) {
  G.takes.splice(i, 1);
  sfx('forget');
  toast('Forgotten', `${G.takes.length} ghost${G.takes.length === 1 ? '' : 's'} left`, 0.9);
  if (G.mode === 'play' || G.mode === 'dying') rewind(false); else { startTake(); }
}
function retryTake() { if (G.practice) { G.world.reset(1); G.now = G.prev = G.world.snap(); return; } sfx('ui'); rewind(false); }

// Hold Shift to wind back inside the take you are playing, and carry on from wherever you let go.
// The take is cut there and the world is re-run up to that frame, so nothing about the replay rule changes.
const scrubHeld = () => keys.has('ShiftLeft') || keys.has('ShiftRight') || !!pad.btn[4] || !!pad.btn[6];
function startScrub(fromDeath) {
  G.scrub = { pos: G.hist.length - 1, speed: 1.0, fromDeath };
  sfx('rewind', { dur: 0.35 });
  if (fromDeath) $('toast').classList.remove('on');
  setMode('scrub');
}
function endScrub() {
  const sc = G.scrub; G.scrub = null;
  let k = Math.round(sc.pos);
  if (sc.fromDeath) k = Math.min(k, G.hist.length - 21);
  k = Math.max(0, Math.min(k, G.hist.length - 1));
  G.cur.len = k; G.hist.length = k + 1;
  const w = G.world; w.reset(G.takes.length + 1); G.ghostDeaths = [];
  for (let f = 0; f < k; f++) {
    const ins = G.takes.map((t) => t.at(w.t)); ins.push(G.cur.at(f));
    w.step(ins);
    for (const e of w.events) if (e.e === 'poof') G.ghostDeaths[e.i] = w.t;
  }
  G.now = G.prev = w.snap(); G.hist[k] = G.now;
  G.offScript = G.offScript.map((t) => (t != null && t <= k ? t : undefined)); G.glitch = [];
  computeTrails(k > 0);
  G.started = k > 0; G.acc = 0; G.swallow = true;
  sfx('ui'); G.flash = 0.12; G.flashCol = null;
  setMode('play');
}

function rewind(keep) {
  if (keep) { G.takes.push(G.cur); }
  const len = G.hist.length;
  const dur = Math.max(0.35, Math.min(1.0, len / 420));
  G.rew = { pos: len - 1, speed: (len - 1) / dur, keep };
  sfx('rewind', { dur });
  setMode('rewind');
}

function tapeOut() {
  if (G.takes.length < G.lv.max) {
    toast('Out of tape', 'so that take was kept. Backspace forgets it.', 1.8);
    if (G.coach) G.coach.timedOut = true;
    rewind(true);
  } else { toast('Out of tape', '', 1.2); rewind(false); }
}

// ---------------------------------------------------------------- the coach (level 1)
function coachSay(text, small = '') { const c = $('coach'); c.classList.remove('hidden'); c.innerHTML = text + (small ? `<small>${small}</small>` : ''); }
function wantKey(k) { document.querySelectorAll('#keys span').forEach((s) => s.classList.toggle('want', s.dataset.k === k)); }
function coachTick() {
  const c = G.coach;
  if (!c) { $('coach').classList.add('hidden'); wantKey(null); return; }
  const w = G.world, me = w.bodies[w.bodies.length - 1];
  const onPlate = w.plateHeld[0];
  if (c.step === 0) {
    c.moved += Math.hypot(me.dx, me.dz);
    coachSay('Move with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys.', 'Practice: the tape isn\'t running yet. Drag the mouse to look around.');
    wantKey('move');
    if (c.moved > 2.5) c.step = 1;
  } else if (c.step === 1) {
    coachSay('The orange plate is up on that block. Hold <kbd>Space</kbd> to jump up.', 'Tap for a small jump, hold for a big one.');
    wantKey('jump');
    if (me.gnd && me.y > 2.9) c.step = 2;
  } else if (c.step === 2) {
    coachSay('Stand on the plate. The door opens while someone is on it.');
    wantKey(null);
    if (onPlate) { c.step = 3; c.t = 0; }
  } else if (c.step === 3) {
    c.t++;
    coachSay('Now step off it, and watch the door.', 'You can\'t stand on the plate and walk through the door. Not alone.');
    if (!onPlate && c.t > 20) { c.step = 4; c.t = 0; }
  } else if (c.step === 4) {
    c.t++;
    coachSay('Good. Now for real: the tape runs from your first move.', 'It is the bar at the bottom of the screen.');
    if (c.t > 110) {
      c.step = 5; G.practice = false;
      G.world.reset(1); G.now = G.prev = G.world.snap(); G.hist = [G.now]; G.cur = new Take(G.lv.frames);
      sfx('rewind', { dur: 0.4 }); G.flash = 0.5; G.flashCol = null;
    }
  } else if (c.step === 5) {
    if (G.takes.length) { c.step = 6; }
    else if (c.timedOut) { c.step = 6; }
    else { coachSay('Go back up onto the plate. Then press <kbd>E</kbd> to keep this take.', 'Keeping it rewinds time, and you start again.'); wantKey(onPlate ? 'keep' : 'jump'); }
  } else if (c.step === 6) {
    if (!G.takes.length) { c.step = 5; return; }
    const ghostOn = w.plateHeld[0] && !(onPlate && w.bodies.length === 1);
    if (c.timedOut && w.t < 40) coachSay('The tape ran out, so it kept that take anyway.', 'If that ghost isn\'t standing on the plate, press <kbd>Backspace</kbd> to forget it.');
    else if (w.t < 200 || ghostOn) coachSay('That is you, from a moment ago. It does exactly what you did.', 'When it holds the plate, walk through the door to the light.');
    else coachSay('Your ghost isn\'t holding the plate.', 'Press <kbd>Backspace</kbd> to forget it, then keep a better take.');
    wantKey(ghostOn || w.t < 200 ? 'move' : 'forget');
  }
}

// ---------------------------------------------------------------- one simulation frame
function tick() {
  const w = G.world;
  if (!G.practice && w.t >= G.lv.frames) { tapeOut(); return; }
  const inp = liveInput();
  if (!G.practice && !G.started) {
    // nothing runs (not the tape, not the clock, not the ghosts) until you move or jump
    if (!inp.mx && !inp.mz && !inp.j) { G.prev = G.now; if (G.coach) coachTick(); return; }
    G.started = true;
  }
  if (!G.practice) G.cur.push(inp);
  const ins = G.takes.map((t) => t.at(w.t)); ins.push(inp);
  G.prev = G.now;
  w.step(ins);
  G.now = w.snap();
  if (!G.practice) G.hist.push(G.now);
  const live = w.bodies.length - 1;
  for (const e of w.events) {
    const ghost = e.i !== undefined && e.i !== live;
    if (e.e === 'jump') sfx('jump', { ghost });
    else if (e.e === 'land') { sfx('land', { ghost, v: e.v }); }
    else if (e.e === 'plate') sfx(e.on ? 'plateOn' : 'plateOff', { kind: w.plates[e.p].kind });
    else if (e.e === 'door') sfx(e.open ? 'doorOpen' : 'doorShut');
    else if (e.e === 'lever') sfx('lever');
    else if (e.e === 'key') sfx('key');
    else if (e.e === 'lock') sfx('lock');
    else if (e.e === 'crack') sfx('crack');
    else if (e.e === 'crumble') sfx('crumble');
    else if (e.e === 'poof') { sfx('poof'); G.ghostDeaths[e.i] = w.t; }
    else if (e.e === 'keylost') toast('The key is lost', 'it went with that ghost. Backspace forgets it.', 2);
    else if (e.e === 'die') sfx('die');
    view.fx(e, G.now);
  }
  if (!G.practice && w.t % 4 === 0) checkScript();
  if (G.coach) coachTick();
  if (w.liveDead) {
    if (G.practice) { toast(w.liveDead === 'fall' ? 'You fell' : 'Ouch', 'Back to the start.', 1); G.world.reset(1); G.now = G.prev = G.world.snap(); return; }
    setMode('dying'); G.dieT = 1.1; G.flash = 0.35; G.flashCol = view.post.comp.uniforms.flashCol.value.clone().setHex(0xff3020);
    toast(w.liveDead === 'fall' ? 'You fell' : 'Spikes', 'hold <kbd>Shift</kbd> to wind back', 1.1);
    return;
  }
  if (w.win) solved();
  // last two seconds of tape: a soft tick each half second
  if (!G.practice) { const left = G.lv.frames - w.t; if (left > 0 && left <= 120 && left % 30 === 0) sfx('tick'); }
}

// ---------------------------------------------------------------- solved
function solved() {
  sfx('win');
  G.flash = 0.6; G.flashCol = null;
  const i = G.li, ghosts = G.takes.length, t = G.time;
  const prevBest = save.solved[i];
  const rec = { time: G.timed ? t : null, ghosts };
  if (!prevBest) save.solved[i] = rec;
  else {
    if (ghosts < prevBest.ghosts) prevBest.ghosts = ghosts;
    if (G.timed && (prevBest.time == null || t < prevBest.time)) prevBest.time = t;
  }
  G.lastSolve = { li: i, takes: [...G.takes, G.cur], time: t, ghosts };
  G.lastSolve.code = encodeSolve(G.lastSolve);
  store();
  // let the moment land, then the card
  setTimeout(() => {
    if (G.mode !== 'play' && G.mode !== 'solvedWait') return;
    showSolved(i, t, ghosts);
  }, 900);
  G.mode = 'solvedWait';
}

function fmt(t) { if (t == null) return '—'; const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s.toFixed(2).padStart(5, '0')}`; }

function showSolved(i, t, ghosts) {
  const lv = LV[i];
  $('solTitle').innerHTML = `${lv.name} <span class="medal ${ghosts <= lv.par ? 'par' : 'over'}">${ghosts <= lv.par ? '★ par' : `par is ${lv.par}`}</span>`;
  $('solTime').textContent = G.timed ? fmt(t) : 'Lesson done';
  $('solSub').textContent = `${ghosts} ghost${ghosts === 1 ? '' : 's'} used · par ${lv.par}` + (ghosts > lv.par ? ' · there is a way with fewer' : '');
  const table = $('solTable');
  table.innerHTML = '';
  if (G.timed) {
    const tops = save.tops[i] = save.tops[i] || [];
    const entry = { n: save.initials || '', t, g: ghosts, me: true };
    tops.push(entry); tops.sort((a, b) => a.t - b.t);
    if (tops.length > 10) tops.length = 10;
    const mine = tops.includes(entry);
    table.innerHTML = '<tr><td colspan="4" style="color:var(--faint);font-size:11px;letter-spacing:.14em">BEST TIMES (THIS COMPUTER)</td></tr>' + tops.map((e, k) => `<tr class="${e === entry ? 'me' : ''}"><td>${k + 1}</td><td>${e === entry ? `<input id="ini" maxlength="3" value="${esc(save.initials || '')}" placeholder="you">` : esc(e.n || '—')}</td><td>${e.g} ghost${e.g === 1 ? '' : 's'}</td><td>${fmt(e.t)}</td></tr>`).join('');
    tops.forEach((e) => delete e.me);
    if (mine) {
      const inp = $('ini');
      const saveIni = () => { const v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3); entry.n = v; save.initials = v; store(); };
      inp.addEventListener('input', saveIni); saveIni();
    }
    store();
  }
  $('bNext').classList.toggle('hidden', i >= LV.length - 1);
  setMode('solved');
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- sharing a solve as a link
function encodeSolve(s) {
  const bytes = [s.li];
  bytes.push(s.takes.length);
  for (const t of s.takes) {
    const runs = t.encode();
    const nr = runs.length / 4;
    bytes.push(nr >> 8, nr & 255);
    for (let i = 0; i < runs.length; i += 4) bytes.push(runs[i] >> 8, runs[i] & 255, runs[i + 1], runs[i + 2], runs[i + 3]);
  }
  let bin = ''; for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeSolve(code) {
  const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  const b = [...bin].map((c) => c.charCodeAt(0));
  let p = 0;
  const li = b[p++], n = b[p++];
  if (!LV[li]) throw new Error('no such level');
  const takes = [];
  for (let k = 0; k < n; k++) {
    const nr = (b[p++] << 8) | b[p++];
    const arr = [];
    for (let r = 0; r < nr; r++) { arr.push((b[p] << 8) | b[p + 1], b[p + 2], b[p + 3], b[p + 4]); p += 5; }
    takes.push(Take.decode(arr, LV[li].frames));
  }
  return { li, takes };
}

// ---------------------------------------------------------------- replay (watch a solve: everyone at once)
function startReplay(sol, { demo = false, label = '' } = {}) {
  G.li = sol.li; G.lv = LV[sol.li];
  G.world = new World(G.lv);
  view.build(G.world);
  G.replay = { takes: sol.takes, demo, t: 0, hold: 0 };
  G.world.reset(sol.takes.length);
  view.setBodies(sol.takes.length);
  view.setTrails([]);
  G.now = G.prev = G.world.snap(); G.acc = 0;
  $('replayText').textContent = label || `${G.lv.name}: every take at once`;
  setMode('replay');
}
function replayTick() {
  const r = G.replay, w = G.world;
  if (r.hold > 0) { r.hold--; if (r.hold === 0) { w.reset(r.takes.length); G.now = G.prev = w.snap(); } return; }
  const ins = r.takes.map((t) => t.at(w.t));
  G.prev = G.now; w.step(ins); G.now = w.snap();
  for (const e of w.events) { if (!r.demo && e.e !== 'jump' && e.e !== 'land') view.fx(e, G.now); else if (e.e === 'poof' || e.e === 'win' || e.e === 'door') view.fx(e, G.now); }
  if (w.win || w.liveDead || w.t >= G.lv.frames) r.hold = 90;
}
function endReplay() {
  const r = G.replay; G.replay = null;
  if (r && r.shared) { history.replaceState(null, '', location.pathname); loadLevel(r.li ?? G.li); return; }
  if (G.lastSolve && G.lastSolve.li === G.li) { G.world = new World(G.lv); view.build(G.world); G.takes = G.lastSolve.takes.slice(0, -1); startTake(); showSolved(G.li, G.lastSolve.time, G.lastSolve.ghosts); }
  else loadLevel(G.li);
}

// ---------------------------------------------------------------- the tape view
function buildLanes() {
  const box = $('lanes'); box.innerHTML = '';
  const mk = (label, col, i, live) => {
    const d = document.createElement('div'); d.className = 'lane' + (live ? ' live' : '');
    d.innerHTML = `<span class="lab"><i style="background:#${col.toString(16).padStart(6, '0')}"></i>${label}</span><canvas></canvas>`;
    const b = document.createElement('button'); b.title = live ? '' : 'forget this ghost';
    b.textContent = live ? '' : '×';
    if (!live) b.addEventListener('click', () => { if (['play', 'rewind', 'dying'].includes(G.mode) && G.mode !== 'rewind') forgetTake(i); });
    d.appendChild(b); box.appendChild(d);
    return d.querySelector('canvas');
  };
  G.laneCanvases = G.takes.map((t, i) => mk(`ghost ${i + 1}`, GHOST_COL[i % 4], i, false));
  G.laneCanvases.push(mk(G.takes.length < G.lv.max ? 'you' : 'you (last)', LIVE_COL, -1, true));
  for (const c of G.laneCanvases) { c.width = c.clientWidth * devicePixelRatio || 600; c.height = 18 * devicePixelRatio; }
  $('ghostsLine').innerHTML = G.lv.coach ? '' : `<b>${G.takes.length}</b> / ${G.lv.max} ghost${G.lv.max === 1 ? '' : 's'} · par ${G.lv.par}`;
}
function drawLanes() {
  if (!G.laneCanvases) return;
  const F = G.lv.frames, nowT = G.now ? G.now.t : 0;
  const rpos = G.mode === 'rewind' ? G.rew.pos : G.mode === 'scrub' ? G.scrub.pos : null;
  const head = rpos != null ? G.hist[Math.max(0, Math.floor(rpos))].t : nowT;
  G.laneCanvases.forEach((c, i) => {
    const g = c.getContext('2d'), W = c.width, H = c.height;
    g.clearRect(0, 0, W, H);
    const live = i === G.laneCanvases.length - 1;
    const take = live ? G.cur : G.takes[i];
    const col = '#' + (live ? LIVE_COL : GHOST_COL[i % 4]).toString(16).padStart(6, '0');
    if (G.practice && live) { g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, 0, W, H); g.fillStyle = '#8d96ab'; g.font = `${11 * devicePixelRatio}px system-ui`; g.fillText('practice: not recording', 8, H * 0.7); return; }
    const len = live ? (rpos != null ? head : take.len) : take.len;
    // each frame's stick as a bar height; jumps as bright ticks; where it was kept, a stop mark
    for (let f = 0; f < Math.min(len, F); f++) {
      const x0 = Math.floor(f / F * W), x1 = Math.ceil((f + 1) / F * W);
      const m = Math.min(1, Math.hypot(take.mx[f], take.mz[f]) / 127);
      g.globalAlpha = f < head ? 0.9 : 0.4;
      g.fillStyle = col;
      const h = 3 + m * (H - 8);
      g.fillRect(x0, (H - h) / 2, x1 - x0, h);
      if (take.j[f] && (f === 0 || !take.j[f - 1])) { g.fillStyle = '#fff'; g.fillRect(x0, 0, Math.max(2, x1 - x0), H); }
    }
    g.globalAlpha = 1;
    if (!live && take.len < F) { const x = take.len / F * W; g.fillStyle = col; g.fillRect(x - 1, 0, 3, H); g.globalAlpha = 0.25; g.fillRect(x, H / 2 - 1, W - x, 2); g.globalAlpha = 1; }
    if (!live && G.offScript[i] != null) { const x = G.offScript[i] / F * W; g.fillStyle = '#ff7a5a'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6 * devicePixelRatio, 0); g.lineTo(x, 8 * devicePixelRatio); g.fill(); }
    if (!live && G.ghostDeaths[i] != null) { const x = G.ghostDeaths[i] / F * W; g.strokeStyle = '#ff5050'; g.lineWidth = 2 * devicePixelRatio; g.beginPath(); g.moveTo(x - 5, 3); g.lineTo(x + 5, H - 3); g.moveTo(x + 5, 3); g.lineTo(x - 5, H - 3); g.stroke(); }
    // playhead
    const px = head / F * W;
    g.fillStyle = '#fff'; g.fillRect(px - 1, 0, 2, H);
  });
  const left = Math.max(0, (G.lv.frames - head) / FPS);
  $('tapeInfo').textContent = G.practice ? 'practice' : G.mode === 'rewind' ? 'rewinding' : G.mode === 'scrub' ? 'winding back' : !G.started && G.mode === 'play' ? 'starts when you move' : `${left.toFixed(1)} s left`;
}

// ---------------------------------------------------------------- menus
function showSelect() {
  const grid = $('grid'); grid.innerHTML = '';
  LV.forEach((lv, i) => {
    const s = save.solved[i];
    const b = document.createElement('button');
    b.className = 'lv' + (unlocked(i) ? '' : ' locked') + (s ? ' done' : '');
    b.innerHTML = `<div class="n">${String(i + 1).padStart(2, '0')}</div><div class="t">${unlocked(i) ? lv.name : '· · ·'}</div>` +
      `<div class="s"><span>${s ? (s.time != null ? fmt(s.time) : 'done') : ''}</span><span class="${s && s.ghosts <= lv.par ? 'par' : ''}">${s ? (s.ghosts <= lv.par ? '★ ' : '') + s.ghosts + '/' + lv.par : (unlocked(i) ? 'par ' + lv.par : '')}</span></div>`;
    if (unlocked(i)) b.addEventListener('click', () => { sfx('ui'); G.replay = null; loadLevel(i); });
    grid.appendChild(b);
  });
  const n = Object.keys(save.solved).length, stars = Object.entries(save.solved).filter(([i, s]) => s.ghosts <= LV[i].par).length;
  $('selNote').textContent = `${n} of ${LV.length} solved · ${stars} ★`;
  setMode('select');
}
function firstUnsolved() { for (let i = 0; i < LV.length; i++) if (!save.solved[i]) return i; return 0; }

$('bPlay').onclick = () => { audioInit(); sfx('ui'); G.replay = null; loadLevel(firstUnsolved()); };
$('bLevels').onclick = () => { audioInit(); sfx('ui'); showSelect(); };
$('bSelBack').onclick = () => { sfx('ui'); toTitle(); };
$('bNext').onclick = () => { sfx('ui'); loadLevel(Math.min(LV.length - 1, G.li + 1)); };
$('bReplay').onclick = () => { sfx('ui'); startReplay(G.lastSolve); };
$('bRetry').onclick = () => { sfx('ui'); loadLevel(G.li, { intro: false }); };
$('bSolLevels').onclick = () => { sfx('ui'); showSelect(); };
$('bShare').onclick = async () => {
  const url = location.origin + location.pathname + '#r=' + G.lastSolve.code;
  try { await navigator.clipboard.writeText(url); $('bShare').textContent = 'Link copied'; } catch (e) { prompt('Copy this link:', url); }
  setTimeout(() => { $('bShare').textContent = 'Copy replay link'; }, 1800);
};
$('bResume').onclick = () => { sfx('ui'); setMode(G.pausedFrom || 'play'); };
$('bRestart').onclick = () => { sfx('ui'); loadLevel(G.li, { intro: false }); };
$('bPauseLevels').onclick = () => { sfx('ui'); showSelect(); };
$('bQuit').onclick = () => { sfx('ui'); toTitle(); };
$('bReplayExit').onclick = () => endReplay();
$('bReplayPlay').onclick = () => { const li = G.li; G.replay = null; loadLevel(li); };
$('oMusic').checked = save.opts.music; $('oTrails').checked = save.opts.trails; $('oVol').value = save.opts.vol;
setMusic(save.opts.music); setVolume(save.opts.vol);
$('oMusic').onchange = (e) => { save.opts.music = e.target.checked; setMusic(e.target.checked); store(); };
$('oTrails').onchange = (e) => { save.opts.trails = e.target.checked; store(); };
$('oVol').oninput = (e) => { save.opts.vol = +e.target.value; setVolume(save.opts.vol); store(); };

function toTitle() {
  // the title plays the last level's solve behind it
  const d = DEMO[DEMO.length - 1];
  startReplay({ li: d.li, takes: d.takes.map((r) => Take.decode(r, LV[d.li].frames)) }, { demo: true });
  setMode('title');
}

// ---------------------------------------------------------------- the loop
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  pollPad();
  handleKeys(dt);
  let alpha = 1, reverse = false, rew = 0, dim = 0;
  const m = G.mode;
  if (m === 'play') {
    G.acc += dt;
    while (G.acc >= STEP && G.mode === 'play') { tick(); G.acc -= STEP; }
    if (G.timed && G.started && G.mode !== 'paused') G.time += dt;
    alpha = Math.min(1, G.acc / STEP);
  } else if (m === 'solvedWait') { alpha = 1; }
  else if (m === 'rewind') {
    if (G.timed) G.time += dt;
    const r = G.rew;
    r.pos -= r.speed * dt;
    rew = 1;
    if (r.pos <= 0) { startTake(); setMode('play'); rew = 0; G.flash = 0.25; G.flashCol = null; }
    else {
      const i = Math.floor(r.pos), f = r.pos - i;
      G.prev = G.hist[i]; G.now = G.hist[Math.min(G.hist.length - 1, i + 1)];
      alpha = f; reverse = true;
    }
  } else if (m === 'scrub') {
    if (G.timed) G.time += dt;
    const sc = G.scrub;
    if (scrubHeld()) { sc.pos = Math.max(0, sc.pos - dt * FPS * sc.speed); sc.speed = Math.min(4, sc.speed + dt * 2); }
    else endScrub();
    if (G.mode === 'scrub') {
      const i = Math.floor(sc.pos), f = sc.pos - i;
      G.prev = G.hist[i]; G.now = G.hist[Math.min(G.hist.length - 1, i + 1)];
      alpha = f; reverse = true; rew = 0.6;
    }
  } else if (m === 'dying') {
    if (G.timed) G.time += dt;
    G.dieT -= dt;
    if (G.dieT <= 0) rewind(false);
  } else if (m === 'intro') {
    G.introT += dt;
    if (G.introT > 2.2) setMode('play');
  } else if (m === 'replay' || m === 'title' || (G.replay && (m === 'select'))) {
    G.acc += dt;
    while (G.acc >= STEP) { replayTick(); G.acc -= STEP; }
    alpha = G.acc / STEP;
    if (G.replay?.demo || m === 'replay') view.cam.yawT = Math.sin(now / 9000) * 0.45;
    if (m === 'title' || m === 'select') dim = 0.25;
  } else if (m === 'paused' || m === 'solved') { dim = m === 'paused' ? 0.35 : 0.2; }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
  G.flash = Math.max(0, G.flash - dt * 2.2);
  const glitchNow = G.takes.map((t, i) => Math.max(G.offScript[i] != null && m !== 'rewind' ? 0.12 : 0, (G.glitch[i] = Math.max(0, (G.glitch[i] || 0) - dt * 1.4))));
  const showTrails = save.opts.trails && G.trailsOn && !G.replay && (m === 'play' || m === 'intro' || m === 'paused');
  if (G.now && G.prev) view.draw(G.prev, G.now, alpha, dt, { rew, reverse, flash: G.flash, flashCol: G.flashCol || undefined, trails: showTrails, dim, glitch: G.replay ? null : glitchNow });
  if (['play', 'rewind', 'dying', 'paused', 'scrub'].includes(G.mode) && !G.replay) {
    $('clock').textContent = G.timed ? fmt(G.time) : 'LESSON · UNTIMED';
    $('clock').classList.toggle('untimed', !G.timed);
    drawLanes();
  }
  pressed.clear();
}

function handleKeys(dt) {
  const m = G.mode;
  // camera on the gamepad's right stick, Q / E-free keys: [ and ] turn it
  if (pad.rx || pad.ry) view.orbit(-pad.rx * dt * 2.2, pad.ry * dt * 1.6);
  if (keys.has('BracketLeft')) view.orbit(dt * 1.6, 0);
  if (keys.has('BracketRight')) view.orbit(-dt * 1.6, 0);
  if (hit('KeyC')) view.resetCamera();
  if (m === 'title') { if (hit('Enter', 'PadA', 'PadStart')) $('bPlay').click(); return; }
  if (m === 'select') { if (hit('Escape', 'PadB')) toTitle(); return; }
  if (m === 'intro') { if (pressed.size && !hit('Escape')) setMode('play'); if (hit('Escape')) { G.pausedFrom = 'play'; setMode('paused'); } return; }
  if (m === 'solved') {
    if (document.activeElement && document.activeElement.id === 'ini') return;
    if (hit('Enter', 'PadA') && G.li < LV.length - 1) $('bNext').click();
    else if (hit('KeyV', 'PadX')) $('bReplay').click();
    else if (hit('KeyR', 'PadY')) $('bRetry').click();
    else if (hit('Escape', 'PadB')) showSelect();
    return;
  }
  if (m === 'replay') { if (hit('Escape', 'PadB', 'Enter')) endReplay(); return; }
  if (m === 'paused') { if (hit('Escape', 'PadStart', 'KeyP', 'PadB')) setMode(G.pausedFrom || 'play'); return; }
  if (m === 'scrub') return;
  if (m === 'play' || m === 'dying' || m === 'rewind') {
    if (hit('Escape', 'KeyP', 'PadStart')) { G.pausedFrom = m === 'rewind' ? 'rewind' : m; setMode('paused'); return; }
    if (hit('KeyT')) { G.trailsOn = !G.trailsOn; toast(G.trailsOn ? 'Paths on' : 'Paths off', '', 0.6); }
    if (m === 'rewind') return;
    if (scrubHeld() && !G.practice && G.hist.length > (m === 'dying' ? 21 : 1)) { startScrub(m === 'dying'); return; }
    if (hit('KeyE', 'Enter', 'PadX') && m === 'play') keepTake();
    else if (hit('Backspace', 'KeyQ', 'PadY')) forgetLast();
    else if (hit('KeyR', 'PadBack') && m === 'play') retryTake();
  }
}

// ---------------------------------------------------------------- start
const hash = location.hash.match(/^#r=([\w-]+)/);
if (hash) {
  try {
    const sol = decodeSolve(hash[1]);
    startReplay(sol, { label: `A shared solve of level ${sol.li + 1}, ${LV[sol.li].name}: ${sol.takes.length - 1} ghost${sol.takes.length === 2 ? '' : 's'}` });
    G.replay.shared = true; G.replay.li = sol.li;
  } catch (e) { toTitle(); }
} else if (/[?&]lv=\d+/.test(location.search)) {
  // for testing: ?lv=N opens level N; add &g=K to start with the first K ghosts of its demo solve
  const n = +location.search.match(/lv=(\d+)/)[1] - 1, k = +(location.search.match(/[?&]g=(\d+)/) || [0, 0])[1];
  loadLevel(n, { intro: false });
  if (k) { const d = DEMO[n]; G.takes = d.takes.slice(0, k).map((r) => Take.decode(r, LV[n].frames)); if (G.coach) { G.practice = false; G.coach.step = 6; } startTake(); }
} else toTitle();
requestAnimationFrame(frame);
window.__again = { G, view, LV };
