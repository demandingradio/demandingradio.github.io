// Carriage: the old computer's words for chess, and for how good everybody is at it. A game is one line of words: the board from the top left (a full stop
// is an empty square), whose move it is, who may still castle, and the square a pawn's just skipped. The rules are chess.js's; it thinks in a worker.
import { newChess, make, legal, inCheck } from './chess.js';
import { elsewhere } from './elsewhere.js';

const sq = (i) => 'abcdefgh'[i & 7] + (8 - (i >> 3)), line = (s) => `${s.b.join('')} ${s.turn} ${Object.keys(s.cr).filter((k) => s.cr[k]).join('') || '-'} ${s.ep >= 0 ? sq(s.ep) : '-'}`;
function read(v) { const m = /^([.pnbrqkPNBRQK]{64}) ([wb]) (-|[KQkq]+) (-|[a-h][1-8])$/.exec(String(v)); if (!m || !m[1].includes('K') || !m[1].includes('k')) throw new Error('that isn\'t a game of chess. chessmen gives you a new one'); return { b: [...m[1]], turn: m[2], cr: { K: +m[3].includes('K'), Q: +m[3].includes('Q'), k: +m[3].includes('k'), q: +m[3].includes('q') }, ep: m[4] === '-' ? -1 : 'abcdefgh'.indexOf(m[4][0]) + (8 - m[4][1]) * 8, last: null }; }

export function chessWords({ A, fn, cmd, show, names }) {
  const brain = elsewhere('./chess-work.js', 60000), word = (m) => sq(m.from) + sq(m.to); let asked = '', answer = null;
  fn('chessmen', 0, 0, () => line(newChess()));
  fn('chessmoves', 1, 1, ([g]) => legal(read(show(g))).map(word));
  fn('chessafter', 2, 2, ([g, w]) => { const s = read(show(g)), m = legal(s).find((q) => word(q) === show(w).toLowerCase()); if (!m) throw new Error(`${show(w).slice(0, 8)} isn't a move you can make there`); return line(make(s, m)); });
  fn('chesssays', 1, 1, ([g]) => { const s = read(show(g)), c = inCheck(s); return legal(s).length ? (c ? 'check' : '') : c ? 'mate' : 'stalemate'; });
  // nothing, until it's thought of one: ask it again in a moment
  fn('chessthink', 1, 2, ([g, r = 1200], m) => { const s = read(show(g)), key = show(g) + r; if (asked !== key) { asked = key; answer = null; brain.ask({ s, rating: Math.max(100, Math.min(2300, m.num(r, 'chessthink'))) }).then((q) => { if (asked === key) answer = q.move ? word(q.move) : null; }, () => { asked = ''; }); } if (answer) asked = ''; return answer; });
  // the whole train and you, the best first: trains of a name, a number and who that is
  // (it has a narrow screen: what they do, without the 'the', and never cut in the middle of a word)
  const short = (s) => { s = s.replace(/^the /, ''); if (s.length <= 30) return s; s = s.slice(0, 31).replace(/\s\S*$/, ''); return s.replace(/,?( (with|in|the|and|of|a|for|who))+$/, ''); };
  fn('standings', 1, 1, ([g]) => { const k = show(g).toLowerCase(); if (!['chess', 'winks', 'forty winks', 'cards', 'sleepers'].includes(k)) throw new Error('I only keep the standings for "chess" and "winks"'); return A.ratings.list(k === 'chess' ? 'chess' : 'cards').map((q) => (q.id === 'you' ? ['you', q.r, ''] : [names(q.id)[0], q.r, short(names(q.id)[1])])); });
}
