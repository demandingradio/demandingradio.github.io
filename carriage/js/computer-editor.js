// Carriage: the program editor on the old computer: the lines you're writing, the cursor, undo, and how they're drawn,
// coloured by what each word is. old-computer.js opens it, runs what's in it and keeps it.
import { plain, COLS, ROWS, CW, CH } from './computer-screen.js';
import { clamp } from './util.js';

const COLOURED = new Set('put in add to take from couple uncouple if else end while repeat times as for each step line with send back leave again stop say write ask run own forever and or not mod is by then'.split(' '));

// S: the screen; saved(text, name): keep it (no name: it's still called what it was); name(): what it's called;
// cursor(): is the cursor lit just now; awake(): show it, a key's been pressed; manualOpen(): Page Up and Down are the manual's
export function makeEditor({ S, saved, name, cursor, awake, manualOpen }) {
  const E = { lines: [''], x: 0, y: 0, top: 0, left: 0, msg: '', bad: -1, undo: [], redo: [], last: '', cut: null };
  const text = () => E.lines.join('\n'),
    setText = (s, name) => {
      E.lines = plain(s.replace(/\r/g, '').replace(/\t/g, '  ')).replace(/\n+$/, '').split('\n'); E.x = E.y = E.top = E.left = 0;
      E.msg = ''; E.bad = -1; E.undo = []; E.redo = []; saved(text(), name);
    };
  const changed = (why) => { saved(text()); E.msg = ''; E.bad = -1; E.last = why; };
  const before = (why) => {
    if (why !== 'type' || E.last !== 'type') { E.undo.push([text(), E.x, E.y]); if (E.undo.length > 200) E.undo.shift(); } E.redo = [];
  };
  const swap = (from, to) => {
    const u = from.pop(); if (!u) return; to.push([text(), E.x, E.y]); E.lines = u[0].split('\n'); E.x = u[1]; E.y = u[2]; changed('undo');
  };
  const OPEN = /^\s*(if|while|repeat|for|line|forever|else)\b/i, SHUT = /^\s*(end|else)\b/i, dent = (s) => /^ */.exec(s)[0].length;
  // an "end" or an "else" steps back to sit under the thing it belongs to
  function settle(y) {
    const s = E.lines[y];
    if (!SHUT.test(s)) return;
    let d = 0;
    for (let i = y - 1; i >= 0; i--) {
      const q = E.lines[i];
      if (!q.trim()) continue;
      if (/^\s*end\b/i.test(q)) d++;
      else if (/^\s*(if|while|repeat|for|line|forever)\b/i.test(q)) {
        if (d) d--;
        else { const w = dent(q), was = dent(s); E.lines[y] = ' '.repeat(w) + s.trimStart(); if (y === E.y) E.x = Math.max(0, E.x + w - was); return; }
      }
    }
  }
  function put(s) {
    before(s.length > 1 ? 'paste' : 'type');
    const l = E.lines[E.y], parts = plain(s.replace(/\r/g, '').replace(/\t/g, '  ')).split('\n'), tail = l.slice(E.x);
    parts[0] = l.slice(0, E.x) + parts[0]; E.x = parts[parts.length - 1].length; parts[parts.length - 1] += tail;
    E.lines.splice(E.y, 1, ...parts); E.y += parts.length - 1; changed(s.length > 1 ? 'paste' : 'type');
  }
  function key(e, c, ctrl) {
    const L = E.lines, l = L[E.y], far = manualOpen() ? 0 : ROWS - 3; let moved = true;
    if (c === 'ArrowLeft') { if (ctrl) E.x = l.slice(0, E.x).replace(/\w*\W*$/, '').length; else if (E.x) E.x--; else if (E.y) { E.y--; E.x = L[E.y].length; } }
    else if (c === 'ArrowRight') {
      if (ctrl) E.x += /^\W*\w*/.exec(l.slice(E.x))[0].length; else if (E.x < l.length) E.x++; else if (E.y < L.length - 1) { E.y++; E.x = 0; }
    }
    else if (c === 'ArrowUp') E.y = Math.max(0, E.y - 1);
    else if (c === 'ArrowDown') E.y = Math.min(L.length - 1, E.y + 1);
    else if (c === 'PageUp') E.y = Math.max(0, E.y - far);
    else if (c === 'PageDown') E.y = Math.min(L.length - 1, E.y + far);
    else if (c === 'Home') { if (ctrl) E.y = 0; E.x = E.x === dent(l) ? 0 : dent(l); }
    else if (c === 'End') { if (ctrl) E.y = L.length - 1; E.x = L[E.y].length; }
    else if (c === 'Enter' || c === 'NumpadEnter') {
      before('enter'); settle(E.y); const q = L[E.y], pad = Math.min(dent(q), E.x) + (OPEN.test(q.slice(0, E.x)) ? 2 : 0);
      L.splice(E.y, 1, q.slice(0, E.x).trimEnd(), ' '.repeat(pad) + q.slice(E.x).trimStart()); E.y++; E.x = pad;
      changed('enter');
    }
    else if (c === 'Backspace') {
      if (E.x || E.y) before('type');
      if (E.x) { const n = !l.slice(0, E.x).trim() && E.x >= 2 && E.x % 2 === 0 ? 2 : 1; L[E.y] = l.slice(0, E.x - n) + l.slice(E.x); E.x -= n; }
      else if (E.y) { E.y--; E.x = L[E.y].length; L[E.y] += l; L.splice(E.y + 1, 1); }
      changed('type');
    }
    else if (c === 'Delete') {
      before('type');
      if (E.x < l.length) L[E.y] = l.slice(0, E.x) + l.slice(E.x + 1); else if (E.y < L.length - 1) { L[E.y] += L[E.y + 1]; L.splice(E.y + 1, 1); }
      changed('type');
    }
    else if (ctrl && c === 'KeyZ') swap(e.shiftKey ? E.redo : E.undo, e.shiftKey ? E.undo : E.redo); else if (ctrl && c === 'KeyY') swap(E.redo, E.undo);
    else if (ctrl && c === 'KeyX') {
      before('cut'); E.cut = L.splice(E.y, 1)[0];
      if (!L.length) L.push('');
      E.y = Math.min(E.y, L.length - 1); changed('cut');
      if (navigator.clipboard) navigator.clipboard.writeText(E.cut + '\n').catch(() => {});
    }
    else if (!ctrl && e.key.length === 1) { put(e.key); if (/^\s*(end|else)$/i.test(L[E.y])) settle(E.y); } else moved = false;
    E.x = Math.min(E.x, L[E.y].length); if (moved) awake(); return moved;
  }
  function draw() {
    const H = ROWS - 2, W = COLS - 4; E.top = clamp(E.top, Math.max(0, E.y - H + 1), E.y);
    E.left = E.x < W - 1 ? 0 : Math.max(E.left, E.x - W + 1);
    if (E.x < E.left) E.left = E.x;
    S.clear();
    for (let r = 0; r < H && r + E.top < E.lines.length; r++) {
      const y = r + E.top, l = E.lines[y]; if (y === E.bad) S.block(0, r * CH, 4 * CW - 2, CH, 1); S.at(0, r, String(y + 1).padStart(3), y === E.bad ? 3 : 1);
      let i = 0;
      for (const m of l.matchAll(/"[^"]*"?|#.*|[A-Za-z_]\w*|\s+|./g)) {
        const w = m[0],
          c = w[0] === '#' || (w.toLowerCase() === 'note' && !l.slice(0, m.index).trim()) ? 1 : w[0] === '"' ? 2 : COLOURED.has(w.toLowerCase()) ? 3 : 2,
          whole = c === 1 ? l.slice(m.index) : w;
        for (const ch of whole) { if (i >= E.left && i - E.left < W) S.glyph(ch, 1 + (4 + i - E.left) * CW, r * CH, c); i++; }
        if (whole !== w) break;
      }
    }
    S.bar(ROWS - 1, 1); S.at(0, ROWS - 1, ' ' + (name() || 'not on a disk yet'), 3);
    S.at(COLS - 16, ROWS - 1, `line ${E.y + 1} of ${E.lines.length}`.padStart(15), 3);
    if (E.msg) {
      const L = [''];
      for (const w of E.msg.split(' ')) {
        const q = L[L.length - 1]; if (q && q.length + w.length + 1 > COLS) L.push(w); else L[L.length - 1] = q ? q + ' ' + w : w;
      }
      L.slice(0, 3).forEach((s, i) => { const r = ROWS - 1 - Math.min(3, L.length) + i; S.bar(r, 0); S.at(0, r, s, 3); });
    }
    if (cursor()) S.block(1 + (4 + E.x - E.left) * CW - 1, (E.y - E.top) * CH, 2, CH - 1, 3);
  }
  return { E, text, setText, key, put, draw };
}
