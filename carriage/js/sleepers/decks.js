// Forty Winks: decks. A deck's thirty cards from two of the five lines at most, no more than two of any (one of a secret, or of somebody's own).
import { ALL, CARDS } from './cards.js';
export const SIZE = 30, LIMIT = (id) => (CARDS[id].rare >= 3 ? 1 : 2);
// the five you're offered to begin with: two lines each, only ordinary cards and a few vivid ones
export const FIRSTS = [
  { name: 'The Stokers', lines: 'EI', about: 'Quick fires and heavy iron. Go straight at them.' }, { name: 'High Tide', lines: 'TI', about: 'Hold on, heal up, and outlast them.' }, { name: 'Lamps and Wings', lines: 'ME', about: 'Small things in great numbers, over their heads.' },
  { name: 'The Deep End', lines: 'TM', about: 'Slippery. Send their dreams home and swim past.' }, { name: 'The Empty House', lines: 'HM', about: 'Things leave, and leave something behind.' } ];
const n0 = (L, id) => L.filter((x) => x === id).length;
const roll = (seed) => { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hash = (s) => [...s].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7);
// how many it wants at each cost, 1 to 7 and over: a good deck starts early and ends late (that's for a deck of nothing but dreams: seven tenths of it is
// what the dreams are held to, and the rest of the deck is whatever else it carries)
const CURVE = [4, 7, 7, 6, 4, 2, 0], MOST = { charm: 3, signal: 2, alarm: 4, fixture: 3 };
// want(card): how keen this deck is on it, 0 to 1 (what it's keenest on goes in first, up to lead of them); curve and most: its own shape; must: cards it always carries
export function build(lines, { seed = 1, rare = 0, own = null, skill = 1, noises = 11, want = null, curve = CURVE, most = MOST, must = [], lead = 12 } = {}) {
  const R = roll(seed), P = ALL.filter((c) => lines.includes(c.line) && c.rare <= rare && c.rare < 4), deck = own ? [own] : [], n = {}, by = Array(7).fill(0); let loud = 0; const kinds = {}, dc = curve.map((x) => Math.round(x * 0.7)), full = (c) => !c.noise && by[slot(c)] >= dc[slot(c)], slot = (c) => Math.min(7, Math.max(1, c.cost)) - 1;
  for (const id of must) if (CARDS[id] && (n0(deck, id) < LIMIT(id)) && deck.length < SIZE) deck.push(id);
  for (const id of deck) { const c = CARDS[id]; n[id] = (n[id] || 0) + 1; if (!c.noise) by[slot(c)]++; if (c.noise) loud++; kinds[c.type] = (kinds[c.type] || 0) + 1; }
  const add = (c) => { deck.push(c.id); n[c.id] = (n[c.id] || 0) + 1; if (!c.noise) by[slot(c)]++; if (c.noise) loud++; kinds[c.type] = (kinds[c.type] || 0) + 1; }, room = (c) => (n[c.id] || 0) < LIMIT(c.id) && !(c.noise && loud >= noises) && (kinds[c.type] || 0) < (most[c.type] ?? 99);
  // its favourites first, two of each where it may, without crowding any one cost
  if (want) { const F = P.filter((c) => want(c) >= 0.95).map((c) => [R(), c]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); let led = 0; for (const c of F) for (let j = 0; j < 2 && led < lead && deck.length < SIZE; j++) if (room(c) && !(full(c) && by[slot(c)] > dc[slot(c)])) { add(c); led++; } }
  for (let k = 0; k < 4000 && deck.length < SIZE; k++) { const c = P[Math.floor(R() * P.length)], s = slot(c); if ((n[c.id] || 0) >= LIMIT(c.id)) continue; if (R() < skill && full(c) && k < 3000) continue; if (c.noise && loud >= noises || (kinds[c.type] || 0) >= (most[c.type] ?? 99)) continue; if (want && k < 3400 && R() > want(c)) continue; const chance = [1, 0.8, 0.75, 0.6][c.rare]; if (R() > chance) continue; add(c); }
  return deck;
}
export const first = (k) => build(FIRSTS[k].lines, { seed: 40 + k * 7, rare: 1, noises: 9 });
// ---------- everybody's own way of playing ----------
// thirteen ways to build a deck: what it's keen on (0 to 1 for any card), its shape, and how many of each kind it'll carry
const has = (c, re) => re.test(JSON.stringify(c.on)), lim = (o) => ({ ...MOST, ...o }), up = (v) => Math.max(0.08, Math.min(1, v));
export const STYLES = {
  rush: { says: 'fast', curve: [7, 9, 8, 4, 2, 0, 0], want: (c) => up(0.4 + (c.kw.quick || c.kw.flit || c.kw.twice ? 0.5 : 0) + (has(c, /"wake","[1-9]|"hurt"/) ? 0.3 : 0) - (c.kw.guard ? 0.3 : 0)) },
  wall: { says: 'a wall', curve: [3, 6, 7, 6, 5, 3, 0], most: lim({ fixture: 4 }), want: (c) => up(0.4 + (c.kw.guard || c.kw.mend || c.kw.thorn ? 0.5 : 0) + (has(c, /"heal"|"rest"/) ? 0.2 : 0) + (c.h >= 5 ? 0.2 : 0) - (c.kw.quick ? 0.3 : 0)) },
  swarm: { says: 'a swarm', curve: [8, 9, 7, 4, 2, 0, 0], want: (c) => up(0.4 + (has(c, /"call"/) || c.on.friend || c.aura ? 0.6 : 0) + (!c.noise && c.cost <= 2 ? 0.2 : 0)) },
  loud: { says: 'noises', noises: 14, lead: 14, want: (c) => up(0.35 + (c.type === 'noise' && c.cost <= 3 ? 0.65 : 0) + (c.on.noise ? 0.65 : 0)) },
  trapper: { says: 'alarms', noises: 14, most: lim({ alarm: 8 }), want: (c) => up(0.4 + (c.type === 'alarm' ? 0.6 : 0) + (c.kw.veil || c.kw.guard ? 0.2 : 0)) },
  weather: { says: 'signals', noises: 12, lead: 10, most: lim({ signal: 4 }), want: (c) => up(0.45 + (c.type === 'signal' ? 0.55 : 0) + (c.kw.restless || c.kw.flit ? 0.2 : 0)) },
  homebody: { says: 'fixtures', noises: 13, most: lim({ fixture: 6 }), want: (c) => up(0.4 + (c.type === 'fixture' ? 0.6 : 0) + (c.on.dawn || c.aura ? 0.3 : 0) - (c.kw.restless ? 0.3 : 0)) },
  undertaker: { says: 'the lost', lead: 10, curve: [5, 8, 8, 5, 3, 1, 0], want: (c) => up(0.4 + (has(c, /"fetch"|Shade/) || c.on.gone || c.on.loss || c.pow ? 0.6 : 0)) },
  giants: { says: 'giants', curve: [3, 5, 6, 6, 5, 5, 0], want: (c) => up(0.45 + (c.cost >= 5 ? 0.4 : 0) + (has(c, /"depth"|"draw"/) ? 0.3 : 0) + (c.kw.heavy ? 0.2 : 0)) },
  charmer: { says: 'charms', noises: 12, most: lim({ charm: 6 }), want: (c) => up(0.4 + (c.type === 'charm' ? 0.6 : 0) + (c.kw.veil || c.kw.lull || c.kw.twice ? 0.3 : 0)) },
  mover: { says: 'restless', want: (c) => up(0.4 + (c.kw.restless || c.on.moved || has(c, /"shove"/) ? 0.6 : 0) + (c.kw.quick ? 0.2 : 0)) },
  healer: { says: 'healing', lead: 9, want: (c) => up(0.45 + (has(c, /"rest"|"heal"/) && !c.noise || c.kw.lull || c.kw.mend ? 0.55 : 0) + (c.p >= 3 ? 0.15 : 0)) },
  thief: { says: 'takes things', noises: 13, want: (c) => up(0.4 + (has(c, /"send"|"hush"|\["gone"|"toss"|"-\d/) ? 0.6 : 0)) },
};
// who plays which, and the second line they like (their first is their own card's; two of them keep to one)
const WAYS = 'june M healer, odile E rush, anselm M mover, desmond T swarm, felix E swarm, mina M loud, hartwell I wall, nico M mover, munro T giants, enid H thief, finch I trapper, tamsin T swarm, bridie H thief, pym I wall, greta I weather, rosalba T healer, ' +
  'miriam M healer, estelle T charmer, conrad H thief, lev T trapper, tad - wall, halina E swarm, emil M homebody, ruth E weather, gaspard H rush, wen I homebody, teo M rush, ferenc M mover, sunniva H healer, tomas I charmer, kenji T trapper, benedict H undertaker, ' +
  'lavinia M charmer, edith T thief, maud I homebody, cordelia M loud, milo E undertaker, bert - giants, achille T thief, valentina T swarm, aubrey H giants, jocelyn E rush, reggie T loud, ignace M undertaker, yusuf T homebody, pemba I wall, thea T undertaker, seun H loud, ' +
  'sabine I trapper, priya M homebody, amara E charmer, gordon H thief, aurelio T wall, daniel E trapper, callum E rush, yasmin I homebody, ana M swarm, eamon E loud, trixie M rush, otto E weather, jules H charmer, imogen T weather, chidi I rush, margaret H thief';
const WAY = Object.fromEntries(WAYS.split(', ').map((s) => { const [id, l, st] = s.split(' '); return [id, [l === '-' ? '' : l, st]]; }));
export const styleOf = (id) => (WAY[id] ? STYLES[WAY[id][1]].says : '');
// what each of them plays: the line of their own card and the other they like, built their own way, with better cards the better they are
export function deckOf(id, rating) { const own = CARDS[id], [l2, st] = WAY[id] || ['', 'rush'], { says, ...way } = STYLES[st]; return build(own.line + l2, { seed: hash(id), rare: rating > 1350 ? 3 : rating > 950 ? 2 : 1, own: id, skill: Math.min(1, 0.4 + (rating - 600) / 1000), ...way }); }
// what's wrong with a deck, or nothing
export function wrong(deck) { if (deck.length !== SIZE) return deck.length < SIZE ? `${SIZE - deck.length} more to choose` : `${deck.length - SIZE} too many`; const n = {}, L = new Set(); for (const id of deck) { n[id] = (n[id] || 0) + 1; L.add(CARDS[id].line); if (n[id] > LIMIT(id)) return `too many of ${CARDS[id].name}`; } return L.size > 2 ? 'only two lines to a deck' : ''; }
// a sealed pack: five cards, the last a vivid one or better
export function pack(rnd = Math.random) { const any = (r) => { const L = ALL.filter((c) => c.rare === r); return L[Math.floor(rnd() * L.length)].id; }; const x = rnd(); return [any(0), any(0), any(0), any(rnd() < 0.3 ? 1 : 0), any(x < 0.09 ? 3 : x < 0.36 ? 2 : 1)]; }
