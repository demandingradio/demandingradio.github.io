/* Cricboy life events: veterans */
CB.addLife([
  { id: 'vt-odometer', icon: '🧮', title: 'The number on the wall', who: 'any', age: [33, 45],
    text: "Somebody's worked out how many hours you've stood in a field. It comes to two years and four months. {mate2} would like to know if you've learnt anything.",
    options: [
      { t: '"Wear a hat"', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1 }, out: "It's on a mug by the weekend." },
      { t: 'Tell him, properly, over a beer', fx: { attr: { MEN: 0.7 } }, out: "It takes you all evening. You'd not known that you knew it." },
    ] },
  { id: 'vt-warmup', icon: '🔥', title: 'Forty minutes to get warm', who: 'any', age: [33, 45],
    text: "The young ones get up and they run about. You have a mat, a roller, two bands and a small hard ball, and you've been on the floor since ten past eight. A child has asked if you're all right.",
    options: [
      { t: 'Add ten minutes', fx: { attr: { FIT: 0.5 }, energy: 1 }, out: "You've got it down to an art. The child's joined in. He's very bendy." },
      { t: "See what happens if you don't", roll: [
        { p: 0.4, fx: { form: 1, energy: 1 }, out: "Nothing. You feel twenty-five. You feel twenty-five until about eleven o'clock." },
        { p: 0.6, fx: { energy: -1, attr: { FIT: -0.2 } }, out: "You run for a quick single, and there's a noise like someone sitting on a crisp packet." } ] },
    ] },
  { id: 'vt-kididol', icon: '🖼️', title: 'You were on his bedroom wall', who: 'any', age: [33, 45],
    text: '{mate} is nineteen. He says he had your poster up. He says it at the crease, between overs. He says his mum took it down when she did the room out, "ages ago".',
    options: [
      { t: "Ask what he'd put up instead", fx: { attr: { MEN: 0.5 } }, out: "A periodic table. You bat on together, and you've never felt so much like a noble gas." },
      { t: 'Show him why it was up there', roll: [
        { p: 0.55, fx: { form: 1 }, out: 'You hit a cover drive. "That\'s it!" he says. "That\'s the poster!"' },
        { p: 0.45, fx: { form: -1 }, out: 'You\'re caught at cover. "It was a very old poster," he says.' } ] },
    ] },
  { id: 'vt-roommate', icon: '🛏️', title: "Your roommate wasn't born", who: 'any', age: [33, 45],
    text: "You've told {mate} about the great tour, and he's been doing sums on his fingers. He was minus two. He wants to know if it was in colour.",
    options: [
      { t: '"It was better in black and white"', fx: { attr: { MEN: 0.5 } }, out: 'He believes you for four days.' },
      { t: 'Ask him to show you how the television works', fx: { attr: { MEN: 0.4 }, energy: 1, bias: -0.2 }, out: "He puts on the highlights of it. It's in colour. You're so thin." },
    ] },
  { id: 'vt-nets-pace', icon: '⏩', title: "They've got quicker", who: 'bat', age: [33, 45],
    text: "You're nearly sure they've moved the bowling machine closer. You've paced it out. It's where it always was. It's you, then, or it's the ball.",
    options: [
      { t: 'Pick the bat up earlier', fx: { attr: { BAT: 0.6 }, energy: -1 }, out: 'A half a second is a thing you can have if you start before you need it.' },
      { t: 'Turn it up a notch, and stay there', roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 1 }, attr: { MEN: 0.4 } }, out: "When they turn it down again, it's like being sent flowers." },
        { p: 0.5, fx: { inj: 1 }, out: "It gets you on the elbow, on the funny bone. You don't laugh." } ] },
    ] },
  { id: 'vt-legend-game', icon: '🎖️', title: 'A charity game with your heroes', who: 'any', age: [33, 45],
    text: "You're in a side with the men you grew up copying. They're seventy. One of them's bowling to you off two paces, and it's doing exactly what it always did.",
    options: [
      { t: 'Play it with total respect', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'You leave three. "Go on, son," he says. "I haven\'t got all day. I might not have all week."' },
      { t: 'Try to hit him', roll: [
        { p: 0.4, fx: { attr: { MEN: 0.4 }, fame: 1 }, out: 'Four. He tips his cap. He gets you next ball, and he tips it again.' },
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: "Bowled. You turn round to look at the stumps. You wouldn't swap it for a hundred." } ] },
    ] },
  { id: 'vt-retire-date', icon: '📆', title: '"So when are you giving up?"', who: 'any', age: [33, 45],
    text: 'The bank asked. The barber did as well. This morning a very small girl in a queue looked up at you and said, "Are you still going?"',
    options: [
      { t: '"Till they carry me off"', fx: { form: 1, attr: { MEN: 0.3 } }, out: 'She thinks about it. "My dad could carry you," she says.' },
      { t: "Tell her the truth. You don't know", fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: '"That\'s okay," she says. She gives you a sticker. It\'s a dinosaur.' },
    ] },
  { id: 'vt-oldspikes', icon: '👟', title: "They don't make these any more", who: 'any', age: [33, 45],
    text: "They've stopped making your boots. You have one pair left, and there's daylight in them. There's a cobbler down by the station who's looked at them, and taken off his own hat.",
    options: [
      { t: 'Let him try', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, bias: 0.1 }, out: 'He\'s put a whole new boot on the inside. He won\'t be paid. "They\'ll see me out," he says, "and you."' },
        { p: 0.4, fx: { attr: { MEN: 0.3 }, energy: -1 }, out: 'He did his best. One squeaks. First slip has asked you to stand still.' } ] },
      { t: 'Break in some new ones', fx: { attr: { FIT: 0.4 }, energy: -1 }, out: "They're lighter, they're better, and they're bright orange. You run like a man in somebody else's car." },
    ] },
  { id: 'vt-loadchart', icon: '📉', title: 'The red line and the green line', who: 'any', age: [33, 45],
    text: "The physio's got a graph with two lines on it. The green one's what your body can do. The red one's what you're asking it to. They crossed over in about November.",
    options: [
      { t: 'Bring the red one down', fx: { energy: 2, bias: -0.1 }, out: "You do half as much. You do it twice as well. There's a lesson there that you might have had at twenty." },
      { t: 'Push the green one up', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.7 }, energy: -1 }, out: "It goes up by about the thickness of a pencil. She's put a star on it." },
        { p: 0.4, fx: { inj: 1 }, out: "It goes up by about the thickness of a pencil, and then there's a twang." } ] },
    ] },
  { id: 'vt-sonasks', icon: '🧒', title: 'Bring your dad to school', who: 'any', age: [33, 45],
    text: "Your nephew's got to bring in somebody with an interesting job. His first choice had been a man who drives a digger. He's busy. The whole class has got its hands up already.",
    options: [
      { t: 'Do it properly, with the cap and the bat', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: '"Is that your real job?" they ask. "What do you do in the winter? Can you do a wheelie?"' },
      { t: 'Bring a digger', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1, energy: -1 }, out: "You know a man. It's the best day that anyone's ever had at that school." },
    ] },
  { id: 'vt-lastquick', icon: '🌡️', title: 'One quick spell a day', who: 'pace', age: [33, 44],
    text: "These days you have one quick spell in you per day. It lasts about five overs. The captain's asked you to choose when. It's like being asked where you'd like the last bit of the cake.",
    options: [
      { t: 'First thing, with the new ball', fx: { form: { bowl: 0.04, n: 1 }, energy: -1 }, out: "For five overs it's ten years ago. The batters look for you all afternoon, and you're at mid-on with a cup." },
      { t: 'Save it, for when it matters', roll: [
        { p: 0.55, fx: { form: { bowl: 0.04, n: 2 }, fame: 1 }, out: "Twenty to six. They'd forgotten that you could." },
        { p: 0.45, fx: { attr: { MEN: 0.4 } }, out: "You saved it so well it's still in there." } ] },
    ] },
  { id: 'vt-craft', icon: '🎻', title: "You don't need to be quick", who: 'bowl', age: [33, 44],
    text: "The speed gun gave you a number this morning that you haven't seen since school. You took four wickets with it, though. A young quick came over and wanted to know what the trick was.",
    options: [
      { t: "Tell him: bowl the one he doesn't want", fx: { attr: { BOWL: 0.6 } }, out: '"How do you know which one he doesn\'t want?" "Fifteen years," you say.' },
      { t: '"There isn\'t one"', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 } }, out: 'He watches you all afternoon to find it. There are about nine.' },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'He watches you all afternoon to find it. So do you.' } ] },
    ] },
  { id: 'vt-shoulderarm', icon: '🥎', title: "Your arm's gone from the deep", who: 'any', age: [33, 45],
    text: "You picked up the ball at deep cover, and threw it in, and it bounced four times. {mate} went to meet it with a lead, as you'd meet a dog.",
    options: [
      { t: 'Move in to slip, and be good at it', fx: { attr: { FLD: 0.7 } }, out: "It's a different game in there. You have a chair, near enough, and somebody to talk to." },
      { t: 'Get it back. Bands, ice, two hundred throws', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.4, FIT: 0.3 }, energy: -1 }, out: "Two bounces! There's applause from the physio's table." },
        { p: 0.4, fx: { inj: 1 }, out: "A hundred and eighty throws. The next one didn't leave with the others." } ] },
    ] },
  { id: 'vt-firstclub', icon: '🏠', title: 'Your first club is closing', who: 'any', age: [33, 45],
    text: "They're going to sell the ground where you started. There's a meeting on Thursday in the hall. There'll be a man there with a drawing of some flats, and he'll have brought biscuits.",
    options: [
      { t: 'Go, and stand up', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, fame: 1, energy: -1 }, out: "You'd written something down. You just tell them about the tap by the gate, and it does it. It's off for a year." },
      { t: 'Buy the roller, at least', fx: { attr: { MEN: 0.6 } }, out: "It weighs a tonne and a half, and it's on your lawn. You're not a sad man. It looks quite good there." },
    ] },
  { id: 'vt-farewelltour', icon: '🎁', title: "Everybody's giving you a clock", who: 'any', age: [35, 45],
    text: "You haven't said you're giving up. But somebody must have, because at every ground you go to now there's a man with a clock. You have seven. They all tell a slightly different time.",
    options: [
      { t: 'Take them with a good grace', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'At noon the whole house goes off like a fire station.' },
      { t: '"I\'m not going anywhere"', fx: { form: 1 }, out: 'You get a barometer.' },
    ] },
  { id: 'vt-tactics', icon: '🧠', title: "You've seen this one before", who: 'any', age: [33, 45], lv: ['shield', 'test'],
    text: "They've gone round the wicket, moved a man to short midwicket and put one back. The young ones are puzzled. You had this done to you about fifteen years ago, by a man who's now a bishop.",
    options: [
      { t: "Tell the team what's coming", roll: [
        { p: 0.65, fx: { bias: 0.3, attr: { MEN: 0.2, MAIN: 0.2 } }, out: '"Slower one, next," you say. And it\'s the slower one. They look at you as if you\'d made it rain.' },
        { p: 0.35, fx: { bias: -0.2 }, out: '"Slower one, next," you say. It\'s the quickest that he\'s ever bowled. Off stump\'s still going.' } ] },
      { t: "Keep it for when you're on strike", fx: { form: 1 }, out: 'Four, through short midwicket. "How did he know?" says the bowler. It\'s a good question for a bishop.' },
    ] },
  { id: 'vt-dancefloor', icon: '🕺', title: 'The end-of-season dance', who: 'any', age: [33, 45],
    text: "The young ones have made up a dance. It has a jump in it. They've saved you a place in the middle, and the music's started, and your back has just sent you a message.",
    options: [
      { t: 'Do it all, with the jump', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.5 }, fame: 1 }, out: "You land it. There's a roar. You get to the wall before your face does anything." },
        { p: 0.5, fx: { energy: -2, attr: { MEN: 0.5 } }, out: "You're carried out, doing the arms." } ] },
      { t: 'Do the old one, from your day', fx: { attr: { MEN: 0.6 } }, out: "The parents all get up. The floor's yours until midnight. {mate} is learning it off his mum." },
    ] },
  { id: 'vt-youngcaptain', icon: '🧒', title: '"Mate, could you go to fine leg?"', who: 'any', age: [33, 45], lv: ['shield', 'test'],
    text: "Your captain's twenty-four. He's got a clipboard, a quiet voice and a terrible cold. He's asked you, very politely, to field at fine leg, at both ends.",
    options: [
      { t: 'Go. Jog, in fact', fx: { attr: { MEN: 0.6 }, bias: 0.2 }, out: 'He sees you jog. They all see you jog. No one in this side ever walks to fine leg again.' },
      { t: '"I\'m more of a slip these days"', roll: [
        { p: 0.6, fx: { bias: -0.2, energy: 1 }, out: 'He blows his nose. "I know," he says. "So am I."' },
        { p: 0.4, fx: { bias: -0.5 }, out: "He writes it on the clipboard. He's a very neat writer." } ] },
    ] },
  { id: 'vt-museum', icon: '🏛️', title: 'Your bat, in a glass case', who: 'any', age: [33, 45], need: 'fame',
    text: 'The museum has asked for a bat. "Something that you\'ve finished with," the letter says. You go through the cupboard. There\'s nothing in there that you\'ve finished with.',
    options: [
      { t: 'Give them the good one', fx: { attr: { MEN: 0.6 }, fame: 1, energy: -1 }, out: "You go to see it on a wet Tuesday. A boy's got his nose on the glass. You don't say anything." },
      { t: 'Give them the one you made four ducks with', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'It\'s in a case, with a light on it. "Used by {last} in many famous innings."' },
    ] },
  { id: 'vt-hairs', icon: '🪮', title: 'The first grey one', who: 'any', age: [33, 42],
    text: "{mate2} has found a grey hair on you, and he's holding it up to the light. There's a queue to see it. It has a name by lunchtime.",
    options: [
      { t: 'Keep it', fx: { attr: { MEN: 0.4 }, energy: -1 }, out: "It's got friends by the spring. You look like somebody that you'd lend money to." },
      { t: 'Dye it', roll: [
        { p: 0.4, fx: { attr: { MEN: 0.2 }, energy: 1 }, out: "No one says anything. You think you've got away with it." },
        { p: 0.6, fx: { fame: 1, attr: { MEN: 0.4 } }, out: 'It rained at 3.15. You had to field with a brown neck.' } ] },
    ] },
  { id: 'vt-second-wind-net', icon: '🌅', title: 'The six a.m. net, on your own', who: 'any', age: [33, 45],
    text: "Years ago they gave you a key to the ground. Nobody's here at six but you, the sprinklers and a fox who's made up his mind about your technique.",
    options: [
      { t: 'Do what you did at seventeen, all of it', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.7 }, energy: -1 }, out: "It's the same net. It's the same sun coming up behind the scoreboard. You could cry, or have a bacon roll." },
        { p: 0.4, fx: { inj: 1 }, out: 'You do it all, up to the cartwheel.' } ] },
      { t: 'Sit in the stand for a bit first', fx: { attr: { MEN: 0.7 } }, out: "You pick out all the seats that your dad's ever sat in. Then you go and have a bat." },
    ] },
  { id: 'vt-coachoffer', icon: '📋', title: '"You\'d make a good coach"', who: 'any', age: [33, 45],
    text: "Someone's said it again. You've started noticing that they say it after you've got nought, and never after a hundred.",
    options: [
      { t: 'Do the course, on Tuesday nights', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: "You're made to explain a forward defensive. You find you've been doing it wrong since school." },
      { t: '"Ask me after a hundred"', fx: { form: 1 }, out: "You make one. They ask you. You'd rather painted yourself into a corner there." },
    ] },
  { id: 'vt-stairs', icon: '🪜', title: 'Eighty-eight steps', who: 'any', age: [34, 45], lv: ['shield', 'test', 'county'],
    text: "There are eighty-eight steps at this ground. You used to take them three at a time. You've been standing at the bottom for a bit, looking interested in a noticeboard.",
    options: [
      { t: 'One at a time, pads and all', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.4, MEN: 0.2, MAIN: 0.2 } }, out: "There's a bench on the fourth landing. There's {rival}, and he's looking at a noticeboard." },
        { p: 0.4, fx: { energy: -2 }, out: "You find that you're on the landing with your eyes shut, and somebody's calling your name to go in." } ] },
      { t: 'The goods lift', fx: { energy: 1, attr: { MEN: 0.2 }, bias: -0.2 }, out: 'You come up with nine crates of lettuce. The cook\'s been wondering when you\'d turn up. "They all do," he says.' },
    ] },
  { id: 'vt-spinoldage', icon: '🍷', title: "You've got better at this", who: 'spin', age: [33, 45],
    text: "Everything hurts, apart from the bowling. You've never bowled so well. You turn it less than you did at twenty-two, and they miss it by more.",
    options: [
      { t: 'Turn it even less', fx: { attr: { ACC: 0.6, CRA: 0.4 } }, out: 'The best ball that you bowl all season does nothing whatsoever. He walks off looking at it.' },
      { t: 'Teach yourself one more', roll: [
        { p: 0.6, fx: { attr: { STK: 0.5 }, energy: -1 }, out: "It takes till March. It's no good, but it gets out a man who'd heard about it." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "It's no good. A man of twenty hits it on to a train." } ] },
    ] },
  { id: 'vt-keeperknees', icon: '🦵', title: 'Eighty thousand squats', who: 'keep', age: [33, 45],
    text: "A doctor has done the sum. It's about eighty thousand squats. She's asked you to do one for her. You've gone down beautifully. You're both waiting now.",
    options: [
      { t: 'Get up using nothing but pride', roll: [
        { p: 0.6, fx: { attr: { KEEP: 0.4, MEN: 0.4 } }, out: 'It takes a while, and there are three separate noises. She writes down "Remarkable".' },
        { p: 0.4, fx: { inj: 1 }, out: "You're down there for a while. She calls for a colleague, and a rope." } ] },
      { t: "Ask for a hand, and ask what'd help", fx: { attr: { FIT: 0.6 }, energy: 1, bias: -0.2 }, out: "A heel wedge. It's a bit of wood! You've got another three years for a bit of wood." },
    ] },
  { id: 'vt-allroundchoice', icon: '⚖️', title: 'Give up half of it?', who: 'ar', age: [33, 45],
    text: '"You could go on for years," says the physio, "if you\'d only do one of them." You look at your bat. You look at the ball. It\'s like being asked which leg.',
    options: [
      { t: 'Bowl less, bat higher', fx: { attr: { BAT: 0.7, BOWL: -0.3 } }, out: "You have your feet up at drinks for the first time in your life. You don't know what to do with your hands." },
      { t: 'Do both till one of them drops off', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2, MAIN: 0.2, STA: 0.3 }, energy: -1 }, out: '"Which one do you think it\'ll be?" she says. You ask her for a tip.' },
        { p: 0.4, fx: { inj: 1 }, out: "One of them does drop off. It's in the second week, and it's the good one." } ] },
    ] },
  { id: 'vt-obituary', icon: '🗞️', title: "They've written it already", who: 'any', age: [34, 45], need: 'fame',
    text: 'The paper has sent you your own career in full, fourteen hundred words long, "for when the time comes". They would like you to check the dates. It\'s all in the past tense.',
    options: [
      { t: 'Correct the dates and send it back', fx: { attr: { MEN: 0.5 } }, out: '"He was a better player than he looked," it says. You read out that bit to everybody that you know.' },
      { t: 'Make them change the ending', fx: { form: 1, fame: 1, energy: -1 }, out: "You make 120 on the Saturday. They ring to say it's now fourteen hundred and forty words." },
    ] },
  { id: 'vt-samebus', icon: '🚌', title: 'The same bus driver', who: 'any', age: [33, 45],
    text: "Your bus driver drove you to your very first game for {state}. He has four months left and so, it may be, have you. He's never once said a word about cricket.",
    options: [
      { t: 'Sit up the front with him', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: '"I always slowed down," he says, about an hour in, "when you\'d got a few. So that you could sleep."' },
      { t: 'Get the team to sign his steering wheel', fx: { attr: { MEN: 0.5 }, bias: 0.1 }, out: "He's not supposed to take it home. It's over his fireplace." },
    ] },
  { id: 'vt-comparison', icon: '📊', title: 'You, at 22, on a screen', who: 'any', age: [33, 45],
    text: "They've put you up next to yourself. On the left you're twenty-two and you have a fringe. On the right you're you. The analyst's asked which of the two you'd pick.",
    options: [
      { t: 'The one on the right', fx: { attr: { MAIN: 0.5, MEN: 0.3 } }, out: '"So would I," he says. "The other one\'s got no idea." He hasn\'t, either. He\'s lovely to look at, though.' },
      { t: 'Steal something back off the left one', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.7 }, energy: -1 }, out: "He used to stand still. That's all. When had you stopped standing still?" },
        { p: 0.4, fx: { form: -1 }, out: "You stand still. You're still standing still when it hits the stumps." } ] },
    ] },
  { id: 'vt-testlast', icon: '🎩', title: 'Your two-hundredth cap photo', who: 'any', age: [33, 45], lv: ['shield'],
    text: "{state}'s taking the team photo. It's a chair for the seniors and a bench for the rest. There's always been somebody older than you for the middle chair. You look along the line. There isn't.",
    options: [
      { t: 'Sit in the middle', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, bias: 0.1 }, out: "It's still warm from all of them." },
      { t: 'Give it to the scorer, after forty years', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: "He puts his good cap on. It's the best one they've ever taken." },
    ] }
]);
