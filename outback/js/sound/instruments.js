// Outback: the instruments, worked out sample by sample. CAREFUL: player.js turns P.instruments into text and runs it on its own in the background, so it can’t use anything from outside itself but P.SR.
// ---------- the instruments: each is a few recordings that were never recorded ----------
P.instruments = () => {
  const SR = P.SR,
    hz = (m) => 440 * 2 ** ((m - 69) / 12);
  let s = 7;
  const rnd = () => {
      s = (s * 48271) % 2147483647;
      return s / 2147483647;
    },
    TAU = Math.PI * 2;
  const level = (d, v) => {
    let p = 0;
    for (const q of d) p = Math.max(p, Math.abs(q));
    for (let i = 0; i < d.length; i++) d[i] *= v / p;
    return d;
  };
  // a plucked string: a burst of noise going round and round, losing its edge each time
  const pluck = (m, len, soft, ring, where, body) => {
    const f = hz(m),
      n = SR / f,
      k = Math.floor(n - 0.5),
      fr = n - 0.5 - k,
      d = new Float32Array((len * SR) | 0),
      L = new Float32Array(k + 2);
    let lp = 0;
    for (let i = 0; i < k; i++) {
      lp += (rnd() * 2 - 1 - lp) * soft;
      L[i] = lp;
    }
    const c = Math.max(1, Math.round(k * where)),
      X = L.map((q, i) => q - 0.85 * L[(i + c) % k]);
    let mean = 0;
    for (let i = 0; i < k; i++) mean += X[i] / k;
    let j = 0,
      last = 0,
      ap = 0,
      apx = 0;
    const g = 0.001 ** (1 / (f * ring)),
      Q = new Float32Array(k);
    for (let i = 0; i < k; i++) Q[i] = X[i] - mean;
    const a = (1 - fr) / (1 + fr);
    for (let i = 0; i < d.length; i++) {
      const y = Q[j];
      const z = (y * 0.5 + last * 0.5) * g;
      last = y;
      const o = a * z + apx - a * ap;
      apx = z;
      ap = o;
      Q[j] = o;
      j = (j + 1) % k;
      d[i] = y;
    }
    if (body) {
      const out = new Float32Array(d.length);
      for (const [bf, br, bg] of body) {
        const w = (TAU * bf) / SR,
          r = 1 - (br / SR) * Math.PI,
          a1 = 2 * r * Math.cos(w),
          a2 = -r * r;
        let y1 = 0,
          y2 = 0;
        for (let i = 0; i < d.length; i++) {
          const y = d[i] * (1 - r) + a1 * y1 + a2 * y2;
          y2 = y1;
          y1 = y;
          out[i] += y * bg;
        }
      }
      for (let i = 0; i < d.length; i++) d[i] = d[i] * 0.8 + out[i];
    }
    const e = Math.min(SR * 0.25, d.length);
    for (let i = 0; i < e; i++) d[d.length - 1 - i] *= i / e;
    for (let i = 0; i < 24; i++) d[i] *= i / 24;
    return level(d, 0.8);
  };
  // a held note: a sum of waves that fits its loop exactly, so it can go on as long as it's wanted
  const held = (m, parts, detune = [0], breath = 0) => {
    const n = (SR * 0.75) | 0,
      f0 = Math.round((hz(m) * n) / SR),
      d = new Float32Array(n);
    for (const c of detune) {
      const f = f0 + c,
        ph = rnd() * 6;
      for (let h = 1; h <= parts.length; h++) {
        if (!parts[h - 1] || (f * h * SR) / n > SR * 0.44) continue;
        const w = (TAU * f * h) / n,
          a = parts[h - 1],
          p = ph * h;
        for (let i = 0; i < n; i++) d[i] += Math.sin(w * i + p) * a;
      }
    }
    if (breath) {
      let l = 0;
      const q = new Float32Array(n + 2000);
      for (let i = 0; i < q.length; i++) {
        l += (rnd() * 2 - 1 - l) * 0.35;
        q[i] = l;
      }
      for (let i = 0; i < n; i++) {
        const t = i < 2000 ? i / 2000 : 1;
        d[i] += (q[i] * t + q[i + n - (i < 2000 ? 0 : n)] * (1 - t)) * breath;
      }
    }
    return { d: level(d, 0.8), tune: 12 * Math.log2((f0 * SR) / n / hz(m)) };
  };
  const bell = (m, len, P2) => {
    const d = new Float32Array((len * SR) | 0),
      f = hz(m);
    for (const [r, a, t] of P2) {
      const w = (TAU * f * r) / SR;
      if (f * r > SR * 0.45) continue;
      for (let i = 0; i < d.length; i++) d[i] += Math.sin(w * i) * a * Math.exp(-i / SR / t);
    }
    const e = 2000;
    for (let i = 0; i < e; i++) d[d.length - 1 - i] *= i / e;
    for (let i = 0; i < 40; i++) d[i] *= i / 40;
    return level(d, 0.8);
  };
  const hiss = (len, tone, decay, thump) => {
    const d = new Float32Array((len * SR) | 0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      const q = rnd() * 2 - 1;
      l += (q - l) * tone;
      const t = i / SR;
      d[i] =
        (tone < 0.5 ? l : q - l) * Math.exp(-t / decay) * Math.min(1, i / 60) +
        (thump ? Math.sin(TAU * (thump * t + 14 * (1 - Math.exp(-t * 30)))) * Math.exp(-t / 0.09) * 0.9 : 0);
    }
    return level(d, 0.8);
  };
  const BOX = [
      [104, 26, 5],
      [208, 40, 3],
      [410, 70, 1.2],
    ],
    set = (ms, f) =>
      ms.map((m) => {
        const r = f(m);
        return r.d ? { m, d: r.d, tune: r.tune, loop: true } : { m, d: r, tune: 0 };
      });
  const reed = [1, 0.55, 0.75, 0.42, 0.4, 0.22, 0.26, 0.14, 0.12, 0.08, 0.07, 0.04],
    sq = [1, 0.5, 0.62, 0.36, 0.34, 0.2, 0.2, 0.13, 0.1, 0.07],
    str = Array.from({ length: 16 }, (_, i) => 1 / (i + 1) ** 1.25);
  return {
    guitar: { s: set([43, 48, 53, 58, 63, 68, 73], (m) => pluck(m, 2.6, 0.42, 2.8, 0.18, BOX)), g: 0.5, echo: 0.22, rel: 0.25 },
    pizz: { s: set([45, 52, 59, 66, 73], (m) => pluck(m, 0.7, 0.25, 0.45, 0.3, BOX)), g: 0.55, echo: 0.3, rel: 0.12 },
    bass: { s: set([28, 33, 38, 43, 48], (m) => pluck(m, 1.8, 0.12, 1.7, 0.32, [[82, 30, 5]])), g: 0.62, echo: 0.04, rel: 0.1 },
    piano: {
      s: set([46, 53, 60, 67, 74, 81], (m) => {
        const a = pluck(m, 2.6, 0.5, 3.4, 0.12),
          b = pluck(m + 0.06, 2.6, 0.5, 3, 0.12);
        return level(
          a.map((q, i) => q + b[i] * 0.8),
          0.8,
        );
      }),
      g: 0.42,
      echo: 0.2,
      rel: 0.3,
    },
    harp: { s: set([55, 62, 69, 76, 83], (m) => held(m, reed, [0, 1])), g: 0.19, echo: 0.34, a: 0.05, rel: 0.16, vib: 9, low: 2600 },
    box: { s: set([53, 60, 67, 74, 81], (m) => held(m, sq, [-2, 0, 2])), g: 0.19, echo: 0.16, a: 0.03, rel: 0.09, low: 3200 },
    strings: { s: set([43, 50, 57, 64, 71, 78], (m) => held(m, str, [-2, -1, 0, 1, 2])), g: 0.15, echo: 0.3, a: 0.32, rel: 0.5, low: 2100 },
    whistle: { s: set([67, 74, 81, 88], (m) => held(m, [1, 0.16, 0.07, 0.02], [0], 0.09)), g: 0.2, echo: 0.34, a: 0.035, rel: 0.1, vib: 11 },
    reedy: {
      s: set([45, 52, 59, 66], (m) => held(m, [1, 0.06, 0.7, 0.05, 0.42, 0.04, 0.24, 0.02, 0.12], [0])),
      g: 0.24,
      echo: 0.24,
      a: 0.03,
      rel: 0.08,
      low: 1700,
    },
    bell: {
      s: set([67, 76, 85], (m) =>
        bell(m, 1.8, [
          [1, 1, 0.7],
          [3, 0.22, 0.3],
          [6.3, 0.1, 0.09],
        ]),
      ),
      g: 0.26,
      echo: 0.5,
      rel: 0.4,
    },
    brush: { s: [{ m: 60, d: hiss(0.22, 0.7, 0.05), tune: 0 }], g: 0.1, echo: 0.05, rel: 0.1 },
    shake: { s: [{ m: 60, d: hiss(0.12, 0.86, 0.028), tune: 0 }], g: 0.09, echo: 0.05, rel: 0.05 },
    stomp: { s: [{ m: 60, d: hiss(0.4, 0.05, 0.05, 58), tune: 0 }], g: 0.5, echo: 0.02, rel: 0.1 },
    clap: { s: [{ m: 60, d: hiss(0.2, 0.4, 0.035), tune: 0 }], g: 0.2, echo: 0.25, rel: 0.1 },
  };
};
