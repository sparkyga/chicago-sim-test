/** Where bags, golf, stones and fishing are played in V2: measured in the headless game (heights, solids, water), pictures in places.jpg.
 *  x east, z south, metres. `a`: turn in degrees as in Shape.at (0 east, 90 north). `v1`: exists already, stays where it is. */
type P2 = [number, number];

// ------------------------------------------------------------------ bags
/** Middle of the lane, boards along `a`. New lanes are flat within 8 cm and free of solids on 13 x 3.4 m.
 *  `level` is the place in LADDER of bots.mts, `lines`: at most two in one game, never while you hold a bag. */
export const LANES = [
  { id: 'beach', x: 1806, z: 275, a: 120, v1: true, level: 0, who: 'Ray', job: 'lifeguard, off duty', lines: ['I only watch until it leaves my hand.', 'No running near the boards.'] },
  { id: 'hamlin', x: -2494, z: -1836, a: 165, v1: true, level: 1, who: 'Minnie', job: 'drives a school bus', lines: ['Everybody stays seated until the bag has stopped.', 'I have had worse Mondays.'] },
  { id: 'wicker', x: -2244, z: 1306, a: 90, v1: true, level: 2, who: 'Ezra', job: 'barber', lines: ['A little off the left.', 'It grows back.'] },
  { id: 'oz', x: 411, z: -102, a: 120, v1: true, level: 3, who: 'Pilar', job: 'florist', lines: ['That one needs water.', 'I never said I was only a florist.'] },
  { id: 'tracks', x: 1070, z: 1836, a: 60, y: 5.42, level: 4, who: 'Leon', job: 'retired motorman', lines: ['That was the train. It counts.', 'He is eleven seconds late.'],
    own: 'Grass under the Brown Line, girders 5.4 m overhead. A train every 75 s, over the lane for 7 s: the boards shake, a bag that hangs at the hole (u .84 to .97, less than 10 cm to the side) falls in, on both boards. The count waits until it is gone. Bulkhead lamps on the columns.' },
  { id: 'oak', x: 2270, z: 1960, a: 150, y: 2.39, level: 5, who: 'Faye', job: 'pastry cook', lines: ['The wind is from the lake. It is always from the lake.', 'I have been up since three.'],
    own: 'Sand, the towers behind one board, the lake behind the other. The only lane where the wind counts: T.settle(bags, wind), at most 4 m/s, a flag on a stick shows it. The volleyball nets with their masts are 75 m away, another builder has them.' },
  { id: 'salt', x: -712, z: 1492, a: 90, y: 4.24, level: 6, who: 'Hector', job: 'stage hand', lines: ['Nobody looks at the stage hand. Did you see that one?', 'Load-out is at two.'],
    own: 'Plaza by the river. Boards made of old salt crates, rough: K.slide .45 in every weather. Strings of bulbs, a ring of light in both holes after dark, now and then bass through the wall.' },
  { id: 'gallagher', x: -580, z: -3142, a: 0, v1: true, level: 7, who: 'Rosie', job: 'usher', lines: ['Your seat is over there. My bag is in here.', 'May I see your ticket for that throw?'] },
  { id: 'walsh', x: -1535, z: 708, a: 0, y: 4.95, level: 8, who: 'Mavis', job: 'eighty-one, taught all of them', lines: ['I taught all eight of them. You may stand a little closer.', 'Ray still drops his shoulder.'],
    own: 'Grass below the trail. The boards lie there from the start, Mavis comes when the eight others have been beaten once.' },
];

// ------------------------------------------------------------------ golf
export const GOLF = {
  /** Range, upper tier: no ceiling, no columns, the greens show as shapes. RANGE.bays, y 6.78. Camera 3.3 m behind the ball, 2.2 m over the deck. */
  diversey: { deck: 6.78, pins: [60, 90, 110, 160, 190] },
  /** Ballpark. Platform 5 x 3 m over the front rows of the upper deck at `at(26.5, 0.6)` of wrigley/plan.ts, on foot by the ramps. Pins as fromHome(metres, degrees) with their yards from the tee. */
  ballpark: { x: -509.0, y: 22.3, z: -3069.1, pins: [[46, 0, 95], [69, 0, 120], [84, -34, 141], [84, 34, 142], [110, 0, 165]] },
  /** The ninth at Marovitz, 323 yards. Bunker across at 129 to 145, a mound of 1 m at 162, fairway 178 to 300, green from 305. Bunkers left (1.4 m deep) and front right (0.9). The green slopes 1 to 4 % in the middle, up to 25 % at the left and back edge. */
  ninth: { tee: [536, -3847] as P2, y: 4.34, pin: [708, -3606] as P2, pinY: 4.66 },
};

// ------------------------------------------------------------- mini golf
export const NINE = {
  /** Flat Iron Arts Building, w112927538: the third floor. Two rows of lanes along x, door and elevator in the south-east corner. */
  flatiron: { x: [-2230, -2190], z: [1066, 1086], floor: 8.3, ceiling: 11.8, door: 'green arch 1579 on Milwaukee Avenue' },
  /** Beach house, lower deck, port side: frame of builder() in beachhouse/plan.ts, world (2157, 748) to (2119, 721). Nothing solid there in summer or winter, but deck chairs are drawn on it: put them on the other side. Three lanes one behind the other, 1.9 m wide. */
  deck: { x: [-32, 16], z: [-12.4, -9.6], y: 3.0, lanes: [{ from: -31, len: 13.5, cup: [12.2, 0.2], posts: [] }, { from: -15.5, len: 12, cup: [10.8, -0.4], posts: [[4.5, 0.25, 0.17], [7.5, -0.35, 0.17]] }, { from: -1.5, len: 14.5, cup: [13.2, 0], posts: [[5, -0.5, 0.2], [8, 0.45, 0.2], [11, -0.3, 0.2]] }],
    /** Height of the floor of a lane: it rolls. */ h: (z: number, t: number) => z * 0.055 * Math.sin((t / 7) * Math.PI * 2) },
};

// ---------------------------------------------------------------- stones
/** `rough` 0 flat to .4 waves; `reach` metres of open water; `b` compass heading of the throw. */
export const PILES = [
  { id: 'beach', v1: true, rough: 0.22 }, { id: 'rocks', v1: true, rough: 0.37 }, { id: 'lagoon', v1: true, rough: 0.09, reach: 70 }, { id: 'river', v1: true, rough: 0.12 },
  { id: 'hook', x: 2444, z: 575, y: 2.55, b: 60, rough: 0.37, reach: 400, own: 'Tip of the North Avenue pier. Two piles: open lake on the outside; on the inside (heading 230) harbor water, rough .12, with the whole skyline behind it. The best view of all of them.' },
  { id: 'mile', x: -157, z: 1479, y: 0.18, b: 225, rough: 0.05, reach: 40, own: 'Wild Mile, the floating path in the canal (it is on the map: from the bank at -125, 1513 to -183, 1430). Hand 15 cm over the water, flattest of all. After 40 m stands the other wall: a stone that gets there clicks and counts 3 more. Boats come through.' },
  { id: 'south', x: 1555, z: 314, y: 3.62, b: 200, rough: 0.09, reach: 140, own: 'Boardwalk of South Pond, the skyline upside down in the water. Ducks: a skip closer than 1.5 m ends the throw and they look at you.' },
  { id: 'north', x: 974, z: -1004, y: 3.69, b: 140, winter: true, own: 'North Pond when it is frozen. No count, only the sound: every hop chirps, 3 kHz falling to 500 Hz in 90 ms close by, 250 ms far out.' },
];

// --------------------------------------------------------------- fishing
export const WATER = {
  /** Ice of the harbor beside Casimir, December 15 to March 5 (or while winter is chosen in the settings). No dock and no race goes through here. */
  ice: { x: [1285, 1340], z: [-1082, -1062], y: 0.18, from: [1281.2, -1058] as P2, holes: [[1297, -1070], [1309, -1075], [1322, -1068]], deep: 4.6 },
  /** Buoy with a bell and a light on the open lake, 1.3 km out. From the boat only. Lake trout, salmon, burbot, steelhead; sign 1 within 25 m of it. */
  reef: { x: 3000, z: -600 },
  /** Smelt: ledge of the lake wall, 1.2 m over the water, the path 6 m behind it. */
  smelt: { x: 1578, z: -1100, b: 90 },
  /** Boards that start a derby. */
  boards: [[1283.5, -1052, 'Diversey Harbor'], [2441, 578, 'The hook'], [-150, 1484, 'Wild Mile'], [1553, 318, 'South Pond'], [1577, -1096, 'Lake wall']] as [number, number, string][],
};

/** Casimir's list, one page in the log, any order. `need` in the words of the rules. */
export const DARES = [
  { id: 'cane', say: 'Five pounds, on the cane.', need: 'land 5 lb or more with the cane pole', xp: 60 },
  { id: 'calm', say: 'A salmon, and the line never complains.', need: 'coho or chinook, tension never above the limit', xp: 80 },
  { id: 'three', say: 'Three casts, three kinds.', need: 'three landings in a row, all different', xp: 50 },
  { id: 'feet', say: 'One that makes up its mind at your feet.', need: 'a strike in the figure eight', xp: 80 },
  { id: 'hole', say: 'Supper through a hole.', need: 'land one through the ice', xp: 50 },
  { id: 'eye', say: 'A walleye, while decent people sleep.', need: 'walleye between midnight and sunrise', xp: 80 },
  { id: 'mile', say: 'Something from the canal. They used to say nothing lives there.', need: 'any fish at the Wild Mile', xp: 40 },
  { id: 'reef', say: 'Go where the bell is.', need: 'lake trout at the reef buoy', xp: 80 },
  { id: 'hands', say: 'Put ten back by hand. I count.', need: 'ten releases on one knee', xp: 40 },
  { id: 'board', say: 'A hundred inches in four minutes.', need: 'derby of 100 or more', xp: 100 },
];
/** For all ten: his second thermos. It stands beside you wherever you fish, and steams in the cold. */
