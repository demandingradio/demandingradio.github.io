// Outback: trees and bushes, given a sunny side and a shady side: the sun’s on the left. A.sunSide(picture) does it to any picture of leaves.
P.parts.artMore.sunSide = (art) => {
  const { A } = art;
  const { can } = A,
    { DITH, clamp } = P;

  A.sunSide = (im, much = 1) => {
    const w = im.width,
      h = im.height,
      [c, g] = can(w, h);
    g.drawImage(im, 0, 0);
    const q = g.getImageData(0, 0, w, h),
      d = q.data,
      on = new Uint8Array(w * h);
    let l = w,
      r = 0;
    for (let i = 0; i < w * h; i++)
      if (d[i * 4 + 3] > 60) {
        on[i] = 1;
        l = Math.min(l, i % w);
        r = Math.max(r, i % w);
      }
    const is = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? on[y * w + x] : 0),
      n = clamp(Math.round((r - l) / 5), 3, 12);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (!on[i]) continue;
        // how open it is towards the sun, less how open it is away from it, and which half of the tree it’s in
        let v = 0;
        for (let k = 1; k <= n; k++) v += is(x + k, y + ((k * 0.6) | 0)) - is(x - k, y - ((k * 0.6) | 0));
        v = (v / n) * 0.75 - ((x - l) / Math.max(1, r - l) - 0.46) * 1.1 + DITH(x, y) * 0.3;
        const m = v > 0.34 ? [1.2, 1.16, 1.02] : v < -0.62 ? [0.62, 0.66, 0.8] : v < -0.26 ? [0.8, 0.82, 0.9] : null;
        if (m) for (let j = 0; j < 3; j++) d[i * 4 + j] = clamp(d[i * 4 + j] * (1 + (m[j] - 1) * much), 0, 255);
      }
    g.putImageData(q, 0, 0);
    return c;
  };

  for (const k of ['gum', 'mulga', 'salt']) A[k] = A[k].map((im) => A.sunSide(im));
};
