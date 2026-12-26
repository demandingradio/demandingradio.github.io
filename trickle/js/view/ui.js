// The drawn parts of the screen. Everything here is made from the same few things as the valley:
// chewed sticks, water, ice, leaves.
const BARK = ['#6f4e34', '#7d5a3c', '#64452e', '#76614c'], PALE = '#ecd3a4';

// one stick, chewed to a point at both ends
export function stick(x1, y1, x2, y2, w = 13, i = 0) {
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 57.2958, h = w / 2, t = w * 0.95, c = BARK[i % 4]; let ticks = '';
  for (let k = 0; k < L / 17 - 1; k++) { const x = t + 6 + ((k * 17 + i * 7) % Math.max(8, L - 2 * t - 14)), y = ((k * 5 + i * 3) % 7) / 7 * w * 0.6 - h * 0.6; ticks += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${4 + (k * 3 + i) % 5}"/>`; }
  return `<g transform="translate(${x1} ${y1}) rotate(${a.toFixed(2)})"><path fill="${PALE}" d="M0 0L${t} ${-h}H${L - t}L${L} ${-h * 0.2}L${L - t} ${h}H${t}Z"/><path fill="#b98f5c" d="M0 0L${t} ${h}V${h * 0.15}ZM${L} ${-h * 0.2}L${L - t} ${h}V${h * 0.15}Z"/><path fill="${c}" d="M${t} ${-h}H${L - t}l${-w * 0.12} ${h}l${w * 0.12} ${h}H${t}l${w * 0.12} ${-h}Z"/><path fill="#fff" opacity=".13" d="M${t} ${-h}H${L - t}v${w * 0.24}H${t}Z"/><path fill="#000" opacity=".22" d="M${t} ${h * 0.45}H${L - t}V${h}H${t}Z"/><g stroke="#000" stroke-opacity=".28" stroke-width="1.3" fill="none">${ticks}</g></g>`;
}
const LETTERS = {
  T: [68, [34, 12, 34, 104], [0, 8, 70, 5]], R: [62, [9, 0, 11, 104], [2, 6, 55, 14], [52, 7, 48, 60], [2, 57, 56, 52], [20, 52, 62, 104]], I: [20, [10, 0, 9, 104]],
  C: [58, [20, 0, 6, 58], [6, 46, 20, 104], [9, 9, 60, 5], [9, 95, 60, 99]], K: [62, [10, 0, 8, 104], [10, 64, 58, 0], [23, 42, 62, 104]], L: [54, [9, 0, 11, 104], [0, 97, 56, 94]], E: [56, [9, 0, 10, 104], [0, 7, 55, 4], [2, 51, 46, 50], [0, 97, 57, 95]],
};
// the name of the game, built out of sticks and standing in water
export function wordmark() {
  let x = 34, s = '', n = 0; for (const c of 'TRICKLE') { const [w, ...l] = LETTERS[c]; s += `<g transform="translate(${x} 14)">${l.map((q) => stick(...q, 19, n++)).join('')}</g>`; x += w + 21; }
  const W = x + 19, wave = (y, a) => { let d = `M-80 ${y}`; for (let i = 0; i < W / 40 + 5; i++) d += `q10 ${-a} 20 0t20 0`; return d; };
  return `<svg class="word" viewBox="0 0 ${W} 150" role="img" aria-label="Trickle"><defs><linearGradient id="wf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6fc0d6" stop-opacity=".6"/><stop offset=".45" stop-color="#2f7f9a" stop-opacity=".5"/><stop offset="1" stop-color="#123848" stop-opacity="0"/></linearGradient><linearGradient id="ws"><stop offset="0" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="wm"><rect width="${W}" height="150" fill="url(#ws)"/></mask></defs>${s}<g mask="url(#wm)"><g class="wave"><path d="${wave(113, 3.5)}V150H-80Z" fill="url(#wf)"/><path d="${wave(113, 3.5)}" fill="none" stroke="#e4f7fb" stroke-width="2.4" stroke-opacity=".75"/></g></g></svg>`;
}
const leaf = (on) => `<svg class="leaf${on ? ' on' : ''}" viewBox="0 0 14 18"><path d="M7 1C12 4 13 9 7 14C1 9 2 4 7 1Z"/><path class="st" d="M7 6V17"/></svg>`;
export const leaves = (n, of) => Array.from({ length: of }, (_, i) => leaf(i < n)).join('');

// your lodge, cut in half. The one picture you need: how deep it is at the door, how deep it has to be, and what the ice would do
export function lodgePic({ d, need, ice, frozen }) {
  const F = 150, m = 49, y = (h) => +(F - h * m).toFixed(1), s = y(Math.max(d, 0)), b = Math.min(F, s + ice * m), tun = `M176 ${F - 13}H216L262 ${y(2.02)}`;
  return `<svg viewBox="0 0 340 168"><defs><clipPath id="wet"><rect x="0" y="${s}" width="340" height="170"/></clipPath><linearGradient id="gw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4c9ab2"/><stop offset="1" stop-color="#1f5266"/></linearGradient></defs>
  ${d > 0.02 ? `<rect x="0" y="${s}" width="236" height="${F - s}" fill="url(#gw)"/>` : ''}
  ${ice && d > 0.02 ? `<rect x="0" y="${s}" width="236" height="${b - s}" fill="#dceef7" opacity="${frozen ? 0.85 : 0.3}"/><path d="M0 ${b}H236" stroke="#e9f6fc" stroke-width="1.6" stroke-dasharray="${frozen ? 0 : '5 5'}"/>${b - s > 20 && !frozen ? `<text x="14" y="${b - 6}" class="pt">winter ice</text>` : ''}` : ''}
  <path d="M0 ${F}H340V168H0Z" fill="#4b3827"/><path d="M174 ${F + 1}L198 ${y(1)}Q222 ${y(2.55)} 272 ${y(2.75)}Q318 ${y(2.6)} 340 ${y(2.1)}V${F + 1}Z" fill="#6d5036"/>
  ${[[184, 118, 226, 78], [196, 92, 250, 40], [212, 58, 282, 14], [236, 30, 306, 18], [262, 14, 330, 40], [300, 24, 340, 58], [222, 134, 268, 118], [292, 74, 338, 92], [284, 126, 334, 112]].map((q, i) => stick(...q, 6, i)).join('')}
  <g fill="none" stroke-linecap="round"><path d="${tun}" stroke="#17100b" stroke-width="20"/><path d="${tun}" stroke="url(#gw)" stroke-width="17" clip-path="url(#wet)" style="stroke:#2f7188"/></g><ellipse cx="272" cy="${y(2.02)}" rx="33" ry="17" fill="#17100b"/>
  <g transform="translate(262 ${y(2.02) - 7})"><path d="M-16 17C-18 5 -8 0 2 2C8 -2 17 1 19 7C20 11 15 13 12 13L10 17Z" fill="#8a5736"/><circle cx="11" cy="6.5" r="1.4" fill="#17100b"/><path d="M-14 16l-11 1.5q-3 -3 1 -5z" fill="#2b1f18"/></g>
  ${need ? `<path d="M0 ${y(need)}H${need > 1.4 ? 186 : 190}" stroke="#ffc864" stroke-width="2.2"/><path d="M0 ${y(need)}l0 -6l9 6l-9 6z" fill="#ffc864"/>${d < need ? `<text x="14" y="${y(need) - 6}" class="pt gold">${need.toFixed(1)} m needed</text>` : ''}` : ''}
  ${d > 0.02 ? `<path d="M0 ${s}H${d > 1 ? 200 : 186}" stroke="#e4f7fb" stroke-width="2"/>` : ''}</svg>`;
}
// the night: the moon crosses the sky, and eight nights run down to the ice
export function moonPic(k) { const a = Math.PI * (1 - k), x = 60 - -48 * Math.cos(a), y = 50 - 38 * Math.sin(a); return `<svg viewBox="0 0 120 58"><path d="M12 50A48 38 0 0 1 108 50" fill="none" stroke="#f3ead8" stroke-opacity=".32" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/><path d="M2 53H118" stroke="#f3ead8" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#fff3d2"/><circle cx="${(x - 2.4).toFixed(1)}" cy="${(y - 1.5).toFixed(1)}" r="1.7" fill="#e2cfa0"/><circle cx="${(x + 2.4).toFixed(1)}" cy="${(y + 2.5).toFixed(1)}" r="1.2" fill="#e2cfa0"/></svg>`; }
const flake = '<svg class="flake" viewBox="0 0 20 20"><path d="M10 1V19M2.2 5.5L17.8 14.5M2.2 14.5L17.8 5.5M7.5 2.5L10 5L12.5 2.5M7.5 17.5L10 15L12.5 17.5" fill="none" stroke-width="1.7" stroke-linecap="round"/></svg>';
export const nights = (n, of) => `<span class="nights">${Array.from({ length: of }, (_, i) => `<i class="${i + 1 < n ? 'past' : i + 1 === n ? 'cur' : ''}"></i>`).join('')}${flake}</span>`;

// three pictures of the plan, for the first card
export function planPics() {
  const hill = '<path d="M0 74Q40 60 90 70T200 64V120H0Z" fill="#33452f"/>', box = (s) => `<svg viewBox="0 0 200 120"><rect width="200" height="120" fill="#1d3038"/><circle cx="164" cy="22" r="9" fill="#fff3d2"/>${s}</svg>`;
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0L-1.2 -46H1.2L2 0Z" fill="#cfd3cf"/><ellipse cx="0" cy="-42" rx="11" ry="20" fill="#e0a336"/><ellipse cx="3" cy="-36" rx="6" ry="13" fill="#c98322"/></g>`;
  const beaver = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 1l-14 3q-4 -4 1 -7z" fill="#2b1f18"/><path d="M-19 8C-22 -7 -8 -14 4 -11C12 -17 24 -12 26 -4C27 1 21 4 17 4L15 8Z" fill="#94603a"/><circle cx="16" cy="-6" r="1.8" fill="#17100b"/><circle cx="25" cy="-4" r="2" fill="#17100b"/></g>`;
  return [
    box(`${hill}${tree(30, 74, 0.95)}${tree(52, 71, 0.8)}<path d="M0 76H122V120H0Z" fill="#3f8ba3"/><path d="M0 76H122" stroke="#d9f2f7" stroke-width="2"/><path d="M122 104H200V120H122Z" fill="#3f8ba3" opacity=".75"/>${[[104, 114, 158, 106], [106, 104, 152, 98], [104, 94, 150, 90], [108, 85, 146, 80], [106, 76, 142, 71]].map((q, i) => stick(...q, 10, i)).join('')}${beaver(66, 74, 0.95)}`),
    box(`<path d="M0 36H200V120H0Z" fill="#3f8ba3"/><path d="M0 36H130V62H0Z" fill="#dceef7" opacity=".6"/><path d="M0 62H130" stroke="#e9f6fc" stroke-width="2"/><path d="M0 108H200V120H0Z" fill="#4b3827"/><path d="M92 109Q104 30 150 18Q184 14 200 34V109Z" fill="#6d5036"/>${[[100, 84, 134, 34], [118, 48, 164, 16], [142, 20, 194, 32], [156, 88, 198, 78]].map((q, i) => stick(...q, 7, i)).join('')}<path d="M90 99H122L150 58" fill="none" stroke="#2f7188" stroke-width="17" stroke-linecap="round"/><ellipse cx="156" cy="52" rx="27" ry="15" fill="#17100b"/>${beaver(154, 55, 0.72)}`).replace('<circle cx="164" cy="22" r="9" fill="#fff3d2"/>', ''),
    box(`<path d="M0 26H200V120H0Z" fill="#2f7188"/><path d="M0 26H200" stroke="#d9f2f7" stroke-width="2"/><path d="M0 106H200V120H0Z" fill="#4b3827"/>${[[96, 104, 160, 84], [112, 106, 178, 96], [104, 94, 164, 104]].map((q, i) => stick(...q, 6, i)).join('')}${[[104, 84], [118, 78], [132, 86], [146, 76], [160, 84], [172, 92], [124, 92], [150, 92], [112, 94], [138, 72], [164, 76]].map(([x, y], i) => `<path transform="translate(${x} ${y}) rotate(${i * 47})" d="M0 -9C6 -5 6 4 0 9C-6 4 -6 -5 0 -9Z" fill="${['#7fa64a', '#9dbb55', '#d9a63c'][i % 3]}"/>`).join('')}${beaver(56, 62, 1)}${stick(76, 60, 108, 52, 5, 1)}<path transform="translate(106 48) rotate(40)" d="M0 -9C6 -5 6 4 0 9C-6 4 -6 -5 0 -9Z" fill="#9dbb55"/>`).replace('<circle cx="164" cy="22" r="9" fill="#fff3d2"/>', ''),
  ];
}
// [E] in a sentence becomes a key you can see
export const keys = (s) => s.replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>');
