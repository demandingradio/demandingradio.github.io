// Carriage: the tiny orchestra. Thirteen players, each about as tall as a doll, live somewhere in the bar car's piano. Every night at nine the lid goes
// up and they're out on the strings, and they play till midnight. They're not loud: go and lean in.
//   makeTinyBand(A)   A: { train, scene, P, keys, snd, hours, day, act, hitBox, running, elsewhere, help }
//   step(dt) before the camera's placed; place(cam) moves it as you lean in; update(dt, cam) after; key(e): your keys while `on`
//   on       you're leaning in                 playing     there's a tune just now
//   out      they're out (21:00 to midnight)   hush        how much quieter everyone in the bar is for it, 0 to 1
// The evening goes by the train's clock: an hour's three minutes, so it's nine minutes of music, and coming in late you've missed what you've missed.
// Which tunes, and which evening they're on, is sounds/band/nights.json; a tune is N.m4a and every note of it, for their hands, N.json.
// How they look is band-body.js; how they play, band-rig.js, band-strings.js and band-winds.js.
import * as THREE from '../vendor/three.module.js';
import { carAt, carFront } from './train-measure.js';
import { makeBand } from './band-body.js';
import { tryAgain } from './try-again.js';
import { clamp, lerp, damp } from './util.js';

const FOLDER = new URL('../sounds/band/', import.meta.url), CAR = 10, SIZE = 0.17, FLOOR = 0.8797, LEAD = 2.2, OPEN = 0.88, DAY = 0.6, soft = (k) => k * k * (3 - 2 * k);
// the lid, by the hour: shut in the small hours, propped a little by day, shut a few minutes before nine, and then right up
const lidAt = (h) => (h >= 21 && h < 23.985 ? OPEN : h >= 20.92 || h < 0.1 ? 0 : h < 1 ? DAY : h < 7 ? 0 : DAY);

export function makeTinyBand(A) {
  const { P, train } = A, { lid, stick, x: X, u: U, face } = train.grand, car = train.cars.find((c) => c.k === CAR), Z = carFront(CAR) - U;
  // everything of theirs, in the piano's own space
  const root = new THREE.Group(), inner = new THREE.Group(); root.name = 'use10'; root.position.set(X, 0, Z); root.rotation.y = face; inner.position.set(0.22, FLOOR, 0.86); inner.rotation.y = -Math.PI / 2; inner.scale.setScalar(SIZE); root.add(inner); root.visible = false; A.scene.add(root); root.updateMatrixWorld(true);
  const middle = new THREE.Vector3(0.8, 0.8, 0.6).applyMatrix4(inner.matrixWorld), glow = { p: new THREE.Vector3(X + 0.35, 1.5, Z - 0.9), k: 0, k0: 0, col: 0xffb060 }; car.fixtures.push(glow);
  let B = null, coming = false, rise = 0, book = null, out = false, angle = -1, t = 0, wasHour = A.hours(), fast = 0, hush = 0, lit = 0, beads = null, turn = 0; const again = tryAgain(10);

  async function fetchThem() {
    if (B || coming || !again.ready()) return; coming = true;
    try { const [b, n] = await Promise.all([makeBand(), fetch(new URL('nights.json', FOLDER)).then((r) => { if (!r.ok) throw new Error('nights ' + r.status); return r.json(); })]); book = n; b.uni.bandPer.value = 1 / (SIZE * SIZE); b.show(out); beads = b.beads; inner.add(b.mesh, b.beads); B = b; } catch (e) { console.warn('the tiny band:', e.message); again.failed(); } coming = false;
  }

  // ---------- the lid ----------
  function setLid(a) {
    if (a === angle) return; angle = a; lid.rotation.z = -a; const r = 1.15, x = 0.75 - r * Math.cos(a), y = 0.982 + r * Math.sin(a) - 0.98; stick.visible = a > 0.08; if (!stick.visible) return;
    const dx = x + 0.66; stick.scale.y = Math.hypot(dx, y); stick.position.set(-0.66 + dx / 2, 0.98 + y / 2, 0.36); stick.rotation.z = -Math.atan2(dx, y);
  }
  setLid(lidAt(A.hours())); let at = angle, from = angle, goal = angle, going = 1;

  // ---------- the music ----------
  // two players, so the next tune is ready before this one's over
  const els = [0, 1].map(() => { const e = new Audio(); e.preload = 'auto'; return e; }), notes = new Map(); let gains = null, bus = null, wide = null, point = null, tone = null, now = null, wrong = 0, T = 0;
  function wire() {
    const s = A.snd(); if (bus || !s) return; const a = s.a; bus = a.createGain(); bus.gain.value = 0; tone = a.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 16000; tone.Q.value = 0.4; tone.connect(bus);
    // (from a way off it comes from the piano; leaning in, it's all round you)
    wide = a.createGain(); wide.gain.value = 0; bus.connect(wide).connect(s.master); point = a.createPanner(); point.panningModel = 'HRTF'; point.distanceModel = 'linear'; point.rolloffFactor = 0; for (const [k, v] of [['positionX', middle.x], ['positionY', middle.y], ['positionZ', middle.z]]) if (point[k]) point[k].value = v; const p2 = a.createGain(); bus.connect(point).connect(p2).connect(s.master); wide.other = p2; for (const e of els) a.createMediaElementSource(e).connect(tone);
  }
  const fetchNotes = (n) => { if (notes.has(n)) return notes.get(n); const w = fetch(new URL(n + '.json', FOLDER)).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((l) => { const by = {}; for (const [who, t0, d, x, how, db] of l) (by[who] ||= []).push(typeof x === 'string' ? { who, t: t0, d, hit: x, db } : { who, t: t0, d, n: x, how: how || 'held', db }); notes.set(n, by); return by; }).catch(() => { notes.delete(n); return null; }); notes.set(n, w); return w; };
  // tonight's tunes, and when each begins, in seconds after nine. The last ends just before midnight
  function tonight() { const L = book.nights[(A.day() || 0) % book.nights.length], all = L.reduce((s, n) => s + book.songs[n].len, 0), gap = Math.max(1, (534 - 6 - all) / (L.length - 1)); let s = 6; return L.map((n) => { const q = { n, at: s, len: book.songs[n].len }; s += q.len + gap; return q; }); }
  function begin(i, list) {
    if (now) now.el.pause(); const s = list[i], el = els[i % 2], src = new URL(s.n + '.m4a', FOLDER).href; if (el.src !== src) { el.src = src; } now = { i, ...s, el, state: 'lead', learnt: 0, by: null }; fetchNotes(s.n); const next = list[i + 1]; now.next = next; T = -LEAD;
  }
  function stopMusic() { if (now) { now.el.pause(); now = null; } }
  // e: seconds since nine
  function music(dt, e, hear) {
    if (!B) return; wire(); const list = tonight(); let i = -1; list.forEach((s, k) => { if (e >= s.at - LEAD) i = k; });
    if (now && now.state === 'on' && !now.el.ended && i !== now.i && i >= 0 && e < list[i].at + 8) i = now.i;               // (let them finish)
    if (i < 0) { stopMusic(); return; } if (!now || now.i !== i || now.n !== list[i].n) begin(i, list);
    const c = e - now.at, el = now.el; if (!now.by) { const n = notes.get(now.n); if (n && !n.then) now.by = n; else if (!n) fetchNotes(now.n); }
    if (now.by && now.learnt < B.players.length) { const q = B.players[now.learnt++]; q.play(now.by[q.id] || []); }              // (one a frame: working out all their fingers takes a moment)
    if (now.state === 'lead') { T = c; if (c >= 0 && c < now.len - 1) { if (bus && el.readyState >= 2) { now.state = 'on'; el.currentTime = c > 1.5 ? c : 0; el.play().catch(() => { if (now) now.state = 'silent'; }); } else if (c > 12 && el.error) now.state = 'silent'; } else if (c >= now.len) now.state = 'done'; }
    else if (now.state === 'on') { if (el.ended) { now.state = 'done'; T = now.len + 1; } else { if (el.paused && hear && !document.hidden) el.play().catch(() => {}); T += dt; const d = el.currentTime - T; T += Math.abs(d) > 0.12 ? d : d * Math.min(1, dt * 4); if (Math.abs(el.currentTime - c) > 9 && t > (now.again || 0)) { now.again = t + 6; if (c < now.len - 1) el.currentTime = Math.max(0, c); else { el.pause(); now.state = 'done'; } } } }
    else if (now.state === 'silent') { T = c; if (c > now.len) now.state = 'done'; }
    if (now.next && c > now.len - 25) { const o = els[(now.i + 1) % 2], src = new URL(now.next.n + '.m4a', FOLDER).href; if (o.src !== src) { o.src = src; o.load(); fetchNotes(now.next.n); } }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && now) now.el.pause(); });

  // ---------- leaning in ----------
  // where your head is, in their space: along the piano, and how far in
  const lean = { on: false, k: 0, x: 0.8, z: 5.2, vx: 0, vz: 0, was: null }, eye = new THREE.Vector3(), eyeWas = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler(0, 0, 0, 'YXZ'), head = new THREE.Vector3(), CALL = Math.PI / 2;
  const ready = () => out && B && rise > 0.8;
  function leanIn() { if (!ready()) return; lean.on = true; lean.was = { yaw: P.yaw, pitch: P.pitch }; lean.x = clamp((P.z - Z) / -SIZE - 5.06, -2.2, 3.6); lean.z = 5.2; lean.vx = lean.vz = 0; lean.t = 0; A.help(); }
  function leave() { if (!lean.on) return; lean.on = false; A.help(); }
  const box = A.hitBox(CAR, X + 0.05, 1.12, Z - 0.92, 1.55, 0.5, 1.7); A.act(box, () => (ready() && P.mode === 'walk' && !lean.on ? (lean.met ? 'lean in' : 'look in the piano') : null), () => { lean.met = true; leanIn(); }, 2.1);

  let over = false;
  function step(dt) {
    if (over) return;
    t += dt; const h = A.hours(), dh = ((h - wasHour) % 24 + 24) % 24; wasHour = h; fast = dh > dt / 180 * 3 ? 0.6 : Math.max(0, fast - dt);
    const k = carAt(P.z), near = Math.abs(k - CAR) <= 1; if (Math.abs(k - CAR) <= 2) fetchThem(); root.visible = train.visible(CAR) && !!B;
    // the lid: slowly, while there's anyone to see it. They come and go while it's shut
    const want = lidAt(h); if (want !== goal) { from = at; goal = want; going = 0; } if (going < 1 && !(goal < at && rise > 0 && near)) { going = near ? Math.min(1, going + dt / (Math.abs(goal - from) * 5 + 0.4)) : 1; at = lerp(from, goal, soft(going)); } setLid(at);
    const night = h >= 20.95 && h < 24, inside = night || (h < 0.1 && at > 0.02); if (inside !== out && (at < 0.02 || !near || (inside && !out && want === OPEN))) { out = inside; if (B) B.show(out); if (!out) leave(); }
    // once it's up they rise through the strings, chairs and all, as an orchestra does from the pit; and they're down again before it shuts
    const up = out && h >= 21 && goal === OPEN && at > OPEN * 0.6 ? 1 : 0; rise = near ? clamp(rise + (up ? dt / 3 : -dt / 2.4), 0, 1) : up; if (!out) rise = 0;
    const e = (h - 21) * 180, hear = near && out && h >= 21 && !fast && !A.elsewhere(); if (hear) music(dt, e, true); else if (now && (bus ? bus.gain.value < 0.01 : true)) stopMusic();
    if (lean.on && goal !== OPEN) leave();
    // your head
    lean.k = clamp(lean.k + (lean.on ? dt / 0.9 : -dt / 0.7), 0, 1); if (!lean.on) return; const K = A.keys, g = (a, b) => (K.has(a) || K.has(b) ? 1 : 0); lean.t += dt;
    lean.vx = damp(lean.vx, (g('KeyD', 'ArrowRight') - g('KeyA', 'ArrowLeft')) * 1.5, 5, dt); lean.vz = damp(lean.vz, (g('KeyS', 'ArrowDown') - g('KeyW', 'ArrowUp')) * 1.3, 5, dt); lean.x = clamp(lean.x + lean.vx * dt, -3.1, 4.5); lean.z = clamp(lean.z + lean.vz * dt, 3.9, 6.6);
    if (lean.t < 0.9) { const m = 1 - Math.exp(-5 * dt), dy = CALL - P.yaw; P.yaw += Math.atan2(Math.sin(dy), Math.cos(dy)) * m; P.pitch += (-0.42 - P.pitch) * m; } const dy = Math.atan2(Math.sin(P.yaw - CALL), Math.cos(P.yaw - CALL)); P.yaw = CALL + clamp(dy, -1.15, 1.15); P.pitch = clamp(P.pitch, -1.2, 0.3);
  }
  function place(cam) {
    if (lean.k <= 0) return; const k = soft(lean.k); head.set(lean.x, 1.25 + (lean.z - 3.9) * 0.62, lean.z).applyMatrix4(inner.matrixWorld); head.y += (cam.position.y - P.eye) * 0.4; cam.position.lerp(head, k);
  }

  // ---------- each picture ----------
  const calm = new Map(), v = new THREE.Vector3(), far = new Map(), owed = new Map(); let ran = 0;
  function update(dt, cam) {
    if (over) return;
    const here = train.car === CAR, d = middle.distanceTo(cam.position), playing = !!now && (now.state === 'on' || now.state === 'silent' || (now.state === 'lead' && T > -LEAD)) && T < now.len && !fast;
    hush = damp(hush, playing && here ? 1 : 0, 1.2, dt); lit = damp(lit, out ? rise : 0, 3, dt); glow.k = lit * 0.55 * (0.97 + 0.03 * Math.sin(t * 7) * Math.sin(t * 3.1));
    if (bus) { const a = bus.context, k = soft(lean.k), go = now && now.state === 'on' && !fast && !A.elsewhere() && Math.abs(train.car - CAR) <= 1; const g = !go ? 0 : here ? lerp(1.15 / (1 + d * 0.5), 1.25, k) : 0.07; bus.gain.setTargetAtTime(g, a.currentTime, go ? 0.25 : 0.12); tone.frequency.setTargetAtTime(here ? clamp(17000 - d * 1100, 5000, 17000) : 460, a.currentTime, 0.2); wide.gain.setTargetAtTime(0.25 + 0.75 * k, a.currentTime, 0.2); wide.other.gain.setTargetAtTime(0.85 * (1 - k), a.currentTime, 0.2); }
    if (!B || !root.visible) return; B.lit.value = lit; const down = 3.3 * (1 - soft(rise)); B.uni.bandDown.value = down; B.beads.position.y = -down; B.beads.visible = out && rise > 0.6; if (B.beads.visible) { B.beads.material.uniforms.k.value = lit; B.beads.material.uniforms.t.value = t; }
    if (!out) return;
    eye.copy(cam.position); inner.worldToLocal(eye); const v0 = dt > 0 ? eyeWas.distanceTo(eye) / dt : 0; cam.getWorldDirection(v); const facing = v.dot(middle.clone().sub(cam.position)) / Math.max(d, 0.01) > (d < 1.4 ? -0.2 : 0.45), rush = A.running() > 0.4 && d < 2 ? 1 : 0;
    // come at them quickly and they look up, startled. Wait, and they forget you
    const order = B.players.map((q) => { const s = B.spot[q.id], a = Math.hypot(s.x - eye.x, s.y + 0.9 - eye.y, s.z - eye.z), w = v0 && v0 < 60 ? (Math.hypot(s.x - eyeWas.x, s.y + 0.9 - eyeWas.y, s.z - eyeWas.z) - a) / dt : 0; far.set(q, a); let c = calm.get(q) || 0; if ((a < 2.7 && w > 0.9 && w < 60 && lean.k > 0.95) || (rush && s.z > 0.9)) c = 1.7; c = Math.max(0, c - dt); calm.set(q, c); q.S.startled += ((c > 0 ? 1 : 0) - q.S.startled) * Math.min(1, dt * (c > 0 ? 9 : 1.6)); q.S.look = eye; owed.set(q, (owed.get(q) || 0) + dt); return q; });
    eyeWas.copy(eye); if (!facing && d > 0.8) return;
    // close to, the ones in front of you move with every picture and the rest take turns; from the bar they all take turns
    let n = lean.k > 0.5 ? 7 : d < 2.5 ? 4 : d < 6 ? 2 : 1; const go = new Set(); if (lean.k > 0.5) for (const q of order.sort((a, b) => far.get(a) - far.get(b)).slice(0, 4)) { go.add(q); n--; }
    for (let i = 0; i < B.players.length && n > 0; i++) { const q = B.players[(turn + i) % B.players.length]; if (go.has(q)) continue; go.add(q); n--; if (!n) turn = (turn + i + 1) % B.players.length; }
    for (const q of go) { q.update(T, Math.min(0.12, owed.get(q)), playing && now.learnt > B.players.indexOf(q)); owed.set(q, 0); B.moved(q); }
    ran = go.size;
  }
  function key(e) { if (e.repeat) return; if (['KeyE', 'Space', 'KeyQ'].includes(e.code)) leave(); }
  return { step, place, update, key, leanIn, leave, middle, get on() { return lean.on; }, get k() { return soft(lean.k); }, get out() { return out; }, get playing() { return !!now && now.state === 'on' && !fast; }, get hush() { return hush; }, get rise() { return rise; }, get lid() { return at; }, get now() { return now; }, get T() { return T; }, get band() { return B; }, get ran() { return ran; }, lean, els, root, get tune() { return now && book ? book.songs[now.n].name : null; },
    help: () => (lean.on ? '<b>mouse</b> look &nbsp; <b>W A S D</b> move your head &nbsp; <b>E</b> stand back' : null),
    // (the crash has begun)
    stop() { over = true; lean.on = false; lean.k = 0; stopMusic(); if (bus) bus.gain.setTargetAtTime(0, bus.context.currentTime, 0.05); glow.k = 0; } };
}
