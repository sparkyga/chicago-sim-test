import * as THREE from 'three';

/** Names over the shops, all made up: two for every trade, in the order of TRADES in world/build/look.ts. After them, on the last two rows,
 *  the small and the large lines of advertisements painted on brick. */
const NAMES = [
  'THE SLOW ELEVATOR', "MURDOCK'S TAP", 'NORTH BRANCH GRILL', 'TWO FORKS', 'TAQUERIA LA ESQUINA AZUL', 'TACOS EL TRANVIA', 'DEEP END PIZZA', 'SQUARE CUT PIZZA', 'SECOND CUP COFFEE', 'THE WARM MUG',
  'PRESSED CLEANERS', 'SPOTLESS DRY CLEANING', 'SPLIT ENDS HAIR', 'CORNER BARBER SHOP', 'WINTER COATS', 'LAYERS CLOTHING', 'CORNER FOOD & DELI', 'TEN ITEMS GROCERY', 'EARLY OVEN BAKERY', 'DAY OLD BREAD',
  'PRAIRIE SAVINGS BANK', 'FIRST ALLEY BANK', 'FAMILY DENTIST', 'OPEN WIDE DENTAL', 'DOG EAR BOOKS', 'USED BOOKS BOUGHT', 'NUTS & BOLTS HARDWARE', 'KEYS CUT HARDWARE', 'LATE BLOOM FLOWERS', 'STEMS FLORIST',
  'CORNER LIQUORS', 'WINE & SPIRITS', 'TEN FINGERS NAILS', 'POLISH NAIL SALON', 'CLEARLY OPTICAL', 'SPECS EYEWEAR', 'CRACKED SCREENS FIXED', 'PHONE REPAIR', 'CHAIRS & SONS', 'THE GOOD SOFA',
  'CORNER LOT REALTY', 'FLATS FOR RENT', 'STITCH TAILOR', 'ALTERATIONS', 'WET NOSE PET SUPPLY', 'THE GOOD DOG', 'SPOKES BICYCLES', 'FLAT TIRE CYCLES', 'COIN LAUNDRY', 'SUDS LAUNDROMAT',
  'LIFT GYM', 'STAIRS & WEIGHTS', 'NOODLE COUNTER', 'LUCKY BOWL NOODLES', 'SMALL STONES JEWELER', 'FRAMES & PRINTS',
  'SINCE 1904', 'ASK YOUR GROCER', 'DELIVERED DAILY', 'NONE BETTER', 'LAKE ICE & COAL', 'PRAIRIE FLOUR', 'DRY GOODS', 'STORAGE & VANS',
];
/** One word for every trade, for the signs that hang out over the sidewalk. */
const WORDS = 'BAR,GRILL,TACOS,PIZZA,COFFEE,CLEANERS,HAIR,CLOTHES,FOOD,BAKERY,BANK,DENTIST,BOOKS,KEYS,FLOWERS,LIQUOR,NAILS,OPTICAL,PHONES,SOFAS,REALTY,TAILOR,PETS,BIKES,LAUNDRY,GYM,NOODLES,WATCHES,FRAMES'.split(',');
const FONTS = ["800 S 'Arial Narrow', Arial, sans-serif", '700 S Georgia, serif', '900 S Arial, sans-serif', 'italic 700 S Georgia, serif', "700 S 'Trebuchet MS', Verdana, sans-serif"];

let made: THREE.Texture | null = null;
/** All signs of the city in one picture of letters only: four across, sixteen down, each 512 by 64, and under them the short words, 256 by 64. The walls colour them. */
export function signs() {
  if (made) return made;
  const w = 2048, h = 1280, cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  NAMES.forEach((t, i) => {
    let s = 50;
    const f = i >= 56 ? FONTS[2] : FONTS[(i * 7) % FONTS.length], set = () => { c.font = f.replace('S', `${s}px`); return c.measureText(t).width; };
    while (set() > 490 && s > 12) s -= 1;
    c.fillText(t, (i % 4) * 512 + 256, Math.floor(i / 4) * 64 + 34);
  });
  WORDS.forEach((t, i) => {
    let s = 52;
    const f = FONTS[(i * 3) % FONTS.length], set = () => { c.font = f.replace('S', `${s}px`); return c.measureText(t).width; };
    while (set() > 236 && s > 12) s -= 1;
    c.fillText(t, (i % 8) * 256 + 128, (16 + Math.floor(i / 8)) * 64 + 34);
  });
  const d = c.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4];
  made = new THREE.DataTexture(a, w, h, THREE.RedFormat);
  made.minFilter = THREE.LinearMipmapLinearFilter; made.magFilter = THREE.LinearFilter; made.generateMipmaps = true; made.anisotropy = 4; made.needsUpdate = true;
  return made;
}
