import type { Pack } from '../format';
import { C } from '../classes';
import { STOOP, inRing, roofY } from '../collision';
import { PARAPET, PLAIN, frontLook, goesOn } from './facades'; // only used inside of functions: that file needs this one first
import { BAY, CREST, EDGE, ENTRY, FRAME, IS, KIND, MARKS, METAL, OVER, NO_CROSS, TRIM, WINDOW, type Page, TRADES } from '../book';
import { LEAF } from '../book/leaf';
import { STYLE, buildingColor, roofColor, sideColor } from '../palette';
import { courtOf, openCourts, stands } from './court';
import { LIES, borderOf } from './border';
import { COUNTS } from './spread';
import { LOBBY_FROM, TYPE, based, lateFront, paired, typeOf } from './late';

/** How a building is dressed. Decided here once, from its style, year, storeys and row; walls, steps, roof and shader all follow it. */
export interface Look {
  style: number; seed: number; row: number; year: number;
  /** Height of the ground floor over the ground, a multiple of 0.15 m. */
  b0: number;
  /** Kind of window: see WIN. Shape over it: see HEAD. */
  win: number; head: number;
  /** Colours: numbers in TRIMS, FRAMES and METALS. */
  trim: number; frame: number; metal: number;
  /** Edge of the roof on the street side: see TOP. */
  top: number;
  /** Bits for the shader: see MARK. */
  mark: number;
  /** Set in the brick: 0 nothing, 1 stone lozenges under the parapet, 2 sunk panels under the windows, 3 both. */
  orn: number;
  /** 0 none, 1 with slanted sides, 2 square, 3 slanted with a pointed roof. */
  bay: number;
  /** Where the front door stands along the front, 0 to 1. */
  door: number;
  /** What there is before the front door: see PORCH. */
  porch: number;
  /** What the shop sells, a number in TRADES, 0 if unknown. For public buildings a number in PUBLIC, for a canopy 1 over the pumps of a gas station. */
  trade: number;
  /** Shops along the sidewalk? A store that fills a big box alone has one entrance instead, and so has a factory. */
  open: boolean;
  /** Year built, or a likely one: that of the houses beside it, or by lot. */
  era: number;
  /** Metres of free ground between the front door and the sidewalk or the roadway. */
  yard: number;
  /** No room for steps before the house: they lie inside, behind an opening that goes down to the ground. */
  inside: boolean;
  /** A little room: the flight runs along the wall from a landing before the door, toward the end of the front (1) or its beginning (-1). */
  beside: number;
  /** What a page has seen: a bay, which is built under a pitched roof as well (see frontLook), or that there is none and no turret at the corner. */
  seen?: boolean;
  /** A page says what the wall is like. */
  told?: boolean;
  /** From the records of the county (pipeline/homes.py): how many flats it has, 15 for 15 and more, 0 if nobody knows. */
  flats: number;
  /** Two front doors side by side, one for each flat. */
  twin?: boolean;
  /** A court opens to the street, see court.ts: the entrances lie in it, and the ends of the wings have their sun rooms in the middle. */
  court?: boolean;
  /** What is under it, see CELLAR. */
  cellar: number;
  /** Is the wooden porch at its back closed in with boards and windows? Undefined if nobody knows. */
  closed?: boolean;
  /** From the book (world/book): how high one storey is, 0 if the rules settle it, and whether every wall is a front. */
  unit: number; round: boolean;
  /** Homes by rule, see PLAN: how the windows go with the door, and what the house stands on. A page has one only if it says something about that. */
  plan?: number;
  /** A new house without an alley: its garage door is in the front, beside the entrance (driveOf). Never on a page. */
  drive?: boolean;
  /** Windows in the gable, if a page has counted them. */
  attic?: number;
  /** Openings side by side on the second floor, the sides of a bay among them, if a photo shows how many, 0 for a home by rule, where the lot decides: see `rowOf`. */
  count?: number;
  /** Somebody has looked at each of them: are all of one kind? */
  alike?: boolean;
  /** What a page says of the door: its colour, and that it stands back in the wall. One number for the shader, see `doorCode`. */
  entry?: number;
  /** Boards over a ground floor of brick, and glass block in the basement. */
  upper?: number; block?: boolean;
  /** The same for the frames of its shops, and the colour of their awnings. */
  paint?: number; cloth?: number;
  /** A page has seen a small gable over the door, and a dormer on the roof: 1 with a gable, 2 with a hipped roof. */
  peak?: boolean; dormer?: number; terrace?: boolean;
  /** The survey has seen the bay, see `unbay`. */
  nook?: boolean;
  /** The bay begins on the second floor. */
  oriel?: boolean;
  /** Over the middle of a metal cornice: 1 a gable, 2 a low arch. */
  crest?: number;
  /** A round tower with a pointed roof in place of the bay, as houses of the nineties with a gable have it. */
  tower?: boolean; /** Another wall of the front that has it, when the door is in the shorter one: its corner in the record. */ towerOn?: number;
  /** The gable goes round the corner a little at its feet. */
  back?: boolean;
  /** An old factory by rule: few doors, and piers over the edge of the roof. */
  mill?: boolean;
  /** How a building since 1945 is put together, see late.ts. 0 for all others. */
  type: number;
  /** The colour of its boxes, from a page. */
  box?: number;
}
/** Bits for the shader. An old front has a window over its door, and the others share what is left beside it: ONE is narrower than those beside it, EVEN is like them. Two and more flats over each other have
 *  their stair behind the door, and its windows lie LOWer than the floors. PANE: a wide window is a big pane under a low one, as in a parlor of 1900. FOOT: wooden houses stand on common brick, rough stone or
 *  red brick (16, 32, 48). TOLD: the row is as a photo shows it, and says something else with the bits 4, 8 and 64, see `rowOf`. On houses since 1980 CAPS is a garage door instead. Of brick houses 16 have a ground floor of stone, 32 one with every sixth row of bricks set back. CAPS: boards that stand out over the windows, with a point in the middle. */
export const PLAN = { ONE: 1, EVEN: 2, LOW: 4, PANE: 8, FOOT: 16, CAPS: 64, TOLD: 128 } as const;
export const WIN = { TALL: 0, PAIR: 1, TRIPLE: 2, SMALL: 3, STEEL: 4, WIDE: 5, SLIDER: 6, FRENCH: 7 } as const;
export const HEAD = { STONE: 0, ARCH: 1, ROUND: 2, BRICK: 3, HOOD: 4, NONE: 5, WOOD: 6, FULL: 7 } as const;
export const TOP = { COPING: 0, METAL: 1, STONE: 2, STEP: 3, CURVE: 4, GABLE: 5, MANSARD: 6, PIERS: 7 } as const;
/** Before the door: nothing but steps, a small roof on brackets, one on two posts, a porch on brick piers, a wooden one along the whole front, one
 *  over the other in front of every flat, a cloth awning, a long canopy to the curb, a thin slab. */
export const PORCH = { NONE: 0, HOOD: 1, POSTS: 2, PIERS: 3, WIDE: 4, STACK: 5, AWNING: 6, CANOPY: 7, SLAB: 8, /** closed in with windows, only on pages */ CLOSED: 9 } as const;
/** Bits 0 and 1: 0 nothing, 1 stone band, 2 painted frieze with brackets, 3 corbelled brick under the edge of the roof. Then: bands between the floors,
 *  corners of cut stone, windows of a basement flat, a base of rough stone, a painted advertisement on the side, small air conditioners. */
/** OPEN is for high-rises, which have no garden floor: open balconies, one over the other. */
export const MARK = { BAND: 1, FRIEZE: 2, CORBEL: 3, BELT: 4, QUOINS: 8, GARDEN: 16, OPEN: 16, ROUGH: 32, AD: 64, OLD: 128 } as const;

/** Limestone, grey stone, cream terra cotta, brownstone, white paint, dark paint, green paint, red sandstone. */
export const TRIMS = [0xbdb29b, 0xa39f94, 0xcdc2a3, 0x74503f, 0xd9d5ca, 0x35373a, 0x3c5247, 0x8a5242];
/** Window frames: black, white, green, brown, cream, grey, oxblood, bronze. */
export const FRAMES = [0x1b1c1e, 0xd2cfc6, 0x24372e, 0x43302a, 0xb5a98d, 0x6b6f70, 0x552823, 0x37312b];
/** Pressed metal cornices: black, green, brown, cream. */
export const METALS = [0x26292b, 0x2f4a3f, 0x4d3428, 0xb3a78c];

export { TRADES };

/** Not known, nothing or a crawl space, a cellar, one with a flat of its own in it, one with rooms of the flat above. */
export const CELLAR = { UNKNOWN: 0, NONE: 1, PLAIN: 2, FLAT: 3, ROOMS: 4 } as const;

/** What a public building is. */
export const PUBLIC = { SCHOOL: 1, CLINIC: 2, COLLEGE: 3, LIBRARY: 4, FIRE: 5, OTHER: 6 } as const;

/** Raised ground floor by style where the look does not say otherwise. */
const BASE: Record<number, number> = { [STYLE.FRAME]: 0.75, [STYLE.BRICK]: 1.05, [STYLE.GREYSTONE]: 1.35, [STYLE.COURTYARD]: 1.05, [STYLE.MODERN]: 0.15, [STYLE.CIVIC]: 1.05, [STYLE.CHURCH]: 1.65 };
/** A shop takes this much of the front. The floors above it share the rest. */
export const SHOP_H = 4.2;

const mix = (n: number) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return (n ^ (n >>> 15)) >>> 0; };
/** A number from 0 to 1 that is always the same for the same two. */
export const dice = (seed: number, k: number) => mix(seed * 977 + k * 131 + 7) / 4294967296;

interface Share { /** Weights in the order of WIN, HEAD, BAY of the book, PORCH, TRIMS and FRAMES. */ win: number[]; head: number[]; bay: number[]; porch: number[]; trim: number[]; frame: number[];
  /** Edge of a flat roof and what is under it, four times TOP and the lower bits of MARK, each with its weight behind it. */ crown: number[];
  /** Of a hundred houses so many have bands between the floors, corners of cut stone, windows of a garden floor, a rough base. */ marks: number[] }
/** What homes look like that were built before a year: counted on the 7,894 pages of the book that give a year and a kind of wall, most of them written after a photograph.
 *  Behind each line stands how many. */
const SHARES: Record<number, [number, Share][]> = {
  [STYLE.FRAME]: [
    [1886, { win: [54,32,3,0,0,11], head: [0,4,4,0,0,56,35], crown: [0,91,6,5,7,5], bay: [73,16,11], porch: [22,29,33,0,9,4], trim: [0,0,6,2,82,5,5], frame: [8,84,3,2,2], marks: [2,0,35,0] }],// 144
    [1895, { win: [38,41,9,2,0,10], head: [0,0,0,0,0,87,10], crown: [0,86,1,3,4,9,6,3], bay: [67,22,10], porch: [23,21,34,0,10,7,3], trim: [0,0,6,3,85,2,3], frame: [6,87,0,3,2], marks: [0,0,27,0] }],// 491
    [1903, { win: [46,32,9,0,0,12], head: [0,0,0,0,0,95,5], crown: [0,54,1,8,4,31,7,8], bay: [56,32,12], porch: [13,15,46,0,13,12], trim: [0,0,7,5,83,2,2], frame: [5,87,0,5,2], marks: [0,0,36,0] }],// 424
    [1945, { win: [37,39,13,0,0,10], head: [0,0,0,0,0,95,3], crown: [0,38,4,62], bay: [58,32,9], porch: [10,11,45,2,18,13], trim: [0,0,4,7,81,2,5], frame: [7,81,2,8], marks: [0,0,40,0] }],// 119
    [2009, { win: [27,41,21,2,0,8], head: [0,0,2,0,0,94,5], crown: [0,77,4,15,24,8], bay: [81,9,10], porch: [15,14,39,0,27,5], trim: [0,0,5,0,86,5], frame: [7,90], marks: [0,0,38,0] }],// 160
    [9999, { win: [16,68,0,0,0,15], head: [0,0,0,0,0,88,12], crown: [7,100], bay: [88,2,10], porch: [22,26,28,2,21], trim: [0,5,3,3,82,6], frame: [28,67,0,5], marks: [0,0,11,0] }],// 122
  ],
  [STYLE.BRICK]: [
    [1886, { win: [75,17,3,0,0,5], head: [32,19,6,7,31,2,0,4], crown: [0,21,3,4,5,2,6,38,7,21,20,3], bay: [85,9,5], porch: [68,13,11,2,2,0,4], trim: [39,0,35,9,8,2,2,4], frame: [59,30,4,3,3], marks: [59,1,61,2] }],// 404
    [1895, { win: [63,25,2,0,0,9], head: [43,17,10,8,16,3,0,2], crown: [0,25,1,2,3,6,6,28,7,22,9,2,15,2,23,3,26,2], bay: [80,13,5], porch: [62,19,11,2,0,0,5], trim: [43,2,26,6,16,0,0,4], frame: [44,45,5,2,3], marks: [53,0,57,3] }],// 1204
    [1903, { win: [61,26,4,0,0,9], head: [63,12,7,7,7,3], crown: [0,14,1,13,3,8,6,19,7,24,9,2,10,2,11,2,13,2,15,5,21,2,25,2], bay: [66,30,3], porch: [45,18,23,5,3,0,5], trim: [48,0,29,8,9,2,0,3], frame: [37,56,2,2,2], marks: [64,1,71,7] }],// 579
    [1912, { win: [39,35,7,0,0,18], head: [81,5,2,4,0,6], crown: [0,13,1,20,3,12,5,2,6,5,7,9,9,6,11,6,13,5,15,16,17,2], bay: [44,50,3,2], porch: [22,23,28,20,3,2,2], trim: [66,0,23,3,4], frame: [31,57,3,4,2], marks: [73,1,82,3] }],// 430
    [1920, { win: [25,29,23,0,0,21], head: [74,0,2,10,0,13], crown: [0,17,1,22,3,7,5,4,7,3,9,7,10,2,12,2,13,24,15,5], bay: [56,36,8], porch: [24,16,13,39,3,3], trim: [67,2,25,2,3], frame: [26,58,3,8,2,3], marks: [70,4,68,2] }],// 305
    [1945, { win: [24,35,26,0,2,12], head: [60,4,2,14,0,15,0,3], crown: [0,14,1,25,3,7,6,2,7,6,9,6,12,4,13,21,15,5], bay: [71,23,6], porch: [60,13,7,12,0,2,2,2], trim: [52,2,39,0,3,2], frame: [35,53,3,3,4,2], marks: [62,7,58,3] }],// 301
    [1985, { win: [44,20,2,4,0,17,7,7], head: [14,2,2,27,0,55], crown: [0,76,1,2,3,2,6,3,24,5], bay: [95,2,2], porch: [83,9,4,2,0,0,0,0,2], trim: [18,2,5,3,5,64,0,2], frame: [32,14,4,4,0,31,0,14], marks: [11,2,14,0] }],// 180
    [1998, { win: [14,40,22,7,0,10,0,7], head: [60,2,10,16,0,9,0,2], crown: [0,22,1,23,3,4,5,2,6,5,7,2,9,10,10,2,12,3,13,2,20,7,21,8,25,6], bay: [87,11,2], porch: [67,25,3,0,0,2], trim: [49,0,31,2,12,2,0,2], frame: [21,73,5], marks: [53,18,57,1] }],// 297
    [2009, { win: [18,24,21,0,0,22,0,14], head: [65,8,11,4,0,6,0,5], crown: [0,23,1,23,3,5,6,3,9,16,10,4,13,5,17,3,21,7,26,2], bay: [88,7,4], porch: [83,7,4,2,0,0,0,0,2], trim: [49,3,42,0,4], frame: [65,28,3], marks: [78,8,65,5] }],// 716
    [9999, { win: [28,26,11,2,0,28,0,4], head: [43,5,4,7,3,25,0,13], crown: [0,23,1,16,6,9,7,2,9,28,10,3,13,2,21,5,25,5,26,3,27,2], bay: [94,3,3], porch: [85,7,2,2,0,0,2], trim: [62,5,18,4,8,4], frame: [80,13,0,4], marks: [67,2,64,1] }],// 282
  ],
  [STYLE.GREYSTONE]: [
    [1895, { win: [51,19,0,2,0,26], head: [70,3,13,2,0,9], crown: [0,45,5,6,6,8,7,10,8,2,9,12,10,2,11,4,25,2], bay: [55,34,6,6], porch: [47,7,18,15,5,4,5], trim: [51,19,18,8,2], frame: [71,21,3,4], marks: [33,1,51,31] }],// 349
    [1903, { win: [53,11,4,0,0,31], head: [84,3,6,0,0,6], crown: [0,28,5,2,6,7,7,13,8,2,9,28,10,9,11,5], bay: [37,59,2,2], porch: [32,11,33,18,0,0,3,0,2], trim: [74,7,9,6,2], frame: [59,31,3,6], marks: [48,1,68,32] }],// 206
    [1945, { win: [48,15,11,0,0,26], head: [77,3,3,2,0,14], crown: [0,32,1,3,3,2,6,8,7,8,8,2,9,27,10,5,11,3,13,2,17,2,21,4], bay: [31,64,2,3], porch: [22,9,38,21,2,0,4,0,4], trim: [69,3,19,5,4], frame: [56,34,2,5,2,0,2], marks: [49,1,57,24] }],// 166
    [9999, { win: [57,14,7,0,0,10,0,12], head: [31,2,19,3,0,3,0,41], crown: [0,16,6,12,8,2,9,50,10,7,13,2,25,9], bay: [77,22], porch: [76,0,14,8], trim: [79,3,15,2,2], frame: [92,5,2,2], marks: [72,4,74,12] }],// 141
  ],
  [STYLE.MODERN]: [
    [1985, { win: [4,5,0,15,0,51,25], head: [2,0,0,13,0,85], crown: [0,86,4,12], bay: [99], porch: [93,0,0,0,0,0,0,0,7], trim: [6,6,13,16,28,29,0,2], frame: [56,31,0,0,0,5,0,5], marks: [2,0,0,5] }],// 214
    [1998, { win: [21,7,2,9,0,59,2,2], head: [14,0,2,0,0,84], crown: [0,74,1,9,3,3,9,3,12,6,16,3,20,3], bay: [91,0,9], porch: [100], trim: [24,18,31,7,20], frame: [44,33,11,0,0,9,2,2], marks: [43,2,2,0] }],// 79
    [2009, { win: [11,15,2,0,0,60,2,10], head: [8,0,0,0,0,89], crown: [0,78,1,10,8,6,12,3], bay: [88,0,11], porch: [92,0,5,0,0,2], trim: [19,22,25,2,12,20], frame: [64,19,2,2,2,7,0,4], marks: [30,0,3,0] }],// 313
    [9999, { win: [13,19,2,2,0,62,0,2], head: [11,0,0,0,0,87], crown: [0,79,1,11,8,4,9,5], bay: [100], porch: [85,0,0,0,0,3,0,0,11], trim: [34,26,17,3,4,15], frame: [90,0,0,0,0,8], marks: [38,0,23,1] }],// 268
  ],
};
/** Large blocks of flats, with a court or without, counted on 69 pages of 1903 to 1935. Older ones and those after 1980 look like other houses of brick. */
SHARES[STYLE.COURTYARD] = [
  ...SHARES[STYLE.BRICK].filter(([y]) => y <= 1903),
  [1912, { win: [25,50,15,0,0,10], head: [72,10,4,6,0,8], crown: [1,22,3,8,5,16,6,20,7,9,9,7,13,10,21,8], bay: [50,38,12], porch: [78,6,2,2,0,0,10,0,2], trim: [70,0,25,3,2], frame: [36,56,2,4,2], marks: [67,12,67,10] }],// 8
  [1920, { win: [8,52,40], head: [50,0,0,32,0,15,0,3], crown: [1,48,3,6,5,18,6,6,9,8,13,9,21,5], bay: [60,18,22], porch: [80,4,0,0,0,0,12,0,4], trim: [85,0,15], frame: [48,42,0,3,7], marks: [90,12,84,8] }],// 14
  [1946, { win: [2,78,18,0,0,2], head: [43,3,2,32,0,18,0,2], crown: [1,40,3,7,0,3,13,26,15,8,17,7,9,5,29,4], bay: [62,16,22], porch: [79,3,0,0,0,0,15,0,3], trim: [45,16,28,7,2,0,0,2], frame: [51,40,2,3,2,0,2], marks: [57,23,60,8] }],// 47
  [1980, { win: [0,3,0,8,0,50,39], head: [0,0,0,0,0,100], crown: [0,86,4,14], bay: [100], porch: [20,0,0,0,0,0,25,0,55], trim: [10,50,10,0,20,10], frame: [20,30,0,0,0,30,0,20], marks: [2,0,0,6] }],// guessed
  ...SHARES[STYLE.BRICK].filter(([y]) => y > 1985),
];
/** The pages often leave out what their writers did not see, and got what the rules gave them, so their shares repeat the rules. 495 fronts by lot on street photos of 2022 to 2024, noted without knowing what stands here, say how much
 *  more or less often each thing is: factors for the weights above, in the same order (`edge`: plain, metal, stone, stepped or curved, mansard; `marks`: bands, windows of a garden floor). The photos count as many as they are,
 *  the pages as 20 houses. Houses of brick and of stone until 1945, of boards, and of brick and stone since 1980. */
interface Seen { win: number[]; head: number[]; bay: number[]; porch: number[]; frame: number[]; edge: number[]; marks: number[] }
const STREET: Record<'brick' | 'stone' | 'boards' | 'late', Seen> = {
  brick: { win: [1.22, 0.88, 1.13, 1.22, 1.22, 0.21, 0.21, 1], head: [0.74, 0.56, 0.44, 2.06, 0.41, 2.06, 1, 0.72], bay: [0.52, 0.43, 0.05, 0.84], porch: [1.57, 0.49, 1.35, 1.51, 9, 1, 1.71, 1.71, 0.49], frame: [1.12, 0.87, 1.45, 1.45, 0.87, 1.45, 1.45, 1.12], edge: [1.53, 1.26, 0.58, 0.53, 0.49], marks: [0.84, 3] },
  stone: { win: [1.33, 0.63, 0.88, 1.33, 1.33, 0.65, 0.65, 1], head: [0.87, 0.43, 0.91, 2.12, 1, 2.12, 1, 1], bay: [0.51, 0.76, 0.53, 1.13], porch: [1.14, 0.86, 1.04, 0.69, 0.68, 0.19, 0.64, 0.64, 0.86], frame: [0.91, 1.21, 0.88, 0.88, 1.21, 0.88, 0.88, 0.91], edge: [0.75, 1.05, 0.89, 2.4, 0.56], marks: [1.45, 1.42] },
  boards: { win: [1.52, 0.67, 1.07, 1.52, 1.52, 0.31, 0.31, 1], head: [1, 1, 1, 1, 1, 1, 1, 1], bay: [0.63, 1.97, 0.35, 1], porch: [0.05, 1.25, 0.25, 1, 9, 9, 0.08, 0.08, 1.25], frame: [0.93, 1.01, 0.72, 0.72, 1.01, 0.72, 0.72, 0.93], edge: [0.75, 0.23, 1, 1, 0.46], marks: [0.24, 2.45] },
  late: { win: [1.17, 0.57, 0.88, 1.17, 1.17, 0.85, 0.85, 1.84], head: [0.67, 1.51, 0.42, 1.41, 0.19, 1.41, 1, 0.98], bay: [0.53, 0.41, 1.52, 1], porch: [0.17, 0.15, 1.05, 0.76, 1, 9, 0.11, 0.11, 0.15], frame: [0.82, 1.17, 1.78, 1.78, 1.17, 1.78, 1.78, 0.82], edge: [1.39, 0.67, 0.9, 0.93, 0.24], marks: [0.83, 1.15] },
};
/** What the edge of a roof looks like from the street: four times TOP and the lower bits of MARK make one of the five of `edge`. */
const edgeOf = (c: number) => (c >> 2 === TOP.METAL || (c & 3) === 2 ? 1 : c >> 2 === TOP.MANSARD ? 4 : c >> 2 === TOP.STONE || c >> 2 === TOP.COPING && (c & 3) === 1 ? 2 : c >> 2 === TOP.COPING ? 0 : 3);
const draw = (w: number[], v: number) => { let t = v * w.reduce((m, n) => m + n, 0); for (let i = 0; i < w.length; i++) { t -= w[i]; if (t < 0) return i; } return 0; };

/** Dress a home without a page like those of its decade. The lots 4, 5, 7, 9 and 40 are the ones that build_houses.py keeps apart from house to house. */
function decade(L: Look, r: (k: number) => number, pitched: boolean, shop: boolean, /** Is its colour one of face brick? */ faced: boolean) {
  const { style: st, era, year, cellar, flats, seed, row } = L, S = SHARES[st === STYLE.STORE ? STYLE.BRICK : st].find(([y]) => era < y)![1], W = PORCH, brick = st >= STYLE.BRICK && st <= STYLE.STORE;
  const seen = st === STYLE.COURTYARD || st === STYLE.MODERN ? null : era < 1946 ? (st === STYLE.FRAME ? STREET.boards : st === STYLE.GREYSTONE ? STREET.stone : STREET.brick) : era >= 1980 ? (st === STYLE.FRAME ? STREET.boards : STREET.late) : null, by = (w: number[], k: 'win' | 'head' | 'bay' | 'porch' | 'frame') => (seen ? w.map((v, i) => v * (seen[k][i] ?? 1)) : w);
  L.win = draw(by(S.win, 'win'), r(4)); L.head = draw(by(S.head, 'head'), r(5)); L.trim = draw(S.trim, r(16)); L.frame = draw(by(S.frame, 'frame'), r(17));
  if (brick && L.head === HEAD.NONE && !(year >= 1946 && year < 1980)) L.head = HEAD.BRICK;
  if (st === STYLE.MODERN) L.head = !faced ? HEAD.NONE : L.head === HEAD.NONE ? (r(5) < 0.55 ? HEAD.STONE : HEAD.BRICK) : L.head; // NONE makes panels of the wall, so only those of a colour that is none of face brick have it
  if (era < 1946 && L.win === WIN.WIDE && (L.head === HEAD.ROUND || L.head === HEAD.ARCH && r(52) < 0.5)) L.head = brick ? (r(53) < 0.5 ? HEAD.STONE : HEAD.BRICK) : HEAD.NONE; // under a half circle a wide pane looks like a gate
  // The pages of houses with a gable say nothing about the edge of the roof, and were counted as a plain one. Old wooden houses with a flat roof have a cornice of boards or metal.
  const crown = st === STYLE.FRAME && era < 1946 ? [6, 58, 4, 22, 0, 20] : S.crown, c = pitched ? 0 : crown[2 * draw(crown.filter((_, i) => i & 1).map((w, i) => (era < 1912 && brick && !crown[2 * i] ? w * 0.4 : w) * (seen?.edge[edgeOf(crown[2 * i])] ?? 1)), r(7))]; L.top = c >> 2;
  L.mark = (L.mark & (MARK.OLD | MARK.AD)) | (c & 3) | (r(18) * 100 < S.marks[0] * (seen?.marks[0] ?? 1) ? MARK.BELT : 0) | (r(19) * 100 < S.marks[1] ? MARK.QUOINS : 0) | (r(12) * 100 < Math.max(S.marks[3], st === STYLE.FRAME || st === STYLE.MODERN ? 0 : 12) ? MARK.ROUGH : 0);
  L.orn = brick && era > 1911 && era < 1940 && r(14) < 0.45 ? 1 + Math.floor((r(14) / 0.45) * 3) : 0;
  L.bay = draw(by(S.bay, 'bay'), r(9)); L.seen = pitched && L.bay > 0 ? true : undefined;
  if (st === STYLE.BRICK && L.closed && era >= 1912 && era < 1935 && !pitched && r(9) < 0.5) { L.bay = 2; L.win = WIN.TRIPLE; } // the sun parlor of those years
  // How high the ground floor lies: as on the pages, more over a flat, less over a slab.
  const v = r(3), of = (...h: number[]) => h[Math.floor(v * h.length)], low = era >= 1945 && era < 1985, rises = risesOf(st, era), share = cellar === CELLAR.NONE ? v * 0.4 : cellar === CELLAR.FLAT ? 0.5 + v * 0.5 : cellar === CELLAR.ROOMS ? 0.25 + v * 0.75 : cellar === CELLAR.PLAIN ? v * 0.94 : v;
  L.b0 = shop ? 0 : rises ? parseInt(rises[L.yard < 1.4 ? 1 : 0][Math.floor(share * 16)], 16) * 0.15 : low ? of(0.3, 0.3, 0.6, 0.6) : st === STYLE.MODERN ? of(0.3, 0.6, 0.9, 1.05, 1.2) : of(0.75, 0.9, 1.05, 1.2);
  if (L.b0 >= 0.9 && cellar !== CELLAR.NONE && (cellar === CELLAR.FLAT || r(13) * 100 < S.marks[2] * (seen?.marks[1] ?? 1) * (cellar === CELLAR.ROOMS ? 1.3 : 1))) L.mark |= MARK.GARDEN;
  let p = shop ? W.NONE : draw(by(S.porch, 'porch'), r(40));
  if (!shop && (flats > 2 || !flats && brick) && era >= 1992 && era < 2016 && st !== STYLE.MODERN && L.yard > 3.4 && r(41) < (flats ? 0.45 : 0.25)) { p = W.STACK; L.bay = 0; L.seen = undefined; } // a balcony for every flat, one over the other, in front of three-flats of the nineties and later
  if (p === W.CANOPY && st !== STYLE.COURTYARD) p = W.AWNING; // a canopy as far as the curb is for large blocks
  if (p === W.WIDE && L.bay && st === STYLE.FRAME && L.yard > 4.6) { L.bay = 0; L.seen = undefined; } // a porch along the whole front leaves no room for a bay
  if ((p === W.WIDE || p === W.STACK) && L.bay || (p === W.WIDE || p === W.STACK && era < 1992 || p === W.PIERS) && L.yard <= 4.6) p = st === STYLE.FRAME ? (r(43) < 0.6 ? W.POSTS : W.NONE) : r(43) < 0.25 ? W.HOOD : W.NONE;
  L.porch = p;
  // New houses have a window over their door, too, and a wide one beside it. Before that a narrow front had a single hole on every floor. Some of brick stand on a ground floor of stone.
  if (era >= 1946 && !shop && st >= STYLE.FRAME && st <= STYLE.MODERN && st !== STYLE.COURTYARD && L.win !== WIN.SMALL) L.count = 0, L.plan = PLAN.PANE | (L.win === WIN.TALL ? PLAN.EVEN : PLAN.ONE) | (st === STYLE.FRAME ? PLAN.FOOT * (r(46) < 0.6 ? 1 : 2) : st === STYLE.BRICK && era >= 1980 && r(46) < 0.16 ? PLAN.FOOT : 0);
  if (era < 1946 && !shop && st >= STYLE.FRAME && st <= STYLE.COURTYARD) {
    const q = r(44), tall = L.win === WIN.TALL || L.win === WIN.SMALL, block = st === STYLE.COURTYARD;
    if (!block) L.count = 0;
    L.plan = (tall ? (q < 0.8 ? PLAN.EVEN : PLAN.ONE) : PLAN.ONE) | (block || flats > 2 && r(45) < 0.5 ? PLAN.LOW : 0) | PLAN.PANE;
    if (st === STYLE.FRAME) L.plan |= PLAN.FOOT * (r(46) < 0.42 ? 1 : r(46) < 0.72 ? 2 : 3) | (era < 1906 && r(47) < 0.45 ? PLAN.CAPS : 0);
    if (st === STYLE.BRICK && era > 1887 && era < 1922) L.plan |= era < 1911 && r(46) < 0.09 ? PLAN.FOOT : era > 1904 && r(46) > 0.86 ? PLAN.FOOT * 2 : 0;
    if (L.bay === 1 && era > 1882 && era < 1916 && r(48) < 0.16) L.oriel = true;
    if (pitched && st <= STYLE.BRICK && era > 1885 && era < 1908 && !L.oriel && r(50) < (L.bay === 1 ? 0.3 : 0.05) && L.porch !== W.WIDE && L.porch !== W.STACK) { L.tower = L.seen = true; L.bay = 1; }
    if (row !== seed && row !== (mix(seed) & 0xffff)) { // one of a row: its own window frames, and now and then another edge of the roof or porch
      const S = SHARES[st].find(([y]) => era < y)![1], u = (k: number) => dice(L.seed, k); if (u(112) < 0.6) L.frame = draw(by(S.frame, 'frame'), u(113)); if (u(114) < 0.35) L.orn = 0; if (u(115) < 0.4 && L.porch !== W.WIDE && L.porch !== W.STACK && L.porch !== W.PIERS) { const q = draw(by(S.porch, 'porch').map((v, i) => (i === W.WIDE || i === W.STACK || i === W.PIERS || i === W.CANOPY ? 0 : v)), u(116)); if (q !== W.POSTS || L.yard > 2.4) L.porch = q; } if (brick && u(117) < 0.3) L.mark ^= MARK.BELT;
      if (u(118) < 0.45 && !pitched && brick && L.top !== TOP.METAL && L.top !== TOP.MANSARD) L.top = [TOP.COPING, TOP.STONE, TOP.STEP, TOP.PIERS, TOP.GABLE][Math.floor(u(119) * 5)];
    }
    L.back = pitched && r(51) < (st === STYLE.FRAME ? 0.4 : 0.2);
    if (L.top === TOP.METAL && st !== STYLE.FRAME && era < 1910 && r(49) < 0.3) L.crest = r(49) < 0.2 ? 1 : 2;
  }
}

/** Lay the clothes of houses.bin over the buildings of a chunk. `far` tiles hold the same buildings without the garages, in the same order.
 *  `at`: where the middle of the chunk or tile is in the world, for the book of single buildings. */
export function dress(a: Pack['a'], h: Pack['a'] | null, chunk: number, at?: [number, number], pages: Page[] = []) {
  const n = a.bstyle?.length ?? 0, row = new Uint16Array(n), tone = new Uint16Array(n), trade = new Uint8Array(n), num = new Uint16Array(n), home = new Uint16Array(n), roof = new Uint8Array(n), next = new Map<number, number>();
  for (let b = 0; b < n; b++) {
    const c = chunk >= 0 ? chunk : a.bch[b], end = h?.at[c + 1] ?? 0;
    let k = next.get(c) ?? h?.at[c] ?? 0;
    const from = k;
    while (k < end && h!.seed[k] !== a.bseed[b]) k++;
    if (k < end) { next.set(c, k + 1); a.bstyle[b] = h!.style[k] & 15; a.bflag[b] |= (h!.style[k] & 48) * 2; row[b] = h!.row[k]; tone[b] = h!.tone[k]; trade[b] = h!.trade[k]; if (trade[b] & 128) a.bflag[b] |= 16; num[b] = h!.num?.[k] ?? 0; home[b] = h!.home?.[k] ?? 0; roof[b] = h!.roof?.[k] ?? 0; if (home[b] & 1024) tone[b] += 256; if (h!.year?.[k] && a.byear?.length) a.byear[b] = h!.year[k]; }
    else { next.set(c, from); row[b] = mix(a.bseed[b]) & 0xffff; tone[b] = a.bseed[b] % 251; }
  }
  a.brow = row; a.btone = tone; a.btrade = trade; a.bnum = num; a.bhome = home; a.broof = roof; if (h?.tint) a.tint = h.tint;
  if (at) { (a as Record<string, unknown>).mid = at; read(a, at[0], at[1], pages); bare(a, at[0], at[1]); }
  for (let b = 0; b < n; b++) if (a.bstyle[b] === STYLE.STORE && !(a.bflag[b] & 21) && !pageOf(a, b) && !(a.byear?.[b] > 145) && !(a.bfl?.[b] > 4)) a.bstyle[b] = STYLE.BRICK; // an old store that has no shop any more is a house: the map says what it was
  flatten(a);
}

/** Find the houses of worship of a chunk that carry no cross. */
function bare(a: Pack['a'], cx: number, cz: number) {
  const { bp0, pr0, rv0, vxy, bstyle } = a, k = a.bch ? 0.02 : 0.01, half = (a.bch ? 32767 * 0.02 : 128) + 60, near = NO_CROSS.filter(([x, z]) => Math.abs(x - cx) < half && Math.abs(z - cz) < half), out = new Set<number>();
  for (const [x, z] of near) for (let b = 0; b < bstyle.length; b++) { const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; if (inRing(Float32Array.from(vxy.subarray(s * 2, e * 2)), (x - cx) / k, (z - cz) / k)) out.add(b); }
  if (out.size) (a as Record<string, unknown>).nocross = out;
}
export const crossOn = (a: Pack['a'], b: number) => !((a as Record<string, unknown>).nocross as Set<number> | undefined)?.has(b);

/** Metres from the middle of a block or a far tile, to each side, within which a page may be about one of its buildings. */
export const reach = (a: Pack['a']) => (a.bch ? 32767 * 0.02 : 128) + 60;
/** No door to the street, and with `all` no windows either: every wall that looks the way the one with the door does. */
function shut(a: Pack['a'], b: number, all: boolean) {
  const { bp0, pr0, rv0, vxy, vf } = a, s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], way = (i: number) => { const j = i + 1 < e ? i + 1 : s, x = vxy[j * 2] - vxy[i * 2], z = vxy[j * 2 + 1] - vxy[i * 2 + 1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; }, doors: number[][] = [];
  for (let i = s; i < e; i++) if ((vf[i] & 7) === 6) { doors.push(way(i)); vf[i] &= ~4; }
  if (all) for (let i = s; i < e; i++) { const [x, z] = way(i); if ((vf[i] & 3) === 2 && doors.some(([u, v]) => x * u + z * v > 0.8)) vf[i] &= ~3; }
}
/** Find the buildings of the book in a chunk, and change what the walls are built from: style, height, roof, shops. The rest is done in lookOf. */
function read(a: Pack['a'], cx: number, cz: number, book: Page[]) {
  const { bp0, pr0, rv0, vxy, bstyle, bflag, bgmed, btrade, bseed, pz0, pz1, proof } = a, k = a.bch ? 0.02 : 0.01, half = reach(a); // far tiles count in steps of 2 cm
  const near = book.filter((p) => Math.abs(p.at[0] - cx) < half && Math.abs(p.at[1] - cz) < half); if (!near.length) return;
  const pages: (Page | undefined)[] = (a as Record<string, unknown>).page = new Array(bstyle.length) as (Page | undefined)[];
  for (const p of near) {
    const x = (p.at[0] - cx) / k, z = (p.at[1] - cz) / k;
    for (let b = 0; b < bstyle.length; b++) {
      const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1];
      if (pages[b] || Math.abs(vxy[s * 2] - x) * k > 260 || Math.abs(vxy[s * 2 + 1] - z) * k > 260 || !inRing(Float32Array.from(vxy.subarray(s * 2, e * 2)), x, z)) continue;
      pages[b] = p;
      if (p.kind) bstyle[b] = KIND[p.kind];
      if (p.is) btrade[b] = (btrade[b] & 128) | IS[p.is];
      if (p.sells) { btrade[b] = (btrade[b] & ~31) | TRADES.indexOf(p.sells); bflag[b] |= 1; } // how many shops there are stays as it is
      if (p.shop !== undefined) bflag[b] = p.shop ? bflag[b] | 1 : bflag[b] & ~1;
      if (p.made) bflag[b] |= 16;
      if (p.arch) bseed[b] = (bseed[b] & 0xff00) | (p.arch === 'pointed' ? 7 : 2); // the shader draws lots with it, see `gothic`
      if (p.high) for (let q = bp0[b], top = Math.round((bgmed?.[b] ?? pz0[q]) + p.high * 100); q < bp0[b + 1]; q++, top -= 5) if (pz1[q] > top || proof[q] >= 0 && p.flat) { pz1[q] = Math.min(pz1[q], top); pz0[q] = Math.min(pz0[q], pz1[q]); proof[q] = -1; }
      if (p.behind !== undefined && (proof[bp0[b]] >= 0 && !p.flat || p.gable || p.hip)) fill(a, b);
      if (p.gable ?? p.hip) pitch(a, b, (p.gable ?? p.hip)!, k, !p.gable);
      if (p.wing) aside(a, b, (p.door ?? 0) > 0.5);
      if (p.blank && a.vf) shut(a, b, p.floors === 1 || (pz1[bp0[b]] - (bgmed?.[b] ?? pz0[bp0[b]])) * k < 5.2);
      break;
    }
  }
}
/** A house whose gable a photo shows where the survey saw a flat roof, because of dormers: one ridge over all of it. */
function pitch(a: Pack['a'], b: number, [eave, ridge, way]: [number, number, number], k: number, hip = false) {
  const { bp0, pr0, rv0, vxy, bgmed, pz0, pz1, proof } = a, q = bp0[b], g = (bgmed?.[b] ?? pz0[q]) * 0.01, t = way * Math.PI / 180, ca = Math.cos(t), sa = Math.sin(t); let d0 = Infinity, d1 = -Infinity, t0 = Infinity, t1 = -Infinity;
  for (let i = rv0[pr0[q]]; i < rv0[pr0[q] + 1]; i++) { const e = vxy[i * 2] * k, n = -vxy[i * 2 + 1] * k, d = n * ca - e * sa, l = e * ca + n * sa; d0 = Math.min(d0, d); d1 = Math.max(d1, d); t0 = Math.min(t0, l); t1 = Math.max(t1, l); }
  const w = (d1 - d0) / 2, o = a.roof?.length ?? 0, r = new Float32Array(o + 8); if (a.roof) r.set(a.roof); r.set([0, 0, t, (d0 + d1) / 2, (ridge - eave) / w, g + ridge, (t0 + t1) / 2, hip ? Math.max(0, (t1 - t0) / 2 - w) : -1], o); a.roof = r;
  for (let i = q + 1; i < bp0[b + 1]; i++) { pz1[i] = pz0[i] = Math.round((g + Math.min(eave, 3) - 0.05 * (i - q)) * 100); proof[i] = -1; } // what stood on it as a block is under the roof now
  proof[q] = o / 8; pz1[q] = Math.round((g + ridge) * 100);
}
/** The outline of many a house with a gable steps back at one side, because the porch there is open below. The gable goes over all of it, and broke in two at the step. A photo has seen the front, so the step is filled. */
function fill(a: Pack['a'], b: number) {
  const { bp0, pr0, rv0, vxy, vf } = a; if (!vf || a.bch) return;
  const s = rv0[pr0[bp0[b]]], n = rv0[pr0[bp0[b]] + 1] - s, at = (i: number) => s + (((i % n) + n) % n), X = (i: number) => vxy[at(i) * 2] * 0.01, Z = (i: number) => vxy[at(i) * 2 + 1] * 0.01, len = (i: number) => Math.hypot(X(i + 1) - X(i), Z(i + 1) - Z(i));
  let m = -1; for (let i = 0; i < n; i++) if ((vf[at(i)] & 7) === 6 && (m < 0 || len(i) > len(m))) m = i;
  if (m < 0 || n < 6) return;
  const put = (i: number, x: number, z: number) => { vxy[at(i) * 2] = Math.round(x * 100); vxy[at(i) * 2 + 1] = Math.round(z * 100); };
  for (const right of [true, false]) {
    const l = len(m), x = X(m), z = Z(m), ux = (X(m + 1) - x) / l, uz = (Z(m + 1) - z) / l, on = (i: number) => (X(i) - x) * ux + (Z(i) - z) * uz, back = (i: number) => (X(i) - x) * uz - (Z(i) - z) * ux;
    const p = right ? m + 1 : m, q = right ? p + 1 : p - 1, r = right ? p + 2 : p - 2, o = right ? m : m + 1, step = back(q), u = on(r); // the corner of the main wall, the corner beside it, the far end of the other part, and that of the main wall
    if (Math.abs(step) < 0.3 || step > 3.4 || step < -2.6 || Math.abs(on(q) - on(p)) > 0.35 || Math.abs(back(r) - step) > 0.35 || Math.abs(u - on(q)) < 0.7 || Math.abs(u - on(o)) > 10 || (vf[at(right ? q : r)] & 3) !== 2 || (right ? u < on(q) : u > on(q))) continue;
    if (step < 0) { put(o, X(o) + uz * step, Z(o) - ux * step); const ex = X(r), ez = Z(r); put(p, ex, ez); put(q, ex, ez); } // the other part stands before the main wall, which comes forward
    else { const ex = x + ux * u, ez = z + uz * u; put(p, ex, ez); put(q, ex, ez); put(r, ex, ez); }
    vf[at(right ? p : q)] = 0; vf[at(right ? q : r)] = 0;
  }
}
/** The front door goes into the part of the front that steps back, to the right of the main wall or to the left. */
function aside(a: Pack['a'], b: number, right: boolean) {
  const { bp0, pr0, rv0, vxy, vf } = a; if (!vf || a.bch) return; // far tiles do not know which wall is the front, and draw no doors
  const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], wall = (i: number) => { const j = i + 1 < e ? i + 1 : s, x = vxy[i * 2], z = vxy[i * 2 + 1], dx = vxy[j * 2] - x, dz = vxy[j * 2 + 1] - z, L = Math.hypot(dx, dz) || 1; return { x, z, ux: dx / L, uz: dz / L, L: L * 0.01 }; };
  let m = -1, most = 0; for (let i = s; i < e; i++) if ((vf[i] & 7) === 6) { const l = wall(i).L; if (l > most) { most = l; m = i; } }
  if (m < 0) return; const M = wall(m); let to = -1, far = 0;
  for (let i = s; i < e; i++) { if (i === m || (vf[i] & 3) !== 2) continue; const w = wall(i), at = ((w.x - M.x) * M.ux + (w.z - M.z) * M.uz) * 0.01 + w.L / 2, back = Math.abs((w.x - M.x) * -M.uz + (w.z - M.z) * M.ux) * 0.01; if (w.L < 1.25 || back < 0.3 || back > 7 || w.ux * M.ux + w.uz * M.uz < 0.9 || (right ? at < M.L : at > 0)) continue; if (w.L > far) { far = w.L; to = i; } }
  if (to >= 0) { vf[m] &= ~4; vf[to] |= 4; }
}
export const pageOf = (a: Pack['a'], b: number) => ((a as Record<string, unknown>).page as (Page | undefined)[] | undefined)?.[b];
const rgb = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
/** The sides of what was built since 1985, where they are not of the brick of the front: common brick, or blocks of split concrete. */
const BLOCK = [0xa08a72, 0x9b8064, 0x9a8a7a, 0xd8ccb0, 0xa89c90, 0xa08a72, 0xb3ada0].map(rgb);
/** Houses that were built as a row have the same plan, but hardly ever quite the same brick. And nobody paints a big wooden house dark green or violet: the larger, the quieter. */
function own(a: Pack['a'], b: number, st: number, sd: number, page: boolean, c: number[]) {
  if (page || a.bflag[b] & 16 || !(a.byear?.[b] < 146) || st < STYLE.FRAME || st > STYLE.STORE) return c;
  const l = st === STYLE.FRAME ? 1 : 0.76 + 0.42 * dice(sd, 110), h = st === STYLE.FRAME ? 0 : (dice(sd, 111) - 0.5) * 0.24; let q = 0;
  if (st === STYLE.FRAME) { let area = 0; for (let s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1], i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; area += (a.vxy[i * 2] * a.vxy[j * 2 + 1] - a.vxy[j * 2] * a.vxy[i * 2 + 1]) * (a.bch ? 0.0002 : 0.00005); } q = Math.max(0, Math.min(0.6, (Math.abs(area) - 90) / 150)); }
  const m = (Math.max(...c) + Math.min(...c)) / 2 + 40 * q; return [c[0] * l + (m - c[0]) * q, c[1] * l * (1 + h) + (m - c[1]) * q, c[2] * l * (1 + h) + (m - c[2]) * q].map((v) => Math.max(0, Math.min(250, Math.round(v))));
}
/** The colours of a building: front, other walls, roof. */
/** Are the sides of a house of those? */
export const blocky = (a: Pack['a'], b: number) => { const st = a.bstyle[b]; return !pageOf(a, b) && !(a.bflag[b] & 16) && a.byear?.[b] >= 185 && st >= STYLE.BRICK && st <= STYLE.MODERN && st !== STYLE.COURTYARD && dice(a.brow?.[b] ?? a.bseed[b], 15) >= 0.45; };
export function paintOf(a: Pack['a'], b: number, pitched = false): { front: number[]; side: number[]; roof: number[] } {
  const st = a.bstyle[b], sd = a.bseed[b], p = pageOf(a, b), front = p?.wall !== undefined ? rgb(p.wall) : own(a, b, st, sd, !!p, buildingColor(st, a.btone?.[b] ?? sd, a.brow?.[b] ?? 0, sd));
  return { front, side: p?.side !== undefined ? rgb(p.side) : p?.round ? front : blocky(a, b) ? BLOCK[sd % 7] : !p && !(a.bflag[b] & 16) && a.byear?.[b] >= 185 && st >= STYLE.BRICK && st <= STYLE.MODERN && st !== STYLE.COURTYARD ? front : sideColor(st, sd, front), roof: p?.roof !== undefined ? rgb(p.roof) : a.tint && (a.broof?.[b] ?? 0) & 31 ? rgb(a.tint[(a.broof[b] & 31) - 1]).map((v) => (pitched ? 0.84 * Math.min(v, 140 + (v - 140) * 0.4) : v)) : roofColor(st, sd, pitched) }; // measured from the air, see pipeline/build_roofs.py. A slope catches more sun than a flat roof
}
/** Colour of a door as a number: from 1 on those of LEAF, from 26 on five steps of red and of green and four of blue for any other, up to 125, whichever comes nearest, and 128 more if it stands back in the wall. `dye` in render/walls.ts reads it.
 *  It goes to the shader in the fourth byte of the normal, which is -127 to 127: a door that only stands back is 255. */
export const doorCode = (leaf: number | undefined, deep: boolean) => {
  let q = 0;
  if (leaf !== undefined) {
    const c = rgb(leaf), off = (d: number[]) => d.reduce((n, v, i) => n + (v - c[i]) ** 2, 0), g = [Math.round(c[0] / 63.75), Math.round(c[1] / 63.75), Math.round(c[2] / 85)]; let near = off([g[0] * 63.75, g[1] * 63.75, g[2] * 85]); q = 26 + g[0] * 20 + g[1] * 4 + g[2];
    LEAF.forEach((l, i) => { const d = off(rgb(l)); if (d <= near) { near = d; q = i + 1; } });
  }
  return deep ? 128 + (q || 127) : q;
};
/** Put into a look what the book says. */
function bookish(L: Look, p: Page, a: Pack['a'], b: number) {
  L.told = p.wall !== undefined;
  if (p.base !== undefined && !L.open) L.b0 = Math.round(p.base / 0.15) * 0.15;
  if (!L.open && L.b0 < 0.45 && p.porch && /piers|wide|posts|stack|closed/.test(p.porch)) L.b0 = 0.45; // nobody can see from the street whether a porch stands one step up or two, but it has a floor
  if (p.win) L.win = WINDOW[p.win]; if (p.head) L.head = p.head === 'none' && L.style >= STYLE.BRICK && L.style <= STYLE.STORE && !(L.year >= 1946 && L.year < 1980) ? HEAD.BRICK : OVER[p.head]; if (p.trim) L.trim = TRIM[p.trim]; if (p.frame) L.frame = FRAME[p.frame]; if (p.metal) L.metal = METAL[p.metal];
  if (p.top) L.top = CREST[p.top]; if (p.edge) L.mark = (L.mark & ~3) | EDGE[p.edge]; if (p.marks) L.mark = p.marks.reduce((m, k) => m | MARKS[k], L.mark & 131);
  if (p.set !== undefined) L.orn = p.set; if (p.bay) { L.bay = BAY[p.bay]; L.seen = L.bay > 0; } if (p.door !== undefined) L.door = p.door; if (p.porch) L.porch = ENTRY[p.porch]; if (p.doors) L.twin = true;
  if (p.oriel && L.bay) L.oriel = true; if (p.attic !== undefined) L.attic = p.attic; if (p.row) L.count = p.row; if (p.sashes) L.alike = new Set(p.sashes.split(' ').filter((s) => s !== 'B')).size < 2; if (p.leaf !== undefined || p.deep) L.entry = doorCode(p.leaf, !!p.deep); if (p.upper !== undefined && L.style > STYLE.FRAME && L.style <= STYLE.MODERN) L.upper = p.upper; if (p.block) { L.block = true; if (L.b0 >= 1.05) L.mark |= MARK.GARDEN; } if (p.paint !== undefined) L.paint = doorCode(p.paint, false); if (p.cloth !== undefined) L.cloth = p.cloth; if (p.peak) L.peak = true; if (p.terrace) L.terrace = true; if (p.dormer) L.dormer = p.dormer === 'hip' ? 2 : 1;
  if (p.over || p.foot) L.plan = (p.over === 'one' ? PLAN.ONE : p.over ? PLAN.EVEN : 0) | (L.year && L.year < 1940 ? PLAN.PANE : 0) | (p.foot ? PLAN.FOOT * (L.style === STYLE.FRAME ? 2 : 1) : 0);
  if (p.round !== undefined) L.round = p.round; if (p.type) L.type = TYPE[p.type]; L.box = p.box;
  if (p.floors) storey(L, p.floors, a, b);
}
/** Settle how high a storey is, from the number of them. */
function storey(L: Look, n: number, a: Pack['a'], b: number) {
  const H = heightOf(a, b), edge = L.style === STYLE.FRAME ? 0.4 : 0.8;
  L.unit = L.open ? (H - SHOP_H - edge) / Math.max(1, n - 1) : (H - L.b0 - edge) / n;
}
/** Metres from the ground to the top of the walls of the main part. */
function heightOf(a: Pack['a'], b: number) {
  // The survey has a building as a pile of blocks: the lowest with the whole outline, the others on top of it. What counts is the highest one that is not just a stair
  // or a chimney. Its storeys are counted from the ground, and the blocks under and over it are divided at the same height.
  const { bp0, pr0, rv0, vxy, pz1, bgmed, proof, roof } = a, size: number[] = [], up: number[] = [];
  for (let q = bp0[b]; q < bp0[b + 1]; q++) {
    let area = 0, top = pz1[q] * 0.01; const o = proof[q] * 8, s = rv0[pr0[q]], e = rv0[pr0[q] + 1], r = o >= 0 ? { cx: roof[o], cz: -roof[o + 1], ca: Math.cos(roof[o + 2]), sa: Math.sin(roof[o + 2]), off: roof[o + 3], slope: roof[o + 4], top: roof[o + 5], t0: roof[o + 6], hipk: roof[o + 7], min: -1e9 } : null;
    for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; area += vxy[i * 2] * vxy[j * 2 + 1] - vxy[j * 2] * vxy[i * 2 + 1]; if (r) top = Math.min(top, roofY(r, vxy[i * 2] * 0.01, vxy[i * 2 + 1] * 0.01)); }
    size.push(Math.abs(area)); up.push(top - bgmed[b] * 0.01 + (r ? 0 : 0.55));
  }
  const most = Math.max(...size); return Math.max(...up.filter((_, i) => size[i] > most * 0.35));
}
/** Metres of the outline that touch a neighbor. */
function joined(a: Pack['a'], b: number) {
  const { bp0, pr0, rv0, vxy, vf } = a, s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let l = 0;
  for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; if (!(vf[i] & 3)) l += Math.hypot(vxy[j * 2] - vxy[i * 2], vxy[j * 2 + 1] - vxy[i * 2 + 1]) * 0.01; }
  return l;
}

/** The survey often sees a small slope at the end of a gable, where there is none. It cuts off the point, and where the front steps back one half of it ends higher than the other.
 *  How much of the gable it takes, from 0 to 1; where that is nearly all, the roof does slope to four sides. */
export function clipped(a: Pack['a'], q: number, k = 1): number {
  const o = a.proof[q] * 8, r = a.roof; if (o < 0 || !r || r[o + 7] < 0) return 0;
  const ca = Math.cos(r[o + 2]), sa = Math.sin(r[o + 2]); let w = 0.1, t = 0;
  for (let i = a.rv0[a.pr0[q]]; i < a.rv0[a.pr0[q] + 1]; i++) { const e = a.vxy[i * 2] * 0.01 * k - r[o], n = -a.vxy[i * 2 + 1] * 0.01 * k - r[o + 1]; w = Math.max(w, Math.abs(-e * sa + n * ca - r[o + 3])); t = Math.max(t, Math.abs(e * ca + n * sa - r[o + 6]) - r[o + 7]); }
  return Math.max(0, t / w);
}

/** Does the front of a house end under a roof that only falls, from one end to the other? Builders here put a level edge before it. */
export function aslant(a: Pack['a'], b: number, k = 1): boolean {
  const { bp0, pr0, rv0, vxy, vf, proof, roof } = a, q = bp0[b], o = proof[q] * 8; if (o < 0 || !roof || !vf) return false; // tiles of the distance do not know which wall is the front, and keep the slope
  const s = rv0[pr0[q]], e = rv0[pr0[q] + 1], c = 0.01 * k, r = { cx: roof[o], cz: -roof[o + 1], ca: Math.cos(roof[o + 2]), sa: Math.sin(roof[o + 2]), off: roof[o + 3], slope: roof[o + 4], top: roof[o + 5], t0: roof[o + 6], hipk: roof[o + 7], min: -1e9 };
  let m = -1, most = 3; for (let i = s; i < e; i++) { if ((vf[i] & 7) !== 6) continue; const j = i + 1 < e ? i + 1 : s, l = Math.hypot(vxy[j * 2] - vxy[i * 2], vxy[j * 2 + 1] - vxy[i * 2 + 1]) * c; if (l > most) { most = l; m = i; } }
  if (m < 0) return false;
  const n = m + 1 < e ? m + 1 : s, x0 = vxy[m * 2] * c, z0 = vxy[m * 2 + 1] * c, ux = (vxy[n * 2] * c - x0) / most, uz = (vxy[n * 2 + 1] * c - z0) / most; let u0 = 0, u1 = most; // all walls that look the same way count
  for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s, dx = vxy[j * 2] * c - vxy[i * 2] * c, dz = vxy[j * 2 + 1] * c - vxy[i * 2 + 1] * c, l = Math.hypot(dx, dz); if ((vf[i] & 3) !== 2 || l < 0.6 || (dx * ux + dz * uz) / l < 0.7) continue; for (const v of [i, j]) { const u = (vxy[v * 2] * c - x0) * ux + (vxy[v * 2 + 1] * c - z0) * uz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); } }
  const at = (t: number) => roofY(r, x0 + ux * (u0 + (u1 - u0) * t), z0 + uz * (u0 + (u1 - u0) * t)), y0 = at(0), y1 = at(1), up = Math.max(at(0.2), at(0.35), at(0.5), at(0.65), at(0.8));
  return Math.abs(y0 - y1) > 1.2 && up < Math.max(y0, y1) + 0.25;
}
/** A house since 1945 whose measured roof falls from the street to the back would have a blank wall over its windows in front. It gets a flat roof as high as its front. */
function leanTo(a: Pack['a'], b: number, k: number) {
  const { bp0, pr0, rv0, vxy, vf, bstyle, byear, proof, pz1, roof } = a, q = bp0[b], o = proof[q] * 8; if (o < 0 || !roof || !vf || !(byear?.[b] > 145) || bstyle[b] < STYLE.FRAME || bstyle[b] > STYLE.MODERN || a.bflag[b] & 16 || pageOf(a, b)) return;
  const r = { cx: roof[o], cz: -roof[o + 1], ca: Math.cos(roof[o + 2]), sa: Math.sin(roof[o + 2]), off: roof[o + 3], slope: roof[o + 4], top: roof[o + 5], t0: roof[o + 6], hipk: roof[o + 7], min: -1e9 }, s = rv0[pr0[q]], e = rv0[pr0[q] + 1], up = (i: number) => roofY(r, vxy[i * 2] * 0.01 * k, vxy[i * 2 + 1] * 0.01 * k);
  let low = Infinity, front = 0, most = 0; for (let i = s; i < e; i++) { low = Math.min(low, up(i)); const j = i + 1 < e ? i + 1 : s, l = Math.hypot(vxy[j * 2] - vxy[i * 2], vxy[j * 2 + 1] - vxy[i * 2 + 1]); if ((vf[i] & 3) === 2 && l + (vf[i] & 4 ? 3000 : 0) > most) { most = l + (vf[i] & 4 ? 3000 : 0); front = Math.min(up(i), up(j)); } }
  if (most && front - low > 1.5) { pz1[q] = Math.round((front - 0.3) * 100); proof[q] = -1; }
}

/** Wide blocks of brick and stone whose measured roof hardly slopes get the flat roof behind a parapet that such houses have here. */
function flatten(a: Pack['a']) {
  const { bp0, pr0, rv0, vxy, bstyle, proof, pz1, roof } = a, k = a.bch ? 2 : 1; // far tiles count in steps of 2 cm
  for (let b = 0; b < bstyle.length; b++) {
    leanTo(a, b, k);
    if (roof && !pageOf(a, b) && !(a.bflag[b] & 20) && bstyle[b] >= STYLE.FRAME && bstyle[b] <= STYLE.STORE) for (let q = bp0[b]; q < bp0[b + 1]; q++) { const c = clipped(a, q, k); if (c > 0 && c < 0.75) roof[proof[q] * 8 + 7] = -1; }
    const st = bstyle[b], asked = !!pageOf(a, b)?.flat && (!(a.bflag[b] & 16) || !!pageOf(a, b)?.level) || !pageOf(a, b) && !(a.bflag[b] & 20) && st >= STYLE.FRAME && st <= STYLE.MODERN && aslant(a, b, k); // a page that says so, and houses by rule whose front would end aslant
    if (!asked && (st === STYLE.GARAGE || st === STYLE.FRAME || st === STYLE.CHURCH || st === STYLE.CANOPY || a.bflag[b] & 16)) continue; // 16: carries hand-made things
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      const o = proof[q] * 8, slope = roof?.[o + 4];
      if (o < 0 || !asked && slope > 0.55) continue;
      let area = 0; const s = rv0[pr0[q]], e = rv0[pr0[q] + 1];
      for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; area += vxy[i * 2] * vxy[j * 2 + 1] - vxy[j * 2] * vxy[i * 2 + 1]; }
      if (!asked && slope > 0.28 && Math.abs(area) * k * k * 0.00005 < 170) continue;
      const r = { cx: roof[o], cz: -roof[o + 1], ca: Math.cos(roof[o + 2]), sa: Math.sin(roof[o + 2]), off: roof[o + 3], slope, top: roof[o + 5], t0: roof[o + 6], hipk: roof[o + 7], min: -1e9 };
      let low = Infinity; for (let i = s; i < e; i++) low = Math.min(low, roofY(r, vxy[i * 2] * 0.01 * k, vxy[i * 2 + 1] * 0.01 * k));
      pz1[q] = Math.round(Math.min((low + r.top) / 2 - 0.25, asked && pageOf(a, b) && !pageOf(a, b)?.floors ? low + 1.2 : Infinity) * 100); proof[q] = -1; // halfway up, but a steep roof would leave room for another floor
    }
  }
}

/** How much of both walls the cut corner of a tavern takes, and how much of the walls the turret over it covers, in metres. */
export const CUT = 1.65, TURRET = 0.28;
/** The survey has the slanted bay of many a house with a gable in the outline. Its walls then went up to the roof, with blank boards over the windows, and ended in spikes. Such a bay is taken out of the outline
 *  and drawn like the others, with a small roof of its own under the eave (`oriel` in facades.ts). `bnook` keeps at which end of the front it was: 1 at its end, -1 at its beginning, 2 if it takes all of a piece that stands out, with the door beside it further back. */
function unbay(a: Pack['a']) {
  const { bp0, pr0, rv0, vxy, vf, bstyle, bflag, proof } = a, gone = new Map<number, number>(), nook = new Int8Array(bstyle.length); // vertex that goes, and what its wall was
  for (let b = 0; b < bstyle.length; b++) {
    const q = bp0[b], r = pr0[q], s = rv0[r], n = rv0[r + 1] - s; if (bstyle[b] < STYLE.FRAME || bstyle[b] > STYLE.MODERN || bstyle[b] === STYLE.STORE || proof[q] < 0 || bflag[b] & 21 || n < 6) continue;
    const at = (i: number) => s + (((i % n) + n) % n), X = (i: number) => vxy[at(i) * 2] * 0.01, Z = (i: number) => vxy[at(i) * 2 + 1] * 0.01, F = (i: number) => vf[at(i)];
    for (let i = 0; i < n; i++) {
      const dx = X(i + 3) - X(i), dz = Z(i + 3) - Z(i), L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, l = Math.hypot(X(i + 2) - X(i + 1), Z(i + 2) - Z(i + 1)); if ((F(i + 1) & 11) !== 2 || L < 1.8 || L > 5.6 || l < 0.9 || l > 4.4) continue;
      const out = (k: number) => -(X(k) - X(i)) * uz + (Z(k) - Z(i)) * ux, on = (k: number) => (X(k) - X(i)) * ux + (Z(k) - Z(i)) * uz, d1 = out(i + 1), d2 = out(i + 2); if (Math.min(d1, d2) < 0.35 || Math.max(d1, d2) > 1.7 || Math.abs(d1 - d2) > 0.35 || Math.max(on(i + 1), L - on(i + 2)) < 0.25 || Math.min(on(i + 1), L - on(i + 2)) < -0.15) continue;
      const flush = (k: number) => { const x = X(k + 1) - X(k), z = Z(k + 1) - Z(k), m = Math.hypot(x, z); return m >= 0.3 && (F(k) & 3) === 2 && !(F(k) & 8) && Math.abs(z * ux - x * uz) / m < 0.12 ? m : 0; }, before = flush(i - 1), after = flush(i + 3);
      const last = before ? at(i - 1) : at(i), flags = F(i) | F(i + 1) | F(i + 2) | (before ? F(i - 1) : 0) | (after ? F(i + 3) : 0);
      gone.set(at(i + 1), 0); gone.set(at(i + 2), 0); if (before) gone.set(at(i), 0); if (after) gone.set(at(i + 3), 0);
      vf[last] = (flags & ~3) | 2; nook[b] = !before && !after ? 2 : before > after ? 1 : -1; break;
    }
  }
  (a as Record<string, unknown>).bnook = nook; if (!gone.size) return;
  const V = new Int16Array(vxy.length - gone.size * 2), W = new Uint8Array(vf.length - gone.size), R = new Uint32Array(rv0.length); let o = 0;
  for (let r = 0; r + 1 < rv0.length; r++) { R[r] = o; for (let j = rv0[r]; j < rv0[r + 1]; j++) if (!gone.has(j)) { V[o * 2] = vxy[j * 2]; V[o * 2 + 1] = vxy[j * 2 + 1]; W[o++] = vf[j]; } R[r + 1] = o; }
  a.vxy = V; a.vf = W; a.rv0 = R;
}

/** Corner shops of the old days have their door in a corner that is cut off. The outline itself changes, so that one can walk up to the door. */
export function cutCorners(a: Pack['a']) {
  unbay(a);
  const { bp0, pr0, rv0, vxy, vf, bstyle, bflag, byear, proof } = a, cuts = new Map<number, number[]>(); // vertex: the two that take its place
  for (let b = 0; b < bstyle.length; b++) if (bstyle[b] === STYLE.STORE && (byear?.[b] ?? 0) > 145 && !(bflag[b] & 21) && !pageOf(a, b)) bflag[b] |= 1; // a store since 1945 has a shop, whether the map knows it or not
  for (let b = 0; b < bstyle.length; b++) {
    const st = bstyle[b];
    if (!(bflag[b] & 1) || bflag[b] & 20 || proof[bp0[b]] >= 0 || st !== STYLE.STORE && st !== STYLE.BRICK && st !== STYLE.COURTYARD && st !== STYLE.GREYSTONE || (byear?.[b] ?? 0) > 135 || dice(a.brow?.[b] ?? a.bseed[b], 81) > 0.62) continue;
    const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], n = e - s, at = (i: number) => s + ((i - s + n) % n);
    let best = -1, most = 0;
    for (let j = s; j < e; j++) {
      const i = at(j - 1), k = at(j + 1), ax = vxy[j * 2] - vxy[i * 2], az = vxy[j * 2 + 1] - vxy[i * 2 + 1], bx = vxy[k * 2] - vxy[j * 2], bz = vxy[k * 2 + 1] - vxy[j * 2 + 1], l = Math.hypot(ax, az), m = Math.hypot(bx, bz);
      if ((vf[i] & 11) !== 2 || (vf[j] & 11) !== 2 || l < 520 || m < 520 || Math.abs(ax * bx + az * bz) > 0.26 * l * m || ax * bz - az * bx > 0) continue; // two fronts that meet square, not in an inner corner, nothing hung on them
      if (Math.min(l, m) > most) { most = Math.min(l, m); best = j; }
    }
    if (best < 0) continue;
    const X = vxy[best * 2], Z = vxy[best * 2 + 1];
    for (let r = pr0[bp0[b]]; r < pr0[bp0[b + 1]]; r++) for (let s = rv0[r], e = rv0[r + 1], n = e - s, j = s; j < e; j++) { // the parts on top too
      if (Math.abs(vxy[j * 2] - X) > 6 || Math.abs(vxy[j * 2 + 1] - Z) > 6) continue;
      const i = s + ((j - s - 1 + n) % n), k = s + ((j - s + 1) % n), l = Math.hypot(vxy[i * 2] - X, vxy[i * 2 + 1] - Z), m = Math.hypot(vxy[k * 2] - X, vxy[k * 2 + 1] - Z), c = CUT * 100;
      if (l > 400 && m > 400) cuts.set(j, [X + ((vxy[i * 2] - X) * c) / l, Z + ((vxy[i * 2 + 1] - Z) * c) / l, X + ((vxy[k * 2] - X) * c) / m, Z + ((vxy[k * 2 + 1] - Z) * c) / m]);
    }
  }
  if (!cuts.size) return;
  const V = new Int16Array(vxy.length + cuts.size * 2), F = new Uint8Array(vf.length + cuts.size), R = new Uint32Array(rv0.length);
  for (let r = 0, o = 0; r + 1 < rv0.length; r++) {
    R[r] = o;
    for (let j = rv0[r]; j < rv0[r + 1]; j++) {
      const c = cuts.get(j);
      if (c) { V.set([Math.round(c[0]), Math.round(c[1])], o * 2); F[o++] = 2; V.set([Math.round(c[2]), Math.round(c[3])], o * 2); F[o++] = vf[j]; } else { V[o * 2] = vxy[j * 2]; V[o * 2 + 1] = vxy[j * 2 + 1]; F[o++] = vf[j]; }
    }
    R[r + 1] = o;
  }
  a.vxy = V; a.vf = F; a.rv0 = R;
}

/** Is there a sidewalk, a roadway or a house at a point of a chunk, counted from its middle? Beyond its edge only what the list in border.ts says is known, and the rest counts as one. From `settle`. */
const GROUND = new WeakMap<Pack['a'], (x: number, z: number) => boolean>();
/** Ways to build a flight of steps, from the easy one to the steepest: how deep the landing is, how deep a step and how high. Old houses with a small yard have steps of 21 by 23 cm. */
const FLIGHTS = [[STOOP.landing, STOOP.tread, 0.19], [STOOP.landing, 0.26, 0.2], [0.85, 0.25, 0.2], [0.7, 0.24, 0.205], [0.55, 0.23, 0.215]];
/** The easiest flight up to h that fits into so much room, or the steepest one: landing, tread, number of steps, and whether it fits. */
export function flight(h: number, room: number): { D: number; T: number; n: number; fits: boolean } {
  for (const [D, T, rise] of FLIGHTS) { const n = Math.max(2, Math.ceil(h / rise - 0.15)); if (D + (n - 1) * T <= room) return { D, T, n, fits: true }; }
  const [D, T] = FLIGHTS[FLIGHTS.length - 1]; return { D, T, n: Math.floor((room - D) / T) + 1, fits: false };
}
/** Up to which height steps fit into so much room. */
const climb = (room: number) => { const [D, T, rise] = FLIGHTS[FLIGHTS.length - 1], n = Math.floor((room - D) / T) + 1; return n < 2 ? 0 : n * rise; };
/** What the front between two corners has when it is drawn: under a gable or an upper part of the house it may lose its bay, and then the door stands elsewhere. */
const asDrawn = (a: Pack['a'], b: number, i: number, j: number, K: Look) => { const q = a.bp0[b], v = a.vxy; return frontLook(a, b, q, K, !!(a.vf[i] & PLAIN), a.proof[q] >= 0, goesOn(a, b, q, v[i * 2] * 0.01, v[i * 2 + 1] * 0.01, v[j * 2] * 0.01, v[j * 2 + 1] * 0.01)); };
/** As many floors as are drawn: the record may know of none. */
const drawnFloors = (a: Pack['a'], b: number, K: Look) => { const q = a.bp0[b], flat = a.proof[q] < 0; return floors(K, false, a.bfl?.[b] ?? 0, (a.pz1[q] - a.bgmed[b]) * 0.01 + (flat ? PARAPET[K.style] ?? 0 : 0), flat).n; };
/** Half the width of the steps, for two doors or one. In a short wall beside a bay they end where the wall does. */
export const stepsOf = (twin: boolean, L: number, u: number) => { const w = twin ? 1.15 : STOOP.width / 2; return L < 3 ? Math.min(w, Math.max(0.5, Math.min(u, L - u))) : w; };
/** Metres from the front doors of a house straight out to the sidewalk, over the width of the steps. */
function room(a: Pack['a'], b: number, K: Look): number {
  const paved = GROUND.get(a); if (!paved) return 7;
  const { bp0, pr0, rv0, vxy, vf } = a, s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let least = 7;
  for (let i = s; i < e; i++) {
    if ((vf[i] & 7) !== 6) continue;
    const j = i + 1 < e ? i + 1 : s, x = vxy[i * 2] * 0.01, z = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - x, dz = vxy[j * 2 + 1] * 0.01 - z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l; if (l < 1.2) continue;
    for (const u of frontOf(asDrawn(a, b, i, j, K), l, drawnFloors(a, b, K), false, true).doors) { const w = stepsOf(!!K.twin, l, u); for (const o of [-w, -w / 2, 0, w / 2, w]) {
      let d = 0; while (d < least && !paved(x + ux * (u + o) - uz * (d + 0.1), z + uz * (u + o) + ux * (d + 0.1))) d += 0.1;
      least = Math.min(least, d);
    } }
  }
  return least;
}
/** A flight along the wall: how wide it is, how long its landing, how deep a step, and how many steps lead up to h. */
export const BESIDE = { width: 1.05, landing: 1.3, tread: 0.25, n: (h: number) => Math.max(2, Math.ceil(h / 0.2 - 0.15)) };
/** Is there room for a flight of that height along the wall: 1 toward the end of the front, -1 toward its beginning, 0 no? Only before a front with one door, and not under a bay. */
function along(a: Pack['a'], b: number, K: Look): number {
  const paved = GROUND.get(a), { bp0, pr0, rv0, vxy, vf } = a, s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let i = -1;
  for (let k = s; k < e; k++) if ((vf[k] & 7) === 6) { if (i >= 0) return 0; i = k; }
  if (!paved || i < 0 || vf[i] & 8) return 0;
  const j = i + 1 < e ? i + 1 : s, x = vxy[i * 2] * 0.01, z = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - x, dz = vxy[j * 2 + 1] * 0.01 - z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, F = frontOf(asDrawn(a, b, i, j, K), l, drawnFloors(a, b, K), false, true);
  if (F.doors.length !== 1) return 0;
  const own = Float32Array.from(vxy.subarray(s * 2, e * 2), (v) => v * 0.01), u = F.doors[0], half = (K.twin ? 2.2 : BESIDE.landing) / 2, run = half + (BESIDE.n(K.b0) - 1) * BESIDE.tread + 0.6;
  for (const o of u < l / 2 ? [1, -1] : [-1, 1]) {
    const end = u + o * run, from = Math.min(u - o * half, end), to = Math.max(u - o * half, end); if (from < 0.05 || to > l - 0.05 || F.bays.some((q) => q.u + q.w / 2 > from - 0.1 && q.u - q.w / 2 < to + 0.1)) continue;
    let ok = true; for (let t = from; ok && t < to + 0.2; t += 0.2) for (const d of [0.4, 0.8, BESIDE.width + 0.05]) { const m = Math.min(t, to); const X = x + ux * m - uz * d, Z = z + uz * m + ux * d; if (paved(X, Z) || inRing(own, X, Z)) ok = false; } // nor into a round bay of its own outline
    if (ok) return o;
  }
  return 0;
}
/** How high the ground floor stands, in steps of 0.15 m: sixteen equal shares of all houses, from the lowest to the highest, counted from 1,500 pages whose photos show it. First
 *  those with a front yard, then those at the sidewalk. */
const RISES = { old: ['34556667778999bc', '112333445667789b'], twenties: ['124677778889999b', '112234567778889b'], grey: ['356677888999aaab', '111335557777789a'], wood: ['2456777889aaabbc', '111112344567899b'], court: ['124555666777788a', '146666667777789a'], late: ['2566778899aabbbc', '12344566778899ac'] };
/** Which of them a house follows. New ones of glass and panels stay low, and so do those of the fifties. */
const risesOf = (st: number, era: number) => (st === STYLE.GREYSTONE ? RISES.grey : st === STYLE.FRAME ? (era < 1935 ? RISES.wood : era >= 1980 ? RISES.late : null) : st === STYLE.COURTYARD ? (era <= 1945 ? RISES.court : null) : st === STYLE.BRICK ? (era < 1903 ? RISES.old : era < 1935 ? RISES.twenties : era >= 1980 ? RISES.late : null) : null);

/** The map gives a house one front door wall. A block of flats on a corner has a stair for every few flats, and so entrances on its long side as well, a dozen metres and more apart. */
function roundCorner(a: Pack['a']) {
  const { bp0, pr0, rv0, vxy, vf, bstyle, bflag, proof } = a;
  for (let b = 0; b < (bstyle?.length ?? 0); b++) {
    if (bstyle[b] !== STYLE.COURTYARD || bflag[b] & 21 || proof[bp0[b]] >= 0) continue; // shops, what a module draws or has hung something on, and pitched roofs stay as they are
    const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let p: Page | null | undefined;
    for (let i = s; i < e; i++) {
      if ((vf[i] & 15) !== 2) continue; const j = i + 1 < e ? i + 1 : s; if (Math.hypot(vxy[j * 2] - vxy[i * 2], vxy[j * 2 + 1] - vxy[i * 2 + 1]) < 2000) continue;
      if (p === undefined) p = pageOf(a, b); if (p?.door !== undefined || p?.porch && p.porch !== 'none' || lookOf(a, b).era > 1945) break;
      vf[i] |= 4;
    }
  }
}

/** A garage opens to the alley, not to the garden too: the map makes a door of every wall that has room before it. Which wall a car gets out of says the paving, and in the wall on the other
 *  side is a small door for people (4 on a wall that is a side). `gates` is for whoever puts something down in the alley: middle of the door, the way out of it, half its width. */
function carDoors(a: Pack['a'], size: number, house: (x: number, z: number, me: Float32Array) => boolean, rings: Float32Array[]) {
  const { bp0, pr0, rv0, vxy, vf, bstyle, bflag } = a, cls = a.cls as Uint8Array, c = size / 2, gates: number[] = [];
  for (let b = 0; b < bstyle.length; b++) if (bstyle[b] === STYLE.GARAGE && !(bflag[b] & 16)) {
    const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], W: { i: number; to: number; /** The same, and more for a place that is not as good. */ far: number; nx: number; nz: number }[] = []; let area = 0;
    for (let i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, ax = c + vxy[i * 2] * 0.01, az = c + vxy[i * 2 + 1] * 0.01, dx = c + vxy[j * 2] * 0.01 - ax, dz = c + vxy[j * 2 + 1] * 0.01 - az, l = Math.hypot(dx, dz); area += (ax - c) * dz - (az - c) * dx; if (l <= 3.2) continue;
      const nx = -dz / l, nz = dx / l; let to = 0.25, worse = 0;
      for (; to < 6; to += 0.25) { const x = ax + dx / 2 + nx * to, z = az + dz / 2 + nz * to; if (x < 0 || z < 0 || x >= size || z >= size) { to = (vf[i] & 3) > 1 ? 5.9 : 9; break; } /* nobody knows here, so it stays as it was */ if (house(x, z, rings[b])) { to = 9; break; } const k = cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]; if (k >= C.STREET && k <= C.PARKING) { worse = k === C.ALLEY ? 0 : 1.5; break; } }
      // The lane goes before a lot, and a car has to have room there to get out: not into the crack between two garages.
      for (let o = to + 0.5; to < 6 && o < to + 3; o += 0.5) { const x = ax + dx / 2 + nx * o, z = az + dz / 2 + nz * o; if (x < 0 || z < 0 || x >= size || z >= size) break; const k = cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]; if (house(x, z, rings[b]) || k < C.STREET || k > C.SIDEWALK) { worse += 3; break; } }
      W.push({ i, to, far: to < 6 ? to + worse : 99, nx, nz });
    }
    if (!W.length) continue;
    const best = W.reduce((p, q) => (q.far < p.far - 0.3 || q.far < p.far + 0.3 && (vf[q.i] & 3) > (vf[p.i] & 3) ? q : p)), large = Math.abs(area) > 180; // half of twice the area
    if (best.to >= 6 && !W.some((w) => (vf[w.i] & 3) > 1)) continue;
    const car = best.to < 6 ? best : W.find((w) => (vf[w.i] & 3) > 1)!;
    for (const w of W) if (w === car) { if ((vf[w.i] & 3) < 2) vf[w.i] |= 3; } else if (!(large && w.to < 6)) vf[w.i] = (vf[w.i] & ~7) | 1 | (w.to >= 6 && w.nx * car.nx + w.nz * car.nz < -0.8 ? 4 : 0);
    for (const { i, to, nx, nz } of W) if ((vf[i] & 3) > 1 && to < 6) {
      const j = i + 1 < e ? i + 1 : s, l = Math.hypot(vxy[j * 2] - vxy[i * 2], vxy[j * 2 + 1] - vxy[i * 2 + 1]) * 0.01, m = l > 9 ? Math.floor(l / 5.4) : 1, w = l / m; // as in render/walls.ts
      for (let k = 0; k < m; k++) gates.push(c + (vxy[i * 2] + ((vxy[j * 2] - vxy[i * 2]) * (k + 0.5)) / m) * 0.01, c + (vxy[i * 2 + 1] + ((vxy[j * 2 + 1] - vxy[i * 2 + 1]) * (k + 0.5)) / m) * 0.01, nx, nz, Math.min(w / 2 - 0.35, l > 5.2 ? 2.45 : 1.4));
    }
  }
  a.gates = Float32Array.from(gates);
}

/** The wall of the front beside the one with the door, if it is the longer one and hardly further back: the round tower stands there. Or -1. */
function beside(a: Pack['a'], b: number): number {
  const { pr0, rv0, bp0, vxy, vf } = a, s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], to = (i: number) => (i + 1 < e ? i + 1 : s), way = (i: number) => { const j = to(i), x = (vxy[j * 2] - vxy[i * 2]) * 0.01, z = (vxy[j * 2 + 1] - vxy[i * 2 + 1]) * 0.01, l = Math.hypot(x, z) || 1; return [x / l, z / l, l]; };
  let d = -1; for (let i = s; i < e; i++) if ((vf[i] & 7) === 6) { if (d >= 0) return -1; d = i; } if (d < 0) return -1;
  const [ux, uz, l] = way(d); let at = -1, most = Math.max(l, 3.9);
  for (let i = s; i < e; i++) { const [x, z, m] = way(i), out = ((vxy[i * 2] - vxy[d * 2]) * -uz + (vxy[i * 2 + 1] - vxy[d * 2 + 1]) * ux) * 0.01; if (i !== d && (vf[i] & 3) === 2 && x * ux + z * uz > 0.95 && m > most && Math.abs(out) < 2) { at = i; most = m; } }
  return at;
}
/** Measure the ground before every front door, in decimetres. Houses at the edge of the sidewalk have their door at its level, and steps end before it. */
/** Many outlines hold the porch as well: then the front wall of the game stands where the posts are, and the stairs would have to go into it. A page that has seen such a porch moves the wall back, as far as porch and stairs need, if the house stands free. */
function withdraw(a: Pack['a'], size: number, cls: Uint8Array, border: (x: number, z: number) => number) {
  const { bp0, pr0, rv0, vxy, vf, proof } = a, c = size / 2;
  for (let b = 0; b < a.bstyle.length; b++) {
    const p = pageOf(a, b), up = !p?.behind && (p?.base ?? 0) >= 0.75; if (!p || !p.behind && !up || a.bflag[b] & 21 || a.bstyle[b] < STYLE.FRAME || a.bstyle[b] > STYLE.MODERN) continue;
    const q = bp0[b], s = rv0[pr0[q]], e = rv0[pr0[q] + 1], next = (i: number) => (i + 1 < e ? i + 1 : s), prev = (i: number) => (i > s ? i - 1 : e - 1), len = (i: number) => { const j = next(i); return Math.hypot(vxy[j * 2] - vxy[i * 2], vxy[j * 2 + 1] - vxy[i * 2 + 1]) * 0.01; };
    let m = -1; for (let i = s; i < e; i++) if ((vf[i] & 7) === 6 && (m < 0 || len(i) > len(m))) m = i;
    if (m < 0 || len(m) < 2.2) continue;
    const j = next(m), l = len(m), x = vxy[m * 2] * 0.01, z = vxy[m * 2 + 1] * 0.01, dx = (vxy[j * 2] * 0.01 - x) / l, dz = (vxy[j * 2 + 1] * 0.01 - z) / l, nx = -dz, nz = dx;
    // The whole front goes, with its bay and what steps back beside the door: all walls from the one side of the house to the other.
    const side = (i: number) => { const k = next(i), w = len(i); return w > 3.4 && Math.abs((vxy[k * 2] - vxy[i * 2]) * nx + (vxy[k * 2 + 1] - vxy[i * 2 + 1]) * nz) * 0.01 >= 0.96 * w; }; let p0 = m, p1 = m, n = 1; while (n < 9 && !side(prev(p0))) { p0 = prev(p0); n++; } while (n < 9 && !side(next(p1))) { p1 = next(p1); n++; }
    if (n > 8 || prev(p0) === next(p1)) continue; let wide = 0; for (let i = p0, k = 0; k < n; i = next(i), k++) wide += len(i); if (wide < 4.4) continue; // walls beside a neighbor are drawn too, without windows, so nothing gapes
    let above = false; for (let k = q + 1; k < bp0[b + 1] && !above; k++) if (a.pz1[k] - a.pz0[k] > 20) for (let i = rv0[pr0[k]]; i < rv0[pr0[k] + 1]; i++) if ((vxy[i * 2] * 0.01 - x) * nx + (vxy[i * 2 + 1] * 0.01 - z) * nz > -2.8) above = true; if (above) continue; // a block that stands on its front would stay behind
    let free = 7; for (const t of [0.15, 0.5, 0.85]) for (let d = 0.25; d < free; d += 0.25) { const X = Math.floor((c + x + dx * l * t + nx * d) * 2), Z = Math.floor((c + z + dz * l * t + nz * d) * 2); if (X < 0 || Z < 0 || X >= size * 2 || Z >= size * 2) { const o = border(c + x + dx * l * t + nx * d, c + z + dz * l * t + nz * d); if (o < 0) break; if (o) free = d; continue; } const k = cls[Z * 512 + X]; if (k >= C.STREET && k <= C.SIDEWALK || k === C.TRAIL) free = d; }
    // The same for a door that stands high, without a porch: its stairs would lie in a slot of the wall.
    const deep = up ? 0.85 : p.porch === 'wide' ? 2 : p.porch === 'piers' ? 1.85 : 1.5, short = up ? deep + (Math.ceil(p.base! / 0.2 - 0.15) - 1) * 0.25 + 0.1 - free : deep + Math.max(0, Math.ceil((p.base ?? 0.9) / 0.17) - 1) * STOOP.tread + 0.15 - free; if (short < 0.3) continue;
    const by = Math.min(short, up ? 1.9 : deep + 0.6), o = proof[q] * 8;
    if (o >= 0 && a.roof && a.roof[o + 7] >= 0) { const along = nx * Math.cos(a.roof[o + 2]) - nz * Math.sin(a.roof[o + 2]); if (Math.abs(along) < 0.8) continue; a.roof[o + 7] = Math.max(0, a.roof[o + 7] - by / 2); a.roof[o + 6] -= Math.sign(along) * by / 2; }
    for (let i = p0, k = 0; k <= n; i = next(i), k++) { vxy[i * 2] -= Math.round(nx * by * 100); vxy[i * 2 + 1] -= Math.round(nz * by * 100); }
  }
}
export function settle(a: Pack['a'], size: number) {
  const n = a.bstyle?.length ?? 0, yard = new Uint8Array(n).fill(255), { bp0, pr0, rv0, vxy, vf } = a, cls = a.cls as Uint8Array | undefined, c = size / 2;
  const border = borderOf(a, size); a.byard = yard; if (cls && vf) withdraw(a, size, cls, border);
  roundCorner(a);
  if (cls) {
    // Which houses reach into a square of 8 m: another one before the door takes the room as a sidewalk does, see `taken` in houseTrim.ts.
    const N = Math.ceil(size / 8), near: Float32Array[][] = [], rings: Float32Array[] = [];
    for (let b = 0; b < n; b++) {
      const r = Float32Array.from(vxy.subarray(rv0[pr0[bp0[b]]] * 2, rv0[pr0[bp0[b]] + 1] * 2), (v) => v * 0.01); rings.push(r); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); z0 = Math.min(z0, r[i + 1]); z1 = Math.max(z1, r[i + 1]); }
      for (let j = Math.max(0, Math.floor((z0 + c) / 8)); j <= Math.min(N - 1, Math.floor((z1 + c) / 8)); j++) for (let i = Math.max(0, Math.floor((x0 + c) / 8)); i <= Math.min(N - 1, Math.floor((x1 + c) / 8)); i++) (near[j * N + i] ??= []).push(r);
    }
    GROUND.set(a, (x, z) => { const X = x + c, Z = z + c; if (X < 0 || Z < 0 || X >= size || Z >= size) return border(X, Z) !== LIES.FREE || !!near[Math.min(N - 1, Math.max(0, Math.floor(Z / 8))) * N + Math.min(N - 1, Math.max(0, Math.floor(X / 8)))]?.some((r) => inRing(r, x, z)); const k = cls[Math.floor(Z * 2) * 512 + Math.floor(X * 2)]; return k >= C.STREET && k <= C.SIDEWALK || !!near[Math.floor(Z / 8) * N + Math.floor(X / 8)]?.some((r) => inRing(r, x, z)); });
    carDoors(a, size, (x, z, me) => !!near[Math.floor(z / 8) * N + Math.floor(x / 8)]?.some((r) => r !== me && inRing(r, x - c, z - c)), rings);
  }
  if (cls) for (let b = 0; b < n; b++) for (let s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], i = s; i < e; i++) {
    if ((vf[i] & 7) !== 6) continue;
    const j = i + 1 < e ? i + 1 : s, ax = c + vxy[i * 2] * 0.01, az = c + vxy[i * 2 + 1] * 0.01, dx = c + vxy[j * 2] * 0.01 - ax, dz = c + vxy[j * 2 + 1] * 0.01 - az, l = Math.hypot(dx, dz) || 1;
    // Across the edge of the block the ground is known only before the houses of the list in border.ts. Elsewhere nobody builds steps (houseTrim.ts): 0 stands for that, and the door goes down to the ground.
    if ([0.15, 0.5, 0.85].some((t) => { const x = ax + dx * t, z = az + dz * t; return (x < 0 || z < 0 || x > size || z > size) && border(x - (dz / l) * 0.1, z + (dx / l) * 0.1) < 0; })) { yard[b] = 0; continue; }
    for (const t of [0.15, 0.5, 0.85]) for (let d = 0.5; d < 7; d += 0.25) {
      const x = ax + dx * t - (dz / l) * d, z = az + dz * t + (dx / l) * d;
      if (x < 0 || z < 0 || x >= size || z >= size) { const o = border(x, z); if (o < 0) break; if (o === LIES.PAVED) { yard[b] = Math.min(yard[b], d * 10); break; } continue; }
      const k = cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)];
      if (k >= C.STREET && k <= C.SIDEWALK || k === C.TRAIL) { yard[b] = Math.min(yard[b], d * 10); break; }
    }
  }
  if (cls) { // new houses that no alley, drive or lot reaches from behind or beside keep their car in the front. What lies across the edge of the block nobody knows, and those have none
    const drive = new Uint8Array(n); (a as Record<string, unknown>).bdrive = drive;
    for (let b = 0; b < n; b++) {
      if (!(a.byear?.[b] >= 178) || a.bstyle[b] < STYLE.FRAME || a.bstyle[b] > STYLE.MODERN || a.bflag[b] & 21 || pageOf(a, b)) continue;
      const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let k = -1; for (let i = s; i < e; i++) if ((vf[i] & 7) === 6) k = k < 0 ? i : -2; if (k < 0) continue;
      const j = k + 1 < e ? k + 1 : s, dx = (vxy[j * 2] - vxy[k * 2]) * 0.01, dz = (vxy[j * 2 + 1] - vxy[k * 2 + 1]) * 0.01, l = Math.hypot(dx, dz), x = vxy[k * 2] * 0.01 + dx / 2 + c, z = vxy[k * 2 + 1] * 0.01 + dz / 2 + c, nx = -dz / l, nz = dx / l; if (l < 5 || l > 9.2) continue;
      const at = (d: number, t: number) => { const X = Math.floor((x + nx * d + nz * t) * 2), Z = Math.floor((z + nz * d - nx * t) * 2); return X < 0 || Z < 0 || X > 511 || Z > 511 ? C.ALLEY : cls[Z * 512 + X]; }; let way = false;
      for (let d = 2; d < 48 && !way; d++) for (let t = -26; t < 27 && !way; t += 2) { const q = at(-d, t); way = q === C.ALLEY || q === C.SERVICE || q === C.PARKING; }
      let far = 0; for (let d = 0.5; d < 12.5 && !far; d += 0.5) { const q = at(d, 0); if (q === C.STREET || q === C.PARKING || q === C.SERVICE || q === C.ALLEY) far = d; }
      if (!way && far > 2) drive[b] = 1;
    }
  }
  openCourts(a, size, (b) => { const p = pageOf(a, b); return !p ? 0 : p.door !== undefined || p.porch && p.porch !== 'none' ? 2 : 1; }, (b) => { const p = pageOf(a, b); return !!p && (p.base !== undefined || !!p.shop || !!p.type); });
}

export function lookOf(a: Pack['a'], b: number): Look {
  const st = a.bstyle[b], seed = a.bseed[b], row = a.brow?.[b] ?? mix(seed) & 0xffff, tone = a.btone?.[b] ?? 0, y = a.byear?.[b] ? a.byear[b] + 1800 : 0, r = (k: number) => dice(row, k), shop = !!(a.bflag[b] & 1), pitched = a.proof[a.bp0[b]] >= 0;
  // Without a year: what the style mostly is.
  const era = y || (st === STYLE.STORE || st === STYLE.COURTYARD ? 1915 : st === STYLE.MODERN ? 2002 : 1888 + Math.floor(r(1) * 34)), yard = (a.byard?.[b] ?? 255) / 10;
  const L: Look = { style: st, seed, row, year: (a.bhome?.[b] ?? 0) & 512 ? 0 : y, b0: BASE[st] ?? 0, win: WIN.TALL, head: HEAD.STONE, trim: 0, frame: 0, metal: 0, top: TOP.COPING, mark: 0, orn: 0, bay: 0, porch: 0, door: [0.16, 0.84, 0.5, 0.84, 0.16][row % 5], trade: (a.btrade?.[b] ?? 0) & 31, open: shop, era, yard, flats: 0, cellar: 0, inside: false, beside: 0, unit: 0, round: false, type: 0 }, tenants = ((a.btrade?.[b] ?? 0) >> 5) & 3, made = !!(a.bflag[b] & 16);
  const of = (k: number, ...v: number[]) => v[Math.floor(r(k) * v.length)], rec = a.bhome?.[b] ?? 0;
  if (rec && st !== STYLE.GARAGE) { L.flats = rec & 15; L.cellar = (rec >> 4) & 7; if (rec & 256) L.closed = !!(rec & 128); }
  L.metal = of(2, 0, 0, 1, 2, 2, 3, 0);
  if (st === STYLE.BRICK || st === STYLE.STORE) {
    const red = tone % 9 < 4 || tone % 9 === 5;
    if (era < 1903) {
      L.b0 = [1.05, 1.2, 1.5, 1.35, 0.9][Math.floor(r(3) * 5)];
      L.head = of(4, HEAD.HOOD, HEAD.HOOD, HEAD.ARCH, HEAD.ARCH, HEAD.ROUND, HEAD.STONE); L.trim = of(5, 0, 0, 0, 1, 7, 2); L.frame = of(6, 0, 0, 1, 2, 3, 6);
      L.top = r(7) < 0.1 && !shop ? TOP.MANSARD : r(7) < 0.8 ? TOP.METAL : TOP.GABLE; L.mark = L.top === TOP.METAL ? MARK.FRIEZE : MARK.CORBEL; if (r(8) < 0.55) L.mark |= MARK.BELT;
      L.bay = r(9) < 0.62 ? (r(10) < 0.2 ? 3 : 1) : 0;
    } else if (era < 1935) {
      L.b0 = [1.05, 0.9, 1.2, 0.75][Math.floor(r(3) * 4)];
      L.win = of(4, WIN.TRIPLE, WIN.TRIPLE, WIN.PAIR, WIN.PAIR, WIN.TALL); L.head = red ? of(5, HEAD.STONE, HEAD.BRICK, HEAD.FULL) : of(5, HEAD.STONE, HEAD.BRICK, HEAD.BRICK); L.trim = of(6, 0, 0, 2, 1); L.frame = of(8, 1, 1, 0, 4, 2);
      L.top = of(7, TOP.STEP, TOP.PIERS, TOP.PIERS, TOP.CURVE, TOP.GABLE, TOP.STONE, TOP.PIERS, TOP.COPING); L.mark = L.top === TOP.STONE ? MARK.BAND : of(9, 0, MARK.CORBEL, MARK.BAND); if (r(10) < 0.3) L.mark |= MARK.BELT;
      L.bay = r(11) < 0.3 ? 2 : r(11) < 0.62 ? 1 : 0; L.orn = L.top === TOP.STONE ? of(14, 0, 2) : of(14, 0, 1, 1, 2, 3);
    } else { L.b0 = r(3) < 0.5 ? 0.3 : 0.6; L.win = of(4, WIN.SLIDER, WIN.PAIR, WIN.SLIDER); L.head = HEAD.NONE; L.trim = of(5, 1, 0); L.frame = of(6, 5, 1, 7); }
    if (era < 1935 && L.b0 >= 1.05) L.mark |= MARK.GARDEN;
    if (r(12) < 0.4) L.mark |= MARK.ROUGH;
    if (st === STYLE.STORE) { L.b0 = 0; if (r(13) < 0.35) L.win = WIN.TRIPLE; if (L.mark & MARK.GARDEN) L.mark ^= MARK.GARDEN; }
  } else if (st === STYLE.GREYSTONE) {
    L.b0 = [1.35, 1.5, 1.65, 1.2][Math.floor(r(3) * 4)];
    L.win = of(4, WIN.TALL, WIN.TALL, WIN.TRIPLE); L.head = of(5, HEAD.FULL, HEAD.STONE, HEAD.ROUND, HEAD.STONE); L.trim = 2; L.frame = of(6, 0, 0, 1, 3, 2);
    L.top = of(7, TOP.STONE, TOP.METAL, TOP.STONE, TOP.CURVE, TOP.GABLE, TOP.MANSARD); L.mark = MARK.GARDEN | MARK.ROUGH | (L.top === TOP.METAL ? MARK.FRIEZE : MARK.BAND) | (r(8) < 0.7 ? MARK.BELT : 0);
    L.bay = r(9) < 0.8 ? (r(10) < 0.25 ? 3 : 1) : 0;
  } else if (st === STYLE.FRAME) {
    L.b0 = [0.75, 0.9, 1.2, 0.6][Math.floor(r(3) * 4)]; L.head = HEAD.WOOD; L.trim = of(4, 4, 4, 4, 2, 5); L.frame = of(5, 1, 1, 0, 3); L.win = r(6) < 0.25 ? WIN.PAIR : r(6) < 0.4 ? WIN.SMALL : WIN.TALL;
    L.top = pitched ? TOP.COPING : TOP.METAL; if (!pitched) L.mark = MARK.FRIEZE; L.bay = r(7) < 0.16 ? 2 : 0; if (L.b0 >= 1.05) L.mark |= MARK.GARDEN;
  } else if (st === STYLE.COURTYARD) {
    L.win = era > 1945 ? WIN.SLIDER : of(4, WIN.PAIR, WIN.TRIPLE, WIN.TALL, WIN.SMALL); L.head = era > 1945 ? HEAD.NONE : of(5, HEAD.STONE, HEAD.BRICK, HEAD.FULL); L.trim = of(6, 0, 0, 2, 1); L.frame = of(7, 1, 0, 1, 4);
    if (era > 1945) L.b0 = 0.3; else { L.top = of(8, TOP.STONE, TOP.PIERS, TOP.PIERS, TOP.STEP, TOP.CURVE); L.mark = MARK.BAND | (r(9) < 0.4 ? MARK.BELT : 0) | (r(10) < 0.25 ? MARK.QUOINS : 0) | MARK.GARDEN | MARK.ROUGH; L.bay = r(11) < 0.72 ? 1 : 0; L.orn = of(12, 0, 2, 2, 1); }
  } else if (st === STYLE.MODERN) {
    const t = tone % 11, brick = t === 0 || t === 1 || t === 2 || t === 5 || t === 7 || t === 9 || t === 10;
    L.b0 = brick ? [0.15, 0.6, 0.9, 1.05][Math.floor(r(3) * 4)] : 0.15; if (shop) L.b0 = 0;
    L.win = brick ? of(4, WIN.PAIR, WIN.TRIPLE, WIN.FRENCH, WIN.TALL) : of(4, WIN.WIDE, WIN.WIDE, WIN.FRENCH); L.head = brick ? of(5, HEAD.FULL, HEAD.STONE, HEAD.STONE, HEAD.HOOD) : HEAD.NONE; L.trim = brick ? of(6, 0, 0, 2) : of(6, 5, 1, 5); L.frame = brick ? of(7, 0, 0, 1, 7) : of(7, 0, 0, 7);
    if (brick) { L.top = of(8, TOP.STONE, TOP.CURVE, TOP.GABLE, TOP.STEP, TOP.STONE); L.mark = MARK.BAND | (r(9) < 0.6 ? MARK.BELT : 0) | (r(10) < 0.35 ? MARK.QUOINS : 0) | (r(11) < 0.4 ? MARK.ROUGH : 0); L.bay = r(12) < 0.4 ? (r(13) < 0.5 ? 1 : 2) : 0; }
    if (brick && era >= 2016) { // plainer now: wide black windows, a stone band, a straight edge
      L.win = of(4, WIN.WIDE, WIN.TRIPLE, WIN.PAIR, WIN.FRENCH); L.head = of(5, HEAD.FULL, HEAD.STONE, HEAD.NONE); L.frame = of(7, 0, 0, 7); L.top = of(8, TOP.STONE, TOP.COPING, TOP.COPING); L.mark = MARK.BAND | (r(9) < 0.5 ? MARK.BELT : 0); if (L.bay === 1) L.bay = 2;
    }
    else L.bay = r(12) < 0.3 ? 2 : 0;
  } else if (st === STYLE.INDUSTRIAL) { L.win = WIN.STEEL; L.head = r(4) < 0.4 ? HEAD.ARCH : HEAD.BRICK; L.trim = 1; L.frame = of(5, 2, 5, 0, 3); L.mark = MARK.CORBEL; L.top = r(6) < 0.3 ? TOP.STEP : TOP.COPING; }
  else if (st === STYLE.CIVIC) { L.win = L.trade === PUBLIC.FIRE ? WIN.SMALL : WIN.TRIPLE; L.head = HEAD.FULL; L.frame = of(5, 1, 4, 0); L.top = TOP.STONE; L.mark = MARK.BAND | MARK.BELT | MARK.QUOINS | MARK.ROUGH; }
  else if (st === STYLE.TOWER_OLD) { L.win = of(4, WIN.TALL, WIN.PAIR); L.trim = of(5, 0, 2, 0); L.frame = of(6, 0, 1, 2); L.top = TOP.STONE; L.mark = MARK.BAND | MARK.ROUGH | (r(9) < 0.5 ? MARK.QUOINS : 0); }
  else if (st === STYLE.TOWER_CONCRETE || st === STYLE.TOWER_GLASS) { if (st === STYLE.TOWER_GLASS || ((seed & 255) * 0.37) % 1 < 0.6) L.mark = MARK.OPEN; }
  else if (st === STYLE.CHURCH) { L.door = 0.5; L.trim = of(5, 0, 0, 1); L.head = HEAD.ROUND; L.mark = MARK.CORBEL | MARK.ROUGH; if (!pitched) L.top = TOP.GABLE; }
  else if (st === STYLE.GARAGE) { L.win = (rec & 3) === 2 ? 0 : (rec & 3) === 1 ? 1 + (seed & 1) : Math.floor(r(4) * 3); L.frame = Math.floor(dice(seed, 5) * 8); }
  if (era < 1960 && st <= STYLE.STORE) L.mark |= MARK.OLD;
  if ((st === STYLE.STORE || st === STYLE.BRICK && shop || st === STYLE.INDUSTRIAL) && dice(seed, 14) < 0.4) L.mark |= MARK.AD;
  if (made) { // the module that hung things on it knows it like this
    L.b0 = BASE[st] ?? 0; L.bay = 0; L.orn = 0; L.door = 0.2 + 0.15 * ((seed & 255) % 5); L.win = st >= STYLE.BRICK && st <= STYLE.STORE ? WIN.TALL : L.win; L.mark &= ~(MARK.GARDEN | MARK.AD);
    if (L.top !== TOP.COPING && L.top !== TOP.METAL) { L.top = TOP.STONE; L.mark = (L.mark & ~3) | MARK.BAND; }
  }
  if (shop && !made && (st === STYLE.BIGBOX || st === STYLE.INDUSTRIAL) && (tenants ? tenants < 3 : r(20) < 0.6)) { L.open = false; L.b0 = 0; }
  if (shop) L.b0 = 0;
  // Before the door, as deep as the yard allows.
  const p = r(40), W = PORCH;
  if (!shop && !made) {
    if (st === STYLE.FRAME) L.porch = era > 1945 ? (p < 0.4 ? W.HOOD : 0) : yard > 4.6 && !L.bay && p < 0.36 ? W.WIDE : yard > 4.6 && p < 0.42 ? W.STACK : p < 0.8 ? W.POSTS : p < 0.9 ? W.HOOD : 0;
    else if (st === STYLE.BRICK && era > 1945) L.porch = p < 0.35 ? W.SLAB : p < 0.5 ? W.AWNING : 0;
    else if (st === STYLE.BRICK && era >= 1903) L.porch = yard > 4.6 && p < 0.46 ? W.PIERS : yard > 4.6 && !L.bay && p < 0.56 ? W.STACK : p < 0.66 ? W.HOOD : p < 0.74 ? W.AWNING : 0;
    else if (st === STYLE.BRICK) L.porch = yard > 4.6 && !L.bay && p < 0.07 ? W.STACK : p < 0.24 ? W.HOOD : p < 0.31 ? W.AWNING : 0;
    else if (st === STYLE.GREYSTONE) L.porch = yard > 4.6 && p < 0.2 ? W.PIERS : p < 0.28 ? W.HOOD : p < 0.34 ? W.AWNING : 0;
    else if (st === STYLE.COURTYARD) L.porch = era > 1945 ? (p < 0.6 ? W.SLAB : W.AWNING) : p < 0.4 ? W.AWNING : p < 0.5 ? W.SLAB : 0;
    else if (st === STYLE.MODERN) L.porch = p < 0.3 ? W.SLAB : p < 0.38 ? W.AWNING : 0;
    else if (st === STYLE.TOWER_OLD) L.porch = p < 0.65 ? W.CANOPY : W.SLAB;
    else if (st === STYLE.TOWER_CONCRETE) L.porch = p < 0.3 ? W.CANOPY : W.SLAB;
    else if (st === STYLE.TOWER_GLASS) L.porch = W.SLAB;
  }
  L.court = !!courtOf(a, b); if (L.court) L.door = 0.5;
  const page = pageOf(a, b), tower = st === STYLE.TOWER_CONCRETE;
  if (!page && !made && SHARES[st === STYLE.STORE ? STYLE.BRICK : st]) decade(L, r, pitched, shop, tone > 255 && tone < 296);
  if (!page && !made && st === STYLE.INDUSTRIAL && era < 1946) { L.mill = true; if (L.top === TOP.COPING) L.top = TOP.PIERS; }
  if (stands(a, b)) { L.b0 = 2.25; L.bay = L.porch = L.orn = 0; L.mark = (L.mark & 3) | MARK.ROUGH; if (L.trim === 3 || L.trim > 4) L.trim = 1; storey(L, 4, a, b); } // over the cars, see court.ts
  // Two flats, two doors side by side, or one door for all of them. A page has seen its door.
  L.twin = !page && !shop && !made && (L.flats === 2 ? r(42) < 0.5 : L.flats === 3 && r(42) < 0.2) && st >= STYLE.FRAME && st <= STYLE.GREYSTONE;
  // Schools and other public buildings mostly stand free: then every wall is a front. Classrooms are high and have a row of tall windows.
  if (st === STYLE.CIVIC && !made && L.trade !== PUBLIC.FIRE && joined(a, b) < 6) {
    L.round = true;
    if (L.trade === PUBLIC.SCHOOL) {
      if (L.open) { L.open = false; L.b0 = BASE[STYLE.CIVIC]; } // the map has a kitchen or an office in it, but no shop
      const H = heightOf(a, b) - 0.8, n = a.bfl?.[b] ?? 0, high = H - L.b0;
      if (r(21) < 0.6 && era < 1965) L.win = WIN.WIDE; // which are classrooms on a public building
      L.head = of(22, HEAD.FULL, HEAD.STONE, HEAD.ARCH, HEAD.FULL); L.trim = of(23, 0, 0, 2, 1); L.mark = (L.mark & ~MARK.QUOINS) | (r(24) < 0.3 ? MARK.QUOINS : 0);
      if (high > 3) storey(L, n > 0 && high / n > 3.2 && high / n < 5.8 ? n : Math.max(1, Math.round(high / 4.3)), a, b);
    }
  }
  const rises = !made && !shop && !!risesOf(st, era) && !(page && st === STYLE.FRAME && era >= 1980); // pages of new wooden houses were written before those had a share
  if (rises) { const n = a.bfl?.[b] ?? 0, H = heightOf(a, b) - (page || st !== STYLE.FRAME ? 0.8 : 0.4), least = page ? 2.75 : 2.55; while (n > 0 && L.b0 > 0.6 && (H - L.b0) / n < least) L.b0 -= 0.15; } // every storey keeps its height
  if (!page && !made && !pitched && !L.court && !stands(a, b) && era > 1945 && (tower || st === STYLE.MODERN || st === STYLE.COURTYARD || (st === STYLE.BRICK || st === STYLE.STORE) && era < 1985)) {
    let front = 0; for (let s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1], i = s; i < e; i++) if ((a.vf[i] & 3) === 2 && !(a.vf[i] & 8)) { const j = i + 1 < e ? i + 1 : s; front = Math.max(front, Math.hypot(a.vxy[j * 2] - a.vxy[i * 2], a.vxy[j * 2 + 1] - a.vxy[i * 2 + 1]) * 0.01); }
    L.type = typeOf({ modern: st === STYLE.MODERN, tower, flats: st === STYLE.COURTYARD || st === STYLE.BRICK, era, front, floors: floors(L, L.open, a.bfl?.[b] ?? 0, heightOf(a, b)).n, shop }, r(50));
    if (era < 1985 && st !== STYLE.MODERN && !tower) { // plain walls: nobody built arches, cornices and quoins then
      L.win = r(4) < 0.38 ? WIN.WIDE : r(4) < 0.7 ? WIN.SLIDER : WIN.PAIR; if (L.head !== HEAD.NONE) L.head = HEAD.BRICK; L.top = TOP.COPING; L.mark &= ~(MARK.FRIEZE | MARK.BAND | MARK.QUOINS | MARK.BELT); L.bay = 0; L.orn = 0; if (L.trim !== 1 && L.trim !== 4) L.trim = 0;
    }
    if (L.type) { L.bay = 0; L.plan = undefined; if (st < STYLE.MODERN) L.head = HEAD.BRICK; if (front > 13) L.porch = L.porch === W.AWNING ? W.AWNING : W.SLAB; }
  }
  if (!page && !made && !shop && era >= 1978 && st <= STYLE.MODERN && st !== STYLE.COURTYARD) { const p = paired(a, b); if (p) { L.door = p > 0 ? 0.84 : 0.16; L.twin = false; } }
  if ((a as Record<string, unknown>).bdrive && ((a as Record<string, unknown>).bdrive as Uint8Array)[b] && !shop && !made && era >= 1978 && L.plan && !L.type && heightOf(a, b) > 5.6) {
    L.drive = true; L.plan |= PLAN.CAPS; L.twin = false; L.bay = 0; L.seen = undefined; L.b0 = Math.min(L.b0, 0.6); L.mark &= ~MARK.GARDEN; if (L.door === 0.5) L.door = row & 1 ? 0.84 : 0.16; if (L.porch !== W.AWNING && L.porch !== W.HOOD) L.porch = W.NONE;
  }
  if (!page && !made && era >= 2009 && L.top === TOP.MANSARD) L.top = TOP.STONE;
  if (page) bookish(L, page, a, b);
  const nook = ((a as Record<string, unknown>).bnook as Int8Array | undefined)?.[b]; if (nook && !shop && !made && page?.bay !== 'none') { L.nook = L.seen = true; if (!L.bay) L.bay = 1; if (nook < 2) L.door = nook > 0 ? 0.16 : 0.84; if (L.porch === W.WIDE || L.porch === W.STACK) L.porch = W.POSTS; if (L.drive) { L.drive = undefined; L.plan! &= ~PLAN.CAPS; } }
  if (page?.bay === 'turret' && pitched && !made) { L.tower = true; const o = beside(a, b); if (o >= 0) { L.towerOn = o; L.bay = 0; L.nook = false; L.seen = true; } } // under a gable stands a round tower with a pointed roof
  if (L.top === TOP.METAL && (L.mark & 3) === MARK.FRIEZE && era >= 1903 && !made && st <= STYLE.COURTYARD) L.mark = (L.mark & ~3) | (st === STYLE.FRAME ? 0 : MARK.CORBEL); // the broad painted frieze under it was over by then
  L.type = based(a, b, L.type);
  if (page?.floors && !L.open && L.unit < 2.6) while (L.b0 > 0.3 && L.unit < 2.6) { L.b0 -= 0.15; storey(L, page.floors, a, b); } // the survey leaves no room for such a high ground floor
  L.b0 = Math.min(L.b0, 2.25); // more does not fit into the numbers a wall carries
  if (!page && st === STYLE.MODERN && era < 2006 && L.head === HEAD.NONE) L.b0 = Math.min(L.b0, 0.9);
  // Steps end before the sidewalk. Where there is no room for so many, an old house and one whose height a photo shows have theirs inside, others stand lower. See houseTrim.ts.
  if (!made && !L.open && st >= STYLE.FRAME && st <= STYLE.MODERN && L.b0 > 0.4) {
    const most = climb(room(a, b, L)) + 0.03;
    const seen = page?.base !== undefined;
    if (most < L.b0 && !(seen && yard === 0 && st === STYLE.MODERN)) { if (most > L.b0 - (seen && st !== STYLE.MODERN ? 0.1 : 0.32) && most > 0.4) L.b0 = Math.round((most - (seen ? 0 : 0.07)) / 0.15) * 0.15; else if (st !== STYLE.MODERN && (rises || seen)) { L.b0 = Math.min(L.b0, seen ? 2.1 : 1.5); L.beside = most > 0.2 && L.b0 > 0.8 ? along(a, b, L) : 0; L.inside = !L.beside; } else L.b0 = most > 0.4 ? Math.floor(most / 0.15) * 0.15 : 0.15; }
  } else if (made && !L.open && st >= STYLE.FRAME && st <= STYLE.STORE && L.b0 > 0.4) L.inside = climb(room(a, b, L)) < L.b0 - 0.2; // what hangs on it knows how high the door is, so only the steps can give way
  else if (!made && st > STYLE.MODERN && L.b0 > 0.15 && yard < 3.4 && !(yard === 0 && page?.base !== undefined)) { // big buildings, some of which have a block around the entrance
    const most = yard < STOOP.landing + 0.45 ? 0.15 : yard < STOOP.landing + 3.6 * STOOP.tread ? 0.6 : 0.9;
    L.b0 = Math.min(L.b0, Math.max(most, page?.base !== undefined ? Math.floor(climb(yard - 0.2) / 0.15) * 0.15 : 0));
  }
  if (page && !page.marks && rises && L.b0 >= 1.05 && era <= 1945) L.mark |= MARK.GARDEN; else if (L.b0 < 1.05 && st <= STYLE.MODERN && !page?.marks) L.mark &= ~MARK.GARDEN; // windows of a flat half under the ground
  if (!page && st === STYLE.MODERN && era < 2006 && L.head === HEAD.NONE) L.mark |= MARK.GARDEN; // on such a front it says that there are no boards of cedar, which came later
  return L;
}

/** How many storeys a block has that stands on another one, if a page has said how many the whole has: those up to its top less those under it. They are counted from the ground floor, over shops from the top of the shop. */
export const storeysOver = (L: Look, lo: number, hi: number) => { const foot = L.open ? SHOP_H : L.b0, n = Math.round((lo - foot) / L.unit), under = !L.open ? n : lo - foot < L.unit * 0.6 + 0.2 ? 0 : Math.max(1, n); /* the same strip as in `floors` */ return Math.max(1, Math.round((hi - foot - 0.8) / L.unit) - under); };

/** The floors as they are drawn: how many, how high each, and how many steps of 0.4 m of wall are left over them for the cornice. H goes from
 *  the ground to the top of the wall. The recorded number counts unless it makes floors implausibly tall or low. Walls, steps, porches and the
 *  shader all follow this, or a flight of stairs would lead to a window. */
export function floors(L: Look, shop: boolean, rec: number, H: number, flat = true): { n: number; h: number; x: number } {
  const st = L.style, top = st === STYLE.FRAME ? 0.4 : 0.8, tall = st === STYLE.INDUSTRIAL || st === STYLE.CIVIC || st === STYLE.BIGBOX ? 5.4 : 4.3;
  if (st === STYLE.CHURCH) return { n: 1, h: Math.max(4, H - L.b0 - 1.4), x: 0 };
  if (L.unit > 0) { const w = Math.max(2, shop ? H - SHOP_H - top : H - L.b0 - top), m = shop && H - SHOP_H - top < L.unit * 0.6 ? 0 : Math.min(60, Math.max(shop && w < 2.3 ? 0 : 1, Math.round(w / L.unit))); /* a strip of wall over the shops under a higher block has no windows */ return { n: m + (shop ? 1 : 0), h: Math.max(2.2, w / Math.max(1, m)), x: 0 }; }
  const h = shop ? H - SHOP_H - top : Math.max(2, H - L.b0 - top), n = Math.max(1, rec) - (shop ? 1 : 0);
  let u = h / Math.max(1, n) > tall ? Math.max(1, Math.round(h / (tall - 0.9))) : h / Math.max(1, n) < 2.45 ? Math.max(1, Math.floor(h / 2.7)) : Math.max(1, n);
  if (shop && h < 2.3) u = 0;
  u = Math.min(u, 60);
  if (!u) return { n: 1, h: Math.max(2.2, h), x: 0 };
  const spare = (h / u - 3.45) * u, x = flat && spare > 0 && (st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.STORE || st === STYLE.COURTYARD || st === STYLE.MODERN) ? Math.min(3, Math.floor((spare * 0.55) / 0.4 + 0.25)) : 0;
  return { n: u + (shop ? 1 : 0), h: Math.max(2.2, (h - x * 0.4) / u), x };
}

/** Is the front door of such a building a big one, with two leaves and stone around it? The shader asks the same. */
export const grand = (st: number, L: number, type = 0) => (st === STYLE.COURTYARD && !type || type > 0) && L > (type ? LOBBY_FROM : 3) || st >= STYLE.CIVIC && st <= STYLE.TOWER_GLASS;
/** A bay: its middle along the front, width and depth, 1 with slanted sides, 2 square, 3 slanted with a pointed roof, 4 the block around the entrance of a big building, 5 a box from the second floor on (late.ts). */
export interface Bay { u: number; w: number; d: number; kind: number }
/** How a front is laid out: bays take stretches of it, doors and windows share what is left. */
export interface Front { bays: Bay[]; doors: number[]; /** How many equal stretches a long front repeats. */ n: number }
export function frontOf(k: Look, L: number, lv: number, shop: boolean, door: boolean): Front {
  const st = k.style, home = st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.FRAME || st === STYLE.MODERN || st === STYLE.STORE || st === STYLE.COURTYARD, deep = k.plan && !k.bay && L > 26 && st === STYLE.COURTYARD ? 1 + (k.row & 1) : k.bay, /* so long a wall is never flat */ some = home && !!deep && (lv >= 2 || !!k.nook) && lv <= 7;
  if ((door || st === STYLE.BIGBOX && L > 24) && !shop && L > 7 && (st === STYLE.BIGBOX || st === STYLE.CIVIC && k.trade !== PUBLIC.FIRE || st === STYLE.INDUSTRIAL && k.trade)) {
    const w = st === STYLE.CIVIC ? Math.min(7.4, L * 0.6) : Math.min(10, L * 0.55), u = L / 2 + (st === STYLE.CIVIC ? 0 : (dice(k.row, 34) - 0.5) * Math.max(0, L - w - 2) * 0.7);
    return { bays: [{ u, w, d: 0.5, kind: 4 }], doors: [], n: 1 };
  }
  if (k.type) return lateFront(k.type, L, lv, shop, door, k.door, dice(k.row, 51));
  if (L < 13.5) {
    if (k.court && some && !door && !shop && L > 5.4 && lv <= 5) { const w = Math.min(k.bay === 2 ? 5 : 5.8, L - 1.5); return { bays: [{ u: L / 2, w, d: k.bay === 2 ? 0.5 : 0.85, kind: k.bay === 2 ? 2 : 1 }], doors: [], n: 1 }; } // the sun rooms at the end of a wing
    let bay: Bay | null = null;
    if (some && k.nook && !door && L > 2.6 && L < 6) { const w = Math.min(deep === 2 ? 3.4 : 3.2, L - 0.5); return { bays: [{ u: L / 2, w, d: deep === 2 ? 0.62 : 0.85, kind: deep }], doors: [], n: 1 }; }
    if (some && (L > 5.2 || k.nook && L > 4.3) && lv <= 5) {
      const w = Math.min(k.bay === 2 ? 3.4 : 3.2, L * 0.5), left = k.door > 0.5 || (k.door === 0.5 && (k.row & 1024) > 0), room = L - w - 0.35;
      if (room > (k.nook ? 1.7 : 2.2) || shop) bay = { u: shop ? L / 2 : left ? 0.35 + w / 2 : L - 0.35 - w / 2, w, d: k.bay === 2 ? 0.62 : 0.85, kind: k.bay };
    }
    const bays = bay ? [bay] : [];
    if (!door) return { bays, doors: [], n: 1 };
    if (bay && !shop) { const a = bay.u < L / 2 ? bay.u + bay.w / 2 : 0, b = bay.u < L / 2 ? L : bay.u - bay.w / 2, m = b - a; return { bays, doors: [a + (m > 5.2 ? (k.door > 0.5 ? m - 1.3 : 1.3) : m / 2)], n: 1 }; }
    { const e = k.twin && L > 5 ? 1.4 : 1.15; return { bays, doors: [Math.min(Math.max(L * k.door, e), L - e)], n: 1 }; }
  }
  // Long fronts repeat: an entrance between two bays every dozen metres, as the six-flats and corridor buildings do.
  const late = k.era > 1945, n = st === STYLE.CHURCH ? 1 : Math.max(1, Math.round(L / ((k.mill ? 38 : late ? 21 : 12) + 3.5 * dice(k.row, 31)))), S = L / n, bays: Bay[] = [], doors: number[] = [];
  if (some && !(st === STYLE.MODERN && k.win === WIN.WIDE && dice(k.row, 33) < 0.4)) {
    const one = st === STYLE.MODERN && late, w = one ? Math.min(4.2, S * 0.24) : Math.min(deep === 2 ? 3.4 : 3.2, S * 0.27), d = deep === 2 ? 0.62 : 0.85, side = S * (one ? 0.27 : 0.23);
    for (let s = 0; s < n; s++) bays.push({ u: s * S + side, w, d, kind: deep === 3 ? 1 : deep }, { u: (s + 1) * S - side, w, d, kind: deep === 3 ? 1 : deep });
  }
  if (door && !shop) for (let s = 0; s < n; s++) doors.push((s + 0.5) * S);
  return { bays, doors, n };
}

/** The long wall of a corner house on its side street is no front: its windows stand in columns some three metres apart, one narrow, one missing, and near the back a plain door on the level of the ground leads to the stair.
 *  Which column that is, counted from 1, 0 for none; null for a wall that is no such side. Only houses by rule that have a plan. The shader draws it (`flank`), houseTrim.ts lays a slab before it. */
export function flankOf(a: Pack['a'], b: number, i: number, K: Look, L: number, bays: Bay[]): { n: number; door: number } | null {
  const { bp0, pr0, rv0, vxy, vf } = a; if (!K.plan || pageOf(a, b) || K.open || K.style === STYLE.COURTYARD || (vf[i] & 15) !== 2 || L < 9 || L > 40) return null;
  const n = Math.max(2, Math.floor(L / 3.1)), s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let k = -1; for (let q = s; q < e; q++) if ((vf[q] & 7) === 6) k = q;
  if (i < s || i >= e || k < 0) return { n, door: 0 };
  const j = i + 1 < e ? i + 1 : s, m = k + 1 < e ? k + 1 : s, x = (vxy[k * 2] + vxy[m * 2]) / 2, z = (vxy[k * 2 + 1] + vxy[m * 2 + 1]) / 2, far = Math.hypot(vxy[j * 2] - x, vxy[j * 2 + 1] - z) > Math.hypot(vxy[i * 2] - x, vxy[i * 2 + 1] - z); // is its end the one at the back?
  for (const c of n > 3 && dice(K.row, 64) < 0.6 ? [1, 0, 2, 3] : [0, 1, 2]) { const q = far ? n - 1 - c : c; if (q >= 0 && q < n && (K.oriel || !bays.some((v) => Math.abs(v.u - ((q + 0.5) * L) / n) < v.w / 2 + 0.65))) return { n, door: q + 1 }; }
  return { n, door: 0 };
}

/** Where a garage door in a front L long is, whose entrance is at u: its middle and width, 0 wide if there is no room. The shader has the same (`car`). */
export const driveOf = (L: number, u: number) => { const room = Math.max(L - u, u) - 0.85, w = Math.min(2.7, room - 0.3); return { u: u + (L - u > u ? 1 : -1) * (0.85 + room / 2), w: w < 2.1 ? 0 : w }; };

/** Are there two doors side by side at u, one for each flat? Only where the front has room for them. */
export const twoDoors = (k: Look, L: number, lv: number, u: number) => { if (!k.twin || u <= 1.3 || L - u <= 1.3) return false; const F = frontOf(k, L, lv, false, true); return F.n === 1 && !F.bays.some((q) => Math.abs(q.u - u) < q.w / 2 + 1.25); };

/** How much of the front of a house the wall from corner i on is, if the front steps back: of all walls that look the same way to a street. 1 for one in one piece, and for the long side of a corner house.
 *  And whether the survey has a bay in the outline there: 0 none, 1 this wall is its middle, 3 one of its slanted sides, 2 it is somewhere else on this front. Last: is it the widest of them? */
export function partOf(a: Pack['a'], b: number, i: number): [number, number, boolean] {
  const { bp0, pr0, rv0, vxy, vf } = a, s = rv0[pr0[bp0[b]]], n = rv0[pr0[bp0[b]] + 1] - s; if (i < s || i >= s + n) return [1, 0, true];
  const w = (k: number) => { const q = s + (((k - s) % n) + n) % n, j = s + ((q - s + 1) % n), X = vxy[q * 2] * 0.01, Z = vxy[q * 2 + 1] * 0.01, x = vxy[j * 2] * 0.01 - X, z = vxy[j * 2 + 1] * 0.01 - Z, l = Math.hypot(x, z) || 1; return { x: x / l, z: z / l, l, X, Z, f: vf[q] }; }, me = w(i), dot = (o: typeof me, p: typeof me) => o.x * p.x + o.z * p.z;
  /** Is a wall the middle of a bay: beside it two slanted walls, or two short square ones with the front beyond them, and all of it behind? */
  const mid = (k: number) => { const m = w(k), p = w(k - 1), q = w(k + 1); if ((m.f & 7) !== 2 || m.l < 0.9 || m.l > 4.2) return false; const back = (X: number, Z: number) => -(X - m.X) * m.z + (Z - m.Z) * m.x, e = w(k + 2);
    if (back(p.X, p.Z) > -0.25 || back(e.X, e.Z) > -0.25) return false; const slant = [p, q].every((o) => dot(o, m) > 0.3 && dot(o, m) < 0.94 && o.l > 0.45 && o.l < 2.7), square = [p, q].every((o) => Math.abs(dot(o, m)) < 0.3 && o.l > 0.3 && o.l < 1.7) && (dot(w(k - 2), m) > 0.9 || dot(e, m) > 0.9); return slant || square; };
  let all = 0, most = 0, door = false, nook = 0; for (let q = s; q < s + n; q++) if ((vf[q] & 3) === 2) { const o = w(q); if (o.l > 1 && dot(o, me) > 0.95) { all += o.l; most = Math.max(most, o.l); door ||= !!(vf[q] & 4); if (mid(q)) nook = q === i ? 1 : nook || 2; } }
  if (!nook && (me.f & 7) === 2 && (mid(i - 1) || mid(i + 1)) && Math.abs(dot(me, w(mid(i - 1) ? i - 1 : i + 1))) > 0.3) return [1, 3, true];
  return [door && me.l < all * 0.88 ? me.l / all : 1, nook, me.l > most - 0.2];
}
/** Of a hundred fronts without a bay so many have 1, 2, 3 and 4 openings side by side: old and since 1980, single sashes, pairs, wider groups, under 6.5 m, 8 m and 9.5 m wide. Counted on 1,900 photos. */
const ROWS = [[[[5, 30, 57, 8], [3, 34, 55, 8], [0, 31, 56, 13]], [[10, 75, 12, 3], [14, 73, 8, 5], [11, 44, 30, 15]], [[17, 78, 5], [19, 71, 10], [29, 47, 14, 10]]], [[[4, 8, 72, 16], [1, 10, 66, 23], [3, 0, 39, 58]], [[20, 42, 38], [9, 39, 47, 5], [0, 25, 62, 13]], [[48, 42, 10], [39, 42, 19], [5, 70, 20, 5]]]];
/** The openings of a front as a photo counts them, in one byte for the shader in place of the plan. Bits 1 and 2 say what is over the door: nothing of its own (0: so many windows in even steps, wherever the door is), ONE narrow window beside
 *  wider ones, one like the others (EVEN), or two small ones (3). Bits 4, 8 and 64 say how many there are besides, with a door in the middle on each side of it; over the door 0 it is all of them. With a window over the door 64 means one wide
 *  group on the ground floor in place of single windows. Of two groups beside ONE the outer one is a single window. `L` is as long as the wall at hand, beside a bay what the bay leaves, `u` where its door is, `bays` those of the whole front, `lv` its floors.
 *  `part`: how much of a front that steps this wall is (`partOf`); then the `widest` one has the group, whether the door is in it or not, and the others a single window each; u < 0 is a wall without a door. 0: a long front that repeats. `nook`: where a bay of the outline is, see there. `under`: only the ground floor, under a bay that hangs from the second one. No wall wider than 2.2 m is ever left without a window (suite `rows`).
 *  Measured on 123 fronts: with one door a window stands over it, within 15 cm of its middle on 51 of 82, `triple 2` and `pair 2` with the door at one side are a group and a single window in 31 of 42, `pair 3` three pairs in 6 of 10, `tall 3` three in even steps in 17 of 21; new houses have the same row on the ground floor in 42 of 53, old ones in 26 of 50. */
export function rowOf(k: Look, L: number, u: number, bays: Bay[], lv: number, part = 1, nook = 0, under = false, widest = true): number {
  if (k.count === undefined || k.count > 7 || !part || k.court || part < 1 && k.style === STYLE.COURTYARD /* its wings were not counted */ || L < (part < 1 ? 1.1 : 1.9) || !k.count && (L > 9.5 || lv < 2 || k.plan! & (PLAN.LOW | PLAN.CAPS))) return 0;
  const group = k.win !== WIN.TALL && k.win !== WIN.SMALL, three = k.win === WIN.TRIPLE || k.win === WIN.WIDE, mid = Math.abs(u - L / 2) < 0.7, v = dice(k.row, 65), { ONE, EVEN } = PLAN;
  const say = (over: number, n: number) => PLAN.TOLD | over | (n & 3) << 2 | (n & 4) << 4;
  if (nook & 1) return k.count ? say(0, 1) : 0; // the middle or a side of a bay that the survey has in the outline
  if (under) return say(group ? ONE : EVEN, group || L < 6.2 ? 1 : 2);
  if (bays.length || nook && k.bay) { // a bay has three of them, a square one or one with a group in it one: this is the wall beside it
    const c = !k.count ? 1 : lv < 2 && k.attic ? 0 : Math.max(1, group ? k.count - 1 : k.bay === 2 ? (k.count > 4 ? 2 : 1) : k.count - 3); // on all photos one stands beside it, also where only the bay was counted
    if (L > 6.5) return 0; if (!bays.length && u < 0) return say(0, L < 2.2 ? 0 : 1);
    return c > 1 && L > 3 ? say(0, 2) : c > 0 ? (u < 0 ? say(0, 1) : say(group ? ONE : EVEN, 0)) : say(0, 0);
  }
  if (part < 1) { // one of two walls of a front that steps back
    if (k.bay && u < 0 && L < 2.2) return say(0, 0);
    if (group && !widest) return u >= 0 ? say(ONE, L > 4.6 ? 1 : 0) : say(0, L < 2.2 && (part < 0.2 || k.count! < 2) ? 0 : 1);
    if (group && u >= 0 && L > 3 && L < 5.4) return say(0, 1);
    if (u >= 0 && L < 3) return say(ONE, 0);
    const c = group ? Math.max(1, k.count! - 1) + (u >= 0 && part > 0.7 ? 1 : 0) : Math.round(k.count! * part), m = Math.max(u < 0 && L < 2.2 ? 0 : 1, Math.min(c, Math.floor((L - 0.3) / (three ? 1.7 : group ? 1.55 : 1.2))));
    return L > 6.5 * Math.max(m, 1) ? 0 : u < 0 || m < 2 ? say(0, m) : say(group ? ONE : EVEN, Math.min(3, m - 1)); // nobody saw so much bare wall: then the rule decides
  }
  if (lv < 2 && k.attic) return v < 0.75 ? say(ONE, 5) : say(0, 1); // what was counted are the windows in the gable
  const n = Math.min(k.count || 1 + draw(ROWS[k.era >= 1980 ? 1 : 0][three || k.win === WIN.FRENCH ? 2 : group ? 1 : 0][L < 6.5 ? 0 : L < 8 ? 1 : 2], dice(k.row, 66)), Math.max(1, Math.floor((L - 0.4) / (three ? 1.7 : group ? 1.55 : 1.25))));
  if (L > (n < 2 ? 8.5 : 5.5 * n)) return 0; if (n === 1) return say(0, 1); // trees hide a part of many a wide front, and half of it would stay bare
  if (!group) return mid ? (n & 1 ? say(EVEN, n >> 1) : say(0, n)) : n < 5 ? say(EVEN, n - 1 + (!k.count && n > 2 && v < (k.era >= 1980 ? 0.08 : 0.25) ? 4 : 0)) : say(0, n);
  if (n === 2) return k.alike || mid && k.alike === undefined || !k.count && v > 0.82 ? say(0, 2) : say(ONE, 1);
  if (n === 3) return three && !k.alike && !mid ? say(ONE, 2) : say(EVEN, mid ? 1 : 2);
  if (n === 4 && mid) return say(0, 4); // two groups, and between them two single windows
  if (n === 5 && mid) return say(ONE, 2); // a group and a single window on each side, and between them those of the stair
  return n === 4 ? say(three ? 0 : EVEN, three ? 4 : 3) : say(0, Math.min(n, 7));
}

/** Where the doors of the shops along a front stand, in metres from its left end. The shader for walls draws them there, by the same lot (h21). */
export function shopDoors(L: number, seed: number): number[] {
  const fr = (v: number) => v - Math.floor(v), h21 = (x: number, y: number) => { let a = fr(x * 0.1031), b = fr(y * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); };
  const m = Math.max(1, Math.floor(L / 6.5)), w = L / m;
  return Array.from({ length: m }, (_, i) => { const r = h21(i + (seed & 255) + 6, Math.floor(L) + 6); return i * w + 0.3 + (w - 0.6) * (r < 0.5 || L < 2.8 ? 0.5 : r < 0.75 ? 0.2 : 0.8); });
}

/** Which line of the painted signs a public building, a church or a factory gets. */
export const nameOf = (k: Look) => (k.style === STYLE.CIVIC ? 87 + (k.trade || 6) : k.style === STYLE.CHURCH ? 94 + (k.row & 1) : 80 + (k.row % 8));
/** The number of a name over a shop: which trade, and which in its list (render/shopnames.ts). Numbers under 256 are the lines of render/signs.ts. The lower byte is never 0, that is a wall without a name. */
const FIRST = COUNTS.reduce<number[]>((l, n) => [...l, l[l.length - 1] + n], [0]);
export const nameId = (trade: number, k: number) => { const n = k < 0 ? FIRST[COUNTS.length] + trade : FIRST[trade] + k; /* behind the names one for each trade that says nothing: a name of today hangs there */ return 256 * (1 + Math.floor(n / 255)) + 1 + (n % 255); };
/** What is sold under a name, and which it is in the list of that trade. */
export const tradeOf = (name: number) => { const n = nth(name), all = FIRST[COUNTS.length]; return name < 256 ? 0 : n >= all ? n - all : FIRST.findIndex((f) => f > n) - 1; };
const nth = (name: number) => ((name >> 8) - 1) * 255 + (name & 255) - 1;
/** The place of factories and workshops, behind the last trade. */
export const WORKS = TRADES.length;
export const placeOf = (name: number) => (nth(name) >= FIRST[COUNTS.length] ? -1 : nth(name) - FIRST[tradeOf(name)]);
/** A name for a shop that stands in no row. */
export const signOf = (trade: number, seed: number) => { const t = Math.max(1, trade || 1 + (seed % (TRADES.length - 1))); return nameId(t, (seed >> 3) % COUNTS[t]); };
