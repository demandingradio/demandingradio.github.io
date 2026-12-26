// Line-up: everything somebody can be asked to do, in groups. A step is { key, name, plan(one): what to do in turn (people.js: one.plan) }.
// Most end with them back in their place in the line; the ones from their own day leave them at it, so you can talk to them there.
import { TAG } from '/carriage/js/talk.js';
import { place, clock } from './lines.js';
import { FACE } from './stage.js';

const HOME = { go: { kind: 'stand' } }, w = (s) => ({ wait: s });
const FEEL = { talking: 'Talking', listening: 'Listening', laugh: 'Laughs', smile: 'Smiles', shrug: 'Shrugs', nod: 'Nods', shake: 'Shakes their head', thoughtful: 'Thinks', sigh: 'Sighs', sad: 'Sad', cross: 'Cross', nervous: 'Nervous', look: 'Looks away', hair: 'Touches their hair or face', yawn: 'Yawns', wave: 'Waves', drink: 'Drinks' };
const CLIP = { idle_neutral: 'Standing', idle_breathe: 'Breathing', idle_look_around: 'Looking round', idle_touch_hair: 'Touching their hair', idle_touch_face: 'Touching their face', idle_scratch_head: 'Scratching their head', idle_waiting: 'Waiting', idle_stretch_arms: 'Stretching', idle_yawn: 'Yawning', idle_finger_nail: 'Looking at their nails',
  gestic_talk_neutral: 'Talking', gestic_talk_relaxed: 'Talking, at ease', gestic_talk_sad: 'Talking, sad', gestic_talk_nervous: 'Talking, nervous', gestic_talk_angry: 'Talking, cross', gestic_thoughtful: 'Thinking', gestic_shrug: 'Shrugging', gestic_laugh_low: 'Laughing', gestic_listen_neutral: 'Listening', gestic_listen_sad: 'Listening, sad', gestic_listen_accept: 'Nodding', gestic_listen_deny: 'Shaking their head',
  drink_idle: 'Holding a drink', drink_drinking: 'Drinking', newspaper_hand_idle: 'Reading a paper', work_table: 'Working at a table', work_mid: 'Working with their hands', take_picture: 'Taking a photograph', wave: 'Waving', knock_door: 'Knocking', documents_note: 'Writing a note', crouch_idle: 'Crouching',
  sit_chair_idle_neutral: 'Easy chair: sitting', sit_chair_idle_relaxed: 'Easy chair: relaxed', sit_chair_idle_look_around: 'Easy chair: looking round', sit_chair_idle_touch_hair: 'Easy chair: touching their hair', sit_chair_idle_touch_face: 'Easy chair: touching their face', sit_chair_idle_yawn: 'Easy chair: yawning', sit_chair_gestic_thoughtful: 'Easy chair: thinking', sit_chair_gestic_shrug: 'Easy chair: shrugging', sit_chair_breathe: 'Easy chair: breathing',
  sit_table_idle_neutral: 'At a table: sitting', sit_table_idle_relaxed: 'At a table: relaxed' };
const MOVING = /^(walk_|turn_|sit_down_|sit_stand_up_)/;      // (seen by walking and sitting, not on the spot)

const seat = (key, name, kind, o = {}) => ({ key, name, plan: () => [{ go: { kind: 'seat', seat: kind, ...o } }, w(6), HOME, w(1)] });
export const SEATS = [
  seat('seat-armchair', 'Easy chair', 'armchair'), seat('seat-sofa', 'Sofa', 'sofa'), seat('seat-chair', 'Dining table', 'chair'), seat('seat-bench', 'Bench at a table', 'bench'), seat('seat-stool', 'Bar stool', 'stool'), seat('seat-bike', 'Exercise bike', 'bike'),
  seat('seat-sauna', 'Sauna, lower bench', 'sauna'), seat('seat-saunaTop', 'Sauna, upper bench', 'saunaTop'), seat('seat-steam', 'Steam room bench', 'steam'), seat('seat-doze', 'Dropping off in an easy chair', 'armchair', { doze: true }),
];
// (June only ever uses an easy chair, a sofa or a dining chair)
const JUNES = new Set(['seat-armchair', 'seat-sofa', 'seat-chair']);

export function movesOf(one) {
  const june = one.id === 'june', groups = [], walking = [
    { key: 'walk', name: 'Walks up the line and back', plan: () => [{ go: { kind: 'stand', dx: 1.3, dz: 4.5, yaw: Math.PI } }, { go: { kind: 'stand', dx: 1.3, dz: -4.5, yaw: 0 } }, HOME, w(0.5)] },
    { key: 'walk-to', name: 'Walks out to the middle and turns round', plan: () => [{ go: { kind: 'stand', dx: 3.2, yaw: -FACE } }, w(1.5), { go: { kind: 'stand', dx: 3.2, yaw: FACE } }, w(1), HOME, w(0.5)] },
  ];
  if (!june) walking.push({ key: 'walk-rounds', name: 'On their rounds (stopping here and there)', plan: () => [{ go: { kind: 'walk', stops: [[1.3, 1.8, FACE], [1.3, 0, FACE], [1.3, -1.8, FACE]], pause: [1.5, 2.5] } }, w(22), HOME, w(0.5)] });
  if (one.W.lamp) walking.push({ key: 'walk-lamp', name: 'On his rounds at night, with the lamp', act: 'rounds', plan: () => [{ go: { kind: 'walk', stops: [[1.3, 1.8, FACE], [1.3, 0, FACE], [1.3, -1.8, FACE]], pause: [1.5, 2.5] }, act: 'rounds' }, w(22), HOME, w(0.5)] });
  groups.push({ name: 'Walking', steps: walking });

  const sits = (june ? SEATS.filter((s) => JUNES.has(s.key)) : [...SEATS]); sits.push({ key: 'bed', name: 'Bed, then gets up', plan: () => [{ go: { kind: 'lie' } }, w(6), HOME, w(1)] });
  if (one.W.plays) sits.push({ key: 'piano', name: 'Plays the piano', alone: true, plan: () => [{ go: { kind: 'seat', seat: 'piano', piano: true, tune: pianoTune(one) }, now: true }, w(25), { ...HOME, now: true }, w(0.5)] });
  groups.push({ name: 'Sitting and lying down', steps: sits });

  groups.push({ name: 'Feelings, as when they talk', steps: Object.keys(FEEL).filter((k) => TAG[k] || k === 'talking' || k === 'listening').map((k) => ({ key: 'feel-' + k, name: FEEL[k], plan: (o) => [...(o.goal.kind === 'lie' ? [{ go: { kind: 'stand' }, now: true }] : []), { feel: k, secs: Math.max(3, (TAG[k] && TAG[k].once || 0) + 0.4, TAG[k] && TAG[k].talk || k === 'talking' ? 6 : 0) }, w(0.6)] })) });

  // what they really do in a day aboard, a row at a time
  const seen = new Set(), day = [];
  for (const r of one.rows) {
    const spot = r[4], goal = goalOf(one, spot), key = `day-${r[2]}-${r[3]}-${goal.seat || goal.kind}`; if (seen.has(key)) continue; seen.add(key);
    day.push({ key, name: `${clock(r[0])}  ${cap(place(r[2]))}`, sub: `${String(r[3]).replace(/_/g, ' ')}${goal.seat ? ', ' + SEATNAME[goal.seat] : goal.kind === 'lie' ? ', in bed' : goal.kind === 'walk' ? ', going round' : ''}`, stay: true, alone: goal.seat === 'piano',
      row: r, plan: () => [{ go: goal, place: r[2], act: r[3], now: goal.seat === 'piano' }, w(goal.kind === 'walk' ? 14 : 7)] });
  }
  groups.push({ name: 'Their own day aboard', steps: day });

  // every movement they know, straight from the shelf
  const all = [], clips = one.person.clips;
  for (const name of [...clips.keys()].sort()) {
    if (MOVING.test(name)) continue; const m = /^(.*?)(?:_0(\d))?$/.exec(name), label = CLIP[m[1]] || name.replace(/_/g, ' '), needs = name.startsWith('sit_chair') ? 'armchair' : name.startsWith('sit_table') ? 'chair' : null, many = [...clips.keys()].filter((q) => q.replace(/_0\d$/, '') === m[1]).length > 1;
    all.push({ key: 'clip-' + name, name: label + (many && m[2] ? ' ' + +m[2] : ''), clip: name, needs, plan: (o) => { const there = needs ? o.goal.kind === 'seat' && o.goal.seat === needs && o.arrived() : o.home() && o.arrived(); return [...(there ? [] : [{ go: needs ? { kind: 'seat', seat: needs } : { kind: 'stand' }, now: true }]), { clip: name, secs: Math.min(14, Math.max(2.5, clips.get(name).dur)) }]; } });
  }
  all.sort((a, b) => (a.needs || '').localeCompare(b.needs || ''));
  groups.push({ name: 'Every movement they know', steps: all });
  for (const g of groups) for (const s of g.steps) s.group = g.name; one.steps = groups.flatMap((g) => g.steps); one.stepOf = new Map(one.steps.map((s) => [s.key, s])); return groups;
}
const SEATNAME = { armchair: 'in an easy chair', sofa: 'on a sofa', chair: 'at a table', bench: 'on a bench', stool: 'on a bar stool', bike: 'on the bike', sauna: 'on the lower bench', saunaTop: 'on the upper bench', steam: 'on the bench', piano: 'at the piano' };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const pianoTune = (one) => { const r = one.rows.find((q) => q[4].piano); return r ? r[4].tune : undefined; };
// a spot on the train, as a thing to do in the line
function goalOf(one, s) {
  const o = {}; for (const k of ['clip', 'prop', 'piano', 'tune', 'doze', 'still', 'ball', 'speed']) if (s[k] !== undefined) o[k] = s[k];
  if (s.lie) return { kind: 'lie' };
  if (s.seat) return { kind: 'seat', seat: s.seat[1] === 'sauna' && s.seat[2] > 0.7 ? 'saunaTop' : s.seat[1], car: one.W.size && s.seat[0] === 9 ? 9 : 10, ...o };
  if (s.walk) { const n = Math.min(4, s.walk.length), seen = s.walk.slice(0, n); return { kind: 'walk', stops: seen.map((q, i) => [1.3, 1.6 - i * 3.2 / Math.max(1, n - 1), q[3] ?? FACE, q[4]]), pause: [2.5, 4], ...o }; }
  return { kind: 'stand', ...o };
}
