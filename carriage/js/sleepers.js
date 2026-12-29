// Carriage: the way in to Forty Winks (it was Sleepers once: the files and the save keep that name), the card game everybody aboard plays. The game itself (sleepers/) is only fetched when it's first wanted. What's yours
// is kept in localStorage 'carriage_sleepers' (don't rename it): { own: card → how many, decks: [{ name, cards }], cur, packs: unopened, beat: who → day,
// prize: who → the day they last gave you a card, swaps, games, holo: card → how many of yours are holographic, won: who → how often you've beaten them, used: card → how many games it's won in your deck, opened: how many packs (every fifth has a card you lack) }. Everybody's rating's in ratings.js, under 'cards'.
import { WHO } from './cast-day.js';
const SAVE = 'carriage_sleepers', NEW = () => ({ own: {}, decks: [], cur: 0, packs: 0, beat: {}, prize: {}, swaps: {}, games: 0, holo: {}, won: {}, used: {}, opened: 0 });
export function makeSleepers({ ratings, outings, purse, fx, toast, day, knows, outside, help }) {
  let s = NEW(), club = null, coming = null; try { s = { ...s, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch (e) { /* none yet */ }
  const put = () => { try { localStorage.setItem(SAVE, JSON.stringify(s)); } catch (e) { /* no room: it lasts as long as the page */ } };
  const get = () => (club ? Promise.resolve(club) : coming || (coming = import('./sleepers/club.js').then((m) => { club = m.makeClub({ save: { get: () => s, put }, ratings, outings, purse, fx: (n) => fx().play(n), toast, day, known: knows, roleOf: (id) => (id === 'june' ? 'June' : WHO[id].role), outside, changed: help, closer: (id, n) => { const w = outings.find(id); if (w && w.closer) w.closer(n); } }); return club; }, (e) => { coming = null; toast('The cards are stuck in their box.', 'try again in a moment'); throw e; })));
  let waiting = false; const go = (f) => { if (waiting || club && club.on) return; waiting = true; get().then((c) => { waiting = false; f(c); help(); }, () => { waiting = false; }); }, owns = () => s.decks.length > 0;
  return {
    owns, trades: () => owns(), get on() { return waiting || !!(club && club.on); }, begin: (id) => go((c) => c.begin(id)), play: (id) => go((c) => c.play(id)), swap: (id) => go((c) => c.swap(id)), album: () => go((c) => c.album()),
    // so many sealed packs, and the first of them opened
    open(n) { s.packs += n; put(); go((c) => c.open()); }, keep(n) { s.packs += n; put(); }, get packs() { return s.packs; },
    // (while they're being fetched nothing else is listened to, or an E too many starts the conversation again underneath)
    key(e) { return waiting || !!(club && club.on && club.key(e)); }, mouse: (e) => waiting || !!(club && club.on && club.mouse(e)), get club() { return club; }, get save() { return s; },
  };
}
