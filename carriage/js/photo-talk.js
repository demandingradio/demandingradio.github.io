// Carriage: photographs in conversation: giving somebody the one you took of them, and what June (and Kenji) say about what turns up on them.
// dealings.js offers the first; the rest go in with everything else they've to say.
import { GIVEN, DARK, PALE, AGAIN, ODD, KENJI } from './photo-lines.js';
import { PHOTO as S, keep, shot, came } from './photo-store.js';

// A: { cast, june, changed }
export function makePhotoTalk(A) {
  let n = 0; const taught = new Set();
  const yours = (p) => /^(line|you)$/.test(p.where), of = (id) => (id === 'june' ? A.june() : A.cast() && A.cast().of(id));
  // the best you've got of them: a good print before a poor one, few in it before many, the newest
  function best(id) {
    const L = S.prints.filter((p) => yours(p) && shot(p.shot) && shot(p.shot).who.slice(0, 3).includes(id)); if (!L.length) return null; const mark = (p) => (came(p) === 'good' ? 4 : 0) + (shot(p.shot).who[0] === id ? 2 : 0) - shot(p.shot).who.length * 0.3 + S.prints.indexOf(p) * 0.001;
    return L.sort((a, b) => mark(b) - mark(a))[0];
  }
  const offers = (id) => (best(id) ? [{ ask: '(Give them the photograph you took of them.)'.replace('them the', id === 'june' ? 'her the' : 'them the').replace('of them', id === 'june' ? 'of her' : 'of them'), node: { deal: 'photo' } }] : []);
  function run(them) {
    const { id, say, menu } = them, p = best(id); if (!p) { menu(); return; } const had = S.prints.some((q) => q.where === 'given:' + id), c = came(p); p.where = 'given:' + id; p.when = Date.now(); keep(); A.changed();
    const line = had ? [AGAIN[n % 3]] : c === 'dark' ? [DARK[n % 3]] : c === 'pale' ? [PALE[n % 3]] : GIVEN[id]; n++; say(line, () => { const q = of(id); if (q && q.address) q.address(null, { close: had ? 1 : c === 'good' ? 8 : 4, set: { k_photo_given: true } }); menu(); });
  }
  // June, about what you've found with the glass; Kenji, about the trays
  function step() {
    const j = A.june(), k = of('kenji'); if (j && j.lines) for (const name of S.found) if (!taught.has(name) && ODD[name]) { taught.add(name); const o = ODD[name]; j.lines.topic.push({ kind: 'topic', id: 'odd_' + name, ask: o.ask, when: {}, prio: 8, once: true, reply: o.june }); }
    if (k && k.lines && S.prints.length && !taught.has('kenji')) { taught.add('kenji'); k.lines.topic.push({ kind: 'topic', id: 'kenji_printing', ask: KENJI.ask, when: {}, prio: 8, once: true, close: 6, reply: KENJI.reply }); }
  }
  return { offers, run, step, best, given: (id) => S.prints.filter((p) => p.where === 'given:' + id) };
}
