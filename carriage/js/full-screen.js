// Carriage: full screen, from the pause menu (press Esc). Kept in the browser, so the next visit goes back to it when you Begin.
// Esc would drop you out of it each time you paused, so where the browser allows (Chrome and Edge) it's held on to: a tap brings up
// the pause menu, still full screen, and holding it down leaves. Elsewhere Esc does both, and coming back to the game puts it back.
//   go()          to full screen, if that's what's set; call it from a click, after taking the mouse
//   paused(e)     true if this key was Esc and has let go of the mouse (which is what brings up the menu)
import { settings, keep } from './settings.js';
import { hold } from './mouse.js';

export function makeFullScreen(button, canvas) {
  const page = document.documentElement, on = () => !!document.fullscreenElement; let ours = false;      // ours: Esc comes to us
  const label = () => { button.textContent = on() ? 'leave full screen' : 'full screen'; };
  async function go() {
    if (!settings.full || on() || !page.requestFullscreen) return;
    const playing = !!document.pointerLockElement || !button.closest('#paused:not(.hidden)');
    try { await page.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { return; }                 // (not allowed just now: carry on in the window)
    try { await navigator.keyboard.lock(['Escape']); ours = on(); } catch (e) { ours = false; }
    if (playing && !document.pointerLockElement) hold(canvas);
  }
  document.addEventListener('fullscreenchange', () => {
    label(); if (on()) return;
    // you held Esc down: you meant it. (a moment's wait, so that closing the page doesn't count)
    if (ours) setTimeout(() => { if (!on() && !document.hidden) { settings.full = false; keep(); } }, 300); ours = false;
  });
  button.addEventListener('click', () => {
    settings.full = !on(); keep(); button.blur();
    if (settings.full) go(); else { ours = false; document.exitFullscreen().catch(() => {}); }
  });
  if (!page.requestFullscreen) button.parentElement.classList.add('hidden');
  label();
  return { go, paused(e) { if (e.code !== 'Escape' || !ours || !document.pointerLockElement) return false; e.preventDefault(); document.exitPointerLock(); return true; } };
}
