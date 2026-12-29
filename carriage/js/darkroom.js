// Carriage: the darkroom in the picture car. Lean over the light box and choose a negative; hold E to let the light through it onto the paper, and count;
// then the trays: the picture comes up in the first, and it's for you to say when; stop, fix, wash, and it's pegged on the line to dry.
// Everything's done under the red lamps. Switch the white one on too soon and the paper's fogged. (photo.js takes the pictures; photo-store.js has the chemistry; photo-look.js is for looking at them)
// A: { train, scene, cam, P, use, snd, fx, say, look, day, exposure, help, talking }
import * as THREE from '../vendor/three.module.js';
import { carAt, carFront, PICTURES } from './train-measure.js';
import { BENCH } from './train-cars-pictures.js';
import { PHOTO as S, keep, negative, print, paper as wet, greyOf, shot, came } from './photo-store.js';
import { canvas, clamp, damp, soft } from './util.js';
import { settings } from './settings.js';

const PI = Math.PI, H = PI / 2, PW = 0.33, PH = 0.22, LW = 450, LH = 300;
const css = `#darkLine { position: fixed; left: 50%; bottom: 13vh; transform: translateX(-50%); width: min(680px, 86vw); text-align: center; font: 17px/1.45 Georgia, serif; color: #f0cfc0; text-shadow: 0 1px 4px #000, 0 0 14px #000; pointer-events: none; opacity: 0; transition: opacity .3s; z-index: 6; overflow-wrap: anywhere; } #darkLine.on { opacity: 1; } #darkLine small { display: block; color: #c79a8a; font-size: 14px; margin-top: 3px; }
.printing #dot, .printing #prompt { visibility: hidden; }`;

export function makeDarkroom(A) {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })); const line = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'darkLine' }));
  const car = A.train.cars.find((c) => c.k === PICTURES), Z = (u) => carFront(PICTURES) - u, B = BENCH, X = B.x;
  let on = null, k = 0, at = null, page = 0, cell = 0, cur = [0.5, 0.5], T = 0, t = 0, un = 0, rock = 0, rockV = 0, fix = 0, fog = 0, grey = null, chosen = null, white = false, holding = false, beat = 0, told = '', fresh = 0, busyT = 0, pull = 0, went = 0;
  const lean = { x: 0, y: 0, z: 0, p: 0 }, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-H, -H, 0, 'YXZ'));
  const say = (a = '', b = '') => { const s = a + '|' + b; if (s === told) return; told = s; line.classList.toggle('on', !!a); if (a) { line.textContent = a; if (b) line.appendChild(document.createElement('small')).textContent = b; } };

  // the light box's film; the paper; what the enlarger throws on it
  const [box, bg] = canvas(870, 930), boxT = new THREE.CanvasTexture(box); boxT.colorSpace = THREE.SRGBColorSpace; const boxM = car.lightBox.material;
  const [pc, pg] = canvas(LW, LH), paperT = new THREE.CanvasTexture(pc), pd = pg.createImageData(LW, LH); paperT.colorSpace = THREE.SRGBColorSpace; paperT.anisotropy = 8;
  const sheet = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH, 12, 8), new THREE.MeshStandardMaterial({ map: paperT, color: 0xf4e4de, roughness: 0.5 })), rim = new THREE.Mesh(new THREE.PlaneGeometry(PW + 0.022, PH + 0.022, 12, 8), new THREE.MeshStandardMaterial({ color: 0xf4e4de, roughness: 0.55, side: THREE.DoubleSide })); rim.position.z = -0.0006; sheet.add(rim, face); sheet.visible = false; sheet.userData.keep = true; car.g.add(sheet);
  const [nc, ng] = canvas(LW, LH), negT = new THREE.CanvasTexture(nc); negT.colorSpace = THREE.SRGBColorSpace; const thrown = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: negT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); thrown.quaternion.copy(q); thrown.position.set(X - 0.02, B.y + 0.0345, Z(B.enlarger)); thrown.visible = false; thrown.userData.keep = true; car.g.add(thrown);
  const flat = (u, y = 0.024) => new THREE.Vector3(X - 0.02, B.y + y, Z(u)), SPOT = { expose: () => flat(B.enlarger, 0.033), develop: () => flat(B.trays[0]), stop: () => flat(B.trays[1]), fix: () => flat(B.trays[2]), wash: () => flat(B.sink, 0.04) }, from = new THREE.Vector3();

  // ---------- the roll, on the light box ----------
  const film = () => S.shots.filter((s) => s.tank).slice().reverse(), pages = () => Math.max(1, Math.ceil(film().length / 12)), here = () => film().slice(page * 12, page * 12 + 12);
  let drawing = 0;
  async function lay() {
    const mine = ++drawing, L = here(), cv = await Promise.all(L.map((s) => negative(s.id))); if (mine !== drawing) return; bg.fillStyle = '#e9e4d4'; bg.fillRect(0, 0, 870, 930);
    for (let r = 0; r < 4; r++) { if (!L[r * 3]) continue; const y = 14 + r * 230; bg.fillStyle = '#2a211b'; bg.fillRect(12, y, 846, 212); bg.fillStyle = '#e9e4d4'; for (let i = 0; i < 34; i++) for (const o of [5, 195]) bg.fillRect(20 + i * 24.8, y + o, 13, 12); }
    L.forEach((s, i) => { const x = 22 + (i % 3) * 278, y = 14 + Math.floor(i / 3) * 230 + 22; bg.save(); if (cv[i]) { bg.filter = 'invert(1) sepia(.25) brightness(.9)'; bg.drawImage(cv[i], x, y, 268, 168); } bg.restore(); if (S.prints.some((p) => p.shot === s.id)) { bg.fillStyle = '#b8321e'; bg.beginPath(); bg.arc(x + 14, y + 14, 7, 0, 7); bg.fill(); } if (i === cell) { bg.strokeStyle = '#ff5a30'; bg.lineWidth = 7; bg.strokeRect(x - 2, y - 2, 272, 172); } });
    boxT.needsUpdate = true;
  }
  const where = (s) => { const n = A.look.place(s); return n[0].toUpperCase() + n.slice(1); };
  function tellCell() { const s = here()[cell]; if (!s) { say(''); return; } say(where(s), [A.look.names(s), pages() > 1 ? `strip ${page + 1} of ${pages()}` : ''].filter(Boolean).join('   ')); }

  // ---------- step by step ----------
  function open() {
    if (on) return; if (white) { A.say('Not with the white light on.', 'the paper’s in the drawer, and it stays there'); return; }
    const raw = S.shots.filter((s) => !s.tank); if (!S.shots.length) { A.say('A light box, and nothing to put on it.', S.own ? 'take some photographs first: V' : 'there’s a camera to borrow at the front of this car'); return; }
    if (raw.length) { A.use().ui.fadeTo(1, 0.7, raw.length === 1 ? 'One picture, in the tank, in the dark.' : `${raw.length} pictures, in the tank, in the dark.`); A.fx().play('pour'); setTimeout(() => { for (const s of raw) s.tank = true; keep(); A.use().ui.fadeTo(0, 1.2, ''); start(); }, 2400); return; } start();
  }
  function start() { on = 'pick'; document.body.classList.add('printing'); page = 0; cell = 0; boxM.map = boxT; boxM.color.setScalar(1); boxM.needsUpdate = true; lay(); tellCell(); A.fx().play('switch'); A.help(); }
  function shut() { on = null; say(''); sheet.visible = false; thrown.visible = false; holding = false; document.body.classList.remove('printing'); boxM.map = null; boxM.color.set(0x140403); boxM.needsUpdate = true; A.help(); }
  async function choose() {
    const s = here()[cell]; if (!s || busyT) return; busyT = 1; const cv = await negative(s.id); busyT = 0; if (!on) return; if (!cv) { A.say('That one’s gone clear.', 'there’s nothing left on it'); return; }
    chosen = s; grey = greyOf(cv, LW, LH); ng.save(); ng.filter = 'invert(1)'; ng.drawImage(cv, 0, 0, LW, LH); ng.restore(); negT.needsUpdate = true; T = t = un = fix = fog = 0; went = 0; blank(); go('expose'); A.fx().play('paper');
    say('Hold E to let the light through, and count.', S.prints.length ? '' : 'Six ticks is about right. More for a bright picture, fewer for a dark one.');
  }
  function go(to) { from.copy(sheet.visible ? sheet.position : flat(B.box, 0.2)); on = to; pull = 0; sheet.visible = true; A.help(); }
  function blank() { wet(grey, LW, LH, { T: 0, t: 0 }, pd.data, 0); pg.putImageData(pd, 0, 0); paperT.needsUpdate = true; }
  function redraw() { wet(grey, LW, LH, { T, t, un, fog, stain: 0 }, pd.data); pg.putImageData(pd, 0, 0); paperT.needsUpdate = true; }
  function onward() {
    if (pull < 1) return;
    if (on === 'expose') { if (T < 0.3) { say('Hold E to let the light through, and count.', 'nothing’s reached the paper yet'); return; } go('develop'); fresh = 0; rock = 0; A.fx().play('pour', 0.4); say('Into the first tray.', S.prints.length ? '' : 'Move the mouse to rock it. Take it out with E when it looks right: it goes on darkening until you do.'); }
    else if (on === 'develop') { if (t < 1.5) return; go('stop'); redraw(); A.fx().play('pour', 0.3); say('Stopped.', ''); went = 0; }
    else if (on === 'fix') { go('wash'); went = 0; A.fx().play('tap', 0.5); say(fix < 0.9 ? 'Out of the fixer early.' : 'Fixed.', fix < 0.9 ? 'It’ll go brown, in time.' : ''); }
  }
  function peg() {
    const p = { id: Date.now().toString(36), shot: chosen.id, T: +T.toFixed(2), t: +t.toFixed(2), un: +un.toFixed(3), fix: +fix.toFixed(2), fog: +fog.toFixed(2), where: 'line', day: A.day() }; S.prints.push(p);
    const over = S.prints.filter((q) => q.where === 'line'); if (over.length > PEGS) over[0].where = 'you'; keep(); hang(); A.fx().play('tick'); const c = came(p); on = 'pick'; sheet.visible = false; lay(); A.help();
    say('Pegged up to dry.', p.fog > 0.35 ? 'The white light got to it.' : c === 'dark' ? 'A dark one. Less time under the lamp, or out of the first tray sooner.' : c === 'pale' ? 'A pale one. It wanted longer under the lamp.' : p.un > 0.08 ? 'Good, and a bit blotchy: rock the tray more.' : 'That’s a good one. It’s on the line behind you.');
  }

  // ---------- the line ----------
  const PEGS = 8, drying = new THREE.Group(); drying.userData.keep = true; car.g.add(drying); let hung = 0;
  async function hang() {
    const mine = ++hung, L = S.prints.filter((p) => p.where === 'line'), cv = await Promise.all(L.map((p) => print(p, 540))); if (mine !== hung) return; for (const o of [...drying.children]) { drying.remove(o); o.traverse((m) => { if (m.isMesh) { if (m.material.map) m.material.map.dispose(); m.geometry.dispose(); m.material.dispose(); } }); }
    L.forEach((p, i) => { if (!cv[i]) return; const tx = new THREE.CanvasTexture(cv[i]); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const g = new THREE.Group(), geo = new THREE.PlaneGeometry(0.3, 0.2, 6, 4), a = geo.attributes.position; for (let j = 0; j < a.count; j++) a.setZ(j, 0.012 * Math.cos(a.getX(j) * 9 + i) * (0.5 - a.getY(j) * 5) * 0.5);
      geo.computeVertexNormals(); const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.4 })), b = new THREE.Mesh(geo.clone(), new THREE.MeshStandardMaterial({ color: 0xe6e0d2, roughness: 0.8, side: THREE.BackSide })); g.add(f, b); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.05, 0.012), new THREE.MeshStandardMaterial({ color: 0x9a744a, roughness: 0.8 })); w.position.set(s * 0.12, 0.1, 0); g.add(w); }
      g.position.set(B.line.x, B.line.y - 0.108, Z(B.line.u1 - 0.2 - i * 0.42)); g.rotation.set(0, -H, (i % 2 ? 1 : -1) * 0.02); g.userData.sway = i; drying.add(g); });
  }

  // ---------- the gallery's frames ----------
  const cards = car.frames, blankM = cards.map((c) => c.material); let framed = 0;
  async function frames() {
    const mine = ++framed; for (let i = 0; i < cards.length; i++) { const p = S.prints.find((q) => q.where === 'frame:' + i), cv = p ? await print(p, 760) : null; if (mine !== framed) return; if (cards[i].material !== blankM[i]) { cards[i].material.map.dispose(); cards[i].material.dispose(); } if (!cv) { cards[i].material = blankM[i]; continue; } const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cards[i].material = new THREE.MeshStandardMaterial({ map: tx, color: 0xe4dfd4, roughness: 0.45 }); }
  }
  function wire() {
    const v = new THREE.Vector3(), r = new THREE.Quaternion(), e = new THREE.Euler();
    cards.forEach((c, i) => { c.updateWorldMatrix(true, false); c.getWorldPosition(v); c.getWorldQuaternion(r); e.setFromQuaternion(r, 'YXZ'); const hit = A.use().hitBox(PICTURES, v.x, v.y, v.z, 0.58, 0.4, 0.06, e.y), got = () => S.prints.find((p) => p.where === 'frame:' + i);
      A.use().act(hit, () => (got() ? 'look at the photograph' : S.prints.some((p) => /^(line|you)$/.test(p.where)) ? 'hang a photograph here' : null), () => { const p = got(); if (p) A.look.open([p], { frame: i }); else A.look.open(mine(), { hang: i }); }, 2.6); }); frames();
  }
  const mine = () => S.prints.filter((p) => /^(line|you)$/.test(p.where)).reverse();
  function changed() { hang(); frames(); }

  // ---------- the clock with the big hand: it counts while the light's on ----------
  const [dc, dg] = canvas(256, 256), dialT = new THREE.CanvasTexture(dc); dialT.colorSpace = THREE.SRGBColorSpace; let dialAt = -1;
  function dial(s) {
    if (s === dialAt) return; dialAt = s; dg.fillStyle = '#d9d2c0'; dg.fillRect(0, 0, 256, 256); dg.fillStyle = dg.strokeStyle = '#14100c'; dg.textAlign = 'center'; dg.textBaseline = 'middle'; dg.font = '600 24px Georgia, serif';
    for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, c = Math.sin(a), d = -Math.cos(a); dg.lineWidth = i % 5 ? 2 : 5; dg.beginPath(); dg.moveTo(128 + c * 118, 128 + d * 118); dg.lineTo(128 + c * (i % 5 ? 109 : 103), 128 + d * (i % 5 ? 109 : 103)); dg.stroke(); if (i % 10 === 0) dg.fillText(i || 60, 128 + c * 82, 128 + d * 82); }
    dg.save(); dg.translate(128, 128); dg.rotate(s / 60 * PI * 2); dg.fillRect(-3, -100, 6, 126); dg.restore(); dg.beginPath(); dg.arc(128, 128, 10, 0, 7); dg.fill(); dialT.needsUpdate = true;
  }
  car.darkClock.material = new THREE.MeshStandardMaterial({ map: dialT, roughness: 0.6 }); dial(0);

  // ---------- the lights ----------
  function light() { white = !white; A.fx().play('switch'); if (white && on && on !== 'pick') A.say('The paper!', 'it’s all going grey'); }
  function lights() { const w = car.safe.white; w.f.k = white ? w.f.k0 : 0; w.m.material.emissiveIntensity = white ? 1.6 : 0; A.train.gloom.darkroom = white ? 0.7 : 0.1; }

  // ---------- each frame ----------
  let pageT = 0;
  function step(dt, time) {
    if (Math.abs(carAt(A.P.z) - PICTURES) <= 1) { if (!wire.done && A.use()) { wire.done = true; wire(); hang(); } lights(); for (const g of drying.children) g.rotation.x = Math.sin(time * 1.3 + g.userData.sway * 1.7) * 0.05; } else if (white) { white = false; lights(); }
    k = clamp(k + (on ? dt / 0.5 : -dt / 0.4), 0, 1); if (!on) { if (A.train.car === PICTURES) dial(Math.floor(time) % 60); return; } if (A.talking()) { shut(); return; } dial(on === 'expose' ? Math.floor(T) : on === 'develop' ? Math.floor(t) : Math.floor(time) % 60);
    if (boxM.map) boxM.color.setScalar(clamp(1 / A.exposure(), 0.4, 2) * (on === 'pick' ? 0.75 : 0.12));
    const U = { pick: B.box, expose: B.enlarger, develop: B.trays[0], stop: B.trays[1], fix: B.trays[2], wash: B.sink }[on]; at = at === null || k < 0.05 ? U : damp(at, U, 5, dt);
    if (on === 'pick') return; pull = Math.min(1, pull + dt / 0.7); went += dt; const e = soft(pull), P = SPOT[on](); sheet.position.lerpVectors(from, P, e); sheet.position.y += Math.sin(e * PI) * 0.16; sheet.quaternion.copy(q);
    if (white && fog < 1) { fog = Math.min(1, fog + dt * (on === 'stop' ? 0.12 : on === 'fix' ? 0.12 * (1 - fix) : on === 'wash' ? 0 : 0.6)); if (on !== 'expose') { t = Math.max(t, 3); redraw(); } }
    thrown.visible = on === 'expose' && pull >= 1; if (on === 'expose') {
      const b = clamp(1 / A.exposure(), 0.4, 3); if (holding && pull >= 1) { T += dt; beat += dt; if (beat >= 1) { beat -= 1; A.fx().play('tick'); } thrown.material.color.setRGB(1.5 * b, 1.42 * b, 1.2 * b); say(`${Math.floor(T)}`, ''); } else thrown.material.color.setRGB(0.4 * b, 0.045 * b, 0.02 * b);
    }
    if (on === 'develop' && pull >= 1) {
      rockV = damp(rockV, 0, 2.2, dt); rock += (rockV - rock) * Math.min(1, dt * 6); const mv = clamp(Math.abs(rockV) * 1.3, 0, 1); t += dt * (0.8 + 0.35 * mv); fresh += dt; un = clamp(un + dt * (0.012 - 0.05 * mv) * (t < 14 ? 1 : 0.3), 0, 0.15); if ((pageT += dt) > 0.07) { pageT = 0; redraw(); }
      sheet.rotation.set(-H + rock * 0.05, -H, 0, 'YXZ'); sheet.position.x += Math.sin(time * 1.7) * 0.003 + rock * 0.012; if (fresh > 4 && t < 7) say(''); if (t > 26) say('It’s going black.', '');
    }
    if (on === 'stop' && went > 2.4) { go('fix'); went = 0; A.fx().play('pour', 0.3); say('And the fixer.', S.prints.length ? '' : 'Give it a while, or it won’t last. The white light’s safe after this.'); }
    if (on === 'fix') { fix = clamp(went / 6, 0, 1); if (fix >= 1) say('Fixed. It’ll keep.', ''); }
    if (on === 'wash' && went > 2.6) peg();
  }
  // leaning over the bench
  function place(cam) {
    if (k <= 0 || at === null) return; const e = soft(k), low = on === 'expose' || (!on && lean.low); if (on) lean.low = low; const x = (on === 'pick' ? 0.62 : low ? 0.36 : 0.5), y = on === 'pick' ? 1.36 : low ? 1.28 : 1.33; lean.x = lean.x ? lean.x + (x - lean.x) * 0.08 : x; lean.y = lean.y ? lean.y + (y - lean.y) * 0.08 : y; const pit = Math.atan2(lean.y - B.y, (X - 0.03) - lean.x);
    cam.position.lerp(new THREE.Vector3(lean.x, lean.y, Z(at)), e); const a = Math.atan2(Math.sin(-H - cam.rotation.y), Math.cos(-H - cam.rotation.y)); cam.rotation.set(cam.rotation.x + (-pit - cam.rotation.x) * e, cam.rotation.y + a * e, cam.rotation.z * (1 - e));
  }
  function move(d) { const n = here().length; let c = cell + d; if (c < 0) { if (page) { page--; c = here().length - 1; } else c = 0; } else if (c >= n) { if (page < pages() - 1) { page++; c = 0; } else c = n - 1; } if (c !== cell || d) { cell = c; A.fx().play('tick', 0.4); lay(); tellCell(); } }
  function key(e) {
    if (!on) return false; if (e.code === 'Escape') return false; e.preventDefault(); const c = e.code;
    if (c === 'KeyE' || c === 'Space' || c === 'Enter') { if (on === 'pick') { if (!e.repeat) choose(); } else if (on === 'expose') { if (!e.repeat && pull >= 1) holding = true; } else if (!e.repeat) onward(); return true; }
    if (e.repeat) return true; if (c === 'KeyQ' || c === 'Backspace') { if (on === 'pick') shut(); else { sheet.visible = thrown.visible = false; holding = false; on = 'pick'; tellCell(); A.fx().play('paper'); A.help(); } return true; }
    if (on === 'pick') { const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -3, KeyW: -3, ArrowDown: 3, KeyS: 3 }[c]; if (d) move(d); }
    return true;
  }
  function keyUp(e) { if (/^(KeyE|Space|Enter)$/.test(e.code)) letGo(); }
  function letGo() { if (!holding) return; holding = false; beat = 0; A.fx().play('switch'); if (on === 'expose' && T >= 0.3) onward(); }
  addEventListener('mousedown', (e) => { if (!on || e.button || !document.pointerLockElement) return; if (on === 'pick') choose(); else if (on === 'expose') { if (pull >= 1) holding = true; } else onward(); }); addEventListener('mouseup', letGo); addEventListener('blur', letGo);
  let mx = 0, my = 0;
  function mouse(e) { if (!on) return false; const s = settings.mouse; if (on === 'pick') { mx += e.movementX * s; my += e.movementY * s; if (Math.abs(mx) > 70) { move(Math.sign(mx)); mx = my = 0; } else if (Math.abs(my) > 70) { move(Math.sign(my) * 3); mx = my = 0; } } else if (on === 'develop') rockV = clamp(rockV + e.movementX * 0.006 * s, -1, 1); return true; }
  const HELP = { pick: '<b>mouse</b> or <b>arrows</b> along the film &nbsp; <b>E</b> or <b>click</b> print this one &nbsp; <b>Q</b> leave it', expose: '<b>hold E</b> or the button: light &nbsp; <b>Q</b> start again', develop: '<b>mouse</b> rock the tray &nbsp; <b>E</b> take it out &nbsp; <b>Q</b> throw it away', fix: '<b>E</b> take it out &nbsp; <b>Q</b> throw it away', stop: '', wash: '' };
  return { open, shut: () => on && shut(), light, key, keyUp, mouse, step, place, changed, mine, get on() { return !!on; }, get at() { return on; }, get white() { return white; }, help: () => (on ? HELP[on] : null), get state() { return { on, T, t, un, fix, fog, cell, page, pull }; }, look: () => A.look.open(mine()) };
}
