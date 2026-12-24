import { COAT, Model, shade, type V3 } from './rig';
import { ears, hide, legs, lerp, row, sat, sized, wide, type Breed, type Frame, type V2 } from './parts';

/** Lion, or lioness without the mane. */
export function lion(mane: boolean, fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.95, mid: [-0.05, 0.92] }, tan = 0xc59355, pale = 0xe6cfa2, dark = 0x6b4526;
  const fur = (_x: number, y: number, _z = 0, _nx = 0, ny = 0) => shade(tan, pale, Math.max(-ny * 0.9, 0) + (y < 0.35 ? 0.25 : 0));
  const N = hide(m, F, sized([[-0.93, 0.97, 0, 0], [-0.88, 0.96, 0.1, 0.13], [-0.72, 0.94, 0.18, 0.22], [-0.45, 0.93, 0.205, 0.235, 0.225], [-0.1, 0.9, 0.21, 0.23, 0.235], [0.22, 0.9, 0.23, 0.28, 0.29], [0.5, 0.95, 0.215, 0.3], [0.7, 1.0, 0.165, 0.25], [0.84, 1.04, 0.09, 0.14], [0.88, 1.05, 0, 0]]), sized([[0.48, 1.0, 0.18, 0.26], [0.7, 1.1, 0.155, 0.2], [0.85, 1.18, 0.14, 0.165], [0.97, 1.25, 0.13, 0.14]]), { keep: 5, from: 1, n: 5, head: [0.98, 1.255], sides: 12, body: { coat: COAT.FUR, paint: fur } });
  m.joint('jaw', 'head', 1.05, 1.18).joint('tail1', 'body', -0.86, 1.02).joint('tail2', 'tail1', -1.12, 0.74);
  // A long, deep muzzle that ends in a broad nose and a chin, and a flat brow: a cat's face, not a dog's.
  const skull = row([[0.85, 1.27, 0, 0], [0.89, 1.28, 0.095, 0.1], [0.97, 1.3, 0.145, 0.135], [1.07, 1.29, 0.155, 0.135, 0.155], [1.14, 1.265, 0.137, 0.128, 0.145], [1.2, 1.24, 0.12, 0.113, 0.125], [1.28, 1.215, 0.114, 0.104, 0.108], [1.335, 1.2, 0.1, 0.094, 0.096], [1.365, 1.19, 0.066, 0.066, 0.07], [1.376, 1.188, 0, 0]]);
  m.loft('head', skull, 12, tan, COAT.FUR, { paint: (x, y, _z, _nx, ny) => shade(tan, 0xf1e5ca, x > 1.2 ? (y < 1.2 ? 1 : 0.35) : Math.max(-ny, 0) * 0.9) });
  m.loft('jaw', row([[1.0, 1.18, 0.09, 0.05], [1.14, 1.152, 0.094, 0.046], [1.25, 1.14, 0.084, 0.036], [1.31, 1.142, 0.055, 0.024], [1.322, 1.144, 0, 0]]), 9, tan, COAT.FUR, { paint: (x) => shade(tan, 0xf4ead4, (x - 1.12) * 7) });
  m.loft('head', row([[1.325, 1.285, 0.042, 0.016], [1.366, 1.256, 0.048, 0.028], [1.386, 1.222, 0.022, 0.013]]), 6, 0x5a352c);
  m.eyes('head', 1.15, 1.325, wide(skull, 1.15, 1.325) - 0.004, 0.026, 0x2a1a08);
  ears(m, 'head', [0.98, 1.4, 0.1], [0.965, 1.515, 0.145], 0.062, mane ? 0xa8794a : tan, 0x7a5a40, 1);
  legs(m, F, [0.5, 0.86], [0.4, 0.56], [0.5, 0.085], 0.14, [[0.085, 0.16], [0.085, 0.125], [0.064, 0.074], [0.052, 0.056], [0.05, 0.052]], { fore: true, hex: tan, paint: fur, foot: 'paw', footHex: 0xd3a86d, footR: 0.072 });
  legs(m, F, [-0.6, 0.97], [-0.72, 0.3], [-0.59, 0.085], 0.13, [[0.085, 0.2], [0.088, 0.16], [0.046, 0.058], [0.042, 0.045], [0.045, 0.048]], { fore: false, knee: [0.19, 0.31], hex: tan, paint: fur, foot: 'paw', footHex: 0xd3a86d, footR: 0.068 });
  m.loft([['tail1', 0], ['tail1', 1.4], ['tail2', 2.6]], row([[-0.84, 1.02, 0.034, 0.036], [-1.0, 0.88, 0.026, 0.026], [-1.12, 0.74, 0.022, 0.022], [-1.2, 0.52, 0.02, 0.02], [-1.27, 0.34, 0.018, 0.018]]), 6, tan);
  m.loft('tail2', row([[-1.255, 0.37, 0.02, 0.02], [-1.29, 0.28, 0.042, 0.042], [-1.33, 0.18, 0.028, 0.028], [-1.35, 0.13, 0, 0]]), 6, 0x4a2f1b, COAT.SHAG);
  if (mane) {
    // Collars of locks: short around the face, long over the chest. Each lock grows on one bone of the neck and trails over the one behind, so it stays down when the neck bends.
    const locks = (joint: string, behind: string, cx: number, cy: number, n: number, r: number, len: number, back: number, w: number, a: number, b: number, k0: number) => {
      for (let i = 0; i < n; i++) {
        const t = ((i + k0) / n) * Math.PI * 2, c = Math.cos(t), q = Math.sin(t), up = Math.max(0, q), l = len * (q < 0 ? 1.2 : 0.92 - 0.55 * up) * (0.88 + 0.24 * (((i * 7) % 5) / 5)), h: V3 = [cx, cy + q * r * 1.08, c * r * 0.9], e: V3 = [cx - back - 0.8 * len * up, cy + q * (r + l) * 1.08 - 0.03 - back * 0.25 * up, c * (r + l) * 0.86];
        m.loft([[joint, 0], [behind, 2]], [[h[0] + 0.03, h[1], h[2], w * 0.6, w * 0.45], [lerp(h[0], e[0], 0.45), lerp(h[1], e[1], 0.45), lerp(h[2], e[2], 0.45), w, w * 0.6], [e[0], e[1], e[2], 0, 0]], 5, shade(a, b, i % 3 === 0 ? 0.55 : 0.1), COAT.SHAG, { side: [0, c, -q] });
      }
    };
    const under = [[0.33, 1.0, 0, 0], [0.44, 1.02, 0.2, 0.25], [0.62, 1.06, 0.25, 0.32], [0.8, 1.14, 0.26, 0.32], [0.95, 1.23, 0.21, 0.23], [1.02, 1.26, 0.13, 0.12]];
    m.loft(N.on(under), row(under), 12, dark, COAT.SHAG, { paint: (_x, _y, _z, _nx, ny) => shade(dark, 0x8a5a30, 0.35 + ny * 0.5) });
    F.thick = F.thick!.map((t) => t * 1.5);
    locks('n0', 'body', 0.58, 1.05, 14, 0.24, 0.17, 0.12, 0.09, dark, 0x3d2616, 0.5);
    locks('n2', 'n1', 0.72, 1.1, 14, 0.24, 0.16, 0.1, 0.088, 0x6f4524, 0x452a18, 0);
    locks('n4', 'n3', 0.86, 1.18, 14, 0.2, 0.15, 0.09, 0.076, 0x84552d, 0x57361d, 0.5);
    locks('head', 'n4', 1.0, 1.25, 14, 0.14, 0.13, 0.05, 0.062, 0xa56f3c, 0x6e4526, 0.5);
  }
  return { model: m, frame: F };
}

/** Polar bear by default; the black bear is smaller, rounder in the face and long in the ear. */
export function bear(o: { k: number; hex: number; low: number; snout: number; black?: boolean }, fine = 1): Breed {
  const m = new Model(fine), k = o.k, F: Frame = { legs: [], tall: 0.84 * k, mid: [-0.05 * k, 0.9 * k] }, fur = (_x: number, _y: number, _z = 0, _nx = 0, ny = 0) => shade(o.hex, o.low, sat(-ny * 1.1));
  const j = (n: string, up: string, x: number, y: number) => m.joint(n, up, x * k, y * k), b = !!o.black, hx = b ? -0.08 : 0, sn = b ? 0.72 : 1;
  // The rump is the highest point, the back dips behind a low hump over the shoulders, and the neck runs straight on from there.
  hide(m, F, sized([[-1.0, 0.92, 0, 0], [-0.95, 0.92, 0.17, 0.22], [-0.75, 0.94, 0.29, 0.34], [-0.4, 0.92, 0.335, 0.355], [0.02, 0.89, 0.34, 0.335, 0.35], [0.36, 0.91, 0.305, 0.36, 0.35], [0.62, 0.95, 0.22, 0.29], [0.8, 0.98, 0.13, 0.18], [0.86, 1.0, 0, 0]], k), sized([[0.42, 0.96, 0.26, 0.32], [0.7, 1.03, 0.2, 0.24], [0.9 + hx, 1.11, 0.158, 0.175], [1.02 + hx, 1.155, 0.135, 0.14]], k), { keep: 5, from: 1, n: 5, head: [(1.03 + hx) * k, 1.16 * k], sides: 13, body: { coat: COAT.SHAG, paint: fur } });
  j('jaw', 'head', 1.1 + hx, 1.1); j('tail1', 'body', -0.96, 0.98);
  const X = (x: number) => (x > 1.2 ? 1.2 + (x - 1.2) * sn : x) + hx;
  const skull = row([[0.96, 1.17, 0, 0], [0.99, 1.18, 0.105, 0.105], [1.08, 1.195, 0.145, 0.138], [1.2, 1.175, 0.132, 0.125, 0.14], [1.29, 1.13, 0.094, 0.094, 0.104], [1.42, 1.088, 0.075, 0.072, 0.074], [1.52, 1.075, 0.064, 0.058, 0.056], [1.555, 1.07, 0.032, 0.032], [1.56, 1.069, 0, 0]].map(([x, y, w, h]) => [X(x), y, w, h]), k);
  m.loft('head', skull, 11, o.hex, COAT.FUR, { paint: (x, _y, _z, _nx, ny) => (x / k > X(1.26) ? o.snout : shade(o.hex, o.low, sat(-ny))) });
  m.loft('jaw', row([[1.06, 1.12, 0.09, 0.055], [1.24, 1.07, 0.072, 0.045], [1.42, 1.045, 0.056, 0.032], [1.48, 1.045, 0, 0]].map(([x, y, w, h]) => [X(x), y, w, h]), k), 9, b ? o.snout : o.hex, COAT.FUR);
  m.ball('head', X(1.55) * k, 1.1 * k, 0, 0.026 * k, 0.026 * k, 0.032 * k, 7, 0x1b1716, COAT.EYE);
  m.eyes('head', X(1.25) * k, 1.2 * k, wide(skull, X(1.25) * k, 1.2 * k) - 0.006 * k, 0.019 * k);
  if (b) ears(m, 'head', [(1.04 + hx) * k, 1.29 * k, 0.1 * k], [(1.02 + hx) * k, 1.43 * k, 0.15 * k], 0.055 * k, o.hex, 0x5a4a40, 1); else ears(m, 'head', [1.04 * k, 1.28 * k, 0.1 * k], [1.02 * k, 1.365 * k, 0.135 * k], 0.038 * k, o.hex, 0x8f8778, 1);
  const R = (r: V2[]) => r.map(([p, q]): V2 => [p * k, q * k]), claw = shade(o.hex, 0x000000, b ? 0.2 : 0.08);
  legs(m, F, [0.48 * k, 0.82 * k], [0.4 * k, 0.47 * k], [0.49 * k, 0.1 * k], 0.19 * k, R([[0.12, 0.21], [0.115, 0.165], [0.096, 0.108], [0.084, 0.088], [0.086, 0.092]]), { fore: true, as: 'sole', hex: o.hex, coat: COAT.SHAG, foot: 'paw', footHex: claw, footR: 0.105 * k });
  legs(m, F, [-0.62 * k, 0.88 * k], [-0.7 * k, 0.4 * k], [-0.62 * k, 0.1 * k], 0.18 * k, R([[0.12, 0.27], [0.122, 0.2], [0.09, 0.11], [0.08, 0.086], [0.085, 0.09]]), { fore: false, as: 'sole', knee: [0.2, 0.42], hex: o.hex, coat: COAT.SHAG, foot: 'paw', footHex: claw, footR: 0.105 * k });
  m.loft('tail1', row([[-0.95, 0.99, 0.05, 0.05], [-1.03, 0.92, 0.045, 0.045], [-1.06, 0.84, 0, 0]], k), 6, o.hex, COAT.SHAG);
  return { model: m, frame: F };
}
export const polarBear = (fine = 1) => bear({ k: 1.02, hex: 0xf1ebdb, low: 0xd9cfb8, snout: 0xe9e1cf }, fine);
export const blackBear = (fine = 1) => bear({ k: 0.8, hex: 0x3c3633, low: 0x2b2725, snout: 0x9b7350, black: true }, fine);

/** Painted dog with bat ears, or a red wolf. */
function hound(k: number, wolf: boolean, fine: number): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.6 * k, mid: [-0.04 * k, 0.64 * k] }, hex = wolf ? 0x9c7450 : 0xb07a3c, dark = wolf ? 0x5f4a3c : 0x1f1a17, pale = 0xe3d2b6, coat = wolf ? COAT.SHAG : COAT.SPLASH;
  const fur = (x: number, y: number, _z = 0, _nx = 0, ny = 0) => (wolf ? shade(shade(hex, dark, sat(ny * 1.1 - 0.2) * 0.8), pale, sat(-ny * 1.1) + (y < 0.3 * k ? 0.25 : 0) + (x > 0.3 * k && y < 0.7 * k ? 0.2 : 0)) : hex), j = (n: string, up: string, x: number, y: number) => m.joint(n, up, x * k, y * k);
  // A deep chest, a belly that is drawn up, and a neck that begins low between the shoulders.
  hide(m, F, sized([[-0.5, 0.67, 0, 0], [-0.48, 0.67, 0.06, 0.08], [-0.38, 0.66, 0.108, 0.122], [-0.18, 0.645, 0.108, 0.115, 0.105], [0.04, 0.625, 0.12, 0.13, 0.155], [0.22, 0.63, 0.116, 0.15, 0.185], [0.36, 0.665, 0.085, 0.12, 0.14], [0.43, 0.685, 0, 0]], k), sized([[0.2, 0.66, 0.092, 0.14], [0.34, 0.745, wolf ? 0.095 : 0.074, wolf ? 0.125 : 0.105], [0.45, 0.845, wolf ? 0.08 : 0.062, wolf ? 0.094 : 0.078], [0.52, 0.9, 0.056, 0.066]], k), { keep: 4, from: 1, n: 5, head: [0.525 * k, 0.902 * k], sides: 11, body: { coat, paint: fur } });
  j('jaw', 'head', 0.55, 0.87); j('tail1', 'body', -0.48, 0.71); j('tail2', 'tail1', -0.64, 0.55);
  const skull = row([[0.46, 0.91, 0, 0], [0.48, 0.915, 0.062, 0.062], [0.545, 0.92, 0.08, 0.076, 0.08], [0.615, 0.905, 0.068, 0.066, 0.068], [0.67, 0.882, 0.048, 0.048, 0.05], [0.76, 0.864, 0.037, 0.037, 0.034], [0.81, 0.857, 0.029, 0.028, 0.025], [0.822, 0.855, 0, 0]], k);
  m.loft('head', skull, 10, hex, COAT.FUR, { paint: (x, y, z) => (wolf ? (x > 0.62 * k && y < 0.87 * k ? pale : shade(hex, dark, x > 0.6 * k ? 0.1 : 0.35)) : x > 0.65 * k || (Math.abs(z) < 0.018 * k && y > 0.93 * k) || y < 0.885 * k ? dark : 0xb98a4e) });
  m.loft('jaw', row([[0.53, 0.865, 0.052, 0.034], [0.64, 0.842, 0.038, 0.024], [0.75, 0.835, 0.027, 0.018], [0.785, 0.836, 0, 0]], k), 7, wolf ? pale : dark, COAT.FUR);
  m.ball('head', 0.815 * k, 0.87 * k, 0, 0.014 * k, 0.014 * k, 0.017 * k, 6, 0x151211, COAT.EYE);
  m.eyes('head', 0.622 * k, 0.928 * k, wide(skull, 0.622 * k, 0.928 * k) - 0.002, 0.014 * k, wolf ? 0x5a3a10 : 0x17110d);
  if (wolf) ears(m, 'head', [0.52 * k, 0.97 * k, 0.045 * k], [0.515 * k, 1.1 * k, 0.07 * k], 0.036 * k, dark, 0xc9ab88, 0.05, 0.01); else ears(m, 'head', [0.51 * k, 0.965 * k, 0.055 * k], [0.495 * k, 1.115 * k, 0.12 * k], 0.062 * k, dark, 0x54463c, 1.3, 0.01);
  const R = (r: V2[]) => r.map(([p, q]): V2 => [p * k, q * k]);
  legs(m, F, [0.25 * k, 0.56 * k], [0.175 * k, 0.375 * k], [0.225 * k, 0.055 * k], 0.074 * k, R([[0.046, 0.1], [0.042, 0.07], [0.03, 0.036], [0.022, 0.024], [0.024, 0.026]]), { fore: true, hex, coat, paint: fur, foot: 'paw', footHex: wolf ? 0xb99872 : 0xcabfa8, footR: 0.034 * k, sides: 7 });
  legs(m, F, [-0.35 * k, 0.62 * k], [-0.445 * k, 0.2 * k], [-0.37 * k, 0.055 * k], 0.072 * k, R([[0.05, 0.125], [0.05, 0.095], [0.023, 0.031], [0.02, 0.022], [0.023, 0.025]]), { fore: false, knee: [0.16, 0.33], hex, coat, paint: fur, foot: 'paw', footHex: wolf ? 0xb99872 : 0xcabfa8, footR: 0.034 * k, sides: 7 });
  const tip = wolf ? 0x2b2420 : 0xf0ebe0;
  m.loft([['tail1', 0], ['tail1', 1], ['tail2', 3]], row([[-0.47, 0.72, 0.028, 0.03], [-0.57, 0.635, wolf ? 0.045 : 0.034, wolf ? 0.045 : 0.034], [-0.65, 0.52, wolf ? 0.052 : 0.036, wolf ? 0.052 : 0.036], [-0.69, 0.4, wolf ? 0.05 : 0.045, wolf ? 0.05 : 0.045], [-0.71, 0.27, 0, 0]], k), 7, hex, COAT.SHAG, { paint: (_x, y) => (y < 0.42 * k ? tip : wolf ? hex : shade(0x8a6238, 0x1f1a17, y < 0.58 * k ? 0.7 : 0.1)) });
  return { model: m, frame: F };
}
export const paintedDog = (fine = 1) => hound(1, false, fine);
export const redWolf = (fine = 1) => hound(1.04, true, fine);

interface ApeOpts { k: number; hex: number; back?: number; face: number; crest: number; ear: number; bulk: number; coat?: number; tail?: boolean; ruff?: number }
/** On knuckles or hands, with long arms: gorilla, chimpanzee, macaque. */
export function ape(o: ApeOpts, fine = 1): Breed {
  const m = new Model(fine), k = o.k, g = o.bulk, F: Frame = { legs: [], tall: 0.7 * k, mid: [-0.2 * k, 0.8 * k] }, coat = o.coat ?? COAT.SHAG, j = (n: string, up: string, x: number, y: number) => m.joint(n, up, x * k, y * k);
  const fur = (x: number, y: number, _z = 0, _nx = 0, ny = 0) => (o.back !== undefined ? shade(o.hex, o.back, sat((0.1 - x / k) * 5) * sat((ny + 0.25) * 2.2) * (y > 0.5 * k ? 1 : 0)) : shade(o.hex, 0xffffff, sat(-ny) * 0.12));
  hide(m, F, sized([[-0.62, 0.7, 0, 0], [-0.58, 0.72, 0.17, 0.2], [-0.42, 0.76, 0.28, 0.29], [-0.15, 0.84, 0.335, 0.33], [0.1, 0.94, 0.36, 0.35], [0.32, 1.05, 0.33, 0.33], [0.48, 1.14, 0.22, 0.25], [0.58, 1.19, 0, 0]].map(([x, y, w, h]) => [x, y, w * g, h * (0.4 + 0.6 * g)]), k), sized([[0.3, 1.06, 0.26 * g, 0.3 * g], [0.48, 1.19, 0.2 * g, 0.23 * g], [0.6, 1.28, 0.14, 0.15]], k), { keep: 4, from: 1, n: 4, head: [0.6 * k, 1.285 * k], sides: 13, body: { coat, paint: fur } });
  j('jaw', 'head', 0.66, 1.18);
  const cr = 0.12 + 0.07 * o.crest;
  m.loft('head', row([[0.44, 1.34, 0, 0], [0.47, 1.35, 0.1, cr * 0.8], [0.56, 1.36, 0.14, cr, 0.15], [0.67, 1.33, 0.138, cr * 0.8, 0.15], [0.745, 1.28, 0.118, 0.1, 0.12], [0.785, 1.25, 0.09, 0.07, 0.08], [0.8, 1.24, 0, 0]], k), 11, o.hex, coat);
  // Bare face: brow, muzzle, jaw.
  const face = row([[0.68, 1.27, 0.108, 0.1, 0.11], [0.775, 1.255, 0.104, 0.085, 0.09], [0.835, 1.215, 0.09, 0.062, 0.055], [0.87, 1.195, 0.06, 0.04, 0.035], [0.88, 1.19, 0, 0]], k), low = shade(o.face, 0x000000, 0.18);
  m.loft('head', face, 10, o.face, COAT.HIDE);
  m.loft('head', [[0.735 * k, 1.336 * k, -0.105 * k, 0.018 * k, 0.012 * k], [0.772 * k, 1.352 * k, -0.05 * k, 0.026 * k, 0.026 * k], [0.772 * k, 1.352 * k, 0.05 * k, 0.026 * k, 0.026 * k], [0.735 * k, 1.336 * k, 0.105 * k, 0.018 * k, 0.012 * k]], 6, o.crest > 0.5 ? o.face : shade(o.face, o.hex, 0.35), COAT.HIDE, { side: [1, 0, 0] });
  m.loft('jaw', row([[0.63, 1.175, 0.1, 0.055], [0.76, 1.155, 0.092, 0.046], [0.835, 1.158, 0.07, 0.03], [0.855, 1.16, 0, 0]], k), 9, low, COAT.HIDE);
  m.pair((s) => m.ball('head', 0.866 * k, 1.222 * k, 0.022 * k * s, 0.01 * k, 0.012 * k, 0.013 * k, 5, shade(o.face, 0x000000, 0.65)));
  m.eyes('head', 0.8 * k, 1.312 * k, 0.046 * k, 0.0165 * k, 0x2a1607);
  ears(m, 'head', [0.6 * k, 1.31 * k, 0.125 * k], [0.575 * k, (1.33 + 0.09 * o.ear) * k, (0.15 + 0.07 * o.ear) * k], (0.026 + 0.04 * o.ear) * k, o.face, low, 1.1, 0.012 * k, 0.45);
  if (o.ruff !== undefined) m.pair((s) => m.loft('head', [[0.72 * k, 1.3 * k, 0.09 * k * s, 0.03 * k, 0.06 * k], [0.66 * k, 1.24 * k, 0.16 * k * s, 0.05 * k, 0.12 * k], [0.58 * k, 1.18 * k, 0.2 * k * s, 0, 0]], 6, o.ruff!, COAT.SHAG, { side: [1, 0, 0] }));
  const R = (r: V2[]) => r.map(([p, q]): V2 => [p * k * (0.3 + 0.7 * g), q * k * (0.3 + 0.7 * g)]), hand = shade(o.face, o.hex, 0.4), up = (x: number, y: number) => fur(x, y, 0, 0, 0.2);
  legs(m, F, [0.36 * k, 1.02 * k], [0.3 * k, 0.55 * k], [0.42 * k, 0.07 * k], 0.27 * k * g, R([[0.15, 0.2], [0.125, 0.15], [0.105, 0.11], [0.095, 0.1], [0.07, 0.075]]), o.tail ? { fore: true, as: 'sole', hex: o.hex, coat, paint: up, foot: 'paw', footHex: hand, footR: 0.078 * k * (0.4 + 0.6 * g) } : { fore: true, as: 'sole', hex: o.hex, coat, paint: up, foot: 'none', toe: 0.02 * k, tip: 0.05 * k, heel: 0.05 * k }, 0.29 * k * g);
  // Apes walk on the backs of their bent fingers: a fist under the wrist, the thumb beside it.
  if (!o.tail) m.pair((s, sd) => { const h = 0.4 + 0.6 * g, x = 0.42 * k, z = 0.29 * k * g * s; m.loft(`f${sd}4`, [[x - 0.012 * k, 0.1 * k, z, 0.055 * k * h, 0.06 * k * h], [x + 0.004 * k, 0.06 * k, z, 0.062 * k * h, 0.05 * k * h], [x + 0.03 * k, 0.022 * k, z, 0.066 * k * h, 0.044 * k * h], [x + 0.03 * k, 0.0, z, 0.054 * k * h, 0.03 * k * h]], 8, hand, COAT.HIDE, { side: [0, 0, 1] }); m.loft(`f${sd}4`, [[x + 0.02 * k, 0.075 * k, z - 0.05 * k * h * s, 0.018 * k, 0.018 * k], [x + 0.055 * k, 0.045 * k, z - 0.058 * k * h * s, 0.015 * k, 0.015 * k], [x + 0.06 * k, 0.02 * k, z - 0.056 * k * h * s, 0, 0]], 5, hand, COAT.HIDE); });
  legs(m, F, [-0.42 * k, 0.72 * k], [-0.28 * k, 0.38 * k], [-0.42 * k, 0.07 * k], 0.2 * k * g, R([[0.13, 0.2], [0.13, 0.165], [0.1, 0.105], [0.078, 0.082], [0.07, 0.075]]), { fore: false, as: 'sole', hex: o.hex, coat, paint: up, foot: 'paw', footHex: hand, footR: 0.082 * k * (0.4 + 0.6 * g) });
  if (o.tail) { j('tail1', 'body', -0.6, 0.74); m.loft('tail1', row([[-0.57, 0.76, 0.05, 0.05], [-0.7, 0.8, 0.055, 0.055], [-0.8, 0.78, 0, 0]], k), 6, o.hex, coat); }
  return { model: m, frame: F };
}
export const gorilla = (silver: boolean, fine = 1) => ape({ k: silver ? 1.08 : 0.88, hex: 0x3b3633, back: silver ? 0xa8a5a0 : undefined, face: 0x4a423e, crest: silver ? 1 : 0.35, ear: 0.1, bulk: silver ? 1 : 0.9 }, fine);
export const chimp = (fine = 1) => ape({ k: 0.72, hex: 0x37302d, face: 0xa57f64, crest: 0, ear: 1, bulk: 0.74 }, fine);
export const macaque = (fine = 1) => ape({ k: 0.47, hex: 0x9c8b6d, face: 0xcb6a5c, crest: 0.1, ear: 0.45, bulk: 0.76, tail: true, ruff: 0xb7a88c }, fine);

/** Red kangaroo, resting on its tail. */
export function kangaroo(k = 1, hex = 0xb0653d, fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.62 * k, mid: [-0.05 * k, 0.6 * k], arms: true }, pale = 0xe7cfb0, j = (n: string, up: string, x: number, y: number) => m.joint(n, up, x * k, y * k), fur = (x: number, _y: number, _z: number, nx: number, ny: number) => shade(hex, pale, sat((nx * 0.75 - ny * 0.8) * 1.6 - 0.35) * (x > -0.24 * k ? 1 : 0.5));
  hide(m, F, sized([[-0.31, 0.49, 0, 0], [-0.28, 0.51, 0.1, 0.1], [-0.2, 0.58, 0.18, 0.185], [-0.05, 0.7, 0.2, 0.205], [0.1, 0.86, 0.165, 0.165], [0.2, 1.0, 0.122, 0.125], [0.27, 1.1, 0.085, 0.09], [0.31, 1.16, 0, 0]], k), sized([[0.17, 0.98, 0.1, 0.11], [0.27, 1.14, 0.064, 0.074], [0.33, 1.3, 0.052, 0.06]], k), { keep: 4, from: 1, n: 5, head: [0.34 * k, 1.31 * k], sides: 12, body: { coat: COAT.FUR, paint: fur } });
  j('jaw', 'head', 0.4, 1.28); j('tail1', 'body', -0.2, 0.55); j('tail2', 'tail1', -0.62, 0.22);
  const skull = row([[0.28, 1.32, 0, 0], [0.295, 1.325, 0.045, 0.05], [0.36, 1.34, 0.06, 0.064], [0.43, 1.325, 0.052, 0.054], [0.51, 1.295, 0.037, 0.04], [0.58, 1.275, 0.034, 0.032], [0.605, 1.268, 0, 0]], k);
  m.loft('head', skull, 9, hex, COAT.FUR, { paint: (x, y) => (x > 0.55 * k ? 0x4a3b33 : y < 1.29 * k ? pale : hex) });
  m.loft('jaw', row([[0.38, 1.295, 0.036, 0.03], [0.48, 1.274, 0.028, 0.022], [0.55, 1.262, 0, 0]], k), 7, pale, COAT.FUR);
  m.eyes('head', 0.42 * k, 1.35 * k, wide(skull, 0.42 * k, 1.35 * k) - 0.002, 0.016 * k);
  ears(m, 'head', [0.325 * k, 1.385 * k, 0.035 * k], [0.29 * k, 1.57 * k, 0.085 * k], 0.036 * k, hex, 0xe3c3a6, 0.35, 0.01);
  const R = (r: V2[]) => r.map(([p, q]): V2 => [p * k, q * k]);
  legs(m, F, [0.2 * k, 0.98 * k], [0.27 * k, 0.8 * k], [0.39 * k, 0.72 * k], 0.1 * k, R([[0.04, 0.05], [0.034, 0.038], [0.027, 0.029], [0.02, 0.022], [0.018, 0.02]]), { fore: true, as: 'sole', hex, foot: 'none', sides: 6, toe: 0.06 * k, hand: 0.05 * k, tip: 0.02 * k, heel: 0.03 * k });
  m.pair((s, sd) => m.loft(`f${sd}4`, [[0.38 * k, 0.725 * k, 0.1 * k * s, 0.018 * k, 0.018 * k], [0.43 * k, 0.69 * k, 0.1 * k * s, 0.024 * k, 0.016 * k], [0.47 * k, 0.65 * k, 0.1 * k * s, 0, 0]], 6, 0x3a2c26));
  legs(m, F, [-0.06 * k, 0.62 * k], [0.17 * k, 0.42 * k], [-0.15 * k, 0.1 * k], 0.14 * k, R([[0.1, 0.18], [0.1, 0.14], [0.06, 0.068], [0.036, 0.042], [0.034, 0.04]]), { fore: false, as: 'sole', hex, foot: 'none', toe: 0.2 * k, tip: 0.26 * k, heel: 0.22 * k });
  m.pair((s, sd) => m.loft(`h${sd}4`, [[-0.2 * k, 0.08 * k, 0.14 * k * s, 0.028 * k, 0.034 * k], [-0.08 * k, 0.045 * k, 0.14 * k * s, 0.04 * k, 0.036 * k], [0.12 * k, 0.03 * k, 0.14 * k * s, 0.042 * k, 0.026 * k], [0.26 * k, 0.024 * k, 0.14 * k * s, 0.03 * k, 0.02 * k], [0.31 * k, 0.02 * k, 0.14 * k * s, 0, 0]], 7, shade(hex, 0x3a2c26, 0.35)));
  m.loft([['body', 0], ['tail1', 1], ['tail2', 3]], row([[-0.16, 0.58, 0.11, 0.13], [-0.4, 0.39, 0.078, 0.09], [-0.62, 0.22, 0.06, 0.066], [-0.85, 0.1, 0.045, 0.05], [-1.1, 0.045, 0.03, 0.034], [-1.22, 0.035, 0, 0]], k), 9, hex, COAT.FUR, { paint: (_x, _y, _z, _nx, ny) => shade(hex, pale, sat(-ny) * 0.6) });
  return { model: m, frame: F };
}

export function otter(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.17, mid: [0, 0.18] }, hex = 0x6b4b35, pale = 0xcdb698, k = 1.12, fur = (x: number, y: number, _z = 0, _nx = 0, ny = 0) => shade(hex, pale, (x > 0.12 * k ? 1 : 0.35) * sat(-ny * 1.3 - 0.1) * (y < 0.3 * k ? 1 : 0)), j = (n: string, up: string, x: number, y: number) => m.joint(n, up, x * k, y * k);
  hide(m, F, sized([[-0.35, 0.19, 0, 0], [-0.32, 0.19, 0.055, 0.055], [-0.24, 0.195, 0.08, 0.081], [-0.145, 0.191, 0.087, 0.086], [-0.05, 0.186, 0.088, 0.085], [0.05, 0.184, 0.084, 0.082], [0.14, 0.186, 0.08, 0.081], [0.23, 0.205, 0.06, 0.065], [0.29, 0.215, 0, 0]], k), sized([[0.14, 0.192, 0.074, 0.077], [0.26, 0.235, 0.06, 0.063], [0.34, 0.268, 0.052, 0.05]], k), { keep: 5, from: 1, n: 5, head: [0.345 * k, 0.272 * k], sides: 10, body: { coat: COAT.FUR, paint: fur } });
  j('jaw', 'head', 0.36, 0.26); j('tail1', 'body', -0.3, 0.19); j('tail2', 'tail1', -0.52, 0.13);
  const skull = row([[0.285, 0.275, 0, 0], [0.3, 0.28, 0.045, 0.04], [0.35, 0.288, 0.06, 0.048], [0.4, 0.278, 0.054, 0.042], [0.44, 0.264, 0.043, 0.032], [0.465, 0.258, 0.022, 0.018], [0.468, 0.256, 0, 0]], k);
  m.loft('head', skull, 10, hex, COAT.FUR, { paint: (_x, y) => (y < 0.268 * k ? pale : hex) });
  m.loft('jaw', row([[0.34, 0.25, 0.04, 0.022], [0.42, 0.24, 0.032, 0.016], [0.45, 0.24, 0, 0]], k), 7, pale, COAT.FUR);
  m.ball('head', 0.466 * k, 0.268 * k, 0, 0.011, 0.011, 0.016, 6, 0x1a1412, COAT.EYE);
  m.eyes('head', 0.412 * k, 0.3 * k, wide(skull, 0.412 * k, 0.3 * k) - 0.001, 0.0105);
  ears(m, 'head', [0.33 * k, 0.32 * k, 0.045 * k], [0.325 * k, 0.345 * k, 0.062 * k], 0.013, hex, 0x3a2a20, 1, 0.006);
  const R: V2[] = [[0.034, 0.045], [0.03, 0.036], [0.022, 0.024], [0.018, 0.019], [0.018, 0.019]];
  legs(m, F, [0.16 * k, 0.16 * k], [0.14 * k, 0.09 * k], [0.165 * k, 0.03 * k], 0.062 * k, R, { fore: true, as: 'sole', hex, foot: 'paw', footHex: 0x4a3426, footR: 0.025, sides: 6 });
  legs(m, F, [-0.22 * k, 0.165 * k], [-0.24 * k, 0.09 * k], [-0.205 * k, 0.03 * k], 0.062 * k, R, { fore: false, as: 'sole', knee: [0.22, 0.38], hex, foot: 'paw', footHex: 0x4a3426, footR: 0.028, sides: 6 });
  m.loft([['body', 0], ['tail1', 1], ['tail2', 2.5]], row([[-0.27, 0.19, 0.062, 0.058], [-0.42, 0.155, 0.044, 0.036], [-0.58, 0.105, 0.03, 0.023], [-0.72, 0.065, 0.016, 0.013], [-0.8, 0.045, 0, 0]], k), 8, hex, COAT.FUR);
  return { model: m, frame: F };
}

export function beaver(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.17, mid: [-0.02, 0.18] }, hex = 0x6a4527, k = 1.15, j = (n: string, up: string, x: number, y: number) => m.joint(n, up, x * k, y * k);
  hide(m, F, sized([[-0.32, 0.16, 0, 0], [-0.29, 0.165, 0.09, 0.09], [-0.18, 0.192, 0.145, 0.15], [-0.05, 0.2, 0.152, 0.152], [0.06, 0.205, 0.135, 0.138], [0.15, 0.215, 0.11, 0.115], [0.22, 0.225, 0, 0]], k), sized([[0.05, 0.205, 0.13, 0.13], [0.14, 0.235, 0.1, 0.105], [0.19, 0.25, 0.08, 0.085]], k), { keep: 4, from: 1, n: 3, head: [0.2 * k, 0.255 * k], sides: 11, body: { hex, coat: COAT.SHAG } });
  j('jaw', 'head', 0.24, 0.215); j('tail1', 'body', -0.27, 0.12); j('tail2', 'tail1', -0.42, 0.065);
  const skull = row([[0.12, 0.25, 0, 0], [0.14, 0.255, 0.075, 0.075], [0.22, 0.262, 0.09, 0.088], [0.3, 0.246, 0.072, 0.072], [0.36, 0.23, 0.05, 0.05], [0.382, 0.224, 0, 0]], k);
  m.loft('head', skull, 10, hex, COAT.FUR, { paint: (x) => shade(hex, 0x8a6442, x > 0.31 * k ? 0.6 : 0) });
  m.loft('jaw', row([[0.2, 0.2, 0.055, 0.032], [0.3, 0.188, 0.04, 0.022], [0.335, 0.186, 0, 0]], k), 7, 0x7c5938, COAT.FUR);
  m.loft('head', [[0.355 * k, 0.2 * k, 0, 0.012, 0.005], [0.358 * k, 0.172 * k, 0, 0.011, 0.005]], 5, 0xe08a2c);
  m.ball('head', 0.38 * k, 0.24 * k, 0, 0.012, 0.014, 0.02, 6, 0x1c1513, COAT.EYE);
  m.eyes('head', 0.31 * k, 0.283 * k, wide(skull, 0.31 * k, 0.283 * k) - 0.001, 0.0105);
  ears(m, 'head', [0.19 * k, 0.32 * k, 0.065 * k], [0.18 * k, 0.355 * k, 0.085 * k], 0.02, hex, 0x3b281a, 1, 0.008);
  const R: V2[] = [[0.04, 0.055], [0.034, 0.042], [0.024, 0.026], [0.02, 0.021], [0.02, 0.021]];
  legs(m, F, [0.08 * k, 0.14 * k], [0.065 * k, 0.08 * k], [0.09 * k, 0.026 * k], 0.085 * k, R, { fore: true, as: 'sole', hex, foot: 'paw', footHex: 0x2e231c, footR: 0.026, sides: 6 });
  legs(m, F, [-0.17 * k, 0.15 * k], [-0.19 * k, 0.085 * k], [-0.15 * k, 0.026 * k], 0.095 * k, R, { fore: false, as: 'sole', knee: [0.22, 0.38], hex, foot: 'paw', footHex: 0x2e231c, footR: 0.034, sides: 6 });
  // The flat tail.
  m.loft([['tail1', 0], ['tail2', 2]], row([[-0.25, 0.125, 0.045, 0.03], [-0.36, 0.08, 0.082, 0.018], [-0.48, 0.052, 0.1, 0.014], [-0.59, 0.038, 0.082, 0.012], [-0.64, 0.032, 0, 0]], k), 8, 0x35302c, COAT.HIDE);
  return { model: m, frame: F };
}

/** Harbor seal. The middle of the body is at y = 0, where the water carries it. */
export function seal(hex = 0x85898b, fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.2, mid: [0, 0] }, low = shade(hex, 0xe2ddd0, 0.6), fur = (_x: number, _y: number, _z: number, _nx: number, ny: number) => shade(hex, low, sat(-ny * 1.1));
  m.joint('body', 'root', 0, 0).joint('rear', 'body', -0.4, 0).joint('flip', 'rear', -0.76, 0).joint('neck', 'body', 0.4, 0.01).joint('head', 'neck', 0.6, 0.05);
  m.loft([['flip', 0], ['rear', 2], ['rear', 3], ['body', 4], ['body', 5], ['neck', 6.5], ['head', 8]], row([[-0.86, 0, 0.03, 0.03], [-0.78, 0, 0.052, 0.05], [-0.62, 0, 0.095, 0.09], [-0.4, 0, 0.16, 0.15], [-0.1, 0, 0.22, 0.205], [0.18, 0, 0.22, 0.21], [0.4, 0.01, 0.168, 0.166], [0.55, 0.035, 0.118, 0.12], [0.655, 0.056, 0.088, 0.086]]), 12, hex, COAT.SPOT, { paint: fur });
  const skull = row([[0.56, 0.06, 0, 0], [0.585, 0.062, 0.07, 0.07], [0.66, 0.07, 0.1, 0.095], [0.74, 0.063, 0.09, 0.083], [0.81, 0.045, 0.066, 0.056], [0.86, 0.036, 0.045, 0.038], [0.878, 0.034, 0, 0]]);
  m.loft('head', skull, 11, hex, COAT.SPOT, { paint: (x, y) => (x > 0.8 && y < 0.055 ? low : hex) });
  m.ball('head', 0.868, 0.056, 0, 0.012, 0.014, 0.02, 6, 0x151313, COAT.EYE);
  m.eyes('head', 0.768, 0.1, wide(skull, 0.768, 0.1) - 0.008, 0.024, 0x0d0b0b);
  m.pair((s, sd) => {
    m.joint(`f${sd}1`, 'body', 0.3, -0.08, 0.16 * s);
    m.loft(`f${sd}1`, [[0.32, -0.08, 0.13 * s, 0.05, 0.022], [0.25, -0.14, 0.24 * s, 0.062, 0.014], [0.16, -0.18, 0.33 * s, 0.042, 0.01], [0.11, -0.195, 0.37 * s, 0, 0]], 7, shade(hex, 0x2a2a2a, 0.3), COAT.WET, { side: [1, 0, 0] });
    m.loft('flip', [[-0.8, 0, 0.02 * s, 0.03, 0.022], [-0.92, 0, 0.07 * s, 0.055, 0.012], [-1.04, 0, 0.12 * s, 0.07, 0.007], [-1.1, 0, 0.14 * s, 0, 0]], 7, shade(hex, 0x2a2a2a, 0.3), COAT.WET);
  });
  return { model: m, frame: F };
}
