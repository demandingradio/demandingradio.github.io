// Carriage: what you're writing on the typewriter: loose sheets, each a grid of letters, and where the next one lands.
// It works the way the machine does: a letter goes where the carriage is, on top of whatever was there. Two kindnesses
// a real one doesn't have: a word that won't fit is carried to the next line, and Backspace lifts the letter off.
// Nothing here draws or makes a noise (typewriter.js does); typed-page.js draws a sheet.
export const COLS = 48, ROWS = 30, MOST = 300;            // letters to a line, lines to a sheet, sheets to a book

const blankSheet = () => [];
const line = (sheet, r) => sheet[r] || '';
export const isBlank = (sheet) => !sheet.some((l) => l && l.trim());

export class Manuscript {
  constructor(kept) {
    this.sheets = [blankSheet()]; this.i = 0; this.r = 0; this.c = 0;
    if (kept && Array.isArray(kept.sheets) && kept.sheets.length) {
      this.sheets = kept.sheets.slice(0, MOST).map((s) => (Array.isArray(s) ? s.slice(0, ROWS).map((l) => String(l || '').slice(0, COLS)) : []));
      this.i = Math.min(Math.max(0, kept.i | 0), this.sheets.length - 1);
      this.r = Math.min(Math.max(0, kept.r | 0), ROWS - 1); this.c = Math.min(Math.max(0, kept.c | 0), COLS);
    }
  }
  get sheet() { return this.sheets[this.i]; }
  line(r = this.r) { return line(this.sheet, r); }
  keep() { return { sheets: this.sheets.map((s) => s.map((l) => (l || '').trimEnd())), i: this.i, r: this.r, c: this.c }; }
  // the sheets worth binding: everything up to the last one with something on it
  written() {
    let n = this.sheets.length;
    while (n && isBlank(this.sheets[n - 1])) n--;
    return this.sheets.slice(0, n).map((s) => Array.from({ length: s.length }, (_, r) => line(s, r).trimEnd()));
  }
  set(r, c, ch) {
    const s = this.sheet; while (s.length <= r) s.push('');
    const l = line(s, r).padEnd(c); s[r] = l.slice(0, c) + ch + l.slice(c + 1);
  }
  // type a letter. Answers what happened: { typed: [row, column, letter], line, carried: the row a word left, sheet, stuck }
  type(ch) {
    const did = {};
    if (this.c >= COLS) {
      const l = this.line(), m = ch !== ' ' && / (\S+)$/.exec(l), word = m && m[1].length < COLS - 1 ? m[1] : '';
      if (this.r + 1 < ROWS && this.line(this.r + 1).trim()) return { stuck: true };          // (there's writing on the next line: the margin holds)
      const from = this.r, sheet = this.sheet;
      if (!this.down(did, true)) return { stuck: true };
      if (word) {
        sheet[from] = l.slice(0, l.length - word.length).trimEnd(); did.carried = from;
        for (const q of word) { this.set(this.r, this.c, q); this.c++; }
      }
      did.line = true;
      if (ch === ' ') return did;
    }
    this.set(this.r, this.c, ch); did.typed = [this.r, this.c, ch]; this.c++;
    return did;
  }
  // the next line; at the foot of a sheet, the next sheet (a fresh one goes in if the next is written on and a word is running over)
  down(did = {}, fresh = false) {
    if (this.r + 1 < ROWS) { this.r++; this.c = 0; did.line = true; return did; }
    if (!this.sheets[this.i + 1] || (fresh && !isBlank(this.sheets[this.i + 1]))) {
      if (this.sheets.length >= MOST) return null;
      this.sheets.splice(this.i + 1, 0, blankSheet());
    }
    this.i++; this.r = this.c = 0; did.line = did.sheet = true; return did;
  }
  back() {
    if (this.c > 0) {
      this.c--; const l = this.line(), had = l[this.c] || ' ';
      if (this.c < l.length) this.sheet[this.r] = this.c === l.length - 1 ? l.slice(0, this.c) : l.slice(0, this.c) + ' ' + l.slice(this.c + 1);
      return { lifted: [this.r, this.c, had] };
    }
    if (this.r > 0) { this.r--; this.c = this.line().trimEnd().length; return { line: true }; }
    if (this.i > 0) { this.go(this.i - 1); return { line: true, sheet: true }; }
    return null;
  }
  move(dx, dy) {
    const r = Math.min(ROWS - 1, Math.max(0, this.r + dy)), c = Math.min(COLS, Math.max(0, this.c + dx));
    if (r === this.r && c === this.c) return null;
    this.r = r; this.c = c; return { line: dy !== 0 };
  }
  // put another sheet in the machine, at the end of what's on it
  go(i) {
    this.i = Math.min(this.sheets.length - 1, Math.max(0, i)); const s = this.sheet;
    let r = Math.min(ROWS, s.length) - 1; while (r > 0 && !line(s, r).trim()) r--;
    this.r = Math.max(0, r); this.c = line(s, this.r).trimEnd().length;
  }
  add() { if (this.sheets.length >= MOST) return false; this.sheets.splice(this.i + 1, 0, blankSheet()); this.i++; this.r = this.c = 0; return true; }
  bin() { this.sheets.splice(this.i, 1); if (!this.sheets.length) this.sheets.push(blankSheet()); this.go(Math.min(this.i, this.sheets.length - 1)); }
  // a lot at once, from the clipboard. Answers false if it ran out of sheets
  paste(text) {
    for (const ch of text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ')) {
      if (ch === '\n') { if (!this.down({}, true)) return false; continue; }
      if (ch < ' ') continue;
      if (this.type(ch).stuck) { if (!this.add()) return false; this.type(ch); }
    }
    return true;
  }
}
