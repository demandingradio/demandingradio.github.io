// Carriage: the settings in the pause menu (press Esc): how fast the mouse turns your head; how loud people's
// voices are (voices.js), and the film's music (score.js); full screen (its button is
// full-screen.js's). Kept in the browser.
const SAVE = 'carriage_settings', $ = (id) => document.getElementById(id);
export const settings = { mouse: 1, voices: 1, music: 1, full: false };
export const keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(settings)); } catch (e) { /* full, or private */ } };
try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.mouse >= 0.1 && s.mouse <= 3) settings.mouse = s.mouse; if (s && s.voices >= 0 && s.voices <= 1.5) settings.voices = s.voices; if (s && s.music >= 0 && s.music <= 1.5) settings.music = s.music; if (s) settings.full = s.full === true; } catch (e) { /* none kept */ }

// resume: go back to the game (a click anywhere on the menu but the settings)
export function pauseMenu(resume, louder, musicLouder) {
  const slider = $('mouse'), show = () => { slider.value = settings.mouse; $('mouseNow').textContent = Math.round(settings.mouse * 100) + '%'; };
  slider.addEventListener('input', () => { settings.mouse = +slider.value; show(); keep(); });
  $('mouseReset').addEventListener('click', () => { settings.mouse = 1; show(); keep(); });
  const talk = $('voices'), showTalk = () => { talk.value = settings.voices; $('voicesNow').textContent = settings.voices ? Math.round(settings.voices * 100) + '%' : 'off'; };
  talk.addEventListener('input', () => { settings.voices = +talk.value; showTalk(); keep(); louder(settings.voices); }); showTalk();
  const tune = $('music'), showTune = () => { tune.value = settings.music; $('musicNow').textContent = settings.music ? Math.round(settings.music * 100) + '%' : 'off'; };
  tune.addEventListener('input', () => { settings.music = +tune.value; showTune(); keep(); musicLouder(settings.music); }); showTune();
  // (a drag that starts on the slider and ends off it is a click on the menu too: go by where the button went down)
  let onSettings = false;
  $('paused').addEventListener('pointerdown', (e) => { onSettings = !!e.target.closest('.settings'); });
  $('paused').addEventListener('click', (e) => { if (!onSettings && !e.target.closest('.settings')) { slider.blur(); talk.blur(); tune.blur(); resume(); } });
  show();
}
