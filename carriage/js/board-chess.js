// Carriage: chess with real men. Nothing stops you putting a man anywhere, or knocking the lot over: the game looks at the board once everything's
// still, and when what's there is the board after one of your legal moves, that was your move, and the other player answers with their own hand.
// The rules and the thinking are chess.js (in a worker, chess-work.js). Whichever side of the table you sit, those are your men: white by the door.
import { box, round, yawTurn } from './board-solid.js';
import { chessmen, lacquer } from './board-shapes.js';
import { side, newChess, make, legal, inCheck } from './chess.js';
import { think } from './chess-brain.js';
import { elsewhere } from './elsewhere.js';
import { YES } from './challenge-lines.js';

const S = 0.0525, TOP = 0.012, R = S * 4, WHITE = 0xe2bd84, BLACK = 0x4a2a1c;

export function makeChess({ root, world, stock, show, glide, tell, busy, gliding, rival, kept, empty, fx, hint, say, seats, A }) {
  const O = A.outings, ratings = A.ratings, MATCH = 'carriage_match', PATIENCE = 480;
  const old = () => { try { return JSON.parse(localStorage.getItem('carriage_chess')); } catch (e) { return null; } };      // (the game you had on the paper board goes on)
  const top = (x, z) => (Math.abs(x) < R && Math.abs(z) < R ? TOP : 0), W = world({ inside: (x, z) => Math.abs(x) < 0.31 && Math.abs(z) < 0.31, top }), men = chessmen(), mat = lacquer(0.38), stocks = {}, hulls = {};
  for (const t in men) { const { geo, h, r } = men[t]; stocks[t] = stock(geo, mat, { p: 16, q: 18 }[t] || 4); hulls[t] = [round(r, r * 0.8, 0, 0.007, 10), round(r * 0.62, r * (t === 'p' ? 0.5 : 0.62), 0.007, h, 8)]; }
  const X = (i) => ((i & 7) - 3.5) * S, Z = (i) => ((i >> 3) - 3.5) * S, square = (x, z) => { const c = Math.floor(x / S + 4), r = Math.floor(z / S + 4); return c < 0 || r < 0 || c > 7 || r > 7 ? -1 : r * 8 + c; };
  // a match: somebody you've asked for a game. { id, you: your men, n: moves made, over }; your own unfinished game waits in carriage_chess till it's done
  let match = null; try { match = JSON.parse(localStorage.getItem(MATCH)); } catch (e) { /* none */ } if (match && (!match.g || match.over)) match = null;
  let g = (match && match.g) || old() || newChess(), you = 'w', who = null, asked = 0, thinking = false, wait = 0, rest = 0, off = false;
  const brain = elsewhere('./chess-work.js'), them = () => (you === 'w' ? 'b' : 'w'), write = () => { try { if (match) { match.g = g; localStorage.setItem(MATCH, JSON.stringify(match)); } else localStorage.setItem('carriage_chess', JSON.stringify(g)); } catch (e) { /* it isn't kept */ } };

  function man(pc, x, z, y = 0, q) { const t = pc.toLowerCase(), w = side(pc) === 'w', b = W.add({ hulls: hulls[t], density: 1050, x, y, z, rub: 0.5, bounce: 0.12, q: q || yawTurn(t === 'n' ? (w ? Math.PI / 2 : -Math.PI / 2) : 0) }); b.pc = pc; b.tall = men[t].h; return show(b, stocks[t], w ? WHITE : BLACK); }
  // where a man goes when he's taken: in rows beside the board, on the side of whoever took him
  function aside(b) { const w = side(b.pc) === 'w', n = W.bodies.filter((o) => o !== b && o.gone && side(o.pc) === side(b.pc)).length; b.gone = true; const s = w ? 1 : -1, row = Math.floor(n / 8); return { x: s * (R + 0.022 + row * 0.041), z: s * (0.19 - (n % 8) * 0.054) }; }
  // set the men out as the game stands
  function lay() { for (const b of [...W.bodies]) W.remove(b); empty(); const full = newChess().b.join(''), left = [...full]; for (let i = 0; i < 64; i++) if (g.b[i] !== '.') { man(g.b[i], X(i), Z(i), TOP + 0.0004); const k = left.indexOf(g.b[i]); left[k >= 0 ? k : left.indexOf(side(g.b[i]) === 'w' ? 'P' : 'p')] = '.'; }
    for (const pc of left) if (pc !== '.') { const b = man(pc, 0, 0.29, 0.3), a = aside(b); b.set(a.x, 0.0004, a.z); b.redraw = true; } }
  { const s = kept(); if (s && s.men && s.b === g.b.join('')) for (const [pc, gone, x, y, z, ...q] of s.men) { const b = man(pc, x, z, y, q); b.gone = !!gone; } else lay(); for (const b of W.bodies) b.awake = 0; }

  // what's on the board: a man counts for the square his foot is in, if he's standing. null if two are in one square
  function read() { const b = Array(64).fill('.'); for (const m of W.bodies) { if (m.up() < 0.9) continue; const f = m.foot(); if (f[1] < TOP - 0.004 || f[1] > TOP + 0.01) continue; const i = square(f[0], f[2]); if (i < 0) continue; if (b[i] !== '.') return null; b[i] = m.pc; } return b; }
  const same = (a, b) => a.every((p, i) => p === b[i]), manAt = (i) => W.bodies.find((m) => m.up() > 0.9 && square(m.foot()[0], m.foot()[2]) === i && m.foot()[1] > TOP - 0.004);
  // a pawn that's got there is a queen: a spare one's put in his place
  function crown(i, pc) { const b = manAt(i); if (!b) return; W.remove(b); b.on = false; b.look.stock.count && (b.redraw = true); const m = b.look; b.look = null; m.stock.setMatrixAt(m.i, zero); m.stock.instanceMatrix.needsUpdate = true; man(pc, X(i), Z(i), TOP + 0.0005); fx.play('ding'); }
  const zero = { toArray(a, o) { for (let i = 0; i < 16; i++) a[o + i] = 0; } };

  // a game's drawn if the same position's come three times, if fifty moves have gone by with nothing taken and no pawn moved, or if nobody has the men to win
  const few = (b) => { const L = b.filter((p) => p !== '.' && p.toLowerCase() !== 'k'); return !L.length || L.length === 1 && 'nb'.includes(L[0].toLowerCase()); };
  function played(m) {
    const pawn = m.promo, still = g.b[m.from].toLowerCase() !== 'p' && g.b[m.to] === '.' && !m.epTake, half = still ? (g.half || 0) + 1 : 0, seen = still ? { ...(g.seen || {}) } : {}; g = make(g, m); const k = g.b.join('') + g.turn; seen[k] = (seen[k] || 0) + 1; g.half = half; g.seen = seen; if (pawn) crown(m.to, g.b[m.to]);
    if (!legal(g).length) { if (inCheck(g)) { g.won = g.turn === you ? 0 : 1; g.over = g.won ? 'Checkmate. Well played.' : 'Checkmate. This one is lost.'; } else { g.won = 0.5; g.over = 'Stalemate. It’s a draw.'; } }
    else if (seen[k] > 2 || half >= 100 || few(g.b)) { g.won = 0.5; g.over = seen[k] > 2 ? 'The same position, three times. It’s a draw.' : half >= 100 ? 'Fifty moves, and nothing taken. It’s a draw.' : 'Nobody has the men left to win. It’s a draw.'; }
    if (match) { match.n++; if (g.over) settle(g.won); } write();
  }

  // ---------- a match ----------
  const seatOf = (c) => seats.find((s) => (s.near.z > root.position.z ? 'w' : 'b') === c), other = (c) => (c === 'w' ? 'b' : 'w');
  const ASIDE = [[12, -1.3, 9.1, -Math.PI / 2], [12, -0.95, 8.35, -Math.PI / 2 - 0.4]];
  // both chairs are kept, and whoever's in one of them gets up to watch; then they come
  function call() { const mine = seatOf(match.you), theirs = seatOf(other(match.you)); let n = 0; for (const s of [mine, theirs]) { const c = O.claim(s); if (c && c !== match.id) O.stand(c, 'aside', ASIDE[n++ % 2]); } O.hold(mine); O.sit(match.id, 'chess', theirs); match.wait = 0; }
  function challenge(id) { const p = ratings.get('chess', id); match = { id, you: ((p.met || []).reduce((a, b) => a + b, 0)) % 2 ? 'b' : 'w', n: 0 }; g = newChess(); asked++; thinking = false; reply = null; brain.stop(); lay(); write(); call(); }
  let line = '', twice = 0;
  // it's over: s is 1 if you won, a half, or 0
  function settle(s) { const id = match.id; ratings.played('chess', id, s); match.over = true; line = s === 0.5 ? '' : (YES[id] || [])[s ? 3 : 2] || ''; const w = O.find(id); if (w && w.closer) w.closer(s ? 2 : 1); O.face(id, s === 0 ? 'laugh' : s === 1 ? 'sigh' : 'nod'); }
  // and when you've got up from it, your own game goes back on the board
  function clear() { if (!match) return; const mine = seatOf(match.you); O.free(mine); O.home('chess'); O.home('aside'); match = null; try { localStorage.removeItem(MATCH); } catch (e) { /* */ } asked++; thinking = false; reply = null; g = old() || newChess(); lay(); for (const b of W.bodies) b.awake = 0; }
  function callOff() { if (match && match.n && !match.over) settle(0); clear(); }
  // while you're not at the board they wait for you, but not for ever. (After the page is opened again, they come back to it)
  function away(dt) { if (!match || match.over) return; if (!O.row(match.id)) { const w = O.find(match.id); if (w && (match.id === 'june' || w.me.row)) call(); return; } if (O.whoIn(seatOf(other(match.you))) !== match.id) return; match.wait = (match.wait || 0) + dt; if (match.wait > PATIENCE) { const name = O.nameOf(match.id), lost = match.n > 0; callOff(); say(`${name} has got tired of waiting at the chess board.`, lost ? 'that counts as a game lost' : 'you can always ask again'); } }
  // looks at the board: was that a move? half: your man's where a legal move puts him and only something else is still to do (a rook to bring round, a pawn to lift)
  function judge() {
    const b = read(); if (!b || g.over || same(b, g.b)) return !!b && same(b, g.b);
    for (const m of legal(g)) { const n = make(g, m).b, want = m.promo ? n.map((p, i) => (i === m.to ? g.b[m.from] : p)) : n; if (same(b, want)) { played(m); return true; } }
    for (const m of legal(g)) { const pc = g.b[m.from]; if (b[m.to] !== pc || b[m.from] !== '.') continue; const n = make(g, m).b;
      if (m.epTake) { const i = m.to + (side(pc) === 'w' ? 8 : -8), p = manAt(i); if (p && n.every((q, j) => j === i || q === b[j])) { glide(p, { ...aside(p) }); return true; } }
      if (m.castle) { const row = m.to & 56, a = row + (m.castle === 'k' ? 7 : 0), z = row + (m.castle === 'k' ? 5 : 3), p = manAt(a); if (p && n.every((q, j) => j === a || j === z || q === b[j])) { glide(p, { x: X(z), z: Z(z), y: TOP, lift: 0.13 }); return true; } } }
    return false;
  }
  function think() {
    if (thinking) return; thinking = true; const mine = ++asked, s = { b: g.b, turn: g.turn, cr: g.cr, ep: g.ep }, pause = new Promise((ok) => setTimeout(ok, 700 + Math.random() * 900));
    // (how well they play is how good they are: ratings.js. The train, with nobody across from you, is middling)
    const id = match ? match.id : opposite, rating = id ? ratings.of('chess', id) : 1300, move = brain.ask({ s, rating }).then((r) => r.move, () => pause.then(() => (mine === asked ? think(s, rating, { ms: 400 }) : null)));
    Promise.all([move, pause]).then(([m]) => { if (mine !== asked) return; thinking = false; reply = m; });
  }
  let reply = null, opposite = null;
  // their move, with their hand: what they take comes off, then their man goes across
  function answer(m) {
    const b = manAt(m.from), t = m.epTake ? manAt(m.to + (side(g.b[m.from]) === 'w' ? 8 : -8)) : manAt(m.to); if (!b) return; let after = 0; if (t) { glide(t, { ...aside(t), lift: 0.12 }); after = 0.45; }
    glide(b, { x: X(m.to), z: Z(m.to), y: TOP, after, lift: 0.105 }, () => { fx.play('wood', 0.5); played(m); });
    if (m.castle) { const row = m.to & 56, r = manAt(row + (m.castle === 'k' ? 7 : 0)); if (r) { const z = row + (m.castle === 'k' ? 5 : 3); glide(r, { x: X(z), z: Z(z), y: TOP, after: 0.8, lift: 0.14 }); } }
  }
  function back() { reply = null; const spare = W.bodies.filter((m) => true), used = new Set(); for (let i = 0; i < 64; i++) { if (g.b[i] === '.') continue; const c = manAt(i); if (c && c.pc === g.b[i] && !used.has(c)) used.add(c); }
    let n = 0; for (const m of spare) { if (used.has(m)) continue; let i = -1; for (let j = 0; j < 64; j++) if (g.b[j] === m.pc && ![...used].some((u) => u.home === j || square(u.foot()[0], u.foot()[2]) === j && u.home === undefined)) { i = j; break; }
      if (i >= 0) { m.home = i; m.gone = false; used.add(m); glide(m, { x: X(i), z: Z(i), y: TOP, yaw: m.pc === 'N' ? Math.PI / 2 : m.pc === 'n' ? -Math.PI / 2 : 0, after: n++ * 0.09, lift: 0.12 + (n % 3) * 0.03, quick: 1.5 }, () => { m.home = undefined; }); }
      else { const f = m.foot(); if (m.up() < 0.9 || top(f[0], f[2]) > 0 || f[1] < -0.05) { m.gone = false; glide(m, { ...aside(m), after: n++ * 0.09, quick: 1.5 }); } } } }

  return {
    lift: 0.045, top, may: () => true, throwAt: 0.7, hit: (a, b, s) => (b ? 'wood' : s > 0.3 ? 'board' : null),
    grab(b) { if (g.turn === you && side(b.pc) === you && !g.over && !off) { const f = b.foot(), i = square(f[0], f[2]); hint(legal(g).filter((m) => m.from === i).map((m) => [X(m.to), TOP, Z(m.to)])); } return [b]; }, flung: () => hint([]),
    sit(s) {
      you = s.near.z > s.board.root.position.z ? 'w' : 'b'; if (match && match.you !== you) { if (match.n) { say(`That’s ${O.nameOf(match.id)}’s side.`, 'yours is across the table'); setTimeout(() => A.standUp(), 60); } else { O.end(match.id); O.free(seatOf(match.you)); match.you = you; call(); } } if (match) match.wait = 0; twice = 0;
      opposite = match ? null : O.whoIn(seatOf(other(you))); who = match ? O.nameOf(match.id) : rival(s); wait = 0.4; rest = 0; reply = null; asked++; thinking = false; },
    // setting a man down on somebody: he's lifted off first
    clear(b, x, z) { hint([]); b.gone = false; const i = square(x, z), t = i >= 0 && W.bodies.find((m) => m !== b && !m.hold && side(m.pc) !== side(b.pc) && square(m.foot()[0], m.foot()[2]) === i && m.foot()[1] > TOP - 0.004); if (!t || side(b.pc) !== you) return 0; glide(t, { ...aside(t), lift: 0.12 }); return 0.5; },
    put() { fx.play('wood', 0.35); wait = 0.12; },
    lost(b) { if (!b.gone || b.p[1] < -0.05) { b.gone = false; const a = aside(b); b.set(a.x, 0.0006, a.z, yawTurn(0)); } },
    step(dt) {
      const name = who || 'The train'; if (g.over) { tell(g.over, match ? `${line ? `“${line}” ${name} says. · ` : ''}R for another game with ${name} · E to get up` : 'R sets the men out for another game'); return; }
      if (match && O.whoIn(seatOf(other(you))) !== match.id) { tell(`${name} is on the way.`, `you have the ${you === 'w' ? 'white' : 'black'} men`); return; } if (off) { tell('Nobody is playing.', 'move what you like · O to play again'); return; }
      if (busy() || !W.quiet()) { rest = 0; return; } if ((rest += dt) < 0.15 || (wait -= dt) > 0) return; const ok = judge(); if (gliding() || g.over) return;
      if (g.turn === you) { tell(ok ? (inCheck(g) ? 'Check. Your move.' : 'Your move.') : 'That isn’t a move yet.', ok ? `you have the ${you === 'w' ? 'white' : 'black'} men${who ? `, ${who} has the ${you === 'w' ? 'black' : 'white'}` : ''}` : 'Z puts the men back'); return; }
      if (!ok) { tell(`${name} is waiting for the board to be put right.`, 'Z puts the men back'); return; } tell(`${name} is thinking.`); if (reply) { const m = reply; reply = null; answer(m); } else think();
    },
    key(e) { if (e.repeat) return e.code === 'KeyR' || e.code === 'KeyZ'; if (e.code === 'KeyR') { if (match && !match.over && match.n) { if (!twice) { twice = 1; say(`Give ${O.nameOf(match.id)} the game?`, 'R again to resign'); return true; } twice = 0; settle(0); g.over = 'You resign.'; g.won = 0; write(); fx.play('men'); return true; } if (match) { match.over = false; match.n = 0; line = ''; } asked++; thinking = false; reply = null; brain.stop(); g = newChess(); write(); lay(); fx.play('men'); wait = 0.8; return true; } if (e.code === 'KeyZ') { if (!gliding()) back(); return true; } if (e.code === 'KeyO') { if (match) return true; off = !off; reply = null; asked++; thinking = false; return true; } return false; },
    help: () => '<b>let go</b> put down, or throw &nbsp; <b>Shift</b> low &nbsp; <b>Z</b> put back &nbsp; <b>R</b> ' + (match && !match.over && match.n ? 'resign' : 'new game') + (match ? '' : ' &nbsp; <b>O</b> ' + (off ? 'play' : 'just play about')),
    stand() { asked++; thinking = false; reply = null; if (match && match.over) clear(); else if (match) { match.wait = 0; write(); if (match.n) say(`${O.nameOf(match.id)} will wait for you.`, 'but not all day'); } },
    challenge, callOff, away, get match() { return match; }, chairs: () => match && { yours: seatOf(match.you), theirs: seatOf(other(match.you)) }, save: () => ({ b: g.b.join(''), men: W.bodies.map((m) => { const f = m.foot(), r = (v) => +v.toFixed(5); return [m.pc, m.gone ? 1 : 0, r(f[0]), r(f[1]), r(f[2]), ...m.q.map(r)]; }) }),
    debug: { get g() { return g; }, set g(v) { g = v; }, read, W, manAt, X, Z, lay, get you() { return you; } },
  };
}
