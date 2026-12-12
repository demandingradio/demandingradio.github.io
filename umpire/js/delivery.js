// Umpire's Call — ball physics, delivery generation and the LBW law.
// Pitch frame: x = across (positive = umpire's right), y = up, d = distance
// down the pitch from the bowler's stumps (0) to the striker's stumps (20.12).
'use strict';

const LBW = (() => {
  const G = 9.81;
  const R = 0.036;          // ball radius
  const SH = 0.1143;        // half width of the stumps (outer edges)
  const SHT = 0.711;        // stump height (top of the stumps)
  // ICC wicket zone for LBW reviews: outer edges of the stumps up to the TOP of the bails
  // (raised from the bottom of the bails in 2021). Bails sit up to 12.7 mm above the stumps.
  const ZT = SHT + 0.0127;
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
  // The bounce, tuned to published pitch research (James, Carré & Haake; county pitch testing):
  // - The ball leaves the pitch at a fixed share of the angle it came in at: about 52% on a
  //   low-bouncing pitch, 72% on a bouncy one. This is a good Test pitch, so about two thirds,
  //   with only a tiny ball-to-ball wobble: the same length always behaves the same way.
  // - A seam delivery slides through the bounce, so friction takes speed off in proportion to
  //   how hard it is pressed into the pitch: steep (short) balls hold up, full balls skid on.
  // - Turn comes from sideways friction, which also costs speed: big turners slow more.
  // - Spinners' topspin makes the ball dip (extra downward pull), so it lands steeper.
  const REBOUND = { pace: 0.68, spin: 0.70, wobble: 0.015 };   // +5% on the research middle: a bouncy Test deck
  const FRICTION_K = { pace: 0.45, spin: 0.32 };   // speed lost along the line per unit of tan(landing angle)
  const TURN_COST = 0.6;        // speed lost along the line per m/s of sideways change at the bounce
  const LENGTH = { pace: [10.5, 18.4], spin: [12.5, 18.3] };   // pitching distance from the bowler's stumps
  const tFor = (v, a, dist) => { const disc = Math.max(0, v * v - 2 * a * dist); return (v - Math.sqrt(disc)) / a; };

  function simulate(p) {
    const vd = p.speed * 0.985;
    const a = DRAG_K * vd * vd;
    const T = tFor(vd, a, p.P.d - p.R.d);
    const vdB = vd - a * T;
    const g1 = G + (p.dip || 0);                       // gravity plus topspin dip, before the bounce
    const vy0 = (R - p.R.y + 0.5 * g1 * T * T) / T;
    const vx0 = (p.P.x - p.R.x - 0.5 * p.swing * T * T) / T;
    const vyB = vy0 - g1 * T;
    const vx1 = vx0 + p.swing * T + p.dev;
    const vd1 = vdB * p.retain;
    const a1 = DRAG_K * vd1 * vd1;
    const vy1 = -vyB * p.e;
    const s = { p, T, vd, a, g1, vy0, vx0, vx1, vd1, a1, vy1, vdB, vyB };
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
      const dE = p.dImp - (p.edgeGap || 0.24);
      const tauE = s.tauFor(dE);
      const e = s.post(tauE);
      const vyE = vy1 - G * tauE;
      s.edgeAt = { ...e, t: T + tauE };
      s.evx = vx1 + p.edgeDx;
      const k = p.nickK || 0.5;                      // 0 = feather, 1 = thick inside edge
      s.evd = (vd1 - a1 * tauE) * (0.95 - 0.25 * k);
      s.evy = vyE * (0.88 - 0.3 * k);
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
      return { x: p.R.x + s.vx0 * t + 0.5 * p.swing * t * t, y: p.R.y + s.vy0 * t - 0.5 * s.g1 * t * t, d: p.R.d + s.vd * t - 0.5 * s.a * t * t };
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
    const c = { bat: !!p.edge, shot: !!p.shot, lateBat: !!p.lateBat };
    const pxl = p.P.x * L;
    // ICC DRS protocol: pitching is judged by the CENTRE of the ball against the line of the
    // outside edges of the stumps (no umpire's call for pitching)
    c.pitch = pxl > SH ? 'leg' : (pxl < -SH ? 'off' : 'inline');
    const ax = Math.abs(s.imp.x);
    c.impSide = s.imp.x * L > 0 ? 'leg' : 'off';
    c.impact = ax <= SH ? 'inline' : (ax <= SH + R ? 'uc' : 'outside');
    const sx = Math.abs(s.stp.x), sy = s.stp.y;
    c.wickets = (sx <= SH && sy <= ZT) ? 'hitting' : ((sx <= SH + R && sy <= ZT + R) ? 'uc' : 'missing');
    c.missWhy = sy > ZT + R ? 'over' : (s.stp.x * L > 0 ? 'leg' : 'off');
    // does the impact matter? outside off with no shot offered still counts
    c.impactCounts = !(c.impSide === 'off' && !c.shot);

    const pitchM = SH - pxl;
    const impM = c.impactCounts ? SH - ax : 1;
    const wkM = Math.min(SH - sx, ZT - sy);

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
      if (c.wickets === 'missing') fails.push(sy > ZT + R ? (sy - ZT) : (sx - SH));
      c.close = Math.max(...fails);
    }
    c.pitchM = pitchM; c.impM = impM; c.wkM = wkM;
    return c;
  }

  // ---------- generation ----------
  // Balls are built backwards. First choose where the ball would hit (or miss) the stumps,
  // and the line at impact (or where it pitched). Then solve for the swing, seam movement
  // and bounce that produce it, and keep the ball only if every number is something a real
  // bowler could do. That spreads deliveries over the whole face of the stumps and around it:
  // shooters, balls clipping the bails, ones just over the top and ones just past the edges.
  const LEVELS = {
    test: { name: 'Test', timeScale: 1.0, lhb: 0.35 },
  };

  const TYPES_EASY = ['out', 'out', 'out', 'miss', 'miss', 'leg', 'leg', 'impact', 'bat', 'bat'];
  const TYPES_HARD = ['out', 'out', 'out', 'miss', 'miss', 'leg', 'impact', 'uc', 'uc', 'bat', 'bat', 'pad', 'padbat'];

  // Each over has 3 easy balls, 1 random and 2 hard, in a random order.
  function overPlan() {
    for (let tries = 0; tries < 50; tries++) {
      const plan = [];
      for (let i = 0; i < 3; i++) plan.push({ diff: 'easy', type: pick(TYPES_EASY) });
      const rd = pick(['easy', 'medium', 'hard']);
      plan.push({ diff: rd, type: pick(rd === 'hard' ? TYPES_HARD : TYPES_EASY), random: true });
      for (let i = 0; i < 2; i++) plan.push({ diff: 'hard', type: pick(TYPES_HARD) });
      const n = {}; plan.forEach((b) => { n[b.type] = (n[b.type] || 0) + 1; });
      if (Object.values(n).some((v) => v > 2)) continue;           // keep the over varied
      if ((n.bat || 0) > 1 || (n.pad || 0) > 1 || (n.padbat || 0) > 1) continue;            // one inside edge / no-shot trap at most
      const outs = plan.filter((b) => ['out', 'pad', 'uc', 'padbat'].includes(b.type)).length;
      if (outs < 1 || outs > 4) continue;                          // something to give, something to turn down
      return shuffle(plan);
    }
    return shuffle([{ diff: 'easy', type: 'out' }, { diff: 'easy', type: 'miss' }, { diff: 'easy', type: 'leg' },
      { diff: 'medium', type: 'out', random: true }, { diff: 'hard', type: 'uc' }, { diff: 'hard', type: 'miss' }]);
  }

  function matches(cat, c) {
    switch (cat) {
      case 'out': case 'padbat': return c.truth === 'OUT' && c.reason === 'out';
      case 'pad': return c.truth === 'OUT' && c.reason === 'pad';
      case 'leg': return c.reason === 'pitch' && c.wickets !== 'missing' && !(c.impactCounts && c.impact === 'outside');
      case 'miss': return c.reason === 'wickets' && c.impact === 'inline';
      case 'impact': return c.reason === 'impact' && c.wickets !== 'missing';
      case 'bat': return c.bat && c.otherwiseOut;
      case 'uc': return c.truth === 'UC';
    }
    return false;
  }

  // How far from the decision flipping (metres). Small = hard.
  function marginOf(c) {
    if (c.truth === 'UC') return 0;
    if (c.truth === 'OUT') return c.close;
    if (c.reason === 'pitch') return c.close;
    return c.close - R;               // impact / wickets: distance beyond the umpire's-call band
  }
  const BANDS = { easy: [0.06, 9], medium: [0.03, 0.09], hard: [0, 0.036] };

  // Where the ball should go, for a type and difficulty. sx/sy: at the stumps;
  // ix: line at impact; px: line where it pitched (give ix or px).
  function target(type, diff, L) {
    const band = diff === 'easy' ? [0.075, 0.22] : diff === 'hard' ? [0.003, 0.032] : [0.035, 0.075];
    const m = rand(band[0], band[1]);
    const inside = (mm) => rand(-(SH - mm), SH - mm);
    const lo = 0.045;                                  // a shooter, just off the ground
    const t = { shot: Math.random() < 0.7, edge: false, edgeDx: 0 };
    const anywhere = () => { t.sx = inside(0.008); t.sy = rand(lo, ZT - 0.008); };
    const sideSign = () => (Math.random() < 0.5 ? 1 : -1);
    switch (type) {
      case 'out':
      case 'bat': {
        if (type === 'bat' || diff === 'easy') {
          t.sx = inside(0.06); t.sy = rand(lo, ZT - 0.07); t.ix = inside(0.06);
        } else {
          anywhere(); t.ix = inside(0.02);
          const f = pick(['side', 'side', 'top', 'top', 'imp', 'pitch']);
          if (f === 'side') { t.sx = sideSign() * (SH - m); t.sy = rand(lo, ZT - 0.03); }
          else if (f === 'top') { t.sy = ZT - m; }
          else if (f === 'imp') t.ix = sideSign() * (SH - m);
          else { delete t.ix; t.px = L * (SH - m); }
        }
        if (type === 'bat') {
          t.shot = true; t.edge = true;
          // thick edges: big deflection, loud crack, well before the pad.
          // feathers: barely deflect, faint tick, a few centimetres before the pad.
          t.nickK = diff === 'easy' ? rand(0.75, 1) : diff === 'hard' ? rand(0, 0.25) : rand(0.35, 0.65);
          const mag = 0.05 + t.nickK * 0.37;
          t.edgeDx = -L * mag * (Math.random() < 0.5 ? 1 : -0.6);
          t.edgeGap = 0.07 + t.nickK * 0.3;
        }
        break;
      }
      case 'padbat':                                   // pad first, then bat: still out
        t.sx = inside(0.05); t.sy = rand(lo, ZT - 0.06); t.ix = inside(0.05); t.shot = true;
        t.lateBat = rand(0.02, 0.07); t.nickK = rand(0.3, 0.9);
        break;
      case 'miss': {
        t.ix = inside(0.02);
        const side = pick(['off', 'leg', 'over', 'over']);
        if (side === 'over') { t.sy = ZT + R + m; t.sx = rand(-(SH + 0.03), SH + 0.03); }
        else { t.sx = (side === 'leg' ? L : -L) * (SH + R + m); t.sy = rand(lo, ZT + 0.12); }
        break;
      }
      case 'leg':
        anywhere(); t.px = L * (SH + m);
        break;
      case 'impact':
        anywhere(); t.shot = true; t.ix = sideSign() * (SH + R + m);
        break;
      case 'pad':
        anywhere(); t.shot = false; t.ix = -L * (SH + R + rand(0.02, 0.14));
        break;
      case 'uc': {
        const f = pick(['side', 'top', 'imp']);
        const u = rand(0.004, R - 0.004);
        anywhere(); t.ix = inside(0.03);
        if (f === 'side') t.sx = sideSign() * (SH + u);
        else if (f === 'top') t.sy = ZT + u;
        else { t.ix = sideSign() * (SH + u); t.shot = true; }
        break;
      }
    }
    return t;
  }

  // Solve for a delivery that goes through the target. Returns null if no realistic one.
  // Height of the ball as it reaches the stumps, for a given length (speed, release and bounce fixed).
  // What happens at the bounce for a ball pitching Pd from the bowler's stumps.
  function bounceAt(p, Pd) {
    const g1 = G + (p.dip || 0);
    const vd = p.speed * 0.985, a = DRAG_K * vd * vd;
    const T = tFor(vd, a, Pd - p.R.d);
    const vdB = vd - a * T;
    const vyB = (R - p.R.y + 0.5 * g1 * T * T) / T - g1 * T;   // downward at landing (negative)
    const tanIn = -vyB / vdB;
    const retain = Math.max(0.7, Math.min(0.97, 1 - (p.dip ? FRICTION_K.spin : FRICTION_K.pace) * tanIn - TURN_COST * Math.abs(p.dev || 0) / vdB));
    // vertical: rebound angle = REBOUND × landing angle, i.e. vy1/vd1 = rebound · |vyB|/vdB
    return { T, vdB, vyB, tanIn, retain, e: p.rebound * retain };
  }
  function heightAt(p, Pd) {
    const b = bounceAt(p, Pd);
    const vd1 = b.vdB * b.retain, a1 = DRAG_K * vd1 * vd1;
    const tauS = tFor(vd1, a1, STUMP_D - Pd);
    return R - b.vyB * b.e * tauS - 0.5 * G * tauS * tauS;
  }
  // The fullest length that reaches height sy (scan from full to short, then refine).
  function lengthFor(p, sy, range) {
    const step = 0.15;
    let prevD = range[1], prevH = heightAt(p, prevD);
    if (prevH > sy) return null;                     // even the fullest ball is too high
    for (let d = range[1] - step; d >= range[0] - 1e-9; d -= step) {
      const h = heightAt(p, d);
      if (h >= sy) {
        let lo = d, hi = prevD;                        // height(lo) >= sy > height(hi)
        for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (heightAt(p, mid) >= sy) lo = mid; else hi = mid; }
        return (lo + hi) / 2;
      }
      prevD = d; prevH = h;
    }
    return null;                                       // this speed can't get it that high
  }

  // Each bowler has a stock ball. A quick swings it one way (away from or into the batter),
  // with now and then one that goes the other way. A spinner turns it about the same amount
  // each ball, with the odd one that skids on straight.
  // Every quick bowls outswingers, inswingers and wobble-seam balls; the stock sets which one
  // they lean on. Out-and-out fast bowlers (140-155 km/h) swing it a bit less than the
  // fast-medium swing bowlers (125-139 km/h), who live off movement.
  function makeStock(type, pace) {
    if (type === 'pace') {
      const fast = pace === 'fast';
      return { swing: Math.random() < 0.6 ? 'away' : 'in', swingMag: fast ? rand(0.6, 1.4) : rand(0.9, 1.9), seam: rand(0.35, 0.8) };
    }
    return { turn: rand(0.9, 1.8), drift: rand(-0.35, 0.35) };
  }

  function solveBall(bowler, L, t, variation) {
    const pace = bowler.type === 'pace';
    const p = { R: bowler.R, L };
    // release speed (what the speed gun shows): fast 140-155 km/h, fast-medium 125-139
    p.speed = !pace ? rand(20.5, 24.5) : bowler.pace === 'fast' ? rand(38.9, 43.0) : rand(34.7, 38.6);
    const st = bowler.stock;
    p.variation = st ? !!variation : false;
    if (st && pace) {
      // variation here is the kind of ball: 'out' (away from the batter), 'in' or 'wobble'
      const kind = typeof variation === 'string' ? variation : (st.swing === 'away' ? 'out' : 'in');
      p.kind = kind;
      p.variation = kind !== (st.swing === 'away' ? 'out' : 'in');
      if (kind === 'wobble') p.swing = rand(-0.35, 0.35);   // scrambled seam: barely swings, then does something off the pitch
      else {
        const dir = kind === 'out' ? -L : L;                 // out = towards the batter's off side
        p.swing = dir * st.swingMag * (p.variation ? rand(0.5, 0.9) : rand(0.8, 1.25));
      }
    } else if (st) p.swing = st.drift + rand(-0.15, 0.15);
    else p.swing = pace ? rand(-2.2, 2.2) : rand(-0.6, 0.6);
    p.rebound = (pace ? REBOUND.pace : REBOUND.spin) + rand(-REBOUND.wobble, REBOUND.wobble);
    p.dip = pace ? 0 : rand(0.8, 2.2);                 // m/s² of topspin dip
    p.dev = 0;
    const frontRoll = Math.random(), uF = Math.random(), uB = Math.random();
    // The length sets the height, and the turn (sideways change at the bounce) costs speed,
    // which changes the length needed, so solve the two together for a few rounds.
    let Pd, T, px, tauS;
    for (let pass = 0; pass < 3; pass++) {
      Pd = lengthFor(p, t.sy, pace ? LENGTH.pace : LENGTH.spin);
      if (Pd == null) return null;
      const b = bounceAt(p, Pd);
      p.retain = b.retain; p.e = b.e; T = b.T;
      p.front = !pace || Pd > 15.6 || frontRoll < 0.25;
      p.dImp = p.front ? 17.6 + uF * 0.95 : 19.0 + uB * 0.45;
      if (p.dImp < Pd + 0.7) p.dImp = Pd + 0.7;
      const vd1 = b.vdB * b.retain, a1 = DRAG_K * vd1 * vd1;
      const tauI = tFor(vd1, a1, p.dImp - Pd);
      tauS = tFor(vd1, a1, STUMP_D - Pd);
      const k = tauI / tauS;
      px = t.px != null ? t.px : (t.ix - t.sx * k) / (1 - k);
      // sideways: swing in the air, then seam/spin off the pitch
      const vx0 = (px - p.R.x - 0.5 * p.swing * T * T) / T;
      p.dev = (t.sx - px) / tauS - vx0 - p.swing * T;
      // bail out early if the movement needed is clearly beyond the bowler
      if (pass === 0) {
        if (Math.abs(px) > 0.85) return null;
        if (pace ? Math.abs(p.dev) > 1.25 : (p.dev * (bowler.spin === 'off' ? 1 : -1) < 0 || Math.abs(p.dev) > 2.8)) return null;
      }
    }
    { const b = bounceAt(p, Pd); p.retain = b.retain; p.e = b.e; }
    if (Math.abs(px) > 0.75) return null;
    p.P = { x: px, d: Pd };
    if (pace) {
      if (p.kind === 'wobble') { if (Math.abs(p.dev) > 1.15) return null; }   // a wobble ball can jag either way
      else if (Math.abs(p.dev) > (st ? Math.max(0.5, st.seam * 1.5) : 1.0)) return null;
    }
    else {
      const turn = p.dev * (bowler.spin === 'off' ? 1 : -1);
      if (st) {
        const lim = p.variation ? [0.03, 0.35 * st.turn] : [0.65 * st.turn, 1.35 * st.turn];
        if (turn < lim[0] || turn > lim[1]) return null;
      } else if (turn < 0.12 || turn > 2.4) return null;
    }
    p.shot = t.shot; p.edge = !!t.edge; p.edgeDx = t.edgeDx || 0;
    p.nickK = t.nickK; p.edgeGap = t.edgeGap; p.lateBat = t.lateBat || 0;
    p.batGap = rand(0.12, 0.2);
    const s = simulate(p);
    if (s.padHit.y < 0.08 || s.padHit.y > 0.6) return null;
    const ixl = s.padHit.x * L;
    if (ixl < -0.4 || ixl > 0.55) return null;
    return { p, s };
  }

  function generate(bowler, L, spec) {
    const { type, diff } = spec;
    for (let i = 0; i < 500; i++) {
      // keep the chosen target and look for a delivery that reaches it, so the spread of
      // targets (low, high, wide) survives the realism checks
      const t = target(type, diff, L);
      let r = null;
      for (let j = 0; j < 40 && !r; j++) r = solveBall(bowler, L, t, spec.variation);
      if (!r) continue;
      const c = classify(r.s);
      if (!matches(type, c)) continue;
      if (type !== 'bat' && type !== 'pad' && type !== 'uc' && type !== 'padbat') {
        const mg = marginOf(c), b = BANDS[diff];
        if (mg < b[0] || mg > b[1]) continue;
      }
      return { p: r.p, s: r.s, c, cat: type, diff };
    }
    return null;
  }

  // Some combinations can't happen (an off-spinner can't pitch outside a right-hander's
  // leg stump and still hit), so fall back to the other hand, then another type of the
  // same difficulty.
  function generateBall(bowler, L, spec) {
    if (typeof spec === 'string') spec = { type: spec, diff: 'medium' };
    const pool = spec.diff === 'hard' ? TYPES_HARD : TYPES_EASY;
    const order = [spec.type, ...shuffle([...new Set(pool)]).filter((x) => x !== spec.type)];
    // decide once per ball whether this is the bowler's stock ball or the variation
    let kinds;
    if (bowler.stock && bowler.type === 'pace') {
      // stock swing about half the time, the other swing 30%, wobble seam 20%
      const stockK = bowler.stock.swing === 'away' ? 'out' : 'in', other = stockK === 'out' ? 'in' : 'out';
      const u = Math.random();
      const first = u < 0.5 ? stockK : u < 0.8 ? other : 'wobble';
      kinds = [first, ...[stockK, other, 'wobble'].filter((k) => k !== first)];
    } else {
      const vary = !!bowler.stock && Math.random() < 0.15;
      kinds = [vary, !vary];
    }
    for (const type of order) {
      for (const v of kinds) {
        for (const hand of [L, -L]) {
          const r = generate(bowler, hand, { type, diff: spec.diff, variation: v });
          if (r) { r.L = hand; r.random = !!spec.random; return r; }
        }
      }
    }
    for (;;) {
      const r = generate(bowler, L, { type: 'out', diff: 'easy' });
      if (r) { r.L = L; return r; }
    }
  }

  function explain(c) {
    const out = [];
    if (c.reason === 'bat') return 'Inside edge! Bat hit the ball before the pad, so it can never be LBW.' + (c.otherwiseOut ? ' Ball tracking shows it would have been out: the nick saved the batter.' : '');
    if (c.reason === 'pitch') return 'Pitched outside leg stump. A ball pitching outside leg can never be LBW, wherever it goes next.';
    if (c.reason === 'impact') return 'Hit the pad outside the line of ' + (c.impSide === 'off' ? 'off stump while playing a shot' : 'leg stump') + '. Not out.';
    if (c.reason === 'wickets') return c.missWhy === 'over' ? 'Bounce took it over the top of the stumps. Not out.' : ('Would have missed ' + c.missWhy + ' stump. Not out.');
    if (c.reason === 'uc') return "Umpire's Call: only clipping" + (c.wickets === 'uc' ? ' the stumps' : ' the line') + '. Too close to overturn, so either decision stands.';
    if (c.reason === 'pad') return 'Hit outside off, but the batter offered no shot, so it still counts. In line enough, hitting the stumps: OUT.';
    if (c.lateBat) return 'Pad first, then the bat. The bat came too late to save it: pitched in line, hit in line, hitting. OUT.';
    return 'Pitched in line, hit in line, and hitting the stumps. Plumb. OUT.';
  }

  return { G, R, SH, SHT, ZT, STUMP_D, POP_D, LEVELS, simulate, pos, classify, generate, generateBall, overPlan, makeStock, explain, marginOf, rand, pick };
})();
