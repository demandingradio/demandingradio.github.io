// "Pure satellite" look: paints a player city as if it were in the satellite photo itself.
// Instead of map lines over a soft blob, every pixel (about 10 m, the imagery's own detail)
// is a roof, a tree, a yard, a car park or a factory roof, with streets showing only as faint
// lighter lines through the speckle and a ragged edge that fades into the farmland.
import { N, Z, F, CELL } from './city.js';
import { hash2, fnoise } from './util.js';

const MAX_PX = 2400;            // longest canvas side

// [r, g, b, weight], sampled from Sentinel-2 views of Australian suburbs
const ROOFS = [[176, 172, 164, 26], [150, 148, 144, 24], [146, 118, 102, 22], [196, 192, 184, 12], [112, 110, 106, 16]];
const COM = [[190, 190, 186, 34], [160, 160, 158, 22], [104, 104, 102, 30], [150, 142, 128, 14]];
const IND = [[206, 208, 205, 30], [174, 180, 184, 22], [140, 136, 128, 28], [150, 132, 104, 12], [98, 96, 92, 8]];
const pickW = (pal, r) => { let t = 0; for (const p of pal) t += p[3]; let x = r * t; for (const p of pal) { x -= p[3]; if (x < 0) return p; } return pal[0]; };
// precomputed lookups keep the per-pixel loop cheap
const lut = pal => { const a = []; for (let i = 0; i < 64; i++) a.push(pickW(pal, (i + 0.5) / 64)); return a; };
const L_ROOF = lut(ROOFS), L_COM = lut(COM), L_IND = lut(IND);

// cls: 0 none, 1 res, 2 com, 3 ind, 4 park, 5 cleared (zoned, not built yet)
function classes(g, sp, ry) {
  const w = sp[2] - sp[0] + 1, h = sp[3] - sp[1] + 1;
  const cls = new Uint8Array(w * h), lvl = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = (sp[1] + j) * N + sp[0] + i;
    let z = g.zone[k], l = g.level[k];
    if (!z || (g.flags[k] & F.EXIST)) continue;   // real towns are already in the photo
    if (ry && z !== Z.PARK && (!g.built[k] || g.built[k] > ry)) continue;
    if (ry && z === Z.PARK && g.born[k] > ry + 1900) continue;
    const o = j * w + i;
    cls[o] = z === Z.PARK ? 4 : !l ? (ry ? 0 : 5) : z === Z.RES ? 1 : z === Z.COM ? 2 : 3;
    lvl[o] = l;
  }
  return { cls, lvl, w, h };
}

// returns { canvas, quad } or null when nothing is built
export function paintPhoto(g, net, roads, opts = {}) {
  const sp = g.span(2);
  if (!sp) return null;
  const { cls, lvl, w, h } = classes(g, sp, opts.ry || 0);
  const P = Math.max(4, Math.min(opts.maxP || 24, Math.floor(MAX_PX / Math.max(w, h))));
  const W = w * P, H = h * P, mpp = CELL / P;     // metres per pixel
  const canvas = opts.canvas && opts.canvas.width === W && opts.canvas.height === H ? opts.canvas : document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const im = ctx.createImageData(W, H), d = im.data;
  const occ = new Float32Array(w * h);
  for (let o = 0; o < w * h; o++) occ[o] = cls[o] ? 1 : 0;
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h) ? 0 : occ[j * w + i];
  const seed = g.seedNoise, fine = g.wfine, FW = N * 4;
  // dry towns have brown yards and fewer trees (0 = lush, 1 = desert)
  const dry = Math.max(0, Math.min(1, ((opts.rain ?? 700) < 0 ? 0 : (700 - (opts.rain ?? 700)) / 450)));
  const lawn = (v, out) => { out[0] = 92 + v + 62 * dry; out[1] = 98 + v + 34 * dry; out[2] = 68 + v * 0.6 + 32 * dry; };
  const LW = [0, 0, 0], yardA = Math.round(225 - 165 * dry);

  // distance bands from every street, drawn once: R = within 45 m (yards), G = 24 m (house fronts), B = the road itself
  const toPx = (x, y) => [((x / CELL) + N / 2 - sp[0]) * P, ((N / 2) - y / CELL - sp[1]) * P];
  const path = (c2, lines, filter) => {
    c2.beginPath();
    for (const ln of lines) {
      if (filter && !filter(ln)) continue;
      const p = ln.pts;
      for (let i = 0; i + 1 < p.length; i += 2) { const [X, Y] = toPx(p[i], p[i + 1]); if (i) c2.lineTo(X, Y); else c2.moveTo(X, Y); }
    }
  };
  const mk = document.createElement('canvas'); mk.width = W; mk.height = H;
  const mx = mk.getContext('2d', { willReadFrequently: true });
  mx.lineCap = mx.lineJoin = 'round'; mx.globalCompositeOperation = 'lighter';
  const lines = net ? net.lines : [];
  const band = (style, widthM, filter) => { mx.strokeStyle = style; mx.lineWidth = Math.max(1, widthM / mpp); path(mx, lines, filter); mx.stroke(); };
  band('#ff0000', 90); band('#00ff00', 48);
  band('#0000ff', 11, l => l.k !== 'art'); band('#0000ff', 19, l => l.k === 'art');
  const md = lines.length ? mx.getImageData(0, 0, W, H).data : null;

  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const gx = sp[0] * P + px, gy = sp[1] * P + py;      // stable across redraws
      // wobble the land-use map, so edges, parks and estates don't come out as 250 m squares
      const wx = (fnoise(gx / (P * 1.1), gy / (P * 1.1), seed + 11) - 0.5) * 2.2, wy = (fnoise(gx / (P * 1.1), gy / (P * 1.1), seed + 12) - 0.5) * 2.2;
      const cx = px / P - 0.5 + wx, i0 = Math.floor(cx), fx = cx - i0;
      // smooth occupancy, then a noisy threshold: ragged suburb edges, not 250 m squares
      const cy = py / P - 0.5 + wy, j0 = Math.floor(cy), fy = cy - j0;
      const a00 = at(i0, j0), a10 = at(i0 + 1, j0), a01 = at(i0, j0 + 1), a11 = at(i0 + 1, j0 + 1);
      const s = a00 + (a10 - a00) * fx + (a01 - a00) * fy + (a00 - a10 - a01 + a11) * fx * fy;
      if (s <= 0.02) continue;
      if (s < 0.98 && s < 0.5 + (fnoise(gx / (P * 0.55), gy / (P * 0.55), seed + 9) - 0.5) * 0.7) continue;
      if (fine && fine[Math.floor(gy * 4 / P) * FW + Math.floor(gx * 4 / P)]) continue;
      const ci = Math.min(w - 1, Math.max(0, Math.floor(cx + 0.5))), cj = Math.min(h - 1, Math.max(0, Math.floor(cy + 0.5)));
      let c = cls[cj * w + ci], l = lvl[cj * w + ci];
      if (!c) { const c0 = cls[((py / P) | 0) * w + ((px / P) | 0)]; if (!c0) continue; c = c0; l = lvl[((py / P) | 0) * w + ((px / P) | 0)]; }
      const o = (py * W + px) * 4;
      const near = md ? md[o] : 0, front = md ? md[o + 1] : 0, road = md ? md[o + 2] : 0;
      const r1 = hash2(gx, gy, seed), r2 = hash2(gx, gy, seed + 1);
      let r, gg, b, al = 245;
      if (c === 5) {
        const v = r2 * 22; r = 162 + v; gg = 142 + v; b = 108 + v * 0.8; al = 150;   // cleared earth, the paddock still showing through
      } else if (c === 4) {
        const tree = fnoise(gx / (P * 0.35), gy / (P * 0.35), seed + 7) > 0.55 + 0.15 * dry || r1 < 0.1 - 0.06 * dry;
        if (tree) { const v = r2 * 16; r = 42 + v; gg = 58 + v; b = 36 + v * 0.5; }
        else { const v = r2 * 14; r = 84 + v + 40 * dry; gg = 102 + v + 16 * dry; b = 58 + v * 0.5 + 20 * dry; }  // ovals stay greener (watered)
      } else if (road > 110 && c !== 3) {
        const v = r2 * 10; r = 88 + v; gg = 88 + v; b = 86 + v;                       // asphalt
      } else if (c === 1) {
        const leafy = Math.max(0.06, (0.3 + 0.5 * fnoise(gx / (P * 6), gy / (P * 6), seed + 3) - 0.05 * l) * (1 - 0.6 * dry));
        const hb = hash2(gx >> 1, gy >> 1, seed + 2);                                  // a house is ~2 px (20 m)
        if (front > 110 || (l >= 3 && near > 110)) {
          if (hb < (l >= 3 ? 0.8 : 0.58 - 0.12 * dry)) { const p = L_ROOF[(hash2(gx >> 1, gy >> 1, seed + 5) * 64) | 0], m = 0.8 + 0.18 * r2; r = p[0] * m; gg = p[1] * m; b = p[2] * m; }
          else if (r1 < leafy * 0.7) { const v = r2 * 16; r = 44 + v; gg = 58 + v; b = 38 + v * 0.5; } // street trees
          else { const v = r2 * 16; r = 90 + v; gg = 96 + v; b = 74 + v; al = Math.max(yardA, 100); } // driveways, front gardens
        } else if (near > 110) {
          if (r1 < leafy) { const v = r2 * 16; r = 44 + v; gg = 58 + v; b = 38 + v * 0.5; }
          else if (r1 > 0.992) { r = 120; gg = 190; b = 200; }                          // a backyard pool
          else if (hb < 0.18) { const p = L_ROOF[(hash2(gx >> 1, gy >> 1, seed + 6) * 64) | 0]; r = p[0] * 0.9; gg = p[1] * 0.9; b = p[2] * 0.9; } // sheds, granny flats
          else { lawn(r2 * 18, LW); r = LW[0]; gg = LW[1]; b = LW[2]; al = yardA; }      // lawns: the real ground shows through
        } else {
          if (r1 < leafy * 1.6) { const v = r2 * 14; r = 40 + v; gg = 54 + v; b = 36 + v * 0.5; }
          else { lawn(r2 * 18 + 6, LW); r = LW[0]; gg = LW[1]; b = LW[2]; al = yardA; }
        }
      } else if (c === 2) {
        const blk = hash2((gx / 4) | 0, (gy / 4) | 0, seed + 5);
        if (near > 110 || l >= 3) { const p = L_COM[(blk * 64) | 0], m = 0.92 + 0.14 * r2; r = p[0] * m; gg = p[1] * m; b = p[2] * m; }
        else { const v = r2 * 10; r = 104 + v; gg = 104 + v; b = 100 + v; }            // car parks
        if (l >= 4 && hash2(gx >> 1, gy >> 1, seed + 8) < 0.2) { r *= 0.45; gg *= 0.45; b *= 0.5; }  // tower shadows
        else if (r1 < 0.03) { r = 50; gg = 66; b = 42; }
      } else {
        const p = L_IND[(hash2((gx / 6) | 0, (gy / 6) | 0, seed + 6) * 64) | 0], m = 0.94 + 0.12 * r2;
        r = p[0] * m; gg = p[1] * m; b = p[2] * m;
        if (road > 110) { r = gg = b = 112 + r2 * 8; }
      }
      const k2 = c === 1 ? 0.88 : c === 2 || c === 3 ? 0.9 : 1;     // sits in tone with real towns nearby
      d[o] = r * k2; d[o + 1] = gg * k2; d[o + 2] = b * k2;
      d[o + 3] = s < 0.98 ? Math.min(al, 215) : al;
    }
  }
  ctx.putImageData(im, 0, 0);

  // the city's own avenues, highways and rail, out across the farmland too
  const stroke = (ll, style, widthM, filter) => { ctx.strokeStyle = style; ctx.lineWidth = Math.max(0.8, widthM / mpp); path(ctx, ll, filter); ctx.stroke(); };
  ctx.lineCap = ctx.lineJoin = 'round';
  const ll = roads.map(r => ({ type: r.type, pts: r.pts.flatMap(([lo, la]) => [(lo - g.lon) * g.kx, (la - g.lat) * g.ky]) }));
  stroke(ll, 'rgba(118,116,112,0.9)', 26, r => r.type === 'motorway' || r.type === 'highway');
  stroke(ll, 'rgba(110,108,104,0.85)', 18, r => r.type === 'avenue');
  stroke(ll, 'rgba(96,88,80,0.7)', 7, r => r.type === 'railway' || r.type === 'hsr' || r.type === 'metro');

  // imagery is never pin-sharp: a touch of softness so it sits in the photo
  const soft = document.createElement('canvas'); soft.width = W; soft.height = H;
  const sx = soft.getContext('2d'); sx.filter = 'blur(0.45px)'; sx.drawImage(canvas, 0, 0);
  ctx.clearRect(0, 0, W, H); ctx.drawImage(soft, 0, 0);

  const nw = g.corner(sp[0], sp[1]), se = g.corner(sp[2] + 1, sp[3] + 1);
  return { canvas, quad: [[nw[0], nw[1]], [se[0], nw[1]], [se[0], se[1]], [nw[0], se[1]]], key: sp.join(',') + '|' + P };
}
