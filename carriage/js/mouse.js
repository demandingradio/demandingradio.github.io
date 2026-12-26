// Carriage: the mouse, before anyone uses it. The browser holds the real pointer still by putting it back in the middle of the
// window now and then, and is thought to report that as a swipe once in a while, which would throw your view to one side (the
// likely cause, not a proved one: see README.md in the mouse-jumps dev folder). So:
//   hold(canvas)   takes the mouse, asking for its raw movement (which doesn't go by the pointer at all), if the browser can
//   steady(e)      how far the mouse really moved: { movementX, movementY }, with a lone impossible leap taken out
export const how = { raw: true, filter: true };

export function hold(canvas) {
  const plain = () => { const p = canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); };
  try {
    if (!how.raw) return plain();
    const p = canvas.requestPointerLock({ unadjustedMovement: true });
    if (p && p.catch) p.catch((err) => { if (err && err.name === 'NotSupportedError') plain(); });      // (any other refusal: you'd just pressed Esc)
  } catch (e) { /* not allowed here */ }
}

// A leap is a move of over LEAP dots, at more than TIMES the speed you were going. A quick flick of the wrist starts like that too,
// so it isn't thrown away at once: your view goes on as it was, and the next move decides. If that carries on the same way, it was
// you, and all of it counts (a sixtieth of a second late); if it doesn't, it never happened. After a GAP (the picture stopped, or you
// did) a big move is only everything you did meanwhile, so it's believed.
const LEAP = 150, TIMES = 3, ON = 0.25, GAP = 40;
export function makeSteady() {
  let vx = 0, vy = 0, last = -1e9, held = null;
  return function steady(e) {
    const x = e.movementX, y = e.movementY, dt = Math.min(500, Math.max(4, e.timeStamp - last)); last = e.timeStamp;
    let ox = x, oy = y, was = 0;
    if (held) {
      const h = held, hv = Math.hypot(h.x, h.y) / h.dt; held = null;
      if (dt < 100 && x * h.x + y * h.y > 0 && Math.hypot(x, y) / dt >= ON * hv) { ox += h.x - h.ox; oy += h.y - h.oy; was = 1; } else was = -1;
    }
    const far = Math.hypot(x, y);
    if (!was && dt < GAP && far > LEAP && far / dt > TIMES * Math.hypot(vx, vy)) {
      ox = vx * dt; oy = vy * dt; held = { x, y, ox, oy, dt };
      return { movementX: ox, movementY: oy, buttons: e.buttons, leap: 'held' };
    }
    vx = x / dt; vy = y / dt;
    return { movementX: ox, movementY: oy, buttons: e.buttons, leap: was > 0 ? 'real' : was < 0 ? 'false' : '' };
  };
}
const watch = makeSteady();
export const steady = (e) => (how.filter ? watch(e) : e);
