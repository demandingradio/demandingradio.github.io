/* Cricboy life events: stateseason */
CB.addLife([
  { id: 'ss-fourteen', icon: '🛫', title: 'Four flights in nine days', who: 'any', lv: ['shield'],
    text: 'Perth, Hobart, Perth, Brisbane. You woke up this morning and rang reception to ask which one it was. "Sir," said the man, "this is your house."',
    options: [
      { t: 'Keep a diary, one line a day', fx: { attr: { MEN: 0.6 } }, out: '"Tuesday. Rain. Good pie." You read it back at the end of the season, and it was a good life.' },
      { t: 'Sleep on every flight', fx: { energy: 1, attr: { MAIN: -0.2 } }, out: "You've not seen a cloud since October. {mate} has drawn on your face over every state in the country." },
    ] },
  { id: 'ss-dukesballs', icon: '🧪', title: "They're trying a new ball", who: 'any', lv: ['shield'],
    text: "The board's testing a ball that's a slightly different red. It does nothing for ten overs, and then it does everything, and then it goes soft like a peach.",
    options: [
      { t: 'Take one home and get to know it', roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.6 } }, out: "You sleep with it on the bedside table. By Friday you know what it's going to do before it does." },
        { p: 0.4, fx: { form: -1 }, out: 'You know it very well by Friday. Then they change to the other one.' } ] },
      { t: 'Fill in the feedback form honestly', fx: { attr: { MEN: 0.4 }, bias: 0.1 }, out: 'Under "Any other comments" you put "peach". They ring you up.' },
    ] },
  { id: 'ss-emptygrand', icon: '🏟️', title: 'Forty-one in a big stadium', who: 'any', lv: ['shield'],
    text: 'Your captain\'s call of "Yours!" comes back off the top deck about two seconds later. There\'s one man up there, right at the top, with a flask. Nobody knows how he got there.',
    options: [
      { t: 'Wave to him after every session', fx: { attr: { MEN: 0.5 } }, out: "On day four he waves back. There's a cheer from the other forty." },
      { t: "Imagine that it's full", fx: { form: 1, energy: -1 }, out: 'You do the roar yourself, under your breath. {mate} at cover has started to join in.' },
    ] },
  { id: 'ss-stategrudge', icon: '🧱', title: 'A grudge from before your time', who: 'any', lv: ['shield'],
    text: "{state} and {opp} haven't had lunch in the same room since a run-out in 1978. No one who's still playing knows what happened. The two tables are set out all the same, thirty metres apart.",
    options: [
      { t: 'Carry your plate across', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.7 }, fame: 1 }, out: 'You could hear a pea drop. {rival} moves his chair up. It turns out that the run-out was fair.' },
        { p: 0.3, fx: { bias: -0.2 }, out: 'You sit down. {rival} picks up his plate, and goes across to yours.' } ] },
      { t: "Stay where you are. It's tradition", fx: { form: 1, bias: 0.1 }, out: "You all have a good long stare over the potato salad. It's a comfort, in its way." },
    ] },
  { id: 'ss-rainrule', icon: '🧮', title: 'Bonus points', who: 'any', lv: ['shield'],
    text: "The scenario is this. If you get 212 by tea and don't lose more than six, and they've not bowled ninety-six overs, then you go second. {mate2} has drawn it on the window in soap.",
    options: [
      { t: 'Get him to explain it once more', fx: { attr: { MAIN: 0.3 }, bias: 0.2 }, out: "You've got it! You've got it completely. It rains." },
      { t: '"Just tell me when to run"', fx: { form: 1 }, out: 'He shouts "Run!" twenty times. You go second. You\'ve no idea how.' },
    ] },
  { id: 'ss-innings-tea', icon: '🫖', title: "The tea lady's last season", who: 'any', lv: ['shield'],
    text: "Forty-four summers she's done it, and she knows what every player since the seventies had on his scone. She's finishing on Friday. She's told everybody that she doesn't want any fuss.",
    options: [
      { t: 'Make a fuss', fx: { attr: { MEN: 0.7 }, bias: 0.1, energy: -1 }, out: 'Both teams in a line from the gate to the urn, with bats up. "Oh, you silly boys," she says, and she can\'t find her hanky.' },
      { t: 'Ask what she remembers about you', fx: { attr: { MEN: 0.6 } }, out: '"Two sugars, and you always said thank you." You\'ve had worse write-ups.' },
    ] },
  { id: 'ss-roadtrip', icon: '🛤️', title: 'Take the car across', who: 'any', lv: ['shield'],
    text: "Everybody else has flown. You and {mate} have got a car, two days, and a paper map with a coffee ring on it that looks very like a lake. You've been driving towards the lake since noon.",
    options: [
      { t: 'Drive through the night', roll: [
        { p: 0.6, fx: { energy: -1, attr: { MEN: 0.6 } }, out: "There's a sky out there that you could fall up into. Neither of you says anything for about two hundred kilometres." },
        { p: 0.4, fx: { energy: -2 }, out: 'A sky you could fall up into. Then a kangaroo, a radiator and a very long walk.' } ] },
      { t: 'Stop at the pub with the big prawn', fx: { attr: { MEN: 0.5, MAIN: -0.2 }, energy: 1 }, out: 'It isn\'t a prawn. "It\'s a yabby," says the whole pub at once.' },
    ] },
  { id: 'ss-sharedsheds', icon: '🚿', title: 'One hot shower', who: 'any', lv: ['shield'],
    text: 'At this ground there\'s a single hot shower. The rest are "refreshing". It goes on wickets and runs, and who\'s got what, and there\'s a committee.',
    options: [
      { t: 'Earn it', roll: [
        { p: 0.6, fx: { form: 1 }, out: 'You take it for ten minutes with the door open, singing.' },
        { p: 0.4, fx: { energy: -1 }, out: 'The hot runs out as you put the soap on. You can hear them all laughing.' } ] },
      { t: 'Give it to the young bloke who was hit', fx: { attr: { MEN: 0.6 } }, out: 'He\'s in there for half an hour. "It\'s my first ever one," he shouts. You go and get refreshed.' },
    ] },
  { id: 'ss-groundsmanbet', icon: '🌦️', title: 'Read this pitch', who: 'any', lv: ['shield'],
    text: 'The groundsman lets nobody walk on it, but he\'s beckoned you over. "Go on, then," he says. "What\'ll it do?" He has his arms folded and he\'s not going to help you.',
    options: [
      { t: '"Seam till lunch, flat till Sunday, then turn"', roll: [
        { p: 0.5, fx: { attr: { MAIN: 0.5 }, bias: 0.3 }, out: 'He unfolds one arm. "You\'ll do," he says.' },
        { p: 0.5, fx: { attr: { MAIN: 0.3, MEN: 0.2 } }, out: "It turns from the first over. He's looking at you from the roller, all day, very happily." } ] },
      { t: '"You tell me"', fx: { attr: { MAIN: 0.5, MEN: 0.3 } }, out: "No one's ever asked him. You're there for an hour and a half. He'd like you to feel the thatch." },
    ] },
  { id: 'ss-legendson', icon: '🧬', title: "The great man's son", who: 'any', lv: ['shield'], age: [20, 36],
    text: 'The new boy in the squad has a very famous surname. Everybody\'s told him about his father today. He\'s said "Yeah, he was" nineteen times. You\'re twentieth in the line.',
    options: [
      { t: 'Ask him what he does', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: 'It\'s like opening a window. "Bit of everything," he says. "I like fielding."' },
      { t: "Ask him if his dad'd come down for a net", fx: { attr: { MAIN: 0.5, MEN: -0.2 } }, out: "He comes. He's marvellous. You see the boy watching from the boundary with his pads on." },
    ] },
  { id: 'ss-interval-quiz', icon: '🧠', title: 'The capital of Mongolia', who: 'any', lv: ['shield'],
    text: "38 degrees, 3 for 340. Your twelfth man has started a quiz through the fence at fine leg. You're on the capital of Mongolia, and the ball's in the air.",
    options: [
      { t: '"Ulaanbaatar!", and catch it', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.5, MEN: 0.2, MAIN: 0.2 } }, out: "Both. There's never been a better moment on that boundary." },
        { p: 0.4, fx: { attr: { MEN: 0.4 }, bias: -0.1 }, out: 'You got the capital.' } ] },
      { t: "Tell him you're busy", fx: { attr: { FLD: 0.4 }, form: 1, energy: -1 }, out: 'He asks third man. Third man says "Perth".' },
    ] },
  { id: 'ss-lastwicketnight', icon: '🌃', title: 'Nine down at stumps', who: 'any', lv: ['shield'],
    text: "They need 11 and you need one wicket, and the umpires have looked up at the sky and gone in. It's going to be a very long night for twenty-two people.",
    options: [
      { t: 'Dinner with the other side', fx: { attr: { MEN: 0.6 } }, out: 'Nobody mentions it. "Pass the salt," says their number eleven, and his hand\'s shaking so hard you all get some.' },
      { t: 'Watch films with your phone off', fx: { energy: 1, form: 1, attr: { MAIN: -0.2 } }, out: 'You know the end of the film. You wish you knew the end of the other thing.' },
    ] },
  { id: 'ss-secondkeeper', icon: '🎭', title: 'Fielding in the wrong hat', who: 'any', lv: ['shield'],
    text: 'The new caps have been delivered, and they\'re for {opp}. Yours are on a truck, somewhere. It\'s eleven o\'clock and it\'s very sunny. "Well," says your captain, looking at the box.',
    options: [
      { t: 'Wear one', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, fame: 1 }, out: "Eleven men in the enemy's hat. Their batters keep throwing the ball back to you as if they were on your side." },
        { p: 0.4, fx: { form: -1 }, out: "You all look the same. Their batters aren't the only ones who throw it to the wrong man." } ] },
      { t: 'Nose cream, and no hat', fx: { attr: { MEN: 0.3 }, energy: -1 }, out: "You're the colour of a phone box by tea. The truck comes at ten past six." },
    ] },
  { id: 'ss-openletter', icon: '📬', title: 'Fan mail for somebody else', who: 'any', lv: ['shield'],
    text: "For a year now you've been getting letters meant for a bowls champion with the same name. She's from Ballarat. She's clearly quite something.",
    options: [
      { t: 'Forward them, with a note', fx: { attr: { MEN: 0.6 } }, out: "She comes to see you play. She's eighty-one, and she thinks you ought to follow through more." },
      { t: 'Answer one, as well as you can', fx: { attr: { MEN: 0.4, MAIN: -0.2 }, energy: 1 }, out: '"Thank you for your kind words about my hips," you write.' },
    ] },
  { id: 'ss-shieldlunch', icon: '🥪', title: 'A lunch with too many beans', who: 'any', lv: ['shield'],
    text: "The new caterer has ideas, and they're lentils. Then lentils in a different hat, and then a lentil slice. {mate} is due to bowl after the interval, and he looks thoughtful.",
    options: [
      { t: "Eat it all. It's fuel", roll: [
        { p: 0.6, fx: { attr: { FIT: 0.5 } }, out: "You could run till Thursday. No one's standing very near to you, though." },
        { p: 0.4, fx: { energy: -1 }, out: "You could run till Thursday. You do, more or less, but it's only to the one place." } ] },
      { t: 'Send out for chips', fx: { energy: 1, bias: -0.1 }, out: "The caterer's seen the bag. She doesn't say anything. There's a lentil on your chair the next day." },
    ] },
  { id: 'ss-hundredyears', icon: '📸', title: 'The team of 1925', who: 'any', lv: ['shield'],
    text: "In the corridor hangs a photo of {state} a hundred years ago, twelve men with their arms folded. Fourth from the left's got your chin. He has your exact way of standing, as well.",
    options: [
      { t: 'Find out who he was', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: -1 }, out: 'He was a baker. He played four times, and made 11, and bowled a bit. "He never stopped talking about it," says his granddaughter.' },
      { t: 'Get the team to do the same photo', fx: { attr: { MEN: 0.5 }, bias: 0.1 }, out: 'Nobody can keep a straight face. They could in 1925. How did they do it?' },
    ] },
  { id: 'ss-heatrule', icon: '🌡️', title: '43 in the shade', who: 'any', lv: ['shield'],
    text: "The bails are hot. The metal bit of your helmet's hot. {opp}'s captain has asked if you'd consider going off, and your own captain's said you would if they would, and neither of them will.",
    options: [
      { t: 'Ask for ten minutes on behalf of everyone', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.6 }, bias: 0.1, energy: 1 }, out: '"I thought no one ever would," says the umpire. You all go and stand in the big fridge.' },
        { p: 0.35, fx: { bias: -0.2 }, out: '"Ten minutes?" says the umpire. Both captains say it\'s your fault.' } ] },
      { t: 'Say nothing and get on with it', fx: { attr: { FIT: 0.5 }, energy: -2 }, out: "It's a sort of a win. You see two suns, though, and you've got a plan for each." },
    ] },
  { id: 'ss-newstadiumsign', icon: '🚧', title: "They're knocking down your ground", who: 'any', lv: ['shield'], age: [24, 45],
    text: "They're putting up a better one. The last match is on Thursday. People have brought screwdrivers, and there's a man going past with a urinal.",
    options: [
      { t: 'Your own peg, off the wall', fx: { attr: { MEN: 0.7 } }, out: 'It goes up by your front door. Every coat that you ever have hangs on it.' },
      { t: 'The last one off the field', fx: { attr: { MEN: 0.6 }, fame: 1, energy: -1 }, out: 'You stay out there till the lights go. You can hear someone, high up, undoing a seat.' },
    ] },
  { id: 'ss-uniformsize', icon: '👕', title: 'The new shirts shrink', who: 'any', lv: ['shield'],
    text: "The first wash was on Monday. {mate2} came out this morning with his belly button showing, and he's a man with a mortgage. The next lot aren't due till March.",
    options: [
      { t: 'Field in it', roll: [
        { p: 0.6, fx: { fame: 1, attr: { MEN: 0.3 } }, out: "The crowd goes up by three hundred. {state}'s marketing man has sent flowers." },
        { p: 0.4, fx: { form: -1 }, out: "You dive. There's a noise. You field the rest of the day with your back to the stand." } ] },
      { t: 'Swap with the big quick', fx: { attr: { FIT: 0.1 }, energy: 1, bias: -0.2 }, out: "You have room in there for a friend. The big quick can't lift his arms, so that's his spell gone." },
    ] },
  { id: 'ss-byron', icon: '🏖️', title: 'A free Thursday', who: 'any', lv: ['shield'],
    text: "You've won in three days. That's a whole day in the diary with nothing written on it, and {coach} has gone fishing. {mate} thinks he may cry.",
    options: [
      { t: 'Sleep', fx: { energy: 2, attr: { MAIN: -0.2 } }, out: 'You wake up on Friday.' },
      { t: 'Everybody to the beach, families and all', fx: { attr: { MEN: 0.7 }, energy: 1 }, out: "Somebody's little girl bowls {mate2} with a coconut. You all remember that Thursday longer than you do the win." },
    ] },
  { id: 'ss-selectordinner', icon: '🍷', title: "Selector's dog", who: 'any', lv: ['shield', 'seconds'],
    text: "The chairman of selectors has asked if you'd have his dog for the weekend. It's an honour, everybody says. It's a very old dog, and it has a diet, and a bad opinion of you.",
    options: [
      { t: 'Do everything on the list', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, bias: 0.2 }, out: "It sleeps on your chest. He says it's never taken to anybody. You're up to four pages now, with the diet." },
        { p: 0.4, fx: { bias: -0.4 }, out: 'It eats your spikes, and it\'s sick in his car. "He\'s never done that," he says.' } ] },
      { t: "Ask if it isn't a bit odd", fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: '"I ask everybody," he says. "You\'re the first who\'s said." He writes something down. The dog looks at you with new respect.' },
    ] },
  { id: 'ss-fourthinnings', icon: '🧗', title: '372 to win', who: 'any', lv: ['shield'],
    text: "Nobody's ever got that many here. {mate2} has looked it up. The best was 290, and there'd been a war on. The room's quite silent, apart from {mate}, who's eating a pear.",
    options: [
      { t: '"We only need one of us to be daft"', roll: [
        { p: 0.5, fx: { form: 2, attr: { MEN: 0.2, MAIN: 0.2 } }, out: "Two of you are. It's 372 for 7, at six minutes past six, and there's pear all over the ceiling." },
        { p: 0.5, fx: { form: -1, attr: { MEN: 0.5 } }, out: "You get 340. It's a record. It's a horrible sort of a record." } ] },
      { t: 'Bat the overs out', fx: { attr: { MEN: 0.5 }, bias: 0.1 }, out: "It's 140 for 6, off about a week. {mate} has another pear." },
    ] },
  { id: 'ss-injuredmate', icon: '🩼', title: 'Carry him to the finals', who: 'any', lv: ['shield'],
    text: "{mate} did his knee in round two. He's asked if he can keep coming on trips, and he'll pay his own way. He's no use to anybody, he says. He only wants to be in the room.",
    options: [
      { t: '"You\'re running the music"', fx: { attr: { MEN: 0.6 }, bias: 0.3 }, out: "He also runs the lunch, the cards, and everybody's nerves. You couldn't have done it without him." },
      { t: "Pay for his ticket, and don't tell him", fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'He finds out, in about ten years. He goes very quiet, and gets up and washes your car.' },
    ] },
  { id: 'ss-parallelpitch', icon: '🚜', title: "Next door's helicopter", who: 'any', lv: ['shield'],
    text: "A police helicopter's over the ground, looking for someone. He's in the bushes behind the sightscreen. You can see him from cover. He's put his finger to his lips.",
    options: [
      { t: 'Tell the umpire', fx: { attr: { MEN: 0.4 }, bias: 0.1 }, out: "He comes out with his hands up, to a round of applause. He'd only pinched a pie." },
      { t: 'Field on', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.4, MEN: 0.3 } }, out: "At tea he's gone. There's a thank-you on the sightscreen in mustard." },
        { p: 0.4, fx: { bias: -0.2 }, out: "At tea he's gone. So have four wallets, and yours." } ] },
    ] },
  { id: 'ss-halfcentury-cake', icon: '🎂', title: 'A cake for every fifty', who: 'any', lv: ['shield'],
    text: 'The {state} number three\'s mother makes a cake each time that anybody gets fifty, or takes five. She hasn\'t had any call to for six weeks. "I\'ve got the oven on," she says. She sounds a bit low.',
    options: [
      { t: 'Get her one', roll: [
        { p: 0.6, fx: { form: 1, attr: { MEN: 0.4 } }, out: "It's got cream in it, and your name. She's crying, you're crying, and it's a team rule not to talk about it." },
        { p: 0.4, fx: { attr: { MEN: 0.4 } }, out: 'You fall just short. She makes you one regardless. It says "NEARLY".' } ] },
      { t: 'Learn to make one for her', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: 'It\'s flat. She has two slices. "Nobody\'s ever," she says, and then she has another.' },
    ] },
  { id: 'ss-voteplayer', icon: '🗳️', title: 'Your vote for player of the season', who: 'any', lv: ['shield'],
    text: 'One vote each, secret, and you can\'t vote for yourself. {rival} has been the best in the country by a mile. He also called you a "bit-part" in November.',
    options: [
      { t: 'Vote for {rival}', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: 'He wins it by one. He never knows. You think about it with a good deal of pleasure.' },
      { t: "Vote for {mate}, who's had a hard year", fx: { attr: { MEN: 0.5 }, bias: 0.1 }, out: 'He gets one vote. He spends all night trying to work out who it was, and buying everybody drinks.' },
    ] },
  { id: 'ss-pinkgloves', icon: '🩷', title: 'One of the balls is a tomato', who: 'any', lv: ['shield', 'seconds'],
    text: "It was {mate2}'s idea. The new ball's come out of the box, and it's been thrown to the umpire, and he's looked at it, and then handed it on to the bowler with a perfectly straight face.",
    options: [
      { t: 'Bowl it, or bat against it', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, fame: 1 }, out: "Best contact that anyone's made all year. The keeper's in a state." },
        { p: 0.4, fx: { bias: -0.3 }, out: "The umpire doesn't find it funny. He's got seeds in his eye." } ] },
      { t: 'Own up', fx: { bias: 0.1, attr: { MEN: 0.3 } }, out: '"I\'d wondered why it was soft," says the umpire. He\'s keeping it for his sandwich.' },
    ] },
  { id: 'ss-nosebleeds', icon: '🎻', title: 'Tickets for the opera', who: 'any', lv: ['shield'],
    text: "The sponsors have a box. It's four and a half hours, and it's in German, and there are fourteen of you in ties. {mate} would like to know who's winning.",
    options: [
      { t: 'Give it a proper go', fx: { attr: { MEN: 0.7 } }, out: "There's a bit near the end. You can't say what it was. You all come out rather quiet, and {mate} blows his nose." },
      { t: "Sleep. You're bowling or batting tomorrow", fx: { energy: 2, attr: { MAIN: -0.2 } }, out: "You wake yourself up, clapping. It wasn't the end." },
    ] },
  { id: 'ss-shortboundary', icon: '📏', title: "They've measured it", who: 'any', lv: ['shield'],
    text: "{state}'s been fined, as the boundary at one side is three metres short. It's been that way for ninety years. Every record made here has got a question mark on it now, and one of those is yours.",
    options: [
      { t: '"Come and pace it out with me"', fx: { fame: 1, attr: { MEN: 0.4 } }, out: 'You and the man from the board, in the rain, with a long tape. It was his tape.' },
      { t: 'Do it again, with the rope back', roll: [
        { p: 0.6, fx: { form: 1, attr: { MEN: 0.3 } }, out: "You do. It isn't as many, and you're prouder of it." },
        { p: 0.4, fx: { form: -1 }, out: "You don't. It's a good deal further than three metres, when you're looking at it." } ] },
    ] },
  { id: 'ss-teammusic', icon: '🎚️', title: 'Your turn with the speaker', who: 'any', lv: ['shield', 'seconds'],
    text: "Every man gets a day in charge of the music. {mate} did whales. {mate2} had the same song on for eighteen hours. It's your go, and all of them are looking at you.",
    options: [
      { t: 'What your parents used to play in the car', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, bias: 0.1 }, out: 'They know all the words. All of them. The physio takes a verse.' },
      { t: "Nothing. Let's have a quiet one", fx: { attr: { MEN: 0.5, MAIN: -0.2 }, energy: 1 }, out: 'You can hear the birds, and boots, and people saying things to each other. They ask you to do it again.' },
    ] },
  { id: 'ss-finalinvite', icon: '🏆', title: 'Hosting the final', who: 'any', lv: ['shield'], need: 'big',
    text: "{state} has got the home final. All that you need's a draw. {coach} says you're to play as though you needed to win. {mate}'s only heard the first bit.",
    options: [
      { t: 'Play to win', roll: [
        { p: 0.6, fx: { form: 2, bias: 0.2 }, out: "You win by an innings. You hold up one handle of the thing. It's heavier than it looks on television." },
        { p: 0.4, fx: { form: -1, attr: { MEN: 0.5 } }, out: "You very nearly lose it. Last pair, seven overs, and your hands over your eyes. It's a draw! It's yours!" } ] },
      { t: "A draw's a draw", fx: { attr: { MEN: 0.3 }, bias: 0.1 }, out: "You bat till Tuesday. They clap you, more or less. Your name's on it, and it doesn't say how." },
    ] },
  { id: 'ss-goodbyeground', icon: '🌆', title: 'Last man out of the rooms', who: 'any', lv: ['shield'],
    text: "The season's done. They've all gone, bags and boots and noise, and you went back for your charger. There's one light on, and the smell of liniment, and somebody's sock.",
    options: [
      { t: 'Sit there for a while', fx: { attr: { MEN: 0.8 } }, out: 'You think of all that\'s happened in here since October. You say "ta" to the room, out loud, and feel silly, and mean it.' },
      { t: 'Take the sock', fx: { attr: { MEN: 0.3, MAIN: -0.2 }, energy: 1 }, out: "It's nobody's. It turns up in the bag in October. It's a good sign." },
    ] },
  { id: 'ss-midweekdj', icon: '🪩', title: 'Under-23s have changed the warm-up', who: 'any', lv: ['shield'], age: [27, 45],
    text: 'It used to be a jog and a stretch. There\'s now a speaker, and a man called an "activation lead", and you have to do something with your hips.',
    options: [
      { t: 'Do it with full conviction', roll: [
        { p: 0.6, fx: { attr: { FIT: 0.5, MEN: 0.5 } }, out: "You're the best at it. It's not close. There's a clip, and your partner's sent it to everybody." },
        { p: 0.4, fx: { inj: 1 }, out: "You go at it with full conviction. It's the left hip that hadn't been told." } ] },
      { t: 'A jog and a stretch, over there', fx: { attr: { MEN: 0.3 }, energy: 1 }, out: "Four of them have come over to join you by Christmas. It's very peaceful." },
    ] },
  { id: 'ss-blindtest', icon: '👃', title: 'Name that linseed', who: 'bat', lv: ['shield', 'seconds'],
    text: "{mate} says he can tell any bat in the room by its smell. There's $50 on it, a blindfold, and a queue. He has nine out of nine. He has to yours.",
    options: [
      { t: 'Wash it first', fx: { energy: 1, attr: { MEN: 0.3, BAT: -0.2 } }, out: '"That\'s {last}\'s," he says. "He\'s washed it."' },
      { t: 'Learn how he does it', fx: { attr: { BAT: 0.4, MEN: 0.4 } }, out: "It has nothing to do with smell. It's the weight of the thing in the hand. You find that yours is a bit light." },
    ] },
  { id: 'ss-chairlift', icon: '🪂', title: 'Man on the roof', who: 'any', lv: ['shield'],
    text: "{mate} hit one on to the roof of the stand, and {mate2} went up to get it, and he's looked down now. He'd forgotten that he doesn't like heights. There's a session to play.",
    options: [
      { t: 'Go up and sit with him', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.7 } }, out: "You both watch the rest of the over from up there. It's a very good view. You come down backwards, holding hands." },
        { p: 0.35, fx: { energy: -1 }, out: 'You go up and look down. That makes two of you.' } ] },
      { t: 'Fire brigade', fx: { attr: { MEN: 0.3 }, fame: 1 }, out: "They come with the big ladder and the siren. He'd rather that they hadn't had the siren." },
    ] },
  { id: 'ss-guardhonour', icon: '🫡', title: "{rival}'s last game", who: 'any', lv: ['shield'], age: [24, 45],
    text: 'He\'s been getting on your nerves for ten years. Your captain would like a guard of honour. He\'d like you at the front, in fact, because "it\'ll mean more."',
    options: [
      { t: 'At the front', fx: { attr: { MEN: 0.7 } }, out: 'He stops when he gets to you. "I\'d have been nobody without you," he says. "You horrible man."' },
      { t: 'Near the back, and clap hard', fx: { attr: { MEN: 0.4 }, form: 1, energy: -1 }, out: "You miss him already, and he isn't even out." },
    ] },
  { id: 'ss-snoringcommittee', icon: '🛎️', title: "The hotel's double-booked", who: 'any', lv: ['shield'],
    text: "There are fourteen beds, twenty-two men and a ballroom full of a dog show. It's midnight. A lady with a poodle has offered you half of a very big room.",
    options: [
      { t: 'You and the poodle', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "It wins its class. You're in the photograph." },
        { p: 0.4, fx: { energy: -2 }, out: "It snores. It's got the pillow. It's got the end of the bed too." } ] },
      { t: 'The bus', fx: { attr: { FIT: -0.1, MEN: 0.2, MAIN: 0.2 } }, out: "Nine of you, on the bus, with the heater on. {mate} tells ghost stories. You've played on much worse." },
    ] },
  { id: 'ss-schoolboyrecord', icon: '📚', title: "Your school record's going", who: 'any', lv: ['shield'], age: [22, 45],
    text: "You made it at school, and it's been up in gold letters ever since. A boy of sixteen's within 40 runs of it, or it's a wicket or two. The school's rung to see if you'd like to be there.",
    options: [
      { t: 'Be there', fx: { attr: { MEN: 0.7 } }, out: "He does it, and he looks for you. You're the first one on your feet. It was getting heavy, that record." },
      { t: 'Send a telegram, to put him off', fx: { energy: 1, attr: { MEN: 0.3, MAIN: -0.2 } }, out: '"GOOD LUCK STOP DON\'T STOP." He has it framed.' },
    ] },
  { id: 'ss-bushfire-smoke', icon: '🌫️', title: 'Smoke', who: 'any', lv: ['shield'],
    text: "You can't see the far sightscreen, and it isn't fog. Your eyes are streaming. {mate2}'s place is out that way, and he has his phone in his pocket, at slip.",
    options: [
      { t: '"Go home. We\'ll manage"', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, bias: -0.1 }, out: 'You play with ten. The house is all right. He rings, and nobody in the room can hear for the noise.' },
      { t: 'All of you, after stumps, with shovels', fx: { attr: { MEN: 0.7 }, energy: -2 }, out: "It's three in the morning before you've stopped. You're black from head to foot, all of you, and there's a kettle on." },
    ] },
  { id: 'ss-scoreboardman', icon: '🔢', title: 'The man inside the scoreboard', who: 'any', lv: ['shield'],
    text: "It's the old sort, with ladders and tin numbers. He's worked in there on his own for thirty-seven years. He waves a 6 out of the window when he wants somebody to bring him his lunch.",
    options: [
      { t: 'Take his lunch up, and stay an hour', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.7 } }, out: "You hang your own name up, crooked. From in there the whole game's about the size of a biscuit tin, and it makes sense." },
        { p: 0.35, fx: { bias: -0.2 }, out: "You lean on something. {opp} win by forty, according to the scoreboard, and there's a crowd at the gate." } ] },
      { t: 'Wave a 4 back', fx: { energy: 1, attr: { MEN: 0.3, MAIN: -0.2 } }, out: "He thinks it's a boundary. {state} win by three." },
    ] }
]);
