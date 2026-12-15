// "Pure satellite" look: paints a player city as if it were in the satellite photo itself.
// Every pixel is about 10 m, the imagery's own detail. Layers, bottom to top:
//   1. ground per land use: real suburb imagery stitched from the nearest big real city
//      (js/donor.js, "image quilting"), or a procedural mix of yards and trees when that isn't loaded;
//      bright watered ovals and bush in parks; car parks; factory yards; graded estates with new tracks
//   2. streets as dark, tree-shaded lines (how they read from orbit)
//   3. every building's real footprint from js/streets.js: roofs in the region's own colours,
//      towers casting shadows away from the sun
//   4. a rural fringe of scattered houses, so the city fades out instead of stopping dead
//   5. the city's highways and rail, then hill shading from the terrain and a touch of softness
import { N, Z, F, CELL } from './city.js';
import { hash2, fnoise } from './util.js';

const MAX_PX = 2400;            // longest canvas side
const PAD = 6;                  // cells of margin for the fringe

// fallback colours (Sentinel-2 over Australian suburbs) when no real city is in reach
const ROOFS = [[176, 172, 164], [150, 148, 144], [146, 118, 102], [196, 192, 184], [112, 110, 106], [160, 130, 112]];
const COM_ROOFS = [[172, 170, 164], [150, 150, 148], [136, 138, 140], [184, 182, 176], [120, 118, 114]];
const IND_ROOFS = [[222, 224, 222], [204, 208, 210], [186, 190, 192], [150, 172, 176], [168, 170, 166], [214, 212, 204], [140, 112, 92]];

// cls: 0 none, 1 res, 2 com, 3 ind, 4 park, 5 estate (zoned, not built yet)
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

// distance in cells (capped) from built-up land, for the rural fringe
function fringeDist(cls, w, h, max) {
  const dist = new Uint8Array(w * h).fill(255), q = [];
  for (let o = 0; o < w * h; o++) if (cls[o] >= 1 && cls[o] <= 3) { dist[o] = 0; q.push(o); }
  for (let qi = 0; qi < q.length; qi++) {
    const o = q[qi], dv = dist[o] + 1;
    if (dv > max) continue;
    const i = o % w, j = (o / w) | 0;
    for (const n of [i > 0 ? o - 1 : -1, i < w - 1 ? o + 1 : -1, j > 0 ? o - w : -1, j < h - 1 ? o + w : -1]) if (n >= 0 && dist[n] > dv) { dist[n] = dv; q.push(n); }
  }
  return dist;
}

// stitch small patches of real suburb imagery into a W×H texture (Efros & Freeman's image quilting,
// simplified: random patches, random turns and flips, feathered overlaps)
function quilt(donor, W, H, mpp, seed, want) {
  const f = donor.mpp / mpp, S = donor.S, B = Math.max(8, Math.round(S * f)), O = Math.max(3, Math.round(B / 4)), step = B - O;
  const out = new Uint8ClampedArray(W * H * 4);
  const [mr, mg, mb] = donor.mean;
  for (let o = 0; o < out.length; o += 4) { out[o] = mr; out[o + 1] = mg; out[o + 2] = mb; out[o + 3] = 255; }
  if (!donor.data) { const c = donor.canvas.getContext('2d', { willReadFrequently: true }); donor.data = c.getImageData(0, 0, donor.canvas.width, donor.canvas.height).data; }
  const src = donor.data, SW = donor.canvas.width, n = donor.patches.length;
  // feather weights and a lookup from patch pixel to donor pixel (nearest), per turn/flip
  const fw = new Float32Array(B * B);
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) fw[y * B + x] = Math.min(1, (Math.min(x, B - 1 - x, y, B - 1 - y) + 1) / O);
  const maps = [];
  for (let turn = 0; turn < 8; turn++) {
    const mp = new Int32Array(B * B);
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
      let u = (x + 0.5) / B - 0.5, v = (y + 0.5) / B - 0.5;
      if (turn & 4) u = -u;
      for (let r = 0; r < (turn & 3); r++) { const t = u; u = -v; v = t; }
      mp[y * B + x] = Math.min(S - 1, Math.floor((v + 0.5) * S)) * SW + Math.min(S - 1, Math.floor((u + 0.5) * S));
    }
    maps.push(mp);
  }
  for (let Y = -O; Y < H; Y += step) for (let X = -O; X < W; X += step) {
    if (!want(X + B / 2, Y + B / 2)) continue;
    const p = donor.patches[Math.floor(hash2(X + 7919, Y + 104729, seed) * n)], mp = maps[Math.floor(hash2(X, Y, seed + 1) * 8)];
    const base = p[1] * SW + p[0];
    for (let y = 0; y < B; y++) {
      const oy = Y + y; if (oy < 0 || oy >= H) continue;
      for (let x = 0; x < B; x++) {
        const ox = X + x; if (ox < 0 || ox >= W) continue;
        const a = fw[y * B + x], si = (base + mp[y * B + x]) * 4, o = (oy * W + ox) * 4;
        out[o] += (src[si] - out[o]) * a; out[o + 1] += (src[si + 1] - out[o + 1]) * a; out[o + 2] += (src[si + 2] - out[o + 2]) * a;
      }
    }
  }
  return out;
}

// per-cell sunlight on the terrain: slopes facing the sun brighter, the far side darker
function hillShade(g, sp, w, h, sun) {
  const sh = new Float32Array(w * h).fill(1);
  const e = (i, j) => { i = Math.max(0, Math.min(N - 1, i)); j = Math.max(0, Math.min(N - 1, j)); return g.elev[j * N + i]; };
  const sx = sun.e, sy = sun.n, sz = sun.u;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const I = sp[0] + i, J = sp[1] + j;
    const dzx = (e(I + 1, J) - e(I - 1, J)) / (2 * CELL), dzy = (e(I, J - 1) - e(I, J + 1)) / (2 * CELL);   // +y = north
    const nl = Math.hypot(dzx, dzy, 1), lit = (-dzx * sx - dzy * sy + sz) / nl;
    sh[j * w + i] = Math.max(0.62, Math.min(1.3, 1 + 1.6 * (lit - sz)));
  }
  return sh;
}

// returns { canvas, quad, key } or null when nothing is built
export function paintPhoto(g, net, roads, opts = {}) {
  const sp0 = g.span(PAD);
  if (!sp0) return null;
  const sp = sp0, ry = opts.ry || 0;
  const { cls, lvl, w, h } = classes(g, sp, ry);
  const P = Math.max(4, Math.min(opts.maxP || 24, Math.floor(MAX_PX / Math.max(w, h))));
  const W = w * P, H = h * P, mpp = CELL / P;     // metres per pixel
  const canvas = opts.canvas && opts.canvas.width === W && opts.canvas.height === H ? opts.canvas : document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, W, H);
  const im = ctx.createImageData(W, H), d = im.data;
  const occ = new Float32Array(w * h);
  for (let o = 0; o < w * h; o++) occ[o] = cls[o] ? 1 : 0;
  const at = (i, j) => (i < 0 || j < 0 || i >= w || j >= h) ? 0 : occ[j * w + i];
  const seed = g.seedNoise, fine = g.wfine, FW = N * 4, donor = opts.donor;
  // dry towns have brown yards and fewer trees (0 = lush, 1 = desert)
  const dry = Math.max(0, Math.min(1, (700 - (opts.rain ?? 700)) / 450));
  const lawn = (v, out) => { out[0] = 92 + v + 62 * dry; out[1] = 98 + v + 34 * dry; out[2] = 68 + v * 0.6 + 32 * dry; };
  const LW = [0, 0, 0], yardA = Math.round(225 - 165 * dry);
  // the sun as the imagery saw it: mid-morning, from the equator's side
  const south = g.lat < 0, az = (south ? 25 : 155) * Math.PI / 180, el = (Math.abs(g.lat) < 15 ? 62 : 48) * Math.PI / 180;
  const sun = { e: Math.sin(az) * Math.cos(el), n: Math.cos(az) * Math.cos(el), u: Math.sin(el) };

  const toPx = (x, y) => [((x / CELL) + N / 2 - sp[0]) * P, ((N / 2) - y / CELL - sp[1]) * P];
  const llPx = (lon, lat) => toPx((lon - g.lon) * g.kx, (lat - g.lat) * g.ky);
  const path = (c2, lines, filter) => {
    c2.beginPath();
    for (const ln of lines) {
      if (filter && !filter(ln)) continue;
      const p = ln.pts;
      for (let i = 0; i + 1 < p.length; i += 2) { const [X, Y] = toPx(p[i], p[i + 1]); if (i) c2.lineTo(X, Y); else c2.moveTo(X, Y); }
    }
  };
  // distance bands from every street: R = within 45 m (yards), G = 24 m (house fronts), B = the road itself
  const lines = net ? net.lines : [];
  const mk = document.createElement('canvas'); mk.width = W; mk.height = H;
  const mx = mk.getContext('2d', { willReadFrequently: true });
  mx.lineCap = mx.lineJoin = 'round'; mx.globalCompositeOperation = 'lighter';
  const band = (style, widthM, filter) => { mx.strokeStyle = style; mx.lineWidth = Math.max(1, widthM / mpp); path(mx, lines, filter); mx.stroke(); };
  band('#ff0000', 90); band('#00ff00', 48);
  const md = lines.length ? mx.getImageData(0, 0, W, H).data : null;

  // real suburb texture, only where there's housing
  const T = opts.timing, tick = k => { if (T) { const t = performance.now(); T[k] = Math.round(t - (T._t || t)); T._t = t; } };
  tick('start');
  const qd = donor ? quilt(donor, W, H, mpp, seed, (x, y) => { const i = (x / P) | 0, j = (y / P) | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const I = i + di, J = j + dj; if (I >= 0 && J >= 0 && I < w && J < h && cls[J * w + I] >= 1 && cls[J * w + I] <= 3) return true; } return false; }) : null;

  tick('quilt');
  // wobble the land-use map, so edges, parks and estates don't come out as 250 m squares
  // (smooth, so it's worked out every 4 px and blended)
  const WS = 4, ww = Math.ceil(W / WS) + 2, wh = Math.ceil(H / WS) + 2, WXa = new Float32Array(ww * wh), WYa = new Float32Array(ww * wh);
  for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) {
    const gx = sp[0] * P + i * WS, gy = sp[1] * P + j * WS;
    WXa[j * ww + i] = (fnoise(gx / (P * 1.1), gy / (P * 1.1), seed + 11) - 0.5) * 2.2;
    WYa[j * ww + i] = (fnoise(gx / (P * 1.1), gy / (P * 1.1), seed + 12) - 0.5) * 2.2;
  }
  const lerp2 = (A, px, py) => { const x = px / WS, y = py / WS, i = x | 0, j = y | 0, fx = x - i, fy = y - j, o = j * ww + i; return A[o] + (A[o + 1] - A[o]) * fx + (A[o + ww] - A[o]) * fy + (A[o] - A[o + 1] - A[o + ww] + A[o + ww + 1]) * fx * fy; };
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const gx = sp[0] * P + px, gy = sp[1] * P + py;      // stable across redraws
      const wx = lerp2(WXa, px, py), wy = lerp2(WYa, px, py);
      const cx = px / P - 0.5 + wx, i0 = Math.floor(cx), fx = cx - i0;
      const cy = py / P - 0.5 + wy, j0 = Math.floor(cy), fy = cy - j0;
      // smooth occupancy, then a noisy threshold: ragged suburb edges
      const a00 = at(i0, j0), a10 = at(i0 + 1, j0), a01 = at(i0, j0 + 1), a11 = at(i0 + 1, j0 + 1);
      const s = a00 + (a10 - a00) * fx + (a01 - a00) * fy + (a00 - a10 - a01 + a11) * fx * fy;
      if (s <= 0.02) continue;
      if (s < 0.98 && s < 0.5 + (fnoise(gx / (P * 0.55), gy / (P * 0.55), seed + 9) - 0.5) * 0.7) continue;
      if (fine && fine[Math.floor(gy * 4 / P) * FW + Math.floor(gx * 4 / P)]) continue;
      const ci = Math.min(w - 1, Math.max(0, Math.floor(cx + 0.5))), cj = Math.min(h - 1, Math.max(0, Math.floor(cy + 0.5)));
      let c = cls[cj * w + ci], l = lvl[cj * w + ci];
      if (!c) { const c0 = cls[((py / P) | 0) * w + ((px / P) | 0)]; if (!c0) continue; c = c0; l = lvl[((py / P) | 0) * w + ((px / P) | 0)]; }
      const o = (py * W + px) * 4;
      const near = md ? md[o] : 0, front = md ? md[o + 1] : 0;
      const r1 = hash2(gx, gy, seed), r2 = hash2(gx, gy, seed + 1);
      let r, gg, b, al = 245;
      if (c === 5) {
        // a new estate: graded earth, fresh tracks on its own angle, slabs on some lots
        const th = hash2(Math.floor(gx / (P * 6)), Math.floor(gy / (P * 6)), seed + 21) * Math.PI / 2, cs = Math.cos(th), sn = Math.sin(th);
        const u = (gx * cs + gy * sn) * mpp, v = (-gx * sn + gy * cs) * mpp, um = ((u % 110) + 110) % 110, vm = ((v % 260) + 260) % 260;
        const v2 = r2 * 18;
        if (um < 12 || vm < 12) { r = 200 + v2; gg = 192 + v2; b = 176 + v2; al = 225; }
        else if (um > 18 && um < 40 && hash2(Math.floor(u / 110), Math.floor(v / 16), seed + 22) < 0.3) { r = 190 + v2; gg = 186 + v2; b = 178 + v2; al = 230; }
        else { r = 176 + v2; gg = 156 + v2; b = 124 + v2 * 0.8; al = 175; }
      } else if (c === 4) {
        // parks: watered ovals and lawns, or bush with dry grass
        const watered = fnoise(gx / (P * 1.4), gy / (P * 1.4), seed + 31) > 0.5 + 0.25 * dry;
        const tree = fnoise(gx / (P * 0.3), gy / (P * 0.3), seed + 7) > (watered ? 0.66 : 0.5) || r1 < 0.06;
        if (tree) { const v = r2 * 16; r = 40 + v; gg = 56 + v; b = 34 + v * 0.5; }
        else if (watered) { const v = r2 * 14; r = 64 + v; gg = 116 + v; b = 44 + v * 0.5; }
        else { const v = r2 * 16; r = 112 + v + 30 * dry; gg = 112 + v + 10 * dry; b = 76 + v * 0.5 + 12 * dry; }
      } else if (c === 1) {
        if (qd) { r = qd[o]; gg = qd[o + 1]; b = qd[o + 2]; }
        else {
          const leafy = Math.max(0.06, (0.32 + 0.5 * fnoise(gx / (P * 6), gy / (P * 6), seed + 3) - 0.05 * l) * (1 - 0.6 * dry));
          if (front > 110) {
            if (r1 < leafy * 0.7) { const v = r2 * 16; r = 44 + v; gg = 58 + v; b = 38 + v * 0.5; }        // street trees
            else { const v = r2 * 16; r = 92 + v; gg = 96 + v; b = 78 + v; al = Math.max(yardA, 100); }  // driveways, front gardens
          } else if (near > 110) {
            if (r1 < leafy) { const v = r2 * 16; r = 44 + v; gg = 58 + v; b = 38 + v * 0.5; }
            else if (r1 > 0.992) { r = 120; gg = 190; b = 200; }                                          // a backyard pool
            else { lawn(r2 * 18, LW); r = LW[0]; gg = LW[1]; b = LW[2]; al = yardA; }
          } else if (r1 < leafy * 1.6) { const v = r2 * 14; r = 40 + v; gg = 54 + v; b = 36 + v * 0.5; }
          else { lawn(r2 * 18 + 6, LW); r = LW[0]; gg = LW[1]; b = LW[2]; al = yardA; }
        }
      } else if (c === 2) {
        const v = r2 * 10;
        if (r1 < 0.04) { r = 48; gg = 64; b = 40; }
        else { const dk = (l >= 4 ? 0.82 : 1) * (0.86 + 0.28 * fnoise(gx / (P * 0.25), gy / (P * 0.25), seed + 44)); r = (100 + v) * dk; gg = (99 + v) * dk; b = (95 + v) * dk; }   // car parks; towers' canyons are darker
      } else {
        const v = r2 * 12, dirt = fnoise(gx / (P * 0.7), gy / (P * 0.7), seed + 41) > 0.62;
        if (dirt) { r = 138 + v; gg = 122 + v; b = 98 + v; } else { r = 88 + v; gg = 88 + v; b = 86 + v; }   // asphalt yards, gravel lots
      }
      if (qd && (c === 2 || c === 3)) {   // business districts keep some of the real city's texture (trees, mixed roofs)
        const k = c === 2 ? (l >= 4 ? 0.3 : 0.5) : 0.12;
        r += (qd[o] - r) * k; gg += (qd[o + 1] - gg) * k; b += (qd[o + 2] - b) * k;
      }
      d[o] = r; d[o + 1] = gg; d[o + 2] = b;
      d[o + 3] = s < 0.98 ? Math.min(al, 215) : al;
    }
  }
  ctx.putImageData(im, 0, 0);
  tick('ground');
  ctx.lineCap = ctx.lineJoin = 'round';

  // streets: dark, tree-shaded lines (in the time-lapse only over land already built)
  ctx.globalCompositeOperation = ry ? 'source-atop' : 'source-over';
  const stroke = (ll, style, widthM, filter) => { ctx.strokeStyle = style; ctx.lineWidth = Math.max(0.8, widthM / mpp); path(ctx, ll, filter); ctx.stroke(); };
  stroke(lines, qd ? 'rgba(54,57,50,0.5)' : 'rgba(52,55,48,0.62)', 10, l => l.k !== 'art');
  stroke(lines, 'rgba(82,82,78,0.82)', 18, l => l.k === 'art');
  ctx.globalCompositeOperation = 'source-over';

  // buildings: shadows first, then roofs in the region's colours
  const bl = opts.buildings || [];
  if (bl.length) {
    const pal = donor?.roofs?.length ? donor.roofs.filter((_, i) => i % Math.ceil(donor.roofs.length / 16) === 0) : ROOFS;
    const groups = new Map();
    const shadow = new Path2D();
    const sl = 0.85 / Math.tan(el) / mpp, sdx = -sun.e / Math.hypot(sun.e, sun.n), sdy = sun.n / Math.hypot(sun.e, sun.n);   // shadow points away from the sun; +y px = south
    for (const f of bl) {
      const ring = f.geometry.coordinates[0], c0 = ring[0];
      const k = g.cellAt(c0[0], c0[1]);
      if (k < 0) continue;
      if (ry && (!g.built[k] || g.built[k] > ry)) continue;
      const z = g.zone[k], hgt = f.properties.h;
      if (z === Z.RES && qd && hgt < 9) continue;          // the real texture already has its houses
      const pts = ring.map(([lo, la]) => llPx(lo, la));
      const hk = hash2(Math.round(pts[0][0] * 7), Math.round(pts[0][1] * 7), seed + 51);
      const col = z === Z.IND ? IND_ROOFS[(hk * IND_ROOFS.length) | 0] : z === Z.COM ? COM_ROOFS[(hk * COM_ROOFS.length) | 0] : pal[(hk * pal.length) | 0];
      const a = z === Z.COM ? 0.85 : 0.95;
      const key = col.join(',') + ',' + a;
      let p2 = groups.get(key); if (!p2) groups.set(key, p2 = new Path2D());
      p2.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p2.lineTo(pts[i][0], pts[i][1]); p2.closePath();
      if (hgt >= 9) {
        const L = hgt * sl;
        for (const fr of [0.34, 0.67, 1]) { shadow.moveTo(pts[0][0] + sdx * L * fr, pts[0][1] + sdy * L * fr); for (let i = 1; i < pts.length; i++) shadow.lineTo(pts[i][0] + sdx * L * fr, pts[i][1] + sdy * L * fr); shadow.closePath(); }
      }
    }
    ctx.fillStyle = 'rgba(18,22,26,0.55)'; ctx.fill(shadow, 'nonzero');
    for (const [key, p2] of groups) { const v = key.split(','); ctx.fillStyle = `rgba(${v[0]},${v[1]},${v[2]},${v[3]})`; ctx.fill(p2); }
  }

  tick('buildings');
  // the rural fringe: scattered houses on big blocks, thinning out with distance
  if (!ry) {
    const dist = fringeDist(cls, w, h, 4);
    const roofPal = donor?.roofs?.length ? donor.roofs : ROOFS;
    const hs = Math.max(1.5, 16 / mpp);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = j * w + i, dv = dist[o];
      if (!dv || dv > 4 || cls[o]) continue;
      const k = (sp[1] + j) * N + sp[0] + i;
      if (g.zone[k] || (g.flags[k] & (F.EXIST | F.WATER | F.STEEP))) continue;
      const n = Math.floor(hash2(k, seed, 61) * 3.2 * Math.exp(-(dv - 1) / 1.2));
      for (let m = 0; m < n; m++) {
        const X = (i + hash2(k, m, seed + 62)) * P, Y = (j + hash2(k, m, seed + 63)) * P;
        if (fine && fine[Math.floor((sp[1] * P + Y) * 4 / P) * FW + Math.floor((sp[0] * P + X) * 4 / P)]) continue;
        ctx.fillStyle = 'rgba(46,60,40,0.8)';                                  // a few trees round the house
        for (let t = 0; t < 4; t++) ctx.fillRect(X + (hash2(k, m * 9 + t, 64) - 0.5) * hs * 3, Y + (hash2(k, m * 9 + t, 65) - 0.5) * hs * 3, hs * 0.8, hs * 0.8);
        const rc = roofPal[Math.floor(hash2(k, m, seed + 66) * roofPal.length)];
        ctx.fillStyle = `rgb(${rc.join(',')})`; ctx.fillRect(X, Y, hs, hs * 0.7);
        ctx.strokeStyle = 'rgba(170,160,140,0.6)'; ctx.lineWidth = Math.max(0.6, 4 / mpp);   // driveway
        ctx.beginPath(); ctx.moveTo(X + hs / 2, Y + hs * 0.7); ctx.lineTo(X + hs / 2 + (hash2(k, m, 67) - 0.5) * P * 0.6, Y + P * 0.35); ctx.stroke();
      }
    }
  }

  // the city's own avenues, highways and rail, out across the farmland too
  const ll = roads.map(r => ({ type: r.type, pts: r.pts.flatMap(([lo, la]) => [(lo - g.lon) * g.kx, (la - g.lat) * g.ky]) }));
  stroke(ll, 'rgba(104,103,99,0.9)', 26, r => r.type === 'motorway' || r.type === 'highway');
  stroke(ll, 'rgba(92,92,88,0.85)', 18, r => r.type === 'avenue');
  stroke(ll, 'rgba(90,82,74,0.7)', 7, r => r.type === 'railway' || r.type === 'hsr' || r.type === 'metro');

  tick('fringe');
  // terrain light, then a touch of softness so it sits in the photo
  if (g.elev && g.ready) {
    const sh = hillShade(g, sp, w, h, sun), out = ctx.getImageData(0, 0, W, H), od = out.data;
    for (let py = 0; py < H; py++) {
      const cy = py / P - 0.5, j0 = Math.max(0, Math.min(h - 2, Math.floor(cy))), fy = Math.max(0, Math.min(1, cy - j0));
      for (let px = 0; px < W; px++) {
        const o = (py * W + px) * 4;
        if (!od[o + 3]) continue;
        const cx = px / P - 0.5, i0 = Math.max(0, Math.min(w - 2, Math.floor(cx))), fx = Math.max(0, Math.min(1, cx - i0));
        const s00 = sh[j0 * w + i0], s10 = sh[j0 * w + i0 + 1], s01 = sh[(j0 + 1) * w + i0], s11 = sh[(j0 + 1) * w + i0 + 1];
        const s = s00 + (s10 - s00) * fx + (s01 - s00) * fy + (s00 - s10 - s01 + s11) * fx * fy;
        if (s === 1) continue;
        od[o] *= s; od[o + 1] *= s; od[o + 2] *= s;
      }
    }
    ctx.putImageData(out, 0, 0);
  }
  const soft = document.createElement('canvas'); soft.width = W; soft.height = H;
  const sx = soft.getContext('2d'); sx.filter = `blur(${(0.45 + 0.35 * Math.min(1, P / 24)).toFixed(2)}px)`; sx.drawImage(canvas, 0, 0);
  ctx.clearRect(0, 0, W, H); ctx.drawImage(soft, 0, 0);

  tick('shade');
  const nw = g.corner(sp[0], sp[1]), se = g.corner(sp[2] + 1, sp[3] + 1);
  return { canvas, quad: [[nw[0], nw[1]], [se[0], nw[1]], [se[0], se[1]], [nw[0], se[1]]], key: sp.join(',') + '|' + P };
}

// a smoothed smaller copy for zoomed-out views (no sparkle): halve with good filtering, step by step
export function downsample(src, factor) {
  let cur = src;
  for (let f = 1; f < factor; f *= 2) {
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(cur.width / 2)); c.height = Math.max(1, Math.round(cur.height / 2));
    const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, c.width, c.height);
    cur = c;
  }
  return cur;
}
