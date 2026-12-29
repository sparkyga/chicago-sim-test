/** Building colours by style, as they look in daylight. Chosen by hand to suit Chicago's housing stock. Which one a house gets is
 *  decided once per row, by age and part of the city, in pipeline/build_houses.py. */
export const STYLE = {
  GARAGE: 0, FRAME: 1, BRICK: 2, GREYSTONE: 3, COURTYARD: 4, STORE: 5, MODERN: 6, INDUSTRIAL: 7, BIGBOX: 8,
  CIVIC: 9, TOWER_OLD: 10, TOWER_CONCRETE: 11, TOWER_GLASS: 12, CHURCH: 13, DECK: 14, CANOPY: 15,
} as const;

const hex = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
/** Face brick: red, deep red, brown red, orange red, brown, plum, buff, cream, tan. The order is known to build_houses.py. */
const FACE = [0x8c5244, 0x79453a, 0x775041, 0x986251, 0x745b4a, 0x644c45, 0xad9068, 0xc2ae88, 0x9f7f5f];
const W: number[][][] = [
  /* garage */ [0xc9c1b2, 0xb39c80, 0xa06a52, 0x9b968d, 0xd3cdc1, 0x8f5a48, 0xb6b3a9, 0xa98f72],
  /* frame */ [0xd9d3c4, 0xb9c3c2, 0x8fa39c, 0xd6c48e, 0xa39482, 0x8b9b7e, 0xe3dfd5, 0x71848f, 0xbd9a80, 0x5f6b70, 0x97614c, 0x51604f, 0xc7b9a0],
  /* brick */ FACE,
  /* greystone */ [0xb1ac9e, 0xa29e93, 0xbfb8a6, 0x97938a, 0xada38f],
  /* courtyard */ FACE,
  /* store */ FACE,
  /* modern */ [0x8c5747, 0x744c41, 0x876a56, 0xbdb19b, 0x5f5a57, 0x9f7e64, 0xcac3b4, 0x7b4b3f, 0x4a4b4e, 0xab977c, 0x8c5745],
  /* industrial */ [0x8b5847, 0x9f8a6d, 0x83786b, 0xb0a48f, 0x755044, 0x9c6950],
  /* bigbox */ [0xc6b9a2, 0xaf9f89, 0xa57758, 0xcdc5b5],
  /* civic */ [0xa56f4b, 0xb89c74, 0x91503c, 0xc2b192],
  /* tower_old */ [0x8f5b48, 0xad8f69, 0x7c4c40, 0xc2a981, 0x8f6a50],
  /* tower_concrete */ [0xc4baa7, 0xb1a797, 0xa29180, 0xcfc7b8, 0x9d6f57, 0x8c8378],
  /* tower_glass: tinted, black steel, white floors. The shader tells the three by their colour. */ [0x7f9aa7, 0x2b2c2e, 0x8fa3ab, 0xdedbd2, 0x6d8a98, 0x302c28, 0xa2afb2, 0xd8dad6],
  /* church */ [0xac9d82, 0x96573f, 0xbaac90, 0x87493a],
  /* parking */ [0xb9b2a5, 0xa9a297],
  /* canopy */ [0xcfcac0, 0xb8b3a9],
].map((p) => p.map(hex));

/** What fronts were seen on photographs for the book: 7,509 of them, brought down to these, the loudest a little calmer. From tone 256 on, for every kind of wall. How many there are of each, by
 *  decade and part of the city, stands in pipeline/colors.json, in the same order. */
const SEEN = [
  /* face brick */ 0x5f483f, 0x4d5054, 0x74463c, 0x6f4c40, 0x80493b, 0x8a4a3c, 0x8e473d, 0x605c59, 0x8c5246, 0x964f40, 0x87594a, 0x9f5040, 0x826051, 0x985645, 0x975f4e, 0xa05b47, 0xa75d47, 0x98674e, 0x94685a, 0x82705f, 0xa3644c, 0xac6849, 0x9a7558, 0xa8705a, 0x9c7668, 0xaf7552, 0xa67f4e, 0xa98662, 0x9a8a7a, 0x8b8d8d, 0xa88670, 0xb4875b, 0xb09468, 0xbb9a63, 0xb59f80, 0xc2a873, 0xb3aca0, 0xcdb98c, 0xd3cab4, 0xdcdbd4,
  /* boards and plaster */ 0x3e4247, 0x5e443b, 0x4a5a7c, 0x565d66, 0x8a4a48, 0x4a6455, 0x9c4e44, 0x6f7478, 0x8a7763, 0x5f7f92, 0x9e7449, 0x7f8c96, 0x8a8d8a, 0xa58e6c, 0x9c9688, 0x8fa08c, 0x9aa2aa, 0x86a6c0, 0xb7a88c, 0xb0aa9b, 0xaeb487, 0xaeb2b0, 0x9fb89a, 0xc4b182, 0xa9b6c0, 0xd0bd7b, 0xc9c2b0, 0xc5c8c4, 0xc3d2dc, 0xddd3b0, 0xe0d49c, 0xe5d586, 0xddd8bf, 0xdcd8cc, 0xd9dcdd, 0xe6e7e4,
  /* limestone and grey stone */ 0x855a4d, 0x97806f, 0x9f998c, 0xa6997f, 0xb1976a, 0xb1a793, 0xbfae90, 0xb5b0a3, 0xcab993, 0xc8c1b1, 0xd2c7ae, 0xdad6ca,
  /* panels, dark brick and plaster of new houses */ 0x3a3d42, 0x4a4644, 0x5d4b44, 0x6d4840, 0x4a545e, 0x665349, 0x5c5d60, 0x7a5745, 0x8a4f42, 0x7d6356, 0x9a5946, 0x726963, 0x95604e, 0x8f6e58, 0x7f8385, 0xaa7a58, 0x9b7f6a, 0x9a948c, 0xb2985f, 0xb09a78, 0xc0ac7e, 0xa9b0b3, 0xbfb192, 0xc3baa8, 0xcfcbbf, 0xe0dfd9,
].map(hex);

/** `tone` picks the colour, `row` a small shift that the houses of a row share, `seed` one of its own for every house. */
export function buildingColor(style: number, tone: number, row: number, seed: number): number[] {
  const p = W[style] ?? W[2], c = tone > 255 ? SEEN[(tone - 256) % SEEN.length] : p[tone % p.length], j = (0.92 + ((row & 63) / 63) * 0.13) * (0.985 + ((seed & 15) / 15) * 0.03), w = (((row >> 6) & 15) / 15 - 0.5) * 0.05;
  return [Math.min(255, c[0] * j * (1 + w)), Math.min(255, c[1] * j), Math.min(255, c[2] * j * (1 - w))];
}

/** Chicago common brick: buff, salmon, rose, gray with soot. And the paints of the walls that somebody has painted. */
const S = [0xa08c76, 0x957c6d, 0xa5957f, 0x81746a, 0x977b6c, 0x91887b, 0xaa9d8a, 0x7a6a61, 0xa0897a, 0x8c7f70, 0xa98f7d].map(hex), PAINTED = [0xbab6ab, 0x8b8d8a, 0xc3bba7, 0x6c6d6b, 0xa9a08f, 0x7c4a3f].map(hex);
/** Side and rear walls of masonry buildings are common brick, not face brick. */
export function sideColor(style: number, seed: number, front: number[]): number[] {
  if (style === STYLE.BRICK || style === STYLE.GREYSTONE || style === STYLE.STORE || style === STYLE.COURTYARD) {
    const paint = (seed * 97) % 100 < 9, c = paint ? PAINTED[(seed * 31) % PAINTED.length] : S[(seed * 131) % S.length], k = paint || style === STYLE.GREYSTONE ? 0.04 : style === STYLE.COURTYARD ? 0.3 : 0.12;
    return c.map((v, i) => v * (1 - k) + front[i] * k);
  }
  return front;
}

/** Tar, felt, gravel, silver paint in every stage of wear, now and then something new and light; membranes for what is new or big. From the air
 *  the mix of dark, middle and light makes the city, so no tone may win. */
const FLAT = [0x454546, 0x565452, 0x6b655c, 0x7a7873, 0x8c8a85, 0x9c9b97, 0xadaca8, 0x64625f, 0x827b70, 0x504e4d, 0xa3a19b, 0xbdbcb8, 0x746f67].map(hex), SHEET = [0xc6c5c0, 0xb3b2ae, 0x9b9a97, 0x807f7d, 0x565657, 0xa8a7a3].map(hex);
/** Shingles: brown and grey, new ones dark, old ones bleached. */
const PITCH = [0x5a514b, 0x665749, 0x4b4a4d, 0x7d7a74, 0x6d6051, 0x5b433b, 0x8b877e, 0x474f4d, 0x55504c, 0x77706a, 0x62666a].map(hex);
export function roofColor(style: number, seed: number, pitched = false): number[] {
  const p = pitched ? PITCH : style === STYLE.MODERN && seed % 3 || style === STYLE.BIGBOX || style === STYLE.TOWER_GLASS || style === STYLE.TOWER_CONCRETE ? SHEET : FLAT;
  return p[(seed * 53) % p.length];
}

/** Paints of cars as they are sold: three of four white, black, gray or silver. Yellow is for taxis. */
export const PAINT = [0xeceae5, 0x1d2024, 0x7c8287, 0xeceae5, 0x23436b, 0x24272b, 0xc2c6c9, 0x4d5359, 0xe4e3de, 0x1d2024, 0x7d1f22, 0x8f9599, 0xeceae5, 0x4d5359, 0x2f5f86, 0x24272b, 0xc2c6c9, 0x5d6a5c, 0x9c9f9d, 0xeceae5, 0x1d2024, 0x8e2f27, 0x4d5359];
/** Those of the older ones: more colour, more beige, and dull by now. */
export const FADED = [0xb9ad96, 0x7d8386, 0x6e2b2c, 0x3a4d42, 0xd8d5cc, 0x34404e, 0xa8acae, 0x8b7f6a, 0x2b2d30, 0x47657e, 0xc4c1b8];

/** Sizes of car bodies: length, half width, height. In this order: sedan, crossover, small crossover, pickup, minivan, delivery van, then an old sedan, an old sport utility, an electric crossover, a big sport utility, a small electric car and a square one. */
export const CARS: [number, number, number][] = [[4.75, 0.92, 1.48], [4.65, 0.94, 1.76], [4.15, 0.89, 1.6], [5.7, 0.99, 1.94], [5.1, 0.98, 1.77], [5.9, 1.02, 2.55], [4.68, 0.9, 1.47], [4.56, 0.92, 1.72], [4.65, 0.94, 1.64], [5, 0.97, 1.88], [4.08, 0.88, 1.63], [4.65, 0.93, 1.87]];
/** Bodies from another time. */
export const OLD = (body: number) => body === 6 || body === 7;
/** What stands in a place of each size, in percent: the place has the length and the width of the first six bodies. */
const FIT: [number, number][][] = [[[0, 45], [6, 29], [1, 26]], [[1, 46], [8, 27], [7, 18], [11, 9]], [[2, 58], [10, 42]], [[3, 80], [9, 20]], [[4, 45], [9, 55]], [[5, 100]]];
/** The body of a car at the curb: `v` between 0 and 255 says how big its place is (the same rule as in pipeline/build_curbs.py), and with the number `i` of the car which of those that fit stands there. */
export const carOf = (v: number, i: number) => { const q = (v * 7) % 100, l = FIT[q < 36 ? 0 : q < 72 ? 1 : q < 83 ? 2 : q < 91 ? 3 : q < 97 ? 4 : 5]; let r = (v * 53 + i * 37) % 100, k = 0; while (r >= l[k][1]) r -= l[k++][1]; return l[k][0]; };
