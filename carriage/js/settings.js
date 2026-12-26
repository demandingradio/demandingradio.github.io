// Carriage: the settings in the pause menu (press Esc): how fast the mouse turns your head; full screen (its button is
// full-screen.js's). Kept in the browser.
const SAVE = 'carriage_settings', $ = (id) => document.getElementById(id);
export const settings = { mouse: 1, full: false };
export const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(settings)); } catch (e) { /* full, or private */ } };
try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.mouse >= 0.1 && s.mouse <= 3) settings.mouse = s.mouse; if (s) settings.full = s.full === true; } catch (e) { /* none kept */ }

// resume: go back to the game (a click anywhere on the menu but the settings)
export function pauseMenu(resume) {
  const slider = $('mouse'), show = () => { slider.value = settings.mouse; $('mouseNow').textContent = Math.round(settings.mouse * 100) + '%'; };
  slider.addEventListener('input', () => { settings.mouse = +slider.value; show(); keep(); });
  $('mouseReset').addEventListener('click', () => { settings.mouse = 1; show(); keep(); });
  // (a drag that starts on the slider and ends off it is a click on the menu too: go by where the button went down)
  let onSettings = false;
  $('paused').addEventListener('pointerdown', (e) => { onSettings = !!e.target.closest('.settings'); });
  $('paused').addEventListener('click', (e) => { if (!onSettings && !e.target.closest('.settings')) { slider.blur(); resume(); } });
  show();
}
