// The first morning: Albert Ince, relief signalman, stands at your shoulder for the first train,
// watches you do the second, and leaves you the last two.

import { CA, TES, TOS, ceq, GEO, SECTION } from './sim/data.js';

const ALBERT = 'Albert Ince';

export function makeTutorial(w) {
  const E = w.nb.west, S = w.nb.east;
  const entry = (i) => w.entries[i];
  let exp = null, ord = null;
  const steps = [
    { say: 'Morning. Albert Ince, relief signalman. You have Harrow Moor on your own from tomorrow, so today I\u2019ll stand at your shoulder. Nothing to fear: the box looks after you, if you let it.', next: true },
    { say: 'Out of the window is the line. The near track is the Down line: trains run left to right, from Ellerby to Saltram. The far track is the Up line, right to left. Two signals of yours are in sight on each line: the home, and further on, the starting signal.', target: 'window', next: true },
    { say: 'These are your levers. Each one pulls a wire to a signal. Red levers work stop signals. Yellow ones work the distants: warning signals, out of sight round the curve, that tell a driver what the next ones show. Pull a lever and its signal comes off. Push it back and the signal goes to danger.', target: 'levers', next: true },
    { say: 'The diagram has every signal and its lever number. The little arms copy the real ones out there, which is handy for the distants. You can\u2019t see those from here.', target: 'diagram', next: true },
    { say: 'And these two talk to the boxes either side. Ellerby is to the west, Saltram to the east. Each has a bell, a tapper and two dials. The outer dial is yours: you turn it for trains coming to you. The inner one is his, for trains you send him. Codes are on the card, bottom left.', target: 'instruments', next: true },
    {
      enter() { exp = w.spawn(entry(0)); exp.held = true; E.q = E.q.filter((t) => t !== exp); E.startOffer(exp); },
      say: 'There: one beat on Ellerby\u2019s bell. That\u2019s "call attention". Answer him the same way: one tap on Ellerby\u2019s tapper. Click the brass button, or press Q.',
      target: 'tap:west', done: () => E.offer && E.offer.stage !== 'ca',
    },
    { say: 'Four beats: "Is line clear for an express passenger train?" Your section from Ellerby is empty, so say yes by repeating it. Four quick taps, then wait. The slate by the instrument shows what you\u2019ve tapped.', target: 'tap:west', done: () => E.offer && E.offer.stage === 'accepted', wrong: 'west' },
    { say: 'Now turn your handle for Ellerby to LINE CLEAR: click CLEAR under the outer dial. That unlocks Ellerby\u2019s starting signal, so he can send it.', target: 'handle:west:LC', done: () => w.handles.down === 'LC' },
    { say: 'Next, ask Saltram to take it from you. Call attention first: one tap on Saltram\u2019s tapper, or press P.', target: 'tap:east', done: () => S.inb.stage === 'ca' && !S.ringing && !S.queue.length },
    { say: 'Saltram has answered. Now ask him "Is line clear?" with the express code: 4.', target: 'tap:east', done: () => S.handle === 'LC', wrong: 'east' },
    { say: 'Saltram has repeated it and his needle shows LINE CLEAR: he\u2019ll take it. Now clear your Down signals. Try the distant first: lever 1, the yellow one.', target: 'lever:1', done: () => w._locked1 || w.frame.get(1).rev },
    { say: 'It won\u2019t move. The distant tells a driver everything ahead is clear, so the frame won\u2019t let you pull it until the home and the starter are both off. That\u2019s the interlocking: it stops you lying to a driver. Pull 3, then 2, then 1.', target: 'lever:3', done: () => w.frame.get(1).rev },
    {
      enter() { exp.held = false; exp.spawnT = w.t; },
      say: 'That\u2019s the road set for the express, all the way through. Now we wait. When it passes Ellerby, he\u2019ll ring 2: "train entering section". Time drags in a box. The buttons at the top right speed it up, and the bells slow it again.',
      target: 'speeds', done: () => E.awaiting(TES),
    },
    { say: 'There\u2019s his 2. Answer it with 2, then turn his handle to TRAIN ON LINE, ON LINE under the outer dial. Now your dial says what\u2019s true: there\u2019s a train between you and Ellerby.', target: 'tap:west', done: () => !E.awaiting(TES) && w.handles.down === 'TOL' },
    { say: 'Watch the window. It\u2019ll come from the left, on the near line.', target: 'window', done: () => w.row(exp).passed != null },
    { say: 'It\u2019s past the box. Tell Saltram: 2, "train entering section".', target: 'tap:east', done: () => w.row(exp).tesOut != null },
    { say: 'Now the important bit. Watch for the tail lamp, the red lamp on the back of the last coach. Until you\u2019ve seen it, you don\u2019t know the whole train has passed. A coupling can break.', target: 'window', done: () => exp.tail > GEO.hm.start + 5 },
    { say: 'There goes the tail lamp. Put your signals back to danger behind it: 1 first, then 2, then 3. The frame makes you do it in that order.', target: 'lever:1', done: () => !w.frame.get(1).rev && !w.frame.get(2).rev && !w.frame.get(3).rev && !w.frame.get(3).moving },
    { say: 'Now tell Ellerby the train is out of his section: 2-1. That\u2019s two quick taps, a pause, then one. Then turn his handle back to LINE BLOCKED: click BLOCKED.', target: 'tap:west', done: () => !E.offer && w.handles.down === 'LB', wrong: 'west' },
    { say: 'When the express is clear of Saltram, he\u2019ll send you 2-1. Acknowledge it with 2-1. Speed time up if you like.', target: 'tap:east', done: () => w.row(exp).tosIn != null && !S.awaiting(TOS) },
    {
      enter() {
        ord = w.spawn(entry(1));
        S.q = S.q.filter((t) => t !== ord);
        S.patient = false;
        S.startOffer(ord);
        w.tutorialHints = true;
      },
      say: 'That\u2019s a train worked, start to finish. Now one from the other side: Saltram is offering an Up stopping train. Same steps, the other way round. The slate, bottom left, says what\u2019s next if you need it, but try it on your own.',
      target: 'slate', done: () => ord.gone && !E.awaiting(TOS) && !E.offer && w.row(ord).tosIn != null,
    },
    {
      enter() {
        for (const i of [2, 3]) { const e = entry(i); e.manual = false; e.spawnT = w.t + (i === 2 ? 5 : 120); }
        E.auto = S.auto = true; E.patient = S.patient = false;
        w.tutorialFree = true;
      },
      say: 'Good. I\u2019ll sit by the stove for the last two: coal on the Down, an express on the Up. Remember: one train in a section at a time, and never "out of section" until you\u2019ve seen the tail lamp.',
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
    T.note = 'Not quite: that came out as ' + code.join('-') + '. Tap quickly within a group, pause between groups, then let it be.';
  }
}
