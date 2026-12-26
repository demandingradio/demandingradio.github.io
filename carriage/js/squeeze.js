// Carriage: squeezes a picture into the form graphics cards can keep it in (4x4 blocks: BC1, BC3, BC5), so it takes
// a quarter to an eighth of the memory. A worker, started by people-look.js, so the train doesn't stutter meanwhile.
// In: { id, url, kind }, kind 'colour' (BC1), 'cutout' (BC3: colour and alpha), 'holes' (BC1: a pixel is there or it isn't) or 'bumps' (BC5: a bump map's x and y).
// Out: { id, mips: [{ data, width, height }] }, down to 1x1, with the first row at the bottom, as three.js has it.
onmessage = async ({ data: { id, url, kind } }) => {
  try {
    const im = await createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: 'flipY' });
    const mips = []; let w = im.width, h = im.height, from = im;
    for (;;) {
      const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, w, h);
      mips.push({ data: squeeze(g.getImageData(0, 0, w, h).data, w, h, kind), width: w, height: h });
      if (w === 1 && h === 1) break; w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); from = c;
    }
    postMessage({ id, mips }, mips.map((m) => m.data.buffer));
  } catch (e) { postMessage({ id, error: String(e) }); }
};

const px = new Float32Array(64);
function squeeze(d, w, h, kind) {
  const bw = Math.max(1, (w + 3) >> 2), bh = Math.max(1, (h + 3) >> 2), size = kind === 'colour' || kind === 'holes' ? 8 : 16,
    out = new Uint8Array(bw * bh * size), dv = new DataView(out.buffer);
  for (let by = 0, o = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++, o += size) {
    for (let y = 0, i = 0; y < 4; y++) for (let x = 0; x < 4; x++, i += 4) {
      const s = (Math.min(h - 1, by * 4 + y) * w + Math.min(w - 1, bx * 4 + x)) * 4; px[i] = d[s]; px[i + 1] = d[s + 1];
      px[i + 2] = d[s + 2]; px[i + 3] = d[s + 3];
    }
    if (kind === 'bumps') { one(0, out, o); one(1, out, o + 8); }
    else if (kind === 'cutout') { one(3, out, o); colour(dv, o + 8); }
    else if (kind === 'holes' && holes()) holed(dv, o);
    else colour(dv, o);
  }
  return out;
}
// one channel: two ends and six steps between them, three bits a pixel
function one(ch, out, o) {
  let lo = 255, hi = 0; for (let i = ch; i < 64; i += 4) { if (px[i] < lo) lo = px[i]; if (px[i] > hi) hi = px[i]; }
  lo = Math.round(lo); hi = Math.round(hi); out[o] = hi; out[o + 1] = lo; if (hi === lo) return;
  let bits = 0, n = 0, at = o + 2;
  for (let i = ch; i < 64; i += 4) {
    const k = Math.round((hi - px[i]) / (hi - lo) * 7), code = k <= 0 ? 0 : k >= 7 ? 1 : k + 1; bits |= code << n; n += 3;
    while (n >= 8) { out[at++] = bits & 255; bits >>= 8; n -= 8; }
  }
}
// colour: a line through the block's colours, two ends on it and two steps between, two bits a pixel
function colour(dv, o) {
  let mr = 0, mg = 0, mb = 0; for (let i = 0; i < 64; i += 4) { mr += px[i]; mg += px[i + 1]; mb += px[i + 2]; } mr /= 16; mg /= 16; mb /= 16;
  let ax = 1, ay = 1, az = 1;
  for (let n = 0; n < 4; n++) {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < 64; i += 4) {
      const r = px[i] - mr, g = px[i + 1] - mg, b = px[i + 2] - mb, t = r * ax + g * ay + b * az; x += r * t; y += g * t; z += b * t;
    }
    const l = Math.hypot(x, y, z);
    if (l < 1e-3) break;
    ax = x / l; ay = y / l; az = z / l;
  }
  const l = Math.hypot(ax, ay, az); ax /= l; ay /= l; az /= l;
  let t0 = 1e9, t1 = -1e9;
  for (let i = 0; i < 64; i += 4) { const t = (px[i] - mr) * ax + (px[i + 1] - mg) * ay + (px[i + 2] - mb) * az; if (t < t0) t0 = t; if (t > t1) t1 = t; }
  const inset = (t1 - t0) / 32; t0 += inset; t1 -= inset;
  const pack = (t) => {
    const q = (v, n) => Math.max(0, Math.min(n, Math.round(v / 255 * n))); return q(mr + ax * t, 31) << 11 | q(mg + ay * t, 63) << 5 | q(mb + az * t, 31);
  };
  let a = pack(t1), b = pack(t0); if (a < b) { const c = a; a = b; b = c; } dv.setUint16(o, a, true); dv.setUint16(o + 2, b, true); if (a === b) return;
  const ar = (a >> 11) * 255 / 31, ag = (a >> 5 & 63) * 255 / 63, ab = (a & 31) * 255 / 31, dr = (b >> 11) * 255 / 31 - ar,
    dg = (b >> 5 & 63) * 255 / 63 - ag, db = (b & 31) * 255 / 31 - ab, dd = dr * dr + dg * dg + db * db;
  let bits = 0;
  for (let i = 0, n = 0; i < 64; i += 4, n += 2) {
    const k = Math.round(((px[i] - ar) * dr + (px[i + 1] - ag) * dg + (px[i + 2] - ab) * db) / dd * 3); bits |= (k <= 0 ? 0 : k >= 3 ? 1 : k + 1) << n;
  }
  dv.setUint32(o + 4, bits >>> 0, true);
}
// a block with holes in it: two ends and one step between, and the fourth number means nothing's there
const holes = () => { for (let i = 3; i < 64; i += 4) if (px[i] < 100) return true; return false; };
function holed(dv, o) {
  let lo = null, hi = null, l0 = 1e9, l1 = -1;
  for (let i = 0; i < 64; i += 4) {
    if (px[i + 3] < 100) continue; const l = px[i] + px[i + 1] * 2 + px[i + 2]; if (l < l0) { l0 = l; lo = i; } if (l > l1) { l1 = l; hi = i; }
  }
  if (lo === null) { dv.setUint32(o, 0xffff0000, true); dv.setUint32(o + 4, 0xffffffff, true); return; }
  const pack = (i) => Math.round(px[i] / 255 * 31) << 11 | Math.round(px[i + 1] / 255 * 63) << 5 | Math.round(px[i + 2] / 255 * 31),
    a = pack(lo), b = pack(hi), [c0, c1, d0, d1] = a <= b ? [a, b, l0, l1] : [b, a, l1, l0];
  dv.setUint16(o, c0, true); dv.setUint16(o + 2, c1, true);
  let bits = 0;
  for (let i = 0, n = 0; i < 64; i += 4, n += 2) {
    const k = d1 === d0 ? 0 : (px[i] + px[i + 1] * 2 + px[i + 2] - d0) / (d1 - d0); bits |= (px[i + 3] < 100 ? 3 : k < 0.25 ? 0 : k > 0.75 ? 1 : 2) << n;
  }
  dv.setUint32(o + 4, bits >>> 0, true);
}
