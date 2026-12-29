// Forty Winks: a card's picture, printed like lino in four inks. Behind the thing itself (motifs.js, or for somebody aboard their own face) there's a bit of
// night: hills, water, a room, a line of rails, chosen for each card once and for all. Drawn when it's wanted, and only once.
import { CARDS } from './cards.js';
import { MOTIFS } from './motifs.js';
// what isn't a dream wears the colour of what it is, not of its line: a noise is red, a charm yellow, a signal green, an alarm purple
export const TINK = { noise: ['#22080a', '#8f1d24', '#f2545c', '#ffe9e4', '#4a1014'], charm: ['#1f1803', '#8a6a10', '#f4cf4e', '#fff8d8', '#453608'], signal: ['#04180f', '#0f6b46', '#3fd596', '#e6fbef', '#0a3524'], alarm: ['#1d0620', '#7c1f86', '#e368e8', '#fbe8fc', '#3e1045'], fixture: ['#050f26', '#1d48a8', '#5f9bff', '#e7f0ff', '#0c2250'] };
export const inkOf = (c) => TINK[c.type] || INK[c.line];
export const INK = { E: ['#1d0c09', '#8a2a14', '#ee7a2c', '#ffe4b4', '#4a1610'], T: ['#07151e', '#1b5c78', '#58b4c2', '#e8f5ea', '#0f3345'], M: ['#17111f', '#66508a', '#caa6de', '#fff2cf', '#33264a'], I: ['#101418', '#4d5c69', '#a9bac4', '#f3eedf', '#262f37'], H: ['#0c0f0c', '#40563f', '#93b082', '#eeecd3', '#1f2b20'] };
const roll = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (s) => [...s].reduce((a, c) => Math.imul(a, 33) ^ c.charCodeAt(0), 5381);
function pen(g, ink) {
  const smooth = (a, shut) => { const n = a.length / 2, p = (i) => (shut ? [(i % n + n) % n] : [Math.max(0, Math.min(n - 1, i))]).map((k) => [a[k * 2], a[k * 2 + 1]])[0]; g.beginPath(); g.moveTo(...p(0)); for (let i = 0; i < (shut ? n : n - 1); i++) { const [a0, b0] = p(i - 1), [a1, b1] = p(i), [a2, b2] = p(i + 1), [a3, b3] = p(i + 2); g.bezierCurveTo(a1 + (a2 - a0) / 6, b1 + (b2 - b0) / 6, a2 - (a3 - a1) / 6, b2 - (b3 - b1) / 6, a2, b2); } if (shut) g.closePath(); };
  return {
    S(t, a) { smooth(a, true); g.fillStyle = ink[t]; g.fill(); }, P(t, a) { g.beginPath(); for (let i = 0; i < a.length; i += 2) g[i ? 'lineTo' : 'moveTo'](a[i], a[i + 1]); g.closePath(); g.fillStyle = ink[t]; g.fill(); }, C(t, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = ink[t]; g.fill(); }, O(t, x, y, a, b) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = ink[t]; g.fill(); },
    L(t, w, a) { smooth(a, false); g.strokeStyle = ink[t]; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); },
  };
}
// the night behind it. W, H: the picture's size; k: which sort
function behind(g, W, H, ink, R, kind, rich) {
  const { S, P, C, L } = pen(g, ink); g.fillStyle = ink[4]; g.fillRect(0, 0, W, H); const mx = W * (0.18 + R() * 0.64), my = H * (0.16 + R() * 0.16);
  // the sky, in cut bands
  for (let i = 0; i < 7; i++) { const y = H * i / 9 + R() * 4, a = [0, y]; for (let x = 0; x <= W; x += W / 6) a.push(x, y + (R() - 0.5) * 7); L(0, 1.2 + R() * 2.4, a.slice(2)); }
  if (rich) { g.save(); g.globalAlpha = 0.55; for (let i = 0; i < 30; i += 2) { const a = i / 30 * Math.PI * 2 + 0.1, b = a + 0.12; P(1, [W / 2, H * 0.52, W / 2 + Math.cos(a) * W, H * 0.52 + Math.sin(a) * W, W / 2 + Math.cos(b) * W, H * 0.52 + Math.sin(b) * W]); } g.restore(); }
  if (kind < 3) { for (let i = 0; i < 16; i++) C(3, R() * W, R() * H * 0.62, 0.5 + R() * 1.1); }
  if (kind === 0) { C(1, mx, my, 15); C(3, mx, my, 10); S(0, [-10, H + 20, -10, H * (0.6 + R() * 0.1), W * 0.2, H * (0.5 + R() * 0.14), W * 0.5, H * (0.62 + R() * 0.1), W * 0.8, H * (0.52 + R() * 0.14), W + 10, H * 0.66, W + 10, H + 20]); for (let i = 0; i < 9; i++) { const y = H * (0.76 + i * 0.03); L(1, 1, [R() * W * 0.5, y, W * (0.5 + R() * 0.5), y + (R() - 0.5) * 8]); } }
  else if (kind === 1) { C(3, mx, my, 9); P(1, [0, H, 0, H * 0.62, W, H * 0.62, W, H]); for (let i = 0; i < 12; i++) { const y = H * (0.65 + i * 0.03), x = R() * W; L(i % 3 ? 0 : 3, 1.5, [x - 18, y, x, y - 2, x + 18, y]); } for (let i = 0; i < 5; i++) L(3, 1.5, [mx - 9 + i * 1.5, H * (0.65 + i * 0.05), mx + 9 - i * 1.5, H * (0.65 + i * 0.05)]); }
  else if (kind === 2) { P(0, [0, H, W * 0.42, H * 0.5, W * 0.58, H * 0.5, W, H]); for (let i = 0; i < 9; i++) { const f = i * i / 81, y = H * (0.5 + f * 0.5), w = W * (0.06 + f * 0.5); L(1, 1 + f * 5, [W / 2 - w, y, W / 2 + w, y]); } L(2, 2, [W * 0.47, H * 0.5, W * 0.16, H]); L(2, 2, [W * 0.53, H * 0.5, W * 0.84, H]); C(3, mx, my, 7); }
  else if (kind === 3) { P(1, [0, H, 0, H * 0.78, W, H * 0.78, W, H]); for (let x = -W; x < W * 2; x += W / 5) L(0, 1.6, [W / 2 + (x - W / 2) * 0.6, H * 0.78, x, H]); const x = mx < W / 2 ? W * 0.76 : W * 0.08; P(0, [x, H * 0.1, x + W * 0.17, H * 0.1, x + W * 0.17, H * 0.52, x, H * 0.52]); C(3, x + W * 0.1, H * 0.23, 6); L(2, 2.4, [x, H * 0.1, x + W * 0.17, H * 0.1]); L(2, 2.4, [x, H * 0.52, x + W * 0.17, H * 0.52]); L(2, 2, [x + W * 0.085, H * 0.1, x + W * 0.085, H * 0.52]); L(2, 2, [x, H * 0.31, x + W * 0.17, H * 0.31]); for (let i = 0; i < 8; i++) { const u = R() * W; L(0, 1.2, [u, 0, u, H * 0.78]); } }
  else { for (let r = 9; r > 0; r--) { C(r % 2 ? 0 : 4, W / 2, H * 0.55, r * W * 0.075); } for (let i = 0; i < 34; i++) { const a = R() * 7, q = W * (0.2 + R() * 0.4); L(1, 1.2, [W / 2 + Math.cos(a) * q, H * 0.55 + Math.sin(a) * q, W / 2 + Math.cos(a) * (q + 9), H * 0.55 + Math.sin(a) * (q + 9)]); } }
}
const KIND = { E: [0, 2, 4, 3], T: [1, 1, 0, 3], M: [0, 3, 4, 0], I: [2, 0, 2, 4], H: [3, 4, 0, 3] }, OUTSIDE = new Set(['train', 'wagon', 'signal', 'buffer', 'bridge', 'lever', 'plough']), WET = new Set(['boat', 'whale', 'wave', 'duck', 'bather', 'lighthouse', 'swan', 'eel', 'octopus', 'bottle']), HIGH = new Set(['moth', 'bird', 'bat', 'kite', 'moon', 'sun', 'roofs', 'city', 'star']);
let faces = null; export const useFaces = (img) => { faces = img; };            // { sheet, at: { id: [x, y] }, size }
export function paint(g, id, W, H) {
  const c = CARDS[id], ink = inkOf(c), R = roll(hash(id)), a = c.art; let kind = KIND[c.line][Math.floor(R() * 4)]; if (OUTSIDE.has(a)) kind = 2; else if (WET.has(a)) kind = 1; else if (HIGH.has(a) && kind === 3) kind = 0;
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const rich = c.rare >= 2 && c.rare < 5; behind(g, W, H, ink, R, kind, rich);
  if (a === 'face') { if (faces && faces.at[id]) { const [x, y] = faces.at[id], s = faces.size, k = H * 1.0; g.drawImage(faces.sheet, x, y, s, s, W / 2 - k / 2, H - k, k, k); } }
  else {
    const draw = (x, y, s, r, flip, I = ink) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(flip ? -s : s, s); MOTIFS[a](pen(g, I)); g.restore(); }, s = H / 100 * 0.84, flip = R() < 0.35 && !['clock', 'note', 'book', 'horn', 'ticket'].includes(a), tilt = (R() - 0.5) * (['moth', 'bat', 'match', 'letter', 'leaf', 'star', 'snow', 'scissors'].includes(a) ? 0.5 : 0.07);
    // a second, further off, for some; and a shadow to stand it off the night
    if (c.noise || R() < 0.22 || /moths?$|sheep|swarm|lamps/i.test(c.name)) { const dim = [ink[0], ink[4], ink[1], ink[2], ink[4]], n = /Hundred|Swarm|Counting|Choir/.test(c.name) ? 9 : 2; for (let i = 0; i < n; i++) draw(W * (i % 2 ? 0.8 + R() * 0.14 : 0.06 + R() * 0.14), H * (0.2 + R() * 0.55), s * (0.26 + R() * 0.14), (R() - 0.5) * 0.7, R() < 0.5, dim); }
    draw(W / 2 + 3, H * 0.53 + 3, s, tilt, flip, Array(5).fill(ink[0])); draw(W / 2, H * 0.52, s, tilt, flip);
  }
  // the tool marks, and the paper showing through
  g.globalAlpha = 0.13; for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * H; g.fillStyle = R() < 0.6 ? ink[0] : ink[3]; g.fillRect(x, y, 1 + R() * 7, 0.8); } g.restore();
}
