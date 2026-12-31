/* Cricboy storylines, part 4 (see CB.addStories in life.js) */
CB.addStories([
  { id: 'st-curator', who: 'bat', age: [19, 32], lv: ['shield'], cast: { cur: { from: 'new' } }, parts: {
    '1': { icon: '🚜', title: 'A disagreement about grass', lv: ['shield'],
      text: 'You said the pitch at {ground} was "a bit of a pudding". You said it to a man with a rake. He turned out to be {cur}, the head curator, and he has made a note.',
      options: [
        { t: 'Go back and apologise', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: '"Pudding," he says. He\'s turning the word over like a coin he suspects is foreign.', next: '2a', wait: 8 },
        { t: 'Stand by it. It was a pudding', roll: [
          { p: 0.6, fx: { form: 1 }, out: 'For the next match he prepares something else. You could shave in it. It leaps.', next: '2b', wait: 8 },
          { p: 0.4, fx: { form: -1 }, out: "For the next match he prepares something else. It's the same for both sides, but you're first in.", next: '2b', wait: 8 } ] },
      ] },
    '4': { icon: '🍮', title: 'Pudding',
      text: "It's {cur}'s last day. He's mowed his name into the outfield, so faintly that you'd have to know. On the bench in the shed is a bowl with a cloth over it, a spoon, and a card with your name on.",
      options: [
        { t: 'Eat it. All of it', fx: { attr: { MEN: 0.9 } }, out: "It's rice pudding, and it's dreadful, and it's got a perfectly even bounce." },
        { t: 'Ask him for the rake instead', fx: { attr: { MEN: 0.3, BAT: 0.3 }, energy: 1, bias: -0.2 }, out: "It hangs in your garage with its flag on. You don't own any grass." },
      ] },
    '2a': { icon: '🌱', title: 'Five in the morning, on the square',
      text: '{cur} has sent for you. He\'s put you on your hands and knees and has you listening to it. "Hear that?" he says. You can hear a truck. "That\'s roots," he says.',
      options: [
        { t: 'Keep listening', fx: { attr: { BAT: 0.6, MEN: 0.3 }, energy: -1 }, out: "By six o'clock you can tell which end will go first. You'll never be able to stop doing it now.", next: '3a', wait: 14 },
        { t: "Ask him outright what it'll do tomorrow", fx: { attr: { BAT: 0.4 } }, out: 'He looks shocked. "I don\'t tell the players that," he says. Then he tells you to bat first.', next: '3a', wait: 14 },
      ] },
    '2b': { icon: '⚔️', title: 'The net at the far end',
      text: "Your practice net's always the one next to the compost now. There's a sprinkler that comes on at ten. {cur} is a long way off, on the roller, not looking, with great concentration.",
      options: [
        { t: 'Bat in the wet. Say nothing', fx: { attr: { BAT: 0.6 }, energy: -1 }, out: "You bat through the sprinkler for a week. On the Friday it doesn't come on.", next: '3a', wait: 14 },
        { t: 'Hide his rake', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.4 }, energy: 1 }, out: "It's returned with a flag on it, in the middle of your car roof.", next: '3b', wait: 14 },
          { p: 0.4, fx: { bias: -0.3 }, out: "It's come back through the post, to the chairman, with your name on a label.", next: '3b', wait: 14 } ] },
      ] },
    '3a': { icon: '🏆', title: 'A plaque for the pitch',
      text: "Pitch of the year. {cur} has to go to a dinner, make a speech and wear shoes. He can't sleep. He asked four people if they would write it for him and the first three laughed.",
      options: [
        { t: 'Write it with him, on the roller', fx: { attr: { MEN: 0.7 } }, out: "It's a minute and ten long, and it's mainly about worms. They get to their feet.", next: '4', wait: 14 },
        { t: 'Teach him to use the pauses', fx: { attr: { MEN: 0.2, BAT: 0.2 }, fame: 1, energy: -1 }, out: 'He gets up, says, "Good evening," and leaves a pause of nearly forty seconds. It\'s magnificent.', next: '4', wait: 14 },
      ] },
    '3b': { icon: '🧨', title: "It's in the papers now",
      text: '"Star slams pitch, again." You didn\'t. They dug up the pudding. {cur} has shut the gate, and there\'s a rope round the square with a small handwritten sign on it. The sign has your name on it.',
      options: [
        { t: 'Go under the rope with two coffees', fx: { attr: { MEN: 0.4, BAT: 0.3 }, energy: -1 }, out: 'He lets you stand there a good ten minutes. Then he moves over on the roller, about a foot.', next: '4', wait: 14 },
        { t: 'Ring the paper and put it right', fx: { attr: { MEN: 0.2, BAT: 0.2 }, bias: 0.2 }, out: "They print it on page 41, below a lost cat. He's cut it out.", next: '4', wait: 14 },
      ] }
  } },
  { id: 'st-writer', age: [21, 32], lv: ['shield', 'test'], cast: { hack: { from: 'new' } }, parts: {
    '1': { icon: '🗞️', title: 'Page three, column two', lv: ['shield', 'test'],
      text: '{hack} has written that you\'re "a player of moments, few of them important". It\'s a good line. Your mum has rung to say that she\'s cancelled the paper. She\'s been getting it since 1974.',
      options: [
        { t: 'Write to him. Politely', roll: [
          { p: 0.65, fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'He prints it, whole, with no comment. Your mum un-cancels the paper.', next: '2a', wait: 12 },
          { p: 0.35, fx: { fame: -1 }, out: "He prints it, whole, with the spelling as you'd left it.", next: '2a', wait: 12 } ] },
        { t: 'Cut it out. Stick it in your bag', fx: { form: 1, attr: { MAIN: 0.3 }, energy: -1 }, out: "It goes all over the country with you. It gets softer, and you don't.", next: '2b', wait: 12 },
      ] },
    '3': { icon: '📕', title: "He'd like to write a book",
      text: '{hack} has asked if he can do your story. He\'d want the bad parts. "Anyone can do the good parts," he says, "you can look those up." There\'s not a great deal of money in it.',
      options: [
        { t: 'Say yes. All of it', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: "Fourteen evenings with a tape recorder. You hear yourself say things to it that you haven't told anyone.", next: '4a', wait: 18 },
        { t: 'Say yes, but leave out the worst year', fx: { attr: { MEN: 0.4 }, fame: 1, energy: -1 }, out: 'He agrees at once. He leaves you an empty chapter with only a number at the top.', next: '4b', wait: 18 },
        { t: "Not while you're still playing", fx: { energy: 1 }, out: '"Quite right," he says. He starts it anyway, in his head. You can see him doing it.', next: '4b', wait: 18 },
      ] },
    '2a': { icon: '🍜', title: 'Lunch with {hackLast}',
      text: "He's shorter than his sentences. {hack} orders soup, spills it on his tie, and tells you he once made a first-ball nought in a trial, with his father there, and has written about cricket ever since.",
      options: [
        { t: 'Tell him something true in return', fx: { attr: { MEN: 0.7 } }, out: "He puts his pencil down before you start. That's when you decide you like him.", next: '3', wait: 16 },
        { t: 'Keep to the soup', fx: { attr: { MEN: 0.3 }, energy: 1, bias: -0.2 }, out: 'It was a good soup.', next: '3', wait: 16 },
      ] },
    '2b': { icon: '📰', title: 'He was there today',
      text: 'You did well today, and {hack} was in the front row of the press box with his chin on his hand. You\'ve bought the paper before the shop has cut the string. It says, "He had one of his moments."',
      options: [
        { t: 'Laugh out loud in the shop', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "You've been fighting with a man who has been enjoying himself the entire time.", next: '3', wait: 16 },
        { t: 'Go up to the press box and put it to him', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.4 }, fame: 1 }, out: '"I thought that you\'d never come," he says. There\'s soup on his tie.', next: '3', wait: 16 },
          { p: 0.4, fx: { bias: -0.2 }, out: '"I thought you\'d never come," he says. There are nine other writers up there, and they\'ve all got their pencils out.', next: '3', wait: 16 } ] },
      ] },
    '4a': { icon: '📚', title: 'Your mum at the bookshop',
      text: 'There\'s a queue. {hack} is signing and so are you, and the man at the front has opened it at the bad year. "I had one of those," he says. The woman behind him says, "So did I."',
      options: [
        { t: "Stay until they've all gone", fx: { attr: { MEN: 1 } }, out: "It's nearly midnight. Your mum has bought eleven copies and made {hackFirst} change his tie." },
        { t: 'Sign that page for him', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, fame: 1, energy: -1 }, out: 'You write your name under the worst sentence. It looks all right there.' },
      ] },
    '4b': { icon: '📄', title: 'One blank chapter',
      text: '{hack} has died. He was at his desk. In a folder with your name on it is a chapter with a number at the top and one line underneath. "A player of moments. I was wrong about the few."',
      options: [
        { t: 'Write the chapter yourself', fx: { attr: { MEN: 1 }, energy: -1 }, out: 'It takes you two winters. You leave his line in at the top.' },
        { t: 'Put it in your bag with the other one', fx: { attr: { MEN: 0.8 } }, out: "Same column, same type. They're about twenty years apart and exactly as soft as one another." },
      ] }
  } },
  { id: 'st-kidauto', age: [20, 32], cast: { fan: { from: 'new' } }, parts: {
    '1': { icon: '✍️', title: 'A boy with a dead pen',
      text: "There's a boy at the fence, {fan}, and he's waited since lunch, and his pen has run out. He is nine, he tells you. He is going to be an umpire. Nobody has ever told you that before.",
      options: [
        { t: 'Find a pen. Ask him about it', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "He knows the back-foot no-ball law, word for word, and he'd like to discuss it.", next: '2', wait: 16 },
        { t: 'Sign with a grass stain', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'You do your best with a thumb and the outfield. He holds it like an egg.', next: '2', wait: 16 },
          { p: 0.3, fx: { energy: -1 }, out: "You do your best with a thumb. He'd like the date on it as well, and the venue.", next: '2', wait: 16 } ] },
        { t: "Give him your cap. You've a bus to get", fx: { energy: 1, attr: { MEN: 0.2 } }, out: 'It comes down past his ears. You can see it waving from the bus.', next: '2', wait: 16 },
      ] },
    '2': { icon: '📮', title: 'The laws of cricket',
      text: "{fan} has written. He's twelve now. He has found what he believes is a mistake in the laws of cricket, and wants to know who he should tell. He's enclosed a diagram and a stamp.",
      options: [
        { t: 'Pass it on to the people who write them', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: "They reply to him, on proper paper. He's right. They change a comma.", next: '3', wait: 18 },
        { t: 'Work it through with him by post', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: "You learn that you've been wrong about obstruction all your life.", next: '3', wait: 18 },
      ] },
    '3': { icon: '🧥', title: 'The white coat',
      text: "Your old club's playing the thirds, and the umpire's about sixteen and swimming in his coat. It's {fan}. A very large man with a beard is explaining to him, at close range, that he didn't hit it.",
      options: [
        { t: 'Stay out of it. Watch', fx: { attr: { MEN: 0.6 } }, out: 'He listens to the end. "Thank you," he says, "you\'re out." The beard goes. You could cheer.', next: '4', wait: 20 },
        { t: 'Wander over and stand beside him', fx: { attr: { MEN: 0.3 }, fame: 1, energy: -1 }, out: "The beard goes at once. So does something in the boy's face. You've got that one wrong.", next: '4x', wait: 20 },
      ] },
    '4': { icon: '☝️', title: 'Up goes the finger',
      text: "You're on the front pad and there's an appeal, and you know. So does he. {fan} is twenty-something, and it's his first big match. He looks at you for one second longer than the law requires.",
      options: [
        { t: 'Walk before he has to', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: '"I had you," he tells you afterwards, quite hurt. "I\'d have given it." You believe him.', next: '5', wait: 14 },
        { t: 'Wait. Let him do his job', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: "Up it goes, straight as a post. You've never been prouder to be out.", next: '5', wait: 14 },
          { p: 0.3, fx: { form: -1 }, out: "It doesn't go up. He's right, too. You'd been so ready to be proud that you're out next ball.", next: '5', wait: 14 } ] },
      ] },
    '5': { icon: '🧢', title: 'Past his ears',
      text: "The umpires are walking out. {fan} has stopped at your gate. In the pocket of his coat is a very old cap, for luck. It fits him now. He'd like you to know that you owe him a pen.",
      options: [
        { t: "Give him the pen you're holding", fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: 'He clips it into his pocket beside the bowling counter. "Play," he says.' },
        { t: 'Ask for the cap back', fx: { attr: { MEN: 0.7 }, energy: 1, bias: -0.2 }, out: "He checks the laws. There's nothing in there about it." },
      ] },
    '4x': { icon: '📞', title: 'He wants a word',
      text: "{fan} is on the phone. He'd like to say, very politely, that he'd had the bearded man under control, and he'd rather that you didn't do that again. He's written it down first. You can hear the paper.",
      options: [
        { t: '"You\'re right. I\'m sorry"', fx: { attr: { MEN: 0.9 } }, out: 'There\'s a long breath. "Thank you," he says. "That\'s all I had."', next: '5', wait: 14 },
        { t: '"I was trying to help"', fx: { attr: { MEN: 0.4 } }, out: '"I know," he says, "that was the problem," and he wishes you a good season.', next: '5', wait: 14 },
      ] }
  } },
  { id: 'st-landlady', lv: ['county'], age: [19, 33], abroad: true, cast: { host: { from: 'new', nat: 'ENG' } }, parts: {
    '1': { icon: '🫖', title: 'The room at the top', lv: ['county'],
      text: 'Your room is in {host}\'s attic. He\'s a widower and a retired postman, and he\'s put a hot-water bottle in your bed. It\'s June. There are seven rules on the door, and the fourth is "No whistling".',
      options: [
        { t: 'Keep all seven', fx: { attr: { MEN: 0.4 } }, out: 'He finds an eighth, just for you. "Eat something."', next: '2', wait: 5 },
        { t: 'Whistle, to see what happens', roll: [
          { p: 0.6, fx: { energy: 1, attr: { MEN: 0.3 } }, out: 'A long silence comes up through the floorboards. Then, faintly, the same tune.', next: '2', wait: 5 },
          { p: 0.4, fx: { energy: -1 }, out: 'A long silence, and then a slip of paper under the door. It says 8.', next: '2', wait: 5 } ] },
      ] },
    '2': { icon: '🎹', title: 'What rule four is for',
      text: "There's a piano in the front room with a cloth on it. {host} tells you over the washing-up. It was his wife who whistled. He can't bear to hear it done since. He's sorry. It's a silly rule.",
      options: [
        { t: 'Dry the plates and let him talk', roll: [
          { p: 0.6, fx: { attr: { MEN: 0.8 } }, out: "He talks until the milk comes. You've got to bat at eleven. You bat rather well.", next: '3', wait: 16 },
          { p: 0.4, fx: { energy: -2 }, out: "He talks until the milk comes. You bat at eleven, and you're back in the pavilion for it by ten past.", next: '3', wait: 16 } ] },
        { t: 'Ask him what she used to whistle', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: 'He takes the cloth off the piano and picks it out with one finger.', next: '3', wait: 16 },
      ] },
    '3': { icon: '💌', title: 'A postcard, second class',
      text: "{host} writes every fortnight, about the weather and the bins, and your scores, with remarks. There hasn't been one for five weeks. You hadn't noticed that you were counting.",
      options: [
        { t: 'Ring the pub on the corner', fx: { attr: { MEN: 0.6 } }, out: '"He\'s here," they say. He\'d hurt his writing hand. He\'s been getting the barmaid to look up your scores.', next: '4', wait: 16 },
        { t: 'Write to him instead, properly', fx: { attr: { MEN: 0.7 }, energy: -1 }, out: "Six pages. He sends it back with the spelling corrected, and says it's the best letter he's ever delivered.", next: '4', wait: 16 },
      ] },
    '4': { icon: '✈️', title: 'Arrivals',
      text: '{host} is at the airport in {city}, in a wool coat. It\'s thirty-eight degrees. He\'s never been abroad before. He\'s holding a hot-water bottle. "I\'d heard that it gets cold at night," he says.',
      options: [
        { t: 'Rules on his door. Seven of them', fx: { attr: { MEN: 1 } }, out: 'Number four is "Whistling encouraged". You hear him read it out. After a bit, you hear him start.' },
        { t: 'Straight to the ground, coat and all', fx: { attr: { MEN: 0.7 }, fame: 1, energy: -1 }, out: "He's on the big screen by lunch. By tea there are a dozen people round him, and he's sorting their post." },
      ] }
  } },
  { id: 'st-sponsor', age: [18, 29], cast: { boss: { from: 'new' } }, parts: {
    '1': { icon: '🎨', title: 'Two hundred dollars and some paint',
      text: "{boss} has a paint shop, and he'd like to sponsor you. He's got two hundred dollars, a sticker, and all the undercoat you'll ever need. He has never sponsored anybody before. He's put a tie on.",
      options: [
        { t: 'Shake on it', fx: { attr: { MEN: 0.5 } }, out: "You go home and paint the bathroom, out of loyalty. It's called Evening Oyster.", next: '2', wait: 14 },
        { t: "Thank him. You're holding out for more", roll: [
          { p: 0.6, fx: { energy: 1 }, out: '"Of course," he says. He gives you a colour chart all the same.', next: '2x', wait: 14 },
          { p: 0.4, fx: { fame: -1 }, out: '"Of course," he says. Nobody else rings. You\'d rather liked the tie.', next: '2x', wait: 14 } ] },
      ] },
    '2': { icon: '💼', title: 'Someone bigger',
      text: "An enormous bank, or possibly it's an airline, wants the space on your bat. There's a comma in the figure. It wants {boss}'s sticker off by the Friday.",
      options: [
        { t: 'Keep the paint shop', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, bias: -0.1 }, out: '"You\'re a bloody fool," says {bossFirst}, blowing his nose. The bathroom ceiling\'s free as well, then.', next: '3a', wait: 16 },
        { t: 'Take the money, and tell him to his face', roll: [
          { p: 0.65, fx: { energy: 1, fame: 1 }, out: "He says that he'd have done the same. He wouldn't. He peels the sticker off himself, so that it won't leave a mark.", next: '3b', wait: 16 },
          { p: 0.35, fx: { energy: -1, fame: 1 }, out: "He nods. He takes a good while with the sticker. You hold the bat for him, and you can't look.", next: '3b', wait: 16 } ] },
      ] },
    '2x': { icon: '📌', title: 'The colour chart',
      text: 'You\'ve no sponsor at all this year. It just hasn\'t happened. You were looking for a pen, and there was the colour chart, and there on the back in biro was "Any time. {bossFirst}."',
      options: [
        { t: 'Go in and ask if he meant it', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "He's behind the counter in the tie. It turns out that he's kept it on a hook.", next: '3a', wait: 16 },
        { t: 'Too proud. Go without', fx: { form: 1, energy: -1 }, out: "You play with a blank bat. People think that it's a statement.", next: '3b', wait: 16 },
      ] },
    '3a': { icon: '🏚️', title: 'Closing down',
      text: "There's a big hardware barn where the drive-in used to be, and {boss} can't match them on undercoat. He's got a week. He'd like you to know that you were the best money he ever spent.",
      options: [
        { t: 'Turn up on the Saturday and serve', roll: [
          { p: 0.65, fx: { fame: 1, attr: { MEN: 0.6 }, energy: -1 }, out: "There's a queue out to the lights. You sell four hundred litres of Evening Oyster and give very bad advice.", next: '4a', wait: 16 },
          { p: 0.35, fx: { energy: -2 }, out: "You sell four hundred litres of it. You're wearing a fair bit of the four-hundredth.", next: '4a', wait: 16 } ] },
        { t: 'Ask everyone you know to repaint', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'The home dressing room, two pubs and a church. It buys him a year, and then another.', next: '4a', wait: 16 },
      ] },
    '3b': { icon: '🏢', title: 'A letter from Brand Alignment',
      text: "Your very large sponsor is letting you go. There's a paragraph about synergy, and your name is spelt two different ways. You look it over for a pen mark, a stain, anything at all.",
      options: [
        { t: 'Go for a walk past the paint shop', fx: { attr: { MEN: 0.7 } }, out: 'He\'s up a ladder. He looks at your bat bag. "Got a gap there," says {bossFirst}.', next: '4b', wait: 16 },
        { t: "Onwards. There'll be another one", fx: { form: 1, energy: -1 }, out: "There is. It's a mattress.", next: '4b', wait: 16 },
      ] },
    '4a': { icon: '🖌️', title: 'Evening Oyster',
      text: "{boss} has named a colour after you. It's somewhere between a pad and a wet Wednesday. It covers a great deal, says the tin, and it isn't flash. Nobody has ever written anything nicer about you.",
      options: [
        { t: 'Paint your front door in it', fx: { attr: { MEN: 0.5, MAIN: 0.4 } }, out: "People ask. You tell them it's you." },
        { t: 'Tell him it needs another coat', fx: { attr: { MEN: 0.8 }, energy: 1, bias: -0.2 }, out: "He takes you quite seriously. He's got the lid off before you can stop him." },
      ] },
    '4b': { icon: '🪜', title: 'The last of the tin',
      text: "The shop's a juice bar now. {boss} has retired, you're told, to a boat, which he's always painting. You've an old bat at home with a square on it where something was once peeled off very neatly.",
      options: [
        { t: 'Find the boat', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, energy: -1 }, out: 'He\'s under it, with a brush. "Pass us that tin," he says, as though you\'d just popped out.' },
        { t: 'Find a sticker and put it back', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "You've still got one, in with the colour chart. It goes exactly over the mark." },
      ] }
  } },
  { id: 'st-agent', age: [20, 30], lv: ['shield', 'test'], cast: { rep: { from: 'new' } }, parts: {
    '1': { icon: '📱', title: 'Call me {repFirst}', lv: ['shield', 'test'],
      text: "{rep} has two phones and rings himself on one of them while he's talking to you, to look busy. He can get you anything, he says. What do you want? You hadn't thought about it. A boat?",
      options: [
        { t: 'Sign for a year and see', roll: [
          { p: 0.6, fx: { energy: 1 }, out: "He's already sold you to a boat company. You will be appearing at a boat show.", next: '2', wait: 12 },
          { p: 0.4, fx: { energy: -1 }, out: "He's already sold you to a boat company. It's a rowing boat. You're the one who's rowing.", next: '2', wait: 12 } ] },
        { t: 'Get your sister to read the contract', fx: { attr: { MEN: 0.6 } }, out: 'She sends it back with nine red circles and one word. {repFirst} says that he likes her, and he sounds afraid.', next: '2', wait: 12 },
      ] },
    '2': { icon: '🛥️', title: 'The boat show',
      text: "There are three hundred boats and eleven people. You're on a small stage in a captain's hat, next to a man dressed as a prawn. {rep} is giving you two thumbs up. It's the same week as a trial match.",
      options: [
        { t: "Finish the day. A deal's a deal", fx: { fame: 1, attr: { MEN: 0.3 }, energy: -1 }, out: "The prawn's an actor. He's played Hamlet. He gives you some really useful advice about nerves.", next: '3', wait: 14 },
        { t: 'Take off the hat and drive to the trial', roll: [
          { p: 0.6, fx: { bias: 0.4, attr: { MEN: 0.4 } }, out: 'You get there with ten minutes in hand and glitter on your neck.', next: '3', wait: 14 },
          { p: 0.4, fx: { bias: -0.3 }, out: "You get there ten minutes late, with glitter on your neck. They've all seen the photographs.", next: '3', wait: 14 } ] },
      ] },
    '3': { icon: '💸', title: 'Where did it go?',
      text: 'There ought to be more in the account than there is. {rep} has an explanation. It lasts for half an hour, with a chart, and both phones ringing. By the end he owes you less than when he started.',
      options: [
        { t: 'Call in an accountant', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "It isn't theft. It's arithmetic, done by someone who's hopeless at it, with his own money in there as well.", next: '4a', wait: 14 },
        { t: 'Sack him on the spot', fx: { form: 1 }, out: 'He turns off both phones. It goes so quiet. "Fair enough," he says.', next: '4b', wait: 14 },
      ] },
    '4a': { icon: '🧮', title: '{repFirst}, with one phone',
      text: "{rep} has paid back every cent. It took him two years. He sold the car. He's got one client now, and one phone, and he'd like to know, no pressure at all, what you actually want.",
      options: [
        { t: "Tell him. You've thought about it now", fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: "He writes it on his hand, and gets you exactly that. There's no boat in it." },
        { t: '"Lunch. You\'re paying"', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, energy: 1 }, out: "He does. In coins, some of it. The prawn's there. They've stayed in touch." },
      ] },
    '4b': { icon: '🦐', title: "The prawn's opening night",
      text: "A ticket has come in the post for a play in a hall above a chemist's. The prawn is Lear. The programme says that he is represented by {rep}, who's in the foyer, selling the ices himself.",
      options: [
        { t: 'Buy two ices and shake his hand', fx: { attr: { MEN: 0.9 }, energy: -1 }, out: '"He\'s going to be huge," says {repFirst}. This time he\'s right.' },
        { t: 'Sit at the back and slip out', fx: { attr: { MEN: 0.4 } }, out: "It's wonderful. You forget to slip out." },
      ] }
  } },
  { id: 'st-heckle', lv: ['shield', 'test'], age: [19, 33], cast: { voice: { from: 'new' } }, parts: {
    '1': { icon: '📣', title: 'The voice behind square', lv: ['shield', 'test'],
      text: "There's one at every ground, but this one can project. It has your middle name. It has your maths results. It belongs to {voice}, who fits tyres and has been working on you since breakfast.",
      options: [
        { t: 'Doff your cap to him', roll: [
          { p: 0.7, fx: { attr: { MEN: 0.6 }, fame: 1 }, out: "He's delighted. He goes and gets louder friends.", next: '2a', wait: 14 },
          { p: 0.3, fx: { form: -1 }, out: "He's delighted. You're out next ball, and he's more delighted.", next: '2a', wait: 14 } ] },
        { t: "Don't hear a thing, all day", roll: [
          { p: 0.6, fx: { attr: { MEN: 0.4 }, form: 1 }, out: 'You don\'t hear it in the shower either, or at three in the morning. "Forty-one per cent for algebra!"', next: '2b', wait: 14 },
          { p: 0.4, fx: { form: -1 }, out: "You don't hear a thing. That includes your partner.", next: '2b', wait: 14 } ] },
      ] },
    '3': { icon: '🤐', title: 'A gap behind square',
      text: "It's the same ground and the same bank, but it's quiet. You catch yourself listening for it. At lunch you ask one of his mates. {voice} has lost his voice. It's his throat. They've had to operate.",
      options: [
        { t: 'Go and see him tomorrow', fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: 'He\'s got a whiteboard. He writes, "Your grip is still awful."', next: '4', wait: 14 },
        { t: 'Get the bank to do his part', fx: { attr: { MEN: 0.7 }, fame: 1 }, out: 'Four thousand people do your middle name and your maths results. Somebody holds a phone up, so that he can hear it.', next: '4', wait: 14 },
      ] },
    '4': { icon: '🛎️', title: 'Behind square, with a bell',
      text: "There's a new sound at the ground. {voice} is back in his seat with a brass bell and a whiteboard. He rings you all the way out. He's written something up, but you'd have to go over to read it.",
      options: [
        { t: 'Go over there and read it', fx: { attr: { MEN: 1 }, energy: -1 }, out: '"Forty-one per cent," it says, and under that, "but look at you now."' },
        { t: 'Send him your maths book', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'Your mum had kept it. He has it framed, over the wheel balancer.' },
      ] },
    '2a': { icon: '🛞', title: 'A flat tyre',
      text: "You've a flat, on a country road, in the rain, and the man who comes out to it has a very familiar chest. {voice} looks at the tyre. He looks at you. He's got absolutely nothing to say.",
      options: [
        { t: '"Louder, mate, I can\'t hear you"', roll: [
          { p: 0.65, fx: { attr: { MEN: 0.7 } }, out: "He laughs so hard he has to sit down on the spare. He won't take a cent for it.", next: '3', wait: 16 },
          { p: 0.35, fx: { energy: -1 }, out: 'He laughs so hard that he lets go of the jack.', next: '3', wait: 16 } ] },
        { t: 'Hold the torch for him', fx: { attr: { MEN: 0.6 } }, out: '"You were unlucky with the algebra," he says at last, from underneath.', next: '3', wait: 16 },
      ] },
    '2b': { icon: '📜', title: "He's brought a sheet",
      text: "It's thirty feet long and it's a drawing of you, with a joke on it which you'll admit is a good one. {voice} is conducting the bank behind square leg. They have harmonies.",
      options: [
        { t: 'Join in on the chorus', fx: { attr: { MEN: 0.3, MAIN: 0.3 }, fame: 1 }, out: "It's a full three seconds before they realise. Then the whole bank stands up.", next: '3', wait: 16 },
        { t: 'Ask for it to be taken down', fx: { attr: { MEN: -0.3 }, bias: -0.1 }, out: 'It is taken down. Next year there are four.', next: '3', wait: 16 },
      ] }
  } },
  { id: 'st-netbowler', lv: ['shield', 'test'], age: [20, 31], cast: { net: { from: 'new', nat: 'IND' } }, parts: {
    '1': { icon: '🌅', title: 'The boy in borrowed shoes', lv: ['shield', 'test'],
      text: "At a camp in India, five hundred kids have turned up to bowl to you. One of them, {net}, is in his brother's shoes with newspaper in the toes. He gets you third ball. He apologises.",
      options: [
        { t: 'Ask him to do it again, slower', roll: [
          { p: 0.7, fx: { attr: { MAIN: 0.5 } }, out: "He does it again. He apologises again. You can't see it that time either.", next: '2', wait: 14 },
          { p: 0.3, fx: { form: -1 }, out: "He does it again. He's very sorry, he says, about the stump. That one was the last of the set.", next: '2', wait: 14 } ] },
        { t: 'Give him your spare pair of spikes', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: "They're two sizes too big. He takes out the newspaper, unfolds it and puts it in the new ones.", next: '2', wait: 14 },
      ] },
    '2': { icon: '📲', title: 'A message at 2 a.m.',
      text: 'A photo of a scorecard, in a script you can\'t read. One name\'s circled. "Seven," {net} has written. "Seven wickets, sir. The shoes are now correct size." It\'s two in the morning where you are.',
      options: [
        { t: 'Ring him straight back', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "His whole street's on the line. You're introduced to a goat.", next: '3', wait: 18 },
        { t: 'Send him a drill to work on', roll: [
          { p: 0.7, fx: { attr: { MAIN: 0.4, MEN: 0.3 } }, out: "He films himself doing it on a roof. He's improved it. You start doing it his way.", next: '3', wait: 18 },
          { p: 0.3, fx: { energy: -1 }, out: "He films himself doing it on a roof. It's a very good drill. You haven't got a roof like his.", next: '3', wait: 18 } ] },
      ] },
    '3': { icon: '🎓', title: 'The job or the ball',
      text: "{net} has been offered a post as a railway clerk, with a pension. His father would like him to take it. The cricket's going well, but it isn't a pension. He's asked you, sir, because you'll be honest.",
      options: [
        { t: '"Take the job. Bowl for the railways"', fx: { attr: { MEN: 0.3, MAIN: 0.3 } }, out: '"They\'ve a team?" you hear his father shout. They do. They\'ve had a team for eighty years.', next: '4a', wait: 20 },
        { t: '"Give the cricket two years"', roll: [
          { p: 0.5, fx: { attr: { MEN: 0.7 } }, out: 'His father agrees to one. {netFirst} says that he can do a lot with one.', next: ['4b', '4c'], wait: 20 },
          { p: 0.5, fx: { attr: { MEN: 0.5 }, form: -1 }, out: "His father doesn't write again. You lie awake and think about pensions.", next: ['4b', '4c'], wait: 20 } ] },
      ] },
    '4a': { icon: '🚂', title: 'Platform six',
      text: 'Another camp in India, and your train has stopped in the middle of nowhere. Then a man in a railway cap walks along the platform to your window. {net} apologises for the delay.',
      options: [
        { t: 'Get off and face an over on the platform', fx: { attr: { MEN: 0.5, MAIN: 0.4 }, fame: 1, energy: -1 }, out: "He gets you third ball. The guard gives you out. The train's eleven minutes late, and nobody's ever explained it." },
        { t: 'Pull him up into the carriage', fx: { attr: { MEN: 0.8 } }, out: "He rides with you for two stops, taking nothing for it, and checks everybody's ticket." },
      ] },
    '4c': { icon: '📺', title: 'Newspaper',
      text: "You're half asleep in front of somebody else's Test match when a new man comes on to bowl. There's newspaper sticking out of one shoe. It can't be needed any more. {net}, says the screen.",
      options: [
        { t: 'Wake the whole house', fx: { attr: { MEN: 1 }, energy: -1 }, out: 'Third ball. You all see it, and nobody sees which way it went. He says sorry to the batsman.' },
        { t: 'Text him, "Shoes?"', fx: { attr: { MEN: 0.4, MAIN: 0.3 } }, out: 'It comes back at the tea break. "Correct size, sir."' },
      ] },
    '4b': { icon: '🏟️', title: 'Third ball', lv: ['test'],
      text: 'Eighty thousand people at a practice match. The new bowler\'s nervous, and he has newspaper sticking out of one shoe. He doesn\'t need it any more. It\'s for luck. {net} mouths, "Sorry, sir."',
      options: [
        { t: 'Mouth back, "What for?"', fx: { attr: { MEN: 1 }, energy: -1 }, out: 'Third ball, naturally. He has the decency to apologise again as you go past.' },
        { t: "Play the third ball with everything you've got", fx: { attr: { MAIN: 0.8 } }, out: "You survive it. You survive the fourth. He's laughing, you're laughing. Nobody else there has any idea." },
      ] }
  } }
]);
