// Carriage: how long the journey is. On some day, at an hour nobody chooses, the train crashes (crash.js). It's seven days unless you've told the old
// computer otherwise (its disk 'endgame'). Kept in localStorage 'carriage_end' (don't rename it): { days: what it's set to, day: the day of the journey
// it falls on, at: how many hours into that day }. A day begins at four in the morning, as June's does.
const SAVE = 'carriage_end', DAYS = 7, SETTLE = 150;             // SETTLE: seconds after you come aboard before it can happen
export function makeJourney({ day, hour, clear, crash }) {
  let kept = null, up = 0; try { kept = JSON.parse(localStorage.getItem(SAVE)); } catch (e) { /* a new journey */ }
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch (e) { /* no room to keep it */ } }, into = () => (hour() + 20) % 24;
  // so many days from now: 0 is today, and then it's some time in what's left of it
  function set(n) { n = Math.max(0, Math.min(9999, Math.round(n))); const from = n ? 0.5 : Math.min(23, into() + 0.35); kept = { days: n, day: day() + n, at: from + Math.random() * (23.5 - from) }; save(); }
  return {
    set, get days() { return kept ? kept.day - day() : null; }, get chosen() { return kept ? kept.days : DAYS; }, get kept() { return kept; },
    update(dt) {
      if (!day()) return; if (!kept || !(kept.day > 0)) set(DAYS); up += dt; const d = day(); if (d < kept.day || d === kept.day && into() < kept.at) return;
      // (it's due; or it was, while you were away)
      if (up < SETTLE || !clear()) return; this.over(); crash();
    },
    // once it's happened, the next journey is as long as this one was set to be
    over() { const n = kept ? kept.days : DAYS; set(Math.max(1, n)); },
  };
}
