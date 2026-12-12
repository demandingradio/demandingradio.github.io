// Umpire's Call — game flow, animation, Hawk-Eye style review.
'use strict';

(() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const w = (x, y, d) => new THREE.Vector3(x, y, -d);          // pitch frame -> world
  const toP = (v) => ({ x: v.x, y: v.y, d: -v.z });            // world -> pitch frame
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const $ = (id) => document.getElementById(id);

  // ---------------- renderer / scene ----------------
  const canvas = $('game');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 1500);
  const world = World.build(scene);

  let view = localStorage.getItem('umpire.view') || 'focus';
  const VIEW_FOV = { focus: 22, wide: 40 };
  const UMP_POS = w(0, 1.68, -1.75);
  const UMP_LOOK = w(0, 0.62, 20.12);
  const REV_POS = w(0.0, 4.6, 5.5);
  const REV_LOOK = w(0, 0.1, 17.6);

  function resize() {
    const W = window.innerWidth, H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  function fovFor(base) {
    // keep a sensible horizontal field of view on narrow (portrait) screens
    const a = camera.aspect;
    const minH = base * 0.9 * Math.PI / 180;
    const vNeeded = 2 * Math.atan(Math.tan(minH / 2) / a) * 180 / Math.PI;
    return Math.max(base, Math.min(80, vNeeded));
  }

  // ---------------- people ----------------
  const NAVY = 0x1d2b53;
  const batter = new Figure.Rig({ pads: true, helmet: NAVY, gloves: true, bat: true, longSleeve: true });
  const nonStriker = new Figure.Rig({ pads: true, helmet: NAVY, gloves: true, bat: true, longSleeve: true });
  const bowler = new Figure.Rig({ cap: 0x7a1020 });
  const keeper = new Figure.Rig({ pads: true, gloves: true, gloveColor: 0xffffff, cap: 0x7a1020, longSleeve: true });
  const sqUmp = new Figure.Rig({ hat: 0xf8f8f8, kit: 0xf4f4f4, trousers: 0x23262e, longSleeve: true, shoe: 0x111111 });
  const fielders = [];
  for (let i = 0; i < 9; i++) fielders.push(new Figure.Rig({ cap: i % 3 === 0 ? 0x7a1020 : null, helmet: null }));
  const shortLegHelmet = new Figure.Rig({ helmet: 0x7a1020, pads: false });
  [batter, nonStriker, bowler, keeper, sqUmp, shortLegHelmet, ...fielders].forEach((f) => scene.add(f.group));

  // hex colours are authored in sRGB; the renderer works in linear
  function linearise(root) {
    root.traverse((o) => {
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) if (m.color && !m.userData.lin) { m.color.convertSRGBToLinear(); m.userData.lin = true; }
    });
  }

  // ball
  const ball = new THREE.Mesh(new THREE.SphereGeometry(LBW.R, 16, 12), new THREE.MeshStandardMaterial({ color: 0xb0121c, roughness: 0.35, metalness: 0.05 }));
  ball.castShadow = true;
  scene.add(ball);
  const ballShadow = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
  ballShadow.rotation.x = -Math.PI / 2;
  scene.add(ballShadow);

  linearise(scene);

  // ---------------- game state ----------------
  const G = {
    state: 'title', level: 'club', ballNo: 0, score: 0, results: [], plan: [], overBowler: null,
    B: null, t: 0, replaysLeft: 0, decideStart: 0, review: null, appealShown: false, lastT: 0,
  };

  const LV = () => LBW.LEVELS[G.level];

  // ---------------- bowler kinematics ----------------
  function newOverBowler() {
    const pace = Math.random() < 0.6;
    return pace
      ? { type: 'pace', name: 'Right-arm fast', runDist: 14, runSpeed: 6.2, delivDur: 0.5, stride: 1.75 }
      : { type: 'spin', spin: Math.random() < 0.6 ? 'off' : 'leg', name: '', runDist: 5.5, runSpeed: 3.4, delivDur: 0.62, stride: 1.05 };
  }

  function bowlerTimes(b) {
    const tRunEnd = b.runDist / b.runSpeed;
    return { tRunEnd, tEnd: tRunEnd + b.delivDur, tRel: tRunEnd + b.delivDur * (0.5 + 0.12 / (2 * Math.PI)) };
  }

  // returns { x, d, yaw, pose (local), bowlA, frontB }
  function bowlerState(t, B) {
    const b = B.bowler, bt = B.bt;
    const bodyX = B.side === 'over' ? -0.47 : 0.45;
    const sideSign = B.side === 'over' ? -1 : 1;
    const startX = bodyX + sideSign * 0.55;
    const lean0 = b.type === 'pace' ? 0.2 : 0.1;
    let st;
    if (t <= bt.tRunEnd) {
      const tt = Math.max(0, t);
      const d = 0.2 - b.runDist + b.runSpeed * tt;
      const x = lerp(startX, bodyX, smooth(tt / bt.tRunEnd));
      const moving = t > 0 ? 1 : 0;
      const ph = (b.runSpeed * tt) / b.stride * Math.PI;
      const A = b.stride * 0.42 * moving, lift = 0.22 * moving;
      st = {
        x, d, yaw: 0, phase: ph,
        pose: {
          crouch: 0.04 * moving, lean: lean0 * moving, bob: -0.03 * Math.abs(Math.sin(ph)) * moving,
          lFoot: [-0.11, 0.08 + Math.max(0, Math.cos(ph)) * lift, A * Math.sin(ph)],
          rFoot: [0.11, 0.08 + Math.max(0, -Math.cos(ph)) * lift, -A * Math.sin(ph)],
          lHand: [-0.25, 1.0, 0.1 - 0.35 * Math.sin(ph) * moving],
          rHand: [0.25, 1.0, 0.1 + 0.35 * Math.sin(ph) * moving],
        },
      };
    } else if (t <= bt.tEnd) {
      const u = (t - bt.tRunEnd) / b.delivDur;
      const d = 0.2 + 0.75 * u;
      const bob = u < 0.45 ? 0.26 * Math.sin(Math.PI * u / 0.45) : 0;
      const land = smooth((u - 0.45) / 0.2) * (1 - smooth((u - 0.8) / 0.2));
      const rFootD = u < 0.4 ? d - 0.25 : (u < 0.78 ? 0.45 : lerp(0.45, d + 0.2, smooth((u - 0.78) / 0.22)));
      const rFootY = u < 0.4 ? 0.12 + bob : (u < 0.78 ? 0.08 : 0.08 + 0.3 * Math.sin(Math.PI * smooth((u - 0.78) / 0.22)));
      const lFootD = u < 0.5 ? d + 0.32 : 1.12;
      const lFootY = u < 0.5 ? 0.28 + bob * 0.6 : 0.08;
      st = {
        x: bodyX, d, yaw: 0, alpha: -Math.PI + 2 * Math.PI * u, beta: 0.3 + 2.6 * u,
        pose: {
          crouch: 0.1 * land, bob, lean: u < 0.45 ? -0.12 : lerp(-0.12, 0.55, smooth((u - 0.45) / 0.55)),
          twist: lerp(1.15, -0.5, smooth((u - 0.3) / 0.6)), sideLean: -0.06,
          lFoot: [-0.11, lFootY, lFootD - d], rFoot: [0.11, rFootY, rFootD - d],
          lHand: [-0.25, 1.4, 0.3], rHand: [0.25, 1.0, 0.0],
        },
      };
    } else {
      const tau = t - bt.tEnd, dur = 1.4;
      const v0 = b.runSpeed * 0.55, a = v0 / dur;
      const tc = Math.min(tau, dur);
      const s = v0 * tc - 0.5 * a * tc * tc;
      const ph = s / (b.stride * 0.7) * Math.PI;
      const moving = tau < dur ? 1 - tau / dur : 0;
      const A = 0.4 * moving;
      st = {
        x: bodyX + sideSign * 1.1 * smooth(tau / dur), d: 0.95 + s, yaw: 0, phase: ph,
        pose: {
          crouch: 0.03, lean: lerp(0.45, 0.08, smooth(tau / 0.8)),
          lFoot: [-0.11, 0.08 + Math.max(0, Math.cos(ph)) * 0.18 * moving, A * Math.sin(ph)],
          rFoot: [0.11, 0.08 + Math.max(0, -Math.cos(ph)) * 0.18 * moving, -A * Math.sin(ph)],
          lHand: [-0.25, 0.95, 0.05 - 0.25 * Math.sin(ph) * moving],
          rHand: [0.25, 0.95, 0.05 + 0.25 * Math.sin(ph) * moving],
        },
      };
      // appeal: spin round to the umpire, arms up
      if (B.tAppeal && t > B.tAppeal) {
        const k = smooth((t - B.tAppeal) / 0.35);
        st.yaw = Math.PI * k;
        st.pose.lHand = [-0.32, lerp(0.95, 2.2, k), 0.1];
        st.pose.rHand = [0.32, lerp(0.95, 2.2, k), 0.1];
        st.pose.lean = lerp(st.pose.lean, -0.12, k);
      }
    }
    return st;
  }

  function poseBowler(t, B) {
    const st = bowlerState(t, B);
    const g = bowler.group;
    g.position.copy(w(st.x, 0, st.d));
    g.rotation.y = st.yaw;
    const j = Figure.localPose(st.pose);
    if (st.alpha !== undefined) {
      // bowling arm windmill (right arm) and front arm pull-down
      const arm = (sh, ang, lx) => sh.clone().add(V(lx, Math.cos(ang) * 0.6, -Math.sin(ang) * 0.6));
      j.rHa = arm(j.rSh, st.alpha, -0.08);
      j.rEl = j.rSh.clone().lerp(j.rHa, 0.5);
      j.lHa = arm(j.lSh, st.beta, -0.05);
      j.lEl = j.lSh.clone().lerp(j.lHa, 0.5);
    }
    bowler.pose(j);
    // footsteps
    if (st.phase !== undefined && Sfx && G.state !== 'review') {
      const step = Math.floor(st.phase / Math.PI);
      if (B.lastStep !== undefined && step !== B.lastStep && t > 0) {
        const dist = Math.hypot(st.x, st.d + 1.75);
        Sfx.step(clamp(0.5 / Math.max(1, dist * 0.35), 0.03, 0.45));
      }
      B.lastStep = step;
    }
    return st;
  }

  function bowlerHandWorld() {
    bowler.group.updateMatrixWorld(true);
    return bowler.m.rH.getWorldPosition(new THREE.Vector3());
  }

  // ---------------- batter ----------------
  function batterParams(B) {
    const L = B.L, s = B.d.s, p = B.d.p;
    const hit = s.padHit;
    const S0 = {
      fA: w(0.19 * L, 0.08, 18.72), bA: w(0.24 * L, 0.08, 19.3),
      pel: w(0.25 * L, 0.9, 19.0), neckOff: V(-0.1 * L, 0.48, 0.02),
      H: w(0.02 * L, 0.84, 18.98), batDir: V(-0.04 * L, -0.8, 0.05).normalize(), batFace: V(0, 0.1, 1),
    };
    const S1 = Object.assign({}, S0, {
      bA: w(0.2 * L, 0.08, 19.36), pel: w(0.22 * L, 0.9, 19.04),
      H: w(0.1 * L, 1.05, 19.12), batDir: V(0.15 * L, 0.7, -0.7).normalize(), batFace: V(-L, 0.3, 0),
    });
    const S2 = {};
    const yi = hit.y;
    if (p.front) {
      const da = hit.d + 0.085 + 0.12 * (yi - 0.08) / 0.44;
      S2.fA = w(hit.x, 0.08, da); S2.fK = w(hit.x, 0.52, da - 0.12);
      S2.bA = w(0.3 * L, 0.08, 19.36);
      S2.pel = w(hit.x + 0.16 * L, 0.8, da + 0.27);
      S2.neckOff = V(-0.06 * L, 0.46, 0.12);
    } else {
      const da = hit.d + 0.085 + 0.05 * (yi - 0.08) / 0.44;
      S2.bA = w(hit.x, 0.08, da); S2.bK = w(hit.x, 0.52, da - 0.05);
      S2.fA = w(hit.x + 0.33 * L, 0.08, da - 0.25);
      S2.pel = w(hit.x + 0.17 * L, 0.86, da + 0.05);
      S2.neckOff = V(-0.05 * L, 0.48, 0.05);
    }
    if (p.shot) {
      let dBat, xb;
      if (s.edgeAt) { dBat = s.edgeAt.d; xb = s.edgeAt.x - L * 0.075; }
      else {
        dBat = hit.d - 0.25;
        const tB = s.T + (dBat - p.P.d) / s.vd1;
        xb = LBW.pos(s, tB).x - L * p.batGap;
      }
      const toe = p.front ? w(xb, 0.1, dBat) : w(xb, 0.14, dBat);
      S2.H = p.front ? w(xb, 0.82, dBat - 0.13) : w(xb, 0.86, dBat - 0.02);
      S2.batDir = toe.clone().sub(S2.H).normalize();
      S2.batFace = V(0, 0.2, 1);
    } else {
      const pel = toP(S2.pel);
      S2.H = w(pel.x - 0.05 * L, 1.55, pel.d + 0.05);
      S2.batDir = V(0.25 * L, 0.75, -0.55).normalize();
      S2.batFace = V(-L, 0, 0);
    }
    return { S0, S1, S2 };
  }

  function lerpParams(a, b, k) {
    const o = {};
    for (const key of ['fA', 'bA', 'pel', 'neckOff', 'H', 'batDir', 'batFace']) o[key] = a[key].clone().lerp(b[key], k);
    o.batDir.normalize();
    o.fK = b.fK ? { v: b.fK, k } : (a.fK ? { v: a.fK, k: 1 - k } : null);
    o.bK = b.bK ? { v: b.bK, k } : (a.bK ? { v: a.bK, k: 1 - k } : null);
    return o;
  }

  function batterJoints(P, L) {
    const pel = P.pel;
    const fHip = pel.clone().add(V(0, -0.04, 0.1)), bHip = pel.clone().add(V(0, -0.04, -0.1));
    const neck = pel.clone().add(P.neckOff);
    const head = neck.clone().add(V(-0.03 * L, 0.15, 0.05));
    const fSh = neck.clone().add(V(0, -0.05, 0.17)), bSh = neck.clone().add(V(0, -0.05, -0.17));
    const pole = V(-L, 0, 0.35);
    let fK = Figure.ik(fHip, P.fA, 0.44, 0.44, pole);
    let bK = Figure.ik(bHip, P.bA, 0.44, 0.44, pole);
    if (P.fK) fK.lerp(P.fK.v, P.fK.k);
    if (P.bK) bK.lerp(P.bK.v, P.bK.k);
    const lHa = P.H.clone(), rHa = P.H.clone().addScaledVector(P.batDir, 0.11);
    const ep = V(-L * 0.5, -1, 0);
    const lEl = Figure.ik(fSh, lHa, 0.3, 0.29, ep), rEl = Figure.ik(bSh, rHa, 0.3, 0.29, ep);
    return {
      pelvis: pel, neck, head, lSh: fSh, rSh: bSh, lHip: fHip, rHip: bHip, lKn: fK, rKn: bK, lAn: P.fA, rAn: P.bA,
      lHa, rHa, lEl, rEl, fwd: V(-L, 0, 0), lFoot: V(-L * 0.7, 0, 0.7), rFoot: V(-L, 0, 0.15), look: V(-0.15 * L, 0, 1),
      batDir: P.batDir, batFace: P.batFace,
    };
  }

  function poseBatter(t, B) {
    const { S0, S1, S2 } = B.bp;
    const tRel = B.tRel, tImp = B.tImp;
    let P;
    if (t < tRel - 0.35) P = lerpParams(S0, S0, 0);
    else if (t < tRel) P = lerpParams(S0, S1, smooth((t - (tRel - 0.35)) / 0.35));
    else {
      const a = tRel + 0.25 * (tImp - tRel), b = tImp - 0.07;
      P = lerpParams(S1, S2, smooth((t - a) / (b - a)));
    }
    batter.pose(batterJoints(P, B.L));
  }

  // ---------------- field placings ----------------
  function setField(B) {
    const L = B.L, pace = B.bowler.type === 'pace';
    const spots = pace
      ? [[-1.6, 34], [-2.7, 34.3], [-3.8, 34.6], [-9, 30], [-25, 20], [-27, 4], [9, -16], [26, 19], [18, 58]]
      : [[-0.9, 21.6], [-22, 19], [-24, 6], [-8, -17], [9, -16], [25, 8], [32, 20], [16, 55], [-34, 34]];
    B.field = spots.map(([x, d]) => ({ x: x * L, d }));
    B.keeper = pace ? { x: -0.5 * L, d: 34 } : { x: -0.25 * L, d: 20.95 };
    B.shortLeg = pace ? null : { x: 2.2 * L, d: 18.2 };
    B.sqUmp = { x: 24 * L, d: 19.4 };
    B.ns = { x: B.side === 'over' ? 1.55 : -1.55 };
  }

  function faceTo(g, from, toX, toD) {
    const fx = toX - from.x, fd = toD - from.d;
    g.rotation.y = Math.atan2(-fx, fd);
  }

  function poseField(t, B) {
    const walk = smooth((t - (B.tRel - 1.8)) / 1.6);
    const appealK = B.tAppeal ? smooth((t - B.tAppeal - 0.05) / 0.3) : 0;
    const readyPose = (k, close) => {
      const up = close ? appealK : 0;
      return Figure.localPose({
        crouch: lerp(0.06, 0.24, k) * (1 - up), lean: lerp(0.1, 0.38, k) * (1 - up),
        lFoot: [-0.22, 0.08, 0], rFoot: [0.22, 0.08, 0],
        lHand: up ? [-0.3, lerp(0.8, 2.15, up), 0.15] : [-0.2, lerp(0.95, 0.72, k), lerp(0.1, 0.35, k)],
        rHand: up ? [0.3, lerp(0.8, 2.15, up), 0.15] : [0.2, lerp(0.95, 0.72, k), lerp(0.1, 0.35, k)],
      });
    };
    B.field.forEach((f, i) => {
      const fig = fielders[i];
      const dirX = -f.x, dirD = 19.6 - f.d, n = Math.hypot(dirX, dirD) || 1;
      const close = Math.hypot(f.x, f.d - 20) < 18;
      const pos = { x: f.x + (dirX / n) * 1.6 * walk, d: f.d + (dirD / n) * 1.6 * walk };
      fig.group.position.copy(w(pos.x, 0, pos.d));
      faceTo(fig.group, pos, 0, 19.6);
      fig.pose(readyPose(walk, close));
    });
    // keeper
    const k = B.keeper;
    keeper.group.position.copy(w(k.x, 0, k.d));
    faceTo(keeper.group, k, 0, 0);
    const rise = smooth((t - (B.tRel - 0.5)) / 0.4);
    keeper.pose(Figure.localPose({
      crouch: lerp(0.5, 0.28, rise) * (1 - appealK), lean: lerp(0.5, 0.3, rise) * (1 - appealK),
      lFoot: [-0.3, 0.08, 0], rFoot: [0.3, 0.08, 0],
      lHand: appealK ? [-0.3, lerp(0.7, 2.1, appealK), 0.2] : [-0.1, lerp(0.42, 0.7, rise), 0.45],
      rHand: appealK ? [0.3, lerp(0.7, 2.1, appealK), 0.2] : [0.1, lerp(0.42, 0.7, rise), 0.45],
    }));
    // short leg
    shortLegHelmet.group.visible = !!B.shortLeg;
    if (B.shortLeg) {
      const s = B.shortLeg;
      shortLegHelmet.group.position.copy(w(s.x, 0, s.d));
      faceTo(shortLegHelmet.group, s, 0, 18.6);
      shortLegHelmet.pose(readyPose(1, true));
    }
    // square leg umpire
    const u = B.sqUmp;
    sqUmp.group.position.copy(w(u.x, 0, u.d));
    faceTo(sqUmp.group, u, 0, 19.6);
    sqUmp.pose(Figure.localPose({ lean: 0.05, lFoot: [-0.16, 0.08, 0], rFoot: [0.16, 0.08, 0], lHand: [-0.12, 0.95, -0.18], rHand: [0.12, 0.95, -0.18] }));
    // non-striker backs up
    const back = smooth((t - (B.tRel - 0.7)) / 1.2);
    const nd = lerp(1.0, 2.7, back);
    const ph = back * Math.PI * 3;
    nonStriker.group.position.copy(w(B.ns.x, 0, nd));
    nonStriker.group.rotation.y = 0;
    const mv = back > 0 && back < 1 ? 1 : 0;
    const j = Figure.localPose({
      crouch: 0.04, lean: 0.12,
      lFoot: [-0.12, 0.08 + mv * Math.max(0, Math.cos(ph)) * 0.12, mv * 0.25 * Math.sin(ph)],
      rFoot: [0.12, 0.08 + mv * Math.max(0, -Math.cos(ph)) * 0.12, -mv * 0.25 * Math.sin(ph)],
      lHand: [-0.2, 0.92, 0.12], rHand: [0.26, 0.9, 0.3],
    });
    j.lHa = j.rHa.clone().add(V(-0.02, 0.1, 0));
    j.lEl = Figure.ik(j.lSh, j.lHa, 0.3, 0.29, V(-1, -1, 0));
    j.batDir = V(0.05, -0.8, -0.55).normalize();
    j.batFace = V(0, 0, -1);
    nonStriker.pose(j);
  }

  // ---------------- dead ball after the pad ----------------
  function deadBallPath(s) {
    const pts = [];
    let p = { ...s.padHit };
    let v = { x: LBW.rand(-1.3, 1.3), y: LBW.rand(0.3, 1.6), d: -LBW.rand(0.6, 2.4) };
    const dt = 1 / 120;
    for (let i = 0; i < 360; i++) {
      v.y -= 9.81 * dt;
      p = { x: p.x + v.x * dt, y: p.y + v.y * dt, d: p.d + v.d * dt };
      if (p.y < LBW.R) { p.y = LBW.R; if (v.y < 0) v.y = -v.y * 0.3; v.x *= 0.85; v.d *= 0.85; if (Math.abs(v.y) < 0.3) { v.y = 0; v.x *= 0.98; v.d *= 0.98; } }
      pts.push({ ...p });
    }
    return pts;
  }

  function ballAt(t, B) {
    if (t < B.tRel) return null; // in hand
    const tf = t - B.tRel;
    if (tf <= B.d.s.tImp) return LBW.pos(B.d.s, tf);
    const i = Math.min(B.dead.length - 1, Math.floor((tf - B.d.s.tImp) * 120));
    return B.dead[i];
  }

  // ---------------- ball setup ----------------
  function setupBall() {
    const B = {};
    B.bowler = G.overBowler;
    B.side = B.bowler.type === 'pace' ? (Math.random() < 0.75 ? 'over' : 'round') : (Math.random() < 0.6 ? 'over' : 'round');
    B.bt = bowlerTimes(B.bowler);
    B.tRel = B.bt.tRel;
    // release point from the bowler's actual hand
    poseBowler(B.tRel, B);
    const hw = bowlerHandWorld();
    const R = toP(hw);
    let L = Math.random() < LV().lhb ? -1 : 1;
    const cat = G.plan[G.ballNo];
    const d = LBW.generateBall({ type: B.bowler.type, spin: B.bowler.spin, R }, L, cat, G.level);
    B.d = d; B.L = d.L;
    B.tImp = B.tRel + d.s.tImp;
    B.dead = deadBallPath(d.s);
    B.bp = batterParams(B);
    B.tAppeal = B.tImp + 0.35;
    B.events = [
      { t: B.tRel + d.s.T, fn: () => Sfx.bounce() },
      { t: B.tImp, fn: () => Sfx.pad() },
    ];
    if (d.s.edgeAt) B.events.push({ t: B.tRel + d.s.edgeAt.t, fn: () => Sfx.edge(G.level === 'club' ? 0.7 : G.level === 'state' ? 0.45 : 0.3) });
    setField(B);
    const kph = Math.round(d.p.speed * 3.6);
    const bw = B.bowler;
    const what = bw.type === 'pace' ? 'Right-arm fast' : (bw.spin === 'off' ? 'Right-arm off-spin' : 'Right-arm leg-spin');
    B.desc = `${what} · ${B.side} the wicket · ${B.L === 1 ? 'right' : 'left'}-handed batter`;
    B.kph = kph;
    return B;
  }

  // ---------------- per-frame posing ----------------
  function poseAll(t) {
    const B = G.B;
    if (!B) return;
    poseBowler(t, B);
    poseBatter(t, B);
    poseField(t, B);
    const p = ballAt(t, B);
    if (p) {
      ball.position.copy(w(p.x, p.y, p.d));
    } else {
      ball.position.copy(bowlerHandWorld()).add(V(0, 0.03, 0));
    }
    ballShadow.position.set(ball.position.x, 0.012, ball.position.z);
    ballShadow.material.opacity = clamp(0.4 - ball.position.y * 0.12, 0.08, 0.4);
  }

  function fireEvents(t0, t1) {
    const B = G.B;
    for (const e of B.events) if (e.t > t0 && e.t <= t1) e.fn();
  }

  // ---------------- HUD ----------------
  function renderDots() {
    const el = $('dots');
    el.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const dot = document.createElement('span');
      const r = G.results[i];
      dot.className = 'dot' + (r ? (r.correct ? ' ok' : ' bad') : (i === G.ballNo ? ' cur' : ''));
      el.appendChild(dot);
    }
  }
  function renderTop() {
    $('lvl').textContent = LV().name;
    $('score').textContent = G.score;
    const rl = G.replaysLeft;
    $('replayBtn').textContent = rl === Infinity ? '↺ Replay (R)' : `↺ Replay (${rl})`;
    $('replayBtn').disabled = rl <= 0;
    $('replayBtn').hidden = LV().replays === 0;
    $('viewBtn').textContent = view === 'focus' ? '🔭 Focus' : '👁 Wide';
    $('muteBtn').textContent = Sfx.muted ? '🔇' : '🔊';
  }
  function show(id, on) { $(id).hidden = !on; }

  // ---------------- flow ----------------
  function startOver(level) {
    G.level = level;
    G.ballNo = 0; G.score = 0; G.results = [];
    G.plan = LBW.overPlan(level);
    G.overBowler = newOverBowler();
    G.replaysLeft = LV().replays;
    show('title', false); show('summary', false); show('hud', true);
    startBall();
  }

  function startBall() {
    clearReview();
    G.B = setupBall();
    G.t = 0; G.lastT = 0;
    G.appealShown = false;
    G.state = 'intro';
    G.introT = 0;
    $('bcNum').textContent = G.ballNo + 1;
    $('bcSub').textContent = G.B.desc;
    show('ballCard', true);
    $('ballCard').classList.remove('fade'); void $('ballCard').offsetWidth; $('ballCard').classList.add('in');
    show('decide', false); show('review', false); show('appeal', false);
    setBatterVisible(true);
    renderDots(); renderTop();
    poseAll(0);
  }

  function setBatterVisible(v) {
    [batter, keeper, shortLegHelmet, nonStriker, bowler, ...fielders].forEach((f) => { f.group.visible = v; });
    if (v && G.B) shortLegHelmet.group.visible = !!G.B.shortLeg;
    sqUmp.group.visible = v;
  }

  function goDecide() {
    G.state = 'decide';
    G.decideStart = performance.now();
    show('decide', true);
    renderTop();
  }

  function decide(call) {
    if (G.state !== 'decide') return;
    const secs = (performance.now() - G.decideStart) / 1000;
    const c = G.B.d.c;
    const correct = c.truth === 'UC' ? true : c.truth === call;
    const pts = correct ? 100 + Math.max(0, Math.round(50 - secs * 12)) : 0;
    G.score += pts;
    G.results[G.ballNo] = { call, truth: c.truth, correct, pts, secs, c, desc: G.B.desc, kph: G.B.kph };
    show('decide', false);
    if (call === 'OUT') { Sfx.out(); flashSignal('OUT'); } else { Sfx.notOut(); flashSignal('NOT OUT'); }
    setTimeout(() => { if (G.state === 'signal') startReview(); }, 1300);
    G.state = 'signal';
    renderDots(); renderTop();
  }

  function flashSignal(call) {
    const el = $('signal');
    el.innerHTML = call === 'OUT' ? '<div class="finger">☝</div><div>OUT</div>' : '<div class="finger">🙅</div><div>NOT OUT</div>';
    el.className = call === 'OUT' ? 'out' : 'notout';
    show('signal', true);
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    setTimeout(() => show('signal', false), 1250);
  }

  function startReplay() {
    if (G.state !== 'decide' || G.replaysLeft <= 0) return;
    if (G.replaysLeft !== Infinity) G.replaysLeft--;
    G.state = 'replay';
    G.replayFrom = G.B.tRel - 0.9;
    G.t = G.replayFrom; G.lastT = G.t;
    show('decide', false);
    show('replayTag', true);
    renderTop();
  }

  // ---------------- review (ball tracking) ----------------
  const reviewG = new THREE.Group();
  scene.add(reviewG);
  function clearReview() {
    while (reviewG.children.length) {
      const c = reviewG.children.pop();
      c.geometry && c.geometry.dispose();
    }
    G.review = null;
  }

  const COL = { good: 0x2fd36b, bad: 0xff3b3b, uc: 0xffb000, path: 0xd8262f, proj: 0x46b3ff };

  function startReview() {
    const B = G.B, s = B.d.s, c = B.d.c, p = B.d.p;
    G.state = 'review';
    clearReview();
    setBatterVisible(false);
    ball.visible = false; ballShadow.visible = false;

    // the in-line zone, stumps to stumps
    const zone = new THREE.Mesh(new THREE.PlaneGeometry(LBW.SH * 2, 20.12), new THREE.MeshBasicMaterial({ color: 0x3a8dff, transparent: true, opacity: 0.22, depthWrite: false }));
    zone.rotation.x = -Math.PI / 2; zone.position.copy(w(0, 0.011, 10.06));
    reviewG.add(zone);
    for (const sx of [-LBW.SH, LBW.SH]) {
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 20.12), new THREE.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.8 }));
      ln.rotation.x = -Math.PI / 2; ln.position.copy(w(sx, 0.012, 10.06)); reviewG.add(ln);
    }

    // live path
    const pts = [];
    const tEnd = s.tImp;
    for (let i = 0; i <= 120; i++) { const q = LBW.pos(s, (tEnd * i) / 120); pts.push(w(q.x, q.y, q.d)); }
    const tube = (arr, col, op) => {
      const curve = new THREE.CatmullRomCurve3(arr);
      const geo = new THREE.TubeGeometry(curve, arr.length * 2, LBW.R, 10, false);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op >= 1 }));
      geo.setDrawRange(0, 0);
      reviewG.add(m);
      return m;
    };
    const live = tube(pts, COL.path, 1);
    let proj = null;
    if (!c.bat) {
      const pp = [];
      const tau0 = s.tImpTrue - s.T, tau1 = s.tStumps - s.T;
      for (let i = 0; i <= 30; i++) { const q = s.post(lerp(tau0, tau1, i / 30)); pp.push(w(q.x, q.y, q.d)); }
      proj = tube(pp, COL.proj, 0.6);
    }

    // markers
    const disc = (r, col) => new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
    const pitchCol = c.pitch === 'leg' ? COL.bad : COL.good;
    const pm = disc(LBW.R * 1.5, pitchCol); pm.rotation.x = -Math.PI / 2; pm.position.copy(w(p.P.x, 0.014, p.P.d)); pm.visible = false; reviewG.add(pm);
    const impCol = c.bat ? 0x888888 : (!c.impactCounts ? COL.good : c.impact === 'inline' ? COL.good : c.impact === 'uc' ? COL.uc : COL.bad);
    const im = disc(LBW.R * 1.25, impCol); im.position.copy(w(s.padHit.x, s.padHit.y, s.padHit.d - 0.04)); im.visible = false; reviewG.add(im);
    let ghost = null;
    if (!c.bat) {
      const wkCol = c.wickets === 'hitting' ? COL.good : c.wickets === 'uc' ? COL.uc : COL.bad;
      ghost = new THREE.Mesh(new THREE.SphereGeometry(LBW.R, 16, 12), new THREE.MeshBasicMaterial({ color: wkCol, transparent: true, opacity: 0.85 }));
      ghost.position.copy(w(s.stp.x, s.stp.y, LBW.STUMP_D - 0.04)); ghost.visible = false; reviewG.add(ghost);
      // stump zone outline
      const box = new THREE.Mesh(new THREE.PlaneGeometry(LBW.SH * 2, LBW.SHT), new THREE.MeshBasicMaterial({ color: wkCol, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
      box.position.copy(w(0, LBW.SHT / 2, LBW.STUMP_D - 0.03)); box.visible = false; reviewG.add(box);
      ghost.userData.box = box;
    }
    let edgeMark = null;
    if (s.edgeAt) {
      edgeMark = new THREE.Mesh(new THREE.SphereGeometry(LBW.R * 1.4, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
      edgeMark.position.copy(w(s.edgeAt.x, s.edgeAt.y, s.edgeAt.d)); edgeMark.visible = false; reviewG.add(edgeMark);
    }

    linearise(reviewG);
    // panel
    const R = G.results[G.ballNo];
    $('rvCards').innerHTML = '';
    $('rvVerdict').innerHTML = '';
    show('rvNext', false);
    show('review', true);
    const cards = [];
    const addCard = (label, value, cls) => cards.push({ label, value, cls });
    addCard('ULTRAEDGE', c.bat ? 'SPIKE — BAT' : 'NO BAT', c.bat ? 'bad' : 'good');
    addCard('PITCHING', c.pitch === 'leg' ? 'OUTSIDE LEG' : c.pitch === 'off' ? 'OUTSIDE OFF' : 'IN LINE', c.pitch === 'leg' ? 'bad' : 'good');
    if (!c.bat) {
      const impTxt = !c.impactCounts ? 'OUTSIDE OFF · NO SHOT' : c.impact === 'inline' ? 'IN LINE' : c.impact === 'uc' ? "UMPIRE'S CALL" : ('OUTSIDE ' + (c.impSide === 'off' ? 'OFF' : 'LEG'));
      addCard('IMPACT', impTxt, !c.impactCounts ? 'good' : c.impact === 'inline' ? 'good' : c.impact === 'uc' ? 'uc' : 'bad');
      const wkTxt = c.wickets === 'hitting' ? 'HITTING' : c.wickets === 'uc' ? "UMPIRE'S CALL" : (c.missWhy === 'over' ? 'MISSING · OVER' : 'MISSING');
      addCard('WICKETS', wkTxt, c.wickets === 'hitting' ? 'good' : c.wickets === 'uc' ? 'uc' : 'bad');
    }
    G.review = { t: 0, live, proj, pm, im, ghost, edgeMark, cards, shown: 0, verdict: false, R, c, liveCount: live.geometry.index.count, projCount: proj ? proj.geometry.index.count : 0 };
    drawEdge(0);
  }

  function updateReview(dt) {
    const r = G.review; if (!r) return;
    r.t += dt;
    const t = r.t;
    // camera glide
    const k = smooth(t / 1.1);
    camera.position.lerpVectors(UMP_POS, REV_POS, k);
    const look = UMP_LOOK.clone().lerp(REV_LOOK, k);
    camera.lookAt(look);
    camera.fov = fovFor(lerp(VIEW_FOV[view], 21, k)); camera.updateProjectionMatrix();
    // path draw
    const pl = smooth((t - 0.6) / 1.6);
    r.live.geometry.setDrawRange(0, Math.floor(r.liveCount * pl / 3) * 3);
    const pitchT = r.c && G.B.d.s.T / G.B.d.s.tImp;
    r.pm.visible = pl >= pitchT;
    if (r.edgeMark) r.edgeMark.visible = pl >= G.B.d.s.edgeAt.t / G.B.d.s.tImp;
    r.im.visible = pl >= 1;
    if (r.proj) {
      const pp = smooth((t - 2.3) / 0.8);
      r.proj.geometry.setDrawRange(0, Math.floor(r.projCount * pp / 3) * 3);
      if (r.ghost) { r.ghost.visible = pp >= 1; r.ghost.userData.box.visible = pp >= 1; }
    }
    drawEdge(clamp((t - 0.4) / 1.4, 0, 1));
    // cards
    const due = [0.5, 1.7, 2.3, 3.2];
    while (r.shown < r.cards.length && t >= due[r.shown]) {
      const cd = r.cards[r.shown++];
      const el = document.createElement('div');
      el.className = 'rcard ' + cd.cls;
      el.innerHTML = `<span>${cd.label}</span><b>${cd.value}</b>`;
      if (cd.label === 'ULTRAEDGE') { edgeCv.hidden = false; el.appendChild(edgeCv); }
      $('rvCards').appendChild(el);
      Sfx.blip();
    }
    if (!r.verdict && t >= (r.cards.length > 2 ? 3.9 : 2.6)) {
      r.verdict = true;
      const R = r.R, c = r.c;
      const truthTxt = c.truth === 'UC' ? "UMPIRE'S CALL" : c.truth;
      $('rvVerdict').innerHTML = `
        <div class="vd ${R.correct ? 'ok' : 'no'}">${R.correct ? '✔ CORRECT' : '✘ WRONG'}</div>
        <div class="vline">You gave <b>${R.call}</b> · Ball tracking says <b>${truthTxt}</b></div>
        <div class="vwhy">${LBW.explain(c)}</div>
        <div class="vpts">${R.correct ? '+' + R.pts + ' pts' + (R.pts > 100 ? ' (incl. quick-decision bonus)' : '') : 'No points'}</div>`;
      show('rvNext', true);
      $('rvNext').textContent = G.ballNo >= 5 ? 'See the over ▶' : 'Next ball ▶';
      R.correct ? Sfx.good() : Sfx.bad();
    }
  }

  const edgeCv = $('edgeCanvas');
  const edgeCtx = edgeCv.getContext('2d');
  function drawEdge(prog) {
    const cv = edgeCv, g = edgeCtx, W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#0b1320'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.08)';
    for (let x = 0; x < W; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    if (!G.B) return;
    const s = G.B.d.s;
    const span = 0.12; // seconds shown around impact
    const t0 = s.tImp - span * 0.7;
    const xOf = (t) => ((t - t0) / span) * W;
    const padX = xOf(s.tImp), edgeX = s.edgeAt ? xOf(s.edgeAt.t) : -999;
    g.strokeStyle = '#5ee3ff'; g.lineWidth = 1.4; g.beginPath();
    const n = Math.floor(W * prog);
    const seed = G.ballNo * 13.7;
    for (let x = 0; x <= n; x++) {
      let a = (Math.sin(x * 1.7 + seed) * 0.5 + Math.sin(x * 4.3 + seed) * 0.5) * 2;
      const dp = x - padX;
      if (dp >= 0 && dp < 40) a += Math.sin(dp * 0.6) * 22 * Math.exp(-dp / 12);
      const de = x - edgeX;
      if (de >= 0 && de < 8) a += (de % 2 ? -1 : 1) * 26 * Math.exp(-de / 2.5);
      const y = H / 2 - a;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  }

  function nextBall() {
    if (G.state !== 'review' || !G.review || !G.review.verdict) return;
    G.ballNo++;
    ball.visible = true; ballShadow.visible = true;
    if (G.ballNo >= 6) return showSummary();
    startBall();
  }

  // ---------------- summary ----------------
  const RATINGS = [
    [6, 'ELITE PANEL', 'Six from six. The ICC would like a word about a contract.'],
    [5, 'INTERNATIONAL PANEL', 'One slip in the over. The players still trust you.'],
    [4, 'FIRST-CLASS UMPIRE', 'Solid. A couple of howlers would have been reviewed.'],
    [3, 'GRADE CRICKET UMPIRE', 'Half right. The bar will be talking about you tonight.'],
    [2, 'CLUB VOLUNTEER', 'You were handed the white coat because nobody else would wear it.'],
    [0, 'SENT BACK TO UMPIRING SCHOOL', 'Bring a copy of Law 36. Read it twice.'],
  ];
  function showSummary() {
    G.state = 'summary';
    clearReview();
    setBatterVisible(true);
    show('review', false); show('hud', false); show('decide', false);
    const right = G.results.filter((r) => r.correct).length;
    const [, title, blurb] = RATINGS.find(([n]) => right >= n);
    const key = 'umpire.best.' + G.level;
    const best = +(localStorage.getItem(key) || 0);
    const isBest = G.score > best;
    if (isBest) localStorage.setItem(key, G.score);
    $('smTitle').textContent = title;
    $('smBlurb').textContent = blurb;
    $('smScore').innerHTML = `${right}/6 correct · <b>${G.score}</b> pts ${isBest ? '<em>NEW BEST</em>' : `<small>best ${best}</small>`}`;
    $('smRows').innerHTML = G.results.map((r, i) => {
      const truth = r.truth === 'UC' ? "Umpire's call" : r.truth;
      return `<tr class="${r.correct ? 'ok' : 'no'}"><td>${i + 1}</td><td>${r.desc.split(' · ')[0]}, ${r.kph} km/h</td><td>${r.call}</td><td>${truth}</td><td>${r.correct ? '✔' : '✘'}</td></tr>`;
    }).join('');
    show('summary', true);
  }

  // ---------------- input ----------------
  $('btnOut').onclick = () => decide('OUT');
  $('btnNot').onclick = () => decide('NOT OUT');
  $('replayBtn').onclick = () => startReplay();
  $('rvNext').onclick = () => nextBall();
  $('viewBtn').onclick = () => { view = view === 'focus' ? 'wide' : 'focus'; localStorage.setItem('umpire.view', view); renderTop(); };
  $('muteBtn').onclick = () => { Sfx.setMuted(!Sfx.muted); localStorage.setItem('umpire.mute', Sfx.muted ? '1' : ''); renderTop(); };
  if (localStorage.getItem('umpire.mute')) Sfx.setMuted(true);
  document.querySelectorAll('[data-level]').forEach((b) => {
    b.onclick = () => { Sfx.init(); startOver(b.dataset.level); };
  });
  $('smAgain').onclick = () => startOver(G.level);
  $('smMenu').onclick = () => { G.state = 'title'; show('summary', false); show('title', true); };
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (G.state === 'decide') {
      if (k === 'o' || k === 'arrowup') decide('OUT');
      else if (k === 'n' || k === 'arrowdown') decide('NOT OUT');
      else if (k === 'r') startReplay();
    }
    if ((k === ' ' || k === 'enter') && G.state === 'review') { e.preventDefault(); nextBall(); }
    if (k === 'v') $('viewBtn').onclick();
    if (k === 'm') $('muteBtn').onclick();
  });

  // ---------------- loop ----------------
  let last = performance.now();
  let titleT = 0;
  // a demo ball on the title screen
  G.overBowler = newOverBowler(); G.plan = LBW.overPlan('club'); G.B = setupBall();

  function tick(now) {
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    const ts = LV().timeScale;

    if (G.state === 'title' || G.state === 'summary') {
      titleT += dt * 0.8;
      if (titleT > G.B.tImp + 3) { titleT = 0; G.overBowler = newOverBowler(); G.plan = LBW.overPlan('club'); G.ballNo = 0; G.B = setupBall(); }
      poseAll(titleT);
      const a = now * 0.00005;
      camera.position.copy(w(Math.sin(a) * 9 + 6, 3.4, -4));
      camera.lookAt(w(0, 0.8, 14));
      camera.fov = fovFor(40); camera.updateProjectionMatrix();
    } else if (G.state === 'review') {
      updateReview(dt);
    } else {
      if (G.state === 'intro') {
        G.introT += dt;
        if (G.introT > 1.7) { $('ballCard').classList.add('fade'); }
        if (G.introT > 2.1) { show('ballCard', false); G.state = 'live'; }
      } else if (G.state === 'live' || G.state === 'decide' || G.state === 'signal') {
        const prev = G.t;
        G.t = Math.min(G.t + dt * ts, G.B.tImp + 4);
        fireEvents(prev, G.t);
        if (G.state === 'live' && !G.appealShown && G.t >= G.B.tAppeal) {
          G.appealShown = true;
          Sfx.appeal();
          const el = $('appeal'); show('appeal', true); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
          setTimeout(() => show('appeal', false), 1400);
        }
        if (G.state === 'live' && G.t >= G.B.tImp + 0.9) goDecide();
      } else if (G.state === 'replay') {
        const prev = G.t;
        G.t += dt * ts * 0.3;
        fireEvents(prev, G.t);
        if (G.t >= G.B.tImp + 0.5) { show('replayTag', false); G.t = G.B.tImp + 4; G.state = 'decide'; show('decide', true); renderTop(); }
      }
      poseAll(G.t);
      // umpire's eyes: steady, with a little life
      camera.position.copy(UMP_POS).add(V(Math.sin(now * 0.0011) * 0.004, Math.sin(now * 0.0017) * 0.006, 0));
      camera.lookAt(UMP_LOOK);
      camera.fov = window.__fov || fovFor(VIEW_FOV[view]); camera.updateProjectionMatrix();
    }
    renderer.render(scene, camera);
  }
  function frame(now) { tick(now); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  // test hook
  window.__ump = { renderer, scene, G, LBW, decide, nextBall, startOver, startBall, startReview, poseAll, camera, step: (s) => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) tick(last + 1000 / 60); } };
})();
