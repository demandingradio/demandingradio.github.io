// 5e rules data for levels 1-5 (SRD-style). Pure data + small helpers.

export const ABILS = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
export const ABIL_NAMES = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };

export const SKILLS = {
  'Acrobatics': 'dex', 'Animal Handling': 'wis', 'Arcana': 'int', 'Athletics': 'str',
  'Deception': 'cha', 'History': 'int', 'Insight': 'wis', 'Intimidation': 'cha',
  'Investigation': 'int', 'Medicine': 'wis', 'Nature': 'int', 'Perception': 'wis',
  'Performance': 'cha', 'Persuasion': 'cha', 'Religion': 'int', 'Sleight of Hand': 'dex',
  'Stealth': 'dex', 'Survival': 'wis',
};

export const XP_FOR_LEVEL = [0, 0, 300, 900, 2700, 6500, 14000]; // index = level
export const MAX_LEVEL = 5;
export const profBonus = (lvl) => (lvl >= 5 ? 3 : 2);
export const mod = (score) => Math.floor((score - 10) / 2);
export const fmtMod = (n) => (n >= 0 ? '+' + n : String(n));

export const RACES = {
  Human:      { emoji: '🧑', asi: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 }, speed: 30, traits: ['Versatile: +1 to every ability'], blurb: 'Adaptable and ambitious. +1 to everything.' },
  Elf:        { emoji: '🧝', asi: { dex: 2, int: 1 }, speed: 30, skills: ['Perception'], extraCantrip: true, traits: ['Darkvision 60 ft', 'Fey Ancestry: advantage vs charm, immune to magic sleep', 'Trance: 4-hour rest'], blurb: 'Graceful, keen-eyed and long-lived. Dex and Int.' },
  Dwarf:      { emoji: '🧔', asi: { con: 2, wis: 1 }, speed: 25, hpPerLevel: 1, traits: ['Darkvision 60 ft', 'Dwarven Resilience: advantage vs poison, poison resistance', 'Dwarven Toughness: +1 HP per level'], blurb: 'Stout, stubborn and hard to kill. Con and Wis.' },
  Halfling:   { emoji: '🧒', asi: { dex: 2, cha: 1 }, speed: 25, traits: ['Lucky: reroll natural 1s', 'Brave: advantage vs fear', 'Nimble: move through larger creatures'], blurb: 'Small, cheerful and lucky. Dex and Cha.' },
  Dragonborn: { emoji: '🐲', asi: { str: 2, cha: 1 }, speed: 30, traits: ['Breath Weapon: 2d6 in a 15 ft cone (DEX save), once per short rest', 'Damage resistance to your ancestry element'], blurb: 'Proud draconic heritage and a breath weapon. Str and Cha.' },
  Gnome:      { emoji: '🧙', asi: { int: 2, con: 1 }, speed: 25, traits: ['Darkvision 60 ft', 'Gnome Cunning: advantage on Int/Wis/Cha saves vs magic', "Tinker's knack"], blurb: 'Curious, clever tinkerers. Int and Con.' },
  'Half-Elf': { emoji: '🧝‍♂️', asi: { cha: 2 }, asiFree: 2, speed: 30, freeSkills: 2, traits: ['Darkvision 60 ft', 'Fey Ancestry', 'Skill Versatility: two extra skills'], blurb: 'Between two worlds, charming and versatile. Cha plus two.' },
  'Half-Orc': { emoji: '💪', asi: { str: 2, con: 1 }, speed: 30, skills: ['Intimidation'], traits: ['Darkvision 60 ft', 'Relentless Endurance: drop to 1 HP instead of 0, once per long rest', 'Savage Attacks: extra die on melee crits'], blurb: 'Fierce and enduring. Str and Con.' },
  Tiefling:   { emoji: '😈', asi: { cha: 2, int: 1 }, speed: 30, raceCantrip: 'Thaumaturgy', traits: ['Darkvision 60 ft', 'Hellish Resistance: fire resistance', 'Infernal Legacy: Thaumaturgy cantrip'], blurb: 'Infernal blood, sharp wits. Cha and Int.' },
};

export const BACKGROUNDS = {
  Acolyte: ['Insight', 'Religion'], Criminal: ['Deception', 'Stealth'], 'Folk Hero': ['Animal Handling', 'Survival'],
  Noble: ['History', 'Persuasion'], Sage: ['Arcana', 'History'], Soldier: ['Athletics', 'Intimidation'],
  Outlander: ['Athletics', 'Survival'], Urchin: ['Sleight of Hand', 'Stealth'], Entertainer: ['Acrobatics', 'Performance'],
  Hermit: ['Medicine', 'Religion'], Sailor: ['Athletics', 'Perception'], 'Guild Artisan': ['Insight', 'Persuasion'],
};

// Weapons: dice, ability ('str' | 'dex' | 'fin' = best of str/dex), ranged flag
export const WEAPONS = {
  'Greataxe': { dmg: '1d12', abil: 'str' }, 'Handaxe': { dmg: '1d6', abil: 'str' },
  'Longsword': { dmg: '1d8', abil: 'str' }, 'Light Crossbow': { dmg: '1d8', abil: 'dex', ranged: true },
  'Rapier': { dmg: '1d8', abil: 'fin' }, 'Shortbow': { dmg: '1d6', abil: 'dex', ranged: true },
  'Dagger': { dmg: '1d4', abil: 'fin' }, 'Shortsword': { dmg: '1d6', abil: 'fin' },
  'Mace': { dmg: '1d6', abil: 'str' }, 'Scimitar': { dmg: '1d6', abil: 'fin' },
  'Javelin': { dmg: '1d6', abil: 'str' }, 'Longbow': { dmg: '1d8', abil: 'dex', ranged: true },
  'Quarterstaff': { dmg: '1d6', abil: 'str' }, 'Unarmed Strike': { dmg: '1', abil: 'str' },
};

// Spell slot tables by class level (index 1..5) -> array of slots per spell level
const FULL = [null, [2], [3], [4, 2], [4, 3], [4, 3, 2]];
const HALF = [null, [], [2], [3], [3], [4, 2]];
const PACT = [null, { n: 1, lvl: 1 }, { n: 2, lvl: 1 }, { n: 2, lvl: 2 }, { n: 2, lvl: 2 }, { n: 2, lvl: 3 }];

export const CLASSES = {
  Barbarian: {
    emoji: '🪓', hd: 12, order: ['str', 'con', 'dex', 'wis', 'cha', 'int'], saves: ['str', 'con'],
    skillList: ['Animal Handling', 'Athletics', 'Intimidation', 'Nature', 'Perception', 'Survival'], skillCount: 2,
    ac: (c) => 10 + mod(c.ability.dex) + mod(c.ability.con), acNote: 'Unarmored Defense',
    weapons: ['Greataxe', 'Handaxe'], gear: [['Handaxe', 1], ["Explorer's Pack", 1]], extraAttack: true,
    features: {
      1: [['Rage', 'Bonus action: +2 melee damage, resistance to physical damage, advantage on Str checks. 1 minute.'], ['Unarmored Defense', 'AC = 10 + Dex + Con without armor.']],
      2: [['Reckless Attack', 'Gain advantage on melee attacks; attacks against you also have advantage.'], ['Danger Sense', 'Advantage on Dex saves against effects you can see.']],
      3: [['Path of the Berserker: Frenzy', 'While raging, make one extra melee attack as a bonus action (exhaustion after).']],
      4: [['Ability Score Improvement', '+2 to Strength.']],
      5: [['Extra Attack', 'Attack twice when you take the Attack action.'], ['Fast Movement', '+10 ft speed.']],
    },
    resources: (l) => ({ Rage: { max: l >= 3 ? 3 : 2, rest: 'long' } }),
  },
  Fighter: {
    emoji: '⚔️', hd: 10, order: ['str', 'con', 'dex', 'wis', 'cha', 'int'], saves: ['str', 'con'],
    skillList: ['Acrobatics', 'Animal Handling', 'Athletics', 'History', 'Insight', 'Intimidation', 'Perception', 'Survival'], skillCount: 2,
    ac: () => 18, acNote: 'Chain mail + shield',
    weapons: ['Longsword', 'Light Crossbow'], gear: [['Chain Mail', 1], ['Shield', 1], ["Explorer's Pack", 1]], extraAttack: true, dueling: true,
    features: {
      1: [['Fighting Style: Dueling', '+2 damage with a one-handed melee weapon.'], ['Second Wind', 'Bonus action: regain 1d10 + fighter level HP. Once per short rest.']],
      2: [['Action Surge', 'Take one extra action on your turn. Once per short rest.']],
      3: [['Champion: Improved Critical', 'Your weapon attacks crit on 19 or 20.']],
      4: [['Ability Score Improvement', '+2 to Strength.']],
      5: [['Extra Attack', 'Attack twice when you take the Attack action.']],
    },
    resources: (l) => ({ 'Second Wind': { max: 1, rest: 'short' }, ...(l >= 2 ? { 'Action Surge': { max: 1, rest: 'short' } } : {}) }),
    critRange: (l) => (l >= 3 ? 19 : 20),
  },
  Rogue: {
    emoji: '🗡️', hd: 8, order: ['dex', 'con', 'wis', 'int', 'cha', 'str'], saves: ['dex', 'int'],
    skillList: ['Acrobatics', 'Athletics', 'Deception', 'Insight', 'Intimidation', 'Investigation', 'Perception', 'Performance', 'Persuasion', 'Sleight of Hand', 'Stealth'], skillCount: 4, expertise: 2,
    ac: (c) => 11 + mod(c.ability.dex), acNote: 'Leather armor',
    weapons: ['Rapier', 'Shortbow', 'Dagger'], gear: [['Leather Armor', 1], ["Thieves' Tools", 1], ["Burglar's Pack", 1]],
    sneak: (l) => Math.ceil(l / 2),
    features: {
      1: [['Expertise', 'Double proficiency on two skills.'], ['Sneak Attack', 'Extra damage once per turn when you have advantage or an ally is next to the target.'], ["Thieves' Cant", 'Secret rogue language.']],
      2: [['Cunning Action', 'Bonus action Dash, Disengage or Hide.']],
      3: [['Thief: Fast Hands', 'Use objects or Sleight of Hand as a bonus action.'], ['Second-Story Work', 'Climb at full speed.']],
      4: [['Ability Score Improvement', '+2 to Dexterity.']],
      5: [['Uncanny Dodge', 'Reaction: halve damage from an attack you can see.']],
    },
  },
  Monk: {
    emoji: '🥋', hd: 8, order: ['dex', 'wis', 'con', 'str', 'int', 'cha'], saves: ['str', 'dex'],
    skillList: ['Acrobatics', 'Athletics', 'History', 'Insight', 'Religion', 'Stealth'], skillCount: 2,
    ac: (c) => 10 + mod(c.ability.dex) + mod(c.ability.wis), acNote: 'Unarmored Defense',
    weapons: ['Shortsword', 'Unarmed Strike'], gear: [['Darts', 10], ["Explorer's Pack", 1]], extraAttack: true, martialArts: (l) => (l >= 5 ? '1d6' : '1d4'),
    features: {
      1: [['Unarmored Defense', 'AC = 10 + Dex + Wis.'], ['Martial Arts', 'Use Dex for unarmed strikes; bonus-action unarmed strike after attacking.']],
      2: [['Ki', 'Flurry of Blows, Patient Defense, Step of the Wind.'], ['Unarmored Movement', '+10 ft speed.']],
      3: [['Way of the Open Hand', 'Flurry hits can knock prone, push 15 ft or stop reactions.'], ['Deflect Missiles', 'Reaction: reduce ranged weapon damage.']],
      4: [['Ability Score Improvement', '+2 to Dexterity.'], ['Slow Fall', 'Reduce falling damage.']],
      5: [['Extra Attack', 'Attack twice.'], ['Stunning Strike', 'Spend 1 ki: target makes a Con save or is stunned.']],
    },
    resources: (l) => (l >= 2 ? { Ki: { max: l, rest: 'short' } } : {}),
  },
  Cleric: {
    emoji: '✨', hd: 8, order: ['wis', 'con', 'str', 'dex', 'cha', 'int'], saves: ['wis', 'cha'],
    skillList: ['History', 'Insight', 'Medicine', 'Persuasion', 'Religion'], skillCount: 2,
    ac: (c) => 14 + Math.min(2, mod(c.ability.dex)) + 2, acNote: 'Scale mail + shield',
    weapons: ['Mace', 'Light Crossbow'], gear: [['Scale Mail', 1], ['Shield', 1], ['Holy Symbol', 1], ["Priest's Pack", 1]],
    caster: 'full', castAbil: 'wis', cantrips: [3, 3, 3, 4, 4],
    features: {
      1: [['Spellcasting', 'Divine magic, Wisdom-based.'], ['Life Domain: Disciple of Life', 'Healing spells restore extra HP (2 + spell level).']],
      2: [['Channel Divinity', 'Turn Undead, or Preserve Life (restore 5 × level HP spread among allies). Once per short rest.']],
      4: [['Ability Score Improvement', '+2 to Wisdom.']],
      5: [['Destroy Undead', 'Turned undead of CR 1/2 or lower are destroyed.']],
    },
    resources: (l) => (l >= 2 ? { 'Channel Divinity': { max: 1, rest: 'short' } } : {}),
    healBonus: true,
  },
  Druid: {
    emoji: '🌿', hd: 8, order: ['wis', 'con', 'dex', 'int', 'str', 'cha'], saves: ['int', 'wis'],
    skillList: ['Arcana', 'Animal Handling', 'Insight', 'Medicine', 'Nature', 'Perception', 'Religion', 'Survival'], skillCount: 2,
    ac: (c) => 11 + mod(c.ability.dex) + 2, acNote: 'Leather + wooden shield',
    weapons: ['Scimitar'], gear: [['Leather Armor', 1], ['Wooden Shield', 1], ['Druidic Focus', 1], ["Explorer's Pack", 1]],
    caster: 'full', castAbil: 'wis', cantrips: [2, 2, 2, 3, 3],
    features: {
      1: [['Druidic', 'Secret language of druids.'], ['Spellcasting', 'Nature magic, Wisdom-based.']],
      2: [['Wild Shape', 'Turn into a beast you have seen (CR 1/4 at level 2, CR 1/2 at 4). Twice per short rest.'], ['Circle of the Land: Natural Recovery', 'Recover some spell slots on a short rest once a day.']],
      4: [['Ability Score Improvement', '+2 to Wisdom.']],
    },
    resources: (l) => (l >= 2 ? { 'Wild Shape': { max: 2, rest: 'short' } } : {}),
  },
  Bard: {
    emoji: '🎻', hd: 8, order: ['cha', 'dex', 'con', 'wis', 'int', 'str'], saves: ['dex', 'cha'],
    skillList: Object.keys(SKILLS), skillCount: 3,
    ac: (c) => 11 + mod(c.ability.dex), acNote: 'Leather armor',
    weapons: ['Rapier', 'Dagger'], gear: [['Leather Armor', 1], ['Lute', 1], ["Entertainer's Pack", 1]],
    caster: 'full', castAbil: 'cha', cantrips: [2, 2, 2, 3, 3],
    features: {
      1: [['Spellcasting', 'Arcane magic through music, Charisma-based.'], ['Bardic Inspiration', 'Bonus action: give an ally a die (d6; d8 at 5) to add to a roll.']],
      2: [['Jack of All Trades', 'Add half proficiency to any check you are not proficient in.'], ['Song of Rest', 'Allies regain an extra 1d6 HP on a short rest.']],
      3: [['College of Lore: Cutting Words', 'Spend Inspiration to subtract from an enemy roll.'], ['Expertise', 'Double proficiency on two skills.']],
      4: [['Ability Score Improvement', '+2 to Charisma.']],
      5: [['Font of Inspiration', 'Bardic Inspiration recharges on a short rest.']],
    },
    resources: (l, c) => ({ 'Bardic Inspiration': { max: Math.max(1, mod(c.ability.cha)), rest: l >= 5 ? 'short' : 'long' } }),
  },
  Paladin: {
    emoji: '🛡️', hd: 10, order: ['str', 'cha', 'con', 'wis', 'dex', 'int'], saves: ['wis', 'cha'],
    skillList: ['Athletics', 'Insight', 'Intimidation', 'Medicine', 'Persuasion', 'Religion'], skillCount: 2,
    ac: () => 18, acNote: 'Chain mail + shield',
    weapons: ['Longsword', 'Javelin'], gear: [['Chain Mail', 1], ['Shield', 1], ['Holy Symbol', 1], ["Priest's Pack", 1]],
    caster: 'half', castAbil: 'cha', extraAttack: true,
    features: {
      1: [['Divine Sense', 'Sense celestials, fiends and undead nearby.'], ['Lay on Hands', 'Healing pool of 5 × level HP per long rest.']],
      2: [['Fighting Style: Defense', '+1 AC while wearing armor.'], ['Divine Smite', 'On a melee hit, spend a slot: +2d8 radiant (+1d8 per slot level above 1st).']],
      3: [['Divine Health', 'Immune to disease.'], ['Oath of Devotion: Sacred Weapon', 'Channel Divinity: add Cha to attack rolls for 1 minute.']],
      4: [['Ability Score Improvement', '+2 to Strength.']],
      5: [['Extra Attack', 'Attack twice.']],
    },
    resources: (l) => ({ 'Lay on Hands': { max: 5 * l, rest: 'long' } }),
    acBonusAt2: 1,
  },
  Ranger: {
    emoji: '🏹', hd: 10, order: ['dex', 'wis', 'con', 'str', 'int', 'cha'], saves: ['str', 'dex'],
    skillList: ['Animal Handling', 'Athletics', 'Insight', 'Investigation', 'Nature', 'Perception', 'Stealth', 'Survival'], skillCount: 3,
    ac: (c) => 11 + mod(c.ability.dex), acNote: 'Leather armor',
    weapons: ['Longbow', 'Shortsword'], gear: [['Leather Armor', 1], ['Arrows', 20], ["Explorer's Pack", 1]],
    caster: 'half', castAbil: 'wis', extraAttack: true, archery: true,
    features: {
      1: [['Favored Enemy', 'Advantage on tracking and recalling lore about your chosen foes.'], ['Natural Explorer', 'Expert wilderness traveller: no getting lost, double foraging.']],
      2: [['Fighting Style: Archery', '+2 to ranged attack rolls.'], ['Spellcasting', 'Nature magic, Wisdom-based.']],
      3: [['Hunter: Colossus Slayer', 'Once per turn, +1d8 damage to a creature below its max HP.'], ['Primeval Awareness', 'Sense certain creatures nearby.']],
      4: [['Ability Score Improvement', '+2 to Dexterity.']],
      5: [['Extra Attack', 'Attack twice.']],
    },
  },
  Sorcerer: {
    emoji: '🔥', hd: 6, order: ['cha', 'con', 'dex', 'wis', 'int', 'str'], saves: ['con', 'cha'],
    skillList: ['Arcana', 'Deception', 'Insight', 'Intimidation', 'Persuasion', 'Religion'], skillCount: 2,
    ac: (c) => 13 + mod(c.ability.dex), acNote: 'Draconic Resilience',
    weapons: ['Dagger', 'Light Crossbow'], gear: [['Arcane Focus', 1], ["Dungeoneer's Pack", 1]],
    caster: 'full', castAbil: 'cha', cantrips: [4, 4, 4, 5, 5], hpPerLevel: 1,
    features: {
      1: [['Spellcasting', 'Innate magic, Charisma-based.'], ['Draconic Bloodline', 'Dragon ancestry: +1 HP per level and AC 13 + Dex unarmored.']],
      2: [['Font of Magic', 'Sorcery points (= level) to make spell slots or fuel Metamagic.']],
      3: [['Metamagic', 'Twinned Spell and Quickened Spell.']],
      4: [['Ability Score Improvement', '+2 to Charisma.']],
    },
    resources: (l) => (l >= 2 ? { 'Sorcery Points': { max: l, rest: 'long' } } : {}),
  },
  Warlock: {
    emoji: '👁️', hd: 8, order: ['cha', 'con', 'dex', 'wis', 'int', 'str'], saves: ['wis', 'cha'],
    skillList: ['Arcana', 'Deception', 'History', 'Intimidation', 'Investigation', 'Nature', 'Religion'], skillCount: 2,
    ac: (c) => 11 + mod(c.ability.dex), acNote: 'Leather armor',
    weapons: ['Dagger', 'Light Crossbow'], gear: [['Leather Armor', 1], ['Arcane Focus', 1], ["Scholar's Pack", 1]],
    caster: 'pact', castAbil: 'cha', cantrips: [2, 2, 2, 3, 3],
    features: {
      1: [['Otherworldly Patron: the Fiend', "Dark One's Blessing: gain temp HP (Cha + level) when you drop a foe to 0."], ['Pact Magic', 'Few slots, always cast at the highest level, back after a short rest.']],
      2: [['Eldritch Invocations', 'Agonizing Blast (+Cha to Eldritch Blast damage) and Devil\'s Sight.']],
      3: [['Pact of the Blade', 'Summon a magic weapon in your hand.']],
      4: [['Ability Score Improvement', '+2 to Charisma.']],
      5: [['More Invocations', 'Thirsting Blade: attack twice with your pact weapon.']],
    },
  },
  Wizard: {
    emoji: '📘', hd: 6, order: ['int', 'con', 'dex', 'wis', 'cha', 'str'], saves: ['int', 'wis'],
    skillList: ['Arcana', 'History', 'Insight', 'Investigation', 'Medicine', 'Religion'], skillCount: 2,
    ac: (c) => 10 + mod(c.ability.dex), acNote: 'No armor (Mage Armor makes it 13 + Dex)',
    weapons: ['Quarterstaff', 'Dagger'], gear: [['Spellbook', 1], ['Arcane Focus', 1], ["Scholar's Pack", 1]],
    caster: 'full', castAbil: 'int', cantrips: [3, 3, 3, 4, 4],
    features: {
      1: [['Spellcasting', 'Learned arcane magic, Intelligence-based.'], ['Arcane Recovery', 'Once a day on a short rest, recover spell slots.']],
      2: [['School of Evocation: Sculpt Spells', 'Allies automatically avoid your area spells.']],
      4: [['Ability Score Improvement', '+2 to Intelligence.']],
    },
  },
};

// Spells. kind: atk (spell attack), save (target saves), auto, heal, util.
export const SPELLS = {
  // Cantrips
  'Fire Bolt': { lvl: 0, kind: 'atk', dmg: '1d10', scale: true, desc: 'Ranged spell attack, 1d10 fire.' },
  'Ray of Frost': { lvl: 0, kind: 'atk', dmg: '1d8', scale: true, desc: 'Ranged spell attack, 1d8 cold, -10 ft speed.' },
  'Shocking Grasp': { lvl: 0, kind: 'atk', dmg: '1d8', scale: true, desc: 'Melee spell attack, 1d8 lightning, no reactions.' },
  'Chill Touch': { lvl: 0, kind: 'atk', dmg: '1d8', scale: true, desc: 'Ranged spell attack, 1d8 necrotic, no healing.' },
  'Eldritch Blast': { lvl: 0, kind: 'atk', dmg: '1d10', beams: true, agonizing: true, desc: 'Ranged spell attack, 1d10 force (two beams at level 5).' },
  'Produce Flame': { lvl: 0, kind: 'atk', dmg: '1d8', scale: true, desc: 'Hurl a flame: ranged spell attack, 1d8 fire.' },
  'Sacred Flame': { lvl: 0, kind: 'save', save: 'dex', dmg: '1d8', scale: true, desc: 'Dex save or 1d8 radiant.' },
  'Vicious Mockery': { lvl: 0, kind: 'save', save: 'wis', dmg: '1d4', scale: true, desc: 'Wis save or 1d4 psychic and disadvantage on its next attack.' },
  'Poison Spray': { lvl: 0, kind: 'save', save: 'con', dmg: '1d12', scale: true, desc: 'Con save or 1d12 poison.' },
  'Guidance': { lvl: 0, kind: 'util', desc: '+1d4 to one ability check.' },
  'Light': { lvl: 0, kind: 'util', desc: 'An object sheds bright light.' },
  'Mage Hand': { lvl: 0, kind: 'util', desc: 'A spectral hand moves small objects.' },
  'Prestidigitation': { lvl: 0, kind: 'util', desc: 'Minor magical tricks.' },
  'Minor Illusion': { lvl: 0, kind: 'util', desc: 'Create a small sound or image.' },
  'Thaumaturgy': { lvl: 0, kind: 'util', desc: 'Minor wonders: booming voice, flickering flames, tremors.' },
  'Druidcraft': { lvl: 0, kind: 'util', desc: 'Minor nature effects.' },
  'Spare the Dying': { lvl: 0, kind: 'util', desc: 'Stabilise a creature at 0 HP.' },
  'Resistance': { lvl: 0, kind: 'util', desc: '+1d4 to one saving throw.' },
  'Shillelagh': { lvl: 0, kind: 'util', desc: 'Your staff or club uses Wisdom and deals 1d8.' },
  // 1st level
  'Magic Missile': { lvl: 1, kind: 'auto', dmg: '1d4+1', darts: 3, desc: 'Three darts that never miss, 1d4+1 force each.' },
  'Burning Hands': { lvl: 1, kind: 'save', save: 'dex', dmg: '3d6', desc: '15 ft cone, Dex save, 3d6 fire (half on save).' },
  'Thunderwave': { lvl: 1, kind: 'save', save: 'con', dmg: '2d8', desc: '15 ft cube, Con save, 2d8 thunder and pushed 10 ft.' },
  'Guiding Bolt': { lvl: 1, kind: 'atk', dmg: '4d6', desc: 'Ranged spell attack, 4d6 radiant; next attack on it has advantage.' },
  'Inflict Wounds': { lvl: 1, kind: 'atk', dmg: '3d10', desc: 'Melee spell attack, 3d10 necrotic.' },
  'Dissonant Whispers': { lvl: 1, kind: 'save', save: 'wis', dmg: '3d6', desc: 'Wis save or 3d6 psychic and it flees.' },
  'Cure Wounds': { lvl: 1, kind: 'heal', dmg: '1d8', addMod: true, desc: 'Touch: heal 1d8 + modifier.' },
  'Healing Word': { lvl: 1, kind: 'heal', dmg: '1d4', addMod: true, desc: 'Bonus action, range 60 ft: heal 1d4 + modifier.' },
  'Sleep': { lvl: 1, kind: 'auto', dmg: '5d8', desc: 'Creatures with total HP up to 5d8 fall asleep.' },
  'Shield': { lvl: 1, kind: 'util', desc: 'Reaction: +5 AC until your next turn.' },
  'Mage Armor': { lvl: 1, kind: 'util', desc: 'AC becomes 13 + Dex for 8 hours.' },
  'Charm Person': { lvl: 1, kind: 'save', save: 'wis', desc: 'Wis save or the humanoid is charmed for 1 hour.' },
  'Detect Magic': { lvl: 1, kind: 'util', desc: 'Sense magic within 30 ft.' },
  'Bless': { lvl: 1, kind: 'util', desc: 'Up to three allies add 1d4 to attacks and saves.' },
  'Command': { lvl: 1, kind: 'save', save: 'wis', desc: 'One-word command: Wis save or obey.' },
  'Shield of Faith': { lvl: 1, kind: 'util', desc: '+2 AC to a creature.' },
  'Faerie Fire': { lvl: 1, kind: 'save', save: 'dex', desc: 'Dex save or outlined in light: attacks have advantage.' },
  'Entangle': { lvl: 1, kind: 'save', save: 'str', desc: 'Grasping weeds: Str save or restrained.' },
  'Goodberry': { lvl: 1, kind: 'util', desc: 'Ten berries, each heals 1 HP and is a day of food.' },
  'Hex': { lvl: 1, kind: 'util', desc: '+1d6 necrotic on each hit against the target.' },
  "Hunter's Mark": { lvl: 1, kind: 'util', desc: '+1d6 damage on each hit against the target.' },
  'Divine Favor': { lvl: 1, kind: 'util', desc: 'Weapon hits deal +1d4 radiant.' },
  'Hellish Rebuke': { lvl: 1, kind: 'save', save: 'dex', dmg: '2d10', desc: 'Reaction: Dex save, 2d10 fire.' },
  // 2nd level
  'Scorching Ray': { lvl: 2, kind: 'atk', dmg: '2d6', rays: 3, desc: 'Three rays, each a ranged spell attack for 2d6 fire.' },
  'Shatter': { lvl: 2, kind: 'save', save: 'con', dmg: '3d8', desc: '10 ft sphere, Con save, 3d8 thunder.' },
  'Misty Step': { lvl: 2, kind: 'util', desc: 'Bonus action teleport 30 ft.' },
  'Hold Person': { lvl: 2, kind: 'save', save: 'wis', desc: 'Wis save or the humanoid is paralysed.' },
  'Invisibility': { lvl: 2, kind: 'util', desc: 'A creature turns invisible for up to an hour.' },
  'Flaming Sphere': { lvl: 2, kind: 'save', save: 'dex', dmg: '2d6', desc: 'A rolling ball of fire: Dex save, 2d6 fire.' },
  'Spiritual Weapon': { lvl: 2, kind: 'atk', dmg: '1d8', addMod: true, desc: 'Floating weapon: melee spell attack, 1d8 + modifier force.' },
  'Moonbeam': { lvl: 2, kind: 'save', save: 'con', dmg: '2d10', desc: 'Column of moonlight: Con save, 2d10 radiant.' },
  'Prayer of Healing': { lvl: 2, kind: 'heal', dmg: '2d8', addMod: true, group: true, desc: 'Up to six creatures heal 2d8 + modifier (10 minutes).' },
  'Lesser Restoration': { lvl: 2, kind: 'util', desc: 'End a disease or a condition.' },
  'Aid': { lvl: 2, kind: 'util', desc: 'Up to three creatures gain +5 max HP for 8 hours.' },
  // 3rd level
  'Fireball': { lvl: 3, kind: 'save', save: 'dex', dmg: '8d6', desc: '20 ft sphere, Dex save, 8d6 fire.' },
  'Lightning Bolt': { lvl: 3, kind: 'save', save: 'dex', dmg: '8d6', desc: '100 ft line, Dex save, 8d6 lightning.' },
  'Counterspell': { lvl: 3, kind: 'util', desc: 'Reaction: interrupt a spell of 3rd level or lower.' },
  'Fly': { lvl: 3, kind: 'util', desc: 'A creature gains 60 ft flying speed.' },
  'Dispel Magic': { lvl: 3, kind: 'util', desc: 'End spells of 3rd level or lower on a target.' },
  'Hypnotic Pattern': { lvl: 3, kind: 'save', save: 'wis', desc: 'Wis save or charmed and incapacitated.' },
  'Vampiric Touch': { lvl: 3, kind: 'atk', dmg: '3d6', desc: 'Melee spell attack, 3d6 necrotic, heal half.' },
  'Spirit Guardians': { lvl: 3, kind: 'save', save: 'wis', dmg: '3d8', desc: 'Spirits around you: Wis save, 3d8 radiant.' },
  'Revivify': { lvl: 3, kind: 'util', desc: 'Return a creature dead under a minute to life.' },
  'Mass Healing Word': { lvl: 3, kind: 'heal', dmg: '1d4', addMod: true, group: true, desc: 'Up to six creatures heal 1d4 + modifier.' },
  'Call Lightning': { lvl: 3, kind: 'save', save: 'dex', dmg: '3d10', desc: 'Storm bolt: Dex save, 3d10 lightning.' },
};

export const SPELL_LISTS = {
  Wizard: ['Fire Bolt', 'Ray of Frost', 'Shocking Grasp', 'Chill Touch', 'Mage Hand', 'Prestidigitation', 'Minor Illusion', 'Light',
    'Magic Missile', 'Shield', 'Mage Armor', 'Sleep', 'Burning Hands', 'Thunderwave', 'Charm Person', 'Detect Magic',
    'Scorching Ray', 'Misty Step', 'Hold Person', 'Shatter', 'Invisibility', 'Flaming Sphere',
    'Fireball', 'Lightning Bolt', 'Counterspell', 'Fly', 'Dispel Magic', 'Hypnotic Pattern', 'Vampiric Touch'],
  Sorcerer: ['Fire Bolt', 'Ray of Frost', 'Shocking Grasp', 'Poison Spray', 'Mage Hand', 'Prestidigitation', 'Minor Illusion', 'Light',
    'Magic Missile', 'Shield', 'Sleep', 'Burning Hands', 'Thunderwave', 'Charm Person',
    'Scorching Ray', 'Misty Step', 'Hold Person', 'Shatter', 'Invisibility',
    'Fireball', 'Lightning Bolt', 'Counterspell', 'Fly', 'Hypnotic Pattern'],
  Cleric: ['Sacred Flame', 'Guidance', 'Light', 'Thaumaturgy', 'Spare the Dying', 'Resistance',
    'Cure Wounds', 'Healing Word', 'Guiding Bolt', 'Bless', 'Command', 'Inflict Wounds', 'Shield of Faith', 'Detect Magic',
    'Spiritual Weapon', 'Hold Person', 'Lesser Restoration', 'Prayer of Healing', 'Aid',
    'Spirit Guardians', 'Revivify', 'Mass Healing Word', 'Dispel Magic'],
  Druid: ['Produce Flame', 'Shillelagh', 'Druidcraft', 'Guidance', 'Poison Spray', 'Resistance',
    'Cure Wounds', 'Healing Word', 'Entangle', 'Faerie Fire', 'Thunderwave', 'Goodberry', 'Detect Magic',
    'Moonbeam', 'Flaming Sphere', 'Hold Person', 'Lesser Restoration', 'Call Lightning', 'Dispel Magic'],
  Bard: ['Vicious Mockery', 'Minor Illusion', 'Prestidigitation', 'Light', 'Mage Hand',
    'Healing Word', 'Cure Wounds', 'Dissonant Whispers', 'Charm Person', 'Sleep', 'Faerie Fire', 'Thunderwave',
    'Shatter', 'Hold Person', 'Invisibility', 'Lesser Restoration', 'Hypnotic Pattern', 'Dispel Magic'],
  Warlock: ['Eldritch Blast', 'Chill Touch', 'Minor Illusion', 'Mage Hand', 'Prestidigitation',
    'Hex', 'Charm Person', 'Hellish Rebuke', 'Misty Step', 'Hold Person', 'Invisibility', 'Shatter',
    'Counterspell', 'Fly', 'Vampiric Touch', 'Hypnotic Pattern'],
  Paladin: ['Bless', 'Cure Wounds', 'Shield of Faith', 'Command', 'Detect Magic', 'Divine Favor', 'Aid', 'Lesser Restoration'],
  Ranger: ["Hunter's Mark", 'Cure Wounds', 'Goodberry', 'Entangle', 'Detect Magic', 'Lesser Restoration'],
};

export function slotTable(cls, level) {
  const c = CLASSES[cls];
  if (!c || !c.caster) return {};
  if (c.caster === 'pact') { const p = PACT[level]; return { [p.lvl]: p.n }; }
  const arr = (c.caster === 'full' ? FULL : HALF)[level] || [];
  const out = {};
  arr.forEach((n, i) => { out[i + 1] = n; });
  return out;
}
export const maxSpellLevel = (cls, level) => Math.max(0, ...Object.keys(slotTable(cls, level)).map(Number));

// Number of leveled spells a character knows/prepares (simplified).
export function spellsKnown(cls, level, castMod) {
  const c = CLASSES[cls];
  if (!c || !c.caster) return 0;
  if (c.caster === 'half') return level < 2 ? 0 : Math.max(2, Math.floor(level / 2) + Math.max(1, castMod));
  if (c.caster === 'pact') return level + 1;
  return level + Math.max(1, castMod);
}

export const TONES = [
  { name: 'Cosy village mystery', blurb: 'Gentle stakes, odd neighbours, a secret under the harvest festival.' },
  { name: 'Classic heroic quest', blurb: 'An ancient evil stirs; unlikely heroes answer the call.' },
  { name: 'Swashbuckling coast', blurb: 'Pirates, smugglers, sea caves and salt-crusted taverns.' },
  { name: 'Gothic haunting', blurb: 'Mist, candlelight, a cursed family and things that should stay buried.' },
  { name: 'Frontier wilderness', blurb: 'Uncharted wilds, survival, beasts and forgotten ruins.' },
  { name: 'City of intrigue', blurb: 'Guilds, nobles, masks and knives in a sprawling city.' },
  { name: 'Fey-touched whimsy', blurb: 'Bargains with tricksy fey, talking animals, enchanted woods.' },
  { name: 'Desert treasure hunt', blurb: 'Sun-baked ruins, rival delvers and a buried kingdom.' },
  { name: 'Borderland war', blurb: 'A grim frontier between warring powers; hard choices, loyal friends.' },
  { name: 'Northern frost saga', blurb: 'Longships, giants, ice caves and songs of glory.' },
  { name: 'Dungeon delve', blurb: 'A legendary dungeon beneath a boomtown of adventurers.' },
  { name: 'Lost god pilgrimage', blurb: 'A journey across holy sites as an old faith reawakens.' },
];

export const TERRAINS = {
  forest: { color: '#2f5a37', icon: '🌲' }, hills: { color: '#6b7340', icon: '⛰️' }, mountains: { color: '#5b5f66', icon: '🏔️' },
  plains: { color: '#8a8a45', icon: '🌾' }, coast: { color: '#2e6a7f', icon: '🌊' }, swamp: { color: '#3f5446', icon: '🐸' },
  desert: { color: '#a8874a', icon: '🏜️' }, tundra: { color: '#8aa0ab', icon: '❄️' }, farmland: { color: '#7c8a3e', icon: '🏡' },
  city: { color: '#7a5a4a', icon: '🏰' }, badlands: { color: '#8a5a3a', icon: '🪨' }, lake: { color: '#2b5c8a', icon: '💧' },
};

export const TONE_TERRAIN = {
  'Swashbuckling coast': ['coast', 'coast', 'city', 'forest', 'hills', 'swamp', 'plains'],
  'Desert treasure hunt': ['desert', 'desert', 'badlands', 'city', 'mountains', 'coast'],
  'Northern frost saga': ['tundra', 'tundra', 'mountains', 'coast', 'forest', 'hills'],
  'City of intrigue': ['city', 'city', 'farmland', 'coast', 'hills', 'forest'],
};
export const DEFAULT_TERRAIN = ['forest', 'hills', 'mountains', 'plains', 'coast', 'swamp', 'farmland', 'city', 'lake'];

// Items the app can resolve itself without asking the DM.
export const CONSUMABLES = {
  'Potion of Healing': { heal: '2d4+2' },
  'Potion of Greater Healing': { heal: '4d4+4' },
};
