import type { Pack } from '../format';
import type { Layers } from './alleys';
import type { Shape } from './shape';

/** What stands along the streets by rule: where, says street.bin (pipeline/build_street.py), what it looks like, this file. Every piece is street furniture like a lamp, so clearings leave it
 *  out, and it is drawn with the rest of the block: nothing here costs a draw call, and nearly all of it is only there for a block close by. */
export const THINGS = { PAY: 16, SIGN: 17, HUMP: 18, WAND: 19, GREEN: 20, PLANTER: 21, GRATE: 22, NEWS: 23, BOARD: 24 } as const;
/** Codes of propMaterial: a thing on the roadway, where tires keep the snow off, and one that is carried inside when it snows. */
const ROAD = 7, INSIDE = 19;
const POST = 0x9aa09f, BACK = 0xa9adab, WHITE = 0xf1efe8, RED = 0xb3202b, GREEN = 0x1f6b45, BLUE = 0x27518f, INK = 0x26282a, CONCRETE = 0xb4afa4, BIKES = 0x3f9a62;

/** Adds the things of a chunk to its street furniture, before anything is cleared away. */
export function plantStreet(a: Record<string, any>, p: Pack, x0: number, z0: number, size: number) {
  const { x, z, t, a: turn, v } = p.a, u = (x0 - p.m.x0) * 8, w = (z0 - p.m.z0) * 8, s = size * 8, mine: number[] = [];
  for (let i = 0; i < x.length; i++) if (x[i] >= u && x[i] < u + s && z[i] >= w && z[i] < w + s) mine.push(i);
  if (!mine.length) return;
  const q = 65535 / s, n = a.px?.length ?? 0, add = (name: string, make: any, f: (i: number) => number) => { const o = new make(n + mine.length); if (n && a[name]) o.set(a[name]); mine.forEach((i, k) => { o[n + k] = f(i); }); a[name] = o; };
  add('px', Uint16Array, (i) => Math.round((x[i] - u) * q)); add('py', Uint16Array, (i) => Math.round((z[i] - w) * q));
  add('pt', Uint8Array, (i) => t[i]); add('pa', Uint8Array, (i) => turn[i]); add('pv', Uint8Array, (i) => v[i]);
  if (a.ph) add('ph', Int16Array, () => -32768);
}

/** Strokes of letters: pairs of corners on a grid of three by five, column and row from the lower left. */
const ABC: Record<string, string> = {
  A: '00041424 2420 0222', C: '24040020', E: '24040020 0222', F: '240400 0222', G: '2404002022 2212', I: '1410', K: '0400 0224 0220', L: '040020', M: '0004122420', N: '00042024', O: '0004242000', P: '0004242202',
  R: '0004242202 1220', S: '240402222000', T: '0424 1410', U: '04002024', W: '0400122024', Y: '0412 2412 1210', Z: '04240020',
};
/** A line of plain capitals on a plate that faces local +x. `y` is its middle, `h` how high the letters are, `most` how wide it may be; `way` -1 for a plate that faces the other way. */
function line(S: Shape, L: Close, x: number, y: number, word: string, h: number, most: number, c: number, m = 0, lean = 0, way = 1) {
  const was = S.idx; S.idx = L.fine;
  const w = Math.min(h * 0.58, most / (word.length * 1.42 - 0.42)), step = w * 1.42, t = Math.min(h * 0.075, w * 0.16), z0 = ((word.length - 1) * step) / 2 + w / 2;
  [...word].forEach((l, i) => { for (const s of ABC[l]?.split(' ') ?? []) for (let k = 0; k + 3 < s.length; k += 2) {
    const [a, b, d, e] = [+s[k] / 2, +s[k + 1] / 4, +s[k + 2] / 2, +s[k + 3] / 4], az = z0 - i * step - a * w, bz = z0 - i * step - d * w, ay = y + (b - 0.5) * h, by = y + (e - 0.5) * h, q = Math.hypot(bz - az, by - ay), ez = ((bz - az) / q) * t, ey = ((by - ay) / q) * t;
    const at = (yy: number, zz: number) => [(x - (yy - y) * lean) * way, yy, zz * way];
    S.quad(at(ay - ey - ez, az - ez + ey), at(ay - ey + ez, az - ez - ey), at(by + ey + ez, bz + ez - ey), at(by + ey - ez, bz + ez + ey), c, m);
  } });
  S.idx = was;
}

/** A plate on a post, its front toward local +x: the middle, half the width and half the height. */
function plate(S: Shape, y: number, hw: number, hh: number, c: number, back = true) {
  S.quad([0.034, y - hh, hw], [0.034, y - hh, -hw], [0.034, y + hh, -hw], [0.034, y + hh, hw], c);
  if (back) S.quad([0.03, y - hh, -hw], [0.03, y - hh, hw], [0.03, y + hh, hw], [0.03, y + hh, -hw], BACK);
}
const band = (S: Shape, y: number, hw: number, hh: number, c: number) => S.quad([0.038, y - hh, hw], [0.038, y - hh, -hw], [0.038, y + hh, -hw], [0.038, y + hh, hw], c);

/** What is only drawn for a block one stands in or beside, `fine` in PropGeo. */
export interface Close extends Layers { fine: Layers['near'] }

/** What the signs say: permits, street cleaning, snow route, tow zone, and the one beside a pay box. */
function sign(S: Shape, v: number, L: Close) {
  const k = v & 3, pay = v & 8; S.cyl(0, 0, 0, pay ? 2.62 : 2.7, 0.026, 0.026, 3, POST, 0, false);
  const X = 0.042, y = 2.36;
  if (pay) { plate(S, y, 0.17, 0.25, WHITE); band(S, y + 0.13, 0.15, 0.09, GREEN); line(S, L, X, y + 0.13, 'P', 0.13, 0.1, WHITE); line(S, L, X, y - 0.02, 'PAY TO', 0.06, 0.27, GREEN); line(S, L, X, y - 0.13, 'PARK', 0.08, 0.27, GREEN); return; }
  if (k === 0) { plate(S, y, 0.16, 0.24, WHITE); line(S, L, X, y + 0.16, 'PERMIT', 0.075, 0.27, GREEN); line(S, L, X, y + 0.05, 'PARKING', 0.075, 0.27, GREEN); line(S, L, X, y - 0.05, 'ONLY', 0.06, 0.2, GREEN); band(S, y - 0.16, 0.14, 0.055, RED); line(S, L, X, y - 0.16, 'TOW ZONE', 0.055, 0.25, WHITE); }
  else if (k === 1) { plate(S, y, 0.16, 0.24, WHITE); line(S, L, X, y + 0.16, 'NO', 0.085, 0.27, RED); line(S, L, X, y + 0.05, 'PARKING', 0.075, 0.27, RED); line(S, L, X, y - 0.08, 'STREET', 0.05, 0.22, RED); line(S, L, X, y - 0.16, 'CLEANING', 0.05, 0.26, RED); }
  else if (k === 2) { plate(S, y, 0.17, 0.25, WHITE); band(S, y + 0.17, 0.15, 0.06, BLUE); line(S, L, X, y + 0.17, 'SNOW', 0.075, 0.25, WHITE); line(S, L, X, y + 0.05, 'ROUTE', 0.075, 0.27, BLUE); line(S, L, X, y - 0.06, 'NO', 0.065, 0.2, RED); line(S, L, X, y - 0.16, 'PARKING', 0.07, 0.28, RED); }
  else { plate(S, y, 0.16, 0.24, WHITE); line(S, L, X, y + 0.15, 'TOW', 0.1, 0.24, RED); line(S, L, X, y + 0.02, 'ZONE', 0.09, 0.26, RED); band(S, y - 0.14, 0.14, 0.07, RED); line(S, L, X, y - 0.14, 'NO PARKING', 0.05, 0.25, WHITE); }
  if (v & 4) plate(S, 1.92, 0.15, 0.13, WHITE), line(S, L, X, 1.96, 'TAXI', 0.05, 0.2, RED), line(S, L, X, 1.88, 'ZONE', 0.05, 0.2, RED);
}

/** How high a hump is, along the way of the cars. */
export const HUMP_H = 0.075;
const RISE: [number, number][] = [[-1.75, 0.004], [-0.95, 0.05], [0, HUMP_H], [0.95, 0.05], [1.75, 0.004]];

/** One of them in the frame of the furniture, its front along local x. `rel` says how much higher the ground is at a spot of that frame than at its middle, `solid` puts up a post there,
 *  `floor` something flat one stands on: from and to along x, from and to along z, and its top. */
export function drawThing(S: Shape, t: number, v: number, id: number, L: Close, rel: (u: number, w: number) => number, solid: (u: number, w: number, r: number, h: number) => void, floor: (u0: number, u1: number, w0: number, w1: number, top: number) => void) {
  S.idx = L.near;
  switch (t) {
    case THINGS.PAY: { // its front toward the walk, so away from the street
      S.idx = L.main; S.box(0, 0.85, 0, 0.36, 1.7, 0.42, INK, 0, 'b'); S.idx = L.near;
      S.box(0, 0.68, 0, 0.375, 0.02, 0.435, 0x0f1011, 0, 'tb');
      const f = (y0: number, y1: number, z0: number, z1: number, c: number, m = 0, x = -0.184) => S.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], c, m);
      f(0.8, 1.55, -0.16, 0.16, 0x9a9b98); S.idx = L.fine; f(1.4, 1.48, -0.1, 0.08, 0x2b3a33, 8, -0.187); f(0.86, 1.12, -0.13, -0.01, 0xdfe6dc, 0, -0.187); f(1.26, 1.36, -0.14, -0.04, 0x1f6b45, 0, -0.187); f(1.22, 1.34, 0.05, 0.13, 0x222425, 0, -0.187);
      for (const y of [0.92, 1.0, 1.08]) f(y - 0.018, y + 0.018, 0.05, 0.09, y > 1.05 ? 0x3a78b0 : y > 0.95 ? 0xd8d8d2 : RED, 0, -0.187);
      f(1.59, 1.67, -0.05, 0.05, 0x2f8a5b, 0, -0.184);
      S.quad([-0.14, 1.72, 0.17], [0.14, 1.78, 0.17], [0.14, 1.78, -0.17], [-0.14, 1.72, -0.17], 0x1c2b40, 9); S.cyl(0, 0, 1.68, 1.75, 0.03, 0.03, 4, INK, 0, false);
      solid(0, 0, 0.24, 1.75); break;
    }
    case THINGS.SIGN: sign(S, v, L); break;
    case THINGS.HUMP: {
      const W = v / 20, at = (u: number, w: number, y: number) => [u, rel(u, w) + y, w], N = W > 4 ? 4 : 2, tar = 0x6e6c6a;
      for (let i = 0; i < 4; i++) for (let k = 0; k < N; k++) {
        const [a, ya] = RISE[i], [b, yb] = RISE[i + 1], w0 = -W + (k * 2 * W) / N, w1 = w0 + (2 * W) / N;
        S.quad(at(a, w1, ya), at(b, w1, yb), at(b, w0, yb), at(a, w0, ya), tar, ROAD);
      }
      for (const s of [1, -1]) { // its two ends, and white arrows up both sides
        S.idx = L.near;
        for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4]]) { const [a, ya] = RISE[i], [b, yb] = RISE[j], w = W * s; S.quad(at(a, w + 0.12 * s, 0), at(b, w + 0.12 * s, 0), at(b, w, yb), at(a, w, ya), tar, ROAD); }
        const m = Math.max(2, Math.round(W / 0.95)), n = m - (m % 2);
        for (let k = 0; k < n; k++) { const w = ((k + 0.5) / n - 0.5) * 2 * W, e = 0.27, p = (u: number, o: number, y: number) => at(u * s, w + o, y + 0.012); S.quad(p(-1.6, e, 0.0126), p(-1.6, -e, 0.0126), p(-0.95, -e * 0.55, 0.05), p(-0.95, e * 0.55, 0.05), 0xdcdad2, ROAD); S.tri(p(-0.95, e * 0.55, 0.05), p(-0.95, -e * 0.55, 0.05), p(-0.2, 0, 0.0698), 0xdcdad2, ROAD); }
      }
      floor(-1.3, 1.3, -W, W, 0.035); floor(-0.65, 0.65, -W, W, 0.066);
      break;
    }
    case THINGS.WAND: { // a low curb between bicycles and cars, a white post after it
      const h = 0.16, a = -2.3, b = 1.9, w = 0.17, at = (u: number, o: number, y: number) => [u, rel(u, 0) + y, o];
      S.quad(at(a, w, h), at(b, w, h), at(b, -w, h), at(a, -w, h), CONCRETE, ROAD); S.quad(at(a, w + 0.04, 0), at(b, w + 0.04, 0), at(b, w, h), at(a, w, h), CONCRETE, ROAD); S.quad(at(b, -w - 0.04, 0), at(a, -w - 0.04, 0), at(a, -w, h), at(b, -w, h), CONCRETE, ROAD);
      S.quad(at(b, w, 0), at(b, -w, 0), at(b, -w, h), at(b, w, h), CONCRETE, ROAD); S.quad(at(a, -w, 0), at(a, w, 0), at(a, w, h), at(a, -w, h), CONCRETE, ROAD);
      const y = rel(2.3, 0); S.cyl(2.3, 0, y, y + 0.04, 0.12, 0.1, 6, INK, ROAD); S.cyl(2.3, 0, y + 0.04, y + 0.98, 0.043, 0.043, 5, 0xeeece4, ROAD); S.cyl(2.3, 0, y + 0.72, y + 0.84, 0.047, 0.047, 5, 0xb9bcbd, ROAD, false);
      floor(a, b, -w, w, h); break;
    }
    case THINGS.GREEN: { const e = 0.3, w = 0.75, at = (u: number, o: number) => [u, rel(u, o) + 0.02, o]; S.quad(at(-e, w), at(e, w), at(e, -w), at(-e, -w), BIKES, ROAD); break; }
    case THINGS.PLANTER: {
      const round = v & 1, c = v & 2 ? 0x4a4d4f : CONCRETE, top = 0.56;
      S.idx = L.main; if (round) S.cyl(0, 0, 0, top, 0.33, 0.44, 8, c, 0, false); else S.box(0, top / 2, 0, 0.74, top, 0.74, c, 0, 'tb'); S.idx = L.near;
      if (round) S.cyl(0, 0, top - 0.09, top, 0.46, 0.47, 8, c, 0, false); else S.box(0, top - 0.04, 0, 0.8, 0.08, 0.8, c, 0, 'tb');
      const e = 0.36; S.quad([-e, top - 0.05, e], [e, top - 0.05, e], [e, top - 0.05, -e], [-e, top - 0.05, -e], 0x3d332a);
      // A small evergreen in the middle and lower ones round it: it looks the same all year.
      S.cyl(0, 0, top - 0.05, top + 0.66, 0.24, 0.02, 6, 0x35492f, 0, false);
      for (let k = 0; k < 4; k++) { const q = k * 1.571 + 0.6 + id; S.cyl(Math.cos(q) * 0.24, Math.sin(q) * 0.24, top - 0.05, top + 0.2 + 0.06 * (k & 1), 0.15, 0.04, 5, k & 1 ? 0x4a5a38 : 0x3e5233, 0, false); }
      solid(0, 0, 0.42, 0.6); break;
    }
    case THINGS.GRATE: { // round a tree: a frame and bars, the earth between them
      const e = 0.62, y = 0.022, bar = 0x4b4540, q = (x0: number, x1: number, z0: number, z1: number, h: number, c: number) => { const p = (u: number, w: number) => [u, rel(u, w) + h, w]; S.quad(p(x0, z1), p(x1, z1), p(x1, z0), p(x0, z0), c, 0); };
      q(-e, e, -e, e, y, 0x2f2924); S.idx = L.fine; for (let k = -3; k < 4; k++) q(k * 0.18 - 0.045, k * 0.18 + 0.045, -e, e, y + 0.012, bar);
      q(-e, e, -0.05, 0.05, y + 0.02, bar); break;
    }
    case THINGS.NEWS: {
      const c = [0xb02a2c, 0x2a5597, 0xd2a62c, 0x2f7a4f, 0xd9d7cf][v % 5];
      for (const w of [-0.16, 0.16]) S.box(0, 0.14, w, 0.3, 0.28, 0.04, INK, 0, 'tb');
      S.box(0, 0.66, 0, 0.4, 0.76, 0.42, c, 0, 'b'); S.quad([0.203, 0.62, 0.17], [0.203, 0.62, -0.17], [0.203, 0.98, -0.17], [0.203, 0.98, 0.17], 0x2b3236, 9); S.quad([0.206, 0.6, 0.12], [0.206, 0.6, -0.12], [0.206, 0.78, -0.12], [0.206, 0.78, 0.12], 0xe6e3da);
      S.box(0.21, 0.55, 0, 0.03, 0.03, 0.24, 0xb9bdc0, 0, 'kb'); solid(0, 0, 0.25, 1.05); break;
    }
    case THINGS.BOARD: {
      const wood = v & 1 ? 0x8a6a49 : 0x34302c, word = ['COFFEE', 'OPEN', 'TEA', 'SOUP', 'COFFEE', 'COME IN'][v % 6], lean = 0.24;
      for (const s of [1, -1]) {
        const x = (y: number) => s * (0.02 + (1 - y) * lean), p = (y: number, w: number, o = 0) => [x(y) + s * o, y, w * s];
        S.quad(p(0.02, 0.31), p(0.02, -0.31), p(1, -0.31), p(1, 0.31), wood, INSIDE); S.quad(p(0.14, 0.26, 0.012), p(0.14, -0.26, 0.012), p(0.95, -0.26, 0.012), p(0.95, 0.26, 0.012), 0x23282a, INSIDE);
        // Something in chalk: a word, and two lines nobody can read from here.
        line(S, L, 0.02 + 0.24 * lean + 0.022, 0.76, word, 0.13, 0.42, 0xf0ede2, INSIDE, lean, s);
        for (const [y, w, c] of [[0.55, 0.2, 0xe2b95a], [0.44, 0.15, 0xd8d5ca], [0.3, 0.18, 0xd8d5ca]] as const) S.quad(p(y - 0.012, w, 0.022), p(y - 0.012, -w, 0.022), p(y + 0.012, -w, 0.022), p(y + 0.012, w, 0.022), c, INSIDE);
      }
      break;
    }
  }
  S.idx = L.main;
}
