/** Lincoln Park Conservatory, from the map and the laser scan. Its frame: x east, z south, turned 4.1° (north leans west).
 *  Heights are metres above the lake. */
export const SITE = { x: 1222, z: -449.5, a: 0.07156 };
/** Floor of every room but the ferns; top of the low walls under the glass; the sunken path, and its north end, where the
 *  real ground is higher; the service strip. */
export const F = 6.86, BASE = 7.35, PATH = 5.42, LOW = 5.72, MID = 7.25;
/** Middle line of the palm house. */
export const Z0 = 0.22;
/** Lines that rooms share: the wall behind the palms, the wall before the show house, and the sides of the houses between. */
export const X = { back: -10.08, north: -38.4, showN: -47.9, orchidW: -15.9, fernE: 15.4 };

export type P3 = [number, number, number];
/** The fern room's ways as x, z and height: a ramp and a flight of steps down from the door, the path through the hollow,
 *  and steps up on both sides to the show house. From the map, a little wider. */
export const FERN = {
  half: 0.95,
  ways: [
    [[6, -9.6, F], [6, -13.3, F], [3.5, -13.9, F], [2.05, -15.4, 6.5], [2.3, -17.3, 6.0], [4.4, -19.0, 5.55], [7.0, -19.5, PATH]],
    [[6, -13.3, F], [8.3, -13.8, F]], [[10.35, -15.35, PATH], [10.45, -16.7, PATH], [9.4, -18.6, PATH], [7.0, -19.5, PATH]],
    [[7.0, -19.5, PATH], [6.6, -21.3, PATH], [4.4, -22.9, PATH], [3.4, -25, PATH], [3.8, -28.6, PATH], [5.7, -31.6, LOW]],
    [[5.7, -31.6, LOW], [3.2, -32.3, LOW], [1.95, -33.6, LOW]], [[5.7, -31.6, LOW], [8.6, -32.1, LOW], [9.95, -33.4, LOW]],
    [[3.5, -36.5, F], [5.66, -37.0, F], [8.3, -36.5, F]], [[5.66, -37.0, F], [5.66, -38.9, F]],
  ] as P3[][],
  /** Flights of steps: top and bottom of each. */
  stairs: [[[8.3, -13.8, F], [10.35, -15.35, PATH]], [[3.5, -36.5, F], [1.95, -33.6, LOW]], [[8.3, -36.5, F], [9.95, -33.4, LOW]]] as [P3, P3][],
  /** Water: from the rocks by the east wall into a pool beside the path. */
  stream: [[13.2, -30.6, 7.05], [11.9, -29.6, 6.75], [10.7, -28.3, 6.25], [9.5, -27.2, 5.82], [8.5, -25.6, 5.74], [8.3, -24.2, 5.67]] as P3[],
  pool: { x: 8.2, z: -23.45, r: 1.25, y: 5.64 },
};
/** Middle line of the orchid house path. */
export const ORCHID: [number, number][] = [[-11.25, -9.5], [-11.18, -15], [-12.1, -18.2], [-12.38, -20.6], [-11.6, -23.3], [-10.6, -27.5], [-10.9, -33], [-11.77, -38.6]];
/** The little pool among the palms, and the bench that looks at it. */
export const POOL = { x: 12.2, z: -2.6, a: 2.5, b: 1.5, y: F + 0.06 };
export const BENCH = { x: 12.4, z: 2.46, t: -Math.PI / 2 };
/** A second one inside the front door, facing the old fig. */
export const BENCH2 = { x: 2.55, z: 22.3, t: -Math.PI / 2 };
/** The entrance: a pavilion with eight sides. Half width of its front side and of the whole, its middle, the eaves and the tip of its white tent roof, and
 *  the lower edge of the green skirt below the eaves. Measured from photos, with a door as the scale. */
export const PORCH = { a: 2.12, b: 3.9, z: 20.7, eave: 10.05, tip: 13.4, skirt: 9.02 };
/** Vault over the front wing, from the walls to its ridge: height, half width, where it starts in the main roof, and how far its rounded end reaches. */
export const VAULT: [number, number, number, number][] = [[9.75, 7.6, 10.52, 17.2], [10.9, 7.52, 10.43, 17.12], [11.8, 7.12, 10.18, 16.72], [12.7, 6.3, 9.31, 15.95], [13.55, 5.3, 8.2, 14.98], [14.57, 4.1, 6.57, 13.7], [15.8, 2.05, 6.57, 12.1], [17, 0, 6.57, 10.7]];
/** Straight-line table: x to y, held at both ends. */
export const table = (T: [number, number][]) => (x: number) => { let i = 1; while (i < T.length - 1 && x > T[i][0]) i++; const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0]))); };
/** Its height at a distance from its middle line, and over a line across it. */
export const vaultAt = table([...VAULT].reverse().map(([y, w]): [number, number] => [w, y])), vaultEnd = table([...VAULT].reverse().map(([y, , , b]): [number, number] => [b, y]));
/** The two flat stone wings beside it. */
export const WING = { x0: 3.9, x1: 10.3, z0: 17.4, z1: 22.75, top: 10.17 };
/** Corners of the pavilion moved outwards by `d`, going round from the left end of the front, seen from the park. */
export const porch = (d = 0): [number, number][] => { const { a, b, z } = PORCH, p = a + d * 0.4142, q = b + d; return [[-p, z + q], [p, z + q], [q, z + p], [q, z - p], [p, z - q], [-p, z - q], [-q, z - p], [-q, z + p]]; };
/** Height of the tent roof over a point, and how far a point is outside the pavilion's walls (negative inside). */
export const tent = (x: number, z: number) => { const { a, b, tip, eave } = PORCH, u = Math.abs(x), v = Math.abs(z - PORCH.z); return tip - (tip - eave) * Math.max(u / b, v / b, (u + v) / (a + b)); };
export const beyond = (x: number, z: number) => { const { a, b } = PORCH, u = Math.abs(x), v = Math.abs(z - PORCH.z); return Math.max(u - b, v - b, (u + v - a - b) * 0.7071); };
/** Labelled plants: where the label stands, and which way it faces (angle from +x towards +z). */
export const LABELS: Record<'fig' | 'coconut' | 'cycad' | 'vanilla' | 'show', { x: number; z: number; y: number; t: number }> = {
  fig: { x: 0.0, z: 12.5, y: F, t: Math.PI / 2 }, coconut: { x: -8.3, z: -6.0, y: F, t: -Math.PI / 2 }, cycad: { x: 5.95, z: -14.72, y: F, t: Math.PI / 2 },
  vanilla: { x: -13.65, z: -20.3, y: F, t: 0 }, show: { x: -11.75, z: -41.4, y: F, t: Math.PI / 2 },
};
/** Trees that stand only once, as x, z, height of the trunk and a number for their shape; palms also the length of a leaf,
 *  fan palms their size. Under the lantern there is height; towards the ends the roof comes down. */
export const FIG = { x: -1.2, z: 6.3 };
export const TRUNKS = {
  palms: [[-5.4, -0.9, 9.6, 3, 3.1], [3.2, -1.3, 10.3, 11, 3.2], [7.7, -1.0, 8.4, 19, 2.9], [0.3, -4.5, 5.6, 27, 3.0], [-13.8, -1.6, 5.0, 31, 3.2], [-17.0, 0.8, 3.3, 37, 2.6], [22.3, -1.4, 2.9, 43, 2.5], [-22.6, 1.4, 2.8, 47, 2.5]],
  coconut: [-8.1, -3.9, 6.2, 53, 3.4],
  fans: [[-11.2, 0.7, 4.4, 5, 1.05], [6.0, -4.3, 4.0, 9, 1], [-7.6, 14.2, 2.4, 13, 0.95], [7.5, 14.3, 2.6, 17, 0.95], [12.2, 8.0, 3.3, 21, 1], [-13.6, 9.6, 2.7, 25, 0.95], [21.4, 4.4, 2.5, 29, 0.9], [-21.6, -4.8, 2.4, 33, 0.9]],
  bananas: [[-16.0, 2.7, 2.2, 3], [5.0, 1.0, 2.8, 7], [20.6, -4.8, 2.3, 11], [-19.6, 6.8, 2.1, 15], [16.9, 5.2, 2.6, 19]],
  /** In the fern room, on the banks. */
  ferns: [[5.3, -17.3, 2.1, 3], [12.3, -20.8, 2.5, 7], [12.7, -25.8, 1.8, 13], [6.0, -34.3, 1.6, 17], [-0.5, -18.9, 1.7, 19], [13.2, -33.6, 1.5, 23]],
  /** Two old cycads there, and citrus trees in the corners of the palm house. */
  cycads: [[0.7, -26.3, 1.75, 11], [1.5, -28.3, 1.35, 41], [11.5, -28.0, 1.5, 5]],
  citrus: [[-15.6, 9.0, 3.6, 3], [15.4, 8.0, 3.9, 9], [20.4, -7.2, 3.0, 15], [-6.6, 11.9, 3.2, 21]],
};
/** Post that the vanilla climbs. */
export const VINE = { x: -14.2, z: -20.3 };
/** Orchid house: the pond under the west glass, and the tree stumps that carry the best plants, as x, z, height and radius. */
export const ORCHID_POND = { x: -14.15, z: -33.9, a: 1.12, b: 2.7, y: F + 0.14 };
export const STUMPS: [number, number, number, number][] = [
  [-9.1, -12.6, 0.72, 0.21], [-8.0, -14.2, 0.95, 0.24], [-9.5, -16.4, 0.6, 0.23], [-10.2, -20.6, 0.82, 0.22], [-9.3, -22.4, 0.55, 0.25], [-9.0, -26.0, 0.9, 0.22], [-8.6, -28.4, 0.66, 0.26], [-8.9, -31.6, 0.85, 0.22], [-9.0, -34.6, 0.6, 0.24], [-8.2, -36.4, 0.95, 0.2],
  [-13.4, -12.4, 0.75, 0.22], [-14.4, -15.6, 0.6, 0.25], [-14.6, -23.8, 0.85, 0.23], [-13.0, -27.4, 0.6, 0.24], [-14.4, -29.2, 0.9, 0.21],
];
/** Show house: the pond of the island bed; the bridge where the path crosses its outflow, from one z to the other; the head of the little cascade on the far
 *  side of it; and the pagoda beside that. */
export const LILY = { x: -13.75, z: -44.45, y: F + 0.14 };
export const BRIDGE = { x0: -18.32, x1: -16.72, z0: -45.75, z1: -43.35, y: F + 0.07 };
export const FALLS = { x0: -18.55, x1: -21.1, z: -44.3, w: 0.62, top: F + 0.98, steps: 5 };
export const PAGODA = { x: -21.05, z: -45.55, y: F + 0.72 };
/** Potting bench on the open strip between fern and orchid house. */
export const YARD = { x: -2.6, z: -15.2 };
