// Umpire's Call — simple articulated figures posed by joint positions.
'use strict';

const Figure = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const UP = V(0, 1, 0);
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
  const cylTaper = new THREE.CylinderGeometry(0.8, 1, 1, 10, 1);
  const sph = new THREE.SphereGeometry(1, 14, 10);
  const half = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const mats = {};
  const mat = (c, rough = 0.85) => mats[c + rough] || (mats[c + rough] = new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 }));

  const SKINS = [0xe0b394, 0xc68e6a, 0x8d5a3c, 0xf0c8a8, 0x6b4430, 0xd9a47c];

  // ---------- 2-bone IK ----------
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

  class Rig {
    // opts: kit, skin, pads, helmet, cap, hat, gloves, bat, keeper
    constructor(opts = {}) {
      this.o = opts;
      this.group = new THREE.Group();
      const kit = mat(opts.kit || 0xf2eee2);
      const skin = mat(opts.skin || LBW.pick(SKINS));
      const shoe = mat(opts.shoe || 0xf5f5f5, 0.6);
      const glove = mat(opts.gloveColor || 0xf8f8f8, 0.7);
      const add = (geo, m) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; this.group.add(x); return x; };
      this.m = {
        torso: add(cylTaper, kit), pelvis: add(sph, opts.trousers ? mat(opts.trousers) : kit),
        neck: add(cyl, skin), head: add(sph, skin),
        lUA: add(cyl, kit), rUA: add(cyl, kit), lFA: add(cyl, opts.longSleeve ? kit : skin), rFA: add(cyl, opts.longSleeve ? kit : skin),
        lH: add(sph, opts.gloves ? glove : skin), rH: add(sph, opts.gloves ? glove : skin),
        lT: add(cyl, opts.trousers ? mat(opts.trousers) : kit), rT: add(cyl, opts.trousers ? mat(opts.trousers) : kit),
        lS: add(cyl, opts.pads ? mat(0xfdfdfb, 0.6) : (opts.trousers ? mat(opts.trousers) : kit)),
        rS: add(cyl, opts.pads ? mat(0xfdfdfb, 0.6) : (opts.trousers ? mat(opts.trousers) : kit)),
        lF: add(box, shoe), rF: add(box, shoe),
      };
      if (opts.helmet) {
        this.m.helm = add(half, mat(opts.helmet, 0.4));
        this.m.grille = add(new THREE.TorusGeometry(1, 0.08, 6, 14, Math.PI), mat(0x999999, 0.3));
      } else if (opts.hat) {
        this.m.helm = add(half, mat(opts.hat));
        this.m.brim = add(new THREE.CylinderGeometry(1, 1, 1, 16), mat(opts.hat));
      } else if (opts.cap) {
        this.m.helm = add(half, mat(opts.cap, 0.6));
      }
      if (opts.bat) {
        this.m.handle = add(cyl, mat(0x222222, 0.5));
        this.m.blade = add(box, mat(0xdcc48e, 0.7));
      }
      this.j = {};
    }

    // j: pelvis, neck, head, lSh, rSh, lHip, rHip, lKn, rKn, lAn, rAn, lEl, rEl, lHa, rHa, fwd (unit), batDir?, batFace?
    pose(j) {
      this.j = j;
      const m = this.m, o = this.o;
      // torso as tapered cylinder from pelvis to neck
      segment(m.torso, j.pelvis.clone().add(V(0, 0.05, 0)), j.neck, 0.17, 0.12);
      const side = j.rSh.clone().sub(j.lSh); side.y = 0;
      if (side.lengthSq() > 1e-6) {
        // twist the torso to face across the shoulders
        const up = j.neck.clone().sub(j.pelvis).normalize();
        const s = side.normalize();
        const f = new THREE.Vector3().crossVectors(s, up).normalize();
        const s2 = new THREE.Vector3().crossVectors(up, f).normalize();
        const mtx = new THREE.Matrix4().makeBasis(s2, up, f);
        m.torso.quaternion.setFromRotationMatrix(mtx);
      }
      m.pelvis.position.copy(j.pelvis); m.pelvis.scale.set(0.16, 0.12, 0.13);
      m.pelvis.quaternion.copy(m.torso.quaternion);
      segment(m.neck, j.neck, j.head, 0.05);
      m.head.position.copy(j.head); m.head.scale.setScalar(0.105);
      segment(m.lUA, j.lSh, j.lEl, 0.055); segment(m.rUA, j.rSh, j.rEl, 0.055);
      segment(m.lFA, j.lEl, j.lHa, 0.045); segment(m.rFA, j.rEl, j.rHa, 0.045);
      const hr = o.gloves ? 0.06 : 0.045;
      m.lH.position.copy(j.lHa); m.lH.scale.setScalar(hr);
      m.rH.position.copy(j.rHa); m.rH.scale.setScalar(hr);
      segment(m.lT, j.lHip, j.lKn, 0.075); segment(m.rT, j.rHip, j.rKn, 0.075);
      if (o.pads) {
        const ext = (a, b, up, down) => { const d = b.clone().sub(a).normalize(); return [a.clone().addScaledVector(d, -up), b.clone().addScaledVector(d, down)]; };
        const [la, lb] = ext(j.lKn, j.lAn, 0.1, 0.02); segment(m.lS, la, lb, 0.085, 0.075);
        const [ra, rb] = ext(j.rKn, j.rAn, 0.1, 0.02); segment(m.rS, ra, rb, 0.085, 0.075);
      } else {
        segment(m.lS, j.lKn, j.lAn, 0.06); segment(m.rS, j.rKn, j.rAn, 0.06);
      }
      const foot = (mesh, an, fw) => {
        const f = fw.clone(); f.y = 0; f.normalize();
        mesh.position.copy(an).addScaledVector(f, 0.07); mesh.position.y = Math.max(0.035, an.y - 0.04);
        mesh.scale.set(0.1, 0.07, 0.27);
        mesh.quaternion.setFromUnitVectors(V(0, 0, 1), f);
      };
      foot(m.lF, j.lAn, j.lFoot || j.fwd); foot(m.rF, j.rAn, j.rFoot || j.fwd);
      if (m.helm) {
        const f = (j.look || j.fwd).clone(); f.y = 0; f.normalize();
        m.helm.position.copy(j.head).add(V(0, 0.01, 0)).addScaledVector(f, -0.005);
        m.helm.scale.set(0.122, 0.12, 0.13);
        m.helm.quaternion.setFromUnitVectors(V(0, 0, 1), f);
        if (m.grille) {
          m.grille.position.copy(j.head).addScaledVector(f, 0.09).add(V(0, -0.02, 0));
          m.grille.scale.setScalar(0.1);
          const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), f);
          m.grille.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, Math.PI / 2)));
        }
        if (m.brim) {
          m.brim.position.copy(j.head).add(V(0, 0.02, 0));
          m.brim.scale.set(0.2, 0.01, 0.2);
        }
      }
      if (m.blade && j.batDir) {
        const top = j.lHa.clone().add(j.rHa).multiplyScalar(0.5).addScaledVector(j.batDir, -0.08);
        const hEnd = top.clone().addScaledVector(j.batDir, 0.3);
        segment(m.handle, top, hEnd, 0.017);
        const toe = hEnd.clone().addScaledVector(j.batDir, 0.56);
        m.blade.position.copy(hEnd).add(toe).multiplyScalar(0.5);
        const face = (j.batFace || V(0, 0, 1)).clone();
        face.sub(j.batDir.clone().multiplyScalar(face.dot(j.batDir))).normalize();
        const x = new THREE.Vector3().crossVectors(j.batDir, face).normalize();
        m.blade.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, j.batDir, face));
        m.blade.scale.set(0.108, 0.56, 0.05);
        this.batToe = toe;
      }
    }

    setOpacity(a) {
      this.group.traverse((o) => {
        if (o.isMesh) {
          if (!o.userData.ownMat) { o.material = o.material.clone(); o.userData.ownMat = true; }
          o.material.transparent = a < 1; o.material.opacity = a; o.castShadow = a > 0.5;
        }
      });
    }
  }

  // ---------- generic pose builder ----------
  // Build a standing/running/crouching pose in a local frame (x right, z forward) — returned
  // in three.js group-local coordinates (forward = -z).
  function localPose(o) {
    // o: {crouch, lean, lFoot:[x,y,z], rFoot:[...], lHand:[...], rHand:[...], bob, twist, headLook}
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
    const head = neck.clone().add(L(0, 0.15, 0.02 + 0.06 * Math.sin(lean)));
    const lHip = pel.clone().add(L(-0.1, -0.04, 0)), rHip = pel.clone().add(L(0.1, -0.04, 0));
    const lAn = L(...o.lFoot), rAn = L(...o.rFoot);
    const knPole = L(0, 0, 1);
    const lKn = ik(lHip, lAn, 0.44, 0.44, knPole), rKn = ik(rHip, rAn, 0.44, 0.44, knPole);
    const lHa = L(...o.lHand), rHa = L(...o.rHand);
    const elPole = L(0, -1, -0.6);
    const lEl = ik(lSh, lHa, 0.3, 0.29, elPole.clone().add(L(-0.6, 0, 0))), rEl = ik(rSh, rHa, 0.3, 0.29, elPole.clone().add(L(0.6, 0, 0)));
    return { pelvis: pel, neck, head, lSh, rSh, lHip, rHip, lAn, rAn, lKn, rKn, lHa, rHa, lEl, rEl, fwd, look: o.look ? L(...o.look) : fwd };
  }

  return { Rig, ik, localPose, V, mat, SKINS };
})();
