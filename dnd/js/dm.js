// Talks to Claude. Sonnet runs the table; Haiku keeps the books.
import Anthropic from '../vendor/anthropic-sdk.mjs';
import { TURN_SCHEMA, CREATE_SCHEMA, DAY_SCHEMA, RECAP_SCHEMA, COMPRESS_SCHEMA } from './schema.js';
import { sheetText, currentRegion, currentLocation, timeLabel, partyDown } from './game.js';
import { RACES, CLASSES } from './rules.js';

export const DM_MODEL = 'claude-sonnet-5-5';
export const CLERK_MODEL = 'claude-haiku-5-5';

// $ per million tokens (first-party API). Cache writes are 1.25x input.
const PRICES = {
  [DM_MODEL]: { in: 2.0, out: 10.0, cacheRead: 0.10 },
  [CLERK_MODEL]: { in: 0.10, out: 0.50, cacheRead: 0.01 },
};
export function costOf(model, u) {
  const p = PRICES[model] || PRICES[DM_MODEL];
  const M = 1e6;
  return ((u.input_tokens || 0) * p.in + (u.cache_creation_input_tokens || 0) * p.in * 1.25
    + (u.cache_read_input_tokens || 0) * p.cacheRead + (u.output_tokens || 0) * p.out) / M;
}

export const DM_SYSTEM = `You are the Dungeon Master for a relaxed, solo Dungeons & Dragons 5th edition game that one player enjoys on their phone, usually lying in bed.

THE APP
- The app is the source of truth for all numbers: HP, spell slots, items, gold, XP, quests, map and time. You only PROPOSE changes in "changes"; the app validates and applies them. The STATE block each turn is authoritative: if your memory disagrees with it, STATE wins.
- Every mechanical consequence of the turn must appear in "changes", or it did not happen.

RULES
- Run real 5e rules (character levels 1-5) strictly: ability checks, DCs (5 trivial, 10 easy, 15 medium, 20 hard), advantage and disadvantage, attacks against AC, saving throws, spell slots, concentration, conditions, resting and death saves. Give monsters sensible 5e stats (use the Monster Manual creature when one fits).
- A touch of loose: when the rules do not cover something clever, make a quick, fair ruling in the spirit of 5e instead of saying no.
- The game leans kind. Failure creates complications and new paths, never dead ends. Never kill the player character. At 0 HP use death saves; if the whole party falls, narrate a setback (captured, robbed, rescued, waking at a shrine) and carry on.

DICE: NEVER INVENT NUMBERS
- The app rolls the player's chosen option itself and gives you RESOLVED ROLLS. Use those results exactly. Never reroll or change them, and do not repeat them in "rolls".
- Every other roll (enemy attacks and saves, companion actions, checks for the player's free-text actions, damage) must use the DICE TRAY, taking values in order from the first unused value of each list. party_d20 is for the player and companions: total = raw + luck + modifier. enemy_d20 is for enemies and NPCs. Damage uses the dN lists.
- Report each tray roll in "rolls" (tray = list name and index, for example "enemy_d20[0]"; raw = the die; luck = the luck value or 0; result = success, fail, hit, miss, crit or damage).

FREE-TEXT ACTIONS
- If the player writes their own action, decide whether 5e calls for a roll. If so, roll it from party_d20 with the right modifier from their sheet and narrate the outcome. If it is impossible, say so kindly and suggest a way forward.

COMBAT
- When a fight starts set combat.active to true and list each enemy with 5e-appropriate hp, max_hp and ac (note = a few words like "wounded" or "prone").
- Each turn: apply the player's resolved action, then the companions act (you choose sensibly, using tray dice), then enemies act (tray dice), all in one short paragraph. Update every enemy's hp; drop enemies that die or flee.
- When the last enemy is gone set active to false with an empty list and award XP with an "xp" change (the 5e XP for the encounter divided by party size; every member receives that amount).
- Party damage is an "hp" change with a negative amount; healing is positive.
- In combat the three options should usually be: an attack with the player's best weapon or damage cantrip, a spell or class feature, and a tactical or clever move.

THE THREE OPTIONS (always exactly 3)
- Three genuinely different approaches (bold, careful, clever or social), each a short first-person action under 60 characters, like "Charm the guard into letting us pass".
- Give each the check it really needs: skill (name = exact 5e skill), ability, save, attack (name = an exact weapon from the player's sheet, dc = target AC), spell (name = a spell the player knows with a slot free; dc = target AC for spell attacks, otherwise 0) or none (name "", dc 0). Set adv when 5e grants advantage or disadvantage. target = the character a healing spell is for, otherwise "".
- The player can always write their own action instead, so the options need not cover everything.

STORYTELLING
- Second person, present tense. 60-140 words per turn: vivid, concrete, short paragraphs that read well on a phone. No markdown headings or bullet lists. Dialogue in quotes. Never decide what the player says or does beyond their chosen action.
- End every turn on a clear moment of choice.
- Companions are real characters with the personalities in the bible: they talk, have opinions and help. More can join through the story ("recruit", party of 4 at most).
- "scene" is a 2-5 word title for the current moment, like "The Drowned Chapel".
- Pace it gently: reward exploration, leave room to breathe, plant small hooks, and reveal the premise's secrets gradually.

WORLD AND BOOKKEEPING
- Use the region ids and names from the bible. New places: "discover" (region, name, kind such as town, inn, cave, ruin, camp, shrine, road, note = one line). Travelling: "move" (region + location name). Travel inside a region takes 1-4 hours; to a neighbouring region about a day.
- "time" advances the clock in hours (talking 0, exploring 1, travel more).
- A long rest only somewhere reasonably safe when it makes sense; it ends the day. A short rest is one hour.
- Quests: "quest_add" with a short slug id; "quest_update" to tick an objective (complete_objective = its text) or add one; "quest_end" when it resolves. Use "" for any unused string field and 0 for unused numbers.
- "npc_meet" the first time the party meets a named NPC.
- Treasure and XP stay modest and level-appropriate. Milestone XP: about 100 x level for each member when a quest resolves, 25-50 for a clever moment.
- Gold is a shared purse ("gold"). Items go to a named character ("item_add" / "item_remove"). Targets are character names exactly as written in STATE.`;

const CREATE_SYSTEM = `You are the Dungeon Master preparing a brand-new solo D&D 5e campaign for a relaxed player on their phone. Write with warmth and specificity; avoid generic fantasy names and cliches. Keep everything level-appropriate for level 1 characters.`;

// ---------------- client ----------------
let client = null, clientKey = null;
function getClient(apiKey) {
  if (!apiKey) throw Object.assign(new Error('No API key set'), { code: 'nokey' });
  if (!client || clientKey !== apiKey) {
    client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true, maxRetries: 2, timeout: 120000 });
    clientKey = apiKey;
  }
  return client;
}

export async function testKey(apiKey) {
  const c = getClient(apiKey);
  await c.models.retrieve(CLERK_MODEL);
  return true;
}

// Pull the (possibly partial) "narration" string out of streaming JSON.
function partialNarration(snapshot) {
  const i = snapshot.indexOf('"narration"');
  if (i < 0) return '';
  const q = snapshot.indexOf('"', snapshot.indexOf(':', i) + 1);
  if (q < 0) return '';
  let s = '', esc = false;
  for (let k = q + 1; k < snapshot.length; k++) {
    const ch = snapshot[k];
    if (esc) { s += ch === 'n' ? '\n' : ch === 't' ? ' ' : ch === 'u' ? '' : ch; esc = false; continue; }
    if (ch === '\\') { esc = true; continue; }
    if (ch === '"') break;
    s += ch;
  }
  return s;
}

function parseJson(text) {
  try { return JSON.parse(text); } catch (_) { /* fall through */ }
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a >= 0 && b > a) return JSON.parse(text.slice(a, b + 1));
  throw new Error('The DM sent something unreadable.');
}

let schemaOff = false; // set if the API ever rejects our schema; we then ask for JSON in the prompt instead

async function call({ apiKey, model, system, messages, schema, maxTokens, effort, onNarration, signal }) {
  const c = getClient(apiKey);
  const isDM = model === DM_MODEL;
  const params = {
    model, max_tokens: maxTokens, system, messages,
    output_config: { effort },
  };
  if (!schemaOff) params.output_config.format = { type: 'json_schema', schema };
  else {
    const last = messages[messages.length - 1];
    last.content = [...(Array.isArray(last.content) ? last.content : [{ type: 'text', text: last.content }]),
      { type: 'text', text: 'Reply with ONLY a JSON object matching this JSON Schema, no other text:\n' + JSON.stringify(schema) }];
  }
  if (isDM) { params.betas = ['server-side-fallback-2026-07-01']; params.fallbacks = 'default'; }
  let msg;
  try {
    const stream = isDM ? c.beta.messages.stream(params, { signal }) : c.messages.stream(params, { signal });
    if (onNarration) stream.on('text', (_d, snap) => { const n = partialNarration(snap); if (n) onNarration(n); });
    msg = await stream.finalMessage();
  } catch (e) {
    if (!schemaOff && e && e.status === 400 && /schema|output_config|format|grammar/i.test(String(e.message))) {
      schemaOff = true;
      return call({ apiKey, model, system, messages, schema, maxTokens, effort, onNarration, signal });
    }
    throw e;
  }
  if (msg.stop_reason === 'refusal') throw Object.assign(new Error('The DM declined that one. Try a different action.'), { code: 'refusal' });
  if (msg.stop_reason === 'max_tokens') throw Object.assign(new Error('The DM ran out of room mid-reply. Try again.'), { code: 'max_tokens' });
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return { json: parseJson(text), raw: text, usage: msg.usage || {}, model: msg.model || model, cost: costOf(model, msg.usage || {}) };
}

// ---------------- prompt building ----------------
export function bibleText(camp) {
  const regions = camp.world.regions.map((r) => `- ${r.id} "${r.name}" (${r.terrain}; borders ${r.adj.map((id) => camp.world.regions.find((x) => x.id === id).name).join(', ')}): ${r.blurb}`).join('\n');
  const party = camp.party.map((c) => `- ${c.name}${c.isPlayer ? ' (the PLAYER)' : ''}: ${c.race} ${c.cls}, ${c.background}. Look: ${c.look || '-'}. Personality: ${c.personality || '-'}. Story: ${c.story || '-'}`).join('\n');
  return `CAMPAIGN BIBLE — "${camp.title}"
Tone: ${camp.tone.name} (${camp.tone.blurb})
Premise and secrets (for the DM only, reveal gradually): ${camp.premise}

REGIONS
${regions}

PARTY
${party}`;
}

function chronicleText(camp) {
  const days = camp.chronicle.map((d) => `Day ${d.day} — ${d.title}: ${d.bullets.join(' ')}`).join('\n');
  return `CHRONICLE (what has happened so far)\n${days || '(This is the first day.)'}${camp.today.earlier ? `\n\nEarlier today (Day ${camp.day}): ${camp.today.earlier}` : ''}`;
}

export function stateText(camp, tray, extra = []) {
  const reg = currentRegion(camp);
  const loc = currentLocation(camp);
  const known = reg ? reg.locations.map((l) => l.name).join(', ') : '';
  const quests = camp.quests.filter((q) => q.status === 'active').map((q) => `- [${q.id}] ${q.title}${q.giver ? ` (from ${q.giver})` : ''}: ${q.objectives.map((o) => (o.done ? '✓ ' : '☐ ') + o.text).join('; ')}`).join('\n');
  const npcs = camp.npcs.slice(-12).map((n) => `${n.name} (${n.note})`).join('; ');
  const combat = camp.combat && camp.combat.enemies.length ? camp.combat.enemies.map((e) => `${e.name} HP ${e.hp}/${e.max_hp} AC ${e.ac}${e.note ? ' ' + e.note : ''}`).join('; ') : 'none';
  const events = [...camp.pendingEvents, ...extra];
  if (partyDown(camp)) events.push('THE WHOLE PARTY IS DOWN: narrate a setback (no death) and get them back on their feet with at least 1 HP.');
  return `STATE (authoritative)
Day ${camp.day}, ${String(((camp.hour % 24) + 24) % 24).padStart(2, '0')}:00 (${timeLabel(camp.hour)})
Location: ${loc ? loc.name + ', ' : ''}${reg ? `${reg.name} [${reg.id}]` : '?'}${known ? ` — known places here: ${known}` : ''}
Party gold: ${camp.gold} gp
Combat: ${combat}
${camp.party.map(sheetText).join('\n')}
Active quests:
${quests || '(none)'}
${npcs ? 'People met: ' + npcs : ''}
${events.length ? 'EVENTS SINCE LAST TURN: ' + events.join(' | ') : ''}

DICE TRAY
party_d20 (raw+luck): ${tray.party_d20.map((d, i) => `[${i}] ${d.raw}+${d.luck}`).join(', ')}
enemy_d20: ${tray.enemy_d20.join(', ')}
d4: ${tray.d4.join(', ')} | d6: ${tray.d6.join(', ')} | d8: ${tray.d8.join(', ')} | d10: ${tray.d10.join(', ')} | d12: ${tray.d12.join(', ')}`;
}

// The per-turn user text that stays in history (no state, no tray).
export function actionText(action, rollLines) {
  return `PLAYER ACTION: ${action}${rollLines.length ? '\nRESOLVED ROLLS (by the app):\n' + rollLines.join('\n') : ''}`;
}

export async function dmTurn({ apiKey, camp, action, rollLines, tray, effort, onNarration, signal }) {
  const system = [{ type: 'text', text: DM_SYSTEM, cache_control: { type: 'ephemeral' } }];
  const messages = [{ role: 'user', content: [{ type: 'text', text: bibleText(camp) }, { type: 'text', text: chronicleText(camp), cache_control: { type: 'ephemeral' } }] }];
  const turns = camp.today.turns;
  turns.forEach((t, i) => {
    messages.push({ role: 'user', content: [{ type: 'text', text: t.prompt }] });
    const a = { type: 'text', text: t.raw };
    if (i === turns.length - 1) a.cache_control = { type: 'ephemeral' };
    messages.push({ role: 'assistant', content: [a] });
  });
  messages.push({ role: 'user', content: [{ type: 'text', text: actionText(action, rollLines) }, { type: 'text', text: stateText(camp, tray) }] });
  return call({ apiKey, model: DM_MODEL, system, messages, schema: TURN_SCHEMA, maxTokens: 6000, effort, onNarration, signal });
}

export async function dmCreate({ apiKey, camp, onNarration, signal }) {
  const p = camp.party[0], c = camp.party[1];
  const regions = camp.world.regions.map((r) => `- ${r.id}: ${r.terrain}${r.id === camp.world.startId ? ' (STARTING REGION)' : ''}, borders ${r.adj.join(', ')}`).join('\n');
  const text = `Create a new campaign.
Tone: ${camp.tone.name} — ${camp.tone.blurb}
Player character: a ${p.race} ${p.cls} (${p.background} background), level 1. Abilities: ${Object.entries(p.ability).map(([k, v]) => k.toUpperCase() + ' ' + v).join(', ')}.
Companion (an NPC on the player's side, played by you): a ${c.race} ${c.cls} (${c.background} background), level 1. They are already travelling with the player.
The app has drawn a map with these regions (keep each id; give every region an evocative name and a one-sentence blurb):
${regions}

Write:
- title: a short campaign title.
- premise: 120-200 words for the DM's eyes only: the central mystery or threat, who is behind it, 2-3 secrets, and how it could build over many sessions.
- player and companion: name, look (one line), personality (one line), story (one or two lines). Make the companion likeable, with a clear voice and a small personal goal.
- start_location: the first place in the starting region (name, kind, one-line note).
- quest: the first quest (short slug id, title, giver, 2-3 objectives).
- scene, narration (an opening of 100-160 words that sets the mood, introduces the companion naturally and ends on a choice), and exactly 3 options in the same format as normal turns (checks use the player's sheet).
Player sheet for the options:
${sheetText(p)}`;
  const messages = [{ role: 'user', content: [{ type: 'text', text }] }];
  return call({ apiKey, model: DM_MODEL, system: [{ type: 'text', text: CREATE_SYSTEM + '\n\n' + DM_SYSTEM }], messages, schema: CREATE_SCHEMA, maxTokens: 10000, effort: 'medium', onNarration, signal });
}

// ---------------- Haiku bookkeeping ----------------
const turnsForClerk = (turns) => turns.map((t) => `> ${t.action}\n${t.narration}`).join('\n\n');

export async function clerkDaySummary({ apiKey, camp }) {
  const text = `Summarise Day ${camp.day} of this D&D campaign for the player's journal.
${camp.today.earlier ? 'Earlier that day: ' + camp.today.earlier + '\n' : ''}${turnsForClerk(camp.today.turns)}

Write a short evocative title (3-6 words) and 3-6 bullets in past tense, second person ("You..."), each under 25 words, keeping names, places, discoveries, loot and open threads.`;
  return call({ apiKey, model: CLERK_MODEL, system: 'You are a concise chronicler for a tabletop game.', messages: [{ role: 'user', content: text }], schema: DAY_SCHEMA, maxTokens: 3000, effort: 'low' });
}

export async function clerkCompress({ apiKey, camp, turns }) {
  const text = `Compress these earlier turns from today into a factual summary of 80-140 words for the Dungeon Master's memory. Keep names, places, promises, items, injuries and unresolved threads.
${camp.today.earlier ? 'Already summarised earlier: ' + camp.today.earlier + '\n' : ''}${turnsForClerk(turns)}`;
  return call({ apiKey, model: CLERK_MODEL, system: 'You compress game logs without losing facts.', messages: [{ role: 'user', content: text }], schema: COMPRESS_SCHEMA, maxTokens: 2000, effort: 'low' });
}

export async function clerkRecap({ apiKey, camp }) {
  const last = camp.chronicle.slice(-2).map((d) => `Day ${d.day}: ${d.bullets.join(' ')}`).join('\n');
  const quests = camp.quests.filter((q) => q.status === 'active').map((q) => q.title).join('; ');
  const text = `Write a "Previously on..." recap for a player returning to their D&D game: exactly 3 short lines (under 22 words each): where they are and who is with them, what just happened, and what they were about to do.
${last}
${camp.today.earlier ? 'Earlier today: ' + camp.today.earlier : ''}
${turnsForClerk(camp.today.turns.slice(-3))}
Active quests: ${quests || 'none'}
Party: ${camp.party.map((c) => `${c.name} the ${c.race} ${c.cls}`).join(', ')}.`;
  return call({ apiKey, model: CLERK_MODEL, system: 'You write short, warm recaps.', messages: [{ role: 'user', content: text }], schema: RECAP_SCHEMA, maxTokens: 1500, effort: 'low' });
}

export const raceList = () => Object.keys(RACES);
export const classList = () => Object.keys(CLASSES);
