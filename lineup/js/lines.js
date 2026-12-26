// Line-up: everything somebody can say, set out one at a time: each greeting, each remark in passing, each answer (and every other way they have of
// giving it), each step of their story, and what they say to each reply you could make, however deep it goes. And the moments they're for, in plain words.
import { holds, parseLine, TAG } from '/carriage/js/talk.js';
import { list } from '/carriage/js/util.js';
import { WHO } from '/carriage/js/cast-day.js';

export const KIND = { greet: 'Greeting', bark: 'In passing', topic: 'You can ask', beat: 'Their story' };
export const TRIGGER = { near: 'when you come close', enter: 'when you come in', arrive: 'when they get where they were going', sit: 'when you sit down by them', leave: 'when you walk off', invite: 'when they set off somewhere', follow: 'when you follow them', wake: 'when you wake them', idle: 'after a quiet while', aside: 'to somebody else' };

// An item: { key, kind, entry, node, trigger, ask, say: [sentences], way (1 of `ways`), depth (0, or how many replies in), group }
export function linesOf(one) {
  const out = [], push = (o) => { o.n = out.length; o.text = o.say.map((s) => parseLine(s).text).join(' '); o.low = ((o.ask || '') + ' ' + o.text + ' ' + o.key).toLowerCase(); out.push(o); return o; };
  function node(entry, n, key, depth, before) {
    const ways = [n.reply || 'Mm.', ...(n.alt || [])];
    ways.forEach((w, i) => push({ key: key + (i ? '~' + i : ''), kind: entry.kind, entry, node: n, ask: n.ask || null, say: list(w), way: i + 1, ways: ways.length, depth, before }));
    (n.choices || []).forEach((c, i) => node(entry, c, key + '>' + i, depth + 1, list(n.reply || '').join(' ')));
  }
  for (const kind of ['greet', 'beat', 'topic', 'bark']) for (const e of one.lines[kind]) {
    if (kind === 'greet' || kind === 'bark') push({ key: e.id, kind, entry: e, node: e, trigger: e.trigger, ask: null, say: list(e.say), way: 1, ways: 1, depth: 0 });
    else node(e, e, e.id, 0, null);
  }
  // to know a line again when it's said in a real conversation
  const said = new Map(), passed = new Map(), key = (l) => l.join('\n');
  for (const o of out) { if (o.kind === 'bark') { if (!passed.has(o.text)) passed.set(o.text, o); } else if (!said.has(key(o.say))) said.set(key(o.say), o); }
  one.find = (l) => said.get(key(l)) || (one.lines.bark.length && out.find((o) => o.kind === 'bark' && key(o.say) === key(l))) || null; one.findBark = (t) => passed.get(t) || null;
  one.items = out; return out;
}
// would the game think of this line just now? (some only come up by luck: here they always might)
export function fits(item, S) {
  const free = (w) => { if (!w || w.chance === undefined) return w; const { chance, ...rest } = w; return rest; };
  return holds(free(item.entry.when), S) && (item.depth === 0 || holds(free(item.node.when), S));
}

// ---------- in plain words ----------
export const PLACE = { own: 'their own cabin', dining: 'the dining car', luggage: 'the luggage car', corridor: 'on their way somewhere', writing: 'the writing room', lounge: 'the lounge', mess: 'the crew mess', library: 'the library', crewcar: 'the crew car', rear: 'the back of the train',
  bar: 'the bar', vestibule: 'between two cars', cards: 'the card room', galley: 'the galley', fitness: 'the fitness car', sauna: 'the sauna', sleepers: 'the sleepers\' corridor', suites: 'the suites\' corridor', piano: 'the piano lounge', games: 'the games car', laundry: 'the laundry',
  shuffle: 'the shuffleboard', spa: 'the spa', shower: 'the showers', relax: 'the relaxation room', steam: 'the steam room', compartment: 'your compartment', bedroom: 'your bedroom', ensuite: 'your bathroom', yours: 'your door' };
export const place = (p) => PLACE[p] || p;
export const YOU = { gameboy: 'you\'re holding the Game Boy', book: 'you\'re carrying a book', food: 'you\'re holding food or a drink', wet: 'you\'re wet from the shower', fast: 'you\'re making time go fast', with: 'you\'re sitting with them', following: 'you\'ve been following them',
  away_long: 'you\'ve been away for hours', just_woke: 'you\'ve only just woken', with_june: 'June is with you', crouching: 'you\'re crouching', sitting: 'you\'re sitting', standing: 'you\'re standing', drunk: 'you\'re drunk', tipsy: 'you\'re tipsy', merry: 'you\'re merry', tired: 'you\'re tired', running: 'you\'re running', spent: 'you\'re worn out' };
export const clock = (h) => { const m = Math.round(((h % 24) + 24) % 24 * 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const who = (id) => (id === 'june' ? 'June' : (WHO[id] || { name: id }).name), or = (v, f = (x) => x) => { const a = list(v).map(f); return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1]; }, and = (v, f = (x) => x) => list(v).map(f).join(' and ');
const range = (r) => (typeof r === 'number' ? String(r) : r.min !== undefined && r.max !== undefined ? (r.min === r.max ? r.min : `${r.min} to ${r.max}`) : r.min !== undefined ? `${r.min} or more` : `${r.max} or less`);
const plain = (s) => String(s).replace(/^k_/, '').replace(/_/g, ' ');
const WORDS = {
  place: (v) => 'in ' + or(v, place), act: (v) => 'doing: ' + or(v, plain), to: (v) => 'going to ' + or(v, place), time: (v) => 'in the ' + or(v), hour: ([a, b]) => `between ${clock(a)} and ${clock(b)}`, weekday: (v) => 'on a ' + or(v), weather: (v) => 'weather: ' + or(v), tunnel: (v) => (v ? 'in a tunnel' : 'not in a tunnel'),
  day: (v) => 'day ' + range(v), close: (v) => 'closeness ' + range(v), stage: (v) => 'story step ' + range(v), outcome: (v) => 'story ended: ' + or(v, plain), flag: (v) => 'after: ' + and(v, plain), not: (v) => 'not after: ' + or(v, plain), seen: (v) => 'once you\'ve heard ' + and(v), unseen: (v) => 'before you\'ve heard ' + or(v),
  later: (v) => 'on a later day than ' + or(v), with: (v) => 'with ' + or(v, who) + ' there', june: (v) => 'June\'s story: ' + story(v), other: (v) => list(v).map((o) => `${who(o.who)}'s story: ${story(o)}`).join('; '), you: (v) => and(v, (y) => YOU[y] || y), chance: (v) => `${Math.round(v * 100)}% of the time`,
};
const story = (o) => [o.stage !== undefined && 'step ' + range(o.stage), o.outcome !== undefined && 'ended ' + or(o.outcome, plain)].filter(Boolean).join(', ') || 'any';
export const when = (w) => Object.entries(w || {}).filter(([k]) => WORDS[k]).map(([k, v]) => WORDS[k](v));
export function changes(n) {
  const o = []; if (n.close) o.push(`closeness ${n.close > 0 ? '+' : ''}${n.close}`); if (n.stage !== undefined) o.push(`story goes to step ${n.stage}`); if (n.outcome) o.push(`story ends: ${plain(n.outcome)}`);
  if (n.set) o.push('remembered: ' + Object.keys(n.set).map(plain).join(', ')); return o;
}
// what a person's lines ask about, to give the page something to choose from
export function asked(one) {
  const flags = new Set(), outcomes = new Set(), weather = new Set(['clear', 'fair']), you = new Set(), stages = new Set([0]);
  const look = (n) => { const w = n.when || {}; for (const f of [...list(w.flag ?? []), ...list(w.not ?? [])]) flags.add(f); for (const f of Object.keys(n.set || {})) flags.add(f); if (n.outcome && typeof n.outcome === 'string') outcomes.add(n.outcome); for (const o of list(w.outcome ?? [])) outcomes.add(o);
    for (const q of list(w.weather ?? [])) weather.add(q); for (const y of list(w.you ?? [])) you.add(y); if (typeof n.stage === 'number') stages.add(n.stage); if (typeof w.stage === 'number') stages.add(w.stage); else if (w.stage) for (const s of [w.stage.min, w.stage.max]) if (s !== undefined) stages.add(s); for (const c of n.choices || []) look(c); };
  for (const k of Object.keys(one.lines)) for (const e of one.lines[k]) look(e);
  return { flags: [...flags].sort(), outcomes: [...outcomes].filter((o) => o !== 'undecided').sort(), weather: [...weather], you: [...you], stages: [...stages].filter((s) => s < 90).sort((a, b) => a - b) };
}
export { TAG, parseLine };
