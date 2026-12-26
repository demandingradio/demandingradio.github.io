// Suggested names for a new city, in the naming style of the country it's in, built from what's
// actually nearby (the closest town, river, landmark). Deterministic per spot.

const AUS_SURNAMES = ['Abbott', 'Banks', 'Barton', 'Bligh', 'Carey', 'Cooper', 'Curtin', 'Deakin', 'Doyle', 'Eyre', 'Fisher', 'Flynn', 'Forrest', 'Gilmore', 'Hartley', 'Kelly', 'Lawson', 'Lyons', 'Paterson', 'Quinn', 'Riley', 'Stuart', 'Sturt', 'Walsh', 'Wentworth', 'Chifley', 'Menzies', 'Franklin'];
const AUS_TREES = ['Wattle', 'Banksia', 'Bluegum', 'Ironbark', 'Redgum', 'Saltbush', 'Mulga', 'Spinifex', 'Coolibah', 'Boab', 'Jarrah', 'Paperbark', 'Desert Oak', 'Silky Oak', 'Karri'];

// country groups → a naming style
const G = {
  anglo: 'USA CAN GBR IRL NZL ZAF',
  hisp: 'MEX GTM HND SLV NIC CRI PAN COL VEN ECU PER BOL CHL ARG URY PRY ESP CUB DOM',
  luso: 'BRA PRT AGO MOZ GNB CPV STP TLS',
  franco: 'FRA BEL LUX MCO SEN MLI NER TCD BFA CIV GIN BEN TGO CMR GAB COG COD CAF MDG DJI HTI MAR DZA TUN',
  german: 'DEU AUT CHE LIE',
  slav: 'RUS UKR BLR KAZ KGZ UZB TJK TKM SRB BGR MKD MNE BIH HRV SVN POL CZE SVK',
  arab: 'SAU ARE OMN YEM QAT BHR KWT IRQ SYR JOR LBN PSE ISR EGY LBY SDN MRT',
  china: 'CHN TWN HKG MAC',
  japan: 'JPN',
  india: 'IND PAK BGD NPL',
  nordic: 'NOR SWE DNK FIN ISL GRL',
};
const STYLE = {};
for (const [k, v] of Object.entries(G)) for (const a3 of v.split(' ')) STYLE[a3] = k;

const FORMS = {
  anglo: { coast: ['Port {n}', '{n} Harbor', '{n} Bay'], inland: ['{n} Springs', '{n} Falls', 'New {n}', '{s}ville', '{s}ton', '{s} City'], s: ['Hayes', 'Carver', 'Lincoln', 'Grant', 'Morgan', 'Bennett', 'Harlow', 'Fairfax', 'Ashford', 'Whitfield'] },
  hisp: { coast: ['Puerto {n}', 'Bahía {n}', 'Playa {s}'], inland: ['Nueva {n}', 'San {s}', 'Villa {s}', 'Santa {f}', 'Ciudad {s}'], s: ['Rafael', 'Martín', 'Andrés', 'Tomás', 'Esteban', 'Lucas', 'Mateo', 'Cristóbal'], f: ['Lucía', 'Rosa', 'Elena', 'Clara', 'Isabel', 'Inés'] },
  luso: { coast: ['Porto {n}', 'Baía de {s}', 'Praia {s}'], inland: ['Nova {n}', 'São {s}', 'Vila {s}', 'Santa {f}'], s: ['Tomé', 'Bento', 'Lucas', 'Jorge', 'Vicente', 'Miguel'], f: ['Luzia', 'Clara', 'Rita', 'Helena', 'Teresa'] },
  franco: { coast: ['Port-{n}', 'Baie-{s}', '{n}-sur-Mer'], inland: ['Nouvelle-{n}', 'Saint-{s}', '{s}ville', 'Villeneuve-{n}', 'Sainte-{f}'], s: ['Laurent', 'Rémi', 'Denis', 'Martin', 'Étienne', 'Gilles', 'Julien'], f: ['Claire', 'Marie', 'Agnès', 'Odile', 'Sophie'] },
  german: { coast: ['{n}hafen', '{s}münde'], inland: ['Neu-{n}', '{s}burg', '{s}stadt', '{s}dorf', '{s}feld'], s: ['Linden', 'Eichen', 'Rosen', 'Falken', 'Sonnen', 'Wald', 'Stein'] },
  slav: { coast: ['{s}port', 'Primorsk-{n}'], inland: ['Novo-{n}', 'Novy {n}', '{s}grad', '{s}sk', '{s}ovo'], s: ['Zelen', 'Sever', 'Svetl', 'Kamen', 'Bel', 'Krasn', 'Lesn', 'Zar'] },
  arab: { coast: ['Ras {s}', 'Marsa {s}', 'Bandar {n}'], inland: ['Madinat {s}', 'Al {s}', 'Wadi {s}', 'New {n}'], s: ['Noor', 'Salam', 'Amal', 'Wahda', 'Rawda', 'Nakheel', 'Zahra', 'Fajr'] },
  china: { coast: ['{s}gang', '{s}wan'], inland: ['Xin{n}', '{s}zhou', '{s}an', '{s}cheng'], s: ['Ming', 'Kang', 'Hua', 'Ping', 'Yong', 'Fu', 'An', 'Xing'] },
  japan: { coast: ['{s}minato', '{s}ura'], inland: ['Shin-{n}', '{s}machi', '{s}hara', '{s}kawa'], s: ['Aoba', 'Midori', 'Sakura', 'Hikari', 'Asahi', 'Kita', 'Minami'] },
  india: { coast: ['{s} Bandar', '{s} Tat'], inland: ['{s}pur', '{s}abad', '{s} Nagar', 'Navi {n}'], s: ['Shanti', 'Surya', 'Chandra', 'Ganga', 'Indra', 'Ratna', 'Vijay'] },
  nordic: { coast: ['{s}havn', '{s}vik', '{s}fjord'], inland: ['Ny {n}', '{s}by', '{s}stad', '{s}dal'], s: ['Lund', 'Berg', 'Stjerne', 'Sol', 'Vinter', 'Ulf', 'Skog'] },
  other: { coast: ['Port {n}', '{n} Bay', '{n} Harbour'], inland: ['New {n}', '{n} City', '{r} Crossing', '{n} Springs'], s: ['Unity', 'Horizon', 'Harmony', 'Meridian', 'Liberty', 'Zenith'] },
};

const root = name => (name || '').split(/[ ,\-(]/)[0].replace(/['’]/g, '');

export function suggestNames(lon, lat, near, coastKm, a3 = 'AUS', river = null) {
  const r = (a, s) => a[Math.floor(Math.abs(Math.sin(lon * 91.7 + lat * 37.3 + s) * 1e4)) % a.length];
  const out = [];
  if (a3 === 'AUS') {
    if (coastKm < 6) out.push('Port ' + r(AUS_SURNAMES, 1), r(AUS_TREES, 2) + ' Heads', r(AUS_SURNAMES, 3) + ' Bay');
    out.push(r(AUS_TREES, 4) + ' ' + r(['Springs', 'Downs', 'Plains', 'Creek', 'Crossing', 'Ridge', 'Valley'], 5));
    if (near) out.push('New ' + root(near.name));
    if (river && river.d < 10) out.push(root(river.name) + ' Crossing');
    out.push(r(AUS_SURNAMES, 6) + (['ton', 'ville', ' Park', 'field'][Math.floor(Math.abs(lon * 13)) % 4]));
    out.push(r(AUS_TREES, 7) + ' ' + r(['Heights', 'Flat', 'Junction', 'Hills'], 8));
    return [...new Set(out)].slice(0, 5);
  }
  const F = FORMS[STYLE[a3] || 'other'];
  const n = root(near?.name) || r(F.s, 9), rv = river && river.d < 15 ? root(river.name) : n;
  const fill = (t, s) => t.replace('{n}', n).replace('{s}', r(F.s, s)).replace('{f}', r(F.f || F.s, s + 1)).replace('{r}', rv);
  if (coastKm < 6) F.coast.forEach((t, i) => out.push(fill(t, 10 + i)));
  F.inland.forEach((t, i) => out.push(fill(t, 20 + i)));
  if (river && river.d < 15) out.push(`${rv} ${STYLE[a3] === 'hisp' ? 'Ribera' : 'Crossing'}`);
  // first a coastal name if it's on the coast, then a spread
  const uniq = [...new Set(out)];
  const pickN = [];
  for (let i = 0; pickN.length < 5 && i < uniq.length * 3; i++) {
    const c = uniq[Math.floor(Math.abs(Math.sin(lon * 13.1 + lat * 7.7 + i) * 1e4)) % uniq.length];
    if (i === 0 && coastKm < 6) { pickN.push(fill(F.coast[0], 10)); continue; }
    if (!pickN.includes(c)) pickN.push(c);
  }
  return pickN;
}
