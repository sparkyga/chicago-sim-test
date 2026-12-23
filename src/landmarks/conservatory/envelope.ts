import { F, X, Z0 } from './plan';

const { abs, min, max, hypot } = Math;
type Row = [number, number];
/** Height along a table of distance and height, from the outside in. */
const up = (T: Row[], q: number) => { if (q >= T[0][0]) return 0; for (let i = 1; i < T.length; i++) if (q >= T[i][0]) return T[i][1] + ((q - T[i][0]) / (T[i - 1][0] - T[i][0])) * (T[i - 1][1] - T[i][1]); return T[T.length - 1][1]; };
const LONG: Row[] = [[25.75, 8.35], [24.3, 9.7], [24.2, 11.6], [19.6, 14.3], [15, 16.9]], WIDE: Row[] = [[11.45, 8.35], [10.25, 9.7], [10.15, 11.6], [6.9, 14.3], [0, 16.9]], SLANT: Row[] = [[22.0, 8.35], [20.75, 9.7], [20.65, 11.6], [16.7, 14.3], [11.2, 16.9]];
const EAST: Row[] = [[15.3, 8.4], [13.2, 9.7], [6.8, 13.5]], WEST: Row[] = [[1.9, 8.4], [-0.24, 9.7], [-6.8, 13.5]], HIP: Row[] = [[14.1, 9.7], [10.5, 13.5]];
const BARREL: Row[] = [[5.17, 9.95], [4.7, 10.6], [3.1, 11.55], [1.2, 12.3], [0, 12.55]], GABLE: Row[] = [[4.68, 9.95], [3.85, 10.8], [2.05, 11.9], [0, 12.95]], ROUND: Row[] = [[5.36, 9.95], [4.7, 10.95], [3.2, 12.55], [1.5, 13.75], [0, 14.25]];

/** Height of the glass over a point of the house's frame, 0 where there is none: outside, or in the wall. */
export function glass(x: number, z: number): number {
  const a = abs(x), h = abs(z - Z0), vault = min(12.4 + (7.6 - a) * 0.605, 12.4 + (17.1 - z) * 0.7);
  if (z > 17.3) return z < 24.4 && a < 3.8 ? min(10.5 + (3.9 - a) * 0.7, 13) : 0;
  if (z > Z0 + 10.2 && a < 10.2) return a > 7.7 ? 8.35 + (10.3 - a) * 0.53 : vault;
  if (z > X.back + 0.1 || (a > 15.95 && h < 11.45)) {
    if (a < 11.2 && h < 6.2) return 17.45 + min((6.45 - h) * 0.7, (11.5 - a) * 0.75);
    const y = min(up(LONG, a), up(WIDE, h), up(SLANT, a * 0.745 + h * 0.667));
    return z > 6 && a < 7.5 ? max(y, vault) : y;
  }
  if (z > X.back - 0.1) return 0;
  if (z > X.north + 0.1) return x > X.orchidW + 0.1 && x < -5.5 ? up(BARREL, abs(x + 10.65)) : x > -1.9 && x < X.fernE ? min(up(EAST, x), up(WEST, -x), up(HIP, abs(z - (X.back + X.north) / 2))) : 0;
  if (z > X.north - 0.1) return 0;
  if (x > -12.5) return x < 15.5 ? up(GABLE, abs(z - (X.north + X.showN) / 2)) : 0;
  return up(ROUND, x > -17.6 ? abs(z + 43.9) : hypot(x + 17.6, z + 43.9));
}

/** Pull a point that would stick out back under the glass, towards a place inside. */
export function press(p: [number, number, number], x0: number, z0: number): [number, number, number] {
  let [x, y, z] = p;
  // The further it would reach through, the more it bends down, so that no two leaves end up in one plane.
  for (let i = 0; i < 12; i++) { const g = glass(x, z) - 0.09; if (g > max(F + 0.4, y - 0.7)) return [x, y > g ? g - (y - g) * 0.4 : y, z]; x += (x0 - x) * 0.12; z += (z0 - z) * 0.12; }
  return [x, min(y, max(F, glass(x, z) - 0.09)), z];
}

/** Same house: the walls towards the ferns, the orchids and the show are glass too. */
export const together = (z0: number, z1: number) => z0 > X.back === z1 > X.back && z0 > X.north === z1 > X.north;
