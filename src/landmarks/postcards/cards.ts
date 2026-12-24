import type { Voice } from '../../core/murmur';

const { PI } = Math;
/** Half the width and half the height of the picture on a card, and how far its middle lies below the middle of the view, all as tangents: whoever holds it up sees it exactly as large as
 *  the piece of the world it shows, on every screen and with every field of view. */
export const FIELD = { w: 0.45, h: 0.3, low: 0.1 };
/** Eyes over the ground. */
export const EYES = 1.66;
/** How near one has to be to the place where the picture was taken: metres, and radians across and up. */
export const NEAR = { d: 1.5, yaw: (3 / 180) * Math.PI, up: (4 / 180) * Math.PI };
/** The afternoon: Wednesday, September 1, 1909. */
export const AFTERNOON = 16;

export interface Card {
  id: string;
  /** Where the picture was taken: x, z, which way, how far up. */
  x: number; z: number; yaw: number; up: number;
  /** The mailbox, and which way its flap looks. */
  mail: [x: number, z: number, a: number];
  /** For the journal. */
  hood: string; title: string;
  /** Printed on the front, and written on the back. The address was crossed out by somebody at the post office. */
  print: string; text: string[]; to: string[];
  /** Whoever gets it, a hundred and seventeen years ago: name, voice, clothes, where they stand (x, z, yaw), and what they say. */
  who: { name: string; voice: Voice; wears: Wears; at: [number, number, number]; says: string; then?: string };
  /** Middle of the circle that turns back, and how far it reaches. */
  mid: [number, number]; r: number;
  /** How large the trees are in it. 1 leaves them alone. */
  trees: number;
  /** The street of the streetcar, from where to where, and that of the wagon. */
  car?: [number, number, number, number]; wagon?: [number, number, number, number];
  /** Metres along its street where the streetcar stops, and where it is in the picture. */
  stop?: number; begins?: number; /** The same for the wagon, and where the first pole of the wire stands. */ drives?: number; poles?: number;
  /** Sidewalks people go along. */
  walks: [number, number, number, number][];
  /** Hand-made places of today that are not there yet: the beginning of their names. */
  hide?: string[];
  /** Mapped buildings that are older or younger than the city's books say: a point in each. */
  old?: [number, number][]; young?: [number, number][];
  /** The number that stays, and where on a wall that is drawn by hand: x, height over the ground, z, the way it looks. With `post` it is on a hitching post by the curb, where all walls are
   *  ordinary houses: those change their clothes, and a number would hang in the air. */
  number: string; plate: [number, number, number, number]; post?: true;
}
export type Wears = 'gent' | 'lady' | 'worker' | 'cook' | 'child' | 'agent' | 'priest';

const LOW: Voice = { hz: 98, quick: 0.95 }, MAN: Voice = { hz: 126, quick: 1.05 }, WOMAN: Voice = { hz: 205, quick: 1.05 }, OLD: Voice = { hz: 178, quick: 0.86, rough: 0.2 };

export const CARDS: Card[] = [
  { id: 'armitage', x: -289, z: 218, yaw: -1.5, up: 0.07, mail: [-289.4, 203, -PI / 2], hood: 'Sheffield', title: 'The L at the end of the street',
    print: 'Armitage Avenue, looking east', text: ['Arrived. They moved the numbers. We did not move.'], to: ['Mrs. Emma Lund', '1409 Center St.', 'Chicago'],
    who: { name: 'Station agent', voice: MAN, wears: 'agent', at: [-281.6, 219.4, PI / 2], says: 'So that is where she lives.' },
    mid: [-250, 212], r: 135, trees: 0.4, car: [-140, 209.4, -400, 212.6], begins: 121, stop: 141, wagon: [-281, 214.1, -140, 212.4], drives: 40, walks: [[-268, 218.1, -196, 217.9], [-271, 201.2, -198, 200.2], [-298, 218.6, -372, 220]], plate: [-221.4, 1.9, 198.405, -PI / 2], number: '1409' },
  { id: 'michael', x: 722, z: 757, yaw: -2.45, up: 0.22, mail: [747, 799, PI / 2], hood: 'Old Town', title: 'St. Michael',
    print: 'St. Michael, Old Town', text: ['If one hears the bells one is in Old Town. I heard them in Milwaukee.'], to: ['Mr. Anton Beer', '383 Cleveland Ave.', 'Chicago'],
    who: { name: 'Bell ringer', voice: OLD, wears: 'worker', at: [727.6, 761.4, 0.85], says: 'I pulled too hard once.', then: 'Once.' },
    mid: [750, 790], r: 135, trees: 0.45, wagon: [741.2, 802, 744, 930], walks: [[749, 794, 800, 790.5], [752, 799.6, 826, 800], [739, 752, 740, 786], [732.4, 806, 734.6, 868]], young: [[760, 765]], plate: [767, 1.9, 802.49, PI / 2], number: '383' },
  { id: 'tavern', x: -1156.5, z: -2203.6, yaw: -2.5, up: 0.2, mail: [-1107, -2204.4, -PI / 2], hood: 'Lakeview', title: 'The tavern with the globe',
    print: 'Belmont and Southport Avenues', text: ['Will be late. The globe is larger than ours.'], to: ['Mr. Karl Ott', '1066 Belmont Ave.', 'Chicago'],
    who: { name: 'Tavern keeper', voice: LOW, wears: 'worker', at: [-1151.8, -2199.3, 0.85], says: 'He owes me for the first one, too.' },
    mid: [-1140, -2184], r: 130, trees: 0.4, car: [-1290, -2193.8, -1020, -2196.6], begins: 78, stop: 124, poles: 14, wagon: [-1149.2, -2290, -1147.4, -2110], walks: [[-1134, -2187.6, -1030, -2190], [-1112, -2206.6, -1030, -2208], [-1158, -2187.4, -1210, -2186], [-1134.6, -2184, -1133, -2114]], plate: [-1131.5, 1.9, -2185.99, PI / 2], number: '1066' },
  { id: 'roscoe', x: -2352, z: -2570, yaw: 1.52, up: 0.05, mail: [-2351, -2556, PI], hood: 'Roscoe Village', title: 'Roscoe Street from Robey Street',
    print: 'Roscoe Street from Robey Street', text: ['The streetcar stops at the door. It does not stop at night either.'], to: ['Mr. L. Hahn, Druggist', '1702 Roscoe St.', 'Chicago'],
    who: { name: 'Druggist', voice: MAN, wears: 'gent', at: [-2358.2, -2568.6, -PI / 2], says: 'She could have walked over and told me.' },
    mid: [-2385, -2577], r: 135, trees: 0.4, car: [-2510, -2577.6, -2255, -2580.6], begins: 129, stop: 151, wagon: [-2355.6, -2470, -2357.2, -2660], walks: [[-2370, -2568.8, -2444, -2567.8], [-2371, -2589.6, -2444, -2588.8], [-2351, -2574, -2262, -2573], [-2350.4, -2560, -2349.6, -2490]], plate: [-2347, 0.98, -2586.9, -PI / 2], post: true, number: '1702' },
  { id: 'orthodox', x: -2590, z: 2024, yaw: 1.05, up: 0.2, mail: [-2604, 1986, PI / 2], hood: 'Ukrainian Village', title: 'The cathedral on Leavitt Street',
    print: 'Holy Trinity, Leavitt Street', text: ['They sing without an organ. You would have liked it. Nobody clapped.'], to: ['Miss Olga Danko', '1121 N. Leavitt St.', 'Chicago'],
    who: { name: 'A singer', voice: LOW, wears: 'priest', at: [-2595.6, 2022.6, -1.75], says: 'Mmmmmmm.' },
    mid: [-2622, 2006], r: 130, trees: 0.45, wagon: [-2668.4, 2075, -2669.2, 1950], walks: [[-2526, 1984.4, -2654, 1987], [-2657.2, 1992, -2656, 2066], [-2621, 2068, -2530, 2065.6]], plate: [-2649.775, 1.9, 2000.4, PI], number: '1121' },
  { id: 'cafe', x: 1411.5, z: 126.4, yaw: 1.33, up: 0.0, mail: [1421, 154, 2.6], hood: 'Lincoln Park', title: 'Across South Pond',
    print: 'The New Refectory, Lincoln Park', text: ['The boats were all out.', 'Sunday again?'], to: ['Miss Clara Voss', '1711 N. Clark St.', 'Chicago'],
    who: { name: 'Clara', voice: WOMAN, wears: 'lady', at: [1410.2, 131.4, 0.5], says: 'Which Sunday?', then: 'I have been out here for every one of them.' },
    mid: [1372, 122], r: 150, trees: 1, walks: [[1414.6, 124.0, 1403.6, 144.2]], hide: ['ext:honeycomb', 'race-swans'],
    plate: [1344.4, 1.9, 108, -0.235], number: '1711' },
  { id: 'mansion', x: 721.5, z: -1204, yaw: 2.72, up: 0.17, mail: [718.6, -1180.6, 0.4], hood: 'Lincoln Park', title: 'The mansion on Wrightwood',
    print: 'Residence on Wrightwood Avenue', text: ['Madam, two stone ladies hold up your balcony. One looks tired.'], to: ['Mrs. H., at the Brewer\'s', '35 Wrightwood Ave.', 'Chicago'],
    who: { name: 'The cook', voice: WOMAN, wears: 'cook', at: [718.0, -1197.8, -0.5], says: 'The left one.', then: 'We bring her soup.' },
    mid: [708, -1174], r: 130, trees: 0.45, wagon: [806, -1229.4, 640, -1155.8], walks: [[720, -1181.6, 800, -1216], [700, -1175.4, 646, -1150], [695, -1190, 640, -1163], [713.4, -1200, 678, -1276]], plate: [694.48, 1.75, -1161.68, 1.991], number: '35' },
  { id: 'chimneys', x: 1743, z: 1020, yaw: -1.45, up: 0.225, mail: [1761, 983, PI / 2], hood: 'Gold Coast', title: 'Nineteen chimneys',
    print: 'Residence of the Archbishop', text: ['I counted the chimneys. Nineteen. Nobody believes me.'], to: ['Mr. Aloysius Reed', '623 N. State St.', 'Chicago'],
    who: { name: 'Gardener', voice: OLD, wears: 'worker', at: [1750.2, 1018.2, 1.3], says: 'Nineteen.', then: 'I have been counting since June.' },
    mid: [1782, 1014], r: 135, trees: 0.6, wagon: [1754.6, 1092, 1753.4, 984], walks: [[1766, 982.6, 1842, 982.2], [1764.4, 1030, 1765, 1090], [1742, 984, 1743, 1090], [1845, 986, 1846, 1040]], plate: [1777.745, 1.75, 1016.9, PI], number: '623' },
];
export const CARD = (id: string) => CARDS.find((c) => c.id === id)!;
