// Carriage: the film before the game: people board a train at night, and it leaves. No words. Then the name comes up, the
// picture melts into your compartment, and there's a button to begin. opening-set.js is the station; this is who's in the
// film, the shots, and its sound. A click or a key goes straight to the name. main.js makes it while the game loads
// (makeOpening), runs it (step) in place of a frame, and it throws itself away when it's done.
import * as THREE from '../vendor/three.module.js';
import { ask } from './ahead.js';
import { at } from './cast-arms.js';
import { WHO } from './cast-day.js';
import { addCap, addSpecs, hang, makeProp } from './cast-props.js';
import { layPath, stepAlong } from './moving.js';
import { loadPerson } from './people.js';
import { fetchScore, playScore } from './score.js';
import { D, FLOOR, WINDOWS, PITCH, makeSet } from './opening-set.js';
import { mergeShapes } from './pieces.js';
import { clamp, damp, lerp, roundedBox, soft, wrap } from './util.js';

const JUNE = 'wife', PLAYERS = ['odile', 'conrad', 'estelle', 'cordelia', 'nico', 'benedict', 'valentina', 'thea', 'pym', 'sabine', JUNE];
export const early = () => ask(...PLAYERS.filter((id) => id !== JUNE).map((id) => `people/${id}.person`), 'people/anims-cast.bin');

// ---------- what they carry ----------
function suitcase(color, w, h, t) {
  const g = new THREE.Group(), hide = new THREE.MeshStandardMaterial({ color, roughness: 0.5 }), brass = new THREE.MeshStandardMaterial({ color: 0xb98a35, roughness: 0.3, metalness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: 0x1a100a, roughness: 0.6 });
  const put = (mat, list) => { const m = new THREE.Mesh(mergeShapes(list.map(([geo, x, y, z]) => [geo, new THREE.Matrix4().makeTranslation(x, y, z)])), mat); m.castShadow = true; g.add(m); }, y = -0.06 - h / 2;
  put(hide, [[roundedBox(t, h, w, 0.025), 0, y, 0]]);
  put(dark, [[new THREE.TorusGeometry(0.055, 0.011, 8, 16, Math.PI).rotateY(Math.PI / 2), 0, -0.062, 0], ...[-1, 1].map((s) => [new THREE.BoxGeometry(t + 0.008, h + 0.008, 0.035), 0, y, s * w * 0.3])]);
  put(brass, [-1, 1].flatMap((s) => [-1, 1].map((e) => [new THREE.BoxGeometry(0.012, 0.04, 0.03), s * (t / 2 + 0.004), y + h / 2 - 0.06, e * w * 0.3])));
  return g;
}
const CASES = { conrad: [0x5a2f16, 0.62, 0.42, 0.18], cordelia: [0x7a3a44, 0.5, 0.36, 0.2], benedict: [0x17171b, 0.46, 0.32, 0.17], valentina: [0x14100f, 0.4, 0.3, 0.16], thea: [0x3c4a3a, 0.52, 0.36, 0.17], pym: [0x8a6238, 0.6, 0.4, 0.2], sabine: [0x20242c, 0.56, 0.38, 0.16], nico: [0x2f4b6b, 0.34, 0.24, 0.13], [JUNE]: [0x7a4a22, 0.54, 0.38, 0.17] };

// the dark under somebody's feet
const FOOT = { geo: new THREE.PlaneGeometry(1.0, 1.0).rotateX(-Math.PI / 2), mat: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying vec2 u; void main(){ float k = max(0.0, 1.0 - length(u) * 2.0); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.62 * k * k * (3.0 - 2.0 * k)); }' }) };

// ---------- one of them ----------
async function player(id, scene, renderer) {
  const W = WHO[id] || {}, p = await loadPerson(id, renderer), woman = id === JUNE || W.sex === 'f'; await p.animate(id === JUNE ? undefined : W.sex, W.size || 1);
  for (const t of [p.mat.map, p.mat.normalMap]) renderer.initTexture(t);
  scene.add(p.group); if (id === 'odile') addCap(scene, p); if (W.specs) addSpecs(scene, p, { big: W.specs === true ? 1 : W.specs, dark: W.dark, horn: W.horn }); if (W.wears) hang(scene, p, W.wears);
  p.group.scale.set(...(W.scale || [1, 1, 1]));
  const bag = CASES[id] && suitcase(...CASES[id]); if (bag) scene.add(bag); const lamp = id === 'odile' && makeProp('lamp'); if (lamp) scene.add(lamp);
  const me = { id, p, x: 0, y: 0, z: 0, yaw: 0, path: null, wait: 0, sit: false, turn: null }, tall = (W.scale || [1, 1, 1])[1], hand = new THREE.Vector3(), knuckle = new THREE.Vector3(); let clip = '';
  const foot = new THREE.Mesh(FOOT.geo, FOOT.mat); foot.layers.set(3); foot.renderOrder = -1; scene.add(foot);
  const show = (on) => { p.group.visible = on; foot.visible = on && !me.sit; p.away = !on; if (bag) bag.visible = on && !me.sit; if (lamp) lamp.visible = on; };
  const play = (name, o) => { if (clip !== name) { clip = name; p.play(name, o); } };
  show(false);
  return Object.assign(me, {
    show, play,
    // put them in a shot. path: where they walk, [x, z beyond the door]; late: seconds before they set off; pace: beside their usual
    stage({ path, late = 0, pace = 1, x, z, yaw = 0, y = 0, sit = false, idle = 'idle_neutral_02', look = null, at: phase = Math.random() }) {
      Object.assign(me, { wait: late, pace, sit, y, idle, inside: false }); clip = ''; p.lookAt.k = 0; p.lookAt.target = look; p.face.smile = 0;
      if (path) { layPath(me, path.map(([a, b]) => new THREE.Vector2(a, D + b))); me.x = path[0][0]; me.z = D + path[0][1]; me.yaw = Math.atan2(path[1][0] - path[0][0], path[1][1] - path[0][1]); } else { me.path = null; me.x = x; me.z = D + z; me.yaw = yaw; }
      show(true); play(sit ? 'sit_chair_idle_neutral_01' : path && !late ? (pace < 0.8 ? 'walk_slow_01' : 'walk_neutral_01') : idle, { fade: 0, at: phase });
    },
    go(path, pace = 1) { layPath(me, path.map(([a, b]) => new THREE.Vector2(a, D + b))); me.pace = pace; me.wait = 0; },
    step(dt) {
      if (!p.group.visible) return;
      if (me.path && (me.wait -= dt) <= 0) {
        const slow = me.pace < 0.8, name = slow ? 'walk_slow_01' : 'walk_neutral_01', beat = slow ? me.pace / 0.75 : me.pace; play(name, { fade: 0.35 }); p.current.timeScale = beat;
        stepAlong(me, (p.clipInfo(name).speed || 1) * beat * tall * dt, dt); if (me.s >= me.len - 0.01) { me.path = null; if (me.x < -0.3) show(false); else play(me.idle, { fade: 0.4 }); }
      }
      if (!me.sit) { const x = me.x; me.up = x > 0.5 || Math.abs(me.z - Math.round((me.z - D) / PITCH) * PITCH - D) > 0.6 ? (x < -0.05 ? FLOOR : 0) : x > 0.12 ? 0.16 * soft(clamp((0.5 - x) / 0.2, 0, 1)) : 0.16 + 0.16 * soft(clamp((0.12 - x) / 0.2, 0, 1)); me.y = damp(me.y, me.up, 14, dt); }
      foot.position.set(me.x, me.y + 0.008, me.z); p.group.position.set(me.x, me.y, me.z); p.group.quaternion.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, me.yaw); p.update(dt); p.matrices();
      for (const [g, s] of [[bag, 'R'], [lamp, 'L']]) if (g && g.visible) { at(p.bones[s + '_Hand'], hand).lerp(at(p.bones[s + '_Finger2'], knuckle), 0.9); g.position.copy(hand); g.rotation.set(0, me.yaw, 0); }
    },
    drop() { p.dispose(); for (const g of [bag, lamp]) if (g) { g.removeFromParent(); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } },
  });
}

// ---------- its sound ----------
// Made on the game's own sound (audio.js). scored: there's music (score.js), so these go well under it, and the whistle, which has notes of its own, keeps quiet
function noises(snd, scored) {
  const a = snd.a, out = a.createGain(); out.gain.value = scored ? 0.4 : 1; out.connect(snd.master);
  const loop = (type, f, q, rate = 1) => { const s = a.createBufferSource(); s.buffer = snd.noise; s.loop = true; s.playbackRate.value = rate; const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = a.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return { s, b, g }; };
  const air = loop('lowpass', 260, 0.4, 0.8), steam = loop('highpass', 2600, 0.5), roll = loop('lowpass', 110, 0.6, 0.7), rush = loop('bandpass', 420, 0.5), all = [air, steam, roll, rush];
  const to = (g, v, t = 0.4) => g.gain.setTargetAtTime(v, a.currentTime, t), on = () => a.state === 'running';
  const burst = (f, d, v, q = 1, type = 'bandpass') => { const t = a.currentTime, s = a.createBufferSource(); s.buffer = snd.noise; const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const e = a.createGain(); e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(e).connect(out); s.start(t, Math.random() * 3); s.stop(t + d + 0.05); };
  return {
    on, bed(k) { to(air.g, 0.16 * k); to(steam.g, 0.012 * k); }, steam: (v, t) => to(steam.g, v, t),
    foot() { if (on()) { burst(210 + Math.random() * 160, 0.07, 0.1 + Math.random() * 0.1, 1.4); burst(1900 + Math.random() * 900, 0.025, 0.035, 2); } },
    door(v) { if (on()) { burst(95, 0.3, 1.3 * v, 0.9, 'lowpass'); burst(520, 0.12, 0.5 * v, 1.2); burst(2300, 0.05, 0.22 * v, 3); } },
    whistle() {                                          // two notes, a long way up the platform
      if (!on() || scored) return; const t = a.currentTime; for (const [f, v] of [[622, 0.05], [740, 0.04], [932, 0.022]]) for (const d of [0, 1]) { const o = a.createOscillator(), e = a.createGain(), b = t + d * 0.62, l = d ? 1.5 : 0.42; o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.975, b); o.frequency.linearRampToValueAtTime(f, b + 0.12); o.frequency.linearRampToValueAtTime(f * 0.97, b + l); e.gain.setValueAtTime(0, b); e.gain.linearRampToValueAtTime(v, b + 0.08); e.gain.setValueAtTime(v, b + l - 0.2); e.gain.linearRampToValueAtTime(0, b + l); o.connect(e).connect(out); o.start(b); o.stop(b + l + 0.05); }
    },
    // (the music ends as quietly as it began: the wheels and the rail joints mustn't fill it)
    rolling(v, near) { const k = Math.min(1, v / 14) * (scored ? 0.14 : 1); to(roll.g, 1.1 * k * near, 0.25); to(rush.g, 0.16 * k * near, 0.25); },
    joint(v) { if (on()) snd.play(snd.click[0], a.currentTime, scored ? v * 0.09 : v, 0.92 + Math.random() * 0.12); },
    end() { to(out, 0, 0.5); setTimeout(() => { for (const n of all) n.s.stop(); out.disconnect(); }, 2600); },
  };
}

// ---------- the film ----------
// post: the camera's look (post.js); getSound: makes the game's sound, or gives back the one there is
export async function makeOpening({ renderer, post, getSound }) {
  const set = makeSet(renderer), { scene, cars } = set, here = cars.find((c) => c.n === 0), before = cars.find((c) => c.n === -1);
  const cam = new THREE.PerspectiveCamera(36, 1, 0.08, 400), V = (x, y, z) => new THREE.Vector3(x, y, D + z), look = new THREE.Vector3(); cam.layers.enable(set.L_UNDER);
  // (somebody who doesn't come leaves a gap in the queue)
  const tune = fetchScore(), people = {}; await Promise.all(PLAYERS.map(async (id) => { try { people[id] = await player(id, scene, renderer); } catch (e) { console.warn(id, 'missed the film:', e); } }));
  const all = Object.values(people), cue = (id, how) => { if (people[id]) people[id].stage(how); };
  let ears = null, score = null, speed = 0, gone = 0, joints = 0;
  // in at the door, and away down the corridor behind the windows
  const aboard = (...pts) => [...pts, [0.95, 0], [-0.62, 0], [-0.9, 0.5], [-0.95, 2.4]];
  const move = (k, a, b, at0, at1) => { cam.position.lerpVectors(a, b, k); look.lerpVectors(at0, at1, k); };
  const lens = (fov) => { cam.fov = fov; cam.updateProjectionMatrix(); };
  const roll = (dt, push) => {                             // the train drawing away
    speed += push * dt; gone += speed * dt; set.depart(gone); const n = Math.floor(gone / 6); if (n > joints) { joints = n; if (ears) ears.joint(clamp(0.35 + speed * 0.03, 0, 0.7)); }
  };
  const doors = (k) => { for (const c of cars) set.setDoor(c, c.n >= -2 && c.n <= 0 ? k : 0); };

  // each shot: how long, how it starts, and what happens t seconds in
  const SHOTS = [
    { len: 8, start() {                                    // the length of the train, and people coming to it
      lens(38); doors(1); set.setLights([[-0.9, 2.1, 0, 6], [2.9, 2.95, 2, 30, 0xffbd78], [2.9, 2.95, 11, 24, 0xffbd78], [2.9, 2.95, -7, 30, 0xffbd78]]);
      cue('odile', { x: 1.15, z: -1.25, yaw: 0.5, idle: 'idle_neutral_02' });
      cue('conrad', { path: aboard([2.25, 9.6], [1.7, 3]), pace: 0.76 }); cue('estelle', { path: aboard([2.95, 9.9], [2.3, 3.2], [1.5, 1.2]), pace: 0.74 });
      cue('benedict', { path: aboard([1.9, 5.2], [1.3, 1.5]), pace: 0.92 }); cue('pym', { path: [[3.7, 1.5], [2.2, -9], [1.1, -23.2], [0.9, -24], [-0.6, -24], [-0.9, -21.8]], pace: 0.95 });
      cue('sabine', { path: [[3.2, -5.5], [1.6, -16], [0.95, -24], [-0.6, -24], [-0.9, -21.8]] }); cue('cordelia', { path: [[1.75, 16.9], [2.1, 8], [1.7, 1.6]], pace: 0.98, at: 0.2 });
      cue('nico', { path: [[5.0, 9], [3.3, 4.5], [1.6, -10]], pace: 1.25, late: 0.6 }); cue('thea', { x: 4.95, z: -3.0, yaw: -1.3, idle: 'idle_look_around_01' });
      cue('valentina', { path: [[5.2, -12], [2.2, -20], [0.95, -24], [-0.6, -24], [-0.9, -21.8]], late: 1 });
    }, run(t, k) { move(soft(k) * 0.65 + k * 0.35, V(3.15, 1.22, 20.6), V(2.75, 1.5, 17.0), V(1.25, 1.35, 0), V(0.95, 1.5, -4)); } },
    { len: 8, start() {                                    // one door, and its light; they go up into it one by one
      lens(31); doors(1); set.setLights([[-0.9, 2.1, 0, 7], [2.9, 2.95, 2.4, 15, 0xffbd78], [4.4, 2.6, -4.5, 20, 0x86a8dc], [0.7, 1.7, 4.4, 5]]);
      cue('odile', { x: 0.72, z: -1.02, yaw: 1.05, idle: 'idle_neutral_02' });
      cue('conrad', { path: aboard([1.02, 0.12]), pace: 0.74, at: 0.1 }); cue('estelle', { path: aboard([1.85, 0.95]), pace: 0.74, late: 0.35 });
      cue('cordelia', { path: aboard([2.2, 3.3]), pace: 0.95, at: 0.6 }); cue('nico', { path: aboard([2.75, -4.4], [1.5, -1.9]), pace: 1.18, late: 1.1 });
      cue('benedict', { path: aboard([1.9, 6.7]), pace: 0.95 }); cue('valentina', { path: [[3.1, 4.9], [2.5, -6]], pace: 0.95, late: 0.9 });
    }, run(t, k) { move(k, V(6.0, 1.15, 1.15), V(5.4, 1.25, 0.8), V(0, 1.22, 0.3), V(0, 1.3, 0.2)); } },
    { len: 5.9, start() {                                  // June, the last of them: she looks back at you
      lens(20); doors(1); set.setLights([[-0.95, 2.15, 0, 4], [1.9, 2.05, 1.7, 8.5, 0xffcf9c], [2.6, 2.2, -3, 9, 0x86a8dc], [0.6, 1.6, 4.4, 4]]); set.spot.intensity = 34;
      cue(JUNE, { x: -0.1, z: 0.02, y: FLOOR, yaw: 1.15, idle: 'idle_neutral_02', at: 0.1, look: V(2.6, 1.3, -9) });
    }, run(t, k, dt) {
      const j = people[JUNE]; if (j) {
        if (t > 1.5 && t < 4.4) { (j.p.lookAt.target = j.gaze ||= new THREE.Vector3().copy(V(2.6, 1.3, -9))).lerp(cam.position, 1 - Math.exp(-3.4 * dt)); if (t > 2.5) j.p.face.smile = 0.9; }
        if (t > 4.4) { j.p.lookAt.target = null; if (!j.off) { j.off = true; j.go([[-0.1, 0.02], [-0.45, 0.25], [-0.9, 0.8], [-0.95, 2.6]], 0.78); } }
      }
      move(k, V(3.0, 1.7, 1.25), V(2.7, 1.74, 1.02), V(-0.1, 1.66, -0.12), V(-0.1, 1.7, -0.08)); } },
    { len: 6.4, start() {                                  // the doors shut, and she goes by at her window
      lens(33); set.setLights([[-0.5, 1.95, WINDOWS[0] - 0.75, 2.6, 0xffc48a], [2.9, 2.95, 4, 10, 0xffbd78], [3.4, 2.4, 1, 6, 0x86a8dc], [0.7, 1.7, 7, 4]]); speed = 0; gone = 0; joints = 0;
      cue(JUNE, { x: -0.86, z: WINDOWS[0] - 0.75 + 0.3, y: FLOOR - 0.02, yaw: Math.PI, sit: true, look: V(2.6, 1.6, 4) });
    }, run(t, k, dt) {
      doors(1 - soft(clamp((t - 0.25) / 0.5, 0, 1))); if (t > 1.7) roll(dt, 0.62);
      const j = people[JUNE]; if (j) { j.z = D + WINDOWS[0] - 0.75 + 0.3 - gone; j.p.lookAt.target = cam.position; if (t > 2.4) j.p.face.smile = 0.5; } set.points[0].position.z = D + WINDOWS[0] - 0.75 - gone;
      move(soft(k), V(2.95, 1.62, 2.55), V(2.75, 1.62, 2.3), V(-0.4, 1.62, 2.4), V(-0.4, 1.62, 1.75)); } },
    { len: 11.5, start() {                                 // the last of it goes by, and off down the line
      lens(40); doors(0); set.setLights([[0.35, 1.7, 0, 0], [2.9, 2.95, 2, 28, 0xffbd78], [0.35, 1.7, -8, 0], [2.9, 2.95, -7, 28, 0xffbd78]]); set.spot.intensity = 0; speed = 6.2; gone = 9;
    }, run(t, k, dt) {
      roll(dt, 1.25); const end = PITCH * 2 - 1.75 - gone;     // (where the back of it has got to)
      for (const [i, z] of [[0, 3.5], [2, -6]]) { const u = (((z + gone + 0.75) % 2.7) + 2.7) % 2.7; set.points[i].intensity = z < end ? 1.2 + 9 * Math.exp(-(((u - 0.55) / 0.55) ** 2)) : damp(set.points[i].intensity, 0, 6, dt); }
      if (end < 9) set.away(bare = damp(bare, 1, 0.9, dt)); if (end < -84) set.signalRed();
      move(soft(k), V(3.55, 1.5, 9.4), V(2.9, 1.58, 7.6), V(-0.2, 1.75, -12), V(-1.15, 1.7, -24)); } },
  ];
  const LEN = SHOTS.reduce((n, s) => n + s.len, 0), NAME = LEN - 3.1;                // when the name comes up, over the last shot
  let bare = 0, shot = -1, t = 0, inShot = 0, clock = 0, foot = 0, state = 'ready', said = false, dark = 1, skipAt = 0, wind = 0;

  function begin(i) { shot = i; inShot = 0; for (const p of all) { p.show(false); p.off = false; p.gaze = null; } set.spot.intensity = 62; set.away(0); bare = 0; SHOTS[i].start(); }
  function draw(dt) {
    cam.aspect = post.W / post.H; cam.updateProjectionMatrix();
    // held by hand, just
    cam.position.x += Math.sin(clock * 0.7) * 0.006 + Math.sin(clock * 1.7) * 0.002; cam.position.y += Math.sin(clock * 0.9 + 1) * 0.005; cam.lookAt(look);
    wind = damp(wind, shot >= 3 ? speed * 0.55 : 0, 1.5, dt); set.drift(dt, cam, shot < 3 ? 1 : shot === 3 ? 0.8 : 0.5, wind, shot === 4 && gone > PITCH * 2 ? 0.05 : 1);
    set.reflect(cam, post.W >> 1, post.H >> 1); post.film(scene, cam, { time: clock, exposure: 1.25, fade: dark });
  }
  function sounds(dt) {
    if (!ears || !ears.on()) return; if (!said) { said = true; ears.bed(1); }
    if (shot < 3) { if ((foot -= dt) <= 0) { foot = shot === 2 ? 0.62 : 0.16 + Math.random() * 0.24; if (shot !== 2 || inShot > 4.4) ears.foot(); } }
    if (shot === 3) { const n = inShot; if (n > 0.72 && !ears.shut) { ears.shut = 1; ears.door(0.9); setTimeout(() => ears.door(0.45), 170); setTimeout(() => ears.door(0.25), 330); ears.steam(0.045, 0.2); } if (n > 1.0 && !ears.blew) { ears.blew = 1; ears.whistle(); } }
    if (shot >= 3) { const end = PITCH * 2 - 1.75 - gone; ears.rolling(speed, shot === 3 ? 0.8 : end > 6 ? 1 : 1 / (1 + (6 - end) / 16)); if (shot === 4) ears.steam(0.012, 1.5); }
  }

  // every surface made and every shot drawn once, out of sight, so that nothing has to be made while it runs
  const music = await tune; post.filmInto(); await Promise.race([renderer.compileAsync(scene, cam), new Promise((ok) => setTimeout(ok, 20000))]);

  return {
    get on() { return state === 'rolling'; }, get done() { return state === 'done'; }, get t() { return t; }, get score() { return score; }, len: LEN, SHOTS, set, people, cam,
    // draws the middle of each shot to nowhere, one at a time
    async rehearse(wait) { set.restart(); for (let i = 0; i < SHOTS.length; i++) { begin(i); for (const p of all) p.step(0.02); SHOTS[i].run(0.02, 0.5, 0.02); draw(0.02); await wait(); } speed = gone = joints = 0; set.depart(0); },
    // named: called once, when the name should come up; over: called when the picture should give way to the game
    roll(named, over) { state = 'rolling'; this.named = named; this.over = over; t = clock = 0; dark = 1; set.restart(); try { const snd = getSound(); ears = noises(snd, !!music); if (music) score = playScore(snd, music); } catch (e) { ears = null; } begin(0); return score; },
    skip() { if (state === 'rolling' && !skipAt && t > 0.3) skipAt = t; },
    // one picture of it
    step(dt) {
      t += dt; clock += dt; inShot += dt;
      if (inShot >= SHOTS[shot].len && shot < SHOTS.length - 1) begin(shot + 1);
      const S = SHOTS[shot], k = clamp(inShot / S.len, 0, 1); S.run(inShot, k, dt); for (const p of all) p.step(dt);
      // up from black at the start; a breath of black before June, and either side of nothing else
      const cut = skipAt ? clamp((t - skipAt) / 0.45, 0, 1) : 0; dark = Math.max(1 - soft(clamp((t - 0.4) / 2.6, 0, 1)), cut);
      sounds(dt); if (score && !skipAt) score.follow(t); draw(dt);
      if (this.named && (t > NAME || cut >= 1)) { this.named(!!skipAt); this.named = null; }
      if (t > LEN || cut >= 1) { state = 'done'; if (ears) ears.end(); if (score) { if (skipAt) score.fade(1.6); else score.letRing(); } this.over(!!skipAt); }
    },
    // hold the film at a moment, for looking at (tests)
    hold(i, s) { begin(i); for (let q = 0; q < s; q += 0.04) { inShot = q; SHOTS[i].run(q, q / SHOTS[i].len, 0.04); for (const p of all) p.step(0.04); set.drift(0.04, cam, 1, 0, 1); } dark = 0; clock = s; draw(0.001); },
    drop() { for (const p of all) p.drop(); set.dispose(); },
  };
}
