/** What each kind looks like, as one side view: outline, fins, colours and markings. The journal shows the drawing,
 *  body.ts wraps the same drawing around a solid body. Everything is measured in shares of the whole length: x runs
 *  from the nose (0) to the tip of the tail (1), y is up from the middle line. */

type P = [number, number];
/** Along the back or belly from x0 to x1, height at the front and at the back. `s` is a spiny edge, `l` leans it back. */
interface Fin { x0: number; x1: number; h0: number; h1: number; s?: 1; l?: number }
const fin = (x0: number, x1: number, h0: number, h1: number, s?: 1, l?: number): Fin => ({ x0, x1, h0, h1, s, l });

export interface Form {
  /** Depth and width of the body, where it is deepest (0 nose, 1 tail root), and depth of the tail root as a share of the depth. */
  deep: number; wide: number; at: number; root: number;
  /** 0.4 is a blunt nose, 1 a pointed one. `snout` is a flat beak, `hump` the share of the depth above the middle line. */
  nose: number; snout?: number; hump?: number;
  tail: ['fork' | 'deep' | 'notch' | 'square' | 'round' | 'shark', number, number];
  back: number; side: number; belly: number; fin: number; /** Colour of the fins underneath, if different. */ low?: number;
  dorsal: Fin[]; anal?: Fin[]; adipose?: number; pelvic?: P; /** Position and length of the breast fin. */ breast?: [number, number, number];
  barbels?: number;
  /** x, y, radius, colour of the ring. */
  eye: [number, number, number, number];
  /** Length and height of the mouth line. */
  mouth: P;
  marks: Mark[];
}
type Mark =
  | ['bars', number, number, number, number, number] // how many, colour, strength, from x, to x
  | ['spots', number, number, number, number, number, number?] // how many, colour, radius, from and to (1 back, -1 belly), halo colour
  | ['blotch', number, number, number, number, number, number] // x, y, rx, ry, colour, strength
  | ['band', number, number, number, number] // y, thickness, colour, strength
  | ['scales', number, number] // size, strength
  | ['mottle', number, number, number] // how many, colour, strength
  | ['cheek', number, number] // how many wavy lines, colour
  | ['scutes', number]; // colour

const EYE = 0xd9b45a;
export const FORMS: Record<string, Form> = {
  goby: { deep: 0.2, wide: 0.2, at: 0.2, root: 0.4, nose: 0.5, tail: ['round', 0.2, 0.17], back: 0x5e5342, side: 0x958566, belly: 0xd8ceb6, fin: 0xa39678, dorsal: [fin(0.3, 0.42, 0.085, 0.05, 1), fin(0.46, 0.78, 0.075, 0.055)], anal: [fin(0.52, 0.77, 0.05, 0.045)], breast: [0.27, -0.01, 0.15], pelvic: [0.27, 0.1], eye: [0.1, 0.062, 0.03, 0xcdbb8b], mouth: [0.075, -0.012], marks: [['mottle', 26, 0x43392b, 0.55], ['blotch', 0.388, 0.102, 0.019, 0.018, 0x14110f, 1]] },
  alewife: { deep: 0.25, wide: 0.1, at: 0.38, root: 0.3, nose: 0.72, hump: 0.44, tail: ['deep', 0.21, 0.26], back: 0x2f5560, side: 0xc9d6da, belly: 0xf5f6f3, fin: 0xb9c4c2, dorsal: [fin(0.4, 0.54, 0.09, 0.03)], anal: [fin(0.62, 0.77, 0.04, 0.02)], breast: [0.23, -0.07, 0.11], pelvic: [0.43, 0.06], eye: [0.075, 0.018, 0.03, 0xe8e6d8], mouth: [0.05, -0.004], marks: [['scales', 0.026, 0.1], ['blotch', 0.23, 0.045, 0.013, 0.013, 0x22333a, 0.9]] },
  perch: { deep: 0.27, wide: 0.14, at: 0.35, root: 0.3, nose: 0.75, hump: 0.56, tail: ['fork', 0.18, 0.21], back: 0x47542a, side: 0xd8a937, belly: 0xf4efdc, fin: 0x8d8848, low: 0xe57a25, dorsal: [fin(0.26, 0.49, 0.105, 0.05, 1), fin(0.53, 0.7, 0.085, 0.04)], anal: [fin(0.6, 0.71, 0.075, 0.035)], breast: [0.245, -0.045, 0.1], pelvic: [0.29, 0.1], eye: [0.085, 0.03, 0.022, EYE], mouth: [0.065, -0.012], marks: [['bars', 7, 0x2f3a1c, 0.85, 0.24, 0.76]] },
  rockbass: { deep: 0.39, wide: 0.17, at: 0.36, root: 0.3, nose: 0.62, tail: ['notch', 0.17, 0.24], back: 0x45422a, side: 0x9c8b4c, belly: 0xd9ca9c, fin: 0x6f683e, dorsal: [fin(0.28, 0.53, 0.08, 0.075, 1), fin(0.53, 0.74, 0.12, 0.06)], anal: [fin(0.5, 0.6, 0.07, 0.08, 1), fin(0.6, 0.74, 0.12, 0.06)], breast: [0.27, -0.055, 0.12], pelvic: [0.31, 0.12], eye: [0.1, 0.04, 0.033, 0xc9341f], mouth: [0.09, -0.02], marks: [['spots', 90, 0x2e2a17, 0.0085, 0.6, -0.75], ['mottle', 7, 0x35311c, 0.35], ['blotch', 0.24, 0.035, 0.014, 0.014, 0x1b1912, 0.9]] },
  smallmouth: { deep: 0.275, wide: 0.15, at: 0.36, root: 0.36, nose: 0.68, tail: ['notch', 0.18, 0.24], back: 0x4a3e1f, side: 0x9b7c38, belly: 0xe7dbb4, fin: 0x7b6a37, dorsal: [fin(0.3, 0.5, 0.06, 0.045, 1), fin(0.51, 0.7, 0.095, 0.05)], anal: [fin(0.59, 0.71, 0.075, 0.045)], breast: [0.26, -0.045, 0.1], pelvic: [0.3, 0.09], eye: [0.095, 0.035, 0.022, 0xb4522a], mouth: [0.095, -0.022], marks: [['bars', 11, 0x4a3b1a, 0.5, 0.26, 0.8], ['cheek', 3, 0x5a4720], ['scales', 0.022, 0.08]] },
  drum: { deep: 0.31, wide: 0.13, at: 0.3, root: 0.24, nose: 0.6, hump: 0.7, tail: ['round', 0.17, 0.18], back: 0x63676b, side: 0xb4b8ba, belly: 0xf4f3ef, fin: 0x9ea2a3, dorsal: [fin(0.29, 0.44, 0.1, 0.035, 1), fin(0.45, 0.8, 0.06, 0.05)], anal: [fin(0.58, 0.68, 0.075, 0.04)], breast: [0.25, -0.035, 0.16], pelvic: [0.29, 0.11], eye: [0.09, 0.03, 0.022, 0xe3dcc0], mouth: [0.06, -0.045], marks: [['scales', 0.027, 0.16]] },
  coho: { deep: 0.235, wide: 0.12, at: 0.4, root: 0.34, nose: 0.78, tail: ['notch', 0.15, 0.22], back: 0x25505f, side: 0xc6d2d6, belly: 0xf7f8f5, fin: 0x74898c, dorsal: [fin(0.42, 0.54, 0.09, 0.045)], anal: [fin(0.67, 0.77, 0.06, 0.03)], adipose: 0.75, breast: [0.21, -0.055, 0.1], pelvic: [0.5, 0.065], eye: [0.075, 0.022, 0.016, 0xd8d3a8], mouth: [0.1, -0.012], marks: [['scales', 0.016, 0.07], ['spots', 34, 0x14252b, 0.0065, 0.95, 0.38]] },
  steelhead: { deep: 0.225, wide: 0.12, at: 0.4, root: 0.36, nose: 0.75, tail: ['square', 0.14, 0.21], back: 0x3f585c, side: 0xc3cecd, belly: 0xf4f4f0, fin: 0x829190, dorsal: [fin(0.42, 0.55, 0.09, 0.05)], anal: [fin(0.68, 0.77, 0.065, 0.03)], adipose: 0.76, breast: [0.21, -0.052, 0.1], pelvic: [0.51, 0.065], eye: [0.075, 0.024, 0.016, 0xd8d3a8], mouth: [0.095, -0.012], marks: [['band', 0.0, 0.055, 0xe0808c, 0.6], ['spots', 80, 0x1c2a2c, 0.006, 0.95, 0.05]] },
  brown: { deep: 0.25, wide: 0.13, at: 0.4, root: 0.38, nose: 0.72, tail: ['square', 0.14, 0.21], back: 0x4f3f20, side: 0xb88d46, belly: 0xf0e0b4, fin: 0x94793f, dorsal: [fin(0.41, 0.54, 0.09, 0.05)], anal: [fin(0.67, 0.76, 0.065, 0.035)], adipose: 0.75, breast: [0.21, -0.058, 0.105], pelvic: [0.5, 0.07], eye: [0.075, 0.026, 0.017, 0xd8c48a], mouth: [0.105, -0.012], marks: [['spots', 46, 0x231a10, 0.0095, 0.9, -0.2, 0xdcc489], ['spots', 11, 0xb8371f, 0.0085, 0.25, -0.3, 0xe6d3a0]] },
  laker: { deep: 0.225, wide: 0.12, at: 0.4, root: 0.32, nose: 0.76, tail: ['fork', 0.17, 0.24], back: 0x3b4842, side: 0x7d8a7d, belly: 0xe9e8da, fin: 0x7e8a78, low: 0xc99a6b, dorsal: [fin(0.42, 0.54, 0.085, 0.045)], anal: [fin(0.67, 0.76, 0.065, 0.03)], adipose: 0.75, breast: [0.21, -0.052, 0.1], pelvic: [0.5, 0.07], eye: [0.075, 0.024, 0.016, 0xd8d3a8], mouth: [0.105, -0.012], marks: [['spots', 150, 0xdedcc0, 0.007, 0.95, -0.55]] },
  burbot: { deep: 0.16, wide: 0.15, at: 0.24, root: 0.32, nose: 0.55, tail: ['round', 0.1, 0.12], back: 0x453a20, side: 0x8b7540, belly: 0xe0d2a2, fin: 0x7a6839, dorsal: [fin(0.36, 0.44, 0.045, 0.035), fin(0.46, 0.89, 0.05, 0.05)], anal: [fin(0.54, 0.89, 0.045, 0.045)], breast: [0.22, -0.01, 0.1], pelvic: [0.17, 0.08], barbels: 1, eye: [0.075, 0.034, 0.012, 0xd8c48a], mouth: [0.075, -0.018], marks: [['mottle', 44, 0x2c2413, 0.7], ['mottle', 16, 0xd6bb70, 0.45]] },
  chinook: { deep: 0.265, wide: 0.135, at: 0.4, root: 0.34, nose: 0.8, tail: ['notch', 0.16, 0.25], back: 0x2f3d33, side: 0xa7afa4, belly: 0xeceade, fin: 0x5f6c62, dorsal: [fin(0.42, 0.55, 0.095, 0.05)], anal: [fin(0.67, 0.78, 0.07, 0.035)], adipose: 0.76, breast: [0.21, -0.062, 0.11], pelvic: [0.51, 0.075], eye: [0.075, 0.024, 0.014, 0xd0c78e], mouth: [0.115, -0.014], marks: [['scales', 0.016, 0.09], ['spots', 62, 0x151c18, 0.0075, 0.98, 0.3], ['blotch', 0.05, -0.02, 0.05, 0.016, 0x2a2f2b, 0.75]] },
  largemouth: { deep: 0.295, wide: 0.17, at: 0.36, root: 0.36, nose: 0.66, tail: ['notch', 0.17, 0.24], back: 0x36491f, side: 0x86984a, belly: 0xf0edd8, fin: 0x707c42, dorsal: [fin(0.32, 0.49, 0.06, 0.02, 1), fin(0.53, 0.7, 0.095, 0.05)], anal: [fin(0.6, 0.71, 0.075, 0.045)], breast: [0.27, -0.05, 0.1], pelvic: [0.31, 0.09], eye: [0.095, 0.042, 0.021, 0xc7a240], mouth: [0.135, -0.022], marks: [['band', 0.004, 0.034, 0x1c2813, 1], ['bars', 9, 0x1f2b15, 0.32, 0.26, 0.8], ['scales', 0.022, 0.08]] },
  bluegill: { deep: 0.46, wide: 0.15, at: 0.38, root: 0.26, nose: 0.55, tail: ['notch', 0.18, 0.24], back: 0x3f4c31, side: 0x7a8a62, belly: 0xdf8f34, fin: 0x66714c, dorsal: [fin(0.27, 0.52, 0.085, 0.085, 1), fin(0.52, 0.73, 0.12, 0.07)], anal: [fin(0.52, 0.72, 0.09, 0.075)], breast: [0.29, -0.045, 0.19], pelvic: [0.33, 0.12], eye: [0.095, 0.025, 0.028, 0x9a5a2a], mouth: [0.04, -0.006], marks: [['bars', 7, 0x3a4630, 0.42, 0.26, 0.76], ['scales', 0.027, 0.1], ['blotch', 0.275, 0.04, 0.026, 0.021, 0x10151c, 1], ['blotch', 0.672, 0.142, 0.026, 0.024, 0x141a14, 0.85], ['blotch', 0.12, -0.075, 0.07, 0.03, 0x4c7a96, 0.45]] },
  pumpkin: { deep: 0.46, wide: 0.15, at: 0.38, root: 0.26, nose: 0.55, tail: ['notch', 0.18, 0.24], back: 0x566234, side: 0xc7a03e, belly: 0xf09a2a, fin: 0x9a8c45, dorsal: [fin(0.27, 0.52, 0.085, 0.08, 1), fin(0.52, 0.73, 0.115, 0.07)], anal: [fin(0.52, 0.72, 0.09, 0.075)], breast: [0.29, -0.045, 0.19], pelvic: [0.33, 0.12], eye: [0.095, 0.025, 0.028, 0xa3482a], mouth: [0.04, -0.006], marks: [['spots', 60, 0x3f8f86, 0.0105, 0.7, -0.4], ['spots', 34, 0xd8641e, 0.0095, 0.4, -0.7], ['cheek', 5, 0x3c9aa6], ['blotch', 0.275, 0.04, 0.026, 0.02, 0x10151c, 1], ['blotch', 0.299, 0.04, 0.009, 0.016, 0xd8301f, 1]] },
  greensun: { deep: 0.37, wide: 0.16, at: 0.37, root: 0.34, nose: 0.62, tail: ['notch', 0.17, 0.23], back: 0x36472a, side: 0x6c8848, belly: 0xe3bd5c, fin: 0x7d8b4c, low: 0xd9a63f, dorsal: [fin(0.29, 0.52, 0.065, 0.065, 1), fin(0.52, 0.72, 0.095, 0.055)], anal: [fin(0.54, 0.71, 0.08, 0.06)], breast: [0.28, -0.045, 0.13], pelvic: [0.32, 0.11], eye: [0.1, 0.035, 0.026, 0xa3582a], mouth: [0.085, -0.014], marks: [['spots', 55, 0x4fb0a4, 0.007, 0.6, -0.5], ['cheek', 5, 0x49b5b8], ['blotch', 0.27, 0.035, 0.021, 0.018, 0x14181a, 1]] },
  crappie: { deep: 0.385, wide: 0.12, at: 0.42, root: 0.26, nose: 0.8, tail: ['notch', 0.18, 0.24], back: 0x3e4a3a, side: 0xbfc9ba, belly: 0xf0f2ec, fin: 0x7f8a78, dorsal: [fin(0.4, 0.52, 0.07, 0.11, 1), fin(0.52, 0.73, 0.15, 0.08)], anal: [fin(0.47, 0.55, 0.07, 0.11, 1), fin(0.55, 0.74, 0.15, 0.08)], breast: [0.29, -0.05, 0.13], pelvic: [0.33, 0.12], eye: [0.095, 0.018, 0.028, 0xd8c67a], mouth: [0.09, 0.004], marks: [['spots', 120, 0x23291f, 0.0095, 0.95, -0.7]] },
  carp: { deep: 0.31, wide: 0.17, at: 0.36, root: 0.34, nose: 0.66, hump: 0.62, tail: ['fork', 0.19, 0.25], back: 0x54431f, side: 0xb18c3c, belly: 0xeddcaa, fin: 0x8a7336, low: 0xc9702e, dorsal: [fin(0.36, 0.7, 0.1, 0.045)], anal: [fin(0.64, 0.73, 0.08, 0.035)], breast: [0.23, -0.055, 0.11], pelvic: [0.42, 0.09], barbels: 2, eye: [0.085, 0.036, 0.016, 0xd8b45a], mouth: [0.035, -0.03], marks: [['scales', 0.044, 0.5]] },
  pike: { deep: 0.155, wide: 0.11, at: 0.5, root: 0.42, nose: 0.8, snout: 0.23, tail: ['fork', 0.14, 0.2], back: 0x33491f, side: 0x6d8a3a, belly: 0xf1ebcd, fin: 0x9a8a46, dorsal: [fin(0.69, 0.81, 0.085, 0.05)], anal: [fin(0.71, 0.81, 0.075, 0.045)], breast: [0.27, -0.045, 0.075], pelvic: [0.5, 0.075], eye: [0.155, 0.032, 0.014, 0xe0c45a], mouth: [0.15, -0.008], marks: [['spots', 86, 0xe6e2a6, 0.0085, 0.8, -0.6]] },
  shad: { deep: 0.32, wide: 0.11, at: 0.36, root: 0.24, nose: 0.52, hump: 0.45, tail: ['deep', 0.21, 0.28], back: 0x4d6069, side: 0xd0d9da, belly: 0xf7f8f5, fin: 0x9aa8a8, dorsal: [fin(0.4, 0.51, 0.095, 0.04, undefined, 1.6)], anal: [fin(0.6, 0.77, 0.045, 0.02)], breast: [0.23, -0.09, 0.12], pelvic: [0.41, 0.07], eye: [0.075, 0.012, 0.024, 0xe8e2c0], mouth: [0.025, -0.014], marks: [['scales', 0.028, 0.1], ['blotch', 0.24, 0.05, 0.019, 0.019, 0x33303f, 0.95]] },
  muskie: { deep: 0.15, wide: 0.11, at: 0.5, root: 0.42, nose: 0.8, snout: 0.23, tail: ['deep', 0.15, 0.21], back: 0x4e5f3d, side: 0xa7b088, belly: 0xf4f0dd, fin: 0xa3603a, dorsal: [fin(0.69, 0.81, 0.085, 0.05)], anal: [fin(0.71, 0.81, 0.075, 0.045)], breast: [0.27, -0.045, 0.075], pelvic: [0.5, 0.075], eye: [0.155, 0.032, 0.013, 0xe0c45a], mouth: [0.155, -0.008], marks: [['bars', 19, 0x3f4a2c, 0.75, 0.25, 0.84], ['spots', 40, 0x3f4a2c, 0.007, 0.4, -0.5]] },
  catfish: { deep: 0.2, wide: 0.19, at: 0.3, root: 0.34, nose: 0.52, hump: 0.55, tail: ['deep', 0.18, 0.22], back: 0x434a50, side: 0x8a9294, belly: 0xefede6, fin: 0x6c7376, dorsal: [fin(0.33, 0.41, 0.1, 0.05)], anal: [fin(0.56, 0.76, 0.07, 0.045)], adipose: 0.72, breast: [0.22, -0.05, 0.11], pelvic: [0.49, 0.065], barbels: 8, eye: [0.105, 0.03, 0.01, 0xd8cfa0], mouth: [0.06, -0.024], marks: [['spots', 26, 0x23282b, 0.0075, 0.8, -0.2]] },
  bullhead: { deep: 0.24, wide: 0.23, at: 0.3, root: 0.42, nose: 0.5, hump: 0.54, tail: ['square', 0.16, 0.19], back: 0x2b281b, side: 0x675c33, belly: 0xe0c56a, fin: 0x3d3823, dorsal: [fin(0.34, 0.43, 0.1, 0.055)], anal: [fin(0.56, 0.76, 0.08, 0.055)], adipose: 0.74, breast: [0.24, -0.055, 0.11], pelvic: [0.5, 0.075], barbels: 8, eye: [0.115, 0.038, 0.011, 0xcdbb7a], mouth: [0.08, -0.024], marks: [['mottle', 14, 0x221f14, 0.35]] },
  goldfish: { deep: 0.35, wide: 0.2, at: 0.36, root: 0.34, nose: 0.62, hump: 0.56, tail: ['fork', 0.24, 0.32], back: 0xcf5316, side: 0xf28a2a, belly: 0xffd89a, fin: 0xf6a24a, dorsal: [fin(0.33, 0.62, 0.12, 0.05)], anal: [fin(0.57, 0.66, 0.09, 0.04)], breast: [0.24, -0.06, 0.12], pelvic: [0.4, 0.11], eye: [0.09, 0.034, 0.022, 0xf0c060], mouth: [0.03, -0.02], marks: [['scales', 0.036, 0.28]] },
  walleye: { deep: 0.21, wide: 0.13, at: 0.36, root: 0.34, nose: 0.76, tail: ['fork', 0.16, 0.2], back: 0x41411f, side: 0xa99247, belly: 0xf5f0da, fin: 0x8a7b40, dorsal: [fin(0.28, 0.48, 0.095, 0.045, 1), fin(0.52, 0.69, 0.08, 0.045)], anal: [fin(0.59, 0.69, 0.07, 0.04)], breast: [0.235, -0.04, 0.09], pelvic: [0.28, 0.08], eye: [0.09, 0.028, 0.025, 0xe6ecdc], mouth: [0.095, -0.014], marks: [['bars', 6, 0x33331a, 0.45, 0.26, 0.8], ['scales', 0.018, 0.12], ['blotch', 0.462, 0.112, 0.02, 0.02, 0x15150e, 0.95], ['blotch', 0.99, -0.1, 0.05, 0.022, 0xf7f5e8, 1]] },
  sturgeon: { deep: 0.145, wide: 0.14, at: 0.36, root: 0.26, nose: 0.95, hump: 0.56, tail: ['shark', 0.17, 0.2], back: 0x47433b, side: 0x8a8274, belly: 0xe9e4d6, fin: 0x6c665b, dorsal: [fin(0.72, 0.81, 0.07, 0.03)], anal: [fin(0.75, 0.81, 0.055, 0.03)], breast: [0.22, -0.045, 0.09], pelvic: [0.66, 0.05], barbels: 4, eye: [0.12, 0.018, 0.007, 0xb8ae8a], mouth: [0.0, -0.03], marks: [['mottle', 16, 0x37332b, 0.25], ['scutes', 0xd9d2be]] },
  golden: { deep: 0.27, wide: 0.14, at: 0.38, root: 0.3, nose: 0.74, hump: 0.55, tail: ['deep', 0.26, 0.4], back: 0xc98608, side: 0xffc52e, belly: 0xfff0b0, fin: 0xffb92a, dorsal: [fin(0.27, 0.62, 0.17, 0.06, undefined, 0.9)], anal: [fin(0.54, 0.68, 0.14, 0.05, undefined, 0.9)], breast: [0.235, -0.055, 0.15], pelvic: [0.36, 0.14], eye: [0.085, 0.03, 0.019, 0xfffbe0], mouth: [0.06, -0.012], marks: [['scales', 0.03, 0.34], ['band', 0.0, 0.022, 0xfffbe2, 0.5]] },
};

// ----------------------------------------------------------------- outline --
const { sin, cos, PI, max, min } = Math;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the body ends and the tail fin begins. */
export const rootX = (f: Form) => 1 - f.tail[1] * 0.88;

/** Depth at a share t of the body, 0..1 of the deepest. */
function bulk(f: Form, t: number) {
  if (t >= f.at) { const s = (t - f.at) / (1 - f.at); return f.root + (1 - f.root) * (1 - s * s * (3 - 2 * s)); }
  if (f.snout) {
    // A flat beak, then the forehead.
    const q = f.snout;
    if (t < q) return min(1, (t / 0.02) ** 0.5) * mix(0.3, 0.56, t / q);
    return mix(0.56, 1, sin(((t - q) / (f.at - q)) * PI / 2) ** 0.9);
  }
  return sin((t / f.at) * PI / 2) ** f.nose;
}
/** Top and bottom edge of the body at x. */
export function edge(f: Form, x: number): [number, number] { const b = f.deep * bulk(f, min(1, max(0, x / rootX(f)))), h = f.hump ?? 0.52; return [b * h, -b * (1 - h)]; }
/** Half the width of the body at x. */
export function girth(f: Form, x: number) { const t = min(1, max(0, x / rootX(f))), k = min(f.at, 0.3); return (f.wide / 2) * (t < k ? sin((t / k) * PI / 2) ** min(0.8, f.nose) : mix(1, 0.2, ((t - k) / (1 - k)) ** 1.25)); }

/** Fins as closed outlines, with the direction their rays run in. */
export interface Blade { p: P[]; color: number; ray: [P, P][]; what: 'back' | 'low' | 'tail' }

function blade(f: Form, q: Fin, up: 1 | -1, color: number): Blade {
  const n = q.s ? 9 : 7, base: P[] = [], tip: P[] = [], ray: [P, P][] = [], lean = q.l ?? 0.45;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = mix(q.x0, q.x1, u), y = edge(f, x)[up > 0 ? 0 : 1], h = mix(q.h0, q.h1, u) * min(1, 0.35 + u * (q.s ? 4 : 5)) * (q.s && i % 2 ? 0.78 : 1), b: P = [x, y - up * 0.012], t: P = [x + h * lean * (0.4 + 0.6 * u) + 0.01, y + up * h];
    base.push(b); tip.push(t);
    if (i) ray.push([b, t]);
  }
  return { p: [...base, ...tip.reverse()], color, ray, what: up > 0 ? 'back' : 'low' };
}

export function blades(f: Form): Blade[] {
  const out: Blade[] = [], low = f.low ?? f.fin, X = rootX(f), [, tl, th] = f.tail, [rt, rb] = edge(f, X), H = th / 2, a = X - 0.02;
  // Tail: upper lobe, notch, lower lobe.
  const kind = f.tail[0], notch = { fork: 0.5, deep: 0.68, notch: 0.24, square: 0.05, round: 0, shark: 0.55 }[kind];
  let tail: P[];
  if (kind === 'round') tail = [[a, rt], [X + tl * 0.35, H * 0.86], ...Array.from({ length: 7 }, (_, i) => { const q = PI / 2 - (i / 6) * PI; return [X + tl * 0.45 + cos(q) * tl * 0.43, sin(q) * H] as P; }), [X + tl * 0.35, -H * 0.86], [a, rb]];
  else if (kind === 'shark') tail = [[a, rt], [X + tl * 0.45, H * 0.72], [1, H * 1.25], [X + tl * 0.62, H * 0.42], [X + tl * 0.36, H * 0.05], [X + tl * 0.5, -H * 0.75], [X + tl * 0.2, -H * 0.42], [a, rb]];
  else tail = [[a, rt], [X + tl * 0.42, H * 0.74], [1, H], [1 - tl * notch * 0.55, H * 0.42], [1 - tl * notch, 0], [1 - tl * notch * 0.55, -H * 0.42], [1, -H], [X + tl * 0.42, -H * 0.74], [a, rb]];
  const root: P = [X - 0.01, 0];
  out.push({ p: tail, color: f.fin, ray: tail.slice(1, -1).map((q) => [root, q]), what: 'tail' });
  for (const q of f.dorsal) out.push(blade(f, q, 1, f.fin));
  for (const q of f.anal ?? []) out.push(blade(f, q, -1, low));
  if (f.adipose) { const x = f.adipose, y = edge(f, x)[0]; out.push({ p: [[x - 0.022, y - 0.006], [x, y + 0.024], [x + 0.03, y + 0.03], [x + 0.012, y - 0.004]], color: f.fin, ray: [], what: 'back' }); }
  if (f.pelvic) { const [x, l] = f.pelvic, y = edge(f, x)[1]; const e: P[] = [[x + l * 0.3, y - l * 0.78], [x + l * 0.62, y - l * 0.74], [x + l * 0.8, y - l * 0.46]]; out.push({ p: [[x - 0.01, y + 0.01], ...e, [x + l * 0.34, y + 0.012]], color: low, ray: e.map((q) => [[x + l * 0.08, y], q]), what: 'low' }); }
  return out;
}
/** The breast fin, lying against the side. */
export function breast(f: Form): P[] { const [x, y, l] = f.breast ?? [0.23, -0.05, 0.1]; return [[x, y + l * 0.13], [x + l * 0.55, y + l * 0.2], [x + l, y - l * 0.05], [x + l * 0.8, y - l * 0.33], [x + l * 0.3, y - l * 0.26], [x, y - l * 0.1]]; }

// ---------------------------------------------------------------- painting --
const css = (h: number, a = 1) => `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`;
const shade = (h: number, k: number) => [16, 8, 0].reduce((o, s) => o | (min(255, max(0, Math.round(((h >> s) & 255) * k))) << s), 0);
const dice = (id: string) => { let q = 7; for (const c of id) q = (q * 31 + c.charCodeAt(0)) % 2147483647; return () => (q = (q * 16807) % 2147483647) / 2147483647; };

/** Size of the picture that wraps the body, and where the fish lies in it. */
export const SKIN = { w: 512, h: 320, s: 474, x: 19, y: 158 };
/** The corner of the skin that belongs to the breast fins. */
export const PATCH = { w: 96, h: 60 };

/** Draw a kind. `s` is pixels per fish length, (x, y) the nose. As a `skin` the colours run on past the outline and the
 *  breast fin has a patch of its own in the lower left corner; `dark` draws only the outline of something not met yet. */
export function draw(c: CanvasRenderingContext2D, id: string, x: number, y: number, s: number, o: { skin?: boolean; dark?: string } = {}) {
  const f = FORMS[id], X = (v: number) => x + v * s, Y = (v: number) => y - v * s, path = (p: P[]) => { c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b)))); c.closePath(); };
  const end = rootX(f), N = 46, body: P[] = [];
  for (let i = 0; i <= N; i++) { const q = (i / N) ** 1.25 * end; body.push([q, edge(f, q)[0]]); }
  const [rt, rb] = edge(f, end), over = f.tail[1] * 0.16;
  for (const [u, v] of [[0.62, 0.78], [1, 0.3], [1, -0.3], [0.62, -0.78]]) body.push([end + over * u, v > 0 ? rt * v : -rb * v]);
  for (let i = N; i >= 0; i--) { const q = (i / N) ** 1.25 * end; body.push([q, edge(f, q)[1]]); }
  const fins = blades(f);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (o.dark) { c.fillStyle = c.strokeStyle = o.dark; c.lineWidth = s * 0.006; for (const b of fins) { path(b.p); c.fill(); } path(body); c.fill(); whiskers(c, f, X, Y, s, o.dark); return; }
  const rnd = dice(id), rx = (a: number, b: number) => mix(a, b, rnd());

  const shadeColumns = () => {
    const step = max(1, s / 260), W = o.skin ? c.canvas.width : X(end + over) + step;
    for (let px = o.skin ? 0 : X(0) - step; px < W; px += step) {
      const [t, b] = edge(f, (px - x) / s), a = Y(t), z = Y(b), g = c.createLinearGradient(0, a, 0, max(a + 1, z));
      g.addColorStop(0, css(f.back)); g.addColorStop(0.17, css(f.back)); g.addColorStop(0.46, css(f.side)); g.addColorStop(0.64, css(f.side)); g.addColorStop(0.9, css(f.belly)); g.addColorStop(1, css(f.belly));
      c.fillStyle = g;
      c.fillRect(px, o.skin ? 0 : a - 2, step + 0.6, o.skin ? c.canvas.height : z - a + 4);
    }
  };
  if (o.skin) shadeColumns();
  for (const b of fins) {
    path(b.p); c.fillStyle = css(b.color); c.fill();
    if (o.skin) { c.strokeStyle = css(b.color); c.lineWidth = s * 0.02; c.stroke(); path(b.p); c.fill(); }
    c.strokeStyle = css(shade(b.color, 0.68), 0.75); c.lineWidth = s * 0.0042;
    for (const [p, q] of b.ray) { c.beginPath(); c.moveTo(X(p[0]), Y(p[1])); c.lineTo(X(mix(p[0], q[0], 0.95)), Y(mix(p[1], q[1], 0.95))); c.stroke(); }
    if (!o.skin) { path(b.p); c.strokeStyle = css(shade(b.color, 0.55), 0.8); c.lineWidth = s * 0.0045; c.stroke(); }
  }
  c.save();
  // On the skin the body reaches a little beyond its outline, so its edges do not pick up the colour of the fins.
  path(o.skin ? body.map(([u, v]) => [u, v * 1.03 + Math.sign(v) * 0.006] as P) : body); c.clip(); shadeColumns();
  /** A point on the body: x, and height from 1 at the back to -1 at the belly. */
  const at = (u: number, v: number): P => { const [t, b] = edge(f, u); return [X(u), Y(v > 0 ? t * v : -b * v)]; };
  const dot = (px: number, py: number, r: number, q = 0.82) => { c.beginPath(); c.ellipse(px, py, r, r * q, 0, 0, 7); c.fill(); };
  for (const m of f.marks) switch (m[0]) {
    case 'bars': { const [, n, h, a, x0, x1] = m; for (let i = 0; i < n; i++) { const u = mix(x0, x1, (i + 0.5) / n), w = ((x1 - x0) / n) * 0.27, [p, q] = [at(u, 1.1), at(u, -0.45 - 0.25 * (i % 2))]; c.fillStyle = css(h, a); c.beginPath(); c.moveTo(p[0] - w * s, p[1]); c.quadraticCurveTo(p[0] - w * s * 1.15, (p[1] + q[1]) / 2, q[0], q[1]); c.quadraticCurveTo(p[0] + w * s * 1.15, (p[1] + q[1]) / 2, p[0] + w * s, p[1]); c.fill(); } break; }
    case 'spots': { const [, n, h, r, v0, v1, halo] = m; for (let i = 0; i < n; i++) { const [px, py] = at(mix(0.2, end * 0.99, (i + rnd()) / n * 0.98 + 0.01), rx(v1, v0)), k = r * s * rx(0.7, 1.25); if (halo !== undefined) { c.fillStyle = css(halo, 0.9); dot(px, py, k * 1.55); } c.fillStyle = css(h); dot(px, py, k); } if (r < 0.009 && v0 > 0.9) { c.restore(); c.save(); path(fins[0].p); c.clip(); c.fillStyle = css(h); for (let i = 0; i < 22; i++) dot(X(rx(end, 1)), Y(rx(-0.02, f.tail[2] / 2)), r * s * 0.9); c.restore(); c.save(); path(body); c.clip(); } break; }
    case 'blotch': break; // these may lie on a fin, so they come last
    case 'band': { const [, v, w, h, a] = m, g = c.createLinearGradient(0, Y(v + w), 0, Y(v - w)); g.addColorStop(0, css(h, 0)); g.addColorStop(0.5, css(h, a)); g.addColorStop(1, css(h, 0)); c.fillStyle = g; c.fillRect(X(0), Y(v + w), (end + over) * s, 2 * w * s); break; }
    case 'scales': { const [, q, a] = m; c.lineWidth = max(0.6, s * 0.003); for (let i = 0; i * q * 0.8 < end - 0.22; i++) for (let j = -12; j <= 12; j++) { const u = 0.235 + i * q * 0.8, v = (j + (i % 2) / 2) * q * 0.86, [t, b] = edge(f, u); if (v > t || v < b) continue; const e = 1 - ((v - b) / (t - b)); c.strokeStyle = e > 0.62 ? css(shade(f.side, 0.6), a * 0.55) : css(shade(f.back, 0.6), a); c.beginPath(); c.arc(X(u), Y(v), q * s * 0.52, -1.25, 1.25); c.stroke(); if (a > 0.25) { c.strokeStyle = css(0xfff6d8, a * 0.5); c.beginPath(); c.arc(X(u) - q * s * 0.1, Y(v), q * s * 0.42, -0.9, 0.5); c.stroke(); } } break; }
    case 'mottle': { const [, n, h, a] = m; c.fillStyle = css(h, a); for (let i = 0; i < n; i++) { const [px, py] = at(mix(0.03, end, (i + rnd()) / n), rx(-0.6, 1)); c.beginPath(); c.ellipse(px, py, s * rx(0.012, 0.034), s * rx(0.008, 0.019), rx(-0.5, 0.5), 0, 7); c.fill(); } break; }
    case 'cheek': { const [, n, h] = m; c.strokeStyle = css(h, 0.95); c.lineWidth = s * 0.0075; for (let i = 0; i < n; i++) { const y0 = mix(0.012, f.deep * -0.3, (i + 0.5) / n); c.beginPath(); c.moveTo(X(0.055 + 0.01 * i), Y(y0)); c.bezierCurveTo(X(0.1), Y(y0 + 0.014), X(0.14), Y(y0 - 0.02), X(0.215), Y(y0 + 0.006)); c.stroke(); } break; }
    case 'scutes': { const [, h] = m; for (const [v, n, r] of [[0.98, 13, 0.016], [0.08, 30, 0.0095], [-0.95, 9, 0.011]]) for (let i = 0; i < n; i++) { const u = mix(0.23, end * 0.98, i / (n - 1)), [px, py] = at(u, v), k = r * s * mix(1, 0.6, i / n); c.fillStyle = css(h); c.strokeStyle = css(0x3a362d, 0.7); c.lineWidth = s * 0.0025; c.beginPath(); c.moveTo(px - k * 1.3, py); c.lineTo(px, py - k); c.lineTo(px + k * 1.3, py); c.lineTo(px, py + k); c.closePath(); c.fill(); c.stroke(); } break; }
  }
  // Light along the flank, gill cover, mouth.
  c.strokeStyle = css(shade(f.back, 0.7), 0.5); c.lineWidth = s * 0.006;
  const gx = f.snout ? 0.255 : 0.215, [gt, gb] = edge(f, gx);
  c.beginPath(); c.moveTo(X(gx - 0.02), Y(gt * 0.72)); c.quadraticCurveTo(X(gx + 0.035), Y((gt + gb) / 2), X(gx - 0.035), Y(gb * 0.86)); c.stroke();
  if (f.mouth[0]) { c.strokeStyle = css(0x2a1d18, 0.75); c.lineWidth = s * 0.0065; c.beginPath(); c.moveTo(X(-0.01), Y(f.mouth[1] + 0.006)); c.quadraticCurveTo(X(f.mouth[0] * 0.55), Y(f.mouth[1] + 0.004), X(f.mouth[0]), Y(f.mouth[1] - (f.mouth[0] > 0.07 ? 0.016 : 0.004))); c.stroke(); }
  c.restore();
  // Blotches lie on the body or on a fin, never beside them.
  for (const m of f.marks) if (m[0] === 'blotch') { const [, u, v, a, b, h, k] = m; for (const on of o.skin ? [null] : [body, ...fins.map((q) => q.p)]) { c.save(); if (on) { path(on); c.clip(); } c.fillStyle = css(h, k); c.beginPath(); c.ellipse(X(u), Y(v), a * s, b * s, 0, 0, 7); c.fill(); c.restore(); } }
  const [ex, ey, er, ec] = f.eye;
  c.fillStyle = css(shade(ec, 0.45)); dot(X(ex), Y(ey), er * s * 1.14, 1); c.fillStyle = css(ec); dot(X(ex), Y(ey), er * s, 1); c.fillStyle = '#0d0f10'; dot(X(ex), Y(ey), er * s * 0.6, 1); c.fillStyle = 'rgba(255,255,255,.92)'; dot(X(ex - er * 0.3), Y(ey + er * 0.32), er * s * 0.22, 1);
  const pec = (px: number, py: number, k: number) => { const q = breast(f).map(([a, b]) => [a - (f.breast?.[0] ?? 0.23), b - (f.breast?.[1] ?? -0.05)] as P); c.beginPath(); q.forEach(([a, b], i) => (i ? c.lineTo(px + a * k, py - b * k) : c.moveTo(px + a * k, py - b * k))); c.closePath(); c.fillStyle = css(shade(f.low ?? f.fin, 1.06)); c.fill(); c.strokeStyle = css(shade(f.low ?? f.fin, 0.6), 0.75); c.lineWidth = s * 0.0042; c.stroke(); for (let i = 1; i < 5; i++) { const e = q[i]; c.beginPath(); c.moveTo(px, py); c.lineTo(px + e[0] * k * 0.93, py - e[1] * k * 0.93); c.stroke(); } };
  if (o.skin) {
    const h = f.low ?? f.fin, y0 = c.canvas.height - PATCH.h;
    c.fillStyle = css(h); c.fillRect(0, y0, PATCH.w, PATCH.h); c.strokeStyle = css(shade(h, 0.6), 0.75); c.lineWidth = 2;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(4, y0 + PATCH.h * 0.45); c.lineTo(PATCH.w - 2, y0 + 5 + (i / 5) * (PATCH.h - 10)); c.stroke(); }
  } else { pec(X(f.breast?.[0] ?? 0.23), Y(f.breast?.[1] ?? -0.05), s); c.strokeStyle = css(shade(f.back, 0.5), 0.75); c.lineWidth = s * 0.005; for (const e of [0, 1] as const) { c.beginPath(); for (let i = 0; i <= N; i++) { const q = (i / N) ** 1.25 * end; c.lineTo(X(q), Y(edge(f, q)[e])); } c.stroke(); } whiskers(c, f, X, Y, s, css(shade(f.back, 0.75))); }
}

/** Barbels of catfish, carp, burbot and sturgeon. */
function whiskers(c: CanvasRenderingContext2D, f: Form, X: (v: number) => number, Y: (v: number) => number, s: number, color: string) {
  c.strokeStyle = color; c.lineWidth = s * 0.0075;
  for (const [a, b] of feelers(f)) { c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.quadraticCurveTo(X(a[0] + (b[0] - a[0]) * 0.35), Y(b[1] + (b[1] > a[1] ? 0.004 : -0.004)), X(b[0]), Y(b[1])); c.stroke(); }
}
/** From and to, in the side view. */
export function feelers(f: Form): [P, P][] {
  const n = f.barbels ?? 0, lip = (x: number): P => [x, edge(f, x)[1] * 0.82];
  if (n === 1) return [[lip(0.05), [0.075, edge(f, 0.05)[1] - 0.045]]];
  if (n === 2) return [[lip(0.03), [0.035, edge(f, 0.03)[1] - 0.045]], [lip(0.045), [0.062, edge(f, 0.045)[1] - 0.035]]];
  if (n === 4) return [[lip(0.055), [0.06, edge(f, 0.055)[1] - 0.045]], [lip(0.066), [0.076, edge(f, 0.066)[1] - 0.045]]];
  return n ? [[[0.045, -0.006], [0.185, -0.112]], [[0.035, edge(f, 0.035)[0] * 0.9], [0.082, edge(f, 0.082)[0] + 0.018]], [lip(0.045), [0.06, edge(f, 0.05)[1] - 0.05]], [lip(0.065), [0.095, edge(f, 0.07)[1] - 0.045]]] : [];
}

/** The two turtles, seen from the side. */
export const SHELLS: Record<string, { shell: number; edge: number; skin: number; stripe: number; belly: number; saw: boolean }> = {
  painted: { shell: 0x2f3a2c, edge: 0xc2402a, skin: 0x2b3329, stripe: 0xe8cf4a, belly: 0xe3b84a, saw: false },
  snapper: { shell: 0x4a4230, edge: 0x5c5138, skin: 0x5d543c, stripe: 0x7a6f50, belly: 0xb5a77c, saw: true },
};
export function drawTurtle(c: CanvasRenderingContext2D, id: string, x: number, y: number, s: number, dark?: string) {
  const T = SHELLS[id], big = T.saw, X = (v: number) => x + v * s, Y = (v: number) => y - v * s, fill = (h: number) => { c.fillStyle = dark ?? css(h); c.fill(); if (!dark) { c.strokeStyle = 'rgba(20,24,18,.55)'; c.lineWidth = s * 0.006; c.stroke(); } };
  c.lineJoin = 'round';
  // Tail, legs, neck and head.
  c.beginPath(); c.moveTo(X(0.8), Y(-0.05)); c.quadraticCurveTo(X(0.92), Y(-0.03), X(big ? 1 : 0.93), Y(big ? -0.12 : -0.09)); c.quadraticCurveTo(X(0.88), Y(-0.11), X(0.78), Y(-0.12)); c.closePath(); fill(T.skin);
  for (const [a, b] of [[0.3, 0.2], [0.72, 0.8]]) { c.beginPath(); c.moveTo(X(a - 0.05), Y(-0.05)); c.lineTo(X(b - 0.05), Y(-0.21)); c.lineTo(X(b + 0.045), Y(-0.225)); c.lineTo(X(a + 0.07), Y(-0.07)); c.closePath(); fill(T.skin); }
  c.beginPath(); c.moveTo(X(0.27), Y(0.02)); c.quadraticCurveTo(X(0.2), Y(0.09), X(0.13), Y(0.085)); c.quadraticCurveTo(X(0.02), Y(0.075), X(big ? 0 : 0.03), Y(0.015)); c.quadraticCurveTo(X(0.05), Y(-0.03), X(0.13), Y(-0.035)); c.quadraticCurveTo(X(0.22), Y(-0.05), X(0.28), Y(-0.09)); c.closePath(); fill(T.skin);
  if (!dark) {
    c.strokeStyle = css(T.stripe); c.lineWidth = s * (big ? 0.004 : 0.008);
    if (!big) for (const v of [0.045, 0.012, -0.018]) { c.beginPath(); c.moveTo(X(0.09), Y(v + 0.006)); c.quadraticCurveTo(X(0.18), Y(v - 0.002), X(0.26), Y(v - 0.03)); c.stroke(); }
    c.strokeStyle = 'rgba(15,15,10,.8)'; c.lineWidth = s * 0.006; c.beginPath(); c.moveTo(X(big ? 0.004 : 0.034), Y(0.012)); c.quadraticCurveTo(X(0.06), Y(0), X(0.1), Y(0.006)); c.stroke();
    c.fillStyle = css(T.stripe); c.beginPath(); c.arc(X(0.075), Y(0.045), s * 0.013, 0, 7); c.fill(); c.fillStyle = '#0d0f10'; c.beginPath(); c.arc(X(0.075), Y(0.045), s * 0.007, 0, 7); c.fill();
  }
  // Lower shell, upper shell, plates.
  c.beginPath(); c.moveTo(X(0.27), Y(-0.05)); c.quadraticCurveTo(X(0.52), Y(-0.17), X(0.8), Y(-0.05)); c.closePath(); fill(T.belly);
  c.beginPath(); c.moveTo(X(0.2), Y(-0.045));
  if (big) { c.bezierCurveTo(X(0.27), Y(0.16), X(0.62), Y(0.2), X(0.82), Y(0.02)); for (let i = 0; i < 4; i++) { c.lineTo(X(0.86 - i * 0.012 + (i % 2 ? -0.018 : 0.018)), Y(0.0 - i * 0.02)); } } else c.bezierCurveTo(X(0.28), Y(0.2), X(0.72), Y(0.22), X(0.87), Y(-0.045));
  c.quadraticCurveTo(X(0.53), Y(-0.085), X(0.2), Y(-0.045)); fill(T.shell);
  if (dark) return;
  c.strokeStyle = css(T.edge); c.lineWidth = s * (big ? 0.012 : 0.02); c.beginPath(); c.moveTo(X(0.215), Y(-0.045)); c.quadraticCurveTo(X(0.53), Y(-0.08), X(0.855), Y(-0.04)); c.stroke();
  c.strokeStyle = css(shade(T.shell, 1.55), 0.8); c.lineWidth = s * 0.007;
  for (const u of [0.37, 0.52, 0.67]) { c.beginPath(); c.moveTo(X(u), Y(0.105)); c.quadraticCurveTo(X(u + (u - 0.52) * 0.18), Y(0.03), X(u + (u - 0.52) * 0.12), Y(-0.045)); c.stroke(); }
  c.beginPath(); c.moveTo(X(0.27), Y(0.035)); c.quadraticCurveTo(X(0.53), Y(0.085), X(0.8), Y(0.03)); c.stroke();
}
