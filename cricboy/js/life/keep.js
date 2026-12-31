/* Cricboy life events: keep */
CB.addLife([
  { id: 'kp-knees', icon: '🦵', title: 'Up and down, up and down', who: 'keep',
    text: "Your knees have started to click when you crouch. The slips have noticed, and they're using it as a metronome.",
    options: [
      { t: 'See the physio about it', fx: { attr: { FIT: 0.5 }, energy: -1 }, out: "It's nothing. It's just loud. He records it to play to his students." },
      { t: 'Crouch later, and lower', fx: { attr: { KEEP: 0.6 } }, out: "You're better for it. The slips say they've lost the beat." },
    ] },
  { id: 'kp-firstslip', icon: '🗣️', title: 'What first slip is telling you', who: 'keep',
    text: "First slip talks from ten in the morning till six at night. Today it's been solar panels. You've not had a clear thought since the drinks break.",
    options: [
      { t: 'Ask to have him moved to gully', fx: { attr: { KEEP: 0.4, MEN: -0.2 } }, out: "Peace. By tea you've found that you miss him, and you want to know what he decided about the inverter." },
      { t: 'Join in', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, KEEP: 0.2 } }, out: 'You take a blinder in the middle of a sentence and finish the sentence.' },
        { p: 0.4, fx: { form: -1 }, out: "You're both laughing when it comes. It goes between you like a bus." } ] },
    ] },
  { id: 'kp-glovesmell', icon: '🤢', title: 'Something in the kit bag', who: 'keep',
    text: 'Four seasons of sweat have done something to your inners. They were moved to the balcony this morning, and then further. {mate} used a stump.',
    options: [
      { t: 'Wash them, at last', fx: { attr: { MEN: 0.3 }, fame: 1, energy: -1 }, out: "They shrink to the size of a doll's. There is a small ceremony." },
      { t: "They stay as they are. They're lucky", fx: { form: 1, attr: { KEEP: 0.2 } }, out: 'They let you back in, on condition that the lid stays on.' },
    ] },
  { id: 'kp-twobyes', icon: '🧮', title: 'Nought byes in a day', who: 'keep', lv: ['shield', 'test'],
    text: "A whole day, six hundred balls, and not a single bye. No one has mentioned it. You've been waiting since five o'clock for somebody to mention it.",
    options: [
      { t: 'Mention it', fx: { energy: 1, attr: { KEEP: -0.2 } }, out: '"Were there not?" says the captain. He\'s pleased for you.' },
      { t: 'Keep it to yourself for ever', fx: { attr: { MEN: 0.7, KEEP: 0.2 } }, out: "It's better than any applause. You take it out and look at it sometimes." },
    ] },
  { id: 'kp-bouncing', icon: '🏀', title: 'Tennis ball, kitchen wall', who: 'keep',
    text: "The drill's three hundred with the left hand against the kitchen wall. The neighbours on the other side have a new baby. You've only got the evenings.",
    options: [
      { t: 'Go to the park', fx: { attr: { KEEP: 0.6 }, energy: -1 }, out: "A dog joins in. He's got better hands than you, and he doesn't give them back." },
      { t: 'Use a sock ball', fx: { attr: { KEEP: 0.5 } }, out: "Silent, and harder. You're getting quite good at socks." },
    ] },
  { id: 'kp-upstanding', icon: '🎩', title: 'Stand up to the quick one', who: 'keep', lv: ['shield', 'seconds'],
    text: "The batter's a yard out of his crease to the medium-fast man, and he's laughing about it. The captain looks at you. You look at your nose, what you can see of it.",
    options: [
      { t: 'Go up. Helmet on', roll: [
        { p: 0.5, fx: { attr: { KEEP: 0.8 }, bias: 0.3 }, out: 'Third ball. A leg-side take, bails off in one go. You hear yourself shout something in no known language.' },
        { p: 0.5, fx: { attr: { KEEP: 0.4 }, energy: -1 }, out: "You take one on the collarbone and don't let him see. He does go back a yard, though." } ] },
      { t: 'Stay back and send the captain a look', fx: { attr: { KEEP: 0.3 }, energy: -1 }, out: "It's quite a long look. He finds a different idea." },
    ] },
  { id: 'kp-talkdrs', icon: '🙉', title: 'Did you hear a noise?', who: 'keep', lv: ['test', 'shield'],
    text: 'There was something. It could\'ve been the bat, or the pad, or first slip\'s hip. The bowler\'s already halfway to the fence with his arms out. "Did you hear it?" says the captain. Four seconds.',
    options: [
      { t: '"Yes"', roll: [
        { p: 0.5, fx: { bias: 0.3, attr: { KEEP: 0.3 } }, out: "It was the bat. It's there on the screen, a tiny wobble. Nobody will ever know you were guessing." },
        { p: 0.5, fx: { form: -1 }, out: "It was the hip. First slip's off seeing somebody about it." } ] },
      { t: '"I don\'t know, skip"', fx: { attr: { MEN: 0.3, KEEP: 0.2 } }, out: 'He puts his hand down. "Thanks," he says. It would\'ve been out. You\'re both all right about it.' },
    ] },
  { id: 'kp-lefthand', icon: '🫲', title: 'The other glove', who: 'keep', age: [18, 30],
    text: '{coach} has counted. You drop one in fourteen with the right hand, and one in four with your left. "Which one do you think they\'re going to find out about?" he says.',
    options: [
      { t: 'Eat, write and brush your teeth left-handed', roll: [
        { p: 0.65, fx: { attr: { KEEP: 0.8 }, energy: -1 }, out: "You've gone to work with toothpaste on your ear. The left hand's catching up." },
        { p: 0.35, fx: { energy: -1, attr: { KEEP: 0.2 } }, out: "You've cut yourself shaving and poured tea on the cat. The catching's exactly the same." } ] },
      { t: 'Move half a step across', fx: { attr: { KEEP: 0.4 } }, out: "It hides it nicely. First slip wonders why it's got so crowded." },
    ] },
  { id: 'kp-mask', icon: '😷', title: 'A new grille', who: 'keep',
    text: "The new face guard is safer. It also puts a bar exactly where the ball is when it leaves the bowler's hand.",
    options: [
      { t: 'Get used to it', fx: { attr: { KEEP: 0.3, MEN: 0.3 } }, out: "In about a fortnight, your brain deletes the bar. It's now deleted a friend at the shops." },
      { t: 'Bend the bar', roll: [
        { p: 0.5, fx: { attr: { KEEP: 0.5 }, inj: 1 }, out: "It's perfect for eleven days. On the twelfth, you find out what it was for." },
        { p: 0.5, fx: { inj: 1 }, out: "It's perfect till Thursday. On Thursday you find out what the bar was for." } ] },
      { t: 'Back to the old one', fx: { form: 1, energy: -1 }, out: 'The physio puts a photo of a broken cheekbone up in your locker. He changes it weekly.' },
    ] },
  { id: 'kp-rookiekeeper', icon: '🐣', title: 'Same age as your gloves', who: 'keep', age: [28, 40],
    text: "The new boy in the academy tells you that he has your poster. In it you've got hair. He asks if you'd have a look at his footwork, sir.",
    options: [
      { t: 'Give him the whole afternoon', fx: { attr: { MEN: 0.6, KEEP: 0.4 }, energy: -1 }, out: 'You hear yourself say "soft hands" in {coach}\'s voice.' },
      { t: 'Give him one tip, a good one', fx: { attr: { KEEP: 0.3 }, energy: -1 }, out: '"Watch it in to the gloves." He writes it down. It\'s the only tip there is.' },
    ] },
  { id: 'kp-silentday', icon: '🤫', title: 'Try a day without a word', who: 'keep',
    text: "A sports scientist thinks you talk away about nine per cent of your energy behind the stumps. She'd like you to try one session of complete silence.",
    options: [
      { t: 'Do it', fx: { attr: { KEEP: 0.6 }, energy: 1 }, out: 'You catch everything. The batters are terrified. "What does he know?" says one.' },
      { t: "Can't be done", fx: { attr: { MEN: 0.4 } }, out: 'You get to over three. Somebody plays a really very ordinary cover drive.' },
    ] },
  { id: 'kp-fingerspell', icon: '🔤', title: 'Seventeen signals', who: 'keep',
    text: "You and the bowlers have so many signs now that you had to write them down. Touching your left pad means bouncer. You've just scratched your left leg.",
    options: [
      { t: 'Cut it down to three', fx: { attr: { KEEP: 0.4, MEN: 0.3 } }, out: 'Bouncer, slower ball, and "is it lunch yet?"' },
      { t: 'Learn them all properly', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.3, KEEP: 0.3 }, energy: -1 }, out: "You can hold a whole conversation with fine leg. He's having trouble at home." },
        { p: 0.4, fx: { form: -1 }, out: 'You signal for a bouncer and you get a substitute fielder and two teas.' } ] },
    ] },
  { id: 'kp-hundredkeeper', icon: '🏏', title: "The keeper's off strike", who: 'keep', lv: ['shield', 'test'], need: 'big',
    text: 'You made runs. So now the coach wants you at four, and you kept wicket for 140 overs in the last match. He\'s said you can have "a bit of a sit-down" between.',
    options: [
      { t: 'Take number four', roll: [
        { p: 0.55, fx: { attr: { BAT: 0.6 }, energy: -2 }, out: 'You get two whole overs of sitting down, and spend those looking for a glove.' },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 }, energy: -1 }, out: "You keep for a day and you're batting twenty minutes later. You nearly walk out in your gloves." } ] },
      { t: "Seven's fine", fx: { attr: { KEEP: 0.5, MEN: 0.3 } }, out: "You sleep through the first fifty with your pads on. It's a great job, seven." },
    ] },
  { id: 'kp-popped', icon: '🫰', title: 'A finger the wrong way round', who: 'keep', lv: ['shield', 'test'],
    text: "Your ring finger's pointing at mid-on. The physio's running out, but he's sixty metres away, and you have a good look at it, and there's a very big crowd.",
    options: [
      { t: 'Pull it straight yourself', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, KEEP: 0.2 }, fame: 1, energy: -1 }, out: "Click. The front row makes a noise you'll never forget. You catch the next one." },
        { p: 0.4, fx: { inj: 1 }, out: 'Click. It was the wrong click.' } ] },
      { t: 'Look at the sky till he gets there', fx: { attr: { MEN: 0.3 } }, out: "He does it while telling you about his holiday. You hadn't even asked." },
      { t: 'Go off and have it scanned', fx: { inj: 1, attr: { KEEP: 0.2 } }, out: 'A small fracture, tidy as a hair. {mate} keeps for a day, and has a completely new respect for you.' },
    ] },
  { id: 'kp-ropedfence', icon: '🪵', title: 'Stumps made of springs', who: 'keep', lv: ['shield', 'test'],
    text: "The new lights-up bails go off if you so much as breathe on them. You've stumped three pigeons and a dead ball today already.",
    options: [
      { t: 'Practise a softer take', fx: { attr: { KEEP: 0.6 } }, out: "It's like picking a pocket. You'd have made a very good living at it." },
      { t: 'Leave it to the technicians', fx: { energy: 1, attr: { KEEP: -0.2 } }, out: 'They change the battery. You stump the technician.' },
    ] },
  { id: 'kp-wetgloves', icon: '🌦️', title: 'Drizzle and leather', who: 'keep', lv: ['county', 'shield'],
    text: "The ball's a bar of soap, and your gloves have drunk about a pint each. Between overs you're wringing them out on to the popping crease. The umpire asks if you'd mind.",
    options: [
      { t: 'Change gloves every five overs', fx: { attr: { KEEP: 0.5 }, energy: -1 }, out: 'The twelfth man has a line of them along a radiator, like fish.' },
      { t: 'Catch everything against your chest', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.3, MEN: 0.4 } }, out: 'You look like a man hugging a series of babies. It works.' },
        { p: 0.4, fx: { energy: -1 }, out: 'One gets under your arm and you chase it round yourself like a dog.' } ] },
    ] },
  { id: 'kp-batterschat', icon: '🎙️', title: 'He wants to talk back', who: 'keep', lv: ['shield', 'test'],
    text: '{rival} is batting, and he\'s asked you to stop chatting to him because he finds it "really interesting" and it\'s putting him off.',
    options: [
      { t: 'Tell him the end of the story', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: 'He\'s out next ball. "What happened to the goat, though?" he says, going.' },
      { t: 'Leave him on a cliffhanger', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.3 }, form: 1 }, out: "He's lbw, thinking about it. He's waiting for you at stumps." },
        { p: 0.4, fx: { form: -1 }, out: "He hits you for the story, over midwicket, and says he'd read it somewhere." } ] },
    ] },
  { id: 'kp-understudyup', icon: '📞', title: 'The number two has made runs', who: 'keep', lv: ['shield', 'test'], age: [24, 38],
    text: 'Down in the Second XI the other keeper\'s made two hundreds in a week. You\'ve had texts from four people to say "don\'t worry about it". You hadn\'t been.',
    options: [
      { t: 'Now you are. Go and bat', roll: [
        { p: 0.55, fx: { attr: { BAT: 0.7 }, energy: -1 }, out: 'You put in five nights with the machine. It never says well done either.' },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 }, energy: -1 }, out: 'Five nights with the machine. You can now hit a ball that nobody else bowls.' } ] },
      { t: 'Send him a message', fx: { attr: { MEN: 0.3, KEEP: 0.3 }, energy: -1 }, out: '"Congratulations, I hate you." He sends back the same in reverse.' },
    ] },
  { id: 'kp-legtrap', icon: '🦵', title: "He's leaning on you", who: 'keep', lv: ['shield', 'test'],
    text: "A big opener has started falling over after every ball, back into you, by accident. That's nine accidents since lunch. You're building up a picture.",
    options: [
      { t: 'Lean back', fx: { attr: { MEN: 0.3 }, form: 1 }, out: "It's like two old wardrobes. The umpire asks if you'd like to be alone." },
      { t: 'Ask the umpire, politely, to notice', fx: { attr: { KEEP: 0.3 }, bias: 0.2 }, out: 'The umpire notices. The accidents stop at nine.' },
    ] },
  { id: 'kp-gapslip', icon: '↔️', title: 'Yours or his?', who: 'keep',
    text: "One's gone between you and first slip. It was at a nice height. You each did the other the courtesy of leaving it. You can hear the bowler from here, and he's at fine leg.",
    options: [
      { t: '"Mine. Always mine, from now on"', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.6 } }, out: 'You go for everything, including one that was going to second.' },
        { p: 0.4, fx: { form: -1 }, out: "You go for everything, and get a glove to most of it, and second slip's stopped speaking to you." } ] },
      { t: 'Draw a line on the grass', fx: { attr: { MEN: 0.4 } }, out: 'With your toe, every over. First slip salutes it.' },
    ] },
  { id: 'kp-seventyovers', icon: '🧊', title: 'Ice in the gloves', who: 'keep', lv: ['shield', 'test'],
    text: "Seventieth over, bruised palms, and a fast bowler with a second wind. The drinks man has brought you a freezer bag, and nobody's looking.",
    options: [
      { t: 'Slip some ice inside the inners', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.3 }, energy: 1 }, out: "It's heaven for about two overs. After that you're keeping wicket in a puddle." },
        { p: 0.4, fx: { form: -1 }, out: "The first over's heaven. In the second, one hits you on the end of a thumb you can't feel." } ] },
      { t: 'Raw steak. The old way', fx: { attr: { KEEP: 0.5, MEN: 0.2 } }, out: "It's an old keeper's trick, and it works. A dog follows you to the car." },
    ] },
  { id: 'kp-newpartner', icon: '💃', title: 'Learning a new bowler', who: 'keep',
    text: "He's come across from another state and he swings it after it's gone past the bat. It's like trying to shake hands with somebody on a boat.",
    options: [
      { t: 'An extra hour with him every night', fx: { attr: { KEEP: 0.7 }, energy: -1 }, out: "By Friday, you can tell from his ears which way it's going." },
      { t: 'Ask his last keeper', fx: { attr: { KEEP: 0.4, MEN: 0.2 }, energy: -1 }, out: '"Good luck," says the text. A second one comes. "Watch his ears."' },
    ] },
  { id: 'kp-catchtwice', icon: '🤹', title: 'Third time lucky', who: 'keep', lv: ['shield', 'test'],
    text: "Off the glove, on to the boot, on to the chest, and you've got it lying flat on your back with your eyes shut. The team's on top of you. The big screen's about to show it in slow motion.",
    options: [
      { t: 'Say you meant it', fx: { fame: 1, energy: 1, bias: -0.2 }, out: 'They teach it in schools as "how not to". You\'re very proud.' },
      { t: 'Do four hundred catches tomorrow', fx: { attr: { KEEP: 0.8 }, energy: -1 }, out: "They're all clean. No one films them." },
    ] },
  { id: 'kp-bouncerkeeper', icon: '📏', title: "How far's too far back?", who: 'keep', lv: ['test'],
    text: "You're standing so far back on this pitch that you've met some people in the crowd. {nation}'s spin coach has walked past, on his way to the shops.",
    options: [
      { t: 'Come up five metres', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.5 } }, out: "Everything's at your throat. You can see the seam, though, which is more than you could from the car park." },
        { p: 0.4, fx: { energy: -1, form: -1 }, out: "Everything's at your throat. One of them gets there." } ] },
      { t: 'Go back further still', fx: { attr: { KEEP: 0.4 } }, out: 'You take one with your fingers pointing up at the sky, like a man in a hold-up.' },
    ] },
  { id: 'kp-captword', icon: '🧠', title: 'The best view in the ground', who: 'keep', lv: ['shield', 'test'],
    text: "You can see what the captain can't. The batter's changed his grip, and only for the spinner. The captain's got a plan and he's very happy with it.",
    options: [
      { t: 'Tell him now', roll: [
        { p: 0.6, fx: { bias: 0.4, attr: { MEN: 0.3 } }, out: 'Out, next over, to your field. He tells the press that he\'d "seen something".' },
        { p: 0.4, fx: { bias: -0.3 }, out: 'He moves the field for you. It goes straight through where the man was.' } ] },
      { t: 'Tell the bowler instead', fx: { attr: { MEN: 0.4, KEEP: 0.2 }, energy: -1 }, out: 'Out, next over. The bowler gives you a wink. The captain thinks it was the plan.' },
    ] },
  { id: 'kp-reserveday', icon: '🪑', title: 'Not needed on the voyage', who: 'keep', lv: ['shield', 'test'], age: [19, 32],
    text: 'There are two keepers on the trip, and you\'re the one who isn\'t playing. Your job today is to catch throwdowns, hold the stopwatch and be "around".',
    options: [
      { t: 'Be the best around there is', fx: { attr: { MEN: 0.5 }, bias: 0.3 }, out: "You're around at six, and you're around at eight at night. Somebody trips on you." },
      { t: 'Two hundred catches off the side of the roller', fx: { attr: { KEEP: 0.7 }, energy: -1 }, out: "The curator joins in after a hundred. He's got lovely hands." },
    ] },
  { id: 'kp-hatchet', icon: '🪚', title: "Keeper's handshake", who: 'keep', age: [29, 42],
    text: 'You\'ve shaken hands with a surgeon at a lunch, and he hasn\'t given yours back. He\'s turning it over. He\'s calling somebody across. "Feel this," he says.',
    options: [
      { t: 'Let them have a proper look', fx: { attr: { FIT: 0.4 }, energy: -1 }, out: "You come away with a free scan and a slight feeling you've been to a museum." },
      { t: "Take it back. It's a working hand", fx: { attr: { MEN: 0.4, KEEP: 0.2 }, energy: -1 }, out: '"Would you leave it to science?" he says. You tell him that it\'s still in use.' },
    ] },
  { id: 'kp-leftarmer', icon: '🌒', title: 'Blind to the new ball', who: 'keep', lv: ['shield', 'test'],
    text: "The low sun's behind the bowler's arm, straight down the pitch, right in your eyes, for eleven minutes every evening. It's the eleven that they've picked to take the new ball in.",
    options: [
      { t: 'Sunglasses under the grille', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.5 }, fame: 1 }, out: 'You look like a fly. You catch two.' },
        { p: 0.4, fx: { form: -1 }, out: 'They steam up. You catch the second one with your forehead.' } ] },
      { t: 'Listen for it', fx: { attr: { KEEP: 0.4, MEN: 0.3 }, energy: -1 }, out: 'You could swear you can hear it. You take three by ear.' },
    ] },
  { id: 'kp-interrupted', icon: '🍽️', title: 'Always last to lunch', who: 'keep', lv: ['shield', 'seconds'],
    text: "Pads, gloves, inners, tape, box. By the time you've got it all off, there's only the salad that nobody wanted, and then it's time to put it all on again.",
    options: [
      { t: 'Eat in your pads', fx: { energy: 1, attr: { KEEP: -0.2 } }, out: 'You drip on the carpet. The caterer has laid you a place by the door, on newspaper.' },
      { t: 'Get the twelfth man to save you a plate', fx: { attr: { MEN: 0.4 } }, out: "He saves you two. You'd take a ball in the teeth for that boy." },
    ] },
  { id: 'kp-slipcordon', icon: '🎼', title: 'Conducting the cordon', who: 'keep', need: 'capt',
    text: "You've moved second slip four times. He's now standing exactly where he began, and he'd like it noted.",
    options: [
      { t: '"I had to be sure"', roll: [
        { p: 0.6, fx: { bias: 0.2, attr: { MEN: 0.3 } }, out: "It flies straight to him, at chest height. He doesn't say a word. He doesn't stop not saying it all day." },
        { p: 0.4, fx: { bias: -0.2 }, out: "It goes where he'd been standing the first time. He doesn't say a word. He keeps not saying it." } ] },
      { t: 'Hand the slips over to someone else', fx: { attr: { KEEP: 0.6 } }, out: "You catch better when you're not a traffic policeman." },
    ] },
  { id: 'kp-stumpcam', icon: '📷', title: 'Close-up', who: 'keep', lv: ['test'],
    text: "Middle stump has a camera in it. Millions of people have now seen you pick your nose. Your nan's rung, and she's not cross, she's just disappointed.",
    options: [
      { t: 'Wave at it every morning', fx: { fame: 1, attr: { MEN: 0.3 }, energy: -1 }, out: '"Good morning, Nan." It becomes a bit of a national thing.' },
      { t: "Pretend that it isn't there", fx: { attr: { KEEP: 0.3, MEN: 0.3 } }, out: 'For a week you have the posture of a guardsman.' },
    ] },
  { id: 'kp-offday', icon: '🧤', title: 'Butter all day', who: 'keep', need: 'quiet',
    text: "Two down, one bye through the legs, and the throw from cover that everybody else in the ground could've caught. The gloves are the same gloves. You've checked.",
    options: [
      { t: 'A bucket of balls, right now, in the dark', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.6 }, energy: -1 }, out: "You can't see them, and you catch every one. Make of that what you will." },
        { p: 0.4, fx: { inj: 1 }, out: "You can't see them. That's the thing about the dark." } ] },
      { t: 'Fish and chips on the harbour wall', fx: { attr: { MEN: 0.6 }, energy: 1 }, out: 'A gull takes one off you, clean, one-handed, moving to its left.' },
    ] },
  { id: 'kp-glovedonate', icon: '🧤', title: 'Gloves for a small keeper', who: 'keep',
    text: "An under-11s coach has written. His keeper's hands are so small she's wearing oven gloves. He's enclosed a photo. They've got chickens on.",
    options: [
      { t: 'Send her a pair and go along on Saturday', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: "She's good. She keeps the chickens on underneath, for luck." },
      { t: 'Ring a glove maker', fx: { attr: { MEN: 0.5 } }, out: 'They do a special size. They call it the "Chicken". It sells.' },
    ] },
  { id: 'kp-latebat', icon: '🏃', title: 'Batting with the tail', who: 'keep',
    text: "Your job, says {coach}, is to bat with nine, ten and eleven. You've studied all three of them. Between them, they have one shot.",
    options: [
      { t: 'Teach them to block', fx: { attr: { BAT: 0.4, MEN: 0.4 }, energy: -1 }, out: "Number eleven has faced twelve balls in a row. His mother's rung to see if he's all right." },
      { t: 'Get yours before they come in', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.6 }, form: { bat: -0.05, n: 1 } }, out: "You go at a run a ball. You're out for 48, and they add 60 without you." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: 'You go at a run a ball, for four balls.' } ] },
    ] },
  { id: 'kp-diveleft', icon: '🤿', title: 'Down the leg side, full length', who: 'keep', lv: ['shield', 'test'],
    text: "You took the best catch of your life this afternoon, and the umpire didn't think he'd hit it. It's down in the book as nothing at all.",
    options: [
      { t: 'Show everyone, frame by frame', fx: { attr: { MEN: -0.1 }, energy: 1 }, out: "By the sixth person you've begun to feel like a man with holiday slides." },
      { t: 'Let it go. You know', fx: { attr: { MEN: 0.4, KEEP: 0.3 } }, out: 'The batter comes past at stumps. "I hit that," he says quietly. "Sorry. Unbelievable."' },
    ] },
  { id: 'kp-stumpsheight', icon: '🧍', title: '"You\'re tall for a keeper"', who: 'keep', age: [17, 24],
    text: "Everyone says you're too tall for it, or too short, depending on who they've just been watching. A selector has said both of them to you, in a single lunch.",
    options: [
      { t: 'Get lower than any of them', fx: { attr: { KEEP: 0.7, FIT: 0.2 }, energy: -1 }, out: 'You crouch to watch the television. You crouch in the bank.' },
      { t: 'Ask him which', fx: { attr: { MEN: 0.4 } }, out: '"The other one," he says, and looks for the mustard.' },
    ] },
  { id: 'kp-headache', icon: '💥', title: 'Cork through the grille', who: 'keep', lv: ['shield', 'seconds'],
    text: "A top edge came through between the bars. You're fine. You've told four people that you're fine, one of whom was a drinks trolley.",
    options: [
      { t: 'Do the head test properly', fx: { attr: { MEN: 0.2, KEEP: 0.2 }, rest: 1 }, out: "You're asked what day it is and you get it wrong. You always do. You're off for a week." },
      { t: "Insist that you're fine", roll: [
        { p: 0.5, fx: { form: 1 }, out: "You are fine. The trolley's asking after you." },
        { p: 0.5, fx: { inj: 2, attr: { MEN: -0.3 } }, out: 'You put the gloves on the wrong hands and nobody lets you stay out there.' } ] },
    ] },
  { id: 'kp-practicecap', icon: '🧢', title: 'Backwards cap to the spinner', who: 'keep', lv: ['shield', 'seconds'],
    text: "You keep to spin in a backwards cap because you see it better. The safety officer has sent you an email, in red, with an attachment that you wish you hadn't opened.",
    options: [
      { t: 'Helmet from now on', fx: { attr: { KEEP: 0.3, MEN: 0.2 } }, out: 'You hate it for a week, and on the eighth day it saves your teeth.' },
      { t: 'Cap, till someone takes it off you', roll: [
        { p: 0.6, fx: { form: 1, bias: -0.3 }, out: "He comes down and takes it off you. He's very nice about it." },
        { p: 0.4, fx: { inj: 1 }, out: "He comes down to take it off you. He's a ball too late." } ] },
    ] },
  { id: 'kp-thirdman', icon: '🏹', title: 'Throwing on the run', who: 'keep',
    text: 'One ball beats you every time: the one you run after. Balls dabbed down to fine leg, forty metres, one glove off. The run-out never quite gets there.',
    options: [
      { t: 'Work on flicking the glove off', fx: { attr: { KEEP: 0.5, FLD: 0.4 }, energy: -1 }, out: 'You get it down to under a second. You lose two gloves a week over the fence.' },
      { t: 'Send first slip', fx: { energy: 1, bias: -0.1 }, out: "First slip's forty. It's like watching somebody look for a contact lens." },
    ] },
  { id: 'kp-nurdle', icon: '🤝', title: 'His first stumping off you', who: 'keep', lv: ['shield', 'seconds'],
    text: "A young leg-spinner's first wicket at this level has been stumped, by you. You're both hugging. It was a dreadful ball. You both know it. It went twice as wide as a door.",
    options: [
      { t: '"Beautiful bowling"', fx: { attr: { MEN: 0.2, KEEP: 0.2 } }, out: 'He asks you years later if you\'d meant it. "Not remotely," you say.' },
      { t: '"We\'ll work on it"', fx: { attr: { KEEP: 0.5 } }, out: "You keep to him for an hour every night. By Christmas they're only as wide as a window." },
    ] },
  { id: 'kp-restkeeper', icon: '🛌', title: 'The body wants a day', who: 'keep', lv: ['test', 'shield'], age: [26, 42],
    text: "You've squatted, by the physio's count, 41,000 times since July. He's wondered aloud whether you'd like to play one match purely as a batter. He's ducked slightly.",
    options: [
      { t: 'All right. One', fx: { rest: 1, form: { bat: -0.05, n: 1 } }, out: "You field at mid-off. It's all so far away! You're run ragged by a ball every twenty minutes." },
      { t: 'Over your dead body', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.3, KEEP: 0.3 }, energy: -1 }, out: '"That\'s rather what we\'re trying to avoid," he says.' },
        { p: 0.5, fx: { energy: -2 }, out: '"That\'s rather what we\'re trying to avoid," he says. By Friday you see what he meant.' } ] },
    ] },
  { id: 'kp-bails', icon: '🪵', title: "Who's got the bail?", who: 'keep', lv: ['shield', 'test'],
    text: "A bail's missing. It went in the excitement. Twenty-two men and three umpires are on their hands and knees. You've had it down your shirt for about two minutes.",
    options: [
      { t: "Produce it from behind the batter's ear", fx: { attr: { MEN: 0.5 }, fame: 1, energy: -1 }, out: 'It gets a round of applause. He checks the other ear.' },
      { t: 'Drop it quietly and find it', fx: { energy: 1 }, out: '"Got it!" You\'re a hero. You carry the guilt until about tea.' },
    ] },
  { id: 'kp-ownkeeping', icon: '👀', title: "Somebody's watching your feet", who: 'keep', lv: ['shield', 'seconds'],
    text: "A very old man with a stick has been watching your feet all day through a hole in the sightscreen. He kept wicket for {state} before the war, he says. He doesn't say which.",
    options: [
      { t: 'Ask him what he sees', fx: { attr: { KEEP: 0.8 }, energy: -1 }, out: '"You\'re getting up before it\'s bounced," he says. That\'s all. It\'s worth a year.' },
      { t: 'Give him your seat and a cup of tea', fx: { attr: { MEN: 0.6 } }, out: 'He shows you his hands. Not one of the fingers is going the same way as another.' },
    ] },
  { id: 'kp-lastkeeper', icon: '🎁', title: 'Someone kept your first gloves', who: 'keep', age: [27, 42],
    text: 'Your junior club\'s found your first pair of gloves behind the freezer. They\'re red. They\'ve got "KEEP OUT" on them in biro. You\'d thought it was very funny.',
    options: [
      { t: 'Wear them for one over at training', fx: { attr: { MEN: 0.6, KEEP: 0.2 }, energy: -1 }, out: 'They come up to your knuckles. You catch the first one, and it hurts exactly as much as it used to.' },
      { t: "Give them to whoever's keeping for the Under-10s", fx: { attr: { MEN: 0.7 } }, out: "He asks you what the writing means. You explain. He doesn't laugh either." },
    ] },
  { id: 'kp-allergic', icon: '🌾', title: "Can't stop sneezing", who: 'keep', lv: ['county', 'shield'],
    text: "You sneeze when you crouch. It's the grass. It's always just as the bowler's letting go. The batter's pulled away six times and the slips have begun to bless you in harmony.",
    options: [
      { t: 'Tablets', fx: { attr: { KEEP: 0.3 }, energy: -1 }, out: "It works. You're also asleep between overs." },
      { t: 'Time it to go off in between', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2, KEEP: 0.2 } }, out: 'You get it to happen at the end of each over. The umpire uses it to count.' },
        { p: 0.4, fx: { form: -1 }, out: 'You get it to happen at the end of each over. Then somebody bowls a no-ball.' } ] },
    ] },
  { id: 'kp-dropsitter', icon: '😶', title: 'It was a sitter', who: 'keep', lv: ['shield', 'test'],
    text: "{rival} was on 4. He'd walked. He'd actually started to walk. It went in, and then it went out. He's on 160 now, and he thanked you when he got to the hundred.",
    options: [
      { t: 'Go and stand by the bowler at the end of play', fx: { attr: { MEN: 0.6 } }, out: '"I once dropped my sister\'s wedding cake," he says. You feel, absurdly, a lot better.' },
      { t: 'Watch it back until you know why', fx: { attr: { KEEP: 0.7 }, form: -1 }, out: 'Fingers, hard. Eyes up a second too soon, looking for somebody to throw it to.' },
      { t: 'Never speak of it', fx: { energy: 1, attr: { MEN: -0.3 } }, out: 'It speaks of itself, every night, at about ten to three.' },
    ] },
  { id: 'kp-counting', icon: '🔢', title: "The batter's secret", who: 'keep', lv: ['shield', 'test'],
    text: "From where you crouch, you can hear {rival} counting under his breath as the bowler runs in. One, two, three, tap. He's counting in Welsh. He's not Welsh.",
    options: [
      { t: 'Join in, quietly', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.2 }, form: 1 }, out: "He stops, he looks round at you, and he's bowled." },
        { p: 0.4, fx: { attr: { MEN: 0.3 } }, out: "He looks delighted. It's the first time anyone's known the words." } ] },
      { t: 'Keep it to yourself', fx: { attr: { MEN: 0.2, KEEP: 0.2 }, energy: -1 }, out: "You find you've started counting too. It does help." },
    ] },
  { id: 'kp-roller', icon: '🚿', title: 'Standing up on a wet one', who: 'keep', lv: ['seconds'],
    text: "It's a club ground after rain. One's kept low, one's gone over your head, and the last one hasn't arrived yet.",
    options: [
      { t: 'Get right down behind it like a goalkeeper', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.6 }, energy: -1 }, out: 'You save seven byes with your face.' },
        { p: 0.4, fx: { inj: 1 }, out: 'You save six byes with your face, and the seventh with your ear.' } ] },
      { t: 'Stand back and hope', fx: { attr: { KEEP: 0.2 }, energy: 1 }, out: 'The third one gets here just after tea.' },
    ] },
  { id: 'kp-voice', icon: '🔕', title: 'Lost your voice', who: 'keep',
    text: "No voice. Nothing. It went on Thursday, in the middle of an appeal. The bowlers are looking round at you as if the radio's broken.",
    options: [
      { t: 'Clap instead', fx: { attr: { KEEP: 0.3, MEN: 0.3 }, energy: -1 }, out: "One for good, two for very good, and three means that it's going to rain." },
      { t: 'Hire {mate} to say it for you', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2, KEEP: 0.2 } }, out: "You whisper and he shouts. He's started to add bits of his own." },
        { p: 0.4, fx: { bias: -0.2 }, out: "You whisper and he shouts. He's appealed twice for you, and they were both for wides." } ] },
    ] }
]);
