import * as THREE from 'three';

/** Names over the shops, all made up: two for every trade, in the order of TRADES in world/book/index.ts. Then what hangs in the window of an empty shop, a place that stays free, and the
 *  large lines of advertisements painted on brick. */
export const NAMES = [
  'THE SLOW ELEVATOR', "MURDOCK'S TAP", 'NORTH BRANCH GRILL', 'TWO FORKS', 'TAQUERIA LA ESQUINA AZUL', 'TACOS EL TRANVIA', 'DEEP END PIZZA', 'SQUARE CUT PIZZA', 'SECOND CUP COFFEE', 'THE WARM MUG',
  'PRESSED CLEANERS', 'SPOTLESS DRY CLEANING', 'SPLIT ENDS HAIR', 'CORNER BARBER SHOP', 'WINTER COATS', 'LAYERS CLOTHING', 'CORNER FOOD & DELI', 'TEN ITEMS GROCERY', 'EARLY OVEN BAKERY', 'DAY OLD BREAD',
  'PRAIRIE SAVINGS BANK', 'FIRST ALLEY BANK', 'FAMILY DENTIST', 'OPEN WIDE DENTAL', 'DOG EAR BOOKS', 'USED BOOKS BOUGHT', 'NUTS & BOLTS HARDWARE', 'KEYS CUT HARDWARE', 'LATE BLOOM FLOWERS', 'STEMS FLORIST',
  'CORNER LIQUORS', 'WINE & SPIRITS', 'TEN FINGERS NAILS', 'POLISH NAIL SALON', 'CLEARLY OPTICAL', 'SPECS EYEWEAR', 'CRACKED SCREENS FIXED', 'PHONE REPAIR', 'CHAIRS & SONS', 'THE GOOD SOFA',
  'CORNER LOT REALTY', 'FLATS FOR RENT', 'STITCH TAILOR', 'ALTERATIONS', 'WET NOSE PET SUPPLY', 'THE GOOD DOG', 'SPOKES BICYCLES', 'FLAT TIRE CYCLES', 'COIN LAUNDRY', 'SUDS LAUNDROMAT',
  'LIFT GYM', 'STAIRS & WEIGHTS', 'NOODLE COUNTER', 'LUCKY BOWL NOODLES', 'SMALL STONES JEWELER', 'THE GOLD DRAWER', 'FRAMES & PRINTS', 'WHITE WALL GALLERY',
  'FOR LEASE', '', 'LAKE ICE & COAL', 'PRAIRIE FLOUR', 'DRY GOODS', 'STORAGE & VANS',
];
/** Names of factories, public buildings and churches, below the words. */
const MORE = [
  'NORTH BRANCH MACHINE WORKS', 'PRAIRIE PATTERN & DIE', 'HALF INCH BOLT CO.', 'LAKE ICE & COLD STORAGE', 'SECOND SHIFT PRINTERS', 'CROOKED NAIL LUMBER', 'THE WOODEN CRATE CO.', 'TANNERY NO. 3',
  'PUBLIC SCHOOL', 'CLINIC', 'LECTURE HALL', 'BRANCH LIBRARY', 'ENGINE COMPANY', 'FIELD HOUSE', 'ALL ARE WELCOME', 'FISH FRY ON FRIDAY',
];
/** The small lines of those advertisements, on the lowest row. */
const SMALL = ['SINCE 1904', 'ASK YOUR GROCER', 'DELIVERED DAILY', 'NONE BETTER'];
/** A third name for the trades from 1 to 28, on the last rows. */
export const THIRD = [
  'THE LAST STOOL', 'THE LONG TABLE', 'EL COMAL DE LA TIA', 'THIN & CRISP PIZZA', 'SLOW DRIP COFFEE', 'ONE DAY CLEANERS', 'THE SHORT CUT', 'SECOND SEASON', 'THE FULL PANTRY', 'RISE & CRUMB',
  'COMMON PENNY BANK', 'BRIGHT MOLAR DENTAL', 'THE LAST PAGE', 'HINGE & HASP', 'FERN & THISTLE', 'CORK & CAN', 'TWO COATS NAILS', 'FINE PRINT OPTICAL', 'FULL BATTERY', 'THREE LEGGED STOOL',
  'FRONT DOOR REALTY', 'THE LOOSE THREAD', 'MUD PAWS', 'TWO WHEELS & A BELL', 'SPIN CYCLE LAUNDRY', 'ONE MORE ROUND', 'THE LONG NOODLE', 'TWO CARATS',
];
/** One word for every trade, for the signs that hang out over the sidewalk. */
const WORDS = 'BAR,GRILL,TACOS,PIZZA,COFFEE,CLEANERS,HAIR,CLOTHES,FOOD,BAKERY,BANK,DENTIST,BOOKS,KEYS,FLOWERS,LIQUOR,NAILS,OPTICAL,PHONES,SOFAS,REALTY,TAILOR,PETS,BIKES,LAUNDRY,GYM,NOODLES,WATCHES,FRAMES,,PARKING,OPEN'.split(',');
/** Rows in the picture. */
export const ROWS = 32;
/** The place among the words where the ten digits are, for house numbers and the years over the doors. */
export const DIGITS = 29;
/** A dozen ways to letter a sign: the font, how far the letters stand apart (in parts of their height), whether words are written small, and what the painter adds. The fonts are those every computer has or something like them. */
const NARROW = "'Arial Narrow', 'Roboto Condensed', 'Liberation Sans Narrow', Arial, sans-serif", PLAIN = "Arial, Helvetica, sans-serif", ROMAN = "Georgia, 'Times New Roman', serif", ROUND = "'Trebuchet MS', 'Avenir Next', Verdana, sans-serif", HAND = "'Snell Roundhand', 'Brush Script MT', 'Segoe Script', 'URW Chancery L', Georgia, cursive", SLAB = "Rockwell, 'Roboto Slab', 'American Typewriter', 'Courier New', serif";
type Add = 'line' | 'ends' | 'hollow' | 'caps' | 'shade' | 'stars';
const STYLES: [font: string, apart: number, small: boolean, add?: Add][] = [
  [`800 S ${NARROW}`, 0, false], [`700 S ${ROMAN}`, 0, false], [`400 S ${PLAIN}`, 0.24, false], [`italic 700 S ${HAND}`, 0, true, 'line'], [`900 S ${PLAIN}`, 0, false], [`700 S ${ROUND}`, 0.02, true],
  [`700 S ${ROMAN}`, 0.03, false, 'caps'], [`900 S ${PLAIN}`, 0.05, false, 'hollow'], [`700 S ${SLAB}`, 0, false, 'ends'], [`italic 800 S ${PLAIN}`, 0, false, 'shade'], [`400 S ${ROMAN}`, 0.16, false, 'line'], [`800 S ${NARROW}`, 0.1, false, 'stars'],
];

let made: THREE.Texture | null = null;
/** All signs of the city in one picture of letters only: four across, sixteen down, each 512 by 64, under them the short words, 256 by 64, and five more rows of long ones. The walls colour them. */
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
  [...NAMES, ...Array(16).fill(''), ...MORE, ...SMALL, ...THIRD].forEach((t, i) => {
    if (!t) return;
    // Shops go through the styles, the two of one trade never in the same. Factories, schools and old advertisements stay with plain letters.
    paint(t, (i % 4) * 512 + 256, Math.floor(i / 4) * 64 + 32, i < 58 || i > 99 ? STYLES[(i * 5 + (i > 99 ? 3 : 0)) % STYLES.length] : i >= 80 && i < 88 ? STYLES[[0, 4, 1][i % 3]] : i >= 88 && i < 96 ? STYLES[1] : STYLES[4]);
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
  const d = c.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4];
  made = new THREE.DataTexture(a, w, h, THREE.RedFormat);
  made.minFilter = THREE.LinearMipmapLinearFilter; made.magFilter = THREE.LinearFilter; made.generateMipmaps = true; made.anisotropy = 4; made.needsUpdate = true;
  return made;
}
