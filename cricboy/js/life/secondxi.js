/* Cricboy life events: secondxi */
CB.addLife([
  { id: 'sx-scorer', icon: '🖊️', title: 'Somebody has to score', who: 'any', lv: ['seconds'],
    text: 'The scorer\'s car has broken down. You\'re not in till five, and there\'s a scorebook the size of a door with eight colours of pencil. "It\'s quite simple," says the coach, walking away.',
    options: [
      { t: 'Do it properly, all eight colours', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'You notice who gets out to what. You notice who gets out to the same thing every time. Oh.' },
      { t: 'Two colours and some guesswork', roll: [
        { p: 0.5, fx: { energy: 1, bias: -0.2 }, out: "{mate} makes 63. According to the book he made 36, and he'd like a word." },
        { p: 0.5, fx: { bias: -0.4 }, out: "{mate} makes 63. You'd put him down as absent." } ] },
    ] },
  { id: 'sx-carpark', icon: '🚗', title: 'A six through your own windscreen', who: 'any', lv: ['seconds'],
    text: "The ground's got no fence on the car park side. {mate} has hit the biggest six that anyone's ever seen here. You hear it land. You know that noise. You know that car.",
    options: [
      { t: 'Clap', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "You're still picking bits of it out of the glovebox at Easter. He's paid for half, and he's kept a bit on his shelf." },
      { t: 'Send him the bill, with the ball', fx: { form: 1, energy: -1 }, out: 'He frames the bill.' },
    ] },
  { id: 'sx-magpies', icon: '🐦', title: 'Mid-on is occupied', who: 'any', lv: ['seconds'],
    text: "A magpie's nesting at mid-on, and it's in no doubt about whose mid-on it is. The captain's looking around for a volunteer. He's stopped at you, because you have the biggest hat.",
    options: [
      { t: 'Field there with an ice-cream tub on your head', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.5, MEN: 0.3 } }, out: 'You take a catch. So does the magpie.' },
        { p: 0.4, fx: { energy: -1 }, out: 'It learns about ice-cream tubs in one over. It goes for the ears after that.' } ] },
      { t: 'Suggest a wide mid-on', fx: { bias: -0.1, energy: 1 }, out: 'It has a brother.' },
    ] },
  { id: 'sx-umpiredad', icon: '👔', title: "The umpire is someone's father", who: 'any', lv: ['seconds'],
    text: "One of today's umpires is {rival}'s dad. He's said that nobody need worry. He's just given his own son out, leg before, to one that was missing by a foot, to show nobody need worry.",
    options: [
      { t: 'Tell him afterwards that it was brave', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: '"He\'s not talking to me," says the umpire. "His mother isn\'t either."' },
      { t: 'Hit everything with the bat, or the stumps', fx: { attr: { MAIN: 0.6 }, energy: -1 }, out: "It's a sound policy with any umpire, when you think about it." },
    ] },
  { id: 'sx-lunchlady', icon: '🥧', title: 'The best lunch in the country', who: 'any', lv: ['seconds'],
    text: "No crowd, no sightscreen, and a dog on the pitch, but {city}'s best cook does the lunches at this ground. Everybody has asked for the ball to be taken off them before one o'clock.",
    options: [
      { t: 'Seconds', fx: { energy: 1, form: -1 }, out: 'Two slices of the lemon thing. You field at slip, and you mean that as a warning.' },
      { t: 'A salad, and ask her for the recipe', fx: { attr: { MEN: 0.4, FIT: 0.3 } }, out: "She writes it on the back of a scorecard. It's the only thing from that season you've still got." },
    ] },
  { id: 'sx-twodivision', icon: '🪪', title: 'A man with a real job', who: 'any', lv: ['seconds'],
    text: "The other side's captain sells insurance. He's fifty percent better than you, on no practice at all, and he has to be at a barbecue by six.",
    options: [
      { t: 'Ask him how', fx: { attr: { MAIN: 0.5, MEN: 0.3 }, energy: -1 }, out: '"I\'m never frightened," he says. "It\'s only cricket." He\'s sold you a policy as well.' },
      { t: 'Get him out', roll: [
        { p: 0.6, fx: { form: 1 }, out: "He's at the barbecue by four. You think he may have done it on purpose." },
        { p: 0.4, fx: { form: -1 }, out: "You don't get him out. He gets 80, and has to ring the barbecue." } ] },
    ] },
  { id: 'sx-lastbus', icon: '🚏', title: "They've gone without you", who: 'any', lv: ['seconds'],
    text: "The team bus has left. You were in the toilet. It's a hundred and ninety kilometres, and the servo's shut, and you're standing on a highway in whites with a bat in your hand.",
    options: [
      { t: 'Hitch', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.6 }, fame: 1 }, out: 'A truckload of sheep, and a driver who bowls leg-spin. You get there first.' },
        { p: 0.3, fx: { energy: -2, attr: { MEN: 0.3 } }, out: 'You walk twenty-two kilometres with a bat. The bus had come back for you, by the other road.' } ] },
      { t: 'Ring the coach and wait right there', fx: { attr: { MEN: 0.3 }, bias: -0.2 }, out: 'They count everybody out loud now, for ever. "And {last}?" "Here." "Sure?"' },
    ] },
  { id: 'sx-heavyroller', icon: '🚧', title: "The roller's got away", who: 'any', lv: ['seconds'],
    text: "Somebody has left the brake off on the roller. It's going down the bank at about the speed of a pram, towards the visitors' tent, and everybody's shouting different things at you.",
    options: [
      { t: 'Run and steer it', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.5 }, fame: 1 }, out: 'You jump aboard and bring it round in a wide arc. The visitors applaud. It takes out a bin.' },
        { p: 0.4, fx: { inj: 1, attr: { MEN: 0.4 } }, out: "You save the tent. You don't save your toe." } ] },
      { t: 'Shout "Heads!" and get the tent empty', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, bias: 0.2, energy: -1 }, out: "It rolls through the tent as if it had booked. There's one casualty, and it's a trifle." },
    ] },
  { id: 'sx-noresult', icon: '📰', title: "The paper's printed the wrong name", who: 'any', lv: ['seconds'], need: 'big',
    text: 'You had the best day of your life. In the paper it\'s under "A. {last}son". There\'s no such person. He has a lovely write-up.',
    options: [
      { t: 'Ring the paper', fx: { attr: { MEN: 0.2 }, fame: 1 }, out: 'They print a correction. It has your age wrong.' },
      { t: 'Buy five copies', fx: { attr: { MEN: 0.5 }, form: 1, energy: -1 }, out: 'Your mum has fixed each one with a biro.' },
    ] },
  { id: 'sx-trialist', icon: '🥾', title: 'A trialist in odd boots', who: 'any', lv: ['seconds'], age: [20, 32],
    text: "Today's trialist came down on the overnight train with his gear in a pillowcase and he has one brown boot and one white. He's after the last contract, and so are you.",
    options: [
      { t: 'Lend him your spare boots', fx: { attr: { MEN: 0.8 }, bias: -0.1 }, out: 'He plays very well in them. Of course he does. So do you, though, and they find two contracts.' },
      { t: 'Wish him luck, and keep out of it', roll: [
        { p: 0.6, fx: { form: 1 }, out: "He's gone by the Tuesday. You keep seeing odd boots, everywhere, for about a month." },
        { p: 0.4, fx: { form: -1 }, out: 'He plays the game of his life. You drop him twice, watching his boots.' } ] },
    ] },
  { id: 'sx-captaincoin', icon: '🪙', title: 'Captain for the day', who: 'any', lv: ['seconds'], age: [18, 26],
    text: "The captain's got the mumps. It's yours for the day. You have a coin, a blazer that's three sizes too big and about ten minutes to learn how to be somebody else.",
    options: [
      { t: "Copy the best captain you've played for", fx: { attr: { MEN: 0.5 }, bias: 0.3 }, out: 'You have his voice and his walk, and you catch yourself doing his cough. You win.' },
      { t: 'Do it your way', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.5 }, bias: 0.5 }, out: "You bowl the wicketkeeper. He gets two. Someone's written your name down, and underlined it." },
        { p: 0.5, fx: { attr: { MEN: 0.4 }, bias: -0.3 }, out: 'You bowl the wicketkeeper. He goes for fifty-one. Somebody has written your name down.' } ] },
    ] },
  { id: 'sx-pitchcows', icon: '🐄', title: 'Prepared by cows', who: 'any', lv: ['seconds'],
    text: "On one side of the fence there's cricket, and on the other there are cows, and last night somebody left the gate open. The wicket has hoofprints on a good length.",
    options: [
      { t: 'Get out there with a fork and a bucket', fx: { attr: { MEN: 0.4 }, bias: 0.2, energy: -1 }, out: 'You and nine others. It plays beautifully at one end. At the other end it plays like cows.' },
      { t: 'Win the toss and bowl', roll: [
        { p: 0.6, fx: { form: 1 }, out: "You all agree that it's what any bowler would have wanted. The batters say it's what any cow would have wanted." },
        { p: 0.4, fx: { form: -1 }, out: "It's perfect for bowling, if you can find the ball. It's gone into one of the hoofprints and stayed." } ] },
    ] },
  { id: 'sx-sharedcar', icon: '🚙', title: 'Four in a two-door', who: 'any', lv: ['seconds'],
    text: "Four big men and four big bags, in {mate}'s two-door for three and a half hours. You're in the back, folded, with a bat between your knees and somebody's lunch on your head.",
    options: [
      { t: 'Sing', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: "You do every song that you know, and then every song that you don't." },
      { t: 'Get out at every stop and stretch', fx: { attr: { FIT: 0.4 }, energy: -1 }, out: 'You do yoga beside a petrol pump. An old man asks if you need an ambulance.' },
    ] },
  { id: 'sx-debutdate', icon: '📅', title: "It's just a Tuesday", who: 'any', lv: ['seconds'], age: [17, 20],
    text: "Your first ever Second XI game is on a Tuesday, at a ground with no name, in front of a man asleep in a ute. You've rung everyone that you know.",
    options: [
      { t: 'Look at it all very hard, to remember it', fx: { attr: { MEN: 0.8 } }, out: 'The cut grass, the tin roof. The man wakes up and says "Good luck, mate," and goes back to sleep.' },
      { t: 'Treat it like any other game', fx: { form: 1, energy: -1 }, out: 'You nearly manage it. You put your trousers on back to front.' },
    ] },
  { id: 'sx-physiostudent', icon: '🩺', title: "The physio's on work placement", who: 'any', lv: ['seconds'],
    text: "The Second XI's physio is a second-year student. He's very keen. He's got you strapped from the ankle to the hip for what you'd told him was a splinter.",
    options: [
      { t: 'Let him practise', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, energy: -1 }, out: 'He does his exam on you, and he gets a distinction. You get the splinter out with a pin.' },
        { p: 0.4, fx: { energy: -2 }, out: "He practises. You can't get up. He practises getting you up." } ] },
      { t: 'Do your own stretches', fx: { attr: { FIT: 0.5 } }, out: 'He watches, and he takes notes. You\'re in his essay as "Patient X (difficult)".' },
    ] },
  { id: 'sx-oldhonour', icon: '🪧', title: 'The board in the shed', who: 'any', lv: ['seconds'],
    text: "Behind the mower at this ground there's an old scoreboard, and it's still got numbers on it, from 1971. Nobody's ever taken them down. 9 for 212. Last man 47.",
    options: [
      { t: 'Find out what happened next', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "It rained. They all went home. Number eleven's still alive and he can tell you about every one of those 47." },
      { t: "Paint over it, as you'd been asked to", fx: { bias: 0.2, energy: -1 }, out: 'You do it carefully, and leave the 47.' },
    ] },
  { id: 'sx-hosepipe', icon: '🚿', title: 'No showers', who: 'any', lv: ['seconds'],
    text: "There aren't any showers. There's a hose, on a tree. It's nine degrees, and you've just spent all day diving about on wet red clay.",
    options: [
      { t: 'Hose', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: "You all scream in different keys. Someone's grandmother has seen a good deal more than she'd paid for." },
      { t: 'Drive home as you are', fx: { energy: 1, bias: -0.2 }, out: "Your car seat's never been the same colour since." },
    ] },
  { id: 'sx-stolenbat', icon: '🏏', title: "Your bat's gone for a walk", who: 'bat', lv: ['seconds'],
    text: "Your best bat isn't in your bag. It's out in the middle. {mate} has got it, he's on 70, and he's making it look like a wand.",
    options: [
      { t: "Let him finish, and say it's his", fx: { attr: { MEN: 0.6 }, energy: 1, bias: -0.2 }, out: "He makes 140. He won't take it. He gives it back with a bow on." },
      { t: 'Ask for it back at drinks', fx: { form: { bat: -0.05, n: 1 } }, out: "He's out next over, with his own. You've never felt smaller. You do make forty." },
    ] },
  { id: 'sx-ballhunt', icon: '🌳', title: 'Lost ball', who: 'any', lv: ['seconds'],
    text: "The ball's in the blackberries. It's the only one they've got. All twenty-two of you are in there, and the umpires as well, and there's a rumour of a snake.",
    options: [
      { t: 'Go right in', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, bias: 0.2 }, out: 'You come out with the ball, four tennis balls, and a shoe that one of the umpires recognises.' },
        { p: 0.4, fx: { energy: -1, attr: { MEN: 0.3 } }, out: "You come out with the snake. Well, it's a hose. You had them going, though." } ] },
      { t: 'Direct things from the edge', fx: { energy: 1 }, out: '"Left a bit," you say. You\'ve got a future in administration.' },
    ] },
  { id: 'sx-firstagent', icon: '🎧', title: 'The bloke who does the stream', who: 'any', lv: ['seconds'],
    text: "He's done the commentary on the Second XI stream, alone, for six seasons. Would you sit in while you wait to bat? He's run out of things to say. He ran out three seasons ago.",
    options: [
      { t: 'Sit in, and tell him things', fx: { attr: { MEN: 0.5 }, fame: 1, energy: -1 }, out: "There are seventeen viewers. By the end of the session there are thirty-one. He's in tears." },
      { t: "Tell him you're in soon", fx: { form: 1 }, out: '"{last} is looking focused," he says, to nobody much, for an hour and a half.' },
    ] },
  { id: 'sx-kitman', icon: '🧵', title: 'Sew your own number on', who: 'any', lv: ['seconds'], age: [17, 23],
    text: "One shirt, one needle, one felt number. Nobody in the room can sew. A queue's forming behind {mate}, who's admitted that he did textiles at school.",
    options: [
      { t: 'Learn, off him', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "You've sewn a 7 on. It's a bit of an L. You've also sewn it to your trousers." },
        { p: 0.4, fx: { energy: -1 }, out: "You've sewn a 7 on. You've sewn the front of the shirt to the back of it." } ] },
      { t: 'Pay him in chips', fx: { energy: 1, attr: { MAIN: -0.2 } }, out: "He did the whole team for fourteen serves. He's sick on the bus." },
    ] },
  { id: 'sx-frost', icon: '❄️', title: 'Pre-season, June, 6 a.m.', who: 'any', lv: ['seconds'],
    text: "It's dark, the grass crunches, and the strength coach is wearing shorts, and he's happy. He's the only one of you who's either.",
    options: [
      { t: 'First to the far cone, every time', roll: [
        { p: 0.65, fx: { attr: { FIT: 0.8 }, energy: -1 }, out: "By August it isn't dark. You hadn't noticed the days getting longer, and you hadn't noticed that you'd got quick." },
        { p: 0.35, fx: { inj: 1 }, out: "You're first to the far cone. You pull up at it, holding the back of your leg." } ] },
      { t: 'Somewhere in the middle of the pack', fx: { attr: { FIT: 0.4 }, energy: -1 }, out: "You have the pack in front to keep the wind off. It's a skill as well, that." },
    ] },
  { id: 'sx-stateman', icon: '🗃️', title: 'The filing cabinet', who: 'any', lv: ['seconds'], age: [18, 28],
    text: "Up in the office, waiting for a form to be signed, you see the filing cabinet's open. One folder has your name on it. The secretary has gone to find a pen.",
    options: [
      { t: "Don't look", fx: { attr: { MEN: 0.8 } }, out: '"Did you look?" she says, when she gets back. "They all look." She gives you a biscuit.' },
      { t: 'Look', roll: [
        { p: 0.5, fx: { attr: { MAIN: 0.4, MEN: -0.2 } }, out: '"Good attitude. Slow over the first ten." You run everywhere for a month, and no one knows why.' },
        { p: 0.5, fx: { attr: { MEN: -0.3 }, bias: -0.2 }, out: "She's back with the pen. You've got the folder open at page two." } ] },
    ] },
  { id: 'sx-longinnings', icon: '🕯️', title: 'Batting with the academy kid', who: 'bat', lv: ['seconds'],
    text: 'You\'re in with a sixteen-year-old who\'s shaking so much you can hear his pads. Nine down, and forty behind. He says, "What do I do?"',
    options: [
      { t: '"Whatever I say. Run when I run"', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.5, MEN: 0.5 } }, out: "You put on 41. He's faced nineteen balls, and he can tell you about every one of them. He does." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "He runs when you say. You'd said it to the umpire." } ] },
      { t: 'Take the bowling yourself', fx: { attr: { BAT: 0.6 }, energy: -1 }, out: 'You turn down seven singles. You lose by four. He says it was the best day of his life.' },
    ] },
  { id: 'sx-newballseconds', icon: '🍒', title: 'A cherry with a soft spot', who: 'bowl', lv: ['seconds'],
    text: "The match balls at this level have been in somebody's garage. Yours has got a flat bit. If it lands on that then it doesn't bounce, and it's as likely to be off stump as it is to be you.",
    options: [
      { t: 'Find out how to land it on the flat bit', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.6 } }, out: "You can't. Nobody could. You do take three, trying." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'It does land on the flat bit. It stops there, and he waits for it, and he hits it for six.' } ] },
      { t: 'Ask for another', fx: { bias: 0.1 }, out: 'It has two.' },
    ] },
  { id: 'sx-quickwarmup', icon: '🥶', title: 'Off the bus and on to bowl', who: 'pace', lv: ['seconds'],
    text: "The bus got lost. It's five to eleven. You've been sitting for four hours with your knees round your ears, and the captain's holding out the new ball.",
    options: [
      { t: 'Take it', roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 1 }, attr: { MEN: 0.3 } }, out: "Wicket, first ball. You can't straighten up to celebrate." },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, energy: -1 }, out: 'You bowl the first over in the shape of a bus seat.' } ] },
      { t: '"Give me two overs to get warm"', fx: { attr: { STA: 0.4 }, bias: -0.1 }, out: "The spinner opens. He's been asleep, and nobody's told him that it's not a dream." },
    ] },
  { id: 'sx-comeback', icon: '📈', title: 'Three good ones in a row', who: 'any', lv: ['seconds'], need: 'big',
    text: "Another day out, your third this month. Everyone's being careful not to say anything to you about it. The coach has walked into a door so as not to say anything.",
    options: [
      { t: 'Ask him straight out what comes next', fx: { bias: 0.3, attr: { MEN: 0.3 } }, out: '"Another one," he says, holding his nose.' },
      { t: 'Say nothing either', fx: { form: 2, energy: -1 }, out: "You're all so busy not talking about it that nobody's told you the bus time." },
    ] },
  { id: 'sx-parentsworry', icon: '👪', title: '"Have you thought about a plan B?"', who: 'any', lv: ['seconds'], age: [19, 26],
    text: "Your aunt works in a bank, and she's put a brochure under your plate. Your uncle says what's the average age of a Second XI player, then? It's quite a good question. You know the answer.",
    options: [
      { t: 'Take the brochure', fx: { attr: { MEN: 0.4 } }, out: 'You use it to work out your average, on the back. Then you do read it, a bit, on the bus.' },
      { t: '"Two more years"', fx: { form: 1, attr: { MEN: 0.3 } }, out: 'Your nan puts down her fork. "Two," she says to them all, and picks it up again.' },
    ] },
  { id: 'sx-opponentbus', icon: '🍺', title: 'Broken down with the opposition', who: 'any', lv: ['seconds'],
    text: "Their bus has died, so they've come on yours. It's forty-four men in thirty-eight seats. You spent the day calling {rival} something, and he's now sitting on your knee.",
    options: [
      { t: 'Say sorry, more or less', fx: { attr: { MEN: 0.5 } }, out: '"I\'ve been called worse by my sister," he says. He\'s extremely heavy.' },
      { t: 'Finish the conversation', fx: { form: 1, energy: 1, attr: { MAIN: -0.2 } }, out: 'It turns out to be much funnier without the stumps in between.' },
    ] },
  { id: 'sx-singleton', icon: '1️⃣', title: 'One spectator', who: 'any', lv: ['seconds'],
    text: 'One person\'s watching. She\'s knitting. She has no connection with anybody. She comes to all of them, she says, because it\'s quiet and because "you do try, don\'t you?"',
    options: [
      { t: 'Try', fx: { form: 1, attr: { MEN: 0.4 }, energy: -1 }, out: "She holds up what she's been making, at the end of the day. It has your number on." },
      { t: "Ask her what she's seen this year", fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "It's the best scouting report in the state. You take it to the coach. He's asked if she drives." },
    ] },
  { id: 'sx-nofielders', icon: '🧢', title: 'Ten men', who: 'any', lv: ['seconds'],
    text: "Something was wrong with the chicken. You have ten men, and one of those is the bus driver. He's fielding at slip in a cardigan. He's taken two.",
    options: [
      { t: 'Cover for him, twice as much ground each', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.6, FIT: 0.3 }, energy: -1 }, out: "You run about like a dog on a beach. He takes a third. He's asked whether there's a contract." },
        { p: 0.4, fx: { energy: -2 }, out: "You run about like a dog on a beach. By three o'clock you're lying down like one." } ] },
      { t: 'Bring your slip fielder in and hide the driver', fx: { bias: 0.1, attr: { MEN: -0.2 } }, out: "He takes his cardigan and goes to mid-off. The next one flies to where he'd been." },
    ] },
  { id: 'sx-letterstate', icon: '✉️', title: 'A letter with a crest', who: 'any', lv: ['seconds'], age: [18, 29],
    text: "A letter from {state} is on the mat, and it's thin. Everyone knows that a thick one's got a contract in, and a thin one's a thank you. It's been on the mat since eight.",
    options: [
      { t: 'Open it now, in your socks', roll: [
        { p: 0.6, fx: { form: 1, attr: { MEN: 0.3 } }, out: "It's the parking permit. They'd like you to know you've been moved to Bay 9." },
        { p: 0.4, fx: { bias: 0.3, form: 1 }, out: "It's an invitation to train with the big squad. They'd run out of the thick envelopes." } ] },
      { t: 'Go for a run first', fx: { attr: { FIT: 0.4, MEN: 0.2, MAIN: 0.2 } }, out: "Parking permit. You've run thirteen kilometres for a parking permit." },
    ] },
  { id: 'sx-bothsides', icon: '↔️', title: 'On loan to the enemy', who: 'any', lv: ['seconds'],
    text: "They're a man short, and you're twelfth man, so you've been lent. You're now fielding for the other side against your own. {mate} has just hit it straight up in the air. It's coming down to you.",
    options: [
      { t: 'Catch it', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.6, MEN: 0.4 } }, out: "You catch it. There's a very long silence, from both teams." },
        { p: 0.4, fx: { form: -1 }, out: 'You drop it. Your own side think that you did it for them. Everybody shakes your hand.' } ] },
      { t: 'Lose it in the sun', fx: { bias: -0.3, attr: { MEN: 0.1 } }, out: "It's overcast." },
    ] },
  { id: 'sx-grandstandclean', icon: '🧹', title: 'Pick up your own rubbish', who: 'any', lv: ['seconds'],
    text: "Nobody cleans the rooms at this ground, so the home captain has given everybody a broom. A Test player's come down to get some match practice. He has one as well. He's quite good at it.",
    options: [
      { t: 'Sweep next to him', fx: { attr: { MEN: 0.5, MAIN: 0.3 } }, out: 'He tells you, sweeping, the thing that nobody ever tells you about facing your first ball.' },
      { t: 'Take out the bins, for the peace', fx: { energy: 1, attr: { MEN: 0.3, MAIN: -0.2 } }, out: "There's a possum. It isn't peaceful." },
    ] },
  { id: 'sx-drawnseason', icon: '🌦️', title: 'Six washouts', who: 'any', lv: ['seconds'],
    text: 'Six games, six draws, and none of you has had a full innings since the footy finished. The coach has started holding selection meetings about the indoor cricket.',
    options: [
      { t: 'Win the indoor cricket', fx: { attr: { MAIN: 0.5 }, energy: 1 }, out: "You're picked for the next game on the strength of a tennis ball that hit a net." },
      { t: "Drive till it's dry, and find a club game", roll: [
        { p: 0.6, fx: { attr: { MAIN: 0.7 }, energy: -1 }, out: 'Three hundred kilometres. You get a bat and a bowl, and a tray of eggs.' },
        { p: 0.4, fx: { energy: -2 }, out: "Three hundred kilometres. It starts raining as you're putting your pads on." } ] },
    ] },
  { id: 'sx-mystery-cap', icon: '🎓', title: "The twelfth man's exam", who: 'any', lv: ['seconds'], age: [17, 21],
    text: "You're twelfth man, and there's also an exam. You have the drinks tray, a chemistry book and a very understanding fine leg.",
    options: [
      { t: 'Read a page at each drinks break', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: 'By tea, half of the slips know what a covalent bond is.' },
      { t: 'Leave the book in the car', fx: { bias: 0.2, form: 1, energy: -1 }, out: 'You carry drinks like a professional. You also get 38 per cent.' },
    ] },
  { id: 'sx-oldball', icon: '🧶', title: 'Sew the ball up at tea', who: 'bowl', lv: ['seconds'],
    text: "The seam's split. There's no other ball, but there's an old saddler in the crowd, and he's asked for ten minutes and a cup of tea.",
    options: [
      { t: 'Watch every stitch', fx: { attr: { BOWL: 0.5, MEN: 0.3 } }, out: 'He raises it by just a hair on one side. "You\'ll thank me," he says. You do. You take four.' },
      { t: 'Get your feet up', fx: { energy: 1, attr: { BOWL: -0.2 } }, out: 'It comes back tighter than it was when it was new. It has a little "S" on it.' },
    ] },
  { id: 'sx-firstcaptaintalk', icon: '🫂', title: "The one who isn't getting picked", who: 'any', lv: ['seconds'],
    text: "{mate} has been on every trip and hasn't played a game. He's cheerful. He's so cheerful. You've passed him in the corridor and he wasn't, when he thought there was nobody there.",
    options: [
      { t: '"I\'m going for a walk. Come on"', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'You do four laps of a motel. He says about ten words, and the last two are "Thanks, mate."' },
      { t: 'Tell the coach that he ought to play', fx: { bias: -0.1, attr: { MEN: 0.5 } }, out: "He plays. He gets a duck, and two catches, and he's never been so happy." },
    ] },
  { id: 'sx-sponsorsign', icon: '🪧', title: "Your sign's facing the wrong way", who: 'any', lv: ['seconds'],
    text: "A man from the sponsors has driven a long way to see his sign, and it's facing the cows. Somebody has to talk to him till it's been fixed. You're standing the nearest.",
    options: [
      { t: 'Tell him the cows love it', fx: { attr: { MEN: 0.4 }, fame: 1 }, out: "He laughs till he has to sit down. He's a dairy man. He sponsors you for two more years." },
      { t: 'Take him to lunch, by the long way round', fx: { bias: 0.3, energy: -1 }, out: "By the time you get back, it's the right way round, and upside down." },
    ] }
]);
