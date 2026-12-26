// Carriage: the three cats aboard, and what they do all day. Each has its own stretch of the train and the places in it that it
// likes. It sleeps, sits, washes and watches; when it's had enough it gets up, stretches and walks to another. It gives up its
// place to anybody who comes to sit there, and it can be stroked. The body is cat-body.js; how it moves is cat-moves.js.
import * as THREE from '../vendor/three.module.js';
import { loadCat } from './cat-body.js';
import { makeMoves } from './cat-moves.js';
import { makeLamps } from './cat-light.js';
import { waysOf } from './walkmap.js';
import { layPath, stepAlong, turnTo } from './moving.js';
import { carFront, carAt } from './train-measure.js';
import { clamp, damp, lerp, soft, wrap } from './util.js';

const FWD = 0, BACK = Math.PI, WIN = Math.PI / 2, COR = -Math.PI / 2;
// a place: car, x, u, height, which way it settles, and where it jumps up from [x, u]. does: what it does there. seat: somebody may want it
const hearth = (u, does) => ({ k: 11, x: -1.42, u, y: 0, face: COR, does }),
  runner = (k, u, face) => ({ k, x: -2.02, u, y: 0, face, does: ['loaf', 'side', 'sit', 'curl'] });
const sill = (u, face) => ({ k: 13, x: 1.08, u, y: 0.772, face, up: [0.62, u], does: ['loaf', 'sit', 'loaf', 'curl'], watch: WIN });
const seat = (k, x, u, y, face, up, does = ['curl', 'loaf', 'curl', 'side']) => ({ k, x, u, y, face, up, does, seat: true });
const WHO = {
  grey: { pace: 0.52, shy: true, start: 0,
    places: [sill(5.85, FWD), sill(11.7, BACK), seat(13, 0.12, 7.45, 0.472, FWD, [-0.55, 7.45]), hearth(7.1, ['sit', 'loaf', 'wash']),
      seat(11, 0.68, 8.7, 0.482, COR, [0.05, 8.7]), { k: 13, x: 0.75, u: 4.6, y: 0, face: WIN, does: ['sit', 'wash', 'loaf'] }] },
  ragdoll: { pace: 0.46, start: 0,
    places: [runner(16, 5.4, BACK), hearth(7.75, ['side', 'curl', 'loaf', 'side']), seat(11, 0.75, 10.4, 0.497, COR, [0.05, 10.4]), runner(16, 13.0, FWD),
      runner(17, 8.6, BACK), runner(18, 12.0, FWD)] },
  ginger: { pace: 0.6, follows: true, start: 1,
    places: [{ k: 9, x: -1.96, u: 15.7, y: 0, face: WIN, does: ['sit', 'wash', 'sit', 'loaf'] },
      { k: 10, x: 0.42, u: 2.9, y: 1.072, face: BACK, up: [-0.35, 2.9], does: ['loaf', 'sit', 'wash', 'side'] },
      seat(10, -1.66, 17.65, 0.472, WIN, [-0.95, 17.65]), { k: 12, x: -0.02, u: 20.4, y: 0, face: WIN, does: ['sit', 'loaf', 'sit'] },
      seat(12, 0.95, 17.6, 0.532, COR, [0.35, 17.6]), { k: 9, x: -1.6, u: 14.65, y: 0, face: COR, does: ['wash', 'loaf', 'sit'] }] },
};
export const CATS = Object.keys(WHO);
const pick = (a) => a[Math.floor(Math.random() * a.length)], FOR = { sit: [14, 40], loaf: [40, 110], curl: [90, 200], side: [50, 120], wash: [9, 20] };

export async function makeCats(ctx) {
  const { scene, train, room, P } = ctx; let lamps = null, looked = false;
  // the map to walk by is everybody's
  const way = (a, b) => waysOf(train, room).path(a, b);
  // where everybody is: gathered once a frame, for all the cats
  const people = [];
  function gather() {
    people.length = 0; const c = ctx.cast(), j = ctx.june();
    if (c) for (const q of c.cast) people.push(q.me);
    if (j && j.me) people.push(j.me);
  }
  const at = (s) => ({ x: s.x, z: carFront(s.k) - s.u }), foot = (s) => (s.up ? { x: s.up[0], z: carFront(s.k) - s.up[1] } : at(s));
  const cats = await Promise.all(CATS.map(async (id) => one(await loadCat(id), WHO[id])));

  function one(body, who) {
    const me = { x: 0, y: 0, z: 0, yaw: 0 }, m = makeMoves(body), v = new THREE.Vector3();
    const s0 = who.places[who.start];
    let spot = s0, next = null, state = 'there', t = 0, until = 20 + Math.random() * 40, stay = 100 + Math.random() * 160, does = s0.does[0], jump = null,
      follow = 0, pet = 0, side = 0, again = 0, stuck = 0, hour = 12, shown = false, late = 0;
    const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false })); scene.add(body.root, box); box.userData.cat = true;
    train.movers.push({ get x() { return me.x; }, get z() { return me.z; } });                       // the gangway doors open for it too
    const settle = (s) => {
      const p = at(s);
      spot = s;
      me.x = p.x;
      me.z = p.z;
      me.y = s.y;
      me.yaw = s.face + (Math.random() - 0.5) * 0.3;
      state = 'there';
      t = 0;
      does = pick(s.does);
      m.pose = does;
      until = lerp(...FOR[does], Math.random());
      stay = 130 + Math.random() * 260;
      next = null;
    };
    const night = () => hour > 22.5 || hour < 5.5;
    const wanted = (s) => {
      if (!s.seat) return false;
      const p = at(s);
      if (P.mode === 'sit' && Math.hypot(P.x - p.x, P.z - p.z) < 0.6) return true;
      return people.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.85);
    };
    const taken = (s) => wanted(s) || cats.some((c) => c && c.me !== me && c.bound() === s)
      || cats.some((c) => c && c.me !== me && c.me && Math.hypot(c.me.x - at(s).x, c.me.z - at(s).z) < 0.5);
    const choose = () => {
      const free = who.places.filter((s) => s !== spot && !taken(s));
      const near = free.filter((s) => Math.abs(s.k - carAt(me.z)) < 2);
      return pick(near.length && Math.random() < 0.7 ? near : free);
    };
    const hop = (to, y, then) => { jump = { x0: me.x, y0: me.y, z0: me.z, x1: to.x, y1: y, z1: to.z, then }; state = 'crouch'; t = 0; };
    function goTo(p, then) {
      const pts = way({ x: me.x, z: me.z }, p);
      if (!pts || pts.length < 2) return false;
      layPath(me, pts);
      state = 'walk';
      me.then = then;
      t = 0;
      return true;
    }
    function off() {                      // up it gets: a stretch if there's time, down to the floor, and away
      next = next || choose(); if (!next) { stay = 60; t = 0; return; }
      if (me.y > 0.05) { hop(foot(spot), 0, away); return; } away();
    }
    const away = () => {
      if (follow > 0) { state = 'follow'; t = 0; return; }
      if (!next || taken(next)) next = choose();
      if (!next || !goTo(foot(next), arrive)) { state = 'pause'; t = 0; }
    };
    const arrive = () => {
      const s = next;
      if (!s || taken(s)) { next = null; state = 'pause'; t = 0; return; }
      if (s.y > 0.05) hop(at(s), s.y, () => down(s)); else down(s);
    };
    const down = (s) => { spot = s; next = null; state = 'turn'; t = 0; };

    // resting out of sight, it's only looked in on a few times a second (late: the time it hasn't been given yet)
    const resting = () => state === 'there' && !shown && !body.root.visible && pet <= 0 && !train.visible(carAt(me.z));
    // which way to step aside for somebody it meets, if it needs to
    const aside = (q) => {
      const dx = q.x - me.x, dz = q.z - me.z; if (!(Math.hypot(dx, dz) < 0.75)) return 0;
      return dx * Math.cos(me.yaw) - dz * Math.sin(me.yaw) > 0 ? -0.17 : 0.17;
    };

    function update(dt, leapt) {
      if (!leapt && !ctx.everyFrame && resting()) { late += dt; if (late < 0.2) return; dt = 0; }
      dt += late; late = 0; hour = ctx.getHours(); t += dt; pet = Math.max(0, pet - dt); follow = Math.max(0, follow - dt); let speed = 0; const yaw0 = me.yaw;
      if (leapt && !train.visible(carAt(me.z))) { const s = who.places.filter((q) => !taken(q) && !train.visible(q.k)); if (s.length) settle(pick(s)); }
      const seen = train.visible(carAt(me.z)), toP = Math.hypot(P.x - me.x, P.z - me.z);
      if (state === 'there') {
        if (t > until && pet <= 0) {
          t = 0;
          let d = pick(night() ? ['curl', 'curl', pick(spot.does)] : spot.does);
          if (does === 'curl' && d !== 'curl') { state = 'wake'; }
          does = d;
          until = lerp(...FOR[d], Math.random()) * (night() ? 1.6 : 1);
        }
        m.pose = does; m.rate = 2.6;
        if ((stay -= dt * (night() ? 0.5 : 1)) < 0 && pet <= 0) { state = 'wake'; t = 0; stay = 9e9; next = choose(); if (!next) stay = 60; }
        else if (wanted(spot) || (who.shy && toP < 1.5 && ctx.running() && me.y < 0.5)) { next = choose(); off(); }
      }
      else if (state === 'wake') {
        m.pose = t < 0.7 ? 'stand' : t < 2.6 ? 'stretch' : 'stand';
        m.rate = 3.4;
        if (t > 3.2) { if (stay > 1e8) off(); else { state = 'there'; t = 0; } }
      }
      else if (state === 'pause') { m.pose = 'sit'; m.rate = 3.5; if (t > 6) { t = 0; away(); } }
      else if (state === 'crouch') {
        m.pose = 'crouch';
        m.rate = 9;
        const far = turnTo(me, Math.atan2(jump.x1 - jump.x0, jump.z1 - jump.z0), dt * 5);
        if (t > 0.55 && far < 0.15) { state = 'leap'; t = 0; }
      }
      else if (state === 'leap') {
        const h = jump.y1 - jump.y0, T = 0.34 + Math.abs(h) * 0.14, k = clamp(t / T, 0, 1); m.pose = k < 0.72 ? 'leap' : 'crouch'; m.rate = 16;
        me.x = lerp(jump.x0, jump.x1, k);
        me.z = lerp(jump.z0, jump.z1, k);
        const up = h > 0 ? soft(Math.min(1, k * 1.45)) : k * k;
        me.y = lerp(jump.y0, jump.y1, up) + Math.sin(k * Math.PI) * (h > 0 ? 0.09 : 0.05);
        if (k >= 1) { me.y = jump.y1; const f = jump.then; jump = null; state = 'pause'; t = 0; f(); }
      } else if (state === 'walk') {
        speed = who.pace * Math.min(1, 0.35 + t * 1.3) * Math.min(1, 0.4 + (me.len - me.s) * 1.6); if (follow > 0) speed *= 1.5;
        // somebody standing right in the way: it waits, and goes round behind them soon enough
        const ax = me.x + Math.sin(me.yaw) * 0.35, az = me.z + Math.cos(me.yaw) * 0.35, block = Math.hypot(P.x - ax, P.z - az) < 0.24;
        if (block && stuck < 3) { stuck += dt; speed = 0; m.pose = 'stand'; } else { m.pose = 'walk'; if (!block) stuck = 0; }
        m.rate = 6; if (speed) stepAlong(me, speed * dt, dt);
        if (me.s >= me.len - 0.01) { m.pose = 'stand'; me.then(); }
      } else if (state === 'turn') {
        m.pose = 'stand';
        m.rate = 6;
        const p = at(spot);
        me.x = damp(me.x, p.x, 3, dt);
        me.z = damp(me.z, p.z, 3, dt);
        if (turnTo(me, spot.face, dt * 2.6) < 0.06 && t > 0.6) {
          const st = 130 + Math.random() * 260;
          state = 'there';
          t = 0;
          stay = st;
          does = pick(spot.does.filter((d) => d !== 'curl').length && !night() ? spot.does : ['curl']);
          until = lerp(...FOR[does], Math.random());
        }
      } else if (state === 'follow') {
        if (follow <= 0 || carAt(P.z) !== carAt(me.z)) { follow = 0; away(); }
        else if (toP > 1.25 && (again -= dt) < 0) {
          again = 1.2;
          const d = 0.75 / toP;
          if (!goTo({ x: lerp(P.x, me.x, d), z: lerp(P.z, me.z, d) }, () => { state = 'follow'; t = 0; })) follow = 0;
        }
        else { m.pose = toP < 1.25 && t > 1.5 ? 'sit' : 'stand'; m.rate = 3.5; if (toP > 0.3) turnTo(me, Math.atan2(P.x - me.x, P.z - me.z), dt * 1.8); }
      }
      // it steps aside for whoever it meets in a corridor
      let want = 0; if (state === 'walk' && seen) { want = aside(P); for (const q of people) want = aside(q) || want; } side = damp(side, want, 4, dt);
      const vis = seen; body.root.visible = vis; box.visible = vis; if (!vis) { shown = false; return; }
      m.speed = speed / body.h.size; m.turn = clamp(dt > 0 ? wrap(me.yaw - yaw0) / dt * 0.35 : 0, -1, 1);
      body.root.position.set(me.x + side * Math.cos(me.yaw), me.y, me.z - side * Math.sin(me.yaw)); body.root.rotation.y = me.yaw;
      // what it's looking at: you, if you're near and it's awake; or out of the window
      const awake = m.pose !== 'curl' && m.pose !== 'side' && m.pose !== 'wash'; let ly = 0, lp = 0;
      if (awake && state !== 'leap' && toP < 3.2 && toP > 0.2 && state !== 'walk') {
        ly = wrap(Math.atan2(P.x - me.x, P.z - me.z) - me.yaw);
        if (Math.abs(ly) > 1.9) ly = 0; else { ly = clamp(ly, -1.15, 1.15); lp = -clamp(Math.atan2(P.eye - me.y - 0.3, toP), -0.7, 0.62); }
      }
      else if (awake && state === 'there' && spot.watch !== undefined) ly = clamp(wrap(spot.watch - me.yaw), -1.1, 1.1);
      m.look.yaw = ly;
      m.look.pitch = lp + (pet > 0 ? 0.1 : 0);
      m.press = pet > 0 ? 1 : 0;
      m.lash = m.pose === 'sit' ? 1.6 : 1;
      body.pupils(clamp(0.2 + ctx.dark() * 0.6, 0.12, 0.85));
      const dist = v.set(me.x, me.y, me.z).distanceTo(ctx.cam.position); body.whiskers.visible = dist < 2.5;
      m.update(Math.min(dt, 0.05));
      if (!looked) { lamps = lamps || makeLamps(scene); lamps.look(); looked = true; }
      body.glow.floorY.value = me.y; lamps(body.glow, v.set(me.x, me.y + 0.15, me.z), ctx.cam, ctx.dark(), dt, !shown); shown = true;
      const up = body.under.material.uniforms;
      up.k.value = state === 'leap' ? 1 - Math.sin(clamp(t / 0.4, 0, 1) * Math.PI) : 1;
      up.reach.value = me.y > 0.05 ? 0.27 : 0.44;
      const tall = m.pose === 'sit' || m.pose === 'wash' ? 0.40 : m.pose === 'curl' || m.pose === 'side' ? 0.18 : 0.3;
      box.scale.set(0.3, tall, m.pose === 'sit' || m.pose === 'wash' ? 0.34 : 0.46);
      box.position.copy(body.root.position);
      box.position.y += tall / 2;
      box.rotation.y = me.yaw;
      box.updateMatrixWorld();
    }
    settle(s0);
    const c = { id: body.id, me, body, m, box, update, bound: () => next || spot, get state() {
      return state;
    }, get pet() {
      return pet;
    }, places: who.places, go: (i) => {
      next = who.places[i];
      follow = 0;
      off();
    }, put: (i, d) => {
      settle(who.places[i]);
      if (d) { does = d; until = 999; m.pose = d; }
      m.jerk();
    }, follow: (s) => {
      follow = s;
      next = spot;
      off();
    },
      act: { obj: box, reach: 2.15, label: () => (state === 'leap' || state === 'crouch' ? null : 'stroke the cat'), use: () => {
        if (pet <= 0 && who.follows && state === 'there' && me.y < 0.05 && Math.random() < 0.35) c.follow(40 + Math.random() * 40);
        pet = 6;
        if (state === 'there' && does === 'curl' && Math.random() < 0.25) { does = 'loaf'; until = 30; }
      } } };
    return c;
  }

  // ---------- purring: a low, rough breath in and out, twenty-five beats to the second ----------
  let pur = null;
  function purr(dt, vol) {
    const s = ctx.snd(); if (!s || !s.a || !s.noise) return;
    if (!pur) {
      if (vol <= 0) return;
      const a = s.a, n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), beat = a.createGain(), o = a.createOscillator(), d = a.createGain();
      n.buffer = s.noise;
      n.loop = true;
      f.type = 'lowpass';
      f.frequency.value = 260;
      f.Q.value = 1.4;
      o.frequency.value = 25;
      d.gain.value = 0.5;
      beat.gain.value = 0.5;
      o.connect(d).connect(beat.gain);
      g.gain.value = 0;
      n.connect(f).connect(beat).connect(g).connect(s.master);
      n.start();
      o.start();
      pur = { g, o, f, v: 0, t: 0 };
    }
    pur.t += dt; pur.v = damp(pur.v, vol, vol > pur.v ? 2.5 : 0.8, dt); const inn = (pur.t / 1.35) % 2 < 1, sw = Math.sin((pur.t / 1.35 % 1) * Math.PI) ** 0.5;
    const T = s.a.currentTime;
    pur.g.gain.setTargetAtTime(pur.v * sw * (inn ? 1 : 0.7), T, 0.04);
    pur.o.frequency.setTargetAtTime(inn ? 26 : 23, T, 0.05);
    pur.f.frequency.setTargetAtTime(inn ? 300 : 220, T, 0.06);
  }

  let prev = ctx.getHours();
  return {
    cats, acts: () => cats.map((c) => c.act), of: (id) => cats.find((c) => c.id === id),
    // the cat you're looking at, whatever it's lying on
    under: (hits) => { const h = hits.find((q) => q.object.userData.cat); return h ? { h, act: cats.find((c) => c.box === h.object).act } : null; },
    update(dt) {
      if (!(dt > 0)) return; const h = ctx.getHours(); let dh = h - prev; if (dh < -12) dh += 24; prev = h; let vol = 0; gather(); looked = false;
      for (const c of cats) { c.update(dt, dh > 0.4); if (c.pet > 0) vol = Math.max(vol, clamp(1.4 - Math.hypot(P.x - c.me.x, P.z - c.me.z) / 2.2, 0, 1) * 0.55); }
      purr(dt, vol);
    },
  };
}
