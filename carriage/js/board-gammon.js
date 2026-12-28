// Carriage: backgammon with real men and real dice. You throw the dice yourself, and what they show is how they lie; then you move your men, any way
// you like, and once everything's still the game looks at the board. If it's somewhere your throw could have got you, that was your turn, and the
// other player throws and moves with their own hand. The rules are backgammon.js. White sits at the car's front side and comes home on the right.
import { box, round, yawTurn } from './board-solid.js';
import { gammonBoard, dieShape, dieStuff, manShape, lacquer } from './board-shapes.js';
import { newBoard, plays, choose, step as after, diceOf, won, pips } from './backgammon.js';

const W = 0.042, BAR = 0.036, RIM = 0.018, DEEP = 0.21, F = 0.006, HIGH = 0.02, R = 0.019, H = 0.009, OUT = BAR / 2 + 6 * W + RIM, DIE = 0.0155;
const WHITE = 0xe8d9b4, BLACK = 0x5c1f16;
export const GAMMON = { W, BAR, RIM, DEEP, F, HIGH, OUT };

export function makeGammon({ root, world, stock, show, glide, tell, busy, gliding, rival, kept, empty, fx, hint }) {
  gammonBoard(root, GAMMON); const wall = (w, d, x, z) => box(w, HIGH, d, x, HIGH / 2, z), edge = DEEP + RIM / 2;
  const inBoard = (x, z) => Math.abs(x) < OUT && Math.abs(z) < DEEP + RIM, onRim = (x, z) => inBoard(x, z) && (Math.abs(x) < BAR / 2 || Math.abs(x) > OUT - RIM || Math.abs(z) > DEEP);
  const S = world({ inside: (x, z) => Math.abs(x) < 0.35 && Math.abs(z) < 0.375, top: (x, z) => (inBoard(x, z) ? F : 0), rub: 0.4,
    walls: [wall(OUT * 2, RIM, 0, edge), wall(OUT * 2, RIM, 0, -edge), wall(RIM, DEEP * 2, OUT - RIM / 2, 0), wall(RIM, DEEP * 2, RIM / 2 - OUT, 0), wall(BAR, DEEP * 2, 0, 0)] });
  const men = stock(manShape(R, H), lacquer(0.36), 30), dice = stock(dieShape(DIE), dieStuff(), 2), disc = [round(R, R, 0, H, 12)], cube = [box(DIE, DIE, DIE, 0, DIE / 2, 0)];
  let b = newBoard(), you = 'w', who = null, turn = 'w', phase = 'roll', roll = null, can = null, wait = 0, rest = 0, off = false, D = [], going = false, over = null, bad = '';
  const other = (w) => (w === 'w' ? 'b' : 'w'), side = (w) => (w === 'w' ? 1 : -1);

  // ---------- where things go ----------
  const px = (p) => (p <= 6 ? BAR / 2 + (6.5 - p) * W : p <= 12 ? -(BAR / 2 + (p - 6.5) * W) : p <= 18 ? -(BAR / 2 + (18.5 - p) * W) : BAR / 2 + (p - 18.5) * W), pz = (p) => (p <= 12 ? 1 : -1);
  const slot = (p, j) => ({ x: px(p), z: pz(p) * (DEEP - R - 0.0008 - (j % 5) * (R * 2 + 0.0012)), y: F + Math.floor(j / 5) * H });
  const offSlot = (w, n) => ({ x: OUT + 0.031, z: side(w) * (0.19 - Math.floor(n / 5) * 0.041), y: (n % 5) * H }), barSlot = (w, n) => ({ x: 0, z: side(w) * (0.05 + (n % 4) * 0.04), y: HIGH + Math.floor(n / 4) * H });
  // which point a place on the table is: 1 to 24, 26 the bar, 0 off the board; -1 nowhere much
  function point(x, z) { if (x > OUT) return 0; if (!inBoard(x, z)) return -1; if (Math.abs(x) < BAR / 2 + 0.002) return 26; const i = Math.min(5, Math.floor((Math.abs(x) - BAR / 2) / W)); return z > 0 ? (x > 0 ? 6 - i : 7 + i) : x > 0 ? 19 + i : 18 - i; }
  const all = () => S.bodies.filter((m) => m.who), where = (m) => point(m.p[0], m.p[2]), flat = (m) => Math.abs(m.up()) > 0.94 && m.p[1] > -0.01;
  const free = (at, m) => !all().some((o) => o !== m && Math.hypot(o.p[0] - at.x, o.p[2] - at.z) < R * 1.5 && Math.abs(o.p[1] - at.y - H / 2) < H * 0.7);
  function open(p, m) { for (let j = 0; j < 15; j++) { const s = p === 'w' || p === 'b' ? offSlot(p, j) : slot(p, j); if (free(s, m)) return s; } return slot(p, 14); }
  const openBar = (w, m) => { for (let j = 0; j < 12; j++) { const s = barSlot(w, j); if (free(s, m)) return s; } return barSlot(w, 0); };
  const topMan = (p, w) => all().filter((m) => m.who === w && where(m) === p).sort((a, c) => c.p[1] - a.p[1] > 0.004 ? 1 : a.p[1] - c.p[1] > 0.004 ? -1 : Math.abs(a.p[2]) - Math.abs(c.p[2]))[0];

  function man(w, x, y, z, q) { const m = S.add({ hulls: disc, density: 1500, x, y, z, rub: 0.42, bounce: 0.18, q }); m.who = w; m.tall = H; return show(m, men, w === 'w' ? WHITE : BLACK); }
  function layDice() { D = [0, 1].map((i) => { const d = S.add({ hulls: cube, density: 1250, x: 0.11 + i * 0.03, y: F + 0.0004, z: 0, rub: 0.35, bounce: 0.42 }); d.die = true; return show(d, dice); }); }
  function lay() {
    for (const m of [...S.bodies]) S.remove(m); empty(); for (let p = 1; p < 25; p++) for (let j = 0; j < Math.abs(b[p]); j++) { const s = slot(p, j); man(b[p] > 0 ? 'w' : 'b', s.x, s.y + 0.0003 * (1 + Math.floor(j / 5)), s.z); }
    for (const [w, i, k] of [['w', 0, 26], ['b', 25, 27]]) { for (let j = 0; j < b[i]; j++) { const s = offSlot(w, j); man(w, s.x, s.y + 0.0004, s.z); } for (let j = 0; j < b[k]; j++) { const s = barSlot(w, j); man(w, s.x, s.y + 0.0004, s.z); } } layDice();
  }
  { const s = kept(); if (s && s.b && s.b.length === 28 && s.men && s.men.length === 30) { b = s.b; turn = s.turn; phase = s.phase; roll = s.roll; for (const [w, x, y, z, ...q] of s.men) man(w, x, y, z, q); layDice(); s.dice && s.dice.forEach(([x, y, z, ...q], i) => D[i].set(x, y, z, q)); } else lay(); for (const m of S.bodies) m.awake = 0; if (phase === 'move') can = plays(b, turn, roll); over = won(b); }

  // ---------- the dice ----------
  const shows = (d) => { const ux = d.m[3], uy = d.m[4], uz = d.m[5], a = [ux, uy, uz], i = a.map(Math.abs).indexOf(Math.max(...a.map(Math.abs))); return Math.abs(a[i]) < 0.985 ? 0 : [[1, 6], [2, 5], [3, 4]][i][a[i] > 0 ? 0 : 1]; };
  function readDice() { for (const d of D) { if (d.p[1] < -0.01 || !inBoard(d.p[0], d.p[2])) return 'Off the board.'; if (!shows(d)) return 'A die’s leaning on something.'; } return null; }
  const fling = (d, vx, vz) => { d.v = [vx, -0.15, vz]; d.w = [0, 1, 2].map(() => (Math.random() - 0.5) * 60); };
  let tumbled = null;
  // the other player's throw: up into their hand, and out across the board
  function theirs() { const s = side(turn); going = true; let n = 0; D.forEach((d, i) => glide(d, { x: s * (0.08 + i * 0.03), z: s * 0.17, y: 0.1, lift: 0.13, asIs: true, after: i * 0.08 }, () => { d.hold = null; if (++n === 2) D.forEach((e, j) => fling(e, s * (0.35 + Math.random() * 0.25 + j * 0.1), -s * (0.75 + Math.random() * 0.5))); if (n === 2) { going = false; phase = 'rolling'; rest = 0; } })); }
  function rolled() {
    bad = readDice(); if (bad) { phase = 'roll'; if (turn === you) tidyDice(); wait = 0.6; return; } roll = diceOf(shows(D[0]), shows(D[1])); can = plays(b, turn, roll); phase = 'move'; wait = turn === you ? 0 : 0.7; fx.play('tick'); const s = Math.sign(D[0].p[0]) || 1;
    D.forEach((d, i) => glide(d, { x: s * (0.115 + i * 0.028), z: 0, y: F, lift: 0.045, asIs: true, quick: 1.4 }));
  }
  function tidyDice() { D.forEach((d, i) => glide(d, { x: 0.1 + i * 0.03, z: 0, y: F, lift: 0.08, quick: 1.3 })); }

  // ---------- the men ----------
  function read() { const n = Array(28).fill(0); for (const m of all()) { if (!flat(m)) return null; const p = where(m), s = m.who === 'w' ? 1 : -1; if (p < 0) return null; if (p === 0) n[m.who === 'w' ? 0 : 25]++; else if (p === 26) n[m.who === 'w' ? 26 : 27]++; else if (n[p] * s < 0) return null; else n[p] += s; } return n; }
  const same = (a, c) => a.every((v, i) => v === c[i]);
  function next() { over = won(b); turn = other(turn); phase = 'roll'; roll = null; can = null; bad = ''; wait = 0.5; if (over) fx.play('ding'); }
  function judge() { const n = read(); if (!n) return 'no'; const k = n.join(); if (can.ends.has(k) && can.most) { b = n; next(); return 'done'; } if (same(n, b)) return 'start'; return can.on.has(k) ? 'part' : 'no'; }
  function answer() {
    const how = choose(b, turn, roll), w = turn; going = true; const go = (i) => { if (i >= how.length) { going = false; const n = read(); if (n && !same(n, b)) lay(); next(); return; }
      const [from, to] = how[i], m = topMan(from > 25 ? 26 : from, w); if (!m) { b = how.slice(i).reduce((q, s) => after(q, w, s), b); going = false; lay(); next(); return; } b = after(b, w, how[i]); let late = i ? 0.1 : 0;
      if (to > 0 && to < 25) { const t = all().find((o) => o.who !== w && where(o) === to); if (t) { glide(t, { ...openBar(other(w), t), lift: 0.09 }); late = 0.4; } }
      glide(m, { ...open(to === 0 || to === 25 ? w : to, m), after: late, lift: 0.075 }, () => { fx.play('chip'); go(i + 1); }); }; go(0);
  }
  // the men go back to where they stood when the turn began
  function back() { const used = new Set(), want = []; for (const w of ['w', 'b']) { const s = w === 'w' ? 1 : -1; for (let p = 1; p < 25; p++) if (b[p] * s > 0) want.push([w, p, b[p] * s]); want.push([w, 26, b[w === 'w' ? 26 : 27]], [w, 0, b[w === 'w' ? 0 : 25]]); }
    const short = []; for (const [w, p, n] of want) { const here = all().filter((m) => m.who === w && flat(m) && where(m) === p).slice(0, n); here.forEach((m) => used.add(m)); for (let i = here.length; i < n; i++) short.push([w, p]); }
    let k = 0; const taken = []; for (const [w, p] of short) { const m = all().find((o) => o.who === w && !used.has(o)); if (!m) continue; used.add(m); let s; for (let j = 0; j < 15; j++) { s = p === 26 ? barSlot(w, j) : p === 0 ? offSlot(w, j) : slot(p, j); if (free(s, m) && !taken.some((t) => Math.hypot(t.x - s.x, t.z - s.z) < 0.01 && Math.abs(t.y - s.y) < 0.004)) break; } taken.push(s); glide(m, { ...s, after: k++ * 0.08, quick: 1.4, lift: 0.08 }); } }
  // where the man in your hand could go
  function hints(m) { if (phase !== 'move' || turn !== you || m.who !== you || !can) return []; const from = where(m), out = []; for (const e of [...can.ends.values(), ...can.on.values()]) for (const h of e.how) if ((h[0] > 25 ? 26 : h[0]) === from) out.push(h[1]); return [...new Set(out)].map((p) => { const s = p === 0 || p === 25 ? open(you, m) : open(p, m); return [s.x, s.y + 0.0006, s.z]; }); }

  return {
    lift: 0.035, throwAt: 0.75, reach: 0.38, top: (x, z) => (onRim(x, z) ? HIGH : inBoard(x, z) ? F : 0), hit: (a, c, s) => (a.die || (c && c.die) ? 'die' : c ? 'chip' : s > 0.25 ? 'board' : null),
    may: (m) => !going && (m.die ? off || (turn === you && phase === 'roll' && !over) : true),
    sit(s) { you = s.near.z > s.board.root.position.z ? 'w' : 'b'; who = rival(s); wait = 0.5; rest = 0; going = false; bad = ''; if (phase === 'rolling') phase = 'roll'; },
    grab(m) { if (!m.die) { hint(hints(m)); return [m]; } return [m, D.find((d) => d !== m)]; }, taken(m) { tumbled = m.die ? D.map(() => [Math.random() * 6, 9 + Math.random() * 5, 7 + Math.random() * 5]) : null; },
    // (dice turn over and over in your hand)
    tumbling: (m) => m.die, tumble(m, t) { const [a, u, v] = tumbled[D.indexOf(m)], x = (a + t * u) / 2, z = (a * 2 + t * v) / 2, sx = Math.sin(x), cx = Math.cos(x), sz = Math.sin(z), cz = Math.cos(z); return [sx * cz, -sx * sz, cx * sz, cx * cz]; },
    thrown(d, yours) { d.w = [0, 1, 2].map((i) => d.w[i] * 0.4 + (Math.random() - 0.5) * 50); if (yours && !off && phase === 'roll') { phase = 'rolling'; rest = 0; } },
    clear(m, x, z) { hint([]); if (!m.who) return 0; const p = point(x, z), ts = p > 0 && p < 25 ? all().filter((o) => o !== m && o.who !== m.who && where(o) === p) : []; if (ts.length !== 1 || phase !== 'move' || m.who !== you) return 0; glide(ts[0], { ...openBar(ts[0].who, ts[0]), lift: 0.09 }); return 0.45; },
    put() { fx.play('chip', 0.8); wait = 0.1; }, flung() { hint([]); }, lost(m) { if (m.die) { m.set(0.1 + D.indexOf(m) * 0.03, F + 0.0005, 0, yawTurn(0)); return; } const s = open(m.who, m); m.set(s.x, s.y + 0.0005, s.z, yawTurn(0)); },
    step(dt) {
      const name = who || 'The train'; if (off) { tell('Nobody is playing.', 'throw the dice, move what you like · O to play again'); return; } if (over) { tell(over === you ? 'You’re all home. You’ve won.' : `${name} is all home, and has won.`, 'R sets up another game'); return; }
      const mine = turn === you; if (going || busy() || !S.quiet()) { rest = 0; return; } if ((rest += dt) < 0.12 || (wait -= dt) > 0) return;
      if (phase === 'rolling') { rolled(); return; }
      if (phase === 'roll') { if (mine) tell(bad ? `${bad} Throw again.` : 'Your throw.', 'pick up the dice, and let go with your hand moving'); else { tell(`${name} throws.`); theirs(); } return; }
      const d = roll.length === 4 ? `double ${roll[0]}s` : `${roll[0]} and ${roll[1]}`; if (!can.most) { if (rest < 1.8) { tell(mine ? `You threw ${d}, and nothing can move.` : `${name} threw ${d}, and can’t move.`); return; } next(); return; }
      if (!mine) { tell(`${name} threw ${d}.`); answer(); return; } const j = judge(); if (j === 'done') return;
      tell(j === 'no' ? 'That isn’t where the dice can take you.' : j === 'part' ? `${d}: go on.` : `You threw ${d}.`.replace('threw double', 'threw a double:').replace('a double: ', 'double '), j === 'no' ? 'Z puts the men back' : `your men are the ${you === 'w' ? 'white, and come home on your right' : 'red, and come home on your left'} · ${pips(b, you)} steps to go, ${pips(b, other(you))} for ${who || 'the train'}`);
    },
    key(e) { if (e.repeat) return e.code === 'KeyR' || e.code === 'KeyZ'; if (going || gliding()) return ['KeyR', 'KeyZ', 'KeyO'].includes(e.code); if (e.code === 'KeyR') { b = newBoard(); turn = you; phase = 'roll'; roll = can = over = null; bad = ''; lay(); fx.play('men'); wait = 0.6; return true; } if (e.code === 'KeyZ') { back(); return true; } if (e.code === 'KeyO') { off = !off; return true; } return false; },
    help: () => '<b>let go</b> put down, or throw &nbsp; <b>Z</b> put back &nbsp; <b>R</b> new game &nbsp; <b>O</b> ' + (off ? 'play' : 'just play about'),
    stand() { going = false; hint([]); if (phase === 'rolling') phase = 'roll'; const n = read(); if (!n || !same(n, b)) if (phase !== 'move' || !can || !(can.on.has((n || []).join()) || can.ends.has((n || []).join()))) lay(); },
    save: () => { const r = (v) => +v.toFixed(5), f = (m) => [...m.foot().map(r), ...m.q.map(r)]; return { b, turn, phase: phase === 'rolling' ? 'roll' : phase, roll, men: all().map((m) => [m.who, ...f(m)]), dice: D.map(f) }; },
    debug: { S, get D() { return D; }, read, shows, lay, slot, point, topMan, open, get b() { return b; }, set b(v) { b = v; }, get turn() { return turn; }, set turn(v) { turn = v; }, get phase() { return phase; }, set phase(v) { phase = v; }, get roll() { return roll; }, get can() { return can; } },
  };
}
