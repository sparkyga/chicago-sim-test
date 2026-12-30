import { M } from '../../game/art';
import { cornice, shellTop, win } from '../exteriors/facade';
import { blade, box, write, type Kit } from '../exteriors/kit';
import { bar, flat, roofed, skirt, type XZ } from '../exteriors/roofs';
import { mine } from '../exteriors/facade';
import { walk } from '../exteriors/houses';
import { doorway } from './lincolnwest-church';
import { flight } from './parts/schools';
import { DARK, long, oriel, Q, turret, type Oriel } from './lincolnwest-parts';
import { goods } from './lincolneast-indoors';

/** The corner houses of the landmark district along Armitage Avenue and Halsted Street, after photographs: their walls are pages in world/book/lincolnwest.ts,
 *  here is the pressed metal. */
const LIME = 0xcdc2aa, SLATE = 0x4e5358;
/** Bays on a mapped wall, all of the same metal. */
const bays = (k: Kit, a: XZ, b: XZ, y: number, all: Omit<Oriel, 'at'>, at: number[]) => { const p = k.wall(...a, ...b, y), l = long(a, b); for (const u of at) oriel(p, l, { ...all, at: u }); return p; };
/** A triangle over the cornice of a wall: `u` from its left end. */
function pediment(k: Kit, a: XZ, b: XZ, y: number, u: number, w: number, h: number, color: number, trim = color, arch = false) {
  const p = k.wall(...a, ...b, y), D = p.draw, m = long(a, b) / 2 - u, x = 0.32, n = arch ? 8 : 2, P = (i: number): [number, number] => { const t = i / n; return [m + w / 2 - w * t, arch ? Math.sin(t * Math.PI) * h : (1 - Math.abs(t * 2 - 1)) * h]; };
  for (const [d, s] of [[x, 1], [-0.1, -1]]) for (let i = 0; i < n; i++) { const [za, ya] = P(i), [zb, yb] = P(i + 1), q = [[d, 0, za], [d, 0, zb], [d, yb, zb], [d, ya, za]]; if (s < 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], color); }
  for (let i = 0; i < n; i++) { const [za, ya] = P(i), [zb, yb] = P(i + 1); bar(D, [x - 0.12, ya + 0.04, za], [x - 0.12, yb + 0.04, zb], 0.26, trim); }
}

/** A metal cornice along a mapped wall, for houses whose turret would be cut by the one of the rules. */
const eaves = (k: Kit, a: XZ, b: XZ, y: number, h: number, color: number, d = 0.55) => { const p = k.wall(...a, ...b, y); cornice(p.draw, 0, h - 0.55, 0, long(a, b), d, 0.75, color, { step: 0.55, ends: 0.1 }); };
/** Armitage and Kenmore: grey-green metal, two bays down the side, a dome that one sees from the L. */
export function n1024(k: Kit) {
  const y = 5.14, body = 0xcfcec6, trim = 0xe2e0d8, frame = 0xeceae2;
  turret(k, -370.4, 200.9, y, { r: 2.5, y0: 5, y1: 16.7, sills: [5.6, 8.9, 12.6], h: 2, body, trim, panel: 0xbfbdb3, frame, to: Q * 1.5, bowl: 1.35, crown: 'cone', top: 3, roof: 0xb9b9ae });
  bays(k, [-372, 173.9], [-370.9, 199.5], y, { w: 3.3, y0: 5, y1: 11.7, sills: [5.7, 8.9], body, trim, frame }, [17.5, 8.5]);
  eaves(k, [-368.7, 201.9], [-363, 201.7], y, 15.3, trim); eaves(k, [-372, 173.9], [-370.9, 199.5], y, 15.3, trim);
  const p = k.wall(-368.7, 201.9, -363, 201.7, y), D = p.draw; for (const z of [1, -1.6]) { D.box(0.12, 7.95, z, 0.26, 0.16, 2, LIME); for (const s of [1, -1]) D.beam([0.2, 8.02, z + s], [0.2, 8.55, z], 0.13, LIME); D.quad([0.1, 8, z + 1], [0.1, 8, z - 1], [0.1, 8.5, z], [0.1, 8.5, z], LIME); }
}
/** Armitage and Racine: turret and bay all cream white, thin diamonds and grids of small squares between the windows (street picture of 2020). */
export function n1170(k: Kit) {
  const y = 5.07, o = { y0: 4.9, y1: 16.4, sills: [5.7, 9.1, 12.5], h: 1.95, body: 0xdad5c8, trim: 0xe9e5da, panel: 0xcfc9ba, gems: 0x8f897b, frame: 0xf0ece0, lines: 0xa8a294, bowl: 0.5 };
  turret(k, -672.1, 206.5, y, { ...o, r: 2.25, to: Q * 1.5 }); turret(k, -660, 206.4, y, { ...o, r: 2.35, n: 8, to: Q, span: 1.6 });
}
/** Seminary and Wisconsin: a wide brown turret over an old corner shop, with a rail on top. */
export function n1920(k: Kit) { turret(k, -455.2, 395.6, 5.08, { r: 2.5, y0: 4.7, y1: 12.1, sills: [5.5, 8.9], h: 2, body: 0x58483e, trim: 0x6a574a, panel: 0x4d3f36, frame: 0x3a3330, to: 1.17, bowl: 1, crown: 'rail', roof: 0x4a4440 }); }
/** Clifton and Armitage: white bays, stone arches over the doors, a turret with a slate cone at each end. */
export function n2000(k: Kit) {
  const y = 5.14, body = 0xe0dbcd, trim = 0xefebdf, o = { r: 2.25, y0: 4.6, y1: 15.2, sills: [5.4, 8.9], h: 2, knob: 0xf0ede2, body, trim, frame: DARK, bowl: 0.8, crown: 'cone' as const, top: 3.6, roof: SLATE };
  turret(k, -593, 204.5, y, { ...o, to: Q / 2 }); turret(k, -593.8, 165.6, y, { ...o, to: -Q / 2 });
  for (const [x, z] of [[-593, 204.5], [-593.8, 165.6]]) { const q = k.at(x, z, 0, y), S = q.draw; for (const yy of [12.6, 13.5, 14.3]) S.cyl(0, 0, yy, yy + 0.16, 2.36, 2.36, 20, trim); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; q.frame(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2, -a); S.disc(0.08, 13.9, 0, 0.24, 8, 0xcfc9b8); } q.frame(); }
  { const q = k.at(-592.8, 204.4, 0, y), S = q.draw; S.cyl(0, 0, -0.3, 4, 2.15, 2.15, 14, body, M.CONCRETE); q.frame(Math.SQRT1_2 * 2.1, 0, Math.SQRT1_2 * 2.1, -Q / 2); doorway(S, 0.02, 0, 1.1, 2.3, { trim, wood: 0x3c3431, round: true, rings: 1, deep: 0.08 }); S.cyl(0.75, 0, -0.1, 4.2, 0.13, 0.13, 10, trim); q.frame(); }
  eaves(k, [-592.4, 202.5], [-593, 167], y, 12.2, 0xd2cab6, 0.45); eaves(k, [-614.3, 206], [-594.7, 205.7], y, 12.2, 0xd2cab6, 0.45);
  const p = bays(k, [-592.4, 202.5], [-593, 167], y, { w: 3.4, d: 1, y0: 4.6, y1: 11.9, sills: [5.4, 8.9], h: 2, body, trim, frame: DARK }, [10, 25.5]), D = p.frame().draw;
  for (const z of [12.5, 0, -12.5]) { // a rough arch, a dark porch behind it
    const r = 1.35, s = 2.3, N = 9, P = (i: number, e: number, x: number) => { const a = (Math.PI * i) / N; return [x, s + Math.sin(a) * e, z + Math.cos(a) * e]; };
    D.box(0.03, s / 2, z, 0.06, s, r * 2, 0x241f1c, 0, 'k'); D.box(0.08, 1.05, z, 0.1, 2.1, 1.5, 0x4a2e22, M.BOARDS, 'k');
    for (let i = 0; i < N; i++) { D.quad([0.06, s, z], [0.06, s, z], P(i + 1, r, 0.06), P(i, r, 0.06), 0x241f1c); const e = r + (i % 2 ? 0.75 : 0.95); D.quad(P(i, r, 0.2), P(i, e, 0.2), P(i + 1, e, 0.2), P(i + 1, r, 0.2), i % 2 ? LIME : 0xc1b59d, M.STONE, true); D.quad(P(i, r, 0), P(i, r, 0.2), P(i + 1, r, 0.2), P(i + 1, r, 0), LIME, 0, true); }
    for (const e of [1, -1]) D.box(0.1, s / 2, z + e * (r + 0.38), 0.2, s, 0.76, LIME, M.STONE, 'k'); for (let i = 0; i < 3; i++) D.box(0.35 + i * 0.3, 0.36 - i * 0.16, z, 0.32, 0.8 - i * 0.3, 2.6, LIME, M.CONCRETE, 'kb');
  }
}
/** Belden and Clifton: a black turret, black bays on orange brick. */
export function n1125(k: Kit) {
  const y = 5.7, body = 0x313235, trim = 0x44464a, o = { body, trim, panel: 0x3a3b3f, frame: 0x55575b };
  turret(k, -584.9, -378, y, { ...o, r: 2.2, y0: 4.3, y1: 15.1, sills: [4.9, 8.2, 11.5], h: 2, to: -Q * 1.5, bowl: 0.4 });
  bays(k, [-585.9, -376.8], [-585.2, -346.3], y, { ...o, w: 2.9, y0: 4.3, y1: 10.8, sills: [5, 8.2], h: 1.9 }, [8.5, 20]);
}
/** Where the L crosses: two old corners of Bissell Street, and the stone house beside the tracks. */
export function bissell(k: Kit) {
  turret(k, -189.3, 197.6, 5.4, { r: 1.95, y0: 4.7, y1: 14.9, sills: [5.4, 8.5, 11.8], h: 1.95, body: 0x8e9197, trim: 0xa3a6ab, panel: 0x858890, frame: 0xdad8d0, to: Q / 2, bowl: 0.7, roof: 0x777a80 });
  pediment(k, [-196.2, 198], [-190.8, 197.8], 5.4 + 14.3, 2.6, 4.6, 1.7, 0x75322d, 0x2f2d2c);
  bays(k, [-168.4, 198.5], [-164.4, 198.4], 5.47, { w: 4.3, d: 0.6, square: true, y0: 4.7, y1: 12.9, sills: [5.4, 8.9], h: 2, body: 0x37383a, trim: 0x4b4d50, panel: 0x2f3032, frame: 0x6c6e70, pair: true, hat: 'tall', roof: 0x4a4b4e }, [2]);
  turret(k, -231.6, 198, 5.41, { r: 2.35, n: 8, y0: 4.7, y1: 12.9, sills: [5.4, 8.9], h: 2, body: 0x4a4b4a, trim: 0x5d5e5c, panel: 0x414241, frame: 0x8d8c86, to: Q / 2, span: 1.8, bowl: 0.6, crown: 'cone', top: 3.6, roof: 0x47494c });
}
/** The row south-east of Bissell: green, blue with gold, grey-blue, mint. Nothing else in the city is as colourful. */
export function lindau(k: Kit) {
  const g = 0x2f5144;
  turret(k, -169.1, 218.2, 5.41, { r: 2.5, y0: 4.7, y1: 15.3, sills: [5.4, 8.7, 12.1], h: 2.1, body: g, trim: 0x3b6152, panel: 0x29493d, frame: 0xd9d6c8, lines: 0xddd3b2, to: -Q * 1.5, bowl: 0.8, roof: 0x2b453b });
  pediment(k, [-161.1, 217], [-168.1, 217.1], 5.41 + 14.7, 2.9, 5, 1.9, g, 0x3b6152); pediment(k, [-161.1, 217], [-168.1, 217.1], 5.41 + 13, 2.9, 3.4, 1.4, 0x29493d, 0xb9b08f, true);
  const N = { w: 3.5, y0: 4.7, y1: 11.7, sills: [5.4, 8.7], h: 2, pair: true };
  bays(k, [-150.8, 217.3], [-161.1, 217.7], 5.61, { ...N, body: 0x3c5078, trim: 0x4d628c, panel: 0xc9a85c, frame: 0xd8d6cc, hat: 'hip', roof: 0x5a6680 }, [2.4, 7.7]);
  const p = bays(k, [-141.6, 217.1], [-150.8, 217.3], 5.58, { ...N, w: 3.3, body: 0x8593a3, trim: 0x9ba7b4, panel: 0x74828f, frame: 0xc6ccd0 }, [2.3, 6.9]), D = p.frame().draw;
  for (const z of [2.3, -2.3]) { D.box(0.5, 12.05, z, 0.24, 0.6, 1.3, 0x8593a3); D.ball(0.5, 12.7, z, 0.12, 0.5, 0.42, 8, 0x9ba7b4); D.cyl(0.5, z, 13.1, 13.6, 0.09, 0.02, 6, 0x9ba7b4); for (const s of [1, -1]) D.ball(0.5, 12.35, z + s * 0.62, 0.1, 0.26, 0.26, 8, 0x9ba7b4); }
  turret(k, -133, 218, 5.54, { r: 2.15, y0: 4.7, y1: 11.9, sills: [5.4, 8.8], h: 2, body: 0xb5cfc4, trim: 0xc9ddd3, panel: 0xa7c3b7, frame: 0x4a5a55, to: -Q / 2, bowl: 0.7, crown: 'dome', roof: 0x9fc2b4 });
}
/** 907 with two witch hats, beside the old music school at 909, which has a file of its own. */
export function aldine(k: Kit) {
  const o = { n: 8, y0: 4.6, y1: 12.2, sills: [5.4, 8.8], h: 2, span: 1.4, to: -Q, bowl: 0.6, crown: 'cone' as const, roof: 0x3f4347 };
  turret(k, -109, 216.7, 5.32, { ...o, r: 1.95, top: 3.6, body: 0x7f98ab, trim: 0x9db1bf, frame: 0xdfe3e2 }); turret(k, -105.2, 216.8, 5.32, { ...o, r: 1.55, top: 4.4, body: 0xd8cc9f, trim: 0xe6dcb8, frame: 0x6d6350 });
}
/** Fremont Street: a brown turret and two stone fronts side by side. */
export function fremont(k: Kit) {
  turret(k, -69.3, 194.9, 5.48, { r: 2.15, y0: 4.7, y1: 12.1, sills: [5.4, 8.8], h: 2, body: 0x6b5344, trim: 0x7f6655, panel: 0x5f4a3d, frame: 0x3c322c, to: Q * 1.5, bowl: 0.6, roof: 0x55443a });
  bays(k, [-52, 195], [-44.3, 194.9], 5.55, { w: 3.5, y0: 4.7, y1: 11.6, sills: [5.4, 8.7], h: 1.95, body: 0xc4c6c1, trim: 0xd6d7d1, panel: 0xb4b7b2, frame: 0xe6e5df, hat: 'gable', roof: 0x8d8f8c }, [2.4]);
  const p = bays(k, [-42.2, 195.4], [-34.9, 195.3], 5.56, { w: 3.5, y0: 4.7, y1: 11.6, sills: [5.4, 8.7], h: 1.95, body: 0xcdd0cf, trim: 0xdedfdc, panel: 0xbfc3c3, frame: 0x4d4a45 }, [2.6]), D = p.frame().draw, z = 3.65 - 2.6;
  // Scrolls and a shell over the bay.
  D.box(0.55, 12.1, z, 0.5, 0.75, 2.7, 0xbfb5a2, M.CONCRETE, 'b'); shellTop(D, 0.35, 12.45, z, 0.95, 0.45, 0xc9bfab, 0xb3a994, 0xcfc6b3); for (const s of [1, -1]) D.ball(0.55, 12.62, z + s * 1.2, 0.2, 0.34, 0.34, 8, 0xc4baa6); D.cyl(0.55, z, 13.3, 13.9, 0.14, 0.05, 8, 0xc9bfab);
}
export function dayton(k: Kit) { // the turret is thinner the higher it gets
  turret(k, 32.4, 215.1, 5.51, { r: 2, y0: 5, y1: 15, sills: [5.6, 8.9, 12.2], h: 2, body: 0x3a3e43, trim: 0x4b5057, panel: 0x35527a, frame: 0x6a6f76, to: -Q * 1.5, bowl: 1.4, crown: 'rings', roof: 0x33373c });
  bays(k, [74.8, 192.9], [87.7, 192.8], 5.66, { w: 3.1, y0: 4.7, y1: 10.9, sills: [5.4, 8.2], h: 1.95, body: 0xb16a5e, trim: 0xc27d70, panel: 0xa55f54, frame: 0xe6ddcf, hat: 'gable', roof: 0x9a5a50 }, [2.7, 10.2]);
}
/** Halsted Street from Armitage to Dickens. */
export function halsted(k: Kit) {
  // 2002: a cornice that is deeper than any other, with a small pediment.
  for (const [a, b] of [[[89.9, 192.8], [113.4, 192.3]], [[113.4, 192.3], [112.7, 177.4]]] as [XZ, XZ][]) { const p = k.wall(...a, ...b, 5.71); if (b[0] < 113.3) { cornice(p.draw, 0, 13.3, 0, long(a, b), 0.95, 1.15, 0xe0d8c2, { step: 0.75, ends: 0.8 }); } else cornice(p.draw, 0, 13.6, -9, 5.5, 0.7, 0.85, 0xe0d8c2, { step: 0.75 }); }
  pediment(k, [113.4, 192.3], [112.7, 177.4], 5.71 + 14.4, 7.4, 4.6, 1.15, 0xd6cdb6, 0xe6dfcb);
  turret(k, 111.4, 152, 5.79, { r: 2.4, n: 8, y0: 4.7, y1: 15, sills: [5.4, 8.8, 12.2], h: 2, body: 0x67483b, trim: 0x7b594a, panel: 0x5c4034, frame: 0x332822, to: 0, span: 1.4, bowl: 0.6, roof: 0x4f382e });
  bays(k, [111.8, 139.2], [111.6, 125.8], 5.89, { w: 3.1, y0: 4.7, y1: 11.3, sills: [5.4, 8.5], h: 2, body: 0xdfddd3, trim: 0xefede4, frame: 0xf0eee6, panel: 0xd2d0c6 }, [2.4, 11]);
  // 2010: blue shutters.
  const p = k.wall(112.2, 162.6, 112, 154.9, 5.82); for (const z of [2.4, 0, -2.4]) { win(p.draw, 0.05, 4.7, z, 1.15, 1.7, { cols: 2, rows: 2, frame: 0x5b7f9f, trim: 0xe6e3da }); for (const s of [1, -1]) p.draw.box(0.09, 5.55, z + s * 0.82, 0.07, 1.75, 0.45, 0x7fa0bf, M.LOUVER, 'k'); }
}
/** 2024 N Halsted: an upright red sign and a green one under it, both of glass tubes. */
export function tapas(k: Kit) { const p = k.wall(111.4, 116.5, 111, 109.6, 6.06); blade(p, 'TAPAS', { z: 3, y: 6.6, h: 3.4, d: 0.85, body: 0x7c1d1a, css: '#8d1f1b', color: '#ff8a70', gap: 0.5, wide: 0.28 }); const D = p.draw; D.box(1, 5.95, 3, 1.35, 0.75, 0.28, 0x14351f); for (const s of [1, -1]) p.board(1.3, 0.7, (c, w, h) => { box(c, 0, 0, w, h, '#14351f'); write(c, 'BAR', w / 2, h / 2, w * 0.8, h * 0.66, '#5dff8a', { lit: true }); }, 1, 5.95, 3 + s * 0.17, { a: (-s * Math.PI) / 2, px: 64, key: 'bar' }); }
export function dickens(k: Kit) {
  turret(k, 105.8, -11.2, 6.04, { r: 2.45, y0: 4.8, y1: 16.6, sills: [5.5, 9, 12.7], h: 2.1, body: 0x34363b, trim: 0x474a50, panel: 0x2d2f34, frame: 0x5c5f66, to: Q / 2, bowl: 0.6, roof: 0x2d2f33 });
}
/** Webster and Bissell: a black turret with its foot like a saucer, an ornate bay farther along. */
export function n922(k: Kit) {
  const y = 5.93, o = { body: 0x36383c, trim: 0x4a4d52, panel: 0x2c2e32, frame: 0xc9c7bf }; turret(k, -177.2, -207.5, y, { ...o, r: 2.25, y0: 4.7, y1: 13, sills: [5.5, 9], h: 2, to: Q * 1.5, bowl: 0.5 });
  bays(k, [-177.1, -205.7], [-164.3, -206.4], y, { ...o, body: 0x57493f, trim: 0x6b5b4f, panel: 0x4b3e35, w: 2.8, y0: 4.7, y1: 11.6, sills: [5.5, 8.8] }, [10.6]);
}
/** Dickens Avenue: the row house with the witch hat. */
export function rowhouse(k: Kit) { turret(k, -274.3, -4.7, 5.64, { r: 1.65, n: 8, y0: 4.6, y1: 8.7, sills: [5.4], h: 2.1, body: 0x55635a, trim: 0x74827a, panel: 0x4a574f, frame: 0xc9ccc2, to: Q * 1.5, bowl: 0.8, crown: 'cone', top: 2.9, roof: 0x575a5c }); }

/** The bank at Halsted and Armitage: brick with cream stone, a steep slate roof and one tall pointed gable over the door. */
export function bank(k: Kit) {
  const R: XZ[] = [[95.5, 213], [95.8, 228.2], [114.6, 227.9], [114.4, 212.7]], y = 5.6, E = 8.6, p = k.at(105, 220.4, 0, y), D = p.draw, r = mine(p, R), brick = 0x90503f, st = 0xddd2b8, sl = 0x5d6461;
  const top = skirt(D, r, E + 0.1, E + 4.6, 3.1, sl, M.SHINGLE); flat(D, top, E + 4.6, 0x77776f); p.block(r, E, E + 2.4);
  for (const [a, b, m] of [[R[2], R[3], 0], [R[1], R[2], 1], [R[3], R[0], 2]] as [XZ, XZ, number][]) {
    const w = k.wall(...a, ...b, y), S = w.draw, l = long(a, b), u = l / 2; cornice(S, 0, E - 0.5, 0, l, 0.5, 0.75, st, { ends: 0.3 }); S.box(0.05, 2.2, 0, 0.1, 4.7, l + 0.06, brick, M.BRICK, 'kb'); S.box(0.1, 0.45, 0, 0.16, 1.1, l + 0.1, st, M.STONE, 'kb'); S.box(0.1, 4.62, 0, 0.18, 0.2, l + 0.1, st, 0, 'k');
    const bay = (z: number) => { win(S, 0.11, 1.1, z, 2.1, 3, { cols: 3, rows: 3, frame: DARK, trim: st, surround: 0.14, lit: true }); goods(w, 'office', 0.138, 1.12, 4.08, z - 1.02, z + 1.02, Math.abs(Math.round(z)) % 3); S.box(0.14, 4.4, z, 0.3, 0.42, 0.4, st); };
    if (m) { for (let i = 0, n = m === 1 ? 4 : 4; i < n; i++) bay(-u + (l * (i + 0.5)) / n); continue; }
    bay(u - 2.1); bay(-u + 2.1);
    // The gable: brick, with stone along its edge and a half-round window.
    const g = 4.1, G = 7, N = 12, C = (t: number): [number, number] => { const s = Math.abs(t); return [t * g, E + (s > 0.82 ? 0.75 : 0.75 + G * Math.pow(1 - s / 0.82, 1.18))]; };
    for (let i = 0; i < N; i++) { const [za, ya] = C(1 - (2 * i) / N), [zb, yb] = C(1 - (2 * (i + 1)) / N); S.quad([0.2, E - 0.6, za], [0.2, E - 0.6, zb], [0.2, yb, zb], [0.2, ya, za], brick, M.BRICK); S.quad([-0.35, E - 0.6, zb], [-0.35, E - 0.6, za], [-0.35, ya, za], [-0.35, yb, zb], brick, M.BRICK); bar(S, [-0.07, ya + 0.05, za], [-0.07, yb + 0.05, zb], 0.6, st, M.CONCRETE); }
    w.bump(-0.35, 0.2, -g * 0.5, g * 0.5, E, E + 3.4);
    const f = E + 1.9, rr = 1.25; for (let i = 0; i < 10; i++) { const P = (j: number, e: number, x: number) => [x, f + Math.sin((Math.PI * j) / 10) * e, Math.cos((Math.PI * j) / 10) * e]; S.quad([0.23, f, 0], [0.23, f, 0], P(i + 1, rr, 0.23), P(i, rr, 0.23), 0x35424c, M.WINDOW); S.quad(P(i, rr, 0.27), P(i, rr + 0.2, 0.27), P(i + 1, rr + 0.2, 0.27), P(i + 1, rr, 0.27), brick - 0x101010); if (i % 2 && i < 9) S.beam([0.27, f, 0], P(i, rr, 0.27), 0.05, DARK); } S.box(0.26, f - 0.08, 0, 0.14, 0.16, rr * 2 + 0.5, st);
    // Middle window with a rounded hood and a small balcony, the arched stone door under it.
    win(S, 0.2, 5.1, 0, 1.3, 2.1, { cols: 2, rows: 3, frame: DARK, trim: st, surround: 0.24, lit: true }); shellTop(S, 0.2, 7.5, 0, 1.15, 0.24, st, st, st, 8, 0.6); for (const s of [1, -1]) S.box(0.26, 6.15, s * 1.25, 0.08, 2.1, 0.5, 0x23282c, M.LOUVER, 'k'); S.box(0.45, 4.95, 0, 0.7, 0.14, 2.2, DARK); for (const e of [-1, -0.5, 0, 0.5, 1]) S.beam([0.76, 5, e], [0.76, 5.75, e], 0.035, DARK); S.beam([0.76, 5.75, -1.05], [0.76, 5.75, 1.05], 0.05, DARK);
    doorway(S, 0.06, 0, 1.7, 3.2, { trim: st, wood: 0x2b3430, round: true, deep: 0.3 }); for (const s of [1, -1]) { S.box(0.3, 3.4, s * 1.75, 0.2, 0.12, 0.12, DARK); S.ball(0.45, 3.55, s * 1.75, 0.17, 0.17, 0.17, 8, 0xfff0cf, M.LAMP); }
  }
}
export function pediments(k: Kit) { for (const u of [4.8, 11.6]) pediment(k, [-255.2, 218.8], [-269.7, 219.1], 5.28 + 12.2, u, 2.9, 1.15, 0x4a443d, 0x5a534a); }
/** 954 W Webster: a gable of stone like a flame between two small towers, an arch over the middle door. */
export function flame(k: Kit) {
  const a: XZ = [-264.8, -207.3], b: XZ = [-258.2, -207.6], p = k.wall(...a, ...b, 5.95), D = p.draw, l = long(a, b), st = 0xb9a483, E = 8.7, N = 10, H = (t: number) => (Math.abs(t) > 0.86 ? 0 : 0.2 + 2.5 * (1 - Math.abs(t) / 0.86) + 1.5 * Math.exp(-((t / 0.12) ** 2)));
  for (let i = 0; i < N * 2; i++) { const s = 1 - i / N, t = 1 - (i + 1) / N, za = (s * l) / 2, zb = (t * l) / 2; D.quad([0.12, E, za], [0.12, E, zb], [0.12, E + H(t), zb], [0.12, E + H(s), za], st, M.STONE); D.quad([-0.3, E, zb], [-0.3, E, za], [-0.3, E + H(s), za], [-0.3, E + H(t), zb], st, M.STONE); bar(D, [-0.09, E + H(s), za], [-0.09, E + H(t), zb], 0.46, 0xc8b492, M.CONCRETE); }
  for (const s of [1, -1]) { D.box(0.08, E - 0.2, s * (l / 2 - 0.3), 0.55, 1.9, 0.6, st, M.STONE, 'b'); D.box(0.08, E + 0.85, s * (l / 2 - 0.3), 0.68, 0.2, 0.74, 0xc8b492); } D.box(0.16, E - 0.05, 0, 0.18, 0.2, l, 0xc8b492, 0, 'k');
}

/** The double houses of the Bissell Street landmark district, 2100 block, 1883: orange-red brick, cream stone cut like ears around the windows, black wooden cornices, one high
 *  flight of steps. `twin`: the doors between two brick piers that end in little slate towers. `tower`: a projecting middle under a steep slate roof with a dormer. `gable`: a low
 *  pediment over the middle. */
function pair(k: Kit, a: XZ, b: XZ, y: number, kind: 'twin' | 'tower' | 'gable') {
  const p = k.wall(...a, ...b, y), D = p.draw, l = long(a, b), E = 9.8, F = 1.75, sl = 0x4c5157, iron = 0x26272a, br = 0xa05c44, cr = 0xd9cba6, G = 0x24282a;
  D.box(0.05, E / 2 - 0.2, 0, 0.1, E + 0.4, l + 0.04, br, M.BRICK, 'kb'); for (const [y1, h] of [[F - 0.15, 0.26], [5.35, 0.2]]) D.box(0.1, y1, 0, 0.14, h, l + 0.06, cr, M.CONCRETE, 'k');
  /** A window with its stone: a lintel that is higher in the middle and hangs down at both sides. */
  const ears = (x: number, y0: number, z: number, w: number, h: number) => { win(D, x, y0, z, w, h, { cols: 1, rows: 2, frame: G, trim: cr, lit: Math.abs(z * 7 + y0) % 3 < 1.2 }); D.box(x + 0.08, y0 + h + 0.17, z, 0.17, 0.34, w + 0.5, cr, M.CONCRETE, 'k'); D.box(x + 0.09, y0 + h + 0.42, z, 0.17, 0.2, w * 0.5, cr, M.CONCRETE, 'k'); for (const s of [1, -1]) D.box(x + 0.08, y0 + h - 0.25, z + s * (w / 2 + 0.14), 0.17, 0.55, 0.26, cr, M.CONCRETE, 'k'); };
  const eave = (x: number, z: number, w: number) => cornice(D, x, E - 0.75, z, w, 0.75, 1, iron, { step: 0.55, ends: 0.1 });
  /** A steep roof with a flat top, `w` half as wide as it is. */
  const roof = (x: number, z: number, w: number, d: number, h: number, f: number, e: number) => { const A = [[x, e, z + w], [x, e, z - w], [x - d, e, z - w], [x - d, e, z + w]], T = [[x - f, e + h, z + w - f], [x - f, e + h, z - w + f], [x - d + f, e + h, z - w + f], [x - d + f, e + h, z + w - f]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; D.quad(A[i], A[j], T[j], T[i], sl, M.SHINGLE); D.beam(T[i], T[j], 0.14, iron); } D.quad(T[0], T[1], T[2], T[3], 0x55585b); };
  const dormer = (x: number, e: number, w: number, h: number) => { D.box(x - 0.5, e + h * 0.3, 0, 1, h * 0.6, w, iron); win(D, x + 0.01, e + 0.15, 0, w * 0.6, h * 0.45, { cols: 1, rows: 2, frame: 0x55585c, trim: iron }); for (const s of [1, -1]) D.quad([x + 0.15, e + h * 0.6, s * w * 0.72], [x + 0.15, e + h, 0], [x - 1.5, e + h, 0], [x - 1.5, e + h * 0.6, s * w * 0.72], sl, M.SHINGLE, true); D.quad([x + 0.05, e + h * 0.6, w * 0.65], [x + 0.05, e + h * 0.6, -w * 0.65], [x + 0.05, e + h - 0.04, 0], [x + 0.05, e + h - 0.04, 0], iron); };
  const u = l / 2 - 1.05; for (const s of [1, -1]) for (const z of [u, u - (kind === 'tower' ? 1.35 : 1.75)]) { ears(0.1, F + 0.75, s * z, 0.95, 2.1); ears(0.1, 6.3, s * z, 0.95, 1.9); win(D, 0.1, 0.35, s * z, 0.95, 0.95, { cols: 2, rows: 1, frame: G, trim: cr }); }
  if (kind === 'tower') { // two doors beside the projecting middle
    D.box(0.3, E / 2, 0, 0.7, E, 3.9, br, M.BRICK, 'kb'); p.bump(0, 0.65, -1.95, 1.95, 0, E); for (const z of [0.72, -0.72]) { ears(0.65, F + 0.75, z, 0.95, 2.1); ears(0.65, 6.3, z, 0.95, 1.9); } eave(0.65, 0, 3.9); roof(0.7, 0, 1.95, 3.6, 2.7, 0.55, E + 0.2); dormer(1, E + 0.3, 1.5, 2.9);
    for (const s of [1, -1]) { eave(0.1, s * (l / 4 + 0.98), l / 2 - 1.95); p.frame(0, 0, 0); win(D, 0.1, F + 0.05, s * 2.75, 0.85, 2.5, { cols: 1, rows: 3, frame: G, trim: cr, surround: 0.12, sill: false, lit: true }); ears(0.1, 6.3, s * 2.75, 0.55, 1.9); flight(p, 0.1, s * 2.75, 1.25, 1.1, F, 0x77736c); D.ball(-0.2, E + 0.35, s * 2.9, 0.55, 0.8, 0.85, 10, sl, M.SHINGLE, 0, 1); }
  } else {
    const c = kind === 'gable' ? 0.27 : 0.1; eave(0.1, 0, l); for (const z of [0.42, -0.42]) win(D, c, 6.45, z, 0.55, 1.75, { cols: 1, rows: 2, frame: G, trim: cr, surround: 0.1 }); for (const z of [0.68, -0.68]) { p.frame(0, F, 0); D.box(c + 0.02, 1.35, z, 0.06, 2.8, 1.25, br - 0x101010, 0, 'k'); p.frame(0, F, 0); doorway(D, c + 0.03, z, 0.95, 1.95, { trim: cr, wood: 0x1f2b33, round: true, rings: 1, deep: 0.06, leaves: 1 }); p.frame(); }
    D.box(0.65, 5.1, 0, 1.2, 0.3, 4.6, iron); D.box(0.6, 4.85, 0, 0.9, 0.25, 4.2, iron); for (const s of [1, -1]) for (const z of [2.1, 1.9]) D.box(0.4, 4.55, s * z, 0.6, 0.5, 0.12, iron); flight(p, 0.1, 0, 2.7, 1.2, F, 0x77736c);
    if (kind === 'twin') for (const s of [1, -1]) { const z = s * 1.85; D.box(0.35, 7.4, z, 0.6, 5.6, 1.05, br, M.BRICK, 'k'); D.box(0.38, 4.75, z, 0.75, 0.3, 1.25, cr, M.CONCRETE); win(D, 0.65, 6.7, z, 0.45, 1.5, { arch: true, cols: 1, rows: 1, frame: G, trim: cr, surround: 0.14 }); D.box(0.2, E + 0.35, z, 1.3, 0.6, 1.35, iron); roof(0.85, z, 0.68, 1.3, 1.5, 0.22, E + 0.6); D.box(0.2, E + 2.12, z, 1.05, 0.16, 1.1, iron); }
    else { D.box(0.18, E / 2 - 0.3, 0, 0.16, E - 0.9, 5.4, br, M.BRICK, 'k'); for (const s of [1, -1]) D.box(0.2, E / 2 - 0.3, s * 2.75, 0.2, E - 0.9, 0.3, cr, M.CONCRETE, 'k'); const t = E + 0.25; D.quad([0.95, t, 3.6], [0.95, t, -3.6], [0.95, t + 1.35, 0], [0.95, t + 1.35, 0], iron); for (const s of [1, -1]) { D.beam([1, t, s * 3.75], [1, t + 1.45, 0], 0.26, 0x35373a); D.quad([1, t + 0.04, s * 3.7], [-1.6, t + 0.04, s * 3.7], [-1.6, t + 1.45, 0], [1, t + 1.45, 0], sl, M.SHINGLE, true); } D.box(1, t + 1.5, 0, 0.3, 0.5, 0.5, iron); }
    if (kind === 'twin') dormer(0.25, E + 0.2, 1.5, 1.9);
  }
  for (const z of kind === 'tower' ? [2.75, -2.75] : [0]) { const [x0, , z0] = p.world(4, 0, z), [x1, , z1] = p.world(7.5, 0, z); walk(k, [[x0, z0], [x1, z1]], kind === 'tower' ? 1.2 : 2.2); }
}
export function bissellRow(k: Kit) {
  pair(k, [-201.2, -3.6], [-201.2, -17.4], 5.81, 'gable'); pair(k, [-201.6, -19.5], [-201.6, -32.9], 5.9, 'gable'); pair(k, [-202, -35.1], [-202.2, -48.4], 5.89, 'tower'); pair(k, [-202.3, -50.3], [-202.6, -63.9], 5.89, 'twin');
}
export function bissellRow2(k: Kit) { pair(k, [-202.2, -72], [-202.9, -86.3], 5.92, 'tower'); pair(k, [-203.2, -88.4], [-203.7, -102.1], 5.97, 'twin'); pair(k, [-203.7, -103.4], [-203.6, -116.9], 5.96, 'gable'); pair(k, [-204, -118.9], [-204.1, -132], 6, 'twin'); }
/** The tower from which the trains are sent to the Brown Line or on to Howard. */
export function signal(k: Kit) {
  const p = k.at(-230.6, 164.2, 0, 5.51), D = p.draw, w = 0xd2cab6, r = 0x6b5d4f; const x0 = -3.9, x1 = 3.4 /* the Brown Line passes at 5.3 */, z0 = -5.5, z1 = 5; p.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 9.2, 13.4);
  D.box((x0 + x1) / 2, 9.75, (z0 + z1) / 2, x1 - x0, 1.1, z1 - z0, w, M.CONCRETE); D.box(x0 + 1.4, 11.5, (z0 + z1) / 2, 2.8, 2.5, z1 - z0, w, M.CONCRETE);
  const glass = (z: number, l: number, n: number) => { D.quad([0, 10.3, z + l / 2], [0, 10.3, z - l / 2], [0, 12.7, z - l / 2], [0, 12.7, z + l / 2], 0x5d6f78, M.WINDOW); for (let i = 0; i <= n; i++) D.box(0.04, 11.5, z - l / 2 + (l * i) / n, 0.1, 2.4, 0.1, 0xbdb6a4, 0, 'ktb'); D.box(0.04, 11.9, z, 0.09, 0.08, l, 0xbdb6a4, 0, 'k'); };
  p.frame(x1 - 0.1, 0, (z0 + z1) / 2, 0); glass(0, z1 - z0 - 0.2, 8); const X = (x0 + 2.8 + x1) / 2, L = x1 - x0 - 2.9; p.frame(X, 0, z1 - 0.1, -Q); glass(0, L, 5); p.frame(X, 0, z0 + 0.1, Q); glass(0, L, 5); p.frame();
  D.box((x0 + x1) / 2 + 0.2, 13, (z0 + z1) / 2, x1 - x0 + 2.2, 0.34, z1 - z0 + 3, r); D.box((x0 + x1) / 2 + 0.2, 13.2, (z0 + z1) / 2, x1 - x0 + 2, 0.1, z1 - z0 + 2.8, 0xb9b6ac);
}
/** 1134 at Clifton and 935 at Bissell. */
export function n1134(k: Kit) {
  const y = 5.18, o = { body: 0xc4bb98, trim: 0xa8583a, panel: 0xcfc6a4, frame: 0x57483a, h: 2.05, y0: 4.7, y1: 14.9, sills: [5.4, 8.6, 11.9] }; turret(k, -571.2, 205.3, y, { ...o, r: 2.3, n: 8, to: Q * 1.5, bowl: 0.4 });
  const p = bays(k, [-570, 205.9], [-557.2, 205.6], y, { ...o, w: 3.2, y1: 14.2, hat: 'hip', roof: 0x8a4034 }, [10.4]), D = p.frame().draw; D.box(0.2, 2.2, 1.6, 0.4, 5, 3.4, 0xc3ad8a, M.HEWN, 'kb'); D.box(0.25, 4.75, 1.6, 0.6, 0.3, 3.7, 0xd3c09c); p.bump(0, 0.4, -0.1, 3.3, 0, 4.8); doorway(D, 0.4, 1.6, 1.5, 2.6, { trim: 0xd3c09c, wood: 0x2e2621, round: true, rings: 2, deep: 0.2 });
}
export function n935(k: Kit) {
  const y = 5.44, o = { body: 0xa9bcc4, trim: 0xc6d3d7, panel: 0x98adb6, frame: 0xe6e8e4, h: 1.95, y0: 4.7, y1: 12.7, sills: [5.4, 8.8] }; turret(k, -188.4, 218.3, y, { ...o, r: 2.35, n: 8, to: -Q / 2, bowl: 0.4 });
  bays(k, [-188, 219.4], [-203.7, 218.1], y, { ...o, w: 3.2 }, [11.4]); const p = k.at(-195.7, 227, 0, y), R = mine(p, [[-203.7, 218.1], [-203.2, 235.5], [-187.8, 235.4], [-188, 218.1]]), T = skirt(p.draw, R, 12.4, 15, 0.9, 0x5b6066, M.SHINGLE); flat(p.draw, T, 15, 0x6b6c6a); p.block(R, 12.4, 14.9); for (const [x, z, a] of [[-192.4, 218.4, Q], [-197, 218.4, Q], [-188.1, 224, 0], [-188.1, 229.5, 0]]) { const [u, , v] = p.local(x, 0, z); p.frame(u, 0, v, a); const D = p.draw; D.box(-0.35, 13.5, 0, 0.7, 1.8, 1.3, 0xa9bcc4); win(D, 0.01, 12.85, 0, 0.8, 1.2, { cols: 1, rows: 2, trim: 0xc6d3d7, frame: 0xe6e8e4 }); D.ball(-0.3, 14.35, 0, 0.35, 0.45, 0.72, 8, 0x5b6066, 0, 0, 1); } p.frame();
}

/** Sheffield and Armitage: the white corner, and the stone house with the slim turret two doors on. */
export function sheffield(k: Kit) {
  const y = 5.33, o = { body: 0xd9d4c5, trim: 0xe9e5d8, panel: 0xcfc9b9, frame: 0x3a3a38 }; turret(k, -291.4, 198.9, y, { ...o, r: 2.5, n: 8, y0: 4.5, y1: 15.4, sills: [5.4, 8.7, 12], h: 2.05, to: Q / 2, bowl: 0.3, roof: 0x55524c });
  turret(k, -304.3, 199.3, y, { ...o, r: 1.9, n: 8, y0: 4.6, y1: 15.2, sills: [5.4, 8.7, 12], h: 2.05, to: Q, span: 1.5, bowl: 0.3, roof: 0x55524c });
  turret(k, -317.3, 200.8, 5.21, { body: 0xbab2a1, trim: 0xcdc5b3, panel: 0xaea694, frame: 0x44403a, r: 1.85, y0: 4.6, y1: 12.9, sills: [5.4, 8.9], h: 2, to: Q, span: 1.6, bowl: 0.7, crown: 'cone', top: 4, roof: 0x4b5055 });
}
/** The white store at North and Clybourn: a long plaster box under a bent roof, raised on round columns, one glass bay in its side; two floors of glass that curve
 *  along Clybourn, and a stone wall like a wedge at their end. */
export function store(k: Kit) {
  const y = 5.2, p = k.at(-35.4, 994.5, 0, y), D = p.draw, w = 0xe0ddd4, E = 14.2, T = 2.6, x0 = -18.1, x1 = 18.2, z0 = -8.6, z1 = 8.2, G = 4.1, N = 10, arch = (t: number): [number, number] => [z0 + (z1 - z0) * t, E + Math.sin(Math.PI * (0.12 + t * 0.76)) * T * 1.35 - T * 0.5];
  const side = (a: number[], b: number[], c: number, y0: number, y1: number, code = M.CONCRETE) => D.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, code);
  // The box, open below, and its roof.
  const e0 = arch(0)[1], e1 = arch(1)[1]; side([x0, z1], [x1, z1], w, G, e1); side([x1, z0], [x0, z0], w, G, e0); for (let i = 0; i < N; i++) { const [a, ya] = arch(i / N), [b, yb] = arch((i + 1) / N); for (const [x, s] of [[x1, 1], [x0, -1]]) { const q = [[x, G, b], [x, G, a], [x, ya, a], [x, yb, b]]; if (s < 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], w, M.CONCRETE); } D.quad([x0 - 0.7, ya + 0.12, a], [x0 - 0.7, yb + 0.12, b], [x1 + 0.7, yb + 0.12, b], [x1 + 0.7, ya + 0.12, a], 0x9aa0a1, M.CORRUGATED, true); for (const x of [x0 - 0.7, x1 + 0.7]) D.beam([x, ya, a], [x, yb, b], 0.3, 0x8d9394); }
  D.quad([x0, G, z0], [x1, G, z0], [x1, G, z1], [x0, G, z1], 0xc9c6bd); D.quad([x0, G, z1], [x1, G, z1], [x1, G, z0], [x0, G, z0], 0xc9c6bd); p.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], G, E + 0.6);
  const glass = (a: XZ, b: XZ, y0: number, y1: number, floors: number, step = 2.2) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); D.quad([0, y0, l / 2], [0, y0, -l / 2], [0, y1, -l / 2], [0, y1, l / 2], 0x55676e, M.WINDOW); for (let i = 0; i <= n; i++) D.box(0.05, (y0 + y1) / 2, -l / 2 + (l * i) / n, 0.12, y1 - y0, 0.1, 0xe9e7df, 0, 'ktb'); for (let i = 0; i <= floors * 2; i++) D.box(0.06, y0 + ((y1 - y0) * i) / (floors * 2), 0, 0.12, i % 2 ? 0.08 : 0.34, l, 0xe9e7df, 0, 'k'); p.frame(); };
  const I: XZ[] = [[x0 + 3, z0], [x0 + 3, z1 - 3], [x1, z1 - 3], [x1, z0]]; p.block(I, -0.4, G); glass(I[0], I[1], 0, G, 1); glass(I[1], I[2], 0, G, 1); for (const x of [x0 + 0.5, x0 + 7.8, x0 + 15, x0 + 22.3, x0 + 29.5, x1 - 0.5]) { D.cyl(x, z1 - 0.5, -0.2, G, 0.32, 0.32, 14, 0xebe8df); p.post(x, z1 - 0.5, 0.34, -0.2, G); } for (const z of [z0 + 1, 0]) { D.cyl(x0 + 0.5, z, -0.2, G, 0.32, 0.32, 14, 0xebe8df); p.post(x0 + 0.5, z, 0.34, -0.2, G); }
  // One bay of glass on North Avenue, slits and squares, as few as in the pictures.
  p.frame(0, 0, z1, -Q); D.box(0.7, 10.2, 8.5, 1.5, 3.4, 5.6, 0xe9e7df); D.box(1.47, 10.2, 8.5, 0.06, 2.7, 4.9, 0x6a8088, M.WINDOW, 'k'); for (const [z, yy] of [[-3, 9], [-5, 9], [-11.5, 9.6]]) win(D, 0.02, yy, z, 1.3, 1.6, { cols: 2, rows: 2, frame: 0xc9c6bd, sill: false });
  p.frame(x0, 0, 0, Math.PI); win(D, 0.02, 11, -3.4, 4.6, 1.1, { cols: 3, rows: 1, frame: 0x55585a, sill: false }); D.box(0.03, 10.2, 2.6, 0.05, 4.2, 0.5, 0x55676e, M.GLASS, 'k'); win(D, 0.02, 5.4, 4.8, 1.8, 1.8, { cols: 2, rows: 2, frame: 0x55585a, sill: false }); p.frame();
  // The glass hall.
  const R = mine(p, [[-17.2, 1002], [-17.1, 998.4], [0.8, 997.9], [-2.6, 988.5], [-4.8, 984.4], [-10.4, 977], [-18.2, 969.5], [-23.7, 965.8], [-30.5, 962], [-36.5, 961.6], [-39.5, 975.5], [-39.5, 986]]), H = 9.6; for (let i = 1; i < R.length - 2; i++) glass(R[i], R[i + 1], 0.1, H, 2, 1.6); side(R[10], R[11], w, 0, H); const top: XZ[] = [...R.slice(1), [x1, z0]]; flat(D, top, H + 0.35, 0xb7b5ad, M.CONCRETE); p.block(top, -0.4, H + 0.35); for (let i = 1; i < R.length - 1; i++) { const a = R[i], b = R[i + 1]; bar(D, [a[0], H + 0.15, a[1]], [b[0], H + 0.15, b[1]], 0.55, 0xebe8df); }
  { const C = mine(p, [[-36.5, 961.6], [-39.4, 962.4], [-42.9, 965], [-44.5, 968.9], [-44.6, 970.9], [-43.8, 974.3], [-42.1, 975.6], [-39.5, 975.5]]), h = [12.6, 12.2, 11.4, 10.6, 10, 9.6, 9.6, 9.6]; for (let i = 0; i < C.length; i++) { const j = (i + 1) % C.length; D.quad([C[i][0], -0.4, C[i][1]], [C[j][0], -0.4, C[j][1]], [C[j][0], h[j], C[j][1]], [C[i][0], h[i], C[i][1]], 0xa5977f, M.STONE, true); } for (let i = 1; i + 1 < C.length; i++) D.quad([C[0][0], h[0], C[0][1]], [C[0][0], h[0], C[0][1]], [C[i + 1][0], h[i + 1], C[i + 1][1]], [C[i][0], h[i], C[i][1]], 0x8d816d, M.CONCRETE, true); p.block(C, -0.4, 10); }
}

/** Seminary and Armitage: the restaurant corner with its eight-sided tower, today the colour of oxblood, and across from it the long house of tan brick under a green cone. */
export function seminary(k: Kit) {
  const o = { body: 0x6f3932, trim: 0x82483e, panel: 0x7a4138, frame: 0x3a2622, h: 2 }, y = 5.29; turret(k, -491.6, 203.8, y, { ...o, r: 2.15, n: 8, y0: 4.7, y1: 15.2, sills: [5.5, 8.7, 11.9], to: Q / 2, span: 1.8, bowl: 0.5, roof: 0x4b2a25 });
  bays(k, [-491, 202.1], [-491.6, 187], y, { ...o, w: 2.9, y0: 4.7, y1: 11.3, sills: [5.4, 8.4] }, [7]);
  turret(k, -458.3, 224.7, 5.06, { body: 0xb08c69, trim: 0xcdbf9f, frame: 0x4a4038, r: 2.9, y0: -0.4, y1: 12.9, sills: [1.9, 5.5, 9.1], h: 2, to: -Q / 2, span: 2, bowl: 0, code: M.BRICK, plain: true, crown: 'cone', top: 5.2, roof: 0x7f8c82, knob: 0xe9e6da });
}
/** 901 at Fremont: two bays in blue-grey metal. */
export function n901(k: Kit) { const o = { body: 0x7e93a4, trim: 0x9aacb9, panel: 0x6f8495, frame: 0xdfe2e0, h: 2, y0: 4.7, y1: 12.5, sills: [5.4, 8.8] }; turret(k, -89.3, 216.5, 5.47, { ...o, r: 2.15, n: 8, to: -Q / 2, bowl: 0.6, roof: 0x5c6b77 }); bays(k, [-90.5, 216], [-96.3, 215.9], 5.47, { ...o, w: 2.7, y1: 11.8 }, [4.3]); }
/** The Schnitzius cottage, 1925 N Fremont, 1891, a landmark by itself: orange brick with dark red terra cotta, a steep gable with blocks along its eaves, a wide arched window
 *  in a flat-topped bay, the door under a roof of its own. */
export function cottage(k: Kit) {
  const a: XZ = [-60.6, 355.2], b: XZ = [-60.3, 361.9], p = k.wall(...a, ...b, 5.36), D = p.draw, l = long(a, b), br = 0xba7756, red = 0x7f3b34, tc = 0x9c5444, E = 5.5, T = 9.6, h = l / 2, B = M.BRICK;
  roofed(p, [0.3, 0], [-19, 0], h, E, T, 0x5a5550, M.SHINGLE, { wall: br, wallCode: B, over: 0.4 }); D.box(0.05, E / 2 - 0.2, 0, 0.1, E + 0.5, l, br, B, 'kb'); D.quad([0.31, E, h], [0.31, E, -h], [0.31, T, 0], [0.31, T, 0], br, B); D.box(0.15, E - 0.1, 0, 0.32, 0.3, l, br, B);
  for (const s of [1, -1]) { bar(D, [0.55, E - 0.25, s * (h + 0.35)], [0.55, T + 0.15, 0], 0.34, red); for (let i = 1; i < 9; i++) { const t = i / 9; D.box(0.45, E - 0.25 + (T - E) * t - 0.28, s * (h + 0.35) * (1 - t), 0.3, 0.26, 0.2, red); } }
  win(D, 0.32, 6.35, 0, 0.85, 1.75, { arch: true, cols: 1, rows: 2, frame: red, trim: red, surround: 0.12, lit: true });
  // The bay with the arched window, to the right.
  const m = -h / 2 + 0.1, w = 3.3; D.box(0.6, 2.1, m, 1.1, 5, w, br, B, 'b'); p.bump(0, 1.15, m - w / 2, m + w / 2, -0.3, 4.8); D.box(0.66, 4.75, m, 1.4, 0.34, w + 0.35, red); D.box(0.6, 4.95, m, 1.2, 0.12, w + 0.15, red); for (let i = 0; i < 9; i++) D.box(1.22, 4.5, m - w / 2 + 0.2 + i * 0.36, 0.14, 0.2, 0.16, red); D.box(1.18, 1.35, m, 0.1, 0.5, w - 0.3, tc); D.box(1.17, 1.02, m, 0.14, 0.12, w + 0.06, red);
  win(D, 1.15, 1.7, m, 2.3, 2.45, { arch: true, cols: 3, rows: 2, frame: red, trim: tc, surround: 0.2, lit: true }); win(D, 1.15, 0.12, m, 1.4, 0.7, { cols: 2, rows: 1, frame: red, sill: false }); for (const s of [1, -1]) D.box(1.17, 4.15, m + s * 1.38, 0.06, 0.5, 0.42, tc);
  // The door under its small gable, a flight of red steps.
  const d = h / 2 + 0.1; D.quad([0.1, 5.1, d + 1.75], [1.35, 3.9, d + 1.75], [1.35, 3.9, d - 1.5], [0.1, 5.1, d - 1.5], 0x545a58, M.SHINGLE, true); for (const s of [1, -1]) bar(D, [1.4, 3.85, d + s * 1.15], [1.4, 4.95, d], 0.16, red); D.quad([1.38, 3.85, d + 1.1], [1.38, 3.85, d - 1.1], [1.38, 4.9, d], [1.38, 4.9, d], tc); p.board(0.8, 0.34, (c, W, H) => write(c, '1925', W / 2, H / 2, W * 0.9, H * 0.8, '#efd9b8'), 1.4, 4.15, d, { on: true, cut: true, px: 64 });
  D.box(0.7, 0.55, d, 1.4, 1.5, 2.6, red, 0, 'b'); D.box(0.12, 2.6, d, 0.1, 2.6, 1.8, 0x2f211d); for (const s of [1, -1]) { D.box(0.18, 2.4, d + s * 0.45, 0.06, 2.1, 0.8, 0x41291f, M.BOARDS, 'k'); D.beam([1.35, 1.3, d + s * 1.2], [1.35, 3.95, d + s * 1.2], 0.12, red); } for (let i = 0; i < 6; i++) D.box(1.55 + i * 0.3, (1.12 - i * 0.2) / 2 - 0.1, d, 0.32, 1.12 - i * 0.2 + 0.2, 1.7, red, 0, 'kb'); p.bump(0, 1.4, d - 1.3, d + 1.3, -0.3, 1.3);
}

/** 1130 W Armitage: a carved gable with a shell, two balls and a crown over the bay. */
export function crown(k: Kit) {
  const a: XZ = [-549.1, 204.8], b: XZ = [-542.3, 203.8], p = k.wall(...a, ...b, 5.22), D = p.draw, l = long(a, b), st = 0xbba78c, z = l / 2 - 2.1, w = 3.5, x = 0.45, y = 11.9;
  D.box(x, 6, z, 0.9, 12.2, w, st, M.CONCRETE, 'kb'); p.bump(0, 0.9, z - w / 2, z + w / 2, 0, 12); for (const f of [5.3, 8.8]) { win(D, 0.9, f, z, 2, 2.2, { cols: 1, rows: 1, frame: 0x8d8674, trim: 0xcbb99f, surround: 0.1 }); D.box(0.96, f + 2.6, z, 0.24, 0.24, w + 0.2, 0xcbb99f); shellTop(D, 0.92, f + 2.7, z, 0.5, 0.18, st, 0xa8957b, 0xcbb99f, 6); }
  win(D, 0.9, 1.5, z, 1.9, 2.3, { arch: true, cols: 2, rows: 2, frame: DARK, trim: 0xcbb99f, surround: 0.16 }); D.box(1, 4.45, z, 0.4, 0.3, w + 0.2, 0xcbb99f);
  D.box(x, y + 0.4, z, 0.95, 0.9, w, st, M.CONCRETE, 'b'); D.box(x + 0.05, y + 0.9, z, 1.15, 0.2, w + 0.25, 0xcbb99f); shellTop(D, x - 0.2, y + 1, z, 1.35, 0.6, 0xc0ac90, 0xa8957b, 0xcbb99f, 10);
  for (const s of [1, -1]) { D.box(x, y + 1.25, z + s * 1.5, 0.55, 0.5, 0.45, st, M.CONCRETE, 'b'); D.ball(x, y + 1.75, z + s * 1.5, 0.28, 0.3, 0.28, 8, 0xcbb99f); } D.cyl(x + 0.1, z, y + 2.3, y + 2.75, 0.24, 0.16, 8, 0xcbb99f); D.ball(x + 0.1, y + 2.95, z, 0.24, 0.26, 0.24, 8, 0xcbb99f);
}

/** 2149 to 2159 N Seminary: every pair of doors stands in a white wooden frame at the head of its own steps. */
export function row2149(k: Kit) {
  const a: XZ = [-479.9, -179], b: XZ = [-479, -141.2], p = k.wall(...a, ...b, 5.65), D = p.draw, l = long(a, b), n = 6, wh = 0xe8e5dc;
  for (let i = 0; i < n; i++) { const z = -l / 2 + (l * (i + 0.5)) / n + (i % 2 ? 1.5 : -1.5), x = 0.75; D.box(x - 0.35, 2.55, z, 0.7, 3.3, 2.3, wh, 0, 'b'); D.box(x - 0.3, 4.35, z, 0.95, 0.3, 2.6, wh); for (const s of [1, -1]) { D.box(x + 0.03, 2.3, z + s * 0.48, 0.06, 2.5, 0.8, 0x26241f); win(D, x + 0.05, 1.6, z + s * 0.48, 0.55, 1.7, { cols: 1, rows: 1, frame: 0x26241f, sill: false, lit: i % 2 === 0 }); } for (const u of [-0.98, 0, 0.98]) D.box(x + 0.08, 2.4, z + u, 0.12, 2.9, 0.16, wh, 0, 'k');
    D.box(0.5, 0.35, z, 1, 1.3, 2.2, 0x4a4743, M.CONCRETE, 'b'); for (let j = 0; j < 5; j++) D.box(1.15 + j * 0.28, (0.82 - j * 0.17) / 2 - 0.1, z, 0.3, 0.82 - j * 0.17 + 0.2, 1.9, 0x4a4743, M.CONCRETE, 'kb'); p.bump(0, 1, z - 1.1, z + 1.1, -0.3, 1); for (const s of [1, -1]) { D.beam([0.95, 1.9, z + s * 0.88], [2.24, 1.06, z + s * 0.88], 0.05, DARK); for (const [u, y] of [[1.02, 1.86], [2.22, 1.08]]) D.beam([u, y - 0.95, z + s * 0.88], [u, y, z + s * 0.88], 0.05, DARK); } }
}

/** 939 W Armitage: pale stone, four storeys high and hardly six metres wide, with a stepped tower of bays right beside the platform of the L. */
export function n939(k: Kit) {
  const a: XZ = [-203.7, 218.1], b: XZ = [-208.9, 218.3], o = { body: 0xb9bdbe, trim: 0xd3d6d4, panel: 0xc6c9c8, frame: 0x6a6d6e, code: M.CONCRETE, square: true }, p = bays(k, a, b, 5.46, { ...o, w: 2.5, d: 1.5, y0: 4.7, y1: 15.6, sills: [5.5, 8.9, 12.4], h: 2 }, [3.95]), D = p.frame().draw, z = 2.6 - 3.95;
  D.box(0.4, 16.4, z, 1.9, 1.5, 2.1, o.body, M.CONCRETE, 'b'); cornice(D, 1.35, 16.7, z, 2.1, 0.45, 0.6, o.trim, { step: 0.4, ends: 0.3 }); D.box(1.37, 16.3, z, 0.06, 0.5, 1.4, o.trim); for (const y of [5.2, 8.6, 12.1]) for (const s of [1, -1]) D.cyl(1.5, z + s * 1.12, y, y + 2.6, 0.11, 0.09, 8, o.trim);
  cornice(D, 0, 14.6, 1.2, 2.9, 0.5, 0.7, o.trim, { step: 0.4, ends: 0.1 }); D.box(0.06, 15.6, 1.2, 0.14, 0.7, 2.9, o.body);
}
/** Willow and Bissell: a small brick house alone on its corner, a black turret, black bays. */
export function willow(k: Kit) {
  const o = { body: 0x2f2f31, trim: 0x434447, panel: 0x28282a, frame: 0xc9c7bf, h: 2 }; turret(k, -157.7, 716.1, 5.1, { ...o, r: 2, n: 8, y0: 4.6, y1: 12.7, sills: [5.4, 8.8], to: 0, span: 1.8, bowl: 0.5, roof: 0x2b2b2d });
}
/** Clybourn and Wisconsin: the two towers of the long brick block, cream piers and a small curved gable on every side. */
export function clybourn(k: Kit) {
  const cr = 0xcfc3a7, br = 0x874a3f;
  for (const [a, b] of [[[-417.1, 583.6], [-421.9, 578.9]], [[-395, 604.9], [-400.2, 599.7]]] as [XZ, XZ][]) {
    const p = k.wall(...a, ...b, 4.86), D = p.draw, l = long(a, b), w = l + 0.5, H = 22.8, d = 6.6; D.box(-d / 2 + 0.35, H / 2, 0, d, H, w, br, M.BRICK, 'b'); p.bump(-d + 0.35, 0.35, -w / 2, w / 2, 0, H);
    for (const [x, z, t, u] of [[0.35, 0, 0, w], [0.35 - d, 0, Math.PI, w], [0.35 - d / 2, w / 2, -Q, d], [0.35 - d / 2, -w / 2, Q, d]]) {
      p.frame(x, 0, z, t); for (const s of [1, -1]) D.box(0.06, H / 2, s * (u / 2 - 0.5), 0.3, H, 1, cr, M.CONCRETE, 'kb'); D.box(0.12, 17.6, 0, 0.5, 0.5, u + 0.5, cr, M.CONCRETE); D.box(0.2, H, 0, 0.8, 0.5, u + 0.9, cr, M.CONCRETE); win(D, 0.03, 18.7, 0, u - 2.8, 2.8, { cols: 6, rows: 3, frame: DARK, trim: cr, surround: 0.16, lit: true });
      const n = 8; for (let i = 0; i < n; i++) { const e = (j: number): [number, number] => { const v = 1 - (2 * j) / n; return [v * (u / 2 + 0.3), 0.35 + 1.15 * Math.sqrt(Math.max(0, 1 - v * v * 0.95))]; }, [za, ya] = e(i), [zb, yb] = e(i + 1); D.quad([0.2, H, za], [0.2, H, zb], [0.2, H + yb, zb], [0.2, H + ya, za], br, M.BRICK, true); bar(D, [0.12, H + ya, za], [0.12, H + yb, zb], 0.32, cr); } D.disc(0.24, H + 0.95, 0, 0.24, 4, cr);
      if (t === 0) { for (const y of [6.6, 10.2, 13.8]) win(D, 0.03, y, 0, 1.7, 2.1, { cols: 2, rows: 3, frame: DARK, trim: cr, sill: true, head: 0.2 }); D.box(0.2, 2.9, 0, 0.5, 6, 4.6, cr, M.CONCRETE, 'b'); D.box(0.47, 1.6, 0, 0.06, 3.2, 2.2, 0x2a3034, M.WINDOW); for (let i = 0; i < 5; i++) D.box(0.46, 4.6 + (2 - Math.abs(i - 2)) * 0.16, (i - 2) * 0.55, 0.05, 0.75, 0.26, 0xa89c82); }
    }
    p.frame(); flat(D, [[0.3, w / 2], [0.3, -w / 2], [0.3 - d, -w / 2], [0.3 - d, w / 2]], H + 0.1, 0x77736a);
  }
}

/** 814 and 816 W Armitage: two brick houses behind one glass veranda with a dark red roof, where a famous restaurant was; the canopy, white planters with yew. */
export function veranda(k: Kit) {
  const p = k.wall(55.5, 190.6, 70.1, 190.5, 5.75), D = p.draw, wh = 0xe9e7e0, red = 0x7c2230, l = 14.4, x = 2.3;
  for (const s of [1, -1]) { const z = s * (l / 4 + 0.6), w = l / 2 - 1.2; D.quad([x, 0.9, z + w / 2], [x, 0.9, z - w / 2], [x, 3.4, z - w / 2], [x, 3.4, z + w / 2], 0x4a5559, M.WINDOW, true); D.box(x, 0.4, z, 0.2, 1.1, w, wh, M.CONCRETE, 'b'); for (let i = 0; i <= 5; i++) D.box(x, 2.1, z - w / 2 + (w * i) / 5, 0.09, 2.6, 0.09, wh, 0, 'tb'); for (const y of [0.95, 2.15, 3.4]) D.box(x, y, z, 0.1, 0.09, w, wh); D.quad([0.05, 0.9, z + s * w / 2], [x, 0.9, z + s * w / 2], [x, 3.4, z + s * w / 2], [0.05, 4.1, z + s * w / 2], 0x4a5559, M.WINDOW, true); p.bump(0, x + 0.1, z - w / 2, z + w / 2, -0.3, 3.5);
    D.box(3.5, 0.3, z, 0.7, 1, w, wh, M.CONCRETE, 'b'); p.bump(3.15, 3.85, z - w / 2, z + w / 2, -0.3, 0.8); for (let i = 0; i < 7; i++) D.box(3.5, 1, z - w / 2 + (w * (i + 0.5)) / 7, 0.5, 0.55, w / 7 - 0.05, i % 2 ? 0x3f5c36 : 0x45633a, M.FOLIAGE, 'b'); D.beam([1.9, 1.02, s * 1.15], [1.9, 3.3, s * 1.15], 0.09, wh); }
  D.quad([0.04, 4.15, l / 2], [x + 0.35, 3.4, l / 2], [x + 0.35, 3.4, -l / 2], [0.04, 4.15, -l / 2], red, M.FABRIC, true); D.box(x + 0.35, 3.28, 0, 0.06, 0.26, l, red, M.FABRIC);
  // The canopy over the walk, and the door at its end.
  for (const s of [1, -1]) for (const u of [x + 0.4, 5]) { D.beam([u, -0.1, s * 1.05], [u, 2.75, s * 1.05], 0.1, wh); p.post(u, s * 1.05, 0.08, -0.2, 2.7); } for (const s of [1, -1]) { D.beam([x, 2.75, s * 1.05], [5, 2.75, s * 1.05], 0.1, wh); D.quad([x, 2.78, s * 1.15], [5.1, 2.78, s * 1.15], [5.1, 4.2, 0], [x, 4.2, 0], red, M.FABRIC, true); } D.beam([5, 2.75, 1.05], [5, 2.75, -1.05], 0.1, wh); D.quad([5.09, 2.8, 1.1], [5.09, 2.8, -1.1], [5.09, 4.15, 0], [5.09, 4.15, 0], red, M.FABRIC, true);
  D.box(0.06, 1.3, 0, 0.1, 2.6, 1.6, 0x2c2320, M.BOARDS, 'k');
}

/** 2226 N Dayton: red brick with windows like horseshoes, the one on the second floor nearly a full circle. */
export function horseshoes(k: Kit) {
  const a: XZ = [-3.9, -286.4], b: XZ = [-4.4, -293.5], p = k.wall(...a, ...b, 6.24), D = p.draw, l = long(a, b), br = 0xa8503c, rim = 0x9a4635, tc = 0xb25a43, G = 0x22282b, H = 12.2, B = M.BRICK;
  D.box(0.06, H / 2 - 0.2, 0, 0.12, H, l, br, B, 'kb'); D.box(0.2, H / 2 - 0.2, 1.35, 0.4, H, 4.1, br, B, 'kb'); p.bump(0, 0.4, -0.7, 3.4, -0.3, H);
  /** Glass inside a ring of brick that closes again below its middle; `low` is how far it goes round. */
  const shoe = (x: number, y: number, z: number, r: number, low: number, w = 0.3) => { const N = 16, P = (i: number, e: number, u: number): number[] => { const t = -low + ((Math.PI + low * 2) * i) / N; return [u, y + Math.sin(t) * e, z + Math.cos(t) * e]; }; D.quad([x + 0.03, y, z], [x + 0.03, y, z], P(0, r, x + 0.03), P(N, r, x + 0.03), 0x3a4a52, M.WINDOW); for (let i = 0; i < N; i++) { D.quad([x + 0.03, y, z], [x + 0.03, y, z], P(i + 1, r, x + 0.03), P(i, r, x + 0.03), 0x3a4a52, M.WINDOW); for (const [e, f, u, c] of [[r, r + 0.07, 0.12, G], [r + 0.07, r + w, 0.16, rim], [r + w, r + w * 1.35, 0.1, tc]] as const) D.quad(P(i, e, x + u), P(i, f, x + u), P(i + 1, f, x + u), P(i + 1, e, x + u), c, c === G ? 0 : B); D.quad(P(i, r + w, x + 0.16), P(i, r + w, x), P(i + 1, r + w, x), P(i + 1, r + w, x + 0.16), rim, B); } };
  const X = 0.4, z = 1.35; shoe(X, 7, z, 1.3, 0.75, 0.42); D.box(X + 0.08, 5.98, z, 0.14, 0.2, 2.2, tc, 0, 'k'); for (const s of [0.42, -0.42]) D.box(X + 0.08, 7.05, z + s, 0.08, 2.4, 0.09, G, 0, 'k'); D.box(X + 0.08, 7.3, z, 0.08, 0.09, 0.8, G);
  shoe(X, 3.2, z, 1.35, 0.1, 0.4); D.quad([X + 0.04, 1.2, z + 1.34], [X + 0.04, 1.2, z - 1.34], [X + 0.04, 3.2, z - 1.34], [X + 0.04, 3.2, z + 1.34], 0x3a4a52, M.WINDOW); for (const s of [1.34, 0.5, -0.5, -1.34]) D.box(X + 0.08, 2.25, z + s, 0.1, 2.1, 0.12, G, 0, 'k'); D.box(X + 0.08, 3.2, z, 0.1, 0.12, 2.7, G, 0, 'k'); D.box(X + 0.1, 1.1, z, 0.2, 0.2, 3, tc, 0, 'k');
  for (const [u, r, y0] of [[z + 0.95, 0.42, 8.95], [z - 0.95, 0.42, 8.95], [-2.35, 0.48, 8.95], [-2.35, 0.48, 5.6]] as const) { const x = u > 0 ? X : 0.12, y1 = y0 + 1.9; shoe(x, y1, u, r, 0.5, 0.2); win(D, x + 0.02, y0, u, r * 1.75, y1 - y0 - 0.2, { cols: 1, rows: 1, frame: G, trim: tc, lit: u > 1 }); } win(D, X, 9.15, z, 0.45, 1.5, { cols: 1, rows: 1, frame: G, trim: tc }); D.disc(X + 0.06, 11.4, z, 0.32, 10, tc, B); D.box(0.25, 8.7, 0.9, 0.42, 0.16, 5, tc, 0, 'k');
  doorway(D, 0.12, -2.35, 1.3, 2.7, { trim: rim, wood: 0x232a2c, round: true, rings: 2, deep: 0.16, leaves: 1 }); cornice(D, 0.1, H - 0.7, 0, l, 0.75, 0.95, 0x2a2c2e, { step: 0.5, ends: 0.1 }); D.box(0.55, H - 0.05, z, 0.8, 0.2, 4.3, 0x2a2c2e);
}
