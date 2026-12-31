/* Cricboy key moments: why a call was the right one. Keyed by kind, then by the reading of the game that
   js/career.js made (its id says what was true: the ball seaming, runs flowing, the tail in...). First = original. */
(function (G) {
  'use strict';
  const CB = G.CB;
  CB.addWhys({
    captDeclare: {
      short: ['About {overs} overs left: you need time to bowl them out.', 'Roughly {overs} overs to go. Runs are cheap now and time isn\'t.', 'With around {overs} overs left, every one you bat is one they don\'t have to.', 'You can\'t bowl a side out from the balcony. About {overs} overs left.', 'You had the runs. What you were short of was overs: about {overs}.'],
      plenty: ['{overs} overs left is plenty. Bat them out of the game first.', 'With {overs} overs still to come there was no hurry. Take the match away from them.', '{overs} overs is an age. Close the door, then go hunting.', 'There was time for both: more runs, and then all the wickets. {overs} overs of it.', 'Declare too early with {overs} overs left and you hand them a chase.'],
      push: ['Quick runs now, then enough time to bowl them out.', 'A short burst gave you the cushion without spending the day.', 'You were close on runs and close on time. Ten fast overs fixed both.', 'It needed a little more in the bank, quickly.', 'Neither now nor much later. A sprint, then the ball.'],
    },
    captStand: {
      mine: ['The conditions suit your own bowling: back yourself.', 'It was made for what you bowl. Good captains notice that even when it\'s them.', 'You\'d have thrown it to anyone else who bowls your stuff on this.', 'The ball and the pitch were both asking for you.'],
      help: ['There is help for the bowlers. Attack it.', 'When it\'s doing something, you want people there to catch it.', 'The bowlers had a chance here. Give them catchers.', 'A stand on a helpful pitch is one good ball from over. Hunt that ball.'],
      leak: ['Runs are flowing on a good deck. Squeeze them.', 'They were getting away. Stop the scoring and they\'ll take a risk for you.', 'On a good pitch, dots take more wickets than slips do.', 'Too many runs, too easily. Shut the taps first.'],
      none: ['No obvious answer on this pitch.', 'Nothing in the pitch and nothing in the scoring. It was a guess for anyone.', 'Some stands just have to be waited out.', 'There wasn\'t a right one. Captains lose sleep over days like this.'],
    },
    open: {
      seam: ['It is seaming around: leave well, play late.', 'With the ball nipping about, the best shot was often no shot.', 'It was moving off the pitch. Late hands and a good leave win that hour.', 'Anything driven on the up was going to the cordon.', 'The seam was doing the bowler\'s work. Don\'t help it.', 'On a seamer the ball you leave can\'t get you out.', 'There was real movement. Wait for it, or wave it through.'],
      flat: ['Nothing in it for the quicks. There are runs up front.', 'No movement, hard ball, attacking field. That\'s a gift to an opener.', 'It was coming on straight. Score while the slips are in.', 'The pitch had nothing for them. Make the new ball travel.', 'When it isn\'t moving, the new ball is just the fastest way to the fence.', 'All those slips and nothing to feed them. The gaps were in front of you.', 'You only get a field like that on a pitch like this if they\'re guessing.'],
      bit: ['A bit of early movement: soft hands, nothing loose.', 'It did just enough early. Play it late and the edges die short.', 'Not a minefield, not a road. Bat close to your body and let it come.', 'There was a little there for ten overs. Meet it under your eyes.', 'A fair pitch and a new ball: the danger was reaching for it.', 'The odd one moved. Hard hands would have found it.', 'Enough in it to punish a big drive, not enough to hide from.'],
    },
    arrive: {
      fallen: ['Wickets have been falling. Survive first.', 'Your side couldn\'t afford another one. Time in the middle came first.', 'The bowlers were on top. You have to sit through that before you can hit your way out.', 'When they\'re going in clumps, the most useful thing a new batter can do is stay.', 'One more would have opened the door. Shut it, then think about runs.', 'They had their tails up. Take the sting out of it.'],
      seam: ['The ball is still doing a bit. Earn the right.', 'It was nipping around, and new batters don\'t get to pick the bad ball yet.', 'There was movement out there. Give yourself time to read it.', 'On a seaming pitch the first twenty balls are the innings.', 'It was doing too much to trust a shot on sight.', 'The pitch was on their side. Wait for it to get bored.'],
      fresh: ['The ball is still new. Earn the right.', 'A hard ball and a new batter is what bowlers dream about. Spoil the dream.', 'The shine was still on. Your job was to be there when it went.', 'With a ball that new, patience was worth more than runs.', 'You were as good as opening. Bat like an opener.', 'The new ball gets softer all by itself if you let it.'],
      flat: ['Flat deck, and the game wants runs.', 'There was nothing in the pitch. Make them pay for bowling on it.', 'It was a good time to bat. Those don\'t last, so use them.', 'No sideways movement and a true bounce: back your eye.', 'On a road, the bowlers are hoping you\'ll be careful.', 'The surface was with you. Go while it is.'],
      lead: ['You\'re well ahead, and the game wants runs.', 'With a lead like that your wicket was cheap and quick runs weren\'t.', 'The team was setting a target. Time mattered more than your average.', 'It was the third innings with plenty in the bank. Spend some.', 'You were batting for a declaration. Hit the bad ones, and some good ones.', 'The lead gave you the licence. It would\'ve been rude not to use it.'],
      fair: ['Rotate the strike and the field has to come in.', 'Nothing wild in the pitch either way. Ones and twos got you in.', 'A new batter with six singles is hard to set a field to.', 'Fair pitch, fair fight. Keep changing ends and nobody settles on you.', 'You didn\'t need to block it or belt it. Just keep it moving.', 'Turning the strike over takes the bowler off his plan.', 'It was a day for busy batting.'],
    },
    rescue: {
      turn: ['On a turner a ball has your name on it. Make them pay first.', 'It was turning too much to sit there. Get some before one gets you.', 'Blocking on a turning pitch is just waiting politely.', 'With that much spin about, runs were the only thing that would move the field.', 'Attack was the safer option. It doesn\'t happen often.'],
      seam: ['The ball is moving. Play straight and late.', 'It was the movement that got the others. A straight bat was the answer.', 'On a pitch like that you play down the ground or not at all.', 'Technique, not courage. It was seaming.', 'The full face of the bat is a wonderful thing when it\'s nipping around.'],
      fresh: ['The ball is still new. Play straight and late.', 'It was still hard and still swinging for them. Straight bat, late hands.', 'The new ball did the damage. See it off properly before you hit back.', 'With the shine still on, the straight bat was worth more than the big one.', 'Nobody counter-punches a new ball for long. Defend it well.'],
      fair: ['The pitch is fine. It needs time, not shots.', 'Nothing was wrong with the pitch. Somebody just had to stay on it.', 'The wickets were panic more than bowling. Time cures that.', 'It was a good surface with a bad scoreboard. Bat long and it fixes itself.', 'There weren\'t any demons out there. There was just a lot of batting left.'],
    },
    spinArrive: {
      turn: ['It is ragging out of the rough. Sweep him off his length.', 'It turned too much to prod at. The sweep takes the spin out of it.', 'With men round the bat on a turner, defence was the risky shot.', 'He could land it there all day. Make him land it somewhere else.', 'Big turn and close catchers: hit your way to some space.'],
      none: ['Little turn: get down the pitch and smother it.', 'He wasn\'t getting any. Use your feet and he\'s just a slow bowler.', 'It was going straight on. Get to it on the full.', 'No spin to fear, so go and meet it.', 'All that was troubling you was the flight. Feet fix flight.'],
      fair: ['Footwork beats a spinner on a fair pitch. Pads invite the lbw.', 'There was a bit of turn, and good feet were the answer to it.', 'Get to the pitch and it can\'t turn. Hide behind the pad and it only has to be straight.', 'Moving to him was safer than waiting for him.', 'A fair pitch rewards the batter who goes and gets it.'],
    },
    near50: {
      quick: ['The game needs quick runs.', 'With that lead, the team wanted runs now and the fifty was a bonus.', 'You were batting for a declaration. The milestone could look after itself.', 'Third innings, well in front: hit the ball.'],
      chase: ['The chase needs quick runs.', 'The rate was climbing. Forty-something not out doesn\'t win those.', 'The equation didn\'t have room for careful.', 'The target cared about the clock, not your fifty.'],
      deep: ['Your side is five down. Stay there.', 'Too many wickets gone to be giving away a set batter.', 'They needed you for longer than a fifty.', 'With half the side back in the rooms, your wicket was the one they wanted.'],
      easy: ['Singles are there with the field back.', 'They spread the field and gave you the fifty in ones.', 'A field like that hands out singles for free. Take them.', 'No need to clear men when you can tap it in front of them.', 'It was there along the ground. It usually is.'],
    },
    near100: {
      quick: ['The team needs quick runs. Go and get it.', 'With the lead you had, swinging for it suited everybody.', 'There was a declaration coming. Get there before it does.', 'The match wanted what you wanted, for once.'],
      chase: ['The rate says go. Go and get it.', 'The chase needed boundaries, and so did you.', 'It was a day when the hundred and the win were the same shot.', 'You couldn\'t afford to tiptoe with a rate like that.'],
      deep: ['The tail is with you. Don\'t throw it away.', 'You had bowlers for company. Your wicket was the innings.', 'Calm got you to the nineties. Calm was going to get you out of them.', 'With the tail in, a slog would have cost more than a hundred.'],
      easy: ['Nerves are the enemy. Slow the heart rate down.', 'The bowling hadn\'t changed. Only your pulse had.', 'Nobody gets out in the nineties to a better ball. They get out to a worse idea.', 'Same routine, same ball, same shot. The number\'s only a number.', 'One breath and one ball. It\'s boring and it works.'],
    },
    chase: {
      gone: ['{rr} an over is beyond you. Save the game.', 'At {rr} an over it had gone. A draw was worth fighting for.', '{rr} an over isn\'t a chase, it\'s a dare. Don\'t take it.', 'The win was off the table at {rr} an over. Losing wasn\'t.', 'Nobody gets {rr} an over against a spread field. Bat it out.'],
      go: ['{rr} an over: you have to go now.', '{rr} an over is gettable, but not by accident.', 'It was {rr} an over and climbing if you sat on it. Get in front.', 'Blocking at {rr} an over loses slowly. Take it on.', 'Wait at {rr} an over and it becomes five, then six.'],
      steady: ['{rr} an over is gettable. No risks, keep it ticking.', 'Only {rr} an over. The one way to lose it was to hurry.', 'At {rr} an over the runs were always coming. Keep your wickets.', '{rr} an over is singles and patience. Let the field panic.', 'You needed {rr} an over. That\'s a good running day.'],
    },
    overnight: {
      seam: ['The morning ball is moving. Respect the first hour.', 'There was something in it this morning that wasn\'t for you.', 'It was doing a bit early. The best shot was the leave.', 'First hour to the bowlers. The rest is yours if you\'re there for it.'],
      flat: ['A flat deck in the sun. Keep the momentum.', 'Nothing in the pitch and your eye was already in. Carry on.', 'The surface hadn\'t changed its mind overnight. Neither should you.', 'On a deck like that, the only thing that could slow you down was you.'],
      fair: ['Overnight batters get out early. Start again.', 'Yesterday\'s feet don\'t come with you. Play yourself in twice.', 'Your runs carried over. Your timing hadn\'t yet.', 'The first ten overs of the morning don\'t know what you made last night.'],
    },
    newBallBat: {
      seam: ['The new ball is seaming. Survive it.', 'It was nipping around again. Soft hands until it stopped.', 'New ball, live pitch: you\'d earned the right to be boring.', 'It moved for them. Let it, and don\'t follow it.'],
      flat: ['Hard ball, flat deck: it comes on nicely.', 'No movement, more pace, gaps in front of the wicket. Help yourself.', 'The only thing the new ball changed was how fast it reached the rope.', 'They took it hoping. The pitch gave them nothing.'],
      fair: ['Ten careful overs and the ball is yours again.', 'It did a little for a little while. You were set: outlast it.', 'You only had to beat the shine, and shine doesn\'t last.', 'Play late for half an hour and it\'s an old ball again.'],
      seam2: ['It was still nipping, shine or no shine. Survive it.', 'There was movement left in it yet. Late hands.', 'It hadn\'t finished with you. Soft hands until it had.'],
      flat2: ['The ball was still hard and the deck was flat. Cash in.', 'It had stopped moving and hadn\'t gone soft. That\'s the best time to hit one.', 'Nothing in the pitch and pace on the ball. Help yourself.'],
      fair2: ['There was still a bit in it. Play it late and it goes away.', 'You were set and it was fading. Outlast it.', 'It wasn\'t new enough to fear or old enough to ignore. Late and soft.'],
    },
    partnerGone: {
      tail: ['The tail is in. Farm the strike.', 'There wasn\'t much batting left behind you. Face as much as you can.', 'With bowlers at the other end, the singles had to be yours to choose.', 'The set batter runs the show when the tail walks out.'],
      seam: ['Lively ball. Protect the new man from it.', 'It was seaming, and you\'d already worked it out. He hadn\'t.', 'The quicks were getting movement. Better you than a man on nought.', 'You\'d seen what it was doing. Take the hard overs.'],
      fresh: ['The ball is new. Protect the new man from it.', 'A new batter and a new ball don\'t mix. Get between them.', 'The shine was still on and he hadn\'t faced one. Stand in front of him.', 'It was hard and quick, and you were the one who was set.'],
      fair: ['You are the set batter. Keep doing what works.', 'Nothing had changed at your end. Don\'t change it for them.', 'They got him, not you. The way you were playing was fine.', 'The best help for a new partner is a calm one.'],
    },
    spinOn: {
      turn: ['Big turn: sweep and push him off his length.', 'It was gripping. You weren\'t going to pick him off by looking harder.', 'Spinners love a batter who waits on a turner. Hit him off his spot.', 'That much turn makes the crease a bad place to stand still.', 'The sweep was percentage cricket on that.'],
      fair: ['Not much turn. Get to the pitch of it.', 'It wasn\'t turning enough to stay home for. Go and get it.', 'Set batter, little spin: your feet were your best shot.', 'He needed you stuck on the crease. You didn\'t need to be.', 'There was nothing off the pitch, so take the flight away too.'],
    },
    'freshBat.s': {
      turn: ['It is turning. A big one first up.', 'It was ripping, and he\'d not seen one yet. Show him.', 'On a turner the first ball should be the best one.', 'Nobody walks out ready for that much spin.'],
      tail: ['A tail-ender: straight ones do it.', 'He wasn\'t going to block it. Be on the stumps and wait.', 'He was going to swing across it. Be on the stumps when he did.', 'Beating the edge of a number ten doesn\'t get you anything.'],
      fair: ['New batters are vulnerable in the air.', 'There wasn\'t much off the pitch, so beat him before it lands.', 'His feet weren\'t moving yet. Flight asks them to.', 'A new batter judges length badly. Give him something to judge.'],
    },
    'freshBat.p': {
      tail: ['Tail-enders miss straight ones. They rarely nick.', 'He wasn\'t good enough to edge it. Hit the stumps.', 'No need for slips with him in. Need for stumps.', 'Give a bowler with a bat something to miss, and let him miss it.'],
      seam: ['It is seaming. Make the new man play.', 'It was nipping about, and he hadn\'t got his eye in. Hunt the edge.', 'With movement on offer, a new batter\'s edge is the best target on the ground.', 'The seam was doing it for you. Give it a cordon to aim at.'],
      fair: ['Make him play first ball. A bouncer lets him off.', 'He wanted one to leave. Don\'t give it to him.', 'A new batter would love to duck and settle. Make him use the bat.', 'Straight and full asks the first question. The short one lets him skip it.'],
    },
    'hattrick.p': { any: ['Hit the stumps: bowled and lbw need no help.', 'Make him play, and make sure that if he misses, you hit.', 'Nerves miss straight ones. That goes for number threes and number elevens.', 'A hat-trick ball that isn\'t at the stumps needs somebody else\'s help.', 'Full and straight is the oldest answer because it keeps being right.'] },
    'hattrick.s': { any: ['Hit the stumps: bowled and lbw need no help.', 'He was going to play for turn. The straight one was the trick.', 'The big spinner beats everything, including off stump. Hit the thing.', 'Make him play. A ball that spins past the lot is only a good story.', 'On a hat-trick, accuracy is the mystery ball.'] },
    'morning.s': {
      turn: ['Overnight dew gone, the dust is back. Spin it.', 'It was turning from the first over of your spell. Use all of it.', 'The pitch had come round to your way of thinking. Give it a rip.', 'No need to play yourself in on that.'],
      fair: ['Little turn today. Build pressure.', 'It wasn\'t gripping. Dots were your wicket ball.', 'Not much on offer, so make them work for every one.', 'When it isn\'t spinning, being hard to hit is the job.'],
    },
    'morning.p': {
      seam: ['There\'s moisture in it: pitch it up and swing it.', 'There was life in it today. It had to be full to use it.', 'It was moving. Bang it in short and you waste that.', 'Bowlers get about an hour of that. Bowl a length that takes wickets.'],
      flat: ['No swing about. Bang it in.', 'It was going gun-barrel straight. Pace and bounce were all you had.', 'Pitching it up without movement is just a half-volley.', 'Nothing in the air, nothing off the seam. Hit the splice.'],
      fair: ['Settle into a line and make them play.', 'Nothing special in the pitch. A good line was the special thing.', 'First spell of the day: let them feel for it, and don\'t give them any width.', 'Six in the same place was worth more than one in the top corner.'],
    },
    secondNew: {
      seam: ['It is moving. Pitch it up.', 'It was seaming again. Full and patient got the most from it.', 'A new ball that moves is wasted halfway down.', 'There was plenty in it. Let the ball do the work.'],
      flat: ['No movement: use the hardness and bounce.', 'It was new but it was going straight. Hard lengths, not hopeful ones.', 'Swing wasn\'t coming. A hard ball at the ribs was.', 'All the new ball gave you was bounce, so use the bounce.'],
      fair: ['A good pitch rewards a tight line.', 'They were set, and the pitch was fair. Make them play every one.', 'It did just enough to beat them if they had to play at it.', 'Nothing extravagant. Off stump, over and over.'],
    },
    newBall: {
      seam: ['It is moving. Pitch it up and let it swing.', 'It was doing plenty. Full enough to drive is full enough to nick.', 'With the ball talking, get it up there and let it finish the sentence.', 'Every one you dropped short was a chance the pitch didn\'t get.', 'Movement like that wants to be further up. Risk the drive.', 'The seam was biting. Give it time to do something.'],
      flat: ['No movement: hit the deck and make it uncomfortable.', 'It wasn\'t swinging, and a full one that doesn\'t swing is a free hit.', 'Nothing in the air. You had to get something out of the pitch by force.', 'On a flat one, the ribcage is a better target than the outside edge.', 'It was going straight. Go hard, and go up.', 'If it won\'t move sideways, make it move upwards.'],
      fair: ['A good pitch rewards a tight line on off stump.', 'A little for everyone. Make them play and the pitch does the rest.', 'It was a fair pitch, and the danger was trying too much.', 'Openers love width and hate decisions. Give them decisions.', 'The top of off is boring, and it has more wickets than anyone.', 'Save the magic ball. The plain one was good enough, bowled again.'],
    },
    paceFirst: {
      seam: ['There is still something off the seam.', 'It was still nipping. A wobbling seam asks both edges.', 'The shine had gone but the grass hadn\'t. Let it hit the seam.', 'It was moving off the pitch, so give it the chance to.', 'Edges were on offer. That\'s where to bowl.', 'The new-ball pair hadn\'t used it all up. There was some left for you.'],
      old: ['Old ball: wobble it and hunt reverse.', 'It was old enough to misbehave. Give it some help.', 'A scuffed ball goes the wrong way if you ask it nicely.', 'There was no bounce left in it, but there was some mischief.', 'With a ball that old, craft beats muscle.', 'One rough side, one shiny side. That\'s a gift if you hold it right.'],
      leak: ['Runs are flowing. Dry them up first.', 'They were scoring too easily. Nobody plays a silly shot at four an over.', 'You had to stop the runs before you could take the wickets.', 'It was getting away. A quiet spell changes the batter\'s mind for him.', 'The scoreboard was the problem. Fix that and the wicket comes.', 'Make them sit still, and they start to itch.'],
      flat: ['A flat deck. Dry them up first.', 'There wasn\'t any movement to find. Bowl dots and wait.', 'On a pitch like that you don\'t bowl people out, you bore them out.', 'Nothing in it for you except discipline.', 'You couldn\'t beat the bat. You could beat the run rate.', 'Flat ones are won by whoever gets bored last.'],
      dull: ['A flat patch. Rough them up.', 'It was drifting. A few round the ears changes the feel of a session.', 'Nothing was happening, and a short one makes something happen.', 'The ball had gone quiet. Pace and bounce wake it up.', 'They\'d got comfortable on the front foot. Move them.', 'No swing, no seam, no hurry in the scoring: go upstairs.'],
    },
    stand: {
      old: ['The old ball is reversing. Angle it in.', 'It was old enough to tail. The wide angle gives it room.', 'Set batters get used to a line. The ball was old enough to give them a new one.', 'Reverse needs an angle. You had one if you went looking.'],
      leak: ['They are scoring freely. Starve them.', 'A stand lives on easy runs. Cut off the food.', 'They were going at a clip. Dots make batters do silly things.', 'More aggression would only have fed them.'],
      seam: ['Pace and bounce in the deck. Test them up top.', 'There was life in the pitch, and nobody had used it at their throats yet.', 'Set or not, nobody likes one that climbs.', 'The deck had something in it. Bend your back.'],
      fair: ['Pressure builds wickets on a good pitch.', 'Nothing in it for anyone. Patience was all you had, and all you needed.', 'On a good pitch the wicket comes from the ball before the ball.', 'You had to wait them out. It\'s dull, and it\'s the job.'],
    },
    tail: {
      seam: ['Lively deck: the short ball will do it.', 'With that much life in the pitch, tail-enders don\'t want to be behind it.', 'It was climbing. Nobody batting that low enjoys that.', 'Lively pitch, late order: get it up around the gloves.'],
      fair: ['Full and straight. Tail-enders miss straight ones.', 'Never mind scaring them. Knock the stumps over and go and put your feet up.', 'If they miss, you hit. It isn\'t complicated and it isn\'t meant to be.', 'Every ball that isn\'t at the stumps is a favour to a number eleven.', 'Three stumps and a slogger. Aim at the stumps.'],
    },
    spinFirst: {
      turn: ['It is turning already. Give it a rip.', 'It was gripping early. Spin it as hard as you can and see what happens.', 'You don\'t get many like that so soon. Use it.', 'The pitch wanted revs. Flight could wait.', 'When it turns that early, the big one\'s the stock one.', 'There was plenty of bite. Don\'t be shy with it.'],
      none: ['Nothing in it for you yet. Hold an end.', 'It wasn\'t going to turn for anybody. Keep it tight and stay on.', 'Tossing it up on that is just catching practice for the crowd.', 'Your job was to be hard to hit until the pitch got older.', 'No grip, no turn, so give no runs either.', 'Some days a spinner\'s best ball is the dot ball.'],
      fair: ['A fair pitch: flight beats them in the air.', 'It wouldn\'t beat them off the pitch, so it had to beat them before that.', 'They were looking to come at you. Let them, a bit wider and a bit slower.', 'A fair pitch belongs to the bowler with the better loop.', 'You had to buy one. Air is what spinners pay with.', 'Batters don\'t get out to flat ones on that. They get out reaching.'],
    },
    spinWorn: {
      turn: ['The rough is there to use. Hit it.', 'It was turning, and there was a target to aim at. Don\'t overthink that.', 'The pitch had done half your job. Land it and let it do the rest.', 'Worn pitch, spinning ball: that\'s the whole idea of you.'],
      chase: ['They need to go after you. Tempt them.', 'The rate was making them hit. Give them something hittable-looking.', 'They couldn\'t afford to block, so make every hit a gamble.', 'A side chasing at that rate has to come at you. Change your pace and let them.'],
      fair: ['Not much turn: beat them in the air.', 'It looked worn and played true. You had to do it with loop and pace.', 'The scuffs were for show. The deceiving had to be yours.', 'Same pitch, same bounce, different speeds. That\'s what was left.'],
    },
    spinStand: {
      turn: ['The pitch is turning. Spin it hard.', 'It was biting. A stand like that needs one that does something silly.', 'They were set, but nobody\'s set against one that turns a foot.', 'There was spin in it. Forget economy and rip it.'],
      leak: ['They are attacking. Give them the bait.', 'They wanted to hit you. Make them do it into the wind, to the big side, off a slower one.', 'Batters going that well get greedy. Feed it.', 'If they\'re coming at you anyway, choose where.'],
      fair: ['On a flat one, dry them up.', 'Nothing turning and nobody in a hurry. Bowl the maidens and wait.', 'You weren\'t going to rip one through them. You could make them sweat for a single.', 'An hour of nothing breaks more stands than one big spinner.'],
    },
    keepSpin: {
      turn: ['It is spitting. Every half-chance counts.', 'With it turning like that, the next chance was always close.', 'It was jumping and gripping. That\'s a day for gloves, not talk.', 'The spinner was going to make one. Somebody had to take it.', 'On a turner, a keeper wins matches with his hands.', 'You couldn\'t afford to be tired for that.'],
      late: ['A long day in the field. Stay sharp late.', 'It was deep in the match and your legs knew it. Saving them saves catches.', 'Day {day}: the chance you drop is the one you\'re too tired for.', 'The gloves go where the legs take them. Look after the legs.', 'Day {day} legs are borrowed legs. Pacing it was the smart part.', 'Late in a match, fitness is a glove skill.'],
      fair: ['Little turn: build the pressure yourself.', 'The pitch wasn\'t making chances. Noise might.', 'With not much turning, it had to come from between the batter\'s ears.', 'Nothing off the surface, so make the crease a crowded place.', 'The bowler needed company more than he needed a catch.', 'If the ball won\'t talk, the keeper has to.'],
    },
    keepPace: {
      seam: ['Edges will come. Be ready.', 'It was seaming, and the next edge was yours to take or explain.', 'With that much movement, one was always coming to you.', 'It was beating the bat. Sooner or later it doesn\'t.', 'The quicks were on top. Your hands were the last bit of the plan.', 'On a seamer, a keeper\'s concentration is worth three slips.'],
      late: ['A long grind. Energy and voice win days like this.', 'Deep in the match, and the whole side takes its mood from you.', 'It was day {day}. Somebody had to have energy, or pretend to.', 'Tired sides go quiet, and quiet sides leak runs.', 'It was a day for stamina, and for making a bit of noise with it.', 'You don\'t win a day like that with one catch. You win it by still being awake.'],
      flat: ['A flat deck and a long grind. Energy and voice win days like this.', 'Nothing in it for the bowlers. Keeping them going was the job.', 'Edges weren\'t going to fly on that. Spirits were going to sink.', 'It was a road. Save your legs and lift theirs.', 'Flat pitches are kept to with the mouth and the hamstrings.', 'It was going to be long. The trick was still being fresh for the one that came.'],
      fair: ['Concentration behind the stumps is your job.', 'It was a fair pitch, and one a session is all you get. Don\'t miss it.', 'Nothing dramatic out there. Watch every one like it is.', 'The basics are what a keeper gets paid for. Mostly in bruises.', 'You can\'t know which one\'s the edge, so take them all like it.', 'A plain day behind the stumps: stay down, stay awake.'],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
