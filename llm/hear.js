// A copy, made by phone.mjs in the llm dev folder. Don't edit it here.
// Carriage: the old computer's hear and saying words, which yappy pete is built on. hear takes a line somebody typed and
// weighs it against everything in pete's drawer (../computer/pete.js) at once, instead of taking the first rule that fits:
//   hear("r u real", "last thing pete said")  ->  a train of
//     1 the best guesses, best first: each [how sure 0-100, card, topic, act, its replies]   2 what sort of remark it is
//     3 how sure of that   4 a thing it mentions   5 remarks on that thing   6 feeling: happy, sad, angry or ""
//     7 how strong, 1 to 5   8 a few of their own words to hand back, or ""   9 yes if it's a question   10 yes, no, why, what, really or maybe, if that's all it was
//   saying("name")  ->  every reply on a card. A reply is [its number, the words, its tag].
// The drawer is made by make.mjs in the llm dev folder. hearing() makes the two words from it; canon is shared with the maker.

// ---------- making words plain ----------
const SLANG = {}; for (const p of `u:you|ur:your|r:are|y:why|n:and|b:be|pls:please|plz:please|thx:thanks|ty:thanks|tysm:thanks|tnx:thanks|thankyou:thanks|idk:i do not know|dunno:do not know|idc:i do not care|bc:because|cuz:because|coz:because|cos:because
gonna:going to|wanna:want to|gotta:have to|gimme:give me|lemme:let me|kinda:kind of|sorta:sort of|wassup:what is up|whatsup:what is up|sup:what is up|wazzup:what is up|wyd:what are you doing|hbu:how about you|wbu:how about you|hru:how are you|ikr:i know|omg:wow|omfg:wow
im:i am|i'm:i am|ive:i have|i've:i have|ill:i will|i'll:i will|id:i would|i'd:i would|don't:do not|dont:do not|doesn't:does not|doesnt:does not|didn't:did not|didnt:did not|can't:can not|cant:can not|cannot:can not|won't:will not|wont:will not|isn't:is not|isnt:is not|aren't:are not|arent:are not|ain't:is not|aint:is not|wasn't:was not|wasnt:was not|couldn't:could not|couldnt:could not|wouldn't:would not|wouldnt:would not|shouldn't:should not|shouldnt:should not|haven't:have not|havent:have not|hasn't:has not|hasnt:has not
we've:we have|weve:we have|they've:they have|theyve:they have|they'll:they will|we'll:we will|she'll:she will|he'll:he will|it'll:it will|itll:it will|i'd:i would|he'd:he would|she'd:she would|they'd:they would|we'd:we would|who's:who is|whos:who is|becuase:because|becasue:because|becos:because|bcoz:because|coz:because|cuz:because|you're:you are|youre:you are|you've:you have|youve:you have|you'll:you will|youll:you will|you'd:you would|he's:he is|hes:he is|she's:she is|shes:she is|it's:it is|its:it is|we're:we are|they're:they are|theyre:they are|theyll:they will|that's:that is|thats:that is|there's:there is|theres:there is|what's:what is|whats:what is|wats:what is|who's:who is|whos:who is|where's:where is|wheres:where is|how's:how is|hows:how is|why's:why is|let's:let us|lets:let us|here's:here is
wat:what|wut:what|wot:what|whut:what|dis:this|dat:that|da:the|tho:though|thru:through|ppl:people|smth:something|nvm:never mind|rly:really|srsly:seriously|prob:probably|probs:probably|def:definitely|fave:favourite|fav:favourite|favorite:favourite|color:colour|colors:colour|ya:you|yo:hey|yall:you|cya:goodbye|bb:goodbye|gtg:i have to go|g2g:i have to go|ttyl:goodbye|brb:be right back|tbh:honestly|ngl:honestly|fr:really|ong:really|af:very|stfu:shut up|gtfo:go away|wtf:what the fuck|wth:what the hell|tf:the fuck|kys:kill yourself|jk:just joking|gg:good game|gn:good night|gm:good morning|nah:no|nope:no|yep:yes|yup:yes|yeah:yes|yea:yes|yeh:yes|ye:yes|yh:yes|k:ok|kk:ok|okay:ok|oki:ok|okey:ok|lmao:lol|lmfao:lol|rofl:lol|haha:lol|hahaha:lol|hahahaha:lol|hehe:lol|ha:lol|heh:lol|mum:mother|mom:mother|dad:father|tv:television|telly:television|bf:boyfriend|gf:girlfriend|chatgpt:chatgpt|gpt:chatgpt|dumbass:idiot|fck:fuck|fuk:fuck|fk:fuck|fking:fucking|sht:shit|cmon:come on|c'mon:come on|convo:conversation|info:information|ai:ai|a.i:ai`.split(/[|\n]/)) { const i = p.indexOf(':'); SLANG[p.slice(0, i)] = p.slice(i + 1); }
const IRREG = Object.fromEntries('am:be are:be is:be was:be were:be been:be being:be has:have had:have having:have does:do did:do doing:do done:do went:go gone:go goes:go going:go made:make making:make said:say saying:say told:tell telling:tell knew:know known:know thought:think got:get getting:get gotten:get gave:give given:give took:take taken:take came:come ate:eat eaten:eat drank:drink drunk:drunk slept:sleep felt:feel saw:see seen:see wrote:write written:write writing:write broke:break broken:break lied:lie lying:lie liar:liar boxing:boxing boxer:boxing died:die dying:die dead:dead men:man women:woman children:child kids:kid people:people mice:mouse feet:foot teeth:tooth better:good best:good worse:bad worst:bad an:a me:i myself:i mine:my yourself:you yours:your us:we our:we cant:can would:will could:can should:should bought:buy won:win lost:lose heard:hear met:meet left:leave ran:run spoke:speak talking:talk built:build kept:keep these:this those:that'.split(' ').map((p) => p.split(':')));
const VOWEL = /[aeiouy]/;
export function stem(w) {
  if (IRREG[w]) return IRREG[w];
  if (w.length < 4 || /\d/.test(w)) return w;
  let s = w;
  if (s.endsWith("'s")) s = s.slice(0, -2);
  if (/(ss|us|is)$/.test(s)) return s;
  if (/ies$/.test(s) && s.length > 4) s = s.slice(0, -3) + 'y'; else if (/(ches|shes|sses|xes|zes)$/.test(s)) s = s.slice(0, -2); else if (/s$/.test(s)) s = s.slice(0, -1);
  for (const e of ['ing', 'ed']) if (s.endsWith(e) && s.length > e.length + 2) {
    let b = s.slice(0, -e.length); if (!VOWEL.test(b) || /^(th|str|spr|br|r|k|s|w|even|morn|noth|someth|anyth|everyth|ceil|build|wedd|hundr|sacr|nak|wick|spe|ne|fe|se|ble|bre|shr|spee|excee|procee|succee|inde)$/.test(b)) break;
    if (/([^aeiouls])\1$/.test(b)) b = b.slice(0, -1); else if (/([bcgkmpstuvz]|[aeiou][lr]|[^aeiou]l|dg)$/.test(b) && !/([aeiou]{2}[^aeiou]|[^aeiou]{2}|w|x|er|en|on|it|et|el|is|ck)$/.test(b) || /[^aeiou]l$/.test(b) || /(rg|dg|nc|rc|rv|lv|ns|rs|ngu|gu)$/.test(b)) b += 'e';
    s = b; break;
  }
  if (/[^aeiou]i$/.test(s) && s !== 'messi') s = s.slice(0, -1) + 'y';
  return s;
}
const FILL = new Set('please just um uh erm er hmm hm oh ah so well then actually really like honestly basically literally lol ok bro bruh mate dude man buddy pal pete yappy petey though anyway very totally quite now hey also even still seriously wow sir computer'.split(' '));
const GREET = new Set('hi hello hey hiya greetings'.split(' '));
const EMOJI = [[/[\u{1F480}\u{2620}\u{1F62D}\u{1F602}\u{1F923}\u{1F606}\u{1F605}\u{1F604}\u{1F601}]/gu, ' lol '], [/[\u{2764}\u{1F60D}\u{1F970}\u{1F618}\u{1F495}]/gu, ' i love you '], [/[\u{1F620}\u{1F621}\u{1F92C}]/gu, ' i am angry '], [/[\u{1F622}\u{1F614}\u{1F61E}\u{2639}]/gu, ' i am sad '], [/[\u{1F44D}\u{1F44C}]/gu, ' ok '], [/\u{1F44E}/gu, ' boo '], [/\u{1F4A9}/gu, ' poo '], [/\u{1F595}/gu, ' fuck you ']];
const words = (t) => EMOJI.reduce((a, [re, w]) => a.replace(re, w), t).toLowerCase().replace(/[\u2018\u2019]/g, '\'').replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean);
// the words typed, long forms opened out. fix(word) may put a spelling right (one word or two)
const MASH = (w) => (w.length > 4 && /^(.)\1+$/.test(w)) || (w.length > 4 && !/[aeiouy0-9]/.test(w)) || /asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwert|werty|zxcv|xcvb|cvbn|vbnm|jkl;|jfk[ds]/.test(w) || /[^aeiouy0-9']{7}/.test(w);
export function open(text, fix) {
  const out = [];
  for (let w of words(text)) {
    if (/^(?:b?w?[ah]*ha(?:ha)+h?|a?ha(?:ha)+[ah]*|he(?:he)+h?|lo+l+(?:ol)*|lmf?ao+|k{4,}|(?:ja){2,}j?)$/.test(w)) w = 'lol';
    if (MASH(w) && w !== 'qwerty') w = 'asdf';
    let v = Object.hasOwn(SLANG, w) && !(w === 'k' && out.length) ? SLANG[w] : null;
    if (v === null && fix) { const f = fix(w); if (f && f !== w) v = f.split(/[^a-z0-9']+/).map((x) => (Object.hasOwn(SLANG, x) ? SLANG[x] : x)).join(' '); }
    out.push(...(v === null ? [w] : v.split(' ')));
  }
  return out;
}
// what's left when the padding's gone: the words that carry it, each beside the one typed
export function core(ws) {
  const last = ws.length - 1;
  let k = ws.map((w, i) => i).filter((i) => !FILL.has(ws[i]) || (/^(man|mate|pal|buddy|computer|dude|sir)$/.test(ws[i]) && i && (i < last || /^(a|the|that|this|my|your|old|best|you|be)$/.test(ws[i - 1]))) || (ws[0] === 'what' && /^do(es)?$/.test(ws[1]) && ws[last] === 'mean') || (ws[i] === 'like' && i > 0 && /^(you|i|do|not|would|people|we|they|it|look|be|is|feel|sound|what)$/.test(ws[i - 1])));
  if (k.length > 2 && GREET.has(ws[k[0]])) k = k.slice(1);
  if (!k.length) k = ws.map((w, i) => i);
  if (ws.length === 2 && ws[0] === 'oh' && /^(no|dear|my|yes)$/.test(ws[1])) k = [0, 1];
  if (k.length === 1 && ws.length < 4 && /^(not|and|but|what|funny|good|who)$/.test(ws[k[0]]) && ws.some((w) => /^(now|then|quite|very)$/.test(w))) k = ws.map((w, i) => i);
  return k;
}

// ---------- the drawer ----------
const SMALL = { a: 0.15, the: 0.15, of: 0.2, to: 0.2, be: 0.3, it: 0.35, that: 0.4, this: 0.4, and: 0.15, in: 0.35, on: 0.4, for: 0.35, at: 0.35, with: 0.4, do: 0.35, will: 0.45, can: 0.5, have: 0.5, some: 0.3, any: 0.35, there: 0.4, i: 0.85, you: 0.8, my: 0.85, your: 0.8, we: 0.7, he: 0.8, she: 0.8, they: 0.8, not: 1.3, what: 0.9, who: 1.4, why: 1.4, how: 1.2, where: 1.4, when: 1.3, which: 0.9, if: 0.6, or: 0.5, but: 0.3, get: 0.8, go: 0.9, let: 0.6, me: 0.8 };
const WH = ['what', 'who', 'why', 'how', 'where', 'when'];
// short answers that mean one of a few things, however they're put
const SAYS = {
  yes: 'yes|yes i do|yes i am|yes i will|yes i have|i do|i am|i have|sure|of course|absolutely|definitely|certainly|ok|obviously|indeed|yes please|go on|go on then|alright|fine|right|correct|true|probably|i think so|i guess|i guess so|a bit|a little|sometimes|aye|totally|very|course|for sure|why not|do it|go ahead|go for it|hell yes|always',
  no: 'no|no i do not|no i am not|no i will not|no i have not|i do not|i am not|i have not|never|not really|no thanks|no way|not at all|nothing|none|not yet|hell no|absolutely not|definitely not|of course not|i do not think so|no chance|wrong|false|not me|neither|nobody|no one',
  why: 'why|why is that|how come|why though|but why|why not|what for|why do you say that|for what reason|explain|how so',
  really: 'really|seriously|are you sure|you sure|is that true|is that right|for real|honestly|no way|are you serious|oh really|sure about that|truly|you serious|are you joking|are you kidding',
  what: 'what|huh|eh|what do you mean|what does that mean|pardon|sorry what|what are you talking about|i do not get it|i do not understand|meaning|wait what|what the hell|what the fuck',
  maybe: 'maybe|perhaps|not sure|i do not know|i am not sure|no idea|who knows|depends|it depends|possibly|hard to say|do not know|kind of|sort of|dunno',
};
const FLIP = { i: 'you', my: 'your', you: 'me', your: 'my', am: 'are', me: 'you', mine: 'yours', yours: 'mine', myself: 'yourself', yourself: 'myself', we: 'you', our: 'your', us: 'you', was: 'were', im: "you're" };

const PERSON = /^(mother|father|brother|sister|friend|housemate|flatmate|neighbour|boss|husband|wife|boyfriend|girlfriend|son|daughter|teacher|nan|grandad|uncle|aunt|cousin|dog|cat|ex|partner|colleague|manager|landlord|baby|kid|kids|he|she|they)$/;
const GRAVE = /\b(cancer|tumou?r|hospital|died|dying|dies|dead|death|passed away|funeral|stroke|miscarriage|abus\w*|hits me|hit me|beats me|hurts me|scaring me|suicid\w*|leukaemia|dementia|hospice|terminal|coma|overdose|raped|assault\w*|prison)\b/;
const ASK = /^(what|who|why|how|where|when|which|do|does|did|is|are|can|could|will|would|should|have|has)$/;
// the listening takes most of a second to set up. All at once: hearing(D, spell). A bit at a time, so nothing else has to
// wait for it: call next() on hearingSteps(D, spell) until it's done, and its value is the same thing
export function hearing(D, spell, set) { const g = hearingSteps(D, spell, set); for (;;) { const r = g.next(); if (r.done) return r.value; } }
export function* hearingSteps(D, spell, set = {}) {
  let ticks = 0;
  const K = { cov: 0.4, near: 1, vote: 0.1, qmiss: 0.92, pmiss: 0.96, pair: 0.2, any: 0.56, tail: 0.85, keep: 160, reach: 10, who: 0.9, key: 0.4, ...set }; let hide = -1;
  const syn = new Map(); for (const g of D.same) { const ws = g.split(' '); for (const w of ws) if (!syn.has(w)) syn.set(w, ws[0]); }
  const ODD = /^(13|18|21|24|42|50|69|99|100|101|111|112|123|404|420|666|747|911|999|1000|1066|1984|2000)$/, seen = new Map(), head = (w) => { if (/^\d{2,6}$/.test(w) && !ODD.test(w)) return '600'; let v = seen.get(w); if (v === undefined) { const s = stem(w); seen.set(w, v = syn.get(s) || s); } return v; };
  // ways of saying: each the plain words of one phrasing, and the card it belongs to
  const cards = D.cards.map(([id, topic, act, says, slots, replies, after], i) => ({ i, id, topic, act, says, slots, after, replies: replies.map(([t, tag, follow], n) => ({ ref: `${id}.${n}`, t, tag: tag || '', follow })) }));
  const byId = new Map(cards.map((c) => [c.id, c])), P = [], post = new Map(), vocab = new Set(D.vocab ? D.vocab.split(' ') : []), whole = new Map();
  yield; for (const c of cards) for (const line of c.says) {
    if (!(++ticks & 63)) yield;
    const raw = line.split(' '); for (const w of raw) vocab.add(w);
    const h = raw.map(head), n = P.length; P.push({ c: c.i, h, w: 0, t: line }); const key = h.join(' '), l0 = whole.get(key); if (l0) l0.push(n); else whole.set(key, [n]);
    for (const x of new Set(h)) { let l = post.get(x); if (!l) post.set(x, l = []); l.push(n); }
  }
  const N = P.length || 1, weigh = (h) => SMALL[h] ?? Math.min(3, Math.max(0.9, 0.34 * Math.log(1 + N / ((post.get(h)?.length || 0) + 0.6))));
  const W = new Map(), wt = (h) => { let v = W.get(h); if (v === undefined) W.set(h, v = weigh(h)); return v; };
  for (const p of P) { p.w = p.h.reduce((a, h) => a + wt(h), 0); if (!(++ticks & 255)) yield; }
  // things and their kinds
  yield;
  const things = new Map(), most = 4; for (const [names, kind, remarks] of D.things) { const T = { name: names.split(',')[0], kind: kind.split(' '), remarks: remarks.map((t, n) => [`thing:${names.split(',')[0]}.${n}`, t, '']) }; for (const n of names.split(',')) { const k = n.split(' ').map(stem).join(' '), had = things.get(k); if (!had) things.set(k, T); else if (had !== T && T.remarks.length) { const have = new Set(had.remarks.map((r) => r[1])); things.set(k, { ...had, remarks: [...had.remarks, ...T.remarks.filter((r) => !have.has(r[1]))] }); } n.split(' ').forEach((w) => vocab.add(w)); } }
  yield; for (const c of cards) for (const l of c.slots) for (const w of l.split(' ')) if (w[0] !== '{') vocab.add(w);
  const slots = []; for (const c of cards) for (const l of c.slots) { if (!(++ticks & 63)) yield; const t = l.split(' '), at = t.findIndex((w) => w[0] === '{'); slots.push({ who: t.slice(0, at).some((w) => PERSON.test(w)), c: c.i, kind: t[at].slice(1, -1), a: t.slice(0, at).map(head), z: t.slice(at + 1).map(head) }); }
  const slotsAt = new Map(); for (const S of slots) { const key = S.a[0] ?? ''; if (!slotsAt.has(key)) slotsAt.set(key, []); slotsAt.get(key).push(S); }
  // words with a feeling in them
  const feels = new Map(); for (const l of D.feels) { const [t, f, n] = l.split(':'); feels.set(t.split(' ').map(stem).join(' '), [f, +n]); t.split(' ').forEach((w) => vocab.add(w)); }
  for (const g of D.same) for (const w of g.split(' ')) vocab.add(w);
  const knows = (w) => vocab.has(w) || things.has(stem(w)) || (/s$/.test(w) && w.length > 4 && (vocab.has(w.slice(0, -1)) || vocab.has(w.replace(/ies$/, 'y'))));
  yield; for (const c of cards) for (const list of [c.after || [], ...c.replies.map((r) => r.follow || [])]) for (const f of list) for (const p of f[0]) for (const w of p.split(' ')) vocab.add(w);
  const NOISE = /^(bo+i+ng|bo+m|bang|splat|thud|ping|pong|ding|dong|whoosh|zoom|vroom|clang|squelch|plop|boop|parp|toot|honk|ribbit|meow+|wo+f|mo+|baa+|quack|oink)$/;
  const fix = (w) => { if (NOISE.test(w)) return w; if (knows(w) || !spell) return w; if (/[a-z]{2}in$/.test(w) && vocab.has(w + 'g')) return w + 'g'; if (/s$/.test(w) && w.length > 4 && (vocab.has(w.slice(0, -1)) || vocab.has(w.replace(/ies$/, 'y')))) return w; const f = spell(w).toLowerCase(); return f.split(' ').every((x) => knows(x) || Object.hasOwn(SLANG, x)) ? f : w; };

  // words that keep company with each other, from near.txt
  const by = new Map(); for (const l of D.near || []) { const p = l.split(' '), m = new Map(); for (let i = 1; i < p.length; i += 2) m.set(p[i], +p[i + 1] / 10); by.set(p[0], m); if (!(++ticks & 63)) yield; }
  const close = (a, b) => Math.max(by.get(a)?.get(b) || 0, by.get(b)?.get(a) || 0);
  // how much of the line is what a card is about: words on most of its phrasings count, a stray on one hardly does
  const share = new Map(); function about(c, q, qw, reach = K.reach) { let m = share.get(c.i); if (!m) { m = new Map(); const L = [...c.says, ...c.slots]; for (const l of L) for (const x of new Set(l.split(' ').map(head))) m.set(x, (m.get(x) || 0) + 1 / L.length); share.set(c.i, m); } let s = 0; const mine = hide >= 0 && P[hide].c === c.i ? P[hide].h : null, all = c.says.length + c.slots.length; for (const x of q) s += wt(x) * Math.min(1, reach * Math.max(0, (m.get(x) || 0) - (mine?.includes(x) ? 1 / all : 0) - 1e-9)); return s / qw; }
  function alike(q, qw, n) {   // two sets of plain words: 0 to 1
    const p = P[n], left = new Map(); for (const h of p.h) left.set(h, (left.get(h) || 0) + 1);
    let both = 0; for (const h of q) { const k = left.get(h); if (k) { both += wt(h); left.set(h, k - 1); } }
    const kin = new Set(); if (K.near) for (const h of q) if (!p.h.includes(h) && wt(h) >= 0.9) { let b = 0, w = ''; for (const x of p.h) if (!q.includes(x) && !kin.has(x)) { const v = close(h, x); if (v > b) { b = v; w = x; } } if (b) { both += K.near * b * Math.min(wt(h), wt(w)); kin.add(w); kin.add(h); } }
    let s = 2 * both / (qw + p.w); if (s < 0.3) return s;
    if (q.length > 1 && p.h.length > 1) { const pairs = new Set(); for (let i = 1; i < p.h.length; i++) pairs.add(p.h[i - 1] + ' ' + p.h[i]); let hit = 0; for (let i = 1; i < q.length; i++) if (pairs.has(q[i - 1] + ' ' + q[i])) hit++; s = (1 - K.pair) * s + K.pair * (2 * hit / (q.length + p.h.length - 2)); }
    if (q.includes('not') !== p.h.includes('not')) s *= 0.7;
    const a = WH.find((w) => q.includes(w)), b = WH.find((w) => p.h.includes(w)); if (a && b && a !== b) s *= 0.75; else if (!a !== !b) s *= 0.93;
    // a word that matters on one side and not the other
    for (const h of q) if (!p.h.includes(h) && wt(h) >= 1.6) s *= kin.has(h) ? 0.95 : K.qmiss; for (const h of p.h) if (!q.includes(h) && wt(h) >= 1.6) s *= kin.has(h) ? 1 : K.pmiss;
    if (K.who !== 1) { const a = q.some((w) => w === 'he' || w === 'she' || w === 'they'), b = p.h.some((w) => w === 'he' || w === 'she' || w === 'they'); if (a !== b) s *= K.who; }
    // who is doing it to whom: do i like you / do you like me
    const one = q.find((w) => w === 'i' || w === 'you'), two = p.h.find((w) => w === 'i' || w === 'you'); if (one && two && one !== two) s *= 0.82;
    return s;
  }
  const show = (ws) => ws.map((w) => w).join(' ');
  const WIDE = new Set('silly about_pete poke fact facts big little you people chat talk pool claims likes choices game games'.split(' ')); let subject = '';
  function weighUp(ws, topic, found, votes, size) {
    const k = core(ws), q = k.map((i) => head(ws[i])); if (!q.length) return;
    const put = (c, s, x) => { s = s * size; const was = found.get(c); if (!was || s > was.s) found.set(c, { s, x: x ?? was?.x }); };
    const qw = q.reduce((a, h) => a + wt(h), 0), same = whole.get(q.join(' ')); if (same) for (const n of same) if (n !== hide) put(P[n].c, (size === 1 ? 1.6 : 1) + 0.3 * about(cards[P[n].c], q, qw, 2));
    const sum = new Map();
    const strong = q.filter((h) => wt(h) >= 0.9).length; for (const h of new Set(q)) { if (strong > 1 && wt(h) < 0.86) continue; const l = post.get(h); if (l) for (const n of l) sum.set(n, (sum.get(n) || 0) + wt(h)); }
    const near = []; for (const [n, both] of sum) { if (n === hide) continue; const s = 2 * both / (qw + P[n].w); if (s > 0.34) near.push([s, n]); }
    near.sort((a, b) => b[0] - a[0]); near.length = Math.min(near.length, K.keep); const tally = new Map();
    for (const e of near) { e[0] = alike(q, qw, e[1]); const c = cards[P[e[1]].c]; if (K.vote) { const t = tally.get(c.i) || []; t.push(e[0]); tally.set(c.i, t); } put(c.i, Math.min(1.3, e[0] + (K.cov ? K.cov * (about(c, q, qw) - 0.5) : 0) + (topic && c.topic === topic ? (q.length < 4 ? 0.12 : 0.05) : 0) + (subject && c.topic === subject && !WIDE.has(subject) ? 0.06 : 0))); }
    if (K.vote) for (const [i, t] of tally) if (t.length > 1) { t.sort((a, b) => b - a); const w = found.get(i); if (w.s < 1.3) w.s = Math.min(1.3, w.s + K.vote * (t[1] + (t[2] || 0) * 0.5) * size); }
    near.sort((a, b) => b[0] - a[0]); for (const [s, n] of near.slice(0, 12)) if (s > 0.36) { const a = cards[P[n].c].act; votes.set(a, (votes.get(a) || 0) + s * s * size); }
    // the ones with a gap in: do you like {food}
    const line = ws.join(' '), all = ws.map(head), full = k.map((i) => all[i]);
    const heads = new Set(all); for (const key of ['', ...heads]) for (const S of slotsAt.get(key) || []) {
      const la = S.a.length, lz = S.z.length;
      for (const [list, at] of [[full, k], [all, null]]) {
        const gap = list.length - la - lz; if (gap < 1 || gap > (S.who ? 9 : 4) || (GRAVE.test(line) && S.kind === 'any')) continue;
        let ok = true; for (let i = 0; ok && i < la; i++) ok = list[i] === S.a[i]; for (let i = 0; ok && i < lz; i++) ok = list[la + gap + i] === S.z[i]; if (!ok) continue;
        let from = at ? at[la] : la, to = at ? at[la + gap - 1] : la + gap - 1; if (/^(a|an|some|any)$/.test(ws[from]) && to > from) from++;
        const got = ws.slice(from, to + 1), T = things.get(got.map(stem).join(' ')) || things.get(got.filter((w) => !/^(the|my|your)$/.test(w)).map(stem).join(' '));
        if (S.kind !== 'any' && !(T && T.kind.includes(S.kind))) continue;
        const lit = [...S.a, ...S.z].reduce((a, h) => a + wt(h), 0);
        put(S.c, S.kind === 'any' ? (S.a.length + S.z.length > 3 && lit > 3 ? Math.min(0.88, 0.5 + 0.07 * lit) : Math.min(K.any, K.any - 0.19 + 0.07 * lit)) : Math.min(0.9, 0.7 + 0.06 * lit), got.map((w) => FLIP[w] || w).join(' ')); break;
      }
    }
  }
  const yesno = new Map(); for (const k in SAYS) for (const p of SAYS[k].split('|')) yesno.set(p, [...(yesno.get(p) || []), k]);
  // what they said straight back to the last thing pete said
  function reply(ws, last) {
    if (!last) return null; const [ref, sub] = String(last).split('>'), dot = ref.lastIndexOf('.'), c = byId.get(ref.slice(0, dot)); if (!c) return null;
    const lead = ws.length > 1 && core(ws).length < 5 ? (/^(yes|sure|ok|absolutely|definitely|obviously|go)$/.test(ws[0]) ? 'yes' : /^(no|never|nope)$/.test(ws[0]) && !/^no (way|idea|worries|problem|one)/.test(ws.join(' ')) ? 'no' : '') : '';
    const r = c.replies[+ref.slice(dot + 1)], k = core(ws), plain = k.map((i) => ws[i]).join(' '), q = k.map((i) => head(ws[i])), qw = q.reduce((a, h) => a + wt(h), 0), kinds = yesno.get(ws.join(' ')) || yesno.get(plain) || [];
    let best = null; const sets = [...(sub === undefined && r?.follow ? r.follow.map((f, n) => [f, `${ref}>${n}`, 0.05]) : []), ...(c.after || []).map((f, n) => [f, `${c.id}.0>a${n}`, 0])];
    for (const [f, name, more] of sets) {
      if (name === `${ref}>${sub?.split('.')[0]}` || used.has(name)) continue;   // not the same answer twice running
      let s = 0;
      for (const p of f[0]) {
        if (kinds.length && (kinds.includes(p) || (yesno.get(p) || []).some((x) => kinds.includes(x)))) { s = Math.max(s, 0.95); continue; }
        if (lead && (p === lead || yesno.get(p)?.includes(lead))) s = Math.max(s, 0.8);
        const h = p.split(' ').map(head); if (h.join(' ') === q.join(' ')) { s = 1; break; }
        const pw = h.reduce((a, x) => a + wt(x), 0); let both = 0; const left = [...h]; for (const x of q) { const i = left.indexOf(x); if (i >= 0) { both += wt(x); left[i] = null; } }
        let v = 2 * both / (qw + pw); if (both / pw > 0.98 && pw > 0.8 && q.length < (h.length < 2 ? 3 : 9)) v = Math.max(v, 0.74 - 0.05 * Math.max(0, q.length - h.length - 1)); if (q.includes('not') !== h.includes('not')) v *= 0.6; s = Math.max(s, v * 0.97);
      }
      if (s > 0.55 && (!best || s + more > best.s + best.more)) best = { s, more, topic: c.topic, act: 'answers', id: name, replies: f[1].map((t, n) => [`${name}.${n}`, t, '']) };
    }
    return best;
  }
  const used = new Set();
  function feeling(ws) {
    let f = '', n = 0; const st = ws.map(stem);
    for (let i = 0; i < st.length; i++) for (let len = Math.min(4, st.length - i); len; len--) {
      const e = feels.get(st.slice(i, i + len).join(' ')); if (!e) continue;
      let k = e[1], name = e[0]; const before = ws.slice(Math.max(0, i - 3), i);
      if (before.some((w) => /^(very|so|really|extremely|absolutely|fucking|totally|too|incredibly)$/.test(w))) k++;
      if (before.some((w) => /^(not|never|no)$/.test(w))) { name = name === 'happy' ? 'sad' : ''; k = Math.min(k, 2); }
      if (name && k >= n) { f = name; n = Math.min(5, k); } i += len - 1; break;
    }
    return [f, n];
  }
  function thingIn(ws) { let best = null; for (let len = most; len; len--) for (let i = ws.length - len; i >= 0; i--) { const T = things.get(ws.slice(i, i + len).map(stem).join(' ')); if (T && T.remarks.length && !(len === 1 && FILL.has(ws[i]))) { const v = len + wt(head(ws[i + len - 1])) - (/^(morning|night|today|tonight|week|weekend|evening|afternoon|day|time|year|month|yesterday|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|memory|name|name a|thing|work|home|country)$/.test(ws.slice(i, i + len).join(' ')) ? 3 : 0); if (!best || v > best[2]) best = [T, ws.slice(i, i + len).join(' '), v]; } } return best; }
  // a few of their own words, turned round, when they're clean enough to hand back
  function echo(ws, typed) {
    if (ws.length < 2 || ws.length > 8 || !/^(i|my|we|you|your)$/.test(ws[0]) || ws.some((w) => !vocab.has(w) && spell && spell(w).toLowerCase() !== w)) return '';
    const out = ws.map((w, i) => (w === 'you' && i ? (/^(i|we)$/.test(ws[i - 1]) ? 'you' : /^(did|do|could|would|are|were|will|can|have|knew|know|said|think|should|not)$/.test(ws[i + 1] || '') ? 'I' : 'me') : w === 'you' ? 'I' : w === 'are' && ws[i - 1] === 'you' ? 'am' : FLIP[w] || w)); return show(out).replace(/\blet (you|us)\b/gi, "let's");
  }
  function suited(c, q) {
    if (c.replies.length < 2) return c.replies; let m = share.get(c.i); if (!m) { about(c, q, 1); m = share.get(c.i); }
    const said = (r) => r.w ||= new Set(open(r.t).map(head)), own = q.filter((x) => wt(x) >= 1.8 && (m.get(x) || 0) < 0.4), fits = c.replies.filter((r) => own.some((x) => said(r).has(x)));
    const stray = (r) => [...said(r)].some((x) => wt(x) >= 1.8 && !q.includes(x) && (m.get(x) || 0) > 0.02 && (m.get(x) || 0) < 0.3), ok = c.replies.filter((r) => fits.includes(r) || !stray(r));
    return ok.length > 1 ? [...fits, ...ok] : c.replies;
  }
  function fill(list, x) { return list.filter((r) => x || !r.t.includes('{x}')).map((r) => [r.ref, x ? r.t.replaceAll('{x}', x).replace(/^[a-z]/, (c) => c.toUpperCase()) : r.t, r.tag]); }
  function hear(text, last) {
    let was = '', back2 = [], mine = ''; used.clear(); [last, subject = '', was = '', mine = ''] = String(last ?? '').split('|'); [last, ...back2] = last.split(' '); for (const r of [last, ...back2]) if (r && r.includes('>')) used.add(r.replace(/\.\d+$/, ''));
    text = String(text ?? '').slice(0, 300).replace(/\b(s?he|we|i)d(?= (probably|say|be|never|have|love|just|like|want|rather|go|get|always|been|had|gone|got|left|made)\b)/gi, "$1'd");
    { const t = text.replace(/^\s*((ok(ay)?|right|anyway|so|lets|let's)[\s,]+)*(change (of|the) subject|changing the subject|new subject|new topic|moving on|different question)[\s,.:]+/i, ''); if (t !== text && t.split(' ').length > 2) text = t; }
    { const t = text.replace(/^\s*(no[\s,]+)?(i asked( you)?|i was asking|i meant|i mean|i said)[\s,]+(?=(how|what|why|who|when|where|would|do|did|are|is|can|whats)\b)/i, ''); if (t.trim().split(/\s+/).length > 2) text = t; }
    if (/^(no|nah|yes|yeah|yep|nope)\b[\s,]+(im|i'm|i|he|she|they|we|its|it's|my|the|hes|shes|there|you)\b/i.test(text) && text.trim().split(/\s+/).length > 4) text = text.replace(/^\s*\w+[\s,]+/, ''); if (text.length > 18 || /\bdear\b/i.test(text)) { const t = text.replace(/[\s,]*\b(do (you|u|ya) (think|reckon)|you see|you know|mind you|(?<!oh )dear|love|darling|if you ask me|though|tho|haha+|lol|lmao)\s*([?.!]*)\s*$/i, (all, tag, a, b, end) => (/^what'?s?\b.{0,14}$/i.test(text.slice(0, -all.length)) || /^(what|who|how|why)( \w+)?$/i.test(text.slice(0, -all.length).trim()) || (/^(love|you know)$/i.test(tag) && /\b(i|you|in|we|they|do|what|to|my|true|of|let|did|as)\s*$/i.test(text.slice(0, -all.length))) ? all : end)); if (t.trim().length > 5) text = t; } const ws = open(text, fix); if (!ws.length) return [[], 'nonsense', 0, '', [], '', 0, '', /\?/.test(text), ''];
    const found = new Map(), votes = new Map(), parts = text.split(/[.,;:!?]+/).map((b) => open(b, fix)).filter((b) => b.length), tailAsks = parts.length > 1 && parts.at(-1).length > 2 && ASK.test(parts.at(-1)[0]) && !ASK.test(parts[0][0]), backs = [tailAsks ? reply(parts.at(-1), last) : reply(ws, last), ...(parts.length > 1 ? parts.slice(0, 5).map((b) => { const r = reply(b, last); return r && !(/\?\s*$/.test(text) && b !== parts.at(-1)) && !(parts.some((p) => p !== b && p.length > 2 && ASK.test(p[0]))) && { ...r, s: r.s - 0.08 }; }) : [])].filter(Boolean).sort((a, b) => b.s - a.s), older = back2.map((r, i) => { const b = r && r !== last && reply(ws, r); return b && b.s > 0.7 && !yesno.has(ws.join(' ')) ? { ...b, s: b.s - (b.s > 0.95 ? 0.04 : 0.12) - 0.05 * i } : null; }).filter(Boolean), back = backs[0] || older[0], topic = back?.topic || (last && byId.get(String(last).split('>')[0].replace(/\.\d+$/, ''))?.topic);
    if (ws.length > 5 && /^(you think|you reckon)$/.test(ws.slice(-2).join(' ')) && ws.at(-3) === 'do' && ws[0] !== 'what') ws.splice(-3);
    weighUp(ws, topic, found, votes, 1); if (/\bur\b/i.test(text)) { const alt = open(text.replace(/\bur\b/gi, 'you are'), fix); weighUp(alt, topic, found, votes, 1); }
    // a long line may be several remarks: try each by itself, at a little less
    const asks = (b) => ASK.test(b[0]) || /^(do|are|is|can|did|have|will|would|should|does|been)$/.test(b[0]) || (b === bits.at(-1) && /\?\s*$/.test(text) && bits.length > 1);
    const bits = text.split(/[.,;:!?]+|\b(?:cause|plus|btw|wbu)\b/i).flatMap((b) => { const o = open(b, fix), out = [[]]; for (const w of o) if (o.length > 5 && /^(but|because|and|so|then|also|anyway)$/.test(w)) out.push([]); else out.at(-1).push(w); return out; }).filter((b) => b.length > 1 && b[0] !== 'not' && !(b.length < 5 && b.every((w) => GREET.has(w) || FILL.has(w) || /^(good|evening|morning|afternoon|there)$/.test(w)) && text.length > 24));
 const big = bits.some((b) => core(b).length > 2);
    const size = (b) => { const k = core(b), asks = ASK.test(b[k[0]] || ''); return Math.min(1, (k.length < 3 && big ? 0.62 : b.length < 3 ? 0.8 : 0.92) + (asks && k.length > 1 ? 0.05 : 0)); };
    const mass = (b) => core(b).reduce((a, i) => a + wt(head(b[i])), 0), full = mass(ws) || 1, part = (b) => 0.74 + 0.26 * Math.min(1, 2.2 * mass(b) / full);
    if (bits.length > 1) for (const b of bits) weighUp(b, topic, found, votes, size(b) * part(b) * (bits.some(asks) && !asks(b) ? 0.78 : b === bits[0] && /^(ok|yes|no|right|lol|wow|good|sure|i know|i see|that is good|that is nice|thanks)\b/.test(b.join(' ')) && b.length < 6 ? 0.8 : 1));
    // and a long line with no stops in it: try it from each word a question might begin at
    if (ws.length > 9) { const at = ws.map((w, i) => i).filter((i) => i && (/^(what|who|why|how|where|when)$/.test(ws[i]) || (/^(do|are|can|would|have|will|did|is|should)$/.test(ws[i]) && /^(you|i|it|he|she|they|we)$/.test(ws[i + 1] || '')) || (/^(i|my|he|she|we|it|they)$/.test(ws[i]) && !/^(do|are|can|would|have|will|did|is|should|and)$/.test(ws[i - 1])))); for (const i of at.slice(0, 8)) { const b = ws.slice(i, i + 9); if (b.length > 2) { weighUp(b, topic, found, votes, 0.93 * K.tail * part(b)); weighUp(b.slice(0, 5), topic, found, votes, 0.86 * K.tail * part(b)); } } }
    // what the two of them have been on about: words of the last cards, of his last reply and of the line before
    if (last || was) {
      const ctx = new Map(), add = (x, v) => { if (wt(x) >= 1.6 && !(ctx.get(x) >= v)) ctx.set(x, v); };
      [last, ...back2].forEach((r, i) => { const c = r && byId.get(String(r).split('>')[0].replace(/\.\d+$/, '')); if (!c || c.act === 'pool') return; about(c, ['x'], 1); for (const [x, v] of share.get(c.i)) if (v > 0.2) add(x, [1, 0.6, 0.4][i] || 0.3); });
      for (const w of open(was, fix)) add(head(w), 0.9); for (const w of open(mine)) add(head(w), 0.55);
      const own = core(ws).map((i) => head(ws[i])), heavy = own.filter((x) => wt(x) >= 1.9 && !ctx.has(x)), dep = heavy.length === 0 ? 1 : ws.length < 5 ? 0.55 : /^(it|he|she|they|that|but|and|in|on|by|for|with|because|so|this|those)$/.test(ws[0]) ? 0.5 : 0.25;
      if (ctx.size) for (const [i, v] of found) { const c = cards[i]; about(c, ['x'], 1); const m = share.get(i); let a = 0; for (const [x, k] of ctx) { const s = m.get(x); if (s) a += k * Math.min(1, 4 * s) * wt(x); } a = Math.min(1, a / 3);
        let foreign = 0; for (const [x, s] of m) if (s > 0.3 && wt(x) >= 2 && !own.includes(x)) { foreign = 1; break; }
        v.s += 0.24 * dep * a; if (dep > 0.5 && !a && foreign) v.s *= v.s >= 1.45 ? (ws.length < 4 && !/\?/.test(text) ? 0.6 : 0.88) : 0.8; }
    }
    if (last) for (const [i, v] of found) if (/^(n_he_is|v3_mum_family_do)$/.test(cards[i].id) && v.s < 0.62) v.s = 0.2;
    for (const [i, v] of found) { const id = cards[i].id; if (/^(v2_family_gone|v3_sad_died)$/.test(id) && !/\b(gone|died|dead|dying|die|lost|lose|losing|pass\w*|death|buried|funeral|away|left)\b/i.test(text)) v.s = 0; else if (id === 'l_im_child' && /^(he|she|they|my|our)$/.test(ws[0])) v.s = 0; else if (id === 't1_fraction_half' && /\bhalf (past )?\w+$/i.test(text) && /\b(its|it's|at|now|past)\b/i.test(text)) v.s = 0; else if (id === 'v1_age_me' && /\b(been|doing|job|work\w*|years a)\b/i.test(text)) v.s *= 0.5; }
    if (was && !/\?/.test(was) && ws.length < 4 && /^(i|he|she|it|they|we) (was|did|do|am|is|are|were|has|have|had|can|will|would)( not)?$/.test(ws.join(' '))) for (const v of found.values()) v.s *= 0.3;
    if (!/knock/i.test(was + mine)) for (const [i] of found) if (cards[i].id === 'v9_knock_reply') found.delete(i);
    // four words or fewer that fit nothing: try them on the end of what they said before
    const scrap = was && !back && ws.length < 5 && /^(in|at|on|by|for|with|from|to|next|last|because|about|after|until|every)$/.test(/^(and|or|but|only|just|mainly|mostly)$/.test(ws[0]) ? ws[1] : ws[0]) && !/\?/.test(text); if (scrap) for (const v of found.values()) if (v.s < 1.45) v.s *= 0.75;
    if (was && core(ws).length < 5 && !back && ![...found.values()].some((v) => v.s > 0.8)) { const w0 = open(was, fix); if (w0.length > 2 && w0.length < 14) weighUp([...w0, ...ws], topic, found, votes, scrap ? 0.85 : 0.72); }
    // the word the whole line hangs on: a card that has never heard of it is a bluff
    if (K.key) { const own = core(ws).map((i) => head(ws[i])).filter((x, i, a) => a.indexOf(x) === i && wt(x) >= 1.5).sort((a, b) => wt(b) - wt(a)); if (own.length) { const keys = own.filter((x) => wt(x) > 0.8 * wt(own[0])); for (const [i, v] of found) { if (v.s >= 0.97 || v.x) continue; const c = cards[i]; about(c, ['x'], 1); const m = share.get(i), L = c.says.length + c.slots.length; let miss = 0; for (const x of keys) { let s = m.get(x) || 0; if (hide >= 0 && P[hide].c === i) s -= 1 / L; if (s > 0.001) continue; let b = 0; for (const y of m.keys()) { const n = close(x, y); if (n > b) b = n; } miss += 1 - Math.min(1, b); } v.s *= 1 - K.key * miss / keys.length; } } }
    const top = [...found].map(([c, v]) => ({ ...v, c: cards[c] })).filter((g) => g.s > 0.3).sort((a, b) => b.s - a.s).slice(0, 6);
    if (!/\?/.test(text) && !ASK.test(ws[0])) for (const g of top) if (/^facts?$/.test(g.c.topic) && g.s < 0.8) g.s *= 0.75; top.sort((a, b) => b.s - a.s); const plain = core(ws).map((i) => head(ws[i])), shown = (s) => Math.round(100 * (s >= 1.45 ? 1 : s > 0.9 ? 0.9 + (s - 0.9) * 0.16 : s)), guesses = top.map((g) => [shown(g.s), g.c.id, g.c.topic, g.c.act, fill(suited(g.c, plain), g.x)]).filter((g) => g[4].length);
    if (back && !(guesses.length && guesses[0][0] >= 95 && back.s < 0.85 && ws.length > 4) && (yesno.has(ws.join(' ')) || !guesses.length || guesses[0][0] < 100 || back.s > 0.88 || (ws.length < 5 && back.s > 0.6))) guesses.unshift([Math.min(100, Math.round((back.s + 0.06) * 100)), back.id, back.topic, 'answers', back.replies]);
    let act = '', sure = 0, all = 0; for (const [a, v] of votes) { all += v; if (v > sure) { sure = v; act = a; } }
    const [f, n] = feeling(ws), T = thingIn(ws), ask = /\?/.test(text) || /^(what|who|why|how|where|when|which|do|does|did|is|are|am|can|could|will|would|should|have|has)$/.test(ws[core(ws)[0]] || '');
    const kind = (yesno.get(ws.join(' ')) || yesno.get(core(ws).map((i) => ws[i]).join(' ')) || [''])[0];
    return [guesses, act, Math.round(100 * Math.min(1, sure / (all || 1)) * Math.min(1, Math.min(1, top[0]?.s || 0) * 1.4)), T ? T[1] : '', T ? T[0].remarks : [], f, n, echo(ws, text), ask, kind];
  }
  function lab(many) {
    let seed = 5; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, kin = new Map(), join = (a, b) => { if (!kin.has(a)) kin.set(a, new Set()); kin.get(a).add(b); };
    for (const l of whole.values()) if (l.length > 1) for (const a of l) for (const b of l) join(P[a].c, P[b].c);
    let n = 0, top1 = 0, top3 = 0; const bins = {}; while (n < many) { const i = Math.floor(rnd() * P.length), p = P[i]; if (p.h.length < 3 || cards[p.c].act === 'pool' || whole.get(p.h.join(' ')).length > 1) continue; n++; hide = i; const g = hear(p.t, '')[0], ok = (x) => x && (x[1] === cards[p.c].id || kin.get(p.c)?.has(byId.get(x[1])?.i)); if (ok(g[0])) top1++; if (g.slice(0, 3).some(ok)) top3++; const b = g[0] ? Math.floor(g[0][0] / 10) * 10 : 0; (bins[b] ||= [0, 0])[0]++; if (ok(g[0])) bins[b][1]++; } hide = -1;
    return { top1: +(100 * top1 / n).toFixed(1), top3: +(100 * top3 / n).toFixed(1), bins: Object.entries(bins).map(([b, [a, o]]) => `${b}:${o}/${a}`).join(' ') };
  }
  const lines = (name, x) => { const c = byId.get(String(name)); return c ? fill(c.replies, x ? String(x) : '') : []; };
  return { lab, hear, lines, knows, stem, head, canon: (t) => core(open(t, fix)).map((i) => head(open(t, fix)[i])), stats: { cards: cards.length, says: N, slots: slots.length, things: D.things.length } };
}
