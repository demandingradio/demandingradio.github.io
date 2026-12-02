// Real randomness (crypto) + the positivity bias: +3 luck on 75% of party rolls.

export const LUCK_CHANCE = 0.75;
export const LUCK_BONUS = 3;

function rnd() {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 4294967296;
}
export const die = (n) => 1 + Math.floor(rnd() * n);
export const chance = (p) => rnd() < p;
export const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const luck = () => (chance(LUCK_CHANCE) ? LUCK_BONUS : 0);

// Roll an expression like "2d6+3", "1d4+1", "8d6", "1". crit doubles the dice.
export function roll(expr, crit = false) {
  const m = String(expr).replace(/\s/g, '').match(/^(?:(\d*)d(\d+))?([+-]\d+)?$|^(\d+)$/);
  if (!m) return { total: 0, rolls: [], expr };
  if (m[4]) return { total: Number(m[4]), rolls: [], expr };
  const count = (m[1] ? Number(m[1]) : (m[2] ? 1 : 0)) * (crit ? 2 : 1);
  const sides = Number(m[2] || 0);
  const flat = Number(m[3] || 0);
  const rolls = [];
  for (let i = 0; i < count; i++) rolls.push(die(sides));
  return { total: Math.max(0, rolls.reduce((s, r) => s + r, 0) + flat), rolls, expr: crit ? `${expr} (crit)` : expr };
}

// d20 with advantage/disadvantage. Returns the kept raw value and both dice.
export function d20(adv = 'normal') {
  const a = die(20);
  if (adv === 'normal') return { raw: a, dice: [a] };
  const b = die(20);
  return { raw: adv === 'advantage' ? Math.max(a, b) : Math.min(a, b), dice: [a, b] };
}

// Dice tray handed to the DM each turn so it never invents numbers.
export function makeTray() {
  const list = (n, sides) => Array.from({ length: n }, () => die(sides));
  return {
    party_d20: Array.from({ length: 6 }, () => ({ raw: die(20), luck: luck() })),
    enemy_d20: list(8, 20),
    d4: list(6, 4), d6: list(10, 6), d8: list(8, 8), d10: list(6, 10), d12: list(4, 12),
  };
}

// Probability that d20 + bonus (+ luck 75% of the time) meets dc.
export function successChance(bonus, dc, adv = 'normal') {
  const p1 = (need) => Math.min(1, Math.max(0, (21 - need) / 20));
  const single = (need) => {
    const p = p1(need);
    if (adv === 'advantage') return 1 - (1 - p) ** 2;
    if (adv === 'disadvantage') return p * p;
    return p;
  };
  const need = dc - bonus;
  return LUCK_CHANCE * single(need - LUCK_BONUS) + (1 - LUCK_CHANCE) * single(need);
}
