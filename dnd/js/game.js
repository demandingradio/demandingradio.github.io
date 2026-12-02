// Game state: the app is the source of truth. The DM proposes changes; the app checks and applies them.
import { CLASSES, RACES, SPELLS, CONSUMABLES, mod, fmtMod } from './rules.js';
import { d20, luck, roll } from './dice.js';
import { makeCharacter, levelUp, levelForXp, skillBonus, abilityBonus, saveBonus, weaponStats,
  spellAttack, spellDC, castMod, abilKey, uid } from './chargen.js';
import { placeLocation } from './world.js';
import { SKILLS } from './rules.js';

export const MAX_PARTY = 4;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function findChar(camp, target) {
  const t = norm(target);
  const live = camp.party;
  if (!t || ['you', 'player', 'me', 'hero'].includes(t)) return live[0];
  return live.find((c) => norm(c.name) === t)
    || live.find((c) => t.includes(norm(c.name).split(' ')[0]) || norm(c.name).includes(t))
    || null;
}
export function findRegion(camp, ref) {
  const t = norm(ref);
  return camp.world.regions.find((r) => r.id === ref || norm(r.name) === t)
    || camp.world.regions.find((r) => t && (norm(r.name).includes(t) || t.includes(norm(r.name))));
}
export const currentRegion = (camp) => camp.world.regions.find((r) => r.id === camp.location.region);
export const currentLocation = (camp) => { const r = currentRegion(camp); return r && r.locations.find((l) => l.id === camp.location.loc); };

export function timeLabel(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h < 5) return 'Night'; if (h < 8) return 'Dawn'; if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon'; if (h < 20) return 'Evening'; return 'Night';
}

// ---------- slots ----------
export function availableSlotLevel(c, spellLvl) {
  if (spellLvl === 0) return 0;
  const levels = Object.keys(c.slots).map(Number).sort((a, b) => a - b);
  for (const l of levels) if (l >= spellLvl && c.slots[l].used < c.slots[l].max) return l;
  return null;
}
export const knowsSpell = (c, name) => [...c.cantrips, ...c.spells].some((s) => norm(s) === norm(name));
const spellKey = (name) => Object.keys(SPELLS).find((s) => norm(s) === norm(name));

// ---------- option checks: what the player sees before choosing ----------
export function checkPreview(camp, check) {
  const c = camp.party[0];
  if (!check || check.type === 'none') return null;
  const adv = check.adv || 'normal';
  if (check.type === 'skill') return { label: `${check.name} DC ${check.dc}`, bonus: skillBonus(c, canonicalSkill(check.name)), dc: check.dc, adv };
  if (check.type === 'ability') return { label: `${check.name} check DC ${check.dc}`, bonus: abilityBonus(c, check.name), dc: check.dc, adv };
  if (check.type === 'save') return { label: `${check.name} save DC ${check.dc}`, bonus: saveBonus(c, check.name), dc: check.dc, adv };
  if (check.type === 'attack') {
    const w = weaponStats(c, check.name);
    if (!w) return { label: `Attack with ${check.name}`, bonus: 0, dc: check.dc, adv };
    return { label: `${w.name} vs AC ${check.dc}`, bonus: w.hit, dc: check.dc, adv };
  }
  if (check.type === 'spell') {
    const k = spellKey(check.name); const S = k && SPELLS[k];
    if (!S) return { label: check.name, unknown: true };
    const slot = availableSlotLevel(c, S.lvl);
    const blocked = !knowsSpell(c, k) ? 'not known' : slot == null ? 'no slots left' : null;
    const slotTxt = S.lvl === 0 ? 'cantrip' : `level ${S.lvl} slot`;
    if (S.kind === 'atk') return { label: `${k} vs AC ${check.dc} · ${slotTxt}`, bonus: spellAttack(c), dc: check.dc, adv, blocked };
    if (S.kind === 'save') return { label: `${k} · ${ABBR(S.save)} save DC ${spellDC(c)} · ${slotTxt}`, blocked };
    return { label: `${k} · ${slotTxt}`, blocked };
  }
  return null;
}
const ABBR = (a) => String(a || '').toUpperCase().slice(0, 3);
const canonicalSkill = (n) => Object.keys(SKILLS).find((s) => norm(s) === norm(n)) || n;

// ---------- resolve the player's chosen option (app rolls, DM narrates) ----------
// Returns { rolls: [display rolls], lines: [text for DM], chips }
export function resolveOption(camp, option) {
  const c = camp.party[0];
  const check = option.check || { type: 'none' };
  const out = { rolls: [], lines: [], chips: [] };
  const adv = check.adv || 'normal';
  const testRoll = (what, bonus, dc) => {
    const r = d20(adv); const l = luck();
    const total = r.raw + bonus + l;
    const ok = total >= dc;
    out.rolls.push({ who: c.name, what, raw: r.raw, dice: r.dice, mod: bonus, luck: l, total, vs: `DC ${dc}`, result: ok ? 'success' : 'fail' });
    out.lines.push(`${c.name} — ${what}: d20 ${r.dice.join('/')}${adv !== 'normal' ? ` (${adv})` : ''} → ${r.raw} ${fmtMod(bonus)}${l ? ` +${l} luck` : ''} = ${total} vs DC ${dc} → ${ok ? 'SUCCESS' : 'FAIL'}`);
  };
  const attackRoll = (what, hitBonus, ac, critOn = 20) => {
    const r = d20(adv); const l = luck();
    const total = r.raw + hitBonus + l;
    const crit = r.raw >= critOn; const fumble = r.raw === 1;
    const hit = crit || (!fumble && total >= ac);
    out.rolls.push({ who: c.name, what, raw: r.raw, dice: r.dice, mod: hitBonus, luck: l, total, vs: `AC ${ac}`, result: crit ? 'crit' : hit ? 'hit' : 'miss' });
    return { hit, crit, total, raw: r.raw, l };
  };

  if (check.type === 'skill' || check.type === 'ability' || check.type === 'save') {
    const p = checkPreview(camp, check);
    testRoll(p.label.replace(/ DC \d+$/, ''), p.bonus, check.dc);
  } else if (check.type === 'attack') {
    const w = weaponStats(c, check.name) || weaponStats(c, c.weapons[0]);
    const C = CLASSES[c.cls];
    const n = C.extraAttack && c.level >= 5 ? 2 : 1;
    let sneakUsed = false;
    const critOn = C.critRange ? C.critRange(c.level) : 20;
    for (let i = 0; i < n; i++) {
      const a = attackRoll(`${w.name} attack${n > 1 ? ' ' + (i + 1) : ''}`, w.hit, check.dc, critOn);
      let line = `${c.name} — ${w.name} attack${n > 1 ? ` #${i + 1}` : ''}: d20 ${a.raw} ${fmtMod(w.hit)}${a.l ? ` +${a.l} luck` : ''} = ${a.total} vs AC ${check.dc} → ${a.crit ? 'CRITICAL HIT' : a.hit ? 'HIT' : 'MISS'}`;
      if (a.hit) {
        const d = roll(w.dmg, a.crit);
        let total = d.total + w.dmgBonus;
        let extra = '';
        if (C.sneak && !sneakUsed) { const s = roll(`${C.sneak(c.level)}d6`, a.crit); total += s.total; extra = ` incl. sneak attack ${s.total}`; sneakUsed = true; }
        total = Math.max(1, total);
        line += `, damage ${total}${extra}`;
        out.rolls.push({ who: c.name, what: `${w.name} damage`, raw: null, mod: 0, luck: 0, total, vs: '', result: 'damage' });
      }
      out.lines.push(line);
    }
    out.lines.push('(Apply this damage to the target in the combat snapshot.)');
  } else if (check.type === 'spell') {
    const k = spellKey(check.name); const S = k && SPELLS[k];
    if (!S) { out.lines.push(`${c.name} attempts "${check.name}" (unknown spell — narrate as a DM ruling).`); return out; }
    const slot = availableSlotLevel(c, S.lvl);
    if (slot == null) { out.lines.push(`${c.name} tries to cast ${k} but has no slots left — it fizzles.`); out.chips.push({ text: 'No spell slots left', tone: 'bad' }); return out; }
    if (slot > 0) { c.slots[slot].used++; out.chips.push({ text: `Used a level ${slot} slot`, tone: 'info' }); }
    const cm = castMod(c);
    const scaleDice = (dmg) => (S.scale && c.level >= 5 ? dmg.replace(/^1d/, '2d') : dmg);
    if (S.kind === 'atk') {
      const n = S.rays || (S.beams && c.level >= 5 ? 2 : 1);
      for (let i = 0; i < n; i++) {
        const a = attackRoll(`${k}${n > 1 ? ' ' + (i + 1) : ''}`, spellAttack(c), check.dc);
        let line = `${c.name} — ${k}${n > 1 ? ` #${i + 1}` : ''}: d20 ${a.raw} ${fmtMod(spellAttack(c))}${a.l ? ` +${a.l} luck` : ''} = ${a.total} vs AC ${check.dc} → ${a.crit ? 'CRITICAL HIT' : a.hit ? 'HIT' : 'MISS'}`;
        if (a.hit) {
          let total = roll(scaleDice(S.dmg), a.crit).total;
          if (S.addMod) total += cm;
          if (S.agonizing && c.cls === 'Warlock' && c.level >= 2) total += cm;
          total = Math.max(1, total);
          line += `, damage ${total}`;
          out.rolls.push({ who: c.name, what: `${k} damage`, raw: null, mod: 0, luck: 0, total, vs: '', result: 'damage' });
        }
        out.lines.push(line);
      }
    } else if (S.kind === 'save') {
      let line = `${c.name} casts ${k}: targets make a ${ABBR(S.save)} saving throw vs DC ${spellDC(c)} (roll it from the enemy d20 tray).`;
      if (S.dmg) { const d = roll(scaleDice(S.dmg)).total; line += ` Damage rolled: ${d} (half on a successful save${S.lvl === 0 ? ', none for a cantrip' : ''}).`; out.rolls.push({ who: c.name, what: `${k} damage`, raw: null, mod: 0, luck: 0, total: d, vs: `${ABBR(S.save)} DC ${spellDC(c)}`, result: 'damage' }); }
      out.lines.push(line);
    } else if (S.kind === 'auto') {
      if (S.darts) {
        const parts = Array.from({ length: S.darts + (slot - S.lvl) }, () => roll(S.dmg).total);
        const total = parts.reduce((a, b) => a + b, 0);
        out.lines.push(`${c.name} casts ${k}: ${parts.length} darts hit automatically for ${parts.join(' + ')} = ${total} force damage (can be split between targets).`);
        out.rolls.push({ who: c.name, what: `${k} damage`, raw: null, mod: 0, luck: 0, total, vs: '', result: 'damage' });
      } else {
        const t = roll(S.dmg).total;
        out.lines.push(`${c.name} casts ${k}: rolled ${t} (${S.dmg}). ${S.desc}`);
        out.rolls.push({ who: c.name, what: k, raw: null, mod: 0, luck: 0, total: t, vs: '', result: 'info' });
      }
    } else if (S.kind === 'heal') {
      const bonus = (S.addMod ? cm : 0) + (CLASSES[c.cls].healBonus ? 2 + S.lvl : 0);
      const targets = S.group ? camp.party.filter((p) => p.alive) : [findChar(camp, option.check.target) || lowestHp(camp)];
      const parts = [];
      for (const t of targets) {
        const amt = Math.max(1, roll(S.dmg).total + bonus);
        const got = heal(t, amt);
        parts.push(`${t.name} +${got} HP`);
        out.chips.push({ text: `${t.name} +${got} HP`, tone: 'good' });
      }
      out.lines.push(`${c.name} casts ${k}: ${parts.join(', ')}. (ALREADY APPLIED by the app — do not add hp changes for this healing.)`);
    } else {
      out.lines.push(`${c.name} casts ${k}. ${S.desc}`);
    }
  }
  return out;
}

const lowestHp = (camp) => camp.party.filter((p) => p.alive).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];

export function heal(c, amt) {
  const before = c.hp;
  c.hp = Math.min(c.maxHp, c.hp + amt);
  if (c.hp > 0) c.conditions = c.conditions.filter((x) => !/unconscious|dying|stable/i.test(x));
  return c.hp - before;
}

function damage(c, amt) {
  let left = amt;
  if (c.tempHp > 0) { const t = Math.min(c.tempHp, left); c.tempHp -= t; left -= t; }
  c.hp = Math.max(0, c.hp - left);
  if (c.hp === 0) {
    const re = c.resources['Relentless Endurance'];
    if (re && re.used < re.max && amt < c.maxHp * 2) { re.used++; c.hp = 1; return 'relentless'; }
    if (!c.conditions.some((x) => /unconscious/i.test(x))) c.conditions.push('Unconscious');
  }
  return null;
}

// ---------- using an item from the bag (no DM call needed for potions) ----------
export function useConsumable(camp, c, itemName, target) {
  const C = CONSUMABLES[itemName];
  if (!C) return null;
  const it = c.inventory.find((i) => i.name === itemName);
  if (!it || it.qty < 1) return null;
  it.qty -= 1;
  if (it.qty <= 0) c.inventory = c.inventory.filter((i) => i !== it);
  const t = target || c;
  const r = roll(C.heal);
  const got = heal(t, r.total);
  return { text: `${c.name === t.name ? c.name : c.name + ' gives ' + t.name} a ${itemName}: rolled ${r.rolls.join('+')}${C.heal.includes('+') ? C.heal.slice(C.heal.indexOf('+')) : ''} → +${got} HP`, got };
}

export function giveItem(from, to, itemName, qty = 1) {
  const it = from.inventory.find((i) => i.name === itemName);
  if (!it) return false;
  const n = Math.min(qty, it.qty);
  it.qty -= n;
  if (it.qty <= 0) from.inventory = from.inventory.filter((i) => i !== it);
  addItem(to, { name: itemName, qty: n, kind: it.kind, note: it.note });
  return true;
}

function addItem(c, { name, qty = 1, kind, note }) {
  const ex = c.inventory.find((i) => norm(i.name) === norm(name));
  if (ex) { ex.qty += qty; if (note && !ex.note) ex.note = note; return ex; }
  const k = kind || (CONSUMABLES[name] || /potion|scroll|elixir|antitoxin/i.test(name) ? 'consumable' : /sword|axe|bow|dagger|mace|spear|hammer|staff|crossbow|javelin/i.test(name) ? 'weapon' : /armor|mail|shield|cloak|ring|amulet/i.test(name) ? 'armor' : 'gear');
  const it = { name, qty, kind: k, note: note || '' };
  c.inventory.push(it);
  return it;
}

// ---------- rests ----------
export function shortRest(camp) {
  const notes = [];
  for (const c of camp.party) {
    if (!c.alive) continue;
    let gained = 0;
    while (c.hitDice.left > 0 && c.hp < c.maxHp * 0.75) {
      c.hitDice.left--; const r = Math.max(1, roll(`1d${c.hitDice.die}`).total + mod(c.ability.con));
      gained += heal(c, r);
    }
    for (const r of Object.values(c.resources)) if (r.rest === 'short') r.used = 0;
    if (c.pact) for (const s of Object.values(c.slots)) s.used = 0;
    if (gained) notes.push(`${c.name} +${gained} HP`);
  }
  camp.hour += 1;
  return notes;
}
export function longRest(camp) {
  for (const c of camp.party) {
    if (!c.alive) continue;
    c.hp = c.maxHp; c.tempHp = 0;
    c.hitDice.left = Math.min(c.level, c.hitDice.left + Math.max(1, Math.floor(c.level / 2)));
    for (const s of Object.values(c.slots)) s.used = 0;
    for (const r of Object.values(c.resources)) r.used = 0;
    c.conditions = c.conditions.filter((x) => /cursed|diseased/i.test(x));
  }
  camp.hour = 7;
}

// ---------- applying the DM's proposed changes, with guardrails ----------
export function applyChanges(camp, changes) {
  const chips = [];
  const events = { dayEnded: false, levelUps: [] };
  const player = camp.party[0];
  for (const ch of changes || []) {
    try {
      switch (ch.op) {
        case 'hp': {
          const c = findChar(camp, ch.target); if (!c) break;
          const amt = Math.round(Number(ch.amount) || 0); if (!amt) break;
          if (amt > 0) { const g = heal(c, amt); if (g) chips.push({ text: `${c.name} +${g} HP`, tone: 'good' }); }
          else {
            const r = damage(c, Math.min(-amt, 200));
            chips.push({ text: `${c.name} −${-amt} HP`, tone: 'bad' });
            if (r === 'relentless') chips.push({ text: `${c.name}: Relentless Endurance! (1 HP)`, tone: 'good' });
            else if (c.hp === 0) chips.push({ text: `${c.name} is down!`, tone: 'bad' });
          }
          break;
        }
        case 'temp_hp': { const c = findChar(camp, ch.target); if (!c) break; c.tempHp = Math.max(c.tempHp, Math.min(50, Number(ch.amount) || 0)); chips.push({ text: `${c.name} ${c.tempHp} temp HP`, tone: 'good' }); break; }
        case 'item_add': {
          const c = findChar(camp, ch.target) || player; if (!ch.item) break;
          const qty = Math.max(1, Math.min(20, Math.round(Number(ch.qty) || 1)));
          addItem(c, { name: ch.item.trim(), qty, note: ch.note });
          chips.push({ text: `+ ${qty > 1 ? qty + '× ' : ''}${ch.item}${c !== player ? ' (' + c.name + ')' : ''}`, tone: 'good' });
          break;
        }
        case 'item_remove': {
          const c = findChar(camp, ch.target) || camp.party.find((p) => p.inventory.some((i) => norm(i.name) === norm(ch.item))) || player;
          const it = c.inventory.find((i) => norm(i.name) === norm(ch.item)) || c.inventory.find((i) => norm(i.name).includes(norm(ch.item)));
          if (!it) break;
          const qty = Math.max(1, Math.round(Number(ch.qty) || 1));
          it.qty -= qty; if (it.qty <= 0) c.inventory = c.inventory.filter((i) => i !== it);
          chips.push({ text: `− ${qty > 1 ? qty + '× ' : ''}${it.name}`, tone: 'info' });
          break;
        }
        case 'gold': {
          let amt = Math.round(Number(ch.amount) || 0);
          const cap = 100 * player.level;
          if (amt > cap) { chips.push({ text: `Treasure trimmed to ${cap} gp (guardrail)`, tone: 'info' }); amt = cap; }
          if (amt < 0) amt = -Math.min(camp.gold, -amt);
          camp.gold += amt;
          if (amt) chips.push({ text: `${amt > 0 ? '+' : '−'}${Math.abs(amt)} gp`, tone: amt > 0 ? 'good' : 'info' });
          break;
        }
        case 'xp': {
          let amt = Math.round(Number(ch.amount) || 0);
          const cap = 300 * player.level;
          amt = Math.max(0, Math.min(cap, amt)); if (!amt) break;
          chips.push({ text: `+${amt} XP`, tone: 'good' });
          for (const c of camp.party) {
            if (!c.alive) continue;
            c.xp += amt;
            while (levelForXp(c.xp) > c.level) {
              const gains = levelUp(c);
              events.levelUps.push({ name: c.name, level: c.level, gains });
              chips.push({ text: `🎉 ${c.name} reached level ${c.level}!`, tone: 'good' });
            }
          }
          break;
        }
        case 'slot_use': {
          const c = findChar(camp, ch.target); if (!c) break;
          const l = availableSlotLevel(c, Math.max(1, Number(ch.level) || 1));
          if (l == null) { chips.push({ text: `${c.name} had no slot left (ignored)`, tone: 'info' }); break; }
          c.slots[l].used++; chips.push({ text: `${c.name} used a level ${l} slot`, tone: 'info' });
          break;
        }
        case 'resource_use': {
          const c = findChar(camp, ch.target); if (!c) break;
          const key = Object.keys(c.resources).find((k) => norm(k) === norm(ch.name) || norm(k).includes(norm(ch.name)));
          if (!key) break;
          const r = c.resources[key]; const n = Math.max(1, Math.round(Number(ch.amount) || 1));
          if (r.used + n > r.max) { chips.push({ text: `${c.name}: no ${key} left`, tone: 'info' }); break; }
          r.used += n; chips.push({ text: `${c.name} used ${key}`, tone: 'info' });
          break;
        }
        case 'condition_add': {
          const c = findChar(camp, ch.target); if (!c || !ch.condition) break;
          if (!c.conditions.some((x) => norm(x) === norm(ch.condition))) { c.conditions.push(ch.condition); chips.push({ text: `${c.name}: ${ch.condition}`, tone: 'bad' }); }
          break;
        }
        case 'condition_remove': {
          const c = findChar(camp, ch.target); if (!c) break;
          const before = c.conditions.length;
          c.conditions = c.conditions.filter((x) => norm(x) !== norm(ch.condition) && !norm(x).includes(norm(ch.condition)));
          if (c.conditions.length < before) chips.push({ text: `${c.name}: no longer ${ch.condition}`, tone: 'good' });
          break;
        }
        case 'quest_add': {
          if (!ch.title) break;
          const id = ch.id || uid('q');
          if (camp.quests.some((q) => q.id === id || norm(q.title) === norm(ch.title))) break;
          camp.quests.push({ id, title: ch.title, giver: ch.giver || '', status: 'active', objectives: (ch.objectives || []).filter(Boolean).map((t) => ({ text: t, done: false })), notes: [], day: camp.day });
          chips.push({ text: `📜 New quest: ${ch.title}`, tone: 'good' });
          break;
        }
        case 'quest_update': {
          const q = findQuest(camp, ch.id); if (!q) break;
          if (ch.complete_objective) {
            const o = q.objectives.find((x) => !x.done && (norm(x.text) === norm(ch.complete_objective) || norm(x.text).includes(norm(ch.complete_objective)) || norm(ch.complete_objective).includes(norm(x.text))));
            if (o) { o.done = true; chips.push({ text: `✔ ${o.text}`, tone: 'good' }); }
          }
          if (ch.add_objective) { q.objectives.push({ text: ch.add_objective, done: false }); chips.push({ text: `📜 ${q.title}: new objective`, tone: 'info' }); }
          if (ch.note) q.notes.push(ch.note);
          break;
        }
        case 'quest_end': {
          const q = findQuest(camp, ch.id); if (!q || q.status !== 'active') break;
          q.status = ch.status === 'failed' ? 'failed' : 'done';
          if (q.status === 'done') q.objectives.forEach((o) => { o.done = true; });
          chips.push({ text: q.status === 'done' ? `🏆 Quest complete: ${q.title}` : `Quest failed: ${q.title}`, tone: q.status === 'done' ? 'good' : 'bad' });
          break;
        }
        case 'npc_meet': {
          if (!ch.name) break;
          const ex = camp.npcs.find((n) => norm(n.name) === norm(ch.name));
          const reg = currentRegion(camp);
          if (ex) { if (ch.note) ex.note = ch.note; } else { camp.npcs.push({ name: ch.name, note: ch.note || '', where: reg ? reg.name : '', day: camp.day }); chips.push({ text: `👤 Met ${ch.name}`, tone: 'info' }); }
          break;
        }
        case 'discover': {
          const r = findRegion(camp, ch.region) || currentRegion(camp); if (!r || !ch.name) break;
          r.known = true;
          if (!r.locations.some((l) => norm(l.name) === norm(ch.name))) {
            r.locations.push({ id: uid('l'), name: ch.name, kind: ch.kind || 'place', note: ch.note || '', ...placeLocation(r) });
            chips.push({ text: `🗺️ ${ch.name}`, tone: 'info' });
          }
          break;
        }
        case 'region_known': { const r = findRegion(camp, ch.region); if (r && !r.known) { r.known = true; chips.push({ text: `🗺️ Heard of ${r.name}`, tone: 'info' }); } break; }
        case 'move': {
          const r = findRegion(camp, ch.region) || currentRegion(camp); if (!r) break;
          let loc = ch.location ? r.locations.find((l) => norm(l.name) === norm(ch.location)) || r.locations.find((l) => norm(l.name).includes(norm(ch.location)) || norm(ch.location).includes(norm(l.name))) : null;
          if (!loc && ch.location) { loc = { id: uid('l'), name: ch.location, kind: 'place', note: '', ...placeLocation(r) }; r.locations.push(loc); }
          const moved = camp.location.region !== r.id || (loc && camp.location.loc !== loc.id);
          r.known = true; r.visited = true;
          camp.location = { region: r.id, loc: loc ? loc.id : null };
          if (loc) loc.visited = true;
          if (moved) { camp.trail.push({ region: r.id, loc: loc ? loc.id : null }); chips.push({ text: `📍 ${loc ? loc.name : r.name}`, tone: 'info' }); }
          break;
        }
        case 'time': { const h = Math.max(0, Math.min(24, Number(ch.hours) || 0)); camp.hour += h; break; }
        case 'rest': {
          if (camp.combat) break;
          if (ch.type === 'long') {
            if (camp.turnsToday < 2) { chips.push({ text: 'Too soon for a long rest (ignored)', tone: 'info' }); break; }
            longRest(camp); events.dayEnded = true; chips.push({ text: '🌙 Long rest: fully restored', tone: 'good' });
          } else { const n = shortRest(camp); chips.push({ text: `☕ Short rest${n.length ? ': ' + n.join(', ') : ''}`, tone: 'good' }); }
          break;
        }
        case 'recruit': {
          if (camp.party.length >= MAX_PARTY || !ch.name) break;
          if (camp.party.some((p) => norm(p.name) === norm(ch.name))) break;
          const race = Object.keys(RACES).find((r) => norm(r) === norm(ch.race));
          const cls = Object.keys(CLASSES).find((r) => norm(r) === norm(ch.cls));
          const c = makeCharacter({ race, cls, level: player.level, name: ch.name });
          c.personality = ch.personality || '';
          c.xp = player.xp;
          camp.party.push(c);
          chips.push({ text: `🤝 ${c.name} (${c.race} ${c.cls}) joined the party`, tone: 'good' });
          break;
        }
        case 'leave': {
          const c = findChar(camp, ch.target); if (!c || c === player) break;
          camp.party = camp.party.filter((p) => p !== c);
          chips.push({ text: `${c.name} left the party`, tone: 'info' });
          break;
        }
        default: break;
      }
    } catch (e) { console.warn('change failed', ch, e); }
  }
  return { chips, events };
}

function findQuest(camp, id) {
  return camp.quests.find((q) => q.id === id) || camp.quests.find((q) => norm(q.title) === norm(id)) || camp.quests.find((q) => q.status === 'active' && norm(q.title).includes(norm(id)));
}

export const partyDown = (camp) => camp.party.every((c) => c.hp <= 0);

// Compact sheet text for the DM prompt.
export function sheetText(c) {
  const ab = Object.entries(c.ability).map(([k, v]) => `${k.toUpperCase()} ${v}(${fmtMod(mod(v))})`).join(' ');
  const slots = Object.entries(c.slots).map(([l, s]) => `L${l} ${s.max - s.used}/${s.max}`).join(', ');
  const res = Object.entries(c.resources).map(([k, r]) => `${k} ${r.max - r.used}/${r.max}`).join(', ');
  const weapons = c.weapons.map((w) => { const s = weaponStats(c, w); return s ? `${s.name} ${fmtMod(s.hit)} to hit, ${s.dmg}${s.dmgBonus ? fmtMod(s.dmgBonus) : ''}` : w; }).join('; ');
  const lines = [
    `${c.name}${c.isPlayer ? ' (PLAYER)' : ''} — ${c.race} ${c.cls} ${c.level}, HP ${c.hp}/${c.maxHp}${c.tempHp ? ` (+${c.tempHp} temp)` : ''}, AC ${c.ac}, speed ${c.speed}, XP ${c.xp}`,
    `  ${ab}; saves ${c.saves.map((s) => s.toUpperCase()).join('/')}; skills ${c.skills.join(', ')}${c.expertise.length ? ` (expertise ${c.expertise.join(', ')})` : ''}`,
    `  weapons: ${weapons}`,
  ];
  if (c.cantrips.length || c.spells.length) lines.push(`  spells (attack ${fmtMod(spellAttack(c))}, save DC ${spellDC(c)}): cantrips ${c.cantrips.join(', ') || '-'}; known ${c.spells.join(', ') || '-'}; slots ${slots || '-'}`);
  if (res) lines.push(`  resources: ${res}`);
  if (c.conditions.length) lines.push(`  conditions: ${c.conditions.join(', ')}`);
  const items = c.inventory.map((i) => `${i.name}${i.qty > 1 ? ' ×' + i.qty : ''}`).join(', ');
  lines.push(`  carrying: ${items}`);
  if (!c.isPlayer && c.personality) lines.push(`  personality: ${c.personality}`);
  return lines.join('\n');
}
