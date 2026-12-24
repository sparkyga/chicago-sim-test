/** NORTH SIDE, 1953: the table as one list that physics (`ball.ts`) and picture (`cabinet.ts`) share. No graphics here.
 *  Millimetres. x from the left rail to the right, y up the table from the edge where the player stands. North is up, the lake is on the right. */

export type P2 = readonly [number, number];
/** What a thing is made of. `cloth` takes nearly all speed away; `tank`, `star` and `gate` do something when they are hit. */
export type Mat = 'wood' | 'steel' | 'rubber' | 'cloth' | 'tank' | 'star' | 'gate';

/** Clear width and length, and the ball: 27 mm of steel. */
export const WIDE = 510, LONG = 1067, BALL = 13.5;
/** The board between the field and the Drive, where the plunger is: its middle. The field is as wide as `FIELD`, and `MID` is its middle. */
export const BOARD = 471, FIELD = 468, MID = 234;
/** Below this the ball has gone under the apron. */
export const APRON = 84;

/** A wall along points, a rail, or a single post if there is only one point. `r` is half its thickness: the ball stays that much farther away. */
export interface Rail {
  id: string; m: Mat; r: number; at: P2[];
  /** The last point is joined to the first. */
  ring?: boolean;
  /** Lets the ball through from its right side, seen along the points: a flap that opens one way only. */
  flap?: boolean;
  /** Throws the ball off at so many metres a second. */
  kick?: number;
  /** Not to be drawn. */
  hidden?: boolean;
}
/** Part of a circle with the ball inside. Degrees, counter-clockwise, 0 to the right. */
export interface Bow { id: string; m: Mat; c: P2; r: number; from: number; to: number }
/** Notices a ball that rolls over a line. */
export interface Wire { id: string; a: P2; b: P2 }
/** A hole that takes the ball in, in a bowl cut into the wood that leads there. The ball comes out with this speed, metres a second. */
export interface Cup { id: string; c: P2; r: number; bowl: number; out: P2 }
/** Points of the track with their height above the field. */
export type P3 = readonly [number, number, number];

const flip = (p: P2): P2 => [2 * MID - p[0], p[1]];
/** The same on the right side. */
const mirror = (l: Rail): Rail => ({ ...l, id: l.id.replace(/L$/, 'R'), at: l.at.map(flip) });

// ---------------------------------------------------------------- flippers --
/** Middle of the axle, from there to the middle of the tip, the thickness at both ends, and the two angles in degrees: at rest and up. 76 mm over all. */
export const BAT = { x: 78.5, y: 172, len: 59.5, r0: 10, r1: 6.5, rest: -30, up: 21 };

// ------------------------------------------------------------------ lanes --
/** Four exits of the Drive, from the left: the letters, and the streets from north to south. */
export const LANES = [['G', 'Irving Park'], ['O', 'Belmont'], ['A', 'Fullerton'], ['T', 'Oak']] as const;
const L0 = 137, PITCH = 45, TOP = 955, FOOT = 905;
export const laneX = (i: number) => (i ? L0 + PITCH * (i + 0.5) : L0 + 21);

/** Three water tanks. None of them lies right below an exit, or the ball could go up and down between the two for ever. */
export const TANKS: P2[] = [[182, 800], [270, 806], [226, 722]];
export const TANK = 24;

/** Four stars in a gable, so that nothing comes to rest on top of them: middle and slope. */
export const STARS = [0, 1, 2, 3].map((i) => { const u = (i - 1.5) * 31, s = Math.sign(u); return { x: MID + u, y: 622 - Math.abs(u) * 0.25, a: -s * 14 }; });
export const STAR = 14;

// ------------------------------------------------------------------ track --
/** Middle of the mouth of the L, the way in (degrees to the right of straight up) and half its width. */
export const MOUTH = { x: 356, y: 535, turn: 22, half: 29 };
const jaw = (s: number): P2 => { const a = (MOUTH.turn * Math.PI) / 180; return [MOUTH.x + s * MOUTH.half * Math.cos(a), MOUTH.y - s * MOUTH.half * Math.sin(a)]; };
/** Up to Addison, round, and back over your head: middle of the ball above the field, less its radius. */
export const TRACK: P3[] = [[356, 535, 0], [365, 558, 3], [372, 584, 10], [376, 616, 20], [377, 660, 32], [377, 720, 42], [377, 790, 48], [382, 812, 49], [395, 829, 50], [412, 835, 50], [429, 829, 49], [442, 812, 48], [447, 790, 47], [447, 720, 44], [447, 640, 41], [447, 540, 37], [446, 470, 33], [438, 425, 29], [424, 392, 25], [411, 366, 22]];

// ------------------------------------------------------------------ walls --
/** On both sides the frame swings in, so that a shot from the flipper across is led up the lane and keeps its speed, and a ball that comes down the wall is led away from the outer lanes:
 *  a sixth of a circle, up to the height `y`. On the right that is the harbor, on the left the ramp of the expressway. */
const CURVE = { y: 640, r: 300 }, SWELL = CURVE.r * (1 - Math.cos(Math.PI / 6));
const J = jaw(-1), K = jaw(1);
export const RAILS: Rail[] = [
  // The frame.
  { id: 'west', m: 'wood', r: 0, at: [[0, 866], [0, CURVE.y]] },
  { id: 'ramp', m: 'wood', r: 0, at: [[SWELL, CURVE.y - CURVE.r / 2], [0, 360], [0, 0]] },
  { id: 'pier', m: 'wood', r: 0, at: [[FIELD, 0], [FIELD, 360], [FIELD - SWELL, CURVE.y - CURVE.r / 2]] },
  { id: 'east', m: 'wood', r: 0, at: [[FIELD, CURVE.y], [FIELD, 878]] },
  { id: 'drive', m: 'wood', r: 0, at: [[474, 878], [474, 0]] },
  { id: 'rim', m: 'wood', r: 0, at: [[WIDE, 0], [WIDE, 930]] },
  { id: 'north', m: 'wood', r: 0, at: [[380, 1060], [L0, 1060]] },
  { id: 'cap', m: 'wood', r: 3, at: [[BOARD, 878]] },
  // A flap lets the ball out of the Drive and never back in.
  { id: 'flap', m: 'steel', r: 1, at: [[466, 882], [504, 966]], flap: true },
  // Where a ball that went too far north comes back from.
  { id: 'back', m: 'rubber', r: 0, at: [[L0, 1060], [L0, FOOT]] },
  ...[1, 2, 3, 4].map((i): Rail => ({ id: `lane${i}`, m: 'wood', r: 3.5, at: [[L0 + PITCH * i, TOP], [L0 + PITCH * i, FOOT]] })),
  // Ballpark: the wall behind the goat's way in, and the one to the lanes.
  { id: 'park', m: 'wood', r: 0, at: [[L0, FOOT], [126, 890], [126, 818], [109, 802], [105, 808], [121, 840], [121, 866]] },
  { id: 'corner', m: 'rubber', r: 4, at: [[107, 805]] },
  // Keeps the left flipper from shooting into the ballpark: that is where the ball comes from, and it would go round and round. From the right one there is room on both sides.
  { id: 'peg', m: 'rubber', r: 6, at: [[99, 578]] },
  { id: 'fence', m: 'wood', r: 2, at: [[47, 864], [47, 712]] },
  { id: 'post', m: 'rubber', r: 5, at: [[47, 708]] },
  // The goat gets in here, but no ball gets out: it would roll over the fence and away from home plate.
  { id: 'stile', m: 'steel', r: 0.5, at: [[47, 925], [47, 866]], flap: true },
  { id: 'gate', m: 'gate', r: 1.5, at: [[43, 708], [0, 716]], flap: true },
  // The block with the station on it. The ball only gets in through the mouth of the ramp.
  { id: 'station', m: 'wood', r: 0, at: [K, [430, 612], [430, 850], [331, 772], J] },
  { id: 'throat', m: 'wood', r: 0, at: [[332, 583], [407, 553]], hidden: true }, // where the ramp has left the wood
  { id: 'jawL', m: 'rubber', r: 4, at: [J] },
  { id: 'jawR', m: 'rubber', r: 4, at: [K] },
  ...STARS.map((s, i): Rail => { const c = Math.cos((s.a * Math.PI) / 180) * (STAR - 1.5), d = Math.sin((s.a * Math.PI) / 180) * (STAR - 1.5); return { id: `star${i}`, m: 'star', r: 1.5, at: [[s.x - c, s.y - d], [s.x + c, s.y + d]] }; }),
  // A pin on the ridge, or a ball could lie in the notch between the two stars in the middle.
  { id: 'steeple', m: 'steel', r: 2, at: [[MID, 623.5]] },
  ...TANKS.map((p, i): Rail => ({ id: `tank${i}`, m: 'tank', r: TANK, at: [p], kick: 1.7 })),
  // Both sides of the flippers: the way in, the rail that leads to the flipper, and the kicker with three posts.
  ...([
    { id: 'guideL', m: 'steel', r: 1.5, at: [[34, 350], [34, 274.5]] },
    { id: 'leadL', m: 'cloth', r: 1.5, at: [[34, 274.5], [146, 191]] },
    { id: 'pegL', m: 'rubber', r: 4, at: [[34, 352]] },
    { id: 'slingL', m: 'rubber', r: 3, at: [[86, 350], [134, 249]], kick: 1.4 },
    { id: 'slackL', m: 'rubber', r: 3, at: [[134, 249], [86, 286], [86, 350]] },
  ] satisfies Rail[]).flatMap((l: Rail) => [l, mirror(l)]),
];
export const BOWS: Bow[] = [
  { id: 'arch', m: 'wood', c: [380, 930], r: 130, from: 0, to: 90 },
  { id: 'curveL', m: 'wood', c: [CURVE.r, CURVE.y], r: CURVE.r, from: 180, to: 210 },
  { id: 'curveR', m: 'wood', c: [FIELD - CURVE.r, CURVE.y], r: CURVE.r, from: -30, to: 0 },
  { id: 'bend', m: 'cloth', c: [60.5, 866], r: 60.5, from: 0, to: 180 },
];

/** Points along a bow. */
export const arc = (b: { c: P2; r: number; from: number; to: number }, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = ((b.from + ((b.to - b.from) * i) / n) * Math.PI) / 180; return [b.c[0] + Math.cos(a) * b.r, b.c[1] + Math.sin(a) * b.r]; });
const bow = (id: string) => arc(BOWS.find((b) => b.id === id)!);
/** The solid blocks behind those walls, for the picture: outlines counter-clockwise, and how high they are. */
export const BLOCKS: { id: string; at: P2[]; h: number }[] = [
  { id: 'left', h: 25, at: [[0, 360], [SWELL, CURVE.y - CURVE.r / 2], ...bow('curveL').slice(1, -1).reverse(), [0, CURVE.y]].slice(0) as P2[] },
  { id: 'right', h: 25, at: [[FIELD, CURVE.y], ...bow('curveR').slice(1, -1).reverse(), [FIELD - SWELL, CURVE.y - CURVE.r / 2], [FIELD, 360]] as P2[] },
  // The station, with a cut through its lower part where the ramp climbs out.
  { id: 'station', h: 25, at: [[331, 664], [430, 664], [430, 850], [331, 772]] },
  { id: 'stepsL', h: 25, at: [J, [343, 566], [352, 592], [357, 622], [358, 664], [331, 664]] },
  { id: 'stepsR', h: 25, at: [K, [430, 612], [430, 664], [396, 664], [395, 618], [391, 582], [386, 556]] },
  { id: 'stands', h: 27, at: [[0, 866], ...bow('bend').slice(1, -1).reverse(), [121, 866], [121, 840], [105, 808], [109, 802], [126, 818], [126, 890], [L0, FOOT], [L0, 1060], [0, 1060]] as P2[] },
  { id: 'corner', h: 27, at: [[380, 1060], ...bow('arch').slice(1, -1).reverse(), [WIDE, 930], [WIDE, 1060]] as P2[] },
  ...[1, -1].map((m) => ({ id: m > 0 ? 'slingL' : 'slingR', h: 25, at: ([[88, 287.5], [132, 253.5], [88, 346]] as P2[]).map((p): P2 => (m > 0 ? p : flip(p))) })),
];

// ------------------------------------------------------------ things that notice --
export const WIRES: Wire[] = [
  ...LANES.map(([l], i): Wire => ({ id: l, a: [laneX(i) - 20, 926], b: [laneX(i) + 20, 926] })),
  { id: 'inL', a: [36, 306], b: [86, 306] }, { id: 'inR', a: [382, 306], b: [432, 306] },
  { id: 'outL', a: [0, 306], b: [36, 306] }, { id: 'outR', a: [432, 306], b: [FIELD, 306] },
  { id: 'orbit', a: [430, 740], b: [FIELD, 740] },
  { id: 'letin', a: [0, 748], b: [45, 748] },
];
/** Home plate at the ballpark. */
export const CUP: Cup = { id: 'park', c: [84, 838], r: 15, bowl: 27, out: [-0.03, -0.45] };
/** The ball waits here on the plunger, and the plunger goes back this far. */
export const REST: P2 = [492, 112], WAY = 80;

// ------------------------------------------------------------------ lamps --
/** A lamp under the wood: where, what shape, how large, which way it points (degrees to the right of straight up), what is written on it. */
export interface Lamp { id: string; x: number; y: number; form: 'dot' | 'arrow' | 'star' | 'bar' | 'ring'; r: number; turn?: number; text?: string; ink: 'red' | 'blue' | 'green' | 'yellow' | 'cream' }
/** The plunger. Nearly all of its speed goes into the climb, so the four exits lie within a tenth of a metre a second of each other. An old spring helps: after `from`
 *  seconds the ball just gets over the top, with `over`, and from there on what is left of its speed up there grows evenly, so that every exit has its own stretch of time.
 *  `time` is all the way out. `exits` is how long one has to pull for each of them, from the left; the suite checks that it leads there. */
export const PULL = { time: 1.45, from: 0.3, weak: 0.8, over: 1.57, gain: 1.05, exits: [1.2, 0.975, 0.78, 0.625] };
/** Where the tip of the plunger is then: the marks beside it. */
const pullY = (i: number) => REST[1] - BALL - (WAY * PULL.exits[i]) / PULL.time;
/** Ten stops of the L, from downtown to the ballpark: the bonus. */
export const STOPS = ['Chicago', 'Sedgwick', 'Armitage', 'Fullerton', 'Diversey', 'Wellington', 'Belmont', 'Southport', 'Paulina', 'Addison'];
export const stopY = (i: number) => 212 + i * 22.5;
export const LAMPS: Lamp[] = [
  ...LANES.map(([l], i): Lamp => ({ id: `goat${i}`, x: laneX(i), y: 934, form: 'dot', r: 13, text: l, ink: 'green' })),
  ...LANES.map((_, i): Lamp => ({ id: `exit${i}`, x: laneX(i), y: 893, form: 'bar', r: 11, text: '500', ink: 'red' })),
  ...STOPS.map((_, i): Lamp => ({ id: `stop${i}`, x: MID, y: stopY(i), form: 'dot', r: 8, text: String(i + 1), ink: 'yellow' })),
  { id: 'double', x: MID, y: 178, form: 'star', r: 17, text: '×2', ink: 'red' },
  ...[['500', 296, 398], ['1,000', 313.5, 438], ['1,500', 331, 478]].map(([t, x, y], i): Lamp => ({ id: `ride${i}`, x: x as number, y: y as number, form: 'dot', r: 13, text: t as string, ink: 'red' })),
  { id: 'orbit', x: 412, y: 543, form: 'arrow', r: 14, turn: 29, ink: 'yellow' },
  { id: 'park', x: 113, y: 644, form: 'arrow', r: 14, turn: -18, ink: 'yellow' },
  { id: 'gate', x: 53, y: 622, form: 'arrow', r: 15, turn: -22, ink: 'green' },
  ...STARS.map((s, i): Lamp => ({ id: `star${i}`, x: s.x, y: s.y - 27, form: 'star', r: 10, ink: 'red' })),
  ...TANKS.map((p, i): Lamp => ({ id: `tank${i}`, x: p[0], y: p[1], form: 'ring', r: 37, ink: 'yellow' })),
  // Nine innings, printed where the tin hides the wood; the scoreboard on the stands shows them (`SCORE` in cabinet.ts).
  ...Array.from({ length: 9 }, (_, i): Lamp => ({ id: `inning${i}`, x: 28 + i * 10.5, y: 35, form: 'dot', r: 4.4, text: String(i + 1), ink: 'yellow' })),
  ...[1, 2, 3].map((n): Lamp => ({ id: `ball${n}`, x: MID + (n - 2) * 24, y: 36, form: 'dot', r: 8, text: String(n), ink: 'cream' })),
  ...LANES.map((_, i): Lamp => ({ id: `pull${i}`, x: 459, y: pullY(i), form: 'dot', r: 3.4, ink: 'red' })),
];
