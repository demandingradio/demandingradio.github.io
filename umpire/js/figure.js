// Umpire's Call — articulated players posed by joint positions.
// Drawn in a soft cel-shaded style with ink outlines: one sculpted body (shirt into trousers),
// tapered limbs that flow into rounded joints, mitten hands, simple faceless heads.
'use strict';

const Figure = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const UP = V(0, 1, 0);
  const tmpM = new THREE.Matrix4();

  // ---------- shared geometry ----------
  const limbG = new THREE.CylinderGeometry(0.8, 1, 1, 18, 1);         // top (b end) narrower
  const cylG = new THREE.CylinderGeometry(1, 1, 1, 14, 1);
  const sphG = new THREE.SphereGeometry(1, 20, 14);
  const halfG = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const boxG = new THREE.BoxGeometry(1, 1, 1);
  const torsoG = (() => {
    // one body from the crotch to the collar: hips, a little waist, chest, rounded shoulders
    const pts = [[0.0, 0], [0.55, 0.01], [0.84, 0.06], [0.95, 0.16], [0.92, 0.27], [0.865, 0.37], [0.86, 0.385], [0.86, 0.395], [0.865, 0.41], [0.9, 0.5], [0.98, 0.66], [1.02, 0.8], [0.94, 0.91], [0.66, 0.98], [0.34, 1.0], [0.0, 1.0]]
      .map(([r, y]) => new THREE.Vector2(r, y - 0.5));
    const g = new THREE.LatheGeometry(pts, 28);
    g.computeVertexNormals();
    return g;
  })();
  const peakG = new THREE.CylinderGeometry(1, 1, 1, 20, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
  const brimG = new THREE.CylinderGeometry(1, 1, 1, 24, 1);
  const torusG = new THREE.TorusGeometry(1, 0.06, 6, 18, Math.PI * 0.9);

  const mats = {};
  const mat = (c, rough, extra) => {
    const map = extra && extra.map;
    const k = c + '|' + (map ? map.uuid : '');
    return mats[k] || (mats[k] = map ? new THREE.MeshStandardMaterial({ map, roughness: 0.85, metalness: 0 }) : new THREE.MeshToonMaterial({ color: c, gradientMap: RAMP }));
  };
  // shirt above the waist, trousers below, with a soft belt shadow between
  // the body is painted with vertex colours (shirt above the waist, trousers below)
  const bodyCache = {};
  function bodyGeo(shirt, pants) {
    const k = shirt + '|' + pants;
    if (bodyCache[k]) return bodyCache[k];
    const g = torsoG.clone(), p = g.attributes.position;
    const cs = new THREE.Color(shirt).convertSRGBToLinear(), cp = new THREE.Color(pants).convertSRGBToLinear();
    const belt = cp.clone().multiplyScalar(0.72);
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 0.5;
      const c = y > 0.4 ? cs : y > 0.385 ? belt : cp;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return (bodyCache[k] = g);
  }
  const bodyMat = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true });
  bodyMat.userData.lin = true;
  const kitTexCache = {};
  function kitTex(shirt, pants) {
    const k = shirt + '|' + pants;
    if (kitTexCache[k]) return kitTexCache[k];
    const c = document.createElement('canvas'); c.width = 8; c.height = 128;
    const g = c.getContext('2d');
    const hex = (n) => '#' + n.toString(16).padStart(6, '0');
    g.fillStyle = hex(pants); g.fillRect(0, 0, 8, 128);
    g.fillStyle = hex(shirt); g.fillRect(0, 0, 8, 128 - 50);
    g.fillStyle = 'rgba(60,45,30,0.28)'; g.fillRect(0, 128 - 52, 8, 5);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
    return (kitTexCache[k] = t);
  }

  // pads: vertical bolsters + straps
  const padTex = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#f7f7f3'; g.fillRect(0, 0, 128, 256);
    for (let x = 0; x < 128; x += 26) {
      const gr = g.createLinearGradient(x, 0, x + 26, 0);
      gr.addColorStop(0, '#cfcfc8'); gr.addColorStop(0.25, '#fbfbf8'); gr.addColorStop(0.75, '#f2f2ee'); gr.addColorStop(1, '#c2c2ba');
      g.fillStyle = gr; g.fillRect(x, 0, 26, 256);
    }
    g.fillStyle = '#2a2f3a'; for (const y of [40, 120, 200]) g.fillRect(0, y, 128, 9);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
  })();
  const batTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, '#d8c08a'); gr.addColorStop(0.5, '#efdcae'); gr.addColorStop(1, '#d4ba82');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    g.strokeStyle = 'rgba(150,110,60,0.25)'; for (let x = 6; x < 64; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 2, 256); g.stroke(); }
    g.fillStyle = '#0d2c6b'; g.fillRect(8, 30, 48, 70); g.fillStyle = '#ffd400'; g.fillRect(14, 44, 36, 10); g.fillRect(14, 64, 36, 10);
    g.fillStyle = '#c8102e'; g.fillRect(8, 200, 48, 18);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.flipY = false; return t;  // blade +Y points to the toe
  })();

  // ---------- art direction: soft cel-shading + ink outlines ----------
  // Every player is lit with the same three-tone ramp and carries a thin warm-ink outline, so
  // each one reads as a single drawn figure rather than a pile of shiny parts.
  const RAMP = (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 1;
    const g = c.getContext('2d');
    ['#565656', '#8c8c8c', '#cdcdcd', '#ffffff'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i, 0, 1, 1); });
    const t = new THREE.CanvasTexture(c);
    t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false;
    return t;
  })();
  bodyMat.gradientMap = RAMP;
  const OUTLINE = { res: new THREE.Vector2(1280, 720) };
  const inkMat = new THREE.ShaderMaterial({
    uniforms: { res: { value: OUTLINE.res }, px: { value: 1.7 }, ink: { value: new THREE.Color(0x2b2019).convertSRGBToLinear() } },
    vertexShader: `
      uniform vec2 res; uniform float px;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vec4 clip = projectionMatrix * mv;
        vec2 dir = (projectionMatrix * vec4(n, 0.0)).xy;
        float l = length(dir); dir = l > 1e-5 ? dir / l : vec2(0.0);
        float w = px * mix(1.0, 0.5, smoothstep(6.0, 60.0, -mv.z));
        clip.xy += dir * w * 2.0 / res * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: `uniform vec3 ink; void main() { gl_FragColor = vec4(ink, 1.0); }`,
    side: THREE.BackSide,
  });
  inkMat.userData.lin = true;
  // boxes have split normals at the corners; give their outline a rounded set so it stays closed
  const smoothCache = new Map();
  function smoothGeo(geo) {
    if (!geo.parameters || geo.type !== 'BoxGeometry') return geo;
    if (smoothCache.has(geo)) return smoothCache.get(geo);
    const g2 = geo.clone(); const p = g2.attributes.position, n = g2.attributes.normal;
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    smoothCache.set(geo, g2); return g2;
  }
  function addInk(mesh) {
    const o = new THREE.Mesh(smoothGeo(mesh.geometry), inkMat);
    o.userData.outline = true; o.castShadow = false; o.receiveShadow = false;
    mesh.add(o); return o;
  }

  const SKINS = [0xe0b394, 0xc68e6a, 0x8d5a3c, 0xf0c8a8, 0x6b4430, 0xd9a47c, 0xb57a52];
  const HAIR = [0x1b1410, 0x3a2616, 0x5a3a20, 0x111111, 0x8a6a3a];

  // ---------- IK ----------
  function ik(a, c, l1, l2, pole) {
    const ac = c.clone().sub(a);
    let d = ac.length();
    const max = l1 + l2 - 0.001;
    if (d > max) { ac.multiplyScalar(max / d); d = max; }
    const dir = ac.clone().normalize();
    const aa = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - aa * aa));
    const perp = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir)));
    if (perp.lengthSq() < 1e-6) perp.set(0, 0, 1);
    perp.normalize();
    return a.clone().add(dir.multiplyScalar(aa)).add(perp.multiplyScalar(h));
  }

  function segment(mesh, a, b, r, rz) {
    const d = b.clone().sub(a);
    const len = d.length();
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.scale.set(r, Math.max(len, 0.001), rz || r);
    if (len > 1e-5) mesh.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
  }
  // orient a mesh with local Y along `along` and local Z towards `face`
  function orient(mesh, along, face) {
    const y = along.clone().normalize();
    const z = face.clone().sub(y.clone().multiplyScalar(face.dot(y)));
    if (z.lengthSq() < 1e-6) z.set(0, 0, 1);
    z.normalize();
    const x = new THREE.Vector3().crossVectors(y, z).normalize();
    mesh.quaternion.setFromRotationMatrix(tmpM.makeBasis(x, y, z));
  }

  class Rig {
    // opts: kit, trousers, skin, pads, helmet, cap, hat, gloves, gloveColor, bat, longSleeve, keeper, sweater
    constructor(opts = {}) {
      this.o = opts;
      this.group = new THREE.Group();
      const shirt = mat(opts.kit || 0xeee6d4, 0.85);
      const pants = mat(opts.trousers || 0xe6dec9, 0.85);
      const skin = mat(opts.skin || LBW.pick(SKINS), 0.6);
      const hair = mat(LBW.pick(HAIR), 0.9);
      const shoe = mat(opts.shoe || 0xf8f8f8, 0.5);
      const sole = mat(0x222222, 0.6);
      const glove = mat(opts.gloveColor || 0xf6f6f6, 0.6);
      const add = (geo, m, shadow = true, ink = true) => { const x = new THREE.Mesh(geo, m); x.castShadow = shadow; x.receiveShadow = false; this.group.add(x); if (ink) addInk(x); return x; };
      const sleeve = opts.longSleeve ? shirt : skin;
      const padM = opts.pads ? mat(0xffffff, 0, { map: padTex }) : null;
      const bodyG = bodyGeo(opts.kit || 0xeee6d4, opts.trousers || 0xe6dec9);
      this.m = {
        torso: add(bodyG, bodyMat), collar: add(cylG, shirt, true, false),
        neck: add(cylG, skin, true, false), head: add(sphG, skin),
        lSh: add(sphG, shirt), rSh: add(sphG, shirt), lUA: add(limbG, shirt), rUA: add(limbG, shirt),
        lElb: add(sphG, sleeve), rElb: add(sphG, sleeve), lFA: add(limbG, sleeve), rFA: add(limbG, sleeve),
        lH: add(sphG, opts.gloves ? glove : skin), rH: add(sphG, opts.gloves ? glove : skin),
        lHip: add(sphG, pants, true, false), rHip: add(sphG, pants, true, false),
        lT: add(limbG, pants), rT: add(limbG, pants), lKn: add(sphG, pants), rKn: add(sphG, pants),
        lS: add(limbG, pants), rS: add(limbG, pants),
        lF: add(sphG, shoe), rF: add(sphG, shoe), lSole: add(boxG, sole, false, false), rSole: add(boxG, sole, false, false),
      };
      if (opts.pads) {
        this.m.lPad = add(cylG, padM); this.m.rPad = add(cylG, padM);
        this.m.lRoll = add(sphG, padM, true, false); this.m.rRoll = add(sphG, padM, true, false);
      }
      if (opts.helmet) {
        const hm = mat(opts.helmet, 0.35);
        this.m.helm = add(halfG, hm);
        this.m.peak = add(peakG, hm);
        this.m.guard = add(halfG, hm);
        const gm = mat(0x9aa0a8);
        this.m.grille = [add(torusG, gm, false, false), add(torusG, gm, false, false), add(cylG, gm, false, false)];
      } else if (opts.hat) {
        this.m.helm = add(halfG, mat(opts.hat, 0.9));
        this.m.brim = add(brimG, mat(opts.hat, 0.9));
      } else if (opts.cap) {
        this.m.helm = add(halfG, mat(opts.cap, 0.8));
        this.m.peak = add(peakG, mat(opts.cap, 0.8));
      } else {
        this.m.helm = add(halfG, hair);
      }
      if (opts.bat) {
        this.m.handle = add(cylG, mat(0x8c1020));
        const wood = mat(0xd6bf8a);
        this.m.blade = add(boxG, [wood, wood, wood, wood, mat(0xffffff, 0, { map: batTex }), mat(0xcbb27a)]);
        this.m.spine = add(boxG, mat(0xcfb682), true, false);
      }
      this.j = {};
    }

    pose(j) {
      this.j = j;
      const m = this.m, o = this.o;
      const fwd = (j.fwd || V(0, 0, -1)).clone();
      // ---- torso ----
      const up = j.neck.clone().sub(j.pelvis);
      const tLen = up.length(); up.normalize();
      let side = j.rSh.clone().sub(j.lSh);
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      const tFace = new THREE.Vector3().crossVectors(side, up).normalize();   // chest direction
      const bot = j.pelvis.clone().addScaledVector(up, -0.15), topP = j.neck.clone().addScaledVector(up, 0.035);
      m.torso.position.copy(bot).lerp(topP, 0.5);
      orient(m.torso, up, tFace);
      m.torso.scale.set(0.182, bot.distanceTo(topP), 0.122);   // wide across the shoulders, shallow front-to-back
      segment(m.collar, j.neck.clone().addScaledVector(up, -0.03), j.neck.clone().addScaledVector(up, 0.03), 0.065);
      segment(m.neck, j.neck, j.head.clone().addScaledVector(up, -0.06), 0.048);
      // ---- head ----
      const look = (j.look || tFace).clone(); look.y = 0; if (look.lengthSq() < 1e-6) look.copy(tFace); look.normalize();
      m.head.position.copy(j.head); m.head.scale.set(0.092, 0.112, 0.1);
      orient(m.head, UP, look);
      // headwear
      if (m.helm) {
        m.helm.position.copy(j.head).add(V(0, 0.012, 0)).addScaledVector(look, -0.008);
        const big = o.helmet ? 1.18 : (o.hat ? 1.08 : 1.06);
        m.helm.scale.set(0.095 * big, 0.11 * big, 0.105 * big);
        orient(m.helm, UP, look);
      }
      if (m.peak) {
        m.peak.position.copy(j.head).add(V(0, o.helmet ? 0.05 : 0.035, 0)).addScaledVector(look, 0.075);
        m.peak.scale.set(0.1, 0.008, 0.1);
        orient(m.peak, UP, look);
        m.peak.rotateX(0.18);
      }
      if (m.brim) { m.brim.position.copy(j.head).add(V(0, 0.03, 0)); m.brim.scale.set(0.19, 0.006, 0.19); }
      if (m.guard) {
        m.guard.position.copy(j.head).add(V(0, -0.02, 0)).addScaledVector(look, -0.05);
        m.guard.scale.set(0.09, 0.07, 0.06);
        orient(m.guard, V(0, -1, 0), look.clone().negate());
      }
      if (m.grille) {
        const [g1, g2, bar] = m.grille;
        const q = new THREE.Quaternion();
        orient(g1, UP, look); q.copy(g1.quaternion);
        for (const [g, dy, r] of [[g1, -0.035, 0.1], [g2, -0.075, 0.095]]) {
          g.position.copy(j.head).add(V(0, dy, 0));
          g.scale.set(r, r, r);
          g.quaternion.copy(q);
          g.rotateX(Math.PI / 2); g.rotateZ(Math.PI * 0.05 - Math.PI);
        }
        bar.position.copy(j.head).add(V(0, -0.055, 0)).addScaledVector(look, 0.105);
        bar.scale.set(0.005, 0.06, 0.005); bar.quaternion.copy(q);
      }
      // ---- arms ----
      for (const s of ['l', 'r']) {
        const sh = j[s + 'Sh'], el = j[s + 'El'], ha = j[s + 'Ha'];
        m[s + 'Sh'].position.copy(sh); m[s + 'Sh'].scale.setScalar(0.06);
        segment(m[s + 'UA'], sh, el, 0.058);
        m[s + 'Elb'].position.copy(el); m[s + 'Elb'].scale.setScalar(0.046);
        segment(m[s + 'FA'], el, ha, 0.047);
        const h = m[s + 'H'];
        h.position.copy(ha);
        if (o.gloves) {
          const big = o.keeper ? 1.3 : 1;
          segment(h, el.clone().lerp(ha, 0.9), ha.clone().addScaledVector(ha.clone().sub(el).normalize(), 0.07), 1);
          h.scale.set(0.05 * big, 0.075 * big, 0.04 * big);
        } else { segment(h, el.clone().lerp(ha, 0.93), ha.clone().addScaledVector(ha.clone().sub(el).normalize(), 0.05), 1); h.scale.set(0.035, 0.055, 0.028); }
      }
      // ---- legs ----
      for (const s of ['l', 'r']) {
        const hip = j[s + 'Hip'], kn = j[s + 'Kn'], an = j[s + 'An'];
        m[s + 'Hip'].position.copy(hip); m[s + 'Hip'].scale.setScalar(0.07);
        segment(m[s + 'T'], hip, kn, 0.077);
        m[s + 'Kn'].position.copy(kn); m[s + 'Kn'].scale.setScalar(0.062);
        segment(m[s + 'S'], kn, an, 0.062);
        const ff = (j[s + 'Foot'] || fwd).clone(); ff.y = 0; if (ff.lengthSq() < 1e-6) ff.set(0, 0, -1); ff.normalize();
        const foot = m[s + 'F'];
        foot.position.copy(an).addScaledVector(ff, 0.06); foot.position.y = Math.max(0.045, an.y - 0.02);
        foot.scale.set(0.052, 0.046, 0.13);
        foot.quaternion.setFromUnitVectors(V(0, 0, 1), ff);
        const so = m[s + 'Sole'];
        so.position.copy(foot.position); so.position.y = Math.max(0.008, foot.position.y - 0.035);
        so.scale.set(0.08, 0.014, 0.23); so.quaternion.copy(foot.quaternion);
        if (o.pads) {
          // pad faces the way the foot points (towards the bowler for a batter's front pad)
          const along = kn.clone().sub(an); const len = along.length(); along.normalize();
          const pad = m[s + 'Pad'];
          const face = ff.clone();
          pad.position.copy(an).addScaledVector(along, len * 0.5 + 0.02).addScaledVector(face, 0.02);
          pad.scale.set(0.08, len + 0.16, 0.055);
          orient(pad, along, face);
          const roll = m[s + 'Roll'];
          roll.position.copy(kn).addScaledVector(face, 0.06).addScaledVector(along, 0.03);
          roll.scale.set(0.085, 0.07, 0.05);
          orient(roll, along, face);
        }
      }
      // ---- bat ----
      if (m.blade && j.batDir) {
        const top = j.lHa.clone().add(j.rHa).multiplyScalar(0.5).addScaledVector(j.batDir, -0.1);
        const hEnd = top.clone().addScaledVector(j.batDir, 0.3);
        segment(m.handle, top, hEnd, 0.018);
        const toe = hEnd.clone().addScaledVector(j.batDir, 0.56);
        const face = (j.batFace || V(0, 0, 1)).clone();
        m.blade.position.copy(hEnd).add(toe).multiplyScalar(0.5);
        orient(m.blade, j.batDir, face);
        m.blade.scale.set(0.108, 0.56, 0.035);
        m.spine.quaternion.copy(m.blade.quaternion);
        const back = V(0, 0, -1).applyQuaternion(m.blade.quaternion);
        m.spine.position.copy(m.blade.position).addScaledVector(back, 0.025).addScaledVector(j.batDir, 0.05);
        m.spine.scale.set(0.05, 0.4, 0.03);
        this.batToe = toe;
      }
    }
  }

  // ---------- generic pose builder ----------
  // Build a pose in a local frame (x right, y up, z forward) and return joints in three.js
  // group-local coordinates (forward = -z).
  function localPose(o) {
    const L = (x, y, z) => V(x, y, -z);
    const crouch = o.crouch || 0;
    const pel = L(o.px || 0, 0.95 - crouch + (o.bob || 0), o.pz || 0);
    const lean = o.lean || 0;
    const neck = pel.clone().add(L(o.sideLean || 0, 0.52 * Math.cos(lean), 0.52 * Math.sin(lean)));
    const fwd = L(0, 0, 1);
    const tw = o.twist || 0;
    const shx = 0.19 * Math.cos(tw), shz = 0.19 * Math.sin(tw);
    const lSh = neck.clone().add(L(-shx, -0.05, shz));
    const rSh = neck.clone().add(L(shx, -0.05, -shz));
    const head = neck.clone().add(L(0, 0.16, 0.02 + 0.06 * Math.sin(lean)));
    // hips can turn separately from the shoulders (hip-shoulder separation in a bowling action)
    const ht = o.hipTwist || 0, hx = 0.1 * Math.cos(ht), hz = 0.1 * Math.sin(ht);
    const lHip = pel.clone().add(L(-hx, -0.05, hz)), rHip = pel.clone().add(L(hx, -0.05, -hz));
    const lAn = L(...o.lFoot), rAn = L(...o.rFoot);
    const knPole = L(0, 0, 1);
    const lKn = ik(lHip, lAn, 0.44, 0.44, knPole), rKn = ik(rHip, rAn, 0.44, 0.44, knPole);
    const lHa = L(...o.lHand), rHa = L(...o.rHand);
    const elPole = L(0, -1, -0.6);
    const lEl = ik(lSh, lHa, 0.3, 0.29, elPole.clone().add(L(-0.6, 0, 0))), rEl = ik(rSh, rHa, 0.3, 0.29, elPole.clone().add(L(0.6, 0, 0)));
    return { pelvis: pel, neck, head, lSh, rSh, lHip, rHip, lAn, rAn, lKn, rKn, lHa, rHa, lEl, rEl, fwd, look: o.look ? L(...o.look) : fwd };
  }

  return { Rig, ik, localPose, V, mat, SKINS, OUTLINE, addInk, RAMP };
})();
