// Carriage: Yappy Pete's ears, on the old computer: the words hear and saying. The listening itself is computer-hear.js,
// and his drawer of lines ../computer/pete.js; both are copies, put here by game.mjs in the llm dev folder: don't edit them.
// The drawer is big, so it's fetched the first time a program with either word in it is run, then set up a little at a
// time in step() (a quarter of each frame, or thereabouts), so the train hardly stops for it. Until it's ready both words give nothing back.
// The spelling (computer-spell.js, and the dictionary it brings) is fetched the same way, the first time it's wanted: the
// program that wants it isn't started until it has come (waiting), so the word spell always has its answer.

export function makeEars() {
  let ear = null, making = null, asked = false, failed = false, wanted = false, last = 0, spell = null, coming = null, needs = false;
  function dictionary() {
    if (!coming) coming = import('./computer-spell.js').then((m) => { spell = m.spell; }, (e) => { coming = null; throw e; });
    return coming;
  }
  function fetchIt() {
    if (asked) return; asked = true; failed = false;
    Promise.all([import('./computer-hear.js'), import('../computer/pete.js'), dictionary()])
      .then(([h, p]) => { making = h.hearingSteps(p.DRAWER, spell); last = performance.now(); },
        (e) => { console.warn('Pete\'s drawer:', e); failed = true; asked = false; });
  }
  const put = (s, more) => {
    if (!spell) throw new Error('my dictionary won\'t open. Check the internet, then run it again');
    return spell(s, more);
  };
  const ready = () => {
    if (!ear && failed) { failed = false; throw new Error('Pete\'s drawer won\'t open. Check the internet, then run him again'); }
    if (!ear) fetchIt();
    return ear;
  };
  const listens = (src) => /\b(hear|saying)\s*\(/i.test(src), spells = (src) => /\bspell\s*\(/i.test(src);
  // send for whatever this program will want
  function send(src) {
    if (listens(src) && !ear) { failed = false; fetchIt(); }
    if (spells(src) && !spell) dictionary().catch((e) => console.warn('the dictionary:', e));
  }
  return {
    // a program is starting: does it use them?
    begin(src) { wanted = listens(src); needs = spells(src); send(src); }, send,
    // the program that's starting needs the dictionary, and it's on its way: it can't start yet. (Any other needn't wait)
    get waiting() { return needs && !!coming && !spell; },
    step() {
      if (!making) return;
      const t = performance.now(), most = Math.min(60, Math.max(4, (t - last) * 0.25)); last = t;
      let r; do r = making.next(); while (!r.done && performance.now() - t < most);
      if (r.done) { ear = r.value; making = null; }
    },
    hear: (s, last) => { const e = ready(); return e ? e.hear(s, last) : null; },
    saying: (name, x) => { const e = ready(); return e ? e.lines(name, x) : []; },
    // while a program that listens is running, a word he knows is spelled right
    spell: (s, more) => (wanted && ear && ear.knows(s.toLowerCase()) ? s : put(s, more)),
  };
}
