// Carriage, the mice: the surfaces of the tunnels, painted: planks, sheet metal, tiles, quilting, brick, ice and the rest.
// Each is a square that repeats every 8 mouse units. o: { a, b, c: its colours, n: how many of whatever it's made of }
import * as THREE from '../vendor/three.module.js';
import { painted } from './util.js';

const R = Math.random, rgba = (c, a) => `rgba(${c},${a})`;
const speckle = (g, w, h, n, a, dark = '0,0,0', light = '255,255,255', big = 2) => {
  for (let i = 0; i < n; i++) { g.fillStyle = rgba(R() < 0.5 ? dark : light, R() * a); const s = 0.5 + R() * big; g.fillRect(R() * w, R() * h, s, s); }
};
const fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// a soft round light or dark patch, repeated over the edges so the square still joins up with itself
const blot = (g, w, h, x, y, r, c, a) => {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
    if (x + dx + r < 0 || x + dx - r > w || y + dy + r < 0 || y + dy - r > h) continue;
    const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
    q.addColorStop(0, rgba(c, a));
    q.addColorStop(1, rgba(c, 0));
    g.fillStyle = q;
    g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
  }
};
const mottle = (g, w, h, n, a, r = 90) => { for (let i = 0; i < n; i++) blot(g, w, h, R() * w, R() * h, r * (0.4 + R()), i % 2 ? '0,0,0' : '255,255,255', a * R()); };

export const PAINT = {
  planks(g, w, h, o) {
    fill(g, w, h, o.a); const n = o.n || 4, ph = h / n;
    for (let p = 0; p < n; p++) {
      fill2(g, 0, p * ph, w, ph, rgba(R() < 0.5 ? '0,0,0' : '255,225,180', R() * 0.18));
      for (let i = 0; i < 42; i++) {
        const y = p * ph + R() * ph, a = R() * 2.5, q = R() * 6;
        g.strokeStyle = rgba(R() < 0.7 ? '30,14,5' : '255,215,160', 0.05 + R() * 0.16);
        g.lineWidth = 0.5 + R() * 1.6;
        g.beginPath();
        for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / w * Math.PI * 4 + q) * a);
        g.stroke();
      }
      fill2(g, 0, p * ph, w, 2.5, 'rgba(0,0,0,.7)');
    }
    speckle(g, w, h, 4000, 0.1);
  },
  metal(g, w, h, o) {
    fill(g, w, h, o.a); for (let i = 0; i < 500; i++) fill2(g, R() * w, R() * h, 30 + R() * 200, 1 + R() * 2, rgba(R() < 0.5 ? '0,0,0' : '255,255,255', R() * 0.07));
    speckle(g, w, h, 2200, 0.14);
    for (const x of [0, w / 2]) {
      fill2(g, x, 0, 3, h, 'rgba(0,0,0,.5)');
      fill2(g, x + 3, 0, 2, h, 'rgba(255,255,255,.25)');
      for (let y = 16; y < h; y += 32) { dot(g, x + 15, y + 1.5, 4.4, 'rgba(0,0,0,.45)'); dot(g, x + 14, y, 3.6, o.b || '#a9afb3'); }
    }
  },
  brushed(g, w, h, o) {                                         // a ramp: polished along the way you slide, with a bright top edge
    fill(g, w, h, o.a);
    for (let i = 0; i < 500; i++) { const y = R() * h, l = 60 + R() * 220; fill2(g, R() * w - 60, y, l, 1, rgba(R() < 0.55 ? '255,255,255' : '0,0,0', R() * 0.13)); }
    const l = g.createLinearGradient(0, 0, 0, h);
    l.addColorStop(0, 'rgba(255,255,255,.35)');
    l.addColorStop(0.15, 'rgba(255,255,255,0)');
    l.addColorStop(1, 'rgba(0,0,0,.32)');
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
    fill2(g, 0, 0, 3, h, 'rgba(0,0,0,.3)'); if (o.b) fill2(g, 0, 0, w, 14, o.b);
  },
  tiles(g, w, h, o) {
    const n = o.n || 4, s = w / n; fill(g, w, h, o.b);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = o.c && (i + j) % 2 ? o.c : o.a;
      g.beginPath();
      g.roundRect(i * s + 3, j * s + 3, s - 6, s - 6, s * 0.08);
      g.fill();
      fill2(g, i * s + 4, j * s + 4, s - 8, s - 8, rgba(R() < 0.5 ? '0,0,0' : '255,255,255', R() * 0.12));
      fill2(g, i * s + 8, j * s + 7, s - 16, 4, 'rgba(255,255,255,.3)');
      fill2(g, i * s + 6, j * s + s - 9, s - 12, 4, 'rgba(0,0,0,.16)');
    }
  },
  quilt(g, w, h, o) {
    fill(g, w, h, o.a); const n = o.n || 2, s = w / n;
    for (let i = -1; i <= n; i++) for (let j = -1; j <= n * 2; j++) {
      const x = i * s + (j % 2 ? s / 2 : 0), y = j * s / 2;
      blot(g, w, h, x + s / 2, y + s * 0.35, s * 0.42, '255,255,255', 0.35);
    }
    g.lineWidth = 5;
    for (const k of [1, -1]) for (let i = -n; i <= n * 2; i++) {
      g.strokeStyle = 'rgba(0,0,0,.2)';
      g.beginPath();
      g.moveTo(i * s, k > 0 ? 0 : h);
      g.lineTo(i * s + w, k > 0 ? h : 0);
      g.stroke();
    }
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n * 2; j++) {
      const x = i * s + (j % 2 ? s / 2 : 0), y = j * s / 2;
      dot(g, x, y + 2, 10, 'rgba(0,0,0,.25)');
      dot(g, x, y, 8, o.b);
      dot(g, x - 2, y - 2, 3, 'rgba(255,255,255,.6)');
    }
    speckle(g, w, h, 6000, 0.05);
  },
  velvet(g, w, h, o) {
    fill(g, w, h, o.a);
    mottle(g, w, h, 26, 0.16);
    for (let i = 0; i < 7000; i++) fill2(g, R() * w, R() * h, 1, 3 + R() * 4, rgba(R() < 0.5 ? '0,0,0' : '255,255,255', R() * 0.1));
    if (o.b) for (let i = 0; i < 9; i++) {
      const x = (i % 3 + 0.5) * w / 3, y = (Math.floor(i / 3) + 0.5) * h / 3;
      g.strokeStyle = o.b;
      g.lineWidth = 3;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x, y, 30, 9, k * Math.PI / 4, 0, 7); g.stroke(); }
      dot(g, x, y, 7, o.b);
    }
  },
  marble(g, w, h, o) {
    fill(g, w, h, o.a);
    mottle(g, w, h, 20, 0.12);
    for (let i = 0; i < 16; i++) {
      let x = R() * w, y = R() * h;
      g.strokeStyle = o.b;
      g.globalAlpha = 0.15 + R() * 0.4;
      g.lineWidth = 0.6 + R() * 2.4;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 14; k++) { x += 10 + R() * 26; y += (R() - 0.45) * 34; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  },
  bricks(g, w, h, o) {
    fill(g, w, h, o.b); const n = 8, bh = h / n, bw = w / 4;
    for (let j = 0; j < n; j++) for (let i = -1; i < 4; i++) {
      const x = i * bw + (j % 2 ? bw / 2 : 0), k = R() * 0.3;
      for (const dx of i < 0 ? [0, w] : [0]) {
        fill2(g, x + 3 + dx, j * bh + 3, bw - 6, bh - 6, o.a);
        fill2(g, x + 3 + dx, j * bh + 3, bw - 6, bh - 6, rgba('0,0,0', k));
        fill2(g, x + 4 + dx, j * bh + 3, bw - 8, 3, 'rgba(255,255,255,.12)');
      }
    }
    speckle(g, w, h, 6000, 0.22);
  },
  coals(g, w, h, o) {
    fill(g, w, h, '#0b0605');
    for (let i = 0; i < 110; i++) blot(g, w, h, R() * w, R() * h, 16 + R() * 34, i % 3 ? '255,84,16' : '255,190,70', 0.75 * R());
    for (let i = 0; i < 260; i++) {
      const x = R() * w, y = R() * h, r = 9 + R() * 20;
      g.fillStyle = `rgba(${14 + R() * 18},${8 + R() * 8},7,.92)`;
      g.beginPath();
      for (let k = 0; k < 7; k++) g.lineTo(x + Math.cos(k * 0.9) * r * (0.7 + R() * 0.4), y + Math.sin(k * 0.9) * r * (0.7 + R() * 0.4));
      g.fill();
    }
  },
  stars(g, w, h, o) {
    fill(g, w, h, o.a);
    mottle(g, w, h, 8, 0.07, 130);
    for (let i = 0; i < 6; i++) blot(g, w, h, R() * w, R() * h, 90, o.b, 0.16);
    for (let i = 0; i < 240; i++) dot(g, R() * w, R() * h, 0.5 + R() ** 6 * 2.6, `rgba(255,${235 + R() * 20 | 0},${215 + R() * 40 | 0},${0.3 + R() * 0.7})`);
  },
  clouds(g, w, h, o) {
    fill(g, w, h, o.a);
    for (let i = 0; i < 70; i++) blot(g, w, h, R() * w, R() * h, 50 + R() * 90, o.b, 0.22 * R());
    for (let i = 0; i < 40; i++) dot(g, R() * w, R() * h, 0.5 + R(), 'rgba(255,255,255,.6)');
  },
  ice(g, w, h, o) {
    fill(g, w, h, o.a);
    mottle(g, w, h, 24, 0.2);
    for (let i = 0; i < 26; i++) {
      let x = R() * w, y = R() * h, a = R() * 7;
      g.strokeStyle = `rgba(255,255,255,${0.15 + R() * 0.5})`;
      g.lineWidth = 0.6 + R() * 2;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 8; k++) { a += (R() - 0.5) * 1.2; x += Math.cos(a) * 24; y += Math.sin(a) * 24; g.lineTo(x, y); }
      g.stroke();
    }
    speckle(g, w, h, 900, 0.4, '255,255,255');
  },
  soil(g, w, h, o) {
    fill(g, w, h, o.a);
    mottle(g, w, h, 30, 0.25, 60);
    speckle(g, w, h, 9000, 0.3, '0,0,0', '190,150,100', 3);
    for (let i = 0; i < 26; i++) {
      const x = R() * w, y = R() * h, r = 4 + R() * 12;
      dot(g, x + 2, y + 3, r, 'rgba(0,0,0,.4)');
      dot(g, x, y, r, ['#8d8172', '#6e6459', '#a39480'][i % 3]);
      dot(g, x - r * 0.3, y - r * 0.3, r * 0.4, 'rgba(255,255,255,.15)');
    }
  },
  moss(g, w, h, o) {
    fill(g, w, h, o.a);
    mottle(g, w, h, 30, 0.2, 60);
    for (let i = 0; i < 9000; i++) {
      const x = R() * w, y = R() * h;
      g.strokeStyle = [o.a, o.b, '#1f3314', '#b6cf6a'][i % 4];
      g.globalAlpha = 0.45;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (R() - 0.5) * 7, y - 4 - R() * 8);
      g.stroke();
    }
    g.globalAlpha = 1;
  },
  bark(g, w, h, o) {
    fill(g, w, h, o.a);
    for (let i = 0; i < 240; i++) {
      let y = R() * h, x = R() * w - 60;
      g.strokeStyle = rgba(R() < 0.6 ? '20,10,4' : '220,180,130', 0.12 + R() * 0.3);
      g.lineWidth = 1 + R() * 5;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 7; k++) g.lineTo(x += 26, y += (R() - 0.5) * 10);
      g.stroke();
    }
    speckle(g, w, h, 3000, 0.2);
  },
  film(g, w, h, o) {                                            // a strip of film: holes down both edges, and a picture in each frame, never quite the same
    fill(g, w, h, o.a); const n = 4, f = h / n, e = w * 0.13;
    for (let i = 0; i < n; i++) {
      const sky = g.createLinearGradient(0, i * f, 0, i * f + f); sky.addColorStop(0, o.b); sky.addColorStop(0.55, o.c); sky.addColorStop(1, '#2c231a'); g.fillStyle = sky; g.fillRect(e * 1.25, i * f + f * 0.05, w - e * 2.5, f * 0.9);
      g.fillStyle = '#3a2e22'; g.beginPath(); g.moveTo(e * 1.25, i * f + f * 0.62); for (let k = 0; k <= 8; k++) g.lineTo(e * 1.25 + (w - e * 2.5) * k / 8, i * f + f * (0.6 - 0.13 * Math.sin(k * 0.8 + 0.6))); g.lineTo(w - e * 1.25, i * f + f * 0.95); g.lineTo(e * 1.25, i * f + f * 0.95); g.fill();
      for (let k = 0; k < 5; k++) { fill2(g, w * (0.2 + i * 0.035) + k * w * 0.105, i * f + f * 0.66, w * 0.098, f * 0.13, '#120d09'); for (let q = 0; q < 3; q++) fill2(g, w * (0.21 + i * 0.035) + k * w * 0.105 + q * w * 0.031, i * f + f * 0.685, w * 0.017, f * 0.05, o.b); }
      for (let k = 0; k < 4; k++) for (const x of [e * 0.28, w - e * 0.82]) { g.fillStyle = o.b; g.beginPath(); g.roundRect(x, i * f + f * (k + 0.28) / 4, e * 0.54, f * 0.115, 5); g.fill(); }
    }
    speckle(g, w, h, 5000, 0.14); for (let i = 0; i < 26; i++) fill2(g, R() * w, R() * h, 1, 40 + R() * 200, rgba(R() < 0.5 ? '255,240,210' : '0,0,0', R() * 0.3));
  },
  checks(g, w, h, o) {
    const n = o.n || 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) fill2(g, i * s, j * s, s, s, (i + j) % 2 ? o.a : o.b);
    speckle(g, w, h, 5000, 0.08);
    mottle(g, w, h, 12, 0.08);
  },
  stripes(g, w, h, o) {
    const n = o.n || 8, c = [o.a, o.b, o.c].filter(Boolean), s = w / n;
    for (let i = 0; i < n; i++) fill2(g, i * s, 0, s + 1, h, c[i % c.length]);
    speckle(g, w, h, 4000, 0.08);
  },
  chevron(g, w, h, o) {
    fill(g, w, h, o.a);
    g.strokeStyle = o.b;
    g.lineWidth = 26;
    for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(i * w / 2 + 40, -20); g.lineTo(i * w / 2 + 150, h / 2); g.lineTo(i * w / 2 + 40, h + 20); g.stroke(); }
    speckle(g, w, h, 8000, 0.2);
    fill2(g, 0, 0, w, 12, o.b);
  },
  cards(g, w, h, o) {                                           // playing cards, laid end to end
    fill(g, w, h, '#f6f0e2'); speckle(g, w, h, 2500, 0.05); const s = ['♥', '♠', '♦', '♣'];
    for (let i = 0; i < 2; i++) {
      const x = i * w / 2;
      g.strokeStyle = '#9d9482';
      g.lineWidth = 4;
      g.beginPath();
      g.roundRect(x + 5, 5, w / 2 - 10, h - 10, 24);
      g.stroke();
      const k = Math.floor(R() * 4);
      g.fillStyle = k % 2 ? '#17171c' : '#c2192b';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = 'bold 150px Georgia';
      g.fillText(s[k], x + w / 4, h / 2);
      g.font = 'bold 54px Georgia';
      for (const [a, b] of [[44, 48], [w / 2 - 44, h - 48]]) g.fillText(s[k], x + a, b);
    }
  },
  keys(g, w, h, o) {
    fill(g, w, h, '#f4efe2');
    for (let i = 0; i < 7; i++) { fill2(g, i * w / 7, 0, 3, h, '#8f8776'); fill2(g, i * w / 7 + 3, 0, 4, h, 'rgba(255,255,255,.8)'); }
    for (const i of [1, 2, 4, 5, 6]) { fill2(g, i * w / 7 - 20, 0, 42, h * 0.6, '#121014'); fill2(g, i * w / 7 - 13, 0, 8, h * 0.55, 'rgba(255,255,255,.22)'); }
    speckle(g, w, h, 1500, 0.06);
  },
  strings(g, w, h, o) {
    fill(g, w, h, o.a);
    mottle(g, w, h, 16, 0.12);
    for (let y = 6; y < h; y += 16) { fill2(g, 0, y + 4, w, 3, 'rgba(0,0,0,.45)'); fill2(g, 0, y, w, 4, o.b); fill2(g, 0, y + 1, w, 1.4, '#fff6d8'); }
  },
  circuit(g, w, h, o) {
    fill(g, w, h, o.a); speckle(g, w, h, 3000, 0.08); g.strokeStyle = o.b; g.lineWidth = 4;
    for (let i = 0; i < 36; i++) {
      let x = Math.floor(R() * 32) * 16, y = Math.floor(R() * 32) * 16;
      dot(g, x, y, 6, o.b);
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { const l = (2 + Math.floor(R() * 5)) * 16; if (R() < 0.5) x += l; else y += l * (R() < 0.5 ? -1 : 1); g.lineTo(x, y); }
      g.stroke();
      dot(g, x, y, 6, o.b);
    }
    for (let i = 0; i < 7; i++) {
      const x = R() * (w - 90), y = R() * (h - 60);
      fill2(g, x, y, 80, 42, '#141518');
      for (let k = 0; k < 7; k++) { fill2(g, x + 6 + k * 11, y - 7, 5, 7, '#b9bec4'); fill2(g, x + 6 + k * 11, y + 42, 5, 7, '#b9bec4'); }
    }
  },
  grid(g, w, h, o) {
    fill(g, w, h, o.a);
    for (const x of [0, w / 2]) {
      for (const [t, a] of [[26, 0.12], [12, 0.3], [4, 1]]) {
        fill2(g, x - t / 2, 0, t, h, o.b, a);
        fill2(g, 0, x - t / 2, w, t, o.b, a);
        if (!x) { fill2(g, w - t / 2, 0, t, h, o.b, a); fill2(g, 0, h - t / 2, w, t, o.b, a); }
      }
    }
  },
  pixels(g, w, h, o) {
    const n = 32, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const brick = o.n === 1 ? (j % 8 === 0 || (i + (Math.floor(j / 8) % 2) * 8) % 16 === 0 ? o.b : (j % 8 === 1 ? o.c : o.a))
        : (R() < 0.1 ? o.b : R() < 0.06 ? o.c : o.a);
      fill2(g, i * s, j * s, s, s, brick);
    }
  },
  rubber(g, w, h, o) { fill(g, w, h, o.a); speckle(g, w, h, 9000, 0.18); for (let i = 0; i < 700; i++) fill2(g, R() * w, R() * h, 3, 3, o.b); },
  paint(g, w, h, o) {
    fill(g, w, h, o.a);
    mottle(g, w, h, 20, 0.1);
    speckle(g, w, h, 5000, 0.08);
    if (o.b) for (let i = 0; i < 40; i++) dot(g, R() * w, R() * h, 3 + R() * 6, o.b);
  },
};
function fill2(g, x, y, w, h, c, a) { if (a !== undefined) g.globalAlpha = a; g.fillStyle = c; g.fillRect(x, y, w, h); g.globalAlpha = 1; }

// one of the above, as something three.js can put on a surface. shine: { rough, metal, glow: it gives off its own light }
export function surface([name, o = {}, shine = {}], tint = 0xffffff) {
  const t = painted(512, 512, (g, w, h) => PAINT[name](g, w, h, o));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (o.big) t.repeat.set(1 / o.big, 1 / o.big);
  if (name === 'pixels') t.magFilter = THREE.NearestFilter;
  const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, color: shine.tint ?? tint, roughness: shine.rough ?? 0.8, metalness: shine.metal
    || 0, side: THREE.DoubleSide });
  if (shine.glow) { m.emissive.setHex(0xffffff); m.emissiveMap = t; m.emissiveIntensity = shine.glow; } m.userData.glow = shine.glow || 0;
  // (so what glows is shaded top and bottom too)
  if (shine.glow) m.onBeforeCompile = (q) => {
    q.fragmentShader = q.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance *= mix(vec3(1.0), vColor.rgb, 0.85);');
  };
  return m;
}
export const glowDot = () => painted(64, 64, (g) => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.4, 'rgba(255,255,255,.35)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
});
export const lightSheet = () => painted(64, 64, (g) => {
  const l = g.createLinearGradient(0, 0, 0, 64);
  l.addColorStop(0, 'rgba(255,255,255,.9)');
  l.addColorStop(0.35, 'rgba(255,255,255,.32)');
  l.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = l;
  g.fillRect(0, 0, 64, 64);
  g.globalCompositeOperation = 'destination-in';
  const m = g.createLinearGradient(0, 0, 64, 0);
  m.addColorStop(0, 'rgba(0,0,0,0)');
  m.addColorStop(0.25, '#000');
  m.addColorStop(0.75, '#000');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m;
  g.fillRect(0, 0, 64, 64);
});
// the track, going by underneath
export const sleepers = () => painted(256, 512, (g, w, h) => {
  fill(g, w, h, '#3b4250');
  for (let i = 0; i < 2600; i++) fill2(g, R() * w, R() * h - 60, 1 + R() * 2, 60 + R() * 160, rgba(R() < 0.5 ? '10,12,18' : '170,185,215', R() * 0.3));
  for (let i = 0; i < 4; i++) {
    const l = g.createLinearGradient(0, i * 128, 0, i * 128 + 128);
    l.addColorStop(0, 'rgba(8,9,12,0)');
    l.addColorStop(0.5, 'rgba(8,9,12,.55)');
    l.addColorStop(1, 'rgba(8,9,12,0)');
    g.fillStyle = l;
    g.fillRect(0, i * 128, w, 128);
  }
  for (const x of [52, 196]) { fill2(g, x - 5, 0, 16, h, '#0d0f14'); fill2(g, x, 0, 5, h, '#dfe8ff'); }
});
