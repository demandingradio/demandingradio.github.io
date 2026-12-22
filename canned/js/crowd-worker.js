// builds the audience off to one side, so the page never stutters while it does
import { crowd, gerald } from './voices.js';
const sr = 22050; postMessage({ ger: gerald(sr), layers: [crowd(sr, 7, 5, 11), crowd(sr, 8, 20, 29), crowd(sr, 6, 15, 53, { high: 1.18, clap: 90 })] });
