import { COAT, Model, shade, type Ring, type Skin, type V3 } from './rig';
import { ears, hide, legs, row, sat, shut, sized, spike, wide, type Breed, type Frame, type V2 } from './parts';

export function giraffe(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 2.0, mid: [0, 2.2] }, cream = 0xe9d3a2, hoof = 0x4a3a2c, one = (): V2 => [0, 1];
  // A short body that slopes from high withers to the tail, on legs longer than it is.
  const N = hide(m, F, sized([[-0.86, 2.12, 0, 0], [-0.81, 2.11, 0.13, 0.17], [-0.66, 2.09, 0.24, 0.3], [-0.38, 2.12, 0.3, 0.385], [-0.04, 2.21, 0.325, 0.45], [0.28, 2.37, 0.315, 0.51], [0.53, 2.53, 0.25, 0.47], [0.7, 2.65, 0.16, 0.31], [0.82, 2.73, 0, 0]]), sized([[0.42, 2.48, 0.2, 0.4], [0.65, 2.8, 0.165, 0.3], [0.82, 3.1, 0.14, 0.235], [0.98, 3.42, 0.12, 0.195], [1.12, 3.74, 0.108, 0.168], [1.25, 4.04, 0.1, 0.15], [1.34, 4.26, 0.098, 0.135]]), { keep: 5, from: 1, n: 8, head: [1.36, 4.27], sides: 14, body: { hex: cream, coat: COAT.PATCH, mark: one } });
  m.joint('jaw', 'head', 1.43, 4.2).joint('tail1', 'body', -0.76, 2.28).joint('tail2', 'tail1', -0.88, 1.8);
  const back: V2[] = [[0.4, 2.96], [0.55, 3.18], [0.73, 3.48], [0.9, 3.8], [1.05, 4.1], [1.2, 4.38]];
  m.sheet(N.on(back), back.map(([x, y]): V3 => [x + 0.07, y - 0.055, 0]), back.map(([x, y]): V3 => [x - 0.03, y + 0.025, 0]), 0x9a5f2c, COAT.SHAG);
  const skull = row([[1.23, 4.3, 0, 0], [1.26, 4.32, 0.075, 0.085], [1.35, 4.35, 0.105, 0.12, 0.14], [1.47, 4.33, 0.105, 0.115, 0.15], [1.61, 4.26, 0.08, 0.09, 0.115], [1.75, 4.17, 0.066, 0.068, 0.078], [1.86, 4.09, 0.066, 0.06], [1.93, 4.04, 0.045, 0.045], [1.95, 4.025, 0, 0]]);
  m.loft('head', skull, 10, cream, COAT.PATCH, { mark: (x) => [0, x < 1.44 ? 0.55 : 0], paint: (x) => shade(0xd9b987, 0xa98a66, (x - 1.59) * 2.4) });
  m.loft('jaw', row([[1.45, 4.21, 0.05, 0.05], [1.65, 4.13, 0.052, 0.042], [1.81, 4.045, 0.047, 0.032], [1.89, 4.01, 0, 0]]), 8, 0xd2b68a, COAT.FUR);
  m.pair((s) => { m.loft('head', [[1.36, 4.42, 0.05 * s, 0.03, 0.03], [1.335, 4.53, 0.062 * s, 0.022, 0.022], [1.32, 4.59, 0.066 * s, 0.024, 0.024]], 6, 0xc99b62); m.ball('head', 1.315, 4.615, 0.068 * s, 0.032, 0.036, 0.032, 6, 0x2c2019); });
  m.eyes('head', 1.5, 4.375, wide(skull, 1.5, 4.375) - 0.004, 0.03);
  ears(m, 'head', [1.3, 4.4, 0.09], [1.22, 4.47, 0.3], 0.055, 0xd9b987, 0xf0e0c4, 0.4);
  const sock = (_x: number, y: number) => shade(0xeadcbc, cream, y / 0.9), mk = (_x: number, y: number): V2 => [0, sat((y - 0.75) / 0.6)];
  legs(m, F, [0.46, 2.04], [0.48, 1.08], [0.46, 0.13], 0.19, [[0.12, 0.27], [0.1, 0.15], [0.068, 0.082], [0.046, 0.05], [0.05, 0.055]], { fore: true, hex: cream, coat: COAT.PATCH, paint: sock, mark: mk, foot: 'hoof', footHex: hoof, footR: 0.085 });
  legs(m, F, [-0.56, 2.0], [-0.72, 1.02], [-0.6, 0.13], 0.18, [[0.12, 0.29], [0.11, 0.18], [0.06, 0.08], [0.044, 0.05], [0.05, 0.055]], { fore: false, knee: [0.12, 0.16], hex: cream, coat: COAT.PATCH, paint: sock, mark: mk, foot: 'hoof', footHex: hoof, footR: 0.085 });
  m.loft([['tail1', 0], ['tail1', 1], ['tail2', 2]], row([[-0.8, 2.31, 0.04, 0.04], [-0.88, 2.03, 0.026, 0.026], [-0.9, 1.73, 0.02, 0.02], [-0.9, 1.48, 0.018, 0.018]]), 6, cream);
  m.loft('tail2', row([[-0.9, 1.53, 0.02, 0.02], [-0.91, 1.33, 0.045, 0.045], [-0.92, 1.1, 0, 0]]), 6, 0x1f1712, COAT.SHAG);
  return { model: m, frame: F };
}

interface HorseOpts { hex: number; coat: number; belly?: number; bands?: number; width?: number; mane: 'brush' | 'long' | 'none'; maneHex: number; tailHex: number; hoof: number; sock?: number; ear: number; earRound: number; muzzle: number; stout: number; blaze?: number; low?: number }

/** Horse-shaped: zebra, pony, and the deer with the horse's face. */
function horse(m: Model, k: number, o: HorseOpts): Frame & { on: (p: readonly (readonly number[])[]) => Skin } {
  const F: Frame = { legs: [], tall: 1.0 * k, mid: [-0.05 * k, 1.05 * k] }, S = (r: number[][]) => row(r, k), N = o.bands ?? 0, W = o.width ?? 0, stripes = o.coat === COAT.STRIPE;
  const paint = (_x: number, y: number, _z: number, _nx: number, ny: number) => (o.belly !== undefined ? shade(o.hex, o.belly, y < 1.05 * k ? sat((-ny - 0.25) * 1.6) : 0) : o.hex);
  // Bands run around the body, lie flat across the rump and turn into rings on the legs. On the neck they go on where those of the body end.
  const bodyMark = (x: number, y: number): V2 => { const u = x / k, v = y / k, rump = sat((-0.35 - u) / 0.5); return [(u * (1 - rump * 0.75) + (v - 1.05) * rump * 1.15) * N, W * sat((v - (o.belly !== undefined ? 0.86 : 0.72)) / 0.12)]; };
  const along = (x: number, y: number) => ((x * 0.72 + y * 0.8) / k) * N * 1.05, meet = bodyMark(0.55 * k, 1.2 * k)[0] - along(0.55 * k, 1.2 * k), neckMark = (x: number, y: number): V2 => [along(x, y) + meet, W], on = <T>(f: T) => (stripes ? f : undefined);
  const j = (n: string, up: string, x: number, y: number) => m.joint(n, up, x * k, y * k);
  const line = hide(m, F, sized([[-0.93, 1.13, 0, 0], [-0.89, 1.13, 0.1, 0.14], [-0.74, 1.1, 0.205, 0.265], [-0.48, 1.07, 0.25, 0.285], [-0.12, 1.03, 0.275, 0.285], [0.22, 1.03, 0.262, 0.3], [0.5, 1.08, 0.22, 0.31], [0.68, 1.14, 0.155, 0.23], [0.8, 1.18, 0, 0]], k, o.stout), sized([[0.38, 1.13, 0.17, 0.26], [0.58, 1.25, 0.125, 0.22], [0.74, 1.39, 0.1, 0.18], [0.88, 1.53, 0.086, 0.15], [0.98, 1.65, 0.08, 0.125]], k), { keep: 5, from: 1, n: 6, head: [1.01 * k, 1.67 * k], sides: 14, body: { hex: o.hex, coat: o.coat, paint, mark: on(bodyMark) }, neck: { hex: o.hex, coat: o.coat, mark: on(neckMark) } });
  j('jaw', 'head', 1.07, 1.58); j('tail1', 'body', -0.88, 1.24); j('tail2', 'tail1', -0.98, 0.92);
  const hx = (x: number, y: number) => ((x * 0.6 - y * 0.8) / k) * N * 1.7;
  // The cheek is deep and belongs to the skull; the lower jaw lies in it and shows when the mouth opens.
  const skull = S([[0.94, 1.7, 0, 0], [0.96, 1.71, 0.06, 0.07], [1.04, 1.69, 0.088, 0.105, 0.15], [1.14, 1.62, 0.085, 0.1, 0.16], [1.26, 1.51, 0.066, 0.078, 0.115], [1.37, 1.405, 0.054, 0.06, 0.075], [1.45, 1.33, 0.055, 0.056, 0.06], [1.495, 1.29, 0.038, 0.038], [1.51, 1.28, 0, 0]]);
  m.loft('head', skull, 10, o.hex, o.coat, { mark: on((x: number, y: number): V2 => [hx(x, y), x / k > 1.36 ? 0 : W * 0.92]), paint: (x, _y, z) => { const u = x / k; return u > 1.36 ? o.muzzle : o.blaze !== undefined && Math.abs(z) < 0.03 * k && u > 1.05 ? o.blaze : o.hex; } });
  m.loft('jaw', S([[1.08, 1.54, 0.05, 0.05], [1.22, 1.45, 0.045, 0.042], [1.36, 1.345, 0.042, 0.03], [1.43, 1.29, 0, 0]]), 8, o.hex, o.coat, { mark: on((x: number, y: number): V2 => [hx(x, y), x / k > 1.33 ? 0 : W * 0.9]), paint: (x) => (x / k > 1.33 ? o.muzzle : o.hex) });
  m.eyes('head', 1.12 * k, 1.675 * k, wide(skull, 1.12 * k, 1.675 * k) - 0.004 * k, 0.024 * k);
  ears(m, 'head', [1.0 * k, 1.78 * k, 0.055 * k], [0.985 * k, (1.78 + o.ear) * k, 0.1 * k], (0.034 + 0.018 * o.earRound) * k, o.hex, stripes ? 0x55493f : shade(o.hex, 0x201510, 0.4), o.earRound);
  const NX: V2[] = [[0.4, 1.17], [0.56, 1.27], [0.71, 1.4], [0.85, 1.54], [0.95, 1.65], [1.02, 1.7]], crest = NX.map(([x, y], i): V3 => { const h = [0.24, 0.21, 0.175, 0.145, 0.125, 0.09][i] * 0.94; return [(x - h * 0.7) * k, (y + h * 0.71) * k, 0]; }), hang = line.on(crest);
  if (o.mane === 'brush') m.sheet(hang, crest.map(([x, y]): V3 => [x + 0.03 * k, y - 0.03 * k, 0]), crest.map(([x, y], i): V3 => [x - 0.07 * k * (i ? 1 : 0.2), y + 0.066 * k * (i ? 1 : 0.2), 0]), o.maneHex, o.coat, { mark: on(neckMark) });
  if (o.mane === 'long') {
    m.pair((s) => m.sheet(hang, crest.map(([x, y]): V3 => [x, y, 0]), crest.map(([x, y], i): V3 => [x + 0.03 * k, y - (0.24 + (i % 2) * 0.05) * k, (0.12 + 0.045 * (5 - i) / 5) * k * s]), o.maneHex, COAT.SHAG));
    m.loft('head', [[0.99 * k, 1.8 * k, 0, 0.04 * k, 0.03 * k], [1.08 * k, 1.78 * k, 0, 0.062 * k, 0.032 * k], [1.17 * k, 1.68 * k, 0, 0.045 * k, 0.022 * k], [1.21 * k, 1.6 * k, 0, 0, 0]], 6, o.maneHex, COAT.SHAG);
  }
  const lm = (_x: number, y: number): V2 => [(y / k) * N * 1.12 + 0.3, W * (y / k < 0.1 ? 0 : 0.95)], lp = (_x: number, y: number) => (o.sock !== undefined && y < 0.34 * k ? o.sock : o.low !== undefined ? shade(o.low, o.hex, (y / k - 0.3) / 0.4) : o.hex), z = 0.14 * k * (0.5 + 0.5 * o.stout), R = (r: V2[]) => r.map(([a, b]): V2 => [a * k, b * k]);
  legs(m, F, [0.5 * k, 0.96 * k], [0.52 * k, 0.5 * k], [0.5 * k, 0.095 * k], z, R([[0.078, 0.17], [0.066, 0.1], [0.046, 0.052], [0.031, 0.034], [0.037, 0.041]]), { fore: true, hex: o.hex, coat: o.coat, mark: on(lm), paint: lp, foot: 'hoof', footHex: o.hoof, footR: 0.056 * k });
  legs(m, F, [-0.64 * k, 1.05 * k], [-0.76 * k, 0.53 * k], [-0.665 * k, 0.095 * k], z * 0.95, R([[0.09, 0.23], [0.085, 0.16], [0.042, 0.058], [0.032, 0.036], [0.038, 0.042]]), { fore: false, knee: [0.17, 0.21], hex: o.hex, coat: o.coat, mark: on(lm), paint: lp, foot: 'hoof', footHex: o.hoof, footR: 0.054 * k });
  if (o.mane === 'long') m.loft([['tail1', 0], ['tail1', 1], ['tail2', 3]], S([[-0.86, 1.28, 0.035, 0.035], [-0.97, 1.15, 0.06, 0.05], [-1.02, 0.82, 0.075, 0.06], [-1.02, 0.46, 0.055, 0.05], [-1.0, 0.24, 0, 0]]), 7, o.tailHex, COAT.SHAG);
  else {
    m.loft([['tail1', 0], ['tail2', 2]], S([[-0.88, 1.27, 0.03, 0.03], [-0.96, 1.09, 0.024, 0.024], [-0.99, 0.86, 0.02, 0.02]]), 6, o.hex, o.coat, { mark: on((_x: number, y: number): V2 => [(y / k) * N * 1.4, W]) });
    m.loft('tail2', S([[-0.985, 0.92, 0.022, 0.022], [-1.0, 0.72, 0.045, 0.045], [-1.01, 0.52, 0.03, 0.03], [-1.01, 0.44, 0, 0]]), 6, o.tailHex, COAT.SHAG);
  }
  return Object.assign(F, { on: line.on });
}

const bred = (fine: number, f: (m: Model) => Frame): Breed => { const m = new Model(fine); return { model: m, frame: f(m) }; };

export const zebra = (fine = 1) => bred(fine, (m) => horse(m, 1.02, { hex: 0xf1ede2, coat: COAT.STRIPE, bands: 8.2, width: 0.5, mane: 'brush', maneHex: 0xe9e3d4, tailHex: 0x1c1917, hoof: 0x2a2624, ear: 0.15, earRound: 0.35, muzzle: 0x2b2523, stout: 1.06 }));
/** Taller, with narrow stripes, a white belly and round ears. */
export const grevy = (fine = 1) => bred(fine, (m) => horse(m, 1.17, { hex: 0xf3efe6, belly: 0xffffff, coat: COAT.STRIPE, bands: 16.5, width: 0.47, mane: 'brush', maneHex: 0xe9e3d4, tailHex: 0x1c1917, hoof: 0x2a2624, ear: 0.17, earRound: 1.35, muzzle: 0x7a6a5c, stout: 0.96 }));
export const pony = (hex = 0x8a5430, mane = 0x2a1c14, sock: number | undefined = undefined, fine = 1) => bred(fine, (m) => horse(m, 0.8, { hex, coat: COAT.FUR, mane: 'long', maneHex: mane, tailHex: mane, hoof: 0x3a302a, sock, ear: 0.11, earRound: 0.3, muzzle: shade(hex, 0x2a1c14, 0.45), stout: 1.24, blaze: 0xefe6d6 }));

/** Père David's deer: a horse's face, a donkey's tail, and antlers on the stag that branch backwards. */
export function deer(stag: boolean, fine = 1): Breed {
  return bred(fine, (m) => {
    const k = 0.94, hex = 0x9a6b45, F = horse(m, k, { hex, belly: 0xc9ab84, coat: COAT.FUR, mane: 'none', maneHex: 0, tailHex: 0x35261c, hoof: 0x2f2822, ear: 0.13, earRound: 0.5, muzzle: 0x4b3a2e, stout: 0.86, low: 0xb08e68 }), beard = [[0.62, 1.0, 0.03, 0.05], [0.74, 1.06, 0.045, 0.09], [0.85, 1.2, 0.042, 0.09], [0.94, 1.36, 0, 0]];
    m.loft(F.on(beard.map(([x, y]) => [x * k, y * k])), row(beard, k), 6, 0x5d4330, COAT.SHAG);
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

/** Bactrian camel: two humps, a beard down the neck and shaggy forearms. */
export function camel(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 1.2, mid: [-0.05, 1.3] }, hex = 0xb08455, wool = 0x7a5230, pale = 0xc9a577;
  const N = hide(m, F, sized([[-1.02, 1.34, 0, 0], [-0.98, 1.34, 0.12, 0.17], [-0.82, 1.34, 0.25, 0.3], [-0.5, 1.32, 0.33, 0.36], [0, 1.3, 0.35, 0.375], [0.42, 1.31, 0.315, 0.38], [0.7, 1.33, 0.22, 0.32], [0.88, 1.34, 0.13, 0.19], [0.95, 1.34, 0, 0]]), sized([[0.66, 1.35, 0.17, 0.26], [0.92, 1.25, 0.15, 0.205], [1.13, 1.27, 0.128, 0.175], [1.28, 1.44, 0.113, 0.15], [1.35, 1.66, 0.104, 0.135], [1.42, 1.86, 0.1, 0.12]]), { keep: 5, from: 1, n: 8, head: [1.45, 1.93], sides: 13, body: { hex, coat: COAT.SHAG } });
  m.joint('jaw', 'head', 1.52, 1.88).joint('tail1', 'body', -0.98, 1.46).joint('tail2', 'tail1', -1.06, 1.14);
  for (const x of [-0.42, 0.34]) m.loft('body', [[x, 1.48, 0, 0.27, 0.3], [x, 1.7, 0, 0.21, 0.25], [x - 0.01, 1.9, 0, 0.13, 0.165], [x - 0.02, 2.04, 0, 0.06, 0.08], [x - 0.03, 2.1, 0, 0, 0]], 9, wool, COAT.SHAG, { side: [0, 0, 1], paint: (_x, y) => shade(hex, wool, (y - 1.52) * 2.4) });
  // Beard under the neck.
  const beard = [[0.78, 1.04, 0, 0], [0.99, 1.06, 0.05, 0.09], [1.23, 1.12, 0.07, 0.12], [1.4, 1.33, 0.065, 0.11], [1.47, 1.58, 0.055, 0.09], [1.53, 1.79, 0, 0]];
  m.loft(N.on(beard), row(beard), 7, wool, COAT.SHAG);
  const skull = row([[1.36, 1.99, 0, 0], [1.39, 2.0, 0.075, 0.08], [1.47, 2.02, 0.1, 0.105, 0.125], [1.58, 1.995, 0.095, 0.095, 0.13], [1.7, 1.945, 0.072, 0.075, 0.1], [1.82, 1.9, 0.066, 0.07, 0.082], [1.92, 1.865, 0.062, 0.062], [1.965, 1.845, 0.035, 0.035], [1.975, 1.84, 0, 0]]);
  m.loft('head', skull, 10, pale, COAT.FUR);
  m.loft('jaw', row([[1.52, 1.91, 0.06, 0.05], [1.68, 1.87, 0.056, 0.045], [1.84, 1.83, 0.052, 0.038], [1.92, 1.82, 0, 0]]), 8, pale, COAT.FUR);
  m.loft('head', row([[1.38, 2.09, 0.05, 0.03], [1.46, 2.145, 0.07, 0.05], [1.55, 2.11, 0.05, 0.03], [1.6, 2.08, 0, 0]]), 6, wool, COAT.SHAG);
  m.eyes('head', 1.6, 2.03, wide(skull, 1.6, 2.03) - 0.004, 0.026);
  ears(m, 'head', [1.4, 2.07, 0.08], [1.36, 2.15, 0.15], 0.032, hex, wool, 0.9);
  const lp = (_x: number, y: number) => shade(pale, hex, (y - 0.4) / 0.5);
  legs(m, F, [0.58, 1.2], [0.6, 0.64], [0.58, 0.1], 0.19, [[0.1, 0.2], [0.1, 0.15], [0.066, 0.076], [0.042, 0.046], [0.046, 0.05]], { fore: true, hex, coat: COAT.SHAG, paint: (_x, y) => (y > 0.72 ? shade(hex, wool, sat((1.25 - y) * 3) * sat((y - 0.72) * 9)) : lp(_x, y)), foot: 'paw', as: 'toes', footHex: 0x8d6a45, footR: 0.085 });
  legs(m, F, [-0.72, 1.24], [-0.84, 0.66], [-0.72, 0.1], 0.18, [[0.1, 0.25], [0.095, 0.16], [0.054, 0.07], [0.042, 0.046], [0.046, 0.05]], { fore: false, knee: [0.15, 0.2], hex, paint: lp, foot: 'paw', as: 'toes', footHex: 0x8d6a45, footR: 0.085 });
  m.loft([['tail1', 0], ['tail2', 2]], row([[-0.98, 1.46, 0.03, 0.03], [-1.05, 1.24, 0.024, 0.024], [-1.07, 1.02, 0.03, 0.03], [-1.07, 0.82, 0, 0]]), 6, wool, COAT.SHAG);
  return { model: m, frame: F };
}

/** Eastern black rhinoceros. */
export function rhino(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.85, mid: [-0.1, 0.98] }, hex = 0x7f7a73, fold = (x: number): V2 => [(x + 0.78) / 1.3 + 0.5, 1];
  hide(m, F, sized([[-1.4, 1.0, 0, 0], [-1.36, 1.0, 0.18, 0.24], [-1.2, 0.99, 0.35, 0.42], [-0.85, 0.98, 0.46, 0.5], [-0.35, 0.95, 0.5, 0.49, 0.52], [0.15, 0.95, 0.51, 0.51, 0.53], [0.55, 1.0, 0.46, 0.53], [0.85, 1.06, 0.36, 0.46], [1.1, 1.08, 0.24, 0.32], [1.2, 1.08, 0, 0]]), sized([[0.72, 1.05, 0.36, 0.44], [0.98, 1.07, 0.29, 0.36], [1.2, 1.06, 0.24, 0.29], [1.32, 1.04, 0.21, 0.25]]), { keep: 6, from: 1, n: 4, head: [1.32, 1.04], sides: 14, body: { hex, coat: COAT.HIDE, mark: fold }, neck: { hex, coat: COAT.HIDE, mark: (x) => [x * 5.5, 0.55] } });
  m.joint('jaw', 'head', 1.42, 0.86).joint('tail1', 'body', -1.32, 1.14).joint('tail2', 'tail1', -1.4, 0.88);
  const skull = row([[1.16, 1.08, 0, 0], [1.2, 1.08, 0.16, 0.18], [1.32, 1.07, 0.21, 0.22, 0.25], [1.5, 0.99, 0.19, 0.185, 0.24], [1.66, 0.9, 0.15, 0.15, 0.18], [1.82, 0.83, 0.145, 0.145, 0.155], [1.95, 0.77, 0.125, 0.125], [2.03, 0.72, 0.07, 0.09], [2.06, 0.69, 0, 0]]);
  m.loft('head', skull, 11, hex, COAT.HIDE);
  m.loft('jaw', row([[1.38, 0.87, 0.12, 0.085], [1.6, 0.79, 0.115, 0.07], [1.82, 0.71, 0.1, 0.055], [1.93, 0.68, 0, 0]]), 9, shade(hex, 0x4a4540, 0.25), COAT.HIDE);
  spike(m, 'head', [[1.9, 0.86, 0, 0.1], [1.97, 1.0, 0, 0.082], [2.03, 1.16, 0, 0.055], [2.05, 1.34, 0, 0.026], [2.03, 1.46, 0, 0]], 0x9b8f7d, 9);
  spike(m, 'head', [[1.67, 0.98, 0, 0.082], [1.7, 1.1, 0, 0.06], [1.72, 1.22, 0, 0.03], [1.72, 1.3, 0, 0]], 0x9b8f7d, 8);
  m.eyes('head', 1.58, 0.99, wide(skull, 1.58, 0.99) - 0.004, 0.024);
  ears(m, 'head', [1.26, 1.24, 0.12], [1.24, 1.46, 0.19], 0.062, hex, 0x5d544d, 0.7, 0.02);
  legs(m, F, [0.7, 0.86], [0.73, 0.42], [0.7, 0.14], 0.27, [[0.16, 0.27], [0.15, 0.2], [0.115, 0.125], [0.1, 0.105], [0.115, 0.12]], { fore: true, hex, coat: COAT.HIDE, foot: 'hoof', stump: true, footHex: 0x5b554e, footR: 0.135 });
  legs(m, F, [-0.95, 0.92], [-1.05, 0.47], [-0.95, 0.14], 0.25, [[0.16, 0.33], [0.16, 0.24], [0.11, 0.13], [0.1, 0.105], [0.115, 0.12]], { fore: false, knee: [0.2, 0.26], hex, coat: COAT.HIDE, foot: 'hoof', stump: true, footHex: 0x5b554e, footR: 0.135 });
  m.loft([['tail1', 0], ['tail2', 1.5]], row([[-1.33, 1.16, 0.035, 0.035], [-1.4, 0.95, 0.025, 0.025], [-1.42, 0.74, 0.022, 0.022], [-1.42, 0.62, 0, 0]]), 6, hex);
  return { model: m, frame: F };
}

/** Cow, with the black patches of a Holstein or in one colour. */
export function cow(hex = 0xf4f0e8, spotted = true, fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.98, mid: [-0.1, 1.03] }, coat = spotted ? COAT.COW : COAT.FUR, pink = 0xe0a596;
  hide(m, F, sized([[-1.03, 1.14, 0, 0], [-1.0, 1.14, 0.15, 0.21], [-0.9, 1.12, 0.26, 0.28], [-0.6, 1.06, 0.32, 0.33, 0.36], [-0.2, 1.01, 0.35, 0.36, 0.41], [0.2, 1.01, 0.335, 0.365, 0.4], [0.5, 1.05, 0.27, 0.345, 0.39], [0.72, 1.1, 0.19, 0.27, 0.3], [0.84, 1.13, 0, 0]]), sized([[0.42, 1.09, 0.22, 0.31, 0.38], [0.6, 1.16, 0.19, 0.24, 0.36], [0.78, 1.23, 0.158, 0.2, 0.31], [0.95, 1.3, 0.135, 0.175, 0.235], [1.1, 1.36, 0.12, 0.15, 0.17]]), { keep: 5, from: 1, n: 5, head: [1.12, 1.365], sides: 14, body: { hex, coat } });
  m.joint('jaw', 'head', 1.2, 1.26).joint('udder', 'body', -0.52, 0.7).joint('tail1', 'body', -0.98, 1.32).joint('tail2', 'tail1', -1.04, 0.94);
  const skull = row([[1.05, 1.44, 0, 0], [1.07, 1.45, 0.1, 0.085], [1.14, 1.44, 0.14, 0.12, 0.15], [1.24, 1.37, 0.13, 0.13, 0.17], [1.34, 1.28, 0.105, 0.125, 0.14], [1.44, 1.19, 0.1, 0.115], [1.51, 1.13, 0.108, 0.1], [1.55, 1.095, 0.08, 0.07], [1.565, 1.08, 0, 0]]);
  m.loft('head', skull, 10, hex, coat, { paint: (x) => (x > 1.46 ? pink : hex) });
  m.loft('head', row([[1.435, 1.195, 0.095, 0.108], [1.51, 1.132, 0.116, 0.106], [1.555, 1.093, 0.086, 0.076], [1.572, 1.078, 0, 0]]), 9, pink);
  m.loft('jaw', row([[1.16, 1.29, 0.09, 0.08], [1.28, 1.19, 0.086, 0.075], [1.41, 1.09, 0.082, 0.055], [1.48, 1.045, 0.05, 0.032], [1.495, 1.035, 0, 0]]), 8, hex, COAT.FUR);
  shut(m, 0.13);
  m.eyes('head', 1.23, 1.43, wide(skull, 1.23, 1.43) - 0.004, 0.028);
  ears(m, 'head', [1.1, 1.47, 0.115], [1.05, 1.43, 0.35], 0.078, spotted ? 0x2a2523 : hex, pink, 0.6);
  legs(m, F, [0.5, 0.92], [0.52, 0.48], [0.5, 0.1], 0.195, [[0.1, 0.19], [0.08, 0.115], [0.06, 0.066], [0.044, 0.048], [0.05, 0.056]], { fore: true, hex, coat: COAT.FUR, foot: 'hoof', footHex: 0x3c332d, footR: 0.07 });
  legs(m, F, [-0.72, 1.03], [-0.84, 0.54], [-0.74, 0.1], 0.185, [[0.1, 0.25], [0.095, 0.17], [0.054, 0.07], [0.044, 0.048], [0.05, 0.056]], { fore: false, knee: [0.17, 0.23], hex, coat: spotted ? COAT.COW : COAT.FUR, foot: 'hoof', footHex: 0x3c332d, footR: 0.07 });
  // Udder.
  m.ball('udder', -0.5, 0.67, 0, 0.17, 0.13, 0.14, 8, pink);
  for (const x of [-0.58, -0.44]) m.pair((s) => spike(m, 'udder', [[x, 0.61, 0.06 * s, 0.022], [x, 0.52, 0.065 * s, 0.018]], 0xd48f80, 5));
  m.loft([['tail1', 0], ['tail1', 1], ['tail2', 2]], row([[-1.0, 1.35, 0.03, 0.03], [-1.06, 1.17, 0.022, 0.022], [-1.07, 0.87, 0.018, 0.018], [-1.07, 0.64, 0.018, 0.018]]), 5, hex);
  m.loft('tail2', row([[-1.07, 0.68, 0.02, 0.02], [-1.08, 0.52, 0.045, 0.045], [-1.08, 0.36, 0, 0]]), 6, spotted ? 0xe8e2d6 : 0x2a1f19, COAT.SHAG);
  return { model: m, frame: F };
}

/** Goat, with horns swept back and a beard. `k` scales it. */
export function goat(hex = 0xe9e2d2, dark = 0x5b4636, fine = 1, o: { horn?: number; horns?: number; more?: (m: Model, neck: Ring[]) => void } = {}): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.5, mid: [-0.03, 0.53] }, h = o.horns ?? 1;
  const N = hide(m, F, sized([[-0.48, 0.59, 0, 0], [-0.46, 0.59, 0.07, 0.09], [-0.38, 0.58, 0.12, 0.14], [-0.15, 0.54, 0.15, 0.15, 0.175], [0.08, 0.53, 0.15, 0.155, 0.18], [0.24, 0.56, 0.12, 0.155, 0.175], [0.36, 0.6, 0.07, 0.1], [0.41, 0.62, 0, 0]]), sized([[0.22, 0.58, 0.085, 0.14], [0.34, 0.67, 0.064, 0.105], [0.44, 0.78, 0.051, 0.078], [0.5, 0.86, 0.045, 0.062]]), { keep: 4, from: 1, n: 5, head: [0.51, 0.865], sides: 12, body: { coat: COAT.FUR, paint: (x) => (x > 0.05 ? shade(hex, dark, (x - 0.05) * 9) : hex) } });
  m.joint('jaw', 'head', 0.545, 0.81).joint('tail1', 'body', -0.46, 0.67).joint('tail2', 'tail1', -0.51, 0.73);
  const skull = row([[0.46, 0.89, 0, 0], [0.475, 0.895, 0.045, 0.045], [0.53, 0.89, 0.054, 0.056, 0.068], [0.6, 0.855, 0.046, 0.05, 0.066], [0.68, 0.8, 0.034, 0.038, 0.046], [0.735, 0.765, 0.032, 0.03], [0.752, 0.755, 0, 0]]);
  m.loft('head', skull, 9, dark, COAT.FUR, { paint: (x, _y, z) => (Math.abs(z) < 0.016 && x > 0.55 ? 0xefe8da : x > 0.69 ? 0xcfc4b4 : dark) });
  m.loft('jaw', row([[0.55, 0.83, 0.032, 0.026], [0.63, 0.79, 0.026, 0.02], [0.71, 0.75, 0, 0]]), 7, dark, COAT.FUR);
  m.loft('jaw', row([[0.63, 0.775, 0.022, 0.018], [0.66, 0.71, 0.02, 0.016], [0.655, 0.64, 0, 0]]), 5, hex, COAT.SHAG);
  m.eyes('head', 0.565, 0.89, wide(skull, 0.565, 0.89) - 0.002, 0.014);
  m.pair((s) => spike(m, 'head', [[0.5, 0.93, 0.025 * s, 0.018 * h], [0.5 - 0.02 * h, 0.93 + 0.08 * h, 0.045 * s, 0.016 * h], [0.5 - 0.08 * h, 0.93 + 0.14 * h, 0.03 * s + 0.045 * s * h, 0.011 * h], [0.5 - 0.16 * h, 0.93 + 0.15 * h, 0.03 * s + 0.07 * s * h, 0]], o.horn ?? 0x6b5f50, 6));
  o.more?.(m, N.rings);
  ears(m, 'head', [0.49, 0.91, 0.045], [0.45, 0.88, 0.17], 0.026, dark, 0xc99a86, 0.4, 0.008);
  legs(m, F, [0.25, 0.49], [0.262, 0.26], [0.25, 0.055], 0.085, [[0.045, 0.09], [0.036, 0.055], [0.026, 0.03], [0.019, 0.021], [0.021, 0.023]], { fore: true, hex: dark, foot: 'hoof', footHex: 0x2b2420, footR: 0.03, sides: 7 });
  legs(m, F, [-0.35, 0.54], [-0.42, 0.28], [-0.365, 0.055], 0.08, [[0.045, 0.12], [0.044, 0.08], [0.025, 0.032], [0.019, 0.021], [0.021, 0.023]], { fore: false, knee: [0.17, 0.22], hex, foot: 'hoof', footHex: 0x2b2420, footR: 0.03, sides: 7 });
  m.loft([['tail1', 0], ['tail2', 2]], row([[-0.45, 0.67, 0.03, 0.025], [-0.51, 0.72, 0.035, 0.022], [-0.54, 0.78, 0, 0]]), 6, hex, COAT.SHAG);
  return { model: m, frame: F };
}

/** Pig, with a disc of a snout and a curl of a tail. */
export function pig(hex = 0xe8ab9b, fine = 1): Breed {
  const m = new Model(fine), k = 1.1, F: Frame = { legs: [], tall: 0.42, mid: [-0.05 * k, 0.5 * k] };
  hide(m, F, sized([[-0.66, 0.55, 0, 0], [-0.64, 0.55, 0.09, 0.1], [-0.54, 0.54, 0.17, 0.185], [-0.3, 0.51, 0.22, 0.22, 0.235], [0, 0.49, 0.23, 0.23, 0.245], [0.22, 0.5, 0.21, 0.225, 0.235], [0.4, 0.53, 0.165, 0.185], [0.52, 0.55, 0.12, 0.13], [0.58, 0.55, 0, 0]], k), sized([[0.28, 0.52, 0.19, 0.2], [0.4, 0.54, 0.165, 0.17], [0.5, 0.555, 0.14, 0.145]], k), { keep: 5, from: 1, n: 3, head: [0.52 * k, 0.56 * k], sides: 13, body: { hex, coat: COAT.FUR } });
  m.joint('jaw', 'head', 0.6 * k, 0.46 * k).joint('tail1', 'body', -0.62 * k, 0.61 * k);
  const skull = row([[0.4, 0.565, 0, 0], [0.42, 0.565, 0.12, 0.13], [0.52, 0.57, 0.145, 0.15], [0.62, 0.54, 0.12, 0.125, 0.135], [0.7, 0.5, 0.082, 0.085, 0.1], [0.78, 0.475, 0.066, 0.062, 0.068], [0.815, 0.468, 0.068, 0.062]], k);
  m.loft('head', skull, 11, hex, COAT.FUR);
  m.loft('head', row([[0.812, 0.468, 0.074, 0.068], [0.835, 0.464, 0.074, 0.066]], k), 11, 0xd98c7e);
  m.pair((s) => m.ball('head', 0.836 * k, 0.466 * k, 0.027 * k * s, 0.006, 0.017, 0.012, 5, 0x6a3a34));
  m.loft('jaw', row([[0.56, 0.46, 0.09, 0.045], [0.68, 0.435, 0.06, 0.032], [0.77, 0.43, 0, 0]], k), 8, hex, COAT.FUR);
  m.eyes('head', 0.655 * k, 0.575 * k, wide(skull, 0.655 * k, 0.575 * k) - 0.002, 0.014);
  ears(m, 'head', [0.52 * k, 0.68 * k, 0.07 * k], [0.63 * k, 0.71 * k, 0.15 * k], 0.055 * k, hex, 0xd99488, 0.5, 0.01, 0.1);
  legs(m, F, [0.3 * k, 0.4 * k], [0.315 * k, 0.21 * k], [0.3 * k, 0.055 * k], 0.12 * k, [[0.07, 0.13], [0.056, 0.08], [0.042, 0.048], [0.032, 0.035], [0.034, 0.037]], { fore: true, hex, foot: 'hoof', footHex: 0x8d6a5c, footR: 0.04, sides: 7 });
  legs(m, F, [-0.46 * k, 0.46 * k], [-0.54 * k, 0.23 * k], [-0.48 * k, 0.055 * k], 0.115 * k, [[0.075, 0.17], [0.066, 0.11], [0.04, 0.05], [0.032, 0.035], [0.034, 0.037]], { fore: false, knee: [0.2, 0.26], hex, foot: 'hoof', footHex: 0x8d6a5c, footR: 0.04, sides: 7 });
  m.loft('tail1', Array.from({ length: 9 }, (_, i): [number, number, number, number, number] => { const a = i * 0.95; return [(-0.64 - i * 0.009) * k, (0.61 + 0.034 * Math.sin(a)) * k, 0.034 * Math.cos(a) * k, 0.011 - i * 0.0009, 0.011 - i * 0.0009]; }), 5, hex);
  return { model: m, frame: F };
}
