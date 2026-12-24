import { hull } from '../../anim/fowl';
import { COAT, Model, shade, type Ring, type V3 } from './rig';
import { legs, row, sat, spike, wide, type Breed, type Frame, type V2 } from './parts';
import { weld, type Row, type Weld } from './trunk';

type Tint = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number;
/** Tail, body and neck as one skin, with a joint for every ring of the neck. `edge` is the ring of the neck where its own colour and coat begin. */
function bodied(m: Model, F: Frame, body: Row[], neck: Row[], o: Weld & { sides: number; edge?: number; body: [number | Tint, number]; neck: [number | Tint, number] }) {
  const T = weld(body, neck, o), N = T.rings.length - 1, at = T.first + (o.edge ?? 0), hang = T.rings.map((_, i) => [i < T.first ? 'body' : i < N ? `n${i - T.first}` : 'head', i] as [string, number]), dress = ([c, coat]: [number | Tint, number], only: [number, number]) => m.loft(hang, T.rings, o.sides, typeof c === 'number' ? c : 0xffffff, coat, { only, paint: typeof c === 'number' ? undefined : c });
  for (let i = 0; i < o.n; i++) m.joint(`n${i}`, i ? `n${i - 1}` : 'body', ...T.joints[i]);
  m.joint('head', `n${o.n - 1}`, ...o.head);
  dress(o.body, [0, at]); dress(o.neck, [at, N]);
  const mids = body.filter((r) => r[2] > 0.01); F.trunk = hull(mids[Math.floor(mids.length * 0.3)], mids[Math.min(mids.length - 1, Math.ceil(mids.length * 0.65))]); F.thick = T.rings.slice(T.first).map((r) => (r[3] + r[4] + r[5]!) / 3);
}

export function ostrich(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 1.18, mid: [0, 1.3] }, black = 0x231f1f, skin = 0xc79a88, white = 0xf2eee4;
  m.joint('body', 'root', 0, 1.3);
  bodied(m, F, [[-0.56, 1.44, 0, 0], [-0.5, 1.43, 0.15, 0.16], [-0.34, 1.4, 0.29, 0.28], [-0.05, 1.36, 0.36, 0.34], [0.18, 1.36, 0.31, 0.31], [0.36, 1.4, 0.19, 0.21], [0.45, 1.43, 0, 0]], [[0.3, 1.43, 0.11, 0.14], [0.42, 1.52, 0.066, 0.08], [0.53, 1.69, 0.047, 0.052], [0.565, 1.9, 0.04, 0.043], [0.55, 2.1, 0.036, 0.038], [0.54, 2.27, 0.036, 0.038]], { keep: 4, from: 2, n: 9, head: [0.54, 2.27], sides: 11, edge: 1, body: [black, COAT.SHAG], neck: [(x, y) => { const d = (x - 0.36) * 0.55 + (y - 1.44) * 0.83; return d < 0.15 ? shade(black, 0xe9e4da, sat((d - 0.02) * 14)) : skin; }, COAT.HIDE] });
  m.joint('jaw', 'head', 0.6, 2.27).joint('tail1', 'body', -0.45, 1.46);
  const skull = row([[0.46, 2.3, 0, 0], [0.48, 2.305, 0.042, 0.042], [0.55, 2.312, 0.055, 0.052], [0.61, 2.3, 0.046, 0.042], [0.66, 2.285, 0.034, 0.024], [0.75, 2.268, 0.03, 0.015], [0.785, 2.26, 0, 0]]);
  m.loft('head', skull, 9, skin, COAT.PLAIN, { paint: (x) => shade(skin, 0xb57462, (x - 0.62) * 9) });
  m.loft('jaw', row([[0.58, 2.265, 0.034, 0.018], [0.68, 2.25, 0.026, 0.011], [0.75, 2.247, 0, 0]]), 7, 0xb57462);
  m.eyes('head', 0.592, 2.322, wide(skull, 0.592, 2.322) - 0.002, 0.022);
  m.pair((s, sd) => {
    m.joint(`w${sd}`, 'body', 0.18, 1.56, 0.24 * s);
    m.loft(`w${sd}`, [[0.24, 1.5, 0.22 * s, 0.03, 0.08], [0.08, 1.48, 0.335 * s, 0.05, 0.16], [-0.2, 1.42, 0.36 * s, 0.05, 0.17], [-0.42, 1.34, 0.31 * s, 0.03, 0.09], [-0.5, 1.31, 0.29 * s, 0, 0]], 8, 0x1b1818, COAT.SHAG);
    for (const [x, y, l] of [[-0.2, 1.28, 0.26], [-0.32, 1.27, 0.24], [-0.42, 1.29, 0.2]]) m.loft(`w${sd}`, [[x + 0.06, y + 0.05, 0.33 * s, 0.02, 0.04], [x - l * 0.5, y - 0.05, 0.34 * s, 0.03, 0.055], [x - l, y - 0.07, 0.32 * s, 0, 0]], 5, white, COAT.SHAG);
  });
  for (let i = -2; i <= 2; i++) m.loft('tail1', [[-0.44, 1.47, i * 0.05, 0.035, 0.05], [-0.62, 1.53 - Math.abs(i) * 0.03, i * 0.09, 0.05, 0.07], [-0.78, 1.44 - Math.abs(i) * 0.05, i * 0.11, 0, 0]], 6, white, COAT.SHAG);
  legs(m, F, [-0.03, 1.2], [-0.13, 0.66], [0.0, 0.07], 0.15, [[0.1, 0.17], [0.085, 0.115], [0.046, 0.052], [0.031, 0.034], [0.034, 0.036]], { fore: false, as: 'bird', hex: skin, coat: COAT.HIDE, foot: 'none' });
  m.pair((s, sd) => { m.loft(`h${sd}4`, [[-0.04, 0.05, 0.15 * s, 0.03, 0.035], [0.06, 0.04, 0.145 * s, 0.034, 0.034], [0.18, 0.025, 0.14 * s, 0.026, 0.022], [0.24, 0.015, 0.138 * s, 0, 0]], 6, 0xa87c6c); m.loft(`h${sd}4`, [[0.0, 0.04, 0.165 * s, 0.02, 0.03], [0.1, 0.022, 0.21 * s, 0.018, 0.018], [0.14, 0.015, 0.225 * s, 0, 0]], 5, 0xa87c6c); });
  return { model: m, frame: F };
}

/** Chilean flamingo. */
export function flamingo(hex = 0xf29a8b, fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.74, mid: [0, 0.82] }, deep = 0xe0533f, leg = 0xada79c;
  m.joint('body', 'root', 0, 0.82);
  bodied(m, F, [[-0.31, 0.75, 0, 0], [-0.26, 0.765, 0.045, 0.036], [-0.14, 0.8, 0.1, 0.085], [0, 0.835, 0.126, 0.118], [0.12, 0.86, 0.106, 0.105], [0.2, 0.885, 0.058, 0.064], [0.235, 0.895, 0, 0]], [[0.14, 0.87, 0.055, 0.06], [0.23, 0.9, 0.038, 0.041], [0.31, 0.945, 0.03, 0.032], [0.345, 1.03, 0.027, 0.028], [0.315, 1.12, 0.025, 0.026], [0.265, 1.2, 0.024, 0.025], [0.268, 1.29, 0.024, 0.025], [0.315, 1.35, 0.025, 0.026]], { keep: 4, from: 1, n: 11, head: [0.31, 1.345], sides: 9, body: [(_x, _y, _z, _nx, ny) => shade(hex, 0xfbd3c8, sat(-ny) * 0.6), COAT.FEATHER], neck: [hex, COAT.FEATHER] });
  m.joint('tail1', 'body', -0.22, 0.79);
  const skull = row([[0.275, 1.355, 0, 0], [0.29, 1.36, 0.028, 0.03], [0.335, 1.367, 0.037, 0.037], [0.385, 1.356, 0.031, 0.031], [0.4, 1.35, 0.026, 0.026]]);
  m.loft('head', skull, 8, hex, COAT.FEATHER);
  m.loft('head', row([[0.392, 1.352, 0.026, 0.026], [0.44, 1.335, 0.023, 0.024], [0.475, 1.292, 0.02, 0.019], [0.484, 1.25, 0.012, 0.011], [0.482, 1.23, 0, 0]]), 7, 0xf3e3d6, COAT.PLAIN, { paint: (_x, y) => (y < 1.31 ? 0x1f1a1a : 0xf3e3d6) });
  m.eyes('head', 0.365, 1.375, wide(skull, 0.365, 1.375) - 0.001, 0.0105, 0xe8d9a0);
  m.pair((s, sd) => {
    m.joint(`w${sd}`, 'body', 0.1, 0.9, 0.08 * s);
    m.loft(`w${sd}`, [[0.15, 0.89, 0.075 * s, 0.018, 0.05], [0.02, 0.865, 0.12 * s, 0.026, 0.085], [-0.14, 0.82, 0.105 * s, 0.022, 0.07], [-0.28, 0.765, 0.06 * s, 0.012, 0.03], [-0.34, 0.74, 0.045 * s, 0, 0]], 7, hex, COAT.FEATHER, { paint: (x, y) => (x < -0.2 ? 0x2a2020 : y < 0.8 - x * 0.05 ? deep : hex) });
  });
  legs(m, F, [-0.01, 0.76], [-0.07, 0.4], [0.0, 0.03], 0.045, [[0.032, 0.045], [0.017, 0.02], [0.016, 0.018], [0.0095, 0.0105], [0.012, 0.012]], { fore: false, as: 'bird', hex: leg, coat: COAT.PLAIN, foot: 'none', sides: 6, paint: (_x, y) => (y > 0.62 ? hex : Math.abs(y - 0.4) < 0.05 ? 0xd9604f : y < 0.06 ? 0xd9604f : leg) });
  m.pair((s, sd) => m.loft(`h${sd}4`, [[-0.015, 0.02, 0.045 * s, 0.01, 0.012], [0.05, 0.008, 0.045 * s, 0.036, 0.007], [0.075, 0.006, 0.045 * s, 0.03, 0.005]], 6, 0xd9604f));
  return { model: m, frame: F };
}

/** Trumpeter swan. The water line is at y = 0. */
export function swan(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0, mid: [0, 0.08] }, white = 0xf6f4ec;
  m.joint('body', 'root', 0, 0.08);
  bodied(m, F, [[-0.66, 0.24, 0, 0], [-0.58, 0.2, 0.08, 0.05], [-0.38, 0.12, 0.2, 0.14], [-0.05, 0.08, 0.255, 0.17], [0.25, 0.1, 0.21, 0.18], [0.42, 0.15, 0.11, 0.13], [0.48, 0.17, 0, 0]], [[0.3, 0.14, 0.11, 0.13], [0.45, 0.25, 0.068, 0.074], [0.5, 0.4, 0.052, 0.056], [0.475, 0.57, 0.046, 0.049], [0.45, 0.7, 0.044, 0.046], [0.47, 0.8, 0.044, 0.045]], { keep: 4, from: 2, n: 10, head: [0.46, 0.79], sides: 11, body: [white, COAT.FEATHER], neck: [white, COAT.FEATHER] });
  m.joint('tail1', 'body', -0.5, 0.2);
  const skull = row([[0.405, 0.81, 0, 0], [0.425, 0.816, 0.046, 0.046], [0.49, 0.822, 0.057, 0.054], [0.55, 0.806, 0.044, 0.042], [0.58, 0.795, 0.034, 0.033]]), bill = 0x201c1b;
  m.loft('head', skull, 9, white, COAT.FEATHER);
  m.loft('head', row([[0.545, 0.808, 0.046, 0.043], [0.59, 0.79, 0.036, 0.032], [0.66, 0.768, 0.031, 0.02], [0.72, 0.752, 0.024, 0.011], [0.735, 0.75, 0, 0]]), 8, bill);
  m.eyes('head', 0.538, 0.827, 0.04, 0.011, 0x0e0c0c);
  m.pair((s, sd) => {
    m.joint(`w${sd}`, 'body', 0.2, 0.24, 0.12 * s);
    m.loft(`w${sd}`, [[0.27, 0.2, 0.11 * s, 0.04, 0.07], [0.08, 0.24, 0.19 * s, 0.07, 0.13], [-0.22, 0.27, 0.175 * s, 0.065, 0.13], [-0.5, 0.28, 0.1 * s, 0.035, 0.06], [-0.66, 0.29, 0.06 * s, 0, 0]], 9, 0xfbfaf4, COAT.FEATHER);
  });
  return { model: m, frame: F };
}

/** African penguin: a black band across the chest, pink over the eye. */
export function penguin(fine = 1): Breed {
  const m = new Model(fine), F: Frame = { legs: [], tall: 0.08, mid: [0, 0.2] }, k = 1.12, black = 0x222327, S = (r: number[][]) => r.map(([x, y, w, h, d]) => [x * k, y * k, 0, w * k, h * k, (d ?? h) * k] as Ring), j = (n: string, up: string, x: number, y: number, z = 0) => m.joint(n, up, x * k, y * k, z * k);
  j('body', 'root', 0, 0.2); j('n0', 'body', 0, 0.345); j('n1', 'n0', 0.001, 0.39); j('n2', 'n1', 0.002, 0.43); j('n3', 'n2', 0.006, 0.47); j('head', 'n3', 0.01, 0.515); j('tail1', 'body', -0.08, 0.07);
  m.loft([['body', 0], ['body', 3], ['n0', 4], ['n1', 5], ['n2', 6], ['n3', 7], ['head', 8]], S([[-0.012, 0.028, 0, 0], [-0.01, 0.04, 0.066, 0.062], [0, 0.12, 0.106, 0.1, 0.108], [0, 0.24, 0.112, 0.1, 0.112], [0, 0.345, 0.096, 0.086, 0.094], [0.001, 0.39, 0.082, 0.076, 0.080], [0.002, 0.43, 0.068, 0.064, 0.064], [0.006, 0.47, 0.058, 0.056, 0.054], [0.01, 0.515, 0.049, 0.047, 0.045]]), 14, black, COAT.PENGUIN);
  F.thick = [0.094, 0.081, 0.067, 0.057, 0.048].map((t) => t * k);
  const skull = S([[-0.05, 0.54, 0, 0], [-0.038, 0.543, 0.034, 0.038], [0.01, 0.55, 0.054, 0.056], [0.055, 0.542, 0.042, 0.042], [0.082, 0.532, 0.024, 0.024]]);
  m.loft('head', skull, 11, black, COAT.PENGUIN_HEAD);
  m.loft('head', S([[0.074, 0.534, 0.022, 0.024], [0.115, 0.528, 0.014, 0.017], [0.146, 0.516, 0, 0]]), 7, 0x1a1a1c, COAT.WET);
  m.eyes('head', 0.05 * k, 0.562 * k, wide(skull, 0.05 * k, 0.562 * k) - 0.001, 0.0085);
  m.pair((s, sd) => {
    j(`w${sd}`, 'body', 0.0, 0.385, 0.088 * s);
    m.loft(`w${sd}`, [[0.01 * k, 0.385 * k, 0.085 * k * s, 0.03, 0.016], [0.0, 0.3 * k, 0.118 * k * s, 0.036, 0.011], [-0.015 * k, 0.21 * k, 0.13 * k * s, 0.026, 0.008], [-0.022 * k, 0.17 * k, 0.13 * k * s, 0, 0]], 7, black, COAT.WET, { side: [1, 0, 0] });
    j(`h${sd}1`, 'body', -0.005, 0.05, 0.045 * s);
    m.loft(`h${sd}1`, [[-0.02 * k, 0.03 * k, 0.045 * k * s, 0.02, 0.026], [0.03 * k, 0.014 * k, 0.047 * k * s, 0.03, 0.014], [0.075 * k, 0.008 * k, 0.05 * k * s, 0.028, 0.007], [0.085 * k, 0.006 * k, 0.05 * k * s, 0, 0]], 6, 0x2b2828);
  });
  m.loft('tail1', S([[-0.06, 0.07, 0.03, 0.02], [-0.115, 0.03, 0.02, 0.01], [-0.13, 0.018, 0, 0]]), 6, black);
  return { model: m, frame: F };
}

/** Hen, or a rooster with a sickle tail. */
export function chicken(hex = 0xf1ece0, cock = false, fine = 1): Breed {
  const m = new Model(fine), k = cock ? 1.18 : 1, F: Frame = { legs: [], tall: 0.2 * k, mid: [0, 0.23 * k] }, red = 0xcf2f28, yellow = 0xe3a83a, tail = cock ? 0x1f3b34 : shade(hex, 0x2a2018, 0.35), j = (n: string, up: string, x: number, y: number, z = 0) => m.joint(n, up, x * k, y * k, z * k), S = (r: number[][]) => row(r, k);
  j('body', 'root', 0, 0.23);
  const big = (r: number[][]) => r.map((q) => q.map((v) => v * k) as unknown as Row), ruff = 0xc7762c;
  bodied(m, F, big([[-0.17, 0.29, 0, 0], [-0.14, 0.28, 0.042, 0.04], [-0.07, 0.25, 0.08, 0.077], [0.025, 0.235, 0.085, 0.09], [0.1, 0.26, 0.058, 0.074], [0.135, 0.28, 0, 0]]), big([[0.06, 0.28, 0.055, 0.066], [0.105, 0.34, 0.036, 0.042], [0.13, 0.4, 0.027, 0.029]]), { keep: 3, from: 1, n: 6, head: [0.125 * k, 0.4 * k], sides: 10, body: [hex, COAT.FEATHER], neck: [cock ? (_x, y) => shade(hex, ruff, (y / k - 0.27) * 16) : hex, COAT.FEATHER] });
  j('tail1', 'body', -0.1, 0.28);
  const skull = S([[0.095, 0.42, 0, 0], [0.105, 0.422, 0.022, 0.023], [0.138, 0.426, 0.028, 0.028], [0.172, 0.418, 0.018, 0.018]]);
  m.loft('head', skull, 8, cock ? 0xc7762c : hex, COAT.FEATHER);
  spike(m, 'head', [[0.166 * k, 0.418 * k, 0, 0.012 * k], [0.205 * k, 0.406 * k, 0, 0]], yellow, 5);
  const c = cock ? 1.6 : 1, comb: V2[] = [[0.095, 0.02], [0.108, 0.032], [0.118, 0.02], [0.13, 0.038], [0.142, 0.022], [0.154, 0.034], [0.166, 0.012]];
  m.sheet('head', comb.map(([x]): V3 => [x * k, 0.436 * k, 0]), comb.map(([x, h]): V3 => [x * k, (0.44 + h * c) * k, 0]), red);
  m.pair((s) => m.ball('head', 0.163 * k, 0.388 * k, 0.012 * k * s, 0.01 * k, 0.018 * k * c * 0.8, 0.007 * k, 5, red));
  m.eyes('head', 0.15 * k, 0.43 * k, wide(skull, 0.15 * k, 0.43 * k) - 0.001, 0.0055);
  m.pair((s, sd) => { j(`w${sd}`, 'body', 0.05, 0.27, 0.07 * s); m.loft(`w${sd}`, [[0.075 * k, 0.265 * k, 0.068 * k * s, 0.012, 0.03], [0.0, 0.255 * k, 0.09 * k * s, 0.016, 0.05], [-0.08 * k, 0.255 * k, 0.078 * k * s, 0.012, 0.034], [-0.13 * k, 0.26 * k, 0.06 * k * s, 0, 0]], 7, shade(hex, 0x3a2418, cock ? 0.45 : 0.14), COAT.FEATHER); });
  if (cock) for (const [i, z] of [[0, 0], [1, 0.02], [2, -0.02], [3, 0.012], [4, -0.012]]) { const l = 1 - i * 0.12; m.loft('tail1', [[-0.1 * k, 0.29 * k, z * k, 0.012, 0.022], [-0.17 * k * l, (0.29 + 0.13 * l) * k, z * 1.6 * k, 0.012, 0.026], [-0.27 * k * l, (0.29 + 0.14 * l) * k, z * 2.2 * k, 0.01, 0.022], [-0.33 * k * l, (0.29 + 0.03 * l) * k, z * 2.6 * k, 0, 0]], 5, i % 2 ? 0x14524a : tail, COAT.WET); }
  else for (const z of [-0.022, 0, 0.022]) m.loft('tail1', [[-0.11 * k, 0.285 * k, z * k, 0.014, 0.03], [-0.17 * k, 0.345 * k, z * 1.7 * k, 0.012, 0.034], [-0.205 * k, 0.385 * k, z * 2.2 * k, 0, 0]], 5, tail, COAT.FEATHER);
  legs(m, F, [0, 0.2 * k], [-0.03 * k, 0.105 * k], [0.005 * k, 0.018 * k], 0.035 * k, [[0.022, 0.034], [0.014, 0.018], [0.0075, 0.0085], [0.0065, 0.007], [0.007, 0.007]], { fore: false, as: 'bird', hex: yellow, coat: COAT.PLAIN, foot: 'none', sides: 5, paint: (_x, y) => (y > 0.14 * k ? hex : yellow) });
  m.pair((s, sd) => { for (const t of [-0.5, 0, 0.5]) spike(m, `h${sd}4`, [[0.0, 0.012 * k, 0.035 * k * s, 0.006], [0.05 * k * Math.cos(t), 0.005, (0.035 * s + 0.05 * Math.sin(t)) * k, 0.003]], yellow, 4); });
  return { model: m, frame: F };
}
