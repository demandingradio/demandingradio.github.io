// Offline stand-in DM for testing the app without spending credits (open /dnd/?mock).
import { pick, die } from './dice.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function streamOut(text, onNarration) {
  if (!onNarration) { await wait(400); return; }
  const words = text.split(' ');
  for (let i = 1; i <= words.length; i += 3) { onNarration(words.slice(0, i).join(' ')); await wait(25); }
  onNarration(text);
}
const wrap = (json) => ({ json, raw: JSON.stringify(json), usage: { input_tokens: 0, output_tokens: 0 }, model: 'mock', cost: 0 });

const NAMES = ['Wren Ashdown', 'Tamsin Rook', 'Oskar Vell', 'Bramble Hollis', 'Idris Fane', 'Maura Quill', 'Corin Daly', 'Esme Thatch'];
const PLACES = ['the Leaning Lantern', 'Gallows Ford', 'the Saltworks', 'Old Mother Fen', 'the Crooked Spire', 'Hob Hollow', 'Thistledown Mill'];

export async function mockCreate({ camp, onNarration }) {
  await wait(300);
  const pName = pick(NAMES);
  const regionNames = ['Greywater Marches', 'The Thornwold', 'Kestrel Heights', 'Saltmere', 'The Hollow Downs', 'Emberfall', 'Brackenridge', 'Lowmoor', 'Silverrun'];
  const opening = `Rain drums on the shutters of the Leaning Lantern as the fire pops and the innkeeper wipes the same mug for the third time. Across the table your companion slides a crumpled notice toward you: the miller's daughter is missing, and the reward is generous. "Someone has to look," they say, eyes bright. "Might as well be us." Outside, a lantern bobs toward the old mill road.`;
  await streamOut(opening, onNarration);
  return wrap({
    title: 'The Lantern and the Mill',
    premise: 'A test campaign. A hag in the marsh trades favours for names; the miller made a bargain he cannot pay.',
    player: { name: pName, look: 'Travel-worn, sharp-eyed.', personality: 'Curious and kind.', story: 'Left home to see the world.' },
    companion: { name: pick(NAMES.filter((n) => n !== pName)), look: 'Freckled, patched cloak.', personality: 'Cheerful, talks too much, brave when it counts.', story: 'Owes the innkeeper money.' },
    regions: camp.world.regions.map((r, i) => ({ id: r.id, name: regionNames[i % regionNames.length], blurb: `A ${r.terrain} region full of quiet stories.` })),
    start_location: { name: 'The Leaning Lantern', kind: 'inn', note: 'Warm, smoky, cheap ale.' },
    quest: { id: 'missing-daughter', title: "The Miller's Daughter", giver: 'Miller Hobb', objectives: ['Ask around the village', 'Search the old mill'] },
    scene: 'A Rainy Inn',
    narration: opening,
    options: [
      { label: 'Ask the innkeeper about the miller', check: { type: 'skill', name: 'Persuasion', dc: 12, adv: 'normal', target: '' } },
      { label: 'Study the notice for clues', check: { type: 'skill', name: 'Investigation', dc: 10, adv: 'normal', target: '' } },
      { label: 'Head straight for the mill road', check: { type: 'none', name: '', dc: 0, adv: 'normal', target: '' } },
    ],
  });
}

let mockFight = 0;
export async function mockTurn({ camp, action, onNarration }) {
  await wait(300);
  const p = camp.party[0], c = camp.party[1];
  const inFight = camp.combat && camp.combat.enemies.length;
  const startFight = !inFight && /attack|fight|charge|mill/i.test(action) && mockFight === 0;
  let combat = { active: false, enemies: [] };
  const changes = [{ op: 'time', hours: 1 }];
  let narration;
  const rolls = [];
  if (startFight || inFight) {
    mockFight++;
    const enemies = inFight ? camp.combat.enemies.map((e) => ({ ...e, hp: Math.max(0, e.hp - die(8)) })).filter((e) => e.hp > 0) : [{ name: 'Bog Goblin', hp: 7, max_hp: 7, ac: 15, note: '' }, { name: 'Bog Goblin', hp: 7, max_hp: 7, ac: 15, note: '' }];
    combat = { active: enemies.length > 0, enemies };
    const dmg = die(6);
    changes.push({ op: 'hp', target: p.name, amount: -dmg });
    rolls.push({ who: 'Bog Goblin', what: 'Scimitar attack', tray: 'enemy_d20[0]', raw: 14, mod: 4, luck: 0, total: 18, vs: `AC ${p.ac}`, result: 'hit' });
    narration = enemies.length
      ? `Mud sprays as the goblins lunge from the reeds. ${c ? c.name + ' shouts a warning and swings wide, ' : ''}and a rusty blade nicks your arm for ${dmg}. The marsh stinks of rot and the creatures cackle, circling.`
      : `The last goblin squeals and flees into the fog. ${c ? c.name : 'You'} lean${c ? 's' : ''} on a fence post, grinning. "Not bad," they pant. Something glints in the mud.`;
    if (!enemies.length) { changes.push({ op: 'xp', amount: 150 }, { op: 'item_add', target: p.name, item: 'Potion of Healing', qty: 1, note: 'Found in the mud' }, { op: 'gold', amount: 12 }); mockFight = 0; }
  } else {
    const place = pick(PLACES);
    narration = `You ${action.toLowerCase().replace(/^i /, '')}. ${c ? c.name + ' follows close behind, humming an off-key tune. ' : ''}The path winds toward ${place}, where wind rattles the shutters and someone has scratched a fresh mark into the gatepost: three lines and a circle.`;
    changes.push({ op: 'discover', region: camp.location.region, name: place, kind: 'place', note: 'Marked gatepost.' }, { op: 'move', region: camp.location.region, location: place });
    if (die(3) === 1) changes.push({ op: 'npc_meet', name: pick(NAMES), note: 'A nervous local.' });
    if (die(4) === 1) changes.push({ op: 'quest_update', id: 'missing-daughter', complete_objective: 'Ask around the village', add_objective: '', note: '' });
    if (/rest|camp|sleep/i.test(action)) changes.push({ op: 'rest', type: 'long' });
  }
  await streamOut(narration, onNarration);
  const options = combat.active
    ? [
      { label: `Strike with my ${p.weapons[0]}`, check: { type: 'attack', name: p.weapons[0], dc: 15, adv: 'normal', target: '' } },
      p.cantrips[0] ? { label: `Cast ${p.cantrips[0]}`, check: { type: 'spell', name: p.cantrips[0], dc: 15, adv: 'normal', target: '' } } : { label: 'Shove a goblin into the bog', check: { type: 'skill', name: 'Athletics', dc: 12, adv: 'normal', target: '' } },
      { label: 'Fall back behind the cart', check: { type: 'skill', name: 'Acrobatics', dc: 10, adv: 'normal', target: '' } },
    ]
    : [
      { label: 'Examine the strange mark', check: { type: 'skill', name: 'Arcana', dc: 13, adv: 'normal', target: '' } },
      { label: 'Knock and ask for directions', check: { type: 'skill', name: 'Persuasion', dc: 10, adv: 'normal', target: '' } },
      { label: 'Head toward the old mill', check: { type: 'none', name: '', dc: 0, adv: 'normal', target: '' } },
    ];
  return wrap({ narration, scene: combat.active ? 'Ambush in the Reeds' : 'The Village Road', rolls, changes, combat, options });
}

export async function mockDay({ camp }) { await wait(200); return wrap({ title: `Day ${camp.day}: Mud and Lanterns`, bullets: camp.today.turns.slice(-4).map((t) => 'You ' + t.action.toLowerCase().replace(/^i /, '') + '.') }); }
export async function mockCompress() { await wait(200); return wrap({ summary: 'Earlier today the party asked around the village and found a marked gatepost.' }); }
export async function mockRecap({ camp }) { await wait(200); return wrap({ lines: [`You and ${camp.party[1] ? camp.party[1].name : 'your companion'} are on the road.`, 'Goblins have been sighted near the mill.', 'You were about to follow the strange marks.'] }); }
