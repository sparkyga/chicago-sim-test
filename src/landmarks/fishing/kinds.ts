/** What swims here, what else hangs on the hook, and what it is caught with. Only data and plain types: this
 *  file, odds.ts, angler.ts and log.ts run without a browser, so bots can play them. */

export type Water = 'lake' | 'harbor' | 'lagoon' | 'pond' | 'river';
export const WATERS: Water[] = ['lake', 'harbor', 'lagoon', 'pond', 'river'];
export type Hour = 'dawn' | 'day' | 'dusk' | 'night';
export const HOURS: Hour[] = ['dawn', 'day', 'dusk', 'night'];

/** How a fish behaves on the line. See STYLES in angler.ts. */
export type Fight = 'dart' | 'flutter' | 'bass' | 'haul' | 'salmon' | 'sulk' | 'burst' | 'cruise' | 'golden';

export interface Kind {
  id: string; name: string;
  /** Inches: smallest, usual, largest. Turtles are measured along the shell. */
  len: [number, number, number];
  /** Pounds at the usual length. */
  lb: number;
  xp: number;
  /** How common in each kind of water, at the best time. */
  in: number[];
  /** January to December, and dawn, day, dusk, night: 0 is never, 9 is the best time. */
  months: number[]; hours: number[];
  fight: Fight;
  /** How hard it pulls for its weight. 1 is ordinary. */
  pull: number;
  /** Seconds between the bobber going under and the fish letting go of the bait. */
  window: number;
  /** Where and when, for the journal. */
  hint: string;
  /** Not a fish. */
  turtle?: boolean;
}

const digits = (s: string) => [...s].map(Number);
const k = (id: string, name: string, len: [number, number, number], lb: number, xp: number, where: number[], months: string, hours: string, fight: Fight, pull: number, window: number, hint: string, turtle = false): Kind => ({ id, name, len, lb, xp, in: where, months: digits(months), hours: digits(hours), fight, pull, window, hint, turtle });

/* Which fish, where and when: from what the Illinois Department of Natural Resources and the Chicago Park District
   publish for shore anglers, and from general knowledge of the southern end of Lake Michigan. Some of what is behind it:
   - Coho come along the shore from March to May, and a few in the fall. They are the salmon most often caught in Illinois.
   - Brown trout feed close to shore from late fall to April. Lake trout come in to spawn on the reefs in late fall.
   - Chinook gather off the harbor mouths from late August to October. Some swim on into the Lincoln Park lagoon.
   - Yellow perch are best in spring, before the water warms. Smallmouth bass hold to the rocks from May to October.
   - Alewives fill the shallows in late spring. Round gobies arrived in the 1990s and are under every rock.
   - Burbot spawn under the winter ice and feed at night. Gizzard shad crowd into the harbors when it is cold.
   - Pike use the harbors in the cold months. A muskie there is news. Lake sturgeon are protected in Illinois.
   - The park lagoons hold bluegill, bass, crappie, bullhead and stocked channel catfish.
   How common each one is, the weather they like and how they fight are made up to make a good game. Lengths and
   weights are typical, and the largest is near the Illinois record. */
export const KINDS: Kind[] = [
  //  id           name                 inches        lb    XP    lake  harb  lagn  pond  rivr    JFMAMJJASOND    hours   fight    pull  window
  k('goby',       'Round goby',        [2.5, 4.5, 9.5], 0.06, 2, [36, 14, 0, 0, 7], '334556666544', '5786', 'dart', 1, 0.95, 'Rocks along the lake'),
  k('alewife',    'Alewife',           [5, 7, 10], 0.12, 3, [18, 8, 1, 0, 0], '000269920000', '7576', 'flutter', 1, 0.85, 'Lakefront, late spring'),
  k('perch',      'Yellow perch',      [5, 8.5, 15], 0.28, 5, [24, 12, 1.5, 0, 2], '667986556787', '8791', 'flutter', 1, 0.9, 'Lake and harbors, best in spring'),
  k('rockbass',   'Rock bass',         [4, 7.5, 12], 0.35, 5, [9, 9, 0, 0, 3], '112467888532', '7685', 'dart', 1.2, 0.95, 'Harbor walls, summer'),
  k('smallmouth', 'Smallmouth bass',   [7, 13, 23], 1.25, 20, [2.4, 1.2, 0.2, 0, 0.4], '000167888710', '8692', 'bass', 1.5, 0.95, 'Lakefront rocks, May to October'),
  k('drum',       'Freshwater drum',   [9, 17, 33], 2.3, 15, [1.6, 0.8, 0, 0, 1.2], '111247987421', '6576', 'haul', 1, 1.15, 'Lakefront and river, summer'),
  k('coho',       'Coho salmon',       [14, 20, 31], 2.9, 40, [1.4, 0.6, 0.2, 0, 0], '127983001321', '9583', 'salmon', 1.25, 0.85, 'Lakefront, March to May'),
  k('steelhead',  'Steelhead',         [16, 25, 38], 5.6, 55, [0.45, 0.25, 0.1, 0, 0], '458964335765', '9573', 'salmon', 1.25, 0.85, 'Lakefront, spring and fall'),
  k('brown',      'Brown trout',       [13, 21, 39], 4.3, 45, [0.7, 0.45, 0.1, 0, 0], '789820001488', '9576', 'salmon', 1.1, 0.9, 'Lakefront, cold months'),
  k('laker',      'Lake trout',        [16, 26, 45], 6.2, 50, [0.65, 0.2, 0, 0, 0], '753210000598', '7686', 'sulk', 1, 1.05, 'Lakefront, late fall'),
  k('burbot',     'Burbot',            [12, 21, 37], 2.6, 28, [1.3, 0.5, 0, 0, 0], '996200000038', '3039', 'sulk', 0.8, 1.25, 'Lakefront, winter nights'),
  k('chinook',    'Chinook salmon',    [18, 32, 47], 13.5, 75, [0.45, 0.6, 0.2, 0, 0], '000000059840', '9585', 'salmon', 1.05, 0.85, 'Harbor mouths, August to October'),
  k('largemouth', 'Largemouth bass',   [6, 12.5, 25], 1.1, 17, [0, 1.3, 1.3, 1.2, 1.1], '223467887532', '8692', 'bass', 1.25, 1, 'Lagoons and harbors, summer'),
  k('bluegill',   'Bluegill',          [3, 6.5, 11.5], 0.22, 5, [0, 16, 20, 21, 11], '333589986543', '7980', 'dart', 1.5, 0.9, 'Ponds, lagoons and harbors'),
  k('pumpkin',    'Pumpkinseed',       [3, 6, 10], 0.2, 5, [0, 9, 5, 5, 3], '111489975321', '7870', 'dart', 1.4, 0.9, 'Harbors, summer'),
  k('greensun',   'Green sunfish',     [3, 5.5, 9.5], 0.15, 5, [0, 1, 10, 13, 9], '111479986321', '6881', 'dart', 1.4, 0.95, 'Lagoons and ponds, summer'),
  k('crappie',    'Black crappie',     [5, 9, 16], 0.42, 5, [0, 3.5, 8, 7, 1.5], '557986445665', '9497', 'flutter', 1, 0.95, 'Lagoons at dusk'),
  k('carp',       'Common carp',       [12, 22, 39], 5.4, 15, [0.3, 1, 1, 0.9, 1.5], '112479998632', '7674', 'haul', 1.05, 1.2, 'Calm water, summer'),
  k('pike',       'Northern pike',     [16, 26, 45], 4.2, 38, [0.1, 0.5, 0.12, 0, 0.1], '789753224677', '8781', 'burst', 1, 0.85, 'Harbors, cold months'),
  k('shad',       'Gizzard shad',      [6, 11, 18], 0.55, 4, [1.5, 10, 3, 0, 13], '864433345788', '5685', 'flutter', 0.9, 0.9, 'Harbors and river, winter'),
  k('muskie',     'Muskellunge',       [24, 37, 54], 13, 150, [0, 0.1, 0.03, 0, 0.03], '334666677864', '8795', 'burst', 1, 0.85, 'Harbors, once in a blue moon'),
  k('catfish',    'Channel catfish',   [9, 18, 38], 2.1, 17, [0.15, 0.25, 1, 0.7, 1.4], '123468998632', '7489', 'sulk', 1.05, 1.35, 'River and lagoons, after dark'),
  k('bullhead',   'Black bullhead',    [5, 9, 16], 0.42, 5, [0, 1, 4, 5, 3.5], '222479998632', '6389', 'sulk', 1, 1.35, 'Ponds and lagoons, after dark'),
  k('goldfish',   'Goldfish',          [3, 8, 16], 0.45, 10, [0, 0.2, 0.9, 1.2, 0.3], '222357776432', '6871', 'dart', 0.9, 1, 'Ponds. Somebody let it go'),
  k('walleye',    'Walleye',           [12, 19, 32], 2.3, 40, [0.1, 0.08, 0, 0, 0.35], '678864334678', '8297', 'burst', 0.9, 1, 'River, in low light'),
  k('sturgeon',   'Lake sturgeon',     [30, 50, 78], 30, 250, [0.08, 0.02, 0, 0, 0.02], '334777777654', '9059', 'cruise', 0.62, 1.4, 'Lake, before sunrise. Protected'),
  k('painted',    'Painted turtle',    [4, 6, 9.5], 0.9, 10, [0, 0.3, 0.8, 1, 0.4], '000378997510', '5951', 'sulk', 0.7, 1.4, 'Ponds, sunny days', true),
  k('snapper',    'Snapping turtle',   [11, 16, 20], 28, 90, [0, 0, 0.03, 0.025, 0.12], '000357776200', '7687', 'sulk', 0.42, 1.5, 'River, summer. Mind your fingers', true),
];

/** One of a kind. It is not in the table: see `goldenChance` in odds.ts. */
export const GOLDEN: Kind = k('golden', 'The golden fish', [21, 24, 27], 7.5, 2000, [1, 1, 1, 1, 1], '999999999999', '9999', 'golden', 1.85, 1.1, 'Nobody will say');

export const ALL: Kind[] = [...KINDS, GOLDEN];
export const kind = (id: string) => ALL.find((q) => q.id === id);

/** Things that are not alive, for a smile. */
export interface Junk { id: string; name: string; /** Pounds, for the pull. */ lb: number; line: string; in: number[] }
export const JUNK: Junk[] = [
  //                                    lake harb lagn pond rivr
  { id: 'boot', name: 'A boot', lb: 1.6, line: 'Size 11. The left one.', in: [3, 3, 3, 3, 3] },
  { id: 'token', name: 'A transit token', lb: 0.05, line: 'Not valid since 1999.', in: [2, 2, 2, 1, 3] },
  { id: 'ticket', name: 'A parking ticket', lb: 0.05, line: 'Still unpaid.', in: [1, 2, 2, 2, 3] },
  { id: 'shades', name: 'Sunglasses', lb: 0.1, line: 'They have seen things.', in: [4, 2, 1, 1, 1] },
  { id: 'duck', name: 'A duck', lb: 2.4, line: 'You apologize. It is not interested.', in: [0, 0, 1.2, 3, 0] },
  { id: 'chair', name: 'A lawn chair', lb: 3.2, line: 'Somebody lost their dibs.', in: [1, 1, 1, 1, 2] },
];

/** Groups a rod can tempt. */
export type Taste = 'pan' | 'cold' | 'big' | 'rare';

export interface Rod {
  id: string; name: string;
  /** One short line for the journal. */
  line: string;
  /** Milestone in log.ts that unlocks it, and how to get there. */
  need?: string; how?: string;
  /** Longest cast in metres, pounds the line stands, metres of line per second. */
  cast: number; hold: number; reel: number;
  /** Factor on the time to strike. */
  feel: number;
  /** Factor on how often a group bites. */
  tempt: Partial<Record<Taste, number>>;
  /** Factor on the golden fish. */
  gold: number;
}

export const RODS: Rod[] = [
  { id: 'cane', name: 'Cane pole', line: 'Bamboo with an old reel taped on.', cast: 12, hold: 6.5, reel: 2.4, feel: 1, tempt: {}, gold: 0.9 },
  { id: 'spin', name: 'Spinning rod', line: 'Casts farther out, where bigger fish are.', need: 'five', how: 'Land 5 fish', cast: 20, hold: 9.5, reel: 4.2, feel: 1, tempt: {}, gold: 1 },
  { id: 'light', name: 'Ultralight', line: 'You feel every nibble. Panfish love it.', need: 'kinds5', how: 'Catch 5 different kinds', cast: 17, hold: 7.5, reel: 3.8, feel: 1.35, tempt: { pan: 1.5 }, gold: 1.1 },
  { id: 'surf', name: 'Surf rod', line: 'The longest casts, for the heaviest fish.', need: 'ten', how: 'Land something over 10 pounds', cast: 30, hold: 24, reel: 3.8, feel: 0.9, tempt: { big: 1.5, pan: 0.7 }, gold: 1 },
  { id: 'ice', name: 'Ice rod', line: 'Knee-high, for cold-water fish close by.', need: 'snow', how: 'Land a fish in the snow', cast: 10, hold: 9, reel: 2.6, feel: 1.2, tempt: { cold: 1.6 }, gold: 1.1 },
  { id: 'split', name: 'Split bamboo rod', line: 'Hand-built, smells of varnish. Rare fish notice.', need: 'kinds15', how: 'Catch 15 different kinds', cast: 24, hold: 15, reel: 4.4, feel: 1.2, tempt: { rare: 1.5 }, gold: 1.35 },
  { id: 'gold', name: 'Goldenrod', line: 'It glows a little when nobody is looking.', need: 'golden', how: 'Land one particular fish', cast: 28, hold: 21, reel: 5, feel: 1.3, tempt: { rare: 1.4, big: 1.2 }, gold: 1.5 },
];
export const rod = (id: string) => RODS.find((r) => r.id === id) ?? RODS[0];

/** What a rod's taste looks at. */
export const TASTE: Record<Taste, (q: Kind) => boolean> = {
  pan: (q) => q.lb < 0.6 && !q.turtle,
  cold: (q) => q.months[0] >= 6,
  big: (q) => q.lb >= 4,
  rare: (q) => q.xp >= 30,
};
