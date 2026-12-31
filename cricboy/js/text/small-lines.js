/* Cricboy small lines: scout reports, the coach's training notes, injuries, and the notes after a match.
   Only words live here. What a line says about talent, gains or selection is decided in js/career.js; this file
   picks one of several ways to say it. Lines are picked from the player's own history, never from the match dice. */
(function (G) {
  'use strict';
  const CB = G.CB;

  // ------------------------------------------------------------------ scout reports (one band per hidden tier)
  // any: for everybody. bat / keep / ar / pace / spin: for that trade. The first two in each band are the original pair.
  const SCOUT = {
    club: {
      any: ['Keen. Works hard. Tidy enough at club level.', 'Plenty of heart. The rest is a work in progress.', 'First to training, last to leave. I looked for something else to write down.', 'A lovely kid. Every club needs three of him.', 'Does the basics. Does them again if you ask.', 'I went for a pie and I don\'t think I missed much. Good attitude.', 'He\'ll never let you down. He may never lift you up, either.', 'Rang the mum to say he was in. She asked if I had the right number.', 'Honest cricketer. We were one short on the list.', 'If effort was runs he\'d have played for Australia by now.', 'Nothing wrong with him. Nothing you\'d drive a long way to see.', 'Carried the kit in without being asked. Then played much as you\'d expect.'],
      bat: ['Has a forward defensive and trusts it with everything, including full tosses.', 'Made 22 in an hour and a half. All of them were earned.'],
      keep: ['Stops most of them. Talks through the rest.', 'Brave behind the stumps. He\'s had to be.'],
      ar: ['Bats a bit, bowls a bit. The two bits don\'t make a whole yet.', 'Useful in two ways. Not yet dangerous in either.'],
      pace: ['Runs in hard all day. The ball arrives in its own time.', 'Big run-up. I kept waiting for the rest of it.'],
      spin: ['Lands most of them. The batters seemed grateful.', 'Turns it when the pitch does.'],
    },
    journeyman: {
      any: ['Solid technique, nothing flashy. Could carve out a state career.', 'A worker. Will need to grind for every opportunity.', 'You notice him about the third time you watch. That\'s not a bad sign.', 'Knows his game, and knows where it stops. Plenty never learn that.', 'Won\'t win you the comp. Might stop you losing it.', 'He\'s got the job because he wouldn\'t go home.', 'Reliable. I mean it as a compliment, and I hope he takes it as one.', 'Had two better kids on my list. This one was still there at the end of the day.', 'If there\'s a career in it he\'ll find it, and he\'ll have to look.', 'Good cricketer on a good day. Working on how many of those there are.', 'Nobody\'s going to hand him anything. He didn\'t look like he expected it.', 'Asked me what he had to fix. I gave him a list. He asked for the back of it as well.'],
      bat: ['Ugly thirty, uglier forty, and he was still there. I like that.', 'Plays three shots. Plays them properly.'],
      keep: ['Safe hands. You forget he\'s there, and that\'s most of the job.', 'Tidy. He\'ll need runs to go with it.'],
      ar: ['Fills a gap in any side. The trick will be owning one.', 'Could be handy at seven for a very long time.'],
      pace: ['Not quick, but he asks the same question every ball.', 'Hits the seam often enough to make a living from it.'],
      spin: ['Holds an end. Captains like that more than crowds do.', 'He bowls dots. There\'s always work for a man who bowls dots.'],
    },
    regular: {
      any: ['Good habits for his age. Looks like a first-class cricketer.', 'Composed. The state coaches like what they see.', 'He looks like he\'s done it before. He hasn\'t. That\'s the good part.', 'I stopped writing after an hour. Didn\'t need any more.', 'You could put him in a Shield side in three years and nobody would look twice.', 'The game goes at his pace. Rare at seventeen.', 'Had a bad day and I still liked him.', 'The other coach asked me where we\'d found him. He\'d come on the bus.', 'Moves well, listens well, eats like a horse. We can work with this.', 'A proper cricketer. Not a project.', 'Sees what\'s happening out there. You can\'t coach much of that.', 'I\'d back him to make the grade. After that it\'s up to him.'],
      bat: ['Leaves the ball like a man twice his age.', 'Has time. You can\'t teach time.'],
      keep: ['Soft hands and quiet feet. He\'ll be doing this for years.', 'Took one down the leg side that made me sit up.'],
      ar: ['Would get a game for either half. That doesn\'t come up often.', 'Bowled ten overs, batted two hours, then ran a lap. I got tired watching.'],
      pace: ['Good wrist, good engine. The pace should come.', 'Makes a decent bat look hurried. Do that at seventeen and you\'ve got something.'],
      spin: ['Has drift. He didn\'t seem to know. I didn\'t tell him.', 'Got hit for six and tossed the next one higher. Sign him.'],
    },
    fringe: {
      any: ['Something there. Ahead of most kids his age.', 'Real ability. The question is how far it goes.', 'I\'ve been back three times. I told my wife it was the pies.', 'Better than the level he\'s playing. He\'s starting to notice.', 'If he gets a run at it, he could go past state cricket.', 'There\'s an inch or two between this one and the very top. Let\'s see if he can find them.', 'I\'d like to see him under real pressure. I think he would too.', 'Kids stop what they\'re doing when it\'s his turn.', 'More talent than sense, for now. I\'d rather that than the other way round.', 'He\'ll play a lot of good cricket. How good is the bit I couldn\'t see.', 'One or two of the old players asked his name. They don\'t ask often.', 'Wrote "keep an eye on him" and underlined it. Then underlined it again.'],
      bat: ['Hit one through cover that I can still hear.', 'Makes good bowling look like a net. Then gets out like it\'s a net.'],
      keep: ['Stood up to the quicks for fun. It wasn\'t fun for the batters.', 'Reads the ball off the hand. Nobody\'s taught him that.'],
      ar: ['Two real skills. If they grow at the same speed, look out.', 'Changes games in half an hour. Hasn\'t worked out which half hour.'],
      pace: ['Quick enough to clear the nets next door.', 'Three batters asked to swap nets. That\'s my whole report.'],
      spin: ['You can hear it coming. It fizzes.', 'He beat the coach twice. The coach asked me not to put that in.'],
    },
    test: {
      any: ['Looks the part already. People are talking.', 'Rare poise. Talk of a future international.', 'There\'s a baggy green in this if he looks after it.', 'I\'ve seen boys with this much before. Two of them played Tests.', 'Didn\'t have to look at the team list to know which one he was.', 'He made the hard bits look like the easy bits.', 'Sign him today. I mean it. I\'ve seen two other states in the car park.', 'He\'s going to be on television. He should get a haircut.', 'Everything he does has a bit of quiet round it.', 'I tried to find a hole in it for the report. I found a small one, and he\'d fixed it by tea.', 'The best I\'ve signed for some years. I\'ve told him he was all right.', 'Plays like someone who knows how it ends.'],
      bat: ['The sound off his bat is different. The groundsman looked up.', 'Never looked hurried. I don\'t think he knows how.'],
      keep: ['He doesn\'t catch it, he collects it. I\'ve seen Test keepers snatch more.', 'A keeper who bats like a number four. I checked the birth certificate.'],
      ar: ['A Test bowler who can bat, or a Test batter who can bowl. I\'d like to be there when we find out.', 'Every selector in the country is looking for one of these.'],
      pace: ['Hit the gloves so hard the keeper looked at him, then at me.', 'Fast, straight, and doesn\'t smile. Lovely.'],
      spin: ['Drift, dip, turn, and a face like he\'s sorry about it.', 'He had a good player playing at shadows. The good player was me.'],
    },
    star: {
      any: ['Special. The kind of talent that comes around once a decade.', 'Hits the ball like a man. Everyone stopped to watch the nets.', 'I rang the chairman from the boundary. I\'ve never done that.', 'I\'ve been scouting for twenty-six years. I left my hat behind.', 'You want to know what it looks like? It looks like that.', 'Other kids are playing cricket. He\'s doing something else with the same gear.', 'They\'d run out of people to bring on, or send in, by lunch.', 'Don\'t coach him much. Just drive him to the ground.', 'I wrote four pages. Then I crossed it all out and put "yes".', 'My advice is to get out of his way.', 'In ten years people will say they were there. There were thirty of us.', 'We should be paying him more. Don\'t show him this.'],
      bat: ['Hit the same ball to three different places, to see.', 'Bowlers were asking him for advice.'],
      keep: ['Took a stumping I had to ask about. I was looking straight at it.', 'Best pair of hands I\'ve seen on a boy. Or on a man, this year.'],
      ar: ['Opened both. Closed both. Went home on his bike.', 'He\'s the best batter there and the best bowler there. It hardly seemed fair on the others.'],
      pace: ['The batters went quiet. Then the parents did.', 'I stood behind the net. Then I stood further behind the net.'],
      spin: ['It dropped on him like a coin down a well.', 'I watched a hundred balls. I picked maybe four.'],
    },
    great: {
      any: ['Generational. Old timers say they have never seen a teenager like it.', 'The best young player anyone at the club has seen. Ever.', 'I don\'t have a word for it, and I\'ve been looking since Saturday.', 'I\'m retiring. There\'s no point after this one.', 'He\'s seventeen. I keep having to write that down.', 'Take the best one you\'ve ever seen. Now give him this boy\'s autograph.', 'The old men by the sightscreen had taken their hats off. Nobody\'d told them to.', 'Put this report somewhere safe. Somebody will want it one day.', 'I\'ve got nothing to add. He\'s got nothing to add. Sign him.', 'It was like finding a grand piano in a paddock.', 'I came home and told the dog about him.', 'There will be a stand named after this kid. I\'d get the paint.'],
      bat: ['He batted for two hours, and I forgot to keep score.', 'If he\'s ever out twice the same way I\'ll eat this page.'],
      keep: ['You don\'t see the ball go into the gloves. It\'s just there.', 'I\'ve watched keeping all my life. I\'d been watching the wrong thing.'],
      ar: ['You could pick two men, or you could pick him and have a spare.', 'Took seven, made a hundred, and asked if he could umpire.'],
      pace: ['I heard it. I\'m told there was also a ball.', 'The keeper went back, and back, and then asked for a car.'],
      spin: ['The ball does what he tells it. I think it\'s frightened of him.', 'He bowled one that I still don\'t believe, and I\'ve got it on film.'],
    },
  };

  // ------------------------------------------------------------------ the coach on a week's training
  // {skill} is always one thing ("glovework", "game against spin"). big > good > small > none, by how much was gained.
  const COACH = {
    big: {
      any: ['Big week. Your {skill} has clicked.', 'That\'s it. That\'s what your {skill} is meant to look like.', 'Whatever you did to your {skill}, write it down.', 'I stopped the session to make the others watch your {skill}.', 'You\'ve jumped a grade in your {skill}. I\'ll take the credit.', 'Go home. You won\'t have a better week on your {skill}.', 'I\'ve been waiting for your {skill} to do that since you got here.', 'Something fell into place with your {skill}. Did you hear it? I did.', 'Best week on your {skill} I\'ve seen from anyone this year.', 'You won\'t think about your {skill} now. It\'ll just be there.', 'If they\'ve got film of your {skill}, they\'ll need new film.', 'I had a drill ready for your {skill}. I\'ve put it back in the cupboard.', 'Your {skill} went up like a lift this week. Mind the doors.', 'I\'ve got nothing to say about your {skill}. I\'m just going to stand here and enjoy it.'],
      young: ['At your age it comes in leaps. That was a leap. Enjoy it.', 'You were a boy with a decent {skill} on Monday. Different bloke today.', 'I rang my wife about your {skill}. She\'s never heard of you. She has now.'],
      old: ['Your age, and your {skill} is still getting better. Don\'t tell the young ones how.', 'They say you can\'t teach an old dog. I\'ve just seen the dog do it.'],
      quiet: ['Forget the scorebook. Your {skill} went up a mile this week.'],
    },
    good: {
      any: ['Your {skill} is coming along nicely.', 'Good week. I can see the work in your {skill}.', 'Your {skill} held up when I tried to break it.', 'Keep your {skill} going like that and I\'ll have to find something else to moan about.', 'That\'s a proper week on your {skill}. Bank it.', 'I didn\'t say much about your {skill}. That\'s me being pleased.', 'Your {skill} has gone from hoping to knowing.', 'Two of the seniors mentioned your {skill}. I pretended I hadn\'t noticed.', 'A month of weeks like that on your {skill} and you\'re a different player.', 'You\'re doing the dull bits of your {skill} well. The dull bits are the job.', 'I\'d have your {skill} in a tight finish now. I\'d have thought about it before.', 'Your {skill} looked tired by Thursday and still looked good.'],
      young: ['You learn fast. Keep your ears open and it\'ll keep coming.', 'Nice progress on your {skill}. You\'ve got years of this ahead of you, so don\'t rush.', 'You did that with your {skill} like it was easy. It isn\'t. Don\'t tell the others.', 'Good week, son. If your {skill} grows like this I\'ll have to learn some new words.', 'I showed you once and your {skill} had it by Thursday.'],
      old: ['Your {skill} has more in it than your knees let on.', 'You could coast at your age. You didn\'t. I saw.', 'I\'ve seen men half your age take a month over that. Good work on your {skill}.', 'Your {skill} is ageing better than either of us.'],
      quiet: ['Runs and wickets come back. Your {skill} never went anywhere.', 'A rough game and a very good week. Your {skill} will get its turn.', 'I don\'t care what the scorebook says. Your {skill} is on the up.'],
      hot: ['In form, and still working on your {skill}. That\'s how it stays.', 'You could have put your feet up after that. Your {skill} is glad you didn\'t.', 'Runs, wickets, whatever it was, you earned it here. Your {skill} is better again.'],
      test: ['Test players get better by inches. That was a good inch on your {skill}.', 'Half the country would swap for your {skill}. The other half haven\'t seen it lately.'],
      seconds: ['Work like that on your {skill} gets noticed upstairs. I\'ll make sure of it.', 'I\'ve told the Shield coach about your {skill}. He wrote it down.', 'Your {skill} is too good for this oval. Give it time.'],
      shield: ['Your {skill} is a Shield player\'s now, no question.', 'That\'s the sort of work on your {skill} that gets a man picked for higher things.'],
    },
    small: {
      any: ['Small gains on your {skill}. Keep at it.', 'Your {skill} moved a bit. A bit is how it goes.', 'Not a week you\'ll remember for your {skill}, but it all counts.', 'One brick on the wall. Your {skill} is that kind of wall.', 'A touch better. You\'d need my eyes to see it in your {skill}, but I\'ve got my eyes.', 'Slow going on your {skill}. Slow is still going.', 'I\'d call your {skill} tidier. Come back when it\'s tidy.', 'You got a little out of your {skill} and it made you work for it.', 'Your {skill} is a long game. Same time next week.', 'You wanted more from your {skill}. So did I. We got some.', 'Half a step on your {skill}. Take it.', 'Nothing flash. Your {skill} is a shade better than it was on Monday.', 'I moved the cones on you and your {skill} hardly noticed. That\'s progress.', 'Three good days and two ordinary ones on your {skill}. I\'ll take three.', 'Your {skill} is putting on weight. Slowly, like I did.', 'I had to check my notes, but yes, your {skill} is better than last week.', 'There was a good ten minutes on your {skill} on Wednesday. Let\'s have fifteen.', 'You\'re wearing a groove in your {skill}. Keep walking up and down it.', 'Your {skill} didn\'t go backwards, and it rained. Good week.', 'That\'s a coat of paint on your {skill}. It needs a few coats.'],
      young: ['Patience, son. Your {skill} is growing. So are your feet.', 'You want it all by Friday. Your {skill} will take a bit longer.', 'I was worse at your age, if that helps. Your {skill} is on its way.', 'Eat, sleep, turn up. Your {skill} is doing the rest.', 'You asked me when your {skill} will be ready. When you stop asking.'],
      old: ['At your stage you\'re polishing. Your {skill} came up nicely.', 'Your {skill} used to jump. Now it creeps. It\'s still forwards.', 'A bit more in your {skill}, after all these years. I love this job.', 'Little and often now. Your {skill} liked it.', 'The kids gained more, but they had further to go. Your {skill} is still moving.'],
      quiet: ['You had a flat game and you turned up anyway. Your {skill} noticed.', 'Not your match, but a decent week. Your {skill} is a touch better.', 'You trained like it mattered after a game like that. Your {skill} shows it.', 'Put the scorecard in the bin. Your {skill} is a bit better than it was.'],
      hot: ['You\'re flying out there. Your {skill} just needed keeping warm.', 'Big game, small week. Your {skill} went the right way, though.', 'I thought you\'d be unbearable after that match. You did the work, and your {skill} is up a notch.'],
      test: ['Everyone up here is a hair apart. Your {skill} just grew a hair.', 'There\'s not much room at the top, and your {skill} just found some.', 'Same nets, same cones, baggy green or not. A little more in your {skill}.'],
      seconds: ['Nobody writes about weeks like this. Your {skill} is better for it, though.', 'Shield players do this bit when nobody\'s looking. So did you. Your {skill} is up a shade.', 'The bus, the oval, the cones. It adds up, and your {skill} is adding.', 'Your {skill} is a bit closer to Shield standard. A bit.'],
      shield: ['Long season. Your {skill} is holding up, and a little over.', 'Your {skill} would pass at this level now. Let\'s get it past passing.', 'Between flights you got a bit more out of your {skill}. That\'s being a pro.'],
    },
    none: {
      any: ['Not much left to find in your {skill}.', 'Your {skill} is about as good as it gets. Work on something else.', 'I\'ve wrung your {skill} out. It\'s dry.', 'You\'re polishing a clean plate there. Leave your {skill} alone.', 'Your {skill} is what it is, and it\'s not bad.', 'I looked for an improvement in your {skill}. I looked twice.', 'That was more habit than work. Your {skill} has gone about as far as it\'ll go.', 'You could do your {skill} in your sleep. Some of that was in your sleep.', 'Good effort. Your {skill} hasn\'t budged. Try another door.', 'We\'ve found the ceiling on your {skill}. I\'ve got plaster in my hair.', 'Nothing doing with your {skill}. Spend it somewhere it\'ll show.', 'If your {skill} was a lemon, we\'d be on to the pips.', 'Your {skill} is finished, like a good table. Stop sanding it.', 'You worked hard on your {skill} and got a sweat out of it. That\'s about all.', 'We could do another week on your {skill}, or we could do something useful.'],
      old: ['You\'re holding your {skill} where it is. At your age that takes some doing.', 'The years are pulling at your {skill} and you\'re pulling back. Call it a draw.', 'Your {skill} isn\'t going up any more. It isn\'t coming down on my watch, either.', 'You got nothing new from your {skill}. You kept what you had, and plenty don\'t.', 'That\'s maintenance. Your {skill} is an old car, and it started.'],
      young: ['I don\'t say this to many your age, but your {skill} has got there. Look elsewhere.'],
    },
  };
  // one thing the coach only says about that skill, for weeks when something was gained
  const COACH_SKILL = {
    DEF: ['Nothing got past you in the end. I was throwing them from sixteen yards, too.', 'Front pad and bat finally on speaking terms. Good.'],
    ATT: ['The fence at midwicket needs mending. That\'s for you and me to keep quiet about.', 'You\'re picking the right ball to hit. It used to be the next one.'],
    PACE: ['You ducked, swayed and hooked, and never once shut your eyes. I was checking.', 'The machine\'s been turned up twice. I haven\'t told you until now.'],
    SPIN: ['You\'re reading it out of the hand. Last month you were reading it out of the stumps.', 'Your feet got to the pitch of it. Whole different game down there.'],
    CON: ['Two hours, and not one silly shot. I dropped a tray to test you.', 'You used to get out at drinks. This week you didn\'t notice drinks.'],
    RUN: ['You called early and loud. I heard one from the car park.', 'Turned three ones into twos. That\'s three runs nobody bowled to you.'],
    ACC: ['There\'s a worn patch the size of a saucer out there. All yours.', 'I put a coin on a length. I\'d like it back, if there\'s anything left of it.'],
    STK: { spin: ['It\'s turning more. The keeper\'s asked for a warning.', 'You\'re ripping it now. I can hear it from the roller.'], pace: ['The nets are humming. That\'s another click on the gun.', 'The young openers have started asking which net you\'re in.'] },
    CRA: { spin: ['It hung up there and then it wasn\'t there. Lovely. Again.', 'You had him down the pitch to nothing at all. That\'s the job.'], pace: ['It went late. Late is worth twice as much as big.', 'The seam was bolt upright all week. I could have posted a letter off it.'] },
    STA: ['Your last over was as good as your first. I\'ve never been able to say that.', 'You didn\'t bend over to breathe once. Not where I could see.'],
    FLD: ['You caught everything I hit, and one I threw at a pigeon.', 'You\'re walking in like you want it. You used to walk in like you\'d been sent.'],
    KEEP: ['Quiet gloves this week. I could hardly hear them.', 'You took it by your hip, down leg, without a fuss. Do that on Saturday.'],
    FIT: ['You talked all the way round the last lap. That\'s new.', 'The strength coach smiled. He\'ll need a lie-down.'],
    MEN: ['I set you twelve to win with everyone yelling. You looked bored. Perfect.', 'You shrugged off a bad one this week. That\'s worth more than a good one.'],
  };
  const SKILL = { PACE: 'game against pace', SPIN: 'game against spin', RUN: 'running between wickets', ATT: 'attacking game', DEF: 'defence', ACC: 'line and length', MEN: 'head for a big moment', STA: 'bowling stamina' };

  // ------------------------------------------------------------------ injuries: only the name changes
  // short: one or two games. long: three or more. Added to the original lists, which stay in CB.INJURIES.
  const INJ = {
    pace: {
      short: ['side strain', 'hamstring tightness', 'calf strain', 'tight groin', 'bruised heel', 'jarred ankle', 'sore shin', 'back spasm', 'blackened big toenail', 'stiff shoulder', 'tender ribs', 'sore front knee', 'cramped calf that never let go', 'corked thigh', 'split heel', 'turned ankle in the footholes'],
      long: ['side strain', 'stress reaction in the back', 'ankle impingement', 'calf strain', 'hamstring tear', 'stress fracture in the foot', 'torn intercostal muscle', 'shoulder impingement', 'inflamed patella tendon', 'shin splints', 'groin tear', 'bulging disc', 'bone bruise in the front heel', 'plantar fascia strain', 'hip flexor tear', 'cracked rib'],
    },
    bat: {
      short: ['hamstring strain', 'concussion (struck on the helmet)', 'sore back', 'quad strain', 'bruised hand', 'jammed thumb', 'stiff neck', 'corked thigh', 'rolled ankle', 'bruised ribs', 'sore elbow', 'tight calf', 'split webbing', 'bruised instep from a yorker', 'jarred wrist', 'sore knee from a dive'],
      long: ['broken finger', 'hamstring strain', 'sore back', 'quad strain', 'cracked thumb', 'fractured forearm', 'cracked rib', 'dislocated shoulder', 'ankle ligament sprain', 'tennis elbow', 'torn calf', 'broken toe', 'wrist ligament strain', 'broken bone in the hand', 'knee cartilage tear', 'hip strain'],
    },
    keep: { short: ['bruised palms', 'jarred ring finger', 'sore knees', 'stiff lower back'], long: ['broken little finger', 'dislocated finger', 'torn thumb ligament', 'worn knee cartilage'] },
    spin: { short: ['split spinning finger', 'blistered callus', 'sore bowling shoulder', 'stiff bowling elbow'], long: ['torn finger tendon', 'rotator cuff strain', 'stress in the bowling elbow', 'pinched nerve in the shoulder'] },
  };

  // ------------------------------------------------------------------ how selection stands ({side}: Shield or Test)
  const SEL = {
    talk: {
      any: ['Selectors are talking about you for the {side} side.', 'Your name is on the whiteboard for the {side} side. In pen.', 'You\'d walk into most {side} sides on this. The selectors know it.', 'The {side} selectors have stopped asking if. They\'re asking who makes way.', 'A selector asked for your boot size. Read into that what you like about the {side} side.', 'You\'re ahead of at least one man in the {side} side. It\'s a matter of time.', 'There\'s a {side} shirt with room in it. You\'re the right size.', 'The papers have you in their {side} side. So has one of the selectors.', 'Keep your phone charged. The {side} selectors have your number.', 'The case for you in the {side} side makes itself now. Don\'t get in its way.', 'It would be harder to leave you out of the {side} side than put you in.', 'You\'ve done your bit for {side} selection. Now somebody has to blink.', 'The {side} side is picked in a room, and you\'re the loudest thing in it.', 'When the {side} side has a gap, it\'ll be your shape.'],
      young: ['The selectors like you for the {side} side, and they like your age even more.', 'They\'re saying you\'re too good to leave out of the {side} side, whatever your birth certificate says.', 'The {side} selectors have stopped saying "in time" about you.'],
      old: ['They thought they\'d moved on. Now the {side} selectors are talking about you again.', 'Age isn\'t stopping the {side} selectors. They\'re just waiting for a place.', 'You\'re not a sentimental pick for the {side} side. You\'re the best one.'],
      quiet: ['One quiet game changes nothing. The {side} selectors still have you near the top.', 'The {side} selectors shrugged that one off. You should as well.', 'You\'ve got enough in the bank with the {side} selectors for a day like that.'],
      hot: ['After that game, the {side} selectors are having a longer meeting.', 'If the {side} selectors needed a last push, that was it.', 'They\'ll be spelling your name out at the {side} selection table after that.'],
    },
    fringe: {
      any: ['On the fringe. One big game could get you a {side} call-up.', 'It\'s you or him for the {side} spot, and it changes by the week.', 'You\'re the next name down for the {side} side. Next names get rung.', 'One selector wants you in the {side} side. One doesn\'t. The third hasn\'t said.', 'You could throw a blanket over you and the last man in the {side} side.', 'A hundred or a bag of wickets would settle the {side} argument.', 'You\'re so close to the {side} side you could borrow their sunscreen.', 'Half a step off the {side} side. It\'s a good half step to have left.', 'If somebody pulls a hamstring, you\'re in the {side} side.', 'The {side} selectors are at your games now. They bring sandwiches.', 'The door to the {side} side is open. It\'s a narrow door.', 'Nothing between you and a {side} cap but one good match.', 'The last {side} spot went to a vote, and you nearly got it.', 'You\'re first reserve for the {side} side. Keep your boots by the door.', 'A {side} selector shook your hand today and held on to it a bit.'],
      young: ['You\'re knocking on the {side} door, and you\'re younger than everyone behind it.', 'The {side} selectors are asking if you\'re ready. Being young is the only reason they\'re asking.', 'You\'re one game off the {side} side, and most of your school year are still looking for work.'],
      old: ['The {side} spot could go to a younger man. Give them a reason not to.', 'You\'re right there for the {side} side. Age is a number, and so is your average.', 'The {side} selectors would like someone who\'s seen it all. You\'re one big game from being him.'],
      quiet: ['That one won\'t have helped, but you\'re still on the edge of the {side} side.', 'You left the {side} door open and didn\'t walk through it. It\'s still open.', 'The {side} selectors wanted a reason. That wasn\'t one. There\'s next week.'],
      hot: ['That\'s the game you needed. Another like it and the {side} spot is yours.', 'The {side} selectors will have had to put down their sandwiches for that.', 'That could be the one that does it. The {side} side gets named soon enough.'],
    },
    frame: {
      any: ['In the frame, but there are players ahead of you for a {side} spot.', 'You\'re in the {side} conversation, near the end of it.', 'The {side} selectors know who you are. That\'s a start.', 'Three or four good games off a {side} spot. Make them the next three or four.', 'You\'re on the {side} list. It\'s a list with a few names above yours.', 'Not yet for the {side} side. Not "no", either.', 'They like you for the {side} side in time. They\'ve got others for now.', 'The men ahead of you for {side} selection are playing well. Play better.', 'You\'d be a surprise pick in the {side} side. Surprises happen to people in form.', 'You need a run of scores or wickets before the {side} talk gets serious.', 'Somebody at the {side} table brought you up. They moved on. They\'ll come back.', 'There\'s a queue for the {side} side. You\'re in it, and it\'s moving.', 'The {side} selectors have a folder on you. It\'s thin, and it\'s getting thicker.', 'You\'re two good men away from the {side} side. Good men get hurt, and rested, and dropped.', 'The talk about you and the {side} side is friendly, and short.', 'A selector said "one to watch" about you and the {side} side. Give him something to watch.'],
      young: ['The {side} selectors have you down as one for later. Later can be sooner.', 'They\'ve pencilled you in for a {side} spot in a year or two. Pencils rub out, both ways.', 'You\'re in a queue of men for the {side} side. You\'re the only one who still grows out of his boots.'],
      old: ['Experience keeps you in the {side} picture. Runs or wickets would bring you to the front.', 'The {side} selectors know what they\'d get from you. Remind them it\'s still there.', 'You\'re behind a few younger men for the {side} side. Not by much, and not for good.'],
      quiet: ['A quiet one, with others ahead of you for the {side} side. You need a loud one.', 'You slipped a little in the {side} queue. A little.', 'The {side} selectors will let that one go. They won\'t let three go.'],
      hot: ['That was a big step. There are still a few ahead of you for the {side} side, and they\'ll have seen it.', 'You jumped a man or two in the {side} queue with that.'],
    },
    far: {
      any: ['A long way from {side} selection. Keep piling up the numbers.', 'The {side} side is a fair walk from here. Start with the next game.', 'Nobody\'s mentioned you for the {side} side. Give them something to mention.', 'You need a mountain of runs or wickets for {side} selection. Mountains get climbed.', 'The {side} selectors aren\'t looking your way yet. Make some noise.', 'Forget the {side} side this month. Fix your game and it\'ll come round.', 'It\'ll take a season\'s work to get near the {side} side. You\'ve got a season.', 'There\'s a lot of cricket between you and the {side} side. Some of it\'s on Thursday.', 'You\'re off the pace for {side} selection. That\'s not the same as out of it.', 'The {side} side feels a long way up. Everyone in it once stood here.', 'No shortcuts to the {side} side from where you are. Bat, bowl, catch, repeat.', 'Right now the {side} side is a thing you watch. Change that.', 'The {side} team was named this week. You read it twice, in case.', 'You\'d need a very good month before the {side} selectors learned your name.', 'Somewhere there\'s a {side} list, and you\'re not on the back of it. Yet.', 'To get near the {side} side you\'ll have to be too good to ignore. Right now it\'s easy.', 'The {side} side can wait. Your next innings or next spell can\'t.', 'You\'ve got the time and the overs. What you need for the {side} side is the numbers.', 'Every {side} side has somebody in it that nobody rated. Be him.', 'The {side} selectors go past your scores on the way to somebody else\'s. Trip them up.'],
      young: ['The {side} side is a long way off, and you\'ve got a long time to get there.', 'At your age most of them were nowhere near the {side} side. Then they were in it.', 'Nobody expects you in the {side} side yet. It\'s a lovely time to surprise people.', 'You\'re learning. The {side} side comes after the learning.', 'The {side} side is years off for most kids your age. It doesn\'t have to be.'],
      old: ['The {side} selectors are looking at younger men. Numbers don\'t have an age on them.', 'It\'d be a good story, you in the {side} side at your age. Stories need big scores or a lot of wickets.', 'The road to the {side} side is long, and you\'ve got older knees than most. Start walking.', 'You\'ve seen {side} sides come and go. It would take something special to be in this one.'],
      quiet: ['Games like that won\'t bring the {side} side any closer. There\'s another one coming.', 'Not one for the {side} selectors, that. They weren\'t there, at least.', 'The {side} side got no closer this week. It didn\'t move away, either.', 'You need the opposite of that to get near the {side} side.'],
      hot: ['A big game. You\'re still a long way from the {side} side, but that\'s how you walk it.', 'That one will have made the {side} selectors look you up. Now give them a second page.', 'One big one doesn\'t make a {side} player. Four might.'],
    },
    test: {
      any: ['Test cricketer. Keep the runs or wickets coming to hold your spot.', 'You\'re in the Test side. The hard part is still being in it next month.', 'Your spot in the Test side is yours to lose. Don\'t.', 'There are fifty good cricketers who want your Test place. Give them a long wait.', 'The baggy green\'s on your hook. Keep earning the hook.', 'You\'ve got the Test spot. Somebody in the Shield is having a good year, too.', 'You\'re an Australian Test cricketer. Numbers got you here and numbers keep you here.', 'The selectors have you in ink for the Test side. Ink runs if it rains long enough.', 'In the Test side, and nobody\'s asking why. Keep it that way.', 'Every Test is a trial for the next one. Same as it ever was.', 'You\'re where every kid with a bat wants to be. Make a few more to stay there.', 'Holding your place in the Test side takes the same thing that won it.', 'You\'ve got your own peg in the Test rooms. Pegs get moved.', 'The Test side was read out, and you were in it, and you still listened for your name.', 'Nobody owns a Test spot. You\'re renting a good one.'],
      young: ['In the Test side at your age. Keep scoring or taking them and it could be yours for ten years.', 'You\'re the baby of the Test side. Nobody drops a baby who\'s making runs or taking wickets.', 'The Test side has you at the start of something. Don\'t let a bad month be the end of it.'],
      old: ['They\'ve started counting your birthdays. Give them something else to count and your Test spot\'s safe.', 'Nobody at your age holds a Test place on reputation. Keep the numbers coming.', 'You\'re the oldest hand in the Test room, or near it. Keep the runs or wickets coming and nobody will mention it.', 'Every summer they ask if you\'ve one more in you. Your Test spot depends on the answer.'],
      quiet: ['A quiet Test. You\'re allowed one or two. Get some runs or wickets next time out.', 'You held your Test spot on what you did before this one. Top it up.', 'Your Test place will stand one of those. Try not to find out if it\'ll stand three.'],
      hot: ['Nobody\'s touching your Test spot after that.', 'That\'s how you keep a Test place. Do it again so they don\'t forget.', 'The Test team sheet will have you on it first after that one.'],
      keep: ['The gloves are yours in the Test side. Runs would nail them to your hands.', 'Quiet gloves and a few runs. That\'s how you stay in the Test side.'],
      ar: ['You hold up two ends of the Test side. If one drops, make sure that the other doesn\'t.', 'Two chances to do well in every Test. It\'s how all-rounders keep their spot.'],
    },
  };

  // ------------------------------------------------------------------ player of the match, debuts
  const POTM = {
    any: ['Player of the match.', 'Player of the match. They\'ve given you a small glass thing.', 'Player of the match, and there wasn\'t much of a debate.', 'Player of the match. Your mum has already rung.', 'Player of the match. The medal\'s in the bag with the wet socks.', 'Player of the match. The other mob clapped, too.', 'Player of the match. You said "credit to the boys" four times.', 'Player of the match. You\'ll shout tonight.', 'Player of the match. The whole room banged on the lockers.', 'Player of the match. You got the big cheque and nowhere to put it.', 'Player of the match. Nobody else was in the photo.'],
    bat: ['Player of the match. The bat\'s going on the good shelf.', 'Player of the match. Their bowlers voted for you, too, by the look of them.', 'Player of the match. You batted like you had the pitch to yourself.'],
    bowl: ['Player of the match. The ball\'s in your bag and it\'s not coming out.', 'Player of the match. Their batters won\'t want to see the replay.', 'Player of the match. Four of them asked what that ball did.'],
    loss: ['Player of the match in a losing side. You\'d swap it.', 'Player of the match, and you lost. It\'s a quiet sort of medal.'],
  };
  const DEBUT = {
    test: ['', 'Your whole family is wearing the wrong colours, and crying.', 'Nobody can ever take that number off you.', 'You touched the cap about four hundred times.', 'There are people who\'d give a leg for that number.', 'You\'ll be a Test cricketer when you\'re ninety.', 'Somewhere a school is putting your name on a board.', 'You didn\'t sleep. You won\'t tonight, either.', 'The old players came down to shake your hand.', 'You rang home and nobody could talk.', 'You\'d have done it for nothing. Don\'t tell them.'],
    county: ['An overseas pro in England.', 'You\'ve been introduced to everyone, twice, and to a dog.', 'The members have given you a polite clap and a long look.', 'It rained for some of it. They said that was summer.', 'Your name was spelled right on the scorecard, nearly.', 'You had three jumpers on. It was June.', 'They call you "the pro". You keep looking round for him.', 'Somebody\'s nan has already offered to do your washing.', 'You\'ve had more tea today than in the rest of your life.', 'There was a church, a river and a man asleep. It\'s just like the pictures.', 'The tea lady wants to know if you\'ve met her cousin in Perth.'],
    shield: ['', 'You\'ve got a locker with your name on it, in tape.', 'The kid from the Seconds is in the scorebook now.', 'Your dad kept the ticket. All four of them.', 'You\'re a first-class cricketer. It says so on the internet.', 'You sat next to a man whose poster you had.', 'It was quicker, louder and longer than you\'d been told.', 'Nobody asked you to carry the drinks.', 'You wore the cap to bed. Nobody needs to know.', 'You looked at the team sheet eleven times to be sure.', 'Your old coach drove four hours and stood at the back.'],
  };

  // ------------------------------------------------------------------ picking
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ (h >>> 15)) >>> 0; };
  const key = p => p.first + p.last + p.team + (p.joined || '');
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
  const lane = p => (p.role === 'wk' ? 'keep' : p.role === 'ar' || p.role === 'pace' || p.role === 'spin' ? p.role : 'bat');
  // what is true of him now: his age, his last match, his level
  const traits = (p, lvl) => {
    const L = p.lastMatch, t = [];
    if (p.age <= 20) t.push('young');
    if (p.age >= 33) t.push('old');
    if (L && (L.ton || L.five)) t.push('hot'); else if (L && L.quiet && (p.history || []).length) t.push('quiet');
    if (lvl) t.push(lvl);
    t.push(lane(p));
    return t;
  };
  // n goes up by one each time a line of this sort is needed, and lines are dealt like cards, so none comes back early.
  // About one pick in four goes to a line about him in particular, when there is one.
  const deal = (list, seed, n) => {
    const len = list.length, round = Math.floor(n / len), at = n % len;
    const ord = r => list.map((_, i) => i).sort((a, b) => hash(seed + r + '/' + a) - hash(seed + r + '/' + b));
    const o = ord(round);
    if (round && len > 2 && ord(round - 1)[len - 1] === o[0]) o.push(o.shift());
    return list[o[at]];
  };
  const pick = (band, p, what, tr) => {
    const n = (p.history || []).length, seed = key(p) + what;
    const own = [].concat(...tr.map(t => band[t] || []));
    const special = i => hash(seed + i + 'own') % 5 < 2;
    if (own.length && special(n) && !special(n - 1)) { let k = 0; for (let i = 1; i < n; i++) if (special(i) && !special(i - 1)) k++; return deal(own, seed + tr.join(''), k); }
    return deal(band.any, seed, n);
  };

  CB.scoutLine = p => { const b = SCOUT[p.tier] || SCOUT.club, l = b.any.concat(b[lane(p)] || []); return l[hash(key(p) + 'scout') % l.length]; };
  CB.coachLine = (p, id, g, lvl) => {
    const band = g > 1.6 ? 'big' : g > 0.8 ? 'good' : g > 0.3 ? 'small' : 'none', n = (p.history || []).length;
    const f = CB.FOCUS.find(x => x.id === id), sk = SKILL[id] || (f ? CB.focusLabel(f, p).name.toLowerCase().replace(' & ', ' and ') : id);
    let s = COACH_SKILL[id]; if (s && !Array.isArray(s)) s = s[CB.isSpinner(p) ? 'spin' : 'pace'];
    const h = hash(key(p) + 'skill' + n);
    if (s && (band === 'big' || band === 'good') && h % 4 === 0) return s[(h >>> 4) % s.length];
    return fill(pick(COACH[band], p, 'coach' + band, traits(p, lvl)), { skill: sk });
  };
  CB.injuryNames = (p, pace, len) => { const w = len >= 3 ? 'long' : 'short', x = pace ? null : INJ[lane(p)]; return INJ[pace ? 'pace' : 'bat'][w].concat(x && x[w] ? x[w] : []); };
  CB.selectionLine = (p, band, side) => fill(pick(SEL[band], p, 'sel' + band + side, traits(p)), { side });
  CB.potmLine = p => {
    const L = p.lastMatch || {}, h = (p.history || [])[(p.history || []).length - 1] || {};
    const b = { any: POTM.any, own: h.res === 'L' ? POTM.loss : L.ton ? POTM.bat : L.five ? POTM.bowl : [] };
    if (b.own.length && hash(key(p) + 'potm' + (p.potm || 0)) % 2 === 0) return b.own[(p.potm || 0) % b.own.length];
    return deal(POTM.any, key(p) + 'potm', p.potm || 0);
  };
  CB.debutLine = (p, lvl) => { const l = DEBUT[lvl] || DEBUT.shield; return l[hash(key(p) + 'debut' + lvl) % l.length]; };

  // every line in this file, by kind, for the checking tools
  CB.SMALL_LINES = () => {
    const out = {}, walk = (o, k) => { if (Array.isArray(o)) out[k] = o; else for (const x in o) walk(o[x], k + '.' + x); };
    walk(SCOUT, 'scout'); walk(COACH, 'coach'); walk(COACH_SKILL, 'coachskill'); walk(INJ, 'injury'); walk(SEL, 'select'); walk(POTM, 'potm'); walk(DEBUT, 'debut');
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
