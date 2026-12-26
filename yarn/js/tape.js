// A woven name tape. The word is set small, then every dot of it is drawn as a stitch.
const cache = new Map();
export function tape(text, cell = 1.6) {
  const dpr = Math.min(3, window.devicePixelRatio || 1), key = text + cell + dpr; if (cache.has(key)) return copy(cache.get(key));
  const rows = 19, px = Math.max(2, Math.round(cell * dpr)), t = document.createElement('canvas'), g = t.getContext('2d', { willReadFrequently: true }), font = '700 13px Georgia, "Times New Roman", serif', up = text.toUpperCase().replace(/’/g, '\'');
  g.font = font; g.letterSpacing = '1px'; const w = Math.ceil(g.measureText(up).width) + 17; t.width = w; t.height = rows; g.font = font; g.letterSpacing = '1px'; g.textBaseline = 'alphabetic'; g.fillText(up, 9, 14); const a = g.getImageData(0, 0, w, rows).data;
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w * px; c.height = rows * px; q.fillStyle = '#efe9da'; q.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < rows; y++) for (let x = 0; x < w; x++) {
    const on = a[(y * w + x) * 4 + 3] / 255, X = x * px, Y = y * px, over = (x + y) % 2;
    // the cotton underneath: one thread over, one thread under
    q.fillStyle = over ? 'rgba(255,255,255,.55)' : 'rgba(96,82,60,.13)'; q.fillRect(X, Y, px, px); q.fillStyle = 'rgba(96,82,60,.10)'; q.fillRect(X, Y + px - 1, px, 1);
    if (on > 0.3) { q.globalAlpha = Math.min(1, on * 1.25); q.fillStyle = over ? '#c4162c' : '#b10f25'; q.fillRect(X, Y, px, px); q.fillStyle = 'rgba(255,190,180,.35)'; q.fillRect(X, Y, px, Math.max(1, px / 4)); q.globalAlpha = 1; }
  }
  // ends turned under
  for (const [x, d] of [[0, 1], [c.width, -1]]) { const s = q.createLinearGradient(x, 0, x + d * px * 5, 0); s.addColorStop(0, 'rgba(70,55,35,.42)'); s.addColorStop(0.55, 'rgba(70,55,35,.10)'); s.addColorStop(0.6, 'rgba(70,55,35,.25)'); s.addColorStop(0.72, 'rgba(70,55,35,0)'); q.fillStyle = s; q.fillRect(Math.min(x, x + d * px * 5), 0, px * 5, c.height); }
  c.dataset.w = w * px / dpr; c.dataset.h = rows * px / dpr; cache.set(key, c); return copy(c);
}
function copy(c) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); o.style.width = c.dataset.w + 'px'; o.style.aspectRatio = c.width + '/' + c.height; o.setAttribute('aria-hidden', 'true'); return o; }
// the jumper everything is sewn to
export function jumper() {
  const d = Math.min(2, window.devicePixelRatio || 1), W = 15, H = 13, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = W * d; c.height = H * d; q.scale(d, d); q.fillStyle = '#1b2742'; q.fillRect(0, 0, W, H);
  for (const oy of [-H, 0, H]) for (const s of [-1, 1]) { q.save(); q.translate(W / 2 + s * W / 4, oy + H / 2); q.rotate(s * -0.5); q.fillStyle = '#223152'; q.beginPath(); q.ellipse(0, 0, 3.1, 8, 0, 0, 7); q.fill(); q.strokeStyle = 'rgba(150,175,225,.07)'; q.lineWidth = 0.8; for (const k of [-1.2, 0.6]) { q.beginPath(); q.moveTo(k, -6); q.lineTo(k + 0.6, 6); q.stroke(); } q.restore(); }
  return `url(${c.toDataURL()}) 0 0 / ${W}px ${H}px`;
}
