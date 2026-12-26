// Umpire's Call — game flow, animation, and the TV review (edge check, then ball tracking).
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
  renderer.toneMappingExposure = 0.95;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 1500);
  World.build(scene);

  let view = localStorage.getItem('umpire.view2') || 'wide';
  const VIEW_FOV = { focus: 21, wide: 33 };
  const UMP_POS = w(0, 1.68, -1.75);
  const UMP_LOOK = w(0, 0.75, 20.12);
  const REV_TARGET = w(0, 0.3, 17.6);
  const REV_POS = w(0.0, 4.4, 6.8);

  function resize() {
    const W = window.innerWidth, H = window.innerHeight;
    renderer.setSize(W, H, false);
    Figure.OUTLINE.res.set(W, H);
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
  const NAVY = 0x1d2b53, MAROON = 0x6d1020;
  const batter = new Figure.Rig({ pads: true, helmet: NAVY, gloves: true, bat: true, longSleeve: true });
  const nonStriker = new Figure.Rig({ pads: true, helmet: NAVY, gloves: true, bat: true, longSleeve: true });
  const bowler = new Figure.Rig({ cap: MAROON, longSleeve: false });
  const keeper = new Figure.Rig({ pads: true, gloves: true, keeper: true, gloveColor: 0xf2f2f2, cap: MAROON, longSleeve: true });
  const sqUmp = new Figure.Rig({ hat: 0xf6f6f2, kit: 0xf8f8f8, trousers: 0x2a2e38, longSleeve: true, shoe: 0x151515 });
  const fielders = [];
  for (let i = 0; i < 9; i++) fielders.push(new Figure.Rig({ cap: i % 4 === 3 ? null : MAROON, longSleeve: i % 3 === 0 }));
  const shortLegHelmet = new Figure.Rig({ helmet: MAROON, pads: false, longSleeve: true });
  [batter, nonStriker, bowler, keeper, sqUmp, shortLegHelmet, ...fielders].forEach((f) => scene.add(f.group));

  // hex colours are authored in sRGB; the renderer works in linear
  function linearise(root) {
    root.traverse((o) => {
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) if (m.color && !m.userData.lin && !m.map) { m.color.convertSRGBToLinear(); m.userData.lin = true; }
    });
  }

  // ball: red leather with a raised white seam; it spins in flight
  const ballTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, '#8e0c14'); gr.addColorStop(0.5, '#b8141e'); gr.addColorStop(1, '#8e0c14');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#f3e6d0'; g.fillRect(0, 58, 256, 12);
    g.fillStyle = '#b8141e'; g.fillRect(0, 63, 256, 2);
    g.fillStyle = 'rgba(255,240,220,0.7)'; for (let x = 0; x < 256; x += 6) { g.fillRect(x, 52, 3, 4); g.fillRect(x + 3, 72, 3, 4); }
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  })();
  const ball = new THREE.Group();
  const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(LBW.R, 24, 16), new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.32, metalness: 0.05 }));
  ballMesh.rotation.z = Math.PI / 2;  // seam upright, in line with the pitch
  ballMesh.castShadow = true;
  ball.add(ballMesh);
  scene.add(ball);

  // a faint motion trail: ghosts of the ball a few milliseconds behind it
  const TRAIL_N = 5, TRAIL_DT = 0.0055;
  const trail = [];
  for (let i = 1; i <= TRAIL_N; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(LBW.R * (1 - i * 0.06), 12, 8),
      new THREE.MeshBasicMaterial({ color: 0xd8b0a8, transparent: true, opacity: 0.22 * (1 - i / (TRAIL_N + 1)), depthWrite: false }));
    m.visible = false; scene.add(m); trail.push(m);
  }
  // a puff of dust where the ball pitches (driven by game time, so it works in slow motion too)
  const puffTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(150,118,78,0.95)'); gr.addColorStop(0.5, 'rgba(165,132,90,0.5)'); gr.addColorStop(1, 'rgba(170,140,98,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  })();
  const PUFF_N = 9, PUFF_LIFE = 0.75;
  const puff = [];
  for (let i = 0; i < PUFF_N; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 }));
    sp.visible = false; scene.add(sp); puff.push(sp);
  }
  function hideFx() { trail.forEach((m) => { m.visible = false; }); puff.forEach((m) => { m.visible = false; }); }

  linearise(scene);

  // ---------------- game state ----------------
  const G = {
    state: 'title', level: 'test', ballNo: 0, score: 0, results: [], plan: [], overBowler: null,
    B: null, t: 0, decideStart: 0, review: null, appealShown: false, lastT: 0,
  };

  const LV = () => LBW.LEVELS.test;

  // ---------------- bowler kinematics ----------------
  function newOverBowler(kind) {
    const pace = kind ? kind === 'pace' : Math.random() < 0.6;
    return pace
      ? (Math.random() < 0.5
        ? { type: 'pace', pace: 'fast', name: 'Right-arm fast', runDist: 15, runSpeed: 6.6, delivDur: 0.48, stride: 1.8 }
        : { type: 'pace', pace: 'fastmed', name: 'Right-arm fast-medium', runDist: 12.5, runSpeed: 5.7, delivDur: 0.52, stride: 1.7 })
      : { type: 'spin', spin: Math.random() < 0.6 ? 'off' : 'leg', name: '', runDist: 5.5, runSpeed: 3.4, delivDur: 0.62, stride: 1.05 };
  }

  function bowlerTimes(b) {
    const tRunEnd = b.runDist / b.runSpeed;
    return { tRunEnd, tEnd: tRunEnd + b.delivDur, tRel: tRunEnd + b.delivDur * (0.5 + 0.12 / (2 * Math.PI)) };
  }

  // ---- the delivery stride, keyframed from real bowling actions ----
  // u runs 0..1 over the stride; release is at U_REL (see bowlerTimes). Feet are given as absolute
  // distances down the pitch (lfD/rfD, d=0 is the bowling crease) so they stay planted.
  // arm: the bowling arm's swing angle (0 = straight up, negative = behind, positive = in front),
  // armX: how far it crosses the body, armK: 0 = bent arm (hand keyframed), 1 = straight windmill arm.
  const U_REL = 0.5 + 0.12 / (2 * Math.PI);
  const KF = {
    // run-up ends -> bound (airborne, coiled, both hands at the chin) -> back foot lands side-on,
    // front arm reaching high -> front foot braced -> hips then shoulders whip round, front arm pulls
    // down, straight arm over the top -> follow-through over the front leg, bowling arm across the body
    pace: [
      { u: 0.00, d: -1.30, bob: 0.00, crouch: 0.05, lean: 0.25, side: 0, twist: 0.10, hip: 0.00, lfD: -1.25, lfY: 0.08, rfD: -1.80, rfY: 0.30, lH: [-0.22, 1.05, 0.30], rH: [0.22, 1.00, -0.10], arm: -2.9, armX: 0.05, armK: 0 },
      { u: 0.15, d: -0.70, bob: 0.24, crouch: 0.00, lean: 0.05, side: 0, twist: 0.85, hip: 0.60, lfD: -0.50, lfY: 0.45, rfD: -0.95, rfY: 0.35, lH: [-0.12, 1.50, 0.32], rH: [0.02, 1.45, 0.18], arm: -2.9, armX: 0.05, armK: 0 },
      { u: 0.30, d: -0.15, bob: -0.02, crouch: 0.06, lean: -0.18, side: 0, twist: 1.35, hip: 1.10, lfD: 0.30, lfY: 0.42, rfD: 0.00, rfY: 0.08, lH: [-0.02, 2.00, 0.50], rH: [0.20, 0.85, -0.10], arm: -2.7, armX: 0.06, armK: 1 },
      { u: 0.44, d: 0.42, bob: 0.00, crouch: 0.12, lean: -0.04, side: -0.05, twist: 1.00, hip: 0.55, lfD: 1.10, lfY: 0.08, rfD: 0.05, rfY: 0.12, lH: [-0.20, 1.85, 0.55], rH: [0.20, 0.85, -0.10], arm: -1.35, armX: 0.06, armK: 1 },
      { u: U_REL, d: 0.60, bob: 0.00, crouch: 0.07, lean: 0.12, side: -0.12, twist: 0.05, hip: -0.10, lfD: 1.10, lfY: 0.08, rfD: 0.22, rfY: 0.18, lH: [-0.38, 1.05, 0.08], rH: [0.20, 0.85, -0.10], arm: 0.15, armX: 0.04, armK: 1 },
      { u: 0.70, d: 1.00, bob: 0.00, crouch: 0.07, lean: 0.85, side: -0.08, twist: -0.70, hip: -0.50, lfD: 1.10, lfY: 0.08, rfD: 0.90, rfY: 0.35, lH: [-0.40, 0.90, -0.15], rH: [0.20, 0.85, -0.10], arm: 2.4, armX: -0.30, armK: 1 },
      { u: 1.00, d: 1.50, bob: 0.00, crouch: 0.03, lean: 0.45, side: 0, twist: -0.20, hip: -0.10, lfD: 1.50, lfY: 0.26, rfD: 1.50, rfY: 0.08, lH: [-0.25, 0.95, 0.05], rH: [0.25, 0.95, 0.05], arm: 3.3, armX: -0.40, armK: 0 },
    ],
    // spinners: a short skip, more upright, shorter stride, pivot over the front foot, arm a touch lower
    spin: [
      { u: 0.00, d: -0.75, bob: 0.00, crouch: 0.03, lean: 0.10, side: 0, twist: 0.10, hip: 0.00, lfD: -0.70, lfY: 0.08, rfD: -1.05, rfY: 0.20, lH: [-0.20, 1.10, 0.25], rH: [0.18, 1.05, 0.10], arm: -2.9, armX: 0.05, armK: 0 },
      { u: 0.15, d: -0.45, bob: 0.12, crouch: 0.00, lean: 0.02, side: 0, twist: 0.80, hip: 0.60, lfD: -0.30, lfY: 0.30, rfD: -0.60, rfY: 0.25, lH: [-0.10, 1.50, 0.30], rH: [0.02, 1.40, 0.15], arm: -2.9, armX: 0.05, armK: 0 },
      { u: 0.32, d: -0.05, bob: 0.00, crouch: 0.04, lean: -0.08, side: 0, twist: 1.30, hip: 1.00, lfD: 0.35, lfY: 0.30, rfD: 0.05, rfY: 0.08, lH: [-0.05, 1.90, 0.45], rH: [0.20, 0.85, -0.10], arm: -2.6, armX: 0.06, armK: 1 },
      { u: 0.44, d: 0.35, bob: 0.00, crouch: 0.06, lean: 0.00, side: -0.03, twist: 0.90, hip: 0.50, lfD: 0.85, lfY: 0.08, rfD: 0.10, rfY: 0.10, lH: [-0.20, 1.75, 0.50], rH: [0.20, 0.85, -0.10], arm: -1.30, armX: 0.05, armK: 1 },
      { u: U_REL, d: 0.48, bob: 0.00, crouch: 0.05, lean: 0.15, side: -0.05, twist: 0.10, hip: -0.05, lfD: 0.85, lfY: 0.08, rfD: 0.18, rfY: 0.14, lH: [-0.35, 1.10, 0.10], rH: [0.20, 0.85, -0.10], arm: 0.30, armX: 0.00, armK: 1 },
      { u: 0.72, d: 0.80, bob: 0.00, crouch: 0.05, lean: 0.60, side: -0.05, twist: -0.80, hip: -0.60, lfD: 0.85, lfY: 0.08, rfD: 0.75, rfY: 0.30, lH: [-0.35, 1.00, -0.10], rH: [0.20, 0.85, -0.10], arm: 2.4, armX: -0.35, armK: 1 },
      { u: 1.00, d: 1.15, bob: 0.00, crouch: 0.03, lean: 0.45, side: 0, twist: -0.30, hip: -0.15, lfD: 1.15, lfY: 0.26, rfD: 1.15, rfY: 0.08, lH: [-0.25, 0.95, 0.05], rH: [0.25, 0.95, 0.05], arm: 3.2, armX: -0.40, armK: 0 },
    ],
  };
  // smooth (Hermite) interpolation through the keyframes, so the body flows instead of stopping at each key
  function keyed(frames, u) {
    const n = frames.length;
    let i = 0;
    while (i < n - 2 && u > frames[i + 1].u) i++;
    const A = frames[i], Bf = frames[i + 1], P0 = frames[Math.max(0, i - 1)], P3 = frames[Math.min(n - 1, i + 2)];
    const h = Bf.u - A.u, s = clamp((u - A.u) / h, 0, 1);
    const s2 = s * s, s3 = s2 * s;
    const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
    const one = (a, b, p0, p3) => {
      const mA = i === 0 ? (b - a) / h : (b - p0) / (Bf.u - P0.u);
      const mB = i + 2 > n - 1 ? (b - a) / h : (p3 - a) / (P3.u - A.u);
      return h00 * a + h10 * h * mA + h01 * b + h11 * h * mB;
    };
    const out = {};
    for (const k in A) {
      if (k === 'u') continue;
      out[k] = Array.isArray(A[k]) ? A[k].map((v, c) => one(v, Bf[k][c], P0[k][c], P3[k][c])) : one(A[k], Bf[k], P0[k], P3[k]);
    }
    return out;
  }

  // returns { x, d, yaw, pose (local), arm }
  function bowlerState(t, B) {
    const b = B.bowler, bt = B.bt;
    const bodyX = B.side === 'over' ? -0.47 : 0.45;
    const sideSign = B.side === 'over' ? -1 : 1;
    const startX = bodyX + sideSign * 0.55;
    const lean0 = b.type === 'pace' ? 0.2 : 0.1;
    let st;
    if (t <= bt.tRunEnd) {
      const tt = Math.max(0, t);
      const d = KF[b.type][0].d - b.runDist + b.runSpeed * tt;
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
      const k = keyed(KF[b.type], u);
      st = {
        x: bodyX, d: k.d, yaw: 0, arm: { alpha: k.arm, lx: k.armX, k: clamp(k.armK, 0, 1) },
        pose: {
          crouch: k.crouch, bob: k.bob, lean: k.lean, sideLean: k.side, twist: k.twist, hipTwist: k.hip,
          lFoot: [-0.1, Math.max(0.08, k.lfY), k.lfD - k.d], rFoot: [0.12, Math.max(0.08, k.rfY), k.rfD - k.d],
          lHand: k.lH, rHand: k.rH,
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
        x: bodyX + sideSign * 1.1 * smooth(tau / dur), d: KF[b.type][KF[b.type].length - 1].d + s, yaw: 0, phase: ph,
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
    if (st.arm && st.arm.k > 0) {
      // the bowling arm: a straight arm swinging over the top (blended in from the bent-arm gather)
      const { alpha, lx, k } = st.arm;
      const hand = j.rSh.clone().addScaledVector(V(lx, Math.cos(alpha), -Math.sin(alpha)).normalize(), 0.59);
      j.rHa.lerp(hand, k);
      j.rEl.lerp(j.rSh.clone().lerp(j.rHa, 0.5), k);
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
      S2.neckOff = V(-0.08 * L, 0.44, 0.17);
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
        const tB = s.T + s.tauFor(dBat);
        xb = LBW.pos(s, tB).x - L * p.batGap;
      }
      const toe = p.front ? w(xb, 0.1, dBat) : w(xb, 0.14, dBat);
      S2.H = p.front ? w(xb, 0.82, dBat - 0.13) : w(xb, 0.86, dBat - 0.02);
      S2.batDir = toe.clone().sub(S2.H).normalize();
      S2.batFace = V(0, 0.2, 1);
    } else {
      const pel = toP(S2.pel);
      S2.H = w(pel.x + 0.02 * L, 1.72, pel.d + 0.1);
      S2.batDir = V(0.2 * L, 0.8, -0.5).normalize();
      S2.batFace = V(-L, 0, 0);
    }
    const pel2 = toP(S2.pel);
    const S3 = Object.assign({}, S2, {
      pel: w(pel2.x, 0.92, pel2.d + (p.front ? 0.08 : 0)), neckOff: V(-0.05 * L, 0.5, 0.03),
      H: w(pel2.x - 0.24 * L, 0.98, pel2.d - 0.06), batDir: V(-0.08 * L, -1, 0.12).normalize(), batFace: V(0, 0.1, 1),
    });
    delete S3.fK; delete S3.bK;
    return { S0, S1, S2, S3 };
  }

  function lerpParams(a, b, k, kBat = k) {
    const o = {};
    for (const key of ['fA', 'bA', 'pel', 'neckOff']) o[key] = a[key].clone().lerp(b[key], k);
    for (const key of ['H', 'batDir', 'batFace']) o[key] = a[key].clone().lerp(b[key], kBat);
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
    const { S0, S1, S2, S3 } = B.bp;
    const tRel = B.tRel, tImp = B.tImp, fl = tImp - tRel;
    let P;
    if (t < tRel - 0.35) {
      P = lerpParams(S0, S0, 0);
      // waiting: a couple of taps of the bat, settling before the bowler gets there
      const tap = Math.max(0, Math.sin(t * 6.2)) ** 2 * (1 - smooth((t - (tRel - 1.1)) / 0.5));
      P.H.y += 0.035 * tap;
      P.batDir.addScaledVector(V(0, 0, 1), -0.12 * tap).normalize();
    } else if (t < tRel) P = lerpParams(S0, S1, smooth((t - (tRel - 0.35)) / 0.35));
    else if (t <= tImp + 0.25) {
      // the stride starts as the ball is released; the downswing comes in the last moment
      const a = tRel + 0.2 * fl, b = tImp - 0.09;
      const ba = Math.max(a, tImp - Math.min(0.45, 0.65 * fl)), bb = tImp - 0.04;
      P = lerpParams(S1, S2, smooth((t - a) / (b - a)), smooth((t - ba) / (bb - ba)));
    } else {
      const k = smooth((t - (tImp + 0.25)) / 0.9);
      P = lerpParams(S2, S3, k);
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
    B.shortLeg = pace ? null : { x: 2.7 * L, d: 17.4 };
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
      const close = n < 18;
      // walk in a couple of paces, but never into the batter's space: close catchers stay put,
      // nobody comes inside 12 m of the striker or onto the pitch
      const step = close ? 0 : Math.min(1.6, Math.max(0, n - 12)) * walk;
      const pos = { x: f.x + (dirX / n) * step, d: f.d + (dirD / n) * step };
      if (Math.abs(pos.x) < 2.2 && pos.d > -1.5 && pos.d < 23) pos.x = Math.sign(pos.x || 1) * 2.2;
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
    B.bowler = (G.bowlers && G.bowlers[G.ballNo]) || G.overBowler;
    B.side = B.bowler.type === 'pace' ? (Math.random() < 0.75 ? 'over' : 'round') : (Math.random() < 0.6 ? 'over' : 'round');
    B.bt = bowlerTimes(B.bowler);
    B.tRel = B.bt.tRel;
    // release point from the bowler's actual hand
    poseBowler(B.tRel, B);
    const hw = bowlerHandWorld();
    const R = toP(hw);
    const L = Math.random() < LV().lhb ? -1 : 1;
    const cat = G.plan[G.ballNo];
    const d = LBW.generateBall({ type: B.bowler.type, pace: B.bowler.pace, spin: B.bowler.spin, R, stock: B.bowler.stock }, L, cat);
    B.d = d; B.L = d.L;
    B.tImp = B.tRel + d.s.tImp;
    B.dead = deadBallPath(d.s);
    B.bp = batterParams(B);
    B.tAppeal = B.tImp + 0.35;
    B.events = [
      { t: B.tRel + d.s.T, fn: () => Sfx.bounce() },
      { t: B.tImp, fn: () => Sfx.pad() },
    ];
    if (d.s.edgeAt) B.events.push({ t: B.tRel + d.s.edgeAt.t, fn: () => Sfx.edge(d.p.nickK) });
    if (d.p.lateBat) B.events.push({ t: B.tImp + d.p.lateBat, fn: () => Sfx.edge(d.p.nickK * 0.8) });
    // ball rotation: seam-up backspin for pace, side spin for the spinners (visual rate)
    B.puff = Array.from({ length: PUFF_N }, () => ({ vx: LBW.rand(-0.35, 0.35), vy: LBW.rand(0.25, 0.9), vd: LBW.rand(0.4, 1.8), s: LBW.rand(0.09, 0.17) }));
    B.spin = B.bowler.type === 'pace' ? { axis: 'x', rate: -42 } : { axis: 'z', rate: (B.bowler.spin === 'off' ? 1 : -1) * 38 };
    setField(B);
    const kph = Math.round(d.p.speed * 3.6);
    const bw = B.bowler;
    const what = bw.type === 'pace' ? bw.name : (bw.spin === 'off' ? 'Right-arm off-spin' : 'Right-arm leg-spin');
    // what the ball actually did, named the way a commentator would
    B.ballName = bw.type === 'pace' ? ({ out: 'outswinger', in: 'inswinger', wobble: 'wobble seam' }[d.p.kind] || 'seamer')
      : d.p.variation ? 'skidder (straighter one)' : (bw.spin === 'off' ? 'off-break' : 'leg-break');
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
    ball.rotation.set(0, 0, 0);
    if (p) {
      ball.position.copy(w(p.x, p.y, p.d));
      const tf = Math.min(t - B.tRel, B.d.s.tImp);
      ball.rotation[B.spin.axis] = B.spin.rate * tf;
    } else {
      ball.position.copy(bowlerHandWorld()).add(V(0, 0.03, 0));
    }
    poseFx(t, B);
  }

  function poseFx(t, B) {
    const s = B.d.s, tf = t - B.tRel;
    const inFlight = ball.visible && tf > 0 && tf <= s.tImp;
    trail.forEach((m, i) => {
      const tt = tf - (i + 1) * TRAIL_DT;
      m.visible = inFlight && tt > 0;
      if (m.visible) { const q = LBW.pos(s, tt); m.position.copy(w(q.x, q.y, q.d)); }
    });
    const age = tf - s.T, P = B.d.p.P;
    puff.forEach((m, i) => {
      const k = B.puff[i];
      m.visible = ball.visible && age >= 0 && age < PUFF_LIFE;
      if (!m.visible) return;
      const y = Math.max(0.01, 0.02 + k.vy * age - 1.6 * age * age);
      m.position.copy(w(P.x + k.vx * age, y, P.d + k.vd * age));
      const sc = k.s * (0.5 + age * 2.6);
      m.scale.set(sc, sc, sc);
      m.material.opacity = 0.75 * Math.pow(1 - age / PUFF_LIFE, 1.6);
    });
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
      dot.textContent = r ? (r.correct ? '✓' : '✗') : '';
      el.appendChild(dot);
    }
    $('ballOf').textContent = 'Ball ' + Math.min(6, G.ballNo + 1) + ' of 6';
  }
  function renderTop() {
    $('score').textContent = G.score;
    $('viewBtn').textContent = view === 'focus' ? 'View: Close' : 'View: Wide';
    $('muteBtn').textContent = (Sfx.muted || (Sfx.level('music') === 0 && Sfx.level('sfx') === 0)) ? '🔇' : '🔊';
    renderSound();
  }
  function show(id, on) { $(id).hidden = !on; }

  // ---------------- flow ----------------
  function startOver() {
    G.ballNo = 0; G.score = 0; G.results = [];
    G.plan = LBW.overPlan();
    // three quicks and three spinners every over, in a random order
    // one quick and one spinner share the over, three balls each, and each has a stock ball
    const quick = newOverBowler('pace'), spinner = newOverBowler('spin');
    quick.stock = LBW.makeStock('pace', quick.pace); spinner.stock = LBW.makeStock('spin');
    G.bowlers = [quick, quick, quick, spinner, spinner, spinner].sort(() => Math.random() - 0.5);
    G.rewatch = null; G.summarised = null; G.pending = null;
    show('title', false); show('summary', false); show('hud', true);
    startBall();
  }

  function startBall() {
    clearReview();
    G.B = (G.pending && G.pending.idx === G.ballNo) ? G.pending.B : setupBall();
    G.pending = null;
    G.t = 0; G.lastT = 0;
    G.appealShown = false;
    G.state = 'intro';
    G.introT = 0;
    $('bcNum').textContent = G.ballNo + 1;
    const bw = G.B.bowler;
    $('bcSub').textContent = G.B.desc.split(' · ').slice(1).join(' · ');
    $('bcType').textContent = bw.type === 'pace' ? (bw.pace === 'fast' ? 'FAST BOWLER' : 'FAST-MEDIUM BOWLER') : (bw.spin === 'off' ? 'OFF-SPINNER' : 'LEG-SPINNER');
    $('bcType').className = 'btype ' + bw.type;
    $('bcIcon').textContent = bw.type === 'pace' ? '⚡' : '🌀';
    show('ballCard', true);
    $('ballCard').classList.remove('fade'); void $('ballCard').offsetWidth; $('ballCard').classList.add('in');
    show('decide', false); show('review', false); show('appeal', false); show('uePanel', false); show('orbitHint', false);
    setPlayersVisible(true);
    ball.visible = true;
    renderDots(); renderTop();
    poseAll(0);
  }

  const GHOST_MAT = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.16, depthWrite: false });

  const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : '');

  function setPlayersVisible(v) {
    [batter, keeper, shortLegHelmet, nonStriker, bowler, sqUmp, ...fielders].forEach((f) => { f.group.visible = v; });
    if (v && G.B) shortLegHelmet.group.visible = !!G.B.shortLeg;
  }

  // Speed bonus: a correct call is worth 100, plus up to 100 more for deciding quickly.
  // Full bonus inside half a second, draining to nothing at five seconds. Wrong calls get nothing.
  const BONUS_MAX = 100, BONUS_GRACE = 0.5, BONUS_END = 5;
  const speedBonus = (secs) => Math.round(BONUS_MAX * Math.min(1, Math.max(0, (BONUS_END - secs) / (BONUS_END - BONUS_GRACE))));
  function renderBonus() {
    const b = speedBonus((performance.now() - G.decideStart) / 1000);
    const f = b / BONUS_MAX;
    $('spdFill').style.width = (f * 100).toFixed(1) + '%';
    $('spdTxt').textContent = '+' + b;
    $('spdTxt').classList.toggle('zero', b === 0);
  }

  function goDecide() {
    G.state = 'decide';
    G.decideStart = performance.now();
    ['btnOut', 'btnNot'].forEach((id) => $(id).classList.remove('chosen', 'dim'));
    show('decide', true);
    renderBonus();
    renderTop();
  }

  function decide(call) {
    if (G.state !== 'decide' || G.paused) return;
    const secs = (performance.now() - G.decideStart) / 1000;
    const c = G.B.d.c;
    const correct = c.truth === 'UC' ? true : c.truth === call;
    const bonus = correct ? speedBonus(secs) : 0;
    const pts = correct ? 100 + bonus : 0;
    G.score += pts;
    $(call === 'OUT' ? 'btnOut' : 'btnNot').classList.add('chosen');
    $(call === 'OUT' ? 'btnNot' : 'btnOut').classList.add('dim');
    G.results[G.ballNo] = { B: G.B, diff: G.B.d.diff, call, truth: c.truth, correct, pts, bonus, secs, c, desc: G.B.desc, kph: G.B.kph, ballName: G.B.ballName };
    setTimeout(() => show('decide', false), 160);
    flashSignal(call);
    G.state = 'signal';
    setTimeout(() => { if (G.state === 'signal') startReview(); }, 1300);
    renderDots(); renderTop();
  }

  function flashSignal(call) {
    const el = $('signal');
    el.innerHTML = call === 'OUT' ? '<div class="finger">☝</div><div>OUT</div>' : '<div class="finger">✋</div><div>NOT OUT</div>';
    el.className = call === 'OUT' ? 'out' : 'notout';
    show('signal', true);
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    setTimeout(() => show('signal', false), 1250);
  }

  // ---------------- the TV review ----------------
  // Step 1: the third umpire checks for an edge with a slow-motion side-on replay and the
  // stump-mic trace. Bat first = not out, review over. Step 2: ball tracking.
  const reviewG = new THREE.Group();
  scene.add(reviewG);
  const trackBall = new THREE.Mesh(new THREE.SphereGeometry(LBW.R * 1.05, 20, 14), new THREE.MeshBasicMaterial({ color: 0xff2a2a }));
  trackBall.visible = false;
  scene.add(trackBall);

  function clearReview() {
    while (reviewG.children.length) {
      const c = reviewG.children.pop();
      c.geometry && c.geometry.dispose();
    }
    trackBall.visible = false;
    G.review = null;
  }

  const COL = { good: 0x2fd36b, bad: 0xff3b3b, uc: 0xffb000, path: 0xe0262f, proj: 0x46b3ff };
  const EDGE_SLOW = 0.1;               // slow-motion speed of the edge replay
  const EDGE_PRE = 0.22, EDGE_POST = 0.18;

  function renderSteps(now) {
    const names = ['1 · Edge', '2 · Hawk-Eye', '3 · Verdict'];
    $('rvSteps').innerHTML = names.map((n, i) => '<i class="' + (i < now ? 'done' : i === now ? 'now' : '') + '">' + (i < now ? '✓ ' : '') + n + '</i>').join('');
  }

  function startReview() {
    const B = G.B, c = B.d.c;
    G.state = 'review';
    clearReview();
    const R = G.results[G.ballNo];
    $('rvCards').innerHTML = '';
    $('rvVerdict').innerHTML = ''; $('rvVerdict').className = '';
    show('rvNext', false); show('rvReplay', false); show('rvReset', false); show('rvReplayEdge', false);
    show('review', true);
    G.review = { stage: 'edge', t: 0, R, c, cards: 0, verdict: false, tracked: false };
    renderSlow();
    if (!c.shot && !c.bat && !c.lateBat) {
      // shouldered arms: the bat was never near it, so the TV skips the edge check
      G.review.leave = true;
      $('rvBall').textContent = cap(G.B.ballName) + ' · ' + G.B.kph + ' km/h';
      addCard('ULTRAEDGE', 'NO SHOT · SKIPPED', 'good');
      G.review.cards = 1;
      startTracking();
      return;
    }
    startEdgeCheck();
  }

  function edgeCamera() {
    const B = G.B, hit = B.d.s.padHit;
    // square on the off side, slightly in front: you can see daylight between bat and pad
    const off = -B.L;
    if (G.review && G.review.free) {
      // the user has taken the camera: orbit around the point of impact
      camera.position.copy(orbitPos());
      camera.lookAt(orbit.target);
    } else {
      camera.position.copy(w(hit.x + off * 5.2, 0.75, hit.d - 2.6));
      camera.lookAt(w(hit.x + off * 0.1, 0.4, hit.d - 0.35));
    }
    camera.fov = fovFor(24); camera.updateProjectionMatrix();
  }

  function startEdgeCheck() {
    const r = G.review;
    r.stage = 'edge'; r.t = 0;
    setPlayersVisible(true);
    ball.visible = true;
    $('rvStage').textContent = 'Checking for an edge';
    renderSteps(0);
    $('rvBall').textContent = cap(G.B.ballName) + ' · ' + G.B.kph + ' km/h';
    show('uePanel', true); show('orbitHint', false); show('rvReset', true);
    r.lastEdgeT = G.B.tRel + G.B.d.s.tImp - EDGE_PRE;
    G.t = r.lastEdgeT;
    edgeCamera();
  }

  function updateEdge(dt) {
    const r = G.review, B = G.B, s = B.d.s;
    r.t += dt;
    const hold = 0.5;
    const tf = s.tImp - EDGE_PRE + clamp((r.t - hold) * EDGE_SLOW, 0, EDGE_PRE + EDGE_POST);
    const tNew = B.tRel + tf;
    fireEvents(r.lastEdgeT, tNew);
    r.lastEdgeT = tNew;
    G.t = tNew;
    poseAll(G.t);
    edgeCamera();
    drawEdgeTrace($('ueBig'), tf, true);
    // phones: the trace sits just above the review panel, clear of the bat and pad
    $('uePanel').style.bottom = innerWidth <= 640 ? ($('review').offsetHeight + 18) + 'px' : '';
    const done = r.t > hold + (EDGE_PRE + EDGE_POST) / EDGE_SLOW + 0.4;
    if (done && !r.edgeDone) {
      r.edgeDone = true;
      if (r.cards === 0) {
        addCard('ULTRAEDGE', r.c.bat ? 'SPIKE: BAT FIRST' : r.c.lateBat ? 'PAD FIRST, THEN BAT' : 'NO EDGE', r.c.bat ? 'bad' : 'good', true);
        r.cards = 1;
      }
      // a nick means not out, but the TV still shows the ball tracking for the record
      r.nextAt = r.t + (r.c.bat && !r.tracked ? 1.5 : 0.9);
    }
    if (r.edgeDone && r.nextAt && r.t >= r.nextAt) { r.nextAt = 0; startTracking(); }
  }

  // ---------- step 2: ball tracking ----------
  const orbit = { theta: 0, phi: 1, r: 12, target: REV_TARGET.clone() };
  function resetOrbit() {
    const off = REV_POS.clone().sub(REV_TARGET);
    orbit.target.copy(REV_TARGET);
    orbit.r = off.length();
    orbit.phi = Math.acos(off.y / orbit.r);
    orbit.theta = Math.atan2(off.x, off.z);
  }
  function orbitPos() {
    const sp = Math.sin(orbit.phi);
    return orbit.target.clone().add(V(orbit.r * sp * Math.sin(orbit.theta), orbit.r * Math.cos(orbit.phi), orbit.r * sp * Math.cos(orbit.theta)));
  }

  function startTracking() {
    const B = G.B, s = B.d.s, c = B.d.c, p = B.d.p, r = G.review;
    r.stage = 'track';
    show('uePanel', false);
    $('rvStage').textContent = c.bat ? 'Bat first: shown for the record' : r.leave ? 'No shot offered: straight to Hawk-Eye' : 'Ball tracking';
    renderSteps(1);
    show('rvReplayEdge', !r.leave);
    while (reviewG.children.length) { const ch = reviewG.children.pop(); ch.geometry && ch.geometry.dispose(); }
    setPlayersVisible(false);
    ball.visible = false;
    hideFx();

    // the in-line zone, stumps to stumps
    const zone = new THREE.Mesh(new THREE.PlaneGeometry(LBW.SH * 2, 20.12), new THREE.MeshBasicMaterial({ color: 0x3a8dff, transparent: true, opacity: 0.22, depthWrite: false }));
    zone.rotation.x = -Math.PI / 2; zone.position.copy(w(0, 0.011, 10.06));
    reviewG.add(zone);
    for (const sx of [-LBW.SH, LBW.SH]) {
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 20.12), new THREE.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.8 }));
      ln.rotation.x = -Math.PI / 2; ln.position.copy(w(sx, 0.012, 10.06)); reviewG.add(ln);
    }
    // live path, release to pad
    const N = 140;
    const livePts = [];
    for (let i = 0; i <= N; i++) { const q = LBW.pos(s, (s.tImp * i) / N); livePts.push(w(q.x, q.y, q.d)); }
    const tube = (arr, col, op) => {
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arr), arr.length * 2, LBW.R, 10, false);
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op >= 1 }));
      geo.setDrawRange(0, 0);
      reviewG.add(m);
      return m;
    };
    r.live = tube(livePts, COL.path, 1);
    r.livePts = livePts;
    const projPts = [];
    const tau0 = s.tImpTrue - s.T, tau1 = s.tStumps - s.T;
    for (let i = 0; i <= 30; i++) { const q = s.post(lerp(tau0, tau1, i / 30)); projPts.push(w(q.x, q.y, q.d)); }
    r.proj = tube(projPts, COL.proj, 0.6);
    r.projPts = projPts;
    // On a rewatch, also draw the same ball with no swing and no seam or spin: same release,
    // same pace and bounce, but dead straight out of the hand, so you can see how far it moved.
    const disc = (rad, col) => new THREE.Mesh(new THREE.CircleGeometry(rad, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
    if (G.rewatch != null) {
      const strPts = [], x0 = p.R.x;
      for (let i = 0; i <= 40; i++) { const t = (s.T * i) / 40, q = LBW.pos(s, t); strPts.push(w(x0 + s.vx0 * t, q.y, q.d)); }
      const pbx = x0 + s.vx0 * s.T, tauEnd = s.tStumps - s.T;
      for (let i = 1; i <= 40; i++) { const tau = (tauEnd * i) / 40, q = s.post(tau); strPts.push(w(pbx + s.vx0 * tau, q.y, q.d)); }
      r.straight = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strPts), 160, LBW.R * 0.75, 8, false),
        new THREE.MeshBasicMaterial({ color: 0xffd400, transparent: true, opacity: 0.9, depthWrite: false }));
      reviewG.add(r.straight);
      const sp = disc(LBW.R * 1.2, 0xffd400); sp.material.opacity = 0.85;
      sp.rotation.x = -Math.PI / 2; sp.position.copy(w(pbx, 0.013, p.P.d)); reviewG.add(sp);
      $('rvBall').textContent = cap(G.B.ballName) + ' · ' + G.B.kph + ' km/h · yellow line = same ball with no swing or spin';
    }

    r.pm = disc(LBW.R * 1.5, c.pitch === 'leg' ? COL.bad : COL.good);
    r.pm.rotation.x = -Math.PI / 2; r.pm.position.copy(w(p.P.x, 0.014, p.P.d)); reviewG.add(r.pm);
    const impCol = !c.impactCounts ? COL.good : c.impact === 'inline' ? COL.good : c.impact === 'uc' ? COL.uc : COL.bad;
    r.im = disc(LBW.R * 1.25, impCol); r.im.position.copy(w(s.padHit.x, s.padHit.y, s.padHit.d - 0.04)); reviewG.add(r.im);
    const wkCol = c.wickets === 'hitting' ? COL.good : c.wickets === 'uc' ? COL.uc : COL.bad;
    r.ghost = new THREE.Mesh(new THREE.SphereGeometry(LBW.R, 16, 12), new THREE.MeshBasicMaterial({ color: wkCol, transparent: true, opacity: 0.85 }));
    r.ghost.position.copy(w(s.stp.x, s.stp.y, LBW.STUMP_D - 0.04)); reviewG.add(r.ghost);
    r.box = new THREE.Mesh(new THREE.PlaneGeometry(LBW.SH * 2, LBW.ZT), new THREE.MeshBasicMaterial({ color: wkCol, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
    r.box.position.copy(w(0, LBW.ZT / 2, LBW.STUMP_D - 0.03)); reviewG.add(r.box);
    // a see-through ghost of the batter, frozen at the moment the ball struck, for context
    poseBatter(B.tImp, B);
    r.batGhost = batter.group.clone(true);
    r.batGhost.visible = true;
    r.batGhost.traverse((o) => { if (o.userData.outline) o.visible = false; else if (o.isMesh) { o.material = GHOST_MAT; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 2; } });
    reviewG.add(r.batGhost);
    linearise(reviewG);

    r.liveCount = r.live.geometry.index.count;
    r.projCount = r.proj.geometry.index.count;
    r.tt = 0;
    // camera glides from the edge camera into the orbit view
    resetOrbit();
    r.glide = 0;
    r.camFrom = camera.position.clone();
    r.lookFrom = camera.getWorldDirection(V(0, 0, 0)).multiplyScalar(5).add(camera.position);
    r.fovFrom = camera.fov;
    show('orbitHint', true);
    show('rvReset', true);
  }

  function setTrackVisibility(pl, pp) {
    const r = G.review, s = G.B.d.s;
    r.live.geometry.setDrawRange(0, Math.floor(r.liveCount * pl / 3) * 3);
    r.proj.geometry.setDrawRange(0, Math.floor(r.projCount * pp / 3) * 3);
    r.pm.visible = pl >= s.T / s.tImp;
    r.im.visible = pl >= 1;
    r.ghost.visible = pp >= 1;
    r.box.visible = pp >= 1;
    // the tracked ball rides along the path
    trackBall.visible = pl > 0 && !(pp >= 1);
    if (pl < 1) {
      const i = pl * (r.livePts.length - 1), i0 = Math.floor(i), k = i - i0;
      trackBall.position.copy(r.livePts[i0]).lerp(r.livePts[Math.min(i0 + 1, r.livePts.length - 1)], k);
    } else if (pp < 1) {
      const i = pp * (r.projPts.length - 1), i0 = Math.floor(i), k = i - i0;
      trackBall.position.copy(r.projPts[i0]).lerp(r.projPts[Math.min(i0 + 1, r.projPts.length - 1)], k);
    }
  }

  function updateTrack(dt) {
    const r = G.review;
    r.t += dt;
    r.tt += dt;
    // camera: glide in, then the user's orbit
    if (r.glide < 1) {
      r.glide = Math.min(1, r.glide + dt / 1.1);
      const k = smooth(r.glide);
      camera.position.lerpVectors(r.camFrom, orbitPos(), k);
      camera.lookAt(r.lookFrom.clone().lerp(orbit.target, k));
      camera.fov = fovFor(lerp(r.fovFrom, 30, k));
    } else {
      camera.position.copy(orbitPos());
      camera.lookAt(orbit.target);
      camera.fov = fovFor(30);
    }
    camera.updateProjectionMatrix();
    // path animation (replayable)
    const tt = r.tt;
    const pl = smooth((tt - 0.5) / 1.8);
    const pp = smooth((tt - 2.4) / 0.9);
    setTrackVisibility(pl, pp);
    // cards appear once, in TV order
    if (!r.tracked) {
      const due = [[1.6, 'pitch'], [2.4, 'impact'], [3.4, 'wickets']];
      while (r.cards - 1 < due.length && tt >= due[r.cards - 1][0]) {
        const what = due[r.cards - 1][1];
        const c = r.c;
        if (what === 'pitch') addCard('PITCHING', c.pitch === 'leg' ? 'OUTSIDE LEG' : c.pitch === 'off' ? 'OUTSIDE OFF' : 'IN LINE', c.pitch === 'leg' ? 'bad' : 'good');
        if (what === 'impact') {
          const txt = !c.impactCounts ? 'OUTSIDE OFF · NO SHOT' : c.impact === 'inline' ? 'IN LINE' : c.impact === 'uc' ? "UMPIRE'S CALL" : ('OUTSIDE ' + (c.impSide === 'off' ? 'OFF' : 'LEG'));
          addCard('IMPACT', txt, !c.impactCounts ? 'good' : c.impact === 'inline' ? 'good' : c.impact === 'uc' ? 'uc' : 'bad');
        }
        if (what === 'wickets') {
          const txt = c.wickets === 'hitting' ? 'HITTING' : c.wickets === 'uc' ? "UMPIRE'S CALL" : (c.missWhy === 'over' ? 'MISSING · OVER' : 'MISSING');
          addCard('WICKETS', txt, c.wickets === 'hitting' ? 'good' : c.wickets === 'uc' ? 'uc' : 'bad');
        }
        r.cards++;
      }
      if (tt >= 4.0) {
        r.tracked = true;
        showVerdict();
        show('rvReplay', true);
        $('rvReplay').textContent = '↺ Hawk-Eye';
      }
    }
  }

  function addCard(label, value, cls, withTrace) {
    const el = document.createElement('div');
    el.className = 'rcard ' + cls;
    el.innerHTML = `<span>${label}</span><b>${value}</b>`;
    if (withTrace) {
      const cv = document.createElement('canvas'); cv.width = 320; cv.height = 56;
      el.appendChild(cv);
      drawEdgeTrace(cv, G.B.d.s.tImp + EDGE_POST, false);
    }
    $('rvCards').appendChild(el);
    Sfx.blip();
  }

  const DIFF_TXT = { easy: 'Easy call', medium: 'Fair test', hard: 'Hard call' };
  function showVerdict() {
    const r = G.review;
    if (r.verdict) return;
    r.verdict = true;
    const R = r.R, c = r.c;
    const truthTxt = c.truth === 'UC' ? "UMPIRE'S CALL" : c.truth;
    $('rvVerdict').className = R.correct ? 'ok' : 'no';
    $('rvVerdict').innerHTML = `
      <div class="vtop"><div class="vd ${R.correct ? 'ok' : 'no'}">${R.correct ? '✓ CORRECT' : '✗ WRONG'}</div><div class="vpts ${R.pts ? '' : 'zero'}">+${R.pts}</div></div>
      <div class="vline">You gave <b>${R.call}</b> · Review: <b>${truthTxt}</b></div>
      <div class="vwhy">${LBW.explain(c)}</div>
      <div class="vmeta"><span class="vdiff ${R.diff}">${DIFF_TXT[R.diff] || ''}</span><span>${R.correct ? '100 for the call + ' + R.bonus + ' speed bonus (' + R.secs.toFixed(1) + ' s)' : 'No points. The speed bonus only counts on a correct call.'}</span></div>`;
    $('rvStage').textContent = R.correct ? 'You got it right' : 'You got it wrong';
    renderSteps(2);
    show('rvNext', true);
    $('rvNext').textContent = G.rewatch != null ? 'Back to the over ▶' : G.ballNo >= 5 ? 'See the over ▶' : 'Next ball ▶';
    R.correct ? Sfx.good() : Sfx.bad();
    // build the next delivery now, while the review is on screen, so the next ball starts instantly
    if (G.rewatch == null && G.ballNo < 5) setTimeout(prepareNext, 80);
  }

  function prepareNext() {
    if (G.state !== 'review' || G.pending || G.rewatch != null) return;
    const cur = G.ballNo;
    G.ballNo = cur + 1;
    try { G.pending = { idx: cur + 1, B: setupBall() }; } finally { G.ballNo = cur; }
  }

  function replayReview() {
    const r = G.review;
    if (!r) return;
    if (r.stage === 'track') { r.tt = 0.35; return; }
    replayEdge();
  }
  function replayEdge() {
    const r = G.review;
    if (!r) return;
    r.stage = 'edge'; r.t = 0; r.edgeDone = false; r.nextAt = 0;
    startEdgeCheck();
  }

  // replay speed: 1, 1/2 or 1/4, remembered between visits
  const SLOWS = [1, 0.5, 0.25];
  let slow = SLOWS.includes(+localStorage.getItem('umpire.slow')) ? +localStorage.getItem('umpire.slow') : 1;
  function renderSlow() { $('rvSlow').textContent = '🐢 ' + (slow === 1 ? '1×' : slow === 0.5 ? '½×' : '¼×'); $('rvSlow').classList.toggle('on', slow !== 1); }
  function cycleSlow() { slow = SLOWS[(SLOWS.indexOf(slow) + 1) % SLOWS.length]; localStorage.setItem('umpire.slow', slow); renderSlow(); }
  $('rvSlow').onclick = cycleSlow;

  function updateReview(dt) {
    const r = G.review; if (!r) return;
    dt *= slow;
    if (r.stage === 'edge') updateEdge(dt);
    else if (r.stage === 'track') updateTrack(dt);
    else if (r.stage === 'done') { r.t += dt; edgeCamera(); }
  }

  // UltraEdge-style stump-mic trace, drawn up to flight time `tNow`
  function drawEdgeTrace(cv, tNow, big) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#071019'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(90,200,255,0.1)'; g.lineWidth = 1;
    for (let x = 0; x < W; x += W / 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
    if (!G.B) return;
    const s = G.B.d.s;
    const t0 = s.tImp - EDGE_PRE, span = EDGE_PRE + EDGE_POST;
    const xOf = (t) => ((t - t0) / span) * W;
    const pp = G.B.d.p, nk = pp.nickK == null ? 0.5 : pp.nickK;
    const padX = xOf(s.tImp), edgeX = s.edgeAt ? xOf(s.edgeAt.t) : pp.lateBat ? xOf(s.tImp + pp.lateBat) : -9999;
    const spikeA = 0.2 + 0.75 * nk, spikeW = 3 + 6 * nk;
    const n = Math.floor(clamp(xOf(tNow), 0, W));
    const amp = H / 2 - 4, sc = W / 320;
    g.strokeStyle = '#5ee3ff'; g.lineWidth = big ? 2 : 1.4; g.beginPath();
    for (let x = 0; x <= n; x++) {
      let a = (Math.sin(x * 1.7 / sc + G.ballNo) * 0.5 + Math.sin(x * 4.3 / sc + 1.3) * 0.5) * amp * 0.05;
      const dp = (x - padX) / sc;
      if (dp >= 0 && dp < 40) a += Math.sin(dp * 0.6) * amp * 0.75 * Math.exp(-dp / 12);
      const de = (x - edgeX) / sc;
      if (de >= 0 && de < spikeW) a += ((Math.floor(de * 2) % 2) ? -1 : 1) * amp * spikeA * Math.exp(-de / (1 + 1.5 * nk));
      const y = H / 2 - a;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    if (big) {
      // ball position marker (a vertical cursor)
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.moveTo(n, 0); g.lineTo(n, H); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.75)'; g.font = `${12 * sc / 2}px Barlow, Arial`;
      if (n > padX && padX > 0) g.fillText('PAD', padX + 4, 16);
      if ((s.edgeAt || pp.lateBat) && n > edgeX) { g.fillStyle = '#ff6b6b'; g.fillText('BAT', pp.lateBat ? edgeX + 4 : edgeX - 34, pp.lateBat ? 30 : 16); }
    }
  }

  function nextBall() {
    if (G.state !== 'review' || !G.review || !G.review.verdict) return;
    show('orbitHint', false); show('uePanel', false);
    if (G.rewatch != null) { G.rewatch = null; G.ballNo = 6; return showSummary(); }
    G.ballNo++;
    if (G.ballNo >= 6) return showSummary();
    startBall();
  }

  // ---------------- orbit controls (ball tracking) ----------------
  const pointers = new Map();
  let pinchDist = 0;
  const canOrbit = () => G.state === 'review' && !!G.review;
  // take over the edge-check camera: orbit around the impact point from where it is now
  function freeEdgeCam() {
    const r = G.review;
    if (r.stage === 'track' || r.free) return;
    const h = G.B.d.s.padHit;
    orbit.target.copy(w(h.x, 0.4, h.d - 0.1));
    const off = camera.position.clone().sub(orbit.target);
    orbit.r = off.length();
    orbit.phi = Math.acos(clamp(off.y / orbit.r, -1, 1));
    orbit.theta = Math.atan2(off.x, off.z);
    r.free = true;
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (!canOrbit()) return;
    freeEdgeCam();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or stale pointer */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (G.review.stage === 'track' && G.review.glide < 1) G.review.glide = 1;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchDist = Math.hypot(a.x - b.x, a.y - b.y); }
    $('orbitHint').classList.add('used');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId) || !canOrbit()) return;
    const prev = pointers.get(e.pointerId);
    const cur = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, cur);
    if (pointers.size === 1) {
      orbit.theta -= (cur.x - prev.x) * 0.006;
      orbit.phi = clamp(orbit.phi - (cur.y - prev.y) * 0.006, 0.12, 1.53);
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist) orbit.r = clamp(orbit.r * pinchDist / d, 1.5, 40);
      pinchDist = d;
    }
  });
  const endPtr = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinchDist = 0; };
  canvas.addEventListener('pointerup', endPtr);
  canvas.addEventListener('pointercancel', endPtr);
  canvas.addEventListener('wheel', (e) => {
    if (!canOrbit()) return;
    e.preventDefault();
    freeEdgeCam();
    orbit.r = clamp(orbit.r * Math.exp(e.deltaY * 0.0012), 1.5, 40);
  }, { passive: false });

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
    setPlayersVisible(true);
    ball.visible = true;
    show('review', false); show('hud', false); show('decide', false);
    const right = G.results.filter((r) => r.correct).length;
    const [, title, blurb] = RATINGS.find(([n]) => right >= n);
    // best score is settled once per over (watching balls again doesn't change it)
    if (!G.summarised) {
      const key = 'umpire.best.test';
      const best = +(localStorage.getItem(key) || 0);
      G.summarised = { best, isBest: G.score > best };
      if (G.score > best) localStorage.setItem(key, G.score);
    }
    const { best, isBest } = G.summarised;
    $('smTitle').textContent = title;
    $('smBlurb').textContent = blurb;
    const totBonus = G.results.reduce((a, x) => a + (x.bonus || 0), 0);
    $('smScore').innerHTML = `<div class="stat"><span class="label">Correct</span><b>${right}/6</b></div><div class="stat"><span class="label">Points</span><b class="gold">${G.score}</b></div><div class="stat"><span class="label">Speed bonus</span><b>+${totBonus}</b></div><div class="stat"><span class="label">Best</span><b>${isBest ? G.score + '<em>NEW</em>' : best}</b></div>`;
    $('smRows').innerHTML = G.results.map((r, i) => {
      const truth = r.truth === 'UC' ? "Umpire's call" : r.truth;
      return `<tr class="${r.correct ? 'ok' : 'no'}" data-i="${i}" tabindex="0" title="Watch this ball and its review again"><td>${i + 1}</td><td>${cap(r.ballName || '')}<br><small style="color:var(--faint)">${r.desc.split(' · ')[0].replace('Right-arm ', '')} · <span style="white-space:nowrap">${r.kph} km/h</span></small></td><td class="hideS"><span class="dtag ${r.diff}">${(DIFF_TXT[r.diff] || '').split(' ')[0]}</span></td><td>${r.call}</td><td>${truth}</td><td class="res">${r.correct ? '✓ +' + r.pts : '✗ 0'}</td><td class="watch" aria-label="Watch again">▶<span class="wTxt"> Watch</span></td></tr>`;
    }).join('');
    show('summary', true);
  }

  // ---------------- input ----------------
  $('btnOut').onclick = () => decide('OUT');
  $('btnNot').onclick = () => decide('NOT OUT');
  $('rvNext').onclick = () => nextBall();
  $('rvReplay').onclick = () => replayReview();
  $('rvReset').onclick = () => { const r = G.review; if (!r) return; if (r.stage === 'track') resetOrbit(); else r.free = false; };
  $('viewBtn').onclick = () => { view = view === 'focus' ? 'wide' : 'focus'; localStorage.setItem('umpire.view2', view); renderTop(); };
  // sound panel: separate music and effects volume (0-10), remembered between visits
  function renderSound() {
    for (const [bus, id] of [['music', 'barMusic'], ['sfx', 'barSfx']]) {
      const v = Sfx.level(bus);
      $(id).innerHTML = Array.from({ length: 10 }, (_, i) => '<i class="' + (i < v ? 'on' : '') + '" style="height:' + (35 + i * 6.5) + '%"></i>').join('');
    }
    $('sndMute').textContent = Sfx.muted ? 'Unmute' : 'Mute all';
  }
  const toggleMute = () => { Sfx.init(); Sfx.setMuted(!Sfx.muted); localStorage.setItem('umpire.mute', Sfx.muted ? '1' : ''); renderTop(); };
  $('muteBtn').onclick = (e) => { e.stopPropagation(); Sfx.init(); show('sndPanel', $('sndPanel').hidden); renderSound(); };
  $('sndMute').onclick = (e) => { e.stopPropagation(); toggleMute(); };
  document.querySelectorAll('.sndB').forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation(); Sfx.init();
      const bus = b.dataset.bus;
      Sfx.setLevel(bus, Sfx.level(bus) + +b.dataset.d);
      if (Sfx.muted) { Sfx.setMuted(false); localStorage.setItem('umpire.mute', ''); }
      localStorage.setItem('umpire.vol.' + bus, Sfx.level(bus));
      if (bus === 'sfx') Sfx.blip();
      renderTop();
    };
  });
  $('sndPanel').addEventListener('pointerdown', (e) => e.stopPropagation());
  document.addEventListener('pointerdown', (e) => { if (!$('sndPanel').hidden && !$('sndPanel').contains(e.target) && e.target !== $('muteBtn')) show('sndPanel', false); });
  for (const bus of ['music', 'sfx']) { const v = localStorage.getItem('umpire.vol.' + bus); if (v !== null && v !== '') Sfx.setLevel(bus, +v); }
  if (localStorage.getItem('umpire.mute')) Sfx.setMuted(true);
  $('btnStart').onclick = () => { Sfx.init(); startOver(); };
  $('smAgain').onclick = () => startOver();
  $('smRows').onclick = (e) => { const tr = e.target.closest('tr[data-i]'); if (tr) rewatch(+tr.dataset.i); };
  $('smRows').onkeydown = (e) => { const tr = e.target.closest('tr[data-i]'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); rewatch(+tr.dataset.i); } };
  // full screen (phones): the Fullscreen API where it exists; iPhone Safari has none, so explain Add to Home Screen
  const fsEl = document.documentElement;
  const canFs = !!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen);
  const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  function toggleFs() {
    if (!canFs) { show('fsTip', $('fsTip').hidden); return; }
    if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const p = (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl); if (p && p.catch) p.catch(() => {}); }
  }
  function renderFs() { const t = isFs() ? '✕ Exit full screen' : '⛶ Full screen'; $('fsBtn').title = t; $('fsBtn').setAttribute('aria-label', t); $('fsTitle').textContent = t; }
  ['fsBtn', 'fsTitle'].forEach((id) => { $(id).onclick = toggleFs; if (standalone) show(id, false); });
  $('fsTip').onclick = () => show('fsTip', false);
  document.addEventListener('fullscreenchange', renderFs); document.addEventListener('webkitfullscreenchange', renderFs);
  renderFs();

  // pause: Esc or the ❚❚ button. The game clock stops; the speed-bonus clock does not (no free thinking time).
  const PAUSABLE = ['intro', 'live', 'decide', 'signal', 'review', 'rewatch'];
  function setPause(on) {
    if (on && !PAUSABLE.includes(G.state)) return;
    G.paused = on;
    show('pause', on); show('sndPanel', false);
    if (on) $('pzResume').focus();
  }
  $('pauseBtn').onclick = () => setPause(true);
  $('pzResume').onclick = () => setPause(false);
  $('pzRestart').onclick = () => { setPause(false); show('review', false); show('decide', false); show('uePanel', false); show('orbitHint', false); show('rewatchTag', false); startOver(); };
  $('pzMenu').onclick = () => { setPause(false); clearReview(); setPlayersVisible(true); ball.visible = true; ['review', 'decide', 'uePanel', 'orbitHint', 'rewatchTag', 'hud', 'ballCard', 'signal', 'appeal'].forEach((id) => show(id, false)); G.rewatch = null; G.state = 'title'; show('title', true); showBest(); };
  $('rvReplayEdge').onclick = () => replayEdge();
  // watch a ball from the over again: the live delivery at full speed, then the full review
  function rewatch(i) {
    const R = G.results[i];
    if (!R || !R.B) return;
    G.rewatch = i; G.ballNo = i; G.B = R.B;
    clearReview();
    show('summary', false); show('hud', true); show('decide', false); show('review', false); show('uePanel', false); show('orbitHint', false);
    setPlayersVisible(true); ball.visible = true;
    G.t = 0; G.appealShown = true; G.state = 'rewatch';
    $('rewatchTag').textContent = 'BALL ' + (i + 1) + ' AGAIN · ' + R.B.desc.split(' · ')[0];
    show('rewatchTag', true);
    renderDots(); renderTop();
  }
  $('smMenu').onclick = () => { G.state = 'title'; show('summary', false); show('title', true); showBest(); };
  function showBest() { const b = localStorage.getItem('umpire.best.test'); $('bestLine').textContent = b ? 'Best over: ' + b + ' pts' : ''; }
  showBest();
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'escape') { setPause(!G.paused); return; }
    if (G.paused) return;
    if (G.state === 'decide') {
      if (k === 'o' || k === 'arrowup') decide('OUT');
      else if (k === 'n' || k === 'arrowdown') decide('NOT OUT');
    }
    if (G.state === 'review' && G.review) {
      if ((k === ' ' || k === 'enter') && G.review.verdict) { e.preventDefault(); nextBall(); }
      if (k === 'r' && !$('rvReplay').hidden) replayReview();
      if (k === 's') cycleSlow();
    }
    if (k === 'f' && !e.ctrlKey && !e.metaKey) toggleFs();
    if (k === 'v') $('viewBtn').onclick();
    if (k === 'm') toggleMute();
  });

  // ---------------- loop ----------------
  let last = performance.now();
  let titleT = 0;
  // a demo ball on the title screen
  G.overBowler = newOverBowler(); G.plan = LBW.overPlan(); G.B = setupBall();

  function tick(now) {
    const dt = G.paused ? 0 : Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;

    if (G.state === 'title' || G.state === 'summary') {
      titleT += dt * 0.8;
      if (titleT > G.B.tImp + 3) { titleT = 0; G.overBowler = newOverBowler(); G.plan = LBW.overPlan(); G.ballNo = 0; G.B = setupBall(); }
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
        if (G.introT > 2.0) { $('ballCard').classList.add('fade'); }
        if (G.introT > 2.4) { show('ballCard', false); G.state = 'live'; }
      } else if (G.state === 'live' || G.state === 'decide' || G.state === 'signal' || G.state === 'rewatch') {
        if (G.state === 'decide') renderBonus();
        const prev = G.t;
        let nt = Math.min(G.t + dt * LV().timeScale * (G.state === 'rewatch' ? slow : 1), G.B.tImp + 4);
        const tb = G.B.tRel + G.B.d.s.T;
        if (prev < tb && nt > tb) nt = tb;       // always show the frame where the ball meets the pitch
        G.t = nt;
        fireEvents(prev, G.t);
        if (G.state === 'live' && !G.appealShown && G.t >= G.B.tAppeal) {
          G.appealShown = true;
          const el = $('appeal'); show('appeal', true); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
          setTimeout(() => show('appeal', false), 1400);
        }
        if (G.state === 'live' && G.t >= G.B.tImp + 0.9) goDecide();
        if (G.state === 'rewatch' && G.t >= G.B.tImp + 0.9) { show('rewatchTag', false); startReview(); }
      }
      poseAll(G.t);
      // umpire's eyes: steady, with a little life
      camera.position.copy(UMP_POS).add(V(Math.sin(now * 0.0011) * 0.004, Math.sin(now * 0.0017) * 0.006, 0));
      camera.lookAt(UMP_LOOK);
      camera.fov = window.__fov || fovFor(VIEW_FOV[view]); camera.updateProjectionMatrix();
    }
    // keep the action clear of the review panel on wide screens
    const W = window.innerWidth, H = window.innerHeight;
    const rv = G.state === 'review';
    const shift = rv && W > 900 ? Math.min(200, W * 0.12) : 0;
    const vshift = rv && W <= 700 && H > W ? H * 0.22 : 0;   // phones: lift the picture above the panel
    if (shift || vshift) camera.setViewOffset(W, H, shift, vshift, W, H); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    camera.updateProjectionMatrix();
    if (window.__cam) { camera.position.set(...window.__cam.p); camera.lookAt(...window.__cam.t); camera.fov = window.__cam.fov || 30; camera.updateProjectionMatrix(); }   // debug: inspect the scene
    renderer.render(scene, camera);
  }
  function frame(now) { tick(now); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  // test hook
  window.__ump = { rewatch, renderer, scene, G, LBW, decide, nextBall, startOver, startBall, startReview, replayReview, poseAll, camera, orbit, batter,
    step: (s) => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) tick(last + 1000 / 60); } };
})();
