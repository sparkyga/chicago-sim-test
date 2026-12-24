import { box, SANS, write, type Draw } from '../exteriors/kit';

/** Everything printed or painted at the road works. Sizes are in parts of the sign, so that one drawing fits several sizes. */
const ORANGE = '#f07c22', INK = '#1d1c1b', WHITE = '#f3f1ea', BOARD = '#d9b98a', GREEN = '#1d6b47';

/** Lines of text one under another in a box. A line that begins with ~ is crossed out, one with * is written by hand in marker. */
export function lines(c: CanvasRenderingContext2D, t: string[], x: number, y: number, w: number, h: number, color: string, gap = 0.2) {
  const s = h / (t.length + (t.length - 1) * gap);
  t.forEach((q, i) => {
    const old = q[0] === '~', hand = q[0] === '*', u = old || hand ? q.slice(1) : q, m = y + s * (0.5 + i * (1 + gap));
    write(c, u, x, m, w * (old ? 0.8 : 1), s * (old ? 0.8 : 0.95), hand ? '#b3202a' : color, hand ? { font: "'Comic Sans MS', 'Bradley Hand', cursive", weight: 700 } : { font: SANS, weight: 800 });
    if (old) { c.strokeStyle = '#b3202a'; c.lineWidth = Math.max(1.5, s * 0.12); c.beginPath(); c.moveTo(x - w * 0.42, m + s * 0.12); c.lineTo(x + w * 0.42, m - s * 0.14); c.stroke(); }
  });
}
const rim = (c: CanvasRenderingContext2D, w: number, h: number, color: string, k = 0.03) => { const e = Math.min(w, h) * k; c.strokeStyle = color; c.lineWidth = e; c.strokeRect(e * 1.4, e * 1.4, w - e * 2.8, h - e * 2.8); };

/** Orange warning sign standing on its corner. */
export const diamond = (t: string[]): Draw => (c, w, h) => {
  const r = w / 2 - 1, go = (q: number) => { c.beginPath(); c.moveTo(w / 2, h / 2 - q); c.lineTo(w / 2 + q, h / 2); c.lineTo(w / 2, h / 2 + q); c.lineTo(w / 2 - q, h / 2); c.closePath(); };
  c.clearRect(0, 0, w, h);
  go(r); c.fillStyle = ORANGE; c.fill(); go(r * 0.93); c.strokeStyle = INK; c.lineWidth = r * 0.03; c.stroke();
  const n = t.length, s = Math.min(h * 0.17, (h * 0.52) / n);
  t.forEach((q, i) => { const y = h / 2 + (i - (n - 1) / 2) * s * 1.12; write(c, q, w / 2, y, (w - Math.abs(y - h / 2) * 2 - s) * 0.9, s * 0.8, INK, { font: SANS, weight: 800 }); });
};
/** Rectangular sign: black on white, or on orange. */
export const plate = (t: string[], bg = WHITE, fg = INK): Draw => (c, w, h) => { box(c, 0, 0, w, h, bg); rim(c, w, h, fg); lines(c, t, w / 2, h * 0.12, w * 0.84, h * 0.76, fg); };
export const orange = (t: string[]) => plate(t, ORANGE);
/** Detour with an arrow, or with one at each end. */
export const detour = (dir: -1 | 0 | 1, t = 'DETOUR'): Draw => (c, w, h) => {
  box(c, 0, 0, w, h, ORANGE); rim(c, w, h, INK, 0.05);
  write(c, t, w / 2, h * 0.32, w * 0.8, h * 0.3, INK, { font: SANS });
  const y = h * 0.7, l = w * 0.3, a = h * 0.14, head = (x: number, s: number) => { c.beginPath(); c.moveTo(x + s * a * 1.3, y); c.lineTo(x, y - a); c.lineTo(x, y + a); c.fill(); };
  c.fillStyle = INK; c.fillRect(w / 2 - l, y - h * 0.045, l * 2, h * 0.09);
  if (dir <= 0) head(w / 2 - l, -1); if (dir >= 0) head(w / 2 + l, 1);
};
/** The big board that explains what is being built here, and until when. */
export const project = (street: string, what: string, dates: string[]): Draw => (c, w, h) => {
  box(c, 0, 0, w, h, WHITE); box(c, 0, 0, w, h * 0.27, GREEN);
  write(c, what, w / 2, h * 0.135, w * 0.9, h * 0.15, WHITE, { font: SANS });
  write(c, street, w / 2, h * 0.36, w * 0.88, h * 0.1, INK, { font: SANS });
  write(c, 'Estimated completion', w * 0.26, h * 0.52, w * 0.4, h * 0.055, '#55524c', { font: SANS, weight: 600 });
  lines(c, dates, w * 0.72, h * 0.46, w * 0.44, h * 0.38, INK, 0.12);
  write(c, 'Your patience is appreciated. Again.', w / 2, h * 0.93, w * 0.86, h * 0.055, '#55524c', { font: SANS, weight: 600 });
  rim(c, w, h, GREEN, 0.02);
};
/** Amber letters of a message board, which glow at night. */
export const message = (t: string[]): Draw => (c, w, h) => { box(c, 0, 0, w, h, '#17181a'); const s = h / 3.5; t.forEach((q, i) => write(c, q, w / 2, h / 2 + (i - (t.length - 1) / 2) * s * 1.1, w * 0.88, s * 0.74, '#ffb52e', { font: "'Courier New', monospace", weight: 900, lit: true })); };
/** Cardboard with marker on it. */
export const card = (t: string[], bg = '#c9a26c'): Draw => (c, w, h) => { box(c, 0, 0, w, h, bg); t.forEach((q, i) => write(c, q, w / 2, h * ((i + 0.5) / t.length) * 0.84 + h * 0.08, w * 0.86, (h / t.length) * 0.66, '#2a211b', { font: "'Comic Sans MS', 'Bradley Hand', cursive", weight: 700 })); };
export const banner = (t: string, bg: string, fg = WHITE): Draw => (c, w, h) => { box(c, 0, 0, w, h, bg); write(c, t, w / 2, h / 2, w * 0.92, h * 0.62, fg); };

// ------------------------------------------------------------- hoardings --
/** Paint on plywood: the sheets show through at their joints. */
const ply = (f: Draw): Draw => (c, w, h) => { f(c, w, h); c.strokeStyle = 'rgba(50,35,20,.28)'; c.lineWidth = 1; for (let x = h / 2; x < w - 2; x += h / 2) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } };
const star = (c: CanvasRenderingContext2D, x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
export const MURALS: Draw[] = ([
  // The lake, with somebody's boat.
  (c, w, h) => { box(c, 0, 0, w, h, '#f3cf8e'); c.fillStyle = '#e8743b'; c.beginPath(); c.arc(w * 0.72, h * 0.5, h * 0.24, 0, 7); c.fill(); ['#7fc1cf', '#4a9ab4', '#2b6f93', '#1f4d70'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 4) c.lineTo(x, h * (0.5 + i * 0.13) + Math.sin((x / h) * 5 + i * 1.7) * h * 0.04); c.lineTo(w, h); c.fill(); }); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * 0.3, h * 0.2); c.lineTo(w * 0.3, h * 0.53); c.lineTo(w * 0.42, h * 0.53); c.fill(); c.fillStyle = '#b63a2b'; c.beginPath(); c.moveTo(w * 0.24, h * 0.56); c.lineTo(w * 0.44, h * 0.56); c.lineTo(w * 0.4, h * 0.65); c.lineTo(w * 0.28, h * 0.65); c.fill(); },
  // Rooftops with water tanks.
  (c, w, h) => { box(c, 0, 0, w, h, '#2e3f63'); star(c, w * 0.2, h * 0.2, h * 0.07, '#f6e3a8'); star(c, w * 0.62, h * 0.13, h * 0.05, '#f6e3a8'); const P = ['#c9573f', '#e6a23f', '#4e8f8a', '#d9c7a4', '#7b3f55']; for (let i = 0, x = 0; x < w; i++) { const b = h * (0.34 + ((i * 7) % 5) * 0.09), t = h * (0.34 + ((i * 3) % 4) * 0.11); box(c, x, t, b, h, P[i % 5]); for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) box(c, x + b * (0.18 + q * 0.4), t + h * (0.09 + r * 0.16), b * 0.22, h * 0.09, (i + r + q) % 3 ? '#25304b' : '#fbe7a0'); if (i % 2) { box(c, x + b * 0.3, t - h * 0.17, b * 0.4, h * 0.11, '#6f4a33'); c.fillStyle = '#4c3325'; c.beginPath(); c.moveTo(x + b * 0.24, t - h * 0.17); c.lineTo(x + b * 0.5, t - h * 0.25); c.lineTo(x + b * 0.76, t - h * 0.17); c.fill(); box(c, x + b * 0.34, t - h * 0.06, b * 0.05, h * 0.06, '#4c3325'); box(c, x + b * 0.6, t - h * 0.06, b * 0.05, h * 0.06, '#4c3325'); } x += b; } },
  // A hot dog, seven toppings.
  (c, w, h) => { box(c, 0, 0, w, h, '#4a9c74'); const r = (x: number, y: number, W: number, H: number, k: string) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, W, H, H / 2); c.fill(); }; r(w * 0.14, h * 0.4, w * 0.72, h * 0.42, '#e2b062'); r(w * 0.09, h * 0.34, w * 0.82, h * 0.26, '#a63a26'); r(w * 0.15, h * 0.5, w * 0.7, h * 0.32, '#eec27c'); c.strokeStyle = '#f7cf2c'; c.lineWidth = h * 0.05; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(w * (0.14 + i * 0.0515), h * (i % 2 ? 0.38 : 0.47)); c.stroke(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#d8412f' : '#7fc04a'; c.beginPath(); c.arc(w * (0.2 + i * 0.12), h * 0.36, h * 0.055, 0, 7); c.fill(); } write(c, 'DRAGGED THROUGH THE GARDEN', w / 2, h * 0.16, w * 0.8, h * 0.13, '#fff8e2'); },
  // Four stars and two stripes, more or less.
  (c, w, h) => { box(c, 0, 0, w, h, '#f4f0e4'); box(c, 0, h * 0.14, w, h * 0.18, '#8cc4de'); box(c, 0, h * 0.68, w, h * 0.18, '#8cc4de'); for (let i = 0; i < 4; i++) star(c, w * (0.2 + 0.2 * i), h * (0.5 + (i % 2 ? 0.02 : -0.01)), h * 0.13, '#c9352f'); },
  // Gulls after somebody's fries.
  (c, w, h) => { box(c, 0, 0, w, h, '#e9e2cf'); box(c, 0, h * 0.8, w, h * 0.2, '#e0b65a'); for (let i = 0; i < 9; i++) { const x = w * (0.07 + i * 0.108), y = h * (0.28 + 0.2 * Math.sin(i * 2.4)), s = h * 0.13; c.strokeStyle = i === 4 ? '#c9352f' : '#33414f'; c.lineWidth = h * 0.03; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s, y - s * 0.2); c.quadraticCurveTo(x - s * 0.4, y - s * 0.7, x, y); c.quadraticCurveTo(x + s * 0.4, y - s * 0.7, x + s, y - s * 0.2); c.stroke(); } for (let i = 0; i < 5; i++) box(c, w * (0.47 + i * 0.014), h * (0.62 + (i % 2) * 0.05), w * 0.009, h * 0.2, '#f2cb4b'); box(c, w * 0.455, h * 0.72, w * 0.09, h * 0.14, '#c9352f'); },
  // Shapes by a class of second graders.
  (c, w, h) => { box(c, 0, 0, w, h, '#f2efe6'); const P = ['#d8412f', '#2f7fb0', '#f0b32c', '#3f9a62', '#7c4d8f', '#ea7a2c']; for (let i = 0; i < 12; i++) { const x = w * (0.06 + ((i * 0.083) % 0.92)), y = h * (0.32 + 0.34 * ((i * 5) % 3) * 0.6), r = h * (0.1 + (i % 3) * 0.035); c.fillStyle = P[i % 6]; c.beginPath(); if (i % 3 === 0) c.arc(x, y, r, 0, 7); else if (i % 3 === 1) c.rect(x - r, y - r, r * 1.8, r * 1.8); else { c.moveTo(x, y - r); c.lineTo(x + r, y + r); c.lineTo(x - r, y + r); } c.fill(); } write(c, 'ROOM 204 WAS HERE', w / 2, h * 0.9, w * 0.5, h * 0.1, '#33414f'); },
] as Draw[]).map(ply);
const said = (t: string[], bg = BOARD, fg = '#2c241c'): Draw => ply((c, w, h) => { box(c, 0, 0, w, h, bg); lines(c, t, w / 2, h * 0.2, w * 0.82, h * 0.6, fg, 0.25); });
export const WORDS: Draw[] = [
  said(['POST NO BILLS', 'Bill has been told'], '#23503c', '#efe9d8'), said(['ALL THIS WILL BE', 'SOMETHING ELSE']), said(['COMING SOON', 'a place to wait for the bus'], '#31496b', '#f1ead8'), said(['PEEPHOLE CLOSED', 'FOR REPAIRS'], '#8c3b2e', '#f3e7cf'), said(['THIS WALL IS TEMPORARY', 'since 2011']), said(['FUTURE HOME OF', 'a slightly different wall'], '#3f4347', '#eceadf'),
];
/** Bare plywood with a stencil here and there. */
export const PLAIN: Draw = ply((c, w, h) => { box(c, 0, 0, w, h, BOARD); c.fillStyle = 'rgba(120,80,40,.14)'; for (let i = 0; i < 26; i++) c.fillRect(((i * 97) % 100) * 0.01 * w, ((i * 53) % 100) * 0.01 * h, w * 0.09, h * 0.012); });
export const PAINTED = ['#23503c', '#31496b', '#8c3b2e', '#6f7a7f'];

// ----------------------------------------------------------------- words --
export const DIAMONDS: string[][] = [
  ['ROAD WORK', 'AHEAD', 'AND BEHIND'], ['BUMP', 'SORRY'], ['DIP', 'THEN BUMP'], ['UNEVEN', 'EVERYTHING'], ['ONE LANE', 'EVENTUALLY'], ['NO SHOULDER', 'TO CRY ON'], ['PAVEMENT', 'ENDS'], ['WORKERS', 'ABOVE', 'AVERAGE'],
  ['STEEL', 'PLATES', 'LOUD ONES'], ['BE PREPARED', 'TO WAIT'], ['ROAD WORK', 'NEXT', '14 YEARS'], ['FRESH TAR', 'WHITE SHOES', 'BEWARE'], ['PLEASE', 'MERGE', 'KINDLY'], ['FLAGGER', 'AHEAD', 'WAVE BACK'],
];
export const CLOSED: string[][] = [
  ['ROAD CLOSED'], ['ROAD CLOSED', 'to thru traffic', 'and to thoughts of it'], ['ROAD CLOSED', '500 ft ahead', 'also here'], ['ROAD CLOSED', 'local traffic only', 'there is none'], ['BRIDGE OUT', 'there never was one'], ['STREET CLOSED', 'please admire', 'the other streets'], ['ROAD CLOSED', '*still'], ['STREET CLOSED', 'for your convenience'],
];
export const WALKS: string[][] = [['SIDEWALK CLOSED', 'use other side'], ['SIDEWALK CLOSED', 'use other side', '*it says the same there'], ['SIDEWALK CLOSED', 'use this side later'], ['NO SIDEWALK', 'walk elsewhere']];
export const TAGS: Draw[] = [plate(['HARD HAT AREA', 'soft hats at own risk'], '#f3f1ea'), plate(['DANGER', 'paperwork'], '#f3f1ea', '#a8231f'), plate(['NO TRESPASSING', 'no rushing either']), plate(['SITE HOURS', '7 to 7:15']), plate(['CAUTION', 'progress'], '#f0c02c'), plate(['DAYS WITHOUT A DELAY', '0'], '#f3f1ea', '#1d6b47')];
export const WHAT = ['A better street is coming', 'New street, same holes', 'Water main work', 'Sewer renewal, phase 2 of 9', 'Rebuilding for tomorrow', 'Resurfacing the resurfacing'];
export const DATES: string[][] = [['~Spring 2019', '~Fall 2021', '~June 2024', 'Soon'], ['~2016', '~2020', '~Friday', '*a Friday'], ['~Before winter', '~After winter', 'Between winters'], ['~October', '~October', '~October', 'October'], ['~2022', '~2023', '~2025', '*ask again'], ['~In 90 days', '~In 90 days', 'In 90 days']];
export const MESSAGES: string[][] = [['EXPECT', 'DELAYS'], ['DELAYS', 'EXPECT', 'YOU'], ['THIS SIGN', 'IS ALSO', 'LATE'], ['MAP ENDS', 'CITY GOES ON'], ['CONE COUNT', '4,116']];
