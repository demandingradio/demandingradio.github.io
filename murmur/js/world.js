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

  /* ---------- the journeys ---------- */
  // Three parts, one shape: air, land, water. Each is a run of legs; each leg
  // has a look (biome, tint), a key for the music, and timed events.
  // tint: colour laid over everything for the time of day.
  // rock: what the obstacles are in that leg.
  const AIR = [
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
        { at: 750, pred: -1 },
        { at: 1150, strays: 2, x: 0.25 },
        { at: 1550, pred: 1 },
        { at: 1900, strays: 3, x: 0.6 },
        { at: 2250, pred: -1 },
        { at: 2400, pred: 1 },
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
        { at: 1350, pred: 1 },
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
        { at: 1600, pred: -1 },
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

  const LAND = [
    {
      name: 'The Moor', when: 'morning', biome: 'moor', rock: 'wall',
      tint: [255, 214, 160, 0.08], music: { root: 57, mode: 'maj' },
      events: [
        { at: 160, tip: 'Hold your thumb down. The herd runs to you.' },
        { at: 450, strays: 2, x: 0.3 },
        { at: 720, rocks: 'gap', gap: 0.66, w: 120 },
        { at: 1000, tip: 'Let go, and they graze and call. Lost horses hear them and come.' },
        { at: 1150, strays: 2, x: 0.72 },
        { at: 1500, rocks: 'gap', gap: 0.3, w: 112 },
        { at: 1800, strays: 2, x: 0.5 },
        { at: 2200, rocks: 'gap', gap: 0.56, w: 104 },
        { at: 2380, strays: 1, x: 0.22 },
      ],
    },
    {
      name: 'The Forest Edge', when: 'afternoon', biome: 'forest', rock: 'tree',
      tint: [190, 230, 150, 0.1], music: { root: 55, mode: 'min' },
      events: [
        { at: 200, rocks: 'scatter', n: 6, span: 800 },
        { at: 420, tip: 'Wolves take the one at the edge. Keep the herd close.' },
        { at: 620, pred: -1 },
        { at: 950, strays: 2, x: 0.62 },
        { at: 1200, rocks: 'scatter', n: 7, span: 800 },
        { at: 1450, pred: 1 },
        { at: 1750, strays: 2, x: 0.3 },
        { at: 2050, pred: -1 },
        { at: 2250, pred: 1 },
      ],
    },
    {
      name: 'The Ford', when: 'evening', biome: 'river', rock: 'boulder',
      tint: [255, 170, 100, 0.15], music: { root: 53, mode: 'maj' },
      events: [
        { at: 180, tip: 'A river. The current takes the ones crossing alone.' },
        { at: 420, river: 250, dir: 1, force: 130 },
        { at: 900, strays: 2, x: 0.5 },
        { at: 1180, river: 290, dir: -1, force: 150 },
        { at: 1250, rocks: 'scatter', n: 3, span: 180 },
        { at: 1650, strays: 2, x: 0.36 },
        { at: 1950, river: 330, dir: 1, force: 165 },
        { at: 2000, rocks: 'scatter', n: 4, span: 240 },
      ],
    },
    {
      name: 'The Saltmarsh', when: 'sunset', biome: 'estuary',
      tint: [255, 140, 110, 0.17], music: { root: 57, mode: 'maj' },
      events: [
        { at: 300, strays: 3, x: 0.3 },
        { at: 700, strays: 3, x: 0.7 },
        { at: 1100, strays: 2, x: 0.5 },
        { at: 1400, tip: 'Nearly home.' },
        { at: 1600, home: true },
      ],
    },
  ];

  const WATER = [
    {
      name: 'The Shallows', when: 'noon', biome: 'shallows', rock: 'reefrock',
      tint: [40, 160, 185, 0.3], music: { root: 64, mode: 'maj' },
      events: [
        { at: 160, tip: 'Hold your thumb down. The shoal gathers.' },
        { at: 450, strays: 3, x: 0.3 },
        { at: 850, strays: 3, x: 0.7 },
        { at: 1100, tip: 'Let go, and they shimmer. Lost fish see the light and come.' },
        { at: 1300, strays: 3, x: 0.5 },
        { at: 1700, strays: 3, x: 0.2 },
        { at: 2100, strays: 3, x: 0.8 },
      ],
    },
    {
      name: 'The Reef', when: 'afternoon', biome: 'reef', rock: 'coral',
      tint: [30, 130, 170, 0.32], music: { root: 62, mode: 'min' },
      events: [
        { at: 220, rocks: 'gap', gap: 0.6, w: 110 },
        { at: 450, tip: 'A shark takes the one that strays. Hold them in a ball.' },
        { at: 650, pred: 1 },
        { at: 900, strays: 3, x: 0.4 },
        { at: 1100, rocks: 'scatter', n: 8, span: 600 },
        { at: 1450, pred: -1 },
        { at: 1750, rocks: 'gap', gap: 0.35, w: 100 },
        { at: 1950, strays: 3, x: 0.62 },
        { at: 2250, pred: 1 },
      ],
    },
    {
      name: 'The Open Blue', when: 'late in the day', biome: 'blue', col: '#b4c8d2',
      tint: [20, 60, 140, 0.3], music: { root: 59, mode: 'min' },
      events: [
        { at: 150, strays: 3, x: 0.5 },
        { at: 300, tip: 'Gannets dive from above. Watch for their shadows.' },
        { at: 450, dive: 1050 },
        { at: 1000, strays: 3, x: 0.3 },
        { at: 1650, gust: 1, len: 400, force: 150 },
        { at: 1900, strays: 3, x: 0.7 },
        { at: 2150, gust: -1, len: 350, force: 140 },
      ],
    },
    {
      name: 'The River Mouth', when: 'night', biome: 'mouth', night: true,
      tint: [10, 25, 70, 0.48], col: '#cfdde8', music: { root: 62, mode: 'maj' },
      events: [
        { at: 200, tip: 'Boat lamps. The light pulls them up into the nets.' },
        { at: 320, lamp: 0.3, span: 900 },
        { at: 700, strays: 3, x: 0.72 },
        { at: 1150, lamp: 0.74, span: 800 },
        { at: 1350, strays: 3, x: 0.4 },
        { at: 1700, strays: 3, x: 0.5 },
        { at: 1950, tip: 'Nearly home.' },
        { at: 2150, home: true },
      ],
    },
  ];

  const TOGETHER = [
    {
      name: 'The Estuary', when: 'dawn', biome: 'estuary',
      tint: [255, 190, 150, 0.12], music: { root: 62, mode: 'maj' },
      events: [
        { at: 120, tip: 'Hold, and they all gather. Let go, and they all sing.' },
        { at: 1500, home: true },
      ],
    },
  ];

  // kind: what you lead. cruise: how fast the world goes by. start: how many set out.
  const MOVES = {
    air: { id: 'air', no: 'I', title: 'Air', who: 'starlings', kind: 'bird', legs: AIR, cruise: 74, start: 20, col: '#221c1e',
      lost: 'The sky is quiet.', homeKicker: 'sunrise · the estuary' },
    land: { id: 'land', no: 'II', title: 'Land', who: 'wild horses', kind: 'horse', legs: LAND, cruise: 60, start: 10, col: '#3a2a22',
      lost: 'The moor is empty.', homeKicker: 'sunset · the saltmarsh' },
    water: { id: 'water', no: 'III', title: 'Water', who: 'a shoal of herring', kind: 'fish', legs: WATER, cruise: 76, start: 24, col: '#1c303c',
      lost: 'The water is still.', homeKicker: 'night · the river mouth' },
    together: { id: 'together', no: 'IV', title: 'Together', who: 'all three, at the estuary', kind: 'all', legs: TOGETHER, cruise: 36, start: 0, col: '#221c1e',
      lost: '', homeKicker: 'dawn · the estuary' },
  };

  let MV = MOVES.air, LEGS = AIR, TOTAL = AIR.length * LEG, RIVERS = [];
  function use(id) {
    MV = MOVES[id]; LEGS = MV.legs; TOTAL = LEGS.length * LEG;
    // rivers are painted into the ground, so their places are fixed here
    RIVERS = [];
    LEGS.forEach((L, li) => { for (const e of L.events) if (e.river) RIVERS.push({ from: li * LEG + e.at, to: li * LEG + e.at + e.river, dir: e.dir, force: e.force }); });
    return MV;
  }

  function legAt(d) { return Math.max(0, Math.min(LEGS.length - 1, Math.floor(d / LEG))); }

  // the estuary's braided channels, shared by the painter and by fish who must stay in them
  function channels(d) {
    const out = [];
    for (let c = 0; c < 4; c++) {
      const base = 40 + c * 105;
      out.push({ x: base + (noise1(d / 200, c + 11) - 0.5) * 120, w: 8 + noise1(d / 260, c + 31) * 26 });
    }
    return out;
  }

  /* ---------- ground painting (one chunk at a time) ---------- */
  const CH = 512; // chunk height in units

  const PAINT = {
    reeds(g, k, r) {
      g.fillStyle = '#69623f'; g.fillRect(0, 0, W, CH);
      // water channels meandering up the marsh
      for (let c = 0; c < 3; c++) {
        const base = 60 + c * 140, wv = (d) => 18 + noise1(d / 220, c + 21) * 26;
        g.beginPath();
        for (let y = -16; y <= CH + 16; y += 8) {
          const d = k * CH + (CH - y);
          const x = base + (noise1(d / 160, c + 3) - 0.5) * 140;
          y === -16 ? g.moveTo(x - wv(d), y) : g.lineTo(x - wv(d), y);
        }
        for (let y = CH + 16; y >= -16; y -= 8) {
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
        for (let y = -16; y <= CH + 16; y += 8) { const d = k * CH + (CH - y); const x = base + (noise1(d / 200, c + 11) - 0.5) * 120; y > -16 ? g.lineTo(x - wv(d), y) : g.moveTo(x - wv(d), y); }
        for (let y = CH + 16; y >= -16; y -= 8) { const d = k * CH + (CH - y); const x = base + (noise1(d / 200, c + 11) - 0.5) * 120; g.lineTo(x + wv(d), y); }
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

    /* ---------- land ---------- */
    moor(g, k, r) {
      g.fillStyle = '#7b7650'; g.fillRect(0, 0, W, CH);
      // heather and grass in drifts, built from many small marks
      for (let i = 0; i < 22; i++) {
        const cx = r() * W, cy = r() * CH, rr = 20 + r() * 45, heather = r() < 0.55;
        for (let j = 0; j < 140; j++) {
          const a = r() * 6.28, d = Math.pow(r(), 0.7) * rr, x = cx + Math.cos(a) * d * 1.3, y = cy + Math.sin(a) * d;
          g.fillStyle = heather ? (r() < 0.5 ? 'rgba(122,78,110,0.45)' : 'rgba(96,66,88,0.4)') : (r() < 0.5 ? 'rgba(150,148,92,0.4)' : 'rgba(95,104,62,0.45)');
          g.fillRect(x, y, 2 + r() * 2, 1.5 + r() * 1.5);
        }
      }
      for (let i = 0; i < 260; i++) {
        const x = r() * W, y = r() * CH;
        g.strokeStyle = r() < 0.5 ? 'rgba(150,150,95,0.5)' : 'rgba(85,92,55,0.5)'; g.lineWidth = 1.1;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 4); g.stroke();
      }
      // gorse in flower
      for (let i = 0; i < 26; i++) {
        const x = r() * W, y = r() * CH;
        g.fillStyle = 'rgba(70,82,40,0.7)'; g.beginPath(); g.arc(x, y, 4 + r() * 4, 0, 7); g.fill();
        g.fillStyle = 'rgba(232,196,70,0.8)';
        for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(x + (r() - 0.5) * 8, y + (r() - 0.5) * 8, 1.2, 0, 7); g.fill(); }
      }
      // a sheep track winding up the hill
      g.strokeStyle = 'rgba(205,190,150,0.45)'; g.lineWidth = 3;
      g.beginPath();
      for (let y = 0; y <= CH; y += 12) { const d = k * CH + (CH - y); const x = 200 + (noise1(d / 330, 41) - 0.5) * 280; y ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
      for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,64,40,0.35)' : 'rgba(170,165,120,0.3)'; g.fillRect(r() * W, r() * CH, 1.5, 1.5); }
    },
    forest(g, k, r) {
      g.fillStyle = '#4c5a33'; g.fillRect(0, 0, W, CH);
      // dapple: sun through leaves, soft-edged, placed in world space so chunks meet cleanly
      const a0 = k * CH;
      for (let j = Math.floor((a0 - 80) / 9); j <= Math.ceil((a0 + CH + 80) / 9); j++) {
        const q = rng(j * 17 + 3);
        const x = q() * W, y = CH - (j * 9 + q() * 9 - a0), rr = 14 + q() * 34;
        const rg = g.createRadialGradient(x, y, 1, x, y, rr);
        rg.addColorStop(0, q() < 0.55 ? 'rgba(25,35,15,0.28)' : 'rgba(185,190,100,0.16)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      // leaf litter and ferns
      for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,110,50,0.45)' : 'rgba(110,80,40,0.4)'; g.fillRect(r() * W, r() * CH, 2, 1.4); }
      for (let i = 0; i < 40; i++) {
        const x = r() * W, y = r() * CH;
        g.strokeStyle = 'rgba(110,150,70,0.6)'; g.lineWidth = 1.4;
        for (let j = 0; j < 6; j++) { const a = j / 6 * 6.28 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); }
      }
      // the wood proper, crowding the left edge
      for (let j = Math.floor((a0 - 60) / 36); j <= Math.ceil((a0 + CH + 60) / 36); j++) {
        const q = rng(j * 29 + 11);
        const y = CH - (j * 36 + q() * 20 - a0), x = q() * 34, rr = 22 + q() * 18;
        g.fillStyle = '#26331c'; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
        g.fillStyle = 'rgba(120,150,70,0.3)'; g.beginPath(); g.arc(x - rr * 0.25, y - rr * 0.3, rr * 0.5, 0, 7); g.fill();
      }
    },
    river(g, k, r) {
      g.fillStyle = '#6e7c44'; g.fillRect(0, 0, W, CH);
      for (let i = 0; i < 200; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(150,160,80,0.5)' : 'rgba(80,95,50,0.5)'; g.lineWidth = 1.2; const x = r() * W, y = r() * CH; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 5, y - 5); g.stroke(); }
      const a = k * CH, b = (k + 1) * CH;
      for (const rv of RIVERS) {
        if (rv.to < a - 40 || rv.from > b + 40) continue;
        // chunk-local y of a distance
        const Y = (d) => CH - (d - a);
        const top = (x) => Y(rv.to) + Math.sin(x / 47 + rv.from) * 9 + Math.sin(x / 13) * 3;
        const bot = (x) => Y(rv.from) + Math.sin(x / 53 + rv.to) * 9 + Math.sin(x / 17) * 3;
        // gravel banks
        g.fillStyle = '#a49473';
        g.beginPath(); g.moveTo(0, top(0) - 10);
        for (let x = 0; x <= W; x += 10) g.lineTo(x, top(x) - 10);
        for (let x = W; x >= 0; x -= 10) g.lineTo(x, bot(x) + 10);
        g.closePath(); g.fill();
        // water
        const gr = g.createLinearGradient(0, Y(rv.to), 0, Y(rv.from));
        gr.addColorStop(0, '#5a8790'); gr.addColorStop(0.5, '#3c6772'); gr.addColorStop(1, '#5a8790');
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(0, top(0));
        for (let x = 0; x <= W; x += 10) g.lineTo(x, top(x));
        for (let x = W; x >= 0; x -= 10) g.lineTo(x, bot(x));
        g.closePath(); g.fill();
        // the flow, drawn as streaks along the current
        const rr = rng(rv.from);
        for (let i = 0; i < 60; i++) {
          const x = rr() * W, y = Y(rv.to) + rr() * (rv.to - rv.from), l = 14 + rr() * 30;
          g.strokeStyle = 'rgba(220,235,235,' + (0.12 + rr() * 0.18) + ')'; g.lineWidth = 1.3;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rv.dir * l / 2, y - 2, x + rv.dir * l, y); g.stroke();
        }
      }
    },
    /* ---------- water: the seabed seen through the sea ---------- */
    shallows(g, k, r) {
      g.fillStyle = '#d6c69c'; g.fillRect(0, 0, W, CH);
      // ripple marks in the sand
      g.lineWidth = 2;
      for (let y = 6; y < CH; y += 11 + r() * 5) {
        g.strokeStyle = `rgba(150,128,88,${0.08 + r() * 0.12})`;
        g.beginPath();
        const ph = r() * 9, x0 = r() * W * 0.6, x1 = x0 + 60 + r() * 220;
        for (let x = x0; x <= x1; x += 8) { const yy = y + Math.sin(x / (14 + (y % 7)) + ph) * 3; x > x0 ? g.lineTo(x, yy) : g.moveTo(x, yy); }
        g.stroke();
      }
      // seagrass meadows
      for (let i = 0; i < 9; i++) {
        const cx = r() * W, cy = r() * CH, rr = 20 + r() * 40;
        for (let j = 0; j < 70; j++) {
          const a = r() * 6.28, d = Math.sqrt(r()) * rr, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.7;
          g.strokeStyle = r() < 0.5 ? 'rgba(70,120,60,0.7)' : 'rgba(110,150,70,0.6)'; g.lineWidth = 1.6;
          g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - 5, x + (r() - 0.3) * 8, y - 10); g.stroke();
        }
      }
      for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? 'rgba(250,240,225,0.7)' : 'rgba(170,120,110,0.6)'; g.beginPath(); g.arc(r() * W, r() * CH, 1 + r() * 1.5, 0, 7); g.fill(); }
    },
    reef(g, k, r) {
      g.fillStyle = '#bfb08a'; g.fillRect(0, 0, W, CH);
      for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(120,100,70,0.2)'; g.fillRect(r() * W, r() * CH, 2, 2); }
      // small coral and sponges as decoration (the big heads are obstacles)
      const cols = ['#e08c6e', '#d9b25a', '#b77aa6', '#7fb7a5', '#e6c3a0', '#c45f5f'];
      // low and muted, so the big heads (the ones that matter) stand out
      g.globalAlpha = 0.45;
      for (let i = 0; i < 18; i++) {
        const x = r() * W, y = r() * CH, rr = 4 + r() * 6, c = cols[(r() * cols.length) | 0];
        g.fillStyle = 'rgba(60,50,40,0.25)'; g.beginPath(); g.arc(x + 2, y + 3, rr, 0, 7); g.fill();
        g.fillStyle = c;
        for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(x + (r() - 0.5) * rr, y + (r() - 0.5) * rr, rr * (0.35 + r() * 0.3), 0, 7); g.fill(); }
      }
      g.globalAlpha = 1;
      // sea fans
      for (let i = 0; i < 8; i++) {
        const x = r() * W, y = r() * CH;
        g.strokeStyle = 'rgba(160,70,120,0.6)'; g.lineWidth = 1;
        for (let j = 0; j < 9; j++) { const a = -2.4 + j * 0.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); }
      }
    },
    blue(g, k, r) {
      const gr = g.createLinearGradient(0, 0, W, 0);
      gr.addColorStop(0, '#1a4a74'); gr.addColorStop(0.5, '#1f5682'); gr.addColorStop(1, '#194670');
      g.fillStyle = gr; g.fillRect(0, 0, W, CH);
      // the deep is not flat: slow mottling far below, placed in world space so chunks meet cleanly
      const a = k * CH;
      for (let j = Math.floor((a - 110) / 26); j <= Math.ceil((a + CH + 110) / 26); j++) {
        const q = rng(j * 13 + 7);
        const x = q() * W, y = CH - (j * 26 + q() * 26 - a), rr = 30 + q() * 70;
        const rg = g.createRadialGradient(x, y, 1, x, y, rr);
        rg.addColorStop(0, q() < 0.5 ? 'rgba(10,30,60,0.35)' : 'rgba(60,120,170,0.18)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
    },
    mouth(g, k, r) {
      g.fillStyle = '#43524c'; g.fillRect(0, 0, W, CH);
      // silt ribbons the river lays down
      for (let c = 0; c < 6; c++) {
        g.strokeStyle = 'rgba(120,120,95,0.3)'; g.lineWidth = 10 + c * 2;
        g.beginPath();
        for (let y = 0; y <= CH; y += 10) { const d = k * CH + (CH - y); const x = 30 + c * 68 + (noise1(d / 240, c + 51) - 0.5) * 70; y ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
      }
      for (let i = 0; i < 30; i++) {
        const x = r() * W, y = r() * CH;
        g.strokeStyle = 'rgba(80,110,70,0.6)'; g.lineWidth = 1.5;
        for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x + j * 2, y); g.quadraticCurveTo(x + j * 2 + 4, y - 8, x + j * 2 + 1, y - 16); g.stroke(); }
      }
      for (let i = 0; i < 20; i++) { g.fillStyle = 'rgba(30,36,34,0.5)'; g.beginPath(); g.ellipse(r() * W, r() * CH, 4 + r() * 8, 3 + r() * 5, r() * 3, 0, 7); g.fill(); }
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
    const rocks = [], strays = [], spawns = [], tips = [], gusts = [], storms = [], lights = [], valleys = [], rivers = [];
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
        if (e.pred) spawns.push({ d, kind: 'pred', side: e.pred });
        const kind = L.rock || 'stack';
        if (e.rocks === 'gap' && kind === 'wall') {
          // a drystone wall with one gate: stones packed close in a gently bowed line
          const gx = e.gap * W, gw = e.w, bow = (r() - 0.5) * 30;
          for (let x = 4; x < W; x += 15) {
            if (Math.abs(x - gx) < gw / 2) continue;
            rocks.push({ x, y: -(d + Math.sin(x / W * Math.PI) * bow + (r() - 0.5) * 4), r: 9 + r() * 2, kind });
          }
        } else if (e.rocks === 'gap') {
          const gx = e.gap * W, gw = e.w;
          // a row of stacks with one way through
          for (let x = 10; x < W; x += 34 + r() * 10) {
            if (Math.abs(x - gx) < gw / 2 + 14) continue;
            rocks.push({ x, y: -(d + (r() - 0.5) * 26), r: 15 + r() * 9, kind });
          }
        }
        if (e.rocks === 'scatter') {
          for (let i = 0; i < e.n; i++) rocks.push({ x: 40 + r() * (W - 80), y: -(d + r() * e.span), r: (kind === 'tree' ? 13 : 12) + r() * (kind === 'tree' ? 7 : 10), kind });
        }
        if (e.lighthouse) lights.push({ kind: 'beam', x: e.lighthouse * W, y: -(d + e.span * 0.55), from: d, to: d + e.span, ang: 2.4, speed: 0.75, range: 300, half: 0.2 });
        if (e.storm) storms.push({ from: d, to: d + e.storm, kind: 'bolt' });
        if (e.dive) storms.push({ from: d, to: d + e.dive, kind: 'dive' });
        if (e.lamp) lights.push({ kind: 'lamp', x: e.lamp * W, y: -(d + e.span * 0.5), from: d, to: d + e.span, range: 230 });
        if (e.river) rivers.push({ from: d, to: d + e.river, dir: e.dir, force: e.force });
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
        rocks.push({ x: centre - half - 14 - r() * 18, y: -d, r: 16 + r() * 8, crag: true, kind: 'crag' });
        rocks.push({ x: centre + half + 14 + r() * 18, y: -d, r: 16 + r() * 8, crag: true, kind: 'crag' });
      }
    }
    rocks.sort((p, q) => q.y - p.y);
    return { rocks, strays, spawns, tips, gusts, storms, lights, rivers, home };
  }

  window.World = {
    W, LEG, CH, MOVES, use, legAt, paintChunk, build, rng, noise1, channels,
    get MV() { return MV; }, get LEGS() { return LEGS; }, get TOTAL() { return TOTAL; },
  };
})();
