import { M } from '../../game/art';
import { cornice, shellTop, win } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { bar, skirt, flat, type XZ } from '../exteriors/roofs';
import { mine } from '../exteriors/facade';
import { doorway } from './lincolnwest-church';
import { DARK, long, oriel, Q, turret, type Oriel } from './lincolnwest-parts';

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

/** Armitage and Kenmore: grey-green metal, two bays down the side, a dome that one sees from the L. */
export function n1024(k: Kit) {
  const y = 5.14, body = 0x98997f, trim = 0xb4b39b, frame = 0xe4e2d8;
  turret(k, -370.4, 200.9, y, { r: 2.5, y0: 5, y1: 16.7, sills: [5.6, 8.9, 12.6], h: 2, body, trim, panel: 0xa6a68d, frame, to: Q * 1.5, bowl: 1.35, crown: 'dome', roof: 0xb9b9a6 });
  bays(k, [-372, 173.9], [-370.9, 199.5], y, { w: 3.3, y0: 5, y1: 11.7, sills: [5.7, 8.9], body, trim, frame }, [17.5, 8.5]);
  const p = k.wall(-368.7, 201.9, -363, 201.7, y), D = p.draw; for (const z of [1, -1.6]) { D.box(0.12, 7.95, z, 0.26, 0.16, 2, LIME); for (const s of [1, -1]) D.beam([0.2, 8.02, z + s], [0.2, 8.55, z], 0.13, LIME); D.quad([0.1, 8, z + 1], [0.1, 8, z - 1], [0.1, 8.5, z], [0.1, 8.5, z], LIME); }
}
/** Armitage and Racine: cream, dark green and red, diamonds between the windows. */
export function n1170(k: Kit) {
  const y = 5.07, o = { y0: 4.9, y1: 16.4, sills: [5.7, 9.1, 12.5], h: 1.95, body: 0xe2dbc5, trim: 0x3d4c44, panel: 0xe9e3d1, gems: 0x9b3a31, frame: 0xf0ece0, lines: 0x9b3a31, bowl: 0.5 };
  turret(k, -672.1, 206.5, y, { ...o, r: 2.25, to: Q * 1.5 }); turret(k, -660, 206.4, y, { ...o, r: 2.35, n: 8, to: Q, span: 1.6 });
}
/** Seminary and Wisconsin: a wide brown turret over an old corner shop, with a rail on top. */
export function n1920(k: Kit) { turret(k, -455.2, 395.6, 5.08, { r: 2.5, y0: 4.7, y1: 12.1, sills: [5.5, 8.9], h: 2, body: 0x58483e, trim: 0x6a574a, panel: 0x4d3f36, frame: 0x3a3330, to: 1.17, bowl: 1, crown: 'rail', roof: 0x4a4440 }); }
/** Clifton and Armitage: white bays, stone arches over the doors, a turret with a slate cone at each end. */
export function n2000(k: Kit) {
  const y = 5.14, body = 0xe0dbcd, trim = 0xefebdf, o = { r: 2.25, y0: 4.6, y1: 13, sills: [5.4, 8.9], h: 2, body, trim, frame: DARK, bowl: 0.8, crown: 'cone' as const, top: 3.6, roof: SLATE };
  turret(k, -593, 204.5, y, { ...o, to: Q / 2 }); turret(k, -593.8, 165.6, y, { ...o, to: -Q / 2 });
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
  bays(k, [-237.3, 198.7], [-229.4, 198.6], 5.41, { w: 2.9, d: 1.25, square: true, y0: 4.7, y1: 16.9, sills: [5.5, 8.9, 12.2], h: 2.05, body: 0xb7af9e, trim: 0xcbc3b1, frame: 0xdedacd, code: M.STONE }, [6.3]);
}
/** The row south-east of Bissell: green, red, blue, mint. Nothing else in the city is as colourful. */
export function lindau(k: Kit) {
  const g = 0x2f5144;
  turret(k, -169.1, 218.2, 5.41, { r: 2.5, y0: 4.7, y1: 15.3, sills: [5.4, 8.7, 12.1], h: 2.1, body: g, trim: 0x3b6152, panel: 0x29493d, frame: 0xd9d6c8, lines: 0xddd3b2, to: -Q * 1.5, bowl: 0.8, roof: 0x2b453b });
  pediment(k, [-161.1, 217], [-168.1, 217.1], 5.41 + 14.7, 2.9, 5, 1.9, g, 0x3b6152); pediment(k, [-161.1, 217], [-168.1, 217.1], 5.41 + 13, 2.9, 3.4, 1.4, 0x29493d, 0xb9b08f, true);
  const N = { w: 3.5, y0: 4.7, y1: 11.7, sills: [5.4, 8.7], h: 2, pair: true };
  bays(k, [-150.8, 217.3], [-161.1, 217.7], 5.61, { ...N, body: 0x9a3d36, trim: 0x84322d, panel: 0xe3d7bd, frame: 0x6f2a26, hat: 'hip', roof: 0xb0503f }, [2.4, 7.7]);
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
    const w = k.wall(...a, ...b, y), S = w.draw, l = long(a, b), u = l / 2; cornice(S, 0, E - 0.5, 0, l, 0.5, 0.75, st, { ends: 0.3 }); S.box(0.06, 0.45, 0, 0.14, 1.1, l + 0.1, st, M.STONE, 'kb');
    const bay = (z: number) => { win(S, 0.04, 1.1, z, 2.1, 3, { cols: 3, rows: 3, frame: DARK, trim: st, surround: 0.14, lit: true }); S.box(0.14, 4.4, z, 0.3, 0.42, 0.4, st); };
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
