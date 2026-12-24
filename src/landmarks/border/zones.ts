import { M } from '../../game/art';
import { C } from '../../world/classes';
import type { Draw } from '../exteriors/kit';
import * as A from './art';
import { front, GAP, type Front } from './fronts';
import { GATES, velvet } from './gates';
import type { Opening } from './line';
import { CONC, DARK, DIRT, FLASH, STEEL, TAR, WHITE, WOOD, YELLOW, type Zone } from './parts';

/** What stands behind the row that closes a street. `h` is half its width, `m` is 1 or -1: which way round it is built. */
type Design = (Z: Zone, h: number, m: number, i: number) => void;
/** The same for an alley, with the words for its signs. */
type Nook = (Z: Zone, h: number, m: number, i: number, words: string[][]) => void;

const say = (o: Opening) => o.name || 'this street';
const GOLD = 0xc9a24a;
const nth = <T>(l: readonly T[], i: number) => l[((i % l.length) + l.length) % l.length];

/** A second row far down the street, for whoever looks past the first. */
const rear = (Z: Zone, h: number) => { const n = Math.max(2, Math.round((h * 2) / 3.4)); for (let i = 0; i < n; i++) Z.barricade(-31, -h + ((i + 0.5) * h * 2) / n, 2.3, { a: Math.PI + Z.rnd(-0.12, 0.12), lamps: i % 2 }); };
const drums = (Z: Zone, x0: number, x1: number, z: number, step = 3) => { for (let x = x0; x > x1; x -= step) Z.drum(x, z + Z.rnd(-0.12, 0.12)); };
/** One works, the others see to it that he does. */
function crew(Z: Zone, x: number, z: number, n: number, at: number) {
  Z.man(x, z, at, 'work'); Z.shovel(x + 0.3, z + 0.25);
  for (let i = 1; i < n; i++) { const a = 1.1 + i * 1.15, X = x + Math.cos(a) * 1.9, W = z + Math.sin(a) * 1.7; Z.man(X, W, Math.atan2(-(z - W), x - X), Z.pick(['lean', 'lean', 'stand', 'phone'] as const)); if (i % 2) Z.shovel(X + 0.35, W + 0.2); }
}

// --------------------------------------------------------- side streets --
const trench: Design = (Z, h, m) => {
  Z.drape(-22, -3.5, -h, h, DIRT, 0, 0.035);
  Z.pit(-8, m * -0.4, 6.2, Math.min(2.8, h)); Z.excavator(-17.5, m * 0.3, 0.1 * m, { turn: 0.25 * m, dig: 0.6 });
  Z.pipes(-7.5, m * (h - 1.1), { n: h > 5.5 ? 3 : 2, l: 5 }); Z.heap(-13, -m * (h - 1.5), 1.6); crew(Z, -4, -m * (h - 1.6), 3, Math.PI);
  Z.cone(-2, m); Z.cone(-2.2, -m * 2); drums(Z, -20, -29, m * (h - 0.6));
};
const repave: Design = (Z, h, m) => {
  Z.drape(-30, -3, m > 0 ? -h : 0.1, m > 0 ? -0.1 : h, TAR, 0, 0.045); Z.drape(-30, -3, m > 0 ? 0.1 : -h, m > 0 ? h : -0.1, 0x77756f, M.CONCRETE, 0.02);
  Z.roller(-9, -m * (h / 2), 0.03); Z.man(-6, -m * h * 0.5, 0, 'point', {}); Z.truck(-19.5, m * h * 0.5, -Math.PI / 2, { color: 0xc8452f, box: 0x5d5f63 });
  for (let i = 0; i < 9; i++) Z.cone(-3 - i * 2.8, (i % 4 === 2 ? 0.35 : 0) * m, i === 5);
  Z.sign(-1.5, m * (h - 0.9), A.diamond(A.DIAMONDS[11])); Z.man(-12.5, m * (h - 1.2), 0.4 * m, 'lean'); Z.man(-13.4, m * (h - 2.2), -0.3 * m, 'phone'); Z.shovel(-12.2, m * (h - 0.9));
};
const sewer: Design = (Z, h, m) => {
  Z.pipes(-7, m * (h - 1.9), { r: 0.75, l: 2.4, n: 2, color: CONC, a: Math.PI / 2 }); Z.pipes(-10.4, m * (h - 1.9), { r: 0.75, l: 2.4, n: 2, color: CONC, a: Math.PI / 2 });
  Z.tent(-6, -m * (h - 1.8)); Z.man(-4.1, -m * (h - 1.2), Math.PI, 'lean'); Z.man(-4.3, -m * (h - 2.6), Math.PI + 0.3 * m, 'stand'); Z.compressor(-10.5, -m * (h - 1.6), Math.PI / 2);
  Z.sign(-2, -m * (h - 1), A.plate(['SEWER TOUR', 'sold out'], '#1d6b47', '#f3f1ea'), { w: 1.3, h: 0.7 }); Z.heap(-15, m * (h - 2), 1.9, 0x9a958a); drums(Z, -13, -28, -m * 0.4, 3.4);
};
const gas: Design = (Z, h, m) => {
  for (let i = 0; i < 4; i++) Z.plate(-5 - i * 2.6, m * (0.5 + 0.1 * (i % 2)), 2.4, 1.9, Z.rnd(-0.05, 0.05));
  Z.heap(-6, -m * (h - 1.1), 1.1); Z.heap(-8.4, -m * (h - 1.2), 0.8, 0x9c9789); Z.compressor(-12, -m * (h - 1.4), Math.PI / 2 + 0.1); Z.spool(-5, m * (h - 1), 0.7); Z.spool(-7, m * (h - 1), 0.55, 0x3a5fa0);
  crew(Z, -3.8, -m * (h - 2.4), 4, Math.PI * 0.8); Z.sign(-15.5, 0, A.diamond(A.DIAMONDS[8])); for (let i = 0; i < 7; i++) Z.cone(-3 - i * 2, m * (h * 0.42), i === 3);
};
const office: Design = (Z, h, m) => {
  Z.trailer(-10, h > 5.5 ? m * 0.4 : 0, 0, { text: A.plate(['SITE OFFICE', 'back in 5 min', '*since March']) });
  Z.toilet(-5, -m * (h - 0.8), 0.1); if (h > 4.6) Z.toilet(-5, -m * (h - 2.1), -0.05, 0x3f8f62); Z.chair(-6.2, m * (h - 2), 0.3 * m); Z.cooler(-6, m * (h - 2.9)); Z.man(-6.27, m * (h - 2), 0.3 * m, 'sit', { solid: false });
  Z.man(-4.5, m * 0.6, 0, 'phone'); Z.tower(-14, -m * (h - 1.2), 0.2); Z.pipes(-17, m * (h - 1.4), { n: 2, l: 4, color: 0x3f6fa8 }); drums(Z, -13, -26, m * 0.2, 4);
};
const party: Design = (Z, h, m) => {
  Z.easel(0.9, -m * (h - 1.6), A.card(['BLOCK PARTY', 'permit expired', '1998'], '#f3f1ea'), { a: 0.15 * m, w: 0.9, h: 1.1 });
  Z.table(-6, m * (h - 2.2), 0.06); Z.table(-9.4, m * (h - 2.4), -0.05); Z.grill(-5, -m * (h - 1.2)); Z.man(-5.8, -m * (h - 1.4), 0.2, 'work', { folk: person(Z, 0xb8483a) });
  for (const [x, z, a, k] of [[-13, 0.3, 0.2, 0x3f8f7a], [-13.6, 1.5, -0.3, 0xc9573f], [-12.6, -1.2, 0.7, 0x3a5fa0]] as const) Z.chair(x, z * m, a * m, k); Z.man(-13.03, 0.3 * m, 0.2 * m, 'sit', { folk: person(Z, 0x4b6f63), solid: false }); Z.man(-9.4, -m * 0.7, 0.5, 'dance', { folk: person(Z, 0x8c5a7a) }); Z.man(-10.8, -m * 1.3, 0.1, 'dance', { folk: person(Z, 0xb99045) });
  Z.cooler(-12, m * (h - 1)); Z.flags(-4, -h + 0.4, h - 0.4, 3.6); Z.flags(-12, -h + 0.4, h - 0.4, 3.6); Z.flags(-20, -h + 0.4, h - 0.4, 3.6);
  // The bags board has been waiting for its third player for years.
  for (const s of [0, 1]) { const S = Z.put(-15.5 - s * 6, -m * (h - 1.5), s ? 0 : Math.PI).S; S.quad([-0.6, 0.06, 0.31], [0.6, 0.32, 0.31], [0.6, 0.32, -0.31], [-0.6, 0.06, -0.31], s ? 0x2f63a8 : 0xc9352f, 0, true); S.cyl(0.35, 0, 0.27, 0.29, 0.08, 0.08, 8, 0x151515); }
};
const film: Design = (Z, h, m) => {
  Z.truck(-14, m * (h - 1.6), Math.PI, { box: 0x2f3f52, color: 0x2f3f52, text: A.banner('LIGHTS, NO CAMERA', '#2f3f52', '#e9dfc4') });
  Z.sign(-2.2, m * 0.8, A.card(['QUIET PLEASE', 'we are waiting for the sun'], '#f0c02c'), { w: 1.5, h: 0.8 });
  for (const [x, z, a] of [[-6, -1.4, 0.4], [-6.4, 0.2, 0], [-6, 1.8, -0.4]] as const) Z.kitchen(x, z, a, 0x26282b);
  Z.man(-6.35, 0.2, 0, 'sit', { folk: person(Z, 0x26282b), solid: false }); Z.man(-4.6, -m * 2.2, 0.9, 'phone', { folk: person(Z, 0x55606a) }); Z.man(-9, -m * 1.2, Math.PI, 'point', { folk: person(Z, 0x26282b) });
  // Camera on its legs under a sheet, a light on a stand, and a house front that is only a front.
  let S = Z.put(-8, -m * 0.4, Math.PI).S; for (let i = 0; i < 3; i++) S.beam([Math.cos(i * 2.1) * 0.5, 0, Math.sin(i * 2.1) * 0.5], [0, 1.2, 0], 0.04, DARK); S.box(0, 1.42, 0, 0.6, 0.35, 0.3, DARK); S.box(0.42, 1.42, 0, 0.3, 0.2, 0.2, 0x111111); Z.p.post(-8, Z.z(-8, -m * 0.4), 0.35, 0, 1.6);
  S = Z.put(-10, -m * (h - 1.2), 0).S; S.beam([0, 0, 0], [0, 3.4, 0], 0.05, STEEL); S.box(0, 3.5, 0, 0.35, 0.7, 0.9, DARK); S.box(-0.19, 3.5, 0, 0.03, 0.6, 0.8, 0xfff3d0, M.LAMP);
  S = Z.put(-22, -m * (h - 3), 0).S; S.box(0, 2.3, 0, 0.12, 4.6, 4.6, 0xa8573f, M.BRICK); for (const [y, z] of [[1.6, 1.2], [3.5, 1.2], [3.5, -1.2]]) S.box(0.07, y, z, 0.04, 1.2, 0.9, 0x26323a, M.GLASS); S.box(0.07, 1.05, -1.2, 0.05, 2.1, 1, 0x2f5b43); for (const z of [1.8, -1.8]) S.beam([-0.05, 3.6, z], [-2, 0, z], 0.1, WOOD); Z.bump(-0.1, 0.1, -2.3, 2.3, 0, 4.6);
};
const pothole: Design = (Z, h, m) => {
  const x = -7, z = 0, S = Z.put(x, z, 0.3).S, r = Math.min(2.2, h - 2); Z.blob(r, r, 11, [[1.08, 0.035, 0x232427], [0.98, 0.045, 0x4a3a2c], [0.74, 0.055, 0x6f96a6, M.POOL]]);
  // Somebody has planted it.
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * (0.72 + 0.2 * (i % 2)), X = Math.cos(a) * q, W = Math.sin(a) * q; S.beam([X, 0, W], [X, 0.42, W], 0.03, 0x4b7a3e); S.ball(X, 0.48, W, 0.09, 0.08, 0.09, 6, [0xd8412f, 0xf0b32c, 0xd98bab][i % 3]); }
  for (let i = 0; i < 6; i++) Z.cone(x + Math.cos(i * 1.05) * (r + 0.7), z + Math.sin(i * 1.05) * (r + 0.7));
  Z.sign(x + r + 1, -m * (h - 1.6), A.card(['HAPPY 10TH BIRTHDAY', 'POTHOLE']), { w: 1.4, h: 0.7 }); Z.man(x + 0.6, m * (r + 1.5), m * -Math.PI / 2, 'lean'); Z.man(x - 0.8, m * (r + 1.6), m * -Math.PI / 2, 'lean'); Z.shovel(x - 0.1, m * (r + 1.7)); Z.heap(-14, -m * (h - 1.4), 1.2, TAR); Z.compressor(-15, m * (h - 1.5), 1.5);
};
const paint: Design = (Z, h, m) => {
  Z.drape(-30, -3, -h, h, TAR, 0, 0.03);
  // The middle line goes around the cones, and after that it has lost its way.
  const p = Z.p.frame(), S = Z.k.S, at = (i: number) => { const x = -4 - i * 0.7, w = 1.5 * m * Math.exp(-(((x + 11) / 2.6) ** 2)) + (x < -20 ? Math.sin((x + 20) * 0.8) * 1.1 : 0); return [x, w]; };
  for (let i = 0; i < 36; i++) for (const e of [0.12, -0.12]) { const [x0, z0] = at(i), [x1, z1] = at(i + 1), q = (x: number, z: number) => [x, p.under(x, Z.z(x, z)) + 0.05, Z.z(x, z)]; S.quad(q(x0, z0 + e + 0.05), q(x0, z0 + e - 0.05), q(x1, z1 + e - 0.05), q(x1, z1 + e + 0.05), 0xf0bf3c, 0, true); }
  Z.cone(-10.6, 0.1); Z.cone(-11.3, -0.2); let S2 = Z.put(-22, 1.2 * m, -0.4).S; S2.box(0, 0.55, 0, 1.2, 0.5, 0.7, YELLOW); S2.cylZ(0.45, 0.25, 0, 0.25, 0.8, 10, DARK); S2.cylZ(-0.45, 0.25, 0, 0.25, 0.8, 10, DARK); S2.beam([-0.6, 0.7, 0], [-1.2, 1.05, 0], 0.05, DARK); Z.bump(-0.7, 0.7, -0.45, 0.45, 0, 0.9);
  Z.man(-23.6, 1.6 * m, -0.4, 'work'); Z.man(-14, -m * 2.2, 0.5 * m, 'phone'); Z.man(-9, m * (h - 1.3), Math.PI, 'point'); Z.sign(-2, -m * (h - 1), A.diamond(['WET PAINT', 'PROBABLY'])); for (let i = 0; i < 6; i++) Z.cone(-4 - i * 4, -m * (h - 0.8), i === 4);
};
const steel: Design = (Z, h, m, i) => {
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const S = Z.put(-8, m * (h - 1.6) + (i - (3 - r) / 2) * 0.42, 0, r * 0.36).S; S.box(0, 0.34, 0, 6, 0.03, 0.3, 0x8a4a35); S.box(0, 0.18, 0, 6, 0.3, 0.03, 0x7c4230); S.box(0, 0.02, 0, 6, 0.03, 0.3, 0x8a4a35); } Z.put(-8, m * (h - 1.6)).bump(-3, 3, -0.85, 0.85, 0, 1.1);
  Z.excavator(-16, -m * (h - 2.3), -0.15 * m, { color: 0xd9572b, dig: 0, turn: 0.5 * m }); Z.spool(-4, -m * (h - 1), 0.85, 0x2b2d31); Z.spool(-6, -m * (h - 1), 0.85, 0xc9352f); Z.tower(-11, -m * (h - 1), 0); crew(Z, -5, -m * 0.6, 3, 0.6); Z.sign(-1.6, m * (h - 1), A.diamond(nth(A.DIAMONDS, i + 4)));
};
const water: Design = (Z, h, m) => {
  Z.pit(-9, m * 0.6, 3.6, 2.6); Z.heap(-12, -m * (h - 1.4), 1.3); Z.pipes(-14.5, m * (h - 1), { n: 2, l: 6, r: 0.28, color: 0x2f6fa8 });
  // A hose, a pump, and a hydrant with a bucket under it.
  const S = Z.put(-9, m * 0.6).S; S.tube([[1.4, 0.75, 0.4], [2.2, 0.7, 0.8], [3, 0.1, 1.4], [5, 0.08, 2.1], [7.8, 0.08, 1.6]], [0.07, 0.07, 0.07, 0.07, 0.07], 6, 0x3a5fa0); Z.drape(-4.4, -1, m * 0.4, m * 0.4 + 2.6, 0x5c7d8a, M.POOL, 0.03);
  Z.man(-6.2, -m * 1.2, Math.PI, 'lean'); Z.man(-6.5, m * (h - 1), Math.PI + 0.4 * m, 'lean'); Z.man(-11.4, m * 2.7, 0.3, 'point'); Z.sign(-1.8, -m * (h - 1), A.plate(['FREE CAR WASH', 'no cars']), { w: 1.2, h: 0.62 }); Z.compressor(-17, -m * (h - 1.6), 1.4); drums(Z, -19, -29, 0, 3.2);
};
const person = (Z: Zone, top: number) => ({ skin: Z.pick([0xe3ad88, 0xc78a5f, 0x9a6038, 0x704327, 0xf3cfb3]), hair: Z.pick([0x1f1a19, 0x4e3020, 0x7a5232, 0xa9a7a3]), top, low: Z.pick([0x3d5a80, 0x2b2d31, 0x55606a]), accent: 0x8c98a4, wear: Z.rnd() < 0.4 ? 2 : 0 });

const market: Design = (Z, h, m) => {
  // Three stalls, and a crate of whatever is in season, which is always squash.
  const stall = (x: number, z: number, a: number, k: number, crop: number[]) => {
    const S = Z.put(x, z, a).S, w = 1.45, d = 1.15; for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { S.beam([u * d, 0, v * w], [u * d, 2.15, v * w], 0.045, STEEL); Z.bump(u * d - 0.05, u * d + 0.05, v * w - 0.05, v * w + 0.05, 0, 2.1); }
    for (let i = 0; i < 6; i++) { const c = i % 2 ? WHITE : k, z0 = -w - 0.1 + ((w * 2 + 0.2) * i) / 6, z1 = -w - 0.1 + ((w * 2 + 0.2) * (i + 1)) / 6; for (const s of [1, -1]) { S.quad([s * (d + 0.15), 2.12, z0], [s * (d + 0.15), 2.12, z1], [0, 2.75, z1], [0, 2.75, z0], c, M.FABRIC, true); S.quad([s * (d + 0.15), 1.9, z0], [s * (d + 0.15), 1.9, z1], [s * (d + 0.15), 2.12, z1], [s * (d + 0.15), 2.12, z0], c, M.FABRIC, true); } }
    S.box(0.55, 0.72, 0, 0.8, 0.06, w * 1.9, WOOD, M.BOARDS); S.box(0.93, 0.38, 0, 0.03, 0.64, w * 1.9, k, M.FABRIC); Z.bump(0.15, 0.96, -w * 0.95, w * 0.95, 0, 0.95);
    crop.forEach((c, i) => { const z = (i - (crop.length - 1) / 2) * 0.62; S.box(0.58, 0.83, z, 0.56, 0.16, 0.54, 0xb08a58, 0, 'tb'); for (let q = 0; q < 9; q++) S.ball(0.4 + (q % 3) * 0.17, 0.9 + (q === 4 ? 0.05 : 0), z - 0.16 + Math.floor(q / 3) * 0.16, 0.085, 0.075, 0.085, 5, c); });
    Z.man(x - 0.5, z, a + 0.1, 'stand', { folk: { ...person(Z, 0x5d7a55), accent: 0xf3f1ea, wear: 32 }, solid: false });
  };
  stall(-5.6, m * (h - 2.4), 0.25 * m, 0xc9352f, [0xd8412f, 0xe8a23a, 0x5f9a4a, 0xd8412f]); stall(-9.8, -m * (h - 2.2), -0.2 * m, 0x2f7a53, [0x6f3f7a, 0xf0c94a, 0xd97a2b]); stall(-14.4, m * (h - 2.3), 0.15 * m, 0x2f64a6, [0xe8a23a, 0xe8a23a, 0xd97a2b, 0x5f9a4a]);
  Z.easel(-3.2, -m * (h - 2), A.card(['TOMATOES', 'also late'], '#efe6cf'), { a: 0.2 * m, w: 0.85 }); Z.man(-7.4, m * 0.3, 1.2 * m, 'stand', { folk: { ...person(Z, 0x8c5a7a), wear: 128 } }); Z.man(-12.2, m * 0.9, 0.9 * m, 'point', { folk: person(Z, 0x4b6f63) }); Z.man(-13, m * 0.1, 0.6 * m, 'phone', { folk: { ...person(Z, 0xb99045), wear: 132 } });
  Z.crate(-6.6, m * (h - 0.7)); Z.crate(-10.9, -m * (h - 0.6), 0xc9352f); Z.table(-17.6, -m * 0.8, 0.2); Z.flags(-3.6, -h + 0.4, h - 0.4, 3.7); Z.truck(-23, -m * (h - 1.7), Math.PI, { box: 0xe8e4d8, color: 0x4f7a5a });
};
/** A spruce, 13 m long. Nobody heard it. */
const tree: Design = (Z, h, m) => {
  // Its top lies over the far curb, its roots stand up at the near one. A tree of this kind is a pile of skirts, one on another.
  const S = Z.put(-9.5, 0, Math.atan2(-(h * 2 - 3) * m, -7)).S, L = 12, p: number[][] = [], r: [number, number][] = []; S.tube([[-L / 2, 0.55, 0], [0, 0.5, 0], [L / 2, 0.45, 0]], [0.3, 0.22, 0.05], 8, 0x6a4b35, M.ROCK);
  for (let i = 0; i < 8; i++) { const f = i / 8, q = 1.75 * (1 - f) + 0.32, x = -L / 2 + 2 + f * (L - 2.1); p.push([x, 0.5, 0], [x + 0.12, 0.5, 0], [x + 1.75 - f * 0.5, 0.52, 0]); r.push([q * 0.55, q * 0.5], [q, q * 0.78], [q * 0.3, q * 0.28]); }
  S.tube(p, r, 11, 0x45704b, M.FOLIAGE); for (let i = 0; i < 14; i++) { const f = i / 14, q = 1.6 * (1 - f) + 0.3, s = i % 2 ? 1 : -1; S.ball(-L / 2 + 2.6 + f * (L - 2.8), 0.34, s * q * 0.86, 0.5, 0.26, 0.42 + q * 0.12, 6, i % 3 ? 0x3d6242 : 0x4d7a53, M.FOLIAGE); } // boughs pressed flat
  S.disc(-L / 2 - 0.12, 0.62, 0, 1.15, 11, 0x5d4633, M.ROCK, -1); S.disc(-L / 2 - 0.06, 0.62, 0, 1.15, 11, 0x6d523b, M.ROCK); for (let i = 0; i < 9; i++) { const q = i * 0.7; S.beam([-L / 2 - 0.1, 0.62, 0], [-L / 2 - 0.42, 0.62 + Math.sin(q) * 1.45, Math.cos(q) * 1.45], 0.07, 0x5a3f2c); }
  Z.bump(-L / 2 - 0.3, -L / 2 + 2, -0.4, 0.4, 0, 1).bump(-L / 2 + 2, 0, -1.4, 1.4, 0, 1.2).bump(0, L / 2 - 1, -0.8, 0.8, 0, 0.9); for (const [x, z] of [[-4.4, 1.5], [-5, 0.9], [-4.7, 2.2]]) { const T = Z.put(x, z * m, 0.4).S; T.cylZ(0, 0.24, 0, 0.24, 0.4, 9, 0xb58b5e); T.cylZ(0, 0.24, 0, 0.245, 0.36, 9, 0x5f4431); }
  Z.easel(-2.8, -m * (h - 2), A.card(['TREE', 'it was tired'], '#efe6cf'), { a: 0.15 * m, w: 0.85 }); Z.man(-5.9, -m * 0.6, Math.PI, 'work'); Z.man(-4.9, -m * 1.9, Math.PI + 0.3, 'lean'); Z.man(-5.6, -m * 3, Math.PI + 0.5, 'point'); Z.cooler(-4.2, m * (h - 1.1), 0.4); Z.truck(-18.5, m * (h - 1.8), -Math.PI / 2 + 0.05, { box: 0x5d6f4a, color: 0xd8702a }); for (let i = 0; i < 5; i++) Z.cone(-13.5 + Z.rnd(-0.6, 0.6), -h + 1 + ((h * 2 - 2) * i) / 4);
};
/** The city is ready for winter here, in any month. */
const salt: Design = (Z, h, m) => {
  const x = -9, z = -m * Math.max(0, h - 3), S = Z.put(x, z).S, r = Math.min(2.9, h - 0.6);
  S.cyl(0, 0, -0.1, r * 0.42, r, r * 0.56, 12, 0xe4e9ec, M.ROCK, false); S.cyl(0, 0, r * 0.42, r * 0.7, r * 0.56, r * 0.1, 12, 0xeef1f3, M.ROCK); S.cyl(0, 0, r * 0.3, r * 0.73, r * 0.75, r * 0.13, 12, 0x2f6fa8, M.FABRIC); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; S.ball(Math.cos(a) * r * 0.62, r * 0.47, Math.sin(a) * r * 0.62, 0.24, 0.1, 0.24, 8, DARK); } Z.p.post(x, Z.z(x, z), r * 0.8, Z.under(x, z) - 0.2, Z.under(x, z) + r * 0.6);
  Z.truck(-12, m * (h - 2), -Math.PI / 2, { box: 0x4f7a9a, color: 0xe5a51d }); { const T = Z.put(-8, m * (h - 2)).S; T.quad([0.25, 0.08, 1.5], [0.25, 0.08, -1.5], [0, 1, -1.5], [0, 1, 1.5], 0xf0a01f, 0, true); T.quad([0, 1, 1.5], [0, 1, -1.5], [0.3, 1.18, -1.5], [0.3, 1.18, 1.5], 0xf0a01f, 0, true); for (const s of [1, -1]) T.beam([0.05, 0.5, s * 0.5], [-0.6, 0.55, s * 0.5], 0.09, DARK); Z.bump(-0.3, 0.35, -1.5, 1.5, 0, 1.1); }
  Z.chair(-4.6, -m * (h - 2.2), 0.2 * m, 0x3a5fa0); Z.man(-4.63, -m * (h - 2.2), 0.2 * m, 'sit', { solid: false }); Z.chair(-4.9, -m * (h - 3.3), -0.1 * m, 0xc9573f); Z.man(-4.93, -m * (h - 3.3), -0.1 * m, 'sit', { solid: false }); Z.cooler(-4.4, -m * (h - 1.3)); Z.shovel(-5.5, -m * (h - 1.6)); Z.easel(-2.6, m * (h - 2.4), A.plate(['SNOW COMMAND', 'on standby', 'since April'], '#2f64a6', '#f3f1ea'), { a: -0.15 * m, w: 0.9, h: 1.1 }); Z.man(-6.6, m * (h - 0.9), 0.3, 'phone'); drums(Z, -16.5, -28, 0, 3.6);
};
/** The youngest crew on the edge. */
const chalk: Design = (Z, h, m) => {
  const p = Z.p.frame(), S = Z.k.S, at = (x: number, z: number) => [x, p.under(x, Z.z(x, z)) + 0.035, Z.z(x, z)], line = (a: number[], b: number[], k: number, w = 0.045) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (-(b[1] - a[1]) / l) * w, v = ((b[0] - a[0]) / l) * w; S.quad(at(a[0] + u, a[1] + v), at(b[0] + u, b[1] + v), at(b[0] - u, b[1] - v), at(a[0] - u, a[1] - v), k, 0, true); }, P = [0xf2efe6, 0xe88aa8, 0x8ec7dc, 0xf0d470, 0xa6d08c];
  // Hopscotch, a sun, a row of houses, and a cat, or a dog.
  const sq = (x: number, z: number, k: number) => { line([x, z], [x - 0.55, z], k); line([x - 0.55, z], [x - 0.55, z + 0.55], k); line([x - 0.55, z + 0.55], [x, z + 0.55], k); line([x, z + 0.55], [x, z], k); }; [[0], [1], [2, 1], [3], [4, 1], [5], [6, 1]].forEach(([i, two], n) => { const x = -4 - i * 0.55, z = m * 1.6; if (two) { sq(x, z - 0.55, P[n % 5]); sq(x, z, P[(n + 1) % 5]); } else sq(x, z - 0.275, P[n % 5]); });
  for (let i = 0; i < 12; i++) { const a = i * 0.5236, b = a + 0.5236, c: [number, number] = [-7.6, -m * (h - 2.4)]; line([c[0] + Math.cos(a) * 0.7, c[1] + Math.sin(a) * 0.7], [c[0] + Math.cos(b) * 0.7, c[1] + Math.sin(b) * 0.7], P[3], 0.06); line([c[0] + Math.cos(a) * 0.9, c[1] + Math.sin(a) * 0.9], [c[0] + Math.cos(a) * 1.35, c[1] + Math.sin(a) * 1.35], P[3], 0.05); }
  for (let i = 0; i < 5; i++) { const x = -10.4, z = -h + 1.6 + i * ((h * 2 - 3.2) / 5), w = (h * 2 - 3.2) / 5 - 0.12, t = 1.1 + 0.5 * ((i * 7) % 3), k = P[(i * 2) % 5]; line([x, z], [x - t, z], k); line([x - t, z], [x - t - 0.5, z + w / 2], k); line([x - t - 0.5, z + w / 2], [x - t, z + w], k); line([x - t, z + w], [x, z + w], k); line([x, z + w], [x, z], k); line([x - t * 0.4, z + w * 0.3], [x - t * 0.7, z + w * 0.3], k); line([x - t * 0.4, z + w * 0.7], [x - t * 0.7, z + w * 0.7], k); }
  const kid = (x: number, z: number, a: number, top: number, mode: 'crouch' | 'stand') => Z.man(x, z, a, mode, { folk: person(Z, top), scale: 0.66 }); kid(-6.2, m * 0.5, 0.6, 0xe0a93a, 'crouch'); kid(-9.6, -m * 0.9, 2.4, 0x4f93b0, 'crouch'); kid(-5.4, -m * 1.3, 0.2, 0xc9573f, 'stand');
  Z.chair(-8.6, m * (h - 1.3), 0.5 * m, 0x3f8f7a); Z.man(-8.63, m * (h - 1.3), 0.5 * m, 'sit', { folk: person(Z, 0x6b7f8c), solid: false }); { const S2 = Z.put(-6.9, m * 1).S; for (let i = 0; i < 6; i++) S2.beam([Math.cos(i * 1.9) * 0.16, 0.03, Math.sin(i * 1.9) * 0.16], [Math.cos(i * 1.9) * 0.16 + 0.09, 0.03, Math.sin(i * 1.9) * 0.16 + 0.05], 0.03, P[i % 5]); }
  Z.easel(-2.6, -m * (h - 1.8), A.card(['WET CHALK', 'please hop around it'], '#efe6cf'), { a: 0.15 * m, w: 0.9 }); Z.cone(-3.6, m * (h - 1.2)); Z.cone(-12.6, 0); Z.cone(-12.4, -m * 1.6, true);
};

interface Side { name: string; build: Design; fronts: Front[]; /** Half the width of street it needs. */ h: number }
const S = (name: string, build: Design, h: number, ...fronts: Front[]): Side => ({ name, build, h, fronts });
/** In turn along the edge, so that neighbours differ and the same one comes back after more than a kilometre, behind another row. */
const STREETS: Side[] = [
  S('trench', trench, 4, 'boards', 'cage', 'mixed', 'plastic', 'bow'), S('market', market, 4.5, 'horses'), S('steel', steel, 3.5, 'jersey', 'cage', 'mixed', 'boards'), S('paint', paint, 3.5, 'frames', 'stakes', 'bow', 'boards'), S('office', office, 4, 'cage', 'mixed', 'plastic', 'jersey'), S('party', party, 3.5, 'horses'),
  S('water', water, 4, 'plastic', 'boards', 'jersey', 'bow'), S('pothole', pothole, 3.5, 'stakes', 'frames', 'boards', 'stakes'), S('sewer', sewer, 4, 'jersey', 'plastic', 'cage', 'mixed'), S('film', film, 4.5, 'bow', 'horses', 'boards'), S('gas', gas, 3, 'frames', 'mixed', 'stakes', 'plastic'), S('tree', tree, 4, 'stakes', 'boards', 'frames', 'bow'),
  S('repave', repave, 4, 'boards', 'jersey', 'bow', 'frames'), S('chalk', chalk, 3.5, 'horses', 'frames', 'horses'), S('salt', salt, 4.5, 'mixed', 'boards', 'cage', 'jersey'),
];
/** Decides what comes into each closed street, once it is known which ones stay open to traffic. */
export function plan(openings: Opening[]) {
  const ends = new Map<string, number>(), used = new Map<string, number>();
  let n = 0, g = 0, c = 0, prev = '';
  const shut = openings.filter((o) => o.way === 'street' && !o.open && !o.steep), all = shut.filter((o) => !o.idle), side = (o: Opening) => (o.side.nx < -0.9 ? 'w' : o.side.nz < 0 ? 'n' : 's'), gate = (o?: Opening) => (o ? GATES[`${o.name} ${side(o)}`] : undefined);
  /** The first of these rows that is neither the last one nor that of the gate that comes next. */
  const other = (l: readonly Front[], k: number, next?: string) => { for (let t = 0; t < l.length; t++) { const f = l[(k + t) % l.length]; if (f !== prev && f !== next) return f; } return l[k % l.length]; };
  const words = (o: Opening) => { const end = ends.get(o.name) ?? 0, text = A.closed(o.name, end, c); ends.set(o.name, end + 1); if (!text[0].startsWith(o.name.toUpperCase()) || !o.name) c++; return text; };
  const own = (o: Opening, text: string[]) => { const q = gate(o); if (q) o.plan = { name: `gate:${o.name}`, text, front: q.front, sign: q.sign, build: q.build }; return !!q; };
  const wide = (o: Opening, text: string[], next?: string) => { const v = g++; o.plan = { name: `grand${v % 3}`, text, front: other(['mixed', 'cage', 'plastic', 'jersey', 'bow'], v, next), build: (Z, w, m) => grand(Z, o, w, m, v) }; };
  const plain = (o: Opening, text: string[], D: Side, f: Front) => { o.plan = { name: D.name, text, front: f, build: (Z, w, m) => { D.build(Z, w, m, o.i); if (o.i % 3 === 0) rear(Z, w); } }; };
  all.forEach((o, i) => {
    const next = gate(all[i + 1])?.front, h = (o.s1 - o.s0) / 2, text = words(o);
    if (own(o, text)) { prev = o.plan!.front ?? ''; return; }
    if (o.name === 'Rush St') { o.plan = { name: 'velvet', text, front: null, build: velvet }; prev = ''; return; }
    if (h >= 7.5) { wide(o, text, next); prev = o.plan!.front!; return; }
    let k = n++ % STREETS.length;
    // The next one in turn that fits, and that nobody has seen on the last blocks: how many streets there are between two of a kind changes with the map.
    const seen = (D: Side) => all.some((q) => q.plan?.name === D.name && Math.hypot(q.x - o.x, q.z - o.z) < 850);
    for (const far of [true, false]) { let t = 0, e = k; while (t < STREETS.length && (STREETS[e].h > h || (far && seen(STREETS[e])))) { t++; e = (e + 4) % STREETS.length; } if (t < STREETS.length) { k = e; break; } }
    const D = STREETS[k], u = used.get(D.name) ?? 0; used.set(D.name, u + 1);
    const f = other(D.fronts, u, next); prev = f; plain(o, text, D, f);
  });
  // The big ones without traffic come last and take what is far away from its like.
  shut.forEach((o, i) => {
    if (!o.idle) return;
    const text = words(o), h = (o.s1 - o.s0) / 2, next = shut[i + 1]?.plan?.front ?? gate(shut[i + 1])?.front;
    prev = shut[i - 1]?.plan?.front ?? '';
    if (own(o, text)) return;
    if (h >= 7.5) { wide(o, text, next); return; }
    const away = (D: Side) => Math.min(1e9, ...shut.filter((q) => q.plan?.name === D.name).map((q) => Math.hypot(q.x - o.x, q.z - o.z))), D = STREETS.filter((q) => q.h <= h && q.name !== shut[i - 1]?.plan?.name && q.name !== shut[i + 1]?.plan?.name).sort((p, q) => away(q) - away(p))[0];
    plain(o, text, D, other(D.fronts, 0, next));
  });
  // In an alley all of it stands to one side: a metre and a bit stays open on the other, as in the streets.
  const kinds = Object.keys(ALLEYS);
  openings.filter((o) => o.way === 'alley' && !o.steep).forEach((o, i) => { const name = nth(kinds, i), v = Math.floor(i / kinds.length), words = nth(A.ALLEY[name], v); o.plan = { name, text: words.flat(), front: null, build: (Z, h, m) => { Z.mid = (-m * GAP) / 2; ALLEYS[name](Z, h - GAP / 2, m, v, words); } }; });
}
/** Puts it there. */
export function side(Z: Zone, o: Opening, h: number, m: number) { const p = o.plan; if (!p) return; if (p.front) front(Z, A.plate(p.text), h, m, p.front, 0, p.sign); p.build(Z, h, m); }

// -------------------------------------------------------------- alleys --
/** What people save their parking spots with after a snowfall, used as a road block. */
const dibs: Nook = (Z, h, m, i, words) => {
  Z.kitchen(0, -h * 0.55, 0.2, nth([0xc9a26c, 0x8c4b38, 0xe0d9c6], i)); Z.kitchen(0.1, 0.1, -0.3, nth([0x8c4b38, 0x5f7f8f, 0xc9a26c], i)); const S = Z.put(0, -h * 0.2, 0.05).S; S.beam([0, 0.72, -0.9], [0, 0.72, 0.95], 0.05, 0xb9a06f);
  Z.chair(0, h * 0.55, 0.15, nth([0x3f8f7a, 0xc9573f, 0x3a5fa0], i)); Z.crate(-0.7, -h * 0.75); Z.crate(-0.75, -h * 0.72, 0xc9352f, 0.3);
  if (i % 2) { const T = Z.put(-0.8, h * 0.25, 0.1 * m).S; T.quad([-0.25, 0, 0.6], [-0.25, 0, -0.6], [0.1, 0.92, -0.6], [0.1, 0.92, 0.6], 0x9fb6c4, 0, true); T.beam([0.2, 0, 0.4], [0.05, 0.9, 0.4], 0.03, STEEL); } // an ironing board, folded
  else { const T = Z.put(-0.9, h * 0.3, 0.4 * m).S; T.box(0, 0.3, 0, 0.42, 0.6, 0.5, 0xe8e6de); T.box(0.22, 0.38, 0, 0.02, 0.3, 0.36, 0x26323a, M.GLASS); T.cyl(0, 0.1, 0.6, 1.25, 0.02, 0.02, 5, GOLD); T.cyl(0, 0.1, 1.2, 1.46, 0.2, 0.11, 9, 0xe6d3a2, 0, false); Z.bump(-0.22, 0.22, -0.25, 0.25, 0, 1); } // a television and a lamp
  Z.sign(-1.6, 0, A.card(words[0]), { w: 0.9, h: 0.55, y: 1.35 }); Z.barricade(-2.4, 0, h * 2 - 0.1, { lamps: 1 });
};
const carts: Nook = (Z, h, m, i, words) => {
  const n = Math.max(3, Math.round((h * 2 - 0.2) / 0.72)); for (let e = 0; e < n; e++) {
    const S = Z.put(-0.4 + 0.1 * (e % 2), (-h + 0.45 + e * 0.72) * m, Z.rnd(-0.15, 0.15)).S, k = (e + i) % 3 === 1 ? 0x2f63a8 : 0x26282b;
    if (i % 2 && e === 1) { S.box(0.1, 0.33, 0, 1, 0.62, 0.58, k); S.box(-0.44, 0.33, 0, 0.07, 0.72, 0.62, k); S.cylZ(0.5, 0.08, 0, 0.12, 0.6, 8, 0x111111); Z.bump(-0.48, 0.62, -0.31, 0.31, 0, 1.2); continue; } // one that fell over
    S.box(0, 0.6, 0, 0.62, 1, 0.58, k); S.box(-0.03, 1.13, 0, 0.72, 0.07, 0.62, k); S.cylZ(-0.28, 0.12, 0, 0.12, 0.6, 8, 0x111111); Z.bump(-0.34, 0.34, -0.31, 0.31, 0, 1.6);
  }
  Z.sign(-1.5, 0, A.plate(words[0]), { w: 1.3, h: 0.6, y: 1.65 }); Z.cone(0.5, -m * (h - 0.4)); Z.barricade(-3, 0, h * 2 - 0.1, { lamps: 2 });
};
const lane: Nook = (Z, h, m, i, words) => { Z.barricade(0, 0, h * 2 - 0.1, { text: A.plate(words[0]) }); Z.heap(-5, m * (h - 1.1), 0.9); Z.plate(-3.4, 0, 2, 1.5); if (i % 3 === 1) Z.toilet(-8.2, -m * (h - 0.8), -m * 1.4); else if (i % 3) Z.spool(-7.8, -m * (h - 0.9), 0.7); else Z.compressor(-8.5, -m * (h - 0.9), 1.55); Z.man(-4.2, -m * (h - 0.8), Math.PI * 0.6 * m, 'lean'); Z.cone(-1.4, m * (h - 0.5)); Z.cone(-6.6, 0.2, true); };
/** A removal van backed up to the street, open and full to the roof. */
const mover: Nook = (Z, h, m, i, words) => {
  const k = nth([0xe0b24a, 0x4f8f8a, 0xc9573f, 0x6a5a8c], i), c = nth(['#e0b24a', '#4f8f8a', '#c9573f', '#6a5a8c'], i), z = m * Math.max(0, h - 1.3), box = [0xc9a26c, 0xb98d5c, 0xd3b283], w = Math.min(1.5, h);
  Z.truck(-6.6, z, Math.PI / 2, { box: k }); const S = Z.put(-3.18, z).S;
  S.box(0, 1.83, 0, 0.04, 1.96, 2.1, 0x211f1c); Z.face(2.2, 0.38, A.banner(words[0][0], c, i % 4 ? '#f3f1ea' : '#3a2a20'), 0.03, 3.03, 0);
  for (let r = 0; r < 3; r++) for (let e = 0; e < 3; e++) if (r * 3 + e !== 7) S.box(0.08, 1.12 + r * 0.56, -0.66 + e * 0.66, 0.16 + Z.rnd(0, 0.1), 0.48 + Z.rnd(-0.06, 0.03), 0.56 + Z.rnd(-0.06, 0.04), Z.pick(box)); S.ball(0.1, 2.35, 0, 0.12, 0.22, 0.24, 8, 0x4f8a4a); // a plant came along
  S.quad([0.04, 0.84, m * 0.15 + 0.35], [1.6, 0.04, m * 0.15 + 0.35], [1.6, 0.04, m * 0.15 - 0.35], [0.04, 0.84, m * 0.15 - 0.35], 0xaeb2b5, 0, true); Z.bump(0, 1.1, m * 0.15 - 0.35, m * 0.15 + 0.35, 0, 0.55);
  Z.barricade(-0.2, -m * (h - w / 2 - 0.05), w, { lamps: 1 }); Z.kitchen(-0.5, m * (h - 0.5), 0.5 * m, 0x8c4b38); { const S = Z.put(-0.9, m * (h - 1.15), 0.15).S; S.box(0, 0.25, 0, 0.5, 0.5, 0.6, 0xc9a26c); S.box(0.03, 0.68, 0.05, 0.42, 0.36, 0.45, 0xb98d5c); Z.bump(-0.27, 0.27, -0.32, 0.32, 0, 0.86); } if (i % 2) Z.man(-2.6, -m * (h - 0.4), 0.3 * m, 'lean', { folk: person(Z, 0x3f5f86) });
};
const couch: Nook = (Z, h, m, i, words) => {
  const S = Z.put(0.4, m * -0.2, Z.rnd(-0.12, 0.12)).S, k = nth([0x7a5f3c, 0x7d4a55, 0x5a6f55, 0x46607f], i), w = Math.min(2, h * 2 - 0.55); S.box(0, 0.26, 0, 0.86, 0.3, w, k, M.FABRIC); S.box(-0.36, 0.62, 0, 0.24, 0.6, w, k, M.FABRIC); for (const s of [1, -1]) { S.box(0.02, 0.44, s * (w / 2 - 0.1), 0.84, 0.36, 0.22, k, M.FABRIC); S.box(0.08, 0.46, s * w * 0.21, 0.62, 0.14, w * 0.38, 0xb79f77, M.FABRIC); } Z.bump(-0.5, 0.45, -w / 2, w / 2, 0, 0.75);
  Z.put(0.4, 0).S.box(0.16, 0.94, m * -0.2, 0.02, 0.32, 0.52, 0xc9a26c); Z.face(0.5, 0.3, A.card(words[1], '#efe6cf'), 0.175, 0.94, m * -0.2, 0, { px: 120 });
  { const L = Z.put(-0.1, m * (h - 0.15)).S; L.cyl(0, 0, 0, 0.04, 0.15, 0.14, 9, DARK); L.cyl(0, 0, 0.04, 1.5, 0.018, 0.018, 5, GOLD); L.cyl(0, 0, 1.42, 1.72, 0.23, 0.13, 10, 0xe6d3a2, M.LAMP, false); }
  Z.barricade(-0.9, 0, h * 2 - 0.1, { text: A.plate(words[0]), lamps: 1 }); Z.crate(0.5, -m * (h - 0.15), 0xc9352f); if (i % 2) Z.man(-2.5, m * 0.4, 0, 'phone');
};
const sale: Nook = (Z, h, m, i, words) => {
  Z.table(-0.5, m * -0.3, Math.PI / 2 * 0); { const S = Z.put(-0.5, m * -0.3).S; S.box(0, 0.88, -0.6, 0.2, 0.22, 0.3, 0x5f7f8f); S.ball(0, 0.92, -0.15, 0.13, 0.13, 0.13, 8, 0x3f7fa8); S.cyl(0, 0.25, 0.77, 1.02, 0.05, 0.09, 8, 0xc9573f); S.box(0.05, 0.79, 0.62, 0.3, 0.06, 0.24, 0x8c4b38); S.box(0.03, 0.85, 0.62, 0.28, 0.06, 0.22, 0x2f5b43); }
  Z.sign(-1.8, m * (h - 0.8), A.card(words[0]), { w: 1, h: 0.6, y: 1.5 }); Z.chair(-2.1, -m * 0.5, 0.1); Z.man(-2.13, -m * 0.5, 0.1, 'sit', { folk: person(Z, nth([0x8c5a7a, 0x3f6f8a, 0xb5743a, 0x5a7a4a], i)), solid: false }); Z.kitchen(-1.7, -m * (h - 0.5), 0.6); Z.crate(0.3, m * (h - 0.6), 0x3f8f62); { const S = Z.put(-1.2, m * (h - 0.4), 0.3).S; for (const y of [0.3, 0.8, 1.3]) S.box(0, y, 0, 0.3, 0.03, 0.5, 0x9b744a); for (const s of [1, -1]) S.box(0, 0.7, s * 0.25, 0.3, 1.4, 0.03, 0x9b744a); for (let k = 0; k < 7; k++) S.box(0, 0.45 + (k % 2) * 0.5, -0.18 + (k % 4) * 0.1, 0.18, 0.24, 0.05, [0xc9352f, 0x2f64a6, 0x3f8f62, 0xe0b24a][k % 4]); Z.bump(-0.15, 0.15, -0.26, 0.26, 0, 1.4); }
  Z.barricade(-3.4, 0, h * 2 - 0.1, { lamps: 1 });
};
const hoop: Nook = (Z, h, m, i, words) => {
  const S = Z.put(-1.8, 0).S; S.box(-0.3, 0.14, 0, 1, 0.28, 0.8, 0x26282b); S.beam([-0.3, 0.2, 0], [0, 3.1, 0], 0.11, DARK); S.box(0.1, 3.35, 0, 0.05, 1.05, 1.7, 0xf3f1ea); for (const [y, w, t, z] of [[3.36, 0.6, 0.05, 0], [2.96, 0.6, 0.05, 0]]) S.box(0.13, y, z, 0.012, t, w, 0xe0572a); for (const s of [1, -1]) S.box(0.13, 3.16, s * 0.28, 0.012, 0.45, 0.05, 0xe0572a); S.tube(Array.from({ length: 13 }, (_, k) => [0.38 + 0.23 * Math.cos((k / 12) * Math.PI * 2), 3.02, 0.23 * Math.sin((k / 12) * Math.PI * 2)]), Array(13).fill(0.018), 5, 0xe0572a, 0, false); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; S.beam([0.38 + 0.22 * Math.cos(a), 3.01, 0.22 * Math.sin(a)], [0.38 + 0.13 * Math.cos(a + 0.5), 2.62, 0.13 * Math.sin(a + 0.5)], 0.012, WHITE); } Z.bump(-0.8, 0.2, -0.4, 0.4, 0, 0.4);
  { const B = Z.put(-0.4, m * 0.7).S; B.ball(0, 0.12, 0, 0.12, 0.12, 0.12, 9, 0xc9642a); } Z.easel(1, -m * (h - 0.6), A.card(words[1], '#efe6cf'), { w: 0.75, h: 0.95 }); Z.man(-3.4, m * 0.5, 0, i % 2 ? 'lean' : 'phone', { folk: person(Z, 0xc9573f) }); Z.barricade(-0.1, 0, h * 2 - 0.1, { low: true }); Z.barricade(-4.6, 0, h * 2 - 0.1, { lamps: 2, text: A.plate(words[0]) }); Z.cooler(-2.6, m * (h - 0.6), 0.2);
};
const ALLEYS: Record<string, Nook> = { dibs, lane, couch, carts, hoop, mover, sale };

// ----------------------------------------------------------- wide streets --
/** A wide street without a story of its own: the full set, with the board that explains it all. `v` counts them. */
function grand(Z: Zone, o: Opening, h: number, m: number, v: number) {
  const k = v % 3, q = v % 2 ? 1 : -1; // the board and the lights change sides
  Z.sign(-2.3, q * m * (h - 2.1), A.project(say(o), nth(A.WHAT, v), nth(A.DATES, v)), { w: 3.2, h: 2.1, y: 2.35 }); if (k !== 1) Z.board(-3, -q * m * (h - 2.4), 0.1 * q * m, A.message(A.lights(o.name, v)));
  Z.drape(-28, -5, -h, m * 1 + (m > 0 ? 0 : h - 1), DIRT, 0, 0.035);
  if (k === 0) { Z.pit(-10, 0, 7, 3.2); Z.excavator(-20, m * 1.5, 0, { turn: 0.3 * m }); Z.excavator(-11, -m * (h - 2.4), -0.1 * m, { color: 0xd9572b, dig: 0, turn: -0.35 * m }); Z.pipes(-9, m * (h - 1.9), { r: 0.5, l: 5, n: 3 }); crew(Z, -5, 0.4 * m, 5, Math.PI); } else if (k === 1) { Z.trailer(-12, m * (h - 4), 0, { text: A.plate(['SITE OFFICE', 'complaints: other door']) }); Z.toilet(-6, m * (h - 0.9), 0); Z.toilet(-6, m * (h - 2.2), 0, 0x3f8f62); Z.roller(-9, -m * (h - 3), 0.1); Z.heap(-17, -m * (h - 3.4), 2.6); Z.excavator(-22, m * 0.5, 0.2, { turn: -0.4 * m }); Z.table(-7.6, -m * 0.6, 0.3); for (const [x, z, a] of [[-8.3, -0.9, 0.3], [-6.95, -0.6, Math.PI + 0.3], [-7.05, 0.35, Math.PI + 0.3]]) Z.man(x, z * m, a * m, 'sit', { solid: false }); Z.man(-5.2, m * 1.6, 0.4 * m, 'phone'); } else { Z.excavator(-10, m * 1.2, 0, { turn: -0.5 * m, dig: 0.2 }); Z.truck(-15, -m * (h - 2), Math.PI, { color: 0xc8452f, box: 0x5d5f63 }); Z.pipes(-8, m * (h - 2.2), { r: 0.75, l: 3, n: 2, color: CONC }); Z.heap(-19, m * (h - 3), 2.4, 0x9a958a); Z.pit(-20, -1, 5, 3); crew(Z, -5, -1.4 * m, 4, 0.7); Z.spool(-5.4, -m * (h - 1.2), 0.85); }
  Z.tower(-15, m * (h - 1.1), 0.1, 7); drums(Z, -5, -28, -m * 0.2 - m * (h * 0.45), 4.6); Z.sign(0.7, -m * (h - 1.7), A.detour(m as 1 | -1, v % 3 === 1 ? 'DETOUR, SORT OF' : 'DETOUR'), { w: 0.95, h: 0.62, y: 1.05 }); rear(Z, h);
}
/** The hut from which somebody minds a bridge, and it is minded well. */
function tender(Z: Zone, x: number, z: number, m: number) {
  const S = Z.put(x, z, -0.2 * m).S, r = 1.35, k = 0xcfc4ab; S.cyl(0, 0, 0, 0.35, r + 0.16, r + 0.14, 8, 0xa59c88, M.STONE); S.cyl(0, 0, 0.35, 1.15, r, r, 8, k, M.STONE, false); S.cyl(0, 0, 1.15, 2.35, r - 0.07, r - 0.07, 8, 0x26323a, M.WINDOW, false); S.cyl(0, 0, 2.35, 2.6, r + 0.05, r + 0.05, 8, k, M.STONE); S.cyl(0, 0, 2.6, 3.7, r + 0.35, 0.12, 8, 0x5f8f7c, M.SHINGLE); S.cyl(0, 0, 3.65, 4.3, 0.05, 0.03, 6, 0x5f8f7c); S.ball(0, 4.3, 0, 0.1, 0.12, 0.1, 7, GOLD);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; S.beam([Math.cos(a) * r, 1.15, Math.sin(a) * r], [Math.cos(a) * r, 2.35, Math.sin(a) * r], 0.13, k); } S.box(r - 0.08, 0.95, 0, 0.08, 1.9, 0.72, 0x5a3b2e); Z.face(0.62, 0.34, A.plate(['BRIDGE TENDER', 'tending'], '#1d6b47', '#f3f1ea'), r - 0.02, 1.35, 0, 0, { px: 150 }); Z.p.post(x, Z.z(x, z), r + 0.1, Z.under(x, z), Z.under(x, z) + 3.4);
}
/** A street that stays open: cars pass between drums, one lane each way, past somebody with a sign. */
export function open(Z: Zone, o: Opening, h: number, m: number, free: (x: number, z: number, r: number) => boolean) {
  const try_ = (x: number, z: number, r: number, f: () => void) => { if (free(x, z, r)) f(); }, v = o.i;
  for (const s of [1, -1]) {
    for (let x = -1; x > -38; x -= 3.3) for (const u of [h - 0.7, h - 2.6]) if (free(x, s * u, 1.35) && !(u === h - 0.7 && free(x, s * (h - 2.6), 1.35))) { Z.drum(x, s * u + Z.rnd(-0.1, 0.1)); break; }
    try_(-15, s * (h - 1.5), 2.2, () => (s === m ? Z.pit(-15, s * (h - 1.35), 5, 1.7) : v % 3 ? Z.pipes(-15, s * (h - 1.3), { n: 2, l: 4.5 }) : Z.spool(-15, s * (h - 1.2), 0.85))); try_(-22, s * (h - 1.5), 2.4, () => (s === m ? (v % 2 ? Z.roller(-22, s * (h - 1.35), 0.03) : Z.compressor(-22, s * (h - 1.3), 1.55)) : Z.heap(-22, s * (h - 1.3), 1.2)));
  }
  const post = (s: number, d: Draw, x: number, w?: { w: number; h: number }) => { for (const z of [h + 1.2, h + 0.4, h - 0.5]) if (free(x, s * z, 1.3)) { Z.sign(x, s * z, d, w); break; } };
  post(-m, A.diamond(A.DIAMONDS[13]), -0.6); post(m, A.diamond(nth(A.DIAMONDS, v)), -4); post(m, A.diamond(['LANE SHIFT', 'YOU TOO']), -24);
  const f = [h - 0.4, h - 1.1, h + 0.9].find((z) => free(-3.2, -m * z, 1.15)) ?? h + 1.4;
  Z.man(-3.2, -m * f, 0, 'stand', { night: true }); const P = Z.put(-2.95, -m * f - 0.42).S; P.beam([0, 0.05, 0], [0, 1.55, 0], 0.035, WOOD); P.box(0, 1.85, 0, 0.02, 0.62, 0.62, 0xb9bcbf); Z.face(0.6, 0.6, (c, w, H) => { c.fillStyle = '#f07c22'; c.fillRect(0, 0, w, H); A.lines(c, ['SLOW'], w / 2, H * 0.3, w * 0.86, H * 0.4, '#1d1c1b'); }, 0.02, 1.85, 0, 0, { key: 'slow' });
  const b = [h - 1.5, h + 1.3].find((z) => free(-9, m * z, 1.9)); if (b) Z.board(-9, m * b, 0, o.name ? A.message(A.lights(o.name, v)) : undefined, -m);
  if (/Halsted/.test(o.name)) { const z = [h + 2.6, h + 3.4, h + 4.4].find((u) => free(-6, -m * u, 2.6) && Z.cls(-6, -m * u) !== C.BUILDING); if (z) tender(Z, -6, -m * z, m); }
}
/** Express lanes and the Drive: always open, always under construction. */
export function fast(Z: Zone, o: Opening, h: number, m: number, free: (x: number, z: number, r: number) => boolean, words: string[]) {
  const paved = (x: number, z: number, l: number, w: number) => { const c = Z.top(x, z); return (c === C.HIGHWAY || c === C.STREET || c === C.PAVED || c === C.PAINT_WHITE) && Z.even(x, z, l, w); };
  // Along the shoulder, on its pavement: the outermost place that is no lane.
  for (const s of [1, -1]) for (let x = 0; x > -46; x -= 4) for (let u = h + 0.5; u > h - 5; u -= 0.7) if (paved(x, s * u, 0.5, 0.7) && free(x, s * u, 1.45)) { Z.drum(x, s * u); break; }
  for (let x = -2; x > -40; x -= 5) if (free(x, 0, 1.6)) Z.drum(x, 0);
  // A gantry over all lanes, on legs beside them.
  const leg = (s: number) => [h + 0.6, h + 1.4, h + 2.4, h + 3.4].find((z) => free(-6, s * z, 1.5)) ?? h + 3.4, z1 = leg(1), z0 = -leg(-1), y = Math.max(Z.under(-6, 0), Z.under(-6, z1), Z.under(-6, z0)) + 6.4, S = Z.k.S;
  for (const z of [z0, z1]) { const w = Z.z(-6, z), g = Z.under(-6, z); Z.p.frame(); S.box(-6, (g + y) / 2, w, 0.4, y - g + 0.8, 0.4, STEEL); Z.p.post(-6, w, 0.3, g, y); }
  Z.p.frame(); const a = Z.z(-6, z0), b = Z.z(-6, z1); for (const [q, r] of [[0.35, 0], [-0.35, 0], [0.35, 0.9], [-0.35, 0.9]]) S.beam([-6 + q, y + r, a], [-6 + q, y + r, b], 0.12, STEEL);
  const n = Math.round((b - a) / 1.6); for (let i = 0; i < n; i++) { const u = a + ((b - a) * i) / n, v = a + ((b - a) * (i + 1)) / n; S.beam([-5.65, y + (i % 2) * 0.9, u], [-5.65, y + ((i + 1) % 2) * 0.9, v], 0.07, STEEL); }
  const mid = (a + b) / 2, w = Math.min(9, (b - a) * 0.5); S.box(-5.5, y + 0.45, mid, 0.25, 2.1, w, DARK); Z.p.board(w - 0.3, 1.9, A.message(words), -5.36, y + 0.45, mid, { px: 56 }); Z.home(-5.4, y + 1.75, mid);
  for (const e of [-1, 1]) Z.lamp(0, 0, e * w * 0.45, 0.14);
  // A truck with an arrow on its back and a cushion behind that, on the shoulder if there is one.
  for (const s of [m, -m]) { let z = 0; for (let u = h + 0.4; u > h - 6 && !z; u -= 0.4) if ([-16, -19, -22, -25].every((x) => paved(x, s * u, 1.2, 1.7) && free(x, s * u, 2.35))) z = s * u; if (!z) continue; Z.truck(-22, z, Math.PI / 2, { color: 0xd8702a, box: 0xd8702a }); const T = Z.put(-18.1, z).S; T.box(0.5, 0.75, 0, 1.1, 0.9, 2.2, 0xf0c02c, M.CORRUGATED); T.box(0.1, 3.7, 0, 0.12, 1.15, 2.3, 0x1c1d1f); T.box(0, 3, 0, 0.1, 0.6, 0.1, STEEL); const dot = (u: number, v: number) => T.box(0.18, 3.7 + v, u * s, 0.05, 0.13, 0.13, 0xffa51f, FLASH); for (let i = -4; i <= 4; i++) dot(i * 0.2, 0); for (const [u, v] of [[0.62, 0.17], [0.62, -0.17], [0.44, 0.33], [0.44, -0.33]]) dot(u, v); Z.shine(0.2, 3.7, 0, 2.2); Z.bump(-0.1, 1.1, -1.1, 1.1, 0, 1.3); break; }
  void o;
}
/** Tracks: trains run through, slowly, past a sign that has been there for a while. */
export function rail(Z: Zone, o: Opening, h: number, fence: boolean) {
  for (const s of fence ? [1, -1] : [1]) { const z = s * (h + (fence ? -0.7 : 0.3)); const S = Z.put(-1, z).S; S.beam([0, 0, 0], [0, 2.3, 0], 0.07, STEEL); S.box(-0.02, 2, 0, 0.03, 0.8, 0.9, 0x9aa0a3); Z.face(0.86, 0.76, s > 0 ? A.plate(nth([['SLOW ZONE', 'since you were born'], ['SLOW ZONE', 'we feel it too'], ['WHISTLE', 'or hum'], ['SLOW ZONE', 'so are the trains']], o.i), '#f0c02c') : A.plate(['END OF SLOW ZONE', 'just kidding']), 0.02, 2, 0); Z.flasher(0, 2.42, 0); }
}
/** A river: a work barge at anchor and a line of floats from bank to bank. */
export function river(Z: Zone, o: Opening, h: number, m: number) {
  const p = Z.p.frame(), S = Z.k.S, n = Math.round((h * 2) / 1.3); for (let i = 0; i <= n; i++) { const z = -h + (i * h * 2) / n; S.ball(0, 0.1, z, 0.24, 0.24, 0.52, 8, i % 5 ? 0xee6a1c : WHITE); } S.beam([0, 0.12, -h], [0, 0.12, h], 0.06, DARK); p.block([[-0.2, -h], [0.2, -h], [0.2, h], [-0.2, h]], -1.5, 0.32);
  const z = m * (h - Math.min(9, h * 0.55)), l = Math.min(20, h * 0.95), i = o.i % 3; Z.put(-9, z, Math.PI / 2 + 0.06 * m); S.box(0, 0.3, 0, l, 1.5, 7, [0x6d4438, 0x3f5a63, 0x54504a][i]); S.box(0, 1.08, 0, l - 0.3, 0.1, 6.7, 0x7d766c); for (const s of [1, -1]) for (let i = -2; i <= 2; i++) S.cylZ((i * l) / 5, 0.5, s * 3.56, 0.36, 0.14, 9, 0x1f2022); Z.bump(-l / 2, l / 2, -3.5, 3.5, -2, 1.13);
  S.box(-l * 0.36, 2, -1.6, 2.6, 1.9, 2.4, 0xd9d2bf); S.box(-l * 0.36, 2.35, -0.38, 1.4, 0.7, 0.04, 0x26323a, M.WINDOW); Z.bump(-l * 0.36 - 1.3, -l * 0.36 + 1.3, -2.8, -0.4, 1, 3); // the cabin
  if (i !== 2) { S.cyl(l * 0.2, 0, 1.1, 1.9, 1.1, 1.1, 12, 0x3a3d41); S.box(l * 0.2 - 0.3, 2.7, 0, 2.6, 1.6, 2, i ? 0xd9572b : YELLOW); S.beam([l * 0.2 + 0.8, 2.6, 0], [l * 0.2 + 6.5, 10.5, 1.5], 0.4, i ? 0xd9572b : YELLOW); S.beam([l * 0.2 + 6.5, 10.4, 1.5], [l * 0.2 + 6.5, 3.4, 1.5], 0.04, DARK); S.box(l * 0.2 + 6.5, 3, 1.5, 0.8, 0.9, 0.8, 0x54504a); Z.bump(l * 0.2 - 1.6, l * 0.2 + 1, -1, 1, 1, 3.5); } else for (let k = 0; k < 3; k++) { const x = l * 0.08 + k * 2.6; S.cyl(x, 0.6, 1.12, 2.4, 0.75, 0.75, 14, 0x2fae5a); S.cyl(x, 0.6, 1.5, 1.6, 0.78, 0.78, 14, 0xe6e7e4, 0, false); S.cyl(x, 0.6, 2.4, 2.5, 0.3, 0.3, 9, DARK); Z.bump(x - 0.7, x + 0.7, -0.1, 1.3, 1, 2.4); } // for the crane, or tanks of the famous green
  for (let i = 0; i < 3; i++) S.box(-0.5 + i * 0.15, 1.3 + i * 0.32, 2.2, 3.4, 0.3, 0.9, WOOD, M.BOARDS);
  S.box(0, 2.4, 3.3, 3.6, 1.3, 0.06, 0x9aa0a3); for (const s of [1, -1]) S.beam([s * 1.6, 1.1, 3.28], [s * 1.6, 3, 3.28], 0.08, STEEL);
  Z.face(3.5, 1.2, A.plate([['RIVER CLOSED FOR CLEANING', 'please come back in 40 years'], ['NO WAKE', 'the crew is asleep'], ['CHANNEL CLOSED', 'dye spill, green, annual']][i]), 0, 2.4, 3.36, -Math.PI / 2, { px: 60 }); Z.flasher(l / 2 - 0.4, 1.1, 3); Z.flasher(-l / 2 + 0.4, 1.1, 3);
  if (i === 2) { Z.put(-9, z - m * 6); for (let k = 0; k < 3; k++) S.cyl(Math.cos(k * 2) * 2.6, Math.sin(k * 2) * 2.2, 0.02 + k * 0.004, 0.03 + k * 0.004, 5.4 - k, 5.3 - k, 18, [0x3aa865, 0x42b970, 0x36a05e][k], M.POOL); } // it is March somewhere
}
/** A path or a trail. */
export const trail = (Z: Zone, o: Opening, h: number, m: number) => {
  const t = /Lakefront/.test(o.name) ? (o.side.nz < 0 ? ['TRAIL CLOSED', 'geese exempt'] : ['TRAIL ENDS', 'legs may go on']) : ['TRAIL CLOSED', 'the view is not'];
  Z.barricade(0, m * 0.35, Math.max(1.6, h * 2 - 0.9), { text: A.plate(t) }); Z.cone(0.4, -m * h); Z.cone(-2.2, -m * h * 0.4); Z.cone(-3.8, m * h * 0.5); Z.heap(-5.5, m * (h + 0.6), 0.9); Z.sign(-7, -m * h, A.detour(0, 'DETOUR'), { w: 1, h: 0.62 }); Z.man(-4.6, -m * (h + 0.4), 0.2 * m, 'lean'); Z.shovel(-4.4, -m * (h + 0.8));
  if (o.i === 1) Z.sign(1.4, m * (h + 1), A.diamond(['GEESE', 'AT WORK']));
};
