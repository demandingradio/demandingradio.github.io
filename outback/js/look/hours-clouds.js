// Outback: the colour of the light by the clock, dusk, and the clouds’ shadows.
P.parts.look.hoursClouds = (light) => {
  const { can, clamp, dith, hash, K, mix, smooth } = light;

  // ---------- the light, by the clock ----------
  const T1 = [
    [5.2, 92, 84, 160],
    [6, 214, 150, 158],
    [6.7, 255, 200, 160],
    [7.8, 255, 232, 204],
    [9.5, 255, 250, 238],
    [12.5, 255, 254, 246],
    [15, 255, 246, 220],
    [16.4, 255, 224, 172],
    [17.4, 255, 206, 158],
    [18.1, 246, 168, 146],
    [18.7, 190, 126, 168],
    [19.4, 112, 96, 184],
    [20.4, 88, 92, 178],
    [22, 78, 86, 170],
    [24, 70, 78, 162],
  ];

  K.light = (h) => {
    let i = 1;
    while (i < T1.length - 1 && T1[i][0] < h) i++;
    const a = T1[i - 1],
      b = T1[i],
      t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2, 3].map((k) => mix(a[k], b[k], t));
  };

  K.dusk = (h) => smooth(17.5, 18.9, h) + (h < 6.3 ? 1 - smooth(5.6, 6.3, h) : 0);

  // clouds going over, by day: only their shadows, soft at the edges
  let cloud = null;

  K.clouds = (g, vw, vh, cx, cy, time, sun, k = 1, X0 = 0, Y0 = 0) => {
    if (sun.day < 0.15) return;
    const N = 256;
    if (!cloud) {
      const [c, q] = can(N, N),
        im = q.createImageData(N, N),
        w = (x, y, k1) => {
          const n = N / k1,
            i = Math.floor(x / k1),
            j = Math.floor(y / k1),
            f = (t) => t * t * (3 - 2 * t),
            u = f(x / k1 - i),
            v = f(y / k1 - j),
            H = (a, b) => hash(((a % n) + n) % n, (((b % n) + n) % n) + 900 + k1);
          return mix(mix(H(i, j), H(i + 1, j), u), mix(H(i, j + 1), H(i + 1, j + 1), u), v);
        };
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const v = w(x, y, 64) * 0.7 + w(x, y, 32) * 0.3,
            a = clamp((v - 0.56) * 7 + dith(x, y) * 0.5, 0, 1);
          im.data.set([62, 20, 48, a * 46], (y * N + x) * 4);
        }
      q.putImageData(im, 0, 0);
      cloud = c;
    }
    const Z = 3,
      W = N * Z,
      ox = Math.floor((((cx - time * 9) % W) + W) % W),
      oy = Math.floor((((cy - time * 3) % W) + W) % W);
    g.globalAlpha = Math.min(1, sun.day * k);
    for (let x = -ox; x < vw; x += W) for (let y = -oy; y < vh; y += W) g.drawImage(cloud, X0 + x, Y0 + y, W, W);
    g.globalAlpha = 1;
  };
};
