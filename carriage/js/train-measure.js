// Carriage: the train's measurements, shared by everything that builds it, walks it or looks out of it.
// Metres; floor y = 0; x across (the compartment's windows at +x, the corridor at -x); z along the train
// with the front at +z. Each car also has its own measure u: how far back from its front wall (z = front - u).


export const XW = 1.3, XC = -2.75, CX = (XW + XC) / 2, HW = (XW - XC) / 2;   // inner faces of the side walls
export const WT = 0.08, H = 2.15, VR = 6.4, LEN = 23, PITCH = 24, ZF16 = 4.18;
export const TRAIN_X0 = XC - WT, TRAIN_X1 = XW + WT;
// The cars you can walk, front to back. The picture car was coupled on between 18 and 19 long after everything had been numbered, so nobody
// was renumbered for it: its plate says 18A, and here it's 18.5. So never count cars by adding to a number: how far along the line a car is
// is lineAt(k) (the engine's 1), the ones next to it are ahead(k) and behind(k) (undefined past the ends), and nextTo(a, b) says whether two touch
export const PICTURES = 18.5, KS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, PICTURES, 19], LAST = 19;
export const lineAt = (k) => (k <= 18 ? k : k === PICTURES ? 19 : k + 1), ahead = (k) => KS[KS.indexOf(k) - 1], behind = (k) => KS[KS.indexOf(k) + 1];
export const nextTo = (a, b) => Math.abs(lineAt(a) - lineAt(b)) <= 1, label = (k) => (k === PICTURES ? '18A' : String(k));
export const carFront = (k) => ZF16 + (16 - lineAt(k)) * PITCH;
export const TRAIN_Z1 = carFront(2) + 0.1, TRAIN_Z0 = carFront(LAST) - LEN - 0.1;
export const carAt = (z) => KS[Math.max(0, Math.min(KS.length - 1, 14 - Math.round((z - (ZF16 - LEN / 2)) / PITCH)))];
export const XK = -1.34, DH = 2.0;                       // the corridor wall (where the compartment's is); door height
// everywhere people walk is wide enough for two to pass: the corridor 1.37 m, the ways through the walls across a car WAY, and
// the gangways and their sliding doors GATE. MID: the middle of the corridor
export const MID = (XC + XK - 0.04) / 2, WAY = [CX - 0.6, CX + 0.6], GATE = 1.2;
export const VH = Math.sqrt(VR * VR - HW * HW);
export const vaultY = (x) => H + Math.sqrt(VR * VR - (x - CX) * (x - CX)) - VH;
export const DARKROOM = 16.6;                            // where the picture car's darkroom begins, behind its cinema and its studio
export const SALOON = 15.3;                              // where the dining car's saloon ends and its galley begins
// the middle of the way through car k (at z, for the cars that are half open and half corridor)
export const aisleX = (k, z = carFront(k) - 11) => { const u = carFront(k) - z; return k > 9 && k < 14 || k === 9 && u < SALOON || k === 14 && u < 15.3 || k === 19 ? CX : MID; };
export const F_FWD = 0, F_BACK = Math.PI, F_WIN = Math.PI / 2, F_COR = -Math.PI / 2;   // which way a thing faces

export const CARS = {
  2: 'Power and luggage', 3: 'Crew car', 4: 'Sleeper car 1', 5: 'Sleeper car 2', 6: 'Sleeper car 3', 7: 'Sleeper car 4', 8: 'Sleeper car 5',
  9: 'Dining car', 10: 'Bar car', 11: 'Lounge car', 12: 'Games car', 13: 'Library car', 14: 'Fitness car', 15: 'Spa car',
  16: 'Luxury suites 1', 17: 'Luxury suites 2', 18: 'Luxury suites 3', [PICTURES]: 'Picture car', 19: 'Observatory car',
};
