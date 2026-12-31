/* Cricboy life events: allround */
CB.addLife([
  { id: 'ar-lunch', icon: '🥪', title: 'Lunch for two jobs', who: 'ar',
    text: "You were in at lunch and you're bowling first over after it. You have forty minutes, a plate of pasta, and a physio who wants you flat on the floor.",
    options: [
      { t: 'Eat', roll: [
        { p: 0.6, fx: { energy: 1, form: { bowl: -0.05, n: 1 } }, out: 'You bowl the first over with a kilo of penne aboard. The keeper can hear it.' },
        { p: 0.4, fx: { energy: -1, form: { bowl: -0.05, n: 1 } }, out: 'The second helping was the mistake. You ask fine leg to field your own follow-through.' } ] },
      { t: 'Lie on the floor', fx: { form: { bowl: 0.04, n: 1 }, energy: -1 }, out: 'You come out loose and starving. Somebody passes you a banana at fine leg.' },
      { t: 'Eat on the floor', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'It can be done, if you accept some losses down the shirt.' },
    ] },
  { id: 'ar-gloves-ball', icon: '🧤', title: 'Which bag today?', who: 'ar', lv: ['shield', 'seconds'],
    text: "The ute has room for one big bag. Batting gear or bowling gear? You've never in your life had to look at it like that.",
    options: [
      { t: 'Batting bag. Borrow some boots', fx: { attr: { BAT: 0.4 }, form: { bowl: -0.05, n: 1 } }, out: 'The boots belong to a man with very different feet and very different ideas.' },
      { t: 'Bowling bag. Borrow a bat', roll: [
        { p: 0.5, fx: { attr: { BOWL: 0.4 }, form: { bat: 0.06, n: 1 } }, out: "It's like writing with someone else's hand. You do pick up a nice pull shot." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: "It's like writing with someone else's hand. What you write is 4." } ] },
      { t: 'Leave the esky behind', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, energy: -1 }, out: 'Twelve men look at you, and at the place where the esky should be.' },
    ] },
  { id: 'ar-number', icon: '🔟', title: 'Seven, eight or three', who: 'ar', lv: ['shield', 'test'],
    text: "You've batted at seven, eight and three in your last three matches. The scoreboard man has your name on a hook so that he doesn't have to keep walking.",
    options: [
      { t: 'Ask for one number and stick to it', fx: { attr: { BAT: 0.5 }, bias: -0.2 }, out: '"Seven," says the captain. You had it written on your hand in case he said nine.' },
      { t: "Say you'll go anywhere", fx: { attr: { MEN: 0.6 }, bias: 0.2 }, out: 'You bat at five the next day. The scoreboard man takes up smoking again.' },
    ] },
  { id: 'ar-secondspell', icon: '🥵', title: 'The third spell nobody wants', who: 'ar', lv: ['shield', 'test'],
    text: "Two quicks are cooked and the spinner has a blister. It's twenty to six. The captain has started walking towards you with his eyebrows up.",
    options: [
      { t: 'Take the ball before he asks', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.5 }, bias: 0.3, energy: -2 }, out: "Six overs for nine. You can't lift your arms to take your jumper back." },
        { p: 0.4, fx: { energy: -2, form: { bowl: -0.05, n: 1 } }, out: "Six overs for thirty-one. He'd have asked somebody else, it turns out." } ] },
      { t: '"I\'m in at six tomorrow, skip"', fx: { form: { bat: -0.05, n: 1 }, bias: -0.3 }, out: 'He nods and gives it to a batter, who enjoys himself far too much.' },
    ] },
  { id: 'ar-warmups', icon: '🏃', title: 'Everyone else has gone in', who: 'ar',
    text: "The batters warm up at nine and the bowlers at half past. You've been out here for both. The groundsman has asked if you'd like to be watered.",
    options: [
      { t: 'Invent your own warm-up, half as long', fx: { attr: { FIT: 0.4 }, energy: 1 }, out: 'It has seven steps and one of them is a sit-down. Two others have joined.' },
      { t: 'Keep doing both', fx: { attr: { FIT: 0.8 }, energy: -1 }, out: "By the third week you're the fittest man at the ground, and the only one who misses breakfast." },
    ] },
  { id: 'ar-century-ofoverrs', icon: '🧮', title: 'Your body has a spreadsheet', who: 'ar', age: [20, 32],
    text: 'Someone in an office has added up your balls bowled, balls faced and metres run, and coloured the total in red. He has written "wow" beside it. He is not a cricketer.',
    options: [
      { t: "Take the week off he's offering", fx: { rest: 1, energy: 1 }, out: 'You last about a day and a half, and then paint a fence.' },
      { t: 'Ask what a green number would look like', fx: { attr: { FIT: 0.6, MEN: 0.3 } }, out: '"A batter," he says.' },
    ] },
  { id: 'ar-lastmanbowl', icon: '🫳', title: 'Partnership breaker', who: 'ar', lv: ['shield', 'test'],
    text: "They've put on 140 and the captain's tried everybody. He throws you the ball the way you'd throw a coin in a fountain.",
    options: [
      { t: 'Something daft, wide of the crease', roll: [
        { p: 0.4, fx: { form: { bowl: 0.04, n: 2 }, attr: { BOWL: 0.4 } }, out: "He chops on, laughing, and stops laughing. The captain says he'd had a feeling." },
        { p: 0.6, fx: { form: { bowl: -0.05, n: 1 }, attr: { MEN: 0.3 } }, out: 'Fourteen off it. The fountain keeps the coin.' } ] },
      { t: 'Tight and dull. Make them come to you', fx: { attr: { BOWL: 0.6 } }, out: 'Four overs for three. It breaks at the other end, and you both know why.' },
    ] },
  { id: 'ar-shower', icon: '🚿', title: "You're in again", who: 'ar',
    text: "All out before tea. You've bowled nineteen overs and you've got one leg in the shower, and that was another wicket. You're in next.",
    options: [
      { t: 'Go out with wet hair and no plan', roll: [
        { p: 0.55, fx: { form: { bat: -0.05, n: 2 } }, out: "You're too tired to think, and it's a revelation." },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 }, energy: -1 }, out: "You're out before your hair's dry." } ] },
      { t: 'Ask the keeper to go ahead of you', fx: { energy: 1, bias: -0.2 }, out: "He makes thirty. He'd like to do it every week." },
    ] },
  { id: 'ar-allrounderbat', icon: '⚖️', title: 'A lighter bat', who: 'ar',
    text: "Your shoulders are always tired, so you've tried a bat that's 80 grams lighter. It goes through the air like a fly swat. The ball goes slightly less far.",
    options: [
      { t: 'Go light', roll: [
        { p: 0.55, fx: { attr: { BAT: 0.6 }, form: { bat: 0.06, n: 1 } }, out: "You start hitting it later, which you'd been told to do since you were thirteen." },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 } }, out: 'You get through your shot before the ball has left his hand.' } ] },
      { t: 'Stay heavy and get in the gym', fx: { attr: { FIT: 0.6, BOWL: 0.2 }, energy: -1 }, out: "The bat hasn't changed. It just feels as though it's apologised." },
    ] },
  { id: 'ar-kidchoice', icon: '🧒', title: 'Another all-rounder, aged ten', who: 'ar',
    text: "A ten-year-old wants to know which you like more. He's told his dad he'll do whichever one you say. His dad has gone very still.",
    options: [
      { t: '"I\'ve never been able to pick. Don\'t you either"', fx: { attr: { MEN: 0.8 } }, out: "The dad mouths a word at you. You think it's thanks." },
      { t: '"Bowling. You get to have another go"', fx: { attr: { MEN: 0.4 }, form: { bowl: 0.04, n: 1 } }, out: 'He runs off to have another go.' },
      { t: '"Batting. You get a sit-down first"', fx: { attr: { MEN: 0.2, MAIN: 0.2 }, form: { bat: -0.05, n: 1 } }, out: 'He sits down straight away, to practise.' },
    ] },
  { id: 'ar-cutlunch', icon: '🎳', title: 'Bowling to yourself', who: 'ar', lv: ['shield', 'seconds'],
    text: "In the nets you bowl an over at the coach's stump cam, then walk down and face the bowling machine set to your own bowling. You'd never thought you were this annoying.",
    options: [
      { t: 'Learn to play yourself', fx: { attr: { BAT: 0.6 }, energy: -1 }, out: 'Leave it alone and wait. He gets bored, this bloke.' },
      { t: 'Learn to bowl to yourself', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.6 } }, out: "He can't stand a full straight one. You'd rather not have known." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 }, attr: { MEN: 0.3 } }, out: "You find out how, and so does the batter at the other end, who'd been listening." } ] },
    ] },
  { id: 'ar-sub', icon: '🩹', title: 'Bat with nine fingers', who: 'ar',
    text: 'A return catch has taken the skin off your bowling palm. The doctor wraps it, looks at the bandage, and says you can do one of your two jobs.',
    options: [
      { t: 'Bat', fx: { form: { bat: -0.05, n: 1 }, attr: { BAT: 0.3 }, inj: 1 }, out: "You learn to hold on with the other hand, as they'd always told you to." },
      { t: 'Wait until you can do both', fx: { rest: 1, attr: { MEN: 0.4 } }, out: 'You sit with your hand in the air for a week, like someone who has always got a question.' },
    ] },
  { id: 'ar-contract', icon: '📝', title: 'One player, two pay scales', who: 'ar', age: [20, 33],
    text: 'The contract has a box for "primary skill". There\'s a batting grade and a bowling grade, and you\'ve been put in the lower one for each. Your manager calls it "conservative".',
    options: [
      { t: 'Argue that one and one is two', roll: [
        { p: 0.5, fx: { attr: { MEN: 0.5 }, bias: 0.2 }, out: "They'd never heard it put like that. They move you up one." },
        { p: 0.5, fx: { attr: { MEN: 0.3 }, bias: -0.2 }, out: "They'd heard it put like that by every all-rounder since 1964." } ] },
      { t: 'Sign, and make them look silly', fx: { form: 2 }, out: 'You sign so hard it goes through on to the desk.' },
    ] },
  { id: 'ar-newballpads', icon: '🦺', title: 'Pads or spikes for the last hour?', who: 'ar', lv: ['shield', 'test'],
    text: "Eight down, forty minutes left. If the last two fall you'll be opening the bowling. If they don't, you're the not-out man's runner. You have a pad on one leg.",
    options: [
      { t: 'Take the pad off. Back yourself to bowl', fx: { form: { bowl: 0.04, n: 1 }, energy: -1 }, out: 'Two balls later you have the new cherry in your hand and a warm left shin.' },
      { t: 'Leave it on', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'They bat it out. You spend forty minutes dressed for half a match.' },
    ] },
  { id: 'ar-reversekid', icon: '🔄', title: 'Bowl with the other arm?', who: 'ar', age: [17, 24],
    text: "The biomechanist has noticed you throw left-handed when you're thinking about something else. She'd like to know if you've ever tried to bowl with it.",
    options: [
      { t: 'Try it for a month, in secret', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.3, MEN: 0.4 }, energy: -1 }, out: 'You are, it turns out, a perfectly bad left-arm spinner. The secret is safe.' },
        { p: 0.4, fx: { energy: -1, attr: { MEN: 0.2 } }, out: "Second week, a ball gets away from you. It wasn't the net next door, it was the office." } ] },
      { t: 'Leave it. Two jobs are plenty', fx: { energy: 1 }, out: "You've now started noticing which hand you use to open doors." },
    ] },
  { id: 'ar-fifers', icon: '5️⃣', title: 'Out for nought, five for thirty', who: 'ar', need: 'big',
    text: "Everybody's shaking your hand about the bowling, and you keep trying to tell them about the ball that got you out.",
    options: [
      { t: 'Go and sort out the batting tonight', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.6 }, energy: -1 }, out: 'The caretaker turns the lights off on you. You bat on for a bit.' },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 }, energy: -1 }, out: 'You find four things wrong. You had one when you came in.' } ] },
      { t: 'Shut up and enjoy it', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, form: { bowl: 0.04, n: 1 } }, out: 'A round of drinks. You mention the ball that got you out only once.' },
    ] },
  { id: 'ar-floatingfield', icon: '🧲', title: 'Fielding between overs', who: 'ar',
    text: "You've just bowled your ninth and the captain has you running in from deep cover. You look for a slip, and first slip looks back at you like a man with a window seat.",
    options: [
      { t: 'Ask for a rest in the cordon', fx: { energy: 1, attr: { FLD: -0.3 } }, out: 'One comes to you at catchable height. You were having a rest.' },
      { t: 'Stay out there and run', roll: [
        { p: 0.6, fx: { attr: { FLD: 0.7 }, energy: -1 }, out: "A run-out, from side on, with an arm that's hanging by a thread." },
        { p: 0.4, fx: { energy: -2 }, out: 'A run-out chance, and an arm like a wet sleeve. It bounces three times and stops.' } ] },
    ] },
  { id: 'ar-benchmark', icon: '📺', title: 'The graphic with the greats', who: 'ar', lv: ['test'],
    text: "They've put up your batting average minus your bowling average. It's a good number. There are four names above it, and you've had two of them on your bedroom wall.",
    options: [
      { t: 'Look at it for a while', fx: { attr: { MEN: 0.7 } }, out: "Then you go and bowl a long hop. It's a humbling game." },
      { t: "Don't look. Bowl", fx: { form: { bowl: 0.04, n: 1 }, fame: 1, energy: -1 }, out: "Someone sends you a picture of it anyway. Your mum's put it on a tea towel." },
    ] },
  { id: 'ar-spintoo', icon: '🌀', title: 'Seam or spin today?', who: 'ar', lv: ['shield', 'seconds'],
    text: "The pitch is a dust heap and you're a seamer. The captain remembers that you bowled off-breaks at school. You'd hoped that nobody remembered that.",
    options: [
      { t: 'Roll them out', roll: [
        { p: 0.5, fx: { attr: { BOWL: 0.6 }, form: { bowl: 0.04, n: 1 } }, out: 'One turns so far the umpire looks at the pitch. You act as though you had meant it.' },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, attr: { MEN: 0.4 } }, out: "It's just like school. Someone hits it into the car park." } ] },
      { t: 'Cutters, off a short run', fx: { attr: { BOWL: 0.6 } }, out: "It's a compromise, and you're good at those." },
    ] },
  { id: 'ar-throwdowns', icon: '🙋', title: 'You never get a throwdown', who: 'ar',
    text: "You've bowled to all the batters and they've all gone in for a coffee. You're standing there in pads. There's you, a bucket of balls and a very long shadow.",
    options: [
      { t: 'Start charging them. One for one', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.6, MEN: 0.2 } }, out: "You've a ledger now. The opener owes you two hundred and forty." },
        { p: 0.4, fx: { bias: -0.2 }, out: "They pay you in throwdowns. They're terrible. You're out twice to a man eating a roll." } ] },
      { t: 'Hit them off a tee, alone, till dark', fx: { attr: { BAT: 0.5 }, energy: -1 }, out: 'It\'s rather peaceful. You could get used to nobody saying "good areas".' },
    ] },
  { id: 'ar-injuredsplit', icon: '🔀', title: 'Half fit', who: 'ar', lv: ['shield', 'test'],
    text: 'The hamstring\'s good enough to bat and not good enough to bowl. The coach has asked you to be "honest about where you\'re at". He has a list in his hand with one gap.',
    options: [
      { t: '"I can bat. I can\'t bowl. That\'s it"', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, form: { bat: -0.05, n: 1 } }, out: "They pick you at five. It's odd out there with nothing to do afterwards." },
      { t: '"I\'ll be right"', roll: [
        { p: 0.45, fx: { attr: { BOWL: 0.4 }, bias: 0.3 }, out: 'You are, somehow. You take three for next to nothing off half a run.' },
        { p: 0.55, fx: { inj: 2, bias: -0.3 }, out: "You aren't. Ball four. Everybody at the ground hears you find out." } ] },
    ] },
  { id: 'ar-oldlabel', icon: '🏷️', title: '"Genuine" all-rounder', who: 'ar', lv: ['shield', 'test'],
    text: 'A former player says there hasn\'t been a "genuine" all-rounder in this country for twenty years. He says it standing beside you, with a microphone, at a breakfast.',
    options: [
      { t: '"I\'m quite genuine, thanks"', fx: { fame: 1, attr: { MEN: 0.4 } }, out: 'It gets a very big laugh, from everyone but him.' },
      { t: 'Pour him some more juice', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'He asks what you do.' },
    ] },
  { id: 'ar-hundredpct', icon: '🔋', title: 'Two batteries', who: 'ar', age: [18, 27],
    text: "{coach} says you train at bowling as if you've got batting to go to, and bat as if you've just been bowling. He's right, too. You had one eye on the clock when he said it.",
    options: [
      { t: 'One whole day for each', fx: { attr: { BAT: 0.4, BOWL: 0.4 }, energy: -1 }, out: "On Thursdays you're a batter. You go so far as to carry your own bat." },
      { t: 'Less of both, but all there', fx: { attr: { MAIN: 0.5, MEN: 0.3 } }, out: "Forty minutes. No phone. You go home feeling you've been somewhere." },
    ] },
  { id: 'ar-kitweight', icon: '🎒', title: 'Excess baggage', who: 'ar', lv: ['shield', 'test'],
    text: "Two pairs of spikes, two pairs of rubbers, four bats, three pairs of gloves, two sets of whites. The man at the check-in desk asks if you're moving house.",
    options: [
      { t: 'Pay up', fx: { energy: 1 }, out: 'You wear the pads on to the plane to save sixteen dollars.' },
      { t: 'Get the batters to carry some', fx: { attr: { MEN: 0.5 } }, out: 'They moan all the way there. You remind them who bowls to them.' },
    ] },
  { id: 'ar-nohundred', icon: '💯', title: 'Never both on one day', who: 'ar', age: [21, 32],
    text: "The statistician tells you that you've never made fifty and taken three wickets on the same day. He wasn't being unkind. He thought you'd like to have something to do.",
    options: [
      { t: 'Make it a project', roll: [
        { p: 0.5, fx: { form: 1, attr: { MEN: 0.4 } }, out: 'You get to 44 and two. You have never tried so hard to get a number eleven out.' },
        { p: 0.5, fx: { form: -1 }, out: "You get two and 44, and it's the wrong way round, and you've dropped a catch thinking about it." } ] },
      { t: 'Ask him to find a kinder number', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "He's back within the hour. You've never been out in the first over on a Sunday." },
    ] },
  { id: 'ar-mentorbowl', icon: '🧑‍🏫', title: 'The batters want a word', who: 'ar', need: 'capt',
    text: 'Your fast bowlers say you never bowl yourself enough. Your batters say you bowl yourself too much. The meeting was called by you.',
    options: [
      { t: 'Bowl more', roll: [
        { p: 0.55, fx: { attr: { BOWL: 0.5 }, form: { bat: 0.06, n: 1 } }, out: 'You take the new ball, and the blame, and three for forty.' },
        { p: 0.45, fx: { energy: -1, form: { bowl: -0.05, n: 1 } }, out: 'You take the new ball, and the blame, and none for ninety.' } ] },
      { t: 'Bowl less', fx: { form: { bat: -0.05, n: 1 }, bias: 0.2, energy: -1 }, out: 'The fast bowlers find out how long a day is.' },
      { t: 'Get them to vote', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "It's five all. You have the casting vote. You abstain." },
    ] },
  { id: 'ar-footy', icon: '🦵', title: 'Knees of a much older man', who: 'ar', age: [28, 45],
    text: 'Batting wears out the front of the knee and bowling wears out the back. The specialist has drawn it for you on a pad. He seems impressed. He asks if he can keep it.',
    options: [
      { t: 'Cut your bowling by a third', fx: { attr: { FIT: 0.6, BOWL: -0.3 }, form: { bat: -0.05, n: 1 } }, out: 'You come down the stairs like a gentleman again.' },
      { t: 'Cut nothing. Buy a pool pass', roll: [
        { p: 0.65, fx: { attr: { FIT: 0.4, STA: 0.4 }, energy: -1 }, out: 'You bob about on Tuesdays with a group of retired nurses. They run a tight ship.' },
        { p: 0.35, fx: { inj: 1 }, out: "The pool steps are wet. One of the nurses has you strapped before you've stopped swearing." } ] },
    ] },
  { id: 'ar-rain', icon: '🌂', title: 'Rain, pads, rain, boots', who: 'ar', lv: ['shield', 'county'],
    text: "You've been about to bat since eleven, and there's a rumour that they'll declare. If they do then you'll be bowling. It is raining on both of you.",
    options: [
      { t: 'Get properly ready to bat', fx: { form: { bat: -0.05, n: 1 } }, out: 'They declare. You go out to bowl feeling cheated of something.' },
      { t: 'Get properly ready to bowl', fx: { form: { bowl: 0.04, n: 1 } }, out: "They don't declare. You walk out to bat with a warm shoulder and cold hands." },
      { t: 'Sleep', fx: { energy: 1, attr: { BAT: -0.2 } }, out: "You wake up and somebody's putting a helmet on you." },
    ] },
  { id: 'ar-hatedboth', icon: '🌗', title: "One half's gone missing", who: 'ar', need: 'quiet',
    text: "You're bowling beautifully and you can't lay a bat on it. Last year it was the other way round. {mate} asks if they've ever met.",
    options: [
      { t: "Leave the batting alone. It'll come home", fx: { attr: { BOWL: 0.4, MEN: 0.4 } }, out: "It's in the garden one morning as though nothing had happened." },
      { t: 'Go and look for it', fx: { attr: { BAT: 0.7 }, form: { bowl: -0.05, n: 1 } }, out: "You find it behind an old habit. The bowling's gone out for a look at you." },
    ] },
  { id: 'ar-foldingchair', icon: '🪑', title: 'Next in for four hours', who: 'ar', lv: ['shield', 'test'],
    text: "You bat at six. The third-wicket pair have put on 260. You've sat in pads since ten to twelve, and your legs, which bowled all of yesterday, have set.",
    options: [
      { t: 'Walk laps behind the stand', fx: { attr: { FIT: 0.4 }, form: { bat: -0.05, n: 1 }, energy: -1 }, out: "You do about five kilometres. You get to know the pie man's views." },
      { t: 'Sit still and save it', roll: [
        { p: 0.55, fx: { energy: 1 }, out: 'You stand up at 5.15 and it sounds like somebody treading on gravel.' },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 } }, out: "You stand up at 5.15, and your left leg's still sitting down." } ] },
    ] },
  { id: 'ar-openspell', icon: '🌅', title: 'New ball at ten, and at three', who: 'ar', lv: ['shield', 'seconds'],
    text: "You opened the bowling this morning. They're all out by two. The opener's got a migraine, and the captain's looking along the bench at people's shoes.",
    options: [
      { t: '"I\'ll do it"', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.5 }, bias: 0.3, energy: -2 }, out: 'You see off the new ball twice in a day, once from each end of it.' },
        { p: 0.4, fx: { energy: -2 }, out: "You see off neither of them. It's a very long day for somebody who was hardly in it." } ] },
      { t: 'Study your shoes', fx: { energy: 1 }, out: "They pick the wicketkeeper. He looks at you across the room the whole time he's padding up." },
    ] },
  { id: 'ar-tradejokes', icon: '🃏', title: 'Whose side are you on?', who: 'ar',
    text: 'Batters versus bowlers in the Christmas game, and both of the captains are looking past you. In twelve years at school you were never picked last for anything.',
    options: [
      { t: 'Play for the bowlers', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 }, attr: { MEN: 0.3 } }, out: 'You get four batters out, and none of them will throw to you till New Year.' },
        { p: 0.4, fx: { bias: -0.2 }, out: 'You get nobody out, and now neither side will sit with you.' } ] },
      { t: 'Play for the batters', fx: { form: { bat: -0.05, n: 1 }, attr: { MEN: 0.3 }, energy: -1 }, out: 'The bowlers have been saving something for you. It goes past your ear.' },
      { t: 'Umpire', fx: { attr: { MEN: 0.6 } }, out: "You give your best friend out off his elbow. Power's a terrible thing." },
    ] },
  { id: 'ar-runuptired', icon: '🏁', title: 'Batting partner, bowling partner', who: 'ar', lv: ['shield', 'test'],
    text: "You bat with {mate} and you open the bowling with him as well. You've now spent more of the week with him than with anyone you've ever lived with. He's humming again.",
    options: [
      { t: 'Teach him another tune', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: "He hums the two together. It's worse, and slightly beautiful." },
      { t: 'Ask for the other end', fx: { form: { bowl: 0.04, n: 1 }, energy: -1 }, out: "It's peaceful. By lunch you've caught yourself humming." },
    ] },
  { id: 'ar-nickname', icon: '📛', title: '"Two-Jobs"', who: 'ar', age: [17, 24], lv: ['seconds', 'shield'],
    text: "They've been calling you Two-Jobs. It started off as praise. Now you've been asked to do the scoreboard, the music and the drinks order as well.",
    options: [
      { t: 'Do them all, brilliantly', roll: [
        { p: 0.6, fx: { attr: { MEN: 0.5 }, energy: -1 }, out: 'The drinks order has a colour code. They ask you to do the accounts.' },
        { p: 0.4, fx: { energy: -2, bias: -0.2 }, out: "You give the umpires the scorecard, the bowlers the music, and the captain a lime cordial he's allergic to." } ] },
      { t: 'Resign from three of them', fx: { energy: 1, attr: { MEN: 0.3 } }, out: 'They call you Two-Jobs again, and mean the right two.' },
    ] },
  { id: 'ar-video', icon: '📹', title: 'Two folders of film', who: 'ar',
    text: "The analyst has sent you your batting and your bowling to look through for Friday. That's nine hours. He's put a smiley face on it.",
    options: [
      { t: 'Watch the bowling', fx: { attr: { BOWL: 0.5 } }, out: 'You see that you fall away at the crease. You also see that you need a haircut.' },
      { t: 'Watch the batting', fx: { attr: { BAT: 0.5 } }, out: 'You see that you hold your breath. You watch yourself nearly faint for a hundred and eighty balls.' },
      { t: 'Watch a film with a dog in it', fx: { energy: 1, attr: { MEN: 0.2, BOWL: -0.2 } }, out: "The dog's a very good all-rounder." },
    ] },
  { id: 'ar-fourthinnings', icon: '🎬', title: 'They need both of you', who: 'ar', lv: ['shield', 'test'],
    text: "Thirty needed, two wickets left, you're batting with the number ten. You also bowled the over that let them off this morning. So it's all your own work, either way.",
    options: [
      { t: 'Hit it in singles, and farm him', fx: { attr: { BAT: 0.6, MEN: 0.4 } }, out: 'You get him off strike eleven overs in a row. He gets the winning run off his glove.' },
      { t: 'Two big ones and home', roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 2 }, fame: 1 }, out: 'Gone, gone, and thank you. Nobody mentions the morning.' },
        { p: 0.5, fx: { form: { bat: 0.06, n: 2 } }, out: 'The first one goes. The second one goes up.' } ] },
    ] },
  { id: 'ar-physiobed', icon: '🛏️', title: 'First on the table, or last?', who: 'ar', lv: ['shield', 'test'],
    text: "There's one physio table and a list. Batters say they can't bend. Bowlers say they can't stand. You have a perfectly good claim to be on it twice.",
    options: [
      { t: 'Put your name down twice', roll: [
        { p: 0.5, fx: { energy: 1, bias: -0.1 }, out: 'They find out when somebody reads it aloud.' },
        { p: 0.5, fx: { bias: -0.3 }, out: "They find out at once. There's a vote. It's the first that both halves have agreed on." } ] },
      { t: 'Give one of them away', fx: { attr: { MEN: 0.5 } }, out: 'The young quick has it. He bowls like the wind, and you walk about like a clothes horse.' },
    ] },
  { id: 'ar-coachquiz', icon: '❓', title: 'What are you, though?', who: 'ar', age: [17, 22],
    text: 'It\'s a form for the academy, and there\'s a drop-down menu. You can be a batter, or a bowler, or "other".',
    options: [
      { t: 'Other', fx: { attr: { MEN: 0.5 }, cap: { MAIN: 0.6 }, energy: -1 }, out: "They send you to the wrong camp with two wicketkeepers and a statistician. It's the best week of the year." },
      { t: 'Batter', fx: { attr: { BAT: 0.6 } }, out: 'Three weeks on, somebody sees you mucking about with a ball and starts running.' },
      { t: 'Bowler', fx: { attr: { BOWL: 0.6 } }, out: 'Three weeks on, somebody sees you mucking about with a bat and starts running.' },
    ] },
  { id: 'ar-sharedroom', icon: '🌜', title: 'Night before both', who: 'ar', lv: ['shield', 'test'],
    text: "It might be a bat-first day and it might be a bowl-first day. You've been lying here going through your innings, then your overs, then your innings. It's a quarter past two.",
    options: [
      { t: 'Get up and write both plans down', fx: { attr: { MEN: 0.3, MAIN: 0.2 }, energy: -1 }, out: "They're two lines each. You're asleep before you've put the lid on the pen." },
      { t: "Decide that you'll bowl", roll: [
        { p: 0.5, fx: { form: { bowl: 0.04, n: 1 }, energy: 1 }, out: "You bowl. You're the only man at the ground who's had any sleep." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: "You bat. You're in at eleven-fifteen, still setting fields." } ] },
    ] },
  { id: 'ar-partwinner', icon: '🎖️', title: 'Joint man of the match', who: 'ar', need: 'big',
    text: "They couldn't split you from {mate}, so you've each got half a trophy. It really has been sawn. Yours has the feet.",
    options: [
      { t: 'Swap halves every year', fx: { attr: { MEN: 0.3, MAIN: 0.2 } }, out: 'It passes between the two of you like a naughty child.' },
      { t: 'Give him the feet too', fx: { attr: { MEN: 0.4 }, bias: 0.2, energy: -1 }, out: "He rings you up at midnight. It has a dent that he'd like to talk to you about." },
    ] },
  { id: 'ar-declarebat', icon: '🫱', title: 'Quick thirty, then bowl', who: 'ar', lv: ['shield', 'test'],
    text: 'The captain wants to declare in half an hour. "Have a swing," he says, "but don\'t pull anything. I need you after tea."',
    options: [
      { t: 'Swing', roll: [
        { p: 0.55, fx: { form: { bat: -0.05, n: 2 } }, out: "Thirty-eight off nineteen. One's still up on the roof." },
        { p: 0.45, fx: { inj: 1, form: { bat: -0.05, n: 1 } }, out: 'Something went in your side on the second six. It was a lovely six.' } ] },
      { t: 'Run hard twos and keep the ball down', fx: { attr: { FIT: 0.4, BAT: 0.3 }, energy: -1 }, out: 'You bowl your first over after tea on all fours.' },
    ] },
  { id: 'ar-leftover', icon: '🪣', title: "Whatever's left", who: 'ar', lv: ['shield', 'seconds'],
    text: '"Openers, then the spinner," says the captain. "And then you\'ll do whatever\'s left." He means it as a compliment. You\'ve been leftovers at three clubs now.',
    options: [
      { t: 'Ask for the new ball, just once', roll: [
        { p: 0.5, fx: { attr: { BOWL: 0.6 }, bias: 0.2 }, out: 'You get two in the first over. Leftovers!' },
        { p: 0.5, fx: { form: { bowl: -0.05, n: 1 }, attr: { MEN: 0.3 } }, out: "It's a lot shinier than you remember, and harder to hold, and it keeps coming back past you." } ] },
      { t: 'Be the best leftovers they ever had', fx: { attr: { MEN: 0.5, BOWL: 0.4 } }, out: "The seventieth over's yours. You could furnish it." },
    ] },
  { id: 'ar-bothbusy', icon: '📞', title: 'Two coaches ringing at once', who: 'ar', age: [18, 30],
    text: "You have the batting coach on one ear and the bowling coach on the other. They're both in the same building. You can hear each of them in the background of the other one.",
    options: [
      { t: 'Put the phones together and walk away', fx: { attr: { MEN: 0.6 }, energy: -1 }, out: 'They work it out in four minutes. Nobody had ever introduced them.' },
      { t: "Listen to the one who's shouting", fx: { attr: { MAIN: 0.5 } }, out: "It's a good point, to be fair to him. It didn't need the volume." },
    ] },
  { id: 'ar-milestone', icon: '🎯', title: 'A hundred wickets, a thousand runs', who: 'ar', lv: ['shield', 'test'], age: [22, 34],
    text: "Both of them could come up this week. The club's ordered a cake with a space on it, and a person to write on it as soon as they know which.",
    options: [
      { t: 'Tell them not to be so silly', fx: { attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'It says "Well done anyway". You\'re quite moved.' },
      { t: 'Go after the wicket first', roll: [
        { p: 0.6, fx: { form: { bowl: 0.04, n: 1 }, attr: { BOWL: 0.3 } }, out: "Caught behind, down leg, by a mile the worst ball you've bowled. That's the one they'll engrave." },
        { p: 0.4, fx: { form: { bowl: -0.05, n: 1 } }, out: 'You bowl eleven overs at the record and none at the stumps.' } ] },
      { t: 'Go after the runs first', roll: [
        { p: 0.55, fx: { form: { bat: -0.05, n: 1 }, attr: { BAT: 0.3 } }, out: 'An inside edge for four. It was always going to be one of those.' },
        { p: 0.45, fx: { form: { bat: 0.06, n: 1 } }, out: "You need six. You're caught going for them all at once." } ] },
    ] },
  { id: 'ar-slipcatch', icon: '🖐️', title: "Bowler's hands at second slip", who: 'ar',
    text: "Bowlers don't field in the slips and batters don't field at fine leg. You've been put in a new position between them that hasn't got a name.",
    options: [
      { t: 'Name it', fx: { attr: { MEN: 0.4 }, energy: 1 }, out: '"The Spare Room." It\'s in the team manual within a month.' },
      { t: 'Work on your catching until they give you slip', fx: { attr: { FLD: 0.8 }, energy: -1 }, out: 'Two hundred a day, till you can hold one while you think about dinner.' },
    ] },
  { id: 'ar-agerole', icon: '🪶', title: 'Drop one, live longer', who: 'ar', age: [31, 45],
    text: "You could get another four years if you gave up bowling. Everyone's saying so, and they're all saying it in the same nice voice.",
    options: [
      { t: 'Give it up', fx: { form: { bat: -0.05, n: 2 }, attr: { BAT: 0.4, BOWL: -0.6 } }, out: "On the first morning you're not bowling you stand at slip with your arms crossed, feeling robbed." },
      { t: 'Not yet', roll: [
        { p: 0.6, fx: { attr: { BOWL: 0.4, MEN: 0.4 }, energy: -1 }, out: '"Not yet," you say, in the same nice voice.' },
        { p: 0.4, fx: { energy: -1, bias: -0.2 }, out: '"Not yet," you say, and he nods, and he picks a younger one who does both.' } ] },
    ] },
  { id: 'ar-overseaslist', icon: '📋', title: 'The auctioneer reads you out', who: 'ar', lv: ['shield', 'test'], age: [20, 34],
    text: 'All-rounders go first at the T20 auction. You\'re watching it on a laptop with your feet in a bucket of ice. He\'s just described you as "versatile". A bell rings.',
    options: [
      { t: 'Watch until the end', fx: { fame: 1, energy: -1 }, out: "You go for less than a man who'd once been your twelfth, and more than your house." },
      { t: 'Shut the laptop and get on with the bucket', fx: { attr: { MEN: 0.6 } }, out: "Your mum rings with the figure. She's got it wrong by one nought, and she won't say in which direction." },
    ] },
  { id: 'ar-allday', icon: '🌇', title: 'On the field for all of it', who: 'ar', lv: ['shield', 'test'],
    text: "You worked it out on the drive home. Of the 1,900 balls in that match you were batting or bowling for 611 of them. You can't remember any that you weren't.",
    options: [
      { t: 'Ask for a proper rest', fx: { rest: 1 }, out: 'You sleep for twelve hours and wake up in the shape of a question mark.' },
      { t: 'Go in for the recovery session', fx: { attr: { FIT: 0.6 }, energy: -1 }, out: 'The bikes are taken. By batters.' },
    ] },
  { id: 'ar-netorder', icon: '🥅', title: 'Bat first in the nets, for once', who: 'ar',
    text: "You always bat last, after you've bowled at everybody, when the ball looks like a dog's had it. This morning you went in first. There's a bit of a silence.",
    options: [
      { t: 'Bat on', roll: [
        { p: 0.6, fx: { attr: { BAT: 0.7 }, bias: -0.1 }, out: "New ball, fresh bowlers, a bit of an edge to it. So this is what they've been having." },
        { p: 0.4, fx: { form: { bat: 0.06, n: 1 } }, out: "New ball, fresh bowlers. You'd forgotten why the batters go in wearing everything." } ] },
      { t: 'Apologise and pick up a ball', fx: { attr: { BOWL: 0.3, MEN: 0.2 } }, out: "{mate} says he'd rather have liked to see how long you'd last." },
    ] },
  { id: 'ar-dadquestion', icon: '👨', title: 'What your father tells people', who: 'ar', age: [17, 26],
    text: "At the shops your dad tells people that you're a batter. Your grandfather tells them that you're a bowler. They've not spoken since Saturday.",
    options: [
      { t: 'Get a wicket for one and a fifty for the other', fx: { form: 1, attr: { MEN: 0.2, MAIN: 0.2 } }, out: 'You ring them both. Each of them hears only the half he was after.' },
      { t: "Tell them you're thinking about keeping wicket", fx: { attr: { MEN: 0.5, BOWL: -0.2 }, energy: 1 }, out: "It unites them in a way that nothing's done since 1996." },
    ] },
  { id: 'ar-spareoverseas', icon: '🎭', title: 'Impersonating the opposition', who: 'ar', lv: ['test', 'shield'],
    text: "The team needs somebody to bat like their number three, and then bowl like their left-armer, so that everyone can plan. You've been given a hat.",
    options: [
      { t: 'Throw yourself into it', roll: [
        { p: 0.65, fx: { attr: { MAIN: 0.4, MEN: 0.3 } }, out: 'You play a shot of his by mistake on the Saturday, and it goes for four.' },
        { p: 0.35, fx: { form: { bat: 0.06, n: 1 } }, out: 'You play like him in the nets for a week, and you play like him on Saturday. He got nought as well.' } ] },
      { t: 'Do it badly, so they find someone else', fx: { energy: 1, bias: -0.2 }, out: "They get {mate}. He does you as well, for nothing, and it's cruelly good." },
    ] },
  { id: 'ar-lateorder', icon: '🌒', title: 'Promoted for the slog', who: 'ar', lv: ['shield', 'test', 'county'],
    text: 'You\'ve been bowling all innings and now you\'re batting at four, because "you\'re seeing it well". You haven\'t seen it since Tuesday.',
    options: [
      { t: 'Take the promotion', roll: [
        { p: 0.5, fx: { form: { bat: -0.05, n: 2 }, bias: 0.2 }, out: "They were right. You don't know how they knew." },
        { p: 0.5, fx: { form: { bat: 0.06, n: 1 } }, out: "You run past one. The keeper's kind enough to wait until you'd finished." } ] },
      { t: "Tell them you'd prefer seven", fx: { attr: { MEN: 0.3 }, energy: 1 }, out: "You're in at seven, twenty minutes later." },
    ] },
  { id: 'ar-finaloverdouble', icon: '🧊', title: 'Save it for tomorrow?', who: 'ar', lv: ['shield', 'test'],
    text: "You have two overs left in you and you're forty not out overnight. The captain wants one of those now, and the other one in the morning.",
    options: [
      { t: 'Bowl now, flat out', roll: [
        { p: 0.5, fx: { attr: { BOWL: 0.5 }, form: { bowl: 0.04, n: 1 }, energy: -1 }, out: "A wicket with the last ball of the day. You're forty not out, and so stiff you have to be helped with a sock." },
        { p: 0.5, fx: { energy: -2, form: { bowl: -0.05, n: 1 } }, out: "Nothing. You bowl six overs at a brick wall, and in the morning you can't lift the bat." } ] },
      { t: 'Ask to be kept for the batting', fx: { form: { bat: -0.05, n: 1 }, attr: { MEN: 0.3 } }, out: 'You finish on ninety-one. No one can prove that it was the right call.' },
    ] }
]);
