// Carriage: painted things only the train needs: the clock's dial, the boards for the games, the piano's keys and the brass plates.
import * as THREE from '../vendor/three.module.js';
import { canvas } from './util.js';

function ctex(c, rep) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (rep) t.repeat.set(rep[0], rep[1]);
  return t;
}
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function clockTex() {              // a long-case clock's dial: roman hours, the hands at ten past ten
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#2a1a10'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#efe4c8'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
  g.strokeStyle = '#3a2a18'; g.lineWidth = 2; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); g.beginPath(); g.arc(128, 128, 82, 0, 7); g.stroke();
  g.fillStyle = '#231a12'; g.font = '20px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => {
    const a = i / 12 * Math.PI * 2; g.save(); g.translate(128 + Math.sin(a) * 97, 128 - Math.cos(a) * 97); g.rotate(a); g.fillText(t, 0, 0); g.restore();
  });
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 110 - 1, 128 - Math.cos(a) * 110 - 1, 2, 2); }
  const hand = (a, len, w) => {
    g.save(); g.translate(128, 128); g.rotate(a); g.beginPath(); g.moveTo(-w, 10); g.lineTo(0, -len); g.lineTo(w, 10); g.fill(); g.restore();
  };
  hand((10 + 10 / 60) / 12 * Math.PI * 2, 58, 4); hand(10 / 60 * Math.PI * 2, 84, 3);
  g.beginPath(); g.arc(128, 128, 6, 0, 7); g.fill();
  return ctex(c);
}
export function checkerTex(n = 8, a = '#e8dcc0', b = '#3a2414') {
  const [c, g] = canvas(256, 256);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? b : a; g.fillRect(i * 256 / n, j * 256 / n, 256 / n, 256 / n); }
  return ctex(c);
}
export function backgammonTex() {
  const [c, g] = canvas(512, 384); g.fillStyle = '#5a3418'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#d8c8a0'; g.fillRect(20, 20, 472, 344);
  for (let i = 0; i < 12; i++) { const x = 30 + i * 38 + (i >= 6 ? 20 : 0); g.fillStyle = i % 2 ? '#7a2a1a' : '#2a3a2a';
    g.beginPath(); g.moveTo(x, 22); g.lineTo(x + 34, 22); g.lineTo(x + 17, 170); g.fill(); g.beginPath(); g.moveTo(x, 362);
    g.lineTo(x + 34, 362); g.lineTo(x + 17, 214); g.fill(); }
  g.fillStyle = '#5a3418'; g.fillRect(246, 20, 20, 344); return ctex(c);
}
// the jigsaw's picture: a harbour, boats, bunting and a lighthouse, and rather more sky than the artist could afford
function harbour(g, W, H) {
  const sky = g.createLinearGradient(0, 0, 0, H * 0.72); sky.addColorStop(0, '#4f86b8'); sky.addColorStop(1, '#cfe0e4'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, k] of [[0.18, 0.16, 1], [0.52, 0.27, 0.7], [0.74, 0.1, 0.8]]) for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(W * x + i * 15 * k, H * y + (i % 2) * -7 * k, 20 * k, 10 * k, 0, 0, 7); g.fill(); }
  g.fillStyle = '#7f9a8a'; g.beginPath(); g.moveTo(0, H * 0.66); g.quadraticCurveTo(W * 0.2, H * 0.55, W * 0.42, H * 0.67); g.lineTo(0, H * 0.67); g.fill();
  g.fillStyle = '#3f7c90'; g.fillRect(0, H * 0.66, W, H * 0.34); g.strokeStyle = 'rgba(230,245,245,.5)'; g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const x = (i * 83) % W, y = H * (0.69 + ((i * 37) % 30) / 100); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y); g.stroke(); }
  // the lighthouse on its rocks
  g.fillStyle = '#5a5048'; g.beginPath(); g.moveTo(W * 0.7, H * 0.7); g.lineTo(W * 0.76, H * 0.6); g.lineTo(W * 0.92, H * 0.6); g.lineTo(W, H * 0.7); g.fill();
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#f2efe6' : '#b9352c'; const y = H * (0.26 + i * 0.07), t = 8 + i * 1.7; g.beginPath(); g.moveTo(W * 0.84 - t, y); g.lineTo(W * 0.84 + t, y); g.lineTo(W * 0.84 + t + 1.7, y + H * 0.071); g.lineTo(W * 0.84 - t - 1.7, y + H * 0.071); g.fill(); }
  g.fillStyle = '#ffe9a0'; g.fillRect(W * 0.84 - 6, H * 0.21, 12, H * 0.05); g.fillStyle = '#2a2a2e'; g.beginPath(); g.moveTo(W * 0.84 - 9, H * 0.21); g.lineTo(W * 0.84, H * 0.165); g.lineTo(W * 0.84 + 9, H * 0.21); g.fill();
  // boats, with bunting between their masts
  const tops = []; for (const [x, y, k, c] of [[0.16, 0.8, 1, '#b8402c'], [0.36, 0.74, 0.75, '#e2b03c'], [0.55, 0.85, 1.15, '#23506e']]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(W * x - 34 * k, H * y); g.lineTo(W * x + 36 * k, H * y); g.lineTo(W * x + 24 * k, H * y + 15 * k); g.lineTo(W * x - 26 * k, H * y + 15 * k); g.fill();
    g.strokeStyle = '#4a3220'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(W * x, H * y); g.lineTo(W * x, H * y - 74 * k); g.stroke(); g.fillStyle = '#f6f1e2'; g.beginPath(); g.moveTo(W * x + 3, H * y - 68 * k); g.lineTo(W * x + 29 * k, H * y - 8 * k); g.lineTo(W * x + 3, H * y - 8 * k); g.fill(); tops.push([W * x, H * y - 74 * k]); }
  for (let i = 0; i < 2; i++) for (let k = 1; k < 8; k++) { const t = k / 8, x = tops[i][0] + (tops[i + 1][0] - tops[i][0]) * t, y = tops[i][1] + (tops[i + 1][1] - tops[i][1]) * t + Math.sin(t * 3.14) * 14; g.fillStyle = ['#c8322a', '#f0c040', '#2a6aa0', '#3a8a4a'][k % 4]; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.lineTo(x, y + 9); g.fill(); }
  g.fillStyle = '#8a7a66'; g.fillRect(0, H * 0.93, W, H * 0.07);
}
export function jigsawLidTex() {
  const [c, g] = canvas(512, 384); harbour(g, 512, 384); g.fillStyle = '#f3ead2'; g.fillRect(0, 322, 512, 62); g.fillStyle = '#7a2320'; g.textAlign = 'center'; g.font = 'bold 28px Georgia'; g.fillText('A SUMMER AFTERNOON', 256, 350); g.font = '17px Georgia'; g.fillText('1,000 pieces', 256, 373); return ctex(c);
}
// half done, on the table: the edges, the lighthouse, the boats and some of the sky; the rest of it in a heap beside
export function jigsawTex() {
  const [c, g] = canvas(512, 384), r = rng(9), [c2, h] = canvas(340, 250); harbour(h, 340, 250);
  g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, 512, 384); const nx = 20, ny = 15, w = 17, d = 250 / 15;
  const piece = (x, y, px, py) => { g.save(); g.beginPath(); g.rect(x, y, w, d); g.moveTo(x + w + 3.6, y + d / 2); g.arc(x + w, y + d / 2, 3.6, 0, 7); g.moveTo(x + w / 2 + 3.6, y + d); g.arc(x + w / 2, y + d, 3.6, 0, 7); g.clip(); g.drawImage(c2, px, py, w + 5, d + 5, x, y, w + 5, d + 5); g.restore(); g.strokeStyle = 'rgba(20,14,8,.4)'; g.lineWidth = 0.8; g.strokeRect(x, y, w, d); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const edge = !i || !j || i === nx - 1 || j === ny - 1, low = j > 7 && r() > 0.12, light = i > 14 && i < 19 && j > 1, sky = r() > 0.8; if ((edge || low || light || sky) && !(i === 7 && j === 10)) piece(40 + i * w, 40 + j * d, i * w, j * d); }
  for (let i = 0; i < 84; i++) { g.save(); g.translate(398 + r() * 98, 22 + r() * 340); g.rotate(r() * 6); const px = r() * 300, py = r() * 90; g.drawImage(c2, px, py, w, d, -w / 2, -d / 2, w, d); g.strokeStyle = 'rgba(20,14,8,.45)'; g.lineWidth = 0.8; g.strokeRect(-w / 2, -d / 2, w, d); g.restore(); }
  return ctex(c);
}
export function keysTex() {
  const [c, g] = canvas(1024, 64); g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#7a7468';
  for (let i = 0; i <= 52; i++) g.fillRect(i * 1024 / 52, 0, 1.5, 64);
  g.fillStyle = '#0a0a0a';
  for (let i = 0; i < 52; i++) { const n = i % 7; if (n === 2 || n === 6) continue; g.fillRect((i + 0.68) * 1024 / 52, 0, 1024 / 52 * 0.62, 38); }
  return ctex(c);
}
// one atlas holds every brass plate: cabin numbers, room names, the car's name in each vestibule
export function plates() {
  const [c, g] = canvas(2048, 1024), cells = new Map(); let n = 0;
  const tex = ctex(c); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  function cell(text, wide) {
    const key = text + (wide ? '|w' : ''); if (cells.has(key)) return cells.get(key);
    const span = wide ? 2 : 1; if (n % 8 + span > 8) n += 8 - n % 8;
    const cx = (n % 8) * 256, cy = Math.floor(n / 8) * 64, w = 256 * span; n += span;
    const gr = g.createLinearGradient(0, cy, 0, cy + 64); gr.addColorStop(0, '#e9c47a'); gr.addColorStop(0.5, '#b8873e'); gr.addColorStop(1, '#8a6228');
    g.fillStyle = gr; g.fillRect(cx + 2, cy + 2, w - 4, 60); g.strokeStyle = '#5a3a14'; g.lineWidth = 2; g.strokeRect(cx + 6, cy + 6, w - 12, 52);
    g.fillStyle = '#2a1a08'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${wide ? 30 : 28}px Georgia, serif`;
    g.fillText(text, cx + w / 2, cy + 33, w - 24);
    const r = { u0: cx / 2048, u1: (cx + w) / 2048, v0: 1 - (cy + 64) / 1024, v1: 1 - cy / 1024, wide }; cells.set(key, r); return r;
  }
  return { tex, cell };
}
