// Carriage: the typewriter in the writing room (car 13). Sit down and it's an ordinary keyboard, except that every key is
// a letter struck on paper: the carriage steps along, a bell rings near the margin, and a full sheet comes out and a clean
// one goes in. The words are kept by manuscript.js and drawn by typed-page.js; the machine is made in typewriter-build.js.
// When there's enough to call a book, the press beside it binds it (own-books.js, which also keeps the sheets).
import * as THREE from '../vendor/three.module.js';
import { COLS, isBlank } from './manuscript.js';
import { PW, PH } from './reader.js';
import { X0, TOP, DX, DY, sheetPaper, strike, typeSheet, retype } from './typed-page.js';
import { SHEET_W, SHEET_H, STRIKE, ROLL, paperAt } from './typewriter-build.js';
import { canvas, clamp, soft } from './util.js';

const PX = SHEET_W / PW, BELL = COLS - 7;

// what it sounds like, made on the spot
function noises(A) {
  const go = (fn) => { const s = A.snd(); if (!s) return; const a = s.a, t = a.currentTime, out = a.createGain(); out.gain.value = 1; out.connect(s.master);
    fn((f, d, v, at = 0, type = 'sine') => {
      const o = a.createOscillator(), e = a.createGain();
      o.type = type;
      o.frequency.value = f;
      e.gain.setValueAtTime(v, t + at);
      e.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
      o.connect(e).connect(out);
      o.start(t + at);
      o.stop(t + at + d + 0.02);
    },
      (d, f, v, q = 1, at = 0) => {
        const n = a.createBufferSource(), b = a.createBiquadFilter(), e = a.createGain();
        n.buffer = s.noise;
        b.type = 'bandpass';
        b.frequency.value = f;
        b.Q.value = q;
        e.gain.setValueAtTime(v, t + at);
        e.gain.exponentialRampToValueAtTime(0.0001, t + at + d);
        n.connect(b).connect(e).connect(out);
        n.start(t + at, Math.random() * 3);
        n.stop(t + at + d + 0.02);
        });
        };
  const j = () => 0.9 + Math.random() * 0.2;
  return {
    key: () => go((tone, hiss) => {
      hiss(0.018, 3300 * j(), 0.5, 1.6);
      hiss(0.05, 1150 * j(), 0.42, 1.2, 0.006);
      tone(190 * j(), 0.05, 0.14, 0.004, 'triangle');
      hiss(0.02, 2300, 0.12, 3, 0.055);
    }),
    space: () => go((tone, hiss) => { hiss(0.05, 520 * j(), 0.5, 1); hiss(0.02, 1900, 0.12, 2, 0.04); }),
    bell: () => go((tone) => { tone(2350, 1.1, 0.12, 0.03); tone(4730, 0.5, 0.035, 0.03); }),
    ret: (n) => go((tone, hiss) => {
      const T = 0.08 + n * 0.0045;
      hiss(0.03, 1500, 0.3, 2);
      for (let i = 0; i < n; i += 2) hiss(0.012, 2700, 0.13, 3, 0.05 + T * i / Math.max(1, n));
      hiss(0.07, 420, 0.6, 1, T + 0.05);
      tone(130, 0.08, 0.2, T + 0.05, 'triangle');
    }),
    feed: () => go((tone, hiss) => { for (let i = 0; i < 3; i++) hiss(0.014, 2100, 0.2, 3, i * 0.026); }),
    paper: () => go((tone, hiss) => { for (let i = 0; i < 11; i++) hiss(0.012, 2300, 0.12, 3, i * 0.02); hiss(0.25, 3000, 0.12, 0.6, 0.02); }),
    crumple: () => go((tone, hiss) => {
      for (let i = 0; i < 14; i++) hiss(0.03 + Math.random() * 0.05, 2200 + Math.random() * 3000, 0.1 + Math.random() * 0.16, 1.5, Math.random() * 0.5);
    }),
    stuck: () => go((tone, hiss) => { hiss(0.03, 700, 0.3, 1.5); }),
  };
}

// A: { train, P, sitDown, standUp, snd, say, help, freeHands }; B: the books (own-books.js), which keep the manuscript
export function makeTypewriter(A, B) {
  const T = A.train.cars.find((q) => q.k === 13).typing, K = T.machine, ms = () => B.ms, noise = noises(A);
  let on = false, k = 0, lean = 0.2, leanWant = 0.2, showing = null, change = 0, back = false, x = 0, feed = 0, was = null, sureBin = 0, now = 0, bend = 1e9,
    hit = 0, idle = 0;
  const falling = [], held = new Set();

  // ---------- the paper in it ----------
  const [cv, g] = canvas(PW, PH), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, color: 0xc9c5bc, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.07, roughness: 0.92 });
  K.sheet.material = mat;
  const seed = (i) => i * 31 + 7;
  function redraw() { const m = ms(); g.drawImage(sheetPaper(), 0, 0); typeSheet(g, m.sheet, seed(m.i)); showing = m.sheet; tex.needsUpdate = true; }
  // how far the sheet has been wound through: the height on it, in its own pixels, that the type would strike
  const wound = (r) => TOP + r * DY - 7;
  function shape(f) {
    if (Math.abs(f - bend) < 0.01) return; bend = f; const q = K.sheet.geometry.attributes.position, n = q.count / 2;
    for (let i = 0; i < n; i++) { const [y, z] = paperAt((f - i / (n - 1) * PH) * PX); for (const s of [0, 1]) q.setXYZ(i * 2 + s, (s - 0.5) * SHEET_W, y, z); }
    q.needsUpdate = true; K.sheet.geometry.computeVertexNormals(); K.roll.rotation.x = f * PX / ROLL.r;
  }
  const slide = (c) => -(X0 + (Math.min(c, COLS - 0.4) + 0.5) * DX - PW / 2) * PX;

  // ---------- the sheets beside it, and the ones you threw away ----------
  const side = new THREE.MeshStandardMaterial({ color: 0xded6c2, roughness: 0.95 }), [pc, pg] = canvas(PW / 2, PH / 2), ptex = new THREE.CanvasTexture(pc);
  ptex.colorSpace = THREE.SRGBColorSpace;
  T.pile.material = [side, side, new THREE.MeshStandardMaterial({ map: ptex, roughness: 0.93 }), side, side, side];
  let pileOf = null, pileN = -1;
  function pile() {
    const m = ms(), rest = m.sheets.filter((s, i) => i !== m.i && !isBlank(s)), n = rest.length, top = rest[n - 1] || null;
    if (n === pileN && top === pileOf) return;
    pileN = n;
    pileOf = top;
    T.pile.visible = n > 0; if (!n) return; const h = Math.max(0.0012, n * 0.00035); T.pile.scale.y = h; T.pile.position.y = T.desk + h / 2;
    pg.setTransform(0.5, 0, 0, 0.5, 0, 0); pg.drawImage(sheetPaper(), 0, 0); typeSheet(pg, top, seed(m.sheets.indexOf(top))); ptex.needsUpdate = true;
  }
  const ballGeo = (() => {
    const b = new THREE.IcosahedronGeometry(0.036, 2), q = b.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const a = q.getX(i), c = q.getY(i), d = q.getZ(i), w = 0.8 + 0.3 * Math.abs(Math.sin(a * 190 + c * 260) * Math.cos(d * 230 - c * 120));
      q.setXYZ(i, a * w, c * w, d * w);
    }
    b.computeVertexNormals();
    return b;
  })();
  function ball(i, drop) {
    const m = new THREE.Mesh(ballGeo, side), a = i * 2.4, r = i % 4 ? 0.055 : 0;
    m.castShadow = m.receiveShadow = true;
    m.position.set(Math.cos(a) * r, 0.03 + Math.floor(i / 4) * 0.045, Math.sin(a) * r);
    m.rotation.set(i, i * 2, i * 3);
    T.basket.add(m);
    if (drop) { falling.push({ m, y: m.position.y, v: 0 }); m.position.y = 0.62; }
  }
  for (let i = 0; i < Math.min(12, B.kept.binned); i++) ball(i);

  // ---------- what a key does ----------
  function did(d) {
    const m = ms(); idle = 0; if (!d) return noise.stuck(); B.changed(); if (d.stuck) return noise.stuck();
    if (d.sheet) { wind(false); noise.paper(); return; }
    if (d.carried !== undefined) { retype(g, m.sheet, d.carried, seed(m.i)); retype(g, m.sheet, m.r, seed(m.i)); tex.needsUpdate = true; }
    else if (d.typed) { const [r, c, ch] = d.typed; strike(g, r, c, ch, seed(m.i)); tex.needsUpdate = true; }
    if (d.lifted) { retype(g, m.sheet, d.lifted[0], seed(m.i)); tex.needsUpdate = true; }
  }
  function wind(backwards) { change = Math.max(change, 0.001); if (change > 0.5) change = 0.001; back = backwards; }
  function strikeWith(code) {
    const q = K.keys.at[code] || K.keys.at.KeyH; for (const c in K.keys.at) if (K.keys.at[c] === q) K.keys.press(c, 0.006); hit = 1;
    const a = clamp(q.x / 0.11, -1, 1) * 1.1; rest.set(Math.sin(a), 0.12, Math.cos(a)).normalize();
  }
  const rest = new THREE.Vector3(0, 0, 1), aim = new THREE.Vector3(0, STRIKE.y - 0.076, STRIKE.z + 0.012).normalize(), UP = new THREE.Vector3(0, 1, 0),
    dir = new THREE.Vector3();
  function turnTo(i) {
    const m = ms();
    if (i < 0 || i >= m.sheets.length) return noise.stuck();
    const b = i < m.i;
    m.go(i);
    B.changed();
    wind(b);
    noise.paper();
    A.help();
  }
  function fresh() {
    const m = ms();
    if (isBlank(m.sheet)) return noise.stuck();
    if (!m.add()) return A.say('That\u2019s as thick as a book can be.', 'Bind these, and start another.');
    B.changed();
    wind(false);
    noise.paper();
    A.help();
  }
  function type(ch, code) {
    const m = ms(), c0 = m.c, d = m.type(ch); if (ch === ' ') { noise.space(); K.keys.press('Space', 0.005); } else if (!d.stuck) { strikeWith(code); noise.key(); }
    if (d.line && !d.sheet) noise.ret(c0); did(d); if (m.c === BELL && !d.line) noise.bell(); if (d.sheet) A.help();
  }
  function paste(text) {
    const m = ms();
    if (!m.paste(text.slice(0, 600000))) A.say('That\u2019s as thick as a book can be.', 'The rest didn\u2019t fit.');
    B.changed();
    redraw();
    wind(false);
    noise.paper();
    A.help();
  }
  addEventListener('paste', (e) => { if (!on) return; const s = e.clipboardData && e.clipboardData.getData('text'); if (s) { e.preventDefault(); paste(s); } });
  addEventListener('wheel', (e) => {
    if (on && document.pointerLockElement) leanWant = clamp(leanWant + e.deltaY * (e.deltaMode === 1 ? 33 : 1) * 0.0008, 0, 1);
  }, { passive: true });
  function key(e) {
    const c = e.code, m = ms(), ctrl = e.ctrlKey || e.metaKey; if (ctrl && !e.altKey && c === 'KeyV') return true; e.preventDefault(); if (k < 0.5) return true;
    if (c !== 'Delete') sureBin = 0;
    if (c === 'F8') { if (!e.repeat) close(); }
    else if (c === 'PageUp' || (ctrl && c === 'ArrowUp')) turnTo(m.i - 1);
    else if (c === 'PageDown' || (ctrl && c === 'ArrowDown')) { if (m.i + 1 < m.sheets.length) turnTo(m.i + 1); else if (!e.repeat) fresh(); }
    else if (c === 'Enter' || c === 'NumpadEnter') {
      if (ctrl) { if (!e.repeat) fresh(); } else { const n = m.c, d = m.down(); if (d && !d.sheet) { n ? noise.ret(n) : noise.feed(); } lever = 1; did(d); A.help(); }
    }
    else if (c === 'Backspace') { const d = m.back(); if (d && d.lifted) noise.space(); else if (d) noise.feed(); did(d); if (d && d.sheet) wind(true); }
    else if (c === 'Delete') {
      if (e.repeat) return true;
      if (!sureBin) { sureBin = 1; A.say('Throw this sheet away?', 'Delete again and it\u2019s in the basket.'); } else bin();
    }
    else if (c === 'Tab') { const n = 5 - m.c % 5; if (m.c + n < COLS) { m.move(n, 0); noise.space(); idle = 0; } }
    else if (/^Arrow/.test(c)) {
      const d = m.move({ ArrowLeft: -1, ArrowRight: 1 }[c] || 0, { ArrowUp: -1, ArrowDown: 1 }[c] || 0);
      if (d) { d.line ? noise.feed() : noise.space(); idle = 0; }
    }
    else if (c === 'Home') m.move(-COLS, 0); else if (c === 'End') m.move(m.line().trimEnd().length - m.c, 0);
    else if ([...e.key].length === 1 && (!ctrl || e.altKey)) type(e.key, c);
    return true;
  }
  let lever = 0;
  function bin() {
    sureBin = 0;
    const m = ms();
    m.bin();
    B.kept.binned++;
    B.changed();
    if (B.kept.binned <= 12) ball(B.kept.binned - 1, true);
    noise.crumple();
    redraw();
    wind(false);
    A.help();
  }

  // ---------- sitting down to it ----------
  const V = new THREE.Vector3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), LK = new THREE.Matrix4(), N = new THREE.Vector3(),
    Y = new THREE.Vector3(0, 1, 0);
  function open() { if (on) return; A.freeHands(); if (A.P.seat !== T.seat) A.sitDown(T.seat); on = true; sureBin = 0; A.help(); }
  function close() { if (!on) return; on = false; B.saveNow(); if (A.P.seat === T.seat) A.standUp(); A.help(); }
  function place(cam) {
    if (k < 0.001) return; const e = soft(k), d = 0.215 + lean * 0.38;
    K.root.localToWorld(V.set(0, STRIKE.y + 0.012 + lean * 0.012, STRIKE.z));
    N.set(0, Math.sin(26 * Math.PI / 180), Math.cos(26 * Math.PI / 180)).applyQuaternion(K.root.quaternion);
    LK.lookAt(N, new THREE.Vector3(), Y);
    Q1.setFromRotationMatrix(LK);
    V.addScaledVector(N, d);
    cam.position.lerp(V, e);
    Q0.copy(cam.quaternion);
    cam.quaternion.slerpQuaternions(Q0, Q1, e);
  }

  // ---------- each frame ----------
  function step(dt) {
    now += dt; if (on && A.P.seat !== T.seat) { on = false; B.saveNow(); A.help(); }
    k = clamp(k + (on && A.P.sit >= 0.5 ? dt / 0.6 : -dt / 0.45), 0, 1); lean += (leanWant - lean) * Math.min(1, dt * 8);
    if (Math.abs(A.train.car - 13) > 1.5 && !on) return;
    const m = ms(); pile(); idle += dt;
    // a change of sheet: the old one goes up and out, the new one is wound in
    let f = wound(m.r);
    if (change > 0) {
      const h = change < 0.5; change += dt * 2.6; if (h && change >= 0.5) redraw(); if (change >= 1) { change = 0; }
      const u = change < 0.5 ? soft(change * 2) : 1 - soft(change * 2 - 1), far = PH * 1.35;
      if (change > 0) { const out = change < 0.5; K.sheet.visible = true; feed = out ? (was ?? f) + (back ? -1 : 1) * u * far : f - (back ? -1 : 1) * u * far * 0.75; }
    }
    else { if (showing !== m.sheet) redraw(); feed += (f - feed) * Math.min(1, dt * 22); was = feed; }
    shape(feed);
    const want = slide(m.c), quick = want > x + 0.02 ? 13 : 45; x += (want - x) * Math.min(1, dt * quick); K.car.position.x = x;
    lever = Math.max(0, lever - dt * 4); K.lever.rotation.y = -Math.sin(lever * Math.PI) * 0.5;
    for (const c in K.keys.at) { const q = K.keys.at[c]; if (q.k > 0) K.keys.press(c, Math.max(0, q.k - dt * 0.05)); }
    if (hit > 0) {
      hit = Math.max(0, hit - dt * 11);
      const a = Math.sin(Math.min(1, (1 - hit) * 1.6 + 0.35) * Math.PI);
      dir.copy(rest).lerp(aim, clamp(a * 1.15, 0, 1)).normalize();
      K.bar.quaternion.setFromUnitVectors(UP, dir);
      K.bar.visible = hit > 0;
    }
    for (let i = falling.length; i--;) {
      const q = falling[i];
      q.v += 9.8 * dt;
      q.m.position.y -= q.v * dt;
      q.m.rotation.x += dt * 5;
      if (q.m.position.y <= q.y) { q.m.position.y = q.y; falling.splice(i, 1); }
    }
  }
  const help = () => { if (!on) return null; const m = ms();
    return `sheet ${m.i + 1} of ${m.sheets.length}<br><b>Page Up</b> <b>Page Down</b> the sheet before, the next or a new one &nbsp; <b>arrows</b> move about it &nbsp; <b>Backspace</b> lift a letter off &nbsp; <b>Delete</b> throw it away &nbsp; <b>wheel</b> closer &nbsp; <b>F8</b> get up`;
    };
  redraw(); shape(feed = was = wound(ms().r)); K.car.position.x = x = slide(ms().c);
  return { open, close, key, place, step, help, paste, redraw, fresh, noise, get on() { return on; }, get k() { return k; }, T };
}
