import { COAT, Model, shade, type Ring, type Skin, type V3 } from './rig';
import { ears, legs, row, sat, spike, wide, type Breed, type Frame, type V2 } from './parts';

export function giraffe(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 2.0, mid: [0, 2.2] }, cream = 0xe9d3a2, hoof = 0x4a3a2c, one = (): V2 => [0, 1];
  m.joint('body', 'root', 0, 2.2).joint('neck', 'body', 0.7, 2.6).joint('neck2', 'neck', 1.12, 3.4).joint('head', 'neck2', 1.44, 4.2).joint('jaw', 'head', 1.55, 4.14).joint('tail1', 'body', -0.86, 2.25).joint('tail2', 'tail1', -0.98, 1.75);
  m.loft('body', row([[-0.98, 2.08, 0, 0], [-0.93, 2.06, 0.13, 0.17], [-0.75, 2.04, 0.27, 0.32], [-0.45, 2.08, 0.335, 0.41], [-0.05, 2.17, 0.36, 0.48], [0.35, 2.32, 0.345, 0.54], [0.62, 2.46, 0.27, 0.5], [0.82, 2.58, 0.17, 0.33], [0.95, 2.66, 0, 0]]), 14, cream, COAT.PATCH, { mark: one });
  m.loft([['body', 0], ['neck', 1.4], ['neck', 2], ['neck2', 4], ['head', 6]], row([[0.5, 2.42, 0.21, 0.4], [0.72, 2.74, 0.17, 0.3], [0.9, 3.05, 0.14, 0.235], [1.08, 3.38, 0.12, 0.195], [1.22, 3.7, 0.108, 0.168], [1.35, 4.0, 0.1, 0.15], [1.44, 4.22, 0.098, 0.135], [1.48, 4.32, 0.07, 0.09]]), 10, cream, COAT.PATCH, { mark: one });
  const back: V2[] = [[0.42, 2.86], [0.62, 3.14], [0.82, 3.48], [0.99, 3.82], [1.14, 4.12], [1.28, 4.36]];
  m.sheet([['body', 0], ['neck', 1], ['neck2', 3], ['head', 5]], back.map(([x, y]): V3 => [x + 0.05, y - 0.03, 0]), back.map(([x, y]): V3 => [x - 0.045, y + 0.035, 0]), 0x9a5f2c, COAT.SHAG);
  const skull = row([[1.34, 4.3, 0, 0], [1.37, 4.32, 0.075, 0.085], [1.46, 4.35, 0.105, 0.12], [1.58, 4.34, 0.105, 0.115], [1.72, 4.27, 0.08, 0.09], [1.86, 4.18, 0.066, 0.068], [1.97, 4.1, 0.066, 0.06], [2.04, 4.05, 0.045, 0.045], [2.06, 4.035, 0, 0]]);
  m.loft('head', skull, 10, cream, COAT.PATCH, { mark: (x) => [0, x < 1.55 ? 0.55 : 0], paint: (x) => shade(0xd9b987, 0xa98a66, (x - 1.7) * 2.4) });
  m.loft('jaw', row([[1.56, 4.19, 0.05, 0.05], [1.76, 4.13, 0.055, 0.045], [1.92, 4.04, 0.05, 0.035], [2.0, 4.0, 0, 0]]), 8, 0xd2b68a, COAT.FUR);
  m.pair((s) => { m.loft('head', [[1.47, 4.42, 0.05 * s, 0.03, 0.03], [1.445, 4.53, 0.062 * s, 0.022, 0.022], [1.43, 4.59, 0.066 * s, 0.024, 0.024]], 6, 0xc99b62); m.ball('head', 1.425, 4.615, 0.068 * s, 0.032, 0.036, 0.032, 6, 0x2c2019); });
  m.eyes('head', 1.61, 4.375, wide(skull, 1.61, 4.375) - 0.004, 0.03);
  ears(m, 'head', [1.41, 4.4, 0.09], [1.33, 4.47, 0.3], 0.055, 0xd9b987, 0xf0e0c4, 0.4);
  const sock = (_x: number, y: number) => shade(0xeadcbc, cream, y / 0.9), mk = (_x: number, y: number): V2 => [0, sat((y - 0.75) / 0.6)];
  legs(m, F, [0.56, 2.0], [0.57, 1.06], [0.56, 0.13], 0.2, [[0.13, 0.26], [0.105, 0.14], [0.07, 0.085], [0.046, 0.05], [0.05, 0.055]], { fore: true, bend: 1, hex: cream, coat: COAT.PATCH, paint: sock, mark: mk, foot: 'hoof', footHex: hoof, footR: 0.085 });
  legs(m, F, [-0.62, 1.92], [-0.76, 0.98], [-0.64, 0.13], 0.19, [[0.13, 0.32], [0.12, 0.2], [0.062, 0.085], [0.044, 0.05], [0.05, 0.055]], { fore: false, bend: -1, hex: cream, coat: COAT.PATCH, paint: sock, mark: mk, foot: 'hoof', footHex: hoof, footR: 0.085 });
  m.loft([['tail1', 0], ['tail1', 1], ['tail2', 2]], row([[-0.9, 2.28, 0.04, 0.04], [-0.98, 2.0, 0.026, 0.026], [-1.0, 1.7, 0.02, 0.02], [-1.0, 1.45, 0.018, 0.018]]), 6, cream);
  m.loft('tail2', row([[-1.0, 1.5, 0.02, 0.02], [-1.01, 1.3, 0.045, 0.045], [-1.02, 1.08, 0, 0]]), 6, 0x1f1712, COAT.SHAG);
  return { model: m, frame: F };
}

interface HorseOpts { hex: number; coat: number; belly?: number; bands?: number; width?: number; mane: 'brush' | 'long' | 'none'; maneHex: number; tailHex: number; hoof: number; sock?: number; ear: number; earRound: number; muzzle: number; stout: number; blaze?: number; low?: number }

/** Horse-shaped: zebra, pony, and the deer with the horse's face. */
function horse(m: Model, k: number, o: HorseOpts): Frame {
  const F: Frame = { legs: [], tall: 1.0 * k, mid: [-0.05 * k, 1.05 * k] }, S = (r: number[][]) => row(r, k), fat = (r: number[][]) => row(r, k, o.stout), N = o.bands ?? 0, W = o.width ?? 0, stripes = o.coat === COAT.STRIPE;
  const paint = (_x: number, y: number, _z: number, _nx: number, ny: number) => (o.belly !== undefined ? shade(o.hex, o.belly, y < 1.05 * k ? sat((-ny - 0.25) * 1.6) : 0) : o.hex);
  // Bands run around the body, lie flat across the rump and turn into rings on the legs.
  const bodyMark = (x: number, y: number): V2 => { const u = x / k, v = y / k, rump = sat((-0.35 - u) / 0.5); return [(u * (1 - rump * 0.75) + (v - 1.05) * rump * 1.15) * N, W * sat((v - (o.belly !== undefined ? 0.86 : 0.72)) / 0.12)]; };
  const neckMark = (x: number, y: number): V2 => [((x * 0.72 + y * 0.8) / k) * N * 1.05, W], on = <T>(f: T) => (stripes ? f : undefined);
  const j = (n: string, up: string, x: number, y: number) => m.joint(n, up, x * k, y * k);
  j('body', 'root', -0.05, 1.05); j('neck', 'body', 0.6, 1.16); j('neck2', 'neck', 0.82, 1.42); j('head', 'neck2', 1.0, 1.66); j('jaw', 'head', 1.08, 1.56); j('tail1', 'body', -0.88, 1.2); j('tail2', 'tail1', -0.98, 0.9);
  m.loft('body', fat([[-0.93, 1.1, 0, 0], [-0.89, 1.1, 0.1, 0.13], [-0.74, 1.08, 0.215, 0.255], [-0.48, 1.06, 0.255, 0.285], [-0.12, 1.02, 0.275, 0.29], [0.25, 1.02, 0.265, 0.305], [0.52, 1.07, 0.225, 0.31], [0.7, 1.13, 0.155, 0.23], [0.82, 1.17, 0, 0]]), 14, o.hex, o.coat, { paint, mark: on(bodyMark) });
  const NX: V2[] = [[0.42, 1.12], [0.6, 1.24], [0.75, 1.38], [0.88, 1.53], [0.98, 1.65], [1.04, 1.7]], hang: Skin = [['body', 0], ['neck', 1], ['neck2', 2.5], ['head', 4]];
  m.loft(hang, S([[0.42, 1.12, 0.17, 0.26], [0.6, 1.24, 0.125, 0.22], [0.75, 1.38, 0.1, 0.18], [0.88, 1.53, 0.085, 0.15], [0.98, 1.65, 0.08, 0.125], [1.04, 1.7, 0.06, 0.08]]), 10, o.hex, o.coat, { mark: on(neckMark) });
  const hx = (x: number, y: number) => ((x * 0.6 - y * 0.8) / k) * N * 1.7;
  const skull = S([[0.94, 1.7, 0, 0], [0.96, 1.71, 0.06, 0.07], [1.04, 1.7, 0.09, 0.105], [1.14, 1.63, 0.088, 0.1], [1.26, 1.52, 0.068, 0.078], [1.37, 1.41, 0.054, 0.06], [1.45, 1.335, 0.054, 0.055], [1.49, 1.3, 0.036, 0.036], [1.505, 1.29, 0, 0]]);
  m.loft('head', skull, 10, o.hex, o.coat, { mark: on((x: number, y: number): V2 => [hx(x, y), x / k > 1.36 ? 0 : W * 0.92]), paint: (x, _y, z) => { const u = x / k; return u > 1.36 ? o.muzzle : o.blaze !== undefined && Math.abs(z) < 0.03 * k && u > 1.05 ? o.blaze : o.hex; } });
  m.loft('jaw', S([[1.08, 1.55, 0.05, 0.05], [1.22, 1.45, 0.045, 0.042], [1.36, 1.34, 0.042, 0.034], [1.44, 1.28, 0, 0]]), 8, o.hex, o.coat, { mark: on((x: number, y: number): V2 => [hx(x, y), x / k > 1.33 ? 0 : W * 0.9]), paint: (x) => (x / k > 1.33 ? o.muzzle : o.hex) });
  m.eyes('head', 1.12 * k, 1.685 * k, wide(skull, 1.12 * k, 1.685 * k) - 0.004 * k, 0.024 * k);
  ears(m, 'head', [1.0 * k, 1.78 * k, 0.055 * k], [0.985 * k, (1.78 + o.ear) * k, 0.1 * k], (0.034 + 0.018 * o.earRound) * k, o.hex, stripes ? 0x55493f : shade(o.hex, 0x201510, 0.4), o.earRound);
  const crest = NX.map(([x, y], i): V3 => { const h = [0.26, 0.22, 0.18, 0.15, 0.125, 0.085][i] * 0.94; return [(x - h * 0.74) * k, (y + h * 0.68) * k, 0]; });
  if (o.mane === 'brush') m.sheet(hang, crest.map(([x, y]): V3 => [x + 0.02 * k, y - 0.02 * k, 0]), crest.map(([x, y], i): V3 => [x - 0.075 * k * (i ? 1 : 0.2), y + 0.068 * k * (i ? 1 : 0.2), 0]), o.maneHex, o.coat, { mark: on(neckMark) });
  if (o.mane === 'long') {
    m.pair((s) => m.sheet(hang, crest.map(([x, y]): V3 => [x, y, 0]), crest.map(([x, y], i): V3 => [x + 0.03 * k, y - (0.24 + (i % 2) * 0.05) * k, (0.12 + 0.045 * (5 - i) / 5) * k * s]), o.maneHex, COAT.SHAG));
    m.loft('head', [[0.99 * k, 1.8 * k, 0, 0.04 * k, 0.03 * k], [1.08 * k, 1.78 * k, 0, 0.062 * k, 0.032 * k], [1.17 * k, 1.68 * k, 0, 0.045 * k, 0.022 * k], [1.21 * k, 1.6 * k, 0, 0, 0]], 6, o.maneHex, COAT.SHAG);
  }
  const lm = (_x: number, y: number): V2 => [(y / k) * N * 1.12 + 0.3, W * (y / k < 0.1 ? 0 : 0.95)], lp = (_x: number, y: number) => (o.sock !== undefined && y < 0.34 * k ? o.sock : o.low !== undefined ? shade(o.low, o.hex, (y / k - 0.3) / 0.4) : o.hex), z = 0.14 * k * (0.5 + 0.5 * o.stout), R = (r: V2[]) => r.map(([a, b]): V2 => [a * k, b * k]);
  legs(m, F, [0.5 * k, 0.94 * k], [0.52 * k, 0.5 * k], [0.505 * k, 0.095 * k], z, R([[0.08, 0.16], [0.068, 0.092], [0.048, 0.054], [0.032, 0.035], [0.038, 0.042]]), { fore: true, bend: 1, hex: o.hex, coat: o.coat, mark: on(lm), paint: lp, foot: 'hoof', footHex: o.hoof, footR: 0.056 * k });
  legs(m, F, [-0.62 * k, 0.98 * k], [-0.73 * k, 0.52 * k], [-0.655 * k, 0.095 * k], z, R([[0.09, 0.22], [0.085, 0.145], [0.044, 0.06], [0.032, 0.036], [0.038, 0.042]]), { fore: false, bend: -1, hex: o.hex, coat: o.coat, mark: on(lm), paint: lp, foot: 'hoof', footHex: o.hoof, footR: 0.054 * k });
  if (o.mane === 'long') m.loft([['tail1', 0], ['tail1', 1], ['tail2', 3]], S([[-0.86, 1.25, 0.035, 0.035], [-0.97, 1.12, 0.06, 0.05], [-1.02, 0.8, 0.075, 0.06], [-1.02, 0.45, 0.055, 0.05], [-1.0, 0.24, 0, 0]]), 7, o.tailHex, COAT.SHAG);
  else {
    m.loft([['tail1', 0], ['tail2', 2]], S([[-0.88, 1.24, 0.03, 0.03], [-0.96, 1.06, 0.024, 0.024], [-0.99, 0.84, 0.02, 0.02]]), 6, o.hex, o.coat, { mark: on((_x: number, y: number): V2 => [(y / k) * N * 1.4, W]) });
    m.loft('tail2', S([[-0.985, 0.9, 0.022, 0.022], [-1.0, 0.7, 0.045, 0.045], [-1.01, 0.5, 0.03, 0.03], [-1.01, 0.42, 0, 0]]), 6, o.tailHex, COAT.SHAG);
  }
  return F;
}

const bred = (fine: number, f: (m: Model) => Frame): Breed => { const m = new Model(fine); return { model: m, frame: f(m) }; };

export const zebra = (fine = 1) => bred(fine, (m) => horse(m, 1.02, { hex: 0xf1ede2, coat: COAT.STRIPE, bands: 8.2, width: 0.5, mane: 'brush', maneHex: 0xe9e3d4, tailHex: 0x1c1917, hoof: 0x2a2624, ear: 0.15, earRound: 0.35, muzzle: 0x2b2523, stout: 1.06 }));
/** Taller, with narrow stripes, a white belly and round ears. */
export const grevy = (fine = 1) => bred(fine, (m) => horse(m, 1.17, { hex: 0xf3efe6, belly: 0xffffff, coat: COAT.STRIPE, bands: 16.5, width: 0.47, mane: 'brush', maneHex: 0xe9e3d4, tailHex: 0x1c1917, hoof: 0x2a2624, ear: 0.17, earRound: 1.35, muzzle: 0x7a6a5c, stout: 0.96 }));
export const pony = (hex = 0x8a5430, mane = 0x2a1c14, sock: number | undefined = undefined, fine = 1) => bred(fine, (m) => horse(m, 0.8, { hex, coat: COAT.FUR, mane: 'long', maneHex: mane, tailHex: mane, hoof: 0x3a302a, sock, ear: 0.11, earRound: 0.3, muzzle: shade(hex, 0x2a1c14, 0.45), stout: 1.24, blaze: 0xefe6d6 }));

/** Père David's deer: a horse's face, a donkey's tail, and antlers on the stag that branch backwards. */
export function deer(stag: boolean, fine = 1): Breed {
  return bred(fine, (m) => {
    const k = 0.94, hex = 0x9a6b45, F = horse(m, k, { hex, belly: 0xc9ab84, coat: COAT.FUR, mane: 'none', maneHex: 0, tailHex: 0x35261c, hoof: 0x2f2822, ear: 0.13, earRound: 0.5, muzzle: 0x4b3a2e, stout: 0.86, low: 0xb08e68 });
    m.loft([['body', 0], ['neck', 1], ['neck2', 3]], row([[0.5, 0.96, 0.03, 0.06], [0.68, 1.02, 0.05, 0.11], [0.82, 1.14, 0.045, 0.1], [0.92, 1.3, 0, 0]], k), 6, 0x5d4330, COAT.SHAG);
    if (stag) m.pair((s) => {
      const c = 0xb9a184, p = (x: number, y: number, z: number, r: number): [number, number, number, number] => [x * k, y * k, z * s * k, r * k];
      spike(m, 'head', [p(1.0, 1.78, 0.05, 0.026), p(1.0, 1.92, 0.1, 0.024), p(1.05, 2.1, 0.2, 0.022), p(1.08, 2.36, 0.27, 0.016), p(1.05, 2.58, 0.26, 0.004)], c);
      spike(m, 'head', [p(1.0, 1.92, 0.1, 0.022), p(0.82, 2.04, 0.18, 0.02), p(0.62, 2.18, 0.25, 0.015), p(0.45, 2.36, 0.28, 0.003)], c);
      spike(m, 'head', [p(1.06, 2.14, 0.21, 0.018), p(1.2, 2.32, 0.27, 0.013), p(1.28, 2.5, 0.27, 0.003)], c);
      spike(m, 'head', [p(0.8, 2.05, 0.185, 0.014), p(0.72, 2.24, 0.24, 0.01), p(0.7, 2.38, 0.25, 0.003)], c);
    });
    return F;
  });
}

/** Bactrian camel: two humps, a beard down the neck and shaggy knees. */
export function camel(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 1.2, mid: [-0.05, 1.3] }, hex = 0xb08455, wool = 0x7a5230, pale = 0xc9a577;
  m.joint('body', 'root', -0.05, 1.3).joint('neck', 'body', 0.8, 1.3).joint('neck2', 'neck', 1.22, 1.32).joint('head', 'neck2', 1.45, 1.92).joint('jaw', 'head', 1.52, 1.86).joint('tail1', 'body', -1.0, 1.42).joint('tail2', 'tail1', -1.08, 1.12);
  m.loft('body', row([[-1.06, 1.3, 0, 0], [-1.02, 1.3, 0.12, 0.16], [-0.85, 1.3, 0.27, 0.3], [-0.5, 1.28, 0.35, 0.37], [0, 1.26, 0.37, 0.39], [0.45, 1.27, 0.33, 0.39], [0.75, 1.29, 0.22, 0.31], [0.92, 1.3, 0.13, 0.19], [0.98, 1.3, 0, 0]]), 13, hex, COAT.SHAG);
  for (const x of [-0.42, 0.36]) m.loft('body', [[x, 1.45, 0, 0.27, 0.3], [x, 1.68, 0, 0.21, 0.25], [x - 0.01, 1.88, 0, 0.13, 0.165], [x - 0.02, 2.02, 0, 0.06, 0.08], [x - 0.03, 2.08, 0, 0, 0]], 9, wool, COAT.SHAG, { side: [0, 0, 1], paint: (_x, y) => shade(hex, wool, (y - 1.5) * 2.4) });
  const hang: Skin = [['body', 0], ['neck', 1], ['neck2', 3], ['head', 6]];
  m.loft(hang, row([[0.7, 1.32, 0.17, 0.25], [0.95, 1.22, 0.15, 0.21], [1.16, 1.24, 0.13, 0.18], [1.3, 1.42, 0.115, 0.15], [1.36, 1.65, 0.105, 0.135], [1.42, 1.85, 0.1, 0.12], [1.48, 1.95, 0.08, 0.09]]), 9, hex, COAT.SHAG);
  // Beard under the neck.
  m.loft(hang, row([[0.82, 1.0, 0, 0], [1.02, 1.02, 0.05, 0.1], [1.26, 1.08, 0.07, 0.13], [1.42, 1.3, 0.065, 0.12], [1.49, 1.55, 0.055, 0.1], [1.54, 1.76, 0, 0]]), 7, wool, COAT.SHAG);
  const skull = row([[1.36, 1.98, 0, 0], [1.39, 1.99, 0.075, 0.08], [1.47, 2.01, 0.1, 0.105], [1.58, 1.99, 0.095, 0.095], [1.7, 1.94, 0.072, 0.075], [1.82, 1.9, 0.066, 0.07], [1.92, 1.87, 0.062, 0.06], [1.965, 1.85, 0.035, 0.035], [1.975, 1.845, 0, 0]]);
  m.loft('head', skull, 10, pale, COAT.FUR);
  m.loft('jaw', row([[1.5, 1.9, 0.06, 0.055], [1.68, 1.85, 0.056, 0.05], [1.84, 1.815, 0.054, 0.042], [1.92, 1.81, 0, 0]]), 8, pale, COAT.FUR);
  m.loft('head', row([[1.38, 2.08, 0.05, 0.03], [1.46, 2.135, 0.07, 0.05], [1.55, 2.1, 0.05, 0.03], [1.6, 2.07, 0, 0]]), 6, wool, COAT.SHAG);
  m.eyes('head', 1.6, 2.02, wide(skull, 1.6, 2.02) - 0.004, 0.026);
  ears(m, 'head', [1.4, 2.06, 0.08], [1.36, 2.14, 0.15], 0.032, hex, wool, 0.9);
  const lp = (_x: number, y: number) => shade(pale, hex, (y - 0.4) / 0.5), cuff = (x: number, y: number, z: number) => m.pair((s, sd) => m.loft(`f${sd}1`, [[x, y + 0.2, z * s, 0.09, 0.12], [x + 0.01, y, z * s, 0.13, 0.17], [x + 0.01, y - 0.2, z * s, 0.1, 0.12], [x + 0.01, y - 0.26, z * s, 0, 0]], 8, wool, COAT.SHAG));
  legs(m, F, [0.6, 1.16], [0.62, 0.62], [0.6, 0.1], 0.2, [[0.1, 0.18], [0.08, 0.11], [0.062, 0.07], [0.042, 0.046], [0.046, 0.05]], { fore: true, bend: 1, hex, paint: lp, foot: 'paw', footHex: 0x8d6a45, footR: 0.085 });
  cuff(0.605, 0.94, 0.2);
  legs(m, F, [-0.72, 1.18], [-0.82, 0.64], [-0.7, 0.1], 0.19, [[0.1, 0.25], [0.095, 0.16], [0.054, 0.072], [0.042, 0.046], [0.046, 0.05]], { fore: false, bend: -1, hex, paint: lp, foot: 'paw', footHex: 0x8d6a45, footR: 0.085 });
  m.loft([['tail1', 0], ['tail2', 2]], row([[-1.0, 1.42, 0.03, 0.03], [-1.07, 1.2, 0.024, 0.024], [-1.09, 1.0, 0.03, 0.03], [-1.09, 0.8, 0, 0]]), 6, wool, COAT.SHAG);
  return { model: m, frame: F };
}

/** Eastern black rhinoceros. */
export function rhino(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.85, mid: [-0.1, 0.98] }, hex = 0x7f7a73, fold = (x: number): V2 => [(x + 0.78) / 1.3 + 0.5, 1];
  m.joint('body', 'root', -0.1, 0.98).joint('neck', 'body', 0.95, 1.06).joint('head', 'neck', 1.28, 1.04).joint('jaw', 'head', 1.42, 0.86).joint('tail1', 'body', -1.32, 1.14).joint('tail2', 'tail1', -1.4, 0.88);
  m.loft('body', row([[-1.4, 1.0, 0, 0], [-1.36, 1.0, 0.18, 0.24], [-1.2, 0.99, 0.36, 0.42], [-0.85, 0.98, 0.47, 0.5], [-0.35, 0.94, 0.51, 0.5, 0.54], [0.15, 0.94, 0.52, 0.52, 0.55], [0.55, 0.99, 0.47, 0.54], [0.85, 1.05, 0.36, 0.46], [1.1, 1.08, 0.24, 0.32], [1.2, 1.08, 0, 0]]), 14, hex, COAT.HIDE, { mark: fold });
  m.loft([['body', 0], ['neck', 1], ['head', 3]], row([[0.72, 1.05, 0.36, 0.44], [0.98, 1.07, 0.29, 0.36], [1.2, 1.06, 0.24, 0.29], [1.38, 1.02, 0.2, 0.23]]), 11, hex, COAT.HIDE, { mark: (x) => [x * 5.5, 0.55] });
  const skull = row([[1.16, 1.08, 0, 0], [1.2, 1.08, 0.16, 0.18], [1.32, 1.07, 0.21, 0.22], [1.5, 0.99, 0.19, 0.185], [1.66, 0.9, 0.15, 0.15], [1.82, 0.83, 0.145, 0.145], [1.95, 0.77, 0.125, 0.125], [2.03, 0.72, 0.07, 0.09], [2.06, 0.69, 0, 0]]);
  m.loft('head', skull, 11, hex, COAT.HIDE);
  m.loft('jaw', row([[1.36, 0.86, 0.12, 0.09], [1.6, 0.76, 0.115, 0.075], [1.82, 0.68, 0.1, 0.06], [1.94, 0.655, 0, 0]]), 9, shade(hex, 0x4a4540, 0.25), COAT.HIDE);
  spike(m, 'head', [[1.9, 0.86, 0, 0.1], [1.97, 1.0, 0, 0.082], [2.03, 1.16, 0, 0.055], [2.05, 1.34, 0, 0.026], [2.03, 1.46, 0, 0]], 0x9b8f7d, 9);
  spike(m, 'head', [[1.67, 0.98, 0, 0.082], [1.7, 1.1, 0, 0.06], [1.72, 1.22, 0, 0.03], [1.72, 1.3, 0, 0]], 0x9b8f7d, 8);
  m.eyes('head', 1.58, 0.99, wide(skull, 1.58, 0.99) - 0.004, 0.024);
  ears(m, 'head', [1.26, 1.24, 0.12], [1.24, 1.46, 0.19], 0.062, hex, 0x5d544d, 0.7, 0.02);
  legs(m, F, [0.7, 0.82], [0.72, 0.42], [0.7, 0.14], 0.27, [[0.16, 0.26], [0.15, 0.19], [0.115, 0.125], [0.1, 0.105], [0.115, 0.12]], { fore: true, bend: 1, hex, coat: COAT.HIDE, foot: 'hoof', footHex: 0x5b554e, footR: 0.135 });
  legs(m, F, [-0.95, 0.85], [-1.03, 0.46], [-0.95, 0.14], 0.25, [[0.16, 0.32], [0.16, 0.24], [0.11, 0.13], [0.1, 0.105], [0.115, 0.12]], { fore: false, bend: -1, hex, coat: COAT.HIDE, foot: 'hoof', footHex: 0x5b554e, footR: 0.135 });
  m.loft([['tail1', 0], ['tail2', 1.5]], row([[-1.33, 1.16, 0.035, 0.035], [-1.4, 0.95, 0.025, 0.025], [-1.42, 0.74, 0.022, 0.022], [-1.42, 0.62, 0, 0]]), 6, hex);
  return { model: m, frame: F };
}

/** Cow, with the black patches of a Holstein or in one colour. */
export function cow(hex = 0xf4f0e8, spotted = true, fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.98, mid: [-0.1, 1.03] }, coat = spotted ? COAT.COW : COAT.FUR, pink = 0xe0a596;
  m.joint('body', 'root', -0.1, 1.03).joint('neck', 'body', 0.68, 1.16).joint('head', 'neck', 1.05, 1.34).joint('jaw', 'head', 1.14, 1.24).joint('udder', 'body', -0.52, 0.7).joint('tail1', 'body', -0.98, 1.3).joint('tail2', 'tail1', -1.04, 0.92);
  m.loft('body', row([[-1.03, 1.12, 0, 0], [-1.0, 1.12, 0.16, 0.2], [-0.9, 1.1, 0.27, 0.29], [-0.6, 1.05, 0.33, 0.34, 0.36], [-0.2, 1.0, 0.36, 0.38, 0.42], [0.2, 1.0, 0.345, 0.38, 0.42], [0.52, 1.04, 0.28, 0.36, 0.4], [0.74, 1.1, 0.19, 0.27, 0.3], [0.86, 1.13, 0, 0]]), 14, hex, coat);
  m.loft([['body', 0], ['neck', 2], ['head', 4]], row([[0.44, 1.08, 0.22, 0.31, 0.38], [0.6, 1.14, 0.195, 0.255, 0.38], [0.76, 1.2, 0.165, 0.215, 0.35], [0.91, 1.265, 0.142, 0.195, 0.27], [1.06, 1.34, 0.125, 0.16, 0.17]]), 9, hex, coat);
  const skull = row([[0.99, 1.42, 0, 0], [1.01, 1.43, 0.1, 0.085], [1.08, 1.42, 0.14, 0.12], [1.18, 1.35, 0.13, 0.13], [1.28, 1.26, 0.105, 0.125], [1.38, 1.17, 0.1, 0.115], [1.45, 1.11, 0.108, 0.1], [1.49, 1.075, 0.08, 0.07], [1.505, 1.06, 0, 0]]);
  m.loft('head', skull, 10, hex, coat, { paint: (x) => (x > 1.4 ? pink : hex) });
  m.loft('head', row([[1.375, 1.175, 0.095, 0.108], [1.45, 1.112, 0.116, 0.106], [1.495, 1.073, 0.086, 0.076], [1.512, 1.058, 0, 0]]), 9, pink);
  m.loft('jaw', row([[1.08, 1.27, 0.095, 0.1], [1.22, 1.15, 0.088, 0.085], [1.35, 1.05, 0.085, 0.062], [1.42, 1.0, 0.05, 0.035], [1.435, 0.99, 0, 0]]), 8, hex, COAT.FUR);
  m.eyes('head', 1.17, 1.41, wide(skull, 1.17, 1.41) - 0.004, 0.028);
  ears(m, 'head', [1.04, 1.45, 0.115], [0.99, 1.41, 0.35], 0.078, spotted ? 0x2a2523 : hex, pink, 0.6);
  legs(m, F, [0.5, 0.92], [0.52, 0.48], [0.5, 0.1], 0.2, [[0.1, 0.18], [0.08, 0.105], [0.062, 0.068], [0.044, 0.048], [0.05, 0.056]], { fore: true, bend: 1, hex, coat: COAT.FUR, foot: 'hoof', footHex: 0x3c332d, footR: 0.07 });
  legs(m, F, [-0.7, 0.98], [-0.8, 0.52], [-0.71, 0.1], 0.19, [[0.1, 0.25], [0.095, 0.16], [0.056, 0.074], [0.044, 0.048], [0.05, 0.056]], { fore: false, bend: -1, hex, coat: spotted ? COAT.COW : COAT.FUR, foot: 'hoof', footHex: 0x3c332d, footR: 0.07 });
  // Udder.
  m.ball('udder', -0.52, 0.66, 0, 0.17, 0.13, 0.14, 8, pink);
  for (const x of [-0.6, -0.46]) m.pair((s) => spike(m, 'udder', [[x, 0.6, 0.06 * s, 0.022], [x, 0.51, 0.065 * s, 0.018]], 0xd48f80, 5));
  m.loft([['tail1', 0], ['tail1', 1], ['tail2', 2]], row([[-1.0, 1.33, 0.03, 0.03], [-1.06, 1.15, 0.022, 0.022], [-1.07, 0.85, 0.018, 0.018], [-1.07, 0.62, 0.018, 0.018]]), 5, hex);
  m.loft('tail2', row([[-1.07, 0.66, 0.02, 0.02], [-1.08, 0.5, 0.045, 0.045], [-1.08, 0.34, 0, 0]]), 6, spotted ? 0xe8e2d6 : 0x2a1f19, COAT.SHAG);
  return { model: m, frame: F };
}

/** Goat, with horns swept back and a beard. */
export function goat(hex = 0xe9e2d2, dark = 0x5b4636, fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.5, mid: [-0.03, 0.53] };
  m.joint('body', 'root', -0.03, 0.53).joint('neck', 'body', 0.32, 0.6).joint('head', 'neck', 0.5, 0.82).joint('jaw', 'head', 0.54, 0.77).joint('tail1', 'body', -0.46, 0.66).joint('tail2', 'tail1', -0.51, 0.72);
  m.loft('body', row([[-0.48, 0.58, 0, 0], [-0.46, 0.58, 0.07, 0.09], [-0.38, 0.57, 0.125, 0.14], [-0.15, 0.53, 0.155, 0.155, 0.18], [0.08, 0.52, 0.155, 0.16, 0.185], [0.26, 0.55, 0.12, 0.16, 0.18], [0.38, 0.6, 0.07, 0.1], [0.42, 0.62, 0, 0]]), 12, hex, COAT.FUR, { paint: (x) => (x > 0.05 ? shade(hex, dark, (x - 0.05) * 9) : hex) });
  m.loft([['body', 0], ['neck', 1], ['head', 3]], row([[0.24, 0.58, 0.085, 0.14], [0.35, 0.68, 0.062, 0.1], [0.44, 0.78, 0.05, 0.075], [0.5, 0.85, 0.045, 0.06]]), 8, dark, COAT.FUR);
  const skull = row([[0.46, 0.88, 0, 0], [0.475, 0.885, 0.045, 0.045], [0.53, 0.88, 0.054, 0.056], [0.6, 0.845, 0.046, 0.05], [0.68, 0.79, 0.034, 0.038], [0.735, 0.755, 0.032, 0.03], [0.752, 0.745, 0, 0]]);
  m.loft('head', skull, 9, dark, COAT.FUR, { paint: (x, _y, z) => (Math.abs(z) < 0.016 && x > 0.55 ? 0xefe8da : x > 0.69 ? 0xcfc4b4 : dark) });
  m.loft('jaw', row([[0.54, 0.81, 0.032, 0.03], [0.63, 0.765, 0.026, 0.022], [0.71, 0.73, 0, 0]]), 7, dark, COAT.FUR);
  m.loft('jaw', row([[0.63, 0.755, 0.022, 0.018], [0.66, 0.69, 0.02, 0.016], [0.655, 0.62, 0, 0]]), 5, hex, COAT.SHAG);
  m.eyes('head', 0.565, 0.88, wide(skull, 0.565, 0.88) - 0.002, 0.014);
  m.pair((s) => spike(m, 'head', [[0.5, 0.925, 0.025 * s, 0.018], [0.48, 1.0, 0.045 * s, 0.016], [0.42, 1.06, 0.075 * s, 0.011], [0.34, 1.07, 0.1 * s, 0]], 0x6b5f50, 6));
  ears(m, 'head', [0.49, 0.9, 0.045], [0.45, 0.87, 0.17], 0.026, dark, 0xc99a86, 0.4, 0.008);
  legs(m, F, [0.25, 0.48], [0.262, 0.26], [0.25, 0.055], 0.085, [[0.045, 0.085], [0.036, 0.05], [0.026, 0.03], [0.019, 0.021], [0.021, 0.023]], { fore: true, bend: 1, hex: dark, foot: 'hoof', footHex: 0x2b2420, footR: 0.03, sides: 7 });
  legs(m, F, [-0.34, 0.5], [-0.4, 0.27], [-0.35, 0.055], 0.085, [[0.045, 0.12], [0.044, 0.075], [0.025, 0.033], [0.019, 0.021], [0.021, 0.023]], { fore: false, bend: -1, hex, foot: 'hoof', footHex: 0x2b2420, footR: 0.03, sides: 7 });
  m.loft([['tail1', 0], ['tail2', 2]], row([[-0.45, 0.66, 0.03, 0.025], [-0.51, 0.71, 0.035, 0.022], [-0.54, 0.77, 0, 0]]), 6, hex, COAT.SHAG);
  return { model: m, frame: F };
}

/** Pig, with a disc of a snout and a curl of a tail. */
export function pig(hex = 0xe8ab9b, fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.42, mid: [-0.05, 0.5] }, k = 1.1;
  m.joint('body', 'root', -0.05 * k, 0.5 * k).joint('neck', 'body', 0.4 * k, 0.54 * k).joint('head', 'neck', 0.54 * k, 0.54 * k).joint('jaw', 'head', 0.6 * k, 0.45 * k).joint('tail1', 'body', -0.62 * k, 0.6 * k);
  m.loft('body', row([[-0.66, 0.54, 0, 0], [-0.64, 0.54, 0.09, 0.1], [-0.54, 0.53, 0.18, 0.19], [-0.3, 0.5, 0.225, 0.225, 0.25], [0, 0.48, 0.235, 0.235, 0.26], [0.25, 0.5, 0.215, 0.23, 0.24], [0.42, 0.53, 0.17, 0.19], [0.55, 0.55, 0.12, 0.13], [0.6, 0.55, 0, 0]], k), 13, hex, COAT.FUR);
  const skull = row([[0.4, 0.56, 0, 0], [0.42, 0.56, 0.12, 0.13], [0.52, 0.565, 0.145, 0.15], [0.62, 0.54, 0.12, 0.125], [0.7, 0.5, 0.082, 0.085], [0.78, 0.475, 0.066, 0.062], [0.815, 0.468, 0.068, 0.062]], k);
  m.loft('head', skull, 11, hex, COAT.FUR);
  m.loft('head', row([[0.812, 0.468, 0.074, 0.068], [0.835, 0.464, 0.074, 0.066]], k), 11, 0xd98c7e);
  m.pair((s) => m.ball('head', 0.836 * k, 0.466 * k, 0.027 * k * s, 0.006, 0.017, 0.012, 5, 0x6a3a34));
  m.loft('jaw', row([[0.56, 0.44, 0.09, 0.05], [0.68, 0.42, 0.06, 0.036], [0.77, 0.418, 0, 0]], k), 8, hex, COAT.FUR);
  m.eyes('head', 0.655 * k, 0.575 * k, wide(skull, 0.655 * k, 0.575 * k) - 0.002, 0.014);
  ears(m, 'head', [0.52 * k, 0.68 * k, 0.07 * k], [0.63 * k, 0.71 * k, 0.15 * k], 0.055 * k, hex, 0xd99488, 0.5, 0.01, 0.1);
  legs(m, F, [0.3 * k, 0.36 * k], [0.31 * k, 0.2 * k], [0.3 * k, 0.055 * k], 0.12 * k, [[0.07, 0.12], [0.056, 0.075], [0.042, 0.048], [0.032, 0.035], [0.034, 0.037]], { fore: true, bend: 1, hex, foot: 'hoof', footHex: 0x8d6a5c, footR: 0.044, sides: 7 });
  legs(m, F, [-0.46 * k, 0.4 * k], [-0.52 * k, 0.21 * k], [-0.47 * k, 0.055 * k], 0.12 * k, [[0.075, 0.16], [0.066, 0.1], [0.04, 0.052], [0.032, 0.035], [0.034, 0.037]], { fore: false, bend: -1, hex, foot: 'hoof', footHex: 0x8d6a5c, footR: 0.044, sides: 7 });
  m.loft('tail1', Array.from({ length: 9 }, (_, i): Ring => { const a = i * 0.95; return [(-0.64 - i * 0.009) * k, (0.6 + 0.034 * Math.sin(a)) * k, 0.034 * Math.cos(a) * k, 0.011 - i * 0.0009, 0.011 - i * 0.0009]; }), 5, hex);
  return { model: m, frame: F };
}
