// Carriage: the worker behind shrink.js. It's sent { id, url, alpha, srgb } and gives back { id, levels }: the picture and its smaller
// copies, each packed the way graphics cards keep them (S3TC: every four dots by four become two colours and which mix of them each dot is),
// the bottom row first. A picture packed so takes an eighth of the room on the card (a quarter with a cut-out), and is quicker to read.
onmessage = async ({ data: { id, url, alpha, srgb } }) => {
  try {
    const got = await fetch(url); if (!got.ok) throw new Error(url + ' ' + got.status);
    const im = await createImageBitmap(await got.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    // (by way of a card's own picture, which makes the smaller copies, and keeps the colour of dots that are cut out: a canvas wouldn't)
    const gl = new OffscreenCanvas(1, 1).getContext('webgl2'); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    let w = im.width, h = im.height, l = 0; const levels = []; im.close();
    for (;;) {
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), l);
      const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); if (gl.getError()) throw new Error('reading back');
      levels.push({ width: w, height: h, data: pack(px, w, h, alpha) }); if (w === 1 && h === 1) break; w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); l++;
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    postMessage({ id, levels }, levels.map((v) => v.data.buffer));
  } catch (e) { postMessage({ id, wrong: String(e) }); }
};

function pack(px, w, h, alpha) {
  const bw = Math.max(1, (w + 3) >> 2), bh = Math.max(1, (h + 3) >> 2), out = new Uint8Array(bw * bh * (alpha ? 16 : 8)), R = new Int32Array(16), G = new Int32Array(16), B = new Int32Array(16), A = new Int32Array(16); let o = 0;
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    let r0 = 255, g0 = 255, b0 = 255, r1 = 0, g1 = 0, b1 = 0, a0 = 255, a1 = 0, n = 0, mr = 0, mg = 0, mb = 0;
    for (let i = 0; i < 16; i++) { const k = (Math.min(h - 1, by * 4 + (i >> 2)) * w + Math.min(w - 1, bx * 4 + (i & 3))) * 4; R[i] = px[k]; G[i] = px[k + 1]; B[i] = px[k + 2]; const a = A[i] = px[k + 3]; if (a < a0) a0 = a; if (a > a1) a1 = a; }
    for (let i = 0; i < 16; i++) if (!alpha || A[i] > 24 || a1 <= 24) { const r = R[i], g = G[i], b = B[i]; if (r < r0) r0 = r; if (r > r1) r1 = r; if (g < g0) g0 = g; if (g > g1) g1 = g; if (b < b0) b0 = b; if (b > b1) b1 = b; mr += r; mg += g; mb += b; n++; }
    if (alpha) {                                                 // how solid each dot is: two ends, and eight steps between
      out[o] = a1; out[o + 1] = a0;
      if (a1 > a0) { const k = 7 / (a1 - a0); let bits = 0, have = 0, p = o + 2; for (let i = 0; i < 16; i++) { const s = 7 - Math.round((A[i] - a0) * k), v = s === 0 ? 0 : s === 7 ? 1 : s + 1; bits |= v << have; have += 3; while (have >= 8) { out[p++] = bits & 255; bits >>= 8; have -= 8; } } }
      o += 8;
    }
    // the two colours: the corners of the box that holds them all, a little in, whichever pair of corners the colours lie along
    mr /= n; mg /= n; mb /= n; let cg = 0, cb = 0;
    const lead = r1 - r0 >= g1 - g0 ? 0 : 1;
    for (let i = 0; i < 16; i++) { if (alpha && A[i] <= 24 && a1 > 24) continue; const l = lead ? G[i] - mg : R[i] - mr; cg += l * (lead ? R[i] - mr : G[i] - mg); cb += l * (B[i] - mb); }
    let ir = (r1 - r0) >> 4, ig = (g1 - g0) >> 4, ib = (b1 - b0) >> 4; r0 += ir; r1 -= ir; g0 += ig; g1 -= ig; b0 += ib; b1 -= ib; let t;
    if (cg < 0) { if (lead) { t = r0; r0 = r1; r1 = t; } else { t = g0; g0 = g1; g1 = t; } }
    if (cb < 0) { t = b0; b0 = b1; b1 = t; }
    let c1 = ((r1 * 31 + 127) / 255 | 0) << 11 | ((g1 * 63 + 127) / 255 | 0) << 5 | ((b1 * 31 + 127) / 255 | 0), c0 = ((r0 * 31 + 127) / 255 | 0) << 11 | ((g0 * 63 + 127) / 255 | 0) << 5 | ((b0 * 31 + 127) / 255 | 0);
    if (c1 < c0) { t = c0; c0 = c1; c1 = t; t = r0; r0 = r1; r1 = t; t = g0; g0 = g1; g1 = t; t = b0; b0 = b1; b1 = t; }
    out[o] = c1 & 255; out[o + 1] = c1 >> 8; out[o + 2] = c0 & 255; out[o + 3] = c0 >> 8;
    if (c1 !== c0) {
      const dr = r1 - r0, dg = g1 - g0, db = b1 - b0, k = 3 / (dr * dr + dg * dg + db * db || 1);
      for (let j = 0; j < 4; j++) { let v = 0; for (let i = 0; i < 4; i++) { const q = j * 4 + i, s = ((R[q] - r0) * dr + (G[q] - g0) * dg + (B[q] - b0) * db) * k + 0.5; v |= (s < 1 ? 1 : s < 2 ? 3 : s < 3 ? 2 : 0) << (i * 2); } out[o + 4 + j] = v; }
    }
    o += 8;
  }
  return out;
}
