/** The lantern on top of The Robey, and the room in it. The lantern is 1.2 m across, as it is in photographs. Whoever goes in finds a room of 6.5 m: everything in there is
 *  drawn `TINY` times as large as it should be, or seen from outside, small enough for the lantern. The city on the table is once more 2,500 times smaller. */
export const RY = 6.1, AXIS: [number, number] = [-2325.83, 1044.01];
/** Turn of the eight corners. Corner i lies at TURN + i * 45 degrees, x is cos and z is sin. */
export const TURN = 0.33486786 + Math.PI / 8;
/** Glass of the real lantern: radius of the corners, foot and top over the sidewalk. */
export const GLASS = { r: 0.58, y0: 56.6, y1: 58.1 };
/** The room: radius of its corners, distance of the panes, height. Its floor is the foot of the glass. */
export const R = 3.25, INNER = R * Math.cos(Math.PI / 8), HALF = R * Math.sin(Math.PI / 8), TINY = GLASS.r / R, HIGH = (GLASS.y1 - GLASS.y0) / TINY;
export const FLOOR = RY + GLASS.y0;
/** Middle of pane i, seen from the axis. The door is in number 3, on the side of the terrace. */
export const DOOR = 3, side = (i: number) => { const a = TURN + ((i + 0.5) * Math.PI) / 4; return [Math.cos(a), Math.sin(a)] as [number, number]; };
/** The iron gallery one stands on to look in: height over the sidewalk, inner and outer radius. */
export const GALLERY = { y: 55.25, r0: 0.9, r1: 1.95 };
/** The ladder from the terrace to the gallery: how far from the axis its wall is. */
export const RUNG = 2.2;
/** In front of the way in on North Avenue, and of the lift on the terrace: x, z and where one looks. */
export const STREET: [number, number, number] = [-2337.8, 1048.4, 0], LIFT: [number, number, number] = [-2341.7, 1041.6, -Math.PI / 2];
/** The roof of the front section, and the terrace behind it, over the sidewalk. */
export const TOP = 50.2, DECK = 44;

/** The board: the city from Western Avenue to the lake at 1:2,500, north is north. `CX`, `CZ` is its middle in the city, half sizes in metres of the table. */
export const SCALE = 2500, CX = -250, CZ = -725, BX = 1.3, BZ = 1.37, RIM = 0.075, TABLE = 0.84;
/** Heights are 1.6 times too large, as in most models. */
export const TALL = 1.6 / SCALE;
export const onTable = (x: number, z: number): [number, number] => [(x - CX) / SCALE, (z - CZ) / SCALE];
export const inCity = (x: number, z: number): [number, number] => [x * SCALE + CX, z * SCALE + CZ];
