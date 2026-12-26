// Carriage: the green chart of tonight's sky on one of the screens on the observatory's desk: the bright stars, the
// planets and the moon that are up, and a square where the telescope points.
import { altAz, skyAt } from './heavens.js';

const D = Math.PI / 180, C = 205, X = 320, Y = 244, HI = '#9dffb0', MID = '#3fdc6a', LOW = '#17702f';      // C: the circle's radius; X, Y: its middle
const SHOWN = ['moon', 'venus', 'mars', 'jupiter', 'saturn'];

// G: the screen, 640 by 480; d: the moment, in days; hz: the horizon then; stars: night-stars.js; pointing: where the telescope points, if it does
export function drawChart(G, { d, hz, stars, pointing }) {
  const s = skyAt(d, hz.up);
  G.fillStyle = '#020a04'; G.fillRect(0, 0, 640, 480); G.shadowColor = '#22ff66'; G.shadowBlur = 7; G.strokeStyle = LOW;
  G.lineWidth = 1.5;
  for (const r of [1, 2 / 3, 1 / 3]) { G.beginPath(); G.arc(X, Y, C * r, 0, 7); G.stroke(); }
  G.beginPath(); G.moveTo(X - C, Y); G.lineTo(X + C, Y); G.moveTo(X, Y - C); G.lineTo(X, Y + C); G.stroke();
  // (looking up: north at the top, east on the left)
  const at = (v) => {
    const a = altAz(hz, v); return a.alt < 0 ? null : [X - Math.sin(a.az * D) * C * (1 - a.alt / 90), Y - Math.cos(a.az * D) * C * (1 - a.alt / 90), a.alt];
  };
  G.fillStyle = MID;
  for (let i = 0; i < stars.n && stars.mag[i] < 4; i++) {
    const p = at([stars.pos[i * 3], stars.pos[i * 3 + 1], stars.pos[i * 3 + 2]]);
    if (p) {
      const r = stars.mag[i] < 1.2 ? 5 : stars.mag[i] < 2.6 ? 3.4 : 2.2; G.fillRect(Math.round(p[0] / 2) * 2 - r / 2, Math.round(p[1] / 2) * 2 - r / 2, r, r);
    }
  }
  G.font = 'bold 19px "Courier New", monospace'; G.fillStyle = HI;
  for (const id of SHOWN) {
    const p = at(s[id].v);
    if (p) {
      const r = id === 'moon' ? 9 : 6; G.fillRect(p[0] - r / 2, p[1] - r / 2, r, r);
      G.fillText(s[id].name.replace('The ', '').toUpperCase(), p[0] + 10, p[1] + 6);
    }
  }
  G.fillStyle = MID; G.fillText('N', X - 6, 32); G.fillText('S', X - 6, 468); G.fillText('E', X - C - 20, Y + 6); G.fillText('W', X + C + 9, Y + 6);
  if (pointing) {
    const p = at(pointing);
    if (p) {
      G.strokeStyle = HI; G.lineWidth = 2.5; G.strokeRect(p[0] - 12, p[1] - 12, 24, 24); G.beginPath();
      G.moveTo(p[0] - 22, p[1]); G.lineTo(p[0] - 12, p[1]); G.moveTo(p[0] + 12, p[1]); G.lineTo(p[0] + 22, p[1]);
      G.stroke();
    }
  }
  G.shadowBlur = 0; G.fillStyle = 'rgba(0,0,0,.3)';
  for (let q = 0; q < 480; q += 4) G.fillRect(0, q, 640, 1.6);
}
