// Carriage: what you can ask anybody aboard for, besides what there is to talk about: a game of chess, a game of Forty Winks, and (of Mina) a cheque cashed or
// a pack of cards. offers(id) is what's added to what you could say; run(node, them) is their answer, and what comes of it.
// Chess is played at the board in the games car: they go there, and you do, or you walk along together. The cards are played where you stand.
import { YES, JOB } from './challenge-lines.js';
import { pounds } from './purse.js';
const PACK = 5;

export function makeDealings({ outings: O, ratings, purse, use, toast, P, standUp, sitDown, day, cards, photo }) {
  const chess = () => use().boards.tables.chess.game, ui = () => use().ui, yes = (id) => YES[id] || ['Yes. 🙂', 'Yes. 🙂', 'I win.', 'You win.'];
  // your last few with them, as they'd put it
  function offers(id) {
    const L = photo ? [...photo().offers(id)] : [], m = chess().match, C = cards();
    if (m && m.id === id) L.push({ ask: 'About our game of chess.', node: { deal: 'about' } }); else L.push({ ask: 'Play me at chess.', node: { deal: 'chess' } });
    if (C) L.push({ ask: C.owns() ? 'A game of Forty Winks?' : 'What’s this card game everybody plays?', node: { deal: 'cards' } }); if (C && C.owns() && C.trades(id) && id !== 'mina') L.push({ ask: 'Any cards to swap?', node: { deal: 'swap' } });
    if (id === 'mina') { if (C) L.push({ ask: `A pack of Forty Winks, please. (${pounds(PACK)})`, node: { deal: 'pack' } }); if (!purse.chequed(day())) L.push({ ask: 'Could you cash me a cheque?', node: { deal: 'cheque' } }); }
    return L;
  }
  // them: { id, say(lines, then), offer(menu), end(), menu() }: the one you're talking to
  function run(node, them) {
    const { id, say, offer, end, menu } = them, C = cards(), go = () => { end(); walk(id); };
    if (node.deal === 'photo') { photo().run(them); return; }
    if (node.deal === 'chess') {
      const m = chess().match; if (m) { say([`${JOB} ${O.nameOf(m.id)}. 🙂`], menu); return; }
      say([yes(id)[0]], () => { chess().challenge(id); offer([{ ask: '(Walk there together.)', node: { deal: 'walk' } }, { ask: 'I’ll see you at the board.', node: { deal: 'meet' } }]); }); return;
    }
    if (node.deal === 'about') { say([chess().match.n ? 'I have not forgotten whose move it is. 🙂' : 'I was on my way. 🙂'], () => offer([{ ask: '(Walk there together.)', node: { deal: 'walk' } }, { ask: 'I’ll see you at the board.', node: { deal: 'meet' } }, { ask: chess().match.n ? 'You win. I resign.' : 'Let’s not, after all.', node: { deal: 'off' } }])); return; }
    if (node.deal === 'off') { const lost = chess().match.n > 0; chess().callOff(); say([lost ? yes(id)[2] : 'Another time, then. 🙂'], menu); return; }
    if (node.deal === 'walk') { go(); return; } if (node.deal === 'meet') { end(); toast(`${O.nameOf(id)} is going along to the games car.`, 'the chess board’s in car 12'); return; }
    if (node.deal === 'cards') { if (!C.owns()) { say(['Forty Winks? Here. Nobody should be on a night train without a deck. 🙂'], () => { end(); C.begin(id); }); return; } say([yes(id)[1]], () => { end(); C.play(id); }); return; }
    if (node.deal === 'swap') { say(['Let’s see what you’ve got two of. 🙂'], () => { end(); C.swap(id); }); return; }
    if (node.deal === 'pack') { if (!purse.pay(PACK)) { say([`It is ${pounds(PACK)}. You have ${pounds(purse.cash)}. I say it as information. 😌`], menu); return; } say(['Five cards, sealed. I do not know what is in it. Truly. 🙂'], () => { end(); C.open(1); }); return; }
    if (node.deal === 'cheque') { const n = purse.cheque(day()); say([`${pounds(n)}. Sign here, and here. One a day, or the company asks me why. 🙂`], menu); }
  }
  // along the train together: a moment's dark, and you're both sitting down to it
  function walk(id) {
    const s = chess().chairs(); if (!s) return; ui().fadeTo(1, 0.6, 'You walk along to the games car.');
    setTimeout(() => { if (P.mode === 'sit') standUp(); const z = s.yours.near.z; P.x = -1.2; P.z = z; P.mode = 'walk'; O.now(id); sitDown(s.yours); ui().fadeTo(0, 1.1, ''); }, 1500);
  }
  return { offers, run, yes };
}
