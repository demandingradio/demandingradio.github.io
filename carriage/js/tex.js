// Carriage: the surfaces indoors (wood, leather, carpet, tile, plaster, a painting, the dust on the glass) are painted here, in code,
// at load time, with no image files. (The ground, the plants and the sky outside are photographs: world.js and sky.js load them.)
// Each maker returns colour + normal (+ roughness) canvases, which become PBR textures.
import * as THREE from '../vendor/three.module.js';

// ---- tileable value noise ----
function hash(x, y, s) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// the chance numbers for one size and seed, worked out once and kept until the painting's finished: every dot asks for them
let tables = [];
function table(p, s) {
  const row = tables[p] || (tables[p] = []); let T = row[s]; if (T) return T;
  T = row[s] = new Float64Array(p * p); for (let y = 0; y < p; y++) for (let x = 0; x < p; x++) T[y * p + x] = hash(x, y, s);
  return T;
}
function vnoise(x, y, p, s) {           // period p (cells) so the texture tiles
  let xi = Math.floor(x), yi = Math.floor(y); const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), T = table(p, s);
  if (xi < 0 || xi >= p) xi = ((xi % p) + p) % p; if (yi < 0 || yi >= p) yi = ((yi % p) + p) % p;
  const x1 = xi + 1 === p ? 0 : xi + 1, r0 = yi * p, r1 = yi + 1 === p ? 0 : r0 + p;
  const a = T[r0 + xi], b = T[r0 + x1], c = T[r1 + xi], d = T[r1 + x1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, p, oct = 4, s = 1) {
  let t = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < oct; i++) { t += vnoise(x * f, y * f, p * f, s + i * 17) * a; n += a; a *= 0.5; f *= 2; }
  return t / n;
}

// The painting is slow (a few seconds in all), so a maker hands back its canvases blank and they're filled in between other
// jobs, a hundredth of a second at a time, while the rest is downloading and the graphics card is getting ready. Each
// picture is sent to the card once it's done. Wait for painted() before showing anybody the train.
const owed = [], shown = new Map(); let busy = false, waiting = [];
const door = new MessageChannel(); door.port1.onmessage = brush;
function brush() {
  const t = performance.now();
  while (owed.length && performance.now() - t < 10) {
    const [job, canvases] = owed[0]; if (!job.next().done) continue;
    owed.shift(); for (const c of canvases) { for (const tx of shown.get(c)) tx.needsUpdate = true; shown.delete(c); }
  }
  if (owed.length) { door.port2.postMessage(0); return; }
  busy = false; tables = []; for (const f of waiting) f(); waiting = [];
}
function owe(job, ...canvases) { for (const c of canvases) shown.set(c, []); owed.push([job, canvases]); if (!busy) { busy = true; door.port2.postMessage(0); } }
export const painted = () => (busy ? new Promise((r) => waiting.push(r)) : Promise.resolve());
// a texture made from one of these canvases has to be told when it's been painted
export function onto(c, t) { const l = shown.get(c); if (l) l.push(t); return t; }

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// build colour / height / roughness from a per-pixel function, then a normal map from the height
function paint(W, H, fn, normalK = 2) {
  const col = canvas(W, H), nor = canvas(W, H), rgh = canvas(W, H);
  owe(fill(W, H, fn, normalK, col, nor, rgh), col, nor, rgh);
  return { col, nor, rgh };
}
function* fill(W, H, fn, normalK, col, nor, rgh) {
  const ci = col.getContext('2d').createImageData(W, H), ni = nor.getContext('2d').createImageData(W, H), ri = rgh.getContext('2d').createImageData(W, H);
  const hgt = new Float32Array(W * H), out = { r: 0, g: 0, b: 0, h: 0, ro: 0.5 };
  for (let y = 0; y < H; y++) { if (y % 8 === 7) yield; for (let x = 0; x < W; x++) {
    out.ro = 0.5; out.h = 0; fn(x / W, y / H, out, x, y);
    const i = (y * W + x) * 4;
    ci.data[i] = out.r * 255; ci.data[i + 1] = out.g * 255; ci.data[i + 2] = out.b * 255; ci.data[i + 3] = 255;
    const r = Math.max(0, Math.min(1, out.ro)) * 255;
    ri.data[i] = r; ri.data[i + 1] = r; ri.data[i + 2] = r; ri.data[i + 3] = 255;
    hgt[y * W + x] = out.h;
  } }
  for (let y = 0; y < H; y++) { if (y % 32 === 31) yield; for (let x = 0; x < W; x++) {
    const hx = hgt[y * W + ((x + 1) % W)] - hgt[y * W + ((x - 1 + W) % W)];
    const hy = hgt[((y + 1) % H) * W + x] - hgt[((y - 1 + H) % H) * W + x];
    let nx = -hx * normalK, ny = hy * normalK, nz = 1;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * W + x) * 4;
    ni.data[i] = (nx * 0.5 + 0.5) * 255; ni.data[i + 1] = (ny * 0.5 + 0.5) * 255; ni.data[i + 2] = (nz * 0.5 + 0.5) * 255; ni.data[i + 3] = 255;
  } }
  col.getContext('2d').putImageData(ci, 0, 0); nor.getContext('2d').putImageData(ni, 0, 0); rgh.getContext('2d').putImageData(ri, 0, 0);
}

function tex(c, srgb, rep = [1, 1], aniso = 8) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
  t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return onto(c, t);
}
export function maps(p, rep) { return { map: tex(p.col, true, rep), normalMap: tex(p.nor, false, rep), roughnessMap: tex(p.rgh, false, rep) }; }

const mix = (a, b, t) => a + (b - a) * t;
const sat = (x) => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// walnut veneer, book-matched in vertical panels, with a varnish
export function walnut(W = 1024, Hh = 1024, tone = [0.30, 0.15, 0.07]) {
  return paint(W, Hh, (u, v, o) => {
    const panel = Math.floor(u * 2), lu = panel % 2 ? 1 - (u * 2 % 1) : u * 2 % 1;   // mirrored halves
    const w = fbm(lu * 3, v * 2, 3, 4, 3) * 2.2 + fbm(lu * 12, v * 1.5, 12, 3, 5) * 0.4;
    const ring = Math.sin((lu * 18 + w * 4 + v * 1.2) * Math.PI);
    const g = Math.pow(Math.abs(ring), 0.55);
    const fleck = fbm(u * 160, v * 6, 160, 2, 9);
    const k = 0.55 + g * 0.5 + (fleck - 0.5) * 0.25;
    o.r = tone[0] * k; o.g = tone[1] * k; o.b = tone[2] * k * 0.95;
    o.h = g * 0.25 + fleck * 0.6;
    o.ro = 0.32 + (1 - g) * 0.12;
  }, 1.4);
}
// a plainer wood for frames and floors
export function oak(W = 512, Hh = 512) {
  return paint(W, Hh, (u, v, o) => {
    const w = fbm(u * 4, v * 1, 4, 4, 21);
    const s = Math.abs(Math.sin((u * 26 + w * 6) * Math.PI));
    const k = 0.62 + Math.pow(s, 0.4) * 0.38 + (fbm(u * 120, v * 4, 120, 2, 4) - 0.5) * 0.25;
    o.r = 0.42 * k; o.g = 0.27 * k; o.b = 0.15 * k; o.h = s * 0.4; o.ro = 0.45;
  }, 1.2);
}
// deep leather with chesterfield tufting (a diamond of buttons), fine pebble grain
export function leather(W = 1024, Hh = 1024, tone = [0.20, 0.055, 0.04], tufts = 4) {
  return paint(W, Hh, (u, v, o) => {
    const gx = u * tufts, gy = v * tufts;
    // distance to nearest tuft button on a diamond lattice
    let d = 9;
    for (const [ox, oy] of [[0, 0], [0.5, 0.5]]) {
      const fx = gx - ox - Math.round(gx - ox), fy = gy - oy - Math.round(gy - oy);
      d = Math.min(d, Math.hypot(fx, fy));
    }
    const puff = smooth(0.0, 0.55, d);                       // cushion rises away from the button
    const crease = Math.max(0, 1 - Math.abs(((gx + gy) % 1 + 1) % 1 - 0.5) * 40) + Math.max(0, 1 - Math.abs(((gx - gy) % 1 + 1) % 1 - 0.5) * 40);
    const grain = fbm(u * 220, v * 220, 220, 2, 7);
    const wear = fbm(u * 6, v * 6, 6, 3, 8);
    const btn = d < 0.035 ? 1 : 0;
    const k = (0.62 + puff * 0.32 + (grain - 0.5) * 0.18 + wear * 0.25) * (1 - crease * 0.12 * (1 - puff));
    o.r = tone[0] * k * (btn ? 0.6 : 1); o.g = tone[1] * k * (btn ? 0.6 : 1); o.b = tone[2] * k * (btn ? 0.6 : 1);
    o.h = puff * 1.6 + grain * 0.12 - btn * 0.4;
    o.ro = 0.42 + (grain - 0.5) * 0.2 - wear * 0.12;
  }, 1.6);
}
// smooth leather (no tufts) for chair arms and the daybed bolster
export function hide(W = 512, Hh = 512, tone = [0.20, 0.055, 0.04]) {
  return paint(W, Hh, (u, v, o) => {
    const grain = fbm(u * 140, v * 140, 140, 2, 7), wear = fbm(u * 5, v * 5, 5, 3, 8);
    const k = 0.75 + (grain - 0.5) * 0.18 + wear * 0.3;
    o.r = tone[0] * k; o.g = tone[1] * k; o.b = tone[2] * k; o.h = grain * 0.2; o.ro = 0.45 - wear * 0.15;
  }, 1.4);
}
// woven carpet: burgundy field, gold lattice, fine fibre
export function carpet(W = 1024, Hh = 1024, tone = [0.20, 0.035, 0.045], gold = [0.55, 0.40, 0.16], rep = 8) {
  return paint(W, Hh, (u, v, o) => {
    const cx = (u * rep) % 1 - 0.5, cy = (v * rep) % 1 - 0.5;
    const dia = Math.abs(cx) + Math.abs(cy);
    const line = smooth(0.03, 0.0, Math.abs(dia - 0.42));
    const dot = smooth(0.09, 0.05, Math.hypot(cx, cy));
    const fib = fbm(u * 400, v * 400, 400, 2, 11);
    const blot = fbm(u * 5, v * 5, 5, 3, 12);
    let r = tone[0], g = tone[1], b = tone[2];
    const gk = Math.max(line, dot);
    r = mix(r, gold[0], gk); g = mix(g, gold[1], gk); b = mix(b, gold[2], gk);
    const k = 0.75 + fib * 0.4 + (blot - 0.5) * 0.15;
    o.r = r * k; o.g = g * k; o.b = b * k; o.h = fib * 0.6 + gk * 0.2; o.ro = 0.92;
  }, 2.5);
}
// heavy woven curtain fabric (vertical folds are in the geometry)
export function fabric(W = 512, Hh = 512, tone = [0.36, 0.30, 0.20]) {
  return paint(W, Hh, (u, v, o, x, y) => {
    const weave = ((x >> 1) + (y >> 1)) & 1 ? 0.06 : -0.06;
    const n = fbm(u * 60, v * 60, 60, 2, 31);
    const stripe = Math.sin(u * Math.PI * 24) * 0.04;
    const k = 0.8 + weave + (n - 0.5) * 0.2 + stripe;
    o.r = tone[0] * k; o.g = tone[1] * k; o.b = tone[2] * k; o.h = weave * 2 + n * 0.3; o.ro = 0.95;
  }, 1.5);
}
// glazed tile with grout, for the shower (small rectangular tiles, slight wobble)
export function tile(W = 1024, Hh = 1024, tone = [0.82, 0.83, 0.80], cols = 6, rows = 12) {
  return paint(W, Hh, (u, v, o) => {
    const ry = v * rows, row = Math.floor(ry);
    const rx = u * cols + (row % 2) * 0.5, col = Math.floor(rx);
    const fx = rx - col, fy = ry - row;
    const edge = Math.min(fx, 1 - fx, fy * 2, (1 - fy) * 2);
    const grout = edge < 0.025 ? 1 : 0;
    const bev = smooth(0.0, 0.08, edge);
    const tint = hash(col & 63, row & 63, 3) * 0.06;
    const n = fbm(u * 30, v * 30, 30, 3, 41);
    if (grout) { o.r = 0.55; o.g = 0.54; o.b = 0.51; o.h = 0; o.ro = 0.9; return; }
    o.r = tone[0] - tint + (n - 0.5) * 0.03; o.g = tone[1] - tint + (n - 0.5) * 0.03; o.b = tone[2] - tint * 0.8;
    o.h = 0.3 + bev * 0.7 + n * 0.05; o.ro = 0.08 + n * 0.08;
  }, 3);
}
// marble for the vanity and the shower floor
export function marble(W = 1024, Hh = 1024) {
  return paint(W, Hh, (u, v, o) => {
    const w = fbm(u * 3, v * 3, 3, 5, 51);
    const vein = Math.pow(1 - Math.abs(Math.sin((u * 3 + v * 2 + w * 3.5) * Math.PI)), 12);
    const vein2 = Math.pow(1 - Math.abs(Math.sin((u * 7 - v * 5 + w * 5) * Math.PI)), 30) * 0.6;
    const k = 0.9 - vein * 0.45 - vein2 * 0.3 + (fbm(u * 40, v * 40, 40, 2, 52) - 0.5) * 0.05;
    o.r = 0.86 * k; o.g = 0.85 * k; o.b = 0.82 * k; o.h = 0; o.ro = 0.12 + vein * 0.2;
  }, 0.5);
}
// painted plaster for the ceiling
export function plaster(W = 512, Hh = 512) {
  return paint(W, Hh, (u, v, o) => {
    const n = fbm(u * 50, v * 50, 50, 3, 61), m = fbm(u * 4, v * 4, 4, 3, 62);
    const k = 0.92 + (n - 0.5) * 0.05 + (m - 0.5) * 0.04;
    o.r = 0.86 * k; o.g = 0.80 * k; o.b = 0.68 * k; o.h = n * 0.3; o.ro = 0.85;
  }, 1.5);
}

// an original oil painting (a coastline at evening) for the frame on the wall
export function painting(W = 512, Hh = 384) {
  const c = canvas(W, Hh), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const chance = Float64Array.from({ length: 2600 * 8 + 40 * 3 }, Math.random); let i = 0;
  owe(strokes(c, W, Hh, () => chance[i++]), c); return onto(c, t);
}
function* strokes(c, W, Hh, rnd) {
  const g = c.getContext('2d', { willReadFrequently: true });
  const sky = g.createLinearGradient(0, 0, 0, Hh * 0.6);
  sky.addColorStop(0, '#3b4a63'); sky.addColorStop(0.6, '#c9875a'); sky.addColorStop(1, '#e8c38a');
  g.fillStyle = sky; g.fillRect(0, 0, W, Hh);
  g.fillStyle = '#f4dca0'; g.beginPath(); g.arc(W * 0.68, Hh * 0.52, 18, 0, 7); g.fill();
  const sea = g.createLinearGradient(0, Hh * 0.56, 0, Hh); sea.addColorStop(0, '#6c7b80'); sea.addColorStop(1, '#25313a');
  g.fillStyle = sea; g.fillRect(0, Hh * 0.56, W, Hh);
  g.fillStyle = '#2c2a26';
  g.beginPath(); g.moveTo(0, Hh * 0.62); g.bezierCurveTo(W * 0.15, Hh * 0.35, W * 0.3, Hh * 0.45, W * 0.42, Hh * 0.62);
  g.lineTo(W * 0.42, Hh); g.lineTo(0, Hh); g.fill();
  for (let i = 0; i < 2600; i++) {                        // brush strokes
    if (i % 60 === 59) yield;
    const x = rnd() * W, y = rnd() * Hh, d = g.getImageData(x | 0, y | 0, 1, 1).data;
    g.strokeStyle = `rgba(${d[0] + (rnd() * 30 - 15)},${d[1] + (rnd() * 30 - 15)},${d[2] + (rnd() * 30 - 15)},0.5)`;
    g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 14 - 7, y + rnd() * 4 - 2); g.stroke();
  }
  g.strokeStyle = 'rgba(255,240,200,0.5)';
  for (let i = 0; i < 40; i++) {
    const y = Hh * 0.6 + rnd() * Hh * 0.35; g.beginPath(); g.moveTo(W * 0.5 + rnd() * W * 0.4, y);
    g.lineTo(W * 0.55 + rnd() * W * 0.4, y); g.stroke();
  }
}

// a printed timetable card / menu card propped on the table
export function card(lines, W = 512, Hh = 720) {
  const c = canvas(W, Hh), g = c.getContext('2d');
  g.fillStyle = '#efe6d2'; g.fillRect(0, 0, W, Hh);
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 4; g.strokeRect(24, 24, W - 48, Hh - 48); g.lineWidth = 1; g.strokeRect(34, 34, W - 68, Hh - 68);
  g.fillStyle = '#3a2a18'; g.textAlign = 'center';
  let y = 110;
  for (const [size, text, style] of lines) { g.font = `${style || ''} ${size}px Georgia, serif`; g.fillText(text, W / 2, y); y += size * 1.7; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// a soft round sprite (steam, glow)
export function softDot(S = 128) {
  const c = canvas(S, S), g = c.getContext('2d'), r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(c);
}
// a small speckle for plastic
export function speckle(S = 256, k = 0.06) {
  return paint(S, S, (u, v, o) => { const n = fbm(u * 80, v * 80, 80, 2, 81); o.r = o.g = o.b = 1 - k + n * k; o.h = n * 0.3; o.ro = 0.5 + n * 0.1; }, 0.6);
}

// dust and old rain marks on the window glass (white on black: it is added as faint scattered light)
export function grime(W = 1024, H = 512) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // a film of dust, heavier toward the bottom and the edges
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * W, y = Math.pow(rnd(), 0.6) * H, r = 6 + rnd() * 40;
    const edge = Math.max(1 - Math.min(x, W - x) / (W * 0.18), 0) + Math.pow(y / H, 2);
    const a = 0.01 + 0.035 * edge * rnd();
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,250,240,${a})`); gr.addColorStop(1, 'rgba(255,250,240,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // dried raindrop rings and the trails they left running back along the glass
  for (let i = 0; i < 900; i++) {
    const x = rnd() * W, y = rnd() * H, r = 1 + rnd() * 3.5;
    g.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.12})`; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    if (rnd() < 0.35) { g.strokeStyle = `rgba(255,255,255,${0.03 + rnd() * 0.05})`; g.lineWidth = 0.6 + rnd(); g.beginPath(); g.moveTo(x, y);
      let px = x, py = y; for (let k = 0; k < 12; k++) { px -= 3 + rnd() * 6; py += (rnd() - 0.3) * 2.2; g.lineTo(px, py); } g.stroke(); }
  }
  // the odd smear where a hand or a cloth has been
  for (let i = 0; i < 6; i++) { const x = rnd() * W, y = H * (0.3 + rnd() * 0.6); g.save(); g.translate(x, y); g.rotate((rnd() - 0.5) * 0.8);
    const gr = g.createLinearGradient(-60, 0, 60, 0); gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(-60, -14, 120, 28); g.restore(); }
  return c;
}
