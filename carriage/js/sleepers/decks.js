// Sleepers: decks. A deck's thirty cards from two of the five lines at most, no more than two of any (one of a secret, or of somebody's own).
import { ALL, CARDS } from './cards.js';
export const SIZE = 30, LIMIT = (id) => (CARDS[id].rare >= 3 ? 1 : 2);
// the five you're offered to begin with: two lines each, only ordinary cards and a few vivid ones
export const FIRSTS = [
  { name: 'The Stokers', lines: 'EI', about: 'Quick fires and heavy iron. Go straight at them.' }, { name: 'High Tide', lines: 'TI', about: 'Hold on, heal up, and outlast them.' }, { name: 'Lamps and Wings', lines: 'ME', about: 'Small things in great numbers, over their heads.' },
  { name: 'The Deep End', lines: 'TM', about: 'Slippery. Send their dreams home and swim past.' }, { name: 'The Empty House', lines: 'HM', about: 'Things leave, and leave something behind.' } ];
const roll = (seed) => { let s = seed | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hash = (s) => [...s].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7);
// how many it wants at each cost, 1 to 7 and over: a good deck starts early and ends late
const CURVE = [4, 7, 7, 6, 3, 2, 1];
export function build(lines, { seed = 1, rare = 0, own = null, skill = 1, noises = 8 } = {}) {
  const R = roll(seed), P = ALL.filter((c) => lines.includes(c.line) && c.rare <= rare && c.rare < 4), deck = own ? [own] : [], n = {}, by = Array(7).fill(0); let loud = 0; const slot = (c) => Math.min(7, Math.max(1, c.cost)) - 1;
  for (const id of deck) { n[id] = 1; by[slot(CARDS[id])]++; }
  for (let k = 0; k < 4000 && deck.length < SIZE; k++) { const c = P[Math.floor(R() * P.length)], s = slot(c); if ((n[c.id] || 0) >= LIMIT(c.id)) continue; if (R() < skill && by[s] >= CURVE[s] && k < 3000) continue; if (c.noise && loud >= noises) continue; const chance = [1, 0.8, 0.75, 0.6][c.rare]; if (R() > chance) continue; deck.push(c.id); n[c.id] = (n[c.id] || 0) + 1; by[s]++; if (c.noise) loud++; }
  return deck;
}
export const first = (k) => build(FIRSTS[k].lines, { seed: 40 + k * 7, rare: 1, noises: 7 });
// what each of them plays: the line of their own card and another they like, better cards the better they are
export function deckOf(id, rating) { const own = CARDS[id], R = roll(hash(id)), o = [...'ETMIH'].filter((l) => l !== own.line), line2 = o[Math.floor(R() * o.length)]; return build(own.line + line2, { seed: hash(id), rare: rating > 1350 ? 3 : rating > 950 ? 2 : 1, own: id, skill: Math.min(1, 0.4 + (rating - 600) / 1000) }); }
// what's wrong with a deck, or nothing
export function wrong(deck) { if (deck.length !== SIZE) return deck.length < SIZE ? `${SIZE - deck.length} more to choose` : `${deck.length - SIZE} too many`; const n = {}, L = new Set(); for (const id of deck) { n[id] = (n[id] || 0) + 1; L.add(CARDS[id].line); if (n[id] > LIMIT(id)) return `too many of ${CARDS[id].name}`; } return L.size > 2 ? 'only two lines to a deck' : ''; }
// a sealed pack: five cards, the last a vivid one or better
export function pack(rnd = Math.random) { const any = (r) => { const L = ALL.filter((c) => c.rare === r); return L[Math.floor(rnd() * L.length)].id; }; const x = rnd(); return [any(0), any(0), any(0), any(rnd() < 0.3 ? 1 : 0), any(x < 0.09 ? 3 : x < 0.36 ? 2 : 1)]; }
