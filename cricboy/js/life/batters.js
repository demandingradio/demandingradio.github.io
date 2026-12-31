/* Cricboy life events: batters */
CB.addLife([
  { id: 'bb-tailor', icon: '📏', title: 'A bat made to measure', who: 'bat',
    text: 'Two men with a tape and a protractor want to know the angle of your wrists. One writes, one hums. After an hour they show you a drawing of a bat, and it has a slight lean.',
    options: [
      { t: 'Order the leaning one', roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 1 }, attr: { MEN: 0.3 } }, out: 'It looks broken. It sounds like a church bell.' },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: 'It leans to the left. So, by Friday, does your average.' } ] },
      { t: 'Stay with the upright kind', fx: { attr: { DEF: 0.5 } }, out: 'They look at you with pity, and roll up the drawing.' },
    ] },
  { id: 'bb-whistle', icon: '🎶', title: 'Humming at the crease', who: 'bat',
    text: "The stump microphone has picked up your tune. You hum when you're going well. Now the bowlers listen for it, and one of them has asked for requests.",
    options: [
      { t: "Hum when you're not going well, too", roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: "Nobody can tell any more. That includes you, for about an hour, and it's a very good hour." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "You hum. The umpire hums. The bowler's got the tune now, and he bowls you on the last note." } ] },
      { t: 'Stop humming', fx: { attr: { DEF: 0.4 }, form: { bat: 0.06, n: 1 } }, out: "It's awfully quiet out there." },
    ] },
  { id: 'bb-bigpartner', icon: '🚂', title: 'Batting with a very large man', who: 'bat', lv: ['shield', 'seconds', 'county'],
    text: 'Your partner weighs a hundred and thirty kilos and runs like a wardrobe going downstairs. He has just called you for three.',
    options: [
      { t: 'Trust him', roll: [
        { p: 0.5, fx: { attr: { BAT: 0.3, MEN: 0.5 } }, out: "He makes it. The non-striker's end will need re-turfing." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 }, attr: { MEN: 0.3 } }, out: "You both end up at the same end, and there's only room for one." } ] },
      { t: 'Deal only in boundaries', fx: { attr: { ATT: 0.6 } }, out: "Neither of you moves for an hour and ten minutes. It's worth 94." },
    ] },
  { id: 'bb-leftright', icon: '🔀', title: 'Try it left-handed', who: 'bat', age: [17, 30],
    text: "Batting coach's homework: one net a week the wrong way round. You feel like a man trying to post a letter in a dream.",
    options: [
      { t: 'Do it for the whole winter', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.7 }, energy: -1 }, out: "Your top hand wakes up after years of doing nothing. Oh, so that's what it's for." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 }, energy: -1 }, out: "By June your hands have forgotten which of them's in charge." } ] },
      { t: 'Once, for the laugh', fx: { attr: { MEN: 0.3 }, energy: 1, bias: -0.2 }, out: "{mate} films it. Forty thousand people agree that it's an improvement." },
    ] },
  { id: 'bb-deadbat', icon: '⚰️', title: "The bat's gone dead", who: 'bat',
    text: "No crack, no split, nothing you could show anybody. It simply doesn't ring any more. Four thousand runs, and this morning it went thud.",
    options: [
      { t: 'Retire it, with honours', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "It goes over the back door. Visitors ask. You were hoping they'd ask." },
      { t: 'One more innings together', roll: [
        { p: 0.4, fx: { form: { bat: -0.05, n: 2 }, attr: { MEN: 0.3 } }, out: 'It rang once, off the middle, for the hundred. Then never again.' },
        { p: 0.6, fx: { form: { bat: 0.06, n: 1 } }, out: 'Thud. Caught, mid-off, thud.' } ] },
    ] },
  { id: 'bb-singles', icon: '🐜', title: 'Sixty-one singles', who: 'bat', lv: ['shield', 'county', 'test'],
    text: "No fours. Sixty-one ones, some twos, and a leg bye that was argued over. A man in the crowd has asked for his money back. You're the only batter still in.",
    options: [
      { t: 'Make it a hundred of them', fx: { attr: { DEF: 0.6, CON: 0.3 }, energy: -1 }, out: "He's on his feet for the last one, that man. He was counting." },
      { t: 'Treat him to a six', roll: [
        { p: 0.5, fx: { attr: { ATT: 0.4 }, form: { bat: -0.05, n: 1 } }, out: 'It lands two seats from him. He drops his sandwich, delighted.' },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: "He gets his wish. You're walking past him now, and he's very sorry about it." } ] },
    ] },
  { id: 'bb-shadow', icon: '🌘', title: 'Your own shadow', who: 'bat', lv: ['shield', 'county', 'test'],
    text: "Twenty past five, sun behind you, and there's a forty-foot batter lying on the pitch in front of you with a terrible backlift. You can't stop looking at him.",
    options: [
      { t: 'Learn from him', fx: { attr: { BAT: 0.6 } }, out: "He's coming down from third man. By stumps he's straight, and so are you." },
      { t: 'Ask to have the sightscreen moved', fx: { bias: 0.1, energy: 1, attr: { BAT: -0.2 } }, out: "It doesn't help. He's still there. He just looks more annoyed." },
    ] },
  { id: 'bb-soundonly', icon: '👂', title: 'Bat with your eyes shut', who: 'bat',
    text: 'An odd little man from the institute puts a blindfold on you and drops balls on the bat. "Where did that hit?" he says. "Toe," you say. "And that?"',
    options: [
      { t: 'Give him the full fortnight', roll: [
        { p: 0.65, fx: { attr: { BAT: 0.7 } }, out: "Your hands know. They've always known. They'd been waiting for the eyes to shut up." },
        { p: 0.35, fx: { inj: 1 }, out: '"And that?" he says. "Thumb," you tell him.' } ] },
      { t: 'One session is plenty', fx: { attr: { MEN: 0.4 }, energy: -1 }, out: 'You bump into a door on the way out. He makes a note.' },
    ] },
  { id: 'bb-slowmover', icon: '🐌', title: 'The slowest fifty of the season', who: 'bat', lv: ['shield', 'seconds', 'county'],
    text: "The bronze snail's yours. You batted most of a day for it. The room votes on whether you ought to have to carry it round.",
    options: [
      { t: 'Carry it with pride', fx: { attr: { DEF: 0.5, MEN: 0.3 } }, out: 'It goes on the balcony when you bat. The bowlers can see it. They hate the snail.' },
      { t: 'Win the other one next year', roll: [
        { p: 0.6, fx: { attr: { ATT: 0.6 } }, out: "It's a hare. It's got a chipped ear. They look well together." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "You go after the hare. You're out four times in a week, and you've only got the snail for company." } ] },
    ] },
  { id: 'bb-inswinger', icon: '🎣', title: 'The same ball, every time', who: 'bat', lv: ['shield', 'test'],
    text: 'In from outside off, full, at the pad. Nine bowlers this season, and the same ball. They must have a newsletter.',
    options: [
      { t: 'Hit that ball a thousand times', roll: [
        { p: 0.65, fx: { attr: { BAT: 0.7 }, form: { bat: -0.05, n: 1 } }, out: 'It goes through mid-on now with a noise like a slammed gate. The next newsletter will be different.' },
        { p: 0.35, fx: { energy: -2 }, out: 'A thousand of them. On Saturday they bowl you an outswinger.' } ] },
      { t: 'Stand a foot further across', roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 1 } }, out: "They've had to find a new ball, and they haven't got one." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: 'They do have one, it turns out. It goes behind your legs.' } ] },
    ] },
  { id: 'bb-hundreddrop', icon: '🧮', title: 'Out for 99 runs in the partnership', who: 'bat', lv: ['shield', 'county', 'test'],
    text: 'The stand was worth 99. The two of you had agreed not to look at the board. He looked at the board, and called you through for one that had never been there.',
    options: [
      { t: 'Buy him dinner', fx: { attr: { MEN: 0.3, BAT: 0.2 } }, out: 'He cries at the bread. You put on 180 the next time, and he has a hand over his eyes.' },
      { t: 'Tell him what you think', fx: { form: { bat: -0.05, n: 1 }, bias: -0.1 }, out: "It's all perfectly true, and it's heard three suburbs away." },
    ] },
  { id: 'bb-chair', icon: '🪑', title: 'The chair by the door', who: 'bat',
    text: "Before you go in, you sit in the one chair by the door. It has one arm. Others don't like to sit there in case it matters. This week there's a new chair.",
    options: [
      { t: 'Get the old one out of the skip', fx: { attr: { MEN: 0.4 }, form: { bat: -0.05, n: 1 }, energy: -1 }, out: "It has a banana skin on it. You make 88. The banana skin's under review." },
      { t: "Sit in the new one. It's a chair", roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, BAT: 0.2 } }, out: 'It has two arms. You had no idea.' },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "It has two arms. You're out in the first over. The old one's gone to the tip." } ] },
    ] },
  { id: 'bb-bounceroutof', icon: '🏹', title: 'Six men back for the hook', who: 'bat', lv: ['shield', 'test'],
    text: "Fine leg, square leg, deep square, cow corner, and two more they've borrowed from somewhere. Everybody at the ground knows what's coming, including the birds.",
    options: [
      { t: 'Duck. All afternoon', roll: [
        { p: 0.6, fx: { attr: { DEF: 0.6, MEN: 0.4 } }, out: 'Eleven men, three hours, sore necks. Off side as empty as a church on a Tuesday. You go for a walk in it.' },
        { p: 0.4, fx: { energy: -2 }, out: 'You duck all afternoon. One of them ducks as well.' } ] },
      { t: 'Take on all six', roll: [
        { p: 0.4, fx: { attr: { ATT: 0.4 }, form: { bat: -0.05, n: 2 }, fame: 1 }, out: 'It clears the lot of them, and a tree.' },
        { p: 0.6, fx: { form: { bat: 0.06, n: 1 } }, out: 'Four of them could have caught it. They had a little discussion.' } ] },
    ] },
  { id: 'bb-partnersdream', icon: '💤', title: '"I dreamt you got a double"', who: 'bat',
    text: "{mate} has had a dream. In it you made 212, and rode home on a horse. He tells you this at breakfast on the first morning, and so of course now he's told everybody.",
    options: [
      { t: 'Bat like a man with a horse waiting', roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 2 } }, out: 'Not 212. But at a hundred, somebody on the balcony whinnies.' },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: 'Twenty. You walk home.' } ] },
      { t: 'Ask him to dream about his own batting', fx: { attr: { MEN: 0.4, BAT: -0.2 }, energy: 1 }, out: "He dreams he's lost his trousers. It's quite accurate." },
    ] },
  { id: 'bb-latecut', icon: '🔪', title: 'The shot nobody plays any more', who: 'bat',
    text: 'An old book from a jumble sale has a chapter on the late cut. There are drawings. The man in the drawings has a moustache and all the time in the world.',
    options: [
      { t: 'Learn it', roll: [
        { p: 0.55, fx: { attr: { ATT: 0.6 } }, out: 'First time you play it in a match, gully applauds before he goes to fetch it.' },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 } }, out: 'You play it beautifully. It was there, too, a moment before.' } ] },
      { t: 'Learn the bit about time', fx: { attr: { BAT: 0.6 }, energy: -1 }, out: '"Do not hurry to meet the ball," it says. "It is coming to you."' },
    ] },
  { id: 'bb-runningmate', icon: '🏃', title: 'Two hours of running between', who: 'bat',
    text: 'No bats today, says {coach}, just running. Calling and running. There are ten traffic cones and {mate}, who has never once in his life said "no" in time.',
    options: [
      { t: 'Do every cone', roll: [
        { p: 0.7, fx: { attr: { FIT: 0.4, BAT: 0.4 }, energy: -1 }, out: 'He says it on the last one. "NO!" The birds go up. You hug him.' },
        { p: 0.3, fx: { energy: -2 }, out: "He says it at every cone. You've run eleven kilometres, and you've not once got to the other end." } ] },
      { t: 'Work out a code instead', fx: { attr: { BAT: 0.4, MEN: 0.2 } }, out: 'One word: "Sausages." It means yes. The slips can\'t stand it.' },
    ] },
  { id: 'bb-openerjob', icon: '🌅', title: 'They want you to open', who: 'bat', lv: ['seconds', 'shield'],
    text: 'Both of the openers are out, one with a toe and one with nerves. Everyone in the room has found something to look at on the floor. "You\'ve got pads," {coach} points out.',
    options: [
      { t: 'Open', roll: [
        { p: 0.5, fx: { attr: { DEF: 0.4 }, form: { bat: -0.05, n: 1 }, bias: 0.3 }, out: "You're still there at lunch. It's a whole new part of the day." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 }, attr: { MEN: 0.2, BAT: 0.2 }, bias: 0.1 }, out: "Third ball. You've now got five and a half hours, and your lunch, to think about it." } ] },
      { t: '"I\'d be more use at four"', fx: { bias: -0.1, energy: 1 }, out: "You're in by 11.12. So there was nothing in it, really." },
    ] },
  { id: 'bb-lowscore', icon: '🏚️', title: 'All out 71, and you got 40 of them', who: 'bat', need: 'quiet', lv: ['shield', 'seconds', 'county'],
    text: "Nobody else reached nine. You're not sure how to come into the room. A bat goes past, about head height, belonging to somebody else.",
    options: [
      { t: 'Sit down and say nothing', fx: { attr: { MEN: 0.6 } }, out: '"What did you do differently?" someone asks, after about half an hour. You go through it, quietly. They\'ve all moved nearer.' },
      { t: "Straight to the nets, while you've got it", roll: [
        { p: 0.6, fx: { attr: { BAT: 0.5 }, energy: -1 }, out: 'You hit it so well. Between balls you can hear the rest of them being shouted at.' },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: 'You had it. You leave it there, in the net, about the ninetieth ball.' } ] },
    ] },
  { id: 'bb-coldhands', icon: '🧊', title: 'Stingers', who: 'bat', lv: ['county', 'seconds'],
    text: "Four degrees, and one from the toe of the bat. The feeling starts in your fingers and goes all round your teeth. You'd like to put down the bat and leave the country.",
    options: [
      { t: 'Hold on, and hit the next one in the middle', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.4, MEN: 0.5 } }, out: "It's the only way to get warm. There's four of them, all in the middle, all out of fear." },
        { p: 0.4, fx: { energy: -1 }, out: "The next one's off the toe as well. So's the next." } ] },
      { t: 'Two pairs of inners', fx: { attr: { DEF: 0.3 }, energy: 1, bias: -0.2 }, out: "It's like batting in oven gloves. No pain at all! No idea where the bat is, either." },
    ] },
  { id: 'bb-angryleave', icon: '😤', title: 'The aggressive leave', who: 'bat', lv: ['shield', 'test'],
    text: "You left one so hard this morning that it made a noise. There's a twirl in it. The bowler was furious. You've now had two letters about it, one of them with a diagram.",
    options: [
      { t: 'Work on it', roll: [
        { p: 0.6, fx: { attr: { DEF: 0.6 }, fame: 1 }, out: "There's a slow-motion film of you not hitting a ball, and people watch it with music on." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "You leave it, with the twirl. It takes the top of off while you're still turning." } ] },
      { t: 'Just leave it, like a normal person', fx: { attr: { MEN: 0.2, BAT: 0.2, DEF: 0.4 } }, out: '"He\'s lost something," says the one who did the diagram.' },
    ] },
  { id: 'bb-longtail', icon: '🐍', title: 'Number eleven wants advice', who: 'bat', lv: ['shield', 'county', 'test'],
    text: '"Which end do I hold?" he says. He\'s joking. You have a look at how he\'s holding it, and he isn\'t.',
    options: [
      { t: 'Teach him one shot', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: "It's a push to mid-on. He plays it to everything for forty minutes while you get sixty at the other end." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: 'He plays it to the first ball. You were running, and he was watching it go.' } ] },
      { t: 'Get as many as you can in four balls', roll: [
        { p: 0.5, fx: { attr: { ATT: 0.5 }, form: { bat: -0.05, n: 1 } }, out: "Six, four, four, six. He's never been so relieved to be not wanted." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: 'Caught on the rope, first ball. He takes off a glove to shake your hand.' } ] },
    ] },
  { id: 'bb-firstshot', icon: '🥇', title: 'Four, first ball', who: 'bat', lv: ['shield', 'test', 'county'],
    text: "A half-volley, first up. It was four before you had thought about it. You've now got four to your name, and nothing's happened, and there's a whole day of this to get through.",
    options: [
      { t: "Forget it. You're nought not out", roll: [
        { p: 0.6, fx: { attr: { DEF: 0.5, MEN: 0.3 } }, out: "You're on nought not out for ages. By tea the board says you're wrong by 81." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: 'You put it right out of your mind. You put the second one out of your mind too, and that was the straight one.' } ] },
      { t: 'Go again', roll: [
        { p: 0.45, fx: { attr: { ATT: 0.4 }, form: { bat: -0.05, n: 2 } }, out: "Four. Four. Someone's rung his brother and told him to come down." },
        { p: 0.55, fx: { form: { bat: 0.06, n: 1 } }, out: 'The next one was only pretending to be a half-volley.' } ] },
    ] },
  { id: 'bb-tightrope', icon: '🎪', title: 'A slackline in the gym', who: 'bat',
    text: "Balance, they say, is everything. There's a strap between two posts, a metre up, and you're to stand on it and play forward defensives. {mate2} is under it, eating an apple.",
    options: [
      { t: 'Every day till you can', roll: [
        { p: 0.65, fx: { attr: { DEF: 0.6, FIT: 0.4 } }, out: 'Day nineteen. Ten in a row. {mate2} claps with the apple in his mouth.' },
        { p: 0.35, fx: { inj: 1 }, out: 'Day four. {mate2} catches you, with the apple.' } ] },
      { t: 'On the floor. On a line. With a wall', fx: { attr: { DEF: 0.3 }, energy: 1 }, out: "You fall over. It's more difficult than it looks, a floor." },
    ] },
  { id: 'bb-rivalbat', icon: '🪵', title: '{rival} wants to hold your bat', who: 'bat', lv: ['shield', 'test'],
    text: 'At drinks he put out his hand for it, and you gave it to him without thinking. He\'s trying it. He\'s played two shots at nothing. "Bit light," he says.',
    options: [
      { t: '"It\'s not for you, then"', fx: { form: { bat: -0.05, n: 1 } }, out: '"No," he says, and gives it back handle first, like a sword.' },
      { t: 'Ask to hold his', fx: { attr: { MEN: 0.5, BAT: 0.3 } }, out: "It's a railway sleeper. No wonder he can't cut. You'll mention that to the bowlers." },
    ] },
  { id: 'bb-hotspot', icon: '🩷', title: 'A little mark on the screen', who: 'bat', lv: ['test', 'shield'],
    text: "Given not out. Everyone thinks you hit it. You think you hit it. On the big screen there's a small white mark on the edge of your bat, and it's as clear as a stamp.",
    options: [
      { t: 'Look at your boots, and bat on', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.2 }, form: { bat: -0.05, n: 1 } }, out: "They're very interesting boots. You study them until about 140." },
        { p: 0.35, fx: { bias: -0.3 }, out: "They show it on the big screen every time you play and miss. You've stopped looking up." } ] },
      { t: 'Say something to the bowler', fx: { attr: { MEN: 0.6 } }, out: '"I\'d have stood there too," he says. "I\'d have looked less guilty."' },
    ] },
  { id: 'bb-pushups', icon: '🏋️', title: "You're strong now", who: 'bat', age: [19, 28],
    text: 'Eight weeks in the gym, and none of your shirts do up. You went to push one for a single, and it went for six. It was in the wrong direction, but still.',
    options: [
      { t: 'Learn to use it', roll: [
        { p: 0.55, fx: { attr: { ATT: 0.7, DEF: -0.2 } }, out: "There's a car park beyond the car park. It hadn't had any cricket balls in it before." },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 } }, out: "It goes straight up. You've time for a good look at the car park." } ] },
      { t: 'Learn to not use it', roll: [
        { p: 0.7, fx: { attr: { BAT: 0.6 } }, out: "It's a volume knob, not a switch. You find about a four." },
        { p: 0.3, fx: { form: { bat: 0.06, n: 1 } }, out: "You find about a two. It's caught at mid-off." } ] },
    ] },
  { id: 'bb-quietcrowd', icon: '🤫', title: 'Batting to a silent ground', who: 'bat', lv: ['test'], need: 'quiet',
    text: "Fifty thousand of theirs, and there's not a sound. It's because of you. You'd worked for four hours to get this. Somebody coughs in the top deck and you can hear what sort of a cough it is.",
    options: [
      { t: 'Enjoy it. This is the good bit', fx: { attr: { MEN: 0.7 }, form: { bat: -0.05, n: 1 } }, out: 'You tell people about lots of things, later. You tell them about the cough.' },
      { t: 'Get on with it before they start again', roll: [
        { p: 0.6, fx: { attr: { ATT: 0.4 }, form: { bat: -0.05, n: 1 } }, out: "There's a groan for every four. It's like hitting a very big, very tired dog." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "The next noise is all of them at once, and it's for him." } ] },
    ] },
  { id: 'bb-secondnew', icon: '🔴', title: "They've just taken the new one", who: 'bat', lv: ['shield', 'test'],
    text: "Eighty overs you've been at it. The old ball was like an orange. Now they have a new one out, shiny as an apple, and they've all put their jumpers back down.",
    options: [
      { t: 'Start again from nought', roll: [
        { p: 0.65, fx: { attr: { DEF: 0.6, MEN: 0.3 } }, out: "New guard, new gloves, new innings. It's a whole other hundred that nobody will ever count." },
        { p: 0.35, fx: { energy: -2 }, out: "New guard, new gloves. You've only got the old legs." } ] },
      { t: "Hit it while it's hard", roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 2 } }, out: 'It leaves the bat much quicker than it did come. Ninety off the first ten overs of it.' },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: 'It also finds the edge a good deal quicker.' } ] },
    ] }
]);
