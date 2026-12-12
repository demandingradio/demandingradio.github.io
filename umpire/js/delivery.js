// Umpire's Call — ball physics, delivery generation and the LBW law.
// Pitch frame: x = across (positive = umpire's right), y = up, d = distance
// down the pitch from the bowler's stumps (0) to the striker's stumps (20.12).
'use strict';

const LBW = (() => {
  const G = 9.81;
  const R = 0.036;          // ball radius
  const SH = 0.1143;        // half width of the stumps (outer edges)
  const SHT = 0.711;        // stump height (bottom of the bails)
  const STUMP_D = 20.12;
  const POP_D = 18.90;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- flight ----------
  // Air drag is modelled as a constant deceleration along the pitch (a ≈ k·v²), so a
  // 140 km/h ball arrives about 10% slower, like the real thing. Times along the pitch
  // come from solving d = v·t − ½·a·t².
  const DRAG_K = 0.0032;
  const tFor = (v, a, dist) => { const disc = Math.max(0, v * v - 2 * a * dist); return (v - Math.sqrt(disc)) / a; };

  function simulate(p) {
    const vd = p.speed * 0.985;
    const a = DRAG_K * vd * vd;
    const T = tFor(vd, a, p.P.d - p.R.d);
    const vdB = vd - a * T;
    const vy0 = (R - p.R.y + 0.5 * G * T * T) / T;
    const vx0 = (p.P.x - p.R.x - 0.5 * p.swing * T * T) / T;
    const vyB = vy0 - G * T;
    const vx1 = vx0 + p.swing * T + p.dev;
    const vd1 = vdB * p.retain;
    const a1 = DRAG_K * vd1 * vd1;
    const vy1 = -vyB * p.e;
    const s = { p, T, vd, a, vy0, vx0, vx1, vd1, a1, vy1 };
    s.post = (tau) => ({ x: p.P.x + vx1 * tau, y: Math.max(R, R + vy1 * tau - 0.5 * G * tau * tau), d: p.P.d + vd1 * tau - 0.5 * a1 * tau * tau });
    s.tauFor = (d) => tFor(vd1, a1, d - p.P.d);       // time after the bounce to reach d
    const tauI = s.tauFor(p.dImp);
    s.imp = s.post(tauI);
    s.tImpTrue = T + tauI;
    const tauS = s.tauFor(STUMP_D);
    s.stp = s.post(tauS);
    s.tStumps = T + tauS;
    s.arriveKph = (vd1 - a1 * tauI) * 3.6;

    // optional inside edge: a small kink a few cm before the pad
    if (p.edge) {
      const dE = p.dImp - 0.24;
      const tauE = s.tauFor(dE);
      const e = s.post(tauE);
      const vyE = vy1 - G * tauE;
      s.edgeAt = { ...e, t: T + tauE };
      s.evx = vx1 + p.edgeDx;
      s.evd = (vd1 - a1 * tauE) * 0.82;
      s.evy = vyE * 0.75;
      const tau2 = (p.dImp - dE) / s.evd;
      s.padHit = { x: e.x + s.evx * tau2, y: Math.max(R, e.y + s.evy * tau2 - 0.5 * G * tau2 * tau2), d: p.dImp };
      s.tImp = s.edgeAt.t + tau2;
    } else {
      s.padHit = s.imp;
      s.tImp = s.tImpTrue;
    }
    return s;
  }

  // Position of the ball t seconds after release (live path, up to the pad)
  function pos(s, t) {
    const p = s.p;
    if (t <= s.T) {
      return { x: p.R.x + s.vx0 * t + 0.5 * p.swing * t * t, y: p.R.y + s.vy0 * t - 0.5 * G * t * t, d: p.R.d + s.vd * t - 0.5 * s.a * t * t };
    }
    if (s.edgeAt && t > s.edgeAt.t) {
      const tt = t - s.edgeAt.t, e = s.edgeAt;
      return { x: e.x + s.evx * tt, y: Math.max(R, e.y + s.evy * tt - 0.5 * G * tt * tt), d: e.d + s.evd * tt };
    }
    return s.post(t - s.T);
  }

  // ---------- the law ----------
  function classify(s) {
    const p = s.p, L = p.L;
    const c = { bat: !!p.edge, shot: !!p.shot };
    const pxl = p.P.x * L;
    c.pitch = pxl > SH + R ? 'leg' : (pxl < -(SH + R) ? 'off' : 'inline');
    const ax = Math.abs(s.imp.x);
    c.impSide = s.imp.x * L > 0 ? 'leg' : 'off';
    c.impact = ax <= SH ? 'inline' : (ax <= SH + R ? 'uc' : 'outside');
    const sx = Math.abs(s.stp.x), sy = s.stp.y;
    c.wickets = (sx <= SH && sy <= SHT) ? 'hitting' : ((sx <= SH + R && sy <= SHT + R) ? 'uc' : 'missing');
    c.missWhy = sy > SHT + R ? 'over' : (s.stp.x * L > 0 ? 'leg' : 'off');
    // does the impact matter? outside off with no shot offered still counts
    c.impactCounts = !(c.impSide === 'off' && !c.shot);

    const pitchM = (SH + R) - pxl;
    const impM = c.impactCounts ? SH - ax : 1;
    const wkM = Math.min(SH - sx, SHT - sy);

    const impactFails = c.impactCounts && c.impact === 'outside';
    const impactUC = c.impactCounts && c.impact === 'uc';
    const otherwiseOut = c.pitch !== 'leg' && !impactFails && c.wickets !== 'missing';

    if (c.bat) { c.truth = 'NOT OUT'; c.reason = 'bat'; }
    else if (c.pitch === 'leg') { c.truth = 'NOT OUT'; c.reason = 'pitch'; }
    else if (impactFails) { c.truth = 'NOT OUT'; c.reason = 'impact'; }
    else if (c.wickets === 'missing') { c.truth = 'NOT OUT'; c.reason = 'wickets'; }
    else if (impactUC || c.wickets === 'uc') { c.truth = 'UC'; c.reason = 'uc'; }
    else { c.truth = 'OUT'; c.reason = c.impactCounts ? 'out' : 'pad'; }
    c.otherwiseOut = otherwiseOut && !impactUC && c.wickets === 'hitting';

    // how close was it? (metres; small = hard)
    if (c.truth === 'OUT') c.close = Math.min(pitchM, impM, wkM);
    else if (c.truth === 'UC') c.close = 0;
    else if (c.reason === 'bat') c.close = 0.03 + Math.abs(p.edgeDx) * 0.1;
    else {
      const fails = [];
      if (c.pitch === 'leg') fails.push(-pitchM);
      if (impactFails) fails.push(-impM);
      if (c.wickets === 'missing') fails.push(sy > SHT + R ? (sy - SHT) : (sx - SH));
      c.close = Math.max(...fails);
    }
    c.pitchM = pitchM; c.impM = impM; c.wkM = wkM;
    return c;
  }

  // ---------- generation ----------
  // One level only: Test match conditions.
  const LEVELS = {
    test: { name: 'Test', timeScale: 1.0, close: [0.0, 0.07], replays: 0, lhb: 0.35, edge: [0.15, 0.35] },
  };

  function overPlan() {
    return shuffle(['out', pick(['out', 'pad']), 'leg', 'miss', pick(['bat', 'impact']), 'uc']);
  }

  function matches(cat, c) {
    switch (cat) {
      case 'out': return c.truth === 'OUT' && c.reason === 'out';
      case 'pad': return c.truth === 'OUT' && c.reason === 'pad';
      case 'leg': return c.reason === 'pitch' && c.wickets !== 'missing' && !(c.impactCounts && c.impact === 'outside');
      case 'miss': return c.reason === 'wickets' && c.impact === 'inline';
      case 'impact': return c.reason === 'impact' && c.wickets !== 'missing';
      case 'bat': return c.bat && c.otherwiseOut;
      case 'uc': return c.truth === 'UC';
    }
    return false;
  }

  // bowler: {type:'pace'|'spin', spin:'off'|'leg', side:'over'|'round', R:{x,y,d}}
  function sampleParams(bowler, L, cat, lv) {
    const pace = bowler.type === 'pace';
    const p = { R: bowler.R, L };
    p.speed = pace ? rand(33.5, 40) : rand(20.5, 24.5);
    p.P = { x: rand(-0.6, 0.6), d: pace ? rand(13.0, 17.4) : rand(14.6, 17.4) };
    if (pace) {
      p.swing = rand(-2.4, 2.4);
      p.dev = rand(-0.9, 0.9);
      p.e = rand(0.42, 0.52); p.retain = 0.93;
    } else {
      p.swing = rand(-0.7, 0.7);
      p.dev = (bowler.spin === 'off' ? 1 : -1) * rand(0.25, 2.1);
      p.e = rand(0.46, 0.55); p.retain = 0.9;
    }
    p.front = !pace || p.P.d > 15.6 || Math.random() < 0.25;
    p.dImp = p.front ? rand(17.6, 18.55) : rand(19.0, 19.45);
    if (p.dImp < p.P.d + 0.7) p.dImp = p.P.d + 0.7;
    p.shot = cat === 'pad' ? false : (cat === 'impact' || cat === 'bat') ? true : Math.random() < 0.72;
    p.edge = cat === 'bat';
    p.edgeDx = p.edge ? -L * rand(lv.edge[0], lv.edge[1]) * (Math.random() < 0.5 ? 1 : -0.6) : 0;
    p.batGap = rand(0.12, 0.2);
    return p;
  }

  function generate(bowler, L, cat, level) {
    const lv = LEVELS[level];
    let best = null;
    for (let i = 0; i < 25000; i++) {
      const p = sampleParams(bowler, L, cat, lv);
      const s = simulate(p);
      const iy = s.padHit.y, ixl = s.padHit.x * L;
      if (iy < 0.1 || iy > 0.55) continue;
      if (ixl < -0.38 || ixl > 0.55) continue;
      const c = classify(s);
      if (!matches(cat, c)) continue;
      const okClose = c.close >= lv.close[0] && c.close <= lv.close[1];
      if (cat === 'uc' || okClose) return { p, s, c, cat };
      if (!best) best = { p, s, c, cat };
    }
    if (best || cat !== 'out') return best;
    // last resort: any valid delivery
    for (;;) {
      const p = sampleParams(bowler, L, 'out', lv);
      const s = simulate(p);
      if (s.padHit.y < 0.1 || s.padHit.y > 0.55) continue;
      return { p, s, c: classify(s), cat: 'any' };
    }
  }

  // Some categories are physically impossible for some bowler/batter combos
  // (an off-spinner can't pitch outside a right-hander's leg stump and turn back in).
  function generateBall(bowler, L, cat, level) {
    const order = [cat, 'miss', 'out', 'pad', 'bat'];
    for (const c of order) {
      for (const hand of [L, -L]) {
        if (hand !== L && LBW_LEVELS_NO_LHB(level)) continue;
        const r = generate(bowler, hand, c, level);
        if (r) { r.L = hand; return r; }
      }
    }
    const r = generate(bowler, L, 'out', level); r.L = L; return r;
  }
  const LBW_LEVELS_NO_LHB = (level) => LEVELS[level].lhb === 0;

  function explain(c) {
    const out = [];
    if (c.reason === 'bat') return 'Inside edge! Bat hit the ball before the pad, so it can never be LBW.';
    if (c.reason === 'pitch') return 'Pitched outside leg stump. A ball pitching outside leg can never be LBW, wherever it goes next.';
    if (c.reason === 'impact') return 'Hit the pad outside the line of ' + (c.impSide === 'off' ? 'off stump while playing a shot' : 'leg stump') + '. Not out.';
    if (c.reason === 'wickets') return c.missWhy === 'over' ? 'Bounce took it over the top of the stumps. Not out.' : ('Would have missed ' + c.missWhy + ' stump. Not out.');
    if (c.reason === 'uc') return "Umpire's Call: only clipping" + (c.wickets === 'uc' ? ' the stumps' : ' the line') + '. Too close to overturn, so either decision stands.';
    if (c.reason === 'pad') return 'Hit outside off, but the batter offered no shot, so it still counts. In line enough, hitting the stumps: OUT.';
    return 'Pitched in line, hit in line, and hitting the stumps. Plumb. OUT.';
  }

  return { G, R, SH, SHT, STUMP_D, POP_D, LEVELS, simulate, pos, classify, generate, generateBall, overPlan, explain, rand, pick };
})();
