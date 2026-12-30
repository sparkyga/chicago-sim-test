import { BAY, CREST, EDGE, ENTRY, FRAME, KIND, METAL, OVER, TRADES, TRIM, WINDOW, type Page } from './index';

/** Fronts read off street photos by the thousand, in files `…-photos.ts` that .v2/photos/book.py writes. A house is `[x, z, 'letters', what else a page can say]`. Every letter stands in its place for one word, 0 to 9 and a to z for the
 *  first and the later ones of a list in index.ts, `-` for what the photo does not show: kind, wall (two letters, WALL below), floors, base in steps of 15 cm, trim, frame, win, head, top, edge, metal, bay, door in tenths, porch,
 *  marks (1 belt, 2 quoins, 4 garden, 8 rough), set, more (1 flat, 2 a shop, 4 no shop, 8 two doors), what it sells, the month of the photo (from January 2014, two letters), then, where somebody has looked for it,
 *  more again (1 over: one, 2 over: even, 4 oriel, 8 foot of stone, 16 wing) and attic, the colour of the front door (LEAF below), more once again (1 deep, 2 peak, 4 terrace, 8 block, 16 blank), dormer (1 with a gable, 2 hipped), then the paint of a shop front and its awnings (LEAF), and how many openings the second floor has side by side. New letters go to the end. */
export type Seen = [x: number, z: number, is: string, more?: Partial<Page>];

/** What people call the colours of a front: brick, stone, then paint and boards. The words are in .v2/photos/book.py in the same order. New ones go to the end. */
export const WALL = [
  0x825f52, 0x624942, 0x9f705a, 0x947368, 0x6a5346, 0x5c4a41, 0xa38c74, 0xb8a47e, 0xc2ac86, 0x8a8279, 0x413c3a, 0xd9d4c8,
  0xcfc6b4, 0xb3aa98, 0xb9ad93, 0x7d5a4c, 0x9c968c, 0xddd8cc, 0xd3c9b0,
  0xe0dfd9, 0xdfd8c2, 0xd8cb98, 0xab9b82, 0xc8bfaa, 0xb9bbb8, 0x8f9190, 0x5b5f60, 0x3b3b3c, 0xa8b5bd, 0x6b7f8f, 0x424b54, 0xa4a893, 0x718a70, 0x44584a, 0x6e5645, 0x8c4a40, 0xc7a598, 0x7e7088, 0xb57a50,
];
/** Colours of front doors, the words in the order of LEAF in .v2/photos/lines.py. New ones go to the end. */
export const LEAF = [0x94322c, 0x642725, 0xb0622f, 0xc4a344, 0x44704f, 0x26402f, 0x418a87, 0x3f618a, 0x263850, 0x5c4668, 0xdfddd5, 0xd4c9ad, 0x7f8589, 0x242526, 0x583c2b, 0x87583a, 0x2b2f31];
const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[], LIST = { kind: keys(KIND), trim: keys(TRIM), frame: keys(FRAME), win: keys(WINDOW), head: keys(OVER), top: keys(CREST), edge: keys(EDGE), metal: keys(METAL), bay: keys(BAY), porch: keys(ENTRY) };
const ORDER = 'kind wall wall2 floors base trim frame win head top edge metal bay door porch marks set more sells month month2 more2 attic leaf more3 dormer paint cloth row'.split(' '), MONTHS = 'January February March April May June July August September October November December'.split(' ');

/** Two houses of one word are never quite of one colour: a little lighter or darker, warmer or colder, by where they stand. */
const shade = (c: number, x: number, z: number) => { const r = (k: number) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.7) * 43758.5453; return s - Math.floor(s) - 0.5; }, l = 1 + 0.13 * r(1), h = 0.05 * r(2); return [16, 8, 0].reduce((o, s, i) => o | Math.max(0, Math.min(250, Math.round(((c >> s) & 255) * l * (1 + h * (1 - i))))) << s, 0); };

export const photos = (list: Seen[]): Page[] => list.map(([x, z, is, more]) => {
  const v = Object.fromEntries(ORDER.map((k, i) => [k, is[i] === '-' || is[i] === undefined ? -1 : parseInt(is[i], 36)])), m = v.month * 36 + v.month2, p: Record<string, unknown> = { at: [x, z], what: `street photo of ${MONTHS[m % 12]} ${2014 + Math.floor(m / 12)}` };
  for (const [k, l] of Object.entries(LIST)) if (v[k] >= 0) p[k] = l[v[k]];
  if (v.wall >= 0) p.wall = shade(WALL[v.wall * 36 + v.wall2], x, z);
  if (v.floors > 0) p.floors = v.floors; if (v.base >= 0) p.base = v.base * 0.15; if (v.door >= 0) p.door = v.door / 10; if (v.set >= 0) p.set = v.set; if (v.sells > 0) p.sells = TRADES[v.sells];
  if (v.marks >= 0) p.marks = ['belt', 'quoins', 'garden', 'rough'].filter((_, i) => v.marks & (1 << i));
  if (v.more > 0) { if (v.more & 1) p.flat = true; if (v.more & 6) p.shop = !!(v.more & 2); if (v.more & 8) p.doors = 2; }
  if (v.more2 > 0) { if (v.more2 & 3) p.over = v.more2 & 1 ? 'one' : 'even'; if (v.more2 & 4) p.oriel = true; if (v.more2 & 8) p.foot = 'stone'; if (v.more2 & 16) p.wing = true; } if (v.attic >= 0) p.attic = v.attic; if (v.leaf >= 0) p.leaf = LEAF[v.leaf];
  if (v.more3 > 0) for (const [i, k] of ['deep', 'peak', 'terrace', 'block', 'blank'].entries()) if (v.more3 & (1 << i)) p[k] = true; if (p.blank && p.side === undefined) p.side = p.wall; if (v.paint >= 0) p.paint = LEAF[v.paint]; if (v.cloth >= 0) p.cloth = LEAF[v.cloth]; if (v.row > 0) p.row = v.row; if (v.dormer > 0) p.dormer = v.dormer === 2 ? 'hip' : 'gable';
  p.behind = p.porch === 'wide' || p.porch === 'posts' || p.porch === 'piers';
  return { ...p, ...more } as unknown as Page;
});
