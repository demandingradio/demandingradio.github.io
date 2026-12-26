// Carriage: the rules of chess, and how the train thinks of its move (two or three moves ahead). Only sums: the board you
// see and click is use-games.js, and the thinking's done in a worker, chess-work.js.
// A game: b (64 squares from the top left, capitals white), turn, cr (who may still castle), ep (a square to take in passing).
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const side = (pc) => (pc === '.' ? null : pc === pc.toUpperCase() ? 'w' : 'b');
function newChess() {
  return { b: [...'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR'], turn: 'w', cr: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1, last: null, over: null };
}
function attacked(b, i, by) {
  const r = i >> 3, c = i & 7, at = (rr, cc) => (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 ? b[rr * 8 + cc] : null),
    is = (pc, t) => pc && pc !== '.' && side(pc) === by && pc.toLowerCase() === t;
  const pr = by === 'w' ? r + 1 : r - 1; if (is(at(pr, c - 1), 'p') || is(at(pr, c + 1), 'p')) return true;
  for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) if (is(at(r + dr, c + dc), 'n')) return true;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if ((dr || dc) && is(at(r + dr, c + dc), 'k')) return true;
  for (const [dr, dc, t] of [[1, 0, 'r'], [-1, 0, 'r'], [0, 1, 'r'], [0, -1, 'r'], [1, 1, 'b'], [1, -1, 'b'], [-1, 1, 'b'], [-1, -1, 'b']]) {
    for (let k = 1; k < 8; k++) {
      const pc = at(r + dr * k, c + dc * k);
      if (pc === null) break;
      if (pc === '.') continue;
      if (side(pc) === by && (pc.toLowerCase() === t || pc.toLowerCase() === 'q')) return true;
      break;
    }
  }
  return false;
}
function pseudo(s) {
  const out = [], b = s.b, me = s.turn, them = me === 'w' ? 'b' : 'w';
  for (let i = 0; i < 64; i++) {
    const pc = b[i]; if (side(pc) !== me) continue;
    const t = pc.toLowerCase(), r = i >> 3, c = i & 7, push = (to, o = {}) => out.push({ from: i, to, ...o });
    const on = (rr, cc) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8;
    if (t === 'p') {
      const d = me === 'w' ? -1 : 1, start = me === 'w' ? 6 : 1, last = me === 'w' ? 0 : 7, fw = (r + d) * 8 + c;
      if (on(r + d, c) && b[fw] === '.') { push(fw, { promo: r + d === last }); if (r === start && b[fw + d * 8] === '.') push(fw + d * 8, { dbl: true }); }
      for (const dc of [-1, 1]) if (on(r + d, c + dc)) {
        const to = (r + d) * 8 + c + dc; if (side(b[to]) === them) push(to, { promo: r + d === last }); else if (to === s.ep) push(to, { epTake: true });
      }
    } else if (t === 'n' || t === 'k') {
      const D = t === 'n' ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]
        : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [dr, dc] of D) if (on(r + dr, c + dc)) { const to = (r + dr) * 8 + c + dc; if (side(b[to]) !== me) push(to); }
      if (t === 'k') {
        const row = me === 'w' ? 7 : 0, K = me === 'w' ? 'K' : 'k', Q = me === 'w' ? 'Q' : 'q';
        if (i === row * 8 + 4 && !attacked(b, i, them)) {
          if (s.cr[K] && b[row * 8 + 5] === '.' && b[row * 8 + 6] === '.' && !attacked(b, row * 8 + 5, them)) push(row * 8 + 6, { castle: 'k' });
          if (s.cr[Q] && b[row * 8 + 3] === '.' && b[row * 8 + 2] === '.' && b[row * 8 + 1] === '.'
            && !attacked(b, row * 8 + 3, them)) push(row * 8 + 2, { castle: 'q' });
        }
      }
    } else {
      const D = t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]]
        : t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
      for (const [dr, dc] of D) for (let k = 1; k < 8; k++) {
        const rr = r + dr * k, cc = c + dc * k;
        if (!on(rr, cc)) break;
        const to = rr * 8 + cc;
        if (b[to] === '.') { push(to); continue; }
        if (side(b[to]) === them) push(to);
        break;
      }
    }
  }
  return out;
}
function make(s, m) {
  const b = s.b.slice(), pc = b[m.from], me = s.turn, cr = { ...s.cr };
  const cap = m.epTake ? b[m.to + (me === 'w' ? 8 : -8)] : b[m.to];
  b[m.to] = m.promo ? (me === 'w' ? 'Q' : 'q') : pc; b[m.from] = '.';
  if (m.epTake) b[m.to + (me === 'w' ? 8 : -8)] = '.';
  if (m.castle) {
    const row = me === 'w' ? 7 : 0;
    if (m.castle === 'k') { b[row * 8 + 5] = b[row * 8 + 7]; b[row * 8 + 7] = '.'; } else { b[row * 8 + 3] = b[row * 8]; b[row * 8] = '.'; }
  }
  if (pc === 'K') cr.K = cr.Q = 0; if (pc === 'k') cr.k = cr.q = 0;
  for (const [sq, k] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.from === sq || m.to === sq) cr[k] = 0;
  return { b, turn: me === 'w' ? 'b' : 'w', cr, ep: m.dbl ? (m.from + m.to) / 2 : -1, last: m, cap };
}
function legal(s) {
  const k = s.turn === 'w' ? 'K' : 'k'; return pseudo(s).filter((m) => { const n = make(s, m); return !attacked(n.b, n.b.indexOf(k), n.turn); });
}
function inCheck(s) { const k = s.turn === 'w' ? 'K' : 'k'; return attacked(s.b, s.b.indexOf(k), s.turn === 'w' ? 'b' : 'w'); }
const CENTER = Array.from({ length: 64 }, (_, i) => { const r = i >> 3, c = i & 7; return 14 - (Math.abs(3.5 - r) + Math.abs(3.5 - c)) * 4; });
function evalW(b) {
  let v = 0;
  for (let i = 0; i < 64; i++) { const pc = b[i]; if (pc === '.') continue; const w = pc === pc.toUpperCase(), t = pc.toLowerCase(), r = i >> 3;
    let x = VAL[t];
    if (t === 'n' || t === 'b') x += CENTER[i];
    if (t === 'p') x += (w ? 6 - r : r - 1) * 7 + CENTER[i] * 0.3;
    if (t === 'q') x += CENTER[i] * 0.2;
    v += w ? x : -x; }
  return v;
}
function search(s, depth, a, bt) {
  const ms = legal(s);
  if (!ms.length) return inCheck(s) ? -100000 - depth : 0;
  if (depth === 0) return (s.turn === 'w' ? 1 : -1) * evalW(s.b);
  ms.sort((x, y) => (s.b[y.to] !== '.' ? VAL[s.b[y.to].toLowerCase()] : 0) - (s.b[x.to] !== '.' ? VAL[s.b[x.to].toLowerCase()] : 0));
  for (const m of ms) { const v = -search(make(s, m), depth - 1, -bt, -a); if (v > a) a = v; if (a >= bt) break; }
  return a;
}
function best(s, depth) {
  const ms = legal(s); let bm = null, bv = -Infinity;
  for (const m of ms) { const v = -search(make(s, m), depth - 1, -Infinity, -bv) + Math.random() * 6; if (v > bv) { bv = v; bm = m; } }
  return bm;
}

export { side, newChess, make, legal, inCheck, best };
