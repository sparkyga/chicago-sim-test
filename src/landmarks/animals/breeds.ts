import { shade, type V3 } from '../zoo/rig';
import type { Beast, Leg } from './beasts';
import { coated, step, type Paint, type R } from './mesh';

/** Dogs that walk with somebody: a labrador, a shepherd, a beagle and a small terrier. The smaller ones are cut from the big ones and get heads, ears and tails of their own. */
type P2 = [number, number];
const black = 0x1a1716;
/** Everything k times as large, and wide or narrow. */
function sized(b: Beast, k: number, fat = 1, o: Partial<Beast> = {}): Beast {
  const row = (r: R[]) => r.map(([x, y, w, h, d]): R => (d === undefined ? [x * k, y * k, w * k * fat, h * k] : [x * k, y * k, w * k * fat, h * k, d * k])), p2 = (p: P2): P2 => [p[0] * k, p[1] * k], v3 = (p: V3): V3 => [p[0] * k, p[1] * k, p[2] * k], leg = (l: Leg): Leg => ({ p: l.p.map(([x, y, z]): V3 => [x * k, y * k, z * k * fat]), w: l.w.map(([a, c]): P2 => [a * k * fat, c * k * fat]), foot: [l.foot[0] * k, l.foot[1] * k * fat, l.foot[2] * k] });
  return { ...b, torso: row(b.torso), head: row(b.head), tail: row(b.tail), hips: p2(b.hips), skull: p2(b.skull), t1: p2(b.t1), t2: p2(b.t2), ear: { ...b.ear, base: v3(b.ear.base), tip: v3(b.ear.tip), half: b.ear.half * k }, eye: b.eye.map((v, i) => (i < 4 ? v * k : v)), fore: leg(b.fore), hind: leg(b.hind), ...o };
}
/** A dog in one colour, paler below, with a black nose at the end of the muzzle. */
const plain = (hex: number, low: number, dark: number, nose: number): Beast['coat'] => {
  const head: Paint = (x, y, _z, _nx, ny) => (x > nose ? black : shade(shade(low, hex, step(-0.6, 0, ny)), dark, step(0.4, 0.9, ny) * 0.5 + (y > 0.7 ? 0 : 0)));
  return { torso: [coated(dark, hex, low, -0.5), 14], head: [head, 14], ear: dark, leg: [(_x, y) => shade(low, hex, step(0.05, 0.3, y) * 0.8 + 0.2), 14], foot: shade(hex, low, 0.5), tail: [hex, 14] };
};
/** Labrador: a broad head, ears that hang, a thick tail. */
const labrador = (hex: number, low: number, dark: number): Beast => ({
  tread: 'toes',
  torso: [[-0.372, 0.490, 0, 0], [-0.350, 0.495, 0.070, 0.070, 0.085], [-0.276, 0.500, 0.112, 0.100, 0.125], [-0.115, 0.495, 0.117, 0.104, 0.146], [0.045, 0.492, 0.126, 0.114, 0.172], [0.176, 0.492, 0.123, 0.117, 0.186], [0.250, 0.505, 0.097, 0.107, 0.150], [0.292, 0.520, 0, 0]],
  head: [[0.140, 0.515, 0.106, 0.104, 0.134], [0.245, 0.560, 0.096, 0.099, 0.124], [0.325, 0.628, 0.086, 0.086, 0.100], [0.388, 0.674, 0.088, 0.076, 0.080], [0.452, 0.671, 0.076, 0.060, 0.066], [0.502, 0.646, 0.053, 0.044, 0.050], [0.566, 0.632, 0.047, 0.038, 0.040], [0.604, 0.628, 0, 0]],
  tail: [[-0.335, 0.545, 0.038, 0.038], [-0.400, 0.520, 0.037, 0.037], [-0.470, 0.486, 0.034, 0.034], [-0.530, 0.448, 0.030, 0.030], [-0.585, 0.410, 0.024, 0.024], [-0.632, 0.378, 0.016, 0.016], [-0.664, 0.356, 0, 0]],
  hips: [-0.272, 0.480], skull: [0.350, 0.650], t1: [-0.345, 0.540], t2: [-0.500, 0.467],
  ear: { base: [0.372, 0.728, 0.066], tip: [0.392, 0.610, 0.108], half: 0.043, round: 0.7, side: 0.94, inner: dark },
  eye: [0.4700, 0.7000, 0.0610, 0.0130, 0x2a1b10],
  fore: { p: [[0.190, 0.470, 0.066], [0.163, 0.385, 0.082], [0.138, 0.322, 0.080], [0.170, 0.150, 0.075], [0.186, 0.047, 0.073]], w: [[0.060, 0.040], [0.082, 0.056], [0.050, 0.040], [0.0340, 0.0300], [0.0310, 0.0285]], foot: [0.080, 0.0340, 0.024] },
  hind: { p: [[-0.274, 0.520, 0.057], [-0.206, 0.368, 0.080], [-0.340, 0.178, 0.078], [-0.332, 0.112, 0.076], [-0.300, 0.044, 0.074]], w: [[0.070, 0.040], [0.105, 0.062], [0.048, 0.036], [0.0320, 0.0275], [0.0300, 0.0270]], foot: [0.080, 0.0330, 0.024] },
  coat: plain(hex, low, dark, 0.590),
});
/** Shepherd: longer, ears up, a black saddle and mask over tan, a bushy tail that hangs. */
const shepherd = (): Beast => {
  const tan = 0xb98448, pale = 0xd8b988, L = labrador(tan, pale, black), saddle: Paint = (x, _y, _z, _nx, ny) => shade(shade(pale, tan, step(-0.7, -0.2, ny)), black, step(0.05, 0.4, ny + (x < -0.26 ? -0.25 : x > 0.12 ? -0.3 : 0)));
  return {
    ...L,
    torso: [[-0.392, 0.500, 0, 0], [-0.368, 0.500, 0.064, 0.066, 0.078], [-0.290, 0.505, 0.104, 0.094, 0.122], [-0.120, 0.508, 0.108, 0.100, 0.138], [0.050, 0.508, 0.116, 0.112, 0.170], [0.185, 0.512, 0.114, 0.118, 0.188], [0.258, 0.525, 0.090, 0.106, 0.150], [0.300, 0.540, 0, 0]],
    head: [[0.150, 0.530, 0.104, 0.106, 0.136], [0.262, 0.582, 0.100, 0.104, 0.134], [0.350, 0.655, 0.090, 0.090, 0.104], [0.418, 0.700, 0.084, 0.070, 0.074], [0.480, 0.698, 0.066, 0.054, 0.056], [0.530, 0.680, 0.044, 0.040, 0.041], [0.604, 0.664, 0.035, 0.032, 0.031], [0.642, 0.659, 0, 0]],
    tail: [[-0.345, 0.530, 0.044, 0.044], [-0.408, 0.480, 0.058, 0.058], [-0.460, 0.408, 0.066, 0.066], [-0.500, 0.330, 0.068, 0.068], [-0.532, 0.254, 0.058, 0.058], [-0.556, 0.188, 0.036, 0.036], [-0.570, 0.142, 0, 0]],
    hips: [-0.290, 0.485], skull: [0.382, 0.680], t1: [-0.365, 0.518], t2: [-0.482, 0.372],
    ear: { base: [0.402, 0.752, 0.050], tip: [0.398, 0.872, 0.066], half: 0.040, round: 0.3, side: -0.55, inner: 0xc79f79 },
    eye: [0.4900, 0.7200, 0.0540, 0.0120, 0x5a3512],
    coat: { torso: [saddle, 14], head: [(x, y, z, _nx, ny) => (x > 0.628 ? 0x141210 : x > 0.535 || (x > 0.49 && y < 0.69) ? shade(0x2a2320, tan, step(0.56, 0.50, x) * 0.5) : Math.hypot(x - 0.49, y - 0.72) < 0.02 && Math.abs(z) > 0.03 ? 0x33291f : shade(tan, 0x5b432c, step(0.2, 0.9, ny))), 14], ear: 0x3a2c20, leg: [(_x, y) => shade(tan, 0x9c6e3b, step(0.25, 0.45, y)), 14], foot: 0xb68a55, tail: [(x, y) => (y < 0.24 || x > -0.42 ? 0x2a211b : 0x6b4e30), 15] },
  };
};
/** Beagle: a small hound in three colours, with long ears and a tail that stands up with a white tip. */
const beagle = (): Beast => {
  const k = 0.645, white = 0xf1ece1, tan = 0xa8632c, B = sized(labrador(tan, white, black), k, 1.04), s = (v: number) => v * k, all = (r: number[][]) => r.map((q) => q.map(s) as unknown as R);
  return {
    ...B,
    ear: { base: [s(0.372), s(0.716), s(0.070)], tip: [s(0.408), s(0.560), s(0.112)], half: s(0.052), round: 0.9, side: 0.94, inner: 0x7f4a22 },
    tail: all([[-0.335, 0.550, 0.033, 0.033], [-0.392, 0.560, 0.031, 0.031], [-0.450, 0.572, 0.029, 0.029], [-0.508, 0.584, 0.027, 0.027], [-0.560, 0.596, 0.024, 0.024], [-0.604, 0.606, 0.017, 0.017], [-0.630, 0.612, 0, 0]]), t1: [s(-0.345), s(0.552)], t2: [s(-0.480), s(0.578)],
    coat: {
      torso: [(x, _y, _z, _nx, ny) => shade(shade(white, tan, step(-0.35, -0.1, ny - (x > s(0.18) ? 0.5 : 0))), black, step(0.0, 0.25, ny - (x > s(0.10) ? 0.3 : 0) - (x < s(-0.30) ? 0.3 : 0))), 14],
      head: [(x, y, z, _nx, ny) => (x > s(0.590) ? black : x > s(0.52) || (Math.abs(z) < s(0.017) && ny > 0.2 && x > s(0.40)) || y < s(0.60) || (x < s(0.26) && ny < 0.2) ? white : shade(tan, 0x7f4a22, step(0.3, 0.9, ny) * 0.6)), 14],
      ear: 0x8f5426, leg: [(_x, y) => (y < s(0.34) ? white : shade(white, tan, step(s(0.34), s(0.42), y))), 14], foot: white, tail: [(x) => (x < s(-0.52) ? white : x > s(-0.40) ? 0x2a211b : 0x3a2a1e), 14],
    },
  };
};
/** A small shaggy terrier with a square muzzle, ears that fold over and a tail like a flag. */
const terrier = (hex: number, low: number, dark: number): Beast => {
  const k = 0.565, B = sized(labrador(hex, low, dark), k, 1.12), s = (v: number) => v * k, all = (r: number[][]) => r.map((q) => q.map(s) as unknown as R);
  return {
    ...B,
    head: all([[0.140, 0.520, 0.112, 0.108, 0.136], [0.236, 0.585, 0.104, 0.104, 0.124], [0.300, 0.672, 0.098, 0.098, 0.106], [0.352, 0.728, 0.104, 0.090, 0.094], [0.412, 0.722, 0.092, 0.076, 0.082], [0.462, 0.698, 0.074, 0.058, 0.070], [0.520, 0.688, 0.066, 0.052, 0.064], [0.556, 0.684, 0, 0]]), skull: [s(0.318), s(0.700)],
    ear: { base: [s(0.332), s(0.800), s(0.064)], tip: [s(0.392), s(0.722), s(0.118)], half: s(0.046), round: 0.5, side: 0.86, inner: dark },
    eye: [s(0.4350), s(0.7500), s(0.0740), s(0.0150), 0x1c120c],
    tail: all([[-0.335, 0.555, 0.042, 0.042], [-0.372, 0.598, 0.046, 0.046], [-0.404, 0.648, 0.046, 0.046], [-0.430, 0.700, 0.043, 0.043], [-0.450, 0.748, 0.036, 0.036], [-0.464, 0.786, 0.024, 0.024], [-0.472, 0.806, 0, 0]]), t1: [s(-0.340), s(0.560)], t2: [s(-0.418), s(0.676)],
    coat: { torso: [coated(shade(hex, dark, 0.3), hex, low, -0.5), 15], head: [(x, y, _z, _nx, ny) => (x > s(0.545) ? black : shade(shade(hex, low, step(s(0.44), s(0.52), x) * 0.8 + (y < s(0.66) ? 0.4 : 0)), dark, step(0.4, 0.95, ny) * 0.25)), 15], ear: dark, leg: [(_x, y) => shade(low, hex, step(s(0.05), s(0.3), y)), 15], foot: low, tail: [hex, 15] },
  };
};
export const BREEDS = {
  labrador: [() => labrador(0xd9b57a, 0xeed9b0, 0xc79c5d), () => labrador(0x242021, 0x2f2a2a, 0x191616), () => labrador(0x5a3521, 0x6d452d, 0x472817)],
  shepherd: [shepherd], beagle: [beagle],
  terrier: [() => terrier(0xcdb48c, 0xe2d2b4, 0xa98f68), () => terrier(0x5c5a5b, 0x8b8885, 0x343233)],
};
export type Breed = keyof typeof BREEDS;
