// Carriage: how you are. Your energy, which goes down through the day (faster when you run or use the gym) and
// comes back when you sleep in your own bed; and how much you've had to drink, which makes the train sway,
// doubles your sight and pulls your steps sideways until it wears off. main.js and use.js ask this for what
// that does to your walking and the view; people/you-lines.js has what everybody says about it.
import { clamp, damp, lerp } from './util.js';

const AWAKE = 18;                 // hours a night's sleep lasts you, if you only walk about
const RUN_COST = 0.00075;         // energy a second at a run: the length of the train takes about a tenth
const FULL_SLEEP = 6;             // hours in bed that fill you from nothing
const SOBER = 1.2;                // drinks that wear off in an hour (three minutes of ours)
const TIRED = 0.2, SPENT = 0.12;  // below the first people notice; below the second you can't run
const DRUNK = 2.8, OUT = 7.5;     // in drinks: where it shows, and where the evening ends for you
const STATES = [[5.6, 'very drunk'], [4.2, 'drunk'], [DRUNK, 'tipsy'], [1.4, 'merry']];

const css = `
#you { position: fixed; right: 18px; top: 14px; width: 118px; text-align: right; pointer-events: none; z-index: 5; color: #b7a888; font-size: 12px; letter-spacing: .06em; text-shadow: 0 1px 4px rgba(0,0,0,.9); transition: opacity .4s; }
#you .bar { height: 5px; margin-top: 4px; border: 1px solid rgba(243,234,216,.45); border-radius: 3px; background: rgba(10,8,6,.5); overflow: hidden; }
#you .bar i { display: block; height: 100%; background: #e2b56a; }
#you.low .bar i { background: #d0603a; }
#you .drink { font-style: italic; margin-top: 3px; min-height: 1.5em; }
`;

export function makeYou(toast) {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
  const box = document.createElement('div'); box.id = 'you'; box.style.opacity = 0;
  box.innerHTML = '<div>energy</div><div class="bar"><i></i></div><div class="drink"></div>'; document.body.appendChild(box);
  const fill = box.querySelector('i'), word = box.querySelector('.drink');

  // you come aboard at twenty to five in the afternoon, some of the day behind you
  let energy = 0.7, drink = 0, running = false, runK = 0, k = 0, t = 0, toldE = 0, toldD = 0, toldRun = -99, seen = 0;
  const stateOf = () => (STATES.find(([d]) => drink >= d) || [0, ''])[1];

  const TELL_E = [[0.3, 'You\'re getting tired.', 'your bed is through the door at the back of your compartment'],
    [SPENT, 'You\'re worn out.', 'no more running until you\'ve slept'],
    [0.002, 'You can hardly keep your eyes open.', 'go to bed']];
  const TELL_D = [[1.4, 'Pleasantly warm.'], [DRUNK, 'The carriage is swaying more than it was.'], [4.2, 'You\'re drunk.'],
    [5.6, 'You\'re very drunk.', 'one more could be the last']];

  return {
    get energy() { return energy; }, set energy(v) { energy = clamp(v, 0, 1); },
    get drinks() { return drink; }, set drinks(v) { drink = clamp(v, 0, 8); },
    get running() { return running; }, get runK() { return runK; },
    get state() { return stateOf(); },
    get out() { return drink >= OUT; },                         // you've had so much that you pass out
    states() { const s = []; if (drink >= DRUNK) s.push('drunk'); if (energy < TIRED) s.push('tired'); if (running) s.push('running'); return s; },

    // a sip: so much of a drink (water takes a little away)
    sip(n) { drink = clamp(drink + n, 0, 8); },
    // hours asleep. A night on a lot of drink doesn't rest you as well, and passing out less still
    slept(hours, passedOut) {
      const best = passedOut ? 0.55 : drink >= DRUNK ? 0.8 : 1;
      energy = Math.max(energy, Math.min(best, energy + hours / FULL_SLEEP)); drink = Math.max(0, drink - hours * SOBER); k = 0;
    },
    // how fast you go, in metres a second; it's running only if you want to and can
    pace(crouch, wantRun) {
      running = wantRun && !crouch && energy >= SPENT;
      if (wantRun && !crouch && !running && t - toldRun > 20) { toldRun = t; toast('Too tired to run.', 'you need to sleep'); }
      return (crouch ? 0.6 : running ? 3.1 : 1.35) * (energy < SPENT ? lerp(0.65, 0.85, energy / SPENT) : 1);
    },
    still() { running = false; },
    // the angle your steps are pulled off by
    veer() { return k * (0.42 * Math.sin(t * 0.9) + 0.3 * Math.sin(t * 0.37 + 2)); },

    // dh: hours gone by; effort: 0 to 1, how hard you're working on a machine in the gym
    update(dt, dh, effort) {
      t += dt; energy = Math.max(0, energy - dh / AWAKE - dt * RUN_COST * ((running ? 1 : 0) + effort * 0.6)); drink = Math.max(0, drink - dh * SOBER);
      runK = damp(runK, running ? 1 : 0, 6, dt); k = damp(k, clamp((drink - 0.6) / 5.4, 0, 1.2), 1.5, dt);
      const e = TELL_E.filter(([v]) => energy <= v).length; if (e > toldE) toast(TELL_E[e - 1][1], TELL_E[e - 1][2]); toldE = e;
      const d = TELL_D.filter(([v]) => drink >= v).length; if (d > toldD) toast(TELL_D[d - 1][1], TELL_D[d - 1][2]);
      if (d >= toldD || drink < (TELL_D[toldD - 1] || [0])[0] - 0.4) toldD = d;        // (not told again for hovering about the mark)
    },
    show(on) {
      const o = on ? 0.85 : 0; if (o !== seen) { seen = o; box.style.opacity = o; }
      const w = Math.round(energy * 100) + '%'; if (fill.style.width !== w) fill.style.width = w;
      box.classList.toggle('low', energy < TIRED); const s = stateOf(); if (word.textContent !== s) word.textContent = s;
    },
    // what it does to the view: the sway of the head, seeing double, heavy eyelids (and a slow blink now and then), muffled ears
    sway() {
      return { roll: (Math.sin(t * 0.63) * 0.055 + Math.sin(t * 1.7) * 0.012) * k, yaw: Math.sin(t * 0.41 + 1) * 0.05 * k,
        p: Math.sin(t * 0.53 + 2) * 0.03 * k };
    },
    get blur() { return Math.pow(k, 1.6); },
    get lids() {
      const heavy = Math.max(clamp((TIRED - energy) / TIRED, 0, 1), clamp((k - 0.7) * 1.6, 0, 0.8)), b = (t % 8) / 0.7;
      return heavy <= 0 ? 0 : Math.min(1, heavy * 0.42 + (b < 1 ? Math.sin(b * Math.PI) * heavy : 0));
    },
  };
}
