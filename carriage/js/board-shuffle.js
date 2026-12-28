// Carriage: shuffleboard, six metres of waxed oak and eight steel pucks. You take a puck in your hand and shove it: how fast your hand's going when
// you let go (or when it reaches the line) is how fast it goes. Four each, turn about. When they've all gone, only whoever has the furthest puck
// scores, for each of theirs beyond the other's best: 1, 2 or 3 by the lines, 4 for one hanging over the end. First to fifteen.
import { box, round, carry, drop } from './board-solid.js';
import { puckShape, puckStuff, laneLines } from './board-shapes.js';
import { clamp, damp } from './util.js';

const R = 0.03, H = 0.022, HALF = 0.25, END = 2.95, LINE = 1.95, WAX = 0.05, G = 9.81, STEPS = [0.3, 0.6, 0.9], GAME = 15;
const need = (far) => Math.sqrt(2 * WAX * G * Math.max(0, far));        // how fast to go so far

export function makeShuffle({ root, world, stock, show, glide, tell, busy, kept, fx }) {
  laneLines(root, HALF, END, STEPS, LINE); const S = world({ inside: (x, z) => Math.abs(x) < 0.305 && Math.abs(z) < 3, top: (x, z) => (Math.abs(z) < END && Math.abs(x) < HALF ? 0 : -0.03), rub: WAX, walls: [box(0.05, 0.075, 6, 0.28, 0.0075, 0), box(0.05, 0.075, 6, -0.28, 0.0075, 0)] });
  const steel = stock(puckShape(R, H), puckStuff(), 8), disc = [round(R, R, 0, H, 16)], pucks = [], old = kept() || {}, best0 = () => { try { return JSON.parse(localStorage.getItem('carriage_shuffle')) || 0; } catch (e) { return 0; } };
  let score = { me: old.me || 0, them: old.them || 0 }, st = 'throw', turn = 'me', first = 'me', live = null, wait = 0, rest = 0, eye = 3.42, off = false, said = '', still = 0;
  const home = (own, i) => ({ x: (own === 'me' ? -1 : 1) * (0.212 - (i % 2) * 0.066), z: 2.7 - (i >> 1) * 0.066, y: 0 });
  for (const own of ['me', 'them']) for (let i = 0; i < 4; i++) { const h = home(own, i), b = S.add({ hulls: disc, density: 7000, x: h.x, y: 0.0003, z: h.z, rub: WAX, bounce: 0.82 }); b.own = own; b.n = i; b.at = 'home'; b.awake = 0; pucks.push(show(b, steel, own === 'me' ? 0xb02a30 : 0x2c5590)); }
  const left = (own) => pucks.filter((b) => b.own === own && b.at === 'home'), far = (b) => (b.at === 'gone' && b.p[1] > -0.012 && Math.abs(b.p[0]) < HALF + 0.01 && b.p[2] > -END - R ? b.p[2] + END : 9);      // how far short of the end it lies; 9: it's off
  const worth = (d) => (d < 0.03 ? 4 : d < 0.3 ? 3 : d < 0.6 ? 2 : d < 0.9 ? 1 : 0);
  function rack(quick) { pucks.forEach((b, i) => { const h = home(b.own, b.n); if (quick) { b.set(h.x, 0.0003, h.z); b.redraw = true; b.awake = 0; } else glide(b, { ...h, after: i * 0.05, lift: 0.12, quick: 1.6 }); b.at = 'home'; }); }
  function away(b) { b.at = 'gone'; live = b; st = 'going'; rest = 0; still = 0; fx.play('slide', clamp(Math.hypot(b.v[0], b.v[2]) / 2.6, 0.2, 1)); }

  // the other player: knock yours off if it's the furthest, or else lay one up near the end; and never quite where they meant
  function theirs() {
    const b = left('them')[0], mine = pucks.filter((p) => p.own === 'me' && far(p) < 0.95).sort((p, q) => far(p) - far(q))[0], own = Math.min(...pucks.filter((p) => p.own === 'them').map(far)), n = () => Math.random() + Math.random() + Math.random() - 1.5; st = 'theirs';
    const hitting = mine && far(mine) < own && Math.random() < 0.75, x = hitting ? mine.p[0] : clamp(n() * 0.13, -0.18, 0.18), z = hitting ? mine.p[2] - 0.45 : -END + 0.1 + Math.random() * 0.35, x0 = clamp(x * 0.5, -0.15, 0.15), z0 = 2.35;
    glide(b, { x: x0, z: z0, y: 0, lift: 0.03 }, () => { const D = Math.hypot(x - x0, z0 - z), v = need(D) * (1 + n() * 0.026), a = Math.atan2(x - x0, z0 - z) + n() * 0.007; b.v = [Math.sin(a) * v, 0, -Math.cos(a) * v]; b.w = [0, n() * 3, 0]; b.wake(); away(b); });
  }
  function count() {
    const f = (own) => pucks.filter((b) => b.own === own).map(far).sort((a, b) => a - b), m = f('me'), t = f('them'), pts = (a, b) => a.filter((d) => d < b[0]).reduce((n, d) => n + worth(d), 0), a = pts(m, t), b = pts(t, m), mine = m.reduce((n, d) => n + (d < 9 ? worth(d) : 0), 0);
    score.me += a; score.them += b; const was = best0(); if (mine > was) try { localStorage.setItem('carriage_shuffle', JSON.stringify(mine)); } catch (e) { /* it isn't kept */ }
    said = a ? `${a} to you.` : b ? `${b} to the train.` : 'Nobody scores.'; if (mine > was && mine > 0) said += ` Your best four yet: ${mine}.`; first = a ? 'me' : b ? 'them' : first === 'me' ? 'them' : 'me'; st = score.me >= GAME || score.them >= GAME ? 'won' : 'counted'; if (a) fx.play('ding'); rest = 0;
  }
  function again() { if (st === 'won') score = { me: 0, them: 0 }; rack(); turn = first; st = 'throw'; live = null; wait = 0.4; said = ''; fx.play('clack'); }

  return {
    may: (b) => off || (st === 'throw' && turn === 'me' && b.own === 'me' && (b.at === 'home' || b.at === 'hand')), hit: (a, b, s) => (b && s > 0.15 ? 'clack' : null),
    view(_, near) { const down = near * 0.25; return { eye: [0, 0.85 - down, eye], at: [0, 0, eye - 1.42] }; },
    sit() { eye = 3.42; live = null; rack(true); st = 'throw'; turn = first; wait = 0.5; rest = 0; },
    pick(b, spot) {
      const s = spot() || [b.p[0], b.p[2]], f = b.foot(), ox = f[0] - s[0], oz = f[2] - s[1], to = [f[0], 0.0008, f[2]], hand = [0, 0]; b.at = 'hand'; carry(b, () => ({ to, q: [0, 0, 0, 1], stiff: 24 })); fx.play('pickup'); let done = false;
      const h = { list: [b], t: 0, yaw: 0, move(p, dt) { const x = to[0], z = to[2], k = 1 - Math.exp(-dt * 22); to[0] = clamp(p[0] + ox * Math.exp(-h.t * 5), -0.216, 0.216); to[2] = clamp(p[1] + oz * Math.exp(-h.t * 5), -END, 2.9); hand[0] += ((to[0] - x) / dt - hand[0]) * k; hand[1] += ((to[2] - z) / dt - hand[1]) * k; if (to[2] < LINE && !done && !off) { done = true; kit(); } }, end() { if (!done) let_go(); } };
      const let_go = () => { drop(b); const v = Math.hypot(...hand), c = v > 0.5 ? 2.2 * Math.sqrt(Math.min(v, 3.8) / 2.2) / v : 1;      // (evened out a little, or a mouse is far harder to judge than an arm)
         b.v = [hand[0] * c, 0, hand[1] * c]; b.w = [0, b.w[1], 0]; if (off) { b.at = 'gone'; return; } if (-b.v[2] > 0.35) away(b); }, kit = () => { let_go(); h.move = () => {}; h.gone = true; if (st !== 'going') away(b); }; return h; },
    tap() { if (st === 'counted' || st === 'won') again(); }, lost() {}, put() {},
    step(dt) {
      const go = live && (st === 'going' || st === 'counting'), at = go ? clamp(live.p[2] + 1.45, -1.3, 3.42) : st === 'counted' || st === 'won' ? -1.3 : 3.42; eye = damp(eye, at, go ? 5 : 2.6, dt); if (off) { tell('Nobody is playing.', 'O to play again'); return; }
      const line = `${score.me} to you, ${score.them} to the train · first to ${GAME}`;
      if (st === 'going') { still = S.quiet() || (live.p[1] < -0.3 && still > 0.6) ? still + dt : live.p[1] < -0.3 ? still + dt : 0; if (still > 1.1) { const d = far(live); said = d > 8 ? 'Off the end.' : worth(d) ? `In the ${worth(d)}.` : 'Short.'; live = null; turn = turn === 'me' ? 'them' : 'me'; if (!left('me').length && !left('them').length) count(); else { if (!left(turn).length) turn = turn === 'me' ? 'them' : 'me'; st = 'throw'; wait = 0.7; } } else tell('', ''); return; }
      if (st === 'counted') { tell(said, `${line} · click to clear the table`); return; } if (st === 'won') { tell(score.me > score.them ? `You win, ${score.me} to ${score.them}.` : `The train wins, ${score.them} to ${score.me}.`, 'click for another game'); return; }
      if (st !== 'throw' || busy() || (wait -= dt) > 0) return; if (turn === 'them') { tell(said || 'The train’s turn.', line); if (eye > 2.9) theirs(); return; } tell(`${said ? said + ' ' : ''}Your turn: take a red puck and shove it.`, `${left('me').length} left · ${line} · best four ${best0()}`);
    },
    key(e) { if (e.repeat) return e.code === 'KeyR'; if (e.code === 'KeyR') { if (busy() || st === 'going' || st === 'theirs') return true; score = { me: 0, them: 0 }; first = 'me'; st = 'counted'; again(); return true; } return false; },
    help: () => '<b>shove and let go</b> slide it &nbsp; <b>R</b> new game', stand() { live = null; }, save: () => ({ ...score }), debug: { S, pucks, far, theirs, count, get st() { return st; }, get turn() { return turn; }, get score() { return score; }, need },
  };
}
