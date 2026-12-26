// JSON schemas for structured outputs. Every object: all keys required, additionalProperties false.

const obj = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const S = { type: 'string' };
const I = { type: 'integer' };
const op = (name, props) => obj({ op: { type: 'string', enum: [name] }, ...props });

const CHANGE = {
  anyOf: [
    op('hp', { target: S, amount: I }),
    op('temp_hp', { target: S, amount: I }),
    op('item_add', { target: S, item: S, qty: I, note: S }),
    op('item_remove', { target: S, item: S, qty: I }),
    op('gold', { amount: I }),
    op('xp', { amount: I }),
    op('slot_use', { target: S, level: I }),
    op('resource_use', { target: S, name: S, amount: I }),
    op('condition_add', { target: S, condition: S }),
    op('condition_remove', { target: S, condition: S }),
    op('quest_add', { id: S, title: S, giver: S, objectives: { type: 'array', items: S } }),
    op('quest_update', { id: S, complete_objective: S, add_objective: S, note: S }),
    op('quest_end', { id: S, status: { type: 'string', enum: ['done', 'failed'] } }),
    op('npc_meet', { name: S, note: S }),
    op('discover', { region: S, name: S, kind: S, note: S }),
    op('region_known', { region: S }),
    op('move', { region: S, location: S }),
    op('time', { hours: I }),
    op('rest', { type: { type: 'string', enum: ['short', 'long'] } }),
    op('recruit', { name: S, race: S, cls: S, personality: S }),
    op('leave', { target: S }),
  ],
};

const CHECK = obj({
  type: { type: 'string', enum: ['none', 'skill', 'ability', 'save', 'attack', 'spell'] },
  name: S,
  dc: I,
  adv: { type: 'string', enum: ['normal', 'advantage', 'disadvantage'] },
  target: S,
});

const OPTION = obj({ label: S, check: CHECK });

const ROLL = obj({ who: S, what: S, tray: S, raw: I, mod: I, luck: I, total: I, vs: S, result: S });

const ENEMY = obj({ name: S, hp: I, max_hp: I, ac: I, note: S });

export const TURN_SCHEMA = obj({
  narration: S,
  scene: S,
  rolls: { type: 'array', items: ROLL },
  changes: { type: 'array', items: CHANGE },
  combat: obj({ active: { type: 'boolean' }, enemies: { type: 'array', items: ENEMY } }),
  options: { type: 'array', items: OPTION },
});

export const CREATE_SCHEMA = obj({
  title: S,
  premise: S,
  player: obj({ name: S, look: S, personality: S, story: S }),
  companion: obj({ name: S, look: S, personality: S, story: S }),
  regions: { type: 'array', items: obj({ id: S, name: S, blurb: S }) },
  start_location: obj({ name: S, kind: S, note: S }),
  quest: obj({ id: S, title: S, giver: S, objectives: { type: 'array', items: S } }),
  scene: S,
  narration: S,
  options: { type: 'array', items: OPTION },
});

export const DAY_SCHEMA = obj({ title: S, bullets: { type: 'array', items: S } });
export const RECAP_SCHEMA = obj({ lines: { type: 'array', items: S } });
export const COMPRESS_SCHEMA = obj({ summary: S });
