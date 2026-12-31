/* Cricboy key moments, bowling, keeping and captaincy: the words only (see moments-bat.js for the format). */
(function (G) {
  'use strict';
  const CB = G.CB;

  // choices: swing it / hit the deck / tight lines
  CB.addMoments('newBall', [
    ['Taking the new ball', '{score}. The captain tosses you the cherry.', ['Pitch it up and swing it', 'Hit the deck hard, extract bounce', 'Tight lines, make them play']],
    ['The very first ball', 'It\'s yours. Clean seam, clean pitch, clean scorebook. {bat} settles over his bat and somebody coughs in the third row.', ['Full, and let it go late', 'Short of a length, right at the ribs', 'Top of off, like you\'ve bowled it for years'], c => c.k === 0 && c.b === 0 && c.day === 1],
    ['Fingers either side of the seam', 'The ball is so new it squeaks. You roll it in your fingers and try to remember everything and then nothing.', ['Wrist behind it, let it bend', 'Forget the wrist. Bang it in', 'Forget both. Hit off stump'], c => c.age < 3],
    ['Which end?', 'You asked for the breeze and got the hill. The other bloke asked for the hill. Fast bowling is mostly logistics.', ['Use the angle and swing it', 'Run at the hill as if it owes you money', 'Find a length first, complain later']],
    ['{bat} on strike', '{bat} is one of those openers who leaves balls with a flourish. You\'ve never wanted to hit an off stump more.', ['Start it wide, bring it late', 'Rush him off the back foot', 'Make him play at everything'], c => c.batpos <= 2 && c.batr < 10],
    ['Four slips and a prayer', 'The captain has given you four slips, a gully and a pat on the backside. There\'s nobody at all in front of the wicket.', ['Full enough to find the slips', 'Rib-line, and use the gully', 'Don\'t get driven, whatever you do'], c => c.age < 8],
    ['Defending a few', 'Your batters left you {ourruns}. It isn\'t many. The bowling coach has written "wickets" on his hand in case you ask.', ['Chase the edge', 'Hurt a few feelings', 'Squeeze: they\'ll make the mistake'], c => c.k === 1 && c.ourruns < 200],
    ['A mountain of runs', '{ourruns} on the board behind you. You could bowl left-handed for a while. Best not to.', ['Attack with full swing', 'Attack with the short one', 'Attack the stumps, over and over'], c => c.k === 1 && c.ourruns >= 420],
    ['A mean little session', '{left} overs left in the day and two openers who\'d rather be anywhere else. You\'ve waited all day for this.', ['Swing it at tired front pads', 'Let them sleep on a bouncer', 'Make them play all of it'], c => c.left <= 12 && c.left >= 3 && !c.lastDay],
    ['The run-up', 'Seventeen paces, and the last three feel wrong. You paint your mark again. The umpire looks at his watch.', ['Smooth in, swing it', 'Charge in, hit it', 'Whatever gets it on a length']],
    ['Second innings, second chance', 'You took {pfw} in the first innings and the ball has come round again. {bat} gives you a nod. You don\'t give it back.', ['Same shape, fuller', 'More aggression this time', 'Same area, all day'], c => c.k >= 2 && c.pfw >= 3],
    ['Nothing to show for it', 'No wickets for you in the first innings. The physio said you were unlucky. The scorebook has no column for that.', ['Pitch it up further', 'Bowl faster', 'Bowl straighter'], c => c.k >= 2 && c.pfw === 0 && c.pfo >= 5],
    ['Follow that', 'You didn\'t get the first over. Your mate bowled it, and it was tidy. The captain says yours should be "better than tidy".', ['Look for the big hooping one', 'Get one past his nose', 'Tidy is underrated'], c => c.b >= 6 && c.b < 18 && c.firstov <= 2],
    ['Openers with a plan', '{bat} and {non} meet in the middle for a chat before you\'ve even bowled. They bump gloves. It\'s all very cosy.', ['Break it up with a nip-backer', 'Break it up with a throat ball', 'Bore them apart'], c => c.wk === 0],
    ['First drop already in', '{g} is gone and the ball\'s still wet with lacquer. {newb} is looking at the pitch as though it said something.', ['Keep it up there, it\'s swinging for somebody', 'Welcome him properly', 'Don\'t waste it: make him play'], c => c.wk >= 1 && c.age < 6],
    ['Grass on it', 'There\'s a green tinge that your batters called a disgrace. You think it\'s one of the prettiest things you\'ve ever seen.', ['Land the seam on it and hope', 'Hit it hard and see what it does', 'Just keep it on the stumps'], c => c.seam > 0.1],
    ['Not a blade', 'You press a thumb in the pitch and it\'s like a kitchen bench. {bat} is trying not to smile.', ['Swing it before it hits the bench', 'See how high it bounces off a bench', 'Bowl dry on a dry one'], c => c.seam < -0.05],
    ['A day to defend', '{need} to win for them, and the new ball is in your hand. The captain asks what field you want.', ['Three slips, full, swinging', 'Short leg in, and make him duck', 'One on each side, nothing loose'], c => c.k === 3],
    ['Old mates in the crowd', 'Three blokes from your club side have come to watch and they\'ve started the chant already. It rhymes with your surname, badly.', ['Get one to swing for the boys', 'Get one to fly for the boys', 'Pretend you can\'t hear them'], c => c.lv === 'seconds' || c.lv === 'shield'],
    ['A Dukes to call your own', 'A dark red Dukes with a seam like a rope. The county\'s old quicks are lined up on the balcony to see if you know what it\'s for.', ['Kiss the pitch, let the seam work', 'Show them how it\'s done back home', 'Nag, English style'], c => c.lv === 'county'],
    ['Baggy greens behind the bat', 'You turn at the top of your mark and there are ten caps ahead of you, all leaning in. All of them want you to go now.', ['Shape it away towards them', 'Hit the splice', 'Hit the seam, hit the length'], c => c.lv === 'test'],
    ['The captain\'s only question', '"Which way\'s it going?" asks the captain. You\'d love to know as well.', ['"Away, if I pitch it up"', '"Through, if I hit it hard"', '"Straight, on purpose"'], c => c.age < 4],
    ['Left it in the car', 'Warm-ups were awful. Everything went down leg. Then again, nobody\'s ever been picked on warm-ups.', ['Bowl the swinging one anyway', 'Steam in and forget about it', 'Find off stump and stay there'], c => c.ov < 4],
    ['The deficit', 'They\'ve a lead of {lead} and they\'re batting again. You\'ve got one new ball and no time to feel sorry for yourself.', ['Look for swing and quick wickets', 'Make it unpleasant', 'Give them nothing, take the clock'], c => c.k === 2 && c.lead > 60],
  ]);

  // choices: bouncer plan / dry them up / wobble seam
  CB.addMoments('paceFirst', [
    ['First change', '{score}. You come on first change. The shine is going.', ['Bang it in, bouncer plan', 'Fourth-stump line, dry them up', 'Wobble seam, hunt the edge'], c => c.ov < 20 && c.age < 25],
    ['Jumper off', 'The captain looks past two other bowlers and finds you. You hand the umpire a jumper, a cap and a packet of throat lollies.', ['Bend your back straight away', 'Settle on a length first', 'Scramble the seam and see']],
    ['The opening spell is over', 'The new-ball pair have had their fun and left you {score}. You get the ball, the footmarks and their advice.', ['Ignore it and go short', 'Take it: hit the same spot', 'Take half: same spot, wobbling'], c => c.ov < 25],
    ['Warm at mid-on', 'You\'ve been at mid-on long enough to start naming the seagulls. "You\'re next over," calls the captain.', ['Come in hot', 'Come in tidy', 'Come in crafty']],
    ['{set} is set', '{set} has {setr} and he\'s started leaving the crease between balls as if he\'s got a garden to inspect.', ['Move him off the front foot', 'Give the garden no water', 'One that holds its line'], c => c.setr >= 30],
    ['They\'ve just lost one', 'A wicket fell a minute ago and it wasn\'t yours. Still, you\'re the one who gets to bowl at what\'s left.', ['Hit {newb} before he settles', 'Give {newb} nothing to feel', 'Tempt {newb} into feeling for one'], c => c.pb <= 12 && c.wk >= 1],
    ['Middle of nowhere', 'The ball\'s {ageov} overs old. It isn\'t new, it isn\'t reversing, and it isn\'t anybody\'s favourite. It\'s yours.', ['Make your own bounce', 'Bowl the boring stuff well', 'Fingers across, find something'], c => c.age >= 20 && c.age < 45],
    ['A ball with a history', '{ageov} overs old, one side rough as bark and the other licked shiny by nine volunteers.', ['Crash it into the pitch', 'Reverse isn\'t the only way: hit off', 'Get it wobbling, rough side out'], c => c.age >= 40],
    ['Not your usual job', 'You\'d rather have had the new one. You\'ve had to wait and watch instead, and you\'ve built up some opinions.', ['Opinion one: he hates it short', 'Opinion two: he can\'t score off a length', 'Opinion three: he plays with hard hands']],
    ['The partnership-breaker', 'The captain calls you that when he wants something. This time it\'s {part} runs, and he\'s using his polite voice.', ['Rough them up', 'Go to work on their patience', 'Go to work on their edges'], c => c.part >= 35],
    ['One of you is tired', 'You\'ve done nothing yet and they\'ve run {part} together. Work out which of you is fresher and act on it.', ['Hurry them', 'Make them run for singles only', 'Get them playing without their feet'], c => c.part >= 45],
    ['Footmarks in the wrong place', 'The bloke before you has dug a hole exactly where your front foot lands. You stamp at it like a horse.', ['Forget the hole, let it rip', 'Go wide of it, stay accurate', 'Use the new angle and wobble it']],
    ['A quiet word', '"Two overs," says the captain. "Just hold it for two." You\'ve bowled fast since you were eight. You\'ve never held anything.', ['Hold it at head height', 'Hold it. Honestly hold it', 'Hold it, but seam-up']],
    ['Scoreless for three overs', 'It\'s gone very quiet out here. The crowd\'s doing a crossword and {bat} looks like he could use a clue.', ['Wake him with a short one', 'Keep it quiet. He\'ll crack', 'Give him one to nibble at'], c => c.partRR < 1.8 && c.pb >= 24],
    ['Leaking', 'It\'s been raining fours at your end. The captain doesn\'t say "fix it". He just hands you the ball and stands there.', ['Fix it with fear', 'Fix it with four dots', 'Fix it with something cunning'], c => c.partRR > 4 && c.pb >= 30],
    ['The keeper has a theory', '"Bowl it at his hip," says the keeper, "or just outside off, or full." He goes back well pleased with himself.', ['Hip it is, and higher', 'Just outside off, all day', 'Full, with a wobble on it']],
    ['Sixth man on the card', '"You bowl a bit, don\'t you?" says {bat}. You\'ve got your name on the honour board at under-fifteens. Yes, you bowl a bit.', ['Bowl a bit quick', 'Bowl a bit straight', 'Bowl a bit clever']],
    ['Downwind', 'For once you get the breeze behind you. It\'s the best thing that has happened to you since the sausage rolls.', ['Let it carry the short one', 'Use it to hold a line, not to show off', 'Hold one across it']],
    ['Into the wind', 'Someone has to bowl into it and someone else has seniority. You lean forward as if you\'re carrying the shopping home.', ['Bowl through it, heavy', 'Hit a length, let it hold up', 'Let the wind do the wobbling']],
    ['Session on the line', '{left} overs to stumps, and the captain\'s still doing sums on his fingers. One wicket makes tonight\'s dinner taste better.', ['Look for it with bounce', 'Make them give it to you', 'Look for the nick'], c => c.left <= 20 && c.left >= 4],
    ['Fresh legs, old plan', 'There\'s a plan for {bat} taped up inside the dressing-room door. You read it this morning. It had an arrow on it.', ['The arrow pointed at his throat', 'The arrow pointed at off stump', 'The arrow was sort of wobbly']],
    ['Low slung', 'One from the last bowler kept low, and {bat} is still looking at the spot. So are you.', ['Bang it in, see if it does it again', 'Hit that spot six times', 'Cut one back at it'], c => c.day >= 3],
    ['Extras department', 'You start with a sighter to fine leg. It\'s only a practice run-up, but the umpire writes something down.', ['Go harder. It always works', 'Slow the feet, hit the seam', 'Loosen the wrist']],
    ['Two for the price of you', 'You\'re the all-rounder, so the captain says you\'re "two players for one dinner". Now earn the second half of it.', ['With muscle', 'With maidens', 'With mischief'], c => c.role === 'ar'],
  ]);

  // choices (quicks): straight / bouncer / cordon
  CB.addMoments('freshBat.p', [
    ['New batter', '{score}. Wicket! A new batter is in. Your over.', ['Full and straight first ball', 'Bouncer to welcome him', 'Pack the cordon, hunt the edge'], c => c.newst],
    ['You did that', '{g} is still walking. You\'ve had your hair ruffled by eight people and you\'d like it all to happen again.', ['Same again at the stumps', 'Go up a gear, go up a length', 'Bring in another slip'], c => c.imm],
    ['{newb} takes his time', '{newb} takes guard, walks out to square leg, walks back, and takes guard again. You\'re at the top of your mark the whole time.', ['Hit middle while he\'s thinking', 'Hurry him up', 'Give him one to feel for'], c => c.newst],
    ['Nobody on nought is good', 'It doesn\'t matter how many he\'s made in his life. Right now {newb} has none, and he knows how many you\'ve got.', ['Make him play the first one', 'Make him fend the first one', 'Make him chase the first one'], c => c.newst && c.newr === 0],
    ['Captain in your ear', '"What do you want for the new bloke?" There are six things you want. You\'re allowed about two of them.', ['Mid-on up. Going straight', 'Short leg. Going up', 'Fourth slip. Going across']],
    ['The walk back to your mark', 'The best thirty seconds in cricket are between the wicket you got and the ball that might be another.', ['Aim at the base of the stumps', 'Aim at the badge on his helmet', 'Aim at the outside half of the bat']],
    ['He\'s tapped the pitch', '{newb} taps a spot on a length that you haven\'t hit all day. Either he knows something or he wants you to.', ['Put it on the stumps, forget the spot', 'Put it nowhere near the spot', 'Put it just past the spot, moving'], c => c.newst],
    ['Two cheap ones sounds nice', '{wkc} down, and you can feel them wobble. The slips have started talking about dinner.', ['Don\'t be greedy. Full, straight', 'Be greedy. Bounce him', 'Slightly greedy. Lure him']],
    ['Into the bowlers', 'You\'re into the bowlers. {newb} has a bat with no sponsor and a very large smile.', ['Hit the stumps, end the smile', 'Give him one to talk about later', 'Set a full cordon and wait'], c => c.wk >= 7],
    ['Their best is out here now', '{newb} at number {newpos} is the one they were counting on. He\'s got new grips on the bat and everything.', ['Get him early, get him straight', 'Let him know you\'re here', 'Away swinger, please, today'], c => c.newpos <= 5 && c.newst],
    ['Wicket maiden brewing', 'That\'s a wicket in the over and you\'re not finished with it. {bat} looks at the field and finds you\'ve brought it closer.', ['At the pads, at the stumps', 'At the gloves', 'At the edge'], c => c.imm && c.ovruns === 0],
    ['Sweat towel', 'Fine leg jogs you a towel you didn\'t ask for. It\'s what happens when you take wickets. Bowlers without them bring their own.', ['One more straight one', 'One more quick one', 'One more that leaves him']],
    ['Reading his feet', 'You watched {newb} in the nets on day one. He plants that front leg like he\'s parking a car.', ['Hit the parked leg', 'Go where legs don\'t help', 'Go past the bat, away from the car'], c => c.newst],
    ['A hand on the shoulder', 'The old quick at mid-off walks past. "Don\'t try to bowl a better one," he says. "That one was fine."', ['Bowl the same one, straighter', 'Bowl a better one anyway', 'Bowl the same one, a bit wider']],
  ]);

  // choices (spinners): toss it up / rip it / dart it in
  CB.addMoments('freshBat.s', [
    ['New batter', '{score}. Wicket! A new batter is in. Your over.', ['Toss it up, men around the bat', 'Rip one big first up', 'Dart it in at the stumps'], c => c.newst],
    ['Helmets on, boys', 'Your short leg goes from bored to busy. {newb} hasn\'t faced a ball and he already has company.', ['Up above his eyeline', 'Spin it as hard as you can', 'Quick and flat into the pads'], c => c.newst && c.newbf === 0],
    ['One in the bag', '{g} never picked it. Neither, to be fair, did your keeper. Now there\'s somebody new to confuse.', ['Hang it up there', 'Turn it square', 'Straight on, no confusion needed'], c => c.imm],
    ['He says he likes spin', '{newb} told a magazine he loves facing spin. You cut it out. It\'s in your bag.', ['Loop it. Let him love it', 'Fizz it past his love', 'Hurry him before romance blooms'], c => c.lv !== 'seconds'],
    ['A new pair of feet', 'You always look at the feet first. {newb}\'s are going up and down on the spot like he needs to be somewhere.', ['Draw them out of the crease', 'Beat them both sides', 'Pin them where they are'], c => c.newst],
    ['Fingers are humming', 'That last ball came out perfectly. You\'d like to frame it, but you\'ve only the one ball and you need it back.', ['Same loop, two inches wider', 'More revs, more of everything', 'Same line, a yard quicker'], c => c.imm],
    ['The captain moves silly mid-off', 'The captain brings silly mid-off so close he can smell the linseed. Nobody\'s asked silly mid-off how he feels.', ['Flight it towards the danger', 'Turn it towards the danger', 'Skid it on, spare the man']],
    ['A tail-ender with ideas', '{newb} takes a leg-stump guard and looks at the grandstand. You know exactly what he\'s going to do, and so does the grandstand.', ['Throw it up and let him try', 'Spin it past the big swing', 'Bowl straight. He\'ll miss'], c => c.wk >= 7 && c.newst],
    ['{wkc} down and counting', '{wkc} down, and you\'re wheeling away from the end you like. Nobody\'s hit you off your length yet. Keep it that way.', ['Buy the next one with air', 'Earn the next one with spin', 'Squeeze the next one out']],
    ['The quiet after the noise', 'Everybody\'s stopped shouting and gone back to their spots. You spin the ball from hand to hand and wait for him to look up.', ['Make him come and get it', 'Give him a story to tell', 'Give him no time at all']],
    ['Batter in a hurry', '{newb} has come out at a jog. Your grandfather said never trust a man who jogs to face a spinner.', ['Slower, higher, wider', 'Rip it and beat him outside', 'Fire it in under the jog'], c => c.newst],
    ['Under the lid', 'You can see {newb} asking his partner which way it\'s going. His partner shrugs. You\'ve rarely been so fond of a shrug.', ['Hide it in the flight', 'Let the big one answer him', 'Straight one. Nobody asks about that']],
    ['Fresh pads', 'His pads are so white they glare. There\'s a red mark missing right about in front of middle.', ['Drift one in on them', 'Turn one back into them', 'Dart one onto them'], c => c.newst],
    ['You owe the slips one', 'First slip hasn\'t touched a ball for an hour and tells you so. New batter, new chance to give him something to do.', ['Tempt the drive, find the edge', 'Bite and bounce, find the edge', 'Leave slip alone. Hit the stumps']],
  ]);

  // choices (quicks): yorker / bouncer / same again
  CB.addMoments('hattrick.p', [
    ['On a hat-trick', '{score}. Two in two. The whole ground is on its feet.', ['Yorker. Full and straight', 'The bouncer he won\'t expect', 'Same ball as the last two']],
    ['Everybody in', 'The captain has put every fielder he owns around the bat. There\'s nobody left to stop a four, and nobody cares.', ['Hit the stumps', 'Hit him on the gloves', 'Hit the edge, like the last one']],
    ['Two from two', 'You walk back slower than you ever have. {bat} is asking for a new guard, a new glove and possibly a new job.', ['Full at the toes', 'Hard at the throat', 'Trust what got you here']],
    ['Don\'t think about it', 'Your mates have all come up to tell you not to think about it. That\'s seven people now, and it\'s all you can think about.', ['Stumps. Only stumps', 'Do something mad', 'Do nothing different']],
    ['The biggest ball of the day', 'Somebody\'s started a slow clap, and it speeds up as you turn. Your boots have never been so loud.', ['Fast, full, middle', 'Fast, short, straight', 'Same seam, same spot']],
    ['He\'s had time to worry', '{bat} has had a full minute to walk out and picture it. In every version he saw, it hit the stumps.', ['Give him the version he saw', 'Give him a different film', 'Give him the version {g} got'], c => c.imm],
    ['Kids at the fence', 'There\'s a row of kids at the fence going "ooooh" as you mark out your run. You used to be one of those.', ['Knock them over, for the kids', 'Scare the grown-ups', 'Stick with what\'s working']],
    ['One from {last}', 'They\'ll put your name up if you get this. The bloke in the scorebox has got the letters out ready.', ['Yorker length', 'Head height', 'The one that did for {g}'], c => c.imm],
    ['The last over\'s end', 'You had to wait a whole over at fine leg with two in two in your pocket. It\'s finally your turn again.', ['Straight at the timber', 'Straight at the badge', 'Pick up exactly where you were'], c => !c.imm],
    ['Slip says "just hit the pitch"', 'First slip says just hit the pitch. Second slip says hit the stumps. Third slip\'s got his hands over his eyes.', ['Second slip is right', 'Nobody\'s right. Bounce him', 'First slip is right. Same again']],
    ['Umpire\'s view', 'Even the umpire is leaning forward. He\'s seen two in his life, he tells you, as he takes your cap.', ['Leave him nothing to decide', 'Give him something to duck', 'Bowl him a third one just like it']],
    ['Quiet at the top', 'You reach your mark, turn round, and it all goes very simple. There\'s a bloke with a bat, and there are three stumps.', ['Those. Hit those', 'Him. Hurry him', 'Whatever the last two were']],
  ]);

  // choices (spinners): at the stumps / biggest spinner / same again
  CB.addMoments('hattrick.s', [
    ['On a hat-trick', '{score}. Two in two. The whole ground is on its feet.', ['Fire it at the stumps', 'The biggest spinner you\'ve got', 'Same ball as the last two']],
    ['A ring of hands', 'There are nine men within whispering distance of the bat, and they\'re all whispering. {bat} blinks a lot.', ['Quick, flat, middle', 'Give it everything your fingers have', 'Same loop, same place']],
    ['The slow walk of a slow bowler', 'Quicks get a long run-up to enjoy this. You get four steps. You take them as slowly as you can.', ['On the stumps, no tricks', 'All the tricks', 'The last trick again']],
    ['Nobody picks the third one', '{g} didn\'t pick it. The bloke before him didn\'t either. {bat} has been told to "just watch it", which has been tried.', ['Straight through the watching', 'Rag it past the watching', 'What they didn\'t pick, once more'], c => c.imm],
    ['Sweaty fingers', 'You wipe your hand on your trousers three times. It\'s the ball that\'s wet. No, it\'s the hand.', ['Hold it across, skid it in', 'Grip it tight, rip it', 'Don\'t change the grip']],
    ['Short leg can\'t breathe', 'Short leg has been told not to move, talk or breathe until you\'ve bowled. He\'s turning a nice colour.', ['Bowl him or pin him', 'Turn it into short leg\'s hands', 'Bowl the same one and hope']],
    ['Your nan is watching', 'You know for a fact your nan is watching this, because she\'s never missed a ball and she\'ll have views on the length.', ['Nan likes them straight', 'Nan likes a bit of turn', 'Nan would say don\'t get clever']],
    ['The keeper winks', 'Your keeper gives you a look from under the peak. He knows what\'s coming. It would be good if you did.', ['The quick straight one', 'The one that goes a mile', 'The one from before']],
    ['Everyone\'s phone is out', 'A few hundred little screens are pointed at your wrist. It\'s only a wrist. It has done this before, twice, just now.', ['Straight wrist, straight ball', 'Snap it', 'Leave the wrist to it'], c => c.lv !== 'seconds'],
    ['Over with, then on with', 'They got you off for a whole over with two in two. You\'ve spun that ball in your hand about nine hundred times since.', ['Get it on target', 'Spin it like those nine hundred', 'Start where you stopped'], c => !c.imm],
    ['A forward push', '{bat} is going to push forward. He\'s showing you now, practising it, forward, forward. He\'s an honest man.', ['Beat it for pace, hit pad', 'Beat it for spin, hit off', 'Don\'t bother beating it. Same again']],
    ['Three stumps, one spinner', 'You\'ve bowled a hundred thousand balls to get to this one, most of them at a garage door.', ['Hit the garage door', 'Turn it round the garage door', 'Do what the last two did']],
  ]);

  // choices (quicks): swing / hard length / make them play
  CB.addMoments('morning.p', [
    ['New day', 'Day {day}. {score}. Fresh legs, fresh spell.', ['Pitch it up, look for swing', 'Hit the deck, hard length', 'Make them play every ball']],
    ['Hard to get going', 'Your back takes four overs to wake up these days, and your ankles take five. The captain wants you on now.', ['Ease in, swing it', 'Shock it awake', 'Settle for accuracy until it warms up'], c => c.years >= 31],
    ['Dew on the boots', 'The grass still has a shine on it and your boots leave footprints all the way to your mark. The seam feels a touch damp.', ['Up there while it\'s fresh', 'Hit the damp hard', 'Let them play and miss'], c => c.sess === 0 && c.dayov < 12],
    ['They\'ve slept, you haven\'t', 'You had {set} out four times in your sleep. He\'s still here, {setr} not out, and annoyingly well rested.', ['Try the one from dream two', 'Try the one from dream four', 'Try being boring until he dreams'], c => c.setr >= 20 && c.setover],
    ['First ball of your day', 'The ball feels different overnight. It\'s the same ball. You\'re what\'s different.', ['Follow the shine', 'Follow through', 'Follow the plan']],
    ['Porridge and plans', 'The bowling coach drew it for you at breakfast with a sauce bottle and two eggs. You think you were an egg.', ['The sauce bottle swung', 'The sauce bottle hit the egg hard', 'The sauce bottle kept to a line']],
    ['Pick up the thread', '{fig} overnight, and you\'d like it to read better by lunch. {bat} takes strike.', ['Fuller than yesterday', 'Faster than yesterday', 'Tighter than yesterday'], c => c.fo >= 6 && c.sess === 0],
    ['One of theirs is stiff', '{bat} was slow getting down the steps this morning. You noticed. It\'s your job to notice.', ['Bring him forward', 'Make him bend out of the way', 'Make him play every single one'], c => c.batr >= 20 && c.sess === 0 && c.setover],
    ['Empty seats, full tank', 'Hardly anyone\'s in yet. The best spells often happen while people are still parking.', ['Use the first hour, pitch it up', 'Use the full tank, hit it hard', 'Use both ends of the line: off and off'], c => c.sess === 0 && c.dayov < 15],
    ['The ball has aged badly', 'The ball looks like it slept in a hedge. {ageov} overs old now, and it\'ll be asked to do a full day\'s work.', ['Shine one side, tempt the drive', 'Never mind the shine. Bang', 'Wear them down with it'], c => c.age >= 30],
    ['Change the script', 'They won yesterday, or thought they did. The captain\'s message this morning was short, and most of it was your name.', ['Get it moving in the air', 'Get them moving on their feet', 'Give them no way of moving the score']],
    ['Tape and liniment', 'Day {day}. There\'s tape on both your feet and a smell of liniment you\'ve stopped apologising for.', ['Rhythm first: swing', 'Pain\'s going anyway: hit it', 'Economy of effort: tight lines'], c => c.day >= 3],
    ['Give me one early', '"Give me one early," says the captain. Captains have been saying it since there were mornings.', ['Swing for it', 'Bully for it', 'Wait for it'], c => c.sess === 0],
  ]);

  // choices (spinners): flight / rip / hold an end
  CB.addMoments('morning.s', [
    ['New day', 'Day {day}. {score}. Fresh legs, fresh spell.', ['Flight it early', 'Rip it from ball one', 'Hold an end, tight lines']],
    ['The pitch overnight', 'You walked out early and looked at it for ten minutes, hands behind your back, as if there\'d be a little card explaining it.', ['Toss it up over the picture', 'Tear a bit off the picture', 'Bowl to the frame']],
    ['Cold fingers', 'Spinning fingers don\'t like mornings. You\'ve had them round a mug since six. It\'s your fourth mug.', ['Loosen them with flight', 'Wake them with revs', 'Go easy: hold the line'], c => c.sess === 0],
    ['Day {day} is your day', 'Every spinner circles day {day} on the calendar. The groundsman winked at you. He might have had something in his eye.', ['Give it air', 'Give it everything', 'Give it time'], c => c.day >= 4],
    ['They swept you last night', 'They got the broom out late yesterday. You\'ve thought of eleven things you could have done, and this morning you can do one.', ['Slower and wider', 'Harder spun', 'Flatter and straighter'], c => c.fr >= 40 && c.fw <= 1],
    ['Warming up with a tennis ball', 'You bowled at a rubbish bin for half an hour before play and beat it twice on the outside edge.', ['Beat {bat} in the air', 'Beat {bat} off the pitch', 'Hit the bin, over and over']],
    ['Early call', 'You weren\'t expecting it before lunch. The captain says he\'s got a feeling. He had one yesterday as well.', ['Tempt them out while they\'re stiff', 'Turn one early and scare them', 'Keep it tight, keep the job'], c => c.sess === 0],
    ['The scuffs have grown', 'There\'s more rough outside off than there was last night. It\'s been trodden by eleven men and none of them was sorry.', ['Hang it up above the rough', 'Rip it into the rough', 'Bowl near it, never miss it'], c => c.day >= 3],
    ['Long day ahead', 'The captain says you might be on until the cows come home. You look around. There are no cows. That\'s worse.', ['Vary it, keep them guessing', 'Go hard while you\'re fresh', 'Find a groove, wear it in']],
    ['Overnight pair', '{bat} and {non} resume, both scratching at the crease like chooks. You\'ve watched the film of them both. It was a dull film.', ['Give them a plot twist: flight', 'Give them a fright: big turn', 'Give them more of the same: dots'], c => c.dayov < 10 && !c.wktoday],
    ['New end, new man', 'You\'ve been given the other end today. The slope\'s wrong, the breeze is right, and the sightscreen has a pigeon on it.', ['Use the breeze: drift it', 'Forget it all: spin it', 'Learn the end first: be tidy']],
    ['Eleven o\'clock turn', 'You drop one short at the practice stumps to see what it does, and four batters stop chewing to look.', ['Let them wonder, then flight it', 'Let them see it again', 'Let them see it goes straight too'], c => c.sess === 0],
    ['Lunch menu, field settings', 'You drew your field on the back of the lunch menu. There\'s a short leg, a slip, and gravy on extra cover.', ['Leave the gravy open for the drive', 'Bowl to short leg and slip', 'Bowl to where nobody scores']],
  ]);

  // choices: swing / deck / tight
  CB.addMoments('secondNew', [
    ['Second new ball', '{score}. 80 overs up. The captain takes the new ball and hands it to you.', ['Pitch it up and swing it', 'Hit the deck hard', 'Tight lines, make them play'], c => c.age < 6],
    ['Do it all again', 'You\'ve bowled {fo} overs with the old one. Here\'s a new one. Nobody ever asks a batter to do this.', ['Get it hooping', 'Get it climbing', 'Get it on the money'], c => c.fo >= 12 && c.age < 12],
    ['Goodbye, old ball', 'The umpire takes the old ball away. It looks like something a dog has given up on. The new one\'s all yours.', ['Make it talk', 'Make it bounce', 'Make it stay on off stump'], c => c.age < 6],
    ['{set} against the cherry', '{set} has {setr} against a soft old ball. He\'ll have to make the rest against this.', ['See how he likes it moving', 'See how he likes it at his ribs', 'See how he likes not scoring'], c => c.setr >= 40 && c.age < 12],
    ['Wake-up call', 'The slips have stood up off their haunches, the keeper\'s gone back, and everyone\'s noticed that your spikes are double-knotted.', ['Full, and hooping', 'Heavy ball, back of a length', 'Four stumps, no width'], c => c.age < 12],
    ['Tired arm, new ball', 'Your shoulder has filed a complaint. Then someone puts a new ball in your hand and it withdraws it.', ['Let the ball do the work: swing', 'One more proper burst', 'Hit a length, save the shoulder'], c => c.fo >= 15 && c.age < 12],
    ['Eighty overs of patience', 'Your side has waited eighty overs for this. The spinner hands you his cap to hold, then remembers it\'s your turn to bowl.', ['Reward them with the swinging one', 'Reward them with the nasty one', 'Reward them with control'], c => c.age < 12],
    ['The tail can see it', 'They\'re {wkc} down and the lower order are watching from the balcony. They\'ve seen the new ball. One of them has gone back inside.', ['Get past the last good one with swing', 'Let them see one fly', 'Straight and full, bring them out here'], c => c.wk >= 5 && c.age < 12],
    ['Nip and tuck', 'Eighty overs gone, and the next hour could be the one people talk about. New balls have settled better matches than this.', ['Settle it with movement', 'Settle it with menace', 'Settle it with maidens'], c => c.age < 12],
    ['Your captain trusts you', 'He could have given it to anyone. He looked round the circle, and there you were with your hand already out.', ['Swing it from ball one', 'Hurry them from ball one', 'Be on a length from ball one'], c => !c.capt && c.age < 12],
    ['Not much help', 'It\'s new, it\'s red, and it\'s going dead straight. You\'ve seen more movement in a caravan park.', ['Pitch it up anyway', 'Hit the splice', 'Bowl dots and let boredom help'], c => c.seam < -0.02 && c.age < 12],
    ['It\'s doing plenty', 'The one they\'ve just bowled went past the bat, the off stump and the keeper\'s left glove. You\'d like a go with that.', ['Pitch it up, get out of the way', 'Hit the pitch with it', 'Keep it close to the stumps'], c => c.seam > 0.1 && c.age >= 1],
    ['Drinks, tape, new ball', 'You retape a finger, eat half a banana, and hand the other half to the umpire, who doesn\'t know what to do with it.', ['Wrist up, swing it', 'Knees up, hit it', 'Chin up, bowl straight'], c => c.age < 12],
    ['The new ball, second hand', 'Somebody else got first go with the second new ball and left you what\'s left: {ageov} overs old and still in good nick.', ['There\'s swing in it yet', 'There\'s bounce in it yet', 'There\'s a line in it yet'], c => c.age >= 8],
    ['Seconds', 'The new ball has had its first burst. The captain wants a second one, and he\'s looking for somebody whose shirt is still tucked in.', ['Shape it', 'Slam it', 'Squeeze it'], c => c.age >= 8],
    ['Queue for the cherry', 'By the time your turn comes the new ball has a scuff, a green streak and a bit of history. You\'d still have it over the old one.', ['Work the good side, pitch it up', 'It\'s hard enough to hurt', 'It\'s straight enough to hit off'], c => c.age >= 8],
    ['Late to the party', 'The second new ball is {ageov} overs old. You weren\'t asked to open with it. You\'ve decided not to mention that until stumps.', ['Swing says it better', 'Pace says it better', 'Six on a length says it best'], c => c.age >= 8],
    ['Still seaming', 'Even {ageov} overs in, the second new ball is nipping about. The slips are leaning so far forward they look like ski jumpers.', ['Full, and trust it', 'Heavy, and trust it', 'Straight, and trust it'], c => c.age >= 8 && c.seam > 0.05],
  ]);

  // choices: short stuff / maidens / wide of the crease
  CB.addMoments('stand', [
    ['Break the stand', '{score}. A {part}-run partnership is killing you. The captain needs something.', ['Short-ball barrage', 'Patience: maidens build pressure', 'Go wider on the crease, angle it in']],
    ['{part} and climbing', '{part} together now. {set} and {set2} have started finishing each other\'s sentences.', ['Interrupt with a bouncer', 'Interrupt nothing: bowl dots', 'Interrupt from a new angle']],
    ['The captain is out of bowlers', 'He\'s tried everyone. He\'s even looked at the keeper. Then he looks at you for the third time today and means it.', ['Two men back, bang it in', 'Six on the off side, dry it up', 'Round the wicket, wide, full'], c => c.part >= 90],
    ['Bored and dangerous', 'The stand\'s worth {part} and your slips are discussing houses. Something has to be done before somebody buys one.', ['Something loud', 'Something slow and cruel', 'Something from a silly angle']],
    ['The hundred stand', 'Up goes the applause for the hundred partnership. You clap too, twice, the way you\'d clap a dentist.', ['Go for the helmet', 'Go for the throat of their run rate', 'Go for the inside edge'], c => c.part >= 100],
    ['Which one first?', '{set} has {setr} and looks immovable. {set2} has {setr2} and looks like he\'d move if you asked properly.', ['Ask with the short ball', 'Ask with six on the same spot', 'Ask from wide of the stumps'], c => c.setr - c.setr2 >= 25],
    ['Fences and dust', 'Your trousers are green on both knees from diving at things that went for four. It\'s someone else\'s turn to have a bad time.', ['Pepper them', 'Stop the bleeding', 'Change the angle, change the luck']],
    ['The ball goes missing', 'It takes three people to find the ball in the bushes. You use the time to have an idea, which is rare.', ['The idea is a leg-side trap', 'The idea is to bowl nothing they like', 'The idea is to go wide of the crease']],
    ['The old one\'s going', 'You\'ve kept one side dry for {ageov} overs. If this ball owes anyone a favour, it\'s you.', ['Forget it, hit them', 'Use it to starve them', 'Angle it in and see it tail'], c => c.age >= 45],
    ['A plan with a name', 'The analyst calls it Plan C. Plans A and B were the same plan, and they\'re {part} runs old.', ['C for chin', 'C for control', 'C for crease, the wide edge of it']],
    ['It only takes one', 'Somebody says "it only takes one, boys". He\'s been saying it for {part} runs, and he isn\'t wrong yet.', ['Bounce one out', 'Bore one out', 'Angle one through']],
    ['Lawnmower in the distance', 'It has got so quiet you can hear a bloke two streets away mowing. He\'s having a better day than you.', ['Make a noise: short and quick', 'Out-quiet them: no runs at all', 'Try a new line from out wide'], c => c.lv === 'seconds' || c.lv === 'shield'],
    ['No one\'s fault', 'The pitch is fair, the bowling\'s been fair, and the score\'s {score}. It would be good if something unfair happened.', ['Unfair bounce, on demand', 'Unfairly tight', 'Unfair angle']],
  ]);

  // choices: yorkers / bouncers / keep running in
  CB.addMoments('tail', [
    ['Mopping up', '{score}. The tail is in. Finish this.', ['Yorkers, full and straight', 'Bouncers to the tail-enders', 'Keep running in hard, bowl long']],
    ['Number {batpos} has a go', '{bat} bats at {batpos} and takes a stance you\'ve only seen before on people carrying a fridge.', ['Knock the fridge over', 'Make the fridge duck', 'Keep going until he drops it'], c => c.batpos >= 9],
    ['Nine down', 'One wicket. You can taste the end-of-innings orange. {bat} and {non} have other plans, most of them stupid.', ['Full, straight, thank you', 'Give him one in the ribs', 'As many overs as it takes'], c => c.wk === 9],
    ['Two to get', 'Two to get, and everyone on the field suddenly thinks he\'s a bowler. The captain gives it to a real one.', ['Hit the stumps twice', 'Rough them up, then hit the stumps', 'Bowl till they\'re both out'], c => c.wk === 8],
    ['The union of fast bowlers', '{bat} is a fast bowler too. There used to be an agreement about this. Someone bounced someone, and now there isn\'t.', ['Honour it: pitch it up', 'Tear it up: bang it in', 'Just keep steaming in'], c => c.batpace && c.batpos >= 8],
    ['The happy slogger', '{bat} has decided this is a one-day game. He\'s got {batr} and he couldn\'t tell you how.', ['Under the swing: yorker', 'Over the swing: bouncer', 'Let him tire of swinging'], c => c.batr >= 12 && c.batpos >= 9],
    ['Stubborn at both ends', 'The last pair have been told to hang around, and they\'re taking it as an insult that you\'d like them to leave.', ['Toe-crusher', 'Chin music', 'Run in until sundown'], c => c.pb >= 24 && c.wk === 9],
    ['Mind the toes', 'You can see two inches of leg stump and a lot of brand-new boot. {bat} hasn\'t worked out that he\'s standing in the way.', ['Boot or stump, both fine', 'Teach him to stand somewhere else', 'Stay at it, over after over'], c => c.batpos >= 9],
    ['The set man\'s farming', '{set} has {setr} and wants every ball. You\'ve got one good look at {set2}, maybe two, before he pinches the strike.', ['Make them count: full', 'Make them hurt: short', 'Bowl for as long as he farms'], c => c.setr >= 40],
    ['Groundsman\'s got his roller out', 'The groundsman has the roller running behind the sightscreen. He\'s ready. You\'d like not to keep him waiting.', ['Straight, full, done', 'A bouncer to set him up', 'Settle in, one long spell'], c => c.k < 3],
    ['Five-for on offer', 'You\'ve {fw} already. Your mates have all agreed not to mention it and are mentioning it with their eyebrows.', ['Bowl him', 'Bounce him, then bowl him', 'Refuse to hand the ball over'], c => c.fw === 4],
    ['The last-wicket curse', 'Every bowler knows a number eleven who made thirty. You can feel this one wanting to be somebody\'s story.', ['End the story at the stumps', 'End the story at the helmet', 'Outlast the story'], c => c.wk === 9],
    ['Boots on in the rooms', 'Your openers have already gone in to pad up, so there are two subs on and the field looks like a school photo.', ['Don\'t need a field: hit the stumps', 'Don\'t need a slip: hit the gloves', 'Don\'t need a rest: keep going'], c => c.k < 3],
    ['Leg-stump guard', '{bat} has backed so far away he\'s practically at square leg. All three stumps are looking at you. It\'s nearly rude.', ['Accept the stumps', 'Follow him', 'Keep coming. He has to come back sometime'], c => c.batpos >= 9],
  ]);

  // choices: flight / dart / rip
  CB.addMoments('spinFirst', [
    ['Toss it up', '{score}. You\'re on early. The batters are eyeing you up.', ['Flight it, buy the wicket', 'Dart it in, keep it tight', 'Rip it hard, look for drift'], c => c.ov <= 35],
    ['Give us a twirl', 'The captain mimes a turning wrist at you from slip. It could mean "you\'re on" or "I need a drink". You take your cap off anyway.', ['Loop the first one up', 'Get through an over safely', 'Turn the first one square']],
    ['Before the shine\'s gone', 'The ball still has a gloss on it and won\'t sit right in your fingers. Quicks get new balls. You get problems.', ['Let the gloss help it drift', 'Let it skid on', 'Grip harder and rip it'], c => c.age < 18],
    ['Nice and worn', '{ageov} overs old and properly chewed. You turn it over in your hand like a peach.', ['Hang the peach up high', 'Hit a length with it', 'Bite it hard'], c => c.age >= 40],
    ['{bat} licks his lips', 'You see {bat} look at you, then at the short boundary, then at you again. He\'s practically ordered.', ['Give him the bait', 'Take it off the menu', 'Spin it past the swing']],
    ['The left-field call', 'The quicks weren\'t doing much, so the captain has thrown it to you with a shrug. It\'s the most honest field setting of the day.', ['Shrug back and toss it up', 'Keep things calm', 'Give him a reason to grin'], c => c.pb >= 30],
    ['A pigeon on a length', 'A pigeon is standing exactly on your length. It doesn\'t move when you clap. It thinks nothing ever lands there.', ['Go over the pigeon, higher', 'Bowl just this side of it', 'Spin one round the pigeon']],
    ['Five men on the leg side', 'You get the field you want, which takes a while, because one of them keeps going to the wrong square leg.', ['Now make them hit in the air', 'Now give them nowhere to score', 'Now turn it like you promised']],
    ['Day one spinner', 'It\'s day one. The pitch is flat, the grass is green and everybody\'s being very encouraging in the voice people use at hospitals.', ['Beat them in the air', 'Keep one end quiet', 'Spin it anyway'], c => c.day === 1 && c.turn <= 0.12 && c.seam <= 0.1],
    ['{set} on the charge', '{set} has {setr} and has started coming down the track at people. He has a good look at you and wriggles his bat.', ['Drag him down and past it', 'Fire it in at his feet', 'Turn it away from the charge'], c => c.setr >= 35],
    ['Two in the ring', 'There\'s a new man in and you\'re the first thing he\'ll face. He asks the keeper what you do. The keeper lies.', ['Let him find out in the air', 'Let him find out nothing', 'Let him find out off the pitch'], c => c.newst && c.newbf === 0 && c.pb <= 6 && c.wk >= 1],
    ['The sweeper on the rope', 'The captain wants a sweeper. You want a slip. You settle on a man standing where neither of you wanted him.', ['Bowl for the catch anyway', 'Bowl for the sweeper', 'Bowl for the slip you didn\'t get'], c => !c.capt],
    ['Wrong end', 'The wind\'s going the wrong way for you. It pushes everything towards the short side, where the car park is.', ['Drift it with the wind', 'Under the wind, flat', 'Spin it into the wind']],
    ['A stand worth chatting about', 'They\'ve put on {part}. The quicks have been polite about it. You\'ve been brought on to be less polite.', ['Lure one out', 'Lock one up', 'Rag one past the edge'], c => c.part >= 40],
    ['The drinks break plan', 'The plan at drinks was to "ask better questions". You\'ve got three questions, and all of them are the same ball.', ['Ask it slowly', 'Ask it firmly', 'Ask it with spin']],
    ['The first one out of the hand', 'The first ball of a spell is a coin toss. You\'ve bowled a beauty, and you\'ve bowled one that bounced twice.', ['Trust your loop', 'Trust your line', 'Trust your fingers'], c => c.fo === 0],
    ['Silly point volunteers', 'The youngest player in the side has volunteered for silly point. He thinks it\'s an honour. Nobody\'s told him.', ['Bat-pad: float it up', 'Keep him alive: bowl it flat', 'Bat-pad: make it spit']],
    ['A tour of their nets', 'You watched them practise against spin yesterday. Two of them swept, three of them blocked, and one of them went for a walk.', ['Feed the drive nobody practised', 'Bowl to the blockers', 'Turn it more than their net bowler did'], c => c.day <= 2],
    ['Spin in England', 'The county lads have a bet on whether anything will turn all summer. {bat} is wearing two jumpers and a smirk.', ['Up in the cold air', 'Flat and steady, let it skid', 'Rip it and warm everyone up'], c => c.lv === 'county'],
    ['Spin on the big stage', 'They\'ve put your face on the big screen. It\'s enormous. You can see where you missed a bit shaving.', ['Give them loop in high definition', 'Do the simple thing', 'Give them turn in slow motion'], c => c.lv === 'test'],
    ['Footholds for later', 'A quick has already roughed up a patch outside the right-hander\'s off stump. It\'s not ready. You check on it like dinner.', ['Work above it for now', 'Work around it for now', 'Stick a fork in it'], c => c.day <= 2 && c.turn <= 0.12],
    ['Dusty already', 'The ball kicks up a puff when it lands. It\'s only day {day}. You try very hard to keep your face still.', ['Flight it into the puff', 'Straight ones, they\'ll play for turn', 'Rip it into the puff'], c => c.turn > 0.12 && c.day <= 3],
    ['Glass', 'You\'ve seen more grip on a wet bathroom floor. {bat} plays one off his back foot just to show you.', ['Beat him before it lands', 'Save runs, save face', 'Try to spin it on glass'], c => c.turn < -0.05],
    ['Holding on for the quicks', '"Give the big blokes twenty minutes," says the captain. You\'ve never liked being described as a rest.', ['Take one while they rest', 'Give them their twenty minutes', 'Turn one and get called something else']],
  ]);

  // choices: rough, rip it / vary / bowl all day
  CB.addMoments('spinWorn', [
    ['Day dust', '{score}. Footmarks outside off. This could be your day.', ['Aim at the rough, rip it', 'Vary flight and pace', 'Bowl all day from one end']],
    ['This is what you\'re for', 'Everybody has been very nice to you since breakfast. The quicks carried your bag. It\'s the back half of the match, and they want you.', ['Spin it hard at the scuffs', 'Out-think them', 'Bowl until somebody stops you']],
    ['A new use for footmarks', 'Days of size-thirteen boots have landed in the same place. You\'d like to thank each of those boots by name.', ['Land it in the boots', 'Land it near the boots, slower', 'Land it there all afternoon'], c => c.day >= 4],
    ['{need} to defend', '{need} on the board to defend, and the captain keeps looking at you as if you\'d promised him something.', ['Rag it from ball one', 'Change of pace, change of loop', 'Lock up an end and keep the key'], c => c.k === 3 && c.need > 40],
    ['They can hear it land', 'One of the last bowler\'s deliveries hit the pitch with a crunch. {bat} goes down to flatten it with his bat, and it crunches again.', ['Give him another crunch', 'Give him silence and flight', 'Give him the clock, all of it'], c => c.day >= 3],
    ['Third innings, third gear', 'They lead by {lead} and they\'re in a mood to set you something. You might be the only one here who can spoil it.', ['Go for wickets with big spin', 'Lure them into the big shot', 'Slow it all down, over after over'], c => c.k === 2 && c.lead > 0],
    ['Your {pfw} from last time', 'You had {pfw} in the first innings. They\'ve spent an evening watching it on a laptop. It won\'t have helped.', ['Same again, spun harder', 'Different again, just to be mean', 'Same again, for hours'], c => c.pfw >= 3],
    ['Broken square', 'The square looks like a biscuit somebody sat on. The batters step around bits of it when they walk down for a chat.', ['Hit the crumbs', 'Hide it in the air', 'Sit on it some more'], c => c.turn > 0.1],
    ['Good for a road trip', 'Last innings on this pitch, and it has worn about as much as a motorway. You\'ll be making your own trouble.', ['Spin it anyway', 'Deceive them in the air', 'Take the long shift'], c => c.turn < 0.05 && c.k === 3],
    ['Ten men around the bat', 'You could have everyone in close if you asked. {bat} counts them, loses track and starts again.', ['Turn it into the crowd', 'Make him hit over the crowd', 'Keep him in the crowd all day']],
    ['Bowling for the draw or the win', 'The captain says you\'re bowling for the win. The vice-captain says you\'re bowling to be safe. You\'d like to bowl.', ['For the win: rip it', 'For both: mix it up', 'For ever: one end'], c => c.lv !== 'county' && c.k === 3],
    ['A sore finger', 'There\'s a split in your spinning finger the size of a stamp. You superglue it at the boundary, like they teach you.', ['Rip it while the glue holds', 'Use the other tricks instead', 'It\'ll hold. Bowl all day'], c => c.fo >= 0 && c.pfo >= 10],
    ['Spinner\'s sun', 'The shadows are getting long and so is your run of dot balls in the nets. Your captain says it\'s time.', ['Fizz it out of the shade', 'Float it into the light', 'Bowl until there isn\'t any'], c => c.sess === 2],
  ]);

  // choices: flat / tempt / more revs
  CB.addMoments('spinStand', [
    ['Holding an end', '{score}. A {part}-run stand. The quicks are cooked. The captain throws you the ball.', ['Fire it in flat, bore them out', 'Tempt the big drive', 'More revs, more risk']],
    ['The quicks have ice on', '{part} together, and three fast bowlers are sitting down in the shade pretending to field. It\'s you, then.', ['Shut the gate', 'Leave the gate ajar', 'Kick the gate down']],
    ['Batters\' picnic', '{set} has {setr}, {set2} has {setr2}, and they\'re both smiling. Someone\'s got to pack up the picnic.', ['Take the food away', 'Offer them one more sandwich', 'Set fire to the rug']],
    ['A slow hour', 'A slow hour coming up. The stand\'s on {part}, the ball\'s soft, and the crowd have turned to face the sun.', ['Six dots, then six more', 'Hang one up and see who\'s awake', 'Spin it hard enough to wake them'], c => c.age >= 25],
    ['He\'s got to go for it sometime', '{set} looks up at the empty space over your head, then looks down again as if he hadn\'t.', ['Don\'t give it to him', 'Give it to him, a bit wider', 'Give it to him, turning']],
    ['The hundred partnership', 'The board says {part} for the wicket. {set2} takes off his helmet, then sees nobody\'s clapping yet and puts it back.', ['Tighten everything', 'Flatter his ego with flight', 'Spin one out of nowhere'], c => c.part >= 95 && c.part < 100],
    ['Mid-on\'s yawn', 'Mid-on has just yawned with his whole body. It\'s that sort of partnership. It needs the sort of bowler you are.', ['Yawn them out', 'Tease them out', 'Rip them out']],
    ['A little of what they fancy', 'They\'ve scored in every direction today except one, and it\'s the one you\'d like them to try.', ['Close the other directions', 'Point them at it with flight', 'Turn it when they get there']],
    ['One brings two, supposedly', 'The captain promises that one brings two. You\'d settle for one bringing one.', ['Get it with pressure', 'Get it with patience and air', 'Get it with spin'], c => !c.capt],
    ['Loose change', 'They\'re milking you for singles, and it doesn\'t feel like much until somebody adds it up.', ['Shut off the single', 'Trade singles for a chance', 'Turn the singles into plays-and-misses'], c => c.fo >= 6 && c.fr / c.fo >= 3],
    ['Bat like a barn door', '{set2} is playing you with a bat that appears to be getting wider. You ask the umpire about it. He laughs, kindly.', ['Bowl at the hinges', 'Get him to open the door', 'Turn it round the door']],
    ['A field for a mistake', 'You take ten minutes to set a field. It\'s a beautiful field. All it needs now is somebody to hit it to the right bit.', ['Wait for the mistake', 'Invite the mistake', 'Force the mistake']],
    ['It\'s been you all day', 'You\'ve bowled {fo} overs and the ball knows your name. The captain gives you a look that says "sorry" and "keep going".', ['Keep going, keep it tight', 'Try a slower, loopier one', 'Find one more big spinner'], c => c.fo >= 18],
  ]);

  // choices: gloves / voice / save energy
  CB.addMoments('keepSpin', [
    ['Standing up', '{score}. Standing up to the spinner, the batter\'s lunging. Half a chance is coming.', ['Stay low, move late', 'Chirp and build pressure', 'Keep your energy for the long day']],
    ['Helmet, gloves, nerve', 'You swap your cap for a helmet and take three steps forward to where it gets interesting. {B} is on.', ['Trust your hands, stay down', 'Let {bat} know how close you are', 'Save the knees where you can'], c => c.bo < 3],
    ['His back foot', '{bat}\'s back foot keeps lifting. It\'s only an inch, and only for a blink. You\'ve noticed, and you haven\'t told anyone.', ['Gloves by the bails, wait for the inch', 'Tell him all about it', 'It\'ll keep. Pace yourself']],
    ['The sweep is coming', '{bat} wants to sweep. You\'ll see nothing but backside and bat, and then the ball will arrive from somewhere.', ['Low, still, watch the length', 'Talk him into it', 'Ride it out and stay fresh']],
    ['Byes on the board', 'There\'s a number next to "byes" on the scoreboard, and you\'re the only man here who reads that bit first.', ['Get your body behind everything', 'Drown it out with chat', 'Let it go. It\'s a long day'], c => c.byes >= 4],
    ['A clean sheet', 'No byes so far. You won\'t mention it, because the moment you do one will go through your legs.', ['Keep it clean, ball by ball', 'Keep the boys up and talking', 'Keep something in the legs'], c => c.byes === 0 && c.ov >= 25],
    ['Reading the wrist', 'You can pick {B} from the hand. {bat} can\'t. It\'s like watching a film with someone who hasn\'t seen the ending.', ['Move early to where it\'s going', 'Tell {bat} there\'s a twist', 'Sit back and enjoy the film']],
    ['Third hour of squats', 'That\'s about {squats} squats since they started batting. Your gym program had forty in it.', ['Get right down for this one too', 'Get the others to do the lifting: noise', 'Stand up between balls. Ration them'], c => c.ov >= 40],
    ['Dust in the eyes', 'It\'s puffing when it lands and jumping at your collarbone. One\'s already gone past everybody.', ['Hands high, eyes level', 'Tell everyone it\'s a minefield', 'Give a few away, save the body'], c => c.turn > 0.1],
    ['Nothing doing', 'It isn\'t turning, it isn\'t bouncing, and {bat} is patting it back like he\'s feeding ducks.', ['Expect the one that isn\'t like this', 'You\'re the only thing that can happen', 'Settle in for the afternoon'], c => c.turn < 0.02],
    ['New man, no idea', '{newb} is new, and there\'s a spinner on. For the next few minutes you\'re the best-placed man on earth.', ['Be ready for the first lunge', 'Welcome him, at length', 'Same routine, whoever it is'], c => c.pb <= 12 && c.wk >= 1],
    ['The bowler wants the gloves up', '{B} bowls quicker than he thinks he does. "Up to the stumps," he says. "It\'s only a cutter," he adds, wrongly.', ['Stay down, take it late', 'Stand up and make a show of it', 'Up now, back when he tires']],
    ['Leg-side blindness', 'Anything down leg vanishes behind {bat}\'s pads for about half a second. It\'s the longest half-second in sport.', ['Move with it, trust it', 'Fill the half-second with chatter', 'Don\'t burn yourself out chasing it']],
    ['A stand to talk through', '{part} for this wicket, and it\'s got very pleasant out here. Someone needs to be unpleasant, in a legal way.', ['Take the next half-chance', 'That someone is you', 'Someone else can. Drink up'], c => c.part >= 50],
    ['Bails glued on', 'You\'ve had the bails off twice in your head already. The third umpire in your head gave both.', ['Quicker hands next time', 'Whisper it to {bat}', 'Let it come to you']],
    ['Appeal rationing', 'You\'ve gone up for four so far, and the umpire has started shaking his head before you finish the word.', ['Let the gloves do the talking', 'Go up louder for the next one', 'Save your breath, literally']],
    ['Fingers', 'Your left ring finger points slightly north-east. It\'s been like that since under-seventeens, and the spinner\'s just found it again.', ['Soft hands, give with the ball', 'Shout instead of swearing', 'Tape it at the break, nurse it now']],
    ['A word with the bowler', '{B} asks what you\'re seeing from there. You\'re the only one who sees all of it: the hand, the drift and the dread.', ['"Bit fuller. I\'ll be ready"', '"He hates it, keep going", loudly', '"You\'ve got all day. So have I"']],
    ['The hotel stairs', 'You went down the hotel stairs backwards this morning because it hurt less.', ['Get down anyway', 'Lead with your voice, not your knees', 'Manage them, over by over'], c => c.day >= 3],
    ['Test match gloves', 'There\'s a camera in the stumps and it has an excellent view up your nose. It\'ll also see every take, clean or not.', ['Make every take clean', 'Give the stump mic some material', 'Forget the camera, find a rhythm'], c => c.lv === 'test'],
    ['Nine in the stand', 'There are nine people watching and one of them is asleep. You could coast through this session and nobody would write it down.', ['You\'d know. Stay sharp', 'Wake him up with some noise', 'Coast a bit. There\'s plenty to come'], c => c.lv === 'seconds'],
    ['One for the leg-slip', 'The captain asks if you fancy a leg slip. You say yes, then see who he\'s putting there, and get ready to do it yourself.', ['Cover the ground, take it late', 'Coach leg slip through it, out loud', 'Stay in your lane, stay fresh'], c => !c.capt],
    ['Footholds at your end', 'The rough\'s right where you need to put your feet, and right where {B} wants to land it. You\'ll both be in there.', ['Watch it off the pitch, nothing else', 'Turn it into theatre', 'Pick your battles in there'], c => c.day >= 3 || c.k >= 2],
  ]);

  CB.addMoments('keepPace', [
    ['Behind the stumps', '{score}. Standing back to the quicks. A long session ahead.', ['Stay low, watch every ball in', 'Chirp and lift the bowlers', 'Pace yourself for the day']],
    ['Best seat in the house', 'You can see everything from here: the seam, the edge, and first slip eating something he shouldn\'t have.', ['Eyes on the seam', 'Get slip off his lunch and talking', 'Get comfortable. You\'ll be here a while']],
    ['The cordon looks at you', 'The slips take their distance from you. If you\'re a yard wrong, so are three other people.', ['Get the yard right, stay down', 'Get them chattering', 'Rotate the crouch, save the legs']],
    ['Dying on you', 'A couple have dropped short of your gloves already. You move up half a pace and pretend it was always the plan.', ['Fingers down, watch it die', 'Tell the bowlers to bend their backs', 'Ration your dives'], c => c.seam < 0.05],
    ['Thumping in', 'It\'s hitting the gloves so hard that fine leg can hear it. Yours is the only job here that hurts when it goes well.', ['Take it inside the line, ride it', 'Hold each one up for {bat} to admire', 'Two pairs of inners and a steady pace'], c => c.seam > 0.05],
    ['{bat} plays and misses', 'He missed that by a coat of varnish. You\'re already wearing the catch you didn\'t get to take.', ['The next one\'s yours. Get down', 'Tell him how close it was', 'Shake it off, long way to go'], c => c.lastw === 0 && c.lastr === 0 && c.batbf > 0],
    ['A wobble after the bat', 'Every one that passes the bat does something else on the way to you. It\'s swinging after it\'s finished swinging.', ['Move late, hands together', 'Tell the slips it\'s hooping', 'Pick your moments to go full stretch'], c => c.seam > 0.1],
    ['Nothing past the bat', 'Nothing has got past the bat in a while. You\'ve kept to about six deliveries and a paper bag.', ['Expect the one that does', 'Create something: talk', 'Rest between balls, properly'], c => c.flat > 0.04],
    ['The returns', 'Half of keeping is the throws. Cover\'s come in like a thrown toaster, and you\'ve got to make them look like passes.', ['Be neat, be over the stumps', 'Praise every awful one', 'Leave the really awful ones to mid-on']],
    ['Sledging school', 'The last captain said a good keeper is "a radio nobody can turn off". You\'ve been told that isn\'t a compliment.', ['Turn the radio down and watch', 'Volume up', 'Save the batteries']],
    ['Early start on the knees', 'It\'s only the {ov1} over and you\'ve already heard your left knee say something.', ['Ignore it. Get lower', 'Talk over it', 'Listen to it']],
    ['First-slip politics', 'There was one that went between you and first slip before. You both looked at it. You both said "yours".', ['Go for everything from now on', 'Sort it out loudly', 'Give it to first slip. He\'s fresher']],
    ['Day {day}, round we go', 'It\'s day {day} and the gloves have started to smell like something you\'d report. In you crouch.', ['Every ball as if it\'s the first', 'Keep eleven tired men awake', 'Spend energy like it\'s your own money'], c => c.day >= 3],
    ['The inside edge', '{bat} keeps getting inside edges past leg stump. You\'ve dived twice. You have grass in places grass isn\'t meant to be.', ['Shift across a touch, dive again', 'Tell {bat} he\'s living on luck', 'Let fine leg do some of it'], c => c.batr >= 8],
    ['Gloves like dinner plates', 'You\'ve brought out the new gloves. They\'re stiff as roof tiles, but the old pair finally fell apart in your bag.', ['Soft hands, stiff gloves', 'Clap them loud and often', 'Break them in slowly']],
    ['A view of the game', 'The captain asks you what\'s happening, because you\'re the only one who can tell. You\'ve got a theory about {bat}\'s off stump.', ['Prove it with a catch', 'Sell it to everyone, with gestures', 'Mention it quietly and carry on'], c => !c.capt],
    ['Test match mornings', 'Thirty thousand people groan together when it beats the bat. You feel that groan come up through your boots.', ['Tune it out, tune in the ball', 'Conduct them', 'Ride it. There\'s a lot of day left'], c => c.lv === 'test' && c.home && c.sess === 0],
    ['Everyone at the ground: 14', 'You can hear a magpie, a kettle, and somebody\'s dad explaining lbw incorrectly. It\'s hard to be loud in here.', ['Good. Quiet helps the hands', 'Be loud anyway', 'Enjoy it and stay loose'], c => c.lv === 'seconds'],
    ['Cold hands', 'English cold is a different cold. You\'re wearing hand-warmers under your inners, and the ball still feels like a frozen potato.', ['Take each one with both hands', 'Shout to keep warm', 'Keep moving between overs'], c => c.lv === 'county'],
    ['The opener who won\'t play', '{bat} has left everything so far. You\'ve taken more balls than a tennis club. At least you\'re getting some practice.', ['Practise like it matters', 'Ask if he\'s forgotten his bat', 'Conserve. He\'s going nowhere'], c => c.batr <= 3 && c.batpos <= 2 && c.batbf >= 12],
    ['One already in the book', '{g} is gone and the slips are bouncing. You\'d like the next one to have your name after the "c".', ['Want it. Get down and want it', 'Keep the bounce going', 'Bounce less, last longer'], c => c.wk >= 1],
  ]);

  // ---------------------------------------------------------------- captaincy
  // choices: declare / bat on / ten quick overs
  CB.addMoments('captDeclare', [
    ['Declaration call', '{score}. You lead by {lead}. The dressing room is waiting on your call.', ['Declare now and back your bowlers', 'Bat on and make it safe', 'Ten quick overs, then declare']],
    ['Eleven opinions', 'You lead by {lead}. Everyone in the rooms has an opinion, and the bus driver has two. Only yours counts.', ['Call them in', 'Not yet. More runs', 'One last charge, then call them in'], c => !c.mein],
    ['The towel on the rail', 'The signal\'s a white towel on the balcony rail. You\'re holding the towel. {lead} ahead.', ['Hang it up', 'Put it round your neck and sit down', 'Send out word: ten overs, hit everything'], c => !c.mein],
    ['Bowlers in their socks', 'Your quicks are lying on the floor with their socks off, saying "take your time, skip". You lead by {lead}.', ['Socks on, boys', 'Take your time, then', 'Tell them ten overs. Watch their faces'], c => !c.mein],
    ['The number on the board', '{lead} in front. Somebody will chase anything once. The question is whether you let them dream about it.', ['Let them dream', 'Bat the dream out of them', 'Swing for ten overs, then let them dream']],
    ['The clock and the roller', 'If you declare, they choose the roller, you choose the bowlers and the clock chooses the rest. Lead: {lead}.', ['Start the clock', 'Leave the clock alone for now', 'Beat the clock: quick runs, then go']],
    ['A coach clears his throat', 'The coach clears his throat behind you. It\'s his way of having no opinion at all. {lead} ahead, {wkleft} wickets in hand.', ['Declare before he does it again', 'Offer him a lozenge and bat on', '"Ten more, coach." That should hold him'], c => !c.mein],
    ['Someone\'s on forty', 'There\'s always a batter who thinks he\'s about to cash in. He\'s trying not to look at the balcony. You lead by {lead}.', ['He can cash in next week', 'Let him bat, and the rest', 'Tell him he\'s got ten overs'], c => !c.mein && c.setr >= 35 && c.setr < 50],
    ['Kind captains, cruel captains', 'You could be the captain who left it too late or the captain who went too soon. History\'s got a shelf for each. Lead: {lead}.', ['Go now', 'Go later', 'Go hard, then go']],
    ['What would you hate?', 'You ask yourself what you\'d hate to see if you were them. They\'re {lead} behind, and their openers keep looking at the clock.', ['You\'d hate to pad up now', 'You\'d hate another hundred', 'You\'d hate ten overs of slogging, then that']],
    ['The last word on it', 'Your vice-captain says "whatever you reckon", which is what vice-captains are for. {lead} ahead.', ['You reckon now', 'You reckon a while longer', 'You reckon ten overs of fun'], c => !c.mein],
    ['A wave from the balcony', 'You step out on to the balcony and both batters look up. You were only stretching. Still, {lead}\'s a decent lead.', ['Turn it into a wave', 'Wave them back to their marks', 'Swing an imaginary bat, big'], c => !c.mein],
    ['The follow-up question', 'They\'ll ask you about this tonight whatever happens. "Why did you" or "why didn\'t you". {lead} ahead, about {overs} overs left in the match.', ['"Because I wanted twenty more minutes at them"', '"Because I wanted them out of it"', '"Because I wanted both"']],
    ['Captain at the crease', 'You\'re {runs} not out and you\'re also the captain, so the only person who can call you in is you. {lead} ahead.', ['Call yourself in', 'Don\'t answer', 'Give yourself ten overs'], c => c.mein],
    ['Looking for a signal', 'You look to the balcony for a signal and remember that you\'re the signal. Everyone up there is waving back. Lead: {lead}.', ['Start walking off', 'Take guard again', 'Hold up ten fingers'], c => c.mein],
    ['Bat under one arm', 'You\'ve got a bat in one hand and a match in the other. {partner} asks if we\'re going or staying. {lead} in front.', ['Going', 'Staying', 'Going, in ten overs, loudly'], c => c.mein],
    ['Arithmetic at the fence', 'Lead of {lead}, about {overs} overs left in the match. You were never good at maths, and then they gave you a job that\'s all maths.', ['It adds up: declare', 'It doesn\'t add up yet: bat', 'Add a few more quickly, then declare']],
    ['How much is enough?', 'You\'ve seen {lead} be plenty, and you\'ve seen it knocked off by a man with a runner. Nobody can tell you which one this is.', ['It\'s enough', 'It\'s not enough', 'It will be, in ten overs']],
    ['The other dressing room', 'Their openers have been in and out of their pads twice. {lead} is a lead that makes people fidget.', ['End the fidgeting', 'Let them fidget', 'Fidget them for ten more, then go']],
  ]);

  // choices: attack / spread / [you bowl: quick, spinner; you don\'t bowl; keeper]
  CB.addMoments('captStand', [
    ['Captain\'s call', '{score}. A {part}-run stand. Every head on the field turns to you.', ['Attack: three slips and a gully', 'Spread the field and dry up the runs', ['Throw the ball to yourself', 'Throw the ball to yourself', 'Move yourself to short leg', 'Go up to the stumps yourself']]],
    ['Ten pairs of eyes', '{part} together, and your bowlers have stopped meeting your eye. It\'s a very lonely armband sometimes.', ['Everyone in. Hunt them', 'Everyone out. Starve them', ['Mark out your own run-up', 'Loosen up your own fingers', 'Put yourself under the helmet', 'Get closer than they\'d like']]],
    ['The game is drifting', 'Nothing has happened for an hour, unless you\'re batting, in which case {part} runs have. You\'re in charge of making something happen.', ['Make it happen: catchers in', 'Make nothing happen: ring field', ['Make it happen yourself, with pace', 'Make it happen yourself, with spin', 'Go to bat-pad and stare', 'Stand up and crowd him']]],
    ['Advice from everywhere', 'Third man thinks you should bowl a spinner, the spinner thinks you should bowl a quick, and a man in the crowd thinks you should resign.', ['Ignore them all and attack', 'Ignore them all and defend', ['Bowl yourself. That\'ll quieten them', 'Bowl yourself. That\'ll quieten them', 'Take the worst spot on the field yourself', 'Lead it from behind the stumps']]],
    ['Move someone, anyone', 'Old captains say if you can\'t think of anything, move a fielder so it looks as if you did. They\'ve put on {part}. Do better than that.', ['Move three of them, into the slips', 'Move three of them, out to the rope', ['Move yourself, to the top of a run-up', 'Move yourself, to the bowling crease', 'Move yourself, to short leg', 'Move yourself, up to the bails']]],
    ['Two tired quicks', 'You ask your strike bowler for one more. He says yes the way people say yes to helping you move house. The stand\'s {part}.', ['One more, and slips to match', 'Rest him, and set a boring field', ['Give him a breather. You\'ll do it', 'Give him a breather. You\'ll do it', 'Give him a short leg to bowl to: you', 'Give him a keeper up at the stumps']]],
    ['A gap in the plan', 'The team meeting had a page for each of these two. Both pages said "early wickets". They now have {part} between them.', ['New page: all-out attack', 'New page: nothing to hit', ['New page: your name on it', 'New page: your name on it', 'New page: you, in close', 'New page: you, in close']]],
    ['{set} is running it', '{set} has {setr}, and he\'s started moving your field for you, just by looking at the gaps.', ['Fill the gaps behind the bat', 'Fill the gaps in front of it', ['Give him you to look at', 'Give him you to look at', 'Stand in his eyeline, under a lid', 'Breathe on the back of his neck']]],
    ['Silence at drinks', 'Nobody says much at drinks. The physio hands out bananas like it\'s a wake. The stand\'s {part} and it\'s your turn to speak.', ['"Slips. Everybody. Now"', '"Dots. Just give me dots"', ['"Give me the ball"', '"Give me the ball"', '"Give me the helmet"', '"I\'ll come up. Bowl straight"']]],
    ['A captain\'s hunch', 'You\'ve got a feeling about this. It may be the curry. The stand has reached {part}, and you\'re about to act on it regardless.', ['Hunch: they\'ll nick one', 'Hunch: they\'ll get bored', ['Hunch: it\'s your arm they need', 'Hunch: it\'s your spin they need', 'Hunch: one\'s going to pop up', 'Hunch: he\'s going to overbalance']]],
    ['The handshake', '{set} and {set2} shake hands in the middle for another fifty. You\'d like to be the reason it\'s their last.', ['Crowd them', 'Choke them', ['Go and do it yourself', 'Go and do it yourself', 'Go and stand in the handshake', 'Go and stand in the handshake']], c => c.part >= 100],
    ['Every bowler twice', 'You\'ve bowled everybody once and some of them twice. There\'s a bloke at fine leg pointing at himself. He\'s your number three.', ['No. Back to the strike bowlers, slips in', 'No. Hold the runs, wait for luck', ['No. Your turn', 'No. Your turn', 'No. But you\'ll go in close and help', 'No. But you\'ll go up and help']]],
    ['Conversation with the umpire', 'You ask the umpire how long till the break. He tells you, then says "well batted, this pair". You didn\'t ask for that part.', ['Break them before the break', 'Keep it tight until the break', ['Bowl them out of it yourself', 'Bowl them out of it yourself', 'Get under the lid until the break', 'Get up to the stumps until the break']]],
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
