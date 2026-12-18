// Painting helpers: materials (wood, brass, enamel, iron), type, and a few pre-rendered textures.

export const W = 1920, H = 1080;

export const FONT = {
  plate: '"Georgia", "Times New Roman", serif',
  sans: '"Gill Sans", "Gill Sans MT", "Segoe UI", "Trebuchet MS", sans-serif',
  hand: '"Segoe Print", "Ink Free", "Bradley Hand", "Comic Sans MS", cursive',
  chalk: '"Segoe Print", "Ink Free", "Bradley Hand", cursive',
};

export function rng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export function mix(c1, c2, t) {
  const a = hex(c1), b = hex(c2);
  return 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(t, 0, 1)))).join(',') + ')';
}
export function hex(c) {
  if (c[0] === '#') {
    const n = parseInt(c.length === 4 ? c.slice(1).split('').map((x) => x + x).join('') : c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = c.match(/\d+(\.\d+)?/g).map(Number);
  return m.slice(0, 3);
}
export const rgba = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// a plank of wood with grain, drawn into g
export function wood(g, x, y, w, h, base = '#6b4126', seed = 1, vertical = false) {
  const R = rng(seed);
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  const [r0, g0, b0] = hex(base);
  const n = Math.floor((vertical ? w : h) / 2.2);
  for (let i = 0; i < n; i++) {
    const k = R();
    const d = (R() - 0.5) * 34;
    g.strokeStyle = `rgba(${clamp(r0 + d, 0, 255)},${clamp(g0 + d * 0.7, 0, 255)},${clamp(b0 + d * 0.5, 0, 255)},${0.25 + k * 0.35})`;
    g.lineWidth = 0.6 + R() * 1.6;
    g.beginPath();
    const off = (i / n) * (vertical ? w : h);
    const amp = 1 + R() * 3, f = 0.004 + R() * 0.012, ph = R() * 6;
    for (let s = 0; s <= (vertical ? h : w); s += 8) {
      const wob = Math.sin(s * f + ph) * amp + Math.sin(s * f * 3.1 + ph * 2) * amp * 0.3;
      if (vertical) g.lineTo(x + off + wob, y + s); else g.lineTo(x + s, y + off + wob);
    }
    g.stroke();
  }
  // a few knots
  for (let i = 0; i < (w * h) / 60000; i++) {
    const kx = x + R() * w, ky = y + R() * h;
    const gr = g.createRadialGradient(kx, ky, 0, kx, ky, 10 + R() * 8);
    gr.addColorStop(0, 'rgba(40,20,8,0.45)');
    gr.addColorStop(1, 'rgba(40,20,8,0)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(kx, ky, vertical ? 7 : 16, vertical ? 16 : 7, 0, 0, 7); g.fill();
  }
  // varnish sheen
  const sh = vertical ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
  sh.addColorStop(0, 'rgba(255,230,190,0.10)');
  sh.addColorStop(0.5, 'rgba(255,230,190,0)');
  sh.addColorStop(1, 'rgba(0,0,0,0.18)');
  g.fillStyle = sh;
  g.fillRect(x, y, w, h);
  g.restore();
}

export function brass(g, x0, y0, x1, y1, dark = false) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  if (dark) {
    gr.addColorStop(0, '#6d5320'); gr.addColorStop(0.45, '#b08a3e'); gr.addColorStop(0.55, '#8c6a2a'); gr.addColorStop(1, '#4a3814');
  } else {
    gr.addColorStop(0, '#f7e3a0'); gr.addColorStop(0.3, '#d6ad55'); gr.addColorStop(0.55, '#a87b2c'); gr.addColorStop(0.8, '#e0bd6a'); gr.addColorStop(1, '#7a5a1e');
  }
  return gr;
}

export function steel(g, x0, y0, x1, y1) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, '#eef1f3'); gr.addColorStop(0.35, '#b9c0c6'); gr.addColorStop(0.5, '#8a939b'); gr.addColorStop(0.7, '#c9cfd4'); gr.addColorStop(1, '#6d757c');
  return gr;
}

// enamel or painted plate with text
export function plate(g, x, y, w, h, text, { bg = '#f3ecd8', fg = '#1d1a16', size = 18, rim = '#2a2622', font = FONT.plate, bold = true, radius = 4, letter = 1 } = {}) {
  g.save();
  roundRect(g, x, y, w, h, radius);
  g.fillStyle = rim; g.fill();
  roundRect(g, x + 2, y + 2, w - 4, h - 4, Math.max(1, radius - 1));
  g.fillStyle = bg; g.fill();
  const sh = g.createLinearGradient(0, y, 0, y + h);
  sh.addColorStop(0, 'rgba(255,255,255,0.35)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.12)');
  g.fillStyle = sh; g.fill();
  g.fillStyle = fg;
  g.font = `${bold ? 'bold ' : ''}${size}px ${font}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  spaced(g, text, x + w / 2, y + h / 2 + 1, letter);
  g.restore();
}

// text with letter-spacing, centred on x
export function spaced(g, text, x, y, sp = 1, align = 'center') {
  if (!sp) { g.fillText(text, x, y); return; }
  const chars = [...text];
  const widths = chars.map((c) => g.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  const al = g.textAlign;
  g.textAlign = 'left';
  let cx = align === 'left' ? x : align === 'right' ? x - total : x - total / 2;
  chars.forEach((c, i) => { g.fillText(c, cx, y); cx += widths[i] + sp; });
  g.textAlign = al;
}

export function wrap(g, text, maxW) {
  const words = text.split(/\s+/), lines = [];
  let cur = '';
  for (const wd of words) {
    const t = cur ? cur + ' ' + wd : wd;
    if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function screw(g, x, y, r = 4) {
  g.save();
  g.fillStyle = brass(g, x - r, y - r, x + r, y + r);
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = 'rgba(40,25,5,0.8)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.2); g.lineTo(x + r * 0.7, y + r * 0.2); g.stroke();
  g.restore();
}

export function shadow(g, blur, dy = 4, a = 0.45) {
  g.shadowColor = `rgba(0,0,0,${a})`;
  g.shadowBlur = blur;
  g.shadowOffsetY = dy;
}
export function noShadow(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; g.shadowOffsetX = 0; }

// a small grainy noise tile to lay over flat paint
let NOISE = null;
export function noiseTile() {
  if (NOISE) return NOISE;
  const c = canvas(256, 256), g = c.getContext('2d');
  const d = g.createImageData(256, 256), R = rng(99);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 128 + (R() - 0.5) * 70;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 22;
  }
  g.putImageData(d, 0, 0);
  NOISE = c;
  return c;
}
export function grain(g, x, y, w, h, alpha = 1) {
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = g.createPattern(noiseTile(), 'repeat');
  g.fillRect(x, y, w, h);
  g.restore();
}
