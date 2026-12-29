// Carriage: what E does to each thing on the train, by its type. As train.js builds a car it notes what's in it
// (c.items: a kettle, a globe, a chess table…); this has a row for each type, and makes each of them usable.
// use.js calls makeItems(kit, earth, postcard, others) once: what's in kit is listed there; earth is the globes and maps
// (earth.js); postcard opens one to write; others are the rows kept beside the things they work: washer, fireplace,
// sauna, steam, basin and toilet in use-wash.js, bed in use-bed.js.
import * as THREE from '../vendor/three.module.js';
import { esc } from './use-ui.js';
import { CABINET } from './use-food.js';

const lines = {
  generator: (it) => [`${it.name}: 415 volts, 50 cycles.`, 'Oil pressure steady. It hums like it means it.'],
  tank: (it) => (it.name === 'WATER' ? ['A dull note, two-thirds of the way down.', 'About six thousand litres left: showers for everyone.']
    : ['A dead, full sound.', 'Enough fuel to reach the coast and back.']),
  wardrobe: () => ['Crew uniforms on hangers.', 'A white jacket, pressed; shoes polished to a mirror.'],
  pots: () => ['Stock, simmering since the morning.', 'Bones, onions, a bay leaf. It smells wonderful.'],
  backBar: () => ['Gin, rye, an Islay malt, three vermouths, Campari, cognac.', 'Sit at the bar, or stand at it, to order.'],
  gameShelf: () => ['Mah-jong, dominoes, a cribbage board, three packs of cards.', 'And a row of sealed packs: Forty Winks, £5 each.'],
  towels: () => ['A warm towel, folded over your arm.', 'They come off a heated rail.'],
};

export function makeItems(kit, earth, postcard, others) {
  const { train, A, fx, food, games, boards, G, cars, hitBox, act, say, sitting } = kit;
  const free = () => !food.held;
  // a row: (its car, the thing) => [what the line says (or a function that says it), what E does]
  const itemActs = {
    toy: () => ['look closely at the toy train', () => A.toy.open()],
    telescope: () => ['look through the telescope', () => A.scope.open()],
    computer: () => [() => (A.taken(A.computer.seat) ? null : 'use the computer'), () => A.computer.open()],
    diskBox: () => ['look through the disks', () => A.computer.open('disks')],
    manual: () => ['read the computer\u2019s manual', () => A.computer.manual.open()],
    typewriter: () => [() => (A.typewriter.on ? null : 'sit down and type'), () => A.typewriter.open()],
    typistChair: () => [() => (sitting() ? null : 'sit down and type'), () => A.typewriter.open()],
    bindery: () => [() => (A.books.carrying ? `take <i>${esc(A.books.carrying.title)}</i> apart`
      : A.books.count() ? `bind your ${A.books.count() === 1 ? 'page' : A.books.count() + ' pages'} into a book` : 'look at the press'), () => A.books.openPress()],
    skyBook: () => ['look something up', () => A.scope.book.open()],
    skyPhoto: (k, it) => ['look at the photograph', () => {
      const p = A.scope.photo(it.n); if (p) say(p.name, p.date); else say('An empty frame.', 'Keep a photograph at the telescope and it hangs here.');
    }],
    globe: (k, it) => ['look closely at the globe', () => earth.open(it)],
    map: (k, it) => ['look closely at the map', () => earth.open(it)],
    generator: (k, it) => ['read the dials', () => { fx.play('tick'); say(...lines.generator(it)); }],
    tank: (k, it) => ['rap on the tank', () => { fx.play('thud'); say(...lines.tank(it)); }],
    luggage: (k, it) => [it.x < 0 ? 'look for your trunk' : 'look through the luggage', () => { if (it.x < 0 && A.cases().data) { A.cases().openOwn(it.z); return; } fx.play('thud');
      if (it.x < 0) say('Your trunk is here, labelled SUITE 16A.', 'Everything just as you packed it.');
      else say('Suitcases, hatboxes, a set of golf clubs.', 'None of them yours.');
    }],
    loadingDoor: () => ['open the loading door', () => { fx.play('thud'); say('Bolted, as it should be.', 'The line is going by at a hundred and ten.'); }],
    locoDoor: () => ['knock on the locomotive door', () => { fx.play('knock'); say('No answer.', 'The driver has the whole line to watch.'); }],
    wardrobe: () => ['open the locker', () => { fx.play('locker'); say(...lines.wardrobe()); }],
    kettle: () => ['make a cup of tea', () => {
      if (!free()) { say('Your hands are full.'); return; }
      fx.play('kettle'); say('The kettle goes on.', 'a moment…');
      setTimeout(() => {
        if (free()) { food.give(['A cup of tea', '', 'cup', { col: 0x8a5a2a }]); say('A cup of tea.', 'strong, with milk; F to sip'); }
      }, 3300);
    }],
    towels: () => ['take a towel', () => { fx.play('paper'); say(...lines.towels()); }],
    range: (k, it) => { it.lit = false;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.6, 3.0) }));
      ring.rotation.x = Math.PI / 2; ring.position.set(it.x - 0.14, 0.925, it.z - 0.25); ring.visible = false; G[k].add(ring);
      it.ring = ring;
      return [() => (it.lit ? 'turn the burner off' : 'light a burner'), () => { it.lit = !it.lit; ring.visible = it.lit; fx.play('gas'); }]; },
    pots: () => ['lift a lid', () => { fx.play('clink'); say(...lines.pots()); }],
    coldStore: () => ['open the cold store', () => {
      fx.play('cold');
      if (free()) { food.give(['An apple', '', 'apple']); say('A breath of cold air.', 'You help yourself to an apple. F to eat it.'); }
      else say('A breath of cold air.', 'Crates of lemons, a side of salmon, the cream for the brûlées.');
    }],
    backBar: () => ['look over the bottles', () => say(...lines.backBar())],
    cardTable: () => ['lay out a game of patience', () => games.patience()],
    cabinet: () => ['pour yourself a drink', () => {
      if (!free()) { say('Your hands are full.'); return; }
      food.menu('The drinks cabinet', 'help yourself', CABINET, (it) => {
        fx.play('pour'); food.give(it); say(`A glass of ${food.lower(it[0])}.`, 'F to sip');
      });
    }],
    poker: () => ['sit down to a hand of poker', () => boards.sitAt('poker')],
    camera: () => [() => (A.photo().own ? null : 'borrow the camera'), () => A.photo().borrow()],
    filmTin: () => ['take a roll of film', () => A.photo().load()],
    lightBox: () => ['look at your negatives', () => A.dark().open()],
    enlarger: () => ['make a print', () => A.dark().open()],
    dryLine: () => ['look at your prints', () => A.dark().look()],
    whiteLight: () => [() => (A.dark().white ? 'switch the white light off' : 'switch the white light on'), () => A.dark().light()],
    projector: () => [() => (A.cinema().on ? 'stop the picture' : 'choose a film'), () => (A.cinema().on ? A.cinema().stop() : A.cinema().choose())],
    reels: () => ['look along the rack', () => A.cinema().choose()],
    bill: () => ['read the programme', () => A.cinema().choose()],
    chess: () => ['sit down to the chess', () => boards.sitAt('chess')],
    backgammon: () => ['sit down to backgammon', () => boards.sitAt('gammon')],
    jigsaw: () => ['sit down to the jigsaw', () => boards.sitAt('jigsaw')],
    // (honesty box: it's £5 a pack)
    gameShelf: () => ['look through the games', () => { fx.play('paper'); food.menu('The games shelf', 'an honesty box, and the same five lines on every wrapper', [['Sealed packs', [['A pack of Forty Winks', 'five cards, sealed', 'pack', { price: 5 }], ['Three packs of Forty Winks', 'fifteen cards', 'pack', { price: 15, many: 3 }]]]], (it) => { const n = it[3].many || 1; if (A.cards().owns()) A.cards().open(n); else { A.cards().keep(n); say(n > 1 ? 'Three sealed packs, in your pocket.' : 'A sealed pack, in your pocket.', 'ask anybody aboard to teach you'); } }, 'Mah-jong, dominoes, a cribbage board and three packs of ordinary cards are free to borrow.'); }],
    shuffle: () => ['play shuffleboard', () => boards.sitAt('shuffle')],
    weights: (k, it) => ['lift the dumbbells', () => { const b = cars[k].seats.find((s) => s.kind === 'weightBench'); if (b) A.sitDown(b); }],
    locker: (k, it) => ['open the locker', () => {
      fx.play('locker');
      if (it.n === 3) say('Locker 3: yours.', 'A robe, a towel and your swimming things.'); else say(`Locker ${it.n}: empty.`, 'The key is in the lock.');
    }],
    reception: () => ['ring the bell', () => { fx.play('bell'); say('No one comes.', 'The spa looks after itself at this hour. Help yourself.'); }],
    decanter: () => ['pour a glass from the decanter', () => {
      if (!free()) { say('Your hands are full.'); return; }
      fx.play('pour'); food.give(['A glass of whisky', '', 'rocks', { col: 0xa8661c, abv: 1 }]);
      say('A glass of whisky.', 'F to sip');
    }],
    desk: () => ['write a postcard', () => postcard()],
    ...others,
  };
  for (const car of train.cars) for (const it of car.items) {
    const f = itemActs[it.type]; if (!f) continue;
    const [label, use] = f(car.k, it);
    let m;
    if (it.type === 'bed') {
      const sw = Math.abs(Math.sin(it.face)) > 0.5; m = hitBox(car.k, it.x, 0.35, it.z, sw ? it.len : it.w + 0.1, 0.7, sw ? it.w + 0.1 : it.len);
    }
    else if (it.type === 'basin') { m = hitBox(car.k, it.x, 0.88, it.z, (it.w || 0.5) * 0.8, 0.14, 0.3, it.face || 0); }
    else if (it.type === 'toilet') { m = hitBox(car.k, it.x, 0.5, it.z, 0.42, 0.5, 0.62, it.face || 0); }
    else if (it.box) m = hitBox(car.k, it.x, it.y, it.z, it.box[0], it.box[1], it.box[2]);
    else continue;
    act(m, typeof label === 'function' ? label : () => label, use, it.type === 'luggage' || it.type === 'tank' ? 2.2 : 1.9);
  }
}
