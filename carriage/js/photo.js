// Carriage: the camera. It's borrowed from the cabinet in the picture car's gallery; V puts it to your eye. Twelve to a roll, black and white.
// What you take is kept as a negative; the prints are made by hand in the darkroom (darkroom.js), and looked at in photo-look.js.
// Now and then there's something on the negative that wasn't in front of you: see ODDS below. (photo-lines.js has what's said about them.)
// Saves: localStorage `carriage_camera` (what was taken, what was printed, where the prints are) and the browser's own database `carriage_photos` (the pictures).
// A: { train, scene, cam, P, use, cast, june, snd, fx, say, hours, day, weather, tunnel, exposure, cinema, help, talking }
import * as THREE from '../vendor/three.module.js';
import { carAt, carFront, PICTURES } from './train-measure.js';
import { CARDS } from './shown-cards.js';
import { PHOTO as S, keep, store } from './photo-store.js';
import { canvas, clamp, damp } from './util.js';
import { settings } from './settings.js';
import { WHO } from './cast-day.js';

const ROLL = 12, W = 960, H = 640, WIDE = 50, LONG = 13;
const css = `#finder { position: fixed; inset: 0; pointer-events: none; opacity: 0; transition: opacity .16s; z-index: 6; } #finder.on { opacity: 1; }
#finder .hole { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); box-shadow: 0 0 0 200vmax rgba(6,5,4,.86); border-radius: 10px; }
#finder .hole::before { content: ''; position: absolute; inset: 0; border-radius: 10px; box-shadow: inset 0 0 40px rgba(0,0,0,.55); }
#finder .lines { position: absolute; inset: 4.5%; border: 1.5px solid rgba(255,240,205,.5); border-radius: 4px; -webkit-mask: linear-gradient(90deg, #000 12%, transparent 12% 88%, #000 88%), linear-gradient(#000 14%, transparent 14% 86%, #000 86%); -webkit-mask-composite: source-in; mask-composite: intersect; }
#finder .spot { position: absolute; left: 50%; top: 50%; width: 7%; aspect-ratio: 1; transform: translate(-50%, -50%); border: 1.5px solid rgba(255,240,205,.4); border-radius: 50%; }
#finder .left { position: absolute; right: 5.6%; bottom: 7%; font: 600 15px/1 Georgia, serif; color: rgba(255,240,205,.85); text-shadow: 0 1px 3px #000; } #finder.none .left { color: #e88; }
#shutter { position: fixed; inset: 0; background: #000; pointer-events: none; display: none; z-index: 7; } .aiming #help { z-index: 7; } .aiming #dot, .aiming #prompt { visibility: hidden; }`;

export function makeCamera(A) {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const finder = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'finder' })), shutter = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'shutter' }));
  finder.innerHTML = '<div class="hole"><div class="lines"></div><div class="spot"></div><div class="left"></div></div>'; const hole = finder.firstChild, counter = finder.querySelector('.left');
  const car = A.train.cars.find((c) => c.k === PICTURES), Z = (u) => carFront(PICTURES) - u;
  let up = false, want = WIDE, fov = WIDE, wait = 0, taken = null, wind = 0;

  // the camera itself, on its cushion until you borrow it
  const body = new THREE.Group(); {
    const m = (g, c, r, me = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: me }), black = m(0, 0x14110f, 0.75), chrome = m(0, 0xb9b6ae, 0.3, 0.85), glass = m(0, 0x101a26, 0.05, 0.3), put = (g, mat, x, y, z, rx = 0) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; body.add(o); };
    put(new THREE.BoxGeometry(0.136, 0.05, 0.032), black, 0, 0.03, 0); put(new THREE.BoxGeometry(0.138, 0.018, 0.034), chrome, 0, 0.064, 0); put(new THREE.BoxGeometry(0.138, 0.007, 0.034), chrome, 0, 0.0035, 0);
    put(new THREE.CylinderGeometry(0.024, 0.026, 0.026, 28), chrome, 0.008, 0.034, 0.028, Math.PI / 2); put(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 28), black, 0.008, 0.034, 0.045, Math.PI / 2); put(new THREE.CylinderGeometry(0.0135, 0.0135, 0.002, 24), glass, 0.008, 0.034, 0.0515, Math.PI / 2);
    put(new THREE.BoxGeometry(0.02, 0.011, 0.002), glass, -0.045, 0.063, 0.0175); put(new THREE.BoxGeometry(0.008, 0.008, 0.002), glass, 0.02, 0.063, 0.0175); for (const [x, r] of [[-0.052, 0.01], [0.032, 0.008], [0.054, 0.0105]]) put(new THREE.CylinderGeometry(r, r, 0.01, 20), chrome, x, 0.078, 0);
    body.scale.setScalar(1.25); body.position.set(-0.88, 0.895, Z(1.73)); body.rotation.y = 0.25; body.userData.keep = true; car.g.add(body);
  }
  body.visible = !S.own;

  function borrow() { S.own = true; S.left = ROLL; body.visible = false; keep(); A.fx().play('pickup'); A.say('The camera’s yours for the journey.', '<b>V</b> puts it to your eye. Twelve to a roll, and the darkroom’s three doors along'); A.help(); }
  function load() { if (!S.own) { A.say('A tin of film.', 'It wants a camera round it: there’s one on the cushion.'); return; } if (S.left === ROLL) { A.say('There’s a new roll in it already.'); return; } S.left = ROLL; keep(); A.fx().play('screw'); A.say('A new roll.', 'twelve more'); count(); }
  const count = () => { counter.textContent = S.left ? `${S.left}` : 'no film'; finder.classList.toggle('none', !S.left); };
  function raise(on) { if (on === up) return; up = on; if (up) { want = fov = WIDE; count(); fit(); } finder.classList.toggle('on', up); document.body.classList.toggle('aiming', up); A.fx().play(up ? 'pickup' : 'cloth'); A.help(); }
  const size = () => { const h = Math.min(innerHeight * 0.8, innerWidth * 0.86 / 1.5); return [h * 1.5, h]; };
  function fit() { const [w, h] = size(); hole.style.width = w + 'px'; hole.style.height = h + 'px'; } addEventListener('resize', fit);

  // ---------- pressing the button ----------
  function take() {
    if (wait || wind > 0) return; if (!S.left) { A.fx().play('tick'); A.say('That was the last of the roll.', 'there’s more film in the gallery, and the darkroom’s next to the pictures'); return; }
    wait = 3; shutter.style.display = 'block'; click();
  }
  function click() { const s = A.snd(); if (!s) return; const c = s.a, t = c.currentTime; for (const [at, f, d, v] of [[0, 2600, 0.018, 0.5], [0.055, 1500, 0.03, 0.4], [0.5, 900, 0.16, 0.1], [0.68, 1200, 0.12, 0.1]]) { const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = s.noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 2; g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0005, t + at + d); n.connect(b).connect(g).connect(s.master); n.start(t + at, Math.random() * 2); n.stop(t + at + d + 0.02); } }

  // ---------- what's there that wasn't ----------
  // each: may(): is it a picture it could be in?; put(): it's there, and what to undo; at: whereabouts, for the glass to find
  const undo = [], dark = new THREE.MeshStandardMaterial({ color: 0x1d1915, roughness: 1 }), lit = (k, c = 0xffffff) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c) }); m.color.multiplyScalar(k); m.toneMapped = false; return m; };
  const add = (g) => { A.scene.add(g); g.updateMatrixWorld(true); undo.push(() => { A.scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }); };
  // shapes lit by a lamp that isn't one of the game's: how bright each corner is, worked out once and painted on
  function lamplit(g, lamp, parts, power, reach = 99) {
    const n = new THREE.Vector3(), p = new THREE.Vector3(), b = bulb(), m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    for (const [geo, x, y, z, shade, rz = 0, rx = 0] of parts) {
      const o = new THREE.Mesh(geo, m), col = []; o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.updateMatrixWorld(true); const P = geo.attributes.position, N = geo.attributes.normal;
      for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); n.fromBufferAttribute(N, i).transformDirection(o.matrixWorld); const d = lamp.clone().sub(p), l = d.length(), v = shade * power * b * (Math.max(0, n.dot(d) / l) * 0.92 + 0.05) / (0.25 + l * l) * clamp(1.6 - l / reach * 1.6, 0, 1); col.push(v, v * 0.86, v * 0.66); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.add(o);
    }
  }
  const BX = (w, h, d) => new THREE.BoxGeometry(w, h, d, Math.ceil(w * 5), Math.ceil(h * 5), Math.ceil(d * 5));
  const flare = (g, p, size, k, turn = 0) => { const b = bulb(), h = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glow(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); h.material.color.setRGB(k, k * 0.82, k * 0.55).multiplyScalar(b); h.position.copy(p); h.rotation.y = turn; g.add(h); const s = new THREE.Mesh(new THREE.SphereGeometry(size * 0.035, 14, 10), lit(4 * b, 0xffe0b0)); s.position.copy(p); g.add(s); };
  const inCar = (k) => Math.abs(carAt(A.P.z) - k) < 0.01, night = () => { const h = A.hours(); return h > 19 || h < 5.5; }, bulb = () => 1 / clamp(A.exposure(), 0.3, 4);
  const seen = (p, pad = 0.9) => { const v = p.clone().project(A.cam); return Math.abs(v.x) < pad * size()[0] / innerWidth && Math.abs(v.y) < pad * size()[1] / innerHeight && v.z < 1 && v.z > -1; };
  // somebody who's sitting somewhere else on the train is borrowed for a sixtieth of a second: only their shape, and dark
  const sitters = () => [...A.cast().cast].filter((p) => p.me.pose === 'seat' && p.me.mode === 'idle' && p.me.seat && p.me.seat.src && !p.me.seat.src.lie && Math.abs(carAt(p.me.z) - carAt(A.P.z)) > 0.4 && !WHO[p.id].big);
  function sit(p, s, turn = 0) {
    const m = p.me, src = m.seat.src, back = -((m.x - src.near.x) * Math.sin(m.yaw) + (m.z - src.near.z) * Math.cos(m.yaw)), G = p.person.group, was = [G.position.clone(), G.quaternion.clone(), G.visible], mats = [];
    G.position.set(s.near.x - Math.sin(s.face) * back, m.y, s.near.z - Math.cos(s.face) * back); G.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.face - m.yaw + turn)); G.visible = true;
    G.traverse((o) => { if (o.isMesh) { mats.push([o, o.material]); o.material = dark; } }); G.updateMatrixWorld(true);
    undo.push(() => { G.position.copy(was[0]); G.quaternion.copy(was[1]); G.visible = was[2]; for (const [o, q] of mats) o.material = q; G.updateMatrixWorld(true); });
  }
  const laid = () => { const c = A.train.cars.find((q) => q.k === 9); return c.seats.filter((s) => s.near.x > 0.5).sort((a, b) => a.near.z - b.near.z)[0]; };
  const ODDS = {
    guest: { at: () => { const s = laid(); return new THREE.Vector3(s.near.x, 1.1, s.near.z); }, may() { return inCar(9) && !A.cast().inSeat(laid()) && A.P.seat !== laid() && sitters().length > 0; }, put() { sit(sitters()[0], laid(), 0.5); } },
    lantern: { at: () => new THREE.Vector3(-0.7, 0.05, carFront(19) - 22 - 15), may: () => (inCar(19) || carAt(A.P.z) === 19) && night() && !A.tunnel(), put() {
      const g = new THREE.Group(), q = this.at(), L = q.clone().add(new THREE.Vector3(0, 0, 0.12)), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14); lamplit(g, L, [[cap(0.22, 0.75), q.x - 0.36, q.y - 0.02, q.z, 1], [cap(0.19, 0.7), q.x - 0.36, q.y - 0.75, q.z, 0.8], [new THREE.SphereGeometry(0.115, 16, 14), q.x - 0.36, q.y + 0.72, q.z, 1.5], [new THREE.CylinderGeometry(0.17, 0.18, 0.05, 18), q.x - 0.36, q.y + 0.8, q.z, 0.4], [cap(0.06, 0.45), q.x - 0.16, q.y + 0.22, q.z + 0.03, 1, 1.05], [new THREE.PlaneGeometry(5, 7, 20, 28), q.x, -1.25, q.z + 1, 0.5, 0, -Math.PI / 2]], 0.42, 2.5); flare(g, L, 0.9, 0.7); add(g); } },
    house: { at: () => new THREE.Vector3(0.4, 1.1, Z(8)), may() { return A.train.roomAt(A.P) === 'cinema' && ![...A.cast().cast].some((p) => p.person.group.visible && A.train.roomAt({ x: p.me.x, z: p.me.z }) === 'cinema') && sitters().length > 3; },
      put() { const L = car.seats.filter((s) => s.kind === 'picture' && s !== A.P.seat && Math.hypot(s.near.x - A.P.x, s.near.z - A.P.z) > 0.9), W_ = sitters().slice(0, 9); W_.forEach((p, i) => { const s = L.splice((i * 5 + 2) % L.length, 1)[0]; if (s) sit(p, s); }); } },
    door: { at: () => new THREE.Vector3((-2.75 - 1.34) / 2, 1.1, carFront(2) - 0.12), may: () => inCar(2), put() {
      const q = this.at(), g = new THREE.Group(), b = bulb(), hole_ = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.98), new THREE.MeshBasicMaterial({ map: beyond(), toneMapped: false })); hole_.material.color.multiplyScalar(0.9 * b); hole_.position.set(q.x, 0.99, q.z - 0.02); hole_.rotation.y = Math.PI; g.add(hole_);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.98, 0.04), dark); leaf.position.set(q.x + 0.43, 0.99, q.z - 0.42); leaf.rotation.y = Math.PI / 2 - 0.18; g.add(leaf); add(g); } },
    platform: { at: () => new THREE.Vector3(5.2, 1.45, -0.5), may: () => A.P.x > -1.34 && Math.abs(A.P.z) < 2.6 && (night() || A.tunnel()), put() {
      const g = new THREE.Group(), L = new THREE.Vector3(4.6, 2.55, 0.75), C = (r, h) => new THREE.CylinderGeometry(r, r, h, 12, 8); lamplit(g, L, [
        [new THREE.PlaneGeometry(5, 14, 24, 60), 4.9, 0.16, 0.4, 0.8, 0, -Math.PI / 2], [BX(0.14, 0.5, 14), 2.35, -0.1, 0.4, 0.8], [C(0.035, 2.5), 4.75, 1.4, 0.9, 0.5], [BX(0.05, 0.4, 1.5), 5.2, 1.5, -0.5, 1.7], [BX(0.04, 0.48, 1.58), 5.23, 1.5, -0.5, 0.25], [C(0.03, 1.4), 5.24, 0.85, -1.1, 0.4], [C(0.03, 1.4), 5.24, 0.85, 0.1, 0.4],
        [BX(0.4, 0.045, 1.5), 4.9, 0.6, -0.5, 0.7], [BX(0.04, 0.34, 1.5), 5.1, 0.86, -0.5, 0.7], [BX(0.34, 0.42, 0.05), 4.9, 0.38, -1.1, 0.35], [BX(0.34, 0.42, 0.05), 4.9, 0.38, 0.1, 0.35], [BX(0.2, 0.42, 0.6), 4.35, 0.38, 0.5, 0.75], [BX(0.18, 0.32, 0.46), 4.3, 0.33, 1.12, 0.5], [BX(0.05, 3, 14), 7.2, 1.6, 0.4, 0.5]], 1.5);
      flare(g, L, 1.6, 0.55, -Math.PI / 2); add(g); } },
    frames: { at: () => new THREE.Vector3(1.28, 1.4, Z(2.72)), may() { const u = carFront(PICTURES) - A.P.z; return inCar(PICTURES) && u > 1.3 && u < 3.95 && !S.prints.some((p) => /^frame/.test(p.where)); }, near: 1.7, put() {
      const [c, g] = canvas(520, 360); CARDS.photo.draw(g, 520, 360, [], { of: 'two' }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const G = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); for (const f of car.frames) { const o = new THREE.Mesh(f.geometry.clone(), m); f.updateWorldMatrix(true, false); f.matrixWorld.decompose(o.position, o.quaternion, o.scale); o.position.add(new THREE.Vector3(0, 0, 0.003).applyQuaternion(o.quaternion)); G.add(o); } add(G); undo.push(() => t.dispose()); } },
  };
  let gl = null, bey = null;
  function glow() { if (gl) return gl; const [c, g] = canvas(128, 128), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(0.25, '#777'); q.addColorStop(0.6, '#1c1c1c'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); gl = new THREE.CanvasTexture(c); return gl; }
  // what's through the door: a corridor like this one, going on, and lit
  function beyond() {
    if (bey) return bey; const [c, g] = canvas(256, 600), cx = 128, cy = 270; g.fillStyle = '#3a342b'; g.fillRect(0, 0, 256, 600);
    for (let i = 0; i < 12; i++) { const k = 0.8 ** i, w = 128 * k, h = 330 * k, a = 50 + i * 15; g.fillStyle = `rgb(${a},${a * 0.93 | 0},${a * 0.82 | 0})`; g.fillRect(cx - w, cy - h * 0.8, w * 2, h * 1.8); g.fillStyle = `rgba(255,246,224,${0.25 + i * 0.05})`; g.beginPath(); g.ellipse(cx, cy - h * 0.74, 14 * k, 6 * k, 0, 0, 7); g.fill(); }
    const q = g.createRadialGradient(cx, cy, 4, cx, cy, 300); q.addColorStop(0, 'rgba(255,250,235,.95)'); q.addColorStop(0.25, 'rgba(255,246,224,.42)'); q.addColorStop(0.6, 'rgba(255,246,224,.1)'); q.addColorStop(1, 'rgba(255,246,224,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 600); bey = new THREE.CanvasTexture(c); bey.colorSpace = THREE.SRGBColorSpace; return bey;
  }

  // ---------- the moment itself: before and after the frame's drawn (main.js) ----------
  function before() {
    if (!wait || --wait !== 1) return; const [w, h] = size(); taken = { id: Date.now().toString(36), who: whoIsIn(), k: carAt(A.P.z), h: +A.hours().toFixed(2), day: A.day(), wx: A.weather(), tank: false };
    for (const name in ODDS) { if (S.found.includes(name)) continue; const o = ODDS[name]; let ok = false; try { ok = o.may() && seen(o.at()) && !(name !== 'lantern' && name !== 'platform' && A.use().occluded(o.at())); } catch (e) { ok = false; }
      if (!ok || (name === 'platform' && Math.cos(A.P.yaw + Math.PI / 2) < 0.3)) continue; const v = o.at().project(A.cam); o.put(); taken.odd = { n: name, x: +(0.5 + v.x / 2 * innerWidth / w).toFixed(3), y: +(0.5 - v.y / 2 * innerHeight / h).toFixed(3), r: name === 'frames' || name === 'house' ? 0.3 : 0.11 }; break; }
  }
  function after(el) {
    if (wait !== 1 || !taken) return; const [w, h] = size(), q = el.width / innerWidth, [c, g] = canvas(W, H); g.imageSmoothingQuality = 'high'; g.drawImage(el, (innerWidth - w) / 2 * q, (innerHeight - h) / 2 * q, w * q, h * q, 0, 0, W, H);
    for (const f of undo.splice(0).reverse()) f(); wait = 0; wind = 0.9; setTimeout(() => { shutter.style.display = 'none'; }, 70);
    // to black and white; and the meter, which helps, but not all the way: a picture in the dark's still a thin one
    const d = g.getImageData(0, 0, W, H), p = d.data; let sum = 0; for (let i = 0; i < p.length; i += 4) { const l = p[i] * 0.36 + p[i + 1] * 0.5 + p[i + 2] * 0.14; p[i] = l; sum += l; } const mean = sum / (W * H) / 255, gain = clamp((0.4 / Math.max(mean, 0.02)) ** 0.62, 0.7, 4.2); let m2 = 0;
    for (let i = 0; i < p.length; i += 4) { const x = p[i] / 255 * gain, l = 255 * (x < 0.75 ? x : 0.75 + 0.25 * (1 - Math.exp(-(x - 0.75) / 0.25))); p[i] = p[i + 1] = p[i + 2] = l; m2 += l; } g.putImageData(d, 0, 0); taken.mean = +(m2 / (W * H) / 255).toFixed(3);
    S.left--; S.shots.push(taken); store(taken.id, c); keep(); count(); taken = null; if (!S.left) setTimeout(() => A.say('That’s the roll.', 'the darkroom’s at the back of the picture car'), 900);
  }
  const head = new THREE.Vector3();
  function whoIsIn() {
    const L = [], j = A.june(), all = [...A.cast().cast]; if (j) all.push(j);
    for (const p of all) { const g = p.person.group, b = p.person.bones; if (!g.visible || !b.Head) continue; b.Head.getWorldPosition(head); head.y += 0.07; const d = head.distanceTo(A.cam.position); if (d > 8 || !seen(head, 1) || A.use().occluded(head)) continue; L.push([p === j ? 'june' : p.id, d]); }
    return L.sort((a, b) => a[1] - b[1]).slice(0, 8).map((q) => q[0]);
  }

  function step(dt) { if (wind > 0) wind -= dt; fov = damp(fov, want, 9, dt); if (up && (A.talking() || A.use().busy())) raise(false); }
  function key(e) {
    if (e.code === 'KeyV') { if (e.repeat) return true; if (!S.own) return false; if (!A.talking()) raise(!up); return true; } if (!up) return false;
    if (e.code === 'KeyE' || e.code === 'Enter') { if (!e.repeat) take(); e.preventDefault(); return true; } if (e.code === 'KeyQ') { raise(false); return true; } if (e.code === 'Equal' || e.code === 'Minus') { zoom(e.code === 'Equal' ? -1 : 1); return true; } return false;
  }
  const zoom = (s) => { want = clamp(want * (s > 0 ? 1.13 : 0.885), LONG, WIDE); };
  return { borrow, load, key, take, raise, step, before, after, ODDS, get up() { return up; }, get own() { return S.own; }, fov: () => fov, slow: () => (up ? fov / WIDE : 1), wheel(e) { if (!up) return false; zoom(e.deltaY); return true; },
    help: () => (up ? '<b>click</b> or <b>E</b> take it &nbsp; <b>wheel</b> closer &nbsp; <b>V</b> put it down' : null) };
}
