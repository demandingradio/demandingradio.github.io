// Forty Winks: a card, drawn. The whole card (for a hand, the album, looking closely) and the small one that lies in a berth. Words are set to fit, whatever they are.
import { CARDS, words, LINES, RARE, TYPES } from './cards.js';
import { paint, INK, TINK, inkOf } from './art.js';
export const CW = 250, CH = 350, BW = 130, BH = 146;
const SERIF = 'Georgia, "Times New Roman", serif', GOLD = '#d9b04c', done = new Map();
const round = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
// one line, smaller until it fits
function fit(g, s, x, y, w, size, style = '', least = 5) { let k = size; do { g.font = `${style} ${k}px ${SERIF}`; k -= 0.5; } while (g.measureText(s).width > w && k > least); g.fillText(s, x, y); }
// runs of bold and plain, set in lines within w; gives back the lines
function setLines(g, paras, w, k) { const out = []; for (const runs of paras) { let line = [], x = 0; for (const [s, style] of runs) { g.font = `${style} ${k}px ${SERIF}`; for (const wd of s.split(/(?<= )/)) { const n = g.measureText(wd.trimEnd()).width, full = g.measureText(wd).width; if (x + n > w && line.length) { out.push(line); line = []; x = 0; } line.push([wd, style, x]); x += full; } } if (line.length) out.push(line); out.push(null); } out.pop(); return out; }
const tall = (L, k) => L.reduce((n, l) => n + (l ? k * 1.17 : k * 0.42), 0);
function disc(g, x, y, r, fill, edge, s, size, ink) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = 2; g.strokeStyle = edge; g.stroke(); g.fillStyle = ink; g.font = `bold ${size}px "Times New Roman", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + size * 0.05); g.textBaseline = 'alphabetic'; }
export function mark(g, rare, x, y, ink) { if (rare === 4) { g.fillStyle = GOLD; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.6 : 6, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); return; } for (let i = 0; i <= Math.min(3, rare); i++) { g.beginPath(); g.arc(x + (i - Math.min(3, rare) / 2) * 7, y, 2.3, 0, 7); g.fillStyle = rare === 3 ? GOLD : ink; g.fill(); } }
function whole(g, id) {
  const c = CARDS[id], ink = inkOf(c), own = c.rare >= 3 && c.rare < 5, kind = c.type !== 'dream'; round(g, 0, 0, CW, CH, 13); g.fillStyle = ink[0]; g.fill(); round(g, 5, 5, CW - 10, CH - 10, 9); g.lineWidth = own ? 2.4 : 1.4; g.strokeStyle = own ? GOLD : ink[1]; g.stroke();
  g.save(); g.translate(12, 40); paint(g, id, CW - 24, 146); g.restore(); g.lineWidth = 1.5; g.strokeStyle = own ? GOLD : ink[2]; g.strokeRect(12, 40, CW - 24, 146);
  // what it is, if it isn't a dream: a band of its colour under the picture, and the words for it
  if (kind) { g.fillStyle = ink[2]; g.fillRect(12, 168, CW - 24, 18); g.fillStyle = ink[0]; g.textAlign = 'center'; fit(g, `${TYPES[c.type][0].toUpperCase()}  ·  ${TYPES[c.type][1]}`, CW / 2, 181.5, CW - 36, 12.5, 'bold'); }
  g.fillStyle = ink[3]; g.textAlign = 'left'; fit(g, c.name, 44, 29, CW - 58, 17, 'bold'); disc(g, 25, 24, 14, ink[2], ink[3], c.cost, 18, ink[0]);
  // the paper, and what it says
  const py = 194, ph = CH - py - 13; round(g, 12, py, CW - 24, ph, 4); g.fillStyle = ink[3]; g.fill(); const stats = !c.noise, W = CW - 46, room = ph - (stats ? 33 : 24), ps = []; const W_ = words(c), keys = W_.filter((w) => w[0]).map((w) => w[0]); if (keys.length) ps.push([[keys.join(', '), 'bold']]); for (const [k, s] of W_) if (!k) ps.push([[s, '']]);
  const body = ps.length; if (c.note) ps.push([[c.note, 'italic']]); let k = 14.5, L; g.textAlign = 'left'; do { L = setLines(g, ps, W, k); k -= 0.5; } while (tall(L, k) > room && k > 6); k += 0.5;
  // (a card of many words goes without its remark sooner than be set in tiny print)
  if (k < 11.5 && c.note && body) { k = 14.5; do { L = setLines(g, ps.slice(0, body), W, k); k -= 0.5; } while (tall(L, k) > room && k > 6); k += 0.5; }
  let y = py + 9 + (room - tall(L, k)) * 0.36 + k * 0.8; for (const l of L) { if (!l) { y += k * 0.42; continue; } for (const [s, style, x] of l) { g.font = `${style} ${k}px ${SERIF}`; g.fillStyle = style === 'italic' ? ink[1] : ink[0]; g.fillText(s, 23 + x, y); } y += k * 1.17; }
  g.textAlign = 'center'; g.fillStyle = ink[1]; g.font = `italic 11px ${SERIF}`; g.fillText(LINES[c.line], CW / 2, CH - 26); if (kind) { const w = g.measureText(LINES[c.line]).width; g.beginPath(); g.arc(CW / 2 - w / 2 - 9, CH - 29.5, 4, 0, 7); g.fillStyle = INK[c.line][2]; g.fill(); g.lineWidth = 1; g.strokeStyle = ink[0]; g.stroke(); } mark(g, c.rare > 4 ? 0 : c.rare, CW / 2, CH - 18.5, ink[1]);
  if (stats) { disc(g, 30, CH - 30, 17, '#b8452c', ink[3], c.p, 21, '#fff6e4'); disc(g, CW - 30, CH - 30, 17, '#3d7a4a', ink[3], c.h, 21, '#fff6e4'); }
}
function back(g) { round(g, 0, 0, CW, CH, 13); g.fillStyle = '#1b1630'; g.fill(); g.lineWidth = 2; g.strokeStyle = GOLD; round(g, 9, 9, CW - 18, CH - 18, 8); g.stroke(); g.save(); round(g, 15, 15, CW - 30, CH - 30, 5); g.clip(); g.strokeStyle = 'rgba(217,176,76,.3)'; g.lineWidth = 1.4; for (let i = -12; i < 26; i++) { g.beginPath(); g.moveTo(i * 20 - 60, 0); g.lineTo(i * 20 + 120, CH); g.moveTo(i * 20 + 120, 0); g.lineTo(i * 20 - 60, CH); g.stroke(); } g.restore();
  g.beginPath(); g.arc(CW / 2, CH / 2, 58, 0, 7); g.fillStyle = '#1b1630'; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 2; g.stroke(); g.fillStyle = '#ffe9b8'; g.beginPath(); g.arc(CW / 2, CH / 2, 40, 0, 7); g.fill(); g.fillStyle = '#1b1630'; g.beginPath(); g.arc(CW / 2 + 17, CH / 2 - 8, 36, 0, 7); g.fill(); }
// berths: the picture, its name, and what it is in little signs; its numbers are laid over it by the table
export const SIGN = { quick: '»', guard: '◆', flit: '⌃', heavy: '■', thorn: '✶', mend: '+', twice: '‖', veil: '◌', lull: '☾', dread: '✕', restless: '↔' };
function small(g, id) { const c = CARDS[id], ink = inkOf(c); round(g, 0, 0, BW, BH, 8); g.fillStyle = ink[0]; g.fill(); g.save(); round(g, 4, 4, BW - 8, BH - 26, 5); g.clip(); g.translate(4, 4); paint(g, id, BW - 8, BH - 26); g.restore(); g.lineWidth = 1.6; g.strokeStyle = c.rare >= 3 && c.rare < 5 ? GOLD : ink[2]; round(g, 1, 1, BW - 2, BH - 2, 7); g.stroke(); g.fillStyle = ink[3]; g.textAlign = 'center'; fit(g, c.name, BW / 2, BH - 8, BW - 12, 12, 'bold', 6); }
// a card as a canvas, k times its size: made once
export function face(id, what = 'whole', k = 1) { k = Math.ceil(k * 4) / 4; const key = id + what + k, had = done.get(key); let src = had; if (!src) { src = document.createElement('canvas'); const w = what === 'small' ? BW : CW, h = what === 'small' ? BH : CH; src.width = Math.round(w * k); src.height = Math.round(h * k); const g = src.getContext('2d'); g.scale(k, k); (what === 'back' ? back : what === 'small' ? small : whole)(g, id); done.set(key, src); if (done.size > 260) done.delete(done.keys().next().value); } return src; }
export function show(id, what, k, w) { const src = face(id, what, k), e = document.createElement('canvas'); e.width = src.width; e.height = src.height; e.getContext('2d').drawImage(src, 0, 0); if (w) { e.style.width = w + 'px'; e.style.height = w * src.height / src.width + 'px'; } return e; }
export { INK, TINK, inkOf, RARE };
