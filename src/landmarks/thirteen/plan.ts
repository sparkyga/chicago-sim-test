/** Places and numbers of "Thirteen". Metres, x east, z south. */
export const ID = 'thirteen';
export const TOWER = { x: 730, z: -3547 };
/** Two benches west of the tower. They look over open lawn. */
export const BENCHES: readonly [number, number][] = [[711.1, -3533.4], [712.5, -3528.5]];
/** The middle of the door at the foot of the tower, and which way it looks. */
export const DOOR = { x: 726.89, z: -3546.5, out: [-0.9661, 0.2581] as const };
/** Beside the door, seen from outside: south of it is the square of the winding shaft. */
export const at = (out: number, south: number): [number, number] => [DOOR.x + DOOR.out[0] * out + DOOR.out[1] * south, DOOR.z + DOOR.out[1] * out - DOOR.out[0] * south];

// ------------------------------------------------------------------ the geese --
export const GEESE = 18;
/** Every back is this much higher and farther than the one before. Between the tenth and the eleventh one jumps. */
export const RISE = 0.5, NEXT = 1.25, TEN = 10, GAP = 1.45, HALF = 0.4;
const FROM = [684, -3507], L = Math.hypot(19, 14);
/** The way they fly: up towards the tower. */
export const WAY = [19 / L, -14 / L] as const;
export const HEADING = Math.atan2(-WAY[1], WAY[0]);
/** The steps are high, so the slope one walks on lies at the middle of them and not at their foot. */
export const LIFT = 0.21;
/** Metres along the line to the middle of a goose. */
export const along = (i: number) => i * NEXT + (i >= TEN ? GAP : 0);
/** A point `s` metres along the line and `o` to the right of it. */
export const spot = (s: number, o = 0): [number, number] => [FROM[0] + WAY[0] * s - WAY[1] * o, FROM[1] + WAY[1] * s + WAY[0] * o];
/** And back: metres along, and to the right. */
export const line = (x: number, z: number): [number, number] => { const u = x - FROM[0], v = z - FROM[1]; return [u * WAY[0] + v * WAY[1], -u * WAY[1] + v * WAY[0]]; };
/** Height of a back above the lawn at the foot of the line. */
export const back = (i: number) => RISE * (i + 1);
export const END = along(GEESE - 1) + NEXT / 2;
/** Where one stands on the last back: before the neck begins. */
export const TOP = END - 0.42;

// -------------------------------------------------------------------- the hour --
/** Seconds from stroke to stroke, before the first, and when the thirteenth comes. */
export const EVERY = 2.2, THROAT = 1.7, STROKES = 13, LAST = THROAT + EVERY * (STROKES - 1);
/** Seconds one has to sit before it begins. */
export const SIT = 3;
