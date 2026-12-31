/* Cricboy life events: countysummer */
CB.addLife([
  { id: 'cn-kettle', icon: '🫖', title: 'The kettle has a captain', who: 'any', lv: ['county'],
    text: 'You made yourself a cup of tea in the {countyground} dressing room, and the whole room went silent. The kettle belongs to {mate2}. It has belonged to him since he was a boy.',
    options: [
      { t: 'Apologise and offer him the cup', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'He looks into it for some time. "Milk last," he says. You are forgiven, on probation.' },
      { t: 'Finish making it', roll: [
        { p: 0.55, fx: { form: 1 }, out: "You drink it standing up, with eleven men watching. It's the best tea you have ever had." },
        { p: 0.45, fx: { bias: -0.3 }, out: "You drink it. At lunch there's a lock on the cupboard and a space round your chair." } ] },
    ] },
  { id: 'cn-secondteam', icon: '🧒', title: 'A net with the under-13s', who: 'any', lv: ['county'],
    text: "The {county} junior coach has flu and forty children are at the gate. Somebody has told them you're a kangaroo farmer.",
    options: [
      { t: 'Take the session, and do the kangaroo voice', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: 'One boy asks very seriously about fencing. You refer him to your brother.' },
      { t: 'Run catching drills till they drop', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.6 } }, out: 'None of them drop. You do.' },
        { p: 0.4, fx: { energy: -2 }, out: "You've got forty children and one ball. It ends up as a sort of a riot, with a winner." } ] },
    ] },
  { id: 'cn-pigeon', icon: '🐦', title: 'Pigeon stops play', who: 'any', lv: ['county'],
    text: 'A pigeon has settled on a good length at {countyground} and will not be moved. Both umpires, two captains and a man from the council have had a word with it.',
    options: [
      { t: 'Stand back and let it finish', fx: { attr: { MEN: 0.4 }, energy: 1 }, out: 'Fourteen minutes. It gets a bigger hand than either opener.' },
      { t: 'Pick it up and carry it off', roll: [
        { p: 0.6, fx: { fame: 1, attr: { MEN: 0.3 } }, out: 'It sits in your hands like a warm loaf. The photo goes round the world.' },
        { p: 0.4, fx: { form: -1 }, out: 'It does what pigeons do, down your whites, and goes back to its length.' } ] },
    ] },
  { id: 'cn-secondlanguage', icon: '🗣️', title: 'Nobody understands the coach', who: 'any', lv: ['county'],
    text: 'The {county} coach has an accent so thick that even the locals nod and hope. He has just said something urgent to you, twice, and patted you on the back.',
    options: [
      { t: 'Nod and hope', roll: [
        { p: 0.5, fx: { form: 1 }, out: 'It must have been "play your natural game", because you did, and he winked.' },
        { p: 0.5, fx: { bias: -0.2 }, out: 'You were meant to move your car.' } ] },
      { t: 'Ask {mate2} to translate', fx: { attr: { MEN: 0.4 } }, out: '"He says you\'re doing well," says {mate2}. "Or possibly that you\'re on fire."' },
    ] },
  { id: 'cn-tworoofs', icon: '🌦️', title: 'Four seasons before lunch', who: 'any', lv: ['county'],
    text: "Sun cream at eleven, jumper at ten past, hail at twenty past, and now somebody's asking if you'd mind the glare. You have your whole wardrobe on the boundary in a pile.",
    options: [
      { t: 'Learn to read the sky from the old hands', fx: { attr: { MAIN: 0.5 } }, out: "You look at the church. If you can see it, it's going to rain. If you can't, it is raining." },
      { t: 'Wear everything, all day', fx: { energy: 1, bias: -0.2 }, out: 'You save one with your third jumper.' },
    ] },
  { id: 'cn-stately', icon: '🏰', title: "A match in someone's garden", who: 'any', lv: ['county'],
    text: "Today's ground belongs to a lord. There's a lake at long on, a peacock on the sightscreen, and a man in a cravat who'd like you to be careful of the roses.",
    options: [
      { t: 'Be careful of the roses', fx: { attr: { MAIN: 0.3, MEN: 0.4 } }, out: "You steer everything to leg all day. It's done wonders for your balance." },
      { t: 'Aim at the lake', roll: [
        { p: 0.5, fx: { form: 2 }, out: 'It takes three seconds to come down. The peacock screams. The lord is on his feet.' },
        { p: 0.5, fx: { form: -1 }, out: 'Roses.' } ] },
    ] },
  { id: 'cn-pub-landlord', icon: '🍽️', title: 'Your photo above the bar', who: 'any', lv: ['county'], need: 'big',
    text: "The pub near {countyground} has hung your picture. It's between a prize pig and a man who once ate forty eggs. The landlord says you may not pay for anything again. He has told you twice.",
    options: [
      { t: 'Go in and thank everyone, once', fx: { attr: { MEN: 0.5 } }, out: 'The egg man is there. He shakes your hand and says it was fifty.' },
      { t: 'Go in every night for a week', roll: [
        { p: 0.6, fx: { energy: 1, form: -1, attr: { FIT: -0.2 } }, out: 'You start to look a little like the pig.' },
        { p: 0.4, fx: { form: -2 }, out: "By Thursday you look a good deal like the pig, and you're moving like it." } ] },
    ] },
  { id: 'cn-bikes', icon: '🚲', title: 'Cycling to the ground', who: 'any', lv: ['county'],
    text: '{county} has lent you a bicycle in place of the car. It has a basket and a bell and three gears, and the ground is at the top of the only hill in the county.',
    options: [
      { t: 'Ride it every day', roll: [
        { p: 0.7, fx: { attr: { FIT: 0.8 }, energy: -1 }, out: "By July you're passing cars. You ring the bell at them." },
        { p: 0.3, fx: { inj: 1 }, out: 'The bell works. The brakes had been the other thing to ask about.' } ] },
      { t: 'Ride down, get a lift up', fx: { energy: 1, attr: { MEN: 0.3 } }, out: '{mate2} puts it on his roof rack every morning. He has started to charge in toast.' },
    ] },
  { id: 'cn-secondinnpitch', icon: '🌫️', title: 'Fog at mid-off', who: 'any', lv: ['county'],
    text: "You can hear the match, but you can't see it. The umpires can see each other, which they say is the main thing. Somewhere in front of you the bowler has begun to run in.",
    options: [
      { t: 'Field by ear', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.6 } }, out: 'Your catch gets a round of applause from the next county.' },
        { p: 0.4, fx: { form: -1 }, out: "You hear it coming. You don't hear it well enough." } ] },
      { t: "Ask when they'd normally come off", fx: { attr: { MEN: 0.3, MAIN: -0.2 }, energy: 1 }, out: '"When we lose somebody," says the umpire.' },
    ] },
  { id: 'cn-libraryaustralian', icon: '📚', title: "The town library's Australian", who: 'any', lv: ['county'],
    text: 'The librarian near {countyground} would like you to come and read to the under-fives. She has a book about a wombat. She\'s sure you\'ll "do the voices".',
    options: [
      { t: 'Do the voices', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1, energy: -1 }, out: "You hadn't been aware that you had a wombat. You've got a wombat." },
      { t: 'Bring a bat and let them touch it', fx: { attr: { MEN: 0.4 } }, out: 'A child of three hits you on the knee with it, very cleanly.' },
    ] },
  { id: 'cn-pension', icon: '⛑️', title: 'The first-aider', who: 'any', lv: ['county'],
    text: "The first-aid man at {countyground} is ninety. He's seen you go down in the covers, and he has started out towards you with his bag. It's sixty metres. He's waved the physio away.",
    options: [
      { t: 'Stay down till he arrives', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "It's nine minutes. He gives you a mint and says you'll live. The whole ground stands up for him." },
      { t: 'Get up and meet him halfway', fx: { attr: { FIT: 0.3, MEN: 0.3 } }, out: '"I\'ll be the judge of that," he says, and makes you lie down again.' },
    ] },
  { id: 'cn-oldrival', icon: '⚔️', title: 'The local derby', who: 'any', lv: ['county'],
    text: "{county} haven't beaten {opp} for seven years. The butcher won't serve you till you've told him what you're going to do about it.",
    options: [
      { t: '"We\'ll beat them"', roll: [
        { p: 0.5, fx: { form: 2, fame: 1 }, out: "You do. There's a leg of lamb on your doorstep, with a ribbon on." },
        { p: 0.5, fx: { form: -1, attr: { MEN: 0.3 } }, out: "You don't. You're a vegetarian until August." } ] },
      { t: '"We\'ll do our best"', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: '"That\'s what the last one said," says the butcher. He gives you some liver.' },
    ] },
  { id: 'cn-trainstrike', icon: '🚆', title: 'The last train north', who: 'any', lv: ['county'],
    text: 'A strike, a flood and a cow on the line. You have a kit bag, a cheese sandwich and nineteen hours to be at the other end of England.',
    options: [
      { t: 'Make friends in the waiting room', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'A brass band is stuck there too. They play till two. You get there at ten to eleven with a trombonist asleep on you.' },
        { p: 0.4, fx: { energy: -2 }, out: 'A brass band is stuck there too. They play till five.' } ] },
      { t: 'Hire a van with the opposition', fx: { attr: { MEN: 0.3 }, fame: 1 }, out: "Five of them, one of you, one map. It's a long time to argue about a run-out." },
    ] },
  { id: 'cn-rulesmember', icon: '🎩', title: 'No shorts in the pavilion', who: 'any', lv: ['county'],
    text: "A steward has stopped you on the {countyground} stairs. Your shorts are the wrong length. There's a ruler. You're due to bat in four minutes and your pads are at the top.",
    options: [
      { t: 'Borrow his spare trousers', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "They're tweed. You bat in them. The committee is delighted." },
      { t: 'Go round by the drainpipe', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.3 }, form: 1 }, out: 'He\'s at the window when you get there. "Members only, sir," he says, and takes your hand.' },
        { p: 0.4, fx: { inj: 1 }, out: "He's at the window when you get there. He'd oiled the pipe." } ] },
    ] },
  { id: 'cn-slugs', icon: '🐌', title: "Something's eating the pitch", who: 'any', lv: ['county'],
    text: "The groundsman at {countyground} hasn't slept. It's slugs. He's out on the square with a torch on his head at midnight, picking them up one by one, and putting them in a bucket.",
    options: [
      { t: 'Take the other torch', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'Two hundred and six. He names the biggest one after you.' },
        { p: 0.4, fx: { energy: -2 }, out: 'Two hundred and six, and at five in the morning you kneel on the bucket.' } ] },
      { t: 'Bring him a sandwich', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: "He cries a bit. It's been a very long week." },
    ] },
  { id: 'cn-secondoverseas', icon: '🌏', title: 'The other overseas man', who: 'any', lv: ['county'],
    text: "{county} has two overseas players and one overseas shirt. The other one's a New Zealander. He's just told everybody that you two know each other from home.",
    options: [
      { t: 'Make up a whole childhood', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, energy: 1 }, out: 'You grew up on a boat, it seems. He saved you from a goat. By August you both half believe it.' },
        { p: 0.4, fx: { bias: -0.2 }, out: 'You grew up on a boat, it seems. The local paper has asked for a photograph of it.' } ] },
      { t: 'Set them straight about the map', fx: { form: 1 }, out: "Nobody's interested in the map. They like the boat." },
    ] },
  { id: 'cn-dictionary', icon: '📖', title: 'Tea, dinner, supper', who: 'any', lv: ['county'],
    text: "You were asked round for tea, so you had your dinner first. It was dinner. They'd also got a pudding. Then somebody said there'd be supper.",
    options: [
      { t: 'Eat all of it', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5, FIT: -0.2 }, energy: -1 }, out: 'You go home on all fours. They\'ve asked you back for "a bite".' },
        { p: 0.4, fx: { energy: -2 }, out: "You can't get up. They think you're being polite, and bring cheese." } ] },
      { t: 'Explain', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'A long talk follows, with a diagram. Nobody in England agrees either.' },
    ] },
  { id: 'cn-wetoutfield', icon: '🩰', title: 'One foot in a puddle', who: 'any', lv: ['county'],
    text: "At this ground, fine leg is under water. Not all the time. The regulars have put a small wooden duck where it starts. You've been sent to fine leg.",
    options: [
      { t: 'Dive', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.6 }, energy: -1 }, out: "You save four and lose a boot. The duck goes over the boundary, and the umpires can't agree if that's six." },
        { p: 0.4, fx: { inj: 1 }, out: 'You find the bottom of it with your knee.' } ] },
      { t: 'Field in front of the duck', fx: { bias: -0.1, energy: 1 }, out: 'The regulars cheer the duck.' },
    ] },
  { id: 'cn-ghost', icon: '👻', title: 'The room over the pavilion', who: 'any', lv: ['county'],
    text: "You're staying above the pavilion this week. {mate2} asks if you've met the old opener yet. He made 212 here in 1911 and has never left. Nobody's joking. They've left him a biscuit.",
    options: [
      { t: 'Say good evening to him every night', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "You sleep very well. On the Friday the biscuit's gone." },
      { t: 'Sit up with a cricket bat', fx: { energy: -1, attr: { MEN: 0.3 } }, out: "At three o'clock, something taps the crease outside. Two taps. You hold the bat until it's light." },
    ] },
  { id: 'cn-coachload', icon: '🚌', title: 'Forty pensioners from home', who: 'any', lv: ['county'],
    text: "A coach tour of retired Australians has turned up at {countyground}. They've seen three cathedrals this week and they'd like you to make a noise for them.",
    options: [
      { t: 'Give them an afternoon', roll: [
        { p: 0.6, fx: { form: 1, fame: 1 }, out: "They sing. The Members have never heard the like. One of them's writing it down." },
        { p: 0.4, fx: { form: -1 }, out: "You give them eleven minutes. They sing all the same. It's about the coach driver." } ] },
      { t: 'Have your lunch with them', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'Every one of them knows somebody that you know. They leave you thirteen jars of the proper spread.' },
    ] },
  { id: 'cn-umpirebus', icon: '🧥', title: 'A lift with both umpires', who: 'any', lv: ['county'],
    text: "Your car's broken down, and the only people still at the ground are the umpires. You had a few things to say to one of them at about ten past three. He's holding the door open for you.",
    options: [
      { t: 'Say thank you and get in', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "It's two hours. He says it was hitting leg. You say you know. You all stop for chips." },
      { t: '"I\'ll wait for the mechanic"', roll: [
        { p: 0.6, fx: { form: 1, energy: -1 }, out: "He comes at midnight. He was a wicketkeeper, and he'd seen it, and he says it was hitting leg." },
        { p: 0.4, fx: { energy: -2 }, out: "He doesn't come. You sleep in the scorebox, under a flag." } ] },
    ] },
  { id: 'cn-duckrace', icon: '🦆', title: 'The plastic duck race', who: 'any', lv: ['county'],
    text: "{county}'s chaplain has you down to start the charity duck race. It's four thousand plastic ducks off a bridge. You'll need a hat, he says, and a hooter, and somebody ought to have warned you.",
    options: [
      { t: 'Start it', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1, energy: -1 }, out: "One sinks. There's an inquiry." },
      { t: 'Start it and enter a duck', fx: { attr: { MEN: 0.4 }, energy: 1 }, out: "You come 3,112th. It's the first time you've been beaten by a duck, and you've had quite a few." },
    ] },
  { id: 'cn-physiokipper', icon: '🐟', title: 'Kippers for breakfast', who: 'any', lv: ['county'],
    text: "Your landlady believes that a man can't play cricket on cereal. It's kippers. They're looking at you. She's at the door with her arms folded, looking at you as well.",
    options: [
      { t: 'Eat the kippers', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, energy: 1 }, out: 'You bat, or bowl, like a lion, and nobody will stand within ten feet of you.' },
        { p: 0.4, fx: { energy: -1, form: -1 }, out: 'They look at you all the way down, and again at about ten past eleven.' } ] },
      { t: 'Feed them to the cat', fx: { attr: { MEN: 0.2 }, energy: -1 }, out: "The cat's been getting them from every lodger since 1988. It's the size of a pouffe." },
    ] },
  { id: 'cn-ringtone', icon: '📯', title: 'The bugler', who: 'any', lv: ['county'],
    text: 'A man at {countyground} plays the bugle at the fall of every wicket. He has one tune for theirs and a much sadder one for yours. You have now heard the sad one four times.',
    options: [
      { t: 'Ask him to teach you', fx: { attr: { MEN: 0.5 } }, out: "You can do three notes. They're all sad." },
      { t: 'Go and get the other one played', fx: { form: 2, energy: -1 }, out: 'You hear the happy one, twice, before he has the spit out of it.' },
    ] },
  { id: 'cn-allcounties', icon: '🗺️', title: 'Eighteen grounds', who: 'any', lv: ['county'], age: [22, 36],
    text: "{mate2} has a tea towel with all the first-class counties on it, and he's ticked off everywhere he's been out for nought. He has two left. He'd like some company.",
    options: [
      { t: 'Start your own tea towel', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'You tick off your first on the Thursday. He shakes your hand.' },
      { t: "No thanks. You're not superstitious", fx: { form: 1, energy: -1 }, out: 'It comes through your letterbox anyway, with a pen.' },
    ] },
  { id: 'cn-secondjob', icon: '🧑‍🌾', title: 'Lambing at four in the morning', who: 'any', lv: ['county'],
    text: "Your landlord's a farmer, and there's a knock at four in the morning. He needs somebody with small hands. Yours aren't small, he says, looking at them, but they're here.",
    options: [
      { t: 'Go', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.8 }, energy: -1 }, out: "Twins. You're nought and useless all day, and you don't care at all." },
        { p: 0.4, fx: { energy: -2 }, out: "Twins, and then another one, and another. You ask at noon if it's still the same day." } ] },
      { t: 'Hold the torch', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "It's called {last} now, the second one. It has a kick on it." },
    ] },
  { id: 'cn-longspell-duke', icon: '🍒', title: 'Your own Dukes ball', who: 'bowl', lv: ['county'], need: 'big',
    text: "They gave you the ball you took your wickets with, dark and beautiful and smelling of polish. {mate2} says to cut it open. You'll never swing one properly, he says, until you've seen why.",
    options: [
      { t: 'Cut it open', fx: { attr: { BOWL: 0.8 }, energy: -1 }, out: "There's cork, and string, and more string. You see how the two halves meet. You see it every time you bowl, after that." },
      { t: 'Never', fx: { attr: { MEN: 0.6 } }, out: 'It lives on the windowsill. In the evening the sun comes through the kitchen and it looks like a plum.' },
    ] },
  { id: 'cn-dampnets', icon: '🏕️', title: 'Nets in a tent', who: 'bat', lv: ['county'],
    text: "The indoor school's flooded, so {county} has put a net up in a wedding marquee. There's bunting. Good-length balls are coming off the dance floor at ankle height.",
    options: [
      { t: 'Bat in it. All practice is practice', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.6 } }, out: 'You learn to get your hands low. You also catch a garter.' },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: 'You get used to the dance floor. Real pitches come up and hit you on the glove.' } ] },
      { t: 'Shadow-bat in the car park', fx: { attr: { BAT: 0.3 }, energy: 1 }, out: 'An old lady gives you a pound.' },
    ] },
  { id: 'cn-hundredmiles', icon: '🛣️', title: 'The service station', who: 'any', lv: ['county'],
    text: "It's eleven at night on the M-something. You're eating a pasty the temperature of the sun, and at the next table's the whole {opp} side, who you'll be playing in twelve hours. No one's in the mood.",
    options: [
      { t: 'Pull the tables together', fx: { attr: { MEN: 0.6 } }, out: "There's not a word about the cricket. {rival} knows where you can get a proper cup of tea at junction 14." },
      { t: 'Take it out to the car', fx: { energy: 1, bias: -0.2 }, out: 'You burn your mouth. It serves you right.' },
    ] },
  { id: 'cn-tapestry', icon: '🧶', title: "The members' knitting circle", who: 'any', lv: ['county'],
    text: "Twelve ladies in the {countyground} pavilion are knitting a life-sized you. They've done the legs. They want to know which way you part your hair.",
    options: [
      { t: 'Sit for them', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "They talk about you as though you weren't there. You have a good chin, it seems, and a poor sense of off stump." },
      { t: 'Send a photograph', fx: { attr: { MEN: 0.3 }, fame: 1 }, out: 'It stands by the door in the winter to keep out the draught.' },
    ] },
  { id: 'cn-localaccent', icon: '🎭', title: "You've started doing the accent", who: 'any', lv: ['county'],
    text: 'You said "ey up" to the milkman. You hadn\'t planned it. On the phone last night your own mother asked who was speaking.',
    options: [
      { t: 'Fight it', fx: { attr: { MEN: 0.3 } }, out: '"G\'day," you say to the postman, so loudly he drops a parcel.' },
      { t: 'Give in', fx: { attr: { MEN: 0.5 }, energy: 1, bias: -0.2 }, out: "They give you a flat cap at the end of the season. You've already got one." },
    ] },
  { id: 'cn-railwayclub', icon: '🚂', title: "The groundsman's railway", who: 'any', lv: ['county'],
    text: "Behind the scorebox at {countyground} there's a model railway, with the ground on it, and a tiny scorebox. The groundsman has painted a tiny you. You're at deep square, and you're quite fat.",
    options: [
      { t: 'Ask if he could take a bit off', fx: { attr: { MEN: 0.5 } }, out: "He uses a file. He's done your nose as well, for nothing." },
      { t: 'Drive the 4.15', roll: [
        { p: 0.5, fx: { energy: 1, attr: { MEN: 0.3 } }, out: "You come off at the bend by the bowling green. There's a hush." },
        { p: 0.5, fx: { bias: -0.2 }, out: 'You come off at the bend, through the bowling green, and into the tea tent. He turns the lights out.' } ] },
    ] },
  { id: 'cn-benchwarm', icon: '🥾', title: 'Rested, in the rain, in June', who: 'any', lv: ['county'],
    text: 'You\'ve come nineteen thousand kilometres to play, and {county} is resting you. "Load," they say. You\'ve bowled or batted for about nine hours since May. The rest has been weather.',
    options: [
      { t: 'Take the train and see the sea', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: 1 }, out: "It's grey, and it's flat, and a man's swimming in it. You stand there till your chips go cold." },
      { t: 'Train through it, on your own', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.6 }, bias: 0.1 }, out: 'You have a whole ground, and a gull.' },
        { p: 0.4, fx: { inj: 1 }, out: "You've a whole ground, a gull and a hamstring." } ] },
    ] },
  { id: 'cn-dialectsledge', icon: '🥊', title: 'Sledged in dialect', who: 'any', lv: ['county'],
    text: "Second slip has been abusing you since eleven o'clock. It has a wonderful rhythm to it. You haven't understood one word. He's now stopped, and seems to be waiting for an answer.",
    options: [
      { t: '"Aye"', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, form: 1 }, out: "It must have been the right one. There's uproar." },
        { p: 0.4, fx: { form: -1 }, out: "It wasn't the right one. They bowl at your feet for an hour." } ] },
      { t: 'Ask him to write it down', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1 }, out: "He does, at tea. It turns out to have been about your mother's whippet." },
    ] },
  { id: 'cn-secondcousin', icon: '🧬', title: 'The graveyard has your name in it', who: 'any', lv: ['county'],
    text: "In the churchyard by {countyground} are sixteen gravestones with your surname on. The vicar's delighted. One of them was hanged, he says. Another one bowled.",
    options: [
      { t: 'Find the one that bowled', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: '"Underarm, and not to be trusted." You stand there for a good while.' },
      { t: 'Find the one that was hanged', fx: { attr: { MEN: 0.4, MAIN: -0.2 }, energy: 1 }, out: 'It was over a sheep. The butcher still brings it up.' },
    ] },
  { id: 'cn-lastover-light', icon: '🌘', title: "Nine o'clock and still light", who: 'any', lv: ['county'],
    text: "Nine in the evening, and still broad day. In the park the whole village is out, playing some sort of cricket with a dustbin. They want to know if you'd like a bat.",
    options: [
      { t: 'One hour', fx: { attr: { MEN: 0.7 }, energy: 1, bias: -0.2 }, out: "You're out, first ball, to a girl on a scooter. You stay until you can't see the bin." },
      { t: "You'd better not. There's a game tomorrow", fx: { attr: { FIT: 0.2 }, bias: 0.1 }, out: 'You can hear them from your bed, laughing, until ten.' },
    ] },
  { id: 'cn-committeeman', icon: '📜', title: 'Rule 14(b)', who: 'any', lv: ['county'],
    text: "The {county} committee has looked into whether an overseas player may eat in the Long Room. They've been looking into it for four months. In the meantime you've been having your lunch on the stairs.",
    options: [
      { t: 'Eat on the stairs with a tablecloth', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1, energy: -1 }, out: "By August there's a queue for the stairs." },
      { t: 'Ask to see Rule 14(b)', fx: { attr: { MEN: 0.4 } }, out: "It's about horses." },
    ] },
  { id: 'cn-bowlingmachine', icon: '🔥', title: 'The machine only bowls yorkers', who: 'bat', lv: ['county'],
    text: "{county}'s bowling machine was bought in 1994, and it only does one ball now. It's a yorker, it's at your left foot, and it's on time every time. The queue for it's very short.",
    options: [
      { t: 'A hundred balls a day against it', roll: [
        { p: 0.65, fx: { attr: { BAT: 0.7 }, energy: -1 }, out: 'Nobody yorks you all summer. Your left foot has its own reflexes now. It twitches in church.' },
        { p: 0.35, fx: { inj: 1 }, out: 'Ninety-nine. The hundredth gets you on the toe that all the others had been aiming for.' } ] },
      { t: 'Try to mend it', roll: [
        { p: 0.4, fx: { attr: { MEN: 0.2, BAT: 0.2 }, bias: 0.2 }, out: "It does two balls. The club's talking about a plaque." },
        { p: 0.6, fx: { attr: { MEN: 0.3 }, energy: -1 }, out: 'It does none.' } ] },
    ] },
  { id: 'cn-physioswim', icon: '🏊', title: 'Recovery in the North Sea', who: 'any', lv: ['county'],
    text: "Recovery today is a sea dip. It's eight degrees in there. The {county} lads are in up to the neck, talking about mortgages. You're in up to the ankles, and can't talk at all.",
    options: [
      { t: 'All the way in', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.6, MEN: 0.4 } }, out: "You say a word that you'd never said before. You'll sleep for twelve hours." },
        { p: 0.4, fx: { energy: -1 }, out: "You go all the way in. You come out a colour that they've got to look up." } ] },
      { t: 'Guard the towels', fx: { energy: 1, bias: -0.1 }, out: 'They steal your towel.' },
    ] },
  { id: 'cn-goodluckletter', icon: '🎒', title: 'A class project about you', who: 'any', lv: ['county'],
    text: "Year Three at the school by {countyground} has written to you about Australia. They'd like to know what you do about the spiders, if you miss your mum, and how do you go to the toilet in all that.",
    options: [
      { t: 'Answer all thirty', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: 'The one who asked about your mum writes back. He misses his dad. You go to see them on the Friday.' },
        { p: 0.4, fx: { energy: -2 }, out: 'You answer all thirty. Year Four have found out, and there are two classes of them.' } ] },
      { t: 'Send a poster and a boomerang', fx: { fame: 1 }, out: "It goes over the fence. It doesn't come back." },
    ] },
  { id: 'cn-nightwatchcounty', icon: '🌧️', title: 'Bat on through this?', who: 'bat', lv: ['county'],
    text: "Rain is falling, but the umpires say it isn't, and {opp}'s seamers can't grip it. Your partner wants to go off. You've got 40 and it's coming on like it's on a string.",
    options: [
      { t: "Stay out as long as they'll let you", roll: [
        { p: 0.6, fx: { form: { bat: -0.05, n: 2 } }, out: 'Seventy. You come off looking like a pond.' },
        { p: 0.4, fx: { energy: -1, form: { bat: -0.05, n: 1 } }, out: "You're out, bowled by one that swam." } ] },
      { t: 'Look up at the sky, sadly, with your partner', roll: [
        { p: 0.5, fx: { energy: 1 }, out: 'It works. It rains for two days. You had 40.' },
        { p: 0.5, fx: { bias: -0.3 }, out: 'The umpires look up as well. "Lovely," they say, and they wave you back.' } ] },
    ] },
  { id: 'cn-seamquestion', icon: '🧵', title: 'The secret of the wobble', who: 'pace', lv: ['county'],
    text: "{mate2} has taken 700 wickets for {county}, and he has one secret. He'll tell you if you bowl uphill for him till August.",
    options: [
      { t: 'Bowl uphill', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.7, STA: 0.3 }, energy: -1 }, out: '"It\'s the thumb," he says, in August. That\'s it. It\'s the thumb!' },
        { p: 0.4, fx: { energy: -2 }, out: '"It\'s the thumb," he says, in August. You\'d worked that out in May, and you\'ve bowled uphill since.' } ] },
      { t: 'Work it out by watching him', fx: { attr: { BOWL: 0.5 } }, out: "You've narrowed it down to his thumb or his hat." },
    ] },
  { id: 'cn-spinwheat', icon: '🌾', title: 'The one dry week', who: 'spin', lv: ['county'],
    text: "For one week the sun came out, and the pitch at {countyground} is the colour of toast. The whole county's come to watch it turn. They'd thought they might not live to see it again.",
    options: [
      { t: 'Give it everything. You may not see it again', fx: { form: { bowl: 0.04, n: 2 }, attr: { STK: 0.4 }, energy: -1 }, out: 'Eight wickets. An old man asks if he could touch your hand.' },
      { t: "Bowl normally. It'll do the work", roll: [
        { p: 0.6, fx: { attr: { ACC: 0.5 }, form: { bowl: 0.04, n: 1 } }, out: "Five. They'd wanted eight. They go home happy, and it rains." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'Two. You bowl normally and it turns too much for anybody to hit. They go home puzzled.' } ] },
    ] },
  { id: 'cn-allrounddogs', icon: '🐕', title: 'Dog days', who: 'any', lv: ['county'],
    text: "Everyone brings their dog to {countyground}. There are twenty-six on the boundary. When the ball comes over the rope there's a sort of a vote.",
    options: [
      { t: 'Learn all their names', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'By July you can say "Leave it, Gerald," without looking.' },
      { t: 'Bring a spare ball', roll: [
        { p: 0.6, fx: { energy: 1 }, out: "You've started something. There are now two matches going on." },
        { p: 0.4, fx: { bias: -0.2 }, out: "You've started something. It's got the match ball now, and it's under the pavilion." } ] },
    ] },
  { id: 'cn-exile', icon: '🍞', title: "Things you can't get here", who: 'any', lv: ['county'],
    text: "You'd do anything for a proper mango. The one from the corner shop has the texture of a slipper. {mate2} has found you a tin older than you are, and he's so pleased with it.",
    options: [
      { t: 'Eat it in front of him', fx: { attr: { MEN: 0.6 } }, out: 'It\'s horrible. "Just like home," you tell him, and in some way or other it is.' },
      { t: 'Get a box sent over', fx: { energy: 1, attr: { MEN: 0.2 }, bias: -0.2 }, out: "You share them out in the dressing room. There's a long silence, and twelve men with sticky chins." },
    ] },
  { id: 'cn-pastoverseas', icon: '🪞', title: 'The last one was better', who: 'any', lv: ['county'],
    text: "The overseas player before you took 70 wickets, scored 900 runs, and could juggle. They're still talking about him. There's a cocktail named after him. You've had it. It's very good.",
    options: [
      { t: 'Ring him and ask what it was like', fx: { attr: { MEN: 0.6, MAIN: 0.3 } }, out: '"Awful for six weeks," he says. "They kept on about the bloke before me."' },
      { t: 'Learn to juggle', fx: { attr: { MEN: 0.3 }, fame: 1, energy: -1 }, out: 'You can do two.' },
    ] },
  { id: 'cn-signoffmatch', icon: '🏁', title: 'Two points', who: 'any', lv: ['county'],
    text: "Last afternoon of the season. {county} need two more points not to go down. It's a dark grey Thursday, with ninety people here, and none of them can look.",
    options: [
      { t: 'Get them over the line', roll: [
        { p: 0.6, fx: { form: 2, attr: { MEN: 0.2, MAIN: 0.2 } }, out: "You'll have bigger crowds. You'll never have one that hugs you like that." },
        { p: 0.4, fx: { form: -1, attr: { MEN: 0.6 } }, out: 'One short. A man in a scarf shakes your hand and says, "Next year." You find you can\'t answer him.' } ] },
      { t: "Tell the young ones that it's only a game", fx: { attr: { MEN: 0.4 }, bias: 0.2 }, out: "They play as though it was. You get four points. You're the only one who was sick." },
    ] }
]);
