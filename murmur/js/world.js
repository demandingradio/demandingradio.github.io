/* Murmur — the journey: six legs of ground, weather and danger.
 * Distance d runs forward (up the screen); world y = -d.
 * The view is always W = 400 units wide. */
(function () {
  'use strict';
  const W = 400;
  const LEG = 2600;

  // seeded random
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  // smooth 1D noise
  function noise1(x, seed) {
    const i = Math.floor(x), f = x - i;
    const h = (n) => { const r = Math.sin((n + seed * 131) * 127.1) * 43758.5453; return r - Math.floor(r); };
    const u = f * f * (3 - 2 * f);
    return h(i) * (1 - u) + h(i + 1) * u;
  }

  /* ---------- the six legs ---------- */
  // tint: colour laid over everything for the time of day.
  // music: root (MIDI) and mode for the flock's song.
  const LEGS = [
    {
      name: 'The Reedbed', when: 'dusk', biome: 'reeds',
      tint: [255, 150, 90, 0.16], birdCol: '#221c1e', music: { root: 62, mode: 'maj' },
      events: [
        { at: 160, tip: 'Hold your thumb down. They come to you.' },
        { at: 520, strays: 2, x: 0.28 },
        { at: 900, strays: 3, x: 0.74 },
        { at: 1250, tip: 'Let go, and they sing. Lost birds hear the song and come.' },
        { at: 1500, strays: 2, x: 0.5 },
        { at: 1850, strays: 3, x: 0.18 },
        { at: 2250, strays: 2, x: 0.82 },
      ],
    },
    {
      name: 'The Fields', when: 'last light', biome: 'farm',
      tint: [255, 120, 80, 0.2], birdCol: '#1e191c', music: { root: 57, mode: 'maj' },
      events: [
        { at: 250, strays: 3, x: 0.7 },
        { at: 600, tip: 'A hawk takes the bird that’s alone. Hold them close, and they hush.' },
        { at: 750, hawk: -1 },
        { at: 1150, strays: 2, x: 0.25 },
        { at: 1550, hawk: 1 },
        { at: 1900, strays: 3, x: 0.6 },
        { at: 2250, hawk: -1 },
        { at: 2400, hawk: 1 },
      ],
    },
    {
      name: 'The Coast', when: 'twilight', biome: 'coast',
      tint: [110, 95, 170, 0.26], birdCol: '#1b1820', music: { root: 59, mode: 'min' },
      events: [
        { at: 200, tip: 'Sea stacks. Drop back low to see them coming.' },
        { at: 420, rocks: 'gap', gap: 0.62, w: 110 },
        { at: 800, strays: 2, x: 0.35 },
        { at: 1000, rocks: 'gap', gap: 0.3, w: 100 },
        { at: 1350, hawk: 1 },
        { at: 1550, rocks: 'gap', gap: 0.7, w: 92 },
        { at: 1850, rocks: 'scatter', n: 7, span: 500 },
        { at: 2000, strays: 3, x: 0.5 },
        { at: 2420, rocks: 'gap', gap: 0.45, w: 86 },
      ],
    },
    {
      name: 'The Open Sea', when: 'night', biome: 'sea',
      tint: [8, 18, 60, 0.5], birdCol: '#d9dcec', night: true, music: { root: 55, mode: 'min' },
      events: [
        { at: 150, strays: 2, x: 0.5 },
        { at: 300, tip: 'A lighthouse. Its beam pulls them in.' },
        { at: 380, lighthouse: 0.78, span: 1300 },
        { at: 1050, strays: 3, x: 0.3 },
        { at: 1500, tip: 'Storm ahead. Watch for the light before the strike.' },
        { at: 1600, storm: 950 },
        { at: 2100, strays: 2, x: 0.7 },
      ],
    },
    {
      name: 'The High Pass', when: 'dawn', biome: 'mountains',
      tint: [255, 160, 185, 0.18], birdCol: '#1d1a20', music: { root: 60, mode: 'maj' },
      events: [
        { at: 150, valley: 2450 },
        { at: 300, tip: 'Wind in the pass. Lean against it.' },
        { at: 550, gust: 1, len: 380, force: 150 },
        { at: 900, strays: 2, x: 0.5 },
        { at: 1200, gust: -1, len: 420, force: 170 },
        { at: 1600, hawk: -1 },
        { at: 1800, strays: 3, x: 0.45 },
        { at: 2050, gust: 1, len: 360, force: 190 },
      ],
    },
    {
      name: 'The Estuary', when: 'sunrise', biome: 'estuary',
      tint: [255, 195, 140, 0.12], birdCol: '#221d1f', music: { root: 62, mode: 'maj' },
      events: [
        { at: 300, strays: 3, x: 0.3 },
        { at: 700, strays: 3, x: 0.72 },
        { at: 1100, strays: 2, x: 0.5 },
        { at: 1500, tip: 'Nearly home.' },
        { at: 1700, home: true },
      ],
    },
  ];
  const TOTAL = LEGS.length * LEG;

  function legAt(d) { return Math.max(0, Math.min(LEGS.length - 1, Math.floor(d / LEG))); }

  /* ---------- ground painting (one chunk at a time) ---------- */
  const CH = 512; // chunk height in units

  const PAINT = {
    reeds(g, k, r) {
      g.fillStyle = '#69623f'; g.fillRect(0, 0, W, CH);
      // water channels meandering up the marsh
      for (let c = 0; c < 3; c++) {
        const base = 60 + c * 140, wv = (d) => 18 + noise1(d / 220, c + 21) * 26;
        g.beginPath();
        for (let y = 0; y <= CH; y += 8) {
          const d = k * CH + (CH - y);
          const x = base + (noise1(d / 160, c + 3) - 0.5) * 140;
          y === 0 ? g.moveTo(x - wv(d), y) : g.lineTo(x - wv(d), y);
        }
        for (let y = CH; y >= 0; y -= 8) {
          const d = k * CH + (CH - y);
          const x = base + (noise1(d / 160, c + 3) - 0.5) * 140;
          g.lineTo(x + wv(d) * (0.7 + noise1(d / 60, c) * 0.6), y);
        }
        g.closePath();
        g.fillStyle = '#4f6a6c'; g.fill();
        g.strokeStyle = 'rgba(230,210,170,0.25)'; g.lineWidth = 2; g.stroke();
      }
      // reed clumps
      for (let i = 0; i < 520; i++) {
        const x = r() * W, y = r() * CH;
        g.strokeStyle = r() < 0.5 ? 'rgba(170,150,80,0.55)' : 'rgba(110,125,70,0.55)';
        g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 4 - r() * 6); g.stroke();
      }
    },
    farm(g, k, r) {
      g.fillStyle = '#6f7a48'; g.fillRect(0, 0, W, CH);
      const cols = ['#8a9a55', '#a79a5a', '#7c8c4c', '#b8a565', '#6e7c45', '#958a52', '#a3a06a'];
      let y = 0;
      while (y < CH) {
        const h = 70 + r() * 90;
        let x = -10;
        while (x < W) {
          const w = 70 + r() * 110;
          g.fillStyle = cols[(r() * cols.length) | 0];
          g.fillRect(x + 2, y + 2, w - 4, h - 4);
          // furrows
          g.strokeStyle = 'rgba(60,50,30,0.12)'; g.lineWidth = 1;
          const dir = r() < 0.5;
          for (let f = 4; f < (dir ? w : h); f += 5) {
            g.beginPath();
            if (dir) { g.moveTo(x + f, y + 3); g.lineTo(x + f, y + h - 3); } else { g.moveTo(x + 3, y + f); g.lineTo(x + w - 3, y + f); }
            g.stroke();
          }
          // hedgerow
          g.strokeStyle = '#3d4a2a'; g.lineWidth = 4;
          g.strokeRect(x + 1, y + 1, w - 2, h - 2);
          for (let t = 0; t < 4; t++) if (r() < 0.5) {
            g.fillStyle = '#34401f';
            g.beginPath(); g.arc(x + r() * w, y + (r() < 0.5 ? 1 : h - 1), 5 + r() * 5, 0, 7); g.fill();
          }
          x += w;
        }
        y += h;
      }
      // a lane
      g.strokeStyle = 'rgba(200,185,150,0.7)'; g.lineWidth = 5;
      g.beginPath();
      for (let yy = 0; yy <= CH; yy += 16) {
        const d = k * CH + (CH - yy);
        const x = 200 + (noise1(d / 400, 9) - 0.5) * 300;
        yy === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy);
      }
      g.stroke();
    },
    coast(g, k, r) {
      g.fillStyle = '#2f5a6e'; g.fillRect(0, 0, W, CH);
      // the land on the left, with a ragged edge
      g.beginPath(); g.moveTo(0, 0);
      const edge = (y) => { const d = k * CH + (CH - y); return 70 + noise1(d / 120, 4) * 70 + noise1(d / 30, 5) * 14; };
      for (let y = 0; y <= CH; y += 6) g.lineTo(edge(y), y);
      g.lineTo(0, CH); g.closePath();
      g.fillStyle = '#5e6a3e'; g.fill();
      g.save(); g.clip();
      for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(80,95,50,0.6)' : 'rgba(120,120,70,0.5)'; g.beginPath(); g.arc(r() * 150, r() * CH, 2 + r() * 6, 0, 7); g.fill(); }
      g.restore();
      // sand + surf
      g.strokeStyle = '#c9b98d'; g.lineWidth = 7;
      g.beginPath(); for (let y = 0; y <= CH; y += 6) { const x = edge(y) + 3; y ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.strokeStyle = 'rgba(235,240,240,0.5)'; g.lineWidth = 2;
      g.beginPath(); for (let y = 0; y <= CH; y += 6) { const x = edge(y) + 10 + Math.sin(y / 9) * 2; y ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      // swell lines
      for (let i = 0; i < 70; i++) {
        const x = 120 + r() * 290, y = r() * CH, l = 10 + r() * 24;
        g.strokeStyle = 'rgba(210,230,235,0.18)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 3, x + l, y); g.stroke();
      }
    },
    sea(g, k, r) {
      const gr = g.createLinearGradient(0, 0, W, 0);
      gr.addColorStop(0, '#1d3a55'); gr.addColorStop(1, '#173049');
      g.fillStyle = gr; g.fillRect(0, 0, W, CH);
      for (let i = 0; i < 90; i++) {
        const x = r() * W, y = r() * CH, l = 8 + r() * 22;
        g.strokeStyle = `rgba(200,220,255,${0.08 + r() * 0.12})`; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 2.5, x + l, y); g.stroke();
      }
      // an occasional low island
      if (r() < 0.35) {
        const x = 40 + r() * 320, y = 60 + r() * 380, rr = 18 + r() * 26;
        g.fillStyle = '#2c3b37';
        g.beginPath(); g.ellipse(x, y, rr * 1.4, rr, r() * 3, 0, 7); g.fill();
        g.strokeStyle = 'rgba(220,230,255,0.3)'; g.lineWidth = 2; g.stroke();
      }
    },
    mountains(g, k, r) {
      g.fillStyle = '#6b6d64'; g.fillRect(0, 0, W, CH);
      // valley floor down the middle
      g.beginPath();
      const floor = (y, s) => { const d = k * CH + (CH - y); return 200 + (noise1(d / 300, 7) - 0.5) * 120 + s * (95 + noise1(d / 90, 8) * 30); };
      for (let y = 0; y <= CH; y += 8) g.lineTo(floor(y, -1), y);
      for (let y = CH; y >= 0; y -= 8) g.lineTo(floor(y, 1), y);
      g.closePath();
      g.fillStyle = '#6f8a55'; g.fill();
      // a stream
      g.strokeStyle = 'rgba(170,200,220,0.6)'; g.lineWidth = 3;
      g.beginPath(); for (let y = 0; y <= CH; y += 8) { const d = k * CH + (CH - y); const x = floor(y, 0) + Math.sin(d / 40) * 10; y ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      // ridges + snow
      for (let i = 0; i < 46; i++) {
        const side = r() < 0.5 ? -1 : 1;
        const y = r() * CH;
        const x = side < 0 ? r() * 90 : W - r() * 90;
        const s = 14 + r() * 26;
        g.fillStyle = r() < 0.5 ? '#585a55' : '#7c7d76';
        g.beginPath(); g.moveTo(x - s, y + s * 0.6); g.lineTo(x, y - s * 0.7); g.lineTo(x + s, y + s * 0.6); g.closePath(); g.fill();
        g.fillStyle = 'rgba(245,245,250,0.85)';
        g.beginPath(); g.moveTo(x - s * 0.3, y - s * 0.25); g.lineTo(x, y - s * 0.7); g.lineTo(x + s * 0.3, y - s * 0.25); g.closePath(); g.fill();
      }
    },
    estuary(g, k, r) {
      g.fillStyle = '#7a6549'; g.fillRect(0, 0, W, CH);
      // wide silver water braided through the mud
      for (let c = 0; c < 4; c++) {
        const base = 40 + c * 105, wv = (d) => 8 + noise1(d / 260, c + 31) * 26;
        g.beginPath();
        for (let y = 0; y <= CH; y += 8) { const d = k * CH + (CH - y); const x = base + (noise1(d / 200, c + 11) - 0.5) * 120; y ? g.lineTo(x - wv(d), y) : g.moveTo(x - wv(d), y); }
        for (let y = CH; y >= 0; y -= 8) { const d = k * CH + (CH - y); const x = base + (noise1(d / 200, c + 11) - 0.5) * 120; g.lineTo(x + wv(d), y); }
        g.closePath();
        const wg = g.createLinearGradient(0, 0, W, 0);
        wg.addColorStop(0, '#8fa3ae'); wg.addColorStop(0.5, '#c9b9b0'); wg.addColorStop(1, '#8b9fab');
        g.fillStyle = wg; g.fill();
        g.strokeStyle = 'rgba(90,70,50,0.5)'; g.lineWidth = 2.5; g.stroke();
      }
      for (let i = 0; i < 200; i++) {
        g.fillStyle = `rgba(70,55,40,${0.1 + r() * 0.15})`;
        g.fillRect(r() * W, r() * CH, 1.5, 1.5);
      }
    },
  };

  // paint chunk k (covering distance k*CH .. (k+1)*CH) into a canvas
  function paintChunk(k, scale) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(W * scale); cv.height = Math.ceil(CH * scale);
    const g = cv.getContext('2d');
    g.scale(scale, scale);
    const a = k * CH, b = (k + 1) * CH, BL = 150;
    // is a seam between legs close enough to need a blend?
    let seam = -1;
    for (let i = 1; i < LEGS.length; i++) { const sd = i * LEG; if (sd > a - BL && sd < b + BL) seam = sd; }
    if (seam < 0) {
      PAINT[LEGS[legAt(a + CH / 2)].biome](g, k, rng(k * 7 + 3));
      return cv;
    }
    // paint the leg before the seam, then lay the leg after over it with a soft fade
    PAINT[LEGS[legAt(seam - 1)].biome](g, k, rng(k * 7 + 3));
    const cv2 = document.createElement('canvas'); cv2.width = cv.width; cv2.height = cv.height;
    const g2 = cv2.getContext('2d'); g2.scale(scale, scale);
    PAINT[LEGS[legAt(seam)].biome](g2, k, rng(k * 7 + 5));
    const seamY = b - seam; // chunk-local y of the seam (y grows downward = backward)
    g2.setTransform(1, 0, 0, 1, 0, 0);
    g2.globalCompositeOperation = 'destination-in';
    const gr = g2.createLinearGradient(0, (seamY + BL) * scale, 0, (seamY - BL) * scale);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
    g2.fillStyle = gr; g2.fillRect(0, 0, cv2.width, cv2.height);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(cv2, 0, 0);
    return cv;
  }

  /* ---------- turning events into things ---------- */
  // Returns static things for a whole journey: rocks, strays, and timed hazards.
  function build(seed) {
    const r = rng(seed);
    const rocks = [], strays = [], spawns = [], tips = [], gusts = [], storms = [], lights = [], valleys = [];
    let home = TOTAL - 900;
    LEGS.forEach((L, li) => {
      const base = li * LEG;
      for (const e of L.events) {
        const d = base + e.at;
        if (e.tip) tips.push({ d, text: e.tip });
        if (e.strays) {
          for (let i = 0; i < e.strays; i++) {
            const x = Math.max(30, Math.min(W - 30, e.x * W + (r() - 0.5) * 70));
            strays.push({ x, y: -(d + i * 40 + r() * 30) });
          }
        }
        if (e.hawk) spawns.push({ d, kind: 'hawk', side: e.hawk });
        if (e.rocks === 'gap') {
          const gx = e.gap * W, gw = e.w;
          // a row of stacks with one way through
          for (let x = 10; x < W; x += 34 + r() * 10) {
            if (Math.abs(x - gx) < gw / 2 + 14) continue;
            rocks.push({ x, y: -(d + (r() - 0.5) * 26), r: 15 + r() * 9 });
          }
        }
        if (e.rocks === 'scatter') {
          for (let i = 0; i < e.n; i++) rocks.push({ x: 40 + r() * (W - 80), y: -(d + r() * e.span), r: 12 + r() * 10 });
        }
        if (e.lighthouse) lights.push({ x: e.lighthouse * W, y: -(d + e.span * 0.55), from: d, to: d + e.span, ang: 2.4, speed: 0.75, range: 300, half: 0.2 });
        if (e.storm) storms.push({ from: d, to: d + e.storm });
        if (e.gust) gusts.push({ from: d, to: d + e.len, dir: e.gust, force: e.force });
        if (e.valley) valleys.push({ from: d, to: d + e.valley });
        if (e.home) home = d;
      }
    });
    // the high pass: crags crowd the valley walls, narrowing then easing
    for (const v of valleys) {
      for (let d = v.from; d < v.to; d += 30) {
        const t = (d - v.from) / (v.to - v.from);
        const narrow = 0.5 - 0.5 * Math.cos(t * Math.PI * 2); // 0 → 1 → 0
        const half = 150 - narrow * 62 + Math.sin(d / 140) * 12;
        const centre = 200 + Math.sin(d / 260) * 40;
        rocks.push({ x: centre - half - 14 - r() * 18, y: -d, r: 16 + r() * 8, crag: true });
        rocks.push({ x: centre + half + 14 + r() * 18, y: -d, r: 16 + r() * 8, crag: true });
      }
    }
    return { rocks, strays, spawns, tips, gusts, storms, lights, home };
  }

  window.World = { W, LEG, LEGS, TOTAL, CH, legAt, paintChunk, build, rng, noise1 };
})();
