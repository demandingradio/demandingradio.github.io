// Carriage: how long anybody will talk before they've something else to do. So many questions at each stop in their day, a few more the closer
// you are, and then they wind it up in their own words; come back at the same stop and there's a little more. And so many in a day altogether,
// with some of it kept for the evening: past that you still get their hello, wherever they are, and then "later" or "tomorrow". A step of their
// story is never held back, nor what you answer in the middle of one. june-talk.js and cast-talk.js each make one; what's said is their lines of
// the kinds 'wind' (for now) and 'done' (for today).
const SITTING = (close) => 5 + Math.round(close / 25), A_LITTLE_MORE = 2, A_DAY = (close) => 14 + Math.round(close / 12);
const LED_ON = 2;                              // how far past enough a thing they've just raised themselves can carry you
const EVENING = 17, BY_THEN = 0.65;            // how much of the day's talk can be had before the evening

// mem(): what's kept of them (this keeps mem().talked, [day, questions]); day(), hour(): now; more: how many more a day than most (June: you're married)
export function makePatience({ mem, day, hour, more = 0 }) {
  let at = null, n = 0, before = 0, wound = false, greeted = false;     // this stop, questions here, questions here before you came up this time
  const today = () => { const m = mem(), d = day(); if (!m.talked || m.talked[0] !== d) m.talked = [d, 0]; return m.talked; };
  const all = () => A_DAY(mem().close) + more, sofar = () => (hour() >= 5 && hour() < EVENING ? Math.round(all() * BY_THEN) : all());
  const room = () => Math.min((wound ? before + A_LITTLE_MORE : SITTING(mem().close)) - n, sofar() - today()[1]);
  return {
    // you've come up to them; stop: which row of their day it is
    begin(stop) { const k = stop + ' ' + day(); if (k !== at) { at = k; n = 0; wound = greeted = false; } before = n; },
    asked() { n++; today()[1]++; },
    get spent() { return today()[1] >= sofar(); },                      // nothing more just now
    get done() { return today()[1] >= all(); },                         // nor today
    hello() { const first = !greeted; greeted = true; return first; },  // have they said hello at this stop?
    // time to wind up? led: they've just raised something themselves, and you may ask about it
    enough: (led) => room() <= (led ? -LED_ON : 0),
    get only() { return room() <= 0; },                                 // (past enough: only what they raised)
    wind() { wound = true; },
  };
}
