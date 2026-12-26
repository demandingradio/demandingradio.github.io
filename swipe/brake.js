// Stops an app that isn't the one being played, and starts it again where it was: its drawing, its timers and its sound. Put on after the page has opened, so the app needs to know nothing about it.
export function brake(win) {
  const doc = win.document, raf = win.requestAnimationFrame.bind(win), caf = win.cancelAnimationFrame.bind(win), after = win.setTimeout.bind(win), drop = win.clearTimeout.bind(win), every = win.setInterval.bind(win);
  let off = false, id = 1e9; const frames = new Map(), held = new Set(), due = new Map(), sounds = new Set(), hushed = new Set();
  const draw = k => t => { const f = frames.get(k); if (!f) return; if (off) { held.add(k); return; } frames.delete(k); f(t); };
  win.requestAnimationFrame = f => { const k = ++id; frames.set(k, f); raf(draw(k)); return k; };
  win.cancelAnimationFrame = k => { held.delete(k); if (!frames.delete(k)) caf(k); };
  win.setTimeout = (f, ms, ...a) => { if (typeof f !== 'function') return after(f, ms, ...a); const k = after(() => { if (off) due.set(k, () => f(...a)); else f(...a); }, ms); return k; };
  win.clearTimeout = k => { due.delete(k); drop(k); };
  win.setInterval = (f, ms, ...a) => (typeof f === 'function' ? every(() => { if (!off) f(...a); }, ms) : every(f, ms, ...a));
  for (const name of ['AudioContext', 'webkitAudioContext']) if (win[name]) { const Real = win[name]; win[name] = class extends Real { constructor(...a) { super(...a); sounds.add(this); if (off) { hushed.add(this); this.suspend(); } } }; }
  const media = win.HTMLMediaElement.prototype, play = media.play; media.play = function () { sounds.add(this); return play.call(this); };
  const tell = hidden => { // the app is told what it would be told if you had changed to another tab, so the ones that save or pause then do
    if (hidden) { Object.defineProperty(doc, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(doc, 'visibilityState', { configurable: true, get: () => 'hidden' }); } else { delete doc.hidden; delete doc.visibilityState; }
    doc.dispatchEvent(new win.Event('visibilitychange', { bubbles: true }));
  };
  return {
    get off() { return off; },
    stop() {
      if (off) return; tell(true); off = true;
      for (const s of sounds) if (s.suspend ? s.state === 'running' : !s.paused) { hushed.add(s); s.suspend ? s.suspend() : s.pause(); }
    },
    go() {
      if (!off) return; off = false;
      for (const s of hushed) s.resume ? s.resume() : s.play().catch(() => {}); hushed.clear();
      for (const k of held) raf(draw(k)); held.clear(); const now = [...due.values()]; due.clear(); for (const f of now) after(f, 0);
      tell(false);
    },
  };
}
