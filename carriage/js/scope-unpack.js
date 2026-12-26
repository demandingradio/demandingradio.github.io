// Carriage: unpacks the big maps of the Moon and planets (the Moon's is 8192 across) for the telescope, as a worker, so the first look
// through it doesn't stop the picture for half a second. scope-worlds.js asks it, through elsewhere.js.
// In: { id, url, grey }. Out: { id, data, width, height }: the bytes as the graphics card wants them, the bottom row first,
// four to a dot, or one if grey. The pictures have no see-through parts.
onmessage = async ({ data: { id, url, grey } }) => {
  try {
    const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
    const im = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none' }), W = im.width, H = im.height, ROWS = 256,
      out = new Uint8Array(W * H * (grey ? 1 : 4)), g = new OffscreenCanvas(W, ROWS).getContext('2d', { willReadFrequently: true });
    for (let y = 0; y < H; y += ROWS) {                   // (a strip at a time: a canvas of the whole Moon would take 130 MB)
      const h = Math.min(ROWS, H - y); g.drawImage(im, 0, y, W, h, 0, 0, W, h); const d = g.getImageData(0, 0, W, h).data;
      if (grey) for (let i = 0, o = y * W, n = W * h; i < n; i++) out[o + i] = d[i * 4]; else out.set(d, y * W * 4);
    }
    im.close(); postMessage({ id, data: out, width: W, height: H }, [out.buffer]);
  } catch (e) { postMessage({ id, error: String(e) }); }
};
postMessage({ ready: true });
