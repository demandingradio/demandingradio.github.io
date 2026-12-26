// Carriage: how a typed sheet looks, in the machine and bound in a book: the same drawing, so a book is what you typed.
// Every letter is struck a little differently, and some of the type is worn: the e sits low, the a is clogged.
import { PW, PH, PLAIN } from './reader.js';
import { COLS, ROWS } from './manuscript.js';

export const X0 = 104, TOP = 132, DX = (PW - 104 - 92) / COLS, DY = 39;       // the margins and the spacing, in the sheet's own pixels
const FONT = '26.5px "Courier New", Courier, monospace', INK = [30, 26, 34];
const WORN = { e: [0, 1.6], t: [-0.8, 0], r: [0.7, -0.6], o: [0, 0.6], i: [0, -0.9], S: [0.6, 1], T: [0, -1.4], g: [0, 0.8] }, CLOGGED = 'ae8';
const rnd = (a, b, c) => {
  let h = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

let sheetC = null;
export function sheetPaper() {
  if (sheetC) return sheetC;
  sheetC = document.createElement('canvas'); sheetC.width = PW; sheetC.height = PH; const g = sheetC.getContext('2d', PLAIN); g.fillStyle = '#f0ead9'; g.fillRect(0, 0, PW, PH);
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? '120,100,70' : '255,253,245'},${r() * 0.05})`;
    g.fillRect(r() * PW, r() * PH, 1 + r() * 4, 1 + r() * 2);
  }
  return sheetC;
}
export function strike(g, r, c, ch, seed = 1, ox = 0) {
  if (ch === ' ') return;
  const a = rnd(r + 1, c + 1, seed), b = rnd(c + 7, r + 3, seed + 5), w = WORN[ch] || [0, 0];
  g.save(); g.translate(X0 + ox + (c + 0.5) * DX + w[0] + (a - 0.5) * 0.8, TOP + r * DY + w[1] + (b - 0.5) * 1.5); g.rotate((a - 0.5) * 0.022);
  const k = 0.84 + b * 0.16; g.fillStyle = g.strokeStyle = `rgba(${INK},${k})`; g.lineWidth = 0.95 + a * 0.7;
  g.font = FONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(ch, 0, 0); g.strokeText(ch, 0, 0);
  if (CLOGGED.includes(ch)) { g.fillStyle = `rgba(${INK},${0.3 * a})`; g.beginPath(); g.arc(0, ch === '8' ? -12 : -5, 2.4, 0, 7); g.fill(); }
  g.restore();
}
export function typeSheet(g, sheet, seed = 1, ox = 0) { sheet.forEach((l, r) => { for (let c = 0; c < (l || '').length; c++) strike(g, r, c, l[c], seed, ox); }); }
// one line again, after a letter's been lifted off it
export function retype(g, sheet, r, seed = 1) {
  const y = TOP + r * DY - 28, h = DY; g.drawImage(sheetPaper(), 0, y, PW, h, 0, y, PW, h);
  g.save(); g.beginPath(); g.rect(0, y, PW, h); g.clip(); const l = sheet[r] || ''; for (let c = 0; c < l.length; c++) strike(g, r, c, l[c], seed); g.restore();
}
