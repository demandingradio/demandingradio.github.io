// Carriage: Texas hold'em: the rules, what a hand's worth, and how the others play theirs. Only sums; the table is board-poker.js.
// A card is a number: 0 to 51, thirteen of each suit (clubs, diamonds, hearts, spades), twos first and aces last.
export const NAMES = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'jack', 'queen', 'king', 'ace'];
const many = (r) => (r === 4 ? 'sixes' : NAMES[r] + 's');
export const shuffled = () => { const d = [...Array(52).keys()]; for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };

// the best five of up to seven cards, as one number: the bigger the better. Its top digit (of sixteen) is the kind of hand, the next five the ranks that count
const cnt = new Uint8Array(13), sut = new Uint8Array(4);
const run = (bits) => { for (let h = 12; h >= 4; h--) if ((bits >> (h - 4) & 31) === 31) return h; return (bits & 0x100f) === 0x100f ? 3 : -1; };
export function worth(h) {
  cnt.fill(0); sut.fill(0); let bits = 0; for (const c of h) { cnt[c % 13]++; sut[(c / 13) | 0]++; bits |= 1 << c % 13; }
  const pack = (k, l) => { let v = k; for (let i = 0; i < 5; i++) v = v * 16 + (l[i] ?? 0); return v; };
  const s = sut.findIndex((n) => n >= 5); let fl = 0; if (s >= 0) { for (const c of h) if (((c / 13) | 0) === s) fl |= 1 << c % 13; const r = run(fl); if (r >= 0) return pack(8, [r]); }
  let four = -1, three = -1, three2 = -1, two = -1, two2 = -1; for (let r = 12; r >= 0; r--) { const n = cnt[r]; if (n === 4) four = r; else if (n === 3) { if (three < 0) three = r; else three2 = r; } else if (n === 2) { if (two < 0) two = r; else if (two2 < 0) two2 = r; } }
  const rest = (n, ...not) => { const o = []; for (let r = 12; r >= 0 && o.length < n; r--) if (cnt[r] && !not.includes(r)) o.push(r); return o; };
  if (four >= 0) return pack(7, [four, ...rest(1, four)]); if (three >= 0 && (three2 >= 0 || two >= 0)) return pack(6, [three, Math.max(three2, two)]);
  if (fl) { const o = []; for (let r = 12; r >= 0 && o.length < 5; r--) if (fl >> r & 1) o.push(r); return pack(5, o); }
  const st = run(bits); if (st >= 0) return pack(4, [st]); if (three >= 0) return pack(3, [three, ...rest(2, three)]); if (two2 >= 0) return pack(2, [two, two2, ...rest(1, two, two2)]); if (two >= 0) return pack(1, [two, ...rest(3, two)]); return pack(0, rest(5));
}
export function called(h) {
  let v = worth(h); const d = []; for (let i = 0; i < 5; i++) { d.unshift(v % 16); v = Math.floor(v / 16); } const [a, b] = d;
  return [`${NAMES[a]} high`, `a pair of ${many(a)}`, `two pair, ${many(a)} and ${many(b)}`, `three ${many(a)}`, `a straight to the ${NAMES[a]}`, `a flush, ${NAMES[a]} high`, `a full house, ${many(a)} over ${many(b)}`, `four ${many(a)}`, a === 12 ? 'a royal flush' : `a straight flush to the ${NAMES[a]}`][v];
}

// ---------- a hand ----------
// seats: [{ id, stack }] round the table in order; button: whose deal it is; small, big: the blinds.
// H: { seats: [{ id, stack, bet (this round), all (this hand), cards, folded, done (has acted since the last raise) }], board, street: 0 to 3 then 4 (over), turn, high (the bet to match), least (the smallest raise), pot() }
export function newHand(seats, button, small, big, deck = shuffled()) {
  const n = seats.length, H = { seats: seats.map((q) => ({ id: q.id, stack: q.stack, bet: 0, all: 0, cards: [], folded: false, done: false })), button, small, big, deck, board: [], street: 0, high: 0, least: big, turn: -1, blinds: [], last: null };
  H.pot = () => H.seats.reduce((s, q) => s + q.all, 0);
  const sb = n === 2 ? button : (button + 1) % n, bb = (sb + 1) % n; H.sb = sb; H.bb = bb; pay(H, sb, small); pay(H, bb, big); H.blinds = [[sb, H.seats[sb].bet], [bb, H.seats[bb].bet]]; H.high = big;
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) H.seats[(sb + i) % n].cards.push(deck.shift());
  H.turn = bb; onward(H); return H;
}
function pay(H, i, n) { const q = H.seats[i], x = Math.min(n, q.stack); q.stack -= x; q.bet += x; q.all += x; return x; }
export const inIt = (H) => H.seats.filter((q) => !q.folded);
// what the one whose turn it is can do: { owe (to stay), least, most: raising to } (least is null if they can't raise)
export function choices(H, i = H.turn) {
  const q = H.seats[i], owe = Math.min(q.stack, H.high - q.bet), most = q.bet + q.stack, others = H.seats.some((o) => o !== q && !o.folded && o.stack > 0);
  return { owe, most, least: most > H.high && others ? Math.min(most, H.high + H.least) : null };
}
// { fold: true } or { to: n }: bet up to n in all this round (n = H.high is a call, or a check). Moves the hand on; gives back what it came to
export function act(H, a) {
  const i = H.turn, q = H.seats[i], { owe, least, most } = choices(H); let did;
  if (a.fold) { q.folded = true; did = { i, fold: true, put: 0 }; }
  else {
    let to = Math.min(most, Math.max(a.to ?? 0, q.bet + owe)); if (to > H.high && to < most && (least === null || to < least)) to = least === null ? H.high : least; if (to > H.high && least === null) to = q.bet + owe;
    const was = H.high, put = pay(H, i, to - q.bet); did = { i, put, to: q.bet, raise: q.bet > was, call: put > 0 && q.bet <= was, check: !put, first: was === 0, allIn: q.stack === 0 && put > 0 };
    if (q.bet > was) { if (q.bet - was >= H.least) H.least = q.bet - was; H.high = q.bet; for (const o of H.seats) o.done = false; }
  }
  q.done = true; H.last = did; onward(H); return did;
}
// whose turn next; or the next cards; or it's over
function onward(H) {
  const n = H.seats.length; if (inIt(H).length === 1) { H.turn = -1; H.street = 4; return; }
  for (let k = 1; k <= n; k++) { const i = (H.turn + k) % n, q = H.seats[i]; if (q.folded || q.stack === 0) continue; if (!q.done || q.bet < H.high) { if (q.bet >= H.high && H.seats.every((o) => o === q || o.folded || o.stack === 0)) continue; H.turn = i; return; } }
  H.turn = -1;                                      // (this round of betting's done: deal(H) turns the next cards)
}
export const roundOver = (H) => H.turn < 0 && H.street < 4;
// the next cards on the table: three, then one, then one; after the last, the hands are shown (street 4)
export function deal(H) {
  for (const q of H.seats) { q.bet = 0; q.done = false; } H.high = 0; H.least = H.big; H.street++; if (H.street === 4) return [];
  const c = H.deck.splice(0, H.street === 1 ? 3 : 1); H.board.push(...c); H.turn = H.button; onward(H); return c;
}
// who gets what, side pots and all: { won: [n for each seat], best: [the hand each shows], pots }
export function share(H) {
  const n = H.seats.length, won = Array(n).fill(0), left = H.seats.map((q) => q.all), alive = H.seats.map((q) => !q.folded), one = inIt(H).length === 1, v = H.seats.map((q, i) => (alive[i] && !one ? worth([...q.cards, ...H.board]) : 0)), pots = [];
  while (left.some((x) => x > 0)) {
    const cap = Math.min(...left.filter((x) => x > 0)); let pot = 0; const who = []; left.forEach((x, i) => { if (x > 0) { pot += cap; left[i] -= cap; if (alive[i]) who.push(i); } });
    const top = Math.max(...who.map((i) => v[i]), -1), w = who.length ? who.filter((i) => v[i] === top) : H.seats.map((_, i) => i).filter((i) => alive[i]); const each = Math.floor(pot / w.length); let odd = pot - each * w.length;
    for (let k = 1; k <= n; k++) { const i = (H.button + k) % n; if (w.includes(i)) { won[i] += each + (odd-- > 0 ? 1 : 0); } } pots.push({ pot, w });
  }
  return { won, v, pots, shown: !one };
}

// ---------- how the others play ----------
// how often these two cards win against `foes` others, near enough
export function chance(cards, board, foes, tries = 160) {
  const used = new Set([...cards, ...board]), rest = []; for (let c = 0; c < 52; c++) if (!used.has(c)) rest.push(c); const need = 5 - board.length; let won = 0;
  for (let t = 0; t < tries; t++) { const m = need + foes * 2; for (let i = 0; i < m; i++) { const j = i + Math.floor(Math.random() * (rest.length - i)); [rest[i], rest[j]] = [rest[j], rest[i]]; } const b = [...board, ...rest.slice(0, need)], me = worth([...cards, ...b]); let tie = 1, lost = false; for (let f = 0; f < foes && !lost; f++) { const o = worth([rest[need + f * 2], rest[need + f * 2 + 1], ...b]); if (o > me) lost = true; else if (o === me) tie++; } if (!lost) won += 1 / tie; }
  return won / tries;
}
// style: { tight, bold, bluff, sharp }, each nought to one: how good a hand they want, how hard they bet it, how often they've nothing, how well they judge
export function decide(H, i, style) {
  const q = H.seats[i], { owe, least, most } = choices(H, i), foes = inIt(H).length - 1, pot = H.pot(), { tight, bold, bluff, sharp } = style, fair = 1 / (foes + 1);
  let p = chance(q.cards, H.board, foes); p += (Math.random() - 0.5) * (1 - sharp) * 0.3;
  // (somebody who's put a lot in has something: the sharper they are the more they mind)
  const heat = Math.min(1, owe / Math.max(1, pot)) * 0.16 * (0.4 + sharp) * (H.street || owe > H.big ? 1 : 0); p = Math.max(0.01, Math.min(0.99, p - heat));
  const raise = (k) => { const to = Math.round(H.high + Math.max(H.least, (pot + owe) * k)), n = to > most * 0.7 ? most : to; return { to: Math.max(least, H.street || n > 20 ? n : Math.min(n, H.high * 3 + H.big)) }; }, sure = (p - fair) / (1 - fair), r = Math.random(), size = 0.4 + Math.random() * 0.35 + bold * 0.25;
  const lie = least !== null && H.street > 0 && owe <= pot * 0.35 && r < bluff * 0.3 / foes;
  if (!owe) { if (least !== null && (sure > 0.34 - bold * 0.14 && r < 0.45 + bold * 0.45 || lie)) return raise(size); return { to: H.high }; }
  if (least !== null && H.raises !== 9 && sure > 0.5 - bold * 0.14 && r < 0.25 + bold * 0.5) return raise(size); if (lie) return raise(size);
  const odds = owe / (pot + owe), want = odds + (H.street ? 0.03 : 0.0) + (tight - 0.5) * 0.12; if (!H.street && owe <= H.big && p > fair * (0.55 + tight * 0.5)) return { to: H.high };
  return p > want && (H.street || p > fair * (0.7 + tight * 0.45)) ? { to: H.high } : { fold: true };
}
