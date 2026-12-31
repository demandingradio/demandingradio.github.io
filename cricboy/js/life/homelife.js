/* Cricboy life events: homelife */
CB.addLife([
  { id: 'ho-chooks', icon: '🐔', title: 'Six chooks and no coop', who: 'any',
    text: "A neighbour is moving to a flat. By four o'clock you own six hens. One has already looked at the cricket bag with some interest.",
    options: [
      { t: 'Build them a palace', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: "One lays in your helmet. You start checking it before you bat, and you're a calmer man for the habit." },
        { p: 0.3, fx: { energy: -2 }, out: "One of them's a rooster. He starts at ten to four." } ] },
      { t: 'Pass them on to {mate}', fx: { energy: 1, attr: { MAIN: -0.2 } }, out: "He rings at five in the morning so that you can hear what you've done." },
    ] },
  { id: 'ho-powerbill', icon: '💡', title: 'The lights went out', who: 'any', lv: ['seconds', 'shield'],
    text: "Halfway through dinner everything stops. It turns out that there's a bill, that it's pink, and that you'd been using it as a bookmark.",
    options: [
      { t: 'Candles, and a night with nothing on', fx: { attr: { MEN: 0.6 }, energy: 1 }, out: 'You sleep ten hours. You leave the lights off on Thursdays, after that.' },
      { t: 'Go and shower at the ground', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.4 } }, out: "You're first in and last out for a week. {coach} thinks you've turned a corner." },
        { p: 0.4, fx: { bias: -0.2 }, out: "You're found asleep on the massage table with a toothbrush in your hand." } ] },
    ] },
  { id: 'ho-choir', icon: '🎼', title: 'The street needs a baritone', who: 'any',
    text: 'A lady with a clipboard has heard you through the bathroom wall. The street choir has sopranos to burn, she says, and nothing at the bottom end.',
    options: [
      { t: 'Tuesdays, then', fx: { attr: { MEN: 0.7 } }, out: "You learn to breathe out. It's no small thing, at the top of a run-up or waiting for a ball." },
      { t: '"That was the radio"', fx: { energy: 1, bias: -0.2 }, out: 'She stands under the window on Wednesday, just to check.' },
    ] },
  { id: 'ho-fence', icon: '🪵', title: 'The fence is on the wrong side', who: 'any', age: [24, 45],
    text: "Next door has a map from 1961. According to the map, forty centimetres of your lemon tree belongs to him. He's been waiting to tell somebody for years.",
    options: [
      { t: 'Split the lemons', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: "He brings marmalade. It isn't very good marmalade, and there is a lot of it." },
      { t: 'Get a map of your own', roll: [
        { p: 0.5, fx: { form: 1, attr: { MEN: -0.2 } }, out: 'Yours is from 1954. You own his shed.' },
        { p: 0.5, fx: { energy: -1, attr: { MEN: -0.1 } }, out: "Yours is from 1954. His cousin's a solicitor." } ] },
    ] },
  { id: 'ho-saxophone', icon: '🎷', title: 'Someone is learning the saxophone', who: 'any',
    text: "Upstairs. Four months in, and it's still the same nine notes. They come through the ceiling at half past ten, and the last of them's always wrong.",
    options: [
      { t: 'Go up and say hello', fx: { attr: { MEN: 0.6 } }, out: "He's sixty-eight, and it was his wife's. You leave without having said a thing about the noise." },
      { t: 'Learn to sleep through it', fx: { attr: { MEN: 0.4 }, energy: -1 }, out: 'After a while you can sleep through anything. You nod off in a rain delay next to a generator.' },
    ] },
  { id: 'ho-treehouse', icon: '🌳', title: 'A niece with plans', who: 'any', age: [21, 45],
    text: "She's seven and she has drawn a treehouse. It has a lift. You've been given a hammer, a very small hat and until Sunday.",
    options: [
      { t: 'Build it, all but the lift', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.7 }, energy: -1 }, out: '"Where\'s the lift?" she says. You carry her up. You are the lift.' },
        { p: 0.35, fx: { inj: 1 }, out: "You're the lift. The lift goes down rather quicker than it had come up." } ] },
      { t: "Hire {mate}, who's good with his hands", fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "He isn't. It's a table now." },
    ] },
  { id: 'ho-lostring', icon: '💍', title: 'Lost in a net', who: 'any', age: [25, 45],
    text: "You took the ring off to bowl or to bat, and you put it somewhere safe. There are four nets, two sheds and a hectare of grass, and it's getting dark.",
    options: [
      { t: 'Every man on hands and knees, in a line', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, bias: 0.1, energy: -1 }, out: "Nineteen of you, by the light of phones. {mate} finds it in his own shoe. Nobody's ever asked." },
      { t: 'Tell them at home, straight away', fx: { attr: { MEN: 0.5 } }, out: 'There\'s a long silence, and then laughing. "It\'s on the soap dish," you\'re told.' },
    ] },
  { id: 'ho-saltlamp', icon: '🔮', title: "Your chart's been done", who: 'any',
    text: "Your sister-in-law has had your stars read, as a present. You'll have trouble with water, the 14th, and a tall man. You play on the 14th.",
    options: [
      { t: 'Take no notice at all', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.5 } }, out: "It rains on the 14th. The umpire's six foot five. You're not telling her." },
        { p: 0.3, fx: { form: -1 }, out: "It rains, you slip, and there's a tall man standing over you. She's rung to ask how it went." } ] },
      { t: 'Play it safe on the 14th', fx: { bias: -0.1, energy: 1 }, out: "You don't drink anything all day. You get a headache. So she was right." },
    ] },
  { id: 'ho-cake', icon: '🎂', title: 'The bake sale', who: 'any',
    text: "You said you'd bring something. You'd thought you meant a plate. There are three hours left, there's a bag of flour, and there's an oven that you've been keeping pads in.",
    options: [
      { t: 'Bake', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.5 }, fame: 1 }, out: "It's leaning, it's purple, and it makes $85 from a man who says it's going in a museum." },
        { p: 0.5, fx: { attr: { MEN: 0.4 } }, out: "It's not a cake. It's used to hold the door open, and it does it beautifully." } ] },
      { t: 'Buy one, and rough it up with a fork', fx: { energy: 1, attr: { MEN: -0.1 } }, out: 'An old lady looks at the fork marks, and then at you. "I do that too," she says.' },
    ] },
  { id: 'ho-oldphone', icon: '📼', title: 'A message on an old phone', who: 'any', age: [20, 45],
    text: "In a drawer there's a phone from years back, and it still turns on. There's a voicemail on it. It's your grandfather, wanting to know how you went on Saturday.",
    options: [
      { t: 'Listen to it again', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: '"Ring me when you can, mate. No hurry." You tell him how you went on Saturday.' },
      { t: 'Play it to your mum', fx: { attr: { MEN: 0.6 } }, out: 'She listens with her hand on the table. "He always shouted," she says, "as if it were a long way."' },
    ] },
  { id: 'ho-camping', icon: '⛺', title: 'One tent, four adults, a storm', who: 'any',
    text: "Someone said it'd be fun. The tent's a three-man tent, if they're friends. It's two in the morning, the river's rather nearer than it was, and {mate} is singing hymns.",
    options: [
      { t: 'Move everything up the hill, now', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.4, MEN: 0.4 }, energy: -1 }, out: 'You watch the campfire float off. It stays alight for quite a way.' },
        { p: 0.4, fx: { energy: -2 }, out: "You move it all up the hill, in the dark, on to an ants' nest." } ] },
      { t: 'Sit in the car with chips', fx: { energy: 1, attr: { MEN: 0.4 } }, out: "Five hours. You learn more about {mate} than you'd wanted to, and you like nearly all of it." },
    ] },
  { id: 'ho-marathon', icon: '👟', title: "Your sister's running a marathon", who: 'any',
    text: 'She\'s never run for a bus. She\'s asked if you\'d go round with her, seeing as you\'re "sporty". She\'s got a costume. There\'s one for you.',
    options: [
      { t: 'Go round with her, as the back half', roll: [
        { p: 0.65, fx: { attr: { FIT: 0.6, MEN: 0.5 }, energy: -2 }, out: "Five hours fifty, inside a cow. She cries at the finish. You can't see the finish." },
        { p: 0.35, fx: { inj: 1 }, out: 'You get to mile nineteen, inside a cow, and then something goes in the back leg.' } ] },
      { t: 'Hold the drinks at every mile', fx: { attr: { FIT: 0.3, MEN: 0.5 } }, out: "By mile twenty she's calling you things. By twenty-six she's telling everybody who you are." },
    ] },
  { id: 'ho-locksmith', icon: '🔑', title: 'Locked out in a towel', who: 'any',
    text: "You only went to get the paper. Then there was the wind, and the door, and that small click. You're standing on your front step in a towel, and the school bus has just come round the corner.",
    options: [
      { t: 'Wave', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1 }, out: 'They wave back. They wave every morning, for a year.' },
      { t: 'Up the drainpipe', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.4 }, energy: 1 }, out: "You're in by the bathroom window, and you're rather pleased with yourself. The door wasn't locked." },
        { p: 0.4, fx: { inj: 1 }, out: 'The drainpipe comes too.' } ] },
    ] },
  { id: 'ho-jury', icon: '⚖️', title: 'Called for jury duty', who: 'any', age: [20, 45],
    text: "A brown envelope, with a crest. You're needed for two weeks. {coach} has read it four times to see if there's a way round, and there isn't.",
    options: [
      { t: 'Do it as well as you can', fx: { attr: { MEN: 0.7 }, bias: -0.1 }, out: "You're not allowed to say a word about it. You find you listen to people differently, ever after." },
      { t: 'Write and ask to do it in the winter', roll: [
        { p: 0.5, fx: { bias: 0.1 }, out: '"Granted," it says. It\'s the same day as the grand final.' },
        { p: 0.5, fx: { energy: -1 }, out: '"Refused," it says. They\'d like to see you on Monday at nine.' } ] },
    ] },
  { id: 'ho-goldfish', icon: '🐠', title: 'Looking after a goldfish', who: 'any',
    text: "It belongs to your nephew, its name's Captain, and it's for one week. You were given a sheet of instructions. By Tuesday it's gone a funny colour, and it's swimming on its side.",
    options: [
      { t: 'Ring a vet', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 } }, out: '"Change his water," she says. He\'s up and about by teatime. You\'ve never been so proud of anybody.' },
        { p: 0.4, fx: { attr: { MEN: 0.4 } }, out: 'Captain retires. You tell your nephew the truth. He pats your arm. "It\'s all right," he says, "he was the fourth one."' } ] },
      { t: 'The pet shop shuts at five', fx: { energy: -1, bias: -0.1 }, out: 'You get one that\'s exactly the same. Your nephew looks into the bowl for a good while. "That\'s not him," he says.' },
    ] },
  { id: 'ho-language', icon: '🗣️', title: 'Six words a day', who: 'any',
    text: '{mate2} is learning Italian so as to talk to his grandmother. He needs somebody to practise on. You know how to order a chair by now.',
    options: [
      { t: 'Keep it up with him', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'You go to lunch. She holds your face. You ask her for a chair.' },
      { t: 'Teach him some Australian in return', fx: { energy: 1, attr: { MEN: 0.3, MAIN: -0.2 } }, out: '"She\'ll be right," he tells her. She\'s never been so worried.' },
    ] },
  { id: 'ho-roofleak', icon: '🪣', title: 'Ten buckets', who: 'any', age: [20, 40],
    text: "Rain's coming in over the bed. The landlord says he'll be round. He said that in June as well. You know every drip by now, and two of them are in time with each other.",
    options: [
      { t: 'Get up there with a tarp', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.4, FIT: 0.3 } }, out: 'You fix it. You see the whole town from up there, with the sun going down on the wet roofs.' },
        { p: 0.3, fx: { energy: -1, attr: { MEN: 0.3 } }, out: "You put your foot through. That's eleven buckets." } ] },
      { t: "Sleep at {mate}'s", fx: { energy: 1 }, out: 'He has a leak too, and a dog.' },
    ] },
  { id: 'ho-crossword', icon: '📰', title: 'Four down', who: 'any',
    text: 'You\'re in the crossword. "Cricketer, \'last to arrive\', we hear (5)" or something along those lines. Your father has rung up. He couldn\'t get it.',
    options: [
      { t: 'Frame it', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1, energy: -1 }, out: "It hangs in his toilet. He's filled it in, in pen, wrong." },
      { t: 'Take up crosswords', fx: { attr: { MEN: 0.6 } }, out: "You're very slow. You do one a day in the rooms, and you find your mind has stopped jumping about." },
    ] },
  { id: 'ho-beehive', icon: '🐝', title: 'A swarm on the letterbox', who: 'any',
    text: "Around nine thousand bees have settled on your letterbox. They're humming, and they're not in any hurry. The postman's across the road, holding out your mail with a pair of tongs.",
    options: [
      { t: 'Ring the bee man', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.5 } }, out: 'He scoops them into a box with his bare hands, talking to them. "You can\'t rush it," he says. You use that.' },
        { p: 0.3, fx: { energy: -2 }, out: "He scoops them up with his bare hands. One's left over, and it's cross, and it's on your neck." } ] },
      { t: 'Wait for them to move on', fx: { energy: 1 }, out: "They stay a week. There's honey on your electricity bill." },
    ] },
  { id: 'ho-driveway', icon: '🚙', title: 'Teaching your mum to drive', who: 'any', age: [20, 40],
    text: "She's fifty-six and she's decided it's time. She has the seat right up, and both hands on, and she's just asked which one's the clutch. It's an automatic.",
    options: [
      { t: "Every Sunday, till she's got it", fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: 'She passes at the third go. She drives to every home game, at forty, with a queue behind her as far as the river.' },
      { t: 'Pay for a professional', fx: { attr: { MEN: 0.3, MAIN: -0.2 }, energy: 1 }, out: 'He retires.' },
    ] },
  { id: 'ho-fifthwheel', icon: '🕯️', title: "Dinner with your ex's new bloke", who: 'any', age: [20, 38],
    text: "It was a big party and a small table. He's nice. He's really very nice, and he's a surgeon, and he's a fan. He'd love to know what went wrong at the ground on Saturday.",
    options: [
      { t: 'Tell him, and be good company', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "You talk until they put the chairs up. He sends you a card when you're next in the runs, or the wickets." },
      { t: 'An early night', fx: { form: 1, energy: -1 }, out: 'You bowl or bat for two hours in the morning like a man with something to say.' },
    ] },
  { id: 'ho-tooth', icon: '🍏', title: 'Chipped on an apple', who: 'any',
    text: "It was a healthy choice. There's now a small bit of tooth on the table in front of you. There's a function at seven, and there'll be photographs.",
    options: [
      { t: 'Smile anyway', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1 }, out: "It's the best photo that you've ever had taken. You look like you've been somewhere." },
      { t: 'A dentist who knows somebody', fx: { energy: -1, attr: { MEN: 0.2 } }, out: "It's fixed by six, and it's whiter than the others. You look like a piano." },
    ] },
  { id: 'ho-tattoo', icon: '🖋️', title: 'The team motto, in ink', who: 'any', age: [18, 32],
    text: "{mate} has had it tattooed right across his shoulders, with a spelling mistake. He hasn't seen it, because of where it is. He's asking everybody what they think.",
    options: [
      { t: 'Tell him', fx: { attr: { MEN: 0.5 } }, out: 'He\'s quiet for a bit. "Well," he says, "it\'s our mistake now." The rest of you have been looking at the price list.' },
      { t: '"It\'s very bold"', fx: { energy: 1, bias: -0.1 }, out: 'He finds out on television.' },
    ] },
  { id: 'ho-solareclipse', icon: '🌑', title: "It's going to go dark at 2.40", who: 'any', lv: ['shield', 'seconds'],
    text: "The eclipse is on match day. The umpires have looked in the book, and there's nothing in it. {mate} would like to know whether it counts as bad light.",
    options: [
      { t: 'Everybody out to the middle to see it', fx: { attr: { MEN: 0.8 }, energy: -1 }, out: "It goes cold, the birds stop, and twenty-two men and two umpires stand there with their hats off. Then it's four overs to tea." },
      { t: 'Get the batters in before it does', fx: { bias: 0.2 }, out: "You're the only two teams who've ever gone off for the moon." },
    ] },
  { id: 'ho-neighbourcat', icon: '🐈', title: "The cat that isn't yours", who: 'any',
    text: 'A cat\'s asleep in your kit bag, and you don\'t own a cat. It has a collar on that says "I HAVE A HOME." It has your left glove.',
    options: [
      { t: 'Leave it there till it wakes up', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'You miss the first bus. It opens an eye at ten past nine, and has a stretch, and goes home.' },
      { t: 'Take it back to its home', fx: { attr: { MEN: 0.4 } }, out: '"Oh, he doesn\'t live here," she says. "He just gets his dinner here." It seems that nobody has a cat.' },
    ] },
  { id: 'ho-birthday-shared', icon: '🎈', title: 'Thirty', who: 'any', age: [30, 30],
    text: 'Thirty candles. You blew them out in one go, and everyone clapped, and then there was that quiet bit. Somebody\'s uncle said, "So what happens now?"',
    options: [
      { t: 'Cake', fx: { attr: { MEN: 0.4, MAIN: -0.2 }, energy: 1 }, out: "It's a good cake. That's what happens now." },
      { t: "Write a list of ten things you haven't done yet", fx: { attr: { MEN: 0.7 } }, out: "Three of them are cricket. You're a bit surprised. The other seven are all rather easy, and so you start." },
    ] },
  { id: 'ho-timecapsule', icon: '⏳', title: "They've dug it up", who: 'any', age: [24, 45],
    text: 'Your primary school buried a tin, years ago, and they\'ve dug it up. You\'re in it. "When I grow up I will be a cricketer or a crane," it says, in green.',
    options: [
      { t: 'Take it home', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "You've got it by the bed. On a bad day you look at it, and think that at least you're not a crane." },
      { t: 'Write one for the new tin', fx: { attr: { MEN: 0.5 } }, out: '"Dear whoever. It\'s harder than it looks. It\'s better, too."' },
    ] },
  { id: 'ho-kitchen-fire', icon: '🔥', title: 'The chip pan', who: 'any', lv: ['seconds', 'shield'], age: [18, 30],
    text: "You turned round for ten seconds. The kitchen's black up one side now, and there's a large fireman in it who'd like you to know he's a big fan.",
    options: [
      { t: "Do the fire station's open day", fx: { attr: { MEN: 0.5 }, fame: 1, energy: -1 }, out: "You hold the hose. You see why they've got such forearms." },
      { t: "Learn to cook something that isn't chips", fx: { attr: { FIT: 0.5 } }, out: "It's a stir-fry. It's always a stir-fry. The smoke alarm sings along." },
    ] },
  { id: 'ho-ferry', icon: '⛴️', title: 'The wrong ferry', who: 'any',
    text: "It looked like the right ferry. Everyone else on it seems to have a tent. The next one back's at six, and there's one shop, and one road, and one goat.",
    options: [
      { t: 'Walk all the way round the island', fx: { attr: { FIT: 0.5, MEN: 0.6 } }, out: 'You see the sea on every side. You get back to the goat at ten to six, and it seems pleased.' },
      { t: "Ask in the shop if anyone's got a bat", fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "There's a pitch! It has a goat on it. It's the best game that you've had for a year." },
    ] },
  { id: 'ho-boxing', icon: '🥊', title: 'Three rounds for charity', who: 'any', age: [20, 36],
    text: "They've put you down for the charity boxing. They told you that it'd be another cricketer. It's a lady called the Hammer, and she's a librarian on the weekdays.",
    options: [
      { t: 'Get in', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.5, FIT: 0.3 }, fame: 1 }, out: 'You go the distance. She holds your arm up. "He\'s got a chin," she says to the crowd.' },
        { p: 0.5, fx: { energy: -1, attr: { MEN: 0.5 } }, out: 'You see stars, and then the ceiling, and then a library card.' } ] },
      { t: 'Be the man who holds up the numbers', fx: { energy: 1, fame: 1 }, out: "You get a cheer. You hold up round two upside down, and it's still a two." },
    ] },
  { id: 'ho-tideout', icon: '🏝️', title: 'Stuck on the sandbar', who: 'any',
    text: "The tide's come in behind you. You have a towel, a bat, two nephews and an esky, and it's about eighty metres to Australia.",
    options: [
      { t: 'Swim it in stages, nephews first', fx: { attr: { FIT: 0.5, MEN: 0.5 }, energy: -1 }, out: 'Four trips. The esky came by itself, it turned out, if you just let it go.' },
      { t: 'Sit tight, have the sandwiches, play cricket', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "The boundary gets nearer all afternoon. By four o'clock everything's six." },
    ] },
  { id: 'ho-lawn', icon: '🌱', title: "You've taken up lawns", who: 'any', age: [24, 45],
    text: "It began with a bit of moss. You've now got a roller, a soil thermometer and an opinion. {mate2} came over, and you asked him to take off his shoes.",
    options: [
      { t: 'Go all the way. Cut a pitch', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.5, MEN: 0.4 } }, out: 'It has a bit of bounce at the clothes-line end. The council would like a word.' },
        { p: 0.4, fx: { energy: -2 }, out: "You're out there at midnight with a torch, asking it what's wrong." } ] },
      { t: 'Let it grow', fx: { attr: { MEN: 0.5 }, energy: 1 }, out: "There are daisies. There's a frog. You lie in it with your hat over your face." },
    ] },
  { id: 'ho-bagsale', icon: '🧳', title: "The airline's lost it", who: 'any', lv: ['shield', 'test', 'county'],
    text: "Everybody's bag has come round but yours. There's one left on the belt, and it's been round eighteen times. It's a tuba.",
    options: [
      { t: 'Play in borrowed everything', roll: [
        { p: 0.5, fx: { form: 1, attr: { MEN: 0.4 } }, out: "{mate}'s bat or boots, {mate2}'s trousers. You're magnificent. They want them back." },
        { p: 0.5, fx: { form: -1, attr: { MEN: 0.3 } }, out: "Nothing fits. You run like a man carrying a wardrobe, and the wardrobe's you." } ] },
      { t: 'Follow the tuba', fx: { attr: { MEN: 0.5 } }, out: "You find a very sad man with a cricket bag. He'd got half way through the concerto." },
    ] },
  { id: 'ho-nightshift', icon: '🏥', title: 'Your partner works nights', who: 'any', age: [23, 40],
    text: "You get up as they come in. You've got about nine minutes a day at the kitchen table, one in whites and one in scrubs. You're both eating the wrong meal.",
    options: [
      { t: 'Get up an hour earlier', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "Sixty-nine minutes. Neither of you'd swap it. You've become very good at toast." },
      { t: 'Leave notes', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'There\'s a drawer of them now. "Bins. Love you. Watch the outswinger."' },
    ] },
  { id: 'ho-blood', icon: '🩸', title: 'Giving blood', who: 'any',
    text: "They come round with a van every three months. You're very brave about most things. {mate} is six foot four, and he's gone already, and they've put his feet up on a chair.",
    options: [
      { t: 'Go through with it', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: "A week later they text you to say which hospital it went to. You think of that when you're feeling sorry for yourself." },
      { t: "Hold {mate}'s hand", fx: { attr: { MEN: 0.4 } }, out: 'You get a biscuit for that as well.' },
    ] },
  { id: 'ho-olddog', icon: '🐶', title: 'The old dog', who: 'any', age: [22, 45],
    text: "He's fourteen. He used to field for you. Now you roll the ball along the grass, and he watches it go by with great interest, and then he looks up to see how you feel about it.",
    options: [
      { t: 'Fetch it yourself, and show him', fx: { attr: { MEN: 0.8 } }, out: "He's delighted. He thumps his tail. You do it until it's dark, up and down, the two of you." },
      { t: 'Just sit with him', fx: { attr: { MEN: 0.7, MAIN: -0.2 }, energy: 1 }, out: "He puts his chin on your boot. He's still got an eye on the ball." },
    ] },
  { id: 'ho-voicecall', icon: '🌐', title: "Your nan's on video", who: 'any',
    text: "Your nan's worked out how to do video calls. You get her ear, chiefly, and a bit of lamp. She rang in the middle of a team meeting, and {coach} has asked if she'd like to say something.",
    options: [
      { t: 'Let her', fx: { attr: { MEN: 0.6 }, bias: 0.2, energy: -1 }, out: '"Wrap up warm, all of you," says the ear, "and hit it on the ground." It\'s the whole of the plan. They\'ve written it up.' },
      { t: '"I\'ll ring you back, Nan"', fx: { attr: { MEN: 0.3 } }, out: "You do. She'd only wanted to show you the lamp." },
    ] },
  { id: 'ho-haircutkid', icon: '💈', title: 'The apprentice', who: 'any',
    text: '"You\'re my first," she says, with the scissors open. She\'s very nervous. You can see it in the mirror. You can see one ear a good deal better than you did.',
    options: [
      { t: '"Lovely. Keep going"', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "By the time she's got both the sides to match, there isn't any. She's so proud. You tip her." },
      { t: 'Hat', fx: { energy: 1 }, out: 'You wear it for five weeks. At a wedding, too.' },
    ] },
  { id: 'ho-treasure', icon: '🧭', title: 'A metal detector', who: 'any',
    text: "{mate2} has bought a metal detector, and he wants to try it out on the square. The groundsman has said no in four different ways. It's going off like mad at short leg.",
    options: [
      { t: 'Ask the groundsman nicely, with a cake', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.5 } }, out: "It's a stump tip, a halfpenny and a set of teeth. The groundsman's kept the teeth. He says they're his." },
        { p: 0.35, fx: { bias: -0.3 }, out: '"What sort of cake?" says the groundsman. Then he finds the hole.' } ] },
      { t: 'The beach, then', fx: { attr: { MEN: 0.4 }, energy: 1 }, out: 'Twenty-two ring pulls and a spoon. You had a whale of a time.' },
    ] },
  { id: 'ho-weddingspeech', icon: '🥂', title: 'They want you to say a few words', who: 'any',
    text: 'It\'s not your wedding, or your family. You\'re somebody\'s plus one. The man who was meant to do it has locked himself in the marquee toilet, and you\'re "used to crowds".',
    options: [
      { t: 'Two minutes, from the heart', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, fame: 1 }, out: "You call the groom by the wrong name twice, and nobody minds, because you've made his mother cry." },
        { p: 0.4, fx: { attr: { MEN: 0.4 } }, out: "You tell them the one about the groundsman's wife. There's a groundsman. There's a wife." } ] },
      { t: 'Talk the man out of the toilet', fx: { attr: { MEN: 0.6 } }, out: "It takes forty minutes, through a door. He's wonderful. He thanks you in the speech, and has to explain." },
    ] },
  { id: 'ho-allotmentsnake', icon: '🐍', title: 'Brown snake in the laundry basket', who: 'any', age: [18, 45], lv: ['seconds', 'shield'],
    text: "You were after a sock. It's looking at you out of the sleeve of your training top, and it has no more idea than you have what ought to happen next.",
    options: [
      { t: 'Back out, shut the door, ring the man', fx: { attr: { MEN: 0.5 } }, out: 'He\'s there in ten minutes with a pillowcase. He\'s called her "sweetheart".' },
      { t: 'Stand quite still till it goes', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "Twenty-six minutes. {mate} bowls at the speed of light, and he's never made you feel like that." },
    ] },
  { id: 'ho-parade', icon: '🎺', title: 'Grand marshal', who: 'any', need: 'fame',
    text: "You're to lead the town's Christmas parade, on the back of a truck, on a throne, in a coat. It's thirty-nine degrees. There's a brass band behind you, and in front there's a camel.",
    options: [
      { t: 'Keep the coat on', fx: { attr: { MEN: 0.5 }, fame: 1, energy: -1 }, out: "A boy asks for a bike. You say you'll see what you can do, and you do." },
      { t: 'Get down and walk', roll: [
        { p: 0.65, fx: { attr: { FIT: 0.2, MEN: 0.5 } }, out: 'You shake every hand in the main street. The camel gets up on the throne, more or less.' },
        { p: 0.35, fx: { fame: -1 }, out: "The camel's in the back of the shot, on the throne, in your coat. It's on the front page." } ] },
    ] },
  { id: 'ho-mathstutor', icon: '➗', title: 'Homework, long distance', who: 'any', age: [22, 40],
    text: "Your little cousin rings you every Thursday with her maths. She has a problem about two trains. You've been on the phone in a hotel bath for an hour and ten minutes.",
    options: [
      { t: 'Stay till it comes out', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: 'They meet at Goulburn. She shouts it. You shout it too, and somebody knocks on the wall.' },
      { t: 'Do it with run rates', fx: { attr: { MEN: 0.5 } }, out: '"Oh," she says, "so that train needs eight an over." She gets an A.' },
    ] },
  { id: 'ho-bookclub', icon: '📖', title: "{mate2}'s book club", who: 'any',
    text: "There are six of you, and it meets in the back of the bus. This month it's nine hundred pages, about a whale. You're on page 40, and there's no whale yet.",
    options: [
      { t: 'Finish it', fx: { attr: { MEN: 0.7 } }, out: "It's the longest thing you've ever stuck at. After that, a day in the field's a pamphlet." },
      { t: 'Ask what happens', fx: { energy: 1, bias: -0.2 }, out: '"There\'s a whale," says {mate}. He\'s on page 38.' },
    ] },
  { id: 'ho-hiccups', icon: '😮', title: 'Hiccups since Tuesday', who: 'any',
    text: "They come every seventeen seconds. You've drunk out of the wrong side of a glass. You've been jumped out on by most of the squad. Your shot goes off like a mousetrap every time.",
    options: [
      { t: 'Time them', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, form: 1 }, out: "In between there's nearly two overs' worth of peace a day. You've never used your time so well." },
        { p: 0.4, fx: { form: -1 }, out: "You've got it down to a fine art. It comes at ten, just as you're moving into the shot, or the crease." } ] },
      { t: 'Let {mate} have one more go at frightening you', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.3 }, energy: 1 }, out: "He tells you that you're the new captain. They stop dead. It's a joke, and they stay stopped." },
        { p: 0.5, fx: { energy: -1 }, out: "He comes out of a cupboard with a mask on. Now he's got them as well." } ] },
    ] }
]);
