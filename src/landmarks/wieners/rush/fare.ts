import { Shape } from '../../../world/build/shape';
import { dice, rod } from '../../shows/kit';
import { S } from './light';
import { curve, mixed, Model, type P3 } from './model';

/** A hot dog as one dresses it, close up. It lies along z, 24 cm of bun and a longer sausage; +x is the side of the window, -x that of whoever dresses it. Metres. */
const { sin, cos, abs, sqrt, max, PI } = Math, cm = 0.01;
/** Rounds the ends off: 1 in the middle, less toward `l`. */
const round = (z: number, l: number, r: number) => sqrt(max(0.0, 1 - (max(0, abs(z) - (l - r)) / r) ** 2));

/** Bun with poppy seeds, open at the top, and the sausage in it with the marks of the fire. */
export function bun(): Model {
  const m = new Model(), L = 0.122, r = dice(23);
  // Outline across: from the slit over the near lip, round the bottom, over the far lip and back.
  const near = [[0, 1.5], [-1.0, 1.7], [-1.75, 2.35], [-2.45, 3.1], [-3.0, 3.35], [-3.55, 3.02], [-3.85, 2.2], [-3.65, 1.2], [-2.9, 0.38], [-1.5, 0.03], [0, 0]], ring = curve([...near, ...near.slice(0, -1).reverse().map(([x, y]) => [-x, y])]);
  const at = (u: number, v: number): P3 => { const z = -L * cos(u * PI), k = round(z, L, 0.042), [x, y] = ring(v); return [x * cm * (0.25 + 0.75 * k), (1.7 + (y - 1.7) * (0.3 + 0.7 * k)) * cm, z]; };
  m.sheet(22, 40, at, (u, v) => {
    const f = abs(v - 0.5) * 2, z = abs(-cos(u * PI)); // 1 in the slit, 0 at the bottom
    return f > 0.655 ? mixed(0xf6e2b2, 0xfaecc6, (f - 0.655) * 5) : f > 0.60 ? mixed(0xe9b061, 0xf6e2b2, (f - 0.60) / 0.055) : f > 0.36 ? mixed(0xb87330, 0xe9b061, ((f - 0.36) / 0.24) ** 1.6) : mixed(mixed(0x8f5420, 0xb87330, f / 0.36), 0xa5642a, max(0, z - 0.75) * 1.6);
  }, S.BREAD);
  const s = new Shape();
  for (let i = 0; i < 88; i++) { const u = 0.1 + 0.8 * r(), v = r() < 0.72 ? 0.17 + 0.17 * r() : 0.66 + 0.16 * r(), p = at(u, v), q = at(u, 0.5), n = [p[0] - q[0] * 0.2, p[1] - 0.017, 0]; const l = Math.hypot(n[0], n[1]) || 1; s.ball(p[0] + (n[0] / l) * 0.0006, p[1] + (n[1] / l) * 0.0006, p[2], 0.0013, 0.0011, 0.0016, 4, 0x2a2a30); }
  m.shape(s);
  // The sausage.
  const R = 1.34 * cm, l = 0.144;
  m.sheet(26, 14, (u, v) => { const z = -l * cos(u * PI), k = round(z, l, 0.017), a = v * 2 * PI; return [cos(a) * R * k, (2.82 + 2.4 * (z / l) ** 4 * 0.35) * cm + sin(a) * R * k, z]; }, (u, v) => {
    const z = -l * cos(u * PI), t = z * 34 + 0.35 * sin(v * 2 * PI), f = t - Math.floor(t), top = sin(v * 2 * PI);
    return top > 0.1 && f < 0.24 && abs(z) < 0.125 ? 0x5b1f10 : mixed(0xb5452a, 0x7a2413, max(0, abs(z) / l - 0.86) * 7 + (top < 0 ? 0.35 : 0));
  }, S.WET, true);
  const e = new Shape();
  for (const q of [1, -1]) for (const a of [0.7, -0.7]) e.beam([sin(a) * 0.009, 3.55 * cm, q * 0.139], [-sin(a) * 0.007, 4.12 * cm, q * 0.118], 0.0021, 0x4a170b);
  return m.shape(e);
}

const Y = 4.16 * cm;
/** How far beside the middle the zigzag goes, and how high the sausage is there. */
const zig = (z: number): P3 => { const x = 0.0088 * sin(z * 152); return [x, Y - (x * x) / 0.03 + 0.0012 + 0.35 * cm * (z / 0.144) ** 4 * 2.4, z]; };
/** The seven toppings, each with a place and a shape of its own, so that one can tell them apart without the colours. */
export const TOPPING: readonly (() => Model)[] = [
  // Mustard: a line, from one end to the other.
  () => { const n = 72, s = new Shape(); s.tube(Array.from({ length: n + 1 }, (_, i) => zig(-0.112 + (0.224 * i) / n)), Array.from({ length: n + 1 }, (_, i) => 0.0034 * (0.75 + 0.25 * sin(i * 1.9)) * (i === 0 || i === n ? 0.6 : 1)), 6, 0xf6bd10, S.WET); return new Model().shape(s); },
  // Relish: lumps that glow, along the far side of the sausage.
  () => { const s = new Shape(), r = dice(5); for (let i = 0; i < 40; i++) { const z = -0.104 + (0.208 * (i + r() * 0.8)) / 40, a = 0.0034 + r() * 0.0024; s.ball(0.0112 + (r() - 0.5) * 0.008, Y - 0.0022 + r() * 0.0035, z, a, a * 0.8, a * 1.15, 5, r() < 0.3 ? 0x3ee56a : r() < 0.5 ? 0x12a83c : 0x1fd052, S.NEON); } return new Model().shape(s); },
  // Onion: small cubes all over.
  () => { const s = new Shape(), r = dice(11); for (let i = 0; i < 44; i++) { const z = -0.108 + (0.216 * (i + r())) / 44, x = -0.009 + r() * 0.017, h = 0.0042 + r() * 0.0022; s.at(x, Y + 0.0028 - (x * x) / 0.05 + r() * 0.0025, z, r() * 3); s.box(0, 0, 0, h * 1.15, h * 0.8, h, r() < 0.35 ? 0xe9f0d8 : 0xfffdf4, S.WET, 'b'); } s.at(0, 0, 0); return new Model().shape(s); },
  // Tomato: two halves of a slice that stand behind the sausage.
  () => {
    const m = new Model();
    for (const z0 of [-0.055, 0.055]) {
      const R = 0.0305, b = [0.019, 2.95 * cm], t = 0.0036, tip = 0.30, put = (d: number, a: number, q: number): P3 => { const h = sin(a) * d * R, y = b[1] + h * cos(tip) - q * sin(tip); return [b[0] + h * sin(tip) + q * cos(tip), y, z0 + cos(a) * d * R]; };
      const pulp = (u: number, v: number) => { const f = (v * 4) % 1; return u > 0.9 ? 0xc42a1c : u > 0.35 && u < 0.8 && f > 0.2 && f < 0.8 ? 0xf0704a : 0xe2452e; };
      m.sheet(5, 14, (u, v) => put(0.05 + 0.95 * u, v * PI, -t), pulp, S.WET); m.sheet(5, 14, (u, v) => put(0.05 + 0.95 * u, v * PI, t), pulp, S.WET, true); m.sheet(1, 14, (u, v) => put(1, v * PI, -t + 2 * t * u), 0xb81f16, S.WET);
      const s = new Shape(), r = dice(z0 > 0 ? 3 : 4); for (let i = 0; i < 9; i++) { const p = put(0.42 + 0.3 * r(), (i + 0.5) * (PI / 9), -t - 0.0004); s.ball(p[0], p[1], p[2], 0.0012, 0.0019, 0.0013, 4, 0xf6dc9a, S.WET); } m.shape(s);
    }
    return m;
  },
  // Pickle: one long spear on the near side, pale where it was cut.
  () => {
    const m = new Model(), L = 0.112, o = [[-1.15, 0.05], [-0.25, 1.05], [0.75, 0.15], [0.35, -0.7], [-0.6, -0.75], [-1.15, 0.05]], ring = curve(o);
    m.sheet(16, 20, (u, v) => { const z = -L * cos(u * PI), k = 0.35 + 0.65 * round(z, L, 0.03), p = ring(v); return [(-1.75 + p[0] * 0.92 * k) * cm, (3.72 + p[1] * 0.92 * k + 0.25 * (z / L) ** 2) * cm, z]; }, (u, v) => (v < 0.42 ? (v > 0.04 && v < 0.38 ? mixed(0xc9d67a, 0xaec25a, abs(v - 0.2) * 5) : 0x7f9a3a) : mixed(0x4d6b22, 0x64832c, 0.5 + 0.5 * sin(u * 60 + v * 20))), S.WET);
    const s = new Shape(), r = dice(8); for (let i = 0; i < 16; i++) s.ball((-2.42 + r() * 0.35) * cm, (4.05 + r() * 0.25) * cm, -0.09 + 0.18 * ((i + r()) / 16), 0.0009, 0.0011, 0.0019, 4, 0xeef0c0, S.WET);
    return m.shape(s);
  },
  // Sport peppers: two, short and crooked, across the top.
  () => {
    const m = new Model();
    for (const [z0, a] of [[-0.058, 0.55], [0.05, -0.5]] as const) {
      const p = curve([[-1.7, 0.1, 0], [-1.1, 0.35, 0.1], [0, 0.45, 0.1], [1.1, 0.3, -0.1], [2.0, 0, -0.5]]), w = curve([[0.42], [0.82], [0.88], [0.66], [0.16]]), c = cos(a), q = sin(a);
      const at = (u: number, v: number): P3 => { const b = p(u), r = max(0.02, w(u)[0]), z = b[0] * 0.98, x = b[2] + cos(v * 2 * PI) * r, y = b[1] + sin(v * 2 * PI) * r; return [(x * c + z * q) * cm - 0.001, Y + (0.75 + y) * cm, z0 + (z * c - x * q) * cm]; };
      m.sheet(13, 9, at, (u) => mixed(0xd3da4a, 0x9fbb30, u * 1.2), S.WET);
      const s = new Shape(), e = at(0, 0.25); rod(s, [e, [e[0] - 0.002 * q, e[1] + 0.003, e[2] - 0.008 * c], [e[0] - 0.004 * q, e[1] + 0.007, e[2] - 0.012 * c]], 0.0011, 0x6f7d2c, 0, 5); m.shape(s);
    }
    return m;
  },
  // Celery salt: a shake over everything, coarse enough to be seen on a phone. It lies on the sausage, on the pickle, on the slices behind and on the far lip of the bun.
  () => {
    const s = new Shape(), r = dice(17), tones = [0xfffdf0, 0xfffdf0, 0xf2ecd2, 0xa8a45e];
    for (let i = 0; i < 96; i++) {
      const z = -0.112 + 0.224 * ((i + r()) / 96), k = i % 4, x = k === 0 ? 0.013 + r() * 0.012 : k === 1 ? -0.025 + r() * 0.011 : -0.012 + r() * 0.024, e = 0.0019 + r() * 0.0015, y = k === 0 ? 4.5 * cm + r() * 0.012 : k === 1 ? 4.62 * cm + r() * 0.001 : Y + 0.0058 - (x * x) / 0.05 + r() * 0.004;
      s.at(x, y, z, r() * 3); s.box(0, 0, 0, e * 1.4, e * 1.1, e * 1.4, tones[Math.floor(r() * 4)], S.WET, 'b');
    }
    s.at(0, 0, 0); return new Model().shape(s);
  },
];
