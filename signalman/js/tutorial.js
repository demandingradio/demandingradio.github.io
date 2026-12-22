// The first morning: Albert Ince, relief signalman, stands at your shoulder for the first train,
// watches you do the second, and leaves you the last two.

import { CA, TES, TOS, ceq, GEO, SECTION } from './sim/data.js';

const ALBERT = 'Albert Ince';

export function makeTutorial(w) {
  const E = w.nb.west, S = w.nb.east;
  const entry = (i) => w.entries[i];
  let exp = null, ord = null;
  const steps = [
    { say: 'Morning. I\u2019m Albert, the relief signalman. I\u2019ll show you the job this morning. It all comes down to one rule, so let\u2019s start there.', next: true },
    { say: 'This map is the line. You\u2019re Harrow Moor, in the middle, with a box either side: Ellerby to the west and Saltram to the east. The stretch of line between two boxes is called a section.', target: 'diagram', next: true },
    { say: 'The rule: only one train in a section at a time. So a train may only go into a section when the box at the far end has said yes. The map colours each section: green CLEAR means a train may come in, red TRAIN ON LINE means one is in it.', target: 'diagram', next: true },
    { say: 'You ask and answer by bell. Tap the brass button and the other box hears it ring. Each pattern of taps means something, and whatever is said appears above the instrument in plain words. The dials show each section\u2019s state: one dial is yours to turn, the other is your neighbour\u2019s.', target: 'instruments', next: true },
    { say: 'The levers work your signals, the coloured dots on the map. Pull a lever and its signal comes off, which tells a driver he may go. I\u2019ll tell you which ones, and when.', target: 'levers', next: true },
    {
      enter() { exp = w.spawn(entry(0)); exp.held = true; E.q = E.q.filter((t) => t !== exp); E.startOffer(exp); },
      say: 'Ellerby is ringing you. One ring means \u201cAre you there?\u201d Answer with one tap on Ellerby\u2019s brass button, or press Q.',
      target: 'tap:west', done: () => E.offer && E.offer.stage !== 'ca',
    },
    { say: 'Four rings: \u201cIs the line clear for an express?\u201d The section between you and Ellerby is empty, so the answer is yes. You say yes by tapping it back: four quick taps, then stop.', target: 'tap:west', done: () => E.offer && E.offer.stage === 'accepted', wrong: 'west' },
    { say: 'Now set your dial for Ellerby to CLEAR: click CLEAR under the dial marked YOU TURN THIS. Watch the map: that section turns green, and Ellerby may send the train.', target: 'handle:west:LC', done: () => w.handles.down === 'LC' },
    { say: 'The express will go on past you into Saltram\u2019s section, so Saltram must say yes too. Ask him now. First one tap on Saltram\u2019s button, or press P: \u201cAre you there?\u201d', target: 'tap:east', done: () => S.inb.stage === 'ca' && !S.ringing && !S.queue.length },
    { say: 'He\u2019s answered. Now ask him: four quick taps, \u201cIs the line clear for an express?\u201d', target: 'tap:east', done: () => S.handle === 'LC', wrong: 'east' },
    { say: 'Saltram said yes: his section is green on the map. Now clear your signals so the driver can run through. Try lever 1 first.', target: 'lever:1', done: () => w._locked1 || w.frame.get(1).rev },
    { say: 'Locked! Lever 1 is a warning signal. It tells the driver the next signals are clear, so it may only come off after them. The frame won\u2019t let you get it wrong. Pull 3, then 2, then 1.', target: 'lever:3', done: () => w.frame.get(1).rev },
    {
      enter() { exp.held = false; exp.spawnT = w.t; },
      say: 'The way is set. Now we wait for the train. The buttons at the top right speed time up; any bell slows it back down.',
      target: 'speeds', done: () => E.awaiting(TES),
    },
    { say: 'Ellerby rings 2: \u201cThe train is on its way to you.\u201d Tap 2 back, then set your Ellerby dial to ON LINE. The map turns red: there\u2019s a train in that section now.', target: 'tap:west', done: () => !E.awaiting(TES) && w.handles.down === 'TOL' },
    { say: 'Watch the window. It comes from the left, on the near line. You can see it on the map too.', target: 'window', done: () => w.row(exp).passed != null },
    { say: 'It has passed you and gone on into Saltram\u2019s section. Tell him: tap 2, \u201cIt\u2019s on its way to you.\u201d', target: 'tap:east', done: () => w.row(exp).tesOut != null },
    { say: 'Now watch the window for the red tail lamp on the last coach. It proves the whole train went by, and no coaches came loose and were left behind in the section.', target: 'window', done: () => exp.tail > GEO.hm.start + 5 },
    { say: 'There\u2019s the tail lamp. Put your signals back to danger behind it: levers 1, 2, 3, in that order.', target: 'lever:1', done: () => !w.frame.get(1).rev && !w.frame.get(2).rev && !w.frame.get(3).rev && !w.frame.get(3).moving },
    { say: 'Tell Ellerby his section is empty again: 2-1, which is two quick taps, a pause, then one. Then set your Ellerby dial back to BLOCKED.', target: 'tap:west', done: () => !E.offer && w.handles.down === 'LB', wrong: 'west' },
    { say: 'When the express has left Saltram\u2019s section, he\u2019ll ring 2-1. Tap 2-1 back to say you heard. Speed time up if you like.', target: 'tap:east', done: () => w.row(exp).tosIn != null && !S.awaiting(TOS) },
    {
      enter() {
        ord = w.spawn(entry(1));
        S.q = S.q.filter((t) => t !== ord);
        S.patient = false;
        S.startOffer(ord);
        w.tutorialHints = true;
      },
      say: 'That\u2019s a whole train worked. Now one the other way: Saltram is offering you a stopping train on the far line. Same steps, mirrored. If you get stuck, the slate at the bottom left says what comes next.',
      target: 'slate', done: () => ord.gone && !E.awaiting(TOS) && !E.offer && w.row(ord).tosIn != null,
    },
    {
      enter() {
        for (const i of [2, 3]) { const e = entry(i); e.manual = false; e.spawnT = w.t + (i === 2 ? 5 : 120); }
        E.auto = S.auto = true; E.patient = S.patient = false;
        w.tutorialFree = true;
      },
      say: 'Well done. I\u2019ll sit by the stove for the last two. Remember the one rule: one train in a section. And never ring 2-1 until you\u2019ve seen the tail lamp.',
      target: null, done: () => w.done.length >= 4 && !E.awaits.length && !S.awaits.length && !E.offer && !S.offer,
    },
  ];
  return { who: ALBERT, steps, i: 0, entered: -1, wrongCount: 0 };
}

// called every frame; returns the step being shown
export function tutorialTick(T, w) {
  const st = T.steps[T.i];
  if (!st) return null;
  if (T.entered !== T.i) { T.entered = T.i; T.stepAt = w.t; if (st.enter) st.enter(); }
  if (!st.next && st.done && st.done()) {
    T.i++;
    T.note = null;
    if (T.i >= T.steps.length) { w.over = { reason: 'end', t: w.t }; return null; }
  }
  return T.steps[T.i];
}
export function tutorialNext(T) {
  const st = T.steps[T.i];
  if (st && st.next) { T.i++; T.note = null; }
}
// a wrong code during a step that wants a particular one
export function tutorialHeard(T, w, side, code, res) {
  const st = T.steps[T.i];
  if (!st || !st.wrong || st.wrong !== side) return;
  if (res === 'irregular' || res === 'ignored') {
    T.note = 'Not quite: that came out as ' + code.join('-') + '. Tap at an even pace, pause between groups, then stop and wait a moment.';
  }
}
