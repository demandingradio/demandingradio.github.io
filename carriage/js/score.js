// Carriage: the music for the film before the game (../sounds/opening-music.m4a) and for the end of the crash (ending-music.m4a).
// Each was written to its picture's own seconds, so it keeps to the picture: if the picture falls behind (a stall, another tab), it goes back to where the picture is.
//   fetchScore(name)      fetches it and makes it ready while the game loads. Gives back null if it didn't come: the film plays without
//   playScore(snd, buf, to)   snd: the game's sound (audio.js). to: where it goes, if not through the game's own volume (which the crash shuts)
//     follow(t)           each picture: t = how far into the film it is
//     letRing()           the film's over: let the last notes die away by themselves
//     fade(s)             you skipped the film, or began
//     loud(v)             the pause card's slider
import { settings } from './settings.js';

const LOUD = 1.15;
// (and any other recording that's to be played straight through: the crash's)
export async function fetchScore(name = 'opening-music') {
  try {
    const r = await fetch(new URL('../sounds/' + name + '.m4a', import.meta.url)); if (!r.ok) throw new Error(r.status);
    return await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await r.arrayBuffer());
  } catch (e) { console.warn('no music (' + name + '):', e.message || e); return null; }
}
export function playScore(snd, buf, to = snd.master) {
  const a = snd.a, out = a.createGain(); out.gain.value = LOUD * settings.music; out.connect(to);
  let now = null, ringing = false, over = false, moved = -9;
  const stop = (n, s) => { const t = a.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + s); n.src.stop(t + s + 0.05); };
  const start = (at, s) => { const src = a.createBufferSource(), g = a.createGain(), t = a.currentTime; src.buffer = buf; g.gain.setValueAtTime(s ? 0 : 1, t); if (s) g.gain.linearRampToValueAtTime(1, t + s); src.connect(g).connect(out); src.start(t, at);
    const n = now = { src, g, from: t - at }; src.onended = () => { src.disconnect(); g.disconnect(); if (now === n) { now = null; if (ringing) finish(); } }; };
  const finish = () => { if (over) return; over = true; document.removeEventListener('visibilitychange', hidden); out.disconnect(); };
  // (nothing's drawn while the page is hidden, so the film waits, and so does this)
  const hidden = () => { if (document.hidden && now && !ringing) { stop(now, 0.3); now = null; } }; document.addEventListener('visibilitychange', hidden);
  return {
    get at() { return now ? a.currentTime - now.from : -1; },
    follow(t) {
      if (over || ringing || a.state !== 'running' || t >= buf.duration) return;
      if (!now) start(t, t < 0.5 ? 0 : 0.4); else if (Math.abs(this.at - t) > 0.12 && a.currentTime - moved > 1) { moved = a.currentTime; stop(now, 0.25); start(t, 0.25); }
    },
    letRing() { ringing = true; if (!now) finish(); },
    fade(s) { ringing = true; if (now) stop(now, s); else finish(); },
    loud(v) { out.gain.setTargetAtTime(LOUD * v, a.currentTime, 0.05); },
  };
}
