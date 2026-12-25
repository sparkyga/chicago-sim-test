import { hull } from '../../anim/fowl';
import type { LegPlan, Skeleton } from '../../anim/skeleton';
import { boned, type Frame } from '../zoo/parts';
import { Model, shade, type Ring, type Skin, type V3 } from '../zoo/rig';
import { weld, type Weld } from '../zoo/trunk';
import { BREEDS } from './breeds';
import { coated, eyes, hose, mid, sat, step, type Paint, type R } from './mesh';
import type { Look } from './skin';

type P2 = [number, number];
type Dress = [Paint | number, number];
/** Hip, thigh, knee, shin and ankle of the right leg, half depth and half width at each, and the foot: length, half width, height. */
export interface Leg { p: V3[]; w: P2[]; foot: V3 }
/** On its toes, with wrist and hock off the ground, or on the whole foot. */
type Tread = 'toes' | 'soles';

/** Something on four legs, in metres. +x forward, y = 0 is the ground. Lists run from the rump to the chest and from the neck to the nose. */
export interface Beast {
  tread: Tread;
  torso: R[]; head: R[]; tail: R[];
  /** Turning points: hips, skull, tail at its root and halfway. */
  hips: P2; skull: P2; t1: P2; t2: P2;
  /** Number of the first ring of the head that belongs to the face, and how neck and body are joined, where the usual will not do: see trunk.ts. */ face?: number; weld?: Partial<Weld>;
  /** `side` is how much of the ear one sees from the side instead of from the front. */
  ear: { base: V3; tip: V3; half: number; round: number; inner: number; side: number };
  eye: number[];
  fore: Leg; hind: Leg;
  coat: { torso: Dress; head: Dress; ear: number; leg: Dress; foot: number; tail: Dress };
}
const ink = (d: Dress): [number, number, Paint | undefined] => [typeof d[0] === 'number' ? d[0] : 0xffffff, d[1], typeof d[0] === 'number' ? undefined : d[0]];

/** Joints of every neck. */
const NECK = 4;
function model(f: Beast, far: boolean): { m: Model; F: Frame } {
  const m = new Model(), F: Frame = { legs: plans(f), tall: f.hind.p[0][1], mid: f.hips }, sides: [number, string][] = [[1, 'r'], [-1, 'l']], some = (l: R[], pick: number[]) => (far ? pick.map((i) => l[i]) : l), { ear } = f;
  // Rump, back, neck and face are one skin.
  const T = weld(f.torso, f.head.slice(0, 4), { keep: 4, from: 1, n: NECK, head: f.skull, ...f.weld }), rings = [...T.rings, ...mid(f.head.slice(f.face ?? 3))], first = T.first, N = T.rings.length - 1, of = (i: number) => (i < first ? 'body' : i < N ? `n${i - first}` : 'head');
  m.joint('body', 'root', ...f.hips); for (let i = 0; i < NECK; i++) m.joint(`n${i}`, i ? `n${i - 1}` : 'body', ...T.joints[i]); m.joint('head', `n${NECK - 1}`, ...f.skull).joint('eyes', 'head', f.eye[0], f.eye[1]);
  for (const [s, n] of sides) m.joint(`e${n}`, 'head', ear.base[0], ear.base[1], ear.base[2] * s);
  for (const [k, l] of [['f', f.fore], ['h', f.hind]] as const) for (const [s, n] of sides) { for (const j of [1, 2, 3, 4]) m.joint(`${k}${n}${j}`, 'body', l.p[j][0], l.p[j][1], l.p[j][2] * s); for (const j of [5, 6]) m.joint(`${k}${n}${j}`, 'body', 0, 0, 0); }
  m.joint('tail1', 'body', ...f.t1).joint('tail2', 'tail1', ...f.t2);

  const [tc, tk, tp] = ink(f.coat.torso), [hc, hk, hp] = ink(f.coat.head), [lc, lk, lp] = ink(f.coat.leg), [ac, ak, ap] = ink(f.coat.tail);
  if (far) {
    const pick = [0, 2, 3, first, first + 2, N, N + 2, rings.length - 1], edge = rings[first + 1][0];
    hose(m, pick.map((i, k) => [of(i), k]), pick.map((i) => rings[i]), 6, tc, tk, { paint: (x, y, z, a, b, c) => (x > edge ? hp?.(x, y, z, a, b, c) ?? hc : tp?.(x, y, z, a, b, c) ?? tc) });
  } else {
    const skin: Skin = rings.map((_, i) => [of(i), i]), edge = first + 1;
    hose(m, skin, rings, 10, tc, tk, { paint: tp, only: [0, edge] });
    hose(m, skin, rings, 10, hc, hk, { paint: hp, only: [edge, rings.length - 1] });
  }
  F.hide = T.rings; F.trunk = hull(f.torso[2], f.torso[4]); F.thick = T.rings.slice(first).map((r) => (r[3] + r[4] + r[5]!) / 3);
  m.pair((s, n) => {
    const { base: b, tip: t } = ear, at = (k: number, w: number): Ring => [b[0] + (t[0] - b[0]) * k, b[1] + (t[1] - b[1]) * k, (b[2] + (t[2] - b[2]) * k) * s, ear.half * w, w ? ear.half * 0.32 : 0], c = Math.sqrt(1 - ear.side ** 2);
    hose(m, `e${n}`, far ? [at(-0.35, 0.9), at(1, 0)] : [at(-0.12, 0.7), at(0.4, 1), at(0.8, 0.45 + 0.4 * ear.round), at(1, 0)], far ? 3 : 5, f.coat.ear, 14, { side: [ear.side, 0, s * c], paint: far ? undefined : (_x, _y, _z, nx, _ny, nz) => (nx * c - nz * s * ear.side > 0.35 ? ear.inner : f.coat.ear) });
  });
  if (!far) eyes(m, f.eye, 16);
  for (const [k, l] of [['f', f.fore], ['h', f.hind]] as const) m.pair((s, n) => {
    const at = (i: number): Ring => [l.p[i][0], l.p[i][1], l.p[i][2] * s, l.w[i][0], l.w[i][1]], a = l.p[4], [len, w, h] = l.foot;
    if (far) { hose(m, [[`${k}${n}1`, 0], [`${k}${n}4`, 1]], [[l.p[0][0], l.p[0][1], l.p[0][2] * s, l.w[1][0] * 0.8, l.w[1][1] * 0.8], [a[0], 0.004, a[2] * s, l.w[4][0] * 1.5, l.w[4][1] * 1.4]], 3, lc, lk, { side: [1, 0, 0], paint: lp }); return; }
    const c = `${k}${n}`, hang: Skin = f.tread === 'soles' ? [[`${c}1`, 1], [`${c}5`, 2], [`${c}2`, 3], [`${c}4`, 4]] : k === 'f' ? [[`${c}1`, 1], [`${c}5`, 2], [`${c}6`, 3], [`${c}4`, 4]] : [[`${c}1`, 0], [`${c}5`, 1], [`${c}6`, 2], [`${c}3`, 3], [`${c}4`, 4]];
    hose(m, hang, [0, 1, 2, 3, 4].map(at), 6, lc, lk, { side: [1, 0, 0], paint: lp });
    hose(m, `${k}${n}4`, [[a[0] - l.w[4][0] * 1.1, h, a[2] * s, w * 0.85, h], [a[0] + len * 0.6, h * 0.8, a[2] * s, w, h * 0.8], [a[0] + len, h * 0.4, a[2] * s, 0, 0]], 5, f.coat.foot, 14);
  });
  hose(m, far ? [['tail1', 0], ['tail2', 1]] : [['tail1', 1], ['tail2', 3]], mid(some(f.tail, [0, 2, 4, 6])), far ? 4 : 7, ac, ak, { paint: ap });
  return { m, F };
}
/** Its legs for the walking code. */
const plans = (f: Beast): LegPlan[] => ([['f', f.fore], ['h', f.hind]] as const).flatMap(([k, l]) => ([[1, 'r'], [-1, 'l']] as const).map(([s, side]): LegPlan => {
  const p = l.p.map(([x, y, z]): V3 => [x, y, z * s]), T = f.hind.p[0][1], fore = k === 'f', top: V3 = [p[0][0] - 0.1 * T, p[0][1] + 0.2 * T, p[0][2] * 0.7], a = p[4], [len] = l.foot;
  return { side, fore, p: f.tread === 'soles' ? [fore ? top : p[0], p[0], p[2], a, a] : fore ? [top, p[0], p[2], p[3], a] : [p[0], p[0], p[1], p[2], a], sole: [a[0] + len * 0.72, 0, a[2]], tip: len * 0.28, heel: len * 0.72 + l.w[4][0], knee: fore ? -1 : 1, cannon: f.tread === 'toes', fat: [l.w[f.tread === 'toes' && !fore ? 1 : 2][0] * 0.9, l.w[3][0]] };
}));
const look = (f: Beast): Look & { bones: Skeleton } => { const [n, l] = [false, true].map((far) => { const { m, F } = model(f, far); return { m, k: boned({ model: m, frame: F }) }; }); return { near: [n.m, n.m], far: [l.m, l.m], bones: n.k }; };

/** Grey squirrel, or the rusty fox squirrel. */
function squirrel(fox: boolean): Beast {
  const back = fox ? 0x7d6446 : 0x86796a, side = fox ? 0x94744c : 0x948f86, belly = fox ? 0xc98545 : 0xe8e3d9;
  return {
    tread: 'soles',
    torso: [[-0.104, 0.058, 0, 0], [-0.096, 0.064, 0.032, 0.032, 0.038], [-0.072, 0.077, 0.048, 0.051, 0.054], [-0.038, 0.087, 0.050, 0.053, 0.056], [-0.004, 0.085, 0.043, 0.044, 0.052], [0.028, 0.080, 0.036, 0.037, 0.045], [0.052, 0.082, 0.028, 0.030, 0.034], [0.070, 0.086, 0, 0]],
    head: [[0.024, 0.084, 0.030, 0.034], [0.050, 0.095, 0.0265, 0.0300], [0.072, 0.107, 0.0250, 0.0265], [0.091, 0.1145, 0.0262, 0.0265], [0.109, 0.1130, 0.0232, 0.0220], [0.1225, 0.1075, 0.0172, 0.0160], [0.1315, 0.1030, 0.0110, 0.0105], [0.1355, 0.1015, 0, 0]],
    tail: [[-0.092, 0.068, 0.012, 0.012], [-0.114, 0.074, 0.025, 0.022], [-0.150, 0.086, 0.038, 0.031], [-0.194, 0.100, 0.045, 0.035], [-0.240, 0.112, 0.044, 0.034], [-0.288, 0.120, 0.033, 0.026], [-0.326, 0.124, 0, 0]],
    hips: [-0.066, 0.060], skull: [0.074, 0.106], t1: [-0.096, 0.068], t2: [-0.182, 0.096],
    ear: { base: [0.079, 0.1325, 0.0150], tip: [0.072, 0.1590, 0.0225], half: 0.0108, round: 0.6, side: -0.55, inner: fox ? 0xc98f5e : 0xb9a894 },
    eye: [0.1035, 0.1195, 0.0222, 0.0068, 0x3a2c20],
    fore: { p: [[0.038, 0.078, 0.020], [0.031, 0.056, 0.027], [0.026, 0.037, 0.028], [0.034, 0.021, 0.027], [0.040, 0.009, 0.026]], w: [[0.011, 0.009], [0.0175, 0.0135], [0.0104, 0.0094], [0.0078, 0.0072], [0.0070, 0.0066]], foot: [0.020, 0.0085, 0.006] },
    hind: { p: [[-0.066, 0.088, 0.026], [-0.055, 0.061, 0.038], [-0.033, 0.040, 0.044], [-0.056, 0.023, 0.044], [-0.077, 0.011, 0.043]], w: [[0.022, 0.013], [0.033, 0.022], [0.025, 0.018], [0.0115, 0.0100], [0.0090, 0.0080]], foot: [0.054, 0.0100, 0.007] },
    coat: { torso: [coated(back, side, belly, -0.35), 14], head: [(x, y, z, _nx, ny) => (y < 0.104 && ny < 0.1 ? belly : Math.hypot(x - 0.1035, y - 0.1195) < 0.013 && Math.abs(z) > 0.014 ? shade(belly, side, 0.35) : shade(side, back, sat(ny))), 14], ear: side, leg: [(_x, y) => (y < 0.03 ? shade(side, belly, 0.35) : side), 14], foot: fox ? 0xb77a42 : 0x9a9489, tail: [fox ? 0xb06f36 : 0x77706a, 15] },
  };
}
/** Eastern cottontail: a loaf with ears. */
const rabbit = (): Beast => ({
  tread: 'soles',
  torso: [[-0.146, 0.072, 0, 0], [-0.134, 0.080, 0.048, 0.050, 0.052], [-0.098, 0.096, 0.074, 0.078, 0.076], [-0.052, 0.106, 0.080, 0.080, 0.082], [-0.004, 0.103, 0.071, 0.069, 0.078], [0.038, 0.095, 0.057, 0.057, 0.066], [0.068, 0.096, 0.042, 0.045, 0.050], [0.090, 0.102, 0, 0]],
  head: [[0.026, 0.102, 0.050, 0.056], [0.060, 0.119, 0.042, 0.048], [0.086, 0.137, 0.0375, 0.0405], [0.112, 0.1465, 0.0385, 0.0385], [0.138, 0.1430, 0.0335, 0.0325], [0.159, 0.1345, 0.0235, 0.0225], [0.172, 0.1285, 0.0140, 0.0135], [0.177, 0.1265, 0, 0]],
  tail: [[-0.128, 0.084, 0.014, 0.014], [-0.139, 0.090, 0.025, 0.025], [-0.150, 0.094, 0.031, 0.031], [-0.162, 0.097, 0.031, 0.031], [-0.173, 0.099, 0.024, 0.024], [-0.180, 0.100, 0.012, 0.012], [-0.184, 0.100, 0, 0]],
  hips: [-0.090, 0.080], skull: [0.086, 0.134], t1: [-0.132, 0.085], t2: [-0.157, 0.095],
  ear: { base: [0.093, 0.173, 0.015], tip: [0.062, 0.243, 0.031], half: 0.0185, round: 0.8, side: -0.5, inner: 0xd6b19c },
  eye: [0.1290, 0.1530, 0.0340, 0.0098, 0x2c1c12],
  fore: { p: [[0.050, 0.090, 0.028], [0.044, 0.066, 0.036], [0.040, 0.043, 0.036], [0.052, 0.025, 0.034], [0.062, 0.013, 0.032]], w: [[0.018, 0.014], [0.027, 0.021], [0.0160, 0.0140], [0.0120, 0.0115], [0.0108, 0.0105]], foot: [0.030, 0.0125, 0.009] },
  hind: { p: [[-0.094, 0.118, 0.044], [-0.074, 0.083, 0.059], [-0.038, 0.055, 0.067], [-0.076, 0.031, 0.068], [-0.112, 0.017, 0.067]], w: [[0.036, 0.020], [0.053, 0.033], [0.040, 0.028], [0.0180, 0.0160], [0.0135, 0.0125]], foot: [0.092, 0.0150, 0.010] },
  coat: { torso: [(x, y, z, nx, ny, nz) => shade(coated(0x857259, 0x9c886a, 0xebe5da, -0.4)(x, y, z, nx, ny, nz), 0xb27a45, step(0.01, 0.06, x) * sat(ny * 1.4) * 0.8), 14], head: [(x, y, z, _nx, ny) => (ny < -0.35 ? 0xe6dfd2 : x < 0.072 && ny > 0 ? 0xb27a45 : Math.hypot(x - 0.1290, y - 0.153) < 0.018 && Math.abs(z) > 0.02 ? 0xd9ceba : 0x96825f), 14], ear: 0x8a7559, leg: [(_x, y) => (y < 0.045 ? 0xb8a78b : 0x9c886a), 14], foot: 0xcfc3ae, tail: [(_x, y) => (y > 0.112 ? 0xa3957f : 0xf6f3ec), 14] },
});
/** Brown rat. */
const rat = (): Beast => ({
  tread: 'soles',
  torso: [[-0.098, 0.036, 0, 0], [-0.089, 0.040, 0.024, 0.024, 0.026], [-0.064, 0.048, 0.036, 0.036, 0.038], [-0.030, 0.053, 0.039, 0.037, 0.042], [0.006, 0.050, 0.035, 0.032, 0.039], [0.036, 0.047, 0.028, 0.027, 0.033], [0.058, 0.047, 0.022, 0.022, 0.027], [0.074, 0.049, 0, 0]],
  head: [[0.036, 0.048, 0.024, 0.026], [0.060, 0.052, 0.0215, 0.0230], [0.079, 0.055, 0.0195, 0.0200], [0.095, 0.054, 0.0180, 0.0174], [0.109, 0.0508, 0.0142, 0.0134], [0.1205, 0.0470, 0.0100, 0.0096], [0.1275, 0.0448, 0.0062, 0.0060], [0.1302, 0.0441, 0, 0]],
  tail: [[-0.090, 0.036, 0.0085, 0.0085], [-0.123, 0.027, 0.0064, 0.0064], [-0.158, 0.016, 0.0052, 0.0052], [-0.196, 0.009, 0.0044, 0.0044], [-0.234, 0.007, 0.0035, 0.0035], [-0.268, 0.006, 0.0025, 0.0025], [-0.292, 0.006, 0, 0]],
  hips: [-0.060, 0.040], skull: [0.072, 0.053], t1: [-0.094, 0.036], t2: [-0.168, 0.014],
  ear: { base: [0.078, 0.070, 0.0130], tip: [0.072, 0.088, 0.0215], half: 0.0100, round: 1, side: -0.45, inner: 0xb08d80 },
  eye: [0.1005, 0.0590, 0.0157, 0.0040, 0x100c0a],
  fore: { p: [[0.043, 0.045, 0.016], [0.038, 0.031, 0.021], [0.035, 0.021, 0.022], [0.042, 0.012, 0.021], [0.047, 0.006, 0.021]], w: [[0.0080, 0.0065], [0.0125, 0.0100], [0.0074, 0.0070], [0.0052, 0.0050], [0.0046, 0.0044]], foot: [0.015, 0.0055, 0.004] },
  hind: { p: [[-0.060, 0.053, 0.020], [-0.049, 0.036, 0.030], [-0.037, 0.024, 0.034], [-0.052, 0.013, 0.033], [-0.064, 0.007, 0.032]], w: [[0.0150, 0.0085], [0.0225, 0.0150], [0.0165, 0.0122], [0.0074, 0.0068], [0.0055, 0.0052]], foot: [0.034, 0.0062, 0.0045] },
  coat: { torso: [coated(0x584c41, 0x73655a, 0xa89d8f, -0.45), 14], head: [(_x, _y, _z, _nx, ny) => (ny < -0.4 ? 0xa89d8f : 0x6b5e52), 14], ear: 0x8d766c, leg: [0x73655a, 14], foot: 0xb8958a, tail: [0xa58c82, 0] },
});
/** Coyote in its winter coat: a deep chest, a thick ruff, ears as broad as they are high, and a tail that hangs. */
const coyote = (): Beast => ({
  tread: 'toes',
  torso: [[-0.392, 0.500, 0, 0], [-0.368, 0.505, 0.062, 0.064, 0.078], [-0.290, 0.512, 0.100, 0.092, 0.124], [-0.120, 0.508, 0.102, 0.098, 0.136], [0.050, 0.502, 0.112, 0.108, 0.168], [0.185, 0.500, 0.112, 0.112, 0.184], [0.258, 0.510, 0.086, 0.100, 0.146], [0.300, 0.524, 0, 0]],
  head: [[0.150, 0.520, 0.104, 0.098, 0.130], [0.265, 0.556, 0.106, 0.104, 0.142], [0.352, 0.620, 0.100, 0.094, 0.116], [0.422, 0.670, 0.090, 0.076, 0.078], [0.490, 0.676, 0.068, 0.056, 0.054], [0.540, 0.660, 0.040, 0.038, 0.037], [0.612, 0.643, 0.029, 0.028, 0.026], [0.644, 0.637, 0, 0]],
  tail: [[-0.345, 0.535, 0.044, 0.044], [-0.410, 0.492, 0.060, 0.060], [-0.466, 0.420, 0.072, 0.072], [-0.508, 0.342, 0.075, 0.075], [-0.540, 0.264, 0.064, 0.064], [-0.562, 0.194, 0.038, 0.038], [-0.574, 0.150, 0, 0]],
  hips: [-0.290, 0.490], skull: [0.385, 0.650], t1: [-0.365, 0.525], t2: [-0.488, 0.385],
  ear: { base: [0.406, 0.725, 0.056], tip: [0.392, 0.852, 0.086], half: 0.047, round: 0.25, side: -0.62, inner: 0xdcc9ad },
  eye: [0.4960, 0.6990, 0.0575, 0.0125, 0xd9a53a],
  fore: { p: [[0.200, 0.475, 0.060], [0.172, 0.385, 0.074], [0.145, 0.325, 0.072], [0.180, 0.150, 0.068], [0.196, 0.048, 0.066]], w: [[0.056, 0.036], [0.076, 0.050], [0.044, 0.035], [0.0290, 0.0255], [0.0260, 0.0240]], foot: [0.076, 0.0290, 0.023] },
  hind: { p: [[-0.292, 0.530, 0.052], [-0.222, 0.372, 0.074], [-0.362, 0.178, 0.072], [-0.352, 0.112, 0.070], [-0.318, 0.043, 0.068]], w: [[0.066, 0.034], [0.100, 0.056], [0.044, 0.032], [0.0280, 0.0240], [0.0260, 0.0235]], foot: [0.078, 0.0290, 0.023] },
  coat: {
    torso: [(x, y, z, nx, ny, nz) => shade(coated(0x5f5446, 0x9b8769, 0xddd3c0, -0.55)(x, y, z, nx, ny, nz), 0xa87f55, step(0.14, 0.28, x) * 0.35), 14],
    head: [(x, y, _z, _nx, ny) => (x > 0.628 ? 0x1b1716 : ny < -0.25 || (x > 0.52 && y < 0.642) ? 0xe9e1d2 : x < 0.36 ? shade(0x9b8769, 0x685b4b, sat(ny * 1.2)) : shade(0x94826a, 0xb07f51, step(0.48, 0.55, x))), 14],
    ear: 0xa97850, leg: [(_x, y) => shade(0xb98f62, 0x9b8769, step(0.20, 0.42, y)), 14], foot: 0xbf9a6e, tail: [(x, y) => (y < 0.245 ? 0x211c1a : x > -0.44 ? 0x7d6d58 : 0x9a8566), 14],
  },
});

/** A cat. The first one is in black tie, with a white shirt front and white gloves, and belongs to one evening only (landmarks/wedding); the others live in the alleys: `fur` on top, `low` below and on the paws, `ring` across the back and round the tail. */
const cat = (fur = 0x2b282b, low = 0xf1eee6, ring = 0): Beast => ({
  tread: 'toes',
  torso: [[-0.200, 0.205, 0, 0], [-0.188, 0.208, 0.031, 0.034, 0.040], [-0.150, 0.213, 0.051, 0.047, 0.062], [-0.060, 0.208, 0.055, 0.049, 0.070], [0.030, 0.203, 0.055, 0.051, 0.072], [0.100, 0.203, 0.052, 0.051, 0.072], [0.138, 0.209, 0.042, 0.046, 0.060], [0.160, 0.214, 0, 0]],
  head: [[0.085, 0.214, 0.049, 0.047, 0.058], [0.140, 0.238, 0.047, 0.046, 0.056], [0.176, 0.266, 0.050, 0.047, 0.050], [0.208, 0.290, 0.058, 0.049, 0.048], [0.240, 0.292, 0.055, 0.044, 0.045], [0.262, 0.283, 0.040, 0.031, 0.034], [0.276, 0.277, 0.028, 0.022, 0.024], [0.283, 0.277, 0, 0]],
  tail: [[-0.180, 0.222, 0.017, 0.017], [-0.215, 0.205, 0.019, 0.019], [-0.250, 0.170, 0.019, 0.019], [-0.282, 0.130, 0.019, 0.019], [-0.312, 0.095, 0.018, 0.018], [-0.345, 0.072, 0.016, 0.016], [-0.372, 0.062, 0, 0]],
  hips: [-0.150, 0.205], skull: [0.198, 0.277], t1: [-0.190, 0.217], t2: [-0.262, 0.155],
  ear: { base: [0.208, 0.324, 0.033], tip: [0.207, 0.382, 0.046], half: 0.027, round: 0.12, side: -0.35, inner: 0xc99a8c },
  eye: [0.2500, 0.3040, 0.0375, 0.0112, 0x6fd06a],
  fore: { p: [[0.095, 0.195, 0.028], [0.082, 0.150, 0.036], [0.070, 0.128, 0.034], [0.084, 0.058, 0.032], [0.090, 0.020, 0.031]], w: [[0.031, 0.018], [0.037, 0.024], [0.022, 0.018], [0.0150, 0.0135], [0.0140, 0.0135]], foot: [0.037, 0.0170, 0.013] },
  hind: { p: [[-0.150, 0.215, 0.026], [-0.115, 0.150, 0.037], [-0.178, 0.075, 0.035], [-0.172, 0.048, 0.034], [-0.158, 0.019, 0.033]], w: [[0.035, 0.018], [0.050, 0.028], [0.023, 0.017], [0.0150, 0.0135], [0.0140, 0.0135]], foot: [0.038, 0.0170, 0.013] },
  coat: ring ? {
    torso: [(_x, _y, _z, _nx, ny) => shade(fur, low, step(-0.35, -0.75, ny)), 17], head: [(x, y, _z, _nx, ny) => (x > 0.2825 ? 0x9a6a62 : (x > 0.258 && y < 0.288) || ny < -0.45 ? low : fur), 14], ear: ring,
    leg: [(_x, y) => (y < 0.03 ? low : fur), 17], foot: low, tail: [fur, 17],
  } : { torso: [(x, _y, _z, _nx, ny) => (x > 0.06 && ny < -0.05 - (0.15 - x) * 3 ? low : fur), 14], head: [(x, y, z, _nx, ny) => (x > 0.2825 ? 0x6a4a4a : (x < 0.19 && ny < 0.0) || (x > 0.258 && y < 0.288) || ny < -0.45 || (x > 0.24 && Math.abs(z) < 0.006 && y > 0.29) ? low : fur), 14], ear: fur, leg: [(_x, y) => (y < 0.062 ? low : fur), 14], foot: low, tail: [fur, 14] },
});

/** Every look of every beast. The order gives each its number. */
export const BEASTS = { squirrel: [() => look(squirrel(false)), () => look(squirrel(true))], rabbit: [() => look(rabbit())], rat: [() => look(rat())], coyote: [() => look(coyote())], labrador: BREEDS.labrador.map((b) => () => look(b())), shepherd: BREEDS.shepherd.map((b) => () => look(b())), beagle: BREEDS.beagle.map((b) => () => look(b())), terrier: BREEDS.terrier.map((b) => () => look(b())), cat: [() => look(cat()), () => look(cat(0x8a8074, 0xc4baa9, 0x4a443d)), () => look(cat(0xc98645, 0xecd6b2, 0x9c5a26)), () => look(cat(0x262325, 0x2c292b)), () => look(cat(0x77797c, 0xeeebe4))] } satisfies Record<string, (() => Look & { bones: Skeleton })[]>;
