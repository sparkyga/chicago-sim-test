import { M } from '../../game/art';
import type { Draw } from '../exteriors/kit';
import * as A from './art';
import type { Opening } from './line';
import { CONC, DARK, DIRT, FLASH, STEEL, TAR, WHITE, WOOD, YELLOW, type Zone } from './parts';

/** What stands in the mouth of a street that ends at the map. `h` is half its width, `m` is 1 or -1: which way round it is built. */
type Design = (Z: Zone, o: Opening, h: number, m: number) => void;

/** Names without their direction, as people say them. */
const say = (o: Opening) => o.name || 'this street';
const nth = <T>(l: readonly T[], i: number) => l[((i % l.length) + l.length) % l.length];

/** The row of barricades across the street. A gap of one metre stays open on one side: wide enough for a person, too narrow for a car. */
function front(Z: Zone, o: Opening, h: number, m: number, sort: 'boards' | 'jersey' | 'mixed' = 'boards', x = 0) {
  const w = h * 2 - 1, n = Math.max(1, Math.round(w / 2.75)), d = w / n, from = m > 0 ? -h : -h + 1, mid = Math.floor(n / 2), text = nth(A.CLOSED, o.i);
  for (let i = 0; i < n; i++) {
    const z = from + d * (i + 0.5), solid = sort === 'jersey' || (sort === 'mixed' && i % 2 === (mid + 1) % 2);
    if (solid && d > 2.2) { Z.jersey(x, z, 1); if (d > 3.05) Z.barricade(x - 0.5, z, Math.min(d - 0.2, 2.4), { lamps: 1 }); else if (i % 2) Z.flasher(0, 0.82, 0); } else Z.barricade(x + (i % 2) * 0.12, z, Math.min(d - 0.12, 2.75), { a: Z.rnd(-0.07, 0.07), lamps: i % 2 ? 1 : 2, text: i === mid ? A.plate(text) : undefined });
  }
  if (sort === 'jersey') Z.sign(x - 0.75, from + d * (mid + 0.5), A.plate(text), { w: 1.5, h: 0.76, y: 1.5 });
}
/** A second row far down the street, for whoever looks past the first. */
const rear: Design = (Z, _o, h, m) => { const n = Math.max(2, Math.round((h * 2) / 3.4)); for (let i = 0; i < n; i++) Z.barricade(-31, -h + ((i + 0.5) * h * 2) / n, 2.3, { a: Math.PI + Z.rnd(-0.12, 0.12), lamps: i % 2 }); void m; };
const drums = (Z: Zone, x0: number, x1: number, z: number, step = 3) => { for (let x = x0; x > x1; x -= step) Z.drum(x, z + Z.rnd(-0.12, 0.12)); };
/** One works, the others see to it that he does. */
function crew(Z: Zone, x: number, z: number, n: number, at: number) {
  Z.man(x, z, at, 'work'); Z.shovel(x + 0.3, z + 0.25);
  for (let i = 1; i < n; i++) { const a = 1.1 + i * 1.15, X = x + Math.cos(a) * 1.9, W = z + Math.sin(a) * 1.7; Z.man(X, W, Math.atan2(-(z - W), x - X), Z.pick(['lean', 'lean', 'stand', 'phone'] as const)); if (i % 2) Z.shovel(X + 0.35, W + 0.2); }
}

// --------------------------------------------------------- side streets --
const trench: Design = (Z, o, h, m) => {
  front(Z, o, h, m); Z.drape(-22, -3.5, -h, h, DIRT, 0, 0.035);
  Z.pit(-8, m * -0.4, 6.2, Math.min(2.8, h)); Z.excavator(-17.5, m * 0.3, 0.1 * m, { turn: 0.25 * m, dig: 0.6 });
  Z.pipes(-7.5, m * (h - 1.1), { n: h > 5.5 ? 3 : 2, l: 5 }); Z.heap(-13, -m * (h - 1.5), 1.6); crew(Z, -4, -m * (h - 1.6), 3, Math.PI);
  Z.cone(-2, m); Z.cone(-2.2, -m * 2); drums(Z, -20, -29, m * (h - 0.6));
};
const repave: Design = (Z, o, h, m) => {
  front(Z, o, h, m); Z.drape(-30, -3, m > 0 ? -h : 0.1, m > 0 ? -0.1 : h, TAR, 0, 0.045); Z.drape(-30, -3, m > 0 ? 0.1 : -h, m > 0 ? h : -0.1, 0x77756f, M.CONCRETE, 0.02);
  Z.roller(-9, -m * (h / 2), 0.03); Z.man(-6, -m * h * 0.5, 0, 'point', {}); Z.truck(-19.5, m * h * 0.5, -Math.PI / 2, { color: 0xc8452f, box: 0x5d5f63 });
  for (let i = 0; i < 9; i++) Z.cone(-3 - i * 2.8, (i % 4 === 2 ? 0.35 : 0) * m, i === 5);
  Z.sign(-1.5, m * (h - 0.9), A.diamond(A.DIAMONDS[11])); Z.man(-12.5, m * (h - 1.2), 0.4 * m, 'lean'); Z.man(-13.4, m * (h - 2.2), -0.3 * m, 'phone'); Z.shovel(-12.2, m * (h - 0.9));
};
const sewer: Design = (Z, o, h, m) => {
  front(Z, o, h, m, 'jersey'); Z.pipes(-7, m * (h - 1.9), { r: 0.75, l: 2.4, n: 2, color: CONC, a: Math.PI / 2 }); Z.pipes(-10.4, m * (h - 1.9), { r: 0.75, l: 2.4, n: 2, color: CONC, a: Math.PI / 2 });
  Z.tent(-6, -m * (h - 1.8)); Z.man(-4.1, -m * (h - 1.2), Math.PI, 'lean'); Z.man(-4.3, -m * (h - 2.6), Math.PI + 0.3 * m, 'stand'); Z.compressor(-10.5, -m * (h - 1.6), Math.PI / 2);
  Z.sign(-2, -m * (h - 1), A.plate(['SEWER TOUR', 'sold out'], '#1d6b47', '#f3f1ea'), { w: 1.3, h: 0.7 }); Z.heap(-15, m * (h - 2), 1.9, 0x9a958a); drums(Z, -13, -28, -m * 0.4, 3.4);
};
const gas: Design = (Z, o, h, m) => {
  front(Z, o, h, m); for (let i = 0; i < 4; i++) Z.plate(-5 - i * 2.6, m * (0.5 + 0.1 * (i % 2)), 2.4, 1.9, Z.rnd(-0.05, 0.05));
  Z.heap(-6, -m * (h - 1.1), 1.1); Z.heap(-8.4, -m * (h - 1.2), 0.8, 0x9c9789); Z.compressor(-12, -m * (h - 1.4), Math.PI / 2 + 0.1); Z.spool(-5, m * (h - 1), 0.7); Z.spool(-7, m * (h - 1), 0.55, 0x3a5fa0);
  crew(Z, -3.8, -m * (h - 2.4), 4, Math.PI * 0.8); Z.sign(-15.5, 0, A.diamond(A.DIAMONDS[8])); for (let i = 0; i < 7; i++) Z.cone(-3 - i * 2, m * (h * 0.42), i === 3);
};
const office: Design = (Z, o, h, m) => {
  front(Z, o, h, m, 'mixed'); Z.trailer(-10, h > 5.5 ? m * 0.4 : 0, 0, { text: A.plate(['SITE OFFICE', 'back in 5 min', '*since March']) });
  Z.toilet(-5, -m * (h - 0.8), 0.1); if (h > 4.6) Z.toilet(-5, -m * (h - 2.1), -0.05, 0x3f8f62); Z.chair(-6.2, m * (h - 2), 0.3 * m); Z.cooler(-6, m * (h - 2.9)); Z.man(-6.27, m * (h - 2), 0.3 * m, 'sit', { solid: false });
  Z.man(-4.5, m * 0.6, 0, 'phone'); Z.tower(-14, -m * (h - 1.2), 0.2); Z.pipes(-17, m * (h - 1.4), { n: 2, l: 4, color: 0x3f6fa8 }); drums(Z, -13, -26, m * 0.2, 4);
};
const party: Design = (Z, _o, h, m) => {
  const n = Math.max(2, Math.round((h * 2 - 1) / 2.6)), d = (h * 2 - 1) / n, from = m > 0 ? -h : -h + 1;
  for (let i = 0; i < n; i++) Z.barricade(0, from + d * (i + 0.5), d - 0.3, { low: false, lamps: 0, text: i === 0 ? A.card(['BLOCK PARTY', 'permit expired 1998'], '#f3f1ea') : undefined });
  Z.table(-6, m * (h - 2.2), 0.06); Z.table(-9.4, m * (h - 2.4), -0.05); Z.grill(-5, -m * (h - 1.2)); Z.man(-5.8, -m * (h - 1.4), 0.2, 'work', { folk: person(Z, 0xb8483a) });
  for (const [x, z, a, k] of [[-13, 0.3, 0.2, 0x3f8f7a], [-13.6, 1.5, -0.3, 0xc9573f], [-12.6, -1.2, 0.7, 0x3a5fa0]] as const) Z.chair(x, z * m, a * m, k); Z.man(-13.03, 0.3 * m, 0.2 * m, 'sit', { folk: person(Z, 0x4b6f63), solid: false }); Z.man(-9.4, -m * 0.7, 0.5, 'dance', { folk: person(Z, 0x8c5a7a) }); Z.man(-10.8, -m * 1.3, 0.1, 'dance', { folk: person(Z, 0xb99045) });
  Z.cooler(-12, m * (h - 1)); Z.flags(-4, -h + 0.4, h - 0.4, 3.6); Z.flags(-12, -h + 0.4, h - 0.4, 3.6); Z.flags(-20, -h + 0.4, h - 0.4, 3.6);
  // The bags board has been waiting for its third player for years.
  for (const s of [0, 1]) { const S = Z.put(-15.5 - s * 6, -m * (h - 1.5), s ? 0 : Math.PI).S; S.quad([-0.6, 0.06, 0.31], [0.6, 0.32, 0.31], [0.6, 0.32, -0.31], [-0.6, 0.06, -0.31], s ? 0x2f63a8 : 0xc9352f, 0, true); S.cyl(0.35, 0, 0.27, 0.29, 0.08, 0.08, 8, 0x151515); }
};
const film: Design = (Z, o, h, m) => {
  front(Z, o, h, m); Z.truck(-14, m * (h - 1.6), Math.PI, { box: 0x2f3f52, color: 0x2f3f52, text: A.banner('LIGHTS, NO CAMERA', '#2f3f52', '#e9dfc4') });
  Z.sign(-2.2, m * 0.8, A.card(['QUIET PLEASE', 'we are waiting for the sun'], '#f0c02c'), { w: 1.5, h: 0.8 });
  for (const [x, z, a] of [[-6, -1.4, 0.4], [-6.4, 0.2, 0], [-6, 1.8, -0.4]] as const) Z.kitchen(x, z, a, 0x26282b);
  Z.man(-6.35, 0.2, 0, 'sit', { folk: person(Z, 0x26282b), solid: false }); Z.man(-4.6, -m * 2.2, 0.9, 'phone', { folk: person(Z, 0x55606a) }); Z.man(-9, -m * 1.2, Math.PI, 'point', { folk: person(Z, 0x26282b) });
  // Camera on its legs under a sheet, a light on a stand, and a house front that is only a front.
  let S = Z.put(-8, -m * 0.4, Math.PI).S; for (let i = 0; i < 3; i++) S.beam([Math.cos(i * 2.1) * 0.5, 0, Math.sin(i * 2.1) * 0.5], [0, 1.2, 0], 0.04, DARK); S.box(0, 1.42, 0, 0.6, 0.35, 0.3, DARK); S.box(0.42, 1.42, 0, 0.3, 0.2, 0.2, 0x111111); Z.p.post(-8, Z.z(-8, -m * 0.4), 0.35, 0, 1.6);
  S = Z.put(-10, -m * (h - 1.2), 0).S; S.beam([0, 0, 0], [0, 3.4, 0], 0.05, STEEL); S.box(0, 3.5, 0, 0.35, 0.7, 0.9, DARK); S.box(-0.19, 3.5, 0, 0.03, 0.6, 0.8, 0xfff3d0, M.LAMP);
  S = Z.put(-22, -m * (h - 3), 0).S; S.box(0, 2.3, 0, 0.12, 4.6, 4.6, 0xa8573f, M.BRICK); for (const [y, z] of [[1.6, 1.2], [3.5, 1.2], [3.5, -1.2]]) S.box(0.07, y, z, 0.04, 1.2, 0.9, 0x26323a, M.GLASS); S.box(0.07, 1.05, -1.2, 0.05, 2.1, 1, 0x2f5b43); for (const z of [1.8, -1.8]) S.beam([-0.05, 3.6, z], [-2, 0, z], 0.1, WOOD); Z.bump(-0.1, 0.1, -2.3, 2.3, 0, 4.6);
};
const pothole: Design = (Z, o, h, m) => {
  front(Z, o, h, m);
  const x = -7, z = 0, S = Z.put(x, z, 0.3).S, r = Math.min(2.2, h - 2);
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, q = r * (0.9 + 0.16 * Math.sin(i * 2.7)), b = a + 0.5, w = r * (0.9 + 0.16 * Math.sin((i + 1) * 2.7)); S.quad([0, 0.045, 0], [Math.cos(b) * w, 0.045, Math.sin(b) * w], [Math.cos(a) * q, 0.045, Math.sin(a) * q], [0, 0.045, 0], 0x4a3a2c, 0, true); S.quad([0, 0.055, 0], [Math.cos(b) * w * 0.72, 0.055, Math.sin(b) * w * 0.72], [Math.cos(a) * q * 0.72, 0.055, Math.sin(a) * q * 0.72], [0, 0.055, 0], 0x6f96a6, M.POOL, true); }
  // Somebody has planted it.
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * (0.72 + 0.2 * (i % 2)), X = Math.cos(a) * q, W = Math.sin(a) * q; S.beam([X, 0, W], [X, 0.42, W], 0.03, 0x4b7a3e); S.ball(X, 0.48, W, 0.09, 0.08, 0.09, 6, [0xd8412f, 0xf0b32c, 0xd98bab][i % 3]); }
  for (let i = 0; i < 6; i++) Z.cone(x + Math.cos(i * 1.05) * (r + 0.7), z + Math.sin(i * 1.05) * (r + 0.7));
  Z.sign(x + r + 1, -m * (h - 1.6), A.card(['HAPPY 10TH BIRTHDAY', 'POTHOLE']), { w: 1.4, h: 0.7 }); Z.man(x + 0.6, m * (r + 1.5), m * -Math.PI / 2, 'lean'); Z.man(x - 0.8, m * (r + 1.6), m * -Math.PI / 2, 'lean'); Z.shovel(x - 0.1, m * (r + 1.7)); Z.heap(-14, -m * (h - 1.4), 1.2, TAR); Z.compressor(-15, m * (h - 1.5), 1.5);
};
const paint: Design = (Z, o, h, m) => {
  front(Z, o, h, m); Z.drape(-30, -3, -h, h, TAR, 0, 0.03);
  // The middle line goes around the cones, and after that it has lost its way.
  const p = Z.p.frame(), S = Z.k.S, at = (i: number) => { const x = -4 - i * 0.7, w = 1.5 * m * Math.exp(-(((x + 11) / 2.6) ** 2)) + (x < -20 ? Math.sin((x + 20) * 0.8) * 1.1 : 0); return [x, w]; };
  for (let i = 0; i < 36; i++) for (const e of [0.12, -0.12]) { const [x0, z0] = at(i), [x1, z1] = at(i + 1), q = (x: number, z: number) => [x, p.under(x, Z.z(x, z)) + 0.05, Z.z(x, z)]; S.quad(q(x0, z0 + e + 0.05), q(x0, z0 + e - 0.05), q(x1, z1 + e - 0.05), q(x1, z1 + e + 0.05), 0xf0bf3c, 0, true); }
  Z.cone(-10.6, 0.1); Z.cone(-11.3, -0.2); let S2 = Z.put(-22, 1.2 * m, -0.4).S; S2.box(0, 0.55, 0, 1.2, 0.5, 0.7, YELLOW); S2.cylZ(0.45, 0.25, 0, 0.25, 0.8, 10, DARK); S2.cylZ(-0.45, 0.25, 0, 0.25, 0.8, 10, DARK); S2.beam([-0.6, 0.7, 0], [-1.2, 1.05, 0], 0.05, DARK); Z.bump(-0.7, 0.7, -0.45, 0.45, 0, 0.9);
  Z.man(-23.6, 1.6 * m, -0.4, 'work'); Z.man(-14, -m * 2.2, 0.5 * m, 'phone'); Z.man(-9, m * (h - 1.3), Math.PI, 'point'); Z.sign(-2, -m * (h - 1), A.diamond(['WET PAINT', 'PROBABLY'])); for (let i = 0; i < 6; i++) Z.cone(-4 - i * 4, -m * (h - 0.8), i === 4);
};
const steel: Design = (Z, o, h, m) => {
  front(Z, o, h, m, 'mixed');
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { const S = Z.put(-8, m * (h - 1.6) + (i - (3 - r) / 2) * 0.42, 0, r * 0.36).S; S.box(0, 0.34, 0, 6, 0.03, 0.3, 0x8a4a35); S.box(0, 0.18, 0, 6, 0.3, 0.03, 0x7c4230); S.box(0, 0.02, 0, 6, 0.03, 0.3, 0x8a4a35); } Z.put(-8, m * (h - 1.6)).bump(-3, 3, -0.85, 0.85, 0, 1.1);
  Z.excavator(-16, -m * (h - 2.3), -0.15 * m, { color: 0xd9572b, dig: 0, turn: 0.5 * m }); Z.spool(-4, -m * (h - 1), 0.85, 0x2b2d31); Z.spool(-6, -m * (h - 1), 0.85, 0xc9352f); Z.tower(-11, -m * (h - 1), 0); crew(Z, -5, -m * 0.6, 3, 0.6); Z.sign(-1.6, m * (h - 1), A.diamond(nth(A.DIAMONDS, o.i + 4)));
};
const water: Design = (Z, o, h, m) => {
  front(Z, o, h, m); Z.pit(-9, m * 0.6, 3.6, 2.6); Z.heap(-12, -m * (h - 1.4), 1.3); Z.pipes(-14.5, m * (h - 1), { n: 2, l: 6, r: 0.28, color: 0x2f6fa8 });
  // A hose, a pump, and a hydrant with a bucket under it.
  const S = Z.put(-9, m * 0.6).S; S.tube([[1.4, 0.75, 0.4], [2.2, 0.7, 0.8], [3, 0.1, 1.4], [5, 0.08, 2.1], [7.8, 0.08, 1.6]], [0.07, 0.07, 0.07, 0.07, 0.07], 6, 0x3a5fa0); Z.drape(-4.4, -1, m * 0.4, m * 0.4 + 2.6, 0x5c7d8a, M.POOL, 0.03);
  Z.man(-6.2, -m * 1.2, Math.PI, 'lean'); Z.man(-6.5, m * (h - 1), Math.PI + 0.4 * m, 'lean'); Z.man(-11.4, m * 2.7, 0.3, 'point'); Z.sign(-1.8, -m * (h - 1), A.plate(['FREE CAR WASH', 'no cars']), { w: 1.2, h: 0.62 }); Z.compressor(-17, -m * (h - 1.6), 1.4); drums(Z, -19, -29, 0, 3.2);
};
const person = (Z: Zone, top: number) => ({ skin: Z.pick([0xe3ad88, 0xc78a5f, 0x9a6038, 0x704327, 0xf3cfb3]), hair: Z.pick([0x1f1a19, 0x4e3020, 0x7a5232, 0xa9a7a3]), top, low: Z.pick([0x3d5a80, 0x2b2d31, 0x55606a]), accent: 0x8c98a4, wear: Z.rnd() < 0.4 ? 2 : 0 });

const STREETS: Design[] = [trench, repave, office, gas, party, sewer, pothole, steel, paint, water, film];
/** Side streets go through all designs in turn; along one side of the map the same one comes back after more than a kilometre. */
export const side: Design = (Z, o, h, m) => { nth(STREETS, o.i * 4 + (o.i > 41 ? 1 : 0) + (o.i > 76 ? 2 : 0))(Z, o, h, m); if (o.i % 3 === 0) rear(Z, o, h, m); };
export const NAMES = STREETS.map((f) => f.name);

// -------------------------------------------------------------- alleys --
/** What people save their parking spots with after a snowfall, used as a road block. */
const dibs: Design = (Z, o, h, m) => {
  Z.kitchen(0, -h * 0.55, 0.2, 0xc9a26c); Z.kitchen(0.1, 0.1, -0.3, 0x8c4b38); const S = Z.put(0, -h * 0.2, 0.05).S; S.beam([0, 0.72, -0.9], [0, 0.72, 0.95], 0.05, 0xb9a06f);
  Z.chair(0, h * 0.55, 0.15, nth([0x3f8f7a, 0xc9573f, 0x3a5fa0], o.i)); Z.crate(-0.7, -h * 0.75); Z.crate(-0.75, -h * 0.72, 0xc9352f, 0.3);
  const T = Z.put(-0.8, h * 0.25, 0.1 * m).S; T.quad([-0.25, 0, 0.6], [-0.25, 0, -0.6], [0.1, 0.92, -0.6], [0.1, 0.92, 0.6], 0x9fb6c4, 0, true); T.beam([0.2, 0, 0.4], [0.05, 0.9, 0.4], 0.03, STEEL); // an ironing board, folded
  Z.sign(-1.6, 0, nth([A.card(['DIBS']), A.card(['DIBS', 'on the whole alley']), A.card(['I SHOVELED THIS', 'in January'])], o.i), { w: 0.9, h: 0.55, y: 1.35 }); Z.barricade(-2.4, 0, h * 2 - 1, { lamps: 1 });
};
const carts: Design = (Z, _o, h, m) => {
  const n = Math.max(3, Math.floor((h * 2 - 0.9) / 0.72)); for (let i = 0; i < n; i++) { const S = Z.put(-0.4 + 0.1 * (i % 2), (-h + 0.45 + i * 0.72) * m, Z.rnd(-0.15, 0.15)).S, k = i % 3 === 1 ? 0x2f63a8 : 0x26282b; S.box(0, 0.6, 0, 0.62, 1, 0.58, k); S.box(-0.03, 1.13, 0, 0.72, 0.07, 0.62, k); S.cylZ(-0.28, 0.12, 0, 0.12, 0.6, 8, 0x111111); Z.bump(-0.34, 0.34, -0.31, 0.31, 0, 1.6); }
  Z.sign(-1.5, 0, A.plate(['ALLEY CLOSED', 'the carts are on a break']), { w: 1.3, h: 0.6, y: 1.65 }); Z.cone(0.5, -m * (h - 0.4)); Z.barricade(-3, 0, h * 2 - 1.2, { lamps: 2 });
};
const lane: Design = (Z, o, h, m) => { Z.barricade(0, m * -0.45, h * 2 - 1, { text: A.plate(nth([['ALLEY CLOSED', 'the other end too'], ['ALLEY CLOSED', 'ask the cat'], ['NO THRU ALLEY', 'nor any other']], o.i)) }); Z.heap(-5, m * (h - 1.1), 0.9); Z.plate(-3.4, 0, 2, 1.5); Z.compressor(-8.5, -m * (h - 0.9), 1.55); Z.man(-4.2, -m * (h - 0.8), Math.PI * 0.6 * m, 'lean'); Z.cone(-1.4, m * (h - 0.5)); Z.cone(-6.6, 0.2, true); };
const mover: Design = (Z, _o, h, m) => { Z.truck(-5, m * Math.max(0, h - 1.75), Math.PI, { box: 0xe0b24a, text: A.banner('ALMOST THERE MOVING CO.', '#e0b24a', '#3a2a20') }); Z.barricade(-0.2, -m * (h - 1.25), Math.min(1.5, h), { lamps: 1 }); Z.kitchen(-0.3, m * (h - 0.8), 0.5, 0x8c4b38); const S = Z.put(-0.6, m * 0.2, 0).S; S.box(0, 0.25, 0, 0.5, 0.5, 0.6, 0xc9a26c); S.box(0.05, 0.68, 0.05, 0.42, 0.36, 0.45, 0xb98d5c); Z.bump(-0.3, 0.3, -0.3, 0.3, 0, 0.86); };
export const alley: Design = (Z, o, h, m) => nth([dibs, lane, carts, mover, lane, dibs, carts], o.i)(Z, o, h, m);

// --------------------------------------------------------- the big gates --
/** A wide street that is closed: the full set, with the board that explains it all. */
export const grand: Design = (Z, o, h, m) => {
  front(Z, o, h, m, 'mixed'); const i = o.i;
  Z.sign(-2.3, m * (h - 2.1), A.project(say(o), nth(A.WHAT, i), nth(A.DATES, i)), { w: 3.2, h: 2.1, y: 2.35 }); Z.board(-3, -m * (h - 2.4), 0.1 * m, A.message(nth(A.MESSAGES, i)));
  Z.drape(-28, -5, -h, m * 1 + (m > 0 ? 0 : h - 1), DIRT, 0, 0.035);
  const v = i % 3;
  if (v === 0) { Z.pit(-10, 0, 7, 3.2); Z.excavator(-20, m * 1.5, 0, { turn: 0.3 * m }); Z.excavator(-11, -m * (h - 2.4), -0.1 * m, { color: 0xd9572b, dig: 0, turn: -0.35 * m }); Z.pipes(-9, m * (h - 1.9), { r: 0.5, l: 5, n: 3 }); } else if (v === 1) { Z.trailer(-12, m * (h - 4), 0, { text: A.plate(['SITE OFFICE', 'complaints: other door']) }); Z.toilet(-6, m * (h - 0.9), 0); Z.toilet(-6, m * (h - 2.2), 0, 0x3f8f62); Z.roller(-9, -m * (h - 3), 0.1); Z.heap(-17, -m * (h - 3.4), 2.6); Z.excavator(-22, m * 0.5, 0.2, { turn: -0.4 * m }); } else { Z.excavator(-10, m * 1.2, 0, { turn: -0.5 * m, dig: 0.2 }); Z.truck(-15, -m * (h - 2), Math.PI, { color: 0xc8452f, box: 0x5d5f63 }); Z.pipes(-8, m * (h - 2.2), { r: 0.75, l: 3, n: 2, color: CONC }); Z.heap(-19, m * (h - 3), 2.4, 0x9a958a); Z.pit(-20, -1, 5, 3); }
  Z.tower(-15, m * (h - 1.1), 0.1, 7); crew(Z, -5, 0.4 * m, 5, Math.PI); Z.man(-4.2, m * (h - 4.2), 0, 'phone'); drums(Z, -5, -28, -m * 0.2 - m * (h * 0.45), 4.6);
  Z.sign(0.6, -m * (h - 0.4), A.detour(m as 1 | -1), { w: 0.95, h: 0.62, y: 1.9 }); rear(Z, o, h, m);
};
/** A street that stays open: cars pass between drums, one lane each way, past somebody with a sign. */
export function open(Z: Zone, o: Opening, h: number, m: number, free: (x: number, z: number, r: number) => boolean) {
  const try_ = (x: number, z: number, r: number, f: () => void) => { if (free(x, z, r)) f(); };
  for (const s of [1, -1]) {
    for (let x = -1; x > -38; x -= 3.3) for (const u of [h - 0.7, h - 2.6]) if (free(x, s * u, 1.35) && !(u === h - 0.7 && free(x, s * (h - 2.6), 1.35))) { Z.drum(x, s * u + Z.rnd(-0.1, 0.1)); break; }
    try_(-15, s * (h - 1.5), 2.2, () => (s === m ? Z.pit(-15, s * (h - 1.35), 5, 1.7) : Z.pipes(-15, s * (h - 1.3), { n: 2, l: 4.5 }))); try_(-22, s * (h - 1.5), 2.4, () => (s === m ? Z.roller(-22, s * (h - 1.35), 0.03) : Z.heap(-22, s * (h - 1.3), 1.2)));
  }
  const post = (s: number, d: Draw, x: number, w?: { w: number; h: number }) => { for (const z of [h + 1.2, h + 0.4, h - 0.5]) if (free(x, s * z, 1.3)) { Z.sign(x, s * z, d, w); break; } };
  post(-m, A.diamond(A.DIAMONDS[13]), -0.6); post(m, A.diamond(nth(A.DIAMONDS, o.i)), -4); post(m, A.diamond(['LANE SHIFT', 'YOU TOO']), -24);
  const f = [h - 0.4, h - 1.1, h + 0.9].find((z) => free(-3.2, -m * z, 1.15)) ?? h + 1.4;
  Z.man(-3.2, -m * f, 0, 'stand', { night: true }); const S = Z.put(-2.95, -m * f - 0.42).S; S.beam([0, 0.05, 0], [0, 1.55, 0], 0.035, WOOD); S.box(0, 1.85, 0, 0.02, 0.62, 0.62, 0xb9bcbf); Z.face(0.6, 0.6, (c, w, H) => { c.fillStyle = '#f07c22'; c.fillRect(0, 0, w, H); A.lines(c, ['SLOW'], w / 2, H * 0.3, w * 0.86, H * 0.4, '#1d1c1b'); }, 0.02, 1.85, 0, 0, { key: 'slow' });
  const b = [h - 1.5, h + 1.3].find((z) => free(-9, m * z, 1.9)); if (b) Z.board(-9, m * b, 0, o.i % 2 ? undefined : A.message(nth(A.MESSAGES, o.i >> 1)), -m);
}
/** Express lanes and the Drive: always open, always under construction. */
export function fast(Z: Zone, o: Opening, h: number, m: number, free: (x: number, z: number, r: number) => boolean, words: string[]) {
  for (const s of [1, -1]) for (let x = 0; x > -46; x -= 4) for (const u of [h - 0.6, h - 1.6, h + 0.5]) if (free(x, s * u, 1.7)) { Z.drum(x, s * u); break; }
  for (let x = -2; x > -40; x -= 5) if (free(x, 0, 1.6)) Z.drum(x, 0);
  // A gantry over all lanes, on legs beside them.
  const leg = (s: number) => [h + 0.6, h + 1.4, h + 2.4, h + 3.4].find((z) => free(-6, s * z, 1.5)) ?? h + 3.4, z1 = leg(1), z0 = -leg(-1), y = Math.max(Z.under(-6, 0), Z.under(-6, z1), Z.under(-6, z0)) + 6.4, S = Z.k.S;
  for (const z of [z0, z1]) { const w = Z.z(-6, z), g = Z.under(-6, z); Z.p.frame(); S.box(-6, (g + y) / 2, w, 0.4, y - g + 0.8, 0.4, STEEL); Z.p.post(-6, w, 0.3, g, y); }
  Z.p.frame(); const a = Z.z(-6, z0), b = Z.z(-6, z1); for (const [q, r] of [[0.35, 0], [-0.35, 0], [0.35, 0.9], [-0.35, 0.9]]) S.beam([-6 + q, y + r, a], [-6 + q, y + r, b], 0.12, STEEL);
  const n = Math.round((b - a) / 1.6); for (let i = 0; i < n; i++) { const u = a + ((b - a) * i) / n, v = a + ((b - a) * (i + 1)) / n; S.beam([-5.65, y + (i % 2) * 0.9, u], [-5.65, y + ((i + 1) % 2) * 0.9, v], 0.07, STEEL); }
  const mid = (a + b) / 2, w = Math.min(9, (b - a) * 0.5); S.box(-5.5, y + 0.45, mid, 0.25, 2.1, w, DARK); Z.p.board(w - 0.3, 1.9, A.message(words), -5.36, y + 0.45, mid, { px: 56 });
  for (const e of [-1, 1]) S.cylZ(-5.4, y + 1.75, mid + e * w * 0.45, 0.14, 0.1, 9, 0xffa51f, FLASH);
  void m; void o;
}
/** Tracks: trains run through, slowly, past a sign that has been there for a while. */
export function rail(Z: Zone, o: Opening, h: number, fence: boolean) {
  for (const s of fence ? [1, -1] : [1]) { const z = s * (h + (fence ? -0.7 : 0.3)); const S = Z.put(-1, z).S; S.beam([0, 0, 0], [0, 2.3, 0], 0.07, STEEL); S.box(-0.02, 2, 0, 0.03, 0.8, 0.9, 0x9aa0a3); Z.face(0.86, 0.76, s > 0 ? A.plate(['SLOW ZONE', 'since you were born'], '#f0c02c') : A.plate(['END OF SLOW ZONE', 'just kidding']), 0.02, 2, 0); Z.flasher(0, 2.42, 0); }
  void o;
}
/** A river: a work barge at anchor and a line of floats from bank to bank. */
export function river(Z: Zone, o: Opening, h: number, m: number) {
  const p = Z.p.frame(), S = Z.k.S, n = Math.round((h * 2) / 1.3); for (let i = 0; i <= n; i++) { const z = -h + (i * h * 2) / n; S.ball(0, 0.1, z, 0.24, 0.24, 0.52, 8, i % 5 ? 0xee6a1c : WHITE); } S.beam([0, 0.12, -h], [0, 0.12, h], 0.06, DARK); p.block([[-0.2, -h], [0.2, -h], [0.2, h], [-0.2, h]], -1.5, 0.32);
  const z = m * (h - Math.min(9, h * 0.55)), l = Math.min(20, h * 0.95); Z.put(-9, z, Math.PI / 2 + 0.06 * m); S.box(0, 0.3, 0, l, 1.5, 7, 0x6d4438); S.box(0, 1.08, 0, l - 0.3, 0.1, 6.7, 0x7d766c); for (const s of [1, -1]) for (let i = -2; i <= 2; i++) S.cylZ((i * l) / 5, 0.5, s * 3.56, 0.36, 0.14, 9, 0x1f2022); Z.bump(-l / 2, l / 2, -3.5, 3.5, -2, 1.13);
  S.box(-l * 0.36, 2, -1.6, 2.6, 1.9, 2.4, 0xd9d2bf); S.box(-l * 0.36, 2.35, -0.38, 1.4, 0.7, 0.04, 0x26323a, M.WINDOW); Z.bump(-l * 0.36 - 1.3, -l * 0.36 + 1.3, -2.8, -0.4, 1, 3); // the cabin
  S.cyl(l * 0.2, 0, 1.1, 1.9, 1.1, 1.1, 12, 0x3a3d41); S.box(l * 0.2 - 0.3, 2.7, 0, 2.6, 1.6, 2, YELLOW); S.beam([l * 0.2 + 0.8, 2.6, 0], [l * 0.2 + 6.5, 10.5, 1.5], 0.4, YELLOW); S.beam([l * 0.2 + 6.5, 10.4, 1.5], [l * 0.2 + 6.5, 3.4, 1.5], 0.04, DARK); S.box(l * 0.2 + 6.5, 3, 1.5, 0.8, 0.9, 0.8, 0x54504a); Z.bump(l * 0.2 - 1.6, l * 0.2 + 1, -1, 1, 1, 3.5);
  for (let i = 0; i < 3; i++) S.box(-0.5 + i * 0.15, 1.3 + i * 0.32, 2.2, 3.4, 0.3, 0.9, WOOD, M.BOARDS);
  S.box(0, 2.4, 3.3, 3.6, 1.3, 0.06, 0x9aa0a3); for (const s of [1, -1]) S.beam([s * 1.6, 1.1, 3.28], [s * 1.6, 3, 3.28], 0.08, STEEL);
  Z.face(3.5, 1.2, A.plate(nth([['RIVER CLOSED FOR CLEANING', 'please come back in 40 years'], ['CHANNEL CLOSED', 'dye spill, green, annual'], ['NO WAKE', 'the crew is asleep']], o.i)), 0, 2.4, 3.36, -Math.PI / 2, { px: 60 }); Z.flasher(l / 2 - 0.4, 1.1, 3); Z.flasher(-l / 2 + 0.4, 1.1, 3);
}
/** A path or a trail. */
export const trail: Design = (Z, o, h, m) => {
  Z.barricade(0, m * 0.35, Math.max(1.6, h * 2 - 0.9), { text: A.plate(nth([['TRAIL CLOSED', 'the view is not'], ['TRAIL CLOSED', 'runners may jog in place'], ['TRAIL ENDS', 'legs may go on'], ['TRAIL CLOSED', 'geese exempt']], o.i)) }); Z.cone(0.4, -m * h); Z.cone(-2.2, -m * h * 0.4); Z.cone(-3.8, m * h * 0.5); Z.heap(-5.5, m * (h + 0.6), 0.9); Z.sign(-7, -m * h, A.detour(0, 'DETOUR'), { w: 1, h: 0.62 }); Z.man(-4.6, -m * (h + 0.4), 0.2 * m, 'lean'); Z.shovel(-4.4, -m * (h + 0.8));
};
