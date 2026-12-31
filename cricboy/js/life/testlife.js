/* Cricboy life events: testlife */
CB.addLife([
  { id: 'tl-eve', icon: '🌃', title: 'The night before', who: 'any', lv: ['test'],
    text: "Shirt on a hanger, boots by the door. You've checked the boots four times. Down the corridor somebody else has a door that keeps opening and closing as well.",
    options: [
      { t: 'Go and knock', fx: { attr: { MEN: 0.7 } }, out: 'It\'s {mate2}, seventy Tests, white as a plate. "Every single time," he says. You play cards until you\'re both yawning.' },
      { t: 'Count the ceiling tiles', fx: { energy: -1, attr: { MEN: 0.4 } }, out: "A hundred and forty-four. It's gross." },
    ] },
  { id: 'tl-anthemkid', icon: '🎶', title: "The mascot won't let go", who: 'any', lv: ['test'],
    text: "Every player walks out with a child. Yours is five, he has your two middle fingers in his fist, and now that the anthem's over he has decided that he's playing.",
    options: [
      { t: 'Let him stay for the huddle', fx: { attr: { MEN: 0.6 }, fame: 1, energy: -1 }, out: 'He\'s asked if he has any thoughts. "Bowl it fast," he says. It\'s as good a plan as any.' },
      { t: 'Walk him back yourself', fx: { attr: { MEN: 0.5 } }, out: 'He hands you over to his mum. "He was scared," he tells her, "but he was good."' },
    ] },
  { id: 'tl-ninety-thousand', icon: '🏟️', title: 'Ninety thousand say your name', who: 'any', lv: ['test'], need: 'big',
    text: "It starts somewhere in the cheap seats and goes round. You've waited since you were about eight for this noise. Funny thing is, you're bursting for the toilet.",
    options: [
      { t: 'Raise a hand, and stay out there', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1, energy: -1 }, out: "You'll remember the noise forever, and the other thing until about twenty to four." },
        { p: 0.4, fx: { form: -1 }, out: "You make it to a quarter past three. After that you can't think about anything else at all." } ] },
      { t: 'Run for it', fx: { energy: 1, attr: { MEN: 0.3 } }, out: "They think you're running to them. It gets louder. You wave going by." },
    ] },
  { id: 'tl-handshake-line', icon: '🤵', title: 'Meeting the Governor', who: 'any', lv: ['test'],
    text: 'Everyone\'s in a line on the grass. {mate} was told that you have to say "Your Excellency". He\'s been muttering it since breakfast, and it\'s begun to come out as something else.',
    options: [
      { t: 'Go before him and say it clearly', fx: { attr: { MEN: 0.4 } }, out: '"Your Excellency," you say. "Your Expectancy," says {mate}. The Governor\'s wife has to look at a tree.' },
      { t: 'Go after him', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.3 }, energy: 1 }, out: "By the time he gets to you the Governor's crying with laughter, and he hugs you." },
        { p: 0.3, fx: { bias: -0.2 }, out: "You've listened to him for so long that you say it too." } ] },
    ] },
  { id: 'tl-number', icon: '🔢', title: 'Your number', who: 'any', lv: ['test'], need: 'capped',
    text: "Every Test player gets a number, in order, back to the first of them. Yours is stitched in the cap. An old bloke at the gate has the one that's a hundred before you, and he's shown you his.",
    options: [
      { t: 'Compare notes', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: 'One cap, one match, nought and four. "Best week of my life," he says, and he puts it on so that you can see.' },
      { t: "Find out who's got the one after yours", fx: { attr: { MEN: 0.5 }, bias: 0.1 }, out: "It's the new kid. Neither of you had worked it out. He's asked if he can sit next to you." },
    ] },
  { id: 'tl-fourday-dinner', icon: '🍽️', title: 'Dinner with four captains', who: 'any', lv: ['test'], need: 'capped',
    text: "Every man who's led the side and still breathing is round one table. They're arguing about a declaration. It was thirty-one years ago. There's a pepper pot being used as mid-off.",
    options: [
      { t: 'Move the salt to cover', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, bias: 0.2 }, out: 'They all look at the salt. "Now that," says the oldest one, "would have done it."' },
        { p: 0.4, fx: { bias: -0.2 }, out: 'The room goes quiet. "That," says the oldest one, "is the vice-captain."' } ] },
      { t: 'Keep quiet and remember it all', fx: { attr: { MAIN: 0.5, MEN: 0.4 } }, out: 'You write it down in the taxi. You have four captains and a diagram on the back of a menu.' },
    ] },
  { id: 'tl-lastday-crowd', icon: '🎟️', title: 'Free entry on the last day', who: 'any', lv: ['test'],
    text: "They've opened the gates. It could be over in an hour, or it might go on until six. There are thirty thousand kids in, some with their school bags on, and none of them has ever been before.",
    options: [
      { t: 'Make it last', roll: [
        { p: 0.5, fx: { form: 1, fame: 1 }, out: 'Six minutes to six. A whole generation gets home late, with no voice, and wants a bat.' },
        { p: 0.5, fx: { attr: { MEN: 0.4 } }, out: "It's done by ten to twelve. You stay on the field till three, though, and bowl to anybody who's got a hat on." } ] },
      { t: 'Win it, quick as you can', fx: { form: 1, bias: 0.1, energy: -1 }, out: 'You\'ve never heard thirty thousand people say "Aww" about a win.' },
    ] },
  { id: 'tl-selector-phone', icon: '📵', title: 'Reading out the team', who: 'any', lv: ['test'], need: 'capt',
    text: "Twelve names, on live television, off a card. You practised in a mirror. One of the twelve has a name with nine consonants in it, and he'll be watching, with his whole street.",
    options: [
      { t: 'Ring him up and learn it', fx: { attr: { MEN: 0.7 }, bias: 0.2 }, out: 'You get it exactly right. You can hear his street from your place, nearly.' },
      { t: 'Take a run at it', roll: [
        { p: 0.4, fx: { bias: 0.1 }, out: "By a miracle, it's perfect." },
        { p: 0.6, fx: { attr: { MEN: 0.3 }, bias: -0.1 }, out: "You've called him after a sort of soup. He's very good about it. So's the soup company." } ] },
    ] },
  { id: 'tl-dressing-peg', icon: '🧥', title: 'Whose peg was this?', who: 'any', lv: ['test'],
    text: 'Everybody who\'s ever had your peg at this ground has scratched something in the wood behind it. Moving the towels, you find nineteen sets of initials, and "HELP".',
    options: [
      { t: 'Add yours', fx: { attr: { MEN: 0.6 } }, out: 'You do it with a stud. You do it under "HELP", and you know exactly how he felt.' },
      { t: 'Find out who wrote "HELP"', fx: { attr: { MEN: 0.6, MAIN: -0.2 }, energy: 1 }, out: "He made 156. He'd done it on the first morning. He laughs so much when you ring that he has to put the phone down." },
    ] },
  { id: 'tl-doctors-mum', icon: '🩺', title: 'Room service', who: 'any', lv: ['test'],
    text: 'You rang down for soup. It took a long time. Your mother came in with it, in a hotel apron. She\'s been down in the kitchen. "They\'d no idea," she says, "about the soup."',
    options: [
      { t: 'Eat your soup', fx: { attr: { MEN: 0.7, MAIN: -0.2 }, energy: 1 }, out: "The chef has come up too, to see how it's done. He's writing it down. So's {mate}." },
      { t: '"Mum. How did you get in?"', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "She'd asked them nicely. It works everywhere. It's worked on two selectors that you know of." },
    ] },
  { id: 'tl-fifth-session', icon: '📉', title: 'You can feel it going', who: 'any', lv: ['test'], need: 'quiet',
    text: "Nobody says anything, but that session's when it went. You were ahead at lunch. Now you're all walking a bit slower, and the field's gone back without anybody having been asked to.",
    options: [
      { t: 'Run between overs. Clap. Be a pest', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, bias: 0.3, energy: -1 }, out: "{mate2} tells you to shut up. He's laughing, though, and he's come in five yards." },
        { p: 0.4, fx: { energy: -2 }, out: "They all tell you to shut up. You're clapping on your own by five o'clock." } ] },
      { t: 'Do your own job, one ball at a time', fx: { attr: { MAIN: 0.5 } }, out: "You're the only one of them who's still doing it at six o'clock. Two others notice." },
    ] },
  { id: 'tl-umpires-bag', icon: '🧳', title: "You're carrying the umpire's bag", who: 'any', lv: ['test'],
    text: "At the hotel you find that you've picked up the wrong black bag. In it are a spare set of bails, six peppermints, a book of poetry, and a small teddy bear in a white coat.",
    options: [
      { t: "Take it straight back, and don't say a word", fx: { attr: { MEN: 0.6 }, bias: 0.2 }, out: 'He looks inside it, and at you. "Thank you," he says. There\'s a peppermint on your pad the next day.' },
      { t: 'Leave a note for the bear', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 } }, out: "The next morning there's a note back. It says you were plumb on Tuesday, and he's sorry." },
        { p: 0.4, fx: { bias: -0.3 }, out: "He's a private man. He looks at the note, and at you, and he puts his finger up twice on the Saturday." } ] },
    ] },
  { id: 'tl-boxing-crowd', icon: '🎄', title: "Your family's in row F", who: 'any', lv: ['test'],
    text: "Twenty-three of them, in matching hats that your auntie made. You're near enough to the fence to hear them talking about you, and they haven't got a good word to say.",
    options: [
      { t: 'Turn round', fx: { attr: { MEN: 0.6 }, fame: 1 }, out: 'They all look at the sky. "Hello, love," says your mum. "We were just saying."' },
      { t: 'Give them something to talk about', roll: [
        { p: 0.6, fx: { form: 2 }, out: 'One of the hats goes up in the air. It comes down in row R.' },
        { p: 0.4, fx: { form: -1 }, out: "They've got plenty to talk about. It lasts them until the boot of the car's shut." } ] },
    ] },
  { id: 'tl-ballboyyou', icon: '🎾', title: "The ball boy's you", who: 'any', lv: ['test'], need: 'capped',
    text: "On the rope there's a boy of eleven with his hat too big. He threw it back to you flat, over the stumps, and then he looked at his own arm. You did that, on this ground, and somebody'd winked at you.",
    options: [
      { t: 'Wink', fx: { attr: { MEN: 0.8 } }, out: "Well, that's him done for." },
      { t: 'Throw him one back, hard', fx: { attr: { MEN: 0.6 } }, out: "He catches it. His whole face goes. The next one he sends in's even flatter." },
    ] },
  { id: 'tl-lost-series', icon: '🌧️', title: 'The trophy goes past you', who: 'any', lv: ['test'],
    text: "They've won it. You're in your blazer on the grass, with your hands behind you, having to watch. Someone's let off the shiny paper. A bit of it has come down on your shoulder.",
    options: [
      { t: 'Keep the bit of paper', fx: { form: 1, attr: { MEN: 0.6 }, energy: -1 }, out: "It's in your bag, right at the bottom. You take it out before you play them again." },
      { t: 'Stay for all of it. Clap', fx: { attr: { MEN: 0.7 } }, out: '{rival} comes across to you with the thing in his arms. "Two years," he says. "Bring a bigger truck."' },
    ] },
  { id: 'tl-won-series', icon: '🏆', title: 'Asleep with the trophy', who: 'any', lv: ['test'], need: 'big',
    text: "You won the series, and somehow you ended up with it. It's seven in the morning. The trophy's got the other pillow. Four people have rung up to ask where it is, and one of them's insured it.",
    options: [
      { t: 'Take it down for breakfast', fx: { attr: { MEN: 0.6 }, fame: 1 }, out: "It has the eggs. There's a queue of waiters who want to be in the picture." },
      { t: 'Ring them back, in a bit', roll: [
        { p: 0.6, fx: { energy: 1, attr: { MEN: 0.4 } }, out: 'You look at each other for a while, you and it. It has your sock on.' },
        { p: 0.4, fx: { bias: -0.3 }, out: "They'd rung the police by then. There's a man in the doorway with a form for you." } ] },
    ] },
  { id: 'tl-opposition-kid', icon: '🧒', title: '"I go for the other lot"', who: 'any', lv: ['test'],
    text: 'You bent down to sign a boy\'s bat. He pulled it back. "Not you," he said. "I\'m for them." He\'s got no malice at all in his face. He only wants to be clear.',
    options: [
      { t: '"Good on you. Who\'s your favourite?"', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "It's {rival}. You go and get him, and you stand there and hold the pen." },
      { t: 'Offer him your cap to change sides', fx: { energy: 1, attr: { MEN: 0.4, MAIN: -0.2 } }, out: "He thinks about it. He asks what else you've got." },
    ] },
  { id: 'cp-youngbowlerfield', icon: '🧒', title: '"I don\'t mind," says the bowler', who: 'any', need: 'capt', lv: ['shield', 'seconds'],
    text: "You ask the boy what field he'd like, and he doesn't mind. You ask which end he'd like. He doesn't mind. He's just been hit for eighteen, and he doesn't mind that either, and his lip's going.",
    options: [
      { t: '"Everybody in. One minute"', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.6 }, bias: 0.3 }, out: "You tell them all a joke, with him in the middle of it. He sets the next field himself. It has no mid-off, but it's his." },
        { p: 0.35, fx: { bias: -0.2 }, out: "You tell the joke. Nobody laughs. He's now worried about you as well." } ] },
      { t: 'Give him the easier end and the older ball', fx: { bias: 0.2, attr: { MEN: 0.3 } }, out: 'Two overs, one for four. "I\'d rather have that end," he tells you at lunch.' },
    ] },
  { id: 'cp-lunchorder', icon: '🥪', title: 'The captain eats last', who: 'any', need: 'capt',
    text: "An old rule, never written down. The tray has one good sandwich left on it, and three men are ahead of you, and they're all being extremely slow.",
    options: [
      { t: 'Wait', fx: { attr: { MEN: 0.6 }, bias: 0.1 }, out: "Egg. It's always egg. They've begun, you notice, to leave you half a good one." },
      { t: 'Bring your own', fx: { energy: 1, attr: { MAIN: -0.2 } }, out: '"What\'s he got?" you hear, behind you. "Is that ham?"' },
    ] },
  { id: 'cp-boundaryrider', icon: '🗣️', title: 'The signals have got mixed up', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "You scratched your ear for a slower ball, and touched your cap for the short one. It's hot, and there are flies. You've now called for six different balls in one over, and he's bowled every one.",
    options: [
      { t: 'New system: just tell him', fx: { attr: { MEN: 0.4 }, bias: 0.2 }, out: "You walk up and you say it in his ear. It's how it was done for a hundred years, and it hasn't got any flies in it." },
      { t: 'Let the flies captain for a bit', roll: [
        { p: 0.4, fx: { bias: 0.3, energy: 1 }, out: "He gets two wickets. You're not saying anything to anybody." },
        { p: 0.6, fx: { bias: -0.2, attr: { MEN: 0.3 } }, out: 'Thirty-one off two overs. You put your hands in your pockets.' } ] },
    ] },
  { id: 'cp-openhand', icon: '📋', title: 'Write eleven letters', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: 'End of the season. An old captain of {state} once told you what he used to do: a letter to each man, by hand, with one thing in it that only you would have seen.',
    options: [
      { t: 'Write them all', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, bias: 0.3, energy: -1 }, out: "It takes four nights. {mate2} has carried his ever since, and he's not a man who carries things." },
      { t: 'Say it to them, at the bar', fx: { attr: { MEN: 0.5 }, bias: 0.1 }, out: 'You get to seven of them, and then somebody starts singing.' },
    ] },
  { id: 'cp-daddynight', icon: '🍼', title: "Your best bowler's just had twins", who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "He's had about four hours' sleep since Sunday. He keeps rocking the ball. You've got eighty overs to get through, and he's fast asleep at mid-on, on his feet.",
    options: [
      { t: 'Send him home to bed for a day', fx: { bias: -0.1, attr: { MEN: 0.6 } }, out: '"They\'re asleep," his partner says on the phone, "all three of them." He gets you six on the Friday.' },
      { t: 'Hide him in the field and bowl him in twos', roll: [
        { p: 0.6, fx: { bias: 0.2, attr: { MEN: 0.3 } }, out: 'Two overs on, six overs off, and a deckchair behind the sightscreen.' },
        { p: 0.4, fx: { bias: -0.3 }, out: 'You find him behind the sightscreen at a quarter to five, asleep under the covers, and not needing you.' } ] },
    ] },
  { id: 'cp-stat-bluff', icon: '🃏', title: 'A piece of paper', who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "{rival} is well set. You've taken a bit of paper from your pocket and shown it to the bowler, and you've both nodded and moved a man. It's a receipt for some paint.",
    options: [
      { t: 'Do it again next over', roll: [
        { p: 0.55, fx: { bias: 0.4 }, out: 'He\'s out playing a shot that he\'s never played in his life. "What was on it?" he asks you. "Two litres of white," you say.' },
        { p: 0.45, fx: { attr: { MEN: 0.3 } }, out: 'He takes a bit of paper out of his own pocket. He looks at it, and looks at you, and nods.' } ] },
      { t: 'Write a real plan on the back', fx: { bias: 0.2, attr: { MEN: 0.3 } }, out: "It takes an hour, and it's the third thing on it. You keep the receipt." },
    ] },
  { id: 'cp-ownform', icon: '🪞', title: "You wouldn't pick yourself", who: 'any', need: 'capt', lv: ['shield', 'test'],
    text: "With your captain's hat on, you've gone through the figures. There's one name that you'd leave out. You've gone through them again with your hat off.",
    options: [
      { t: 'Tell the selectors so', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, bias: 0.2 }, out: '"We know," they say. "We\'re not picking you for the figures." You walk round the block twice.' },
        { p: 0.4, fx: { bias: -0.4 }, out: 'They look at each other. "We\'d been hoping," one of them says, "that you\'d say that."' } ] },
      { t: 'Say nothing, and be first at the nets', fx: { form: 1, attr: { MAIN: 0.4 }, energy: -1 }, out: "{mate} is there at half past six too. He's come to bowl to you. He'd seen the same figures." },
    ] },
  { id: 'sp-leftoverball', icon: '🧺', title: 'A bag of dead balls', who: 'spin',
    text: "Nobody else wants them. Soft ones, split ones, one that a dog has had. You've asked the kit man if you can have the bag. He's looking at you like a man who's been asked for his old socks.",
    options: [
      { t: 'Learn to spin every one of them', fx: { attr: { STK: 0.6, ACC: 0.3 }, energy: -1 }, out: "If you can turn the dog one, then a real one's a present." },
      { t: 'Give the good half to the kids next door', fx: { attr: { MEN: 0.6 } }, out: "There's one that turns it square down their driveway. You'd better be nice to him." },
    ] },
  { id: 'sp-rain-towel', icon: '🧻', title: 'Wet ball, dry joke', who: 'spin', lv: ['county', 'seconds'],
    text: "Your ball's been in a puddle twice and in a pint once. The umpire's offered you his hanky, which has clearly seen some service.",
    options: [
      { t: 'Take the hanky', fx: { attr: { ACC: 0.4, MEN: 0.4 }, energy: -1 }, out: "It works. You don't ask, he doesn't say, and you get two wickets with his initials on your palm." },
      { t: 'Bowl it wet, straight, at the stumps', fx: { attr: { ACC: 0.6 } }, out: 'It slides on like soap in a bath. Three lbws, all with the same surprised expression.' },
    ] },
  { id: 'pp-net-invoice', icon: '🧾', title: 'Fourteen broken bats', who: 'pace',
    text: "You've snapped fourteen of {mate}'s in the nets, mostly at the toe. He keeps them on the wall, with the dates. He's a mild man. Today he handed you an envelope, and it's a bill.",
    options: [
      { t: 'Pay it, in yorkers', fx: { attr: { BOWL: 0.5 }, form: { bowl: 0.04, n: 1 }, energy: -1 }, out: '"That one\'s on the house," you tell him, over the noise.' },
      { t: 'Buy him a new one', fx: { attr: { MEN: 0.5 } }, out: "You sign it on the toe. It lasts him two sessions. You feel dreadful, and you've never bowled better." },
    ] },
  { id: 'pp-warmdown-walk', icon: '🚶', title: 'Nobody claps the last over', who: 'pace', lv: ['shield', 'seconds', 'county'],
    text: "Your twenty-fourth. It's ten past six, they're 390 for 4, and a man's stacking the chairs. You've still got to run in from the same place, though, and let it go with the same arm.",
    options: [
      { t: 'Bowl it like the first', roll: [
        { p: 0.65, fx: { attr: { STA: 0.7, MEN: 0.3 }, energy: -1 }, out: 'Two people saw. One was the man with the chairs. The other one was {coach}.' },
        { p: 0.35, fx: { inj: 1 }, out: "You bowl it like the first. You'd been twenty-three overs younger for that one." } ] },
      { t: 'Bowl it like the twenty-fourth', fx: { energy: 1 }, out: 'Nobody saw. You did.' },
    ] },
  { id: 'bb-ducks-list', icon: '🦆', title: "They've printed the list of ducks", who: 'bat', lv: ['shield', 'test'], need: 'quiet',
    text: 'In the programme, page seven, "Most noughts for {state}." You\'ve come in at number nine. There are some wonderful names in there. There are three that you had on your wall.',
    options: [
      { t: 'Look at who else is in it', fx: { attr: { MEN: 0.3, BAT: 0.3 }, energy: -1 }, out: "You don't get to make that many noughts unless they keep on picking you." },
      { t: 'Try not to climb any higher', fx: { attr: { DEF: 0.6 } }, out: "You're off the mark with a push to midwicket. You raise your bat, about an inch." },
    ] },
  { id: 'bb-farmer-net', icon: '🚜', title: 'The farm with one good pitch', who: 'bat', lv: ['shield', 'seconds'],
    text: 'A wheat farmer has made himself a turf wicket behind the silo. There\'s nothing else for sixty kilometres. "I just like looking at it," he says. "Would you hit one for me?"',
    options: [
      { t: "Bat until the sun's gone", roll: [
        { p: 0.65, fx: { attr: { BAT: 0.7, MEN: 0.4 }, energy: -1 }, out: "He bowls, his wife bowls, and so does a bloke who'd come about the pump. You've never hit it better, or lost so many in wheat." },
        { p: 0.35, fx: { energy: -2 }, out: 'It gets dark. He puts on the headlights of the header, and says, "One more?"' } ] },
      { t: 'One perfect one, and leave it there', fx: { attr: { BAT: 0.4, MEN: 0.5 } }, out: 'It goes on along the ground until it\'s out of sight. "Yep," says the farmer.' },
    ] },
  { id: 'kp-applause', icon: '⛳', title: 'The keeper nobody noticed', who: 'keep', lv: ['shield', 'county', 'test'],
    text: "Not one bye in 160 overs. Nobody's said a thing. It's the sort of day when a keeper's done so well they've all forgotten that he was there.",
    options: [
      { t: 'Leave it at that', fx: { attr: { KEEP: 0.5, MEN: 0.5 } }, out: "The scorer's put a small gold star by your name. He'd noticed. He's kept the pen for years." },
      { t: 'Mention it at dinner', roll: [
        { p: 0.6, fx: { energy: 1, attr: { MEN: 0.2 } }, out: "You mention it quite a bit. By the pudding they're wishing you'd let through four." },
        { p: 0.4, fx: { bias: -0.2 }, out: "You mention it. Somebody finds the one from Tuesday, that you'd forgotten, and mentions that." } ] },
    ] },
  { id: 'ar-two-coaches', icon: '🧲', title: 'Two coaches, one of you', who: 'ar',
    text: "The batting coach has got you down for ten. So has the bowling coach. They've each got hold of an arm. It's quite friendly so far.",
    options: [
      { t: 'An hour each, and tell them both', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.4, BOWL: 0.4 }, energy: -1 }, out: "Each tells you, in private, that you're really one of his." },
        { p: 0.4, fx: { energy: -2 }, out: "An hour each turns out to be three. They've both told the captain that you look tired." } ] },
      { t: 'Get them to do it together', fx: { attr: { MEN: 0.4, BOWL: 0.5 }, energy: -1 }, out: 'One bowls and the other bats, and they forget all about you. You learn a lot, from the roller, with an ice cream.' },
    ] },
  { id: 'tl-familyroom', icon: '🧸', title: 'The family room', who: 'any', lv: ['test'], need: 'capped',
    text: "Through the wall from the dressing room is another one, with a sofa, a box of toys and thirteen people who can't watch. You went in for a banana. They all looked at your face to see how it was going.",
    options: [
      { t: 'Sit down for five minutes', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: '{mate}\'s small daughter puts a sticker on your cap. "Is Daddy sad?" she says. "Not now," you tell her, and you go and tell him.' },
      { t: 'Smile, take the banana', fx: { energy: 1, attr: { MEN: 0.3, MAIN: -0.2 } }, out: 'You hear it go round, behind you. "He smiled. He smiled!"' },
    ] }
]);
