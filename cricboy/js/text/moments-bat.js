/* Cricboy key moments, batting: the words only. What each choice trains and which call is right live in js/career.js.
   Each situation: [title, text, [a choice for each option, in the option order of its kind], only-when (optional)].
   Placeholders are filled from the real state of the match; the only-when test keeps a line out of a match it would not
   be true in (the facts it can ask about are built by CB.momentFacts). The first of each kind is the original wording. */
(function (G) {
  'use strict';
  const CB = G.CB;

  // choices: leave / drive / play late
  CB.addMoments('open', [
    ['New ball', 'You walk out to open. {opp} have the new ball and {bowler} is at the top of his mark.', ['Leave everything outside off', 'Look to drive anything full', 'Get forward, play late, soft hands']],
    ['Ball one, day one', 'Nobody has bowled a ball yet. The crease has no marks on it but yours, and {B} is the only man here in a hurry.', ['Let the first few go through', 'If it\'s there, hit it', 'Meet it late, under your eyes'], c => c.k === 0 && c.day === 1 && c.strike],
    ['Sent in', '{opp} won the toss and chose to bowl. Their captain is still pointing at the pitch, pleased with himself.', ['Leave on length, make them bowl straight', 'Make him regret it with a few drives', 'Wait for it, let it come to the bat'], c => c.sentIn],
    ['Your captain said bat', 'Your side won the toss and batted, so the dressing room thinks this pitch is good. You get to find out first.', ['Watch a few overs go past', 'Take the captain at his word and drive', 'Play the line, ride the movement'], c => c.chose],
    ['Pads still warm', 'Ten minutes ago you were in the field. {opp} made {oppruns}. You\'ve had half a cup of cordial and a change of gloves.', ['Buy time: leave, leave, leave', 'Score while they\'re still finding a length', 'Small movements, late hands'], c => c.k === 1 && c.oppruns],
    ['The awkward half-hour', '{left} overs until stumps, and they have a new ball and all night to rest. Your job is to come back tomorrow.', ['Nothing outside off gets touched', 'Attacking fields leave gaps. Use them', 'Soft hands, kill it at your feet'], c => c.left <= 14 && c.left >= 3 && !c.lastDay],
    ['Marking your guard', 'You ask for middle and leg, scratch your line and look around. Three slips, a gully and a short leg who won\'t stop humming.', ['Know your off stump and trust it', 'Look for width behind point', 'Stay side-on and let it swing first'], c => c.strike],
    ['Up the other end', 'Your partner has the strike. You get six free looks at {B} from twenty-two yards away. Make them count.', ['Pick what you can leave', 'Pick what you can hit', 'Watch which way the seam lands'], c => !c.strike],
    ['Second time around', 'Second innings, new ball. You got {f1} in the first and you\'ve been thinking about it since.', ['Tighter outside off this time', 'Bat with more intent this time', 'Play it later this time'], c => c.k >= 2 && c.f1 != null && c.f1 < 25 && c.f1 > 0],
    ['On a pair', 'You made nought in the first innings. Everyone at the ground knows it. The nearest slip has mentioned it twice.', ['Leave until your heart slows down', 'Swing the first half-volley to the fence', 'Bat out in front, hands loose'], c => c.f1 === 0 && c.k >= 2],
    ['Credit in the bank', 'You made {f1} in the first innings, and that counts for nothing now. {B} has the new ball and a longer memory than you.', ['Start again: judge the off stump', 'You\'re seeing it well. Drive', 'Trust the same late hands'], c => c.k >= 2 && c.f1 >= 60],
    ['Their tall one', '{B} paces out a run that seems to start in the car park. The keeper takes four more steps back.', ['Let him have the carry', 'Use his pace through the covers', 'Bat deep and drop the wrists'], c => !c.bspin],
    ['A mountain to climb', '{need} to win. No one is talking about that number out loud. {B} has a new ball and no such manners.', ['One leave at a time', 'Get ahead of it while the field is up', 'See the shine off with soft hands'], c => c.k === 3 && c.need >= 220],
    ['Small target, big nerves', '{need} to win. You could do it in an hour. Sides have also been bowled out for less than this.', ['Make them come to you', 'Finish it quickly', 'Play each ball as late as you can'], c => c.k === 3 && c.need <= 40],
    ['Setting it up', 'Your side leads by {lead} and wants plenty more. It starts with you and a hard new ball.', ['Bat time first: leave well', 'Put the pressure straight back on', 'Tidy and late until it softens'], c => c.k === 2 && c.lead > 20],
    ['Wiping off the deficit', 'You trail by {trail}. The scoreboard makes sure nobody forgets it. {B} swings his arms and grins.', ['Build it from the back foot up', 'Knock a chunk off it early', 'Nothing hard at the ball yet'], c => c.k >= 1 && c.k <= 2 && c.lead < -80],
    ['Asked to follow on', 'You\'d only just hung your pads up and here they are again. The bowlers are tired. The ball isn\'t.', ['Make tired bowlers bowl at the stumps', 'Tired bowlers bowl loose balls. Hit them', 'Give it the full face, late'], c => c.followOn],
    ['The seam is standing up', '{B}\'s loosener to mid-off lands on the grass, jags sideways and gets mid-off on the shin. The slips love it.', ['If it isn\'t hitting the stumps, wave it by', 'Hit it before it can move', 'Late, late and later still'], c => c.seam > 0.12],
    ['Straight lines', '{B}\'s warm-up ball went past the stumps gun-barrel straight. The slips look at each other, and mid-off drops back a step.', ['Play yourself in all the same', 'Hit through the line', 'Stay compact, wait for the odd one'], c => c.seam < -0.08],
    ['Two sets of footsteps', 'You and your partner walk out in step, tap gloves and split up. He says "just bat". It\'s all he ever says.', ['Bat ugly, bat long, leave plenty', 'Bat busy and find the rope', 'Bat close to your body']],
    ['The talk at the toss', 'The curator told the paper it would "do a bit early". Curators always say that. {B} seems to believe him.', ['Respect the curator', 'Ignore the curator', 'Adjust late if it moves'], c => c.day === 1 && c.k === 0],
    ['The shiny side', '{B} holds the ball up to check which way the shine faces, then tucks it in his hand so you can\'t see.', ['Line it up and let it go', 'Drive if he overpitches', 'Watch the wrist, then play late'], c => c.strike && !c.bspin],
    ['A Test match morning', 'The anthem is over, the tracksuits are off, and the noise rolls down to the middle like something with weight.', ['Let the noise pass you by, and the ball', 'Give them something to cheer', 'Quiet hands in a loud place'], c => c.lv === 'test' && c.k === 0 && c.day === 1],
    ['One man and his dog', 'The crowd is a man, a labrador and somebody\'s nan with a thermos. The new ball doesn\'t care how many are watching.', ['Leave like it\'s a full house', 'Entertain the labrador', 'Do the basics: head still, play late'], c => c.lv === 'seconds'],
    ['Dukes in hand', '{B} runs his thumb down a seam you could hang washing on. This is an English new ball and it stays new for ages.', ['Leave everything you can', 'Punish the half-volley when it comes', 'Hands low, under the eyes'], c => c.lv === 'county' || c.country === 'ENG'],
    ['The gap at cover', 'They\'ve left cover open on purpose. It\'s a big green field with a sign on it that says "drive me".', ['Read the sign and walk past it', 'Accept the invitation', 'Wait: only the ones under your nose']],
  ]);

  // choices: singles / dig in / punish
  CB.addMoments('arrive', [
    ['Walking out', '{score}. You\'re in. Fielders chirp as you take guard against {bowler}.', ['Get off the mark early, look for singles', 'Block, block, block. Earn the right', 'Put the bad ball away'], c => c.strike],
    ['Passing on the stairs', 'You pass {g} on the way out. "Bit slower than you think," he says, or possibly "lower". The gate shuts before you can ask.', ['Feel the bat on ball: drop and run', 'Work it out for yourself over twenty balls', 'If it\'s slow, there\'s time to hit it'], c => c.gk !== 7],
    ['Still doing up a glove', 'You had the crossword on your knee when {g} got out. Now you\'re halfway to the middle with one glove undone.', ['Tuck one away and settle at the far end', 'Slow everything down', 'Get a boundary and stop thinking']],
    ['The long walk', 'It\'s a big ground when you\'re walking and a small one when you\'re out. Someone in the cordon starts a slow clap.', ['Push into the gap, change ends', 'Give them nothing to clap', 'Shut them up with a four']],
    ['Guard taken twice', 'You take middle stump, then take it again because it felt wrong. {B} waits with his hands on his hips.', ['Look for one behind square', 'Straight bat until it feels right', 'If he drops short, have him'], c => c.strike],
    ['From the other end', 'The over ended with the wicket, so you start at the bowler\'s end. {partner} has six balls while you find your breath.', ['Tell him you\'ll run anything', 'Watch closely, then dig in', 'Pick the bowler you want to hit'], c => !c.strike && c.gk !== 7],
    ['Runs on the board', '{score}, so the hard yards have been done. The field has spread and {B} looks like a man on his third spell.', ['Milk the gaps', 'Fill your boots, but slowly', 'Cash in while they\'re flat'], c => c.sc >= 200 && c.wk <= 4 && c.bo >= 10],
    ['One brings two', '{g} went for {gr}, and the slips have crowded in again. Bowlers love a new man more than they loved the old one.', ['Break it up with quick singles', 'Refuse to be the second', 'Hit the spreading field while it\'s in'], c => c.gb > 0],
    ['Big shoes', '{g} has just walked off to a standing ovation for {gr}. The clapping stops about when you reach the middle.', ['Turn the strike over, stay unnoticed', 'Start again from nought, quietly', 'Keep the scoreboard moving'], c => c.gr >= 100],
    ['A golden walk back', '{g} lasted one ball. He walked past you still doing up his chin strap. Now it\'s your turn.', ['Touch it and run', 'Survive the over. Then the next one', 'Get in first'], c => c.gb === 1],
    ['Hat-trick ball', '{B} has two in two. Every fielder he has is within a cricket pitch of your bat, and you haven\'t faced a ball.', ['Look to turn one into the leg side', 'Bat and pad together, dead bat', 'There\'s nobody back. Go over them'], c => c.onhat && c.strike],
    ['Caught short', '{g} never got over his calling. He\'s run out, he\'s furious, and he\'s taking it out on the dressing room door behind you.', ['Call loud, run hard, settle everyone', 'No risks at all between the wickets', 'Boundaries don\'t need a call'], c => c.gk === 7],
    ['Nightwatchman? No, you', 'The nightwatchman looked at his boots, so you went yourself. {left} overs to stumps, and everyone within reach wants you out.', ['Rotate, and be glad to be at the other end', 'Bat for tomorrow', 'Fields are up: one good shot clears them'], c => c.left <= 8 && c.left >= 2 && !c.lastDay],
    ['Partner set, you\'re not', '{partner} is {pr} not out and playing on a different pitch to everyone else. "Just give me the strike," he says. Charming.', ['Give him the strike', 'Make sure you\'re still here in an hour', 'Do some of the scoring yourself'], c => c.pr >= 50],
    ['The new ball isn\'t old yet', '{g} is out early and the ball still has its lacquer on. Number {pos} feels a lot like opening.', ['Drop it at your feet and scamper', 'Bat like an opener', 'Hard ball, fast outfield'], c => c.age < 12 && c.sc < 60],
    ['Two in quick time', 'Wickets in a bunch, and the bowlers have found their voices. {B} is running back to his mark. Nobody runs back to their mark.', ['Take a single, take his rhythm', 'Take guard, take your time', 'Take him on'], c => c.tumble >= 2 && c.wk >= 2],
    ['A word from gully', 'Gully wants to know if you brought a pillow, since you won\'t be long. You\'ve heard better from under-twelves.', ['Answer with a single to him', 'Answer by staying all day', 'Answer over his head']],
    ['Second dig', 'You got {f1} first time around. {B} remembers how. So do you, and you\'d rather not.', ['Get moving, get off strike', 'Ten overs with nothing silly', 'Different plan: hit first'], c => c.k >= 2 && c.f1 != null && c.f1 < 20 && c.f1by === c.bw],
    ['Licence to bat', 'Your side leads by {lead}. "Go and enjoy it," says the coach, who has never once enjoyed anything.', ['Push hard for ones and twos', 'Enjoy it slowly', 'Enjoy it immediately'], c => c.k === 2 && c.lead > 150],
    ['The mood in the rooms', 'You trail by {trail}. Nobody spoke when you got up to leave, but {matey} threw you your helmet and nodded.', ['Bring the total down in ones', 'Bat until they\'re sick of you', 'Take the game back at them'], c => c.lead < -100 && c.k >= 1],
    ['Sweeper out, slip in', 'They can\'t decide if they\'re attacking you or saving runs. There\'s a man on the rope and a man under your nose.', ['The gap between them is a single', 'Let them make up their minds', 'Go hard into the empty half'], c => c.age >= 15],
    ['The shine has gone', 'The ball is {ageov} overs old and has stopped misbehaving. The bowlers haven\'t.', ['Work it square', 'Give yourself thirty balls', 'Wait for the tired one and hit it'], c => c.age >= 30 && c.age < 80],
    ['Eyes adjusting', 'It was dark in the rooms and bright out here. For half an over the ball is mostly a rumour.', ['Push down the ground, get to the shade', 'Dead bat until you can see the seam', 'Trust the hands and go']],
    ['The bowler with the wicket', '{B} just got {g} and he\'d like another. He follows through further than he needs to and tells you his plan. It\'s short.', ['Get up the other end and smile', 'Let him tire himself out', 'Pull it. He\'s told you it\'s coming'], c => c.gbow && c.strike],
    ['Four of you left', 'The captain\'s instruction was one word: "bat". With {wkleft} wickets in hand it covers most of the options.', ['Nudge, run, look busy', 'Take the word literally', 'Bat, but at the ball'], c => c.wk === 6],
    ['Lunch is in the oven', '{tolunch} overs to lunch, and you\'ve just waved goodbye to being first in the queue.', ['Pinch a few before the break', 'Be there after lunch', 'Get your runs before the pie does'], c => c.tolunch >= 2 && c.tolunch <= 6],
    ['Debut nerves', 'You\'ve imagined this walk since you were nine. In the version in your head your knee wasn\'t doing that.', ['One run. Just get one run', 'Breathe. Block. Breathe', 'Hit something and remember you can play'], c => c.debut],
    ['A tour of the crease', 'You tap down a bit of pitch that didn\'t need it. {partner} comes down and does the same bit again.', ['Agree to run everything', 'Agree to bat for ages', 'Agree somebody should hit it']],
  ]);

  // choices: counter-punch / dig in / straight bat
  CB.addMoments('rescue', [
    ['Rescue job', '{score}. Collapse on. The crowd\'s gone quiet. Your side needs a partnership.', ['Counter-punch: hit them off their length', 'Dig in for the long haul', 'Solid technique, play straight']],
    ['The door keeps swinging', '{score}. There\'s a queue for the shower and it\'s nowhere near lunch. You\'re next, unless you decide otherwise.', ['Throw a punch', 'Sit in and be stubborn', 'Show them the full face of the bat'], c => c.sess === 0],
    ['Somebody has to', '{score}. The scorer has had a busier day than the batters. {partner} looks relieved to see anyone at all.', ['Change the mood with a boundary', 'Nobody leaves for an hour', 'V down the ground, nothing else']],
    ['Vultures', 'Every fielder is close enough to share your drink bottle. {B} wants his field even tighter and there\'s nowhere left to stand.', ['Empty the cordon with one big shot', 'Outlast them', 'Bat beside pad and no gap']],
    ['Kettle on, kettle off', 'The next man in has just put the kettle on. He\'s watching you through the glass and he hasn\'t taken the lid off his mug.', ['Attack: he can hurry his tea', 'Give him time for a pot', 'Play straight and let him sit down']],
    ['Two wickets in a blink', 'Two gone in no time. {opp} are celebrating like it\'s over. It\'s day {day}. It isn\'t over.', ['Hit the celebration for four', 'Bore the party to death', 'Get your front foot moving properly'], c => c.tumble >= 2],
    ['The paper\'s already written', 'You can see the press box from the crease. They stopped watching ten minutes ago and started typing.', ['Make them delete a paragraph', 'Make them wait past deadline', 'Give them nothing to describe'], c => c.lv === 'test'],
    ['The coach, standing', 'The coach has stood up. He only stands for hundreds and disasters, and this isn\'t a hundred.', ['Give him a different reason to stand', 'Bat until he sits down', 'Do it the way he taught you']],
    ['Trailing and tumbling', 'You\'re still {trail} behind and it\'s {score}. {partner} says, "Reckon we just bat?" It\'s a better plan than most.', ['Bat, but at a gallop', 'Just bat', 'Just bat properly'], c => c.k >= 1 && c.lead < -60],
    ['Half the side gone', '{score}. The tail have found their pads and are trying them on in a hurry.', ['Score before you run out of partners', 'Spare them the walk', 'Be the one who looks like a batter'], c => c.wk === 5],
    ['{B} is on one', '{B} has {bwk} of them. He\'s stopped smiling, which is worse, and he\'s asked for the ball back quickly.', ['Hit him out of the attack', 'Wear out his good spell', 'Straight bat, let him have his swing'], c => c.bwk >= 3],
    ['An old scoreboard', '{score}. A man on a ladder is changing the numbers by hand and asks the bowlers to slow down.', ['Give the ladder something better to do', 'Let him come down for a while', 'Forward defence, loud and clear'], c => c.lv === 'seconds' || c.lv === 'county'],
    ['First hour, last hope', 'The top order\'s gone and the ball is only {ageov} overs old. This would be a fine time for you to be good at cricket.', ['Take the fight to a hard ball', 'Make it an old ball', 'Head over it, no gifts'], c => c.age < 20],
    ['They\'ve stopped chirping', '{score}, and nobody in the slips is saying anything any more. They don\'t think they need to.', ['Wake them up', 'Let the silence get boring', 'Middle the first three and look up']],
    ['Partnership, any size', '{partner} meets you halfway. "Ten," he says. "Let\'s get ten." Then you can have a chat about twenty.', ['Get the ten in two hits', 'Get the ten in an hour', 'Get the ten in the V']],
  ]);

  // choices: feet / sweep / pad and smother
  CB.addMoments('spinArrive', [
    ['Spin from the off', '{score}. {bowler} is wheeling away with men around the bat.', ['Use your feet, get to the pitch', 'Sweep hard, put him off his length', 'Pad it away, smother the spin']],
    ['Helmets in the way', 'Silly point, short leg and a slip who smells of sunscreen. {B} hasn\'t bowled one to you yet and the appeal is already warming up.', ['Dance down and scatter them', 'Sweep the short leg off his job', 'Thrust the pad out and kill it']],
    ['No pace to use', 'You trained all week for quicks. You walk out and it\'s {B} at half the speed, giving you far too long to think.', ['Down the track before you overthink', 'Pick a sweep and commit', 'Block him until the feet wake up']],
    ['The keeper\'s breath', 'The keeper is up so close he could turn your pages. {B} licks his fingers and waits for you to look up.', ['Go meet it, and get back if you must', 'Lap it round the corner past the keeper', 'Stay in your ground, bat and pad tight'], c => c.strike],
    ['A new man for a slow man', '{g} got out and {B} asked for another man round the bat. Spinners are never so happy as when somebody\'s new.', ['Get right to the pitch of it', 'Hit him square before he settles', 'Stretch forward and smother'], c => c.gb > 0],
    ['The one he\'s saving', 'The dressing room says {B} has another one he hasn\'t shown yet. Nobody could agree on which way it goes.', ['Don\'t let it bounce: get there', 'Sweep: the turn matters less', 'Play inside the line, pad ready']],
    ['Bowling into footmarks', 'There\'s a patch outside off that looks like somebody parked on it. {B} has been eyeing it for an hour, the way you\'d eye a bakery.', ['Reach it on the full', 'Sweep out of the rough', 'Kick it away and move on'], c => c.k >= 2 && c.day >= 3],
    ['A bit of drift', '{B} tosses one across to mid-off to show you the shape of it. It drifts, dips and lands in his hands like it meant to.', ['Move late, move decisively', 'Take the length away from him', 'Wait on the crease with the pad out']],
    ['Four around you', 'Your first ball will be to a ring of four and a bowler who has {bwk} wickets. There\'s a lot of air above all of them.', ['Skip down and use the air', 'Slog-sweep into the air', 'Leave the air alone'], c => c.bwk >= 2 && c.strike],
    ['{partner} on the turn', '"Goes a bit," says {partner}, who is {pr} not out and has the bruised pads to prove it.', ['Watch his feet and copy him', 'Sweep where he hasn\'t', 'Pads have worked for him'], c => c.pr >= 20 && c.turn > 0.05],
    ['He\'s bowling dead straight', '"There\'s nothing in it for him," says {partner}, "so don\'t invent anything." Good advice that nobody has ever taken.', ['Stroll down and drive', 'Invent a sweep', 'Play for turn that isn\'t there'], c => c.turn < 0.03],
    ['Slow bowler, quick field', 'They\'ve brought the spinner on just for you. You could be flattered. Extra cover certainly is.', ['Show him your feet first', 'Reverse the pressure: sweep', 'Front pad, big stride, no shot'], c => c.bo < 1],
    ['Howzat for a cough', 'He\'ll appeal for anything on the pad. He appealed for a cough before. The umpire has started to look tired of saying no.', ['Bat first: use your feet', 'Bat across: sweep off the stumps', 'Pad first, and keep outside the line']],
    ['Quiet hands wanted', 'It\'s {score} and {B} is into his {bon} over. He\'s settled and you\'re not. One of you has to change that.', ['Change his length with your feet', 'Change his field with a sweep', 'Change nothing. Smother it'], c => c.bo >= 5],
  ]);

  // choices: singles / patient / loft
  CB.addMoments('near50', [
    ['Knocking on fifty', 'You\'re on {runs}*. {score}. A fifty is right there. The field spreads.', ['Keep the scoreboard ticking with singles', 'Stay patient. It\'ll come', 'Loft one over the infield']],
    ['The bat in the bag', 'You\'re {runs} not out and already wondering which way to point the bat. Finish the job first.', ['Take the ones on offer', 'Bat as if you\'re on five', 'One clean hit does it']],
    ['A field with a hole in it', 'On {runs}, and they\'ve pushed everyone back except a very lonely mid-on. {B} is daring you.', ['Tap it to the men on the rope', 'Turn the dare down', 'Take the dare: over mid-on']],
    ['Dad\'s stopped filming', 'Your dad has filmed the lead-up to every fifty you\'ve made and missed the shot each time. You\'re on {runs}. You can see the red light from here.', ['Give him a scampered single', 'Make him use up the battery', 'Give him something worth filming'], c => c.lv !== 'test' && c.fifties > 0],
    ['Two figures that matter', 'You\'re {runs}. The team\'s {score}. One of those numbers is in the paper tomorrow and the other one wins matches.', ['Help both: rotate', 'Let the first one wait', 'Help both at once: go big']],
    ['Milestone twitch', 'There\'s a twitch in your left glove that only shows up in the forties. It has turned up again on {runs}.', ['Run it off', 'Wait it out', 'Hit it out']],
    ['{partner} does the sums', '{partner} walks down and holds up {to50} fingers. You know. You\'ve known for twenty minutes.', ['Pick them off in ones', 'Tell him you\'re in no hurry', 'Two hits, if you\'re brave']],
    ['Bowling change at {runs}', 'They\'ve thrown {B} the ball because you\'re close. It\'s a compliment, delivered at your front pad.', ['Work him to leg, keep moving', 'See off his first few', 'Greet him over the top'], c => c.bo < 2],
    ['Best of a bad lot', 'It\'s {score} and you\'re {runs} of them. Nobody else has stayed long enough to need a drink.', ['Keep nudging, keep the tail company', 'Do not go anywhere', 'Get them while you\'ve partners left'], c => c.wk >= 5 && c.best < 30],
    ['Whites two sizes up', '{runs} not out in whites that are too big for you. The coach is pretending to read something.', ['Work it into gaps', 'Pretend you haven\'t noticed either', 'Make him look up'], c => c.years <= 20],
    ['The old familiar score', 'You\'ve got out in the forties before. So has everyone. {B} brings in a catching cover, in case you\'d like to again.', ['Hit it along the ground for one', 'Leave cover with nothing to do', 'Over cover\'s head, then'], c => c.out40s],
    ['Drinks can wait', 'The twelfth man is out with the drinks and a message from the captain: "Fifty, then a big one." He\'s eaten one of your bananas.', ['Little shots, hard running', 'Sit on it until the ball\'s there', 'Aim for the drinks trolley']],
    ['Clapping early', 'Someone in the stand thinks you\'re already there and starts clapping on {runs}. You touch your helmet, then feel silly.', ['Make him right as quickly as you can', 'Make him wait properly', 'Make him right in one hit']],
    ['Push on', 'Quick runs please, says the balcony, with a lot of arm-waving. You\'re {runs} and leading by {lead}.', ['Run everything, even the bad ones', 'Get your fifty, then think about it', 'Swing. That\'s what the arms mean'], c => c.k === 2 && c.lead > 150],
  ]);

  // choices: go big / breathe / nudge and run
  CB.addMoments('near100', [
    ['The nervous nineties', 'On {runs}*. {score}. The whole ground knows. Your heart is thumping.', ['Back yourself, go big', 'Breathe. One ball at a time', 'Nudge, nurdle and run hard']],
    ['A number with two digits', '{runs}. It\'s a very good score that will feel like a terrible one if it stays there.', ['Get out of the nineties in style', 'It\'s only a number. Watch the ball', 'Get out of them a run at a time']],
    ['The balcony has filled up', 'Everyone has come out to the balcony. {matey} has a towel on. That\'s how close it is.', ['Bring the house down', 'Don\'t look at the balcony', 'Sneak up on it']],
    ['All in, no singles', 'On {runs}, they\'ve brought the whole field up to stop the one. There\'s nobody left behind them.', ['Over the top. It\'s begging', 'Let them stand there', 'Drop, call, sprint. Beat the ring']],
    ['Someone\'s changed seats', 'Your old coach won\'t move from his seat till you get there. It\'s superstition, and he badly needs the toilet.', ['Be kind and be quick', 'He\'ll have to hold on', 'Ones and twos. He can manage'], c => c.lv !== 'test'],
    ['Quiet enough to hear', 'You can hear the scoreboard hum. You can hear {B}\'s boots. On {runs}, you can mostly hear your own pulse.', ['Make some noise', 'Count to four, breathe out, look up', 'Keep the legs moving']],
    ['{to100} to go', '{to100} more. Batters have made that many in one over, and batters have taken an hour about it.', ['The one-over version', 'The hour version', 'Somewhere in the middle']],
    ['The slow over', '{B} is taking his time. He\'s done his laces, moved midwicket, moved him back, and asked for a drier ball. You\'re {runs}.', ['Hit the next one hard', 'Two can wait. You\'ve got all day', 'Pinch one the moment he bowls']],
    ['The tail-ender\'s promise', '{partner} tells you he\'ll block everything until you get there. He\'s never blocked anything in his life.', ['Don\'t test him. Swing', 'Thank him, then watch your own ball', 'Take a single off the last ball'], c => c.wk >= 8],
    ['Your first', 'You\'ve never been here. {runs} not out, no hundred to your name, and the bat has started to weigh something.', ['Hit it like you\'re in the backyard', 'Same ball, same breath, same routine', 'Turn your wrists, run, repeat'], c => c.noton],
    ['Been here before', 'You know these runs. You\'ve made them before. Oddly, that has never made them any easier.', ['You know the way: hit', 'You know the way: wait', 'You know the way: run'], c => !c.noton],
    ['Ninety-something at a Test', 'Grown men have stopped buying beer to watch this. On {runs} for Australia, you can feel them all leaning forward.', ['Give them the shot', 'Shrink the ground to one ball', 'Nurdle it, and let them exhale'], c => c.lv === 'test'],
    ['Declaration looming', 'The captain is on the balcony with his arms folded and one eye on the clock. You\'re {runs}. He\'s not a monster, but he\'s close.', ['Go now, before he waves', 'Trust him to wait', 'Run like someone\'s calling you in'], c => c.k === 2 && c.lead > 150],
    ['The man at short leg', 'Short leg says, "You know what they call ninety-nine?" You tell him you don\'t want to know. He tells you anyway.', ['Clip it past his ear', 'Switch him off', 'Tuck it under him and run']],
  ]);

  // choices: attack / rotate / block out
  CB.addMoments('chase', [
    ['The chase', 'Chasing. {need} still needed. {score}. Time and wickets both matter now.', ['Take the attack to them', 'Rotate strike, keep wickets in hand', 'Shut up shop, play for time']],
    ['Sums on the glove', '{need} to get and about {overs} overs to get them in. Somebody has written the rate on the back of your glove.', ['Get ahead of the rate', 'Match the rate, no fuss', 'Forget the rate, bat out the overs']],
    ['Last innings, your turn', 'Four innings, one result, and it\'s landed on you. {need} more. The pitch has had its say already.', ['Win it with shots', 'Win it with your legs', 'Make sure you don\'t lose it']],
    ['The whiteboard', 'The analyst wrote "{need} needed" on the whiteboard and underlined it, in case anyone thought it was optional.', ['Go after it', 'Chip away at it', 'Rub it out: bat for the draw']],
    ['They\'ve gone quiet too', 'With {need} to defend, {opp} have stopped joking. You can tell they\'ve done the sums as well.', ['Make their sums worse', 'Keep it ticking over', 'Take the win off the table for both']],
    ['A run at a time', '{partner} taps your glove. "{need}. Never made that many in my life," he says, "but we could do it together."', ['You start, with a boundary', 'Singles. Thirty at a time', 'Or we could just stay here']],
    ['Plenty in hand', '{need} to win with {wkleft} wickets left. On paper it\'s yours. It\'s a pity about the ball.', ['Kill the game off early', 'Bat normally and it\'s done', 'Take no chance of any kind'], c => c.wk <= 3],
    ['Running out of friends', '{need} to win, {wkleft} wickets left, and two of those belong to people who bat for a laugh.', ['Get them before the tail does', 'Farm it, pinch it, trust nobody', 'Dead-bat it to the finish'], c => c.wk >= 6],
    ['The final day', 'Last day. All three results are still on the board, and most of the seats are empty because everybody else had to go to work.', ['Go for the win', 'Leave the door open', 'Close the door'], c => c.lastDay],
    ['Time on your side', 'There are about {overs} overs left and only {need} to find. The clock isn\'t the enemy. Everyone keeps looking at it anyway.', ['Finish it while you\'re brave', 'Accumulate, like a sensible adult', 'Bat time and see what turns up'], c => c.rr != null && c.rr < 2.6],
    ['Dressing-room weather', 'Half the boys can\'t watch and the other half can\'t stop. {need} to win. {matey} is under a towel.', ['Give them something to cheer', 'Settle their stomachs with singles', 'Settle it for a draw']],
    ['A spread field', '{opp} have put men out already. They\'re happy to swap runs for wickets. {need} is a lot of ones.', ['Hit over the men', 'It\'s a lot of ones. Get them', 'Don\'t swap anything'], c => c.wk <= 5],
    ['History for the ground', 'A bloke in the members\' says nobody has ever chased this many here. He says that at every ground. {need} to go.', ['Make a liar of him in style', 'Make a liar of him in singles', 'Prove him right, but don\'t lose'], c => c.need >= 150],
  ]);

  // choices: leave well / carry on / start again
  CB.addMoments('overnight', [
    ['Resuming overnight', 'You resume on {runs}*. {score}. A fresh morning and fresh bowlers.', ['Leave well early on', 'Pick up where you left off', 'Re-set: bat like you\'re on nought']],
    ['Slept on it', 'You slept on {runs} not out, badly. You hit the same cover drive about four hundred times between two and four.', ['Judge line first, bat second', 'Play that cover drive for real', 'New day, new guard']],
    ['Yesterday\'s whites', 'The gloves are still damp from last night. So is the outfield. {runs} already feels like somebody else\'s innings.', ['Let the first few overs go by', 'Make it yours again, quickly', 'Pretend somebody else made them']],
    ['The bus was early', 'You\'ve been at the ground since before the gates opened. Forty throwdowns, two coffees, and still {runs} not out.', ['Watch the ball onto the bat, or past it', 'The throwdowns felt good. Hit', 'Begin at the beginning']],
    ['Good morning from {B}', '{B} says good morning. He seems to mean it. Then he marks out the long run.', ['Good leaving is good manners', 'Good morning through the covers', 'Good morning, forward defence'], c => !c.bspin],
    ['The first over back', 'Your feet left for the ground a bit after you did. Yesterday they were quick. It\'s the same pitch, more or less.', ['Off stump, off stump, off stump', 'Swing until they catch up', 'Ten overs to wake them']],
    ['Breakfast maths', 'You worked it out over the eggs: bat till lunch and your side is on top. Bat till tea and it\'s nearly theirs to save.', ['Get to drinks without playing at one', 'Get there faster than the maths', 'Bat till lunch, then do new maths'], c => c.k <= 2 && !c.lastDay && c.sess === 0],
    ['A paragraph in the paper', 'There\'s a nice paragraph about your {runs} in the paper. {matey} has read it aloud, in a voice.', ['Ignore the press: leave', 'Give them a second paragraph', 'It was yesterday\'s paper']],
    ['Day {day}, {runs} to the good', 'The umpires call play and somebody\'s still putting his box in. You take guard in the marks you left last night.', ['Trust the off stump you knew yesterday', 'Trust the bat you knew yesterday', 'Rub the marks out, start fresh']],
    ['Mark on the pitch', 'The groundsman swept overnight and your marks have gone. You ask for middle and feel like the new boy.', ['New boy leaves a lot', 'New boy? Not with {runs}', 'New boy digs in']],
    ['Fifty and a sleep', 'You raised the bat last night and rang your mum. She asked when you\'d be finished. It\'s a fair question.', ['When they bowl at the stumps', 'When you\'ve hit a few more', 'Not today, if you can help it'], c => c.runs >= 50 && c.runs < 100],
    ['A hundred and a lie-in', 'You went to bed with {runs} beside your name and woke up with a stiff back and a target on your chest.', ['See off the angry spell', 'Keep dishing it out', 'Go again, from zero'], c => c.runs >= 100],
    ['Partner forgot his bails', '{partner} is {pr} and hasn\'t stopped yawning. One of you had better be awake.', ['Be awake outside off', 'Be awake and aggressive', 'Be awake all session']],
  ]);

  // choices: see it off / cash in / share the load
  CB.addMoments('newBallBat', [
    ['The second new ball', '{score}. They\'ve taken the new ball. You\'re on {runs}*.', ['See it off, soft hands', 'Hard ball flies: cash in', 'Get off strike, share the load'], c => c.age < 10],
    ['Out of the box', 'The umpire opens the box and there it is, red and rude. You\'d been getting on well with the old one.', ['Treat it with respect', 'Treat it like a gift', 'Introduce it to your partner'], c => c.age < 10],
    ['The slips come back', 'Third slip was fielding at deep square a minute ago. Now he\'s rubbing his hands. You\'re {runs} and the ball is brand new.', ['Give the slips nothing', 'Fewer men in front. Drive', 'Take one, let the other bloke worry'], c => c.age < 10],
    ['Quicks reborn', 'They were done in. Hands on knees, sock changes, the lot. One new ball and they\'re all twenty-one again.', ['Ride out the second youth', 'Use the pace. It\'s all free', 'Break up the spell with singles'], c => c.age < 10],
    ['Lacquer', '{B} gives it one theatrical polish that it can\'t possibly need. The seam looks like a zip.', ['Play it late and under your eyes', 'Anything overpitched goes', 'Up the other end, please'], c => !c.bspin && c.age < 10],
    ['Eighty overs of work', 'It took your side eighty overs to get the last ball properly soft, and they\'ve thrown it away. Some people have no respect.', ['Start softening this one', 'Bruise this one too', 'Halve the work with {partner}'], c => c.age < 10],
    ['A new ball, a set eye', 'You\'re {runs} and seeing it like a melon. It\'s now a faster melon, and it moves.', ['Wait for the melon', 'Hit the melon', 'Tap the melon and run'], c => c.age < 10],
    ['The captain\'s signal', 'Their captain waves the new ball at the pavilion like he\'s just won it. {partner} says a word his mother didn\'t teach him.', ['Ten quiet overs', 'Take the smile off him', 'Rotate until the smile fades'], c => c.age < 10],
    ['Second wind', 'The crowd stirs, the keeper drops back five paces, and your last hour of easy runs is suddenly history.', ['Let it swing, let it go', 'More pace, more runs', 'Look for the drop and run'], c => c.age < 10],
    ['Runs behind square', 'The old ball died in the outfield. This one won\'t. There are runs behind square and trouble in the same place.', ['Guide nothing. Play straight', 'Go looking for them', 'Dab it and take what\'s there'], c => c.age < 10],
    ['Tail watching', 'They\'ve taken the new ball for your tail. You just happen to be in the way, on {runs}, with {wkleft} wickets left.', ['Take the brunt with soft hands', 'Score before it gets to them', 'Pick your moments to swap ends'], c => c.wk >= 6 && c.age < 10],
    ['Bat face, new red mark', 'There\'s one bright cherry on your bat already. It\'s nearer the edge than you\'d like to admit.', ['Closer to the pad, later on the ball', 'Next one\'s in the middle, and going', 'Let {partner} have a look at it'], c => c.age < 10],
    ['A hundred and still here', 'The old ball never got you. {runs} not out, and they\'ve had to go and get another one.', ['Outlast this one too', 'You\'ve earned some fun', 'Share it around'], c => c.runs >= 100 && c.age < 10],
    ['A second new ball, slightly used', 'The second new ball was taken a while back. It\'s {ageov} overs old, {runs} of the runs are yours, and it hasn\'t gone soft yet.', ['Keep wearing it down', 'It still flies off the bat', 'Work it around, tire them out'], c => c.age >= 10],
    ['Between two balls', 'Too old to swing like it did, too hard to be harmless. The ball\'s {ageov} overs old and {B} is still getting something out of it.', ['Play it late till it dies', 'Hit it while it\'s hard', 'Pinch ones, share the strike'], c => c.age >= 10],
    ['They\'re saving the quicks', '{opp} got their burst out of the new ball and now they\'re picking their moments. You\'re {runs} and this feels like one of their moments.', ['Watch the seam, play it late', 'Make it one of yours', 'Get off strike and make them reset'], c => c.age >= 10],
    ['The last of the shine', '{B} has found the last shiny bit, about the size of a coin, and he\'s rubbing it for luck.', ['Let him have his coin', 'Hit it on the other side', 'Turn the strike over, spoil the rhythm'], c => c.age >= 10],
    ['Who\'s counting?', 'Someone in the crowd shouts that it\'s time for another new ball. It\'s {ageov} overs old. He\'s keen, but he isn\'t keeping score.', ['Bat like he\'s right: careful', 'Bat like he\'s wrong: hit', 'Bat like you\'ve all day: ones and twos'], c => c.age >= 10 && c.age < 60],
  ]);

  // choices: farm the strike / own game / take the quicks
  CB.addMoments('partnerGone', [
    ['Partner gone', '{score}. Your partner\'s gone. You\'re set on {runs}* and there\'s a new batter in.', ['Take charge, farm the strike', 'Keep playing your own game', 'Take the quicks, shield the new man']],
    ['A new face', '{g} is out for {gr} and {partner} is on his way out, swinging his arms. You\'re the senior man now, on {runs}.', ['Run the show: pick the singles', 'Don\'t change a thing', 'Face the fast stuff yourself']],
    ['Lost company', 'You and {g} had a rhythm going. Same calls, same jokes. Now there\'s a stranger\'s handwriting at the other end.', ['Control the strike till he settles', 'Your rhythm still works. Keep it', 'Stand between him and the quicks'], c => c.lastpart >= 25],
    ['Halfway chat', '{partner} asks what it\'s doing. You\'ve been out here for {runs} runs and you\'re still not completely sure.', ['"I\'ll take most of it"', '"Just watch and I\'ll carry on"', '"I\'ve got the quick bloke"']],
    ['The door they wanted', 'They couldn\'t shift you so they shifted him. {opp} are looking at {partner} the way seagulls look at chips.', ['Keep the chips to yourself', 'Bat on, let him learn', 'Stand in front of the chips']],
    ['Bowlers up on their toes', 'One wicket and they all look two inches taller. You\'re {runs} not out and you\'d like them shorter again.', ['Take the strike and take the air out', 'Bat as before, and it\'ll pass', 'Take the tallest one yourself']],
    ['Tail-ender in borrowed pads', '{partner} arrives in somebody else\'s thigh pad and asks which end he\'s batting. This could take some managing.', ['Four balls you, two balls him', 'He\'s better than he looks. Trust him', 'Keep him away from the fast bowler'], c => c.wk >= 7],
    ['Same score, less help', '{score}. {g} shakes his head all the way to the rope. You lean on your bat and try to look like a plan.', ['Plan: pick when to run', 'Plan: more of the same', 'Plan: cop the hard overs']],
    ['Your call, loudly', '{partner} is a famously bad judge of a run. You\'re {runs}. Somebody ought to be in charge of the calling.', ['You are. Loudly', 'Wait for balls that need no call', 'Forget runs: guard him from the pace']],
    ['Run out, and an argument', 'That run out will be discussed for years, mostly by him. You\'re still here on {runs}, so you\'d better make it worth it.', ['Make it worth it by running well', 'Make it worth it by staying in', 'Make it worth it by taking the heat'], c => c.gk === 7],
    ['The next kid in', '{partner} walks out chewing his chin strap. You remember what somebody said to you the first time. It helped.', ['"Say yes when I say yes"', '"Bat your way, I\'ll bat mine"', '"I\'ll take the first few overs"'], c => c.lv === 'seconds' || c.lv === 'shield'],
    ['A stand\'s worth of dust', 'The partnership was worth {lastpart}. The next one starts at nothing, same as they all do.', ['Get it moving with sharp singles', 'Build it exactly like the last one', 'Take the danger out of the first hour'], c => c.lastpart >= 50],
    ['One end holding', 'Wickets have been falling at the other end all innings. It has started to look like bad manners.', ['Keep that end quiet: take the strike', 'Hold your end', 'Take on whoever\'s doing the damage'], c => c.wk >= 4],
  ]);

  // choices: feet / sweep / watch the hand
  CB.addMoments('spinOn', [
    ['Spin on', '{score}. {bowler} comes on. You\'re {runs}* and the field closes in.', ['Use your feet', 'Sweep him off his length', 'Watch him out of the hand'], c => c.bo < 3],
    ['Change of pace', 'You\'d just got used to the quicks. Now {B} is setting a field with his hands like he\'s conducting a small orchestra.', ['Interrupt him: down the wicket', 'Hit the violins', 'Listen to a few bars first'], c => c.bo < 3 && !c.facedSpin],
    ['Short leg borrows a helmet', 'Short leg jogs over to fetch a helmet that isn\'t his size. You\'re {runs} and {B} has something in mind.', ['Skip to the pitch, spoil the plan', 'Sweep over the helmet', 'Work out the plan first']],
    ['The slow test', 'You\'ve made {runs} against pace. This is the other half of the exam, and there\'s no reading time.', ['Feet, feet, feet', 'Broom out', 'Pick the hand, then play'], c => !c.facedSpin],
    ['Flight path', '{B} throws one above your eyes and you\'re halfway out of your crease before you\'ve agreed to go.', ['Go all the way', 'Stay and sweep', 'Get back and look harder'], c => c.strike],
    ['Bat-pad, bat-pad', 'He\'s got a man on either side and he wants the inside edge. Everyone is speaking very encouragingly to {B}.', ['Get to it before it breaks', 'Hit it before they blink', 'Soft bat, eyes on the seam']],
    ['Give him the breeze', '{B} has gone round and round with the captain about ends and finally got the one he likes. You\'re {runs} and set.', ['Hit with the breeze', 'Hit across the breeze', 'Let him use it for a while'], c => c.bo >= 1],
    ['The straight one', '"He\'s got a straight one," {partner} calls. Everybody has got a straight one. That\'s the trouble with it.', ['Don\'t let it pitch', 'Don\'t miss the sweep', 'Look for it out of the hand']],
    ['A long bowl coming', 'He\'s taken his cap off, handed it over and rolled up a sleeve. This isn\'t a two-over job.', ['Unsettle him now', 'Put him off that spot', 'Learn him while he\'s fresh'], c => c.bo < 3],
    ['Long-on\'s out there', 'They\'ve put long-on back for the shot you like. {B} is asking you to play it anyway. On {runs}, it\'s a fair offer.', ['Down the track, along the ground', 'Forget long-on. Sweep', 'Decline the offer']],
    ['Third spinner lucky', '{opp} have run out of ideas and got to {B}. He hasn\'t taken one this innings. You don\'t want to be his first.', ['Get down the pitch and drive', 'Sweep him into next week', 'Give him proper respect'], c => c.bwk === 0 && c.wk >= 2],
    ['Fresh from the rough', 'He\'s come round the wicket and he\'s aiming at the scuffs. You\'ve a good eye by now, and that\'s about all you\'ve got.', ['Take the scuffs out of it: get there', 'Hit it out of the scuffs', 'Watch the wrist, play the last thing it does'], c => c.day >= 3],
    ['The long-shadow spell', 'Late in the day, long shadows, and {B} looks like he could bowl until somebody turns the lights off.', ['Hurry him up with your feet', 'Sweep him into the shadows', 'Watch it all the way'], c => c.sess === 2],
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
