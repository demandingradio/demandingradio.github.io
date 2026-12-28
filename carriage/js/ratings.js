// Carriage: how good everybody is, at chess and at Sleepers (the card game). A number each, that goes up when they win and down when they lose, by more
// the less it was expected (Elo's sums). Yours starts in the middle of the train. They play each other while you're about your day, so the lists move.
// The chess ones are never said aloud: only the old computer's chess disk has them. Kept in localStorage 'carriage_ratings' (don't rename it).
import { WHO } from './cast-day.js';
const SAVE = 'carriage_ratings', YOU = 1000;
// chess: a former champion, a master who can't see the board, a girl who's beaten the champion and told nobody, and everybody else
const CHESS = { lev: 2140, jules: 2080, tad: 2060, conrad: 1640, enid: 1610, sabine: 1540, munro: 1080, yasmin: 1480, margaret: 1450, aurelio: 1430, priya: 1400, emil: 1390, yusuf: 1370, finch: 1010, miriam: 1330, hartwell: 1310, reggie: 1290, thea: 1270, anselm: 1190, jocelyn: 1230, mina: 1220, lavinia: 1350, odile: 1200, ruth: 1160, imogen: 760, eamon: 940, nico: 1120, ferenc: 1140, edith: 1090, kenji: 1100, seun: 1060, ignace: 980, chidi: 960, daniel: 990, otto: 930, greta: 1020, felix: 900, maud: 880, amara: 870, gordon: 850, milo: 1040, halina: 1000, pym: 1130, estelle: 1240, valentina: 820, aubrey: 740, desmond: 910, sunniva: 890, tamsin: 1050, callum: 690, trixie: 810, achille: 860, pemba: 950, teo: 830, wen: 970, gaspard: 700, benedict: 780, rosalba: 620, bridie: 650, bert: 640, tomas: 720, cordelia: 560, ana: 1110, june: 1070 };
// Sleepers: the young, the sleepless and the card table; it's another list altogether
const CARDS = { nico: 1690, teo: 1650, lavinia: 1620, daniel: 1560, milo: 1540, jules: 1520, kenji: 1500, tamsin: 1470, anselm: 1450, enid: 1430, thea: 1410, imogen: 1390, seun: 1370, benedict: 1350, emil: 1330, halina: 1310, yasmin: 1290, wen: 1270, finch: 1250, yusuf: 1230, felix: 1220, desmond: 1200, ana: 1190, mina: 1180, trixie: 1160, chidi: 1150, sabine: 1140, priya: 1130, tomas: 1110, pemba: 1100, miriam: 1090, eamon: 1080, reggie: 1070, june: 1060, sunniva: 1050, ruth: 1040, amara: 1030, lev: 1020, callum: 1000, otto: 990, greta: 980, hartwell: 970, margaret: 960, aurelio: 950, ferenc: 940, gordon: 930, rosalba: 920, ignace: 910, tad: 900, odile: 890, maud: 880, munro: 870, estelle: 850, valentina: 840, cordelia: 820, bridie: 810, achille: 790, jocelyn: 780, bert: 760, edith: 750, gaspard: 730, pym: 710, aubrey: 690, conrad: 660 };
const FIRST = { chess: CHESS, cards: CARDS }, IDS = [...Object.keys(WHO), 'june'];

export const expected = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));

export function makeRatings() {
  let kept = null; try { kept = JSON.parse(localStorage.getItem(SAVE)); } catch (e) { /* a new list */ }
  if (!kept || typeof kept !== 'object') kept = {};
  for (const g of ['chess', 'cards']) { const L = kept[g] = kept[g] || {}; for (const id of IDS) if (!L[id]) L[id] = { r: FIRST[g][id] || 1000, n: 40 }; if (!L.you) L.you = { r: YOU, n: 0, won: 0, lost: 0, drawn: 0 }; }
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch (e) { /* no room to keep it */ } };
  const pull = (q) => (q.n < 8 ? 56 : q.n < 20 ? 36 : 22);                // (the first few games find your level)
  function settle(g, a, b, s) { const A = kept[g][a], B = kept[g][b], e = expected(A.r, B.r), up = Math.round(pull(A) * (s - e)), dn = Math.round((b === 'you' ? pull(B) : 14) * (e - s)); A.r = Math.max(100, A.r + up); B.r = Math.max(100, B.r + dn); A.n++; B.n++; return up; }
  const api = {
    of: (g, id) => kept[g][id].r, get: (g, id) => kept[g][id],
    // you've played somebody: s is 1 (you won), a half, or 0. Gives back how far yours moved
    played(g, id, s) { const y = kept[g].you, up = settle(g, 'you', id, s); y[s === 1 ? 'won' : s ? 'drawn' : 'lost']++; const h = kept[g][id]; h.met = h.met || [0, 0, 0]; h.met[s === 1 ? 0 : s ? 1 : 2]++; save(); return up; },
    // the whole train, best first: [{ id, r }]
    list: (g) => [...IDS, 'you'].map((id) => ({ id, r: kept[g][id].r, n: kept[g][id].n })).sort((a, b) => b.r - a.r),
    // a day's gone by: a few of them have played each other
    day(d) { if (kept.day === d) return; const first = kept.day === undefined; kept.day = d; if (!first) for (const g of ['chess', 'cards']) for (let i = 0; i < 14; i++) { const a = IDS[Math.floor(Math.random() * IDS.length)], L = api.list(g).filter((q) => q.id !== 'you' && q.id !== a && Math.abs(q.r - kept[g][a].r) < 350); if (!L.length) continue; const b = L[Math.floor(Math.random() * L.length)].id; settle(g, a, b, Math.random() < expected(FIRST[g][a] || 1000, FIRST[g][b] || 1000) ? 1 : 0); } save(); },
  };
  save(); return api;
}
