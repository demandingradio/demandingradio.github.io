// A copy, made by phone.mjs in the llm dev folder. Don't edit it here.
// Carriage: the old computer's spell word. Given a word, or a line of words, it puts right the ones it doesn't know
// by finding the nearest one it does, counting the slips people really make (two letters swapped, one doubled or
// dropped, the key next door, one vowel for another) as smaller than other differences. A good word changed is much
// worse than a typo missed, so when it isn't sure it leaves the word as it was typed, short words above all.
//   spell('i cant beleive it')        -> 'i can\'t believe it'
//   spell('the adelade train', ['adelaide'])   with more words it should know
// The dictionary is ../computer/words.js: WORDS can be offered as corrections, commonest first; the rest are only known.
import { WORDS, NAMES, RARE } from './words.js';

const LIST = WORDS.split(' '), RANK = new Map(LIST.map((w, i) => [w, i])), MODERN = new Set(NAMES.split(' ')), KNOWN = new Set([...MODERN, ...RARE.split(' ')]);
const LONGEST = 3000, TRIES = 200;   // how much of a long text it reads, and how many odd words it will look up in one go
// which letters a word has, as bits: a quick way to pass over words that can't be near
const bits = (w) => { let m = 0; for (let i = 0; i < w.length; i++) { const c = w.charCodeAt(i) - 97; if (c >= 0 && c < 26) m |= 1 << c; } return m; };
const BITS = Int32Array.from(LIST, bits), BYLEN = [];
LIST.forEach((w, i) => (BYLEN[w.length] ||= []).push(i));
const count = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
// what one letter for another costs: least for a vowel for a vowel, the key next door, or two that sound alike
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], AT = {};
KEYS.forEach((row, y) => [...row].forEach((c, x) => { AT[c] = [x + y * 0.4, y]; }));
const nextDoor = (x, y) => !!(AT[x] && AT[y]) && Math.hypot(AT[x][0] - AT[y][0], AT[x][1] - AT[y][1]) < 1.5;
const ALIKE = ['ck', 'cs', 'sz', 'gj', 'dt', 'kq', 'mn', 'fv', 'vw', 'bp'], alike = (x, y) => ALIKE.includes(x < y ? x + y : y + x);
const ABC = 'abcdefghijklmnopqrstuvwxyz\'', SUB = new Float32Array(27 * 27);
for (let i = 0; i < 27; i++) for (let j = 0; j < 27; j++) {
  const x = ABC[i], y = ABC[j];
  SUB[i * 27 + j] = i === j ? 0 : 'aeiouy'.includes(x) && 'aeiouy'.includes(y) ? 0.75 : nextDoor(x, y) || alike(x, y) ? 0.8 : 1.7;
}
const code = (c) => (c === '\'' ? 26 : c.charCodeAt(0) - 97);
// slips people really make, and words that are real but hardly ever what's meant
const APOS = { dont: 'don\'t', cant: 'can\'t', wont: 'won\'t', didnt: 'didn\'t', doesnt: 'doesn\'t', isnt: 'isn\'t', arent: 'aren\'t', wasnt: 'wasn\'t', werent: 'weren\'t', couldnt: 'couldn\'t', wouldnt: 'wouldn\'t', shouldnt: 'shouldn\'t', hasnt: 'hasn\'t', havent: 'haven\'t', hadnt: 'hadn\'t', mustnt: 'mustn\'t', im: 'i\'m', ive: 'i\'ve', youre: 'you\'re', youve: 'you\'ve', youll: 'you\'ll', theyre: 'they\'re', theyve: 'they\'ve', theyll: 'they\'ll', weve: 'we\'ve', itll: 'it\'ll', thats: 'that\'s', whats: 'what\'s', wheres: 'where\'s', hows: 'how\'s', whos: 'who\'s', theres: 'there\'s', shes: 'she\'s', hes: 'he\'s', oclock: 'o\'clock' };
const TYPOS = Object.fromEntries(`teh:the hte:the adn:and nad:and waht:what wat:what wht:what yuo:you yoo:you taht:that thta:that jok:joke jokr:joke pome:poem poen:poem writ:write wirte:write
  wether:weather wheather:weather wnat:want abotu:about abuot:about becuase:because becasue:because cna:can thier:their recieve:receive freind:friend frend:friend hwo:how hw:how wich:which whcih:which
  tiem:time wher:where hepl:help halp:help plase:please thnaks:thanks helo:hello hellow:hello favrit:favourite fav:favourite somthing:something somthin:something intresting:interesting
  definately:definitely seperate:separate evrything:everything tomorow:tomorrow tommorow:tomorrow yestarday:yesterday rember:remember remeber:remember knwo:know konw:know liek:like jsut:just agian:again
  peom:poem stroy:story recipie:recipe lihgts:lights ligths:lights brite:bright sory:sorry sry:sorry nite:night sevn:seven twleve:twelve
  definatly:definitely definitly:definitely becos:because becoz:because becouse:because befor:before happend:happened fourty:forty nineth:ninth wensday:wednesday febuary:february tounge:tongue
  anwser:answer awnser:answer collegue:colleague parliment:parliament enuf:enough wierd:weird wen:when skool:school shood:should cood:could minits:minutes minuts:minutes nesessary:necessary
  neccesary:necessary fotos:photos foto:photo buisness:business bizness:business beutiful:beautiful buetiful:beautiful sumthing:something evry:every nuthing:nothing peeple:people gaurd:guard
  choclate:chocolate restraunt:restaurant vacume:vacuum rythm:rhythm rythym:rhythm foreward:forward garantee:guarantee gaurantee:guarantee
  accidently:accidentally incidently:incidentally heros:heroes greatful:grateful artical:article athiest:atheist suprized:surprised suprised:surprised ninty:ninety ecstacy:ecstasy futher:further`.split(/\s+/).map((p) => p.split(':')));
// two words run together
for (const p of 'a lot,thank you,in front,as well,at least,each other,in case,of course,ice cream,high school,at all,even though,a bit,a few,kind of,sort of,right now,so much,too much,no one,in the,on the,of the,to the,for the,and the,at the,is the,do you,are you,can you,if you,will you,have you,is it,it is,i am,i have,i was,i want,i think,i know,what is,this is,to be'.split(',')) TYPOS[p.replace(' ', '')] = p;

let A = new Float32Array(64), B = new Float32Array(64), C = new Float32Array(64);
// how far apart two words are, in slips; gives up once it's past max
function apart(a, b, max) {
  const n = a.length, m = b.length; if (m > 60) return 99;
  let two = A, one = B, row = C, last = 0; for (let j = 0; j <= m; j++) one[j] = j * 0.95;
  for (let i = 1; i <= n; i++) {
    const x = a[i - 1], cx = code(x) * 27; row[0] = i * 0.95; let low = row[0];
    for (let j = 1; j <= m; j++) {
      const y = b[j - 1];
      let v = one[j - 1] + SUB[cx + code(y)];
      // a letter too many (less if it doubles its neighbour, or is a spare e on the end), or one left out
      const extra = one[j] + (x === a[i - 2] || x === a[i] || (i === n && x === 'e') ? 0.65 : 0.95); if (extra < v) v = extra;
      const gone = row[j - 1] + (y === b[j - 2] || y === b[j] ? 0.65 : 0.95); if (gone < v) v = gone;
      if (i > 1 && j > 1 && x === b[j - 2] && a[i - 2] === y && two[j - 2] + 0.7 < v) v = two[j - 2] + 0.7;
      if (x === 'f' && y === 'h' && j > 1 && b[j - 2] === 'p' && one[j - 2] + 0.7 < v) v = one[j - 2] + 0.7;   // elefant
      row[j] = v; if (v < low) low = v;
    }
    if (low > max && last + 0.7 > max) return 99;   // the row before counts too: the next two letters may be swapped
    last = low;
    const t = two; two = one; one = row; row = t;
  }
  return one[m];
}
// for short words, where nearly everything is near something: one slip of the fingers, or 99
function slip(a, b) {
  const n = a.length, m = b.length; let i = 0; while (i < n && i < m && a[i] === b[i]) i++;
  if (n === m) {
    if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return 0.5;
    return a.slice(i + 1) === b.slice(i + 1) && nextDoor(a[i], b[i]) ? 0.8 : 99;
  }
  if (n === m + 1) return i && a[i] === a[i - 1] && a.slice(i + 1) === b.slice(i) ? 0.5 : 99;
  return m === n + 1 && a.slice(i) === b.slice(i + 1) ? (i && b[i] === b[i - 1] ? 0.5 : i ? 0.7 : 0.8) : 99;
}
// how common a word must be to be offered for a short one, by length; and if it's only a letter swapped, or doubled or not
const COMMON = [0, 0, 0, 250, 900, 3000], EASY = [0, 0, 0, 2000, 3000, 6000];
const FAR = (n) => (n < 8 ? 1.35 : n < 10 ? 1.65 : 2);   // how many slips a longer one may have
function nearestKnown(w, extra, name) {
  const n = w.length, short = n < 6, mine = bits(w); let best = null, bs = 99;
  if (name && short) return null;   // a capital in the middle of a line is most likely somebody's name
  const max = name ? 0.8 : FAR(n);
  const tryOne = (q, qbits, rank) => {
    // an ending more or less isn't a slip anybody can be sure of
    if (q.startsWith(w) ? /^(?:e?s|ly|e?r|e?d)$/.test(q.slice(n)) && (q[n] !== 'd' || w.endsWith('e')) : w.startsWith(q) && /^[sy]$/.test(w.slice(q.length)) && !q.endsWith(w[n - 1])) return;
    if (short ? rank > EASY[n] : Math.max(count(mine & ~qbits), count(qbits & ~mine)) * 0.75 - 0.2 > max) return;
    const more = (q[0] === w[0] ? 0 : 0.5) + Math.log10(rank + 10) * 0.12, d = short ? slip(w, q) : apart(w, q, Math.min(max, bs - more));
    if (d > max || (q[0] !== w[0] && d > 0.75) || (short && ((d > 0.5 && rank > COMMON[n]) || (d > 0.7 && n < 5 && rank > 150)))) return;   // the first letter's hardly ever wrong
    if (d + more < bs) { bs = d + more; best = q; }
  };
  const reach = short || max < 1.3 ? 1 : 2;
  for (let m = n - reach; m <= n + reach; m++) for (const i of BYLEN[m] || []) { if (short && i > EASY[n]) break; tryOne(LIST[i], BITS[i], i); }
  if (extra) for (const q of extra) if (Math.abs(q.length - n) <= reach) tryOne(q, bits(q), 500);
  return best;
}
// a word it knows with an ending on: hashtags, googling, vaped, podcaster. The commonest words' endings are all in the
// dictionary already, so an ending on one of those that isn't there is a slip (thes, goed).
function ending(l, has) {
  const stem = (s, least = 3) => s.length >= least && has(s) && !(RANK.get(s) < 600);
  const soft = /(?:[sxz]|ch|sh)$/, y = /[^aeiou]y$/;
  const s = l.endsWith('s') && !l.endsWith('ss') ? l.slice(0, -1) : '';
  let ok = false;
  if (s) ok = (!soft.test(s) && !y.test(s) && !(s.endsWith('o') && has(s + 'es')) && (stem(s) || ending(s, has))) || (s.endsWith('e') && /(?:[sxzo]|ch|sh)$/.test(s.slice(0, -1)) && stem(s.slice(0, -1))) || (s.endsWith('ie') && stem(s.slice(0, -2) + 'y'));
  if (!ok) for (const [e, least] of [['ed', 3], ['ing', 3], ['er', 4], ['ly', 4]]) if (l.endsWith(e)) {
    const b = l.slice(0, -e.length);
    if (e === 'ly') ok = (!/(?:ll|ic|[^aeiou]le|y)$/.test(b) && stem(b, 4)) || (b.endsWith('i') && stem(b.slice(0, -1) + 'y', 4)) || (b.endsWith('b') && stem(b + 'le', 4));
    else ok = (!/e$/.test(b) && !(e !== 'ing' && y.test(b)) && !/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(b) && stem(b, least))   // reheat-ed
      || (!/[aeo]$/.test(b) && stem(b + 'e', least)) || (/ee$/.test(b) && stem(b, least))   // vap-ing
      || (/[aeiou]([^aeiouwxy])\1$/.test(b) && stem(b.slice(0, -1), least))   // scam-med
      || (e !== 'ing' && b.endsWith('i') && stem(b.slice(0, -1) + 'y', least));
  }
  if (!ok) return false;
  // but not when it's a better known word with a letter wrongly doubled, not doubled or left out, or an e left in: stoped, comming, techer, comeing
  for (let i = 1; i < l.length; i++) {
    if (l[i] === l[i - 1] && RANK.has(l.slice(0, i) + l.slice(i + 1))) return false;
    if (l[i] !== l[i - 1] && RANK.has(l.slice(0, i) + l[i - 1] + l.slice(i))) return false;
  }
  for (let i = 1; i < l.length; i++) for (const c of 'abcdefghijklmnopqrstuvwxyz') if (RANK.get(l.slice(0, i) + c + l.slice(i)) < 2500) return false;
  return !RANK.has(l.replace(/e(ing|ly)$/, '$1')) || !/e(ing|ly)$/.test(l);
}
const ROMAN = /^m*(?:c[md]|d?c{0,3})(?:x[cl]|l?x{0,3})(?:i[xv]|v?i{0,3})$/;
// put back the capitals it was typed with
const dress = (w, out) => (w.length > 1 && w === w.toUpperCase() ? out.toUpperCase() : w[0] !== w[0].toLowerCase() ? out[0].toUpperCase() + out.slice(1) : out);
const seen = new Map();
// the word put right, in small letters, or null to leave it be. name: it has a capital, part way through a line
function better(l, extra, memory, name) {
  if (Object.hasOwn(APOS, l)) return APOS[l];
  if (Object.hasOwn(TYPOS, l) && !extra?.has(l)) return TYPOS[l];
  const has = (q) => RANK.has(q) || KNOWN.has(q) || !!extra?.has(q);
  if (has(l) || l.length < 3 || ROMAN.test(l)) return null;
  // sooooo, helllooooo: try every stretched run as one letter or two
  if (/(.)\1\1/.test(l)) {
    let tries = ['']; for (const part of l.split(/((.)\2{2,})/).filter((_, i) => i % 3 !== 2)) tries = /^(.)\1{2,}$/.test(part) ? (tries.length < 32 ? tries.flatMap((t) => [t + part[0] + part[0], t + part[0]]) : tries.map((t) => t + part[0])) : tries.map((t) => t + part);
    tries = tries.filter((q) => q.length > 1); const hit = tries.find((q) => RANK.get(q) < 3000) ?? tries.find((q) => MODERN.has(q)) ?? tries.find((q) => RANK.has(q)) ?? tries.find((q) => has(q) || Object.hasOwn(TYPOS, q));
    return hit === undefined ? null : TYPOS[hit] ?? hit;
  }
  if (l.length > 30) return null;
  // somebody's: put the somebody right
  if (l.endsWith('\'s')) { const s = l.slice(0, -2), out = s.length > 2 && !s.includes('\'') ? better(s, extra, memory, name) : null; return out && !out.includes('\'') ? out + '\'s' : null; }
  const key = name ? '^' + l : l;
  if (!memory.has(key)) {
    let out = null;
    const root = (q) => RANK.has(q) || MODERN.has(q) || (q.length > 6 && KNOWN.has(q)) || !!extra?.has(q);
    if (!ending(l, root)) {
      const y = l.match(/^(.*[^aeiou])y(s|ed)$/);   // grocerys, tryed
      out = y && RANK.has(y[1] + 'y') ? y[1] + 'ie' + (y[2] === 's' ? 's' : 'd') : nearestKnown(l, extra, name);
    }
    if (memory.size > 4000) memory.clear();
    memory.set(key, out);
  }
  return memory.get(key);
}
export function spellWord(w, extra, memory = extra ? new Map() : seen, name = false) {
  const l = w.toLowerCase().replace(/\u2019/g, '\'');
  if (!/^[a-z']+$/.test(l)) return w;
  // quote marks round it, and the drivers' room; but not goin' or 'tis
  const [, a, core, z] = l.match(/^('*)(.*?)('*)$/); if (!core || ((a || z) && (RANK.has(l) || KNOWN.has(l))) || (z && core.endsWith('in') && RANK.has(core + 'g'))) return w;
  const typed = w.slice(a.length, w.length - z.length);
  // capitals in the middle (iPhone, McDonald), and short words all in capitals (RSPCA), are meant
  if ((/[a-z][A-Z]/.test(typed) || (core.length < 6 && core.length > 1 && typed === typed.toUpperCase())) && !Object.hasOwn(TYPOS, core) && !Object.hasOwn(APOS, core)) return w;
  const out = better(core, extra, memory, name && typed !== typed.toUpperCase());
  return out === null || out === core ? w : w.slice(0, a.length) + dress(typed, out) + w.slice(w.length - z.length);
}
const sets = new WeakMap(); let line = null;
// the other words it was given, as a set, made again only when they've changed
function others(more) {
  if (!Array.isArray(more)) { const t = String(more); if (line?.t !== t) line = { t, s: new Set(t.toLowerCase().split(/\s+/)), memory: new Map() }; return line; }
  let c = sets.get(more);
  if (!c || c.was.length !== more.length || c.was.some((q, i) => q !== more[i])) { c = { was: more.slice(), s: new Set(more.map((q) => String(q).toLowerCase())), memory: new Map() }; sets.set(more, c); }
  return c;
}
// text: a word or a line of them; more: other words it should take as right (names, places)
export function spell(text, more) {
  const c = more && more.length ? others(more) : null, extra = c ? c.s : null, memory = c ? c.memory : seen;
  text = String(text); let end = text.length, odd = 0;
  // a very long text: put the first part right, up to the end of a word, and leave the rest as it is
  if (end > LONGEST) { end = LONGEST; while (end && !/\s/.test(text[end])) end--; }
  const part = text.slice(0, end);
  return part.replace(/\S+/g, (chunk, at) => (/@|:\/\/|^www\./i.test(chunk) ? chunk : chunk.replace(/[\p{L}\d'\u2019]+/gu, (w, i) => {
    if (odd >= TRIES) return w;
    const name = at + i > 0 && /^[A-Z]/.test(w) && !/[.!?:\n][\s"'()]*$/.test(part.slice(Math.max(0, at + i - 8), at + i)) && /[^\s"'(]/.test(part.slice(0, at + i));
    const l = w.toLowerCase(); if (!RANK.has(l) && !KNOWN.has(l)) odd++;
    return spellWord(w, extra, memory, name);
  }))) + text.slice(end);
}
