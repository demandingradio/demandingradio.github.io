// One app at a time, filling the screen. Hold still for two seconds, or pull the tab at the side, and it becomes a card: swipe through the others, tap one to play it.
import { APPS } from './apps.js';
import { brake } from './brake.js';
const HOLD = 2000, WARN = 450, STILL = 12, SMALL = 0.7, GAP = 60; // ms before it lets go, ms before the ring shows, how far a still finger may wander, how small a card is, the room between two
const $ = q => document.querySelector(q), feed = $('#feed'), glass = $('#glass'), tab = $('#tab'), ring = $('#ring'), tip = $('#tip'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const n = APPS.length, mod = k => ((k % n) + n) % n, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), keep = { get: k => { try { return localStorage.getItem('swipe.' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('swipe.' + k, v); } catch { /* private window */ } } };
const HOME = new Set(['/', '/index.html', '/dir/', '/dir/index.html']);

const cards = APPS.map((app, i) => {
  const el = document.createElement('section'); el.className = 'card' + (i % 2 ? ' blue' : ''); el.setAttribute('aria-label', app.name);
  el.innerHTML = '<div class="glow"></div><div class="page"><img alt="" decoding="async"><div class="bar"></div></div><h2></h2>'; el.querySelector('img').src = `shots/${app.id}.jpg`; el.querySelector('h2').textContent = app.name; feed.append(el);
  return { app, i, el, page: el.querySelector('.page'), frame: null, doc: null, brake: null, live: false };
});

// ---- where everything is: pos is the card in the middle (it can go on past the last one, round and round), z is 0 when playing and 1 when they are cards
const begin = Math.max(0, APPS.findIndex(a => a.id === (location.hash.slice(1) || keep.get('last'))));
let H = 0, pos = begin, goal = begin, vPos = 0, z = 0, zGoal = 0, vZ = 0, playing = true, last = begin, before = begin, running = 0, then = 0;
const here = () => cards[mod(Math.round(goal))], step = () => H * SMALL + GAP;
function place() {
  const s = lerp(1, SMALL, z), gap = lerp(24, GAP, z), lit = clamp((z - 0.35) / 0.5, 0, 1), one = H * s + gap;
  for (const c of cards) {
    let off = c.i - pos; off -= Math.round(off / n) * n; const y = off * one, seen = Math.abs(y) < H * (1 + s) / 2 + 40;
    // an app that is open keeps its place even out of sight, as one that isn't laid out would think the screen had no size
    c.el.style.visibility = seen || c.frame ? 'visible' : 'hidden'; if (!seen && !c.frame) continue;
    c.el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    c.el.style.setProperty('--round', (Math.min(1, z * 6) * 22).toFixed(1) + 'px'); c.el.style.setProperty('--lit', (lit * (1 - 0.6 * Math.min(1, Math.abs(off)))).toFixed(3));
  }
}
const spring = (x, v, to, dt) => { const k = 190, d = 27; for (let left = dt; left > 0; left -= 0.004) { const h = Math.min(0.004, left); v += (-(x - to) * k - v * d) * h; x += v * h; } return [x, v]; };
function tick(now) {
  const dt = Math.min(0.05, (now - then) / 1000 || 0.016); then = now;
  if (press) waiting(performance.now());
  if (calm.matches) { z = zGoal; if (!drag) pos = goal; } else { [z, vZ] = spring(z, vZ, zGoal, dt); if (!drag) [pos, vPos] = spring(pos, vPos, goal, dt); }
  const done = Math.abs(z - zGoal) < 0.0008 && Math.abs(vZ) < 0.01 && !drag && Math.abs(pos - goal) < 0.0008 && Math.abs(vPos) < 0.01;
  if (done) { z = zGoal; pos = goal; vZ = vPos = 0; }
  place(); running = done && !press ? 0 : requestAnimationFrame(tick);
}
const wake = () => { if (!running) { then = performance.now(); running = requestAnimationFrame(tick); } };
function measure() { H = feed.clientHeight; tab.style.setProperty('--half', feed.clientWidth / 2 + 'px'); place(); }
addEventListener('resize', measure);

// ---- the apps
function open(c) {
  if (c.frame) return; const f = c.frame = document.createElement('iframe'); f.title = c.app.name; f.allow = 'fullscreen; autoplay; clipboard-write; web-share; screen-wake-lock'; f.src = `../${c.app.id}/`;
  c.doc = null; c.live = false; f.addEventListener('load', () => { if (c.frame !== f) return; hook(c); show(c); });
  const look = setInterval(() => { if (c.frame !== f || c.live) clearInterval(look); else if (hook(c)) { clearInterval(look); setTimeout(() => { if (c.frame === f) show(c); }, 2500); } }, 60); // a slow picture or map shouldn't keep the rest from being used
  c.page.prepend(f); c.el.classList.add('opening'); place();
}
function show(c) { if (c.live) return; c.live = true; c.el.classList.remove('opening'); c.el.classList.add('live'); rest(c); }
/** One that isn't being played gets a moment to draw itself, and is then stopped. */
function rest(c) { clearTimeout(c.rest); if (playing && c === here()) return; c.rest = setTimeout(() => { if (!(playing && c === here())) c.brake?.stop(); }, 1400); }
function close(c) {
  if (!c.frame) return; clearTimeout(c.rest); try { c.brake?.stop(); c.frame.contentWindow.dispatchEvent(new Event('beforeunload')); } catch { /* it has gone somewhere else */ }
  c.frame.remove(); c.frame = c.doc = c.brake = null; c.live = false; c.el.classList.remove('live', 'opening');
}
let soon = 0;
/** Which are open: the one in the middle, the one played before it (so going back finds it as it was), and, once you have settled in, the next one. */
function tidy() {
  clearTimeout(soon); const c = here(); const stay = new Set([c, cards[last]]); for (const o of cards) o.el.inert = o !== c;
  if (playing) { open(c); stay.add(cards[before]).add(cards[mod(c.i + 1)]); soon = setTimeout(() => open(cards[mod(c.i + 1)]), 2600); } else soon = setTimeout(() => open(here()), 380);
  for (const o of cards) if (!stay.has(o)) close(o);
}
/** Gets inside an app once it has opened: to feel a finger held still, to stop it when it isn't being played, and to turn its way home into a way back to the cards. */
function hook(c) {
  let win, doc; try { win = c.frame.contentWindow; doc = win.document; if (!doc.body || doc.URL === 'about:blank' || doc.readyState === 'loading') return false; } catch { return false; }
  if (c.doc === doc) return true;
  if (HOME.has(win.location.pathname)) { close(c); if (c === here()) { browse(); } return true; }
  c.doc = doc; const css = doc.createElement('style');
  css.textContent = 'html{overscroll-behavior:none}@media (pointer:coarse){body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}a,img{-webkit-user-drag:none}}'; doc.head.append(css);
  c.brake = brake(win); feel(win, c); return true;
}

// ---- playing one, or looking through them
function browse() {
  if (!playing) return; playing = false; looked = true; letGo(); const c = here(); last = c.i; zGoal = 1; document.body.classList.add('browsing'); glass.hidden = false;
  try { c.doc?.activeElement?.blur?.(); if (c.doc?.fullscreenElement) c.doc.exitFullscreen(); if (document.fullscreenElement) document.exitFullscreen(); } catch { /* nothing to leave */ }
  glass.focus({ preventScroll: true }); c.brake?.stop(); clearTimeout(soon); say(); hint(keep.get('knows') ? '' : 'Swipe up or down, tap one to play'); wake();
}
function play(k = Math.round(goal)) {
  goal = k; playing = true; zGoal = 0; document.body.classList.remove('browsing'); glass.hidden = true; const c = here(); if (c.i !== last) before = last; last = c.i; clearTimeout(c.rest);
  if (looked) keep.set('knows', 1); hint(''); c.brake?.go(); keep.set('last', c.app.id); history.replaceState(null, '', '#' + c.app.id); document.title = c.app.name + ' - Monday Jeffrey'; tidy(); c.frame?.focus({ preventScroll: true }); wake();
}
const say = () => { $('#say').textContent = here().app.name; };
function goTo(k) { const was = goal; goal = k; if (goal !== was) { say(); tidy(); } wake(); }
let looked = false, hintT = 0; // looked: they have been through the cards, so need no more telling
function hint(words, ms = 0) { clearTimeout(hintT); tip.hidden = !words; tip.textContent = words; if (ms) hintT = setTimeout(() => hint(''), ms); }

// ---- a finger held still
let press = null, taken = null, drag = null, deaf = 0; // press: a finger down that may turn into a hold. taken: the hold came good, and that finger is ours until it lifts
function waiting(now) {
  const t = now - press.t; if (t < WARN) return; const q = clamp((t - WARN) / (HOLD - WARN), 0, 1);
  if (press.c.app.still) { if (t >= HOLD) { letGo(); if (!keep.get('tab')) look(); } return; }
  ring.classList.add('on'); ring.style.translate = `${press.x}px ${press.y}px`; ring.lastElementChild.style.strokeDashoffset = 1 - q; zGoal = 0.14 * q * q;
  if (t >= HOLD) take();
}
function letGo() { press = null; ring.classList.remove('on'); if (playing) { zGoal = 0; } wake(); }
const look = () => { tab.classList.remove('look'); void tab.offsetWidth; tab.classList.add('look'); };
function take() {
  const { id, win, target, x, y, kind } = press; taken = { id }; navigator.vibrate?.(14);
  try { // the app is told its finger has gone, so nothing in it is left half pressed
    target.dispatchEvent(new win.PointerEvent('pointercancel', { pointerId: id, pointerType: kind, isPrimary: true, bubbles: true }));
    if (kind === 'touch') target.dispatchEvent(new win.TouchEvent('touchcancel', { bubbles: true }));
  } catch { /* an old browser */ }
  browse(); grab(y);
}
/** Listens inside one app. Everything is heard first here, and passed on untouched unless a hold has come good. */
function feel(win, c) {
  const out = e => { const r = c.frame.getBoundingClientRect(), s = r.height / c.frame.clientHeight; return [r.left + e.clientX * s, r.top + e.clientY * s]; };
  const on = (names, f) => { for (const name of names) win.addEventListener(name, f, { capture: true, passive: false }); };
  on(['pointerdown'], e => {
    if (!e.isTrusted || !playing || c !== here()) return; if (!e.isPrimary || e.button) return letGo();
    if (e.target.closest?.('input:not([type=button], [type=submit], [type=checkbox], [type=radio]), textarea, [contenteditable]')) return; // a box to type in or a slider has a long press of its own
    const [x, y] = out(e); press = { id: e.pointerId, x, y, t: performance.now(), win, c, target: e.target, kind: e.pointerType }; wake();
  });
  on(['pointermove', 'pointerup', 'pointercancel'], e => {
    if (!e.isTrusted) return;
    if (press && e.pointerId === press.id) { const [x, y] = out(e); if (e.type !== 'pointermove' || Math.hypot(x - press.x, y - press.y) > STILL) letGo(); }
    if (taken && e.pointerId === taken.id) { if (e.type === 'pointermove') move(out(e)[1]); else { taken = null; deaf = performance.now() + 450; drop(); } }
  });
  on(['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'mousedown', 'mousemove', 'mouseup', 'click'], e => { if (e.isTrusted && (taken || performance.now() < deaf)) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); } });
  on(['contextmenu'], e => { if (press || taken || performance.now() < deaf) { e.preventDefault(); e.stopImmediatePropagation(); } });
  on(['scroll', 'wheel'], () => { if (press) letGo(); });
  on(['click'], e => {
    const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented) return; const u = new URL(a.href, win.location.href);
    if (u.origin === location.origin && HOME.has(u.pathname)) { e.preventDefault(); e.stopImmediatePropagation(); browse(); } else if (/^https?:$/.test(u.protocol) && u.origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; }
  });
}

// ---- swiping
function grab(y) { drag = { y, from: pos, base: Math.round(goal), path: [[performance.now(), y]], far: 0 }; vPos = 0; wake(); }
function move(y) { if (!drag) return; drag.far = Math.max(drag.far, Math.abs(y - drag.y)); drag.path.push([performance.now(), y]); if (drag.path.length > 12) drag.path.shift(); pos = drag.from - (y - drag.y) / step(); }
/** Let go of: it runs on in proportion to the flick, and always at least one card if it was meant. Says whether it moved at all. */
function drop() {
  if (!drag) return false; const d = drag; drag = null; if (d.far < 8) { wake(); return false; }
  const now = performance.now(), recent = d.path.filter(([t]) => now - t < 110), [t0, y0] = recent[0] ?? [now, 0], [t1, y1] = recent.at(-1) ?? [now, 0], v = t1 > t0 ? -(y1 - y0) / step() / ((t1 - t0) / 1000) : 0;
  let k = Math.round(pos + v * 0.16); const gone = pos - d.base; if (k === d.base && Math.abs(v) > 0.45) k += Math.sign(v); else if (k === d.base && Math.abs(gone) > 0.13) k += Math.sign(gone); vPos = clamp(v, -9, 9); goTo(clamp(k, d.base - 4, d.base + 4)); return true;
}
let finger = null;
glass.addEventListener('pointerdown', e => { if (finger !== null || e.button) return; finger = e.pointerId; glass.setPointerCapture(e.pointerId); grab(e.clientY); });
glass.addEventListener('pointermove', e => { if (e.pointerId === finger) move(e.clientY); });
glass.addEventListener('pointerup', e => {
  if (e.pointerId !== finger) return; finger = null; if (drop() || playing) return;
  const r = feed.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right) return; // beside the cards, on a big screen
  const off = Math.round((e.clientY - H / 2) / step()); if (off) goTo(Math.round(goal) + off); else { deaf = performance.now() + 350; play(); }
});
glass.addEventListener('touchend', e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // or the tap that opens a card would go through it and press something in the app
glass.addEventListener('pointercancel', e => { if (e.pointerId === finger) { finger = null; drop(); } });
let rolled = 0, rollT = 0;
glass.addEventListener('wheel', e => { e.preventDefault(); clearTimeout(rollT); rollT = setTimeout(() => { rolled = 0; }, 160); rolled += e.deltaY; if (Math.abs(rolled) > 60) { goTo(Math.round(goal) + Math.sign(rolled)); rolled = -Math.sign(rolled) * 60; } }, { passive: false });
// the tab: press it, or pull it straight up or down
let pull = null;
tab.addEventListener('pointerdown', e => { if (e.button || !playing) return; pull = e.pointerId; tab.setPointerCapture(e.pointerId); keep.set('tab', 1); browse(); grab(e.clientY); });
tab.addEventListener('pointermove', e => { if (e.pointerId === pull) move(e.clientY); });
for (const name of ['pointerup', 'pointercancel']) tab.addEventListener(name, e => { if (e.pointerId === pull) { pull = null; drop(); } });
tab.addEventListener('click', () => browse()); // from the keyboard
addEventListener('keydown', e => {
  if (playing) return; const by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (by) { e.preventDefault(); goTo(Math.round(goal) + by); } else if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); play(e.key === 'Escape' ? near(last) : undefined); }
});
/** The nearest place on the endless strip where app i stands. */
const near = i => { const k = Math.round(goal), off = i - mod(k); return k + off - Math.round(off / n) * n; };
addEventListener('hashchange', () => { const i = APPS.findIndex(a => a.id === location.hash.slice(1)); if (i >= 0 && !(playing && i === here().i)) play(near(i)); });
addEventListener('contextmenu', e => { if (matchMedia('(pointer: coarse)').matches) e.preventDefault(); });
addEventListener('pagehide', () => { for (const c of cards) if (c.frame && !c.brake?.off) try { c.frame.contentWindow.dispatchEvent(new Event('beforeunload')); } catch { /* gone */ } });

measure(); play(begin); z = 0; pos = begin;
if (!keep.get('knows')) setTimeout(() => { if (playing) hint(here().app.still ? 'Pull the tab at the side for more' : 'Hold still for two seconds for more', 7000); }, 1600);
