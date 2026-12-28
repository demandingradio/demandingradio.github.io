// Carriage: Texas hold'em for money, with real cards and real chips, against whoever's sitting round the table: the late game if it's on, or people
// who come over when they see you sit down. Your bet is the chips you've put in the ring in front of you, and a knock on the bare felt (a click, or
// Enter) says you've done; or 1, 2 and 3 do it for you. The rules, and how the others play, are holdem.js; whose turn it is and who has what is always
// its hand, H, and the chips follow. What you buy in with comes out of your pocket (purse.js), and what's left goes back in it when you get up.
import * as THREE from '../vendor/three.module.js';
import { box, round, yawTurn } from './board-solid.js';
import { cardShape, cardStuff, chipShape, chipStuff, buttonStuff, ringOn } from './board-shapes.js';
import { newHand, act, choices, deal as street, share, roundOver, inIt, decide, called, shuffled, chance } from './holdem.js';

const CW = 0.063, CD = 0.088, CH = 0.0005, R = 0.0195, H1 = 0.0034, RING = 0.1, LONG = 0.93, WIDE = 0.56, VALUES = [100, 25, 5, 1], SMALL = 1, BIG = 2, LEAST_IN = 20, TOWN = 4;
// how they play: how good a hand they want, how hard they bet it, how often they've nothing, how well they judge (all 0 to 1)
const STYLE = { lavinia: [0.5, 0.75, 0.35, 1], desmond: [0.62, 0.4, 0.12, 0.75], callum: [0.08, 0.9, 0.7, 0.2], otto: [0.25, 0.35, 0.15, 0.4], gordon: [0.12, 0.45, 0.5, 0.2], benedict: [0.3, 0.75, 0.65, 0.45], milo: [0.4, 0.7, 0.85, 0.7], margaret: [0.7, 0.8, 0.2, 0.85], reggie: [0.2, 0.6, 0.4, 0.4], jocelyn: [0.4, 0.8, 0.5, 0.35], trixie: [0.15, 0.8, 0.6, 0.35], yasmin: [0.6, 0.5, 0.2, 0.8], aurelio: [0.8, 0.2, 0.02, 0.7], bert: [0.5, 0.15, 0.02, 0.35], aubrey: [0.05, 0.6, 0.5, 0.1], teo: [0.2, 0.9, 0.6, 0.45], daniel: [0.55, 0.5, 0.2, 0.55], eamon: [0.35, 0.4, 0.4, 0.5], enid: [0.65, 0.45, 0.25, 0.9], june: [0.45, 0.55, 0.4, 0.65], jules: [0.4, 0.7, 0.5, 0.75], cordelia: [0.3, 0.5, 0.7, 0.55], tamsin: [0.35, 0.6, 0.3, 0.5] };
// who'll come over for a game, the keenest first
const KEEN = ['callum', 'gordon', 'otto', 'benedict', 'lavinia', 'milo', 'trixie', 'reggie', 'teo', 'eamon', 'daniel', 'jocelyn', 'margaret', 'aubrey', 'cordelia', 'yasmin', 'desmond', 'tamsin', 'bert', 'enid', 'aurelio', 'nico', 'chidi', 'pemba', 'seun', 'kenji', 'anselm', 'halina', 'finch', 'sabine'];
const styleOf = (id) => { let q = STYLE[id]; if (!q) { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; q = [0.3 + h % 40 / 100, 0.25 + h % 53 / 100, h % 31 / 100, 0.3 + h % 37 / 100]; } return { tight: q[0], bold: q[1], bluff: q[2], sharp: q[3] }; };
const css = '.pokerTag{position:fixed;left:0;top:0;z-index:11;pointer-events:none;text-align:center;white-space:nowrap;font:15px/1.25 Georgia,serif;color:#f6ecd4;text-shadow:0 1px 3px #000,0 0 10px #000;opacity:0;transition:opacity .25s}.pokerTag.on{opacity:.95}.pokerTag.on.out{opacity:.45}.pokerTag b{font-weight:normal;color:#e6c98a}.pokerTag i{display:block;font-size:13.5px;color:#cfe0ee}.pokerTag.turn b{color:#fff;border-bottom:1px solid #e6c98a}';

export function makePoker({ root, world, stock, show, gone, glide, tell, busy, gliding, fx, say, seats, A, playing }) {
  const on = (x, z, k = 1.09) => (x / WIDE) ** 2 + (z / LONG) ** 2 < k * k, S = world({ inside: (x, z) => on(x, z), rub: 0.55 }), purse = A.purse, gbp = purse.pounds;
  const cards = stock(cardShape(CW, CD, CH), cardStuff(), 52, false), chips = Object.fromEntries(VALUES.map((v) => [v, stock(chipShape(R, H1), chipStuff(v), { 100: 60, 25: 90, 5: 130, 1: 130 }[v])])), slabs = stock(cardShape(CW, CD, 1), cardStuff(), 1), puck = stock(chipShape(0.024, 0.005), buttonStuff(), 1);
  const flatCard = [box(CW, CH, CD)], disc = [round(R, R, 0, H1, 12)], ring = ringOn(root, RING);
  // each chair's own patch of the table: o its edge, d towards the middle, r to the right of whoever's in it
  const T0 = root.position, spots = seats.map((s) => { const x = s.near.x - T0.x, z = s.near.z - T0.z, end = Math.abs(z) > 1, o = end ? [0, Math.sign(z) * LONG] : [Math.sign(x) * 0.49, Math.sign(z) * 0.42], l = Math.hypot(...o), d = [-o[0] / l, -o[1] / l]; return { s, o, d, r: [-d[1], d[0]], yaw: Math.atan2(-d[0], -d[1]), turn: Math.atan2(o[0], o[1]) }; }).sort((a, b) => b.turn - a.turn);
  const N = spots.length;

  let me = -1, C = [0, 0], deck = 0, pack = null, disk = null, H = null, P = [], st = 'idle', wait = 0, note = '', small = '', knocked = null, button = 0, off = false, size = 0, last = [], called4 = 0, broke = false, bought = 0;
  const purseOf = new Map();                       // what each of the others has on the table tonight: { stack, buys, day }
  const mineNow = () => H && P.indexOf(me) >= 0 && st !== 'over' ? H.seats[P.indexOf(me)] : null; let mine = 0;

  // ---------- places: a to the right of whoever sits at i, b towards the middle ----------
  function at(i, a, b) { const q = spots[i]; let x = q.o[0] + q.r[0] * a + q.d[0] * b, z = q.o[1] + q.r[1] * a + q.d[1] * b; const k = Math.hypot(x / WIDE, z / LONG); if (k > 0.94) { x *= 0.94 / k; z *= 0.94 / k; } return { x, z }; }
  // the middle, as you see it: a to your right, b away from you
  const mid = (a, b) => { const q = spots[Math.max(0, me)]; return { x: C[0] + q.r[0] * a + q.d[0] * b, z: C[1] + q.r[1] * a + q.d[1] * b }; };
  const yaw = () => spots[Math.max(0, me)].yaw, MID = 0.275, ringAt = () => at(Math.max(0, me), 0, MID), boardAt = (i) => mid((i - 2) * 0.069, 0), PACK = () => mid(-0.235, 0.0);
  const inRing = (c) => { const q = ringAt(); return Math.hypot(c.p[0] - q.x, c.p[2] - q.z) < RING + 0.01; }, sum = (l) => l.reduce((n, c) => n + c.worth, 0), own = (i) => S.bodies.filter((c) => c.worth && c.own === i), rackOf = (i) => own(i).filter((c) => !c.bet && !(i === me && inRing(c))), bets = (i) => own(i).filter((c) => (i === me ? c.bet || inRing(c) : c.bet));

  // ---------- chips ----------
  function chip(v, i, s) { const c = S.add({ hulls: disc, density: 1700, x: s.x, y: s.y, z: s.z, rub: 0.5, bounce: 0.1, q: yawTurn(Math.random() * 6) }); c.worth = v; c.own = i; c.tall = H1; return show(c, chips[v]); }
  const pile = (i, v, n) => (i === 'pot' ? mid(-0.075 + v * 0.045, 0.115 + n * 0.043) : i === me ? at(i, 0.115 + n * 0.043, 0.055 + v * 0.043) : at(i, 0.09 + (n % 3) * 0.042, 0.055 + v * 0.042));
  function place(v, i, not) { const k = VALUES.indexOf(v), used = S.bodies.filter((c) => c.worth && c !== not); for (let n = 0; n < 5; n++) { const s = pile(i, k, n); for (let j = 0; j < 12; j++) { const y = j * H1; if (!used.some((c) => { const t = c.going || { x: c.p[0], z: c.p[2], y: c.p[1] - H1 / 2 }; return Math.hypot(t.x - s.x, t.z - s.z) < R * 1.8 && Math.abs(t.y - y) < H1 * 0.6; })) return { ...s, y }; } } return { ...pile(i, k, 0), y: 0.05 }; }
  const mint = (v, i, near) => { const s = near || place(v, i); return chip(v, i, { x: s.x, z: s.z, y: s.y + 0.0002 }); };
  function drop(c) { S.remove(c); gone(c); }
  // so much money, as chips: always some small ones to bet with
  function split(n) { const out = {}; let left = n; for (const [v, m] of [[1, 5], [5, 5], [25, 4]]) { const k = Math.floor(left / v), whole = left % (v * m) / v, few = k < m * 2 ? k : m + whole; out[v] = few; left -= few * v; } out[100] = left / 100; return out; }
  function rack(i, n) { for (const c of own(i)) drop(c); const s = split(n); for (const v of VALUES) for (let k = 0; k < s[v]; k++) mint(v, i); for (const c of own(i)) c.awake = 0; }
  // chips worth exactly n out of somebody's: a big one's changed for small ones if it must be
  function take(from, n) {
    const out = [], left = () => n - sum(out); let guard = 0;
    while (left() > 0 && guard++ < 200) { const L = from().filter((c) => !out.includes(c)), fit = L.filter((c) => c.worth <= left()).sort((a, b) => b.worth - a.worth || b.p[1] - a.p[1])[0]; if (fit) { out.push(fit); continue; }
      const big = L.sort((a, b) => a.worth - b.worth)[0]; if (!big) break; const v = big.worth === 100 ? 25 : big.worth / 5, k = big.worth / v, i = big.own, was = big.bet; drop(big); for (let j = 0; j < k; j++) { const c = mint(v, i); c.bet = was; } fx.play('chip', 0.4); }
    return out;
  }
  const slide = (c, to, after, then) => { c.going = { y: 0, ...to }; glide(c, { ...to, after, lift: 0.055 + Math.random() * 0.03, quick: pace() }, () => { c.going = null; fx.play('chip', 0.6); if (then) then(); }); };
  // somebody puts so much more in
  function put(i, n) {
    let k = 0; for (const c of take(() => rackOf(i), n)) { const a = Math.random() * 6.3, e = 0.012 + Math.random() * 0.038, q = i === me ? ringAt() : at(i, -0.02, 0.27), j = bets(i).length; c.bet = true; slide(c, { x: q.x + Math.cos(a) * e, z: q.z + Math.sin(a) * e, y: j > 8 ? 0.008 : 0.002 }, k++ * 0.07); }
  }
  const toRack = (c, i, after) => { c.own = i; c.bet = false; c.shut = false; slide(c, place(c.worth, i, c), after); };
  function sweep() { let k = 0; for (const c of S.bodies.filter((q) => q.worth && q.own !== 'pot' && (q.bet || q.own === me && inRing(q)))) toRack(c, 'pot', k++ * 0.03); return k; }

  // ---------- cards ----------
  const over180 = (a) => [Math.cos(a / 2), 0, -Math.sin(a / 2), 0];
  function setPack(n) { deck = n; if (pack) { drop(pack); pack = null; } if (!n) return; const h = n * CH, s = PACK(); pack = S.add({ hulls: [box(CW, h, CD, 0, 0, 0)], density: 800, x: s.x, y: h / 2 + 0.0001, z: s.z, rub: 0.5, q: over180(yaw()) }); pack.pack = true; pack.look3 = [1, h, 1]; show(pack, slabs); pack.awake = 0; }
  function deal(n, whose, to, turn, up, after) { const s = PACK(), c = S.add({ hulls: flatCard, density: 800, x: s.x, y: deck * CH + 0.001, z: s.z, q: over180(yaw()), rub: 0.38, bounce: 0 }); c.card = n; c.own = whose; show(c, cards, undefined, n); glide(c, { ...to, after, yaw: turn, over: !up, lift: 0.05, quick: 1.9 * pace() }, () => fx.play('card')); return c; }
  const cardsOf = (i) => S.bodies.filter((c) => c.card !== undefined && c.own === i), myCard = (k) => at(me, (k - 0.5) * 0.07 - 0.035, 0.09), theirCard = (i, k) => at(i, -0.045 - k * 0.03, 0.09);
  const muck = (c, after) => { c.own = 'gone'; const n = S.bodies.filter((q) => q.own === 'gone' && q.card !== undefined).length, s = mid(-0.235 + Math.random() * 0.012, 0.115 + Math.random() * 0.012); glide(c, { ...s, y: n * CH, after, over: true, yaw: yaw() + (Math.random() - 0.5) * 0.5, quick: 1.6 * pace(), lift: 0.06 }); };
  // (the dealer straightens what's been knocked)
  function straighten() { cardsOf('board').forEach((c) => { const s = boardAt(H.board.indexOf(c.card)), t = yawTurn(yaw()), e = Math.abs(c.q[0] * t[0] + c.q[1] * t[1] + c.q[2] * t[2] + c.q[3] * t[3]); if (Math.hypot(c.p[0] - s.x, c.p[2] - s.z) > 0.004 || e < 0.9995) glide(c, { ...s, yaw: yaw(), lift: 0.02, quick: 2 }); }); }
  const pace = () => (mineNow() && mineNow().folded ? 1.9 : 1.25), beat = (t) => { wait = t / (mineNow() && mineNow().folded ? 2.4 : 1); };

  // ---------- who's here ----------
  const nameOf = (i) => (i === me ? 'You' : A.nameOf(spots[i].id)), idAt = (i) => A.whoIn(spots[i].s);
  function theirs(id) { let q = purseOf.get(id); const day = A.today(); if (!q || q.day !== day) { q = { day, stack: 60 + Math.floor(Math.random() * 14) * 10, buys: 1 }; purseOf.set(id, q); } return q; }
  // the late game's four or five, if they're there; otherwise a few who like a game come over
  function company() {
    const n = spots.filter((q, i) => i !== me && (idAt(i) || q.coming)).length; if (n >= 3 || called4 >= 8) return;
    const free = spots.map((q, i) => i).filter((i) => i !== me && !idAt(i) && !spots[i].coming && !A.taken(spots[i].s)), who = A.company(KEEN.filter((id) => !spots.some((q) => q.coming === id)), TOWN - n);
    for (const id of who) { const i = free.splice(Math.floor(Math.random() * free.length), 1)[0]; if (i === undefined) break; if (A.sendTo(id, 'poker', spots[i].s)) { spots[i].coming = id; called4++; } }
  }

  // the table as it is before anybody's sat down to it: a pack, and everybody's chips
  function spread() { C = [0, 0]; for (const c of [...S.bodies]) drop(c); pack = disk = null; H = null; P = []; for (let i = 0; i < N; i++) rack(i, 60); setPack(52); ring.visible = false; }

  // ---------- a hand of it ----------
  function buy(n) { if (!purse.put(n)) return; mine = n; bought += n; rack(me, n); fx.play('chip'); note = small = ''; st = 'wait'; wait = 0.3; A.help(); }
  function begin() {
    for (const c of S.bodies.filter((q) => q.card !== undefined || q.worth && q.own === 'pot')) drop(c); last = []; small = ''; size = 0;
    for (let i = 0; i < N; i++) { const id = i === me ? null : idAt(i); spots[i].id = id; if (id) spots[i].coming = null; }
    P = []; for (let i = 0; i < N; i++) { if (i === me) { if (mine > 0) P.push(i); continue; } const id = spots[i].id, q = id && theirs(id); if (!q) { for (const c of own(i)) drop(c); continue; } if (q.stack < BIG && q.buys < 3) { q.stack = 100; q.buys++; } if (q.stack >= BIG) P.push(i); else spots[i].out = true; }
    if (P.length < 2 || !P.includes(me)) { P = []; H = null; st = 'wait'; wait = 1; return; }
    for (const i of P) { const n = i === me ? mine : theirs(spots[i].id).stack, L = own(i); for (const c of L) c.bet = c.shut = false; if (sum(L) !== n || L.length > 34 || L.filter((c) => c.worth === 1).length < 3 && n > 12 || i === me && L.some(inRing)) rack(i, n); }
    // the deal goes round
    do button = (button + 1) % N; while (!P.includes(button));
    { const s = at(button, 0.02, 0.19); if (!disk) { disk = S.add({ hulls: [round(0.024, 0.024, 0, 0.005, 12)], density: 900, x: s.x, y: 0.0003, z: s.z, rub: 0.5 }); disk.tall = 0.005; show(disk, puck); } else glide(disk, { ...s, lift: 0.04 }); }
    const d = shuffled(); setPack(52 - P.length * 2); fx.play('cards'); H = newHand(P.map((i) => ({ id: i, stack: i === me ? mine : theirs(spots[i].id).stack })), P.indexOf(button), SMALL, BIG, d);
    for (const [k, n] of H.blinds) put(P[k], n); for (const c of own(me)) if (c.bet) c.shut = true;
    let t = 0.35; for (let k = 0; k < 2; k++) for (let j = 0; j < P.length; j++) { const s = (H.sb + j) % P.length, i = P[s]; deal(H.seats[s].cards[k], i, i === me ? myCard(k) : theirCard(i, k), i === me ? yaw() : spots[i].yaw + Math.PI, i === me, t); t += 0.1; }
    keep(); st = 'play'; beat(0.5); note = '';
    // (some faces give it away)
    setTimeout(() => { if (st !== 'play' || !H) return; H.seats.forEach((q, k) => { const i = P[k]; if (i === me) return; const y = styleOf(spots[i].id); if (y.sharp < 0.5 && Math.random() < 0.6) { const c = chance(q.cards, [], 1, 120); A.face(spots[i].id, c > 0.62 ? 'smile' : c < 0.38 ? 'sigh' : 'thoughtful'); } }); }, 2600);
  }
  // what's yours is written down as it changes
  function keep() { if (!H) return; H.seats.forEach((q, k) => { if (P[k] === me) { mine = q.stack; purse.at(mine); } else theirs(spots[P[k]].id).stack = q.stack; }); }
  const worded = (i, a) => { const you = i === me, s = you ? '' : 's'; if (a.fold) return `fold${s}`; if (a.allIn) return `${you ? 'are' : 'is'} all in, ${gbp(a.to)}`; if (a.raise) return a.first ? `bet${s} ${gbp(a.to)}` : `raise${s} to ${gbp(a.to)}`; return a.call ? `call${s} ${gbp(a.put)}` : `check${s}`; };
  function does(a) {
    const k = H.turn, i = P[k], q = H.seats[k], got = act(H, a), w = worded(i, got); last[i] = w; note = `${nameOf(i)} ${w}.`;
    if (got.fold) { cardsOf(i).forEach((c, j) => muck(c, j * 0.05)); } else if (i === me) { const have = sum(bets(me)); if (q.bet > have) put(me, q.bet - have); for (const c of bets(me)) { c.bet = true; c.shut = true; } if (!got.put) fx.play('knock'); } else if (got.put) put(i, got.put); else fx.play('knock');
    keep(); size = 0; beat(got.fold ? 0.12 : 0.22);
  }
  function theirGo() { const k = H.turn, i = P[k]; does(decide(H, k, styleOf(spots[i].id))); }
  function over() {
    const R1 = share(H), pot = H.pot(); st = 'paid'; const two = [...H.seats.map((q) => q.all)].sort((a, b) => b - a), back = two[0] - (two[1] || 0);
    H.seats.forEach((q, k) => { q.stack += R1.won[k]; }); const won = R1.won.map((n, k) => n - (H.seats[k].all === two[0] ? back : 0)); keep();
    if (R1.shown) for (const [k, q] of H.seats.entries()) { const i = P[k]; if (q.folded) continue; last[i] = called([...q.cards, ...H.board]); }
    let t = 0; R1.won.forEach((n, k) => { if (n) for (const c of take(() => S.bodies.filter((b) => b.worth && b.own === 'pot' && !b.sent), n)) { c.sent = true; toRack(c, P[k], 0.5 + t++ * 0.035); } }); for (const c of S.bodies) c.sent = false;
    const w = won.map((n, k) => [n, k]).filter(([n, k]) => n > 0 && !H.seats[k].folded).sort((a, b) => b[0] - a[0]), top = R1.pots.length ? w.filter(([, k]) => R1.pots[0].w.includes(k)) : w, [n0, k0] = (top.length ? top : w)[0], i0 = P[k0];
    note = w.length > 1 && top.length > 1 ? `${w.map(([, k]) => (P[k] === me ? 'you' : nameOf(P[k]))).join(' and ').replace(/^y/, 'Y')} share ${gbp(pot - back)}.` : `${nameOf(i0)} win${i0 === me ? '' : 's'} ${gbp(n0)}${R1.shown ? ` with ${last[i0]}` : ''}.`;
    const m = P.indexOf(me); small = R1.shown && m >= 0 && !H.seats[m].folded && !R1.won[m] ? (last[me] === last[i0] ? 'you had the same, but the next card down decides it' : `you had ${last[me]}`) : w.length > 1 && top.length < 2 ? `${P[w.find((q) => q[1] !== k0)[1]] === me ? 'you win' : nameOf(P[w.find((q) => q[1] !== k0)[1]]) + ' wins'} ${gbp(w.find((q) => q[1] !== k0)[0])} on the side` : '';
    if (won[m] > 0) fx.play('ding'); for (const [k, q] of H.seats.entries()) { const i = P[k]; if (i === me || q.folded) continue; if (won[k] > 30) A.face(spots[i].id, 'laugh'); else if (won[k] > 0) A.face(spots[i].id, 'smile'); else if (q.all > 25) A.face(spots[i].id, q.stack ? 'sigh' : 'sad'); }
    const broken = P.filter((i, k) => i !== me && H.seats[k].stack < BIG); if (broken.length) small = `${small ? small + ' · ' : ''}${broken.map(nameOf).join(' and ')} ${broken.length > 1 ? 'are' : 'is'} cleaned out`;
    wait = H.board.length || R1.shown ? 3.6 : 1.9;
  }
  function turnUp(k0 = 0) { H.seats.forEach((q, k) => { const i = P[k]; if (q.folded || i === me || q.up) return; q.up = true; cardsOf(i).forEach((c, j) => glide(c, { ...at(i, (j - 0.5) * 0.069 - 0.05, 0.12), yaw: yaw(), after: k0 + j * 0.1, lift: 0.06, quick: 1.4 }, () => fx.play('card'))); }); }

  // ---------- your go ----------
  const yours = () => st === 'play' && H && H.turn >= 0 && P[H.turn] === me;
  function sizes() { const { least, most } = choices(H), pot = H.pot(), q = H.seats[H.turn], owe = H.high - q.bet, L = [least, Math.round(H.high + (pot + owe) / 2), H.high + pot + owe, H.high + (pot + owe) * 2, most]; return least === null ? [] : L.filter((n, i) => n >= least && n <= most && L.indexOf(n) === i).sort((a, b) => a - b); }
  // chips in the ring brought to n, without saying you've done
  function lay(n) { const have = sum(bets(me)); if (n > have) put(me, n - have); else if (n < have) { let k = 0, back = have - n; for (const c of take(() => bets(me).filter((q) => !q.shut), back)) toRack(c, me, k++ * 0.04); } for (const c of own(me)) if (c.bet && !c.shut) c.loose = true; }
  function knock() {
    if (st === 'paid') { wait = Math.min(wait, 0.1); return; } if (!yours()) return; const n = sum(bets(me)), q = H.seats[H.turn], { owe, least, most } = choices(H), need = q.bet + owe, h = cardsOf(me);
    if (h.length && h.every((c) => { const e = at(me, 0, 0.1); return Math.hypot(c.p[0] - e.x, c.p[2] - e.z) > 0.2; })) { does({ fold: true }); return; }
    if (n < need) { if (n === q.bet) say(`It’s ${gbp(owe)} to stay in.`, '1 puts it in for you · 3 folds'); else say(`${gbp(need - n)} more, or it isn’t a call.`, '1 makes it up for you'); return; }
    if (n > H.high && n < most && (least === null || n < least)) { if (least === null) { lay(need); does({ to: need }); return; } say(`The least you can make it is ${gbp(least)}.`, 'add some more, or take the extra back'); return; }
    does({ to: n });
  }

  // ---------- the names, over their places ----------
  let tags = null; const v = new THREE.Vector3();
  function label(show1) {
    if (!tags) { if (!show1) return; document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })); tags = spots.map(() => { const e = document.createElement('div'); e.className = 'pokerTag'; document.body.appendChild(e); return e; }); }
    tags.forEach((e, i) => {
      const id = spots[i].id, k = P.indexOf(i), q = H && k >= 0 ? H.seats[k] : null, on1 = show1 && i !== me && !!id; e.classList.toggle('on', on1); if (!on1) return;
      const t = `<b>${nameOf(i)}</b> ${q ? (q.stack || st === 'paid' ? gbp(q.stack) : 'all in') : 'sitting out'}<i>${q && last[i] ? last[i] : '&nbsp;'}</i>`; if (e.was !== t) { e.was = t; e.innerHTML = t; } e.classList.toggle('out', !q || q.folded); e.classList.toggle('turn', !!(H && st === 'play' && H.turn === k && k >= 0));
      const s = at(i, 0.02, 0.0); v.set(T0.x + s.x, T0.y + 0.075, T0.z + s.z).project(A.cam); const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight, w = e.offsetWidth / 2 + 8; if (v.z > 1 || Math.abs(v.x) > 1.2 || v.y > 1.5 || v.y < -1.1) { e.classList.remove('on'); return; } e.style.transform = `translate(${Math.max(w, Math.min(innerWidth - w, x)) - w + 8}px,${Math.max(6, Math.min(innerHeight - 150, y - 34))}px)`;
    });
  }

  function step1(dt) {
    if (knocked) { knocked = null; if (!busy()) knock(); } if (off) { tell('Nobody is playing.', 'the cards and chips are yours to play about with · O to play'); return; }
    if (st === 'buy') { const c = purse.cash, L = [50, 100, 200].filter((n) => n <= c); if (c < LEAST_IN) { tell(broke ? 'You’re cleaned out.' : 'You haven’t enough to sit in.', `it takes ${gbp(LEAST_IN)}, and you have ${gbp(c)} · Mina, the purser, cashes cheques`); return; } if (!L.length) L.push(c); tell(broke ? 'You’re cleaned out. Buy in again?' : `Hold’em. The blinds are ${gbp(SMALL)} and ${gbp(BIG)}. How much will you sit down with?`, L.map((n, i) => `<${i + 1}> ${gbp(n)}`).join('   ').replace(/<(\d)>/g, '$1:') + ` · you have ${gbp(c)}`); buys = L; return; }
    if (st === 'wait') { if ((wait -= dt) > 0) return; const n = spots.filter((q, i) => i !== me && idAt(i) && (theirs(idAt(i)).stack >= BIG || theirs(idAt(i)).buys < 3)).length; if (n) { begin(); return; } const c = spots.filter((q) => q.coming).map((q) => A.nameOf(q.coming)); if (spots.some((q, i) => i !== me && idAt(i)) && !c.length) tell('You’ve cleaned the table out.', 'they’ll have money again tomorrow'); else tell(c.length ? `${c.length > 1 ? c.slice(0, -1).join(', ') + ' and ' + c[c.length - 1] + ' are' : c[0] + ' is'} coming over.` : 'Waiting for somebody to play.', `you have ${gbp(mine)} on the table`); if ((asked -= dt) < 0) { asked = 6; company(); } return; }
    if (!H) return; if (st === 'paid') { tell(note, small); if (gliding()) return; if ((wait -= dt) > 0) return; company(); if (mine <= 0) { broke = true; st = 'buy'; purse.at(0); for (const c of S.bodies.filter((q) => q.card !== undefined)) muck(c, 0); H = null; P = []; return; } begin(); return; }
    // your go: it's said, and waits for you
    if (yours()) {
      if (gliding() && !size) return; const q = H.seats[H.turn], { owe, least, most } = choices(H), n = sum(bets(me)), h = H.board.length ? called([...q.cards, ...H.board]) : null, need = q.bet + owe;
      const up = least === null ? '' : ` · 2: ${size || n > need ? 'more' : `raise`}`, what = n > H.high && n > q.bet ? `Knock to ${n >= most ? 'go all in with' : H.high ? 'make it' : 'bet'} ${gbp(n)}.` : owe ? `${gbp(owe)} to stay in${owe >= q.stack ? ', which is all you have' : ''}.` : 'Your go.';
      tell(`${note ? note + ' ' : ''}${what}`, `${h ? `you have ${h} · ` : ''}${gbp(H.pot() + Math.max(0, n - q.bet))} in the pot, ${gbp(Math.max(0, q.stack - Math.max(0, n - q.bet)))} in front of you${n > need ? '\n1: done' : owe ? `\n1: call` : '\n1: check'}${up} · 3: fold`); return;
    }
    if (gliding()) return; if ((wait -= dt) > 0) return;
    if (H.turn >= 0) { const k = H.turn, i = P[k]; if (thought !== H.turn + ':' + H.street + ':' + H.pot()) { thought = H.turn + ':' + H.street + ':' + H.pot(); beat(0.15 + Math.random() * 0.55 + (H.high > 20 ? 0.3 + Math.random() * 0.9 : 0)); tell(note, `${nameOf(i)} is thinking · ${gbp(H.pot())} in the pot`); return; } theirGo(); tell(note, `${gbp(H.pot())} in the pot`); return; }
    if (st === 'play') {
      if (sweep()) { beat(0.2); return; } if (H.board.length && H.street < 4) straighten(); if (H.street === 4 || inIt(H).length === 1) { over(); return; }
      // nobody left who can bet: the hands go face up, and the rest of the cards come slowly
      const quiet = inIt(H).filter((q) => q.stack > 0).length < 2; if (quiet && H.street < 3 && inIt(H).some((q, k) => !q.up && P[H.seats.indexOf(q)] !== me)) { turnUp(); beat(1.1); return; }
      const c = street(H); if (H.street === 4) { turnUp(); beat(0.7); return; } last = last.map((w, i) => (P.indexOf(i) >= 0 && (H.seats[P.indexOf(i)].folded || !H.seats[P.indexOf(i)].stack) ? w : '')); const b = H.board.length - c.length; setPack(deck - c.length); c.forEach((n, j) => { deal(n, 'board', boardAt(b + j), yaw(), true, j * 0.16); }); note = ['', 'The flop.', 'The turn.', 'The river.'][H.street]; tell(note, `${gbp(H.pot())} in the pot`); beat(quiet ? 1.3 : 0.35);
    }
  }
  let thought = '', asked = 0, buys = [];

  return {
    lift: 0.045, throwAt: 0.8, reach: 1.05, hit: (a, c, s) => (a.worth && c && c.worth ? 'chip' : a.worth ? (s > 0.2 ? 'chip' : null) : null), offset: (j) => [0, j * (H1 + 0.0002), 0],
    view(seat, near) { const q = spots[Math.max(0, me)], back = 0.1 - near * 0.14, h = 0.86 - near * 0.44, f = 0.335 - near * 0.13; return { eye: [q.o[0] - q.d[0] * back, h, q.o[1] - q.d[1] * back], at: [q.o[0] + q.d[0] * f, 0, q.o[1] + q.d[1] * f] }; },
    sit(s, only) {
      if (only) { me = 0; spread(); for (const c of S.bodies) c.awake = 0; return; }
      me = spots.findIndex((q) => q.s === s); { const l = Math.min(0.6, Math.hypot(...spots[me].o)); C = [spots[me].o[0] + spots[me].d[0] * l, spots[me].o[1] + spots[me].d[1] * l]; } for (const c of [...S.bodies]) drop(c); pack = disk = null; ring.visible = true; { const q = ringAt(); ring.position.set(q.x, 0.0006, q.z); }
      setPack(52); for (let i = 0; i < N; i++) { const id = i !== me && idAt(i); spots[i].id = id || null; spots[i].out = false; if (id) rack(i, theirs(id).stack); } H = null; P = []; mine = 0; bought = 0; broke = false; called4 = 0; asked = 0; st = 'buy'; wait = 0.6; A.outings.at = 'poker'; note = small = ''; company(); for (const c of S.bodies) c.awake = 0;
    },
    may: (c) => off || (c.pack || c === disk ? false : c.own === me && !c.shut),
    // a chip comes with whatever's on top of it
    grab(c) { if (!c.worth) return [c]; const up = S.bodies.filter((q) => q.worth && q.own === c.own && !q.shut && Math.hypot(q.p[0] - c.p[0], q.p[2] - c.p[2]) < R * 0.9 && q.p[1] > c.p[1] + H1 * 0.5 && q.up() > 0.9).sort((a, b) => a.p[1] - b.p[1]); for (const q of [c, ...up]) q.bet = false; return [c, ...up].slice(0, 12); },
    tap() { knocked = true; }, put(c) { fx.play(c.worth ? 'chip' : 'card'); }, lost(c) { const s = c.worth ? place(c.worth, c.own, c) : at(Math.max(0, me), 0, 0.1); c.set(s.x, (s.y || 0) + 0.0005, s.z, yawTurn(yaw())); },
    step(dt) { step1(dt); label(!off); },
    key(e) {
      const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code), go = e.code === 'Enter' || e.code === 'NumpadEnter'; if (e.repeat) return !!n || go || e.code === 'KeyZ' || e.code === 'KeyO';
      if (go) { knocked = true; return true; } if (e.code === 'KeyZ') { if (!gliding()) cardsOf(me).forEach((c, k) => glide(c, { ...myCard(k), yaw: yaw(), quick: 1.5, lift: 0.05 })); return true; }
      if (e.code === 'KeyO') { if (gliding() || st !== 'buy' && !off) { say('Not with a hand going.', 'get up first'); return true; } off = !off; return true; }
      if (!n) return false; const k = +n[1]; if (off) return true; if (st === 'buy') { if (buys[k - 1] && purse.cash >= LEAST_IN) buy(buys[k - 1]); return true; } if (st === 'paid') { wait = Math.min(wait, 0.1); return true; } if (!yours() || busy() && k !== 2) return true;
      const q = H.seats[H.turn], have = sum(bets(me)); if (k === 1) { const need = q.bet + choices(H).owe; if (have > need) { knock(); return true; } does({ to: need }); } else if (k === 2) { const L = sizes(); if (!L.length) { say('Nobody can call any more than that.', '1 to call'); return true; } if (gliding()) return true; const up = L.find((x) => x > have) ?? L[0]; size = up; lay(up); } else if (k === 3) { if (!choices(H).owe) { say('It costs nothing to stay in.', '1 to check'); return true; } lay(q.bet); does({ fold: true }); }
      return true;
    },
    help: () => (st === 'buy' ? '' : '<b>1</b> check or call &nbsp; <b>2</b> raise, again for more &nbsp; <b>3</b> fold &nbsp; <b>click the felt</b> or <b>Enter</b> to bet the chips in the ring &nbsp; ') + '<b>Z</b> tidy cards',
    // up from the table: your hand's thrown in, and what's in front of you goes back in your pocket
    stand() { off = false; label(false); const q = st === 'play' && mineNow(); if (q) mine = q.stack; purse.at(mine); const n = purse.take(); if (bought) { const w = n - bought; say(w > 0 ? `You get up ${gbp(w)} to the good.` : w < 0 ? `You get up ${gbp(-w)} down.` : 'You get up with what you sat down with.', `you have ${gbp(purse.cash)}`); } mine = bought = 0; for (const s of spots) s.coming = null; A.sendHome('poker'); A.outings.at = null; me = 0; spread(); for (const c of S.bodies) c.awake = 0; st = 'idle'; H = null; },
    debug: { S, get H() { return H; }, get P() { return P; }, get st() { return st; }, get me() { return me; }, get mine() { return mine; }, spots, purseOf, sum, own, bets, idAt, begin, buy, knock, does },
  };
}
