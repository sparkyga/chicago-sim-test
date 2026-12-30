import { apart } from './apart';
import type { Pack } from '../format';
import { CURB_H } from '../classes';
import { inRing } from '../collision';
import { packIndex, u32 } from './mesh';
import { Laid, buildGround, type HeightGrid } from './ground';
import { POLE, drawPole, dressBacks, hangWires, tall, type Poles } from './alleys';
import { houseTrim } from './houseTrim';
import type { Paths } from './leads';
import { ARM } from './legs';
import { Shape, type ShapeGeo } from './shape';
import { THINGS, drawThing, type Worded } from './street';

export const P = { LAMP: 0, SIGNAL: 1, STOP: 2, BENCH: 3, BUS: 4, HYDRANT: 5, DIVVY: 6, BIKERACK: 7, BIN: 8, COLUMN: 9, SHELTER: 10, FLAG: 11, BUOY: 12, PIER: 13, MAILBOX: 14, POLE, ...THINGS } as const;
const STEEL = 0x77716a, DARK = 0x3f4645, WOOD = 0x9a7754, TIE = 0x6a5a4c, RAIL = 0x9c9791, GIRDER = 0x857a69;

/** With where the corners of every piece of street furniture and of what belongs to every house begin, and where the last one ends. */
export interface PropGeo extends ShapeGeo { items: Uint32Array; houses: Uint32Array; /** The index begins with so many numbers that are only for a block far away, and ends with so many only for one close by, so many tiny ones, and words, which a phone does without. */ far: number; near: number; tiny: number; words: number }

/** Things near the ground that stop a walker: x, z, radius, bottom, top. */
export type Posts = number[];

/** `steps` gets x, z, angle, ground, height of the landing and number of risers of every flight up to a front door; `doors` gets x, z, angle and
 *  the metres one walks straight out of every door, of houses and of shops; `pads` the floors of porches: x, z, angle, from and to along it, from
 *  and to beside it, bottom and top. */
export function buildProps(p: Pack, size: number, H: HeightGrid, posts: Posts, steps: number[], doors: number[] = [], pads: number[] = [], feet: number[] = [], laid = new Laid(buildGround(p, size, null), p.a.gi?.length ?? 0, H), paths: Paths = []): PropGeo {
  const a = p.a, S = new Shape(), L = { far: u32(1000), main: S.idx, near: u32(4000), tiny: u32(4000), words: u32(4000) }, items = new Uint32Array((a.px?.length ?? 0) + 1), houses = new Uint32Array((a.bstyle?.length ?? 0) + 1);
  S.twoSided = true;
  if (a.px) furniture(a, size, H, S, posts, items, L, pads);
  if (a.txy) tracks(a, size, S, H);
  if (a.dek) railings(a, size, S);
  if (a.bstyle) houseTrim(a, size, S, H, posts, steps, doors, pads, laid, paths, houses, feet, L.near, L.words);
  hangWires(a, size, S, H, L); dressBacks(a, size, S, H, posts, L);
  const idx = new Uint32Array(L.far.n + L.main.n + L.near.n + L.tiny.n + L.words.n); let n = 0; for (const l of [L.far, L.main, L.near, L.tiny, L.words]) { idx.set(l.done(), n); n += l.n; }
  const g = { ...S.done(), idx: packIndex(idx, S.v) }; apart(g);
  return { ...g, items, houses, far: L.far.n, near: L.near.n, tiny: L.tiny.n, words: L.words.n };
}

/** The four letters on a stop sign as bars: middle to the right and up, half width and half height. */
const STOP_BARS: number[][] = [[0, [[0, 0.1, 0.055, 0.018], [0, 0, 0.055, 0.018], [0, -0.1, 0.055, 0.018], [-0.055, 0.05, 0.018, 0.05], [0.055, -0.05, 0.018, 0.05]]], [1, [[0, 0.1, 0.065, 0.018], [0, -0.01, 0.018, 0.108]]], [2, [[0, 0.1, 0.055, 0.018], [0, -0.1, 0.055, 0.018], [-0.055, 0, 0.018, 0.1], [0.055, 0, 0.018, 0.1]]], [3, [[-0.055, 0, 0.018, 0.118], [0, 0.1, 0.055, 0.018], [0, -0.005, 0.055, 0.018], [0.055, 0.048, 0.018, 0.05]]]]
  .flatMap(([i, bars]) => (bars as number[][]).map(([u, v, w, h]) => [((i as number) - 1.5) * 0.163 + u, v, w, h]));
/** Variants of lamps: a short and a tall one, an arm on top of a signal mast, and the tall one with two arms in the middle of an expressway. */
export const LAMPS: [number, number, number][] = [[0, 7.4, 1.6], [0, 9.2, 2.4], [6.2, 8.9, 2.2], [0.8, 12.5, 3]];

function furniture(a: Pack['a'], size: number, H: HeightGrid, S: Shape, posts: Posts, items: Uint32Array, L: Worded, pads: number[]) {
  const q = size / 65535, cls = a.cls as Uint8Array | undefined, low = (x: number, z: number) => { const c = cls?.[Math.min(511, Math.floor(z * 2)) * 512 + Math.min(511, Math.floor(x * 2))] ?? 0; return c === 1 || c === 2; };
  for (let i = 0; i < a.px.length; i++) {
    items[i] = S.v;
    const x = a.px[i] * q, z = a.py[i] * q, ang = (a.pa[i] / 256) * Math.PI * 2, v = a.pv[i], t = a.pt[i], h0 = a.ph ? a.ph[i] : -32768, y = h0 > -32768 ? h0 * 0.01 : H.at(x, z) + (low(x, z) ? 0 : 0.12), cs = Math.cos(ang), sn = Math.sin(ang);
    /** Something solid at a spot of the thing's own frame. */
    const solid = (u: number, w: number, r: number, h: number) => posts.push(x + u * cs + w * sn, z - u * sn + w * cs, r, y, y + h);
    S.at(x, y, z, ang);
    switch (t) {
      case P.LAMP: {
        const [y0, h, r] = LAMPS[v] ?? LAMPS[0];
        S.cyl(0, 0, y0, h, v === 3 ? 0.15 : v === 2 ? 0.08 : 0.11, v === 3 ? 0.08 : 0.06, 6, DARK, 0, false);
        if (v < 2) { S.idx = L.near; S.cyl(0, 0, 0, 0.5, 0.19, 0.15, 6, DARK, 0, false); S.idx = L.main; }
        for (const d of v === 3 ? [1, -1] : [1]) {
          S.beam([0, h - 0.5, 0], [d * r, h, 0], 0.07, DARK);
          S.box(d * (r + 0.25), h, 0, 0.75, 0.13, 0.28, 0x8b8f8d, 0, 'b');
          const [e, f] = d > 0 ? [r - 0.1, r + 0.6] : [-r - 0.6, 0.1 - r];
          S.quad([e, h - 0.07, -0.13], [f, h - 0.07, -0.13], [f, h - 0.07, 0.13], [e, h - 0.07, 0.13], 0xfff2d8, 1);
        }
        if (v < 2) posts.push(x, z, 0.14, y, y + h);
        break;
      }
      case P.SIGNAL: {
        S.cyl(0, 0, 0, 6.3, 0.12, 0.09, 6, DARK, 0, false);
        S.idx = L.near; S.cyl(0, 0, 0, 0.35, 0.2, 0.18, 6, DARK); S.idx = L.main;
        S.beam([0, 5.9, 0], [3.7, 6.2, 3.7], 0.09, DARK);
        // Heads at the end of the arm and on the pole, and the walking man below. The red number is the program of the light, the green one the lamp.
        const f = ang + Math.PI / 4, lamp = (k: number) => (v << 16) | (k << 8);
        for (const [lx, ly] of [[3.6, 5.75], [0.12, 3.6]] as const) {
          S.at(x + lx * cs + lx * sn, y + ly, z - lx * sn + lx * cs, f);
          S.box(0, 0, 0, 0.24, 1.02, 0.34, 0x20211f);
          for (let k = 0; k < 3; k++) { S.disc(0.125, 0.32 - k * 0.32, 0, 0.12, 8, lamp(k), 14); S.idx = L.near; S.box(0.19, 0.45 - k * 0.32, 0, 0.14, 0.02, 0.28, 0x20211f); S.idx = L.main; }
        }
        S.at(x + 0.1 * cs + 0.1 * sn, y + 2.45, z - 0.1 * sn + 0.1 * cs, f);
        S.box(0, 0, 0, 0.2, 0.42, 0.42, 0x20211f);
        S.quad([0.106, -0.18, 0.18], [0.106, -0.18, -0.18], [0.106, 0.18, -0.18], [0.106, 0.18, 0.18], 0x0d0e0d);
        // The whole face is one sheet; the shader draws who is on it. Green says how high (100 to 200), blue how far to the right.
        { const k = S.v, c = (up: number, right: number) => S.put(0.113, up ? 0.165 : -0.165, right ? -0.165 : 0.165, 1, 0, 0, (v << 16) | ((up ? 200 : 100) << 8) | (right ? 255 : 0), 14); c(0, 0); c(0, 1); c(1, 1); c(1, 0); S.idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
        posts.push(x, z, 0.15, y, y + 6);
        break;
      }
      case P.STOP:
        S.cyl(0, 0, 0, 3.16, 0.035, 0.035, 4, 0x9aa09f, 0, false); // up to the names of the streets
        S.disc(0.05, 2.25, 0, 0.42, 8, 0xf3f1ea, 0, 1, Math.PI / 8);
        S.disc(0.06, 2.25, 0, 0.385, 8, 0xc01722, 0, 1, Math.PI / 8);
        S.idx = L.near; STOP_BARS.forEach(([u, v, hu, hv]) => S.quad([0.064, 2.25 + v - hv, -u + hu], [0.064, 2.25 + v - hv, -u - hu], [0.064, 2.25 + v + hv, -u - hu], [0.064, 2.25 + v + hv, -u + hu], 0xf6f4ee)); S.idx = L.main;
        S.disc(0.03, 2.25, 0, 0.42, 8, 0x9ba09f, 0, -1, Math.PI / 8);
        break;
      case P.BENCH: drawBench(S, L); for (const k of [-0.55, 0, 0.55]) solid(0, k, 0.24, 0.48); break;
      case P.BUS:
        S.cyl(0, 0, 0, 2.9, 0.035, 0.035, 4, 0x9aa09f, 0, false);
        S.box(0, 2.5, 0, 0.04, 0.7, 0.42, 0x1f5fa8);
        S.box(0, 2.22, 0, 0.05, 0.1, 0.42, 0xf4f1ea);
        if (v) {
          const g = v === 2 ? -1 : 1, X = x + sn * 2.6 * g, Z = z + cs * 2.6 * g; // the shelter stands to one side of the pole, the poster at its far end
          S.at(X, y, Z, ang);
          S.box(0, 2.45, 0, 1.5, 0.12, 4, 0x2e3436);
          for (const k of [-1.9, 1.9]) for (const u of [-0.65, 0.65]) S.box(u, 1.2, k, 0.1, 2.4, 0.1, 0x2e3436, 0, 'tb');
          S.quad([-0.7, 0.3, 1.85], [-0.7, 0.3, -1.85], [-0.7, 2.2, -1.85], [-0.7, 2.2, 1.85], 0x9fb9c0, 9, true);
          S.quad([-0.6, 0.3, -1.93 * g], [0.6, 0.3, -1.93 * g], [0.6, 2.2, -1.93 * g], [-0.6, 2.2, -1.93 * g], 0x9fb9c0, 9, true);
          S.idx = L.near; // the seat and the poster
          S.box(-0.35, 0.5, -0.3 * g, 0.4, 0.06, 2.4, 0x5b5f5f);
          for (const k of [-1.2, 0.6]) S.box(-0.35, 0.24, k * g, 0.08, 0.48, 0.08, 0x2e3436, 0, 'tb');
          // A plain poster in the light box, both sides.
          S.box(0.0, 1.3, 1.95 * g, 1.2, 1.7, 0.08, 0x2e3436);
          S.box(0.0, 1.55, 1.95 * g, 1.08, 1.06, 0.1, 0x4f7d5a, 8);
          S.box(0.0, 0.76, 1.95 * g, 1.08, 0.44, 0.1, 0xa89868, 8);
          S.box(0.0, 1.72, 1.95 * g, 0.5, 0.34, 0.12, 0xa89868, 8); S.idx = L.main;
          for (let k = -1.9; k < 2; k += 0.38) solid(-0.68, (2.6 + k) * g, 0.1, 2.4);
          for (const u of [-0.45, -0.15, 0.15, 0.45]) solid(u, (2.6 + 1.95) * g, 0.12, 2.2);
        }
        break;
      case P.HYDRANT:
        S.idx = L.near;
        S.cyl(0, 0, 0, 0.55, 0.13, 0.12, 7, 0xb3372b);
        S.cyl(0, 0, 0.55, 0.72, 0.13, 0.03, 7, 0xb3372b);
        S.cyl(0, 0, 0, 0.07, 0.19, 0.19, 7, 0x8f2c23);
        S.box(0, 0.42, 0, 0.16, 0.14, 0.42, 0xd9d4c8); S.idx = L.main;
        solid(0, 0, 0.16, 0.72);
        break;
      case P.DIVVY: {
        // Above 63 it stands in the parking lane, with posts at its ends.
        const lane = v > 63, n = Math.max(6, Math.min(16, v & 63));
        S.box(0, 0.04, 0, 0.9, 0.08, n * 0.9, 0x5d6264, 0, 'b');
        for (let k = 0; k < n; k++) {
          const w = (k - (n - 1) / 2) * 0.9;
          S.idx = L.near; S.box(-0.3, 0.45, w, 0.16, 0.8, 0.14, 0x4b5154, 0, 'b'); S.idx = L.main;
          if ((k * 7 + i) % 4) { S.idx = L.near; bike(S, 0.55, w); S.idx = L.main; solid(0.55, w, 0.3, 1); }
        }
        S.box(-0.2, 1.2, (n / 2) * 0.9 + 0.5, 0.4, 2.4, 0.6, 0x41b6e6, 0, 'b');
        solid(-0.2, (n / 2) * 0.9 + 0.5, 0.32, 2.4);
        if (lane) for (const w of [-(n / 2) * 0.9 - 0.7, (n / 2) * 0.9 + 1.1]) for (const u of [0.1, 1.3]) { S.cyl(u, w, 0, 0.95, 0.05, 0.05, 6, 0xeeeae0); S.cyl(u, w, 0.6, 0.78, 0.056, 0.056, 6, 0xd9542b, 0, false); }
        break;
      }
      case P.BIKERACK:
        S.idx = L.near; S.beam([0, 0, -0.35], [0, 0.85, -0.3], 0.05, 0x55595a); S.beam([0, 0.85, -0.3], [0, 0.85, 0.3], 0.05, 0x55595a); S.beam([0, 0.85, 0.3], [0, 0, 0.35], 0.05, 0x55595a); S.idx = L.main;
        if (i % 5 < 2) { S.idx = L.near; S.at(x + sn * 0.05 + 0.12 * cs, y - 0.02, z + cs * 0.05 - 0.12 * sn, ang + Math.PI / 2); bike(S, 0, 0, [0x7d3b34, 0x3f5d4a, 0x2d3a55, 0x9a8a55, 0x55595a][(i * 7) % 5]); S.idx = L.main; }
        solid(0, 0, 0.3, 0.9);
        break;
      case P.BIN: S.idx = L.near; S.cyl(0, 0, 0, 0.95, 0.28, 0.32, 8, 0x37423d, 0, false); S.cyl(0, 0, 0.9, 1.0, 0.33, 0.33, 8, 0x2a332f); S.idx = L.main; solid(0, 0, 0.32, 1); break;
      case P.MAILBOX: {
        drawMailbox(S);
        solid(0, 0, 0.3, 1.25);
        break;
      }
      case P.COLUMN:
        S.box(0, v / 20, 0, 0.42, v / 10, 0.14, STEEL, 0, 'tb'); S.box(0, v / 20, 0, 0.14, v / 10, 0.36, STEEL, 0, 'tb');
        S.box(0, 0.15, 0, 0.7, 0.3, 0.7, 0xb0aaa0, 0, 'b');
        posts.push(x, z, 0.3, y, y + v / 10);
        break;
      case P.POLE: { const id = (a as unknown as { poles: Poles }).poles.who.get(a.px[i] * 65536 + a.py[i]) ?? i; drawPole(S, v, id, L); posts.push(x, z, 0.17, y, y + tall(id)); break; }
      case P.PIER:
        S.cyl(0, 0, -0.3, v / 10 + 0.4, 0.5, 0.5, 9, 0xb9b4a9, 0, false);
        posts.push(x, z, 0.52, y, y + v / 10);
        break;
      default:
        if (t >= THINGS.PAY) drawThing(S, t, v, i, L, (u, w) => H.at(x + u * cs + w * sn, z - u * sn + w * cs) - H.at(x, z), solid, (u0, u1, w0, w1, top) => pads.push(x, z, ang, u0, u1, w0, w1, y - 0.3, y + top));
    }
  }
  items[a.px.length] = S.v;
}

/** A blue mailbox, its flap toward local x. */
export function drawMailbox(S: Shape) {
  const c = 0x24508f, d = 0x1b3f73;
  for (const u of [-0.2, 0.2]) for (const w of [-0.2, 0.2]) S.box(u, 0.08, w, 0.06, 0.16, 0.06, d, 0, 'tb');
  S.box(0, 0.6, 0, 0.52, 0.9, 0.5, c, 0, 't');
  for (let k = 0; k < 5; k++) { // the round top
    const e = (j: number, w: number) => [Math.cos((j / 5) * Math.PI) * 0.26, 1.05 + Math.sin((j / 5) * Math.PI) * 0.24, w], m = [0, 1.05, 0.25], o = [0, 1.05, -0.25];
    S.quad(e(k, 0.25), e(k, -0.25), e(k + 1, -0.25), e(k + 1, 0.25), c); S.quad(m, e(k, 0.25), e(k + 1, 0.25), m, c); S.quad(o, e(k + 1, -0.25), e(k, -0.25), o, c);
  }
  S.box(0.262, 1.0, 0, 0.02, 0.2, 0.4, d, 0, 'k'); S.box(0.28, 1.08, 0, 0.03, 0.03, 0.24, 0xb9bdc0);
  S.box(0.262, 0.62, 0, 0.012, 0.14, 0.3, 0xe9e6de, 0, 'k');
}

/** A bench with its seat 0.48 m high, looking along local x. */
export function drawBench(S: Shape, L?: Worded) {
  S.box(0.05, 0.45, 0, 0.45, 0.06, 1.7, WOOD);
  S.box(-0.2, 0.72, 0, 0.06, 0.36, 1.7, WOOD);
  if (L) S.idx = L.near;
  for (const k of [-0.7, 0.7]) S.box(0, 0.22, k, 0.42, 0.44, 0.06, DARK, 0, 'b');
  if (L) S.idx = L.main;
}

/** A parked bicycle, 1.6 m long, along local x. */
function bike(S: Shape, x: number, z: number, f = 0x5fc3ea) {
  for (const k of [-0.5, 0.5]) for (const d of [1, -1]) {
    // Two discs, tyre and spokes, seen from the side.
    for (const [r, h, e] of [[0.33, 0x26282a, 0.012], [0.27, 0x9ba1a3, 0.016]] as const) { const p = (i: number) => [x + k + Math.cos((i / 8) * 6.2832) * r, 0.34 + Math.sin((i / 8) * 6.2832) * r, z + d * e]; for (let i = 1; i < 7; i += 2) { const q = [p(0), p(i), p(i + 1), p(i + 2)]; if (d < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], h); } }
  }
  S.beam([x - 0.5, 0.36, z], [x + 0.05, 0.38, z], 0.045, f); S.beam([x + 0.05, 0.38, z], [x + 0.4, 0.85, z], 0.06, f); S.beam([x - 0.1, 0.36, z], [x - 0.2, 0.95, z], 0.045, f); S.beam([x - 0.17, 0.8, z], [x + 0.38, 0.86, z], 0.04, f); S.beam([x + 0.5, 0.34, z], [x + 0.38, 1.02, z], 0.045, f);
  S.box(x - 0.22, 0.97, z, 0.24, 0.07, 0.14, 0x26282a); S.box(x + 0.36, 1.04, z, 0.05, 0.04, 0.5, 0x26282a);
}

/** Rail lines: rails and ties, plus girders where the line is raised. */
function tracks(a: Pack['a'], size: number, S: Shape, H: HeightGrid) {
  const { t0, txy, tz, tf } = a, legs: number[] = [], bare = (a as unknown as { bare?: Float32Array[] }).bare;
  // The heights are those of the survey, and the ballast is drawn a curb higher: on the ground, ties lie on top of it.
  const top = (i: number, l: number) => { const y = tz[i] * 0.01; return tf[i] & 1 || (i > t0[l] && tf[i - 1] & 1) ? y : Math.max(y, H.at(size / 2 + txy[i * 2] * 0.01, size / 2 + txy[i * 2 + 1] * 0.01) + CURB_H + 0.17); };
  S.at(size / 2, 0, size / 2);
  for (let i = 0; i < (a.pt?.length ?? 0); i++) if (a.pt[i] === P.COLUMN) legs.push((a.px[i] / 65535 - 0.5) * size, (a.py[i] / 65535 - 0.5) * size);
  const near = new Map<number, number>(), own = (k: number) => { let d = near.get(k); if (d !== undefined) return d; d = 99; for (let l = 0; l + 1 < t0.length; l++) for (let i = t0[l]; i + 1 < t0[l + 1]; i++) if (tf[i] & 1) { const px = txy[i * 2] * 0.01, pz = txy[i * 2 + 1] * 0.01, ex = txy[i * 2 + 2] * 0.01 - px, ez = txy[i * 2 + 3] * 0.01 - pz, s = Math.max(0, Math.min(1, ((legs[k] - px) * ex + (legs[k + 1] - pz) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(legs[k] - px - ex * s, legs[k + 1] - pz - ez * s)); } near.set(k, d); return d; };
  // Walls of the banks beside the tracks, where the ties end: they would look through.
  const walls: number[][] = []; for (let i = 0; i < (a.dek?.length ?? 0); i++) if (a.dek[i] === 5) walls.push([0, 1, 2, 3].map((n) => (a.dex[i * 4 + n] / 65535 - 0.5) * size));
  const room = (x: number, z: number, nx: number, nz: number, W: number[][]) => { let d = 1.32; for (const [ax, az, bx, bz] of W) { const ex = bx - ax, ez = bz - az, q = nx * ez - nz * ex; if (Math.abs(q) < 1e-6) continue; const t = ((ax - x) * ez - (az - z) * ex) / q, s = ((ax - x) * nz - (az - z) * nx) / q; const e = 0.4 / Math.hypot(ex, ez); if (t > 0 && t < d + 0.3 && s >= -e && s <= 1 + e) d = t - 0.3; } return Math.max(0.8, d); }; // as far as the wall is thick, and not shorter than the rails need
  for (let l = 0; l + 1 < t0.length; l++) {
    let run = 0.4, beam = 3, rib = 0.5;
    const laid: number[] = []; // middles of the cross-beams
    for (let i = t0[l]; i + 1 < t0[l + 1]; i++) {
      const ax = txy[i * 2] * 0.01, az = txy[i * 2 + 1] * 0.01, ay = top(i, l), bx = txy[i * 2 + 2] * 0.01, bz = txy[i * 2 + 3] * 0.01, by = top(i + 1, l);
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      if (L < 0.05) continue;
      const ux = dx / L, uz = dz / L, nx = -uz, nz = ux, up = tf[i] & 1, metra = tf[i] & 2;
      const at = (t: number, o: number, y: number) => [ax + ux * t + nx * o, ay + ((by - ay) * t) / L + y, az + uz * t + nz * o];
      for (const o of metra ? [-0.72, 0.72] : [-0.72, 0.72, 1.35]) {
        const w = 0.045, y = o > 1 ? 0.12 : 0;
        S.quad(at(0, o + w, y), at(L, o + w, y), at(L, o - w, y), at(0, o - w, y), RAIL);
        S.quad(at(0, o + w, y - 0.16), at(L, o + w, y - 0.16), at(L, o + w, y), at(0, o + w, y), 0x7a5d49);
        S.quad(at(L, o - w, y - 0.16), at(0, o - w, y - 0.16), at(0, o - w, y), at(L, o - w, y), 0x7a5d49);
      }
      const gap = up ? 0.86 : 0.8, hw = 0.2, hl = 1.32, W = up ? [] : walls.filter(([cx, cz, ex, ez]) => Math.min(cx, ex) < Math.max(ax, bx) + 2 && Math.max(cx, ex) > Math.min(ax, bx) - 2 && Math.min(cz, ez) < Math.max(az, bz) + 2 && Math.max(cz, ez) > Math.min(az, bz) - 2);
      for (; run < L; run += gap) {
        const y = -0.15, [r, l] = W.length ? [room(ax + ux * run, az + uz * run, nx, nz, W), room(ax + ux * run, az + uz * run, -nx, -nz, W)] : [hl, hl];
        S.quad(at(run - hw, r, y), at(run + hw, r, y), at(run + hw, -l, y), at(run - hw, -l, y), TIE);
        if (!up) continue;
        S.quad(at(run + hw, hl, y - 0.2), at(run + hw, -hl, y - 0.2), at(run + hw, -hl, y), at(run + hw, hl, y), TIE);
        S.quad(at(run - hw, -hl, y - 0.2), at(run - hw, hl, y - 0.2), at(run - hw, hl, y), at(run - hw, -hl, y), TIE);
        S.quad(at(run - hw, -hl, y - 0.2), at(run + hw, -hl, y - 0.2), at(run + hw, hl, y - 0.2), at(run - hw, hl, y - 0.2), 0x55483d);
      }
      run -= L;
      if (up && bare?.some((q) => inRing(q, size / 2 + (ax + bx) / 2, size / 2 + (az + bz) / 2))) continue; // a hand-built bridge carries the rails
      // Over streets the railroad lies between two plate girders as high as a table, on a thin floor: there is little room above the trucks.
      if (up && metra) {
        const y0 = -0.7, y1 = 0.85, w = 0.09;
        S.quad(at(0, -2, y0), at(L, -2, y0), at(L, 2, y0), at(0, 2, y0), GIRDER); S.quad(at(0, 2, -0.36), at(L, 2, -0.36), at(L, -2, -0.36), at(0, -2, -0.36), GIRDER);
        for (const o of [-2.08, 2.08]) {
          S.quad(at(0, o + w, y0), at(L, o + w, y0), at(L, o + w, y1), at(0, o + w, y1), GIRDER); S.quad(at(L, o - w, y0), at(0, o - w, y0), at(0, o - w, y1), at(L, o - w, y1), GIRDER);
          for (const [e, d] of [[y1, 1], [y0 + 0.05, -1]]) { const b = 0.2, q = [at(0, o + b, e), at(L, o + b, e), at(L, o - b, e), at(0, o - b, e)]; if (d < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], GIRDER); }
          for (let e = rib; e < L; e += 1.9) for (const k of [-0.17, 0.17]) S.quad(at(e, o + k, y0), at(e, o, y0), at(e, o, y1), at(e, o + k, y1), GIRDER, 0, true);
        }
        rib += Math.ceil((L - rib) / 1.9) * 1.9 - L;
      } else if (up) {
        for (const o of [-0.95, 0.95]) {
          const y0 = -1.5, y1 = -0.35;
          S.quad(at(0, o, y0), at(L, o, y0), at(L, o, y1), at(0, o, y1), GIRDER, 0, true);
          S.quad(at(0, o - 0.17, y0), at(L, o - 0.17, y0), at(L, o + 0.17, y0), at(0, o + 0.17, y0), GIRDER);
        }
        // Cross-beams lie on the columns. Where there are none, over streets, one every 12 m.
        const cross = (t: number, w = 0) => {
          const x = ax + ux * t, z = az + uz * t;
          if (laid.some((q, k) => k % 2 === 0 && Math.hypot(q - x, laid[k + 1] - z) < 1.5)) return;
          laid.push(x, z);
          S.beam(at(t, Math.min(-2.15, w - 0.25), -1.35), at(t, Math.max(2.15, w + 0.25), -1.35), 0.5, GIRDER);
        };
        // One that stands beside the lane of an alley (legs.ts) is met by a longer beam, that of the track next to it.
        for (let k = 0; k < legs.length; k += 2) { const u = legs[k] - ax, v = legs[k + 1] - az, t = u * ux + v * uz, w = u * nx + v * nz, far = Math.abs(w); if (t < -0.3 || t > L + 0.3 || far > ARM + 0.1) continue; if (far < 2.6) cross(t); else if (own(k) > far - 0.05) cross(t, w); }
        for (; beam < L; beam += 12) { const x = ax + ux * beam, z = az + uz * beam; if (!legs.some((q, k) => k % 2 === 0 && Math.hypot(q - x, legs[k + 1] - z) < 7)) cross(beam); }
        beam -= L;
      }
    }
  }
}

export const RAIL_H = 1.07;
function railings(a: Pack['a'], size: number, S: Shape) {
  const q = size / 65535;
  S.at(0, 0, 0);
  for (let i = 0; i < a.dek.length; i++) {
    if (a.dek[i] !== 1) continue;
    const ax = a.dex[i * 4] * q, az = a.dex[i * 4 + 1] * q, bx = a.dex[i * 4 + 2] * q, bz = a.dex[i * 4 + 3] * q, ay = a.dez[i * 2] * 0.01, by = a.dez[i * 2 + 1] * 0.01;
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 0.05) continue;
    const c = 0x5d6b66;
    for (const [y0, y1] of [[1.0, RAIL_H], [0.55, 0.6], [0.12, 0.17]] as const)
      S.quad([ax, ay + y0, az], [bx, by + y0, bz], [bx, by + y1, bz], [ax, ay + y1, az], c, 0, true);
    const n = Math.max(1, Math.round(L / 1.6)), w = 0.03 / L;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = ay + (by - ay) * t, ex = (bx - ax) * w, ez = (bz - az) * w;
      S.quad([x - ex, y, z - ez], [x + ex, y, z + ez], [x + ex, y + 1.03, z + ez], [x - ex, y + 1.03, z - ez], c, 0, true);
    }
  }
}
