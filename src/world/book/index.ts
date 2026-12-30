/** What photographs show of a single building. Only what is given here changes, everything else follows the rules in build/look.ts. Nothing has to be made
 *  again after a change, reloading the page is enough. One file for every part of the city, listed in shelf.ts. */
export interface Page {
  /** A point well inside the outline of the building, in world metres: x east, z south. */
  at: [number, number];
  /** What it is, when it was built and by whom, and where one can see it. */
  what: string;
  /** What sort of building: this settles how its walls are drawn. */
  kind?: keyof typeof KIND;
  /** For kind `civic`: whose name goes over the entrance. */
  is?: keyof typeof IS;
  /** Storeys of its main part from the ground to the edge of the roof, without a basement. Lower and higher parts get as many as fit at the same height. */
  floors?: number;
  /** Height of the ground floor over the ground in metres. */
  base?: number;
  /** Where its walls end, in metres over the ground, if the survey measured something else, such as a tree or a crane. All above that goes, a pitched roof too. */
  high?: number;
  /** A flat roof, where the survey guessed a pitched one. It ends a little over the eave of the pitched one, or at `high`. */
  flat?: boolean;
  /** `flat` also where something made by hand hangs on the house: whoever drew that drew it on a flat roof. */
  level?: boolean;
  /** The other way round: a pitched roof whose triangle a photo shows where the survey guessed a flat one. Height of its edge and of its ridge over the ground, and which way the ridge runs, in degrees from east to north. */
  gable?: [eave: number, ridge: number, way: number];
  /** The same for a roof that falls to all four sides. */
  hip?: [eave: number, ridge: number, way: number];
  /** Colours as in 0x8c5244: of the front, of the other walls, of the roof. */
  wall?: number; side?: number; roof?: number;
  /** It stands free, so every wall is a front, with windows, cornice and colour like the one on the street. */
  round?: boolean;
  /** Stone or paint around windows and in bands; window frames; pressed metal. */
  trim?: keyof typeof TRIM; frame?: keyof typeof FRAME; metal?: keyof typeof METAL;
  /** Windows. `class` is for kind `civic`: a whole row of tall sashes for every classroom. */
  win?: keyof typeof WINDOW;
  /** What is over a window. `none` on brick and stone is a plain row of bricks. `fifties` is the front of that time: coolers under the windows, glass blocks over the door. */
  head?: keyof typeof OVER;
  /** The edge of the roof on the front, and what is right under it. */
  top?: keyof typeof CREST; edge?: 'none' | 'band' | 'frieze' | 'corbel';
  /** Bands between the floors, corners of cut stone, windows of a basement, a base of rough stone, an old advertisement on the side. These and no others. */
  marks?: ('belt' | 'quoins' | 'garden' | 'rough' | 'ad')[];
  /** Set in the brick: 1 stone lozenges under the parapet, 2 sunk panels under the windows, 3 both. */
  set?: 0 | 1 | 2 | 3;
  bay?: 'none' | 'slant' | 'square' | 'turret';
  /** The bay begins on the second floor and hangs over the first. */
  oriel?: boolean;
  /** The window over the front door: `one` narrow sash beside the wider ones that `win` says, or `even`, like the others. Without it the windows of each floor share the wall evenly. */
  over?: 'one' | 'even';
  /** Openings side by side on the second floor (the first, if there is no other), the sides of a bay included, and, where somebody has looked, each of them from left to right with its number of sashes: B is the bay, w one wide pane, as in `3 1` or `1 B`. */
  row?: number; sashes?: string;
  /** How many windows are in the triangle of a pitched roof: none, one, two, three side by side, or 4 for a wide one with a round top. */
  attic?: 0 | 1 | 2 | 3 | 4;
  /** The colour of the front door, as in 0x8a1f1a. */
  leaf?: number;
  /** Shops: the colour of the frames and the panels under the panes, and that of the awnings. With `cloth` every shop of the house has an awning. */
  paint?: number; cloth?: number;
  /** The floors over the ground floor have boards, or shingles or plaster, of this colour, over a ground floor of brick. Not on a shop and not for kind `frame`. */
  upper?: number;
  /** The basement windows are glass block. They show where the ground floor is a metre up or more. */
  block?: true;
  /** No door to the street. A house of one floor has no windows there either: a bare wall. */
  blank?: true;
  /** The door stands a step back in the wall, in a frame of stone. */
  deep?: true;
  /** The roof over the door or the porch has a small gable to the street. */
  peak?: true;
  /** One dormer in the middle of the roof to the street, with a gable or a hipped roof of its own, as bungalows have it. Only on a roof that slopes to the street, so mostly together with `hip`. */
  dormer?: 'gable' | 'hip';
  /** The ground floor under brick, or what a wooden house stands on, is of stone. */
  foot?: 'stone';
  /** For kind `modern`, `courtyard`, `towerConcrete` and `towerGlass`, since about 1950: how it is put together, see `TYPE` in build/late.ts. `loggias` open balconies within the wall, `balconies` some that stand out,
   *  `piers` from the ground to the roof with wide windows between them, `boxes` of another colour before a plain wall, `slabs` floors of concrete that show, `ribbon` windows in bands from end to end, `grid` a frame with glass from floor to ceiling. */
  type?: 'loggias' | 'balconies' | 'piers' | 'boxes' | 'slabs' | 'ribbon' | 'grid';
  /** The colour of the boxes of type `boxes`. Without it one that stands out from the wall. */
  box?: number;
  /** Where the front door is, from 0 at the left end of the front to 1, and what is before it. */
  door?: number; porch?: keyof typeof ENTRY;
  /** The front steps back at one side, and the door is in that part of it, on the side that `door` says. */
  wing?: boolean;
  /** The outline that the survey drew may hold the porch too. Where the one of `porch` finds no room before the front wall, the wall steps back behind it. */
  behind?: boolean;
  /** A balcony with a rail on the flat roof of the porch (`posts`, `piers`). */
  terrace?: true;
  /** Two front doors side by side, one for each flat. */
  doors?: 2;
  /** Shops on the ground floor. */
  shop?: boolean;
  /** What the shop sells, or the first one of several: its sign and what stands in its window. Then there is a shop, `shop` need not say so. */
  sells?: Exclude<(typeof TRADES)[number], 'none'>;
  /** For kind `church`: pointed windows or round ones. */
  arch?: 'pointed' | 'round';
  /** Something made by hand stands at its walls or hangs on them (landmarks/hoods). Then the rules leave them flat: no bays, porches, awnings or signs. */
  made?: boolean;
}

export const KIND = { garage: 0, frame: 1, brick: 2, greystone: 3, courtyard: 4, store: 5, modern: 6, industrial: 7, bigbox: 8, civic: 9, towerOld: 10, towerConcrete: 11, towerGlass: 12, church: 13, deck: 14, canopy: 15 } as const;
export const IS = { school: 1, clinic: 2, college: 3, library: 4, fire: 5, other: 6 } as const;
export const TRIM = { limestone: 0, grey: 1, cream: 2, brown: 3, white: 4, dark: 5, green: 6, red: 7 } as const;
export const FRAME = { black: 0, white: 1, green: 2, brown: 3, cream: 4, grey: 5, oxblood: 6, bronze: 7 } as const;
export const METAL = { black: 0, green: 1, brown: 2, cream: 3 } as const;
export const WINDOW = { tall: 0, pair: 1, triple: 2, small: 3, steel: 4, wide: 5, class: 5, slider: 6, french: 7 } as const;
/** What a shop can sell. The number of each is in houses.bin and in the shaders, so new ones only go to the end. */
export const TRADES = ['none', 'tavern', 'restaurant', 'taqueria', 'pizza', 'cafe', 'cleaner', 'hair', 'clothes', 'grocer', 'bakery', 'bank', 'dentist', 'books', 'hardware', 'florist', 'liquor', 'nails', 'optician', 'phone', 'furniture', 'realty', 'tailor', 'pet', 'bike', 'laundry', 'gym', 'noodles', 'jeweler', 'gallery'] as const;
export const OVER = { stone: 0, arch: 1, round: 2, brick: 3, hood: 4, none: 5, wood: 6, full: 7, fifties: 5 } as const;
export const CREST = { coping: 0, metal: 1, stone: 2, step: 3, curve: 4, gable: 5, mansard: 6, piers: 7 } as const;
export const ENTRY = { none: 0, hood: 1, posts: 2, piers: 3, wide: 4, stack: 5, awning: 6, canopy: 7, slab: 8, closed: 9 } as const;
export const EDGE = { none: 0, band: 1, frieze: 2, corbel: 3 } as const;
export const MARKS = { belt: 4, quoins: 8, garden: 16, rough: 32, ad: 64 } as const;
export const BAY = { none: 0, slant: 1, square: 2, turret: 3 } as const;

/** Synagogues, mosques, temples and a Unitarian church. The rules draw them like any house of worship, but put no cross on them. A point inside each,
 *  and in the two houses beside the synagogue on Elm Street, which the map takes for churches too. */
export const NO_CROSS: [x: number, z: number][] = [[1981, 1835], [1966, 1836], [1993, 1835], [-425, -2602], [165, -3478], [122, -3463], [613, -2921], [547, -2380], [1626, 1661], [837, 625], [-1804, -2816], [290, -2020]];
