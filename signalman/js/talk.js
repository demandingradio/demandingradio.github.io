// Bells in plain words: what each code says, and whether it's a question or an answer.
import { cs, classByCode, CLASSES } from './sim/data.js';

const ASK = { '1': 'Are you there?', '2': 'Train entering section: it\u2019s on its way to you.', '2-1': 'Train out of section: the line behind it is clear.', '3-5': 'Cancel that train.', '6': 'Obstruction danger! Something is on the line. Send nothing.', '9': 'That train had no tail lamp. Stop it and look.', '7-5-5': 'This box is closing.' };
const REPLY = { '1': 'Yes, go ahead.', '2': 'Understood: it\u2019s coming.', '2-1': 'Understood: all clear.', '3-5': 'Understood: cancelled.', '6': 'Understood: holding everything.', '9': 'Understood: stopping it.', '7-5-5': 'Understood. Closing here too.' };
const an = (s) => (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;

// last = { in: {code, t}, out: {code, t} } for this side, updated here
export function talkLine(w, last, side, dir, code) {
  const c = cs(code), other = last[dir === 'in' ? 'out' : 'in'];
  const reply = other && other.code === c && w.t - other.t < 40;
  last[dir] = { code: c, t: w.t };
  if (reply) last[dir === 'in' ? 'out' : 'in'] = null; // an answer closes the exchange
  const k = classByCode(code);
  let text;
  if (k) text = reply ? 'Yes, the line is clear: send it.' : 'Is the line clear for ' + an(CLASSES[k].name.toLowerCase()) + (/train|engine/.test(CLASSES[k].name) ? '' : ' train') + '?';
  else text = (reply ? REPLY : ASK)[c] || 'That isn\u2019t a bell code.';
  return { who: dir === 'out' ? 'YOU' : w.nb[side].name.toUpperCase(), code: c, text };
}
