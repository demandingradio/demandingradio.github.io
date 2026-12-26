// Carriage: what's on the things people take out to show you: the pages of June's novel, a seed catalogue, a notebook, a letter, a menu… Each is
// drawn on a canvas the moment it's wanted. The words a person reads out ('in quotes' in what they say) are the words on the page: see `read`.
// PAGES[name] = { w, h: its size in metres (a book: both pages); open: it's a book; cover: its boards; draw(g, W, H, read) }
const INK = '#2a2019', PAPER = '#f0e6cd', HAND = 'italic 56px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
const wrapText = (g, text, x, y, w, lh, mark) => {                      // set in lines; mark: a phrase to have a soft pencil line beside it
  const from = y; let line = ''; for (const word of text.split(' ')) { if (line && g.measureText(line + ' ' + word).width > w) { g.fillText(line, x, y); y += lh; line = word; } else line += (line ? ' ' : '') + word; }
  g.fillText(line, x, y); if (mark) { g.save(); g.strokeStyle = 'rgba(70,70,90,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 26, from - lh * 0.7); g.quadraticCurveTo(x - 34, (from + y) / 2, x - 25, y + 6); g.stroke(); g.restore(); }
  return y + lh;
};
const paper = (g, W, H, col = PAPER) => {
  g.fillStyle = col; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,90,40,${0.01 + (i % 7) * 0.004})`; g.fillRect((i * 733) % W, (i * 419) % H, 2 + i % 5, 2 + i % 3); }
};
const gutter = (g, W, H) => { const s = g.createLinearGradient(W / 2 - 120, 0, W / 2 + 120, 0); s.addColorStop(0, 'rgba(60,40,20,0)'); s.addColorStop(0.5, 'rgba(60,40,20,.38)'); s.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = s; g.fillRect(W / 2 - 120, 0, 240, H); };
const said = (read, dflt) => (read && read.length ? read : dflt);
const novel = (left, right, marked, after) => (g, W, H, read) => {
  paper(g, W, H); const p = W / 2, L = 74; g.textBaseline = 'alphabetic'; g.fillStyle = INK; g.textAlign = 'center'; g.font = '30px Georgia'; g.fillText('A SCONE FOR CECIL', p / 2, 86); g.fillText('CHAPTER THE NINTH', p * 1.5, 86);
  g.textAlign = 'left'; g.font = '52px Georgia'; let y = 180; for (const t of left) y = wrapText(g, t, L, y, p - 2 * L - 14, 70) + 14;
  y = 180; for (const t of right) y = wrapText(g, t, p + L + 14, y, p - 2 * L - 14, 70) + 14;
  g.font = '56px Georgia'; for (const t of said(read, marked)) y = wrapText(g, t, p + L + 14, y + 8, p - 2 * L - 14, 74, true) + 14;
  g.font = '52px Georgia'; for (const t of after) y = wrapText(g, t, p + L + 14, y, p - 2 * L - 14, 70) + 14;
  g.textAlign = 'center'; g.font = '28px Georgia'; g.fillText('112', p / 2, H - 56); g.fillText('113', p * 1.5, H - 56); gutter(g, W, H);
};
const hand = (title, dflt, lined) => (g, W, H, read) => {
  paper(g, W, H, '#f3ead6'); const p = W / 2; if (lined) { g.strokeStyle = 'rgba(80,110,150,.25)'; g.lineWidth = 2; for (let y = 190; y < H - 60; y += 84) { g.beginPath(); g.moveTo(50, y); g.lineTo(W - 50, y); g.stroke(); } }
  g.fillStyle = '#25324e'; g.font = HAND; g.textAlign = 'left'; const old = dflt.filter((t) => !said(read, []).includes(t));
  g.font = HAND.replace('56', '46'); g.fillStyle = 'rgba(37,50,78,.62)'; let y = 176; for (const t of [title, ...old]) y = wrapText(g, t, 78, y, p - 150, 62) + 24;
  g.fillStyle = '#1c2742'; g.font = HAND.replace('56', '66'); y = 262; for (const t of said(read, [old[0] || ''])) y = wrapText(g, t, p + 80, y, p - 160, 84) + 40; gutter(g, W, H);
};
const sheet = (lines, size = 50, col) => (g, W, H, read) => {
  paper(g, W, H, col || '#f5eedd'); g.fillStyle = '#25324e'; g.font = HAND.replace('56', size); g.textAlign = 'left'; let y = 130; for (const t of read && read.length ? [...(/^Dear /.test(read[0]) ? [] : lines.slice(0, 1)), ...read] : lines) y = wrapText(g, t, 70, y, W - 140, size * 1.55) + 12;
};
const ROWS = [['Tomato, Abundance of Kent.', 'Prolific to a fault.', 0], ['The Reliable Marrow.', 'Never known to disappoint.', 0], ['Carrot, Early Giant.', 'Sweet, and very long.', 1], ['Sweet Peas, mixed.', 'For the cottage fence.', 1], ['Runner Bean, Sentinel.', 'Stands without support.', 0]];

export const PAGES = {
  novel: { w: 0.26, h: 0.19, open: true, cover: 0x7a1e22, draw: novel(['The vicar was lying. He lied as he poured, steadily and to the brim, and he lied again with the sugar.', '\u201cI never cared for scones,\u201d he said. There was a crumb on his cuff.', 'The doctor, who had happened to be passing, looked at the crumb, and then for some time at the nephew.', '\u201cAnd yet,\u201d said the doctor, \u201cthere were six on the plate at four o\u2019clock, and there are four on it now. Somebody cared for them.\u201d', 'Nobody spoke. The clock on the vicar\u2019s mantel, which was slow, struck the quarter.'],
    ['The nephew was being kind to everybody. He had been kind since chapter two.'], ['Cecil set down his cup with a hand that did not quite shake.'], ['\u201cIs it the jam?\u201d he asked. It was the first thing he had said since the regatta.', 'Five other people in the room were called Cecil, and they all looked up.']) },
  catalogue: { w: 0.28, h: 0.2, open: true, cover: 0x2f5a34, draw(g, W, H, read) {
    paper(g, W, H, '#efe3bf'); const p = W / 2; g.fillStyle = '#2d4a26'; g.textAlign = 'center'; g.font = 'bold 74px Georgia'; g.fillText('SEEDS', p / 2, 190); g.font = '40px Georgia'; g.fillText('for the Season 1931', p / 2, 254);
    // a marrow, and a row of tomatoes on the vine
    g.save(); g.translate(p / 2, 600); g.rotate(-0.25); for (let i = -4; i <= 4; i++) { g.fillStyle = i % 2 ? '#5d8a3a' : '#87a94c'; g.beginPath(); g.ellipse(0, i * 22, 275 - i * i * 7, 34, 0, 0, 7); g.fill(); } g.fillStyle = '#6a5a2a'; g.fillRect(262, -16, 60, 26); g.restore();
    for (let i = 0; i < 5; i++) { const x = p / 2 - 230 + i * 115, y = 980 + (i % 2) * 40; g.fillStyle = '#b8321e'; g.beginPath(); g.arc(x, y, 62, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,190,.5)'; g.beginPath(); g.ellipse(x - 20, y - 22, 16, 10, -0.6, 0, 7); g.fill(); g.fillStyle = '#456b2c'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, r = k % 2 ? 10 : 30; g.lineTo(x + Math.cos(a) * r, y - 52 + Math.sin(a) * r * 0.5); } g.fill(); }
    g.textAlign = 'left'; const at = ROWS.findIndex((r) => read && read.some((t) => t.startsWith(r[0].slice(0, 8)) || r[0].includes(t.slice(0, 12)))); ROWS.forEach(([a, b, tick], i) => { const y = 200 + i * 220; if (i === at) { g.fillStyle = 'rgba(210,150,50,.2)'; g.fillRect(p + 60, y - 74, p - 110, 180); }
      g.fillStyle = '#2d2a1a'; g.font = 'bold 47px Georgia'; g.fillText(a, p + 130, y); g.font = 'italic 41px Georgia'; g.fillText(b, p + 130, y + 62); if (tick) { g.strokeStyle = '#3a4a8a'; g.lineWidth = 9; g.beginPath(); g.moveTo(p + 66, y - 18); g.lineTo(p + 82, y + 6); g.lineTo(p + 114, y - 48); g.stroke(); } }); gutter(g, W, H); } },
  maps: { w: 0.32, h: 0.21, open: true, cover: 0x33415c, draw(g, W, H) {
    paper(g, W, H, '#ece2c6'); g.fillStyle = '#bcd0d2'; g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 24; i++) g.lineTo(210 + Math.sin(i * 1.7) * 60 + Math.sin(i * 0.6) * 90, i * H / 24); g.lineTo(0, H); g.fill();
    const towns = []; for (let i = 0; i < 26; i++) towns.push([380 + (i * 397) % (W - 460), 130 + (i * 571) % (H - 240)]);
    g.lineWidth = 6; towns.forEach(([x, y], i) => { const [a, b] = towns[(i * 7 + 3) % 26]; if (Math.hypot(a - x, b - y) > 760) return; g.strokeStyle = i % 3 ? '#3a2a22' : '#9a3a2a'; g.setLineDash(i % 3 ? [] : [26, 14]); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + a) / 2 + 60, (y + b) / 2 - 50, a, b); g.stroke(); }); g.setLineDash([]);
    towns.forEach(([x, y]) => { g.fillStyle = '#f6efdc'; g.strokeStyle = '#3a2a22'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.stroke(); }); g.fillStyle = INK; g.font = '46px Georgia'; g.textAlign = 'center'; g.fillText('RAILWAYS, as they were', W * 0.72, 84); g.font = 'italic 32px Georgia'; g.fillText('lines dashed in red are closed', W * 0.72, H - 60); gutter(g, W, H); } },
  notebook: { w: 0.2, h: 0.15, open: true, cover: 0x2a2f3a, draw: hand('Things to tell you', ['Heron on the station roof at Crewe.', 'The man at the garage says our tyres are fine.', 'Ask Tom about the ladder.'], true) },
  list: { w: 0.2, h: 0.15, open: true, cover: 0x2a2f3a, draw: hand('Norway', ['Coats', 'Boots', 'A dictionary', 'Lemon tree?', 'Tell Mum'], true) },
  phrasebook: { w: 0.22, h: 0.16, open: true, cover: 0xa03a2a, draw(g, W, H, read) {
    paper(g, W, H); const p = W / 2; g.fillStyle = INK; g.textAlign = 'center'; g.font = '50px Georgia'; g.fillText('NORWEGIAN', p / 2, 170); g.font = 'italic 36px Georgia'; g.fillText('for the Traveller', p / 2, 226); g.textAlign = 'left';
    [['Takk', 'Thank you'], ['Unnskyld', 'Sorry; excuse me'], ['Røkt sild', 'Smoked herring'], ['En kopp kaffe', 'A cup of coffee']].forEach(([a, b], i) => { g.font = 'bold 44px Georgia'; g.fillText(a, 90, 380 + i * 190); g.font = 'italic 36px Georgia'; g.fillText(b, 90, 436 + i * 190); });
    [['Koselig', 'Cosy: candles, a blanket, rain on the window'], ['Jeg savner deg', 'I miss you']].forEach(([a, b], i) => { g.font = 'bold 62px Georgia'; g.fillText(a, p + 80, 260 + i * 420); g.font = 'italic 42px Georgia'; wrapText(g, b, p + 80, 336 + i * 420, p - 160, 58); }); gutter(g, W, H); } },
  envelope: { w: 0.2, h: 0.125, draw(g, W, H) {
    paper(g, W, H, '#efe6d2'); g.strokeStyle = 'rgba(90,70,40,.3)'; g.lineWidth = 4; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = '#1c2742'; g.font = HAND; g.textAlign = 'left'; ['Grieghallen', 'Bergen', 'Norway'].forEach((t, i) => g.fillText(t, W * 0.36, H * 0.48 + i * 88));
    g.fillStyle = '#7a2a30'; g.fillRect(W - 190, 50, 130, 160); g.fillStyle = '#efe0c8'; g.font = '40px Georgia'; g.fillText('POST', W - 180, 145); } },
  letter: { w: 0.15, h: 0.2, draw: sheet(['Dear Mum,', 'The bed is very good and there is always butter. It has rained and stopped and rained.', 'I am wearing the cardigan.'], 50) },
  postcard: { w: 0.2, h: 0.13, draw: sheet(['Dear Tom,', 'Wish you were here.', 'No, you can\u2019t have forty pounds.'], 56) },
  napkin: { w: 0.18, h: 0.18, draw: sheet(['A clue.', 'Stole my toast. (6)'], 74, '#fbf8f1') },
  menu: { w: 0.14, h: 0.2, draw(g, W, H, read) {
    paper(g, W, H, '#f7f0df'); g.strokeStyle = '#a8894a'; g.lineWidth = 5; g.strokeRect(36, 36, W - 72, H - 72); g.fillStyle = '#25324e'; g.textAlign = 'center'; g.font = HAND.replace('56', '62'); g.fillText('Today', W / 2, 210); g.strokeStyle = 'rgba(37,50,78,.4)'; g.beginPath(); g.moveTo(W * 0.3, 262); g.lineTo(W * 0.7, 262); g.stroke();
    g.font = HAND.replace('56', '52'); said(read, ['Soup', 'A pie', 'Treacle tart']).forEach((t, i) => g.fillText(t, W / 2, 430 + i * 170)); } },
};
