/* The pages. Every one is an ordinary piece of paper, and every one has a poem in it.
 *
 * One line = one paragraph. "# " starts a heading, "## " a subheading, "> " an indented line.
 * Words in {braces} are the poem I found on that page. You don't see them; they're only
 * shown when you ask what I found, after you've made your own.
 *
 * Once a page is live, never change its words: shared links store word numbers.
 * Add a new page instead.
 */
window.PAGES = [
  {
    id: 'lost', kind: 'lost property', style: 'ledger',
    text: `
# Lost property — Platform 4
## Handed in this week
Mon. {One glove,} grey wool, {left hand.} Found on the bench {under the clock.}
Mon. Umbrella, blue, the handle mended with tape.
Tue. A letter, stamped but never posted. The address has run in the rain.
Tue. Child's rabbit, much loved, one ear sewn back on. {Someone will come back for this.}
Wed. Reading glasses in a case marked J.
Thu. Keys on a ring with a small brass bell.
Fri. {Nothing} handed in.
Sat. {A second glove,} grey wool, {right hand.} {Kept with the first.}
`,
  },
  {
    id: 'fridge', kind: 'instructions', style: 'manual',
    text: `
# Polar Model 4 — Getting started
Thank you for choosing the Polar Model 4.
Before first use, {let it stand} upright for four hours {so everything inside can settle.} Then plug it in at the wall and wait. A soft humming is normal. {A clicking sound in the night is normal.}
{Keep the door} closed as much as you can. {Every time it opens, warm air comes in,} and the motor has to work to drive it out again.
Store eggs in the door and milk on the middle shelf. Leave a little space between things so the cold can move.
Should ice build up at the back, {do not chip at it} with a knife. Switch off, open the door, and {let it go in its own time.}
With a little care, your Polar will keep things fresh for many years.
`,
  },
  {
    id: 'forecast', kind: 'forecast', style: 'telex',
    text: `
# Inshore waters forecast
## Issued at 0500
Harrow Head to Selby Point. Wind northwest five to seven, easing three later. Sea {rough, becoming moderate.} Rain, then showers. Visibility moderate or poor, becoming good.
Selby Point to the Long Sands. Wind west four or five, backing south. Sea moderate. Fog patches at first. Visibility {poor, becoming good.}
Outlook for the following twenty-four hours: {wind falling light.} Sea slight. {Fair.} Visibility good, {occasionally very good.}
Small craft should {wait for the morning} tide.
End of forecast.
`,
  },
  {
    id: 'bean', kind: 'seed catalogue', style: 'catalogue',
    text: `
# No. 214. Climbing bean 'Late Light'
An old variety, slow to start and {worth the wait.} Sow {after the last frost,} two seeds to a hole, an inch deep, {in a warm place,} out of the wind. Water well, then {leave them be.}
For the first few weeks {nothing will seem to happen.} The plant is {putting down roots first.} Give it something to climb and {it will find its own way} up a cane, a fence, a neighbour's washing line.
The flowers are a pale and {surprising} pink. Pick the pods often: the more you take, the more it gives. {Save a few for next year;} let them dry on the plant.
Packet of 40 seeds. Not suitable for pots.
`,
  },
  {
    id: 'minutes', kind: 'minutes', style: 'typed',
    text: `
# Holloway Parish Council
## Minutes of the meeting held 3rd March
Present: Mrs Dunn (chair), Mr Okafor, Mr and Mrs Pell, Miss Hart.
1. Apologies: none.
2. {The bench by the pond} has been repaired. The chair thanked Mr Pell for the new slats. {It is possible,} once more, {to sit and look at the water.}
3. The streetlight on Carter Lane is still out. We have written again.
4. A resident asked that people stop feeding the ducks bread. Agreed. A sign will be made.
5. Any other business. Miss Hart reported that {the swifts are back.} {Noted with pleasure.}
6. Next meeting: first Tuesday in April.
Meeting closed 8.14 pm.
`,
  },
  {
    id: 'hotel', kind: 'hotel', style: 'card',
    text: `
# The Harbour Hotel
## Information for guests
Breakfast is served from seven until ten in the conservatory.
Checkout is at eleven. {If you would like to stay a little longer,} please ask at the desk and {we will do our best.}
Towels left on the floor will be changed. Towels left on the rail will be kept.
{The window} sticks {in wet weather:} {lift as you push.}
Quiet hours begin at ten.
{The sea} here {is cold all year, but people swim anyway.}
Please leave your key at the desk when you go out.
We hope you {sleep well.}
`,
  },
  {
    id: 'moth', kind: 'field guide', style: 'guide',
    text: `
# Large Yellow Underwing
## Noctua pronuba
One of our commonest moths, on the wing from June to October. The forewings are {dull brown,} the colour of bark and dead leaves, and {at rest it is hard to see.} {But when disturbed it opens to show} hindwings of {bright yellow,} edged with black, {and is gone.}
{Comes readily to light.} On warm nights many will gather at a lit window, and some travel a long way to do it.
Larva: the cutworm, which feeds on the roots of many plants.
Flight: at night.
Similar species: the Lesser Yellow Underwing, which is smaller.
`,
  },
  {
    id: 'ads', kind: 'small ads', style: 'news',
    text: `
# Small ads
PIANO, upright, needs tuning, otherwise sound. Free to anyone who will play it.
BICYCLE, lady's, green, with basket and bell. Still goes well. £20.
LOST: tabby cat, answers to Biscuit. Does not come when called, but will come for cheese.
WANTED: {someone to walk with, Sundays, slowly. No conversation necessary.} Retired gent, Elm Road.
FOR SALE: {two deckchairs,} stripes {faded,} {one slightly taller than the other.} {Together} £5.
ROOM to let, top floor, {lots of light,} view of the gasworks.
THANK YOU to whoever left the flowers on the step. {You know who you are.}
`,
  },
  {
    id: 'bread', kind: 'recipe', style: 'hand',
    text: `
# Plain white loaf
## Nan's. Makes one.
500g strong white flour, a teaspoon of salt, a sachet of yeast, 300ml warm water.
Mix everything in a big bowl, then turn it out and knead for ten minutes. {It will be sticky at first.} {Don't add more flour; keep going.} {It gets easier.}
Put it back in the bowl, cover with a tea towel and {leave it somewhere warm} until it has doubled. {This can take an hour, or two. Don't keep checking.}
Knock it back, shape it, and let it rise again in the tin. Bake at 220 for half an hour. It's done when you tap the bottom and it sounds hollow.
{Let it cool} before you cut it, {if you can.}
`,
  },
  {
    id: 'library', kind: 'library', style: 'form',
    text: `
# Fairfield Public Library
## Overdue notice
Dear borrower,
Our records show that the item below is now overdue.
> Title: A Field Guide to the Stars
> Due back: 14 November
{Please return} it {as soon as you are able.} {There is no fine for} children's books, or for items {returned late for a good reason.}
If you have already returned this item, please ignore this letter, with our apologies. If the item is {lost,} {come and talk to us.} {It happens more than you would think.}
Opening hours: Monday to Saturday, nine until five.
{We look forward to seeing you.}
`,
  },
  {
    id: 'cricket', kind: 'match report', style: 'club',
    text: `
# Holloway 2nd XI v Fenwick
## Saturday. Fenwick won by four wickets.
Under {grey skies} on a slow pitch, Holloway won the toss and batted. Reid and Malik saw off the new ball, but {wickets fell steadily} after lunch. Only young Tom Pell, {in his first game, stood firm,} making 31 before he was run out by a yard.
Holloway were all out for 142. In reply Fenwick made it look easy {until the light began to go.} Then Okafor found some swing and took three in an over, and {for ten minutes anything seemed possible.} {It wasn't.}
{Tea was excellent.}
{Next week:} away at Brindle. {All welcome.}
`,
  },
  {
    id: 'log', kind: "ship's log", style: 'log',
    text: `
# Log of the ketch Margaret
## Tuesday, 9th June, 1891
4 am. Wind light and variable. All well.
6 am. Sighted land to the east, low and grey. Not ours.
Noon. Becalmed. Crew mending sail. Cook has burnt the porridge again.
3 pm. {A small bird came aboard, very tired, and rested} on the boom {for an hour.} {Then went on.} The hands {watched it out of sight.}
6 pm. A breeze from the south. {Under way.}
Midnight. Clear. {More stars than I can account for.} Wind {fair for home.}
`,
  },
];
