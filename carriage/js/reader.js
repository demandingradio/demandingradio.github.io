// Carriage: setting a library book in pages. Takes one volume's text (the bare format the library's
// build writes, see carriage-dev/library/tools/convert.js) and lays it out once, the way a printer
// would: a title page, a contents page, chapters starting on a fresh page, justified paragraphs,
// verse kept to its lines, plays with their speakers, notes at the back. Then draws any page on demand.
// It's set in a worker (set-book.js) if there can be one, so this file mustn't need a page until something's drawn.
//   #n text   heading (ordinal<TAB>title)   >   set off      |  verse line   @NAME  speaker
//   *  break   -  list item / note ("-{n} ...")   inline: _italic_  {n} note mark

export const PW = 960, PH = 1450;                 // a page, in canvas pixels
const TOP = 132, BOT = 128, IN = 104, OUT = 92;   // margins (IN = the gutter side)
const FS = 27, LH = 39;                           // body type and leading
const SERIF = 'Georgia, "Times New Roman", serif';
const PAPER = '#f1e7d0', INK = '#231a12';

// ---------- measuring ----------
const mc = (typeof document === 'undefined' ? new OffscreenCanvas(8, 8) : document.createElement('canvas')).getContext('2d');
const fonts = {
  r: `${FS}px ${SERIF}`, i: `italic ${FS}px ${SERIF}`, s: `${Math.round(FS * 0.62)}px ${SERIF}`,
  qr: `${FS - 2}px ${SERIF}`, qi: `italic ${FS - 2}px ${SERIF}`, qs: `${Math.round((FS - 2) * 0.62)}px ${SERIF}`,
  h1: `40px ${SERIF}`, h2: `34px ${SERIF}`,          // (chapters' titles)
};
const wcache = new Map();
function width(style, s) {
  const k = style + '\u0001' + s;
  let w = wcache.get(k);
  if (w === undefined) { mc.font = fonts[style]; w = mc.measureText(s).width; wcache.set(k, w); if (wcache.size > 200000) wcache.clear(); }
  return w;
}
// a worker's letters should be the page's own, to the last fraction, but that's the browser's business: so it sends some of
// the widths it measured (every word with an unusual letter in it, and a few hundred of the rest) and the page tries them
const UNUSUAL = /[^\u0001-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2026]/;
export function someWidths(most = 300) {
  const out = [], every = Math.max(1, Math.floor(wcache.size / most));
  let i = 0;
  for (const [k, w] of wcache) if (i++ % every === 0 || UNUSUAL.test(k)) out.push([k, w]);
  wcache.clear();                       // (the next book's are its own)
  return out;
}
export const sameWidths = (list) => list.every(([k, w]) => {
  const at = k.indexOf('\u0001');
  return width(k.slice(0, at), k.slice(at + 1)) === w;
});

// a volume's text, fetched and unpacked
export async function bookText(url) {
  const [{ BrotliDecode }, r] = await Promise.all([import('../vendor/brotli-decode.js'), fetch(url)]);
  if (!r.ok) throw new Error(url.split('/').pop() + ' ' + r.status);
  const buf = new Uint8Array(await r.arrayBuffer());
  const out = BrotliDecode(new Int8Array(buf.buffer, buf.byteOffset, buf.length));
  return new TextDecoder().decode(new Uint8Array(out.buffer, out.byteOffset, out.length));
}

// inline text -> words: each word is a list of parts {s, st} (st: 'r' roman, 'i' italic, 's' note mark)
function words(text, quote) {
  const R = quote ? 'qr' : 'r', I = quote ? 'qi' : 'i', S = quote ? 'qs' : 's';
  const out = []; let ital = false, cur = [], buf = '';
  const flush = () => { if (buf) { cur.push({ s: buf, st: ital ? I : R }); buf = ''; } };
  const endWord = (space) => {
    flush(); if (cur.length) { const w = { p: cur, sp: space }; w.w = cur.reduce((a, q) => a + width(q.st, q.s), 0); out.push(w); } cur = [];
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '_') { flush(); ital = !ital; continue; }
    if (ch === '{') { const j = text.indexOf('}', i); if (j > i && j - i < 6) { flush(); cur.push({ s: text.slice(i + 1, j), st: S }); i = j; continue; } }
    if (ch === ' ') { endWord(true); continue; }
    buf += ch;
    if ((ch === '\u2014' || ch === '\u2e3a' || ch === '\u2e3b') && text[i + 1] && text[i + 1] !== ' ') endWord(false);   // a line may break after a dash
  }
  endWord(false);
  return out;
}

// ---------- the layout ----------
// lines: {y, x0, items: [{x, p}], cls}   pages: {lines, kind, head, folio, start: [block, word]}
export function layout(text, meta) {
  const job = setting(text, meta);
  let r;
  do r = job.next(); while (!r.done);
  return r.value;
}
// the same, a few thousandths of a second at a time, with the picture drawn in between (for when there's no worker)
export async function layoutGently(text, meta, ms = 6) {
  const job = setting(text, meta);
  for (;;) {
    const until = performance.now() + ms;
    let r;
    do r = job.next(); while (!r.done && performance.now() < until);
    if (r.done) return r.value;
    await new Promise((ok) => setTimeout(ok, 0));
  }
}
// sets the book, stopping for breath every few paragraphs
function* setting(text, meta) {
  const blocks = text.split('\n').filter((l) => l.length);
  const pages = [];
  const W = PW - IN - OUT;
  let page = null, y = 0, afterHead = true;
  // where this volume's chapters start: [{title, page}]
  const toc = [];
  let chapter = '';
  const newPage = (kind = 'text') => { page = { lines: [], kind, head: chapter, start: null }; pages.push(page); y = TOP; };
  const room = (h) => { if (y + h > PH - BOT) { newPage(); return true; } return false; };
  const mark = (b, w) => { if (!page.start) page.start = [b, w]; };
  // set a run of words in lines of width w from x0; justify all but the last line
  function setWords(ws, x0, w, o, b) {
    const sp = width(o.q ? 'qr' : 'r', ' ');
    let i = 0, first = true;
    while (i < ws.length) {
      const ind = first ? (o.indent || 0) : (o.hang || 0);
      const avail = w - ind;
      let j = i, nat = 0;
      while (j < ws.length) {
        const add = (j > i && ws[j - 1].sp ? sp : 0) + ws[j].w;
        if (j > i && nat + add > avail) break;
        nat += add; j++;
      }
      if (j === i) j = i + 1;   // a word wider than the line goes on it anyway
      room(o.lh);
      mark(b, i);
      const last = j >= ws.length;
      const gaps = []; for (let k = i + 1; k < j; k++) if (ws[k - 1].sp) gaps.push(k);
      let extra = 0;
      if (o.justify && !last && gaps.length) { extra = (avail - nat) / gaps.length; if (extra > sp * 2.6) extra = 0; }
      let x = x0 + ind;
      if (o.center) x = x0 + (w - nat) / 2;
      const items = [];
      for (let k = i; k < j; k++) {
        if (k > i && ws[k - 1].sp) x += sp + extra;
        items.push({ x, p: ws[k].p }); x += ws[k].w;
      }
      page.lines.push({ y, items });
      y += o.lh; i = j; first = false;
    }
  }
  function heading(level, t, b) {
    const parts = t.split('\t');
    if (level <= 2) {
      if (page.lines.length || page.kind !== 'text') newPage();
      chapter = parts[parts.length - 1]; page.head = ''; page.opens = true;
      toc.push({ title: parts.join(' \u00b7 '), page: pages.length - 1, level });
      y = TOP + PH * 0.14;
      mark(b, 0);
      if (parts.length > 1) { page.lines.push({ y, items: [{ x: -1, cap: parts[0].toUpperCase(), size: 22 }] }); y += 46; }
      // the title, centred, wrapped by hand at its own size
      const ws = parts[parts.length - 1].split(' '); let line = '';
      const lines = [];
      for (const w of ws) {
        const tryL = line ? line + ' ' + w : w; if (width(level === 1 ? 'h1' : 'h2', tryL) > PW - IN - OUT && line) { lines.push(line); line = w; } else line = tryL;
      }
      if (line) lines.push(line);
      for (const l of lines) { page.lines.push({ y, items: [{ x: -1, big: l, size: level === 1 ? 40 : 34 }] }); y += level === 1 ? 52 : 46; }
      y += LH * 1.6;
    } else {
      room(LH * 3);
      y += LH * 0.6; mark(b, 0);
      setWords(words('_' + parts.join(' \u00b7 ') + '_'), IN, W, { center: true, lh: LH }, b);
      y += LH * 0.4;
    }
    afterHead = true;
  }
  newPage('title'); newPage('toc');      // filled in at the end
  newPage();
  page.head = '';
  for (let b = 0; b < blocks.length; b++) {
    if (b % 16 === 15) yield;
    const L = blocks[b], c = L[0];
    if (c === '#') { const lv = +L[1] || 2; heading(lv, L.slice(3), b); continue; }
    if (c === '*') {
      room(LH * 2); y += LH * 0.5; mark(b, 0);
      page.lines.push({ y, items: [{ x: -1, cap: '*\u2003\u2003*\u2003\u2003*', size: 22 }] }); y += LH * 1.2; afterHead = true;
      continue;
    }
    if (c === '@') {
      room(LH * 2.2); y += LH * 0.3; mark(b, 0);
      page.lines.push({ y, items: [{ x: IN, cap: L.slice(1).toUpperCase(), size: 20, left: true }] }); y += LH * 0.95;
      afterHead = true; continue;
    }
    let q = false, s = L;
    if (c === '>') { q = true; s = L.slice(1); }
    if (s[0] === '|') {                                  // verse
      const body = s.slice(1);
      if (!body.trim()) { y += LH * 0.5; continue; }
      const ind = body.match(/^ */)[0].length;
      setWords(words(body.trim(), q), IN + (q ? 48 : 30) + ind * 26, W - (q ? 96 : 30) - ind * 26, { hang: 46, lh: q ? LH - 3 : LH, q }, b);
      afterHead = false; continue;
    }
    if (s[0] === '-') {                                  // list item or note ("--" a list inside a list)
      const depth = s.match(/^-+/)[0].length, body = s.slice(depth);
      const m = body.match(/^\{(\d+)\} /);
      const ws = words(m ? body.slice(m[0].length) : body, q);
      if (m) { ws.unshift({ p: [{ s: m[1] + '.', st: 'r' }], sp: true, w: width('r', m[1] + '.') }); }
      const ind = (depth - 1) * 34;
      setWords(ws, IN + ind, W - ind, { justify: true, hang: 34, lh: LH, q }, b);
      y += 6; afterHead = false; continue;
    }
    if (q) {
      y += afterHead ? 0 : 8; setWords(words(s, true), IN + 46, W - 92, { justify: true, lh: LH - 3, q: true }, b); y += 10; afterHead = false; continue;
    }
    setWords(words(s), IN, W, { justify: true, indent: afterHead ? 0 : 38, lh: LH }, b);
    afterHead = false;
  }
  // contents: chapters with their page numbers (only worth a page if there are a few)
  const front = 2;   // title + contents come before page 1
  const tocPage = pages[1];
  if (toc.length >= 2) {
    let ty = TOP + 30;
    tocPage.lines.push({ y: ty, items: [{ x: -1, big: 'Contents', size: 34 }] }); ty += 80;
    const per = Math.floor((PH - BOT - ty) / 34);
    const shown = toc.length > per ? toc.filter((e) => e.level === 1).slice(0, per) : toc;
    for (const e of (shown.length ? shown : toc.slice(0, per))) {
      tocPage.lines.push({ y: ty, items: [{ x: IN, toc: e.title, n: e.page - front + 1 }] }); ty += 34;
    }
  } else tocPage.kind = 'blank';
  // folios: text pages are numbered from 1
  pages.forEach((p, i) => { p.folio = i >= front ? i - front + 1 : 0; });
  return { pages, toc, front, meta };
}
// a set book on its way from the worker: its lines go as bytes (a long novel's are a million small things, which would take
// as long to hand over as to set), and each page's are read back when they're first wanted
export function pack({ pages, toc, front }) {
  const to = new TextEncoder(), bits = pages.map((p) => to.encode(JSON.stringify(p.lines))), at = [0];
  for (const b of bits) at.push(at[at.length - 1] + b.length);
  const lines = new Uint8Array(at[at.length - 1]);
  bits.forEach((b, i) => lines.set(b, at[i]));
  return { pages: pages.map((p) => ({ ...p, lines: null })), toc, front, lines, at };
}
export function unpack({ pages, toc, front, lines, at }, meta) {
  const from = new TextDecoder();
  pages.forEach((p, i) => {
    let got = null;
    const get = () => {
      if (!got) got = JSON.parse(from.decode(lines.subarray(at[i], at[i + 1])));
      return got;
    };
    Object.defineProperty(p, 'lines', { get, enumerable: true });
  });
  return { pages, toc, front, meta };
}

// ---------- drawing a page ----------
// (thousands of flecks: painted there and then, not saved up by the browser for the moment the paper's first seen, when it stops the picture)
export const PLAIN = { willReadFrequently: true };
let paperC = null;
function paper() {             // the sheet, drawn once: a warm stock with a little grain
  if (paperC) return paperC;
  paperC = document.createElement('canvas'); paperC.width = PW; paperC.height = PH;
  const g = paperC.getContext('2d', PLAIN);
  g.fillStyle = PAPER; g.fillRect(0, 0, PW, PH);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '120,90,50' : '255,250,235'},${r() * 0.05})`; g.fillRect(r() * PW, r() * PH, 1 + r() * 3, 1 + r() * 3);
  }
  return paperC;
}
// side: -1 a left-hand page (gutter on its right), +1 a right-hand page
export function drawPage(g, L, i, side, marbleCol) {
  const p = L.pages[i] || (i < 0 || i >= L.pages.length ? { kind: 'end' } : null);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (L.own) { L.own(g, i, side, marbleCol); return; }        // (a book you typed draws its own pages: own-books.js)
  if (!p) { g.fillStyle = PAPER; g.fillRect(0, 0, PW, PH); return; }
  if (p.kind === 'end') { endpaper(g, marbleCol, i === -1); return; }
  g.drawImage(paper(), 0, 0);
  // the page curls into the gutter: a soft shadow along the binding edge
  const gx = side < 0 ? PW : 0, gr = g.createLinearGradient(gx, 0, gx - side * -140, 0);
  gr.addColorStop(0, 'rgba(70,45,20,0.28)'); gr.addColorStop(1, 'rgba(70,45,20,0)');
  g.fillStyle = gr; g.fillRect(side < 0 ? PW - 140 : 0, 0, 140, PH);
  // mirror the margins: IN is always the gutter
  const ox = side < 0 ? OUT - IN : 0;
  g.fillStyle = INK; g.textBaseline = 'alphabetic';
  if (p.kind === 'title') return titlePage(g, L.meta);
  for (const ln of p.lines) {
    for (const it of ln.items) {
      if (it.cap !== undefined) { g.font = `${it.size}px ${SERIF}`; spaced(g, it.cap, it.left ? it.x + ox : null, ln.y, 3); continue; }
      if (it.big !== undefined) {
        g.font = `${it.size}px ${SERIF}`; g.textAlign = 'center'; g.fillText(it.big, (IN + PW - OUT) / 2 + ox, ln.y); g.textAlign = 'left'; continue;
      }
      if (it.toc !== undefined) {
        g.font = fonts.r; const nw = g.measureText(String(it.n)).width, right = PW - OUT + ox;
        let t = it.toc; while (g.measureText(t).width > right - (it.x + ox) - nw - 40 && t.length > 4) t = t.slice(0, -2);
        if (t !== it.toc) t = t.trimEnd() + '\u2026';
        g.fillText(t, it.x + ox, ln.y); const tw = g.measureText(t).width;
        g.fillStyle = 'rgba(35,26,18,0.45)'; for (let x = it.x + ox + tw + 14; x < right - nw - 12; x += 14) g.fillRect(x, ln.y - 4, 2, 2);
        g.fillStyle = INK; g.fillText(String(it.n), right - nw, ln.y); continue;
      }
      let x = it.x + ox;
      for (const q of it.p) {
        g.font = fonts[q.st];
        const yy = q.st === 's' || q.st === 'qs' ? ln.y - FS * 0.42 : ln.y;
        g.fillText(q.s, x, yy); x += width(q.st, q.s);
      }
    }
  }
  // running head and folio
  g.font = `16px ${SERIF}`;
  if (p.kind === 'text' && !p.opens) {
    const head = side < 0 ? L.meta.title : (p.head || L.meta.title);
    let h = head.toUpperCase(); g.font = `16px ${SERIF}`; while (g.measureText(h).width > PW - IN - OUT - 160 && h.length > 6) h = h.slice(0, -2);
    spaced(g, h, null, TOP - 58, 2.5, ox);
  }
  if (p.folio) { g.font = `19px ${SERIF}`; g.textAlign = 'center'; g.fillText(String(p.folio), (IN + PW - OUT) / 2 + ox, PH - BOT + 66); g.textAlign = 'left'; }
}
// letter-spaced small capitals, centred on the text block unless x is given
function spaced(g, s, x, y, track, ox = 0) {
  let w = 0; for (const ch of s) w += g.measureText(ch).width + track; w -= track;
  let cx = x !== null && x !== undefined ? x : (IN + PW - OUT) / 2 - w / 2 + ox;
  for (const ch of s) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + track; }
}
function titlePage(g, m) {
  const cx = PW / 2; let y = 330;
  const wrap = (s, font, lh, maxW = PW - 220) => {
    g.font = font; const ws = s.split(' '); let line = ''; const out = [];
    for (const w of ws) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line);
    for (const l of out) { g.fillText(l, cx, y); y += lh; }
  };
  g.textAlign = 'center'; g.fillStyle = INK;
  wrap(m.title.toUpperCase(), `52px ${SERIF}`, 66);
  if (m.subtitle) { y += 6; wrap(m.subtitle, `italic 30px ${SERIF}`, 42); }
  if (m.volume) { y += 30; g.font = `26px ${SERIF}`; spaced(g, m.volume.toUpperCase(), null, y, 4, (OUT - IN) / 2 * 0); y += 30; }
  y += 70; g.fillRect(cx - 60, y - 30, 120, 2); y += 40;
  g.font = `italic 26px ${SERIF}`; g.fillText('by', cx, y); y += 52;
  wrap(m.authors.join(' and '), `34px ${SERIF}`, 46);
  if (m.translators) { y += 40; g.font = `italic 24px ${SERIF}`; wrap('translated by ' + m.translators.join(' and '), `italic 24px ${SERIF}`, 34); }
  if (m.year) { y += 30; g.font = `22px ${SERIF}`; g.fillText(m.year < 0 ? `written about ${-m.year} BC` : `first published ${m.year}`, cx, y); }
  g.font = `17px ${SERIF}`; spaced(g, 'THE CARRIAGE LIBRARY', null, PH - 210, 4, 0);
  g.font = `italic 15px ${SERIF}`; g.fillText(m.note || 'text from Standard Ebooks \u00b7 in the public domain', cx, PH - 175);
  g.textAlign = 'left';
}
// the endpapers: a laid paper in the book's own colour, and inside the front cover the library's bookplate
export function endpaper(g, col = '#5a1a14', front = false, meta = {}) {
  g.fillStyle = col; g.fillRect(0, 0, PW, PH);
  g.fillStyle = 'rgba(255,240,210,0.16)'; g.fillRect(0, 0, PW, PH);
  for (let x = 0; x < PW; x += 6) { g.fillStyle = `rgba(0,0,0,${x % 36 ? 0.035 : 0.08})`; g.fillRect(x, 0, 1, PH); }   // the laid lines
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 4000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,240,210'},${r() * 0.06})`; g.fillRect(r() * PW, r() * PH, 1 + r() * 3, 1 + r() * 3);
  }
  if (!front) return;
  const w = 430, h = 560, x = (PW - w) / 2, y = 360;
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 6, y + 8, w, h);
  g.fillStyle = '#efe6cf'; g.fillRect(x, y, w, h);
  g.strokeStyle = '#3a2a18'; g.lineWidth = 3; g.strokeRect(x + 18, y + 18, w - 36, h - 36); g.lineWidth = 1; g.strokeRect(x + 26, y + 26, w - 52, h - 52);
  g.fillStyle = '#3a2a18'; g.textAlign = 'center';
  g.font = `italic 40px ${SERIF}`; g.fillText('Ex Libris', PW / 2, y + 112);
  // a little engraving: a locomotive's wheel, spoked
  g.strokeStyle = '#3a2a18'; g.lineWidth = 3; const cx = PW / 2, cy = y + 250;
  g.beginPath(); g.arc(cx, cy, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 12, 0, 7); g.fill();
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12);
    g.lineTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58); g.stroke();
  }
  g.font = `24px ${SERIF}`; spaced(g, 'THE CARRIAGE', null, y + 390, 5); spaced(g, 'LIBRARY', null, y + 428, 5);
  g.font = `italic 20px ${SERIF}`; g.fillText('library car, the thirteenth', PW / 2, y + 478);
  g.textAlign = 'left';
}
// which page holds a saved position [block, word]
export function pageOf(L, pos) {
  if (!pos) return 0;
  let best = 0;
  for (let i = 0; i < L.pages.length; i++) {
    const s = L.pages[i].start; if (!s) continue; if (s[0] < pos[0] || (s[0] === pos[0] && s[1] <= pos[1])) best = i; else break;
  }
  return best;
}
