// Carriage: pointing the telescope: turning the view, following what it's locked on to, and going to a thing by its name or its two numbers,
// running on to a clear night first if need be. makeAim is called once, by scope.js, with:
//   A, V, Y   what main.js gave scope.js; the view; and you at the telescope (scope.js says what's in both; they're changed here)
//   C         the clock (scope-clock.js); sky: scope-sky.js; things: the best things; book: sky-book.js
//   dials     scope-dials.js; panel: the words on the screen (scope-panel.js)
// It gives back:
//   aimAt(v), aimKeep(v)   point at a place, with north at the top, or with the view as little turned as can be; lockTo(o): follow it
//   goTo(o, { nights, wide }), pointAt(ra, dec)   set off for a thing, or for whatever's at those numbers; aim(ra, dec) the computer's way of asking
//   runOn()   on to a clear, dark hour; closest() how far in you can go
//   runningOn(dt, h), fly(dt, d), steer(dt), level(dt)   each frame, from step() in scope.js
import * as THREE from '../vendor/three.module.js';
import { add, altAz, apart, cross, dirOf, dot, horizon, unit } from './heavens.js';
import { clamp, soft } from './util.js';

const D = Math.PI / 180, ss = THREE.MathUtils.smoothstep, LOWEST = 12;

export function makeAim({ A, V, Y, C, sky, things, book, dials, panel }) {
  const { today, night, when, tonight, morning, place_, up, cloud, dateOf, nightFor } = C;
  const closest = () => (V.cam ? 0.0014 : 0.004);
  function aimAt(v) { V.c = unit(v); const n = Math.abs(V.c[2]) > 0.9995 ? [1, 0, 0] : [0, 0, 1]; V.R = unit(cross(V.c, n)); V.U = cross(V.R, V.c); }
  function aimKeep(v) { const n = unit(v); V.R = unit(add(V.R, n, -dot(V.R, n))); V.U = cross(V.R, n); V.c = n; }
  function lockTo(o) { V.lock = o || null; V.off = null; }

  // ---------- going to a thing ----------
  function goTo(o, { nights, wide } = {}) {
    if (dials.on) dials.shut(); sky.ir = false; V.run = 0; V.rate = 0;
    if (o.at === 'sun' && up(o, today()) < 20) {
      Y.waiting = { hour: 9.5, o, wide }; panel.help(); return panel.say('The Sun isn\u2019t high enough. <b style="color:#ffd98e">N</b> to run on to the morning.', 9);
    }
    if (o.at !== 'sun' && C.dayNow > 0.35 && !['moon', 'venus'].includes(o.at)) {
      Y.waiting = { o, nights, wide }; panel.help(); return panel.say('It\u2019s daylight. <b style="color:#ffd98e">N</b> to run on to tonight.', 9);
    }
    const n = nights ?? nightFor(o);
    if (n !== V.nights) { V.nights = n; panel.say(n ? `That isn\u2019t up tonight. This is the sky of ${dateOf(night())}.` : 'Tonight\u2019s sky.', 5); }
    const v = place_(o, when()), a = apart(V.c, v), T_ = clamp(0.9 + Math.sqrt(a) * 0.33, 1.2, 5);
    V.go = { a: V.c, U: V.U, o, t: 0, T: T_, ang: a, f0: V.fov, f1: Math.max(wide || o.fov, closest()), mid: clamp(a * 0.35, Math.max(V.fov, o.fov), 11) };
    lockTo(o); V.vx = V.vy = 0; A.fx().play('switch');
  }
  // what's at those numbers? One of the best things, something in the catalogue, a planet (which won't have stayed quite put), or just sky
  function pointAt(ra, dec) {
    book.tick(ra, dec);
    const v = dirOf(ra, dec),
      near = (L) => {
        let b = null, a = 99;
        for (const o of L) if (o.v && Math.abs(o.dec === undefined ? 0 : o.dec - dec) < 0.3) { const q = apart(o.v, v); if (q < a) { a = q; b = o; } }
        return [b, a];
      };
    const [t, ta] = near(things), [o, oa] = near(sky.objects), d = tonight(); let w = null, wa = 99, wn = 0;
    // (if the numbers are a star's or a cloud's own, they can't be a planet's as well)
    if (ta > 0.01 && oa > 0.01) for (const q of things) if (!q.v) {
      const n = q.at === 'sun' ? 0 : nightFor(q, d, 0), a = apart(place_(q, q.at === 'sun' ? morning() : d + n), v);
      if (a < (q.at === 'moon' ? 3 : q.at === 'sun' ? 1.5 : 0.4) && a < wa) { w = q; wa = a; wn = n; }
    }
    const wide = (f) => (f > 1.2 ? f * 1.4 : clamp(f * 4, 0.05, 2));
    if (w) return goTo(w, { nights: wn, wide: wide(w.fov) });
    if (t && ta < 0.25 && !(oa < 0.01 && ta > 0.01)) return goTo(t, { wide: wide(t.fov) });
    goTo({ v: o && oa < 0.05 ? o.v : v, fov: o && oa < 0.05 ? clamp(o.size / 60 * 1.6, 0.02, 3) : 0.5, plain: true }, { wide: o && oa < 0.05
      ? wide(clamp(o.size / 60 * 1.6, 0.02, 3)) : 1 });
  }
  // the computer on the desk, turning it from there
  function aim(ra, dec) {
    const v = dirOf(ra, dec), a = altAz(horizon(night()), v).alt;
    if (a < 5) throw new Error(a < 0 ? 'that\'s under the ground just now' : 'that\'s too near the ground to point at');
    C.kept = null;
    if (Y.on) { if (!Y.leaving) pointAt(ra, dec); } else { aimAt(v); lockTo(null); V.fov = V.want = 1.2; }
  }
  // run on to a clear, dark hour (or, for the Sun, to the morning)
  function runOn() {
    if (Y.fadeTo) return;
    const h = A.getHours(), to = Y.waiting && Y.waiting.hour ? Y.waiting.hour : C.dayNow > 0.35 || h < 1 && false ? 21.5 : h;
    Y.fadeTo = { t: 0, h: to, go: Y.waiting }; Y.waiting = null; panel.el.say.classList.remove('on');
  }
  // the hour you've asked for, behind a moment's dark
  function runningOn(dt, h) {
    Y.fadeTo.t += dt;
    if (Y.fadeTo.t > 0.9 && !Y.fadeTo.did) {
      Y.fadeTo.did = 1;
      if (Y.fadeTo.h !== h) A.setHours(Y.fadeTo.h);
      if (Y.fadeTo.h < h - 1) { C.passed++; C.lastH = Y.fadeTo.h; }
      if (cloud() > 0.2) A.weather.set('clear', true);
    }
    if (Y.fadeTo.t > 1.7) { const w = Y.fadeTo.go; Y.fadeTo = null; panel.help(); if (w) goTo(w.o, w); }
  }
  // on the way to something: out, across, and in again
  function fly(dt, d) {
    const g = V.go; g.t = Math.min(1, g.t + dt / g.T);
    const e = soft(g.t), v = place_(g.o, d), om = apart(g.a, v) * D, s = Math.sin(om);
    aimKeep(om < 1e-5 || s < 1e-6 ? v : unit(add(g.a.map((q) => q * Math.sin((1 - e) * om) / s), v, Math.sin(e * om) / s)));
    const m = Math.log(g.mid), a = Math.log(g.f0), b = Math.log(g.f1);
    V.fov = V.want = Math.exp(e < 0.5 ? a + (m - a) * ss(e, 0, 0.5) : m + (b - m) * ss(e, 0.5, 1));
    if (g.t >= 1) { V.go = null; V.want = g.f1; panel.anew(); panel.help(); }
  }

  // ---------- moving it yourself ----------
  // turn the view by so many degrees across and up; and, slowly, bring north back to the top
  function turn(x, y) {
    const c = add(add(V.c, V.R, Math.tan(x * D)), V.U, Math.tan(y * D)); let n = unit(c);
    const h = horizon(night()), al = altAz(h, n).alt;
    if (al < LOWEST) { n = unit(add(n, h.up, Math.sin(LOWEST * D) - dot(n, h.up))); }
    V.R = unit(add(V.R, n, -dot(V.R, n))); V.U = cross(V.R, n); V.c = n;
  }
  function level(dt) {
    const z = Math.abs(V.c[2]);
    if (z > 0.998) return;
    const R = unit(cross(V.c, [0, 0, 1])), a = Math.atan2(dot(R, V.U), dot(R, V.R));
    if (Math.abs(a) < 1e-6) return;
    const r = a * Math.min(1, dt * 3), c = Math.cos(r), s = Math.sin(r), R2 = add(V.R.map((q) => q * c), V.U, s);
    V.R = unit(R2); V.U = cross(V.R, V.c);
  }
  function steer(dt) {
    const s = V.fov * 0.55 * dt,
      kx = (Y.down.has('KeyD') || Y.down.has('ArrowRight') ? 1 : 0) - (Y.down.has('KeyA') || Y.down.has('ArrowLeft') ? 1 : 0),
      ky = (Y.down.has('KeyW') || Y.down.has('ArrowUp') ? 1 : 0) - (Y.down.has('KeyS') || Y.down.has('ArrowDown') ? 1 : 0);
    const f = 1 - Math.exp(-dt * 9); V.speed = Math.hypot(V.vx, V.vy) * f / V.fov / dt + (kx || ky ? 0.5 : 0);
    turn(V.vx * f + kx * s, -V.vy * f + ky * s); V.vx *= 1 - f; V.vy *= 1 - f;
    V.fov *= Math.exp((Math.log(V.want / V.fov)) * (1 - Math.exp(-dt * 7)));
    if (V.want < closest()) V.want = closest();
    if (V.lock && V.lock.v === null ? apart(V.c, sky.worlds.sky[V.lock.at].v) > V.fov * 1.2 + 0.3 : V.lock && apart(V.c, V.lock.v) > V.fov + V.lock.fov) {
      lockTo(null);
      sky.ir = false;
      panel.help();
    }
  }
  return { aimAt, aimKeep, lockTo, goTo, pointAt, aim, runOn, closest, runningOn, fly, steer, level };
}
