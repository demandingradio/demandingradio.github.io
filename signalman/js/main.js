// Signalman: the loop, the screens, input, saving.

import { World } from './sim/world.js';
import { advice } from './sim/advice.js';
import { Autopilot } from './sim/autopilot.js';
import { SHIFTS, shiftById, freeShift } from './sim/shifts.js';
import { parDelay, marks } from './sim/par.js';
import { CLASSES, cs, ceq, classByCode, TES, TOS, NEIGHBOURS, sToX } from './sim/data.js';
import { talkLine } from './talk.js';
import { STORY } from './story.js';
import { Scene, VIEW, lightAt } from './view/scene.js';
import { BoxView, LAYOUT, dialGeom, stripCells } from './view/box.js';
import { W, H, FONT, plate, roundRect, wrap, shadow, noShadow, spaced, mix, rgba, wood, grain, canvas } from './view/paint.js';
import { Audio } from './audio.js';
import { makeTutorial, tutorialTick, tutorialNext, tutorialHeard } from './tutorial.js';

const cvs = document.getElementById('game');
const g = cvs.getContext('2d');
const audio = new Audio();
const scene = new Scene();
const box = new BoxView();

// ---------------- saving ----------------
const KEY = 'signalman.v1';
const DEFAULTS = { master: 0.85, sfx: 1, amb: 0.7, hints: true, easyBells: false, speed: 8 };
function stored() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
const save = Object.assign({ best: {}, trains: 0 }, stored());
save.settings = Object.assign({}, DEFAULTS, save.settings);
if (!LAYOUT.speeds.includes(save.settings.speed)) save.settings.speed = 8;
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private window: play on without saving */ } };
function applyVolume() { Object.assign(audio.vol, { master: save.settings.master, sfx: save.settings.sfx, amb: save.settings.amb }); audio.applyVolume(); }

// each shift opens when the one before it has been worked
const unlocked = (id) => { const i = SHIFTS.findIndex((s) => s.id === id); return i <= 0 || !!save.best[SHIFTS[i - 1].id]; };

// ---------------- app state ----------------
const app = {
  screen: 'title',      // title | shifts | free | brief | play | report | settings
  overlay: null,        // menu | settings | register | card (during play)
  w: null, shift: null, tut: null, pilot: null,
  speed: save.settings.speed, paused: false,
  register: [], captions: [], toast: null,
  mouse: { x: -1, y: -1, down: false },
  buttons: [], hover: null, popup: null,
  t: 0, report: null, freeOpts: { start: 6, hours: 1, traffic: 'busy', weather: 'clear', trouble: true },
  attract: null, attractPilot: null, started: false, fade: 0,
};

function startAttract() {
  const w = new World(shiftById('late'), { seed: (Math.random() * 1e6) | 0 });
  w.t = 0;
  app.attract = w;
  app.attractPilot = new Autopilot(w, { pace: 1.2 });
  // move it on to a moment with something happening
  for (let i = 0; i < 2400; i++) { app.attractPilot.tick(); w.tick(0.1); w.ev.length = 0; }
}

function beginShift(shift) {
  app.seed = (Math.random() * 1e6) | 0;
  const w = new World(shift, { seed: app.seed, tutorial: !!shift.tutorial });
  app.w = w; app.shift = shift; app.overAt = null; app.fade = 0;
  app.tut = shift.tutorial ? makeTutorial(w) : null;
  app.register = []; app.captions = []; app.talk = { west: [], east: [] }; app.lastCode = { west: {}, east: {} }; app.toast = null; app.popup = null; app.overlay = null;
  app.paused = false;
  app.speed = shift.tutorial ? 1 : save.settings.speed;
  app.screen = 'play';
  app.lastBreach = null;
}

// ---------------- the frame ----------------
let last = performance.now();
function frame(now) {
  const dtReal = Math.min(0.1, (now - last) / 1000);
  last = now;
  try { render(dtReal); } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}
// one frame of everything; the test handle calls this directly when the page is in the background
function render(dtReal) {
  // a frame that died half way must not leave its clip or alpha on the next one
  if (g.reset) g.reset(); else { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  app.t += dtReal;
  resize();
  g.save();
  g.setTransform(view.k * view.dpr, 0, 0, view.k * view.dpr, view.ox * view.dpr, view.oy * view.dpr);
  app.buttons = [];
  if (app.screen === 'play') playFrame(dtReal);
  else menuFrame(dtReal);
  drawTooltip();
  g.restore();
}

const view = { k: 1, ox: 0, oy: 0, dpr: 1, cw: 0, ch: 0 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cw = window.innerWidth, ch = window.innerHeight;
  if (cw !== view.cw || ch !== view.ch || dpr !== view.dpr) {
    view.cw = cw; view.ch = ch; view.dpr = dpr;
    cvs.width = Math.round(cw * dpr); cvs.height = Math.round(ch * dpr);
    cvs.style.width = cw + 'px'; cvs.style.height = ch + 'px';
    view.k = Math.min(cw / W, ch / H);
    view.ox = (cw - W * view.k) / 2; view.oy = (ch - H * view.k) / 2;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#0b0a09';
  g.fillRect(0, 0, cvs.width, cvs.height);
}
const toLogical = (e) => ({ x: (e.clientX - view.ox) / view.k, y: (e.clientY - view.oy) / view.k });

// ---------------- play ----------------
function timeScale(w) {
  if (app.paused || app.overlay) return 0;
  if (app.tut) {
    const st = app.tut.steps[app.tut.i];
    if (st && st.next) return 0;
  }
  return w.t < w.realtimeUntil ? 1 : app.speed;
}

function playFrame(dt) {
  const w = app.w;
  const k = timeScale(w);
  if (!w.over) w.tick(dt * k);
  if (app.tut && !w.over) tutorialTick(app.tut, w);
  handleEvents(w);
  audio.updateTrains(w, dt * Math.max(k, 0) || 0);
  audio.ambience(w, lightAt(w.clock(), w.weather), dt);
  // draw
  const ui = playUI(w);
  scene.draw(g, w, dt * k, {});
  box.draw(g, w, ui, dt);
  if (app.tut) drawSpotlight(w);
  drawTalk(w);
  drawToast(dt);
  if (app.tut) drawCoach(w);
  if (app.popup) drawPopup(w);
  if (w.nb.west.closed && w.nb.east.closed) drawClosing(dt);
  if (app.paused && !app.overlay) banner('PAUSED', 'Press Space or the \u25b6 buttons to carry on');
  if (app.overlay) drawOverlay(w);
  if (w.over && w.over.reason === 'end' && app.popup) app.popup = null;
  if (w.over && !app.overlay) {
    if (!app.overAt) app.overAt = app.t;
    if (w.over.reason === 'collision') drawCollision(w);
    if (app.t - app.overAt > (w.over.reason === 'collision' ? 5 : 1.2)) { app.overAt = null; finishShift(w); }
  }
}

// the last turn: both boxes have answered, and the lamp goes down
function drawClosing(dt) {
  app.fade = Math.min(1, app.fade + dt / 9);
  const k = app.fade * app.fade * (3 - 2 * app.fade);
  g.save();
  const lg = g.createRadialGradient(960, 250, 60 + 500 * (1 - k), 960, 400, 1500 - 700 * k);
  lg.addColorStop(0, `rgba(4,4,8,${0.35 * k})`); lg.addColorStop(1, `rgba(4,4,8,${0.97 * k})`);
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  g.restore();
}

function playUI(w) {
  const hints = (save.settings.hints && (!app.tut || w.tutorialHints)) ? advice(w).map((a) => a.text) : [];
  const ui = { speed: app.speed, paused: app.paused, forcedRealtime: w.t < w.realtimeUntil };
  if (app.tut && !w.tutorialHints) ui.slate = [], ui.slateIdle = 'Albert will tell you what to do.';
  else if (hints.length) ui.slate = hints.slice(0, 3);
  else if (!save.settings.hints) ui.slate = recentBells(w), ui.slateIdle = 'Chalk notes of the last bells will appear here.';
  else ui.slate = [], ui.slateIdle = 'All quiet. Speed up time with the buttons at the top right.';
  ui.timetable = timetableRows(w);
  ui.register = app.register;
  return ui;
}
function recentBells(w) {
  return w.lines.slice(-5).reverse().map((l) => `${fmtClock(w.shift.start + l.t)}  ${l.dir === 'in' ? w.nb[l.side].name + ' \u2192 you' : 'you \u2192 ' + w.nb[l.side].name}:  ${cs(l.code)}`);
}

function timetableRows(w) {
  const rows = w.entries.map((e) => {
    const tr = w.rows.find((r) => r.train && r.train.entry === e);
    const done = tr && tr.passed != null;
    const now = tr && !done;
    // word comes up the line when a train is running late
    const mins = Math.round(e.late / 60);
    const late = !done && mins >= 1 && w.t > e.at - 720 ? mins : 0;
    return { late, at: e.at, time: fmtClock(w.shift.start + e.at, true), line: e.line, code: cs(CLASSES[e.cls].code), short: CLASSES[e.cls].short, done, now };
  }).sort((a, b) => a.at - b.at);
  const firstOpen = rows.findIndex((r) => !r.done);
  const from = Math.max(0, (firstOpen < 0 ? rows.length : firstOpen) - 3);
  return rows.slice(from, from + 13);
}

export function fmtClock(sec, short = false) {
  const c = Math.floor(((sec % 86400) + 86400) % 86400);
  const h = Math.floor(c / 3600), m = Math.floor(c / 60) % 60;
  const h12 = h % 12 || 12;
  return short ? `${h12}.${String(m).padStart(2, '0')}` : `${h12}.${String(m).padStart(2, '0')}`;
}

function reg(w, text, bad = false) {
  app.register.push({ text: fmtClock(w.shift.start + w.t) + '  ' + text, bad });
  if (app.register.length > 80) app.register.shift();
}

function handleEvents(w) {
  for (const e of w.ev) {
    switch (e.type) {
      case 'bell': audio.bell(e.side); box.anim.bell[e.side] = 1; break;
      case 'tap': audio.tap(e.side); box.anim.tapDown[e.side] = 1; break;
      case 'lever': audio.lever(e.n, e.dir, e.phase); break;
      case 'locked': {
        audio.locked(e.n); box.anim.shake[e.n] = 1;
        for (const m of e.blockers) box.anim.flash[m] = 1.4;
        const L = w.frame.get(e.n);
        toast(lockText(w, e.n));
        if (e.n === 1) w._locked1 = true;
        break;
      }
      case 'handle': audio.handle(e.line === 'down' ? 'west' : 'east'); break;
      case 'needle': audio.needle(e.side); break;
      case 'arm': if (e.owner === 'hm') { const sg = w.sigs[e.id]; audio.arm(sToX(sg.line, sg.s)); } break;
      case 'guard': toast(e.text, 9); reg(w, 'Guard reports from the loop'); audio.whistle(0, false); break;
      case 'obstruct': toast(`${w.nb[e.side].name} rings 6: OBSTRUCTION DANGER. Signals to danger, now.`, 7, true); reg(w, `${w.nb[e.side].name}: 6, obstruction danger`, true); break;
      case 'whistle': audio.whistle(sToX(e.train.line, e.train.s), e.long); break;
      case 'collision': audio.crash(); break;
      case 'say': pushTalk(e.side, { who: w.nb[e.side].name.toUpperCase(), text: e.text.replace(w.nb[e.side].name + ' ', '').replace(/^: /, ''), note: true }); break;
      case 'breach':
        audio.breach(e.b.sev === 'major');
        reg(w, '\u2717 ' + e.b.text, true);
        if (!app.tut || w.tutorialFree) toast((e.b.sev === 'major' ? 'Serious irregularity: ' : 'Irregularity: ') + e.b.text, e.b.sev === 'major' ? 6 : 4.5, true);
        break;
      case 'accepted': reg(w, `Accepted ${cs(e.train.C.code)} ${e.train.C.short.toLowerCase()} from ${w.nb[e.side].name}`); break;
      case 'acceptedOn': reg(w, `${w.nb[e.side].name} accepts`); break;
      case 'pass': reg(w, `${e.train.C.short} passed the box`); break;
      case 'stand': if (e.train.s > -1200 && e.train.s < 400 && !e.train.loop) reg(w, `${e.train.C.short} stood at your signal`, true); break;
      case 'code':
        pushTalk(e.side, talkLine(w, app.lastCode[e.side], e.side, e.dir, e.code));
        if (e.dir === 'in') {
          if (ceq(e.code, TES)) reg(w, `${w.nb[e.side].name}: 2, train entering section`);
          else if (ceq(e.code, TOS)) reg(w, `${w.nb[e.side].name}: 2-1, out of section`);
          else if (classByCode(e.code)) reg(w, `${w.nb[e.side].name} asks ${cs(e.code)}`);
        }
        break;
      case 'heard':
        if (e.res === 'tes') reg(w, `2 to ${w.nb[e.side].name}`);
        if (e.res === 'tos') reg(w, `2-1 to ${w.nb[e.side].name}`);
        if (e.res === 'nolamp') reg(w, `9 to ${w.nb[e.side].name}: no tail lamp`);
        if (e.res === 'close') reg(w, `7-5-5 to ${w.nb[e.side].name}`);
        if (e.res === 'offer') reg(w, `Offered ${cs(e.code)} to ${w.nb[e.side].name}`);
        if (app.tut) tutorialHeard(app.tut, w, e.side, e.code, e.res);
        break;
    }
  }
  w.ev.length = 0;
}

// why a lever won't move, in words
function lockText(w, n) {
  const L = w.frame.get(n), b = w.frame.blockers(n);
  if (!b.length) return '';
  if (b[0] === 'train') return `Lever ${n} is held: a train is standing on the points.`;
  const and = (l) => (l.length > 2 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l.join(' and '));
  const K = w.frame.locking[n] || {}, needs = L.rev ? [] : b.filter((m) => (K.needs || []).includes(m)), back = b.filter((m) => !needs.includes(m));
  const parts = [];
  if (back.length) parts.push(`put ${and(back)} back`);
  if (needs.length) parts.push(`pull ${and(needs)}`);
  return `Lever ${n} is ${L.rev ? 'held' : 'locked'}: ${parts.join(', then ')} first.`;
}
function toast(text, secs = 3.2, bad = false) { app.toast = { text, t: app.t, secs, bad }; }
function drawToast() {
  const t = app.toast;
  if (!t) return;
  const age = app.t - t.t;
  if (age > t.secs) { app.toast = null; return; }
  const a = Math.min(1, age * 6, (t.secs - age) * 3);
  g.save(); g.globalAlpha = a;
  g.font = '19px ' + FONT.plate;
  const lines = wrap(g, t.text, 700);
  const bw = Math.max(...lines.map((l) => g.measureText(l).width)) + 44, bh = 22 + lines.length * 26;
  const x = 960 - bw / 2, y = 902 - bh;
  shadow(g, 14, 5, 0.5);
  g.fillStyle = t.bad ? '#f3dcd2' : '#efe7cf'; roundRect(g, x, y, bw, bh, 6); g.fill();
  noShadow(g);
  g.strokeStyle = t.bad ? '#8a1a10' : '#3a2e22'; g.lineWidth = 2; roundRect(g, x + 4, y + 4, bw - 8, bh - 8, 4); g.stroke();
  g.fillStyle = t.bad ? '#6d150d' : '#261d14'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, 960, y + 24 + i * 26));
  g.restore();
}

function pushTalk(side, line) {
  if (!app.talk) app.talk = { west: [], east: [] };
  app.talk[side].push({ ...line, t: app.t });
  if (app.talk[side].length > 6) app.talk[side].shift();
}
// what was said on each bell, in plain words, just above that box's instrument
function drawTalk(w) {
  if (!app.talk) return;
  for (const side of ['west', 'east']) {
    const list = app.talk[side].filter((c) => app.t - c.t < 11).slice(-2);
    const ix = LAYOUT.inst[side].x, bw = LAYOUT.instW;
    let y = LAYOUT.inst[side].y - 8;
    for (let i = list.length - 1; i >= 0; i--) {
      const c = list[i], age = app.t - c.t, a = Math.min(1, age * 5, (11 - age) * 1.2) * (i === list.length - 1 ? 1 : 0.75);
      g.save(); g.globalAlpha = a;
      g.font = 'italic 19px ' + FONT.plate;
      const lines = wrap(g, c.text, bw - 36);
      const bh = 30 + lines.length * 23;
      y -= bh + 6;
      const mine = c.who === 'YOU';
      shadow(g, 10, 4, 0.45);
      g.fillStyle = mine ? '#e7efe0' : c.note ? '#e9e4d6' : '#f6eed6';
      roundRect(g, ix, y, bw, bh, 8); g.fill();
      noShadow(g);
      g.fillStyle = mine ? '#2c5a34' : '#6a3d16'; g.font = 'bold 13px ' + FONT.sans; g.textAlign = 'left'; g.textBaseline = 'middle';
      spaced(g, c.who + (c.code ? '   \u00b7   ' + c.code : ''), ix + 16, y + 15, 1.5, 'left');
      g.fillStyle = '#231a12'; g.font = 'italic 19px ' + FONT.plate;
      lines.forEach((l, k) => g.fillText(l, ix + 16, y + 38 + k * 23));
      g.restore();
    }
  }
}
// in the teaching shift, dim everything but what Albert is talking about
function drawSpotlight(w) {
  const st = app.tut.steps[app.tut.i];
  if (!st || !st.target || w.over) return;
  const [kind, side] = st.target.split(':');
  let r;
  if (kind === 'tap' || kind === 'handle') r = { x: LAYOUT.inst[side].x - 10, y: LAYOUT.inst[side].y - 10, w: LAYOUT.instW + 20, h: LAYOUT.instH + 20 };
  else if (kind === 'lever') r = targetRect(w, 'levers');
  else r = targetRect(w, st.target);
  if (!r) return;
  g.save();
  g.fillStyle = 'rgba(6,5,4,0.64)';
  g.beginPath(); g.rect(0, 0, W, H);
  if (g.roundRect) g.roundRect(r.x - 8, r.y - 8, r.w + 16, r.h + 16, 12); else g.rect(r.x - 8, r.y - 8, r.w + 16, r.h + 16);
  g.fill('evenodd');
  g.restore();
}

function banner(title, sub) {
  g.save();
  g.fillStyle = 'rgba(10,8,6,0.55)'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f4ecd6'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 64px ' + FONT.plate; spaced(g, title, 960, 470, 10);
  g.font = 'italic 24px ' + FONT.plate; g.fillText(sub, 960, 540);
  g.restore();
}

function drawCollision(w) {
  const age = app.t - app.overAt;
  g.save();
  g.fillStyle = `rgba(0,0,0,${Math.min(0.75, age * 0.3)})`; g.fillRect(0, 0, W, H);
  g.fillStyle = `rgba(244,236,214,${Math.min(1, age * 0.6)})`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 54px ' + FONT.plate; spaced(g, 'COLLISION', 960, 470, 12);
  g.font = 'italic 24px ' + FONT.plate;
  g.fillText(`Two trains have met on the ${w.over.line} line at ${Math.round(w.over.speed * 2.237)} miles an hour.`, 960, 540);
  g.restore();
}

// ---------------- Albert at your shoulder ----------------
function drawCoach(w) {
  const T = app.tut, st = T.steps[T.i];
  if (!st || w.over) return;
  // point at the thing he means
  const pulse = 0.5 + 0.5 * Math.sin(app.t * 5);
  const tgt = targetRect(w, st.target);
  if (tgt) {
    g.save();
    g.strokeStyle = `rgba(255,214,90,${0.55 + pulse * 0.45})`; g.lineWidth = 4 + pulse * 2;
    g.setLineDash([14, 8]); g.lineDashOffset = -app.t * 30;
    if (tgt.r) { g.beginPath(); g.arc(tgt.x, tgt.y, tgt.r + 8 + pulse * 4, 0, 7); g.stroke(); }
    else { roundRect(g, tgt.x - 6, tgt.y - 6, tgt.w + 12, tgt.h + 12, 10); g.stroke(); }
    g.restore();
  }
  // his note: kept to the sky unless he's pointing at the sky
  const nw = 760;
  g.font = '21px ' + FONT.plate;
  const lines = wrap(g, st.say, nw - 70);
  const extra = T.note ? wrap(g, T.note, nw - 70) : [];
  const nh = 74 + (lines.length + extra.length) * 28 + (st.next ? 52 : 0) + (extra.length ? 10 : 0);
  const nx = tgt && tgt.y < 300 && tgt.x < 1000 ? 1080 : 120, ny = 80;
  g.save();
  shadow(g, 20, 8, 0.55);
  g.fillStyle = '#f2ead2'; roundRect(g, nx, ny, nw, nh, 8); g.fill();
  noShadow(g);
  g.strokeStyle = 'rgba(60,45,30,0.45)'; g.lineWidth = 1.5; roundRect(g, nx + 7, ny + 7, nw - 14, nh - 14, 5); g.stroke();
  g.fillStyle = '#5a3a20'; g.font = 'bold 15px ' + FONT.sans; g.textAlign = 'left'; g.textBaseline = 'top';
  spaced(g, 'ALBERT INCE, RELIEF SIGNALMAN', nx + 36 + 140, ny + 22, 2);
  g.fillStyle = '#231a12'; g.font = '21px ' + FONT.plate;
  lines.forEach((l, i) => g.fillText(l, nx + 35, ny + 50 + i * 28));
  if (extra.length) { g.fillStyle = '#8a1a10'; g.font = 'italic 20px ' + FONT.plate; extra.forEach((l, i) => g.fillText(l, nx + 35, ny + 60 + (lines.length + i) * 28)); }
  g.restore();
  if (st.next) button({ x: nx + nw - 190, y: ny + nh - 62, w: 160, h: 44 }, 'Go on \u25b8', () => { tutorialNext(T); audio.page(); }, { size: 19 });
}

function targetRect(w, t) {
  if (!t) return null;
  const [kind, a, b] = t.split(':');
  if (kind === 'window') return { x: VIEW.x0 + 6, y: VIEW.y0 + 6, w: VIEW.x1 - VIEW.x0 - 12, h: VIEW.y1 - VIEW.y0 - 12 };
  if (kind === 'levers') { const l0 = LAYOUT.lever(1), l8 = LAYOUT.lever(8); return { x: l0.x - 50, y: 660, w: l8.x - l0.x + 100, h: 410 }; }
  if (kind === 'diagram') return LAYOUT.diagram;
  if (kind === 'instruments') return { x: 96, y: 396, w: 1728, h: 236 };
  if (kind === 'slate') return LAYOUT.slate;
  if (kind === 'speeds') return { x: 1534, y: 6, w: 332, h: 52 };
  if (kind === 'tap') { const d = dialGeom(a).tapper; return { x: d.x, y: d.y, r: d.r + 4 }; }
  if (kind === 'handle') { const c = stripCells(dialGeom(a).ours).find((q) => q.pos === b); return { x: c.x, y: c.y, w: c.w, h: c.h }; }
  if (kind === 'lever') { const G = box.leverGeom(w, +a); return { x: G.x - 32, y: G.top - 8, w: 64, h: G.pivot - G.top + 20 }; }
  return null;
}

// ---------------- easy bells: pick a code, the box taps it for you ----------------
const POPUP_CODES = [[1], [4], [3, 1], [1, 3, 1], [3, 2], [2, 3], [2], [2, 1], [3, 5], [6], [9], [7, 5, 5]];
function drawPopup(w) {
  const p = app.popup, side = p.side, d = dialGeom(side).tapper;
  const pw = 330, ph = 40 + POPUP_CODES.length * 34;
  const x = side === 'west' ? d.x + 30 : d.x - 30 - pw, y = Math.min(d.y - ph + 30, 1040 - ph);
  g.save();
  shadow(g, 16, 6, 0.55);
  g.fillStyle = '#efe7cf'; roundRect(g, x, y, pw, ph, 8); g.fill();
  noShadow(g);
  g.fillStyle = '#2a1e14'; g.font = 'bold 15px ' + FONT.sans; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('Ring ' + NEIGHBOURS[side].name + ':', x + 16, y + 20);
  g.restore();
  POPUP_CODES.forEach((c, i) => {
    button({ x: x + 10, y: y + 36 + i * 34, w: pw - 20, h: 30 }, cs(c) + '   ' + shortMeaning(c), () => { autoTap(w, side, c); app.popup = null; }, { size: 15, align: 'left' });
  });
}
function shortMeaning(c) {
  const k = classByCode(c);
  if (k) return 'Is line clear: ' + CLASSES[k].short.toLowerCase();
  return { '1': 'Call attention', '2': 'Train entering section', '2-1': 'Train out of section', '3-5': 'Cancelling', '6': 'Obstruction danger', '9': 'No tail lamp', '7-5-5': 'Closing the box' }[cs(c)] || '';
}
const autoTaps = [];
function autoTap(w, side, code) {
  let t = 0;
  code.forEach((n, gi) => { if (gi) t += 0.75; for (let i = 0; i < n; i++) { autoTaps.push({ at: performance.now() / 1000 + t, side }); t += 0.22; } });
}
setInterval(() => {
  const now = performance.now() / 1000;
  while (autoTaps.length && autoTaps[0].at <= now && app.w) { const a = autoTaps.shift(); app.w.tap(a.side); }
}, 15);

// ---------------- overlays during play ----------------
function drawOverlay(w) {
  g.save(); g.fillStyle = 'rgba(8,7,6,0.6)'; g.fillRect(0, 0, W, H); g.restore();
  if (app.overlay === 'menu') {
    paper(660, 250, 600, 560);
    title('Paused', 960, 312);
    g.fillStyle = '#4a3a2a'; g.font = 'italic 20px ' + FONT.plate; g.textAlign = 'center';
    g.fillText(app.shift.title + ' \u2014 ' + fmtClock(w.clock()), 960, 352);
    const b = (i, label, fn) => button({ x: 760, y: 390 + i * 76, w: 400, h: 60 }, label, fn, { size: 22 });
    b(0, 'Back to the box', () => { app.overlay = null; });
    b(1, 'Settings', () => { app.overlay = 'settings'; });
    b(2, 'Start the shift again', () => beginShift(app.shift.free ? app.shift : shiftById(app.shift.id)));
    b(3, 'Leave the box', () => { app.screen = 'title'; app.w = null; });
  } else if (app.overlay === 'settings') {
    drawSettings(() => { app.overlay = 'menu'; });
  } else if (app.overlay === 'register') {
    paper(260, 90, 1400, 900);
    title('Train register', 960, 150);
    g.font = '19px ' + FONT.hand; g.textAlign = 'left'; g.textBaseline = 'middle';
    const rows = app.register.slice(-30);
    rows.forEach((r, i) => { g.fillStyle = r.bad ? '#8a1a10' : '#2b2c3a'; g.fillText(r.text, 330 + (i >= 15 ? 640 : 0), 210 + (i % 15) * 46); });
    if (!rows.length) { g.fillStyle = '#6a5a4a'; g.fillText('Nothing booked yet.', 330, 210); }
    button({ x: 860, y: 900, w: 200, h: 54 }, 'Close', () => { app.overlay = null; });
  } else if (app.overlay === 'card') {
    paper(460, 120, 1000, 840);
    title('Bell codes', 960, 180);
    g.font = '21px ' + FONT.plate; g.textBaseline = 'middle';
    const rows = [
      ['1', 'Call attention. Every exchange starts with it, and you answer it with 1.'],
      ['4', 'Is line clear for an express passenger train?'],
      ['3-1', 'Is line clear for an ordinary passenger train?'],
      ['1-3-1', 'Is line clear for a fitted freight train?'],
      ['3-2', 'Is line clear for a through freight train?'],
      ['2-3', 'Is line clear for a light engine?'],
      ['', 'You accept a train by repeating its code. Stay silent to refuse it.'],
      ['2', 'Train entering section. Answer with 2.'],
      ['2-1', 'Train out of section. Only once the tail lamp is past your clearing point.'],
      ['3-5', 'Cancelling: the train I offered isn\u2019t coming after all.'],
      ['6', 'Obstruction danger. Signals to danger first, then answer with 6. Send nothing until 2-1.'],
      ['9', 'Train passed without a tail lamp. Ring it to the box ahead, and give no 2-1 behind it.'],
      ['7-5-5', 'Closing of signal box.'],
      ['', 'Tap quickly within a group; pause a moment between groups.'],
    ];
    rows.forEach(([c, m], i) => {
      const y = 236 + i * 47;
      g.fillStyle = '#231a12'; g.textAlign = 'right'; g.font = 'bold 26px ' + FONT.plate; g.fillText(c, 640, y);
      g.textAlign = 'left'; g.font = (c ? '' : 'italic ') + '20px ' + FONT.plate;
      wrap(g, m, 720).forEach((l, k) => g.fillText(l, 680, y + k * 24 - (wrap(g, m, 720).length - 1) * 12));
    });
    button({ x: 860, y: 885, w: 200, h: 54 }, 'Close', () => { app.overlay = null; });
  }
}

// ---------------- the end of a shift ----------------
function finishShift(w) {
  const pass = w.delayMinutes('pass'), goods = w.delayMinutes('goods'), delay = pass + goods;
  const par = app.shift.tutorial ? 0 : parDelay(app.shift, app.seed);
  const major = w.breaches.filter((b) => b.sev === 'major'), minor = w.breaches.filter((b) => b.sev === 'minor');
  const crashed = w.over.reason === 'collision';
  const { score, stars } = marks(w, par);
  const grade = crashed ? 'Suspended from duty' : ['Unsatisfactory', 'Fair', 'Good', 'Commended'][stars];
  const trains = w.done.length;
  const stood = w.rows.filter((r) => r.delay > 30).length;
  const extra = Math.max(0, w.lostTime() - par - 0.5); // minutes lost that a careful man would have saved
  save.trains = (save.trains || 0) + trains;
  const r = { shift: app.shift, pass, goods, extra, delay, major, minor, score, stars, grade, crashed, trains, stood, tutorial: !!app.tut, w };
  r.letter = inspectorLetter(r);
  const id = app.shift.id;
  if (!crashed && !app.shift.free) {
    const prev = save.best[id];
    if (!prev || score > prev.score) save.best[id] = { score, stars, grade };
  }
  persist();
  app.report = r;
  app.screen = 'report';
  app.w = null;
}

function inspectorLetter(r) {
  const out = [];
  if (r.tutorial) {
    out.push('You worked four trains this morning, the first with me at your elbow, the last two on your own.');
    if (!r.major.length && !r.minor.length) out.push('Not a thing out of place. I told the stationmaster you were ready, and I meant it.');
    else out.push('A few slips, which is what a first morning is for. Mind the order of things, and never hurry the 2-1.');
    out.push('Tomorrow it\u2019s the early turn on your own. I\u2019ll be at Fell End if you need me. Ring 1 and ask for Albert.');
    return { from: 'Albert Ince, Relief Signalman', lines: out };
  }
  const story = STORY[r.shift.id];
  if (story && story.letter && !r.crashed) return story.letter;
  if (r.crashed) {
    out.push('I attended Harrow Moor following the collision. The block register and the evidence of the drivers show that a train was admitted to an occupied section.');
    out.push('You are suspended from duty pending the inquiry. When you return, it will be to the first lesson of the block system: one train in a section, and nothing on trust.');
    return { from: 'H. Pryor, District Inspector', lines: out };
  }
  out.push(`I have examined the Harrow Moor register for ${story ? story.date : 'your turn'}: ${r.trains} trains worked.`);
  if (r.delay < 0.5) out.push('Every train ran through your section without a check. That is what we expect, and not as often as we\u2019d like.');
  else if (r.extra < 0.1) out.push('What time was lost could not have been helped by anyone.');
  else if (r.extra < 3) out.push('A little time was lost that need not have been. Accept promptly, and offer on as soon as you have accepted.');
  else out.push('Passenger trains lost more time than they should have.' + (r.shift.loop ? ' Think about which train ought to go first: that is what the loop is for.' : ' Drivers have remarked on it.'));
  if (r.major.length) out.push('More serious: ' + r.major[0].text.replace(/\.$/, '') + '. Such things end careers, and sometimes lives.');
  if (r.minor.length) out.push(`I note ${r.minor.length} irregularit${r.minor.length === 1 ? 'y' : 'ies'} in signalling. ` + (r.minor.length > 1 ? 'Among them: ' : '') + r.minor[0].text);
  if (!r.major.length && !r.minor.length) out.push('Your bell signals and block working were correct throughout.');
  out.push(r.stars === 3 ? 'A commendation will go on your record.' : r.stars === 2 ? 'Good work.' : r.stars === 1 ? 'I expect better next turn.' : 'You will work under supervision until I am satisfied.');
  return { from: 'H. Pryor, District Inspector', lines: out };
}

// ---------------- menus ----------------
function menuFrame(dt) {
  // the box at work behind every menu
  if (!app.attract) startAttract();
  const w = app.attract;
  for (let i = 0; i < 3; i++) { app.attractPilot.tick(); w.tick(dt); }
  w.ev.length = 0;
  if (w.over) startAttract();
  scene.draw(g, w, dt * 3, {});
  box.hot = null;
  box.draw(g, w, { speed: 2, paused: false, slate: [], slateIdle: '', timetable: timetableRows(w), register: [] }, dt);
  const vg = g.createRadialGradient(960, 520, 200, 960, 540, 1150);
  vg.addColorStop(0, 'rgba(8,6,4,0.45)'); vg.addColorStop(1, 'rgba(8,6,4,0.88)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (app.screen === 'title') titleScreen();
  else if (app.screen === 'shifts') shiftsScreen();
  else if (app.screen === 'free') freeScreen();
  else if (app.screen === 'brief') briefScreen();
  else if (app.screen === 'report') reportScreen();
  else if (app.screen === 'settings') drawSettings(() => { app.screen = 'title'; });
}

function titleScreen() {
  g.save();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  shadow(g, 30, 0, 0.8);
  g.fillStyle = '#f4ecd6'; g.font = 'bold 120px ' + FONT.plate;
  spaced(g, 'SIGNALMAN', 960, 290, 22);
  noShadow(g);
  g.fillStyle = '#d9c9a0'; g.font = 'italic 28px ' + FONT.plate;
  g.fillText('Harrow Moor box, on the North Vale Railway', 960, 380);
  g.restore();
  const has = !!save.best.first;
  const b = (i, label, fn) => button({ x: 760, y: 470 + i * 78, w: 400, h: 62 }, label, fn, { size: 24 });
  if (!app.started) {
    g.fillStyle = 'rgba(244,236,214,0.6)'; g.font = 'italic 20px ' + FONT.plate; g.textAlign = 'center';
    g.fillText('sound on, if you can', 960, 920);
  }
  b(0, has ? 'Take a shift' : 'Begin: your first morning', () => { app.screen = has ? 'shifts' : 'brief'; if (!has) app.pending = shiftById('first'); });
  b(1, 'All shifts', () => { app.screen = 'shifts'; });
  b(2, 'Free turn', () => { app.screen = 'free'; });
  b(3, 'Settings', () => { app.screen = 'settings'; });
  g.fillStyle = 'rgba(244,236,214,0.45)'; g.font = '16px ' + FONT.plate; g.textAlign = 'center';
  g.fillText('The North Vale Railway and everyone on it are invented. The rules are real.', 960, 1040);
}

function shiftsScreen() {
  g.fillStyle = 'rgba(8,6,4,0.6)'; g.fillRect(0, 0, W, H);
  title('Harrow Moor, 1905 to 1947', 960, 78, '#f4ecd6');
  SHIFTS.forEach((s, i) => {
    const x = 210 + (i % 3) * 510, y = 130 + Math.floor(i / 3) * 268, open = unlocked(s.id), best = save.best[s.id];
    card(x, y, 480, 250, open);
    g.fillStyle = open ? '#231a12' : '#7a6a5a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 28px ' + FONT.plate; g.fillText(s.title, x + 240, y + 42);
    g.font = '16px ' + FONT.plate; g.fillText(`${STORY[s.id].date}   \u00b7   ${s.trains.length} trains`, x + 240, y + 72);
    g.font = 'italic 17px ' + FONT.plate; wrap(g, s.sub, 410).forEach((l, k) => g.fillText(l, x + 240, y + 102 + k * 21));
    if (best) {
      g.font = '26px ' + FONT.plate; g.fillStyle = '#9a7420';
      g.fillText('\u2605'.repeat(best.stars) + '\u2606'.repeat(3 - best.stars), x + 110, y + 196);
      g.font = '15px ' + FONT.plate; g.fillStyle = '#4a3a2a'; g.fillText(`${best.grade}, ${best.score}`, x + 110, y + 222);
    } else if (!open) {
      g.font = 'italic 17px ' + FONT.plate; g.fillText('After \u201c' + SHIFTS[i - 1].title + '\u201d', x + 240, y + 205);
    }
    if (open) button({ x: x + (best ? 220 : 120), y: y + 180, w: 240, h: 48 }, best ? 'Work it again' : 'Work this shift', () => { app.pending = s; app.screen = 'brief'; }, { size: 19 });
  });
  button({ x: 810, y: 956, w: 300, h: 56 }, '\u25c2 Back', () => { app.screen = 'title'; }, { size: 21 });
}

function freeScreen() {
  title('A free turn', 960, 150, '#f4ecd6');
  g.fillStyle = '#d9c9a0'; g.font = 'italic 22px ' + FONT.plate; g.textAlign = 'center';
  g.fillText('A timetable made up to order. It doesn\u2019t go on your record.', 960, 200);
  const o = app.freeOpts;
  const row = (y, label, opts, key) => {
    g.fillStyle = '#f4ecd6'; g.font = '24px ' + FONT.plate; g.textAlign = 'right'; g.fillText(label, 650, y + 30);
    opts.forEach(([v, l], i) => button({ x: 690 + i * 200, y, w: 186, h: 58 }, l, () => { o[key] = v; }, { size: 20, on: o[key] === v }));
  };
  row(270, 'Starting at', [[6, 'Dawn'], [11, 'Midday'], [17.5, 'Dusk'], [22, 'Night']], 'start');
  row(360, 'Weather', [['clear', 'Fair'], ['rain', 'Rain'], ['fog', 'Fog'], ['snow', 'Snow']], 'weather');
  row(450, 'Traffic', [['light', 'Light'], ['busy', 'Busy'], ['heavy', 'Heavy']], 'traffic');
  row(540, 'Length', [[1, '1 hour'], [2, '2 hours'], [3, '3 hours']], 'hours');
  row(630, 'Trouble', [[true, 'Expect some'], [false, 'None']], 'trouble');
  button({ x: 760, y: 750, w: 400, h: 64 }, 'Take over the box', () => {
    app.pending = freeShift({ start: o.start * 3600, hours: o.hours, traffic: o.traffic, weather: o.weather, trouble: o.trouble, seed: (Math.random() * 1e9) | 0 });
    app.screen = 'brief';
  }, { size: 24 });
  button({ x: 810, y: 900, w: 300, h: 56 }, '\u25c2 Back', () => { app.screen = 'title'; }, { size: 21 });
}

function briefScreen() {
  const s = app.pending;
  paper(560, 130, 800, 780);
  g.fillStyle = '#5a3a20'; g.font = 'bold 16px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
  spaced(g, 'NORTH VALE RAILWAY \u00b7 HARROW MOOR', 960, 190, 3);
  title(s.title, 960, 250);
  g.font = 'italic 22px ' + FONT.plate; g.fillStyle = '#4a3a2a';
  g.fillText(STORY[s.id] ? STORY[s.id].date : s.sub, 960, 296);
  const lines = briefing(s);
  g.font = '22px ' + FONT.plate; g.fillStyle = '#231a12'; g.textAlign = 'left';
  let y = 360;
  for (const p of lines) { for (const l of wrap(g, p, 660)) { g.fillText(l, 630, y); y += 31; } y += 14; }
  button({ x: 760, y: 790, w: 400, h: 64 }, s.tutorial ? 'Into the box' : 'Take over the box', () => { audio.start(); applyVolume(); app.started = true; beginShift(s); }, { size: 24 });
  button({ x: 590, y: 800, w: 140, h: 46 }, '\u25c2 Back', () => { app.screen = s.tutorial && !save.best.first ? 'title' : s.free ? 'free' : 'shifts'; }, { size: 18 });
}
function briefing(s) {
  if (s.tutorial) return [
    'Harrow Moor is a plain box on the moor, between Ellerby to the west and Saltram to the east, with two signals of its own each way.',
    'This morning Albert Ince will show you how it\u2019s worked. Listen to him, and do what he says, in the order he says it.',
    'Time stops while he\u2019s talking. Take as long as you like.',
  ];
  const story = STORY[s.id];
  if (story) {
    const out = [...story.brief, s.closing ? '' : `${s.trains.length} trains are booked.`].filter(Boolean);
    if (save.settings.hints && s.id === 'early') out.push('The slate at the bottom left will tell you what\u2019s due next. When you know the job, turn that off in Settings.');
    return out;
  }
  const n = s.trains.length;
  const exp = s.trains.filter((t) => t.cls === 'exp').length, goods = s.trains.filter((t) => t.cls === 'thr' || t.cls === 'fit').length;
  const out = [`${n} trains booked through your section: ${exp} express${exp === 1 ? '' : 'es'}, ${goods} goods, and the rest stopping trains and light engines.`];
  if (s.weather === 'rain') out.push('Rain is forecast off the moor, and it will be dark before you\u2019re relieved. Watch the tail lamps: in the wet they\u2019re all you\u2019ll see.');
  else if (s.weather === 'fog') out.push('Fog. Drivers will be slow to see your signals, and you\u2019ll be slow to see their tail lamps. Take nothing for granted.');
  else if (s.weather === 'snow') out.push('Snow. Everything outside will be white or black.');
  else out.push('Fair weather is forecast.');
  out.push('Put a slow goods in the loop when something faster is close behind it: pull 4, then 2.');
  if (s.trouble) out.push('Watch every tail for its lamp. None: ring 9 to the box ahead. And if a box rings you 6, signals to danger first, then answer.');
  return out;
}

function reportScreen() {
  const r = app.report;
  paper(460, 70, 1000, 940);
  g.fillStyle = '#5a3a20'; g.font = 'bold 16px ' + FONT.sans; g.textAlign = 'center'; g.textBaseline = 'middle';
  const last = r.shift.closing && !r.crashed;
  spaced(g, last ? 'HARROW MOOR SIGNAL BOX \u00b7 CLOSED 31 DECEMBER 1947' : r.tutorial ? 'A NOTE LEFT ON THE DESK' : 'NORTH VALE RAILWAY \u00b7 REPORT ON SIGNALMAN', 960, 128, 3);
  title(r.shift.title, 960, 186);
  if (last) {
    g.font = 'italic 21px ' + FONT.plate; g.fillStyle = '#4a3a2a';
    g.fillText(`Forty-two years. ${save.trains} trains worked by you, and every one of them somebody\u2019s.`, 960, 238);
  } else if (!r.tutorial) {
    g.font = '44px ' + FONT.plate; g.fillStyle = r.crashed ? '#8a1a10' : '#9a7420';
    g.fillText(r.crashed ? '\u2717' : '\u2605'.repeat(r.stars) + '\u2606'.repeat(3 - r.stars), 960, 250);
    g.font = 'bold 24px ' + FONT.plate; g.fillStyle = '#231a12';
    g.fillText(r.grade + (r.crashed ? '' : ` \u00b7 ${r.score} marks`), 960, 300);
    g.font = '20px ' + FONT.plate; g.fillStyle = '#4a3a2a';
    g.fillText(`Trains ${r.trains}   \u00b7   Minutes lost: passengers ${r.pass.toFixed(1)}, goods ${r.goods.toFixed(1)}   \u00b7   Irregularities ${r.minor.length}   \u00b7   Serious ${r.major.length}`, 960, 340);
  }
  // a long letter is written smaller, to leave room for the note under it
  g.font = '22px ' + FONT.hand;
  const long = r.letter.lines.reduce((n, p) => n + wrap(g, p, 820).length, 0) > 7, lh = long ? 27 : 33;
  g.textAlign = 'left'; g.font = (long ? 19 : 22) + 'px ' + FONT.hand; g.fillStyle = '#20223a';
  let y = last ? 320 : r.tutorial ? 260 : 396;
  for (const p of r.letter.lines) { for (const l of wrap(g, p, 820)) { g.fillText(l, 550, y); y += lh; } y += long ? 9 : 14; }
  g.textAlign = 'right'; g.font = 'italic 22px ' + FONT.hand;
  g.fillText('\u2014 ' + r.letter.from, 1370, y + 4);
  // and something less official, pushed under the door
  const note = !r.crashed && STORY[r.shift.id] && STORY[r.shift.id].after;
  if (note) {
    g.font = '21px ' + FONT.hand;
    const ls = note.lines.flatMap((p) => wrap(g, p, 760)), nh = ls.length * 30 + 66, ny = Math.min(y + 40, 880 - nh);
    g.save(); g.translate(960, ny + nh / 2); g.rotate(-0.008); g.translate(-960, -(ny + nh / 2));
    shadow(g, 10, 4, 0.35); g.fillStyle = '#fbf6e4'; g.fillRect(540, ny, 840, nh); noShadow(g);
    g.fillStyle = '#20223a'; g.textAlign = 'left'; ls.forEach((l, i) => g.fillText(l, 575, ny + 30 + i * 30));
    g.textAlign = 'right'; g.font = 'italic 19px ' + FONT.hand; g.fillText('\u2014 ' + note.from, 1345, ny + nh - 22);
    g.restore();
  }
  const next = !r.shift.free && SHIFTS[SHIFTS.indexOf(shiftById(r.shift.id)) + 1];
  if (next && unlocked(next.id)) button({ x: 1010, y: 900, w: 380, h: 62 }, 'Next: ' + next.title + ' \u25b8', () => { app.pending = next; app.screen = 'brief'; }, { size: 22 });
  button({ x: 560, y: 900, w: 380, h: 62 }, r.shift.free ? 'Another free turn' : 'Back to the shifts', () => { app.screen = r.shift.free ? 'free' : 'shifts'; }, { size: 22 });
}

function drawSettings(back) {
  paper(560, 140, 800, 800);
  title('Settings', 960, 210);
  const S = save.settings;
  const slider = (y, label, key) => {
    g.fillStyle = '#231a12'; g.font = '22px ' + FONT.plate; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(label, 640, y);
    const x0 = 900, x1 = 1280;
    g.fillStyle = '#c9bea2'; roundRect(g, x0, y - 6, x1 - x0, 12, 6); g.fill();
    g.fillStyle = '#9a7420'; roundRect(g, x0, y - 6, (x1 - x0) * S[key], 12, 6); g.fill();
    g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x0 + (x1 - x0) * S[key], y, 13, 0, 7); g.fill();
    app.buttons.push({ r: { x: x0 - 14, y: y - 22, w: x1 - x0 + 28, h: 44 }, fn: () => {}, drag: (mx) => { S[key] = Math.max(0, Math.min(1, (mx - x0) / (x1 - x0))); applyVolume(); persist(); } });
  };
  slider(300, 'Volume', 'master');
  slider(360, 'Bells, levers, trains', 'sfx');
  slider(420, 'Wind, rain and birds', 'amb');
  const toggle = (y, label, key, help) => {
    g.fillStyle = '#231a12'; g.font = '22px ' + FONT.plate; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(label, 640, y);
    g.fillStyle = '#5a4a3a'; g.font = 'italic 17px ' + FONT.plate; g.fillText(help, 640, y + 28);
    button({ x: 1140, y: y - 24, w: 140, h: 48 }, S[key] ? 'On' : 'Off', () => { S[key] = !S[key]; persist(); }, { size: 20, on: S[key] });
  };
  toggle(510, 'Hints on the slate', 'hints', 'What the rules say comes next. Off: chalk notes of the bells.');
  toggle(600, 'Easy bells', 'easyBells', 'Clicking a tapper offers you a list of codes.');
  g.fillStyle = '#231a12'; g.font = '22px ' + FONT.plate; g.fillText('Fast time runs at', 640, 690);
  [3, 8, 16].forEach((v, i) => button({ x: 960 + i * 110, y: 666, w: 100, h: 48 }, v + '\u00d7', () => { S.speed = v; app.speed = v; persist(); }, { size: 20, on: S.speed === v }));
  button({ x: 640, y: 760, w: 300, h: 54 }, document.fullscreenElement ? 'Leave full screen' : 'Full screen', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }, { size: 20 });
  button({ x: 980, y: 760, w: 300, h: 54 }, 'Keys', () => { toast('Levers 1\u20138 \u00b7 Q and P ring Ellerby and Saltram \u00b7 Space pauses \u00b7 [ and ] change speed \u00b7 Esc for the menu', 6); }, { size: 20 });
  button({ x: 810, y: 850, w: 300, h: 56 }, 'Done', back, { size: 22 });
}

// ---------------- widgets ----------------
function paper(x, y, w, h) {
  g.save();
  shadow(g, 30, 12, 0.6);
  g.fillStyle = '#f1e9d2'; roundRect(g, x, y, w, h, 6); g.fill();
  noShadow(g);
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(120,90,50,0.12)');
  g.fillStyle = gr; roundRect(g, x, y, w, h, 6); g.fill();
  g.strokeStyle = 'rgba(90,60,30,0.3)'; g.lineWidth = 1.5; roundRect(g, x + 12, y + 12, w - 24, h - 24, 4); g.stroke();
  grain(g, x, y, w, h, 0.8);
  g.restore();
}
function card(x, y, w, h, open) {
  paper(x, y, w, h);
  if (!open) { g.fillStyle = 'rgba(60,50,40,0.25)'; roundRect(g, x, y, w, h, 6); g.fill(); }
}
function title(text, x, y, col = '#231a12') {
  g.fillStyle = col; g.font = 'bold 42px ' + FONT.plate; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, x, y);
}
function button(r, label, fn, { size = 20, on = false, align = 'center' } = {}) {
  const m = app.mouse, hot = m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h;
  g.save();
  shadow(g, hot ? 14 : 8, hot ? 5 : 3, 0.45);
  g.fillStyle = on ? '#e2c06a' : hot ? '#f6efdb' : '#e6dcc2';
  roundRect(g, r.x, r.y, r.w, r.h, 6); g.fill();
  noShadow(g);
  g.strokeStyle = on ? '#6a4c12' : '#4a3a2a'; g.lineWidth = 2; roundRect(g, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 4); g.stroke();
  g.fillStyle = '#20180f'; g.font = `${size}px ` + FONT.plate; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(label, align === 'left' ? r.x + 16 : r.x + r.w / 2, r.y + r.h / 2 + 1);
  g.restore();
  app.buttons.push({ r, fn });
  return hot;
}

// ---------------- tooltips ----------------
function drawTooltip() {
  if (app.screen !== 'play' || app.overlay || !app.w) return;
  const w = app.w, m = app.mouse, h = box.hot;
  let text = null;
  if (h) {
    if (h.type === 'lever') {
      const L = w.frame.get(h.n);
      if (L.kind === 'points') text = 'Lever 4: the points at both ends of the goods loop. ' + (lockText(w, 4) || (L.rev ? 'Set for the loop. Put it back for the main line.' : 'Set for the main line. Pull it to turn a train into the loop, or let one out.'));
      else if (L.kind === 'spare') text = `Lever ${h.n}: spare. It works nothing.`;
      else {
        const b = w.frame.blockers(h.n);
        text = `Lever ${h.n}: ${L.name}. ` + (b.length ? lockText(w, h.n) : L.rev ? 'Off. Push it back to put the signal to danger.' : L.kind === 'loop' ? 'Pull it to let the train in the loop go.' : 'Pull it to clear the signal.');
      }
    } else if (h.type === 'tap') text = `Ring ${NEIGHBOURS[h.side].name}\u2019s bell (key ${h.side === 'west' ? 'Q' : 'P'}).` + (save.settings.easyBells ? ' Easy bells: choose a code from the list.' : ' Tap quickly within a group, pause between groups.');
    else if (h.type === 'handle') {
      const nb = NEIGHBOURS[h.side];
      text = { LC: `CLEAR: you have accepted a train from ${nb.name}, and it may be sent.`, LB: 'BLOCKED: nothing accepted, nothing in the section. The normal position.', TOL: `ON LINE: ${nb.name}\u2019s train is in the section, on its way to you.` }[h.pos] + ' Click to turn your handle here.';
    } else if (h.type === 'repeater') text = `${NEIGHBOURS[h.side].name}\u2019s handle, for the trains you send there. It\u2019s turned at the other end, not by you. CLEAR means your train has been accepted.`;
    else if (h.type === 'bell') text = `${NEIGHBOURS[h.side].name}\u2019s bell. Each box has its own note.`;
    else if (h.type === 'book') text = 'Working timetable and train register. Click to read the register in full.';
    else if (h.type === 'card') text = 'Bell codes. Click for the whole card.';
    else if (h.type === 'diagram') text = 'The map of the line: you in the middle, Ellerby and Saltram at the ends. Each stretch between two boxes is a section, coloured by its block instrument: green CLEAR means a train may enter, red TRAIN ON LINE means one is in it. The dots are your signals (green = off), and the dark bars are trains.';
    else if (h.type === 'speed') text = ['Pause (Space)', 'Normal time', 'Three times as fast', 'Eight times', 'Sixteen times'][h.i] + '. Time drops back to normal whenever a bell rings or a tail goes by.';
    else if (h.type === 'window') {
      const tr = scene.trainAt(m.x, m.y);
      if (tr) text = `${tr.label}. ${tr.C.name}, bell code ${cs(tr.C.code)}. ${Math.round(tr.v * 2.237)} mph.`;
    }
  }
  if (!text) return;
  g.save();
  g.font = '18px ' + FONT.plate;
  const lines = wrap(g, text, 420);
  const tw = Math.max(...lines.map((l) => g.measureText(l).width)) + 28, th = lines.length * 24 + 18;
  let x = m.x + 18, y = m.y + 22;
  if (x + tw > W - 10) x = m.x - tw - 12;
  if (y + th > H - 10) y = m.y - th - 12;
  shadow(g, 10, 4, 0.5);
  g.fillStyle = 'rgba(244,238,220,0.97)'; roundRect(g, x, y, tw, th, 5); g.fill();
  noShadow(g);
  g.strokeStyle = '#3a2e22'; g.lineWidth = 1.2; roundRect(g, x, y, tw, th, 5); g.stroke();
  g.fillStyle = '#231a12'; g.textAlign = 'left'; g.textBaseline = 'top';
  lines.forEach((l, i) => g.fillText(l, x + 14, y + 10 + i * 24));
  g.restore();
}

// ---------------- input ----------------
cvs.addEventListener('mousemove', (e) => {
  const p = toLogical(e);
  app.mouse.x = p.x; app.mouse.y = p.y;
  if (app.drag) app.drag(p.x);
  box.hot = app.screen === 'play' && app.w && !app.overlay ? box.hit(p.x, p.y, app.w) : null;
  cvs.style.cursor = box.hot && ['lever', 'tap', 'handle', 'speed', 'menu', 'book', 'card'].includes(box.hot.type) || app.buttons.some((b) => inR(p, b.r)) ? 'pointer' : 'default';
});
cvs.addEventListener('mouseup', () => { app.drag = null; });
cvs.addEventListener('mousedown', (e) => {
  const p = toLogical(e);
  app.mouse.x = p.x; app.mouse.y = p.y;
  if (!app.started) { audio.start(); applyVolume(); app.started = true; }
  for (const b of app.buttons) {
    if (inR(p, b.r)) { audio.click(); b.fn(); if (b.drag) { app.drag = b.drag; b.drag(p.x); } return; }
  }
  if (app.screen !== 'play' || app.overlay) return;
  const w = app.w;
  if (app.popup) { app.popup = null; return; }
  const h = box.hit(p.x, p.y, w);
  if (!h) return;
  act(w, h);
});
function act(w, h) {
  if (w.over) return;
  if (h.type === 'speed') { if (h.i === 0) app.paused = !app.paused; else { app.speed = LAYOUT.speeds[h.i]; app.paused = false; } audio.click(); return; }
  if (h.type === 'menu') { app.overlay = 'menu'; return; }
  if (h.type === 'book') { app.overlay = 'register'; audio.page(); return; }
  if (h.type === 'card') { app.overlay = 'card'; audio.page(); return; }
  if (app.paused) { app.paused = false; }
  if (app.tut) { const st = app.tut.steps[app.tut.i]; if (st && st.next) return; }
  if (h.type === 'lever') w.pull(h.n);
  else if (h.type === 'tap') { if (save.settings.easyBells) app.popup = { side: h.side }; else w.tap(h.side); }
  else if (h.type === 'handle') w.turnHandle(h.line, h.pos);
}
window.addEventListener('keydown', (e) => {
  if (!app.started) { audio.start(); applyVolume(); app.started = true; }
  if (app.screen !== 'play') { if (e.key === 'Escape' && app.screen !== 'title') app.screen = 'title'; return; }
  const w = app.w;
  if (e.key === 'Escape') { app.overlay = app.overlay ? null : 'menu'; e.preventDefault(); return; }
  if (app.overlay) return;
  if (e.key === ' ') { if (app.tut && app.tut.steps[app.tut.i]?.next) { tutorialNext(app.tut); audio.page(); } else app.paused = !app.paused; e.preventDefault(); return; }
  if (e.key === ']') { app.speed = { 1: 3, 3: 8, 8: 16, 16: 16 }[app.speed]; app.paused = false; return; }
  if (e.key === '[') { app.speed = { 1: 1, 3: 1, 8: 3, 16: 8 }[app.speed]; return; }
  if (e.repeat) return;
  if (w.over) return;
  if (app.tut) { const st = app.tut.steps[app.tut.i]; if (st && st.next) return; }
  if (/^[1-8]$/.test(e.key)) { app.paused = false; w.pull(+e.key); }
  if (e.key === 'q' || e.key === 'Q') { app.paused = false; w.tap('west'); }
  if (e.key === 'p' || e.key === 'P') { app.paused = false; w.tap('east'); }
});
const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

window.SIGNALMAN = { app, beginShift, shiftById, freeShift, Autopilot, render };
requestAnimationFrame(frame);
