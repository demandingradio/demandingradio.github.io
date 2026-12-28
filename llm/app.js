// Yappy Pete, the talking disk from Carriage's old computer, on a page of his own so he can be tried on a phone. The disk,
// the language, the spell checker, his ears (hear.js) and his drawer of lines (pete.js) are copies, put here by phone.mjs in
// the llm dev folder: don't edit them here. There's no train, so this file pretends to be one: what he does to it is written in
// the chat. What he learns about you is kept in localStorage 'pete_phone_notes', and the chat in 'pete_phone_chat'.
import { compile, Machine, FUNCS, show } from './shunt.js';
import { spell } from './spell.js';
import { DISK, MADE } from './disk.js';
import { hearing } from './hear.js';
import { makeVoice } from './voice.js';
import { elsewhere } from './elsewhere.js';

const $ = (id) => document.getElementById(id), log = $('log'), q = $('q'), SAVE = 'pete_phone_notes', CHAT = 'pete_phone_chat';
const plain = (s) => String(s).replace(/[\u2018\u2019]/g, '\'').replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\n -~]/g, '?');
// what you type: a phone's own signs made plain, and emoji left out (as a ? they would turn a remark into a question)
const typed = (s) => plain(s.replace(/\u00d7/g, '*').replace(/\u00f7/g, '/').replace(/\u2212/g, '-').replace(/[\u00a3\u20ac]/g, '$').replace(/[^\u0000-\u024f\u2010-\u2026]/g, ' ')).replace(/ +/g, ' ').trim();

// ---------- the chat ----------
let ink = 3, last = null, transcript = '', stick = true, topWas = 0;
// it follows the talk down until you drag it up, and again once you're back at the bottom
log.addEventListener('scroll', () => {
  const y = log.scrollTop, room = log.scrollHeight - y - log.clientHeight;
  if (y < topWas - 1 && room > 4) stick = false; else if (room < 24) stick = true;
  topWas = y;
}, { passive: true });
const down = () => { if (stick) { log.scrollTop = log.scrollHeight; topWas = log.scrollTop; } };
const keepChat = () => { try { localStorage.setItem(CHAT, transcript.slice(-40000)); } catch (e) { /* no room, or not allowed */ } };
function write(s, kind = 'i' + ink) {
  if (!last || last.className !== kind) { last = document.createElement('span'); last.className = kind; log.append(last); }
  last.append(s); transcript += s; down();
}
function train(s) { write(`[${s}]\n`, 'train'); last = null; }

// ---------- his ears ----------
// the drawer is a big file: it's fetched after the page is up, and until it's here hear gives nothing back and he waits
let ear = null;
import('./pete.js').then((m) => { ear = hearing(m.DRAWER, spell); }).catch(() => write('\nHis drawer of lines didn\'t load. Check the connection and open the page again.\n'));

// ---------- his voice ----------
// each line is worked out on your phone as he says it (voice.js). A page may make no sound until it's been touched, so he starts with your first line
let sound = null;
function wake() {
  if (!sound) {
    const Sound = window.AudioContext || window.webkitAudioContext; if (!Sound) return;
    const a = new Sound(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'highpass'; f.frequency.value = 180; g.gain.value = 1.3; f.connect(g).connect(a.destination); sound = { a, to: f };
  }
  if (sound.a.state !== 'running') sound.a.resume().catch(() => { /* he stays quiet */ });
}
const voice = makeVoice({ sound: () => sound, work: elsewhere('voice-work.js', 180000) });
function label() { const off = notes.pete_mute === true; $('voice').textContent = off ? 'Voice off' : 'Voice on'; $('voice').setAttribute('aria-pressed', String(!off)); }

// ---------- a pretend train ----------
const CARS = ['power and luggage', 'crew car', 'sleeper car 1', 'sleeper car 2', 'sleeper car 3', 'sleeper car 4', 'sleeper car 5', 'dining car', 'bar car', 'lounge car', 'games car', 'library car', 'fitness car', 'spa car', 'luxury suites 1', 'luxury suites 2', 'luxury suites 3', 'observatory car'];
const HERE = 'observatory car', ABOARD = { June: 'lounge car', Odile: 'crew car', 'the barman': 'bar car', 'the pianist': 'lounge car', 'the butler': 'luxury suites 1', 'the waitress': 'dining car', 'the chef': 'dining car', 'the lady with the pencil': 'library car' };
const person = (w) => { const s = show(w).toLowerCase().trim(); return Object.keys(ABOARD).find((n) => n.toLowerCase() === s) || (s && Object.keys(ABOARD).find((n) => n.toLowerCase().includes(s))); };
const pad = (n) => String(n).padStart(2, '0'), taps = [];
let notes = {}; try { notes = JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) { /* nothing kept, or a spoiled save */ }
const copy = (v) => JSON.parse(JSON.stringify(v)), t0 = performance.now();
const funcs = {
  time: () => { const d = new Date(); return Math.round((d.getHours() + d.getMinutes() / 60) * 1000) / 1000; },
  clock: () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; },
  date: () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  weather: () => 'rain', trainspeed: () => 110, cars: () => CARS.slice(), here: () => HERE, people: () => Object.keys(ABOARD),
  who: ([c]) => { const L = Object.keys(ABOARD).filter((n) => ABOARD[n] === c); if (c === HERE) L.push('you'); return L; },
  where: ([w]) => (['you', 'me', 'i'].includes(show(w).toLowerCase()) ? HERE : ABOARD[person(w)] ?? null),
  planets: () => ['mars', 'venus', 'moon'], up: ([p]) => (p === 'venus' ? -4 : 20), pointing: () => [5.5, -5],
  key: () => taps.shift() ?? null, held: () => false, timer: () => Math.round((performance.now() - t0) / 10) / 100, playing: () => voice.playing, look: () => 0,
  hear: ([t, last]) => (ear ? ear.hear(show(t), last) : null), saying: ([n, x]) => (ear ? ear.lines(show(n), x) : []), kept: ([n, d = null]) => (show(n) in notes ? copy(notes[show(n)]) : d), spell: ([s, more]) => (ear && ear.knows(show(s).toLowerCase()) ? show(s) : spell(show(s), more)),
};
const said = {};
// "every car" is eighteen orders: say it once
function toCars(what, c, v) {
  const s = said[what] ||= { cars: [], v: null, at: 0 };
  if (!s.at) s.at = setTimeout(() => { s.at = 0; train(`${what} ${s.v}: ${s.cars.length === CARS.length ? 'every car' : s.cars.join(', ')}`); s.cars = []; }, 0);
  s.cars.push(c); s.v = v;
}
const cmds = {
  clear: () => { if (carryOn) { carryOn = false; if (transcript) write('\n- - -\n\n', 'i1'); return; } log.textContent = ''; last = null; transcript = ''; stick = true; }, ink: ([c]) => { ink = Math.max(1, Math.min(3, c)); },
  wait: ([s], m) => m.wait(s), aloud: ([s]) => voice.say(plain(show(s))), hush: () => voice.hush(),
  keep: ([n, v]) => { notes[show(n)] = copy(v ?? null); label(); try { localStorage.setItem(SAVE, JSON.stringify(notes)); } catch (e) { /* no room, or not allowed: it forgets when the page closes */ } },
  lights: ([c, v]) => toCars('lamps', c, v === true || v === 1 ? 'on' : v ? Math.round(v * 100) + '%' : 'off'),
  blinds: ([c, v]) => toCars('blinds', c, v ? 'down' : 'up'),
  bell: () => train('the bell rings'), announce: ([s]) => train('loudspeaker: ' + plain(show(s)).slice(0, 120)),
};
// words the language has that do nothing here: how many things each takes
const QUIET = { cursor: [2, 2], dot: [2, 2], draw: [4, 4], box: [4, 4], block: [4, 4], ring: [3, 3], disc: [3, 3], letters: [3, 4], shape: [3, 4], beep: [0, 2], play: [1, 2], pause: [0, 0], point: [2, 2] };
const NAMES = { funcs: {}, cmds: { ...QUIET } }, host = { funcs: {}, cmds: {}, say: (s) => write(plain(s)) };
for (const n in QUIET) host.cmds[n] = () => {};
for (const n in FUNCS) { NAMES.funcs[n] = FUNCS[n].slice(0, 2); host.funcs[n] = FUNCS[n][2]; }
for (const n in funcs) { NAMES.funcs[n] = [0, 2]; host.funcs[n] = funcs[n]; }
for (const n in cmds) { NAMES.cmds[n] = [0, 2]; host.cmds[n] = cmds[n]; }

// ---------- running it ----------
let M = null, next = null, carryOn = false;       // next: a line sent while it was still talking
// the disk wipes the screen as it starts: with carry, that's skipped and the chat so far stays
function begin(carry, line = null) { taps.length = 0; next = line; carryOn = !!carry; M = new Machine(prog, host, {}); }
try { const was = localStorage.getItem(CHAT); if (was) write(was, 'i1'); } catch (e) { /* nothing kept */ }
let prog; try { prog = compile(DISK, NAMES); begin(true); } catch (e) { write(`This copy doesn't start.\nline ${e.line}: ${e.message}`); }
function answer(s) {
  ink = 2; stick = true; write(s + '\n'); taps.length = 0;
  M.answer(/^\s*-?(\d+\.?\d*|\.\d+)\s*$/.test(s) ? +s : s);
}
function frame() {
  requestAnimationFrame(frame); if (!M) return;
  const r = M.run(8);
  if (r === 'ask' && next !== null) { const s = next; next = null; answer(s); }
  else if (r === 'trouble') { const t = M.trouble; M = null; ink = 3; write(`\n\nIt stopped. That's a fault, so please copy the chat and send it to me.\n(line ${t.line}: ${t.message})\n\nSend anything to carry on.\n`); keepChat(); }
  else if (r === 'done') { M = null; ink = 1; write('\n(It has finished. Send anything to carry on.)\n'); keepChat(); }
}
requestAnimationFrame(frame);

$('f').addEventListener('submit', (e) => {
  e.preventDefault(); const s = typed(q.value).slice(0, 200); q.focus();
  if (!s) return; q.value = ''; send(s);
});
function send(s) {
  wake();
  if (!M) { if (prog) begin(true, s); return; }
  if (M.state === 'ask') answer(s); else { next = s; taps.push('enter'); }
}
// the button says it to him, so that he always knows which he is
$('voice').addEventListener('click', () => send(notes.pete_mute === true ? 'voice on' : 'voice off')); label();
// a tap on the chat hurries it up, as a key does on the train
log.addEventListener('click', () => { if (M && M.state !== 'ask' && String(getSelection()) === '') taps.push('space'); });

// ---------- the buttons ----------
let sure = 0;
$('again').addEventListener('click', (e) => {
  const b = e.currentTarget;
  if (!sure) { b.textContent = 'Forget all?'; b.className = 'sure'; sure = setTimeout(calm, 3000); return; }
  calm(); voice.hush(); notes = {}; label(); carryOn = false; try { localStorage.removeItem(SAVE); localStorage.removeItem(CHAT); } catch (x) { /* nothing to remove */ }
  cmds.clear(); if (prog) begin();
  function calm() { clearTimeout(sure); sure = 0; b.textContent = 'Start again'; b.className = ''; }
});
$('copy').addEventListener('click', async (e) => {
  const b = e.currentTarget, text = `Yappy Pete, test copy, ${MADE}\n\n${transcript}`; let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (x) {
    const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0;font-size:16px'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (y) { /* said below */ } a.remove();
  }
  b.textContent = ok ? 'Copied' : 'No luck'; setTimeout(() => { b.textContent = 'Copy chat'; }, 1500);
});

// a phone may drop the page when you look at something else: keep the chat for when you come back
document.addEventListener('visibilitychange', () => { if (document.hidden) { keepChat(); voice.hush(); } }); addEventListener('pagehide', keepChat);

// iPhones lay the keyboard over the page, so fit the page to what's left showing
const vv = window.visualViewport;
if (vv) { const fit = () => { if (Math.abs(vv.scale - 1) > 0.05) return; $('app').style.height = vv.height + 'px'; $('app').style.top = vv.offsetTop + 'px'; down(); }; vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit(); }
