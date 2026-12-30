import * as THREE from 'three';
import { SHOPS } from './shopnames';

/** What hangs in the window of an empty shop, a place that stays free, and the large lines of advertisements painted on brick: numbers 58 to 63. The names over the shops are in shopnames.ts. */
export const NAMES = [...Array(58).fill(''), 'FOR LEASE', '', 'LAKE ICE & COAL', 'PRAIRIE FLOUR', 'DRY GOODS', 'STORAGE & VANS'];
/** Names of public buildings and churches, below the words. */
const MORE = [
  '', '', '', '', '', '', '', '',
  'PUBLIC SCHOOL', 'CLINIC', 'LECTURE HALL', 'BRANCH LIBRARY', 'ENGINE COMPANY', 'FIELD HOUSE', 'ALL ARE WELCOME', 'FISH FRY ON FRIDAY',
];
/** The small lines of those advertisements, on the lowest row. */
const SMALL = ['SINCE 1904', 'ASK YOUR GROCER', 'DELIVERED DAILY', 'NONE BETTER'];
/** One word for every trade, for the signs that hang out over the sidewalk. */
const WORDS = 'BAR,GRILL,TACOS,PIZZA,COFFEE,CLEANERS,HAIR,CLOTHES,FOOD,BAKERY,BANK,DENTIST,BOOKS,KEYS,FLOWERS,LIQUOR,NAILS,OPTICAL,PHONES,SOFAS,REALTY,TAILOR,PETS,BIKES,LAUNDRY,GYM,NOODLES,WATCHES,FRAMES,,PARKING,OPEN'.split(',');
/** Rows in the picture, and the line of pixels from which on it says how the names of the shops are spelled: 128 for each name, sixteen names beside each other. */
export const ROWS = 28, SPELLED = 26 * 64;
/** The place among the words where the ten digits are, for house numbers and the years over the doors. */
export const DIGITS = 29;
/** A dozen ways to letter a sign: the font, how far the letters stand apart (in parts of their height), whether words are written small, and what the painter adds. The fonts are those every computer has or something like them. */
const NARROW = "'Arial Narrow', 'Roboto Condensed', 'Liberation Sans Narrow', Arial, sans-serif", PLAIN = "Arial, Helvetica, sans-serif", ROMAN = "Georgia, 'Times New Roman', serif", ROUND = "'Trebuchet MS', 'Avenir Next', Verdana, sans-serif", HAND = "'Snell Roundhand', 'Brush Script MT', 'Segoe Script', 'URW Chancery L', Georgia, cursive", SLAB = "Rockwell, 'Roboto Slab', 'American Typewriter', 'Courier New', serif";
type Add = 'line' | 'ends' | 'hollow' | 'caps' | 'shade' | 'stars';
const STYLES: [font: string, apart: number, small: boolean, add?: Add][] = [
  [`800 S ${NARROW}`, 0, false], [`700 S ${ROMAN}`, 0, false], [`400 S ${PLAIN}`, 0.24, false], [`italic 700 S ${HAND}`, 0, true, 'line'], [`900 S ${PLAIN}`, 0, false], [`700 S ${ROUND}`, 0.02, true],
  [`700 S ${ROMAN}`, 0.03, false, 'caps'], [`900 S ${PLAIN}`, 0.05, false, 'hollow'], [`700 S ${SLAB}`, 0, false, 'ends'], [`italic 800 S ${PLAIN}`, 0, false, 'shade'], [`400 S ${ROMAN}`, 0.16, false, 'line'], [`800 S ${NARROW}`, 0.1, false, 'stars'],
];

/** The rows of the picture that are free for letters: cells of 64 by 64, 32 in a row. The first cell stays empty, for the space. */
export const LETTER = [...Array.from({ length: 14 * 32 }, (_, i) => i), ...Array.from({ length: 32 }, (_, i) => 25 * 32 + i)].slice(1);
/** The style of a name and what is painted for it. In a style with small letters, or with `caps`, where they stand for lower capitals, only the first of a word is a large one. */
export function lettered(name: string, trade: number, k: number): [style: number, run: string] {
  const i = trade === SHOPS.length - 1 ? [0, 4, 1][k % 3] /* factories keep to plain letters */ : (k * 5 + trade * 3) % STYLES.length, [, , small, add] = STYLES[i], run = small || add === 'caps' ? name.toLowerCase().replace(/(^|[ (&.-])(\p{L})/gu, (t) => t.toUpperCase()) : name;
  return [i, add === 'ends' ? `– ${run} –` : add === 'stars' ? `* ${run} *` : run];
}
/** Paints the letters that the names of the shops need, and gives the lines that say how they are spelled: how many letters, what is sold, how long, then for each letter its cell and where it ends, in 32nds of a pixel. */
function spell(c: CanvasRenderingContext2D) {
  const out = new Uint8Array(2048 * (ROWS * 64 - SPELLED)), cells = new Map<string, [cell: number, wide: number]>(); let n = 0, used = 0;
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  SHOPS.forEach((list, trade) => list.forEach((name, k) => {
    const [i, run] = lettered(name, trade, k), [font, apart, small, add] = STYLES[i], base = small ? 54 : 50, o = (n >> 4) * 2048 + (n++ & 15) * 128; let x = 0, m = 0;
    for (const ch of run.slice(0, 31)) {
      let l = cells.get(i + ch);
      if (!l) {
        const low = add === 'caps' && ch !== ch.toUpperCase(), s = low ? base * 0.78 : base, t = low ? ch.toUpperCase() : ch, y = add === 'line' ? 45 : 51; c.font = font.replace('S', `${s}px`);
        const star = add === 'stars' && ch === '*', wide = star ? 28 : c.measureText(t).width + apart * s, blank = ch === ' ' && add !== 'line', cell = blank ? 0 : LETTER[used++] ?? 0, X = (cell % 32) * 64, Y = Math.floor(cell / 32) * 64, x = X + 32 - (wide - apart * s) / 2;
        cells.set(i + ch, (l = [cell, wide]));
        if (cell) {
          c.save(); c.beginPath(); c.rect(X, Y, 64, 64); c.clip();
          if (star) { c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 13, a = -Math.PI / 2 + (k * Math.PI) / 5; c.lineTo(X + 32 + r * Math.cos(a), Y + 33 + r * Math.sin(a)); } c.fill(); }
          else if (add === 'hollow') { c.lineWidth = Math.max(2.5, s * 0.07); c.strokeStyle = '#fff'; c.strokeText(t, x, Y + y); }
          else { if (add === 'shade') { c.fillStyle = '#5a5a5a'; c.fillText(t, x + s * 0.07, Y + y + s * 0.07); c.fillStyle = '#fff'; } c.fillText(t, x, Y + y); }
          if (add === 'line') c.fillRect(X + 32 - wide / 2 - 1, Y + 57, wide + 2, 3);
          c.restore();
        }
      }
      x += l[1]; const e = Math.round(x * 32); out.set([l[0] >> 8, l[0] & 255, e >> 8, e & 255], o + 4 + 4 * m++);
    }
    const W = Math.round(x * 32); out.set([m, trade, W >> 8, W & 255], o);
  }));
  for (let t = 0; t < SHOPS.length; t++, n++) out[(n >> 4) * 2048 + (n & 15) * 128 + 1] = t; // where a name of today hangs, nothing is painted, but what is sold is known
  return out;
}

let made: THREE.Texture | null = null;
/** All signs of the city in one picture of letters only. Whole lines, four across, each 512 by 64: advertisements, factories, schools. The short words, 256 by 64. In the rows between them (LETTER) the letters of the shops, 64 by 64,
 *  only those that a name needs in its style; and below, how each name is spelled. The walls colour them. */
export function signs() {
  if (made) return made;
  const w = 2048, h = ROWS * 64, cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  /** A line in one of the styles, in the middle of its cell. */
  const paint = (t: string, X: number, Y: number, [font, apart, small, add]: (typeof STYLES)[number]) => {
    // The first letters of the words are large in every style; with `caps` the others are large ones too, only lower.
    const run = small ? t.toLowerCase().replace(/(^|[ (&])([a-z])/g, (m) => m.toUpperCase()) : t, low = (k: number) => add === 'caps' && k > 0 && /[A-Z]/.test(run[k]) && /[A-Z']/.test(run[k - 1]), side = add === 'ends' ? 34 : add === 'stars' ? 40 : 0;
    let s = small ? 54 : 50; const set = (k: number) => { c.font = font.replace('S', `${low(k) ? s * 0.78 : s}px`); }, one = !apart && add !== 'caps';
    const wide = () => { if (one) { set(0); return c.measureText(run).width; } let w = 0; for (let k = 0; k < run.length; k++) { set(k); w += c.measureText(run[k]).width + (k + 1 < run.length ? apart * s : 0); } return w; };
    while (wide() > 486 - 2 * side && s > 12) s -= 1;
    const W = wide(), put = (t: string, x: number, y: number) => { if (add !== 'hollow') return c.fillText(t, x, y); c.lineWidth = Math.max(2.5, s * 0.07); c.strokeStyle = '#fff'; c.strokeText(t, x, y); }, y = Y + (add === 'line' ? -4 : 2);
    if (one) { set(0); if (add === 'shade') { c.fillStyle = '#5a5a5a'; c.fillText(run, X + s * 0.07, y + s * 0.07); c.fillStyle = '#fff'; } put(run, X, y); }
    else { c.textAlign = 'left'; c.textBaseline = 'alphabetic'; let x = X - W / 2; for (let k = 0; k < run.length; k++) { set(k); put(run[k], x, y + s * 0.35); x += c.measureText(run[k]).width + apart * s; } c.textAlign = 'center'; c.textBaseline = 'middle'; }
    if (add === 'line') { c.fillRect(X - W * 0.42, Y + 24, W * 0.84, 3); }
    if (add === 'ends') for (const m of [-1, 1]) c.fillRect(X + m * (W / 2 + 21) - 12, Y, 24, 4);
    if (add === 'stars') for (const m of [-1, 1]) { const x = X + m * (W / 2 + 24); c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 13, a = -Math.PI / 2 + (k * Math.PI) / 5; c.lineTo(x + r * Math.cos(a), Y + 1 + r * Math.sin(a)); } c.fill(); }
  };
  [...NAMES, ...Array(16).fill(''), ...MORE, ...SMALL].forEach((t, i) => {
    if (!t) return;
    paint(t, (i % 4) * 512 + 256, Math.floor(i / 4) * 64 + 32, i >= 88 && i < 96 ? STYLES[1] : STYLES[4]); // plain letters
  });
  WORDS.forEach((t, i) => {
    if (!t) return;
    let s = 52;
    const f = STYLES[[0, 1, 4, 8, 6, 5][i % 6]][0], set = () => { c.font = f.replace('S', `${s}px`); return c.measureText(t).width; };
    while (set() > 236 && s > 12) s -= 1;
    c.fillText(t, (i % 8) * 256 + 128, (16 + Math.floor(i / 8)) * 64 + 34);
  });
  c.font = "700 50px Georgia, 'Times New Roman', serif";
  for (let i = 0; i < 10; i++) c.fillText(String(i), (DIGITS % 8) * 256 + (i + 0.5) * 25.6, (16 + Math.floor(DIGITS / 8)) * 64 + 34, 24);
  const spelled = spell(c), d = c.getImageData(0, 0, w, SPELLED).data, a = new Uint8Array(w * h);
  for (let i = 0; i < d.length / 4; i++) a[i] = d[i * 4];
  a.set(spelled, SPELLED * w);
  made = new THREE.DataTexture(a, w, h, THREE.RedFormat);
  made.minFilter = THREE.LinearMipmapLinearFilter; made.magFilter = THREE.LinearFilter; made.generateMipmaps = true; made.anisotropy = 4; made.needsUpdate = true;
  return made;
}
