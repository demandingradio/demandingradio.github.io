// Random character builds and level-ups.
import { RACES, CLASSES, BACKGROUNDS, SKILLS, ABILS, SPELLS, SPELL_LISTS, WEAPONS, XP_FOR_LEVEL, MAX_LEVEL,
  mod, slotTable, maxSpellLevel, spellsKnown } from './rules.js';
import { pick, shuffle, die } from './dice.js';

const STANDARD = [15, 14, 13, 12, 10, 8];
const MARTIAL = ['Barbarian', 'Fighter', 'Rogue', 'Monk', 'Ranger', 'Paladin'];
const CASTERS = ['Cleric', 'Druid', 'Bard', 'Wizard', 'Sorcerer', 'Warlock'];

export const randomRace = () => pick(Object.keys(RACES));
export const randomClass = () => pick(Object.keys(CLASSES));

// A companion that complements the player: healers/casters for fighters and vice versa.
export function companionClass(playerCls) {
  if (MARTIAL.includes(playerCls)) return pick(['Cleric', 'Cleric', 'Druid', 'Bard', 'Bard', 'Wizard', 'Sorcerer', 'Warlock']);
  return pick(['Fighter', 'Fighter', 'Barbarian', 'Paladin', 'Paladin', 'Ranger', 'Rogue', 'Monk'].filter((c) => c !== playerCls));
}

let idCounter = 0;
export const uid = (p = 'id') => `${p}${Date.now().toString(36)}${(idCounter++).toString(36)}${die(999)}`;

export function makeCharacter({ race, cls, level = 1, isPlayer = false, name = '' }) {
  race = race || randomRace();
  cls = cls || randomClass();
  const R = RACES[race];
  const C = CLASSES[cls];

  // Ability scores: standard array by class priority, then racial bonuses.
  const ability = {};
  C.order.forEach((a, i) => { ability[a] = STANDARD[i]; });
  for (const [a, n] of Object.entries(R.asi)) ability[a] += n;
  if (R.asiFree) {
    const top = C.order.filter((a) => a !== 'cha').slice(0, R.asiFree);
    top.forEach((a) => { ability[a] += 1; });
  }

  const background = pick(Object.keys(BACKGROUNDS));
  const skills = new Set([...(BACKGROUNDS[background] || []), ...(R.skills || [])]);
  shuffle(C.skillList.filter((s) => !skills.has(s))).slice(0, C.skillCount).forEach((s) => skills.add(s));
  if (R.freeSkills) shuffle(Object.keys(SKILLS)).filter((s) => !skills.has(s)).slice(0, R.freeSkills).forEach((s) => skills.add(s));
  const expertise = C.expertise ? shuffle([...skills]).slice(0, C.expertise) : [];

  const c = {
    id: uid('c'), name: name || '', race, cls, level: 1, xp: 0, isPlayer, alive: true,
    ability, background, skills: [...skills], expertise, saves: C.saves.slice(),
    hp: 0, maxHp: 0, tempHp: 0, ac: 10, speed: R.speed,
    hitDice: { die: C.hd, left: 1 },
    slots: {}, cantrips: [], spells: [], features: [], resources: {}, conditions: [],
    weapons: C.weapons.slice(),
    inventory: [], personality: '', look: '', story: '',
  };

  // Starting kit (no pack bundles: list the useful bits).
  const inv = [];
  C.weapons.filter((w) => w !== 'Unarmed Strike').forEach((w) => inv.push({ name: w, qty: 1, kind: 'weapon' }));
  for (const [g, q] of C.gear) {
    if (/Pack$/.test(g)) continue;
    if (C.weapons.includes(g)) { const it = inv.find((i) => i.name === g); if (it) it.qty += q; continue; }
    inv.push({ name: g, qty: q, kind: /Armor|Mail|Shield/.test(g) ? 'armor' : /Darts|Arrows/.test(g) ? 'weapon' : 'gear' });
  }
  inv.push({ name: 'Potion of Healing', qty: 1, kind: 'consumable' },
    { name: 'Rations', qty: 5, kind: 'gear' }, { name: 'Waterskin', qty: 1, kind: 'gear' },
    { name: 'Bedroll', qty: 1, kind: 'gear' }, { name: 'Torch', qty: 3, kind: 'gear' }, { name: 'Rope (50 ft)', qty: 1, kind: 'gear' });
  c.inventory = inv;

  // Race cantrips
  if (R.raceCantrip) c.cantrips.push(R.raceCantrip);
  if (R.extraCantrip) {
    const pool = SPELL_LISTS.Wizard.filter((s) => SPELLS[s].lvl === 0 && SPELLS[s].kind !== 'util');
    c.cantrips.push(pick(pool));
  }

  // Level 1 HP and features
  const conM = mod(c.ability.con);
  c.maxHp = C.hd + conM + (R.hpPerLevel || 0) + (C.hpPerLevel || 0);
  addFeatures(c, 1);
  learnSpells(c);
  refreshDerived(c);
  c.hp = c.maxHp;

  while (c.level < level) levelUp(c);
  return c;
}

function addFeatures(c, lvl) {
  const f = CLASSES[c.cls].features[lvl] || [];
  for (const [name, desc] of f) c.features.push({ name, desc, level: lvl });
}

function learnSpells(c) {
  const C = CLASSES[c.cls];
  if (!C.caster) return;
  const list = SPELL_LISTS[c.cls] || [];
  const castMod = mod(c.ability[C.castAbil]);
  if (C.cantrips) {
    const want = C.cantrips[c.level - 1];
    const classCantrips = c.cantrips.filter((s) => list.includes(s)).length;
    // Prefer damage cantrips first so there's always an attack option.
    const pool = shuffle(list.filter((s) => SPELLS[s].lvl === 0 && !c.cantrips.includes(s)))
      .sort((a, b) => (SPELLS[a].kind === 'util') - (SPELLS[b].kind === 'util'));
    let need = want - classCantrips;
    if (c.cls === 'Warlock' && !c.cantrips.includes('Eldritch Blast')) { c.cantrips.push('Eldritch Blast'); need--; }
    for (const s of pool) { if (need <= 0) break; if (!c.cantrips.includes(s)) { c.cantrips.push(s); need--; } }
  }
  const maxL = maxSpellLevel(c.cls, c.level);
  const target = spellsKnown(c.cls, c.level, castMod);
  if (maxL < 1) return;
  // Healers always get a healing spell; everyone gets one damage spell where possible.
  const avail = list.filter((s) => SPELLS[s].lvl >= 1 && SPELLS[s].lvl <= maxL && !c.spells.includes(s));
  const prefer = [];
  if (['Cleric', 'Druid', 'Bard', 'Paladin', 'Ranger'].includes(c.cls) && !c.spells.some((s) => SPELLS[s].kind === 'heal')) {
    const h = avail.find((s) => s === 'Cure Wounds' || s === 'Healing Word'); if (h) prefer.push(h);
  }
  if (!c.spells.some((s) => ['atk', 'save', 'auto'].includes(SPELLS[s].kind) && SPELLS[s].dmg)) {
    const d = shuffle(avail.filter((s) => SPELLS[s].dmg && SPELLS[s].kind !== 'heal'))[0]; if (d) prefer.push(d);
  }
  // Newest spell level first, so level-ups feel like a step up.
  const rest = shuffle(avail.filter((s) => !prefer.includes(s))).sort((a, b) => SPELLS[b].lvl - SPELLS[a].lvl);
  for (const s of [...prefer, ...rest]) { if (c.spells.length >= target) break; c.spells.push(s); }
}

export function refreshDerived(c) {
  const C = CLASSES[c.cls];
  c.ac = C.ac(c) + (C.acBonusAt2 && c.level >= 2 ? C.acBonusAt2 : 0);
  c.hitDice.die = C.hd;
  c.hitDice.max = c.level;
  if (c.hitDice.left == null || c.hitDice.left > c.level) c.hitDice.left = c.level;
  // Spell slots: keep "used" counts where possible.
  const table = slotTable(c.cls, c.level);
  const slots = {};
  for (const [lvl, max] of Object.entries(table)) slots[lvl] = { max, used: Math.min(max, (c.slots[lvl] && c.slots[lvl].used) || 0) };
  c.slots = slots;
  c.pact = C.caster === 'pact';
  // Resources
  const res = C.resources ? C.resources(c.level, c) : {};
  const out = {};
  for (const [name, r] of Object.entries(res)) out[name] = { max: r.max, rest: r.rest, used: Math.min(r.max, (c.resources[name] && c.resources[name].used) || 0) };
  if (c.race === 'Half-Orc') out['Relentless Endurance'] = { max: 1, rest: 'long', used: (c.resources['Relentless Endurance'] || {}).used || 0 };
  if (c.race === 'Dragonborn') out['Breath Weapon'] = { max: 1, rest: 'short', used: (c.resources['Breath Weapon'] || {}).used || 0 };
  c.resources = out;
}

// Returns a list of human-readable gains.
export function levelUp(c) {
  if (c.level >= MAX_LEVEL) return [];
  const C = CLASSES[c.cls];
  const R = RACES[c.race];
  c.level += 1;
  const gains = [];
  if (C.features[c.level] && C.features[c.level].some(([n]) => n.startsWith('Ability Score'))) {
    const a = C.order[0];
    const before = c.ability[a];
    c.ability[a] = Math.min(20, c.ability[a] + 2);
    if (c.ability[a] === before) { const b = C.order[1]; c.ability[b] = Math.min(20, c.ability[b] + 2); }
  }
  const hpGain = Math.max(1, Math.floor(C.hd / 2) + 1 + mod(c.ability.con) + (R.hpPerLevel || 0) + (C.hpPerLevel || 0));
  c.maxHp += hpGain; c.hp += hpGain; c.hitDice.left += 1;
  gains.push(`+${hpGain} max HP`);
  addFeatures(c, c.level);
  (C.features[c.level] || []).forEach(([n]) => gains.push(n));
  const before = new Set([...c.cantrips, ...c.spells]);
  learnSpells(c);
  refreshDerived(c);
  const newSpells = [...c.cantrips, ...c.spells].filter((s) => !before.has(s));
  if (newSpells.length) gains.push('New spells: ' + newSpells.join(', '));
  return gains;
}

export const levelForXp = (xp) => { let l = 1; for (let i = 2; i <= MAX_LEVEL; i++) if (xp >= XP_FOR_LEVEL[i]) l = i; return l; };

// ---- derived numbers used by the UI and the dice engine ----
export const profOf = (c) => (c.level >= 5 ? 3 : 2);
export function skillBonus(c, skill) {
  const abil = SKILLS[skill];
  if (!abil) return abilityBonus(c, skill);
  let b = mod(c.ability[abil]);
  if (c.skills.includes(skill)) b += profOf(c) * (c.expertise.includes(skill) ? 2 : 1);
  else if (c.cls === 'Bard' && c.level >= 2) b += Math.floor(profOf(c) / 2);
  return b;
}
const ABIL_ALIASES = { strength: 'str', dexterity: 'dex', constitution: 'con', intelligence: 'int', wisdom: 'wis', charisma: 'cha' };
export function abilKey(name) {
  const n = String(name || '').toLowerCase().trim();
  if (ABILS.includes(n.slice(0, 3)) && (n.length === 3 || ABIL_ALIASES[n])) return n.slice(0, 3);
  return ABIL_ALIASES[n] || null;
}
export function abilityBonus(c, name) { const k = abilKey(name); return k ? mod(c.ability[k]) : 0; }
export function saveBonus(c, name) { const k = abilKey(name); if (!k) return 0; return mod(c.ability[k]) + (c.saves.includes(k) ? profOf(c) : 0); }

export function weaponStats(c, weaponName) {
  const key = Object.keys(WEAPONS).find((w) => w.toLowerCase() === String(weaponName).toLowerCase()) || weaponName;
  const W = WEAPONS[key];
  if (!W) return null;
  const C = CLASSES[c.cls];
  let abil = W.abil;
  if (abil === 'fin') abil = c.ability.dex >= c.ability.str ? 'dex' : 'str';
  let dmg = W.dmg;
  if (C.martialArts && (key === 'Unarmed Strike' || key === 'Shortsword')) {
    abil = c.ability.dex >= c.ability.str ? 'dex' : 'str';
    if (key === 'Unarmed Strike') dmg = C.martialArts(c.level);
  }
  const m = mod(c.ability[abil]);
  let hit = m + profOf(c);
  let dmgBonus = m;
  if (C.archery && W.ranged && c.level >= 2) hit += 2;
  if (C.dueling && !W.ranged && key !== 'Greataxe') dmgBonus += 2;
  if (c.conditions.some((x) => /rag/i.test(x)) && !W.ranged && abil === 'str') dmgBonus += 2;
  return { name: key, hit, dmg, dmgBonus, ranged: !!W.ranged };
}

// Race cantrips use the race's casting ability (elf: Int, tiefling: Cha) when the class has none.
export function castMod(c) {
  const a = CLASSES[c.cls].castAbil || (c.race === 'Elf' ? 'int' : c.race === 'Tiefling' ? 'cha' : null);
  return a ? mod(c.ability[a]) : 0;
}
export const spellAttack = (c) => castMod(c) + profOf(c);
export const spellDC = (c) => 8 + castMod(c) + profOf(c);
