import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { arc, balusters, steps, strip } from '../exteriors/masonry';
import type { Kit } from '../exteriors/kit';
import { square, type XZ } from '../exteriors/roofs';

/** Porches and gables on houses of Pierce and Hoyne whose walls are pages of the book, after the assessor's photos of 2008. Frame of a front: +x out of the wall, z to the reader's left. */
const CUT = M.CONCRETE, STONE = M.STONE, LIME = 0xc9bfa8, PALE = 0xd6cdb8, GLASS = 0x2d373e, BLACK = 0x24262a;
/** Pillar of rough blocks. */
const blocks = (D: Shape, x: number, z: number, y0: number, y1: number, w: number, c: number) => { const n = Math.max(2, Math.round((y1 - y0) / 0.46)), h = (y1 - y0) / n; for (let i = 0; i < n; i++) D.box(x, y0 + h * (i + 0.5), z, w * (i % 2 ? 0.94 : 1.04), h - 0.03, w * (i % 2 ? 0.94 : 1.04), c, STONE, 'tb'); };

/** 2129 W Pierce: two limestone porches with flat roofs, joined by a terrace with a stone rail; a wide arched window between them. */
export function pierce2129(k: Kit) {
  const p = k.wall(-2569.9, 1206, -2579.13, 1206.07), D = p.draw, w = 9.2, y = 1.7, top = 5.5, d = 2.5; p.box(d / 2, y / 2 - 0.2, 0.2, d, y + 0.4, w - 0.4, LIME, STONE, 'b'); D.box(d / 2, y - 0.05, 0.2, d + 0.16, 0.14, w - 0.2, PALE, CUT);
  for (const s of [1, -1]) { const z = 0.2 + s * (w / 2 - 1.55); for (const [x, e] of [[d - 0.3, 1.1], [d - 0.3, -1.1], [0.3, 1.1], [0.3, -1.1]]) blocks(D, x, z + e, y, top - 0.6, 0.46, LIME); for (const e of [1.1, -1.1]) p.block([[d - 0.55, z + e - 0.25], [d - 0.05, z + e - 0.25], [d - 0.05, z + e + 0.25], [d - 0.55, z + e + 0.25]], y - 0.2, top); D.box(d / 2, top - 0.36, z, d + 0.1, 0.5, 2.8, LIME, CUT); D.box(d / 2, top - 0.06, z, d + 0.34, 0.14, 3, PALE, CUT); balusters(D, d - 0.16, z - 1.3, z + 1.3, top, 0.62, PALE, 0.42); D.box(d - 0.16, top + 0.68, z, 0.26, 0.12, 2.8, PALE, CUT); }
  // Rail of the terrace with round holes, and the stairs in front of the right-hand porch.
  const z0 = 0.2 + w / 2 - 0.3, z1 = -1.5; D.box(d - 0.14, y + 0.4, (z0 + z1) / 2, 0.22, 0.78, z0 - z1, LIME, CUT, 'b'); D.box(d - 0.14, y + 0.84, (z0 + z1) / 2, 0.34, 0.12, z0 - z1 + 0.1, PALE, CUT); for (let i = 0; i < 8; i++) D.disc(d, y + 0.42, z1 + 0.5 + (i * (z0 - z1 - 1)) / 7, 0.2, 9, 0x5b5348); p.fence(d - 0.14, z0, d - 0.14, z1, y, y + 0.9);
  p.frame(0, 0, -2.85); steps(p, d, d + 2.1, y, 0, 2, LIME); p.frame(); D.box(0.06, y + 1.35, -2.95, 0.12, 2.7, 1.3, PALE, CUT, 'k'); strip(D, 0.13, -3.45, -2.45, y + 0.05, y + 2.4, 0x3a2a22, M.BOARDS); strip(D, 0.14, -3.3, -2.6, y + 0.9, y + 2.2, GLASS, M.WINDOW);
  arc(D, 0.04, 3.5, 0.2, 0, 1.15, 0.03, GLASS, M.WINDOW, 0, Math.PI, 10); strip(D, 0.07, -0.95, 1.35, y + 0.1, 3.5, GLASS, M.WINDOW); arc(D, 0.02, 3.5, 0.2, 1.15, 1.5, 0.2, LIME, CUT, 0, Math.PI, 10); for (const e of [-0.95, 0.2, 1.35]) strip(D, 0.1, e - 0.05, e + 0.05, y + 0.1, 3.5, BLACK); strip(D, 0.11, -0.95, 1.35, 3.44, 3.56, BLACK);
}
/** 1555 N Hoyne: the red tiled roof behind two gables of limestone with round windows, a ledge with a carved rail below them, and the arch of the porch. */
export function hoyne1555(k: Kit) {
  const p = k.wall(...WEST1555), D = p.draw, w = Math.hypot(WEST1555[2] - WEST1555[0], WEST1555[3] - WEST1555[1]), H = 11.6, S = 0xcbbfa3; D.quad([0.1, H - 1.2, w / 2], [0.1, H - 1.2, -w / 2], [-1.9, H + 1.5, -w / 2], [-1.9, H + 1.5, w / 2], 0x8d4238, M.TILE);
  for (const [z, u, n] of [[w * 0.2, 2.9, 2], [-w * 0.29, 2, 1]] as const) { D.box(0.12, H - 1.3, z, 0.34, 3, u, S, STONE, 'k'); D.tri([0.29, H + 0.2, z + u / 2], [0.29, H + 0.2, z - u / 2], [0.29, H + 1.9, z], S, STONE); for (const s of [1, -1]) { D.beam([0.24, H + 0.1, z + s * (u / 2 + 0.1)], [0.24, H + 2, z], 0.22, PALE, CUT); D.quad([0.29, H + 0.2, z + (s * u) / 2], [-1.4, H + 0.2, z + (s * u) / 2], [-1.4, H + 1.9, z], [0.29, H + 1.9, z], 0x8d4238, M.TILE, true); } for (let i = 0; i < n; i++) win(D, 0.3, H - 2, z + (n - 1) * 0.62 - i * 1.24, 0.9, 1.9, { cols: 1, rows: 2, arch: true, trim: PALE, frame: 0x3f6a5c, surround: 0.14 }); }
  D.box(0.35, H - 2.7, w * 0.2, 0.7, 0.16, 3.1, PALE, CUT); balusters(D, 0.6, w * 0.2 - 1.4, w * 0.2 + 1.4, H - 2.62, 0.5, PALE, 0.36);
  const z = -w * 0.27; p.frame(0, 0, z); p.box(0.75, 0.4, 0, 1.5, 1.6, 2.9, S, STONE, 'b'); steps(p, 1.5, 3, 1.2, 0, 1.9, S); D.box(0.05, 2.45, 0, 0.1, 2.5, 1.2, PALE, CUT, 'k'); strip(D, 0.11, -0.48, 0.48, 1.25, 3.5, 0x2f2620, M.BOARDS); strip(D, 0.12, -0.32, 0.32, 2, 3.3, GLASS, M.WINDOW); p.frame(); D.box(0.7, 4.3, z, 1.5, 0.3, 3, S, CUT); arc(D, 1.28, 2.9, z, 1.12, 1.5, 0.18, S, CUT, 0, Math.PI, 9); for (const s of [1, -1]) { D.box(1.3, 2.3, z + s * 1.3, 0.36, 2.3, 0.38, S, STONE, 'b'); D.box(1.36, 3.9, z + s * 0.85, 0.12, 0.6, 1.3, S, CUT, 'k'); }
}
const WEST1555: [number, number, number, number] = [-2461.33, 1130.05, -2461.23, 1136.6];

const NORTH = Math.PI / 2, WEST = Math.PI;
interface Turret { x: number; z: number; r: number; /** Foot, eave and tip in metres over the ground. */ y: [number, number, number]; wall: number; code?: number; roof: number; trim: number; /** Feet of its rows of windows, and how tall these are. */ rows: number[]; high?: number; /** Which way it looks, as the angle of a frame: 0 east, a quarter turn north. */ look: number; sides?: number; frame?: number; tail?: boolean }
/** Round corner tower under a cone. */
function turret(k: Kit, o: Turret) {
  const { x, z, r, y: [y0, y1, tip], wall, code = M.BRICK, roof, trim, rows, high = 1.8, look, sides = 16, frame = BLACK, tail = false } = o, p = k.at(x, z, 0, k.ground(x + Math.cos(look) * (r + 1), z - Math.sin(look) * (r + 1))), D = p.draw; p.block(Array.from({ length: 10 }, (_, i): XZ => [Math.cos(-(i / 10) * Math.PI * 2) * r, Math.sin(-(i / 10) * Math.PI * 2) * r]), y0, y1);
  D.cyl(0, 0, y0, y1, r, r, sides, wall, code, false); if (tail) D.cyl(0, 0, y0 - r * 0.9, y0, 0.2, r, sides, trim, CUT); D.cyl(0, 0, y1 - 0.12, y1 + 0.1, r + 0.12, r + 0.28, sides, trim, CUT); D.cyl(0, 0, y1 + 0.1, tip, r + 0.26, 0.05, sides, roof, M.SHINGLE); D.ball(0, tip + 0.12, 0, 0.1, 0.22, 0.1, 6, BLACK);
  for (const y of rows) { D.cyl(0, 0, y - 0.22, y - 0.04, r + 0.09, r + 0.09, sides, trim, CUT); D.cyl(0, 0, y + high + 0.08, y + high + 0.26, r + 0.07, r + 0.07, sides, trim, CUT); for (const t of [-0.95, 0, 0.95]) { const a = look + t; p.frame(Math.cos(a) * r, 0, -Math.sin(a) * r, a); const w = Math.min(1, r * 0.62); D.box(0, y + high / 2, 0, 0.1, high, w + 0.16, frame, 0, 'k'); strip(D, 0.06, -w / 2, w / 2, y + 0.06, y + high - 0.06, GLASS, t ? M.GLASS : M.WINDOW); strip(D, 0.07, -w / 2, w / 2, y + high * 0.52, y + high * 0.52 + 0.07, frame); } p.frame(); }
}
/** The corner towers of Caton Street: 2131, 2137 and 2151 on the south side, 2152 across from them, and the square dome of 2135. */
export function catonTowers(k: Kit) {
  turret(k, { x: -2580, z: 910.6, r: 1.45, y: [8.4, 12.3, 15.4], wall: 0xa3664c, roof: 0x59615f, trim: 0xd8c9a4, rows: [9.5], high: 1.9, look: NORTH, sides: 8, frame: 0xe8e2d2, tail: true });
  turret(k, { x: -2598, z: 911.6, r: 1.95, y: [-0.3, 11.2, 14.9], wall: 0xc29a62, roof: 0x7b5548, trim: 0xd3c6a6, rows: [1.9, 5.1, 8.3], look: NORTH });
  turret(k, { x: -2639.4, z: 912.5, r: 1.75, y: [-0.3, 8.6, 12.4], wall: 0xb35d40, roof: 0x646a6c, trim: 0xd8c9a4, rows: [1.8, 5.3], high: 2.1, look: NORTH, sides: 8 });
  turret(k, { x: -2648.5, z: 887.1, r: 1, y: [-0.3, 12.1, 16.2], wall: 0xc9c0ae, code: STONE, roof: 0x5f6466, trim: 0xd9d2c1, rows: [2.2, 6, 9.6], high: 1.5, look: -NORTH, sides: 12 });
  // 2152: rough stone before the red brick, wide windows, and three small arches in the gable.
  { const q = k.wall(-2649.14, 887.6, -2640.6, 887.36), E = q.draw, ST = 0xc9c0ae; E.box(0.06, 4.6, 0.95, 0.12, 9.6, 6.2, ST, STONE, 'k'); for (const y of [1.35, 5.1, 8.9]) E.box(0.12, y, 0.95, 0.26, 0.22, 6.3, PALE, CUT, 'k');
    win(E, 0.13, 1.8, 0.7, 2.5, 2.5, { cols: 2, rows: 1, trim: PALE, frame: BLACK, head: 0.4, lit: true }); win(E, 0.13, 5.5, 0.7, 2.5, 2.4, { cols: 2, rows: 1, trim: PALE, frame: BLACK, head: 0.4 }); for (const z of [-1.4]) for (const y of [2, 5.7]) win(E, 0.13, y, z, 0.8, 1.9, { cols: 1, rows: 2, trim: PALE, frame: BLACK, head: 0.3 });
    E.box(0.1, 9.7, 0, 0.2, 1.5, 3.5, ST, STONE, 'k'); for (const z of [1.05, 0, -1.05]) { strip(E, 0.22, z - 0.36, z + 0.36, 9.25, 10.2, GLASS, z ? M.GLASS : M.WINDOW); arc(E, 0.2, 10.2, z, 0, 0.36, 0.03, GLASS, M.GLASS, 0, Math.PI, 7); arc(E, 0.18, 10.2, z, 0.36, 0.52, 0.14, PALE, CUT, 0, Math.PI, 7); } }
  // 2135: a pediment over a pair of round windows, and the dome behind it.
  const p = k.wall(-2586.37, 910.05, -2590.79, 910.16), D = p.draw, H = 8.7, w = 4.6; p.frame(-w / 2 + 0.15, 0, 0); square(D, 0, 0, H - 0.1, H + 1.9, w / 2 + 0.1, w / 2 - 0.35, 0x4b5558, M.SHINGLE); square(D, 0, 0, H + 1.9, H + 3.4, w / 2 - 0.35, 0.35, 0x4b5558, M.SHINGLE); D.box(0, H + 3.45, 0, 0.8, 0.12, 0.8, PALE, CUT); D.cyl(0, 0, H + 3.4, H + 4.6, 0.06, 0.03, 6, BLACK); p.frame();
  D.box(0.16, H - 0.05, 0, 0.46, 0.3, w + 0.3, 0xa9a596, CUT); D.tri([0.3, H + 0.1, w / 2], [0.3, H + 0.1, -w / 2], [0.3, H + 1.35, 0], 0xa9a596, CUT); for (const s of [1, -1]) D.beam([0.2, H + 0.1, s * (w / 2 + 0.15)], [0.2, H + 1.5, 0], 0.26, 0xb9b5a6, CUT);
}
/** Round corners under a cone on five houses near the park: 1521 and 1542 N Hoyne, 2141 W Pierce, 1457 N Leavitt, 1939 W Evergreen, and one on Winchester. */
export const corners: [id: string, x: number, z: number, o: Omit<Turret, 'x' | 'z'>][] = [
  ['hoyne1521', -2459.2, 1240.3, { r: 1.75, y: [-0.3, 12, 16.4], wall: 0x8e4438, roof: 0x66707a, trim: 0xcfc3a8, rows: [2, 5.6, 9.2], look: WEST }],
  ['hoyne1542', -2495.2, 1173.8, { r: 1.7, y: [-0.3, 11.3, 14.8], wall: 0xa56a55, roof: 0x5f6664, trim: 0xb9c2bb, rows: [2, 5.2, 8.6], look: -0.6, sides: 8, frame: 0xe5e3dc }],
  ['pierce2141', -2610.8, 1207.7, { r: 1.75, y: [-0.3, 10.9, 12.4], wall: 0xb9b2a4, code: STONE, roof: 0x3c4043, trim: 0xccc6b8, rows: [1.8, 5, 8.3], look: NORTH }],
  ['leavitt1457', -2669, 1285.6, { r: 1.35, y: [8.3, 11.8, 15.2], wall: 0x7db5a3, code: M.GLOSS, roof: 0x7db5a3, trim: 0x9ccabb, rows: [9], look: WEST, sides: 8, frame: 0x5a3a34 }],
  ['evergreen1939', -2126.8, 1549.9, { r: 1.4, y: [-0.3, 7.9, 11.2], wall: 0x5f8069, code: M.BOARDS, roof: 0x3f4447, trim: 0xe6dfc4, rows: [1.9, 5], look: 2.43, sides: 8, frame: 0xeceae2 }],
  ['winchester1621', -2166.9, 982.6, { r: 1.45, y: [-0.3, 12.4, 15.4], wall: 0xd0cbbb, code: STONE, roof: 0x66756f, trim: 0xdedacb, rows: [1.8, 5.4, 9.1], look: WEST }],
];
export const corner = (x: number, z: number, o: Omit<Turret, 'x' | 'z'>) => (k: Kit) => turret(k, { x, z, ...o });
