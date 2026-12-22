// CANNED: the whole show. Read it top to bottom like a script; every `if (r.n)` is you having laughed.
import { End } from './stage.js';

const NO = ['No.', 'Not there, either.', 'That’s a man dying.', 'Hands in your lap.', 'The light comes on when you do it. I know it’s you.', 'My mother’s watching this.', 'That one was well timed, actually. Stop it.', 'Upstairs have rung. They thought it was the plumbing.', 'There are children. Not watching. Just generally.', 'I used to do opera.', 'I’m not angry. I’m writing it down.', 'You’d laugh at a funeral. You ARE laughing at a funeral.'];

export async function play(S, mem = {}) {
  // she can hear you laughing at her, too
  const J = async (t, o = {}) => { const r = await S.line('joan', 'JOAN', t, o); if (r.n && S.onAir && !o.own && S.once.first && (S.atJoan = (S.atJoan || 0) + 1) <= 4) await S.line('joan', 'JOAN', ['Don’t laugh at ME. I’m not in it.', 'I’m not being funny.', '…Am I being funny?', 'My husband never laughs. I say things. He just looks at the dog.'][S.atJoan - 1], { pause: 0.7 }); return r; };
  const A = (t, o) => S.line('lord', 'LORD ASHCOMBE', t, o), E = (t, o) => S.line('iris', 'ELEANOR', t, o), B = (t, o) => S.line('butler', 'BUTLER', t, o), I = (t, o) => S.line('iris', 'IRIS', t, o), D = (t, o) => S.line('lord', 'DESMOND', t, o);
  const c = S.count, set = S.set, was = mem.last; if (was) S.pace = 1.18; S.long = () => forever(S, J);

  // the first laugh of the night gets the room it deserves
  const oops = async (r, own) => {
    if (!r.n) return false;
    if (!S.once.first) { S.once.first = 1; S.all((n) => S.look(n, 'you')); S.view.caption('', '', ''); await S.beat(1.7); if (own) { await own(); return true; } await J('That was you.'); await J('That was the button. It’s the ONE thing we talked about.'); S.look('iris', 'lord'); return true; }
    const wd = (r.word || '').replace(/[^\w’'-]/g, ''), Wd = wd[0] ? wd[0].toUpperCase() + wd.slice(1).toLowerCase() : '';
    if (r.cut && wd.length > 2 && (S.cuts = (S.cuts || 0) + 1) <= 4) await J([`“${Wd}”. What’s funny about “${wd.toLowerCase()}”?`, `You do know what “${wd.toLowerCase()}” means?`, `I’ll have “${wd.toLowerCase()}” taken out.`, `Wait for the END, at least. He’d only got to “${wd.toLowerCase()}”.`.replace('He’d', 'They’d')][S.cuts - 1], { pause: 0.9 });
    else if (own) await own(); else await J(NO[S.quips++ % NO.length], { pause: 0.9 }); return true;
  };

  // ==================== before the show ====================
  await S.beat(0.8);
  if (!mem.last) {
    let r = await J('Hello? Is that the laugh machine?', { pause: 3.2 });
    if (!r.n) { r = await J('Press it if you can hear me. It’s the button. You’ve only got the one.', { pause: 5 }); if (!r.n) await J('Well, somebody’s breathing.'); }
    if (r.n) await J('Oh, good. There you are.', { pause: 0.7 });
    r = await J('Give me a short one.', { pause: 4 });
    await J(!r.n ? 'Or don’t.' : r.big ? 'That was a long one. I did say short.' : 'Lovely. Horrible, but lovely.', { pause: 0.9 });
    r = await J('Now hold it down. Give me a big one.', { pause: 4.5 });
    if (r.n && !r.big) r = await J('Bigger. Lean on it.', { pause: 4 });
    if (r.big) { S.sfx('gerald'); S.view.caption('', '', '(One man is still laughing.)'); await S.beat(3.2); await J('Who’s that one at the end?'); await J('They made that tape in 1948. He’ll be dead by now.', { pause: 1.8 }); await J('He sounds well.', { pause: 1.6 }); }
    else await J('You’re saving it. Fine.');
    await J('Now. There’s been a mix-up.', { pause: 0.8 });
    await J('You’re booked for “Oh, Harold!” That’s Studio Two.', { pause: 0.9 });
    await J('This is Studio Five. This is “The Last Letter”. It’s about grief.', { pause: 1.6 });
    await J('We’re live in ten seconds, and nobody can find the key to your door.', { pause: 1.2 });
    r = await J('So here’s the whole job. Don’t press the button.', { pause: 1.6 });
    if (r.n) await J('That. Don’t do that.');
    r = await J('Can you do that?', { pause: 2.6 });
    await J(r.n ? 'Wonderful. I’ll never work again.' : 'Thank you. A professional.');
  } else {
    let r = await J({ soup: 'Oh, it’s you. Pell’s been asking if you were on tonight. He’s had his hair cut.', lord: 'It’s you. Desmond’s had cards printed. They say “Desmond Vale, Wit”.', booth: 'It’s you. Iris says hello. She didn’t mean it.', pie: 'It’s you. Iris does the pony at parties now. I’ve seen it nine times.', geese: 'It’s you. There’s still a goose in Accounts.', hold: 'It’s you. Do please let go of things this time.', cover: 'They let you back in! I may have said something to somebody.', coat: 'Oh, thank God, you’re a person. We’d been hanging things on you.' }[mem.last] || 'It’s you again.', { pause: 1.6 });
    if (r.n) await J('Yes, all right.');
    if (mem.found >= 8) await J('You’ve done all of it, you know. Every single thing that can go wrong with this play.');
    await J('Same play. Same broken lock. Same rule.', { pause: 0.9 });
    r = await J('Don’t press the button.', { pause: 1.8 }); if (r.n) await J('I don’t know why I say it.');
  }

  // ==================== act one ====================
  S.onAir = true; S.view.onAir(true); S.view.caption('', '', ''); await S.view.card('The Last Letter', 'A play for television. Live from Studio Five.'); set.curtain = 0; set.light = 1; S.sfx('thunder'); set.flash = 1; S.look('iris', 'lord'); S.look('lord', 'iris'); S.pose('lord', { lid: 0.5, brow: -0.3 }); await S.beat(1.6);
  let r = await E(was === 'hold' ? 'The doctor says you won’t last till Thursday, Father.' : was === 'lord' ? 'The doctor says you won’t last the night, Father. Again.' : 'The doctor says you won’t last the night, Father.');
  await oops(r);
  S.look('lord', 'iris'); r = await A('Then he is an optimist.'); await oops(r, r.n && S.once.first ? async () => { S.pose('lord', { brow: 0.7, smile: 0.3 }); await J('Don’t encourage him. He did a summer season once.'); S.pose('lord', { smile: 0, brow: -0.3 }); } : null);
  r = await E('You must rest. Think of Mother.', { look: 'lord' }); await oops(r);
  S.look('lord', 'up'); r = await A('I think of her whenever I see a goose.', { pause: 1.9 });
  if (!await oops(r, S.once.first ? () => J('The goose is a symbol.') : null) && !S.once.first) await J('Well done. Everybody struggles with the goose.', { pause: 0.8 });
  r = await E('That was forty years ago, Father.', { look: 'lord' }); await oops(r);
  S.look('lord', 'you'); r = await A(was === 'geese' ? 'It was forty-ONE geese.' : 'It was forty GEESE.', { pause: 2, pace: 0.8 }); await oops(r, S.once.first ? async () => { S.look('iris', 'up'); await J(c.lord > 2 ? 'He’s doing it in a voice now. He wasn’t doing it in a voice.' : 'A woman died, you know. In the play. Of geese.'); } : null);
  S.look('iris', 'lord'); S.look('lord', 'iris');

  // the butler has one line
  S.sfx('door'); S.pose('butler', { on: true, at: 850, prop: was === 'soup' ? 'hat' : 'bowl' }); S.look('iris', 'butler'); await S.walk('butler', 690, 170); S.look('butler', 'lord');
  let encore = 0; r = await B('Your soup, my lord.', { pause: 2.1 });
  if (r.n) {
    S.once.first = 1; encore = 1; S.look('butler', 'you'); S.pose('butler', { lid: 0, brow: 0.5 }); await S.beat(1.9); await J('That’s Pell. He’s been the butler in eleven of these.'); await J('Nobody’s ever laughed at him before.'); S.pose('butler', { smile: 1, lid: 0.2 }); await S.beat(1.4); await J('Oh, look at his little face.', { pause: 1 });
    set.bowls = 1; S.pose('butler', { prop: '' }); await S.walk('butler', 870, 330); S.sfx('door'); S.pose('butler', { on: false }); await S.beat(1.6); S.look('iris', 'lord'); const e = E('Father, I must tell you something. It’s about —', { pause: 0 }); await e;
    S.sfx('door'); S.pose('butler', { on: true, prop: 'bowl' }); await S.walk('butler', 690, 330); S.look('butler', 'lord'); S.look('iris', 'butler'); r = await B('Your soup, my lord.', { pause: 2.4 });
    if (r.n) { encore = 2; S.pose('butler', { smile: 1 }); S.look('butler', 'you'); await J('There isn’t a second soup. That isn’t in it. He’s made that up.'); set.bowls = 2; }
    else { S.pose('butler', { smile: 0, brow: -0.6 }); S.look('butler', 'you'); await S.beat(1.6); await J('Oh, that’s awful. He came back specially.'); set.bowls = 2; }
    S.pose('butler', { prop: '' });
  } else { set.bowls = 1; S.pose('butler', { prop: '' }); S.look('butler', 'you'); await S.beat(0.9); }
  await S.walk('butler', 870, 260); S.sfx('door'); S.pose('butler', { on: false });

  // the pony
  await J('Now, this is Iris’s big speech. She’s worked on it for six weeks.', { pause: 0.7 }); r = await J(was === 'coat' ? 'So, please. Be a coat.' : was === 'cover' ? 'So, please. I owe you a pony. Don’t make it two.' : 'So, please.', { pause: 1.2, own: 1 }); if (r.n) await J('PLEASE.');
  let pony = 0; const flinch = async (r, t) => { if (!r.n) return; S.once.first = 1; pony += r.big ? 2 : 1; S.look('iris', 'you'); S.pose('iris', { brow: -0.7, lid: 0 }); await S.beat(1.3); if (pony < 2) await J(t); S.pose('iris', { brow: 0, lid: 0.12 }); S.look('iris', 'away'); };
  S.look('lord', 'iris'); S.look('iris', 'away'); S.pose('iris', { arm: 0.5 }); set.light = 0.72;
  for (const [t, o, why] of [[was === 'booth' ? 'I had a pony once, Father. So did somebody else, apparently.' : 'I had a pony once, Father.', { pause: 1 }, 'It’s only a pony. Ponies aren’t funny.'], ['I called him Captain.', { pause: 1.1 }, 'It’s a perfectly good name for a pony.'], ['He was small, and he was blind, and he trusted everyone.', { pause: 1.4 }, 'He was BLIND.'], ['Even you.', { pause: 1.3 }, 'Not there. Anywhere but there.']]) { r = await E(t, o); await flinch(r, why); if (pony >= 2 && encore < 2) return iris(); }
  r = await E(was === 'pie' ? 'Then one morning his stable was empty, and there was… sorry… there was pie.' : 'Then one morning his stable was empty, and there was pie.', { pause: encore > 1 ? 1.1 : 2.3, pace: 0.85 });
  if (encore > 1) return soup();
  await flinch(r, 'She’s stopped. She never stops.'); set.light = 1; if (pony >= 2) return iris();
  if (!r.n) { if (!c.total) { S.sfx('honk'); await S.beat(0.9); await J('Sorry. That was my nose. It’s the pony, every time.', { pause: 0.8 }); } }
  S.pose('iris', { arm: 0 }); S.look('lord', 'down'); r = await A('It was a very good pie.', { pause: 2.3, pace: 0.85 });
  if (!c.total) return silent(); await oops(r); if (c.lord >= 2) return lord(); return geese();

  // ==================== he won't die ====================
  async function lord() {
    await J('Right. He dies now. It’s very moving.'); r = await J('All you have to do is let him die.', { pause: 1.2, own: 1 }); if (r.n) await J('Let him DIE, I said.');
    S.look('iris', 'lord'); S.pose('lord', { lid: 0.6 }); await A('It’s growing dark, Eleanor.', { look: 'up' }); await A('Tell the geese…', { pause: 0.8 }); await A('Tell them I forgive them.', { pause: 0.6 });
    let deaths = 0; const die = async () => { deaths++; S.deaths = deaths; set.dead = 1; S.pose('lord', { lid: 1, tilt: 0.5, smile: 0, brow: 0, open: 0.3, py: -1 }); S.sfx('drop'); S.look('iris', 'down'); S.pose('iris', { brow: -0.5 }); S.view.caption('', '', ''); return S.wait(3.4); };
    const rise = async (hard) => { S.pose('lord', { lid: 0, open: 0 }); S.look('lord', 'you'); await S.beat(0.9); set.dead = 0; S.pose('lord', { tilt: 0, brow: 0.7, smile: 0.5, lid: 0.12 }); if (hard) S.sfx('spring'); S.look('iris', 'lord'); S.pose('iris', { brow: 0.4 }); await S.beat(0.5); };
    const bits = [
      async () => { await A('…And another thing.', { pause: 0.9 }); await A('I never liked that vase.'); return () => J('There’s no vase.'); },
      async () => { await A('Eleanor. Which way is heaven?', { pause: 0.6 }); await E('…Up, Father.', { pause: 0.8 }); await A('Is there a lift?'); return () => J('Please stop. He’s sixty-one. He’s got a hip.'); },
      async () => { S.pose('lord', { up: 2 }); await A('I think I’d rather die over there.', { pause: 0.4 }); await S.walk('lord', 690, 210); S.look('lord', 'you'); return () => J('He’s died off his mark! He’s died in the DARK!'); },
      async () => { S.pose('lord', { up: 2 }); await A('No. The bed was better.', { pause: 0.4 }); await S.walk('lord', 225, 210); S.pose('lord', { up: 1 }); return () => J('Iris is meant to be crying. She’s biting her own hand.'); },
      async () => { S.pose('lord', { up: 3 }); S.sfx('dance'); S.view.caption('', '', '(He dances.)'); await S.beat(4.4); S.pose('lord', { up: 1 }); return () => J('That was a dead man, dancing, on a Sunday.'); },
      async () => { await E('Father. PLEASE.', { pause: 0.6 }); await A('She’s right. It’s late.', { pause: 0.5 }); await A('Goodnight! You’ve been lovely! I’m here till I’m not!', { pace: 1.2 }); return () => J('If you stop now I’ll give you ten pounds.'); },
      async () => { S.pose('lord', { brow: 0.2, smile: 0 }); const q = await D('Is it me?', { pause: 0.7 }); const q2 = await D('Is it me you’re laughing at?', { pause: 3 }); if (q.n || q2.n) { S.pose('lord', { smile: 1 }); await D('Forty-one years. Nine Hamlets.', { pause: 0.8 }); await D('Nobody ever SAID.', { pause: 1 }); await D('There’s a bit in that with a skull. I could KILL with that.'); return () => J('Well, now I feel terrible.'); } S.pose('lord', { brow: -0.4 }); await D('No. No, of course. It’ll have been the goose.'); return () => J('Oh, you could have just said yes.'); },
      async () => { set.dead = 2; S.view.caption('', '', '(A single hand comes up, and waves.)'); await S.beat(2.6); return null; },
    ];
    let q = await die();
    for (let i = 0; i < bits.length; i++) {
      if (!q.n) { if (i === 0) { S.pose('lord', { lid: 0.4, px: 0 }); S.look('lord', 'you'); S.pose('lord', { lid: 0.45, tilt: 0.5 }); q = await D('…Nothing?', { pause: 2.8 }); if (!q.n) { S.pose('lord', { lid: 1 }); await S.beat(1); await J('Thank you. That was very hard for him.'); break; } }
        else { await E(i > 4 ? 'Goodbye, Father. Again.' : '…Goodbye, Father.', { pause: 0.6 }); q = await S.wait(2.6); if (!q.n) { await J('Is he…? Nobody move.'); await S.beat(1.5); await J('He’s gone. Oh, thank God, he’s gone.'); break; } } }
      if (i < 7) await rise(i > 1); const say = await bits[i](); q = await die(); if (i === 7) { await J('Roll the credits. Roll them over him.'); break; } if (say && q.n) await say(); if (say && q.n && i === 4) S.look('iris', 'you');
    }
    throw new End('lord', { deaths });
  }

  // ==================== soup ====================
  async function soup() {
    let sad = 0; const cold = async () => { sad++; S.look('butler', 'you'); S.pose('butler', { smile: 0, brow: -0.8 }); await S.beat(1.8); }, glow = () => { S.look('butler', 'you'); S.pose('butler', { smile: 1, brow: 0.5 }); };
    const go = async () => { await S.walk('butler', 870, 330); S.sfx('door'); S.pose('butler', { on: false }); }, come = async (prop, x = 690) => { S.sfx('door'); S.pose('butler', { on: true, prop }); await S.walk('butler', x, 300); S.look('butler', 'lord'); S.look('iris', 'butler'); };
    await come('bowl'); r = await B('And soup.', { pause: 2.4 }); set.light = 1; if (r.n) glow(); else await cold();
    await J('He’s had all his lines. He’s only got the one.'); S.look('lord', 'butler'); await A('I have soup.', { pause: 0.9 }); S.look('butler', 'lord'); r = await B('Not THIS soup, my lord.', { pause: 2.2 }); if (r.n) { glow(); await S.beat(0.7); } else await cold(); set.bowls = 3; S.pose('butler', { prop: '' }); await go();
    S.look('iris', 'lord'); await E('Father, there isn’t much time. Where is the letter?', { pause: 0.5 }); S.look('lord', 'iris'); await A('In the —', { pause: 0.1 });
    S.sfx('trolley'); await come('trolley', 720); r = await B('I took the liberty, my lord.', { pause: 2.3 }); if (r.n) { glow(); await J('Where’s he GETTING it?'); } else { await cold(); await J('Don’t look at me. I liked it.'); } set.trolley = 1; S.pose('butler', { prop: '' }); await go(); await S.beat(1.2);
    S.look('iris', 'lord'); await E('The LETTER, Father.', { pause: 0.5 }); await come('hat', 670); S.look('butler', 'down'); await S.beat(0.8); S.look('butler', 'lord'); r = await B('We’re out of bowls, my lord.', { pause: 2.8 });
    if (!r.n) { await cold(); await J('That’s the saddest thing I’ve ever seen, and I’ve done Chekhov.'); r = await S.wait(3); }
    if (r.n) { glow(); await S.beat(1); S.look('butler', 'you'); S.pose('butler', { prop: 'hatOn', smile: 0, lid: 1 }); S.sfx('splash'); await S.beat(1.9); S.pose('butler', { lid: 0.1 }); r = await B('…It’s leek.', { pause: 2.4 }); if (r.n) glow(); }
    else { await B('I’ll… take it away, my lord.', { pause: 1 }); await go(); if (sad > 3) { await J('He’s sitting on the stairs. Somebody’s given him a biscuit.'); return geese(); } S.pose('butler', { prop: 'hatOn' }); await come('hatOn', 670); }
    S.look('iris', 'butler'); await E('Where. Is. The. Letter.', { pause: 0.8 }); S.look('butler', 'down'); r = await B('Ah. It was on the tray, my lady.', { pause: 1.4 }); S.sfx('squelch'); set.letter = 2; S.pose('iris', { prop: 'wet', arm: 1 }); await S.beat(1.3);
    S.look('iris', 'down'); await E('“The house, the land and all my money, I leave to…”', { pause: 0.9 }); r = await E('“…Leek.”', { pause: 2.2 }); S.look('lord', 'iris'); await A('That IS a leek.', { pause: 1.2 }); S.look('iris', 'you'); await E('Who’s Leek?', { pause: 1.4 });
    S.look('lord', 'butler'); S.look('iris', 'butler'); S.look('butler', 'you'); await S.beat(2); r = await B('…I am Leek, my lord.', { pause: 2.4 }); if (r.n) glow();
    await J('He hasn’t got a name in the script. It just says “Butler”.', { pause: 0.8 }); await J('He’s given himself a NAME.', { pause: 1.4 }); set.light = 0; await S.beat(1.4); set.swap = 1; set.dead = 0; S.pose('butler', { at: 225, prop: 'hatOn', smile: 0.4 }); S.pose('lord', { at: 690, up: 2, prop: 'bowl' }); S.look('butler', 'lord'); S.look('lord', 'butler'); S.look('iris', 'butler'); S.pose('iris', { prop: '', arm: 0 }); set.light = 1; await S.beat(1.1);
    r = await A('Your soup… my lord.', { pause: 3, pace: 0.8 }); S.look('butler', 'you'); if (r.n) { S.pose('butler', { smile: 1 }); await S.beat(0.5); r = await S.line('butler', 'LEEK', 'Not THIS soup.', { pause: 3 }); } else { S.look('butler', 'lord'); await S.line('butler', 'LEEK', 'Thank you, Ashcombe.', { pause: 2.6 }); }
    await J('Fade out. Fade out while he’s happy.', { pause: 1.4 }); throw new End('soup');
  }

  // ==================== your only word is a laugh ====================
  async function iris() {
    set.light = 1; S.look('iris', 'you'); S.pose('iris', { arm: 0, brow: -0.6 }); S.look('lord', 'iris'); r = await I('Sorry. What’s funny?', { pause: 2 }); await J('Iris. Darling. We’re live.', { pause: 0.7 });
    if (r.n) await I('Oh, it’s STILL going.', { pause: 0.6 }); r = await I('Was it the pony?', { pause: 2.6 }); if (r.n) await I('It was the PONY?', { pause: 1 }); else await I('Don’t go shy NOW.', { pause: 1 });
    await I('One laugh for yes. Nothing for no.', { pause: 0.9 }); r = await I('Is that a real audience up there?', { pause: 3 }); await I(r.n ? 'No, it isn’t. I can see the room. There aren’t any chairs.' : 'So what are you?', { pause: 1 });
    r = await I('Are you a person?', { pause: 3 }); await I(r.n ? 'That’s exactly what a machine would say.' : 'Right. Well. At least it’s honest.', { pause: 1.2 });
    S.look('lord', 'you'); r = await D('Does it think I’M good?', { pause: 2.8 }); if (r.n) { S.pose('lord', { smile: 0.8 }); await D('…Was that a yes, or was that a laugh?', { pause: 1.8 }); S.pose('lord', { smile: 0, brow: -0.6 }); } else { S.pose('lord', { brow: -0.7 }); await D('I’ve been dying since eight o’clock for that.', { pause: 1.2 }); } S.look('lord', 'down');
    S.look('iris', 'you'); r = await I('Last one. Do you think you could do better?', { pause: 3.4 }); if (r.n) return booth();
    await I('No. I didn’t think so.', { pause: 1 }); await I('We’re going again. From the pony. And you’re going to help.', { pause: 0.8 }); await I('Nothing at all until I say “pie”. Then everything you’ve got.', { pause: 1 }); await J('This isn’t in the script. NONE of this is in the script.', { pause: 0.6 }); set.light = 0.72; S.look('iris', 'away'); S.pose('iris', { arm: 0.5, brow: 0 });
    for (const t of ['I had a pony once, Father.', 'He was small, and he was blind, and he trusted everyone.', 'Then one morning his stable was empty, and there was…']) { r = await E(t, { pause: 0.8 }); if (r.n) { S.look('iris', 'you'); await I(['NOT YET.', 'It’s ONE button. How are you getting it wrong?', 'I haven’t SAID it.'][Math.min(2, S.once.ny = (S.once.ny ?? -1) + 1)], { pause: 0.6 }); S.look('iris', 'away'); } }
    S.look('iris', 'you'); r = await E('…pie.', { pause: 3.2 }); if (!r.n) { S.pose('iris', { lid: 0.3 }); r = await I('Pie.', { pause: 3 }); } if (!r.n) { S.pose('iris', { lid: 0, brow: -0.9 }); r = await I('PIE.', { pause: 3.4 }); }
    set.light = 1; if (r.n) { S.pose('iris', { smile: 1, brow: 0.6, arm: 1 }); await S.beat(1.6); await I(r.big ? 'Oh. Oh, I LIKE that.' : 'Is that everything you’ve got? I’ll take it.', { pause: 1.2 }); S.look('lord', 'iris'); await D('It’s better than drink, isn’t it?', { pause: 1.4 }); await J('That’s her ruined. She was our best crier.', { pause: 1.6 }); throw new End('pie', { won: true }); }
    await I('I hate you.', { pause: 1.6 }); await J('She means it, too. Lovely diction.', { pause: 1.6 }); throw new End('pie', { won: false });
  }
  async function booth() {
    S.pose('iris', { brow: -1 }); await S.beat(1.2); await I('Fine.', { pause: 0.5 }); await S.walk('iris', 870, 330); S.sfx('door'); S.pose('iris', { on: false }); S.look('lord', 'you'); await J('She’s coming up. Look busy.', { pause: 0.6 }); S.sfx('steps'); await S.beat(2.6); set.booth = 1; S.sfx('door'); await S.beat(0.9);
    await I('Budge up.', { pause: 0.9 }); await I('So that’s it? That’s the whole job? It’s got ONE BUTTON?', { pause: 1.3 }); await J('How did she get in? We couldn’t get in.', { pause: 0.8 }); r = await I('Off you go, then. Down there. It’s live.', { pause: 1.2 }); set.light = 0; S.view.caption('', '', ''); S.sfx('steps'); await S.beat(2.4);
    S.speak = true; set.booth = 2; S.pose('you', { on: true, at: 640 }); S.look('you', 'you'); S.pose('you', { lid: 0, brow: 0.4 }); set.light = 1; S.look('lord', 'you'); S.pose('lord', { face: 0.7, px: 0.8 }); await S.beat(1.8);
    const nag = [() => D('It’s your line.', { pause: 0 }), () => J('Say something. Anything. It’s live.', { pause: 0 }), async () => { if (!S.cast.butler.on) { S.sfx('door'); S.pose('butler', { on: true, at: 860, prop: 'bowl' }); await S.walk('butler', 770, 300); S.look('butler', 'you'); S.pose('butler', { face: -0.8, px: -1 }); } await B('Soup?', { pause: 0 }); }, () => I('It’s harder than it looks, isn’t it?', { pause: 0 }), () => D('Take your time. I’m only dying.', { pause: 0 })]; let nags = 0;
    const own = async (t, laugh, dur = 1.6) => { S.seen = S.pressId; S.view.caption('you', 'YOU', S.once.spoke ? '…' : '(Press the button to say something.)'); let tries = 0; while (!await S.until(() => S.pressId > S.seen, 4.5)) { if (++tries > 3) break; await nag[nags++ % nag.length](); S.seen = S.pressId - (S.held ? 1 : 0); S.view.caption('you', 'YOU', '…'); } S.once.spoke = 1; S.pose('you', { brow: 0.6 }); await S.line('you', 'YOU', t, { pause: 0.5 }); S.seen = S.pressId; S.look('lord', 'you'); S.pose('lord', { face: 0.7, px: 0.8 }); if (laugh) { S.iris = true; S.view.laugh(true); await S.beat(dur); S.view.laugh(false); S.iris = false; await S.beat(0.6); } else { S.view.caption('', '', ''); await S.beat(2); } };
    await own('Um.', true, 1.8); await I('Oh, that IS fun.', { pause: 0.8 }); await own('I just do the button.', true, 0.5); await own('I was booked for “Oh, Harold!”', false); await D('What’s “Oh, Harold!”?', { pause: 0.8 });
    await own('I had a pony once.', false); await I('Careful.', { pause: 0.7 }); await own('He was called Button.', false); S.pose('lord', { brow: 0.6 }); await J('…Go on.', { pause: 0.6 }); await own('And then there was pie.', false); await S.beat(1.8); S.view.caption('', '', '(Nothing.)'); await S.beat(2.6);
    S.sfx('gerald'); S.view.caption('', '', '(One man is laughing.)'); S.pose('you', { smile: 0.7 }); await S.beat(3.4); await I('One man. You got one man.', { pause: 1.4 }); await J('He’s dead, you know.', { pause: 2 }); throw new End('booth');
  }

  // ==================== geese ====================
  async function geese() {
    set.light = 1; await J('It’s all right. We can save it. It’s only the letter now.', { pause: 0.7 }); S.look('iris', 'lord'); S.look('lord', 'iris'); await A('Eleanor. The letter. Read it to me.', { pause: 0.7 }); S.pose('iris', { prop: 'letter', arm: 1 }); S.look('iris', 'down');
    r = await E('“To my daughter, I leave the house.”', { pause: 0.8 }); r = await E('“To my butler, I leave the room.”', { pause: 1.6 }); await oops(r); r = await E('“And to the geese…”', { pause: 1.6 }); await S.beat(0.4); S.sfx('honk'); S.look('iris', 'door'); S.look('lord', 'door'); await S.beat(1.8);
    await J('What was that?', { pause: 0.9 }); const goose = (n = 1) => { for (let i = 0; i < n; i++) { const k = set.geese.length, slot = k % 20, row = k / 20 | 0; set.geese.push({ x: 900 + (i % 9) * 36, to: k === 0 ? 640 : 110 + ((slot * 7) % 20) * 38 + row * 17, v: 150 + (k * 37) % 130, s: 0.8 + ((k * 13) % 7) / 16, d: 512 + ((k * 29) % 5) * 13, honk: 0.4 }); } S.sfx('honk', n); };
    S.sfx('door'); goose(); await S.beat(2.2); await J('Who ordered a goose?', { pause: 1.2 }); await J('The script says “geese, symbolic”. Props say they couldn’t read the second word.', { pause: 1.6 });
    let n = 1, q, quiet = 0; S.look('lord', 'you'); q = await A('…They’ve come back.', { pause: 2.4 }); const adds = [2, 4, 7, 11, 15], say = [() => J('It likes that. Don’t DO that, it thinks you’re a goose.'), () => E('Father, there are seven of them now.', { look: 'door' }), () => J('That’s fourteen. Why have we GOT fourteen?'), () => A('Not the ankles! They go for the ankles!', { look: 'down' }), null];
    for (let i = 0; i < 5; i++) { if (!q.n) { quiet++; if (quiet > 1) break; await J(['Shh. It’s settling.', 'They’re calming down. Nobody be funny.', 'Good. Good. Just let them graze.'][Math.min(i, 2)], { pause: 0.5 }); q = await S.wait(3.2); if (!q.n) break; } goose(adds[i]); n += adds[i]; await S.beat(1.5); if (!say[i]) break; q = await say[i](); if (!q.n) q = await S.wait(2.4); }
    if (n >= 40) { await J('Forty.', { pause: 0.8 }); S.look('lord', 'you'); await A('It’s forty geese.', { pause: 1.8, pace: 0.8 }); await S.beat(0.6); S.sfx('door'); for (const g of set.geese) if (Math.abs(g.to - 440) < 135) { const s = g.to < 440 ? -1 : 1; g.to = 440 + s * (135 + Math.abs(g.to - 440) * 0.5); g.v = 90; } set.geese.push({ x: 900, to: 440, v: 125, s: 1.55, d: 574, mum: true, honk: 0 }); S.look('iris', 'door'); await S.beat(3.6); S.look('lord', 'door'); S.sfx('honk'); await S.beat(1.2); S.look('lord', 'iris'); r = await A('…Margaret?', { pause: 3 }); if (r.n) { S.sfx('honk'); await S.beat(0.8); await A('She always had that laugh.', { pause: 2.4 }); } else await E('Hello, Mother.', { pause: 2.2, look: 'down' }); }
    else { S.look('lord', 'down'); await A(n > 1 ? 'Sit down, all of you. There’s soup.' : 'Sit down, old friend. There’s soup.', { pause: 1.8 }); S.sfx('honk'); await S.beat(1.4); await J('That’s… actually rather beautiful.', { pause: 1.4 }); await J('It’s eating the letter.', { pause: 2 }); }
    throw new End('geese', { n });
  }

  // ==================== not one laugh ====================
  async function silent() {
    const broke = async (r) => { if (!r.n) return false; S.once.first = 1; S.all((n) => S.look(n, 'you')); await S.beat(1.8); await J('You were doing so WELL.', { pause: 1 }); await J('Five minutes. I’d told people.', { pause: 1 }); return true; };
    await J('Halfway, and not a peep. You’re a marvel.', { pause: 0.8 }); if (c.total) { await broke({ n: 1 }); return geese(); }
    S.look('lord', 'iris'); r = await A('Eleanor. There is a letter. It says who your real father is.', { pause: 1 }); if (await broke(r)) return geese(); S.look('iris', 'lord'); r = await E('Who is it?', { pause: 0.8 }); r = await A('…Read the LETTER.', { pause: 1.6 }); if (await broke(r)) return geese();
    S.pose('iris', { prop: 'letter', arm: 1 }); S.look('iris', 'down'); r = await E('“My dear Eleanor. By the time you read this, I shall be dead.”', { pause: 1 }); if (await broke(r)) return geese(); S.look('lord', 'you'); r = await A('Not yet.', { pause: 1.4 }); if (await broke(r)) return geese(); r = await E('“If I am not dead, wait.”', { pause: 1 }); if (await broke(r)) return geese();
    S.look('iris', 'lord'); S.look('lord', 'iris'); S.view.caption('', '', ''); S.sfx('clock'); r = await S.wait(3.4); if (await broke(r)) return geese(); S.look('lord', 'up'); r = await S.wait(2.6); if (await broke(r)) return geese(); S.look('iris', 'you'); await J('This was shorter in rehearsal.', { pause: 1 }); S.sfx('clock'); r = await S.wait(2.2); if (await broke(r)) return geese(); S.look('lord', 'iris'); r = await A('Go on. I’m near enough.', { pause: 1.8 }); if (await broke(r)) return geese();
    S.look('iris', 'down'); r = await E('“Your real father is —”', { pause: 0.1 }); S.sfx('door'); S.pose('butler', { on: true, at: 860, prop: 'bowl' }); await S.walk('butler', 690, 230); S.look('butler', 'lord'); r = await B('Your other soup, my lord.', { pause: 1.8 }); if (await broke(r)) return geese(); S.look('iris', 'butler'); await S.beat(1.2); S.look('iris', 'down'); await S.beat(1); S.look('iris', 'butler'); r = await E('…Father?', { pause: 1.6 }); if (await broke(r)) return geese(); S.look('butler', 'down'); await S.beat(0.8); S.look('butler', 'iris'); S.pose('butler', { face: -0.8, px: -1 }); r = await B('…Soup?', { pause: 2 }); if (await broke(r)) return geese();
    await J('I’m fine. Don’t look at him. I’m fine.', { pause: 0.6 }); S.look('lord', 'butler'); r = await A('When was this?', { pause: 1 }); if (await broke(r)) return geese(); S.look('butler', 'you'); r = await B('The night of the geese, my lord.', { pause: 1.3 }); if (await broke(r)) return geese(); r = await A('She TOLD me she was feeding them.', { pause: 1.2 }); if (await broke(r)) return geese();
    S.sfx('snort'); S.all((n) => { S.look(n, 'you'); S.pose(n, { lid: 0, brow: 0.6 }); }); S.view.caption('', '', '(Somebody has laughed. It wasn’t you.)'); await S.beat(2.8); await J('That was me.', { pause: 1 }); await J('My microphone was on. That went OUT.', { pause: 1 }); r = await J('Oh God. They’re all looking up. Oh God, oh God.', { pause: 4.5, own: 1 });
    if (r.n) { S.all((n) => S.pose(n, { lid: 0.12, brow: 0 })); await S.beat(1.4); await J('…Did you just cover for me?', { pause: 1.6 }); await J('They’ll sack you for that.', { pause: 1.8 }); r = await J('I’m buying you a drink. I’m buying you a PONY.', { pause: 2.4 }); throw new End('cover'); }
    await J('You could have pressed it. That one time.', { pause: 1.6 }); await J('No. No, you were told. Good for you.', { pause: 2.2 }); throw new End('coat');
  }
}

// ==================== you never let go ====================
async function forever(S, J) {
  const t0 = S.t, set = S.set, cap = (w, l, t) => S.view.caption(w, l, t), step = async (s) => !(await S.until(() => !S.held, s)); S.sfx('strain');
  cap('joan', 'JOAN', 'Is it stuck? Knock on the glass if it’s stuck.'); if (!await step(4)) { await J('Thank you. Do you feel better?'); return; }
  const years = [
    ['JOAN', 'We’ve gone to the adverts. We don’t HAVE adverts.', 4, () => { S.pose('lord', { lid: 0.7 }); }], ['JOAN', 'Desmond’s asked if he can use the lavatory.', 4, () => { S.look('lord', 'door'); }], ['JOAN', 'It’s gone midnight. The cast have gone home. Iris gave you a little wave.', 4.6, () => { S.all((n) => S.pose(n, { on: false })); set.light = 0.45; }],
    ['JOAN', 'It’s Thursday.', 3.4, () => { set.cleaner = 0; S.sfx('sweep'); }], ['JOAN', 'We did find the key. We thought we’d leave it, now.', 4.4], ['JOAN', 'I’m retiring. This is Colin. Say hello, Colin.', 4.4, () => { set.cleaner = -1; }], ['COLIN', 'Hello.', 3.2], ['COLIN', 'Colour television came in. You’d hate it.', 4, () => { set.year = 1; set.light = 0.8; }], ['COLIN', 'They put a plaque up. It just says “Mind the noise”.', 4.6, () => { set.plaque = 1; }], ['COLIN', 'Scientists came. They said you’re either very happy or very stuck.', 5], ['COLIN', 'It’s been fourteen years. People get married in here.', 5],
  ];
  let n = 0; for (const [l, t, s, f] of years) { if (f) f(); cap(l === 'COLIN' ? 'colin' : 'joan', l, t); n++; if (!await step(s)) break; }
  if (S.held) { set.broken = 1; S.sfx('break'); S.view.laugh(false); S.held = false; S.longest = Math.max(S.longest, S.heldT); }
  cap('', '', ''); await S.beat(2.6); const who = n > 5 ? 'colin' : 'joan', C = (t, o) => S.line(who, who.toUpperCase(), t, o); S.sfx('gerald'); cap('', '', '(One man is still laughing.)'); await S.beat(3.6);
  if (n > 5) { await C('…It’s stopped.', { pause: 1.4 }); await C('Nobody told me what to do if it stopped.', { pause: 2.4 }); } else { await C('Oh! Hello.', { pause: 1 }); await C(n > 3 ? 'It’s Thursday. Have you eaten?' : 'We’ve all gone home, love. It’s just me and the cleaner.', { pause: 2.4 }); }
  throw new End('hold', { n, secs: Math.round(S.longest) });
}

// ==================== the morning after ====================
export function paper(id, S, note = {}) {
  const c = S.count, w = S.words.map((x) => x.replace(/[^\w’'-]/g, '').toLowerCase()).filter((x) => x.length > 2), pick = ['died', 'dead', 'dying', 'blind', 'father', 'mother', 'empty', 'captain', 'doctor', 'soup', 'pie'].find((x) => w.includes(x)) || w.sort((a, b) => b.length - a.length)[0];
  const ONES = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), num = (n) => n < 20 ? ONES[n] : n < 100 ? ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'][(n / 10 | 0) - 2] + (n % 10 ? '-' + ONES[n % 10] : '') : String(n), Num = (n) => num(n)[0].toUpperCase() + num(n).slice(1), times = (n) => n === 1 ? 'once' : n === 2 ? 'twice' : `${num(n)} times`, heard = c.total > 34 ? `Laughter was heard ${times(c.total)}. It laughed at the furniture.` : c.total ? `Laughter was heard ${times(c.total)}${pick ? `${c.total > 1 ? ', on one occasion' : ','} at the word “${pick}”` : ''}.` : '';
  return {
    lord: () => [note.deaths > 1 ? `Peer dies ${times(note.deaths)}` : 'Peer dies, looks disappointed', note.deaths > 1 ? 'He is survived by himself' : '“I had more,” says actor', `Mr Desmond Vale was to have died at 8.40 last night. ${note.deaths > 6 ? 'He was still at it at nine.' : note.deaths > 1 ? 'He then thought better of it.' : 'He did so promptly, then opened one eye.'} ${heard} Mr Vale opens in Hamlet on Friday, “with changes”.`],
    soup: () => ['Butler inherits everything', 'Real lord now does the soup', `Viewers expecting a tragedy last night were given lunch. ${heard} Mr Arthur Pell, a butler in eleven previous plays, was carried from the building by nobody, but he says he felt as if he had been. He has asked to be known as Leek.`],
    booth: () => ['Who was that?', 'Stranger in headphones ends play', `A person nobody recognised walked into last night’s drama, said “Um”, and spoke briefly about a pony. ${heard} One man is reported to have enjoyed it. Miss Iris Coombe, who was operating the laughter at the time, called it “the easiest money in television”.`],
    pie: () => note.won ? ['Pony speech brings house down', 'There was no house', `Miss Iris Coombe stopped last night’s tragedy, had an argument with the ceiling, and began again. ${heard} The second pony was much funnier than the first. The studio had no audience, and will not discuss it.`] : ['Actress shouts “pie”', 'Nobody helps', `Miss Iris Coombe stopped last night’s tragedy to say the word “pie” three times, each louder than the last, to complete silence. It was the bravest thing on television this year. ${heard}`],
    geese: () => note.n >= 40 ? ['Forty geese', 'That is the whole story', `There were forty geese on television last night. ${heard} A forty-first, in pearls, was addressed as “Margaret” and appeared to know the way to the bedroom. The studio has apologised to everyone, and to one goose in particular.`] : [note.n > 1 ? `${Num(note.n)} geese seen in drama` : 'Goose steals scene', 'Letter eaten; family no wiser', `A play about a letter ended last night when ${note.n > 1 ? 'some geese' : 'a goose'} ate it. ${heard} Props have been given a pair of glasses.`],
    hold: () => note.n > 9 ? ['Laugh ends', 'Nation unsure what to do with itself', 'The laugh, which began during a play in 1962 and ran for fourteen years, stopped yesterday afternoon. No reason was given for it starting either. Couples who married to it are advised that they are still married.'] : [note.n > 3 ? 'Laugh ends, Thursday' : 'Laugh goes on past midnight', 'Neighbours “didn’t like to say”', `A single laugh lasting ${num(note.secs)} seconds, or as it felt in the studio, several days, was brought to an end when someone let go of a button. It is not known what was funny.`],
    cover: () => ['Laugh machine ruins perfect play', 'Operator to blame, says everyone', 'One laugh, in the last minute, spoiled an otherwise flawless drama. The operator has been canned. The director, Miss Joan Pike, called it “unforgivable”, and was later seen buying a stranger a very large drink.'],
    coat: () => ['Director laughs at dying man', 'Miss Pike to leave television', 'A flawless drama was spoiled last night by its own director. The laughter machine was not used at any point. Its operator did not move for the whole of the play, and was described by colleagues as “a coat on a chair, we thought”.'],
  }[id]();
}
export const PAPERS = ['coat', 'cover', 'soup', 'lord', 'pie', 'booth', 'geese', 'hold'];
