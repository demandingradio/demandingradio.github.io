/* Cricboy life events: tours */
CB.addLife([
  { id: 'tr-in-lift', icon: '🛗', title: 'The lift man in Chennai', who: 'any', lv: ['test'], at: ['IND'],
    text: 'The hotel lift man has a radio pressed to his ear and strong opinions about your footwork. You are on the ninth floor. He has just pressed every button.',
    options: [
      { t: 'Listen all the way down', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.6 } }, out: "By the fourth floor he's got you moving your front foot. By the lobby you're a new man." },
        { p: 0.4, fx: { form: -1 }, out: "By the fourth floor he's got you moving your front foot. By the lobby you can't move either of them." } ] },
      { t: 'Take the stairs', fx: { attr: { FIT: 0.4 } }, out: "He's at the bottom, holding the doors open, with one last point." },
    ] },
  { id: 'tr-in-gully', icon: '🧱', title: 'Gully cricket at midnight', who: 'any', lv: ['test'], at: ['IND'],
    text: "Under a streetlight there's a game going on, with a crate for stumps. Over the wall is six and out. Through the tea shop is four, if you apologise.",
    options: [
      { t: 'Ask for an over', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: "A boy of nine bowls you a ball that you'll think about for the rest of the tour." },
        { p: 0.35, fx: { inj: 1 }, out: "It's a hard ball. They'd thought you'd prefer it." } ] },
      { t: 'Umpire', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: 'You give one lbw. Forty people come out of their houses to discuss it.' },
    ] },
  { id: 'tr-in-wedding', icon: '🎺', title: 'The wedding in the ballroom', who: 'any', lv: ['test'], at: ['IND'],
    text: "A brass band and a white horse have come through the hotel lobby. The groom has seen you, and stopped the horse. You're needed for one photo. There are about six hundred people behind him.",
    options: [
      { t: 'One photo', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, fame: 1 }, out: "You're in the photo, the dinner, and four dances. You've given a speech, you think." },
        { p: 0.4, fx: { energy: -2 }, out: "You're in the photo and all four dances, and it's day one in five hours." } ] },
      { t: 'Wave from the mezzanine', fx: { energy: 1 }, out: "They've sent up a plate. They've sent up eight plates." },
    ] },
  { id: 'tr-in-dust', icon: '🟤', title: "Day one, and it's puffing", who: 'bat', lv: ['test'], at: ['IND'],
    text: "Little clouds come up off the pitch when the ball lands. It's twenty minutes into the match. Your partner has asked, in a small voice, which day it is.",
    options: [
      { t: 'Use your feet and get to the pitch of it', roll: [
        { p: 0.55, fx: { attr: { BAT: 0.6 }, form: { bat: -0.05, n: 1 } }, out: "You're a yard out of your ground all day, like a man at a bus stop. It works." },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 } }, out: "You're a yard out of your ground. So, very neatly, are the bails." } ] },
      { t: 'Stay back and play it late, late, late', fx: { attr: { BAT: 0.6, MEN: 0.3 } }, out: "You make 44 in four hours. Theirs clap you off, and they don't do that for nothing." },
    ] },
  { id: 'tr-in-monkey', icon: '🐒', title: 'Fine leg has company', who: 'any', lv: ['test'], at: ['IND'],
    text: "A monkey has come over the fence and sat down on the rope beside you. It has your sunhat. It's wearing it better.",
    options: [
      { t: 'Negotiate, with a banana', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 } }, out: 'The hat costs you three bananas and your sunglasses.' },
        { p: 0.4, fx: { energy: -1 }, out: "It takes the bananas and keeps the hat. It's got a friend now, and he's after your boots." } ] },
      { t: 'Let it have the hat', fx: { fame: 1, energy: -1 }, out: 'It fields a ball at ten past three, cleanly, one-handed. They show it all night.' },
    ] },
  { id: 'tr-in-heat', icon: '🫠', title: 'The ice vest', who: 'bowl', lv: ['test'], at: ['IND'],
    text: "It's 41 in the shade, and the shade is at the other end. You've been given a vest full of ice. For four minutes it's the best thing that has ever happened to you, and then it's a wet vest.",
    options: [
      { t: 'Three-over spells, and drink between every ball', fx: { attr: { STA: 0.6 } }, out: "You're bowling at six o'clock. Three others are on a drip." },
      { t: "One long one while you're still cold", roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 2 }, energy: -2 }, out: 'Three wickets in nine overs. Then you lie down at mid-off, and a dog comes to look.' },
        { p: 0.5, fx: { energy: -2 }, out: "It's still inside the vest. You're not." } ] },
    ] },
  { id: 'tr-in-train', icon: '🚉', title: 'A tea at every station', who: 'any', lv: ['test'], at: ['IND'],
    text: "You talked the manager into letting you take the train and not the flight. It's fourteen hours. A family of seven has unpacked its dinner on your knees.",
    options: [
      { t: "Eat what you're given, and give what you've got", fx: { attr: { MEN: 0.8 }, energy: -1 }, out: "You have a muesli bar. It's cut in eight." },
      { t: 'Top bunk, eyes shut', fx: { energy: 1, attr: { MEN: 0.2, MAIN: -0.2 } }, out: "There's a small hand every hour, and in it there's a samosa." },
    ] },
  { id: 'tr-in-noise', icon: '🔔', title: 'When their number four walks in', who: 'any', lv: ['test'], at: ['IND'],
    text: "A wicket has fallen, and sixty thousand people are delighted. It's one of their own. They'd like him out of the way, because of who's in next. You can feel it in your teeth.",
    options: [
      { t: 'Stand and take it in', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "You're an old man in a chair one day, and somebody asks. It's this." },
      { t: "Get him early, while they're still standing", roll: [
        { p: 0.3, fx: { form: 2, fame: 1 }, out: 'Silence. You could hear a man put down his tea.' },
        { p: 0.7, fx: { attr: { MEN: 0.4 } }, out: "He makes 140. You've still got the ringing in your ears at Christmas." } ] },
    ] },
  { id: 'tr-en-slope', icon: '🌧️', title: 'An English May', who: 'any', lv: ['test'], at: ['ENG'],
    text: 'For the first Test you\'re wearing two jumpers, a vest your mother posted and a pair of socks on your hands. The local man on the boundary\'s in a T-shirt. "Bit close," he says.',
    options: [
      { t: 'Add a third jumper', fx: { energy: 1, attr: { MEN: 0.2 } }, out: "You can't bend your arms, and you catch one between your elbows." },
      { t: 'Take one off, on principle', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.3 }, form: 1 }, out: "He nods. You can't feel your ears until Thursday." },
        { p: 0.4, fx: { energy: -2 }, out: "He nods. By tea you can't hold a ball, a cup or a conversation." } ] },
    ] },
  { id: 'tr-en-paper', icon: '📰', title: 'Sixteen pages about your haircut', who: 'any', lv: ['test'], at: ['ENG'],
    text: 'The back page is you. They have a former hairdresser on page nine, "explaining". Your nan has rung to ask if you\'re all right.',
    options: [
      { t: 'Get it cut shorter', fx: { fame: 1, attr: { MEN: 0.3 }, energy: -1 }, out: 'Seventeen pages.' },
      { t: 'Read out page nine at breakfast', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "{mate} does the voices. No one's laughed like this since the plane." },
    ] },
  { id: 'tr-en-brass', icon: '🎺', title: 'The trumpet knows your middle name', who: 'any', lv: ['test'], at: ['ENG'],
    text: "The travelling singers have been doing their research. There's a new song, in four parts, and it rhymes your middle name with something you'd rather it didn't.",
    options: [
      { t: 'Conduct it', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1, energy: -1 }, out: 'They stand up as one man. They have a verse about the conducting by tea.' },
      { t: 'Get your head down and shut them up', roll: [
        { p: 0.55, fx: { form: 1 }, out: "You do, for a bit. It's a very quiet, very happy half hour." },
        { p: 0.45, fx: { form: -1 }, out: "You're out, and there's a verse for that. They'd had it ready." } ] },
    ] },
  { id: 'tr-en-duke', icon: '🍒', title: 'A cloud came over at lunch', who: 'pace', lv: ['test'], at: ['ENG'],
    text: "All morning the ball went as straight as a ruler. Then the sky went grey during the pudding. Now it's going round corners, and the batters are looking at each other like men on a boat.",
    options: [
      { t: 'Fuller. Fuller than that', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.6 }, form: { bowl: 0.04, n: 1 } }, out: "You go for eight fours and get five wickets, and nobody's thinking about the fours." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: "It stops swinging as the pudding goes down. You're bowling half-volleys in the sunshine." } ] },
      { t: 'Keep it tight and let it do the work', fx: { attr: { BOWL: 0.4 }, bias: 0.2, energy: -1 }, out: "They play and miss forty-one times. The scorer's put a little star for every one." },
    ] },
  { id: 'tr-en-cab', icon: '🚕', title: "The cabbie's cousin", who: 'any', lv: ['test'], at: ['ENG'],
    text: "Your cab driver's cousin once had a county trial. He's telling you how you'll be got out on Thursday. He's turned right round in his seat to do it.",
    options: [
      { t: "Ask how he'd bowl at you", roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, bias: 0.2 }, out: "He'd go wider on the crease. On Thursday they go wider on the crease." },
        { p: 0.4, fx: { bias: -0.1, energy: -1 }, out: "He'd go wider on the crease, he says, and he goes wide round a bus. It takes an hour and three-quarters." } ] },
      { t: "Ask if he'd watch the road", fx: { energy: 1, bias: -0.2 }, out: '"Same as your problem, mate," he says. "Not watching it on to the bat."' },
    ] },
  { id: 'tr-en-balcony', icon: '🪑', title: 'Nineteen men on a balcony', who: 'any', lv: ['test'], at: ['ENG'],
    text: "The visitors' balcony is a hundred and forty years old, and there's a sign saying that it holds twelve. All of you are out there for the last hour. It's making a noise.",
    options: [
      { t: 'Go in, one of you has to', fx: { attr: { MEN: 0.4 }, bias: 0.1 }, out: "You hear it won through a closed window. It's a good roar, all the same." },
      { t: 'Stay out there with them', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'It holds. There\'s a new sign in the morning, and it says "10".' },
    ] },
  { id: 'tr-en-rain', icon: '🃏', title: 'Day three of the rain', who: 'any', lv: ['test'], at: ['ENG'],
    text: "No play since Thursday. {mate} has beaten everybody at chess, and now he's teaching the bus driver. The physio has built a cathedral out of strapping tape.",
    options: [
      { t: 'Do a hundred catches in the corridor', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.7 } }, out: 'You break a lamp, and a waiter takes a very good one off the rebound.' },
        { p: 0.4, fx: { energy: -1, bias: -0.2 }, out: 'You break a lamp, a mirror and a very old clock. The hotel would like a word with all of you.' } ] },
      { t: 'Join the chess class', fx: { attr: { MEN: 0.5, MAIN: -0.2 }, energy: 1 }, out: "The bus driver mates you in nine moves. He's been driving players about for thirty years, thinking." },
    ] },
  { id: 'tr-sa-altitude', icon: '⛰️', title: 'Six thousand feet up', who: 'any', lv: ['test'], at: ['SA'],
    text: "You ran to the shop. That's all. You're now holding on to a lamp post in Johannesburg, and a small old lady with a dog has stopped to ask if you'd like to sit down.",
    options: [
      { t: 'Do your running up here, every morning', fx: { attr: { FIT: 0.8 }, energy: -1 }, out: "By the Test you can breathe. You overtake the old lady. She's got shorter legs." },
      { t: 'Do your running down there, later', fx: { energy: 1, bias: -0.2 }, out: 'On the first day you take a short single, and you see God.' },
    ] },
  { id: 'tr-sa-bounce', icon: '🎾', title: 'It gets big on you', who: 'bat', lv: ['test'], at: ['SA'],
    text: "A ball on a length has gone past your nose. A second one has gone past the keeper's. The first slip's standing so far back he has a different postcode.",
    options: [
      { t: 'Leave on length, not line', fx: { attr: { BAT: 0.7, MEN: 0.3 }, energy: -1 }, out: 'You let forty go by. They hum, going past. You start to tell one tune from another.' },
      { t: "Cut it whenever there's room", roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 2 } }, out: "It flies. Third man's collecting them from the beer tent." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: "You're caught by the man in the other postcode." } ] },
    ] },
  { id: 'tr-sa-braai', icon: '🔥', title: 'The braai has rules', who: 'any', lv: ['test'], at: ['SA'],
    text: "Their old captain has asked you all round. You reached out to turn over a chop. He's a big man, and he's taken the tongs out of your hand very gently, the way you'd take a gun from a child.",
    options: [
      { t: 'Stand by the fire and keep him company', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: "He tells you how he used to get people like you out. It's three hours. You take notes in the toilet." },
      { t: 'Go and make a salad', roll: [
        { p: 0.6, fx: { energy: 1 }, out: 'It\'s still there, untouched, when you leave. "It was very green," they say.' },
        { p: 0.4, fx: { bias: -0.2 }, out: 'They\'ve put it on the fire. "Ah," says their captain, "now it\'s cooked."' } ] },
    ] },
  { id: 'tr-sa-baboon', icon: '🐾', title: 'Baboon in the kit van', who: 'any', lv: ['test'], at: ['SA'],
    text: "On the road round from Cape Town somebody left the van door open. There's a very large baboon on the front seat, and it's trying on a batting glove. It's found the horn.",
    options: [
      { t: "Wait. It'll get bored", fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: "Forty minutes. It has a go at everybody's bat, and picks {mate}'s." },
      { t: 'Distract it with your lunch', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, fame: 1 }, out: "It takes the lunch and leaves the glove. It's left the seat a long way back." },
        { p: 0.4, fx: { energy: -1 }, out: 'It takes the lunch, the glove, and your shoe.' } ] },
    ] },
  { id: 'tr-sa-reef', icon: '🌅', title: 'The dawn swim', who: 'any', lv: ['test'], at: ['SA'],
    text: "Durban, half past five. The Indian Ocean's as warm as a bath, and the sun is coming up out of it. There's a flag. You can't remember if that's the good one.",
    options: [
      { t: 'Ask someone', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.6 }, energy: 1 }, out: "It's the good one. You float on your back, and there's not a thought in your head until seven." },
        { p: 0.3, fx: { energy: -1 }, out: "It's the other one. You're back on the sand very fast, and a man with a whistle's talking to you." } ] },
      { t: 'Watch it from the wall with a coffee', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "Half the opposition's out there. {rival} can't swim, it turns out. He's got armbands." },
    ] },
  { id: 'tr-sa-quick', icon: '🦏', title: 'Off thirty paces', who: 'any', lv: ['test'], at: ['SA'],
    text: "He's nineteen, he's six foot six, and he learnt to bowl by throwing mealies at crows. He's just hit the sightscreen on the full. It was a bouncer.",
    options: [
      { t: 'Watch his wrist, not his face', fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: 'You duck four and hit one. "Good shot," he says, very nicely. He\'s running in from further back.' },
      { t: 'Ask him about the crows', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: 'He loves talking about the crows. He bowls you a full one, out of friendship.' },
        { p: 0.4, fx: { form: -1 }, out: 'He loves talking about the crows. He shows you, next ball, how he used to get them.' } ] },
    ] },
  { id: 'tr-sa-robot', icon: '🚦', title: '"Left at the robot"', who: 'any', lv: ['test'], at: ['SA'],
    text: '"Left at the robot," they told you. You\'ve driven up and down this road for twenty minutes, and you\'ve not seen a robot. You\'re due at the toss.',
    options: [
      { t: 'Ask again', fx: { attr: { MEN: 0.3 }, bias: 0.1, energy: -1 }, out: "It's a traffic light. You've been through it fifteen times. Twice it was red." },
      { t: 'Follow a car with a cricket bat in the back', roll: [
        { p: 0.6, fx: { form: 1 }, out: "It takes you to the ground, by the short way. It's the umpire." },
        { p: 0.4, fx: { bias: -0.2, attr: { MEN: 0.4 } }, out: "You're at an under-tens game. It's a very good one. They've asked you to stay for tea." } ] },
    ] },
  { id: 'tr-sa-series', icon: '🧗', title: 'Up the flat-topped mountain', who: 'any', lv: ['test'], at: ['SA'],
    text: "The whole squad's been told to walk up it. There's a cable car. It goes over your heads every ten minutes, and in it, waving, there's the coaching staff.",
    options: [
      { t: 'Walk, and beat them down', roll: [
        { p: 0.65, fx: { attr: { FIT: 0.7, MEN: 0.3 }, energy: -1 }, out: "You're at the bottom with an ice cream when they come out. You don't say a thing." },
        { p: 0.35, fx: { inj: 1 }, out: 'You beat them down. You did the last bit on your back.' } ] },
      { t: 'Hide behind a rock, then get the cable car', fx: { energy: 1, bias: -0.2 }, out: 'The coach is in it. He moves up to make you some room.' },
    ] },
  { id: 'tr-nz-wind', icon: '🌬️', title: 'Wellington', who: 'any', lv: ['test'], at: ['NZ'],
    text: "The bails have blown off twelve times. They've got heavy ones, and those have gone too. A seagull's been trying to get to square leg since Thursday, and it's still at mid-on.",
    options: [
      { t: 'Bowl, bat and field leaning over', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.4, MAIN: 0.4 } }, out: 'When it drops, on day four, all twenty-two of you fall over.' },
        { p: 0.4, fx: { form: -1 }, out: "It drops as the bowler lets go. You're bowled by a straight one, leaning on nothing." } ] },
      { t: 'Bet {mate} an ice cream on the seagull', fx: { attr: { MEN: 0.5 } }, out: "It gets there at tea. The whole bank stands up to cheer. It's blown straight back." },
    ] },
  { id: 'tr-nz-green', icon: '🟢', title: "Which one's the pitch?", who: 'any', lv: ['test'], at: ['NZ'],
    text: 'You went out to look at the wicket, and you couldn\'t find it. The groundsman came over to help. He couldn\'t find it either. "It\'s one of these," he said.',
    options: [
      { t: 'Prepare to play and miss', fx: { attr: { MAIN: 0.6 } }, out: "The best anybody makes is 31. It's yours, or you got him. It's worth a hundred." },
      { t: 'Win the toss and bowl first, and pray', roll: [
        { p: 0.5, fx: { form: 1 }, out: "It's 20 for 5 at drinks. They bowl after lunch, mind you, and it hasn't gone any browner." },
        { p: 0.5, fx: { form: -1 }, out: 'You win the toss and they\'re 200 for 1. It only looked green. "It does that," he says.' } ] },
    ] },
  { id: 'tr-nz-bank', icon: '🌳', title: 'The grass bank', who: 'any', lv: ['test'], at: ['NZ'],
    text: "This ground has no stand, only a hill with trees and rugs and babies on it. After an hour at deep square, you've been handed one of the babies.",
    options: [
      { t: 'Hold the baby', fx: { attr: { MEN: 0.6 }, fame: 1, energy: -1 }, out: "You go in with the walking bowler, and it comes with you. It's taken off you at the end of the over, asleep." },
      { t: 'Give it back and concentrate', fx: { attr: { FLD: 0.4 }, form: 1 }, out: "You take a catch. The baby claps. It's the first time it's done it, its mum says." },
    ] },
  { id: 'tr-nz-hot', icon: '🥚', title: 'Boiling mud', who: 'any', lv: ['test'], at: ['NZ'],
    text: "On your day off the team's been taken to see some mud. It boils. It smells like the kit van. {mate} has bent over it for a photo, and he's dropped his phone in.",
    options: [
      { t: 'Sit in the hot pool till you go wrinkly', fx: { energy: 2, attr: { FIT: -0.1 } }, out: "You can't hold a bat until Tuesday, but you've never been so relaxed about it." },
      { t: 'Help him say goodbye to the phone', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: 'Everybody says a few words. A bubble comes up.' },
        { p: 0.4, fx: { bias: -0.2 }, out: "A bubble comes up. It's got {mate}'s glasses in it as well." } ] },
    ] },
  { id: 'tr-nz-nice', icon: '🙂', title: 'Too polite to sledge', who: 'any', lv: ['test'], at: ['NZ'],
    text: "They're so nice. Second slip has told you it was a very good leave. The keeper's asked after your sister, by name. You've been out there an hour, and you're about to be bowled.",
    options: [
      { t: 'Be horrible to one of them', roll: [
        { p: 0.6, fx: { bias: -0.1, form: 1 }, out: '"Fair enough," he says. You feel terrible. You hit the next one for four, crying a bit.' },
        { p: 0.4, fx: { form: -1 }, out: '"Fair enough," he says. The bowler had been holding something back. He isn\'t now.' } ] },
      { t: 'Be nicer than they are', fx: { attr: { MEN: 0.6 } }, out: 'It goes on for five days. There are gifts.' },
    ] },
  { id: 'tr-nz-sheepdog', icon: '🐕', title: 'The dog trials', who: 'any', lv: ['test'], at: ['NZ'],
    text: "You're the guests of honour at a sheepdog trial. A dog called Kev has put four sheep in a pen in fifty seconds without raising his voice. The captain's writing it down.",
    options: [
      { t: 'Study Kev', fx: { attr: { FLD: 0.7 }, energy: -1 }, out: "It's all angles. You run two batters into the same end on Thursday, and you never raise your voice." },
      { t: 'Have a go with the whistle', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.5 } }, out: "You have the sheep in the car park. Kev won't look at you." },
        { p: 0.3, fx: { inj: 1 }, out: 'You blow the wrong one. They all come to you.' } ] },
    ] },
  { id: 'tr-nz-wobble', icon: '🌀', title: 'Seaming out of nowhere', who: 'bowl', lv: ['test'], at: ['NZ'],
    text: "Their medium-pacer's bowling at the speed of a bicycle and he has four. You're quicker, or you spin it more, and you've got none. He's come over at lunch, and he's asked if you'd like to see how.",
    options: [
      { t: 'Let him show you', fx: { attr: { BOWL: 0.8, MEN: -0.1 } }, out: '"Just hit the seam," he says. That\'s his whole secret. It takes you two hours to do it once.' },
      { t: "Say thanks, you'll work it out", roll: [
        { p: 0.5, fx: { attr: { BOWL: 0.4 }, form: 1 }, out: 'You do, by tea. He gives you a thumbs up from slip.' },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 } }, out: "You don't. He's got six by tea, and he gives you a sad little wave from slip." } ] },
    ] },
  { id: 'tr-nz-earth', icon: '🫨', title: "The sightscreen's moving", who: 'any', lv: ['test'], at: ['NZ'],
    text: 'You pulled out, because the sightscreen was wobbling. So\'s the scoreboard. So are you. Nobody else has so much as looked up. "Only a little one," says gully.',
    options: [
      { t: "Carry on as if you'd known", fx: { attr: { MEN: 0.6 } }, out: 'You\'re shaking for a while after it\'s stopped. "See," he says, "now you\'re moving about."' },
      { t: 'Get under a table', fx: { attr: { MEN: 0.3, MAIN: -0.2 }, energy: 1 }, out: "It's the lunch table. You might as well have the lunch." },
    ] },
  { id: 'tr-pk-reverse', icon: '🌪️', title: 'Fifty overs old, and hooping', who: 'any', lv: ['test'], at: ['PAK'],
    text: "For fifty overs the ball's been dead: scuffed, brown, and dry on the one side. Now it's going late, and big, and the wrong way, at your toes. The crowd had been waiting. They all sit forward.",
    options: [
      { t: 'Bat out of the crease, bowl at the boots', roll: [
        { p: 0.55, fx: { attr: { MAIN: 0.6 } }, out: "It's a matter of being there before the ball does. You get there, more often than not." },
        { p: 0.45, fx: { form: -1, energy: -1 }, out: "You get there, and the ball's already been. The big toe's going to be black till March." } ] },
      { t: 'Ask their old master at breakfast', fx: { attr: { MAIN: 0.8 }, energy: -1 }, out: "He does it with an orange. There's juice all up the wall. You've got it, though." },
    ] },
  { id: 'tr-pk-tea', icon: '🍵', title: 'No such thing as one cup', who: 'any', lv: ['test'], at: ['PAK'],
    text: "You stopped to ask a shopkeeper in Lahore the way back to the hotel. That was two hours ago. You've had four teas, met three uncles, and you've been measured for a waistcoat.",
    options: [
      { t: 'Stay for the fifth', fx: { attr: { MEN: 0.7 } }, out: "He walks you to the hotel himself. He won't take any money. The waistcoat's there on Friday." },
      { t: "Say you're late for practice", fx: { energy: 1, bias: -0.2 }, out: 'He shuts up the shop and comes with you. He bowls quite a good leg break.' },
    ] },
  { id: 'tr-pk-tapeball', icon: '🩹', title: 'Tape-ball at two in the morning', who: 'any', lv: ['test'], at: ['PAK'],
    text: "A road's been closed for a cricket match. It's two in the morning. The ball's a tennis ball wound with white tape, and there's a boy making it swing both ways in the headlights.",
    options: [
      { t: 'Bat', roll: [
        { p: 0.4, fx: { attr: { MEN: 0.5 }, fame: 1 }, out: "You hit it over a roundabout. You're carried to the roundabout." },
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: "He yorks you, twice. He's a baker, and he has to be at work in two hours." } ] },
      { t: 'Ask him how', fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: '"Fast arm," he says, and he shows you, slow.' },
    ] },
  { id: 'tr-pk-flat', icon: '🛣️', title: 'Six hundred plays six hundred', who: 'any', lv: ['test'], at: ['PAK'],
    text: "This may be the flattest pitch in the world. There's been one wicket since Friday, and that was a run-out, and it was an accident. The bowlers have started to talk to the ball.",
    options: [
      { t: "Get your share while it's going", roll: [
        { p: 0.6, fx: { form: 2, energy: -1 }, out: "Even the nightwatchman makes sixty. He's had it framed." },
        { p: 0.4, fx: { form: -1 }, out: "It's the best pitch in the world. You're run out, or you've got none for 140. It's quite an achievement." } ] },
      { t: "Try something no one's tried", fx: { attr: { MAIN: 0.6 } }, out: "It doesn't work. You've found four new things that don't work, and one that very nearly did." },
    ] },
  { id: 'tr-pk-mango', icon: '🥭', title: 'A crate of mangoes', who: 'any', lv: ['test'], at: ['PAK'],
    text: "A farmer's driven through the night from Multan with a crate of mangoes for the team. They're so good the room's gone quiet. {mate} is in the shower eating his, in his pads.",
    options: [
      { t: 'Go down and thank the man', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "He asks for nothing. He'd like to know what you thought of the third one from the left." },
      { t: 'Eat four', roll: [
        { p: 0.6, fx: { energy: 1, attr: { FIT: -0.2 } }, out: "You're sticky to the elbows. It's the best net you've ever missed." },
        { p: 0.4, fx: { energy: -2 }, out: 'The fourth one was from Tuesday.' } ] },
    ] },
  { id: 'tr-pk-kites', icon: '🪁', title: 'Roof level', who: 'any', lv: ['test'], at: ['PAK'],
    text: "From the hotel roof there's nothing to see but other roofs and, over every one of them, a kite. A boy across the way has waved, and he has a spare one. He's thrown you the string.",
    options: [
      { t: 'Fly it', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "He cuts yours down in about a minute. He's laughing so much he has to hold the chimney." },
      { t: 'Hold his while he has his dinner', fx: { attr: { MEN: 0.5, MAIN: -0.2 }, energy: 1 }, out: "You're in charge of the sky for twenty minutes." },
    ] },
  { id: 'tr-pk-welcome', icon: '🌹', title: 'Rose petals', who: 'any', lv: ['test'], at: ['PAK'],
    text: "A rope of roses goes round your neck, and the road outside the airport is full of people. A man's holding up a sign, and it says WELCOME BACK. You've never been here before.",
    options: [
      { t: 'Shake every hand that you can reach', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: '"It\'s for the team that didn\'t come," he tells you, "when I was a boy. I kept the sign."' },
      { t: 'Get on the bus, and wave till your arm drops off', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1, energy: -1 }, out: 'They run beside you for a mile.' },
    ] },
  { id: 'tr-sl-humid', icon: '💦', title: 'Four shirts before lunch', who: 'any', lv: ['test'], at: ['SL'],
    text: "In Colombo you don't sweat, you leak. You've been through four shirts. The twelfth man has a clothes line up behind the dugout, and none of it's dry, and none of it ever will be.",
    options: [
      { t: 'Salt, water, salt, water', fx: { attr: { FIT: 0.5 }, energy: 1 }, out: "It's disgusting. You're the only one who can still make a fist by tea." },
      { t: 'Get it over with and bat or bowl fast', roll: [
        { p: 0.6, fx: { form: 1, energy: -2 }, out: 'It was brilliant, while there was some of you left.' },
        { p: 0.4, fx: { energy: -2, form: -1 }, out: "There wasn't very much of you left by eleven o'clock." } ] },
    ] },
  { id: 'tr-sl-elephant', icon: '🐘', title: 'Elephant on the road', who: 'any', lv: ['test'], at: ['SL'],
    text: "The team bus has stopped for an elephant. It's come round to your window. It's very slowly put its trunk in, and gone through all your pockets, and taken a banana that you'd forgotten about.",
    options: [
      { t: 'Keep absolutely still', fx: { attr: { MEN: 0.6 } }, out: "It pats you on the head. You're allowed to go." },
      { t: 'Give it the rest of the bunch', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, fame: 1 }, out: "It's still walking alongside at the next village. The driver says you have to say goodbye properly." },
        { p: 0.4, fx: { energy: -1 }, out: "It wants the next bunch too. You're there till dark, and the driver's run out of things to feed it." } ] },
    ] },
  { id: 'tr-sl-fort', icon: '🏰', title: 'Watching for nothing from the wall', who: 'any', lv: ['test'], at: ['SL'],
    text: "At this ground you can stand up on the old fort and see it all for free, with the sea behind you. Half the island's up there. When you go out to deep midwicket they give you the score.",
    options: [
      { t: 'Talk to them between balls', fx: { attr: { MEN: 0.6 } }, out: "They tell you what the bowler's going to do. They're right. You've got a very good seat as well." },
      { t: 'Keep your eyes on the game', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.4 }, form: 1 }, out: '"He\'s got no manners," says the wall, "but he\'s got a good arm."' },
        { p: 0.4, fx: { form: -1 }, out: '"He\'s dropped it!" says the wall, before you have.' } ] },
    ] },
  { id: 'tr-sl-papare', icon: '🥁', title: "The band doesn't stop", who: 'any', lv: ['test'], at: ['SL'],
    text: "The brass band in the stand has been playing since the toss. It's been the same tune. It's a very good tune. Your feet are doing it on their own.",
    options: [
      { t: 'Go with it', roll: [
        { p: 0.6, fx: { form: 1, attr: { MEN: 0.2, MAIN: 0.2 } }, out: "You've never timed the ball so well. You're in four-four." },
        { p: 0.4, fx: { form: -1 }, out: 'They change the tune just as he lets go of the ball.' } ] },
      { t: 'Earplugs', fx: { attr: { MAIN: 0.4 }, energy: -1 }, out: "You can't hear the call either. You and {mate} have a chat about that in mid-pitch, at some length." },
    ] },
  { id: 'tr-sl-mystery', icon: '🎩', title: 'Three spinners, none in the book', who: 'bat', lv: ['test'], at: ['SL'],
    text: "One flicks it with his thumb. One flicks it with a finger you hadn't known did anything. The third does something behind his back. The analyst has stopped the video, and he's put his coat on.",
    options: [
      { t: 'Forget the hand. Play the ball', roll: [
        { p: 0.5, fx: { attr: { BAT: 0.7 } }, out: "You've no idea what any of them are. You make a hundred and four, and you've still got no idea." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: "You've no idea what any of them are. You make 4, and you've still got no idea." } ] },
      { t: 'Find some local boys who can copy it', fx: { attr: { BAT: 0.5, MEN: 0.4 } }, out: 'There are twenty of them, aged about twelve. They get you out sixteen times. You pay in ice creams.' },
    ] },
  { id: 'tr-sl-curry', icon: '🌶️', title: '"Not spicy, sir"', who: 'any', lv: ['test'], at: ['SL'],
    text: "The waiter says it isn't spicy. He's very kind and he's quite sure. {mate} had a spoonful a moment ago, and he's gone out on to the balcony, and we can hear him breathing.",
    options: [
      { t: 'Finish the bowl', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: "You can see through time. The kitchen has come out to watch, and they're clapping." },
        { p: 0.4, fx: { energy: -2 }, out: "You finish the bowl. It's not finished with you." } ] },
      { t: 'Rice. Just the rice', fx: { energy: 1, attr: { MAIN: -0.2 } }, out: "It's the rice that was spicy." },
    ] },
  { id: 'tr-sl-tuktuk', icon: '🛺', title: 'Race to the ground', who: 'any', lv: ['test'], at: ['SL'],
    text: "Six of you, three tuk-tuks, one ground. The drivers have shaken hands. They've taken their hats off. You see now that this was going on for years before you came along.",
    options: [
      { t: '"Faster"', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.5 }, form: 1 }, out: "You win by a length. Your driver's crying. You're made godfather to something." },
        { p: 0.5, fx: { bias: -0.2, attr: { MEN: 0.4 } }, out: "You take the short cut through the fish market. You come in third, and there's a fish." } ] },
      { t: '"No hurry at all"', fx: { energy: 1 }, out: "He's so hurt he goes at walking pace. You're late, and you've seen every temple." },
    ] },
  { id: 'tr-sl-catch', icon: '🎣', title: 'The men on the poles', who: 'any', lv: ['test'], at: ['SL'],
    text: 'At dawn there are fishermen on stilts in the surf, one to a pole, quite still. One of them has pointed at an empty pole and then at you.',
    options: [
      { t: 'Get up there', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.3, MAIN: 0.3, FIT: 0.2 } }, out: "An hour. You catch nothing. You've never concentrated like it in your life, and it's still there on Thursday." },
        { p: 0.4, fx: { energy: -1 }, out: "You're up there for a minute and a half. You catch a cold." } ] },
      { t: 'Watch from the beach', fx: { attr: { MEN: 0.4 }, energy: 1 }, out: "They don't move. It's the best batting you've ever seen." },
    ] },
  { id: 'tr-wi-music', icon: '🔊', title: 'The sound system is at mid-off', who: 'any', lv: ['test'], at: ['WI'],
    text: 'On the boundary is a wall of speakers the size of a house. It goes off between balls. Your ribs are moving. The fielding side has all come in dancing and so, you see, has your umpire.',
    options: [
      { t: 'Dance', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1 }, out: "You can't. You really can't. They love you for it from here to the airport." },
        { p: 0.3, fx: { energy: -2 }, out: "It's the last bit, where you all go down and come up. You go down." } ] },
      { t: 'Time it, and be ready when it stops', fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: "It's four bars and then the ball. You've never been so ready for anything." },
    ] },
  { id: 'tr-wi-beach', icon: '🏖️', title: 'Cricket in the sea', who: 'any', lv: ['test'], at: ['WI'],
    text: "The stumps are at the tide line. In the shallows is out, a boat's six, and there's a man of seventy bowling very quick from the direction of Barbados.",
    options: [
      { t: "Bat till you're out", fx: { attr: { MAIN: 0.5, MEN: 0.4 }, energy: -1 }, out: "You're out when the wicket's washed away. It's not in the Laws, but nobody argues." },
      { t: 'Field in the deep. The actual deep', roll: [
        { p: 0.65, fx: { attr: { FLD: 0.6 }, energy: -1 }, out: "You take one going under. They pull you out by the hair, and the ball's still in your hand." },
        { p: 0.35, fx: { energy: -2 }, out: "They pull you out by the hair, and the ball's on its way to Barbados." } ] },
    ] },
  { id: 'tr-wi-fourquicks', icon: '🔥', title: 'Four tall men', who: 'bat', lv: ['test'], at: ['WI'],
    text: "They've brought back the old plan. Four very quick bowlers. When one's tired, there's another, and he's been sitting down. Someone's father has shaken your hand and told you he'd be praying.",
    options: [
      { t: 'Get right behind every one', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.6, MEN: 0.5 }, energy: -1 }, out: "You have a bruise in the shape of a map. You've also got 80. The father wants you to meet his daughter's choir." },
        { p: 0.4, fx: { energy: -2, form: { bat: 0.06, n: 1 } }, out: "You get right behind them. You're off to the hospital in the father's car. He's still praying." } ] },
      { t: 'Ride the bounce and go up over slip', roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 2 }, fame: 1 }, out: "They're flying over the rope, and every one is a coat of paint from being a disaster." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: 'And that one was the disaster.' } ] },
    ] },
  { id: 'tr-wi-islandtime', icon: '⏰', title: 'Soon come', who: 'any', lv: ['test'], at: ['WI'],
    text: "The bus is coming soon. It was coming soon at nine. It's now twenty to eleven, and the driver's cousin has brought you all some breadfruit so that you'd have something to do.",
    options: [
      { t: 'Jog there, all of you, in your whites', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.5, MEN: 0.2, MAIN: 0.2 } }, out: 'The bus catches you up at the gate. "Soon come," says the driver.' },
        { p: 0.4, fx: { energy: -2 }, out: "It's further than it looks on the map. The bus goes by you, soon." } ] },
      { t: 'Eat the breadfruit', fx: { attr: { MEN: 0.5 }, energy: 1 }, out: 'The umpires were on the same bus.' },
    ] },
  { id: 'tr-wi-market', icon: '🥥', title: 'The coconut man coaches', who: 'any', lv: ['test'], at: ['WI'],
    text: 'A man selling coconuts outside the ground takes the tops off with a cutlass, and he does it without looking. "Your trouble," he says, "is you look too hard." Whack.',
    options: [
      { t: 'Have a coconut and a lesson', roll: [
        { p: 0.65, fx: { attr: { MAIN: 0.7 } }, out: '"Loose. Loose!" He makes you hold the cutlass like you\'d hold a bird. You don\'t lose any fingers.' },
        { p: 0.35, fx: { form: -1 }, out: "You're so loose on the Saturday that the bat goes to midwicket." } ] },
      { t: 'Just the coconut', fx: { energy: 1 }, out: 'He\'s shouting it from the stand on Saturday. "LOOSE!" You\'re out, and you were tight as a drum.' },
    ] },
  { id: 'tr-wi-greats', icon: '👑', title: 'The four chairs', who: 'any', lv: ['test'], at: ['WI'],
    text: "Under the tree at the back of the pavilion there are four plastic chairs, and four very old men. Everyone who goes past them takes his hat off. One of them's looking at your boots.",
    options: [
      { t: 'Go and sit on the grass', fx: { attr: { MEN: 0.8 } }, out: "They talk about a match in 1961. You're there until it's dark. Nobody mentions that you've sat down." },
      { t: 'Take your hat off, and keep walking', fx: { attr: { MEN: 0.3 }, form: 1, energy: -1 }, out: '"Good shoulders," says one of them. You walk into a door.' },
    ] },
  { id: 'tr-wi-lowslow', icon: '🐢', title: "It's keeping lower every day", who: 'any', lv: ['test'], at: ['WI'],
    text: "Once, this pitch frightened people. Now it's like bowling on a rug. The slips have come so far up that they're having a conversation with the bowler.",
    options: [
      { t: 'Straight, and at the stumps, all day', fx: { attr: { MAIN: 0.4 }, form: 1, energy: -1 }, out: "Nine of them go bowled or leg-before. The slips haven't touched the ball since Tuesday." },
      { t: "Bat on the front foot and don't ever leave it", fx: { attr: { MAIN: 0.4, MEN: 0.4 } }, out: "You're there for six hours. It's not pretty. It's not out." },
    ] },
  { id: 'tr-wi-rum', icon: '🎉', title: 'The cricket and the party', who: 'any', lv: ['test'], at: ['WI'],
    text: "One stand here has a swimming pool in it. They have a DJ and a man dressed as a lobster. Someone's just asked, at the top of his voice, who's winning. He's asked you, and you're at fine leg.",
    options: [
      { t: 'Tell him', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: '"Who?" he says. He puts a lei on you. You take a catch with it on.' },
        { p: 0.4, fx: { form: -1 }, out: "You're still telling him when it goes past you for four." } ] },
      { t: 'Point at the scoreboard', fx: { attr: { FLD: 0.3 }, form: 1, energy: -1 }, out: "The lobster's been keeping score. He's got you down for one drop, and he's very fair about it." },
    ] },
  { id: 'tr-bg-sound', icon: '🐅', title: 'Mirpur after tea', who: 'any', lv: ['test'], at: ['BAN'],
    text: "At lunch it was a cricket ground. A wicket's gone down, and then another, and now it's like being inside a drum. A man is running round the top tier in a full tiger suit.",
    options: [
      { t: 'Slow everything down', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.3, MAIN: 0.2 }, bias: 0.2 }, out: "You do up both your boots. You do them again. By the time you've finished, the drum's got tired." },
        { p: 0.35, fx: { bias: -0.2 }, out: "You do up both your boots. The umpire's warned you for it. The drum hasn't got tired at all." } ] },
      { t: "Go at them while it's loud", roll: [
        { p: 0.5, fx: { form: 2 }, out: 'You can hear the tiger sit down.' },
        { p: 0.5, fx: { form: -1, attr: { MEN: 0.3 } }, out: 'The tiger does another lap.' } ] },
    ] },
  { id: 'tr-bg-traffic', icon: '🚌', title: 'Ten kilometres, three hours', who: 'any', lv: ['test'], at: ['BAN'],
    text: "The hotel's ten kilometres from the ground in Dhaka. That's three hours, if you have a police escort. You have a police escort. He's on a bicycle, and he's asleep.",
    options: [
      { t: 'Learn to sleep standing up', fx: { energy: 1, attr: { MEN: 0.2, MAIN: 0.2 }, bias: -0.2 }, out: "It's a life skill. You use it at gully." },
      { t: 'Get off and walk', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.5, MEN: 0.5 } }, out: 'You have two hundred people with you by the second bridge, and somebody has given you a chicken.' },
        { p: 0.4, fx: { energy: -2 }, out: "Four hours. You're overtaken by the bus, the policeman, and the chicken." } ] },
    ] },
  { id: 'tr-bg-spin', icon: '🌀', title: "They've opened with a spinner", who: 'bat', lv: ['test'], at: ['BAN'],
    text: "The new ball's gone to a left-arm spinner. So has the other end. There's not a fast bowler in the side. There's one short leg, and a silly point, and a man so close you can smell his chewing gum.",
    options: [
      { t: 'Sweep. Hard, and early', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.6 }, form: { bat: -0.05, n: 1 } }, out: 'The chewing gum goes back to a normal distance.' },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "You sweep the first one hard and early, straight on to the man with the chewing gum. He's caught it." } ] },
      { t: 'Smother it, all morning', fx: { attr: { BAT: 0.6, MEN: 0.3 }, energy: -1 }, out: "It's nine runs before lunch. He gives you a bit of the gum." },
    ] },
  { id: 'tr-bg-river', icon: '🚤', title: 'A net on the ferry', who: 'any', lv: ['test'], at: ['BAN'],
    text: "You're going to the next Test by river. It's a night and a day. {mate} has worked out that the lower deck's exactly twenty-two yards long, and there's a man with a load of fishing net.",
    options: [
      { t: 'Set it up', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.6 } }, out: 'The ball swings with the river. You lose eighteen over the side. A boy in a canoe brings back ten.' },
        { p: 0.4, fx: { energy: -1 }, out: 'The ball swings with the river. So does {mate}. You fish them both out.' } ] },
      { t: 'Sit on the roof and look at it all', fx: { attr: { MEN: 0.7, MAIN: -0.2 }, energy: 1 }, out: "Green, and water, and more green. It's the first time you've been quiet since the airport." },
    ] },
  { id: 'tr-bg-school', icon: '🏫', title: 'Eight hundred children', who: 'any', lv: ['test'], at: ['BAN'],
    text: "You were asked to visit a school. All eight hundred are out in the yard, in lines, and they know your averages. They've learnt your anthem. It has a second verse, it turns out.",
    options: [
      { t: 'Sing it with them', fx: { attr: { MEN: 0.7 }, fame: 1, energy: -1 }, out: "You don't know the second verse. They do. They slow down for you." },
      { t: 'Bowl a ball to every one of them', fx: { attr: { MEN: 0.6 }, energy: -2 }, out: "It takes until dark. The last one's a girl with one shoe, and she hits you back over your head." },
    ] },
  { id: 'tr-bg-fans', icon: '📸', title: 'The hotel corridor', who: 'any', lv: ['test'], at: ['BAN'],
    text: "You opened the door of your room to put out a tray. There are nineteen people in the corridor, and they've brought their nan. They've been very quiet, they say, because you were sleeping.",
    options: [
      { t: 'Come out in your pyjamas and do the lot', fx: { attr: { MEN: 0.5 }, fame: 1, energy: -1 }, out: "The nan goes last. She holds your face in both hands and tells you something. You'd give a lot to know what." },
      { t: 'Sign the tray', fx: { energy: 1, attr: { MEN: 0.2 } }, out: "It's in a glass case now, in Sylhet." },
    ] },
  { id: 'tr-bg-lowbounce', icon: '🪨', title: 'The one that ran along the floor', who: 'any', lv: ['test'], at: ['BAN'],
    text: "Third day, and one pitched on a length has gone under everything, like a mouse. The batter's still in his shot. The bowler hasn't liked to appeal. He's looking at it as if it had said something.",
    options: [
      { t: 'Work out where that spot is', fx: { attr: { MAIN: 0.4 }, bias: 0.2, energy: -1 }, out: "You drop it on a hanky for an hour. You get it twice, and that's two wickets." },
      { t: 'Never play across the line again', fx: { attr: { MAIN: 0.6 } }, out: 'You have a very straight bat now. You eat soup with it.' },
    ] },
  { id: 'tr-bg-monsoon', icon: '🌊', title: 'The outfield has fish in it', who: 'any', lv: ['test'], at: ['BAN'],
    text: "It's rained since the anthems. There's a boy in a boat at long-off. He says he has two already, and one's this big. The match referee would like to have a look at four o'clock.",
    options: [
      { t: 'Hire the other boat', fx: { attr: { MEN: 0.6, MAIN: -0.2 }, energy: 1 }, out: "You go out past extra cover. {mate} catches a boot, and it's his own." },
      { t: 'Stay ready, in case', fx: { bias: 0.2, attr: { MAIN: 0.2 } }, out: "At four o'clock the referee goes out in waders. He comes back without one." },
    ] },
  { id: 'tr-zw-elephants', icon: '🐘', title: 'Play held up: hippo', who: 'any', lv: ['test'], at: ['ZIM'],
    text: "A hippo has come up from the river on to the practice ground's outfield. The groundsman says to leave her alone, because she knows where she's going, and she's called Beatrice.",
    options: [
      { t: 'Practise at the other end', fx: { attr: { MAIN: 0.4, MEN: 0.3 } }, out: "You've never had your mind on the ball so well with your back to something." },
      { t: 'Fielding practice, at a run, toward the bus', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.5 } }, out: "There's no record of anyone going faster. {mate} went through a window." },
        { p: 0.4, fx: { inj: 1 }, out: '{mate} went through the window. You went for the same one.' } ] },
    ] },
  { id: 'tr-zw-crowd', icon: '🎶', title: 'Castle Corner is singing', who: 'any', lv: ['test'], at: ['ZIM'],
    text: "In Harare there's a corner of the ground where they sing from the first ball to the last, in harmony. They're three down and they're singing. They're nine down, and now there's a descant.",
    options: [
      { t: 'Learn the chorus', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.6 } }, out: 'You come in a third below, from fine leg. They stop, and point at you, and then they start again in your key.' },
        { p: 0.3, fx: { form: -1 }, out: "You're a beat behind on the chorus and two behind on the ball." } ] },
      { t: 'Take the last wicket gently', fx: { form: 1 }, out: "They sing the winning side off too. It'd be rude not to, they say." },
    ] },
  { id: 'tr-zw-falls', icon: '🌈', title: 'The falls', who: 'any', lv: ['test'], at: ['ZIM'],
    text: "You could hear it from the bus. You're all standing on the edge in borrowed raincoats, soaked, and {mate}, who's never been quiet in his life, has got his mouth open and there's nothing coming out.",
    options: [
      { t: 'Stay till they come to fetch you', fx: { attr: { MEN: 0.9 } }, out: "You've been worrying about your last three innings, or something like that. You can't think what." },
      { t: 'Get everybody in for a photo', fx: { attr: { MEN: 0.5 }, fame: 1, energy: -1 }, out: "You can't see one of you. It's a photo of some water. It's on your mum's wall." },
    ] },
  { id: 'tr-zw-club', icon: '🏚️', title: 'The club with no roof', who: 'any', lv: ['test'], at: ['ZIM'],
    text: "The practice game's at a club where the storm took the roof off the pavilion three years ago. They've swept it. There's a tablecloth, and a jug of flowers, and the sky.",
    options: [
      { t: 'Leave them your spare kit, all of it', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: "The keeper's got no gloves. He puts yours on, and he keeps looking at the backs of them." },
      { t: 'Give the kids a session at tea', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: "They run in barefoot, and one of them's quicker than {mate}. Someone ought to write his name down. You do." },
    ] },
  { id: 'tr-zw-underdog', icon: '🎯', title: "You're meant to win by Wednesday", who: 'any', lv: ['test'], at: ['ZIM'],
    text: "The papers at home have already put the result in. They've not lost a session yet, though. Their off-spinner drives a school bus, and nobody's told him that he's out of his depth.",
    options: [
      { t: 'Play it as if it was the Ashes', fx: { attr: { MAIN: 0.5, MEN: 0.3 } }, out: 'It takes you five days and all of your sweat. You swap shirts with the bus driver.' },
      { t: "Relax. It'll come", roll: [
        { p: 0.5, fx: { form: 1, energy: 1 }, out: 'It does, on the Thursday, with a bit of a scare.' },
        { p: 0.5, fx: { form: -1, attr: { MEN: 0.4 } }, out: "It doesn't. He takes seven. He has the school run in the morning, and he'll be late for it." } ] },
    ] },
  { id: 'tr-zw-bushwalk', icon: '🦁', title: '"Don\'t run"', who: 'any', lv: ['test'], at: ['ZIM'],
    text: "The guide has a rifle, a hat and two rules. The first's don't run. He's telling you all the second when something coughs in the long grass to your left.",
    options: [
      { t: "Don't run", fx: { attr: { MEN: 0.8 } }, out: "It's the longest nine seconds of your life. You've faced quick bowling differently ever since." },
      { t: 'Get behind {mate}', fx: { attr: { MEN: 0.2 }, energy: 1, bias: -0.2 }, out: "He's behind you. You go round and round. The guide says he's not seen that one before." },
    ] },
  { id: 'tr-zw-hail', icon: '⛈️', title: 'A storm you can set a clock by', who: 'any', lv: ['test'], at: ['ZIM'],
    text: "At ten to four, every single day, the sky goes black and it all comes down. By half past, there's steam coming off the grass and everybody's playing again.",
    options: [
      { t: 'Plan the whole innings round ten to four', fx: { attr: { MAIN: 0.6 }, bias: 0.1, energy: -1 }, out: "You're on 60, or you have three, and you walk off at eleven minutes to. The first drop hits your boot." },
      { t: 'Stand out in it', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.7 } }, out: "Half the side comes too. It's as warm as a shower, and as hard as gravel." },
        { p: 0.4, fx: { inj: 1 }, out: "It's as warm as a shower and as hard as gravel, and there's some of it that's as big as an egg." } ] },
    ] },
  { id: 'tr-zw-carving', icon: '🗿', title: 'A stone bat', who: 'any', lv: ['test'], at: ['ZIM'],
    text: "A carver by the road's making you, in green stone. He's seen you on television. He's done your forward defensive and he'd like to know, before he goes on, whether you always do that with your elbow.",
    options: [
      { t: 'Stand for him', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.6 } }, out: "He walks round you, twice. He pushes your elbow up an inch. Stone's got to balance, he says. So have you." },
        { p: 0.4, fx: { form: -1 }, out: "He pushes your elbow up an inch. It stays up. You can't get it down again until about Sunday." } ] },
      { t: 'Buy it as it is, elbow and all', fx: { attr: { MEN: 0.5 } }, out: "It weighs nineteen kilos. It's cost you more than the flight. It's holding a door open at your place." },
    ] }
]);
