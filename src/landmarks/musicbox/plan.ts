import { Builder } from '../../game/builder';

/** Northwest corner of the building on Southport Avenue. Local +x runs east into the building, +z south along the
 *  street. y is the floor of the lobby. Outlines, roof heights, marquee and sign follow OpenStreetMap and the 2017
 *  laser scan. */
export const HOUSE = { x: -1156.2, y: 7.44, z: -3321.14, a: 0.0229 };
export const builder = () => new Builder(HOUSE.x, HOUSE.y, HOUSE.z, HOUSE.a);

/** Outside walls. The theatre is the north end of a long brick building with shops and flats; the hall lies behind it. */
export const FRONT = { x1: 13.68, z0: 8.15, z1: 59.78, roof: 11.2 }, LOBBY = { x1: 16.55, z1: 8.12, roof: 10.0 };
export const HALL = { x0: 16.55, x1: 35.82, z0: 0.1, z1: 36.93, eaves: 10.1, crown: 12.45 }, WING = { x0: 15.86, x1: 36.1, z0: 44.62, z1: 58.12, roof: 10.8 };

/** Inside of the hall: plaster walls of the courtyard stand 1 m in front of the painted sky. */
export const IN = { x0: 16.9, x1: 35.47, z0: 0.45, z1: 36.58, w0: 17.9, w1: 34.47 }, MID = (IN.x0 + IN.x1) / 2;
/** Floor height by distance from the back: level behind the last row, then a slope to the stage. */
export const BACK = 0.68, FRONT_Y = 0.03, SLOPE: [number, number] = [3.9, 30.2];
export const floorAt = (z: number) => (z <= SLOPE[0] ? BACK : z >= SLOPE[1] ? FRONT_Y : BACK + ((FRONT_Y - BACK) * (z - SLOPE[0])) / (SLOPE[1] - SLOPE[0]));
/** Stage: front edge, height, curtain line, and the picture: bottom, height. It is 4 to 3. */
export const STAGE = { z: 31.7, y: 1.05, wall: 32.5, curtain: 33.1, screen: 35.0, low: 1.55, high: 6.0, open: 5.0 };

/** Seats: rows from back to front, three blocks. */
export const ROWS = 27, ROW0 = 5.3, PITCH = 0.9, SEAT = 0.54, BLOCKS: [number, number][] = [[18.55, 6], [MID - 6 * 0.54, 12], [2 * MID - 18.55 - 6 * 0.54, 6]];
export const seatAt = (row: number, k: number): { x: number; z: number } => { let i = k; for (const [x0, n] of BLOCKS) { if (i < n) return { x: x0 + (i + 0.5) * SEAT, z: ROW0 + row * PITCH }; i -= n; } return { x: MID, z: ROW0 }; };
export const PER_ROW = BLOCKS.reduce((s, b) => s + b[1], 0);
/** The organ console: where the bench stands. */
export const CONSOLE = { x: 31.4, z: 29.75 };
/** Ticket booth between the street doors: middle of its window. */
export const BOOTH = { x: 0.62, z: 4.1 };
/** Way from the lobby into the hall, in the back corner. */
export const PASS: [number, number] = [1.0, 3.2];
/** As far back as the lens goes behind somebody in a seat: just in front of that way. */
export const AISLE = 3.4;
