import { hull, plumage, type FowlBones } from '../../anim/fowl';
import { Model, shade, type Ring, type Skin, type V3 } from '../zoo/rig';
import { weld, type Weld } from '../zoo/trunk';
import { eyes, flap, hose, mid, sat, step, type Mark, type Paint, type R } from './mesh';
import type { Look } from './skin';

/** Right wing from the shoulder to the tip: x, y, z, half the chord, half the thickness. */
type W = [number, number, number, number, number];
type P2 = [number, number];
/** A paint or a colour, and the number of its coat in shader.ts. */
type Dress = [Paint | number, number];

/** A bird on its feet, in metres. +x forward, y = 0 is the ground. Lists run from the tail to the breast, up the neck, along the head. */
interface Fowl {
  torso: R[]; neck: R[]; skull: R[]; bill: R[]; jaw: R[];
  /** x, y, z, radius, colour. */ eye: number[];
  /** Right wing folded and spread, and the way its front edge points when it is folded. */
  fold: W[]; open: W[]; edge?: V3;
  /** Tail closed and fanned out. */ tail: R[]; fan: R[];
  /** Hip, ankle and foot, x, y, z each; half widths at the hip, above the ankle and below it; toes: length, width at the tip. */
  leg: { hip: V3; knee: V3; foot: V3; r: V3; toe: P2; hex: number; thigh: number };
  /** Turning points: middle of the body, neck at its foot and halfway up, head, lower bill. */
  body: P2; n1: P2; n2: P2; head: P2; chin: P2;
  coat: { torso: Dress; neck: Dress; skull: Dress; bill: Dress; wing: Dress; tail: Dress };
  /** What the neck looks like from afar, where its own pattern is left out. */ plain?: number;
  /** How body and neck are joined, see trunk.ts, and what comes of it. */ weld?: Partial<Weld>; trunk?: ReturnType<typeof weld>;
}

const ink = (d: Dress): [number, number, Paint | undefined] => [typeof d[0] === 'number' ? d[0] : 0xffffff, d[1], typeof d[0] === 'number' ? undefined : d[0]];
/** Joints of every neck, and the one where its own coat begins. */
const NECK = 7, COLLAR = 1;

/** Build a bird. Every kind gets the same rings and sides, so that all of them fit into one draw call. Tail, back, breast and neck are one skin. */
function model(f: Fowl, far: boolean, spread: boolean): Model {
  const m = new Model(), [bx, by] = f.body, { leg } = f, wing = spread ? f.open : f.fold, sides: [number, string][] = [[1, 'r'], [-1, 'l']], T = f.trunk ??= weld(f.torso, f.neck, { keep: 4, from: 2, n: NECK, head: f.head, ...f.weld }), { rings: R } = T, first = T.first, N = R.length - 1;
  m.joints[0].x = bx; m.joints[0].y = by;
  for (let i = 0; i < NECK; i++) m.joint(`n${i}`, i ? `n${i - 1}` : 'root', ...T.joints[i]);
  m.joint('head', `n${NECK - 1}`, ...f.head).joint('jaw', 'head', ...f.chin).joint('eyes', 'head', f.eye[0], f.eye[1]);
  for (const [s, n] of sides) { const [a, b, c] = [f.open[0], f.open[1], f.open[3]]; m.joint(`s${n}`, 'root', a[0], a[1], a[2] * s).joint(`w${n}`, `s${n}`, b[0], b[1], b[2] * s).joint(`t${n}`, `w${n}`, c[0], c[1], c[2] * s); }
  m.joint('tail', 'root', f.tail[0][0], f.tail[0][1]);
  for (const [s, n] of sides) m.joint(`h${n}`, 'root', leg.hip[0], leg.hip[1], leg.hip[2] * s).joint(`k${n}`, `h${n}`, leg.knee[0], leg.knee[1], leg.knee[2] * s).joint(`f${n}`, `k${n}`, leg.foot[0], leg.foot[1], leg.foot[2] * s);

  const some = <T,>(l: T[], pick: number[]) => (far ? pick.map((i) => l[i]) : l), of = (i: number) => (i < first ? 'root' : i < N ? `n${i - first}` : 'head');
  const [tc, tk, tp] = ink(f.coat.torso), [nc, nk, np] = ink(f.coat.neck), [sc, sk, sp] = ink(f.coat.skull), [bc, bk, bp] = ink(f.coat.bill), [wc, wk, wp] = ink(f.coat.wing), [fc, fk, fp] = ink(f.coat.tail);
  if (far) {
    // Tail to bill in one piece, its pattern left out.
    const pick = [0, 2, 3, first, first + 2, first + 4], rings = [...pick.map((i) => R[i]), ...mid([f.skull[2], f.skull[4], f.bill[3]])], top = (R[first + 4][1] + f.skull[2][1]) / 2, low = R[first + COLLAR][1];
    hose(m, rings.map((_, i) => [i < pick.length ? of(pick[i]) : 'head', i]), rings, 6, sc, 1, { paint: (x, y, z, a, b, c) => (x > f.bill[1][0] ? bp?.(x, y, z, a, b, c) ?? bc : y > top && x > R[first][0] ? sp?.(x, y, z, a, b, c) ?? sc : y > low && x > R[first][0] ? f.plain ?? np?.(x, y, z, a, b, c) ?? nc : tp?.(x, y, z, a, b, c) ?? tc) });
  } else {
    const skin: Skin = R.map((_, i) => [of(i), i]), edge = first + COLLAR;
    hose(m, skin, R, 10, tc, tk, { paint: tp, only: [0, edge] });
    hose(m, skin, R, 10, nc, nk, { paint: np, only: [edge, N], mark: (_x, _y, _z, i) => [0, (i - first) / NECK] });
    hose(m, 'head', mid(f.skull), 8, sc, sk, { paint: sp, mark: () => [0, 1] });
    const along: Mark = (x) => [0, sat((x - f.bill[0][0]) / (f.bill[3][0] - f.bill[0][0]))];
    hose(m, 'head', mid(f.bill), 6, bc, bk, { paint: bp, mark: along });
    hose(m, 'jaw', mid(f.jaw), 4, bc, bk, { paint: bp, mark: along });
    eyes(m, f.eye);
  }
  // Wings. What lies against the body when the wing is folded is its lower side when it is spread.
  const pick = [0, 2, 4, 6], ws = some(wing, pick), out = some(f.open, pick), span = f.open[6][2] - f.open[0][2], long = f.fold[0][0] - f.fold[6][0];
  /** From the leading edge, 0, to the trailing one, 1, and how far out along the wing. A chord stands square to the wing where it sweeps back. */
  const flat: Mark = (x, y, z, i) => {
    const up = spread ? 2 : 1, q = ws[i], a = ws[Math.max(0, i - 1)], b = ws[Math.min(ws.length - 1, i + 1)], dx = b[0] - a[0], dl = b[up] - a[up], l = Math.hypot(dx, dl) || 1;
    return [q[3] ? sat(0.5 - ((x - q[0]) * dl - ((spread ? Math.abs(z) : y) - q[up]) * dx) / (2 * q[3] * l)) : 0.5, (out[i][2] - f.open[0][2]) / span];
  };
  /** Folded, the feathers point back, so what runs along the spread wing runs across the closed one. */
  const shut: Mark = (_x, y, _z, i) => { const q = ws[i], t = (f.fold[0][0] - q[0]) / long, v = q[3] ? (y - q[1]) / q[3] : 0; return [sat(t / 0.6 + 0.16 * v), t < 0.6 ? (v < 0 ? 0.28 : 0.13) : 0.5 + (t - 0.6) * 1.25]; };
  m.pair((s, n) => hose(m, far ? [[`s${n}`, 0], [`w${n}`, 1], [`t${n}`, 2]] : [[`s${n}`, 0.4], [`w${n}`, 1.5], [`w${n}`, 2.4], [`t${n}`, 3.6]], ws.map(([x, y, z, c, t]) => [x, y, (far && !spread ? z * 1.05 : z) * s, c, t, t] as Ring), far ? 4 : 6, wc, wk, { side: spread ? [1, 0, 0] : f.edge ?? [-0.15, -1, 0], paint: wp, mark: spread || f.edge ? flat : shut }));
  hose(m, 'tail', mid(some(spread ? f.fan : f.tail, [0, 2])), far ? 4 : 6, fc, fk, { paint: fp, lids: 'last', mark: (_x, _y, _z, i) => [0.5, i / (far ? 1 : 2)] });
  m.pair((s, n) => {
    const { hip: h, knee: k, foot: q, r } = leg, at = (p: V3, w: number): Ring => [p[0], p[1], p[2] * s, w, w];
    if (far) { hose(m, [[`h${n}`, 0], [`k${n}`, 1]], [at(h, r[1] * 1.3), at([q[0], 0.004, q[2]], r[2] * 1.5)], 3, leg.hex, 0, { side: [1, 0, 0] }); return; }
    hose(m, `h${n}`, [at([h[0], h[1] + r[0] * 0.55, h[2] * 0.8], r[0]), at(k, r[1])], 5, leg.thigh, 1, { side: [1, 0, 0] }); // its open end is well inside the body
    hose(m, `k${n}`, [at(k, r[2] * 1.15), at(q, r[2])], 4, leg.hex, 0, { side: [1, 0, 0] });
    const [l, w] = leg.toe, y = 0.003, t = y + q[1] * 0.6, b = r[2] * 0.7;
    for (const a of [-0.55, 0, 0.55]) { const c = Math.cos(a), e = Math.sin(a), X = q[0] + c * l, Z = q[2] * s + e * l; flap(m, `f${n}`, [[q[0] - e * b, t, q[2] * s + c * b], [X - e * w, y, Z + c * w], [X + e * w, y, Z - c * w], [q[0] + e * b, t, q[2] * s - c * b]], leg.hex); }
    flap(m, `f${n}`, [[q[0], t, q[2] * s + b], [q[0] - l * 0.5, y, q[2] * s + b * 0.4], [q[0] - l * 0.5, y, q[2] * s - b * 0.4], [q[0], t, q[2] * s - b]], leg.hex);
  });
  return m;
}
const look = (f: Fowl): Look & { bones: FowlBones } => {
  const { hip: h, knee: k, foot: q, toe } = f.leg, rig = (m: Model) => plumage(m, { p: [h, h, k, q, q], sole: [q[0] + toe[0] * 0.45, 0, q[2]], toe: toe[0] * 0.55, heel: toe[0] * 0.95 }, [['sr', 'sl'], ['wr', 'wl'], ['tr', 'tl']], { trunk: hull(f.torso[2], f.torso[4]), thick: f.trunk!.rings.slice(f.trunk!.first).map((r) => (r[3] + r[4] + r[5]!) / 3) }), l = [false, true].flatMap((far) => [false, true].map((open) => model(f, far, open))), bones = l.map(rig)[0];
  return { near: [l[0], l[1]], far: [l[2], l[3]], bones };
};

/** The same bird, larger or smaller. */
function scaled(f: Fowl, k: number): Fowl {
  const n = <T,>(v: T): T => (Array.isArray(v) ? v.map(n) as T : typeof v === 'number' ? v * k as T : v), { leg: l } = f;
  return { ...f, torso: n(f.torso), neck: n(f.neck), skull: n(f.skull), bill: n(f.bill), jaw: n(f.jaw), eye: [...n(f.eye.slice(0, 4)), f.eye[4]], fold: n(f.fold), open: n(f.open), tail: n(f.tail), fan: n(f.fan), leg: { ...l, hip: n(l.hip), knee: n(l.knee), foot: n(l.foot), r: n(l.r), toe: n(l.toe) }, body: n(f.body), n1: n(f.n1), n2: n(f.n2), head: n(f.head), chin: n(f.chin) };
}

/** The same bird on shorter legs: everything above the hips comes down by d. */
function lower(f: Fowl, d: number): Fowl {
  const y = <T,>(l: T[]) => l.map((r) => (r as unknown as number[]).map((v, i) => (i === 1 ? v - d : v)) as unknown as T), p = (q: P2): P2 => [q[0], q[1] - d], { leg: l } = f, h = l.hip[1] - d, k = h / l.hip[1];
  return { ...f, torso: y(f.torso), neck: y(f.neck), skull: y(f.skull), bill: y(f.bill), jaw: y(f.jaw), eye: f.eye.map((v, i) => (i === 1 ? v - d : v)), fold: y(f.fold), open: y(f.open), tail: y(f.tail), fan: y(f.fan), body: p(f.body), n1: p(f.n1), n2: p(f.n2), head: p(f.head), chin: p(f.chin), leg: { ...l, hip: [l.hip[0], h, l.hip[2]], knee: [l.knee[0], l.knee[1] * k, l.knee[2]] } };
}

// ---------------------------------------------------------------- pigeon --
interface Plume { body: number; rump: number; neck: number; head: number; wing: number; bars: number; tail: number; shine?: boolean }
const PLUMES: Plume[] = [
  { body: 0x848c96, rump: 0xcdd2d6, neck: 0x4b5160, head: 0x5c6472, wing: 0xacb3ba, bars: 4, tail: 0x7f8690, shine: true },
  { body: 0x6b727c, rump: 0xb4bac0, neck: 0x3f4452, head: 0x4b5261, wing: 0x949ba5, bars: 5, tail: 0x666c76, shine: true },
  { body: 0xf0eee8, rump: 0xf6f4ef, neck: 0xe7e4dd, head: 0xf3f1ec, wing: 0xf4f2ec, bars: 1, tail: 0xe9e6de },
  { body: 0x9c7a69, rump: 0xd8c4b2, neck: 0x7a5047, head: 0x8a6052, wing: 0xbd9c88, bars: 1, tail: 0x94705e, shine: true },
];
const pigeon = (p: Plume): Fowl => ({
  torso: [[-0.118, 0.080, 0, 0], [-0.095, 0.082, 0.025, 0.018], [-0.055, 0.090, 0.048, 0.034, 0.036], [-0.008, 0.101, 0.061, 0.047, 0.050], [0.040, 0.115, 0.062, 0.050, 0.056], [0.079, 0.132, 0.047, 0.041, 0.047], [0.104, 0.148, 0, 0]],
  neck: [[0.048, 0.128, 0.042, 0.042], [0.071, 0.158, 0.035, 0.038], [0.083, 0.185, 0.0265, 0.029], [0.089, 0.208, 0.0210, 0.0225], [0.092, 0.227, 0.0185, 0.0195]],
  skull: [[0.069, 0.238, 0, 0], [0.075, 0.239, 0.0140, 0.0140], [0.091, 0.240, 0.0190, 0.0198], [0.107, 0.238, 0.0165, 0.0168], [0.119, 0.234, 0.0095, 0.0100], [0.123, 0.2325, 0.0062, 0.0066]],
  bill: [[0.118, 0.2338, 0.0062, 0.0062], [0.126, 0.2325, 0.0054, 0.0054], [0.135, 0.2295, 0.0034, 0.0034], [0.142, 0.2255, 0, 0]],
  jaw: [[0.121, 0.2285, 0.0040, 0.0020], [0.130, 0.2268, 0.0030, 0.0017], [0.139, 0.2246, 0, 0]],
  eye: [0.1055, 0.2425, 0.0162, 0.0050, 0xe06a26],
  fold: [[0.072, 0.124, 0.040, 0.011, 0.006], [0.050, 0.121, 0.055, 0.032, 0.011], [0.000, 0.111, 0.063, 0.039, 0.011], [-0.050, 0.101, 0.052, 0.031, 0.010], [-0.100, 0.092, 0.034, 0.019, 0.007], [-0.150, 0.085, 0.018, 0.007, 0.004], [-0.172, 0.081, 0.012, 0, 0]],
  open: [[0.012, 0.130, 0.030, 0.056, 0.010], [0.020, 0.134, 0.090, 0.060, 0.009], [0.030, 0.137, 0.150, 0.057, 0.007], [0.018, 0.139, 0.215, 0.046, 0.005], [-0.008, 0.140, 0.272, 0.031, 0.004], [-0.040, 0.140, 0.318, 0.013, 0.003], [-0.052, 0.140, 0.335, 0, 0]],
  tail: [[-0.092, 0.084, 0.021, 0.009], [-0.145, 0.077, 0.0215, 0.006], [-0.202, 0.068, 0.023, 0.0035]],
  fan: [[-0.092, 0.084, 0.023, 0.009], [-0.145, 0.080, 0.052, 0.005], [-0.198, 0.076, 0.082, 0.003]],
  leg: { hip: [0.008, 0.088, 0.020], knee: [-0.020, 0.041, 0.023], foot: [0.004, 0.008, 0.023], r: [0.018, 0.0080, 0.0045], toe: [0.029, 0.0012], hex: 0xc4584f, thigh: p.body },
  body: [0.0, 0.100], n1: [0.052, 0.130], n2: [0.083, 0.185], head: [0.092, 0.229], chin: [0.120, 0.2285],
  coat: {
    torso: [(x, y, _z, _nx, ny) => shade(shade(p.body, p.rump, step(-0.045, -0.085, x) * sat(ny * 2 + 0.6)), p.neck, step(0.040, 0.085, x + (y - 0.12) * 0.4)), 1],
    neck: [(_x, y) => shade(p.neck, p.head, step(0.198, 0.226, y)), p.shine ? 3 : 1], skull: [p.head, 1],
    bill: [(x) => (x < 0.127 ? 0xe9e4dc : 0x3a3335), 0], wing: [p.wing, p.bars], tail: [p.tail, 11],
  },
  plain: p.shine ? shade(p.neck, 0x2f7a5e, 0.45) : undefined,
});

// ------------------------------------------------------------------ gull --
/** Ring-billed gull, grown or in its first winter. */
function gull(young: boolean): Fowl {
  const white = young ? 0xe6dfd2 : 0xf6f5f0, grey = young ? 0xb0a698 : 0xa9b1b8, yellow = young ? 0xd9a78c : 0xe8c23c;
  return {
    torso: [[-0.165, 0.138, 0, 0], [-0.130, 0.140, 0.030, 0.021], [-0.070, 0.146, 0.056, 0.040, 0.042], [0.000, 0.152, 0.071, 0.052, 0.060], [0.065, 0.160, 0.068, 0.054, 0.063], [0.114, 0.177, 0.050, 0.046, 0.050], [0.145, 0.194, 0, 0]],
    neck: [[0.083, 0.180, 0.050, 0.050], [0.108, 0.212, 0.041, 0.044], [0.121, 0.242, 0.032, 0.035], [0.129, 0.268, 0.0285, 0.031], [0.135, 0.288, 0.027, 0.028]],
    skull: [[0.104, 0.300, 0, 0], [0.113, 0.302, 0.020, 0.020], [0.138, 0.304, 0.0275, 0.0275], [0.162, 0.301, 0.0245, 0.0225], [0.183, 0.294, 0.0145, 0.0135], [0.190, 0.2925, 0.0100, 0.0100]],
    bill: [[0.183, 0.2930, 0.0095, 0.0095], [0.205, 0.2905, 0.0074, 0.0080], [0.222, 0.2880, 0.0060, 0.0070], [0.237, 0.2815, 0, 0]],
    jaw: [[0.186, 0.2850, 0.0070, 0.0036], [0.208, 0.2822, 0.0055, 0.0034], [0.230, 0.2805, 0, 0]],
    eye: [0.1595, 0.3070, 0.0236, 0.0054, young ? 0x5a4632 : 0xe9dc9a],
    fold: [[0.110, 0.178, 0.046, 0.012, 0.008], [0.080, 0.174, 0.064, 0.036, 0.014], [0.010, 0.168, 0.075, 0.043, 0.014], [-0.065, 0.159, 0.061, 0.034, 0.012], [-0.140, 0.153, 0.038, 0.020, 0.008], [-0.215, 0.149, 0.018, 0.009, 0.005], [-0.262, 0.148, 0.008, 0, 0]],
    open: [[0.022, 0.184, 0.040, 0.074, 0.012], [0.042, 0.192, 0.145, 0.072, 0.010], [0.066, 0.198, 0.250, 0.060, 0.008], [0.036, 0.198, 0.360, 0.046, 0.005], [-0.014, 0.195, 0.460, 0.031, 0.004], [-0.078, 0.191, 0.545, 0.013, 0.003], [-0.104, 0.189, 0.572, 0, 0]],
    tail: [[-0.128, 0.144, 0.028, 0.012], [-0.185, 0.141, 0.030, 0.007], [-0.238, 0.138, 0.032, 0.004]],
    fan: [[-0.128, 0.144, 0.031, 0.012], [-0.185, 0.142, 0.062, 0.006], [-0.236, 0.140, 0.090, 0.004]],
    leg: { hip: [0.012, 0.136, 0.026], knee: [-0.022, 0.066, 0.030], foot: [0.006, 0.009, 0.030], r: [0.019, 0.0075, 0.0046], toe: [0.040, 0.0125], hex: yellow, thigh: white },
    body: [0.0, 0.153], n1: [0.090, 0.184], n2: [0.121, 0.242], head: [0.136, 0.288], chin: [0.184, 0.2850],
    coat: {
      torso: [(x, _y, _z, _nx, ny) => shade(white, grey, step(0.15, 0.5, ny) * step(0.10, 0.06, x) * step(-0.12, -0.08, x)), 1],
      neck: [(x, y) => (young ? shade(white, 0xb79f86, 0.5 + 0.5 * Math.sin(y * 210 + x * 90)) : white), 1], skull: [young ? 0xddd2c1 : white, 1], bill: [yellow, 12], wing: [grey, 6], tail: [white, young ? 11 : 1],
    },
  };
}

// ----------------------------------------------------------------- goose --
const goose = (): Fowl => ({
  torso: [[-0.360, 0.385, 0, 0], [-0.300, 0.378, 0.062, 0.046], [-0.170, 0.363, 0.118, 0.092, 0.095], [-0.010, 0.357, 0.142, 0.118, 0.130], [0.140, 0.368, 0.127, 0.112, 0.127], [0.240, 0.394, 0.083, 0.082, 0.088], [0.292, 0.420, 0, 0]],
  neck: [[0.180, 0.415, 0.074, 0.076], [0.244, 0.515, 0.046, 0.050], [0.262, 0.615, 0.034, 0.037], [0.256, 0.715, 0.030, 0.032], [0.262, 0.788, 0.029, 0.030]],
  skull: [[0.225, 0.808, 0, 0], [0.237, 0.810, 0.026, 0.027], [0.272, 0.813, 0.034, 0.034], [0.305, 0.807, 0.028, 0.027], [0.332, 0.798, 0.018, 0.018], [0.340, 0.796, 0.0155, 0.0155]],
  bill: [[0.330, 0.7975, 0.0165, 0.0160], [0.353, 0.7925, 0.0145, 0.0110], [0.376, 0.7860, 0.0120, 0.0070], [0.387, 0.7835, 0, 0]],
  jaw: [[0.326, 0.7830, 0.0130, 0.0060], [0.355, 0.7790, 0.0115, 0.0042], [0.381, 0.7785, 0, 0]],
  eye: [0.3000, 0.8155, 0.0275, 0.0060, 0x2a1c12],
  fold: [[0.205, 0.400, 0.092, 0.024, 0.014], [0.150, 0.394, 0.130, 0.076, 0.024], [0.020, 0.386, 0.150, 0.094, 0.026], [-0.120, 0.385, 0.128, 0.078, 0.022], [-0.250, 0.390, 0.085, 0.048, 0.015], [-0.370, 0.398, 0.042, 0.022, 0.008], [-0.440, 0.402, 0.022, 0, 0]],
  open: [[0.040, 0.420, 0.080, 0.150, 0.026], [0.062, 0.434, 0.230, 0.150, 0.022], [0.090, 0.442, 0.380, 0.132, 0.016], [0.060, 0.444, 0.530, 0.108, 0.011], [0.000, 0.442, 0.660, 0.080, 0.007], [-0.075, 0.438, 0.760, 0.040, 0.005], [-0.110, 0.436, 0.800, 0, 0]],
  tail: [[-0.290, 0.384, 0.052, 0.026], [-0.370, 0.380, 0.056, 0.014], [-0.450, 0.376, 0.058, 0.007]],
  fan: [[-0.290, 0.384, 0.058, 0.026], [-0.370, 0.382, 0.110, 0.012], [-0.445, 0.380, 0.150, 0.007]],
  leg: { hip: [0.020, 0.310, 0.056], knee: [-0.048, 0.136, 0.060], foot: [0.012, 0.016, 0.060], r: [0.046, 0.017, 0.0105], toe: [0.090, 0.027], hex: 0x2a2624, thigh: 0xd8cfbf },
  body: [-0.010, 0.360], n1: [0.196, 0.425], n2: [0.262, 0.615], head: [0.262, 0.790], chin: [0.322, 0.7850],
  coat: {
    torso: [(x, y, _z, _nx, ny) => shade(shade(shade(0x84705a, 0xcfc2ac, step(0.35, -0.35, ny + (0.36 - y) * 1.5)), 0xf2efe6, step(-0.16, -0.24, x) * step(0.5, -0.1, ny)), 0xd9cdb8, step(0.13, 0.24, x)), 7],
    neck: [(_x, y) => (y < 0.405 ? 0xd9cdb8 : 0x1b1a1d), 8], skull: [0x1b1a1d, 8], bill: [0x201e1d, 0], wing: [0x78654f, 7], tail: [0x1f1c1c, 1],
  },
});

// --------------------------------------------------------------- mallard --
/** Drake with the green head, or the brown hen. */
function mallard(drake: boolean): Fowl {
  const brown = 0x9d7f5a, dark = 0x5b4630;
  return {
    torso: [[-0.205, 0.182, 0, 0], [-0.170, 0.176, 0.042, 0.030], [-0.095, 0.160, 0.080, 0.056, 0.060], [0.000, 0.152, 0.097, 0.068, 0.076], [0.085, 0.158, 0.090, 0.066, 0.075], [0.148, 0.176, 0.061, 0.052, 0.056], [0.182, 0.192, 0, 0]],
    neck: [[0.108, 0.182, 0.055, 0.056], [0.140, 0.220, 0.040, 0.043], [0.152, 0.254, 0.031, 0.034], [0.156, 0.282, 0.0275, 0.030], [0.162, 0.299, 0.026, 0.027]],
    skull: [[0.127, 0.312, 0, 0], [0.139, 0.314, 0.024, 0.025], [0.167, 0.317, 0.033, 0.034], [0.196, 0.310, 0.0265, 0.0265], [0.216, 0.302, 0.0165, 0.0165], [0.222, 0.300, 0.0145, 0.0135]],
    bill: [[0.213, 0.3010, 0.0150, 0.0130], [0.240, 0.2935, 0.0152, 0.0080], [0.262, 0.2890, 0.0168, 0.0050], [0.275, 0.2880, 0, 0]],
    jaw: [[0.213, 0.2885, 0.0125, 0.0050], [0.240, 0.2845, 0.0125, 0.0034], [0.268, 0.2845, 0, 0]],
    eye: [0.1945, 0.3185, 0.0252, 0.0052, 0x2a1a10],
    fold: [[0.128, 0.182, 0.066, 0.016, 0.009], [0.090, 0.180, 0.090, 0.046, 0.016], [0.010, 0.174, 0.104, 0.058, 0.017], [-0.075, 0.172, 0.086, 0.048, 0.014], [-0.145, 0.177, 0.056, 0.030, 0.010], [-0.205, 0.184, 0.029, 0.014, 0.006], [-0.236, 0.188, 0.018, 0, 0]],
    open: [[0.020, 0.190, 0.055, 0.074, 0.014], [0.034, 0.198, 0.140, 0.074, 0.012], [0.050, 0.203, 0.230, 0.063, 0.009], [0.030, 0.204, 0.315, 0.049, 0.006], [-0.006, 0.202, 0.390, 0.034, 0.004], [-0.048, 0.199, 0.445, 0.014, 0.003], [-0.066, 0.198, 0.466, 0, 0]],
    tail: [[-0.160, 0.180, 0.038, 0.018], [-0.205, 0.188, 0.030, 0.010], [-0.255, 0.197, 0.012, 0.004]],
    fan: [[-0.160, 0.180, 0.042, 0.018], [-0.205, 0.184, 0.062, 0.009], [-0.250, 0.188, 0.048, 0.004]],
    leg: { hip: [0.000, 0.130, 0.040], knee: [-0.034, 0.062, 0.044], foot: [0.004, 0.010, 0.044], r: [0.024, 0.0095, 0.0062], toe: [0.052, 0.0160], hex: 0xdb7430, thigh: drake ? 0xc9c8c2 : brown },
    body: [0.0, 0.155], n1: [0.115, 0.186], n2: [0.152, 0.254], head: [0.162, 0.299], chin: [0.210, 0.2895],
    coat: drake ? {
      torso: [(x, _y, _z, _nx, ny) => (x > 0.075 ? 0x6b3d2b : x < -0.125 ? 0x1d1c20 : shade(0xd6d4cd, 0x8f8d88, sat(ny) * 0.8)), 1],
      neck: [(_x, y) => (y < 0.225 ? 0x6b3d2b : 0x0f4a37), 9], skull: [0x0f4a37, 9], bill: [0xd3bf45, 0], wing: [0xa8a095, 10], tail: [(x) => (x < -0.19 ? 0xe9e7e0 : 0x1d1c20), 1],
    } : {
      torso: [(_x, _y, _z, _nx, ny) => shade(0xb99a72, brown, sat(ny + 0.5)), 7],
      neck: [0xb09470, 1], skull: [(x, y, z) => (y > 0.329 || Math.abs(y - 0.316) < 0.005 && Math.abs(z) > 0.012 && x > 0.15 ? dark : 0xb09470), 1], bill: [(x) => (x < 0.25 ? 0xc9813c : 0x8a6236), 0], wing: [0x8f7352, 10], tail: [0xb09470, 7],
    },
    plain: drake ? 0x1c4a38 : undefined,
  };
}
const duckling = (): Fowl => {
  const down = 0xf2d66e, dark = 0x6b5632;
  return {
    torso: [[-0.055, 0.050, 0, 0], [-0.045, 0.050, 0.016, 0.012], [-0.022, 0.047, 0.029, 0.022, 0.024], [0.002, 0.046, 0.033, 0.026, 0.028], [0.024, 0.050, 0.030, 0.025, 0.027], [0.041, 0.057, 0.020, 0.019, 0.019], [0.049, 0.062, 0, 0]],
    neck: [[0.026, 0.060, 0.021, 0.021], [0.033, 0.071, 0.0185, 0.0185], [0.037, 0.080, 0.0165, 0.0165], [0.039, 0.087, 0.0155, 0.0160], [0.041, 0.092, 0.0150, 0.0150]],
    skull: [[0.022, 0.098, 0, 0], [0.027, 0.099, 0.0145, 0.0145], [0.042, 0.101, 0.0195, 0.0190], [0.057, 0.098, 0.0155, 0.0150], [0.067, 0.094, 0.0095, 0.0090], [0.070, 0.093, 0.0080, 0.0075]],
    bill: [[0.066, 0.0935, 0.0085, 0.0070], [0.074, 0.0905, 0.0082, 0.0045], [0.081, 0.0890, 0.0080, 0.0028], [0.085, 0.0885, 0, 0]],
    jaw: [[0.066, 0.0875, 0.0066, 0.0026], [0.074, 0.0864, 0.0062, 0.0018], [0.082, 0.0864, 0, 0]],
    eye: [0.0560, 0.1025, 0.0148, 0.0036, 0x1a130d],
    fold: [[0.026, 0.056, 0.026, 0.005, 0.003], [0.018, 0.054, 0.030, 0.010, 0.004], [0.004, 0.052, 0.033, 0.012, 0.004], [-0.010, 0.051, 0.031, 0.010, 0.004], [-0.022, 0.051, 0.027, 0.007, 0.003], [-0.031, 0.051, 0.022, 0.004, 0.002], [-0.036, 0.051, 0.019, 0, 0]],
    open: [[0.008, 0.058, 0.022, 0.014, 0.004], [0.010, 0.060, 0.032, 0.014, 0.004], [0.012, 0.061, 0.044, 0.012, 0.003], [0.008, 0.061, 0.055, 0.010, 0.003], [0.002, 0.061, 0.065, 0.007, 0.002], [-0.004, 0.061, 0.073, 0.004, 0.002], [-0.006, 0.061, 0.077, 0, 0]],
    tail: [[-0.042, 0.052, 0.012, 0.008], [-0.054, 0.055, 0.009, 0.005], [-0.066, 0.059, 0.003, 0.002]], fan: [[-0.042, 0.052, 0.012, 0.008], [-0.054, 0.055, 0.010, 0.005], [-0.066, 0.058, 0.005, 0.002]],
    leg: { hip: [-0.004, 0.030, 0.015], knee: [-0.010, 0.017, 0.016], foot: [0.000, 0.004, 0.017], r: [0.009, 0.0040, 0.0026], toe: [0.021, 0.0070], hex: 0x7d5f35, thigh: down },
    body: [0.0, 0.047], n1: [0.029, 0.062], n2: [0.037, 0.080], head: [0.041, 0.092], chin: [0.064, 0.0880],
    coat: { torso: [(_x, _y, _z, _nx, ny) => (ny > 0.35 ? dark : down), 1], neck: [(x, y) => (x < 0.030 + (y - 0.07) * 0.2 ? dark : down), 1], skull: [(_x, y) => (y > 0.110 ? dark : down), 1], bill: [0x5a4c3a, 0], wing: [dark, 1], tail: [dark, 1] },
  };
};

// ------------------------------------------------------------- songbirds --
const sparrow = (): Fowl => ({
  torso: [[-0.048, 0.034, 0, 0], [-0.040, 0.036, 0.011, 0.009], [-0.020, 0.044, 0.022, 0.018, 0.019], [0.000, 0.053, 0.0265, 0.022, 0.024], [0.018, 0.063, 0.0250, 0.022, 0.024], [0.031, 0.074, 0.0170, 0.017, 0.018], [0.038, 0.083, 0, 0]],
  neck: [[0.018, 0.072, 0.0185, 0.0190], [0.024, 0.083, 0.0165, 0.0172], [0.028, 0.091, 0.0148, 0.0155], [0.030, 0.096, 0.0140, 0.0143], [0.031, 0.100, 0.0130, 0.0130]],
  skull: [[0.013, 0.101, 0, 0], [0.017, 0.102, 0.0108, 0.0108], [0.030, 0.104, 0.0152, 0.0148], [0.041, 0.102, 0.0122, 0.0118], [0.048, 0.099, 0.0072, 0.0072], [0.0505, 0.098, 0.0050, 0.0054]],
  bill: [[0.0475, 0.0986, 0.0050, 0.0054], [0.0530, 0.0976, 0.0037, 0.0038], [0.0580, 0.0962, 0.0018, 0.0020], [0.0615, 0.0950, 0, 0]],
  jaw: [[0.0475, 0.0945, 0.0036, 0.0020], [0.0535, 0.0940, 0.0024, 0.0014], [0.0590, 0.0940, 0, 0]],
  eye: [0.0405, 0.1052, 0.0116, 0.0029, 0x20150e],
  fold: [[0.028, 0.069, 0.017, 0.005, 0.003], [0.018, 0.066, 0.023, 0.013, 0.005], [-0.002, 0.058, 0.0275, 0.016, 0.005], [-0.022, 0.048, 0.023, 0.013, 0.004], [-0.040, 0.040, 0.015, 0.008, 0.003], [-0.056, 0.034, 0.009, 0.004, 0.002], [-0.066, 0.031, 0.006, 0, 0]],
  open: [[0.004, 0.066, 0.015, 0.023, 0.004], [0.007, 0.068, 0.034, 0.024, 0.004], [0.010, 0.069, 0.054, 0.022, 0.003], [0.007, 0.070, 0.074, 0.018, 0.002], [0.000, 0.070, 0.092, 0.013, 0.002], [-0.009, 0.070, 0.106, 0.006, 0.001], [-0.013, 0.070, 0.113, 0, 0]],
  tail: [[-0.038, 0.037, 0.009, 0.005], [-0.060, 0.029, 0.010, 0.003], [-0.088, 0.019, 0.012, 0.002]], fan: [[-0.038, 0.037, 0.010, 0.005], [-0.060, 0.031, 0.019, 0.003], [-0.086, 0.024, 0.028, 0.002]],
  leg: { hip: [0.006, 0.043, 0.009], knee: [-0.010, 0.021, 0.010], foot: [0.004, 0.004, 0.010], r: [0.0070, 0.0030, 0.0017], toe: [0.013, 0.0005], hex: 0x9a7358, thigh: 0xb7ab99 },
  body: [0.0, 0.053], n1: [0.020, 0.075], n2: [0.028, 0.091], head: [0.031, 0.100], chin: [0.0465, 0.0950],
  coat: {
    torso: [(x, _y, _z, _nx, ny) => (ny > 0.25 ? 0x8d6440 : x > 0.022 ? 0x8a8279 : 0xbdb3a3), 7], neck: [(x, _y, z) => (x > 0.036 && Math.abs(z) < 0.010 ? 0x1f1a17 : x < 0.024 ? 0x7a4a2c : 0xc9c1b4), 1],
    skull: [(x, y, z) => (y > 0.110 ? 0x77736f : x > 0.046 || (y < 0.093 && Math.abs(z) < 0.009) ? 0x1f1a17 : x < 0.030 && y > 0.100 ? 0x7a4a2c : 0xd6cfc3), 1], bill: [0x37302b, 0], wing: [(x, y) => (x > 0.012 && y < 0.064 ? 0xe2d9c8 : 0x7d5636), 7], tail: [0x5f4a38, 1],
  },
});
/** Male northern cardinal, the state bird. */
const cardinal = (): Fowl => {
  const red = 0xc9262b, f = scaled(sparrow(), 1.34), k = 1.34;
  return {
    ...f,
    skull: ([[-0.007, 0.137, 0, 0], [0.010, 0.1165, 0.0052, 0.0105, 0.0090], [0.026, 0.105, 0.0146, 0.0188, 0.0150], [0.040, 0.102, 0.0126, 0.0134, 0.0122], [0.048, 0.099, 0.0080, 0.0080], [0.0505, 0.098, 0.0062, 0.0066]] as R[]).map((r) => r.map((v) => v! * k) as R),
    bill: ([[0.0475, 0.0988, 0.0064, 0.0064], [0.0535, 0.0976, 0.0050, 0.0050], [0.0595, 0.0958, 0.0026, 0.0026], [0.0635, 0.0940, 0, 0]] as R[]).map((r) => r.map((v) => v! * k) as R),
    tail: [[-0.050, 0.050, 0.012, 0.007], [-0.092, 0.032, 0.013, 0.004], [-0.148, 0.008, 0.016, 0.002]], fan: [[-0.050, 0.050, 0.013, 0.007], [-0.092, 0.040, 0.024, 0.004], [-0.146, 0.028, 0.036, 0.002]],
    leg: { ...f.leg, hex: 0x8a5a48, thigh: red },
    coat: { torso: [(_x, _y, _z, _nx, ny) => shade(red, 0x9c2a2c, sat(ny) * 0.7), 1], neck: [red, 1], skull: [(x, y) => (x > 0.055 && y < 0.140 ? 0x201617 : red), 1], bill: [0xe8703a, 0], wing: [0xa62c2d, 1], tail: [0xb02a2c, 1] },
  };
};

// --------------------------------------------------------------- monarch --
/** A butterfly is a bird with odd proportions: closed, its wings stand upright. Half again as large as in life, or nobody would see it. */
const monarch = (): Fowl => {
  /** How far out, and the back and the front edge there: front wing and hind wing in one piece, with the notch between them. Then the middle of the chord and half of it. */
  const ink_ = 0x1a1614, S = [[0.002, -0.012, 0.012], [0.012, -0.031, 0.019], [0.024, -0.045, 0.025], [0.035, -0.038, 0.030], [0.041, -0.009, 0.032], [0.058, 0.004, 0.038], [0.075, 0.032, 0.032]].map(([r, a, b]) => [r, (a + b) / 2, (b - a) / 2]);
  return {
    torso: [[-0.026, 0.010, 0, 0], [-0.020, 0.010, 0.0024, 0.0024], [-0.010, 0.0105, 0.0032, 0.0032], [0.000, 0.012, 0.0036, 0.0036], [0.008, 0.013, 0.0042, 0.0042], [0.014, 0.013, 0.0030, 0.0030], [0.018, 0.013, 0, 0]],
    neck: [[0.012, 0.013, 0.002, 0.002], [0.014, 0.0132, 0.002, 0.002], [0.016, 0.0134, 0.002, 0.002], [0.018, 0.0136, 0.002, 0.002], [0.020, 0.0138, 0.002, 0.002]],
    skull: [[0.016, 0.0138, 0, 0], [0.0175, 0.0138, 0.0024, 0.0024], [0.020, 0.0138, 0.0030, 0.0030], [0.0220, 0.0136, 0.0024, 0.0024], [0.0236, 0.0132, 0.0012, 0.0012], [0.0240, 0.0130, 0.0008, 0.0008]],
    bill: [[0.0222, 0.0155, 0.0007, 0.0007], [0.028, 0.0200, 0.0006, 0.0006], [0.034, 0.0240, 0.0006, 0.0006], [0.038, 0.0262, 0, 0]], jaw: [[0.0230, 0.0120, 0.0006, 0.0006], [0.024, 0.009, 0.0005, 0.0005], [0.025, 0.007, 0, 0]],
    eye: [0.0210, 0.0142, 0.0026, 0.0012, 0x14100d],
    fold: S.map(([r, x, c]) => [x, 0.014 + r, 0.0012, c, 0.0006]), open: S.map(([r, x, c]) => [x, 0.015, r, c, 0.0006]), edge: [1, 0, 0],
    tail: [[-0.020, 0.010, 0.0022, 0.0022], [-0.024, 0.0098, 0.0018, 0.0018], [-0.028, 0.0096, 0.0010, 0.0010]], fan: [[-0.020, 0.010, 0.0022, 0.0022], [-0.024, 0.0098, 0.0018, 0.0018], [-0.028, 0.0096, 0.0010, 0.0010]],
    leg: { hip: [0.006, 0.011, 0.002], knee: [0.004, 0.006, 0.005], foot: [0.008, 0.001, 0.007], r: [0.0010, 0.0007, 0.0005], toe: [0.002, 0.0002], hex: ink_, thigh: ink_ },
    body: [0.0, 0.012], n1: [0.012, 0.013], n2: [0.016, 0.0134], head: [0.018, 0.0136], chin: [0.0230, 0.0120],
    coat: { torso: [ink_, 1], neck: [ink_, 1], skull: [ink_, 1], bill: [ink_, 0], wing: [0xe57b1c, 13], tail: [ink_, 1] },
  };
};

/** Every look of every bird. The order gives each its number. */
export const FOWLS = {
  pigeon: PLUMES.map((p) => () => look(pigeon(p))), gull: [() => look(gull(false)), () => look(gull(true))], goose: [() => look(lower(goose(), 0.065))],
  mallard: [() => look(mallard(true)), () => look(mallard(false)), () => look(duckling())], sparrow: [() => look(sparrow())], cardinal: [() => look(cardinal())], monarch: [() => look(monarch())],
} satisfies Record<string, (() => Look & { bones: FowlBones })[]>;
