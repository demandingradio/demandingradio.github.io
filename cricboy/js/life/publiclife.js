/* Cricboy life events: publiclife */
CB.addLife([
  { id: 'pb-statue', icon: '🗿', title: 'A statue made of butter', who: 'any', need: 'fame',
    text: "The agricultural show does one each year. You're life-sized, in butter, in a fridge with a window. They've given you wonderful calves.",
    options: [
      { t: 'Go and stand next to it', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, fame: 1 }, out: 'A small boy looks from one to the other. "That one\'s better," he says.' },
        { p: 0.4, fx: { fame: -1 }, out: 'You lean on it. Well, somebody had to.' } ] },
      { t: 'Ask what happens to it afterwards', fx: { attr: { MEN: 0.4 }, energy: 1 }, out: 'Scones.' },
    ] },
  { id: 'pb-streetname', icon: '🪧', title: 'A street with your name on', who: 'any', need: 'fame',
    text: "The new estate has two roads named after parrots, and one, in between, named after you. It's quite short. It's a dead end, in fact, but as they said on the phone, it's got excellent drainage.",
    options: [
      { t: 'Go to the opening', roll: [
        { p: 0.65, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1 }, out: "You cut a ribbon. A family's moving in to number four. You help them with the fridge." },
        { p: 0.35, fx: { energy: -1 }, out: "You help them in with the fridge. Then it's the piano. They've got a lot of brothers, but none of them came." } ] },
      { t: 'Drive past it one night, on your own', fx: { attr: { MEN: 0.6 } }, out: "Somebody's chalked a wicket on the road." },
    ] },
  { id: 'pb-lookalike', icon: '🪞', title: 'A man who looks like you', who: 'any', need: 'fame',
    text: "He's been doing supermarket openings. He's cheaper than you, he's got better hair, and people say he's lovely with the old folk.",
    options: [
      { t: 'Hire him for the day', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, energy: 2 }, out: "He does two functions and a school. You're asleep. You get a letter to say you've never been so charming." },
        { p: 0.4, fx: { fame: -1 }, out: "He's opened a rival to your sponsor. He was, they say, extremely charming about it." } ] },
      { t: 'Go and meet him', fx: { attr: { MEN: 0.6 } }, out: "He's a roofer. He's so nervous he can't hold his tea. You swap hats, and nobody can tell, apart from his dog." },
    ] },
  { id: 'pb-cabinet', icon: '🧷', title: 'A museum of one', who: 'any',
    text: "A retired postman in the hills has given over his front room to you. Every scorecard, every ticket. One of your actual socks. He charges two dollars, and there's a guest book.",
    options: [
      { t: 'Pay your two dollars', fx: { attr: { MEN: 0.7 } }, out: "He doesn't know what to do. He shows you round yourself, very quietly. You learn a few things." },
      { t: 'Send him the other sock', fx: { attr: { MEN: 0.5 }, fame: 1, energy: -1 }, out: "He rings, and he can't talk. His wife has to do it." },
    ] },
  { id: 'pb-kidsinterview', icon: '🎙️', title: 'Questions from the under-eights', who: 'any',
    text: 'The junior reporter\'s six. She has a microphone made out of a toilet roll, and she\'s looked at you for a long time before beginning. "What," she says, "is your favourite cheese?"',
    options: [
      { t: 'Answer it with care', fx: { attr: { MEN: 0.6 }, fame: 1, energy: -1 }, out: "It's the best interview you've ever given. You came down in favour of the holey one, and gave your reasons." },
      { t: 'Ask her hers', fx: { attr: { MEN: 0.5 } }, out: '"I\'m asking the questions," she says.' },
    ] },
  { id: 'pb-petition', icon: '✍️', title: '4,000 signatures', who: 'any', lv: ['shield'], need: 'capped',
    text: "Four thousand people want you back in the Test side, and they've signed a petition. Your mother's on it nine times, in different pens.",
    options: [
      { t: '"Thanks, but let the scorebook do it"', fx: { attr: { MEN: 0.5 }, bias: 0.1 }, out: "They liked that. The next sheet's got six thousand." },
      { t: 'Count your mother', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.4 }, energy: 1 }, out: "Eleven. She'd done two with her left hand." },
        { p: 0.3, fx: { bias: -0.2 }, out: "The chairman's counted her as well. He's a very thorough man." } ] },
    ] },
  { id: 'pb-wrong-room', icon: '🎤', title: 'The wrong conference', who: 'any',
    text: "It was meant to be a sports lunch. There are three hundred dentists. You've been introduced and clapped, and you're standing at the thing with the microphone, and slide one's a molar.",
    options: [
      { t: 'Talk about pressure', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.5 }, fame: 1 }, out: 'You get a standing ovation, and a check-up. You have two that want watching.' },
        { p: 0.3, fx: { attr: { MEN: 0.4 } }, out: "You'd forgotten the joke about the dentist until you were half way through it." } ] },
      { t: 'Find the right room', fx: { energy: 1 }, out: "There's a cricket crowd in there, listening to an endodontist. They're quite taken with him." },
    ] },
  { id: 'pb-kidcommentary', icon: '🎧', title: 'He does the voice', who: 'any',
    text: "In front of you on the bus there's a boy of ten doing the whole commentary for a match that isn't happening. You've just been brought on, or you've just come in. He's got you doing extremely well.",
    options: [
      { t: "Don't let him know", fx: { attr: { MEN: 0.7 }, form: 1, energy: -1 }, out: 'You go on to win it for them. You miss your stop, because you want to see how.' },
      { t: '"How many do we need?"', fx: { attr: { MEN: 0.6 }, fame: 1 }, out: 'He turns round. He has no voice at all now. Then he says, "Four."' },
    ] },
  { id: 'pb-prank-call', icon: '📞', title: '"It\'s the Prime Minister here"', who: 'any', lv: ['test', 'shield'], need: 'big',
    text: "He'd like to say congratulations. It's quite a good impression, you have to admit. {mate} has done the Pope, and a man from the tax office. You tell him what he can do.",
    options: [
      { t: 'Ring back and say sorry', fx: { attr: { MEN: 0.4 }, fame: 1, energy: -1 }, out: "It was the Prime Minister. He thought it was rather funny. He's told everybody." },
      { t: 'Do your own voice back to him', fx: { attr: { MEN: 0.3 }, energy: 1 }, out: "You do the King. It goes on for quite a while. A lady comes on the line, and she says he's got another meeting." },
    ] },
  { id: 'pb-tea-towel', icon: '🫖', title: 'Your face on a tea towel', who: 'any', need: 'fame',
    text: "Eleven cricketers and a map, on a tea towel. You're over Tasmania. It's quite a good likeness, except that somebody at the printer's given you a beard.",
    options: [
      { t: 'Grow the beard', roll: [
        { p: 0.6, fx: { energy: 1, fame: 1 }, out: "It comes in ginger. You look like the tea towel's brother." },
        { p: 0.4, fx: { energy: -1 }, out: "It comes in in four places. None of them's on the tea towel." } ] },
      { t: 'Buy two, one for your nan', fx: { attr: { MEN: 0.5 }, energy: -1 }, out: "She won't use it. She dries up with the old one, and looks at the new one." },
    ] },
  { id: 'pb-street-artist', icon: '🎨', title: 'Four storeys high', who: 'any', need: 'fame',
    text: "Someone's painted you on the end of a block of flats. You have one foot by the bins, and your head's by the aerials. A lady lives in your left eye. She'd like a word about the noise.",
    options: [
      { t: 'Go up and have tea in your eye', fx: { attr: { MEN: 0.6 } }, out: '"I didn\'t know who you were," she says. "I\'d asked for a heron."' },
      { t: 'Take the photo from across the road', fx: { fame: 1, attr: { MEN: 0.3 }, energy: -1 }, out: "Someone's walked in front of you and he's asked if you'd mind moving, since he wants to get that cricketer in." },
    ] },
  { id: 'pb-schoolplay', icon: '🎭', title: "You're in the Nativity", who: 'any',
    text: 'It\'s a primary school near your ground. They\'ve made room for a cricketer. You come in after the shepherds. You have one line, and it\'s "I have brought a bat."',
    options: [
      { t: 'Learn it', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 } }, out: '"I have brought a bat," you say. It gets a hand. Joseph asks if he could have a go of it.' },
        { p: 0.4, fx: { attr: { MEN: 0.5 } }, out: 'You dry. In front of ninety mums. A sheep has to tell you it.' } ] },
      { t: 'Donate the bat, and watch', fx: { attr: { MEN: 0.5 } }, out: "The sheep does your line. It's very moving." },
    ] },
  { id: 'pb-blindcricket', icon: '🔔', title: 'The ball with the bell in it', who: 'any',
    text: 'You came to a blind cricket session "to help out". Now you\'re in a blindfold, and the ball\'s rattling at you from somewhere. The keeper says, kindly, that you\'re facing the wrong way.',
    options: [
      { t: 'Stay for the whole day', roll: [
        { p: 0.65, fx: { attr: { MAIN: 0.6, MEN: 0.5 } }, out: "You're out nine times. You've never listened to a cricket ball before, and you can't now stop." },
        { p: 0.35, fx: { inj: 1 }, out: 'You listen to all of it, very hard, right up to where it hits you.' } ] },
      { t: 'Bring the squad next week', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, bias: 0.2 }, out: 'You lose by 140 runs. {mate} walked into the sea.' },
    ] },
  { id: 'pb-prison', icon: '🧱', title: 'A match inside', who: 'any', lv: ['shield', 'seconds'],
    text: "The prison's got an eleven. They've been practising for a year. They're very polite and very good, and as their captain points out, it's a home game. It's always a home game.",
    options: [
      { t: 'Play as hard as you would anywhere', fx: { attr: { MEN: 0.4 }, form: 1, energy: -1 }, out: 'They\'d have known if you hadn\'t. You win by two runs. Every one of them says "See you next year," and one of them hopes not.' },
      { t: 'Spend tea at their table', fx: { attr: { MEN: 0.7 } }, out: "He has a boy who bowls. He hasn't seen it. You go to see it for him, and you write him two pages." },
    ] },
  { id: 'pb-radio-dedication', icon: '📻', title: '"This one\'s for {first}"', who: 'any', need: 'quiet',
    text: 'At ten to twelve at night, on the local station: a slow song, to {first}, "who\'s having a rough trot, from everybody at the bakery." You\'d thought that nobody knew.',
    options: [
      { t: 'Go in and buy a loaf', fx: { attr: { MEN: 0.7 } }, out: "Nobody says a word about it. They've put an extra bun in the bag." },
      { t: 'Lie there and listen to it', fx: { attr: { MEN: 0.5, MAIN: -0.2 }, energy: 1 }, out: "It's a terrible song. It's just about the best song you've ever heard." },
    ] },
  { id: 'pb-taxi-meter', icon: '🚕', title: "He won't start the meter", who: 'any', lv: ['shield', 'test'],
    text: 'The driver has turned the meter off. He\'s got one question, and he\'s been carrying it around since the game in February. "Why," he says, "did you bowl him?" You weren\'t captain. You weren\'t playing.',
    options: [
      { t: 'Explain it all the same', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, energy: 1 }, out: 'He\'s crying by the bridge. "I can sleep now," he says.' },
        { p: 0.4, fx: { bias: -0.2 }, out: "He's got it on his phone. It's on the radio by the time you've found your key." } ] },
      { t: '"I\'ve asked myself that"', fx: { attr: { MEN: 0.5 } }, out: 'He takes you round by the river, so that the two of you can go through it over by over.' },
    ] },
  { id: 'pb-wax', icon: '🕯️', title: 'The wax man wants your ears', who: 'any', need: 'fame',
    text: "You're being done in wax. Five hours of measuring so far. A man with callipers says that one of your ears is a centimetre lower than the other. He's told a colleague. The colleague's come to see.",
    options: [
      { t: '"Do them level"', fx: { attr: { MEN: 0.2 }, fame: 1 }, out: "Nobody can say why, but it doesn't look like you." },
      { t: '"Do them as they are"', roll: [
        { p: 0.7, fx: { attr: { MEN: 0.6 } }, out: 'Your nan goes to see it. She licks her hanky and cleans its face.' },
        { p: 0.3, fx: { fame: -1 }, out: "They've done them as they are, and then a bit more. There's a queue for the photograph." } ] },
    ] },
  { id: 'pb-fanmail-quit', icon: '💌', title: 'A boy who wants to give up', who: 'any',
    text: '"Dear {first}," it says, "I got out first ball three times and I am going to do swimming." He\'s put in a stamp for you to answer with. He\'d coloured in the stamp.',
    options: [
      { t: "Tell him how many first-ball ducks you've had", fx: { attr: { MEN: 0.4, MAIN: 0.3 }, energy: -1 }, out: "He's going to do both. He's enclosed a drawing. You're in it, and you're on fire, or else it's hair." },
      { t: "Tell him that swimming's good", fx: { attr: { MEN: 0.6 } }, out: "He writes again in June. He's a swimmer. He's still got your letter, and he bowls at the pool wall." },
    ] },
  { id: 'pb-honorary-degree', icon: '🎓', title: 'A doctor, sort of', who: 'any', need: 'fame', age: [26, 45],
    text: "The university's giving you a degree for services to standing in a field. You've to wear a floppy hat and a long red gown. {mate} has already asked you to look at his knee.",
    options: [
      { t: 'Say something to the real graduates', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, fame: 1 }, out: "You tell them about failing. They'd had a politician last year, and he didn't mention it." },
      { t: 'Trip up the steps', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "You save it with a forward roll. The hat stays on. There's a roar." },
        { p: 0.5, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'You bring down a professor of law.' } ] },
    ] },
  { id: 'pb-roadsign', icon: '🛣️', title: '"Welcome to the home of…"', who: 'any', need: 'fame',
    text: 'Your home town\'s put up a sign on the highway. It has your name on it, under the big potato. By the second week somebody\'s added a moustache, and "OWES ME $20".',
    options: [
      { t: 'Go and find him, and pay him', fx: { attr: { MEN: 0.7 }, fame: 1, energy: -1 }, out: "It was for a pie, in Year Nine. He's framed the twenty." },
      { t: 'Leave it up there', fx: { attr: { MEN: 0.5 }, energy: 1 }, out: 'The council offer to clean it. The town votes against.' },
    ] },
  { id: 'pb-lipreader', icon: '👄', title: "They've read your lips", who: 'any', lv: ['test', 'shield'],
    text: 'A television programme got a lip-reader in to see what it was that you said to {mate} when he dropped that catch. She\'d said it was "Never mind, lovely."',
    options: [
      { t: '"That\'s exactly what I said"', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.4 }, fame: 1 }, out: '{mate} was there. {mate} has had it printed on a mug.' },
        { p: 0.4, fx: { bias: -0.2 }, out: "They play it again, slowly. It's got a good many more syllables than that." } ] },
      { t: 'Put a hand over your mouth from now on', fx: { attr: { MEN: 0.3 }, bias: 0.1 }, out: 'She has a theory about your eyebrows.' },
    ] },
  { id: 'pb-auction-lunch', icon: '🔨', title: 'Sold, to the lady in green', who: 'any',
    text: 'You were lot nineteen: "Lunch with a cricketer". You went for six hundred dollars, after some hard bidding, to a lady who\'d thought it was for a cricket table.',
    options: [
      { t: 'Take her to lunch', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "She's never seen a game. She asks why you do it. You're both still there when they bring the dinner menus." },
      { t: 'Build her the table', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 } }, out: "It rocks a bit. She's put a beer mat under it, and she's written to say it's perfect." },
        { p: 0.4, fx: { energy: -2 }, out: 'You were doing very well until the saw.' } ] },
    ] },
  { id: 'pb-chant-wrong', icon: '🎶', title: 'A chant with your statistics in', who: 'any', lv: ['test', 'shield'],
    text: "It scans beautifully. It has your average in it, to two decimal places, and it has to be changed after every game. There's a man with a calculator, and he brings them in.",
    options: [
      { t: 'Get a nice round number, for his sake', roll: [
        { p: 0.55, fx: { form: 1, attr: { MEN: 0.3 } }, out: 'You wave at him. He\'s in floods. It rhymes with "heaven".' },
        { p: 0.45, fx: { form: -1 }, out: "You're four short of it. He's got to do it in thirds." } ] },
      { t: 'Ask for the words to be printed on the ticket', fx: { fame: 1, attr: { MEN: 0.3 } }, out: 'Sixteen thousand people are singing long division.' },
    ] },
  { id: 'pb-weatherman', icon: '🌤️', title: 'Do the weather', who: 'any', need: 'fame',
    text: "The weatherman's been taken ill, and you were in the building about something else. Now you're in front of a green wall, live, pointing at things you can't see.",
    options: [
      { t: '"It\'ll be hot"', roll: [
        { p: 0.6, fx: { fame: 1, attr: { MEN: 0.2, MAIN: 0.2 } }, out: "It's hot. You're the most accurate that they've ever had." },
        { p: 0.4, fx: { fame: 1, attr: { MEN: 0.3 } }, out: "Your arm was over Darwin. They've brought in the washing right across the Top End." } ] },
      { t: 'Give them the pitch report', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.2, MAIN: 0.2 }, fame: 1 }, out: "You tell the nation that there's a bit of grass on Queensland, and it ought to turn by Thursday." },
        { p: 0.4, fx: { fame: -1 }, out: "You've given out the pitch report for a place that's just had a cyclone." } ] },
    ] },
  { id: 'pb-tribute-act', icon: '🎸', title: 'Unplugged, in a shed', who: 'any', age: [24, 45],
    text: "Four of you used to be in a band, at school. Someone's found the tape. Someone's booked the shed. You're the one on the triangle, and the triangle's been in your mum's kitchen drawer for years.",
    options: [
      { t: 'One night only', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.6 }, energy: -1 }, out: "Sixty people. You come in on the wrong bar, with total confidence. It's the best noise you've ever made." },
        { p: 0.4, fx: { energy: -2 }, out: 'The tape was better. It was a good deal shorter, too.' } ] },
      { t: 'Burn the tape', fx: { energy: 1 }, out: 'There were copies.' },
    ] }
]);
