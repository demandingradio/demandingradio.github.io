// Carriage: what's painted for the picture car: the plush of its seats, the posters in the corridor, the bill on the booth's wall,
// the leader before a film. (cinema.js puts them up; a film's own picture, if it has one, goes on its poster.)
import * as THREE from '../vendor/three.module.js';
import * as T from './tex.js';
import { canvas } from './util.js';

export const plush = () => new THREE.MeshStandardMaterial({ ...T.maps(T.fabric(256, 256, [0.42, 0.045, 0.05]), [2, 2]), roughness: 1 });
const rnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
// words made to fit: the largest size up to `size` that's no wider than w
export function fitted(g, text, x, y, w, size, font, weight = '') { let s = size; do { g.font = `${weight} ${s}px ${font}`; s -= 1; } while (s > 8 && g.measureText(text).width > w); g.fillText(text, x, y); return s; }
// words over several lines, each no wider than w. Gives back where the next line would go
export function wrapped(g, text, x, y, w, lh, most = 9) { let line = '', n = 0; for (const word of String(text).split(' ')) { if (line && g.measureText(line + ' ' + word).width > w) { g.fillText(line, x, y); y += lh; line = word; if (++n >= most) return y; } else line = line ? line + ' ' + word : word; } if (line) { g.fillText(line, x, y); y += lh; } return y; }
const INK = [['#7a1c14', '#e9d6a4', '#241009'], ['#1c3a46', '#eadcb4', '#0b171c'], ['#5a4a1c', '#efe2bc', '#1e1808'], ['#33233f', '#e8d5b0', '#120b18']], SERIF = 'Georgia, serif';

// f: a film (films.json), or null for a frame with nothing in it to come; im: its picture
export function posterPicture(f, i, im) {
  const W = 480, H = 688, [c, g] = canvas(W, H), [a, b, d] = INK[i % 4], r = rnd(71 + i * 37); g.textAlign = 'center';
  if (!f) {
    g.fillStyle = b; g.fillRect(0, 0, W, H); g.strokeStyle = a; g.lineWidth = 5; g.strokeRect(20, 20, W - 40, H - 40); g.lineWidth = 1.5; g.strokeRect(29, 29, W - 58, H - 58);
    g.fillStyle = a; fitted(g, 'COMING', W / 2, 270, W - 120, 74, SERIF); fitted(g, 'ATTRACTIONS', W / 2, 340, W - 100, 62, SERIF); g.font = `italic 24px ${SERIF}`; g.fillText('the reels are on their way', W / 2, 402);
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(W / 2 + (k - 1) * 40, 460, 6, 0, 7); g.fill(); }
  } else {
    g.fillStyle = d; g.fillRect(0, 0, W, H);
    if (im) { const s = Math.max(W / im.width, 420 / im.height), w = im.width * s, h = im.height * s; g.drawImage(im, (W - w) / 2, 40 + (420 - h) / 2, w, h); g.fillStyle = d; g.fillRect(0, 0, W, 40); g.fillRect(0, 460, W, H); }
    else { const q = g.createRadialGradient(W / 2, 250, 20, W / 2, 250, 330); q.addColorStop(0, b); q.addColorStop(0.35, a); q.addColorStop(1, d); g.fillStyle = q; g.fillRect(0, 40, W, 420); }
    const q = g.createLinearGradient(0, 330, 0, 470); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, d); g.fillStyle = q; g.fillRect(0, 330, W, 140);
    g.fillStyle = b; fitted(g, f.title.toUpperCase(), W / 2, 530, W - 70, 84, SERIF); g.font = `italic 22px ${SERIF}`; if (f.note) wrapped(g, f.note, W / 2, 574, W - 90, 28, 2);
    g.font = `17px ${SERIF}`; g.fillText([f.by, f.year, f.length].filter(Boolean).join('  ·  '), W / 2, 650); g.strokeStyle = b; g.lineWidth = 2; g.strokeRect(14, 14, W - 28, H - 28);
  }
  // (handled, folded in four, a little faded)
  g.globalAlpha = 0.1; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
  for (let k = 0; k < 260; k++) { g.globalAlpha = r() * 0.12; g.fillStyle = r() < 0.5 ? '#000' : '#fff'; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); } g.globalAlpha = 1; return c;
}
export function billPicture(list) {
  const [c, g] = canvas(600, 432); g.fillStyle = '#e9dfc6'; g.fillRect(0, 0, 600, 432); g.fillStyle = '#2a1d10'; g.textAlign = 'center'; g.font = `30px ${SERIF}`; g.fillText('PROGRAMME', 300, 62); g.fillRect(200, 78, 200, 2);
  g.textAlign = 'left'; g.font = 'italic 25px "Segoe Script", "Bradley Hand", Georgia, serif'; const L = list.slice(0, 7).map((f) => f.title); if (!L.length) L.push('nothing yet');
  L.forEach((s, i) => { g.fillStyle = '#23345e'; let q = s; while (q.length > 4 && g.measureText(q).width > 470) q = q.slice(0, -2); g.fillText(q === s ? s : q.trim() + '…', 70, 128 + i * 40); }); return c;
}
// the numbers counting down before a picture, with the hand going round
export function leaderPicture(g, W, H, t, long) {
  const left = long - t, n = Math.max(2, Math.ceil(left) + 1), f = 1 - (left - Math.floor(left)), j = () => (Math.random() - 0.5) * 2; g.setTransform(1, 0, 0, 1, 0, 0);
  if (left < 0) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  g.fillStyle = t < 0.5 ? '#0a0a0a' : '#8f8d86'; g.fillRect(0, 0, W, H); g.translate(j(), j());
  if (t >= 0.5) {
    g.fillStyle = 'rgba(40,40,38,.55)'; g.beginPath(); g.moveTo(W / 2, H / 2); g.arc(W / 2, H / 2, W, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.fill();
    g.strokeStyle = '#1a1a19'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#e8e6de'; for (const r of [128, 146]) { g.beginPath(); g.arc(W / 2, H / 2, r, 0, 7); g.stroke(); }
    g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 190px ${SERIF}`; g.fillText(n, W / 2, H / 2 + 12); g.textBaseline = 'alphabetic';
  }
  for (let i = 0; i < 14; i++) { g.fillStyle = Math.random() < 0.6 ? 'rgba(0,0,0,.7)' : 'rgba(255,255,255,.7)'; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 1 + Math.random() * 5); } if (Math.random() < 0.4) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(Math.random() * W, 0, 1, H); }
}
