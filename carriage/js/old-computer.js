// Carriage: the old computer in the observatory car (19). Sit down at it and it's yours: it runs programs in Shunt,
// a made-up language (shunt.js), which can write, draw, play notes, read the keys and work the train itself.
// Here is the computer around the language: the prompt, the disks, running a program, the keys, and where you sit.
// One program runs at a time, a few thousandths of a second each frame, and carries on when you get up and walk
// away. Around this file:
//   shunt.js              the language
//   computer-words.js     what a program can ask for besides: drawing, sound, the train
//   computer-ears.js      how the disk called pete listens
//   computer-editor.js    writing a program; computer-manual.js: the book beside it
//   computer-screen.js    the picture and its glass; computer-speaker.js: its sound
//   ../computer/disks.js  the disks it comes with
// Your disks and the program you left in it are kept in localStorage 'carriage_disks' (don't rename it).
import * as THREE from '../vendor/three.module.js';
import { compile, Machine, Trouble, nearest } from './shunt.js';
import { makeScreen, glassFor, plain, COLS, ROWS, CW, CH } from './computer-screen.js';
import { makeEditor } from './computer-editor.js';
import { makeSpeaker } from './computer-speaker.js';
import { addWords } from './computer-words.js';
import { makeEars } from './computer-ears.js';
import { DISKS } from '../computer/disks.js';
import { makeManual } from './computer-manual.js';
import { clamp, soft } from './util.js';

const SAVE = 'carriage_disks';

export function makeComputer(A) {
  const S = makeScreen(), car = A.train.cars.find((c) => c.k === 19), glass = car.screens[1], mat = glassFor(S.tex);
  glass.material = mat; glass.castShadow = false;
  const seat = car.seats.filter((s) => s.kind === 'chair').sort((a, b) => Math.hypot(a.near.x - glass.position.x,
    a.near.z - glass.position.z) - Math.hypot(b.near.x - glass.position.x, b.near.z - glass.position.z))[0];
  let touched = 0, drawn = '';              // touched: goes up whenever anything's typed or changed; drawn: what the screen showed when it was last drawn
  let on = false, k = 0, lean = 0, leanWant = 0, mode = 'prompt', t0 = 0, now = 0, drive = null;
  const down = new Set(), taps = [], speaker = makeSpeaker(A, glass), ears = makeEars();

  // ---------- what's kept ----------
  let kept = { v: 1, disks: {}, notes: {}, name: '', text: null };
  try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.disks) kept = { ...kept, ...s }; } catch (e) { /* a spoiled save: start again */ }
  let saveAt = 0;
  const store = () => { saveAt = 1; },
    storeNow = () => {
      saveAt = 0;
      try { localStorage.setItem(SAVE, JSON.stringify(asCame() ? { ...kept, text: null } : kept)); return true; } catch (e) { return false; }
    };
  // a disk just as it came isn't worth keeping a copy of: its name will do
  const asCame = () => { const d = shipped(kept.name); return !!d && kept.text === d.text.replace(/\n+$/, ''); };
  const shipped = (n) => DISKS.find((d) => d.name === n), disk = (n) => (n in kept.disks ? kept.disks[n] : shipped(n) ? shipped(n).text : null);
  const diskList = () => [...DISKS.map((d) => ({ name: d.name, note: n(d.name) ? 'your own copy'
    : d.note, mine: n(d.name) })),
      ...Object.keys(kept.disks).filter((q) => !shipped(q)).sort().map((q) => ({ name: q, note: `${kept.disks[q].split('\n').length} lines`, mine: true }))];
  function n(q) { return q in kept.disks; }
  const okName = (s) => plain(s).toLowerCase().replace(/[^a-z0-9 _-]/g, '').trim().slice(0, 20);

  // ---------- the program in it ----------
  const { E, text, setText, key: editKey, put, draw: drawEdit } = makeEditor({ S, name: () => kept.name, cursor: () => on && blink(), awake: () => click_(),
    manualOpen: () => manual.on, saved(t, name) { touched++; if (name !== undefined) kept.name = name; kept.text = t; store(); } });
  { const d = shipped(kept.name) || shipped('sky'); if (kept.text !== null) setText(kept.text, kept.name); else setText(d.text, d.name); }
  const blink = () => (now - t0) % 1 < 0.6;
  const click_ = () => { t0 = now; };

  // ---------- running ----------
  let M = null, mine = false, mem = {}, defs = '', shownAt = 0;      // M: what's running; mine: it's the program (not a line from the prompt)
  const NAMES = { funcs: {}, cmds: {} }, host = { funcs: {}, cmds: {}, say: (s) => S.say(s) };
  // words the computer learnt later: a program that already has one as a name of its own keeps it
  const LATER = ['spell', 'hear', 'saying', 'aloud'];
  function compileIt(src, known) {
    const funcs = { ...NAMES.funcs }, cmds = { ...NAMES.cmds }, drop = (w) => { delete funcs[w]; delete cmds[w]; }; for (const w of LATER) if (known.includes(w)) drop(w);
    for (;;) {
      try { return compile(src, { ...NAMES, funcs, cmds }, known); }
      catch (e) {
        const w = e instanceof Trouble && LATER.find((q) => (funcs[q] || cmds[q]) && e.message.startsWith(`"${q}" is one of my own words`));
        if (!w) throw e;
        drop(w);
      }
    }
  }
  function begin(src, whole) {
    const p = compileIt(src, Object.keys(whole ? {} : mem)); ears.begin(src); M = new Machine(p, host, whole ? {} : mem); mine = whole;
    mode = 'run'; taps.length = 0; started = now; asked = false;
    return p;
  }
  let started = 0;
  function runIt() {
    E.msg = ''; E.bad = -1; const src = text();
    try {
      S.ink = 3; const p = begin(src, true); S.clear(); const L = src.split('\n');
      defs = Object.values(p.lines).map((l) => L.slice(l.from - 1, l.to).join('\n')).join('\n');
    } catch (e) {
      if (!(e instanceof Trouble)) throw e;
      edit(); E.bad = e.line - 1; E.y = e.line - 1; E.x = E.lines[E.y].length; E.msg = `line ${e.line}: ${e.message}`;
      A.fx().play('tick');
    }
  }
  function finish(how) {
    const m = M; M = null; if (how === 'done') speaker.quiet(); else speaker.hush(); mem = { ...mem, ...m.memory }; S.ink = 2; if (S.cx) S.newline(); S.bar(S.cy, 0);
    if (how === 'trouble') {
      const n = m.trouble.line - (mine ? 0 : defs ? defs.split('\n').length : 0); S.ink = 3;
      if (mine) { E.bad = n - 1; E.y = clamp(n - 1, 0, E.lines.length - 1); E.x = E.lines[E.y].length; E.msg = `line ${n}: ${m.trouble.message}`; }
      S.say((mine ? `line ${n}: ` : '') + m.trouble.message + '\n'); S.ink = 2;
    }
    else if (how === 'halt') S.say(mine ? `stopped on line ${m.p.code[Math.max(0, m.pc - 1)].line}\n` : 'stopped\n');
    prompt();
  }
  const halt = () => { if (M) finish('halt'); };
  // the prompt: one line at a time
  let buf = '', bufX = 0, hist = [], histAt = 0, px0 = 0, py0 = 0;
  function prompt(fresh) {
    mode = 'prompt';
    if (fresh) { S.clear(); S.ink = 2; }
    if (S.cx) S.newline();
    S.bar(S.cy, 0); S.ink = 3; S.say('> '); S.ink = 2; buf = ''; bufX = 0; field(); click_();
  }
  function field() { px0 = S.cx; py0 = S.cy; }
  function drawField() {
    let y = py0; const rows = Math.floor((px0 + buf.length) / COLS);
    while (py0 + rows >= ROWS) { S.up(); py0--; }
    y = py0;
    for (let i = 0; i <= buf.length; i++) {
      const c = (px0 + i) % COLS, r = y + Math.floor((px0 + i) / COLS); S.block(1 + c * CW - 1, r * CH, CW, CH, 0);
      if (i < buf.length) S.glyph(buf[i], 1 + c * CW, r * CH, 3);
    }
    if (on && blink()) { const c = (px0 + bufX) % COLS, r = y + Math.floor((px0 + bufX) / COLS); S.block(c * CW, r * CH, 2, CH - 1, 3); }
  }
  function wipeEnd() {
    const i = buf.length + 1, c = (px0 + i) % COLS, r = py0 + Math.floor((px0 + i) / COLS); if (r < ROWS) S.block(c * CW, r * CH, CW, CH, 0);
  }
  function leaveField() {
    bufX = buf.length; t0 = now - 0.9; drawField(); S.cx = (px0 + buf.length) % COLS;
    S.cy = py0 + Math.floor((px0 + buf.length) / COLS);
    if (S.cy >= ROWS) S.cy = ROWS - 1;
    S.newline();
  }
  function fieldKey(e, c, ctrl) {
    if (c === 'ArrowLeft') bufX = Math.max(0, bufX - 1);
    else if (c === 'ArrowRight') bufX = Math.min(buf.length, bufX + 1);
    else if (c === 'Home') bufX = 0;
    else if (c === 'End') bufX = buf.length;
    else if (c === 'Backspace') { if (bufX) { buf = buf.slice(0, bufX - 1) + buf.slice(bufX); bufX--; wipeEnd(); } }
    else if (c === 'Delete') { if (bufX < buf.length) { buf = buf.slice(0, bufX) + buf.slice(bufX + 1); wipeEnd(); } }
    else if (!ctrl && e.key.length === 1 && buf.length < 200) { const q = plain(e.key); buf = buf.slice(0, bufX) + q + buf.slice(bufX); bufX += q.length; }
    else return false;
    click_(); return true;
  }
  const setBuf = (s) => {
    for (let i = buf.length; i >= 0; i--) {
      const c = (px0 + i) % COLS, r = py0 + Math.floor((px0 + i) / COLS); if (r < ROWS) S.block(c * CW, r * CH, CW, CH, 0);
    }
    buf = s; bufX = s.length; click_();
  };
  function enter() {
    const s = buf.trim(); leaveField(); buf = '';
    if (!s) return prompt();
    if (hist[hist.length - 1] !== s) hist.push(s);
    histAt = hist.length; const w = s.split(/\s+/), c = w[0].toLowerCase(), rest = okName(s.slice(w[0].length)); S.ink = 2;
    const say = (q) => { S.say(q + '\n'); prompt(); };
    if (w.length === 1) {
      if (c === 'help') return say('F1 opens the manual beside you.\n\nedit      see the program (F3)\nrun       run it, or stop it (F5)\ndisks     the box of disks (F2)\nload sky  put a disk in\nsave sky  put the program on a disk (F4)\nnew       start an empty program\ncopy      take the program to your clipboard\nbye       get up (F8)\n\nAnything else is Shunt, and is done at once:\nsay 2 + 2');
      if (c === 'edit' || c === 'list') return edit();
      if (c === 'run') return runIt();
      if (c === 'disks') return disks();
      if (c === 'new') { setText('', ''); return edit(); }
      if (c === 'bye' || c === 'off') { prompt(); return close(); }
      if (c === 'cls') return prompt(true);
      if (c === 'copy') {
        if (navigator.clipboard) navigator.clipboard.writeText(text()).then(() => A.say('The program is on your clipboard.', 'Paste one in with Ctrl V.'),
          () => A.say('That didn\u2019t copy.'));
        return prompt();
      }
    }
    if (c === 'save') { const n = rest || kept.name; return n ? save(n) : say('save it as what? save fred'); }
    if (c === 'load') return rest
      ? (disk(rest) === null ? say(`there's no disk called ${rest}.${nearest(rest, diskList().map((d) => d.name))}`) : read(rest, 'edit')) : disks();
    if (c === 'wipe') {
      if (!(rest in kept.disks)) return say(shipped(rest) ? `${rest} came with the computer, so it can't be wiped` : `there's no disk called ${rest}`);
      delete kept.disks[rest]; storeNow();
      return say(shipped(rest) ? `your copy is gone, and the old ${rest} is back` : `${rest} is blank now`);
    }
    const src = (defs ? defs + '\n' : ''); let err = null;
    for (const t of NAMES.funcs[/^\w*/.exec(s)[0].toLowerCase()] ? [`say ${s}`] : [s, `say ${s}`]) {
      try { S.ink = 3; begin(src + t, false); return; } catch (e) { if (!(e instanceof Trouble)) throw e; err = err || e; }
    }
    S.ink = 2; say(err.message);
  }
  // ---------- disks ----------
  let dAt = 0, sure = '';
  function edit() { if (M) { M = null; speaker.hush(); } mode = 'edit'; click_(); }
  function disks() { if (M) { M = null; speaker.hush(); } mode = 'disks'; sure = ''; dAt = Math.max(0, diskList().findIndex((d) => d.name === kept.name)); }
  function drawDisks() {
    const L = diskList(), H = ROWS - 5, top = clamp(dAt - (H >> 1), 0, Math.max(0, L.length - H)); S.clear();
    S.at(1, 0, 'DISKS', 3);
    for (let r = 0; r < H && r + top < L.length; r++) {
      const d = L[r + top], y = r + 2, me = r + top === dAt; if (me) S.bar(y, 1); S.at(1, y, d.name, 3); S.at(16, y, d.note.slice(0, COLS - 17), me ? 3 : 2);
    }
    S.at(1, ROWS - 2,
      sure ? (shipped(sure) ? `Delete again to go back to the old ${sure}` : `Delete again to wipe ${sure} for good`) : 'Enter run it   Space see it   Delete wipe it',
      sure ? 3 : 2);
    S.at(1, ROWS - 1, 'A disk called start runs when the train does.', 2);
  }
  function diskKey(c) {
    const L = diskList();
    if (c === 'ArrowUp') dAt = (dAt + L.length - 1) % L.length;
    else if (c === 'ArrowDown') dAt = (dAt + 1) % L.length;
    else if (c === 'Enter' || c === 'NumpadEnter') return read(L[dAt].name, 'run');
    else if (c === 'Space' || c === 'ArrowRight') return read(L[dAt].name, 'edit');
    else if (c === 'Delete' || c === 'Backspace') {
      const d = L[dAt];
      if (!d.mine) return;
      if (sure !== d.name) { sure = d.name; return; }
      delete kept.disks[d.name]; storeNow(); A.fx().play('hammer'); dAt = Math.min(dAt, diskList().length - 1);
    }
    else return;
    sure = '';
  }
  function read(name, then) {
    drive = { t: 0, name, then }; mode = 'drive'; M = null; speaker.hush(); S.clear(); S.ink = 2; S.say(`reading ${name}`); speaker.grind();
    if (then === 'run') ears.send(disk(name) || '');   // (whatever it's going to need can be on its way while the drive grinds)
  }
  function save(name) {
    name = okName(name);
    if (!name) return;
    kept.name = name; kept.disks[name] = text(); const ok = storeNow(); speaker.grind();
    if (mode === 'edit') { E.msg = ok ? `saved on the disk called ${name}` : 'there was no room to save it'; E.bad = -1; }
    else { S.say(ok ? `saved on the disk called ${name}\n` : 'there was no room to save it\n'); prompt(); }
  }
  let naming = null;       // typing a name for the disk, along the bottom of the editor
  function nameKey(e, c) {
    if (c === 'Enter' || c === 'NumpadEnter') { const n = okName(naming); naming = null; if (n) save(n); }
    else if (c === 'Tab' || c === 'F4') naming = null;
    else if (c === 'Backspace') naming = naming.slice(0, -1);
    else if (e.key.length === 1 && !e.ctrlKey && naming.length < 20) naming += plain(e.key);
  }

  addWords(NAMES, host, { A, S, speaker, ears, taps, down, now: () => now, since: () => started, notes: () => kept.notes, store });

  // ---------- the manual ----------
  const manual = makeManual(A);
  { const m = car.booklet, g = m.userData.cv.getContext('2d'); g.scale(0.5, 0.5); manual.cover(g); m.material.map.needsUpdate = true; }

  // ---------- keys ----------
  const KEYN = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Space: 'space', Enter: 'enter',
    NumpadEnter: 'enter', Backspace: 'backspace', ShiftLeft: 'shift', ShiftRight: 'shift', Delete: 'delete', Home: 'home',
    End: 'end' },
    nameOf = (e) => KEYN[e.code] || (/^Key[A-Z]$/.test(e.code) && e.key.length !== 1 ? e.code[3].toLowerCase() : e.key.length === 1 ? e.key.toLowerCase() : null);
  let lastClack = 0; const clack = () => { if (now - lastClack > 0.03) { lastClack = now; A.fx().play('hammer'); } };
  addEventListener('keyup', (e) => {
    const n = nameOf(e);
    if (n) down.delete(n);
    if (/^Key/.test(e.code)) down.delete(e.code[3].toLowerCase());
    if (/^Digit/.test(e.code)) down.delete(e.code[5]);
  });
  addEventListener('blur', () => down.clear());
  addEventListener('wheel', (e) => {
    if (!on || !document.pointerLockElement) return;
    if (manual.on) return manual.wheel(e.deltaY);
    leanWant = clamp(leanWant + e.deltaY * (e.deltaMode === 1 ? 33 : 1) * 0.0009, 0, 1);
  }, { passive: true });
  addEventListener('paste', (e) => {
    if (!on) return; const s = e.clipboardData && e.clipboardData.getData('text'); if (!s) return; e.preventDefault(); paste(s);
  });
  function paste(s) {
    s = s.slice(0, 1000000); touched++;
    if (mode === 'edit' && naming === null) { put(s); click_(); }
    else if (mode === 'prompt' || (M && M.state === 'ask')) {
      const q = plain(s).split('\n')[0].slice(0, 200 - buf.length); buf = buf.slice(0, bufX) + q + buf.slice(bufX);
      bufX += q.length; click_();
      if (mode === 'prompt' && plain(s).trim().includes('\n')) { setBuf(''); setText(s, ''); edit(); E.msg = 'pasted: F5 runs it'; }
    }
  }
  function key(e) {
    if (!on) return manual.key(e);
    const c = e.code, ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && c === 'KeyV') return true;
    e.preventDefault(); touched++;
    if (k < 0.5) return true;
    const once = !e.repeat;
    if (c === 'F1') { if (once) manual.on ? manual.close() : manual.open(true); return true; }
    if (manual.on && (c === 'PageUp' || c === 'PageDown')) { manual.go(c === 'PageDown' ? 1 : -1); return true; }
    if (c === 'F8') { if (once) close(); return true; }
    if (mode === 'drive') return true;
    if (naming !== null) { nameKey(e, c); clack(); return true; }
    if (ctrl && c === 'KeyC') { if (M) halt(); return true; }
    if (c === 'F5' || (ctrl && (c === 'Enter' || c === 'NumpadEnter'))) {
      if (once) { clack(); if (M) halt(); else { if (mode === 'prompt') leaveField(); runIt(); } } return true;
    }
    if (c === 'F2') { if (once) { clack(); if (mode === 'disks') prompt(true); else disks(); } return true; }
    if (c === 'F3' || (c === 'Tab' && !(M && M.state !== 'ask'))) { if (once) { clack(); if (mode === 'edit') prompt(true); else edit(); } return true; }
    if (c === 'F4') { if (once) { clack(); if (mode !== 'edit') edit(); naming = kept.name; } return true; }
    if (/^F\d+$/.test(c)) return true;
    if (M) {
      const n = nameOf(e);
      if (M.state === 'ask') {
        if ((c === 'Enter' || c === 'NumpadEnter') && once) {
          const s = buf; leaveField(); buf = ''; bufX = 0; asked = false; clack(); M.answer(/^\s*-?(\d+\.?\d*|\.\d+)\s*$/.test(s) ? +s : s);
        }
        else if (fieldKey(e, c, ctrl)) clack();
        return true;
      }
      if (n && !ctrl) {
        if (/^Key/.test(c)) down.add(c[3].toLowerCase());
        down.add(n);
        if (once || taps.length < 2) { taps.push(n); if (taps.length > 16) taps.shift(); }
        if (M.state === 'wait' && M.until === Infinity && once) M.until = 0;
      }
      return true;
    }
    if (mode === 'edit') { if (editKey(e, c, ctrl)) clack(); return true; }
    if (mode === 'disks') { if (c === 'Backspace' || c === 'Delete' ? once : true) diskKey(c); clack(); return true; }
    if (c === 'Enter' || c === 'NumpadEnter') { if (once) { clack(); enter(); } }
    else if (c === 'ArrowUp' || c === 'ArrowDown') {
      if (hist.length) { histAt = clamp(histAt + (c === 'ArrowUp' ? -1 : 1), 0, hist.length); setBuf(hist[histAt] || ''); clack(); }
    }
    else if (fieldKey(e, c, ctrl)) clack();
    return true;
  }
  function mouse(e) { return manual.on && !on ? manual.mouse(e) : true; }

  // ---------- sitting down to it ----------
  const V = new THREE.Vector3(), N = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(),
    LK = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3();
  function open(then) {
    if (on) return;
    const w = A.taken(seat);
    if (w) return A.say('Somebody\u2019s sitting there.');
    A.freeHands();
    if (A.P.seat !== seat) A.sitDown(seat);
    on = true; leanWant = lean = 0; down.clear(); click_();
    if (then === 'disks') disks();
    A.help();
  }
  function close() {
    if (!on) return;
    on = false; naming = null; down.clear();
    if (manual.on) manual.close();
    storeNow(); A.standUp(); A.P.x = seat.near.x + 0.5; A.P.z = seat.near.z; A.help();
  }
  function place(cam) {
    if (k < 0.001) return;
    const e = soft(k), half = Math.tan(cam.fov * Math.PI / 360), asp = cam.aspect;
    let d = Math.max(0.118 / half, 0.158 / half / asp) * (1.1 + lean * 0.75), off = 0;
    if (manual.k > 0) { const wide = manual.share() * manual.k; d = Math.max(d, 0.158 / half / asp / (1 - wide) * 1.04); off = half * asp * d * wide; }
    glass.getWorldPosition(V); N.set(0, 0, 1).applyQuaternion(glass.getWorldQuaternion(Q1)); side.crossVectors(UP, N);
    LK.lookAt(V.clone().add(N), V, UP); Q1.setFromRotationMatrix(LK); V.addScaledVector(N, d).addScaledVector(side, -off);
    cam.position.lerp(V, e); Q0.copy(cam.quaternion); cam.quaternion.slerpQuaternions(Q0, Q1, e);
  }

  // ---------- each frame ----------
  let asked = false, booted = false;
  function step(dt, t, live) {
    now = t; k = clamp(k + (on && A.P.sit >= 0.5 ? dt / 0.7 : -dt / 0.5), 0, 1);
    lean += (leanWant - lean) * Math.min(1, dt * 8);
    if (on && A.P.seat !== seat) { on = false; if (manual.on) manual.close(); A.help(); }
    manual.step(dt); ears.step();
    if (!live) return;
    if (!booted) {
      booted = true; const s = 'start' in kept.disks ? 'start' : null, src = s ? kept.disks.start : shipped('sky').text;
      try { S.ink = 3; begin(src, false); mine = src === text(); } catch (e) { prompt(true); }
    }
    if (saveAt > 0 && (saveAt -= dt) <= 0) storeNow();
    if (drive) {
      drive.t += dt;
      if (Math.floor(drive.t * 6) > Math.floor((drive.t - dt) * 6) && drive.t < 0.6) S.say('.');
      if (drive.t > 0.75) {
        const d = drive; drive = null; mode = 'edit'; const s = disk(d.name); if (s !== null) setText(s, d.name); if (d.then === 'run') runIt(); else edit();
      }
    }
    if (M && ears.waiting) started = now;                // (it hasn't begun: the dictionary it wants is still coming)
    else if (M) {
      const r = M.run(on ? 6 : A.train.car >= 18 ? 3 : 2);
      if (r === 'done' || r === 'trouble') { finish(r); }
      else if (r === 'ask' && !asked) { asked = true; taps.length = 0; buf = ''; bufX = 0; field(); click_(); }
      if (M && M.state !== 'ask') asked = false; }
    speaker.step();
    const near = Math.abs(A.train.car - 19) < 1.5 || on; if (!near) return;
    // the editor, the disks and the line you're typing are drawn again only when they've changed, or something else has drawn over them
    const field_ = mode === 'prompt' || !!(M && M.state === 'ask' && asked);
    if (mode === 'edit' || mode === 'disks' || field_) {
      const is = [mode, touched, on && blink(), kept.name, naming, E.x, E.y, E.msg, E.bad, dAt, sure, buf, bufX, px0, py0].join('|');
      if (S.dirty || is !== drawn) {
        drawn = is;
        if (mode === 'edit') {
          drawEdit(); if (naming !== null) { S.bar(ROWS - 2, 0); S.at(0, ROWS - 2, 'save it on a disk called: ' + naming + (blink() ? '_' : ''), 3); }
        }
        else if (mode === 'disks') drawDisks();
        else drawField();
      }
    }
    if (!M || M.state !== 'run' || now - shownAt > 0.15) { S.show(); shownAt = now; }
    mat.uniforms.time.value = t % 1000; mat.uniforms.bright.value = 0.62 / clamp(A.exposure(), 0.35, 6);
  }
  const help = () => {
    if (manual.on && !on) return '';
    if (!on) return null;
    const pages = manual.on ? ' &nbsp; <b>Page Up</b> <b>Page Down</b> turn its pages' : '';
    return `<b>F1</b> the manual &nbsp; <b>F2</b> disks &nbsp; <b>F3</b> the program &nbsp; <b>F4</b> save &nbsp; <b>F5</b> run or stop &nbsp; <b>F8</b> get up${pages}`;
  };
  return { open, close, key, mouse, step, place, help, manual, paste, get on() { return on; },
    get busy() { return on || manual.on; }, get k() { return k; }, S, E, get M() { return M; }, get mode() { return mode; },
    get kept() { return kept; }, NAMES, host, setText, text, runIt, halt, disk, seat, glass, get mem() { return mem; },
    get buf() { return buf; } };
}
