import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { volume, win } from '../exteriors/facade';
import { SERIF, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { cross, roofed, stage, walls, type XZ } from '../exteriors/roofs';
import { light } from '../exteriors/windows';
import { CUT, course, Q, sheet } from './northcenter-parts';
import { copperCross } from './parts';
import { portal } from './parts/schools';

const B = M.BRICK, SH = M.SHINGLE;
const rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Walls and a solid from the ground to y1, open above, for what gets a pitched roof. */
const body = (p: Place, x0: number, x1: number, z0: number, z1: number, y1: number, c: number, code = B) => { const r = rect(x0, x1, z0, z1); walls(p.draw, r, -0.7, y1, c, code); p.block(r, -0.7, y1); };
/** Coping of stone along both edges of a gable `half` wide, in the frame of its wall. */
const coping = (S: Shape, half: number, eave: number, peak: number, c: number, z = 0, t = 0.34) => { for (const s of [1, -1]) S.beam([0.02, eave, z + s * (half + 0.1)], [0.02, peak + 0.12, z], t, c, CUT); };
const name = (t: string, ink = '#efe7d2'): Draw => (c, w, h) => { c.clearRect(0, 0, w, h); const l = t.split('\n'); l.forEach((s, i) => write(c, s, w / 2, (h * (i + 0.5)) / l.length, w * 0.98, (h / l.length) * 0.82, ink, { font: SERIF, weight: 700 })); };

/** Cornelia Avenue Baptist Church, Cornelia and Paulina, about 1900. The roofs are from the county's pictures from the air: a broad gable whose eastern side comes down low, a round tower with a cone at the corner, a small
 *  gable over the door on Paulina Street, the hall behind with two gables of its own. The brick and the windows are a guess after its time. +x is east, +z south. */
export function cornelia(k: Kit) {
  const p = k.at(-1783.4, -2772, 0, 6.12), S = p.draw, brick = 0x8a5847, st = 0xcdbf9f, roof = 0x6f6a62, R = 12.3, sl = 0.84, W = -7.3, E = 9.6, yw = R + W * sl, ye = R - E * sl, z0 = -9.3, z1 = 7.8;
  // The main hall: gables to the north and the south, unequal sides.
  body(p, W, E, z0, z1, ye, brick); S.quad([W, ye, z0], [W, ye, z1], [W, yw, z1], [W, yw, z0], brick, B); p.block(rect(W, 0, z0, z1), ye, yw);
  for (const [z, d] of [[z0, -1], [z1, 1]] as const) { const q: [number, number][] = [[W, ye], [E, ye], [0, R], [W, yw]], v = q.map(([x, y]) => [x, y, z]); if (d < 0) v.reverse(); S.quad(v[0], v[1], v[2], v[3], brick, B); }
  { const o = 0.45, P = (x: number, z: number) => [x, R - Math.abs(x) * sl + 0.08, z]; S.quad(P(W - o, z0 - o), P(W - o, z1 + o), P(0, z1 + o), P(0, z0 - o), roof, SH, true); S.quad(P(0, z0 - o), P(0, z1 + o), P(E + o, z1 + o), P(E + o, z0 - o), roof, SH, true); p.slopes([0, z0], [0, z1], -W, yw, R); }
  // Cornelia Avenue: three tall windows under a round one.
  p.frame(0, 0, z0, Q); for (const [u, h] of [[2.3, 3.6], [-0.6, 4.6], [-3.5, 3.4]] as const) light(S, 0.02, 3.2, u + 0.4, 1.5, h, { pointed: false, trim: st, tone: 1 }); S.disc(0.05, 9.9, -0.0, 0.85, 16, st, CUT); S.disc(0.08, 9.9, 0, 0.62, 16, 0x3d4650, M.GLASS); for (const u of [2.6, -0.2, -3, -5.6]) win(S, 0.02, 0.55, u, 1.0, 1.0, { cols: 2, rows: 1, trim: st });
  S.box(0.06, 2.2, 0.8, 0.14, 0.26, 12.8, st, CUT, 'k'); for (const [s, half, y] of [[1, -W, yw], [-1, E, ye]] as const) S.beam([0.42, y - 0.05, s * (half + 0.35)], [0.42, R + 0.05, 0], 0.26, 0xe6dfd0); p.board(5.4, 0.62, name('CORNELIA AVENUE BAPTIST CHURCH'), 0.06, 2.62, 0.9, { on: true, cut: true, px: 90, key: 'ca-name' });
  // The round tower at the corner.
  p.frame(); { const x = 7.0, z = -6.5, r = 3.1, T = 8.0; stage(S, x, z, -0.6, T, r, r, 14, brick, B); stage(S, x, z, -0.6, 0.7, r + 0.12, r + 0.12, 14, st, CUT, { cap: true }); for (const y of [2.2, T - 0.7]) stage(S, x, z, y - 0.13, y + 0.13, r + 0.1, r + 0.1, 14, st, CUT, { cap: true }); stage(S, x, z, T - 0.15, T + 0.1, r + 0.45, r + 0.5, 14, 0xe6dfd0, 0); stage(S, x, z, T + 0.1, T + 5.4, r + 0.55, 0.05, 14, roof, SH);
    p.block(Array.from({ length: 10 }, (_, i): XZ => { const a = (-i / 10) * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }), -0.6, T); p.post(x, z, 1.6, T, T + 2.6); S.cyl(x, z, T + 5.3, T + 6.1, 0.05, 0.02, 5, 0x3f4443); S.ball(x, T + 5.6, z, 0.16, 0.16, 0.16, 6, 0x3f4443);
    for (const a of [-0.35, 0.5, 1.35, 2.2]) { p.frame(x + Math.cos(a) * (r - 0.06), 0, z - Math.sin(a) * (r - 0.06), a); light(S, 0.02, 2.9, 0, 0.8, 2.3, { pointed: false, trim: st, tone: 2 }); win(S, 0.02, 5.95, 0, 0.75, 1.05, { cols: 1, rows: 1, trim: st }); } }
  // Paulina Street: windows, and the door under its own gable.
  p.frame(E, 0, -1.2, 0); for (const u of [1.6, -0.6]) win(S, 0.02, 1.5, u, 1.1, 1.9, { cols: 1, rows: 2, trim: st, lit: true });
  p.frame(); { const z = 4.7, h = 3.0, pk = 7.7, y = 4.4, x = E + 0.35; const r = rect(E - 3, x, z - h, z + h); walls(S, r, -0.7, y, brick, B); p.block(rect(E, x, z - h, z + h), -0.7, y); roofed(p, [E - 6, z], [x, z], h, y, pk, roof, SH, { wall: brick, wallCode: B, over: 0.35 }); p.frame(x, 0, z, 0); for (const s of [1, -1]) S.beam([0.3, y - 0.2, s * (h + 0.3)], [0.3, pk, 0], 0.24, 0xe6dfd0);
    S.disc(0.05, 5.6, 0, 0.55, 14, st, CUT); S.disc(0.08, 5.6, 0, 0.4, 14, 0x3d4650, M.GLASS); p.frame(); portal(p, { x, z, w: 1.9, h: 2.5, arch: 'round', steps: 0.4, d: 0.35, trim: st, door: 0x5a2f24 }); }
  p.frame(W, 0, -0.7, Math.PI); for (const u of [-6, -2.2, 1.6, 5.4]) light(S, 0.02, 2.4, u, 1.2, 2.9, { pointed: false, trim: st, tone: 1 });
  // The hall behind.
  p.frame(); const a = 8.0, b = 17.4, m = (a + b) / 2, he = 5.6, hr = 9.6; body(p, -11.4, 8.9, a, b, he, brick); roofed(p, [-11.4, m], [8.9, m], (b - a) / 2, he, hr, roof, SH, { wall: brick, wallCode: B, over: 0.3 });
  for (const x of [-3.4, 1.4]) roofed(p, [x, m + 0.6], [x, b + 0.06], 2.2, he, hr - 0.6, roof, SH, { wall: 0xb9ae98, wallCode: SH, over: 0.25 });
  p.frame(8.9, 0, m, 0); for (const u of [2.6, 0, -2.6]) for (const y of [1.1, 3.7]) win(S, 0.02, y, u, 0.95, 1.5, { cols: 1, rows: 2, trim: st, lit: u === 0 }); win(S, 0.02, 6.4, 0, 1.1, 1.4, { cols: 2, rows: 2, trim: st }); p.frame(-1.2, 0, b, -Q); for (const u of [-8, -4.8, -1.6, 1.6, 4.8, 8]) for (const y of [1.1, 3.7]) win(S, 0.02, y, u, 0.95, 1.5, { cols: 1, rows: 2, trim: st, lit: (u + y) % 3 < 0.6 }); for (const u of [2.2, -2.6]) win(S, 0.1, 6.3, u, 1.0, 1.3, { cols: 2, rows: 1, trim: st });
  p.frame(); S.box(-9.6, 9.4, a + 1.3, 0.9, 3.4, 0.9, brick, B, 'b');
}

/** Galilee Baptist Church, 2958 N Damen Avenue. From the pictures from the air: a gable toward Damen, five sides at the back, low flat rooms along Wellington Avenue and behind; from a street photo of 2019 the brown roof, the thin green needle on
 *  its ridge, and the way in at the corner between piers of limestone. The windows toward Damen are a guess. +x is east, +z south. */
export function galilee(k: Kit) {
  const p = k.at(-2362, -1745.9, 0, 4.37), S = p.draw, brick = 0x9a5f4b, st = 0xd2c6ab, roof = 0x6a5b4e, e = 5.7, pk = 11.4, h = 7.6, x1 = 10.4, x0 = -10;
  body(p, x0, x1, -h, h, e, brick); roofed(p, [x0, 0], [x1, 0], h, e, pk, roof, SH, { wall: brick, wallCode: B, over: 0.4 });
  { const q: XZ[] = [[x0, -h], [x0 - 3.6, -3.4], [x0 - 3.6, 3.4], [x0, h]], t = 9.6; for (let i = 0; i < 3; i++) { const a = q[i], b = q[i + 1]; S.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], e, b[1]], [a[0], e, a[1]], brick, B); S.quad([a[0], e, a[1]], [b[0], e, b[1]], [x0, t, 0], [x0, t, 0], roof, SH); } p.block([...q].reverse(), 0, e); }
  volume(p, [[x0 - 17.4, -13], [x0 - 17.4, 9.7], [x0 - 7.7, 9.6], [x0 - 7.8, 8.1], [x0, 8.0], [x0, -13.3]], -0.7, 5.2, 0xa98d78, B, { roof: 0xe2e0da, parapet: 0.35 }); volume(p, [[x0, -13.6], [x0, -h], [x1 - 0.4, -h], [x1 - 0.4, -13.8]], -0.7, 4.3, brick, B, { roof: 0xe2e0da, parapet: 0.35 });
  { const c = 0x6f9a86, G = M.GLOSS, x = -4; S.box(x, pk + 0.15, 0, 1.0, 1.1, 1.0, c, G, 'b'); stage(S, x, 0, pk + 0.7, pk + 1.3, 0.62, 0.42, 8, c, G); stage(S, x, 0, pk + 1.3, pk + 7.4, 0.4, 0.02, 8, c, G); p.post(x, 0, 0.5, pk, pk + 3); }
  // Damen Avenue.
  p.frame(x1, 0, 0, 0); coping(S, h, e, pk, st); for (const s of [1, -1]) { S.box(0.2, e / 2, s * (h - 0.35), 0.4, e + 1.4, 0.8, brick, B, 'kb'); S.box(0.2, e + 0.75, s * (h - 0.35), 0.6, 0.2, 1.0, st, CUT); light(S, 0.02, 2.3, s * 4.7, 1.3, 3.2, { pointed: true, trim: st, tone: 1 }); S.box(0.16, 2.6, s * 2.9, 0.32, 5.4, 0.55, brick, B, 'kb'); S.box(0.16, 5.35, s * 2.9, 0.42, 0.16, 0.7, st, CUT); }
  light(S, 0.02, 5.2, 0, 2.9, 4.3, { pointed: true, trim: st, tone: 2 }); S.box(0.08, 5.0, 0, 0.18, 0.22, 4.6, st, CUT, 'k'); S.box(0.05, 0.4, 0, 0.12, 1.0, h * 2, st, CUT, 'k'); cross(S, 0, 0, pk + 0.1, 1.3, st, CUT, Q);
  p.board(4.6, 0.5, name('GALILEE BAPTIST CHURCH'), 0.09, 4.55, 0, { on: true, cut: true, px: 95, key: 'gb-name' }); p.frame(); portal(p, { x: x1, w: 2.0, h: 2.7, arch: 'tudor', steps: 0.15, d: 0.3, trim: st, door: 0x7a2a22 });
  // The low rooms at the corner, toward both streets.
  // The way in is at the corner: walls of glass between piers of rough limestone under a flat canopy.
  { const g = 0x4a5f66, L = 0xb9ac94, X = x1 - 0.4, Z = -13.75; S.box(X - 1.6, 3.55, Z + 2.0, 6.4, 0.4, 7.4, 0x4d4a46, 0); p.block([[X - 4.8, Z - 1.7], [X + 1.6, Z - 1.7], [X + 1.6, Z + 5.7], [X - 4.8, Z + 5.7]], 3.35, 3.75); for (const [x, z, w, d] of [[X + 0.9, Z - 1.1, 0.9, 0.9], [X + 0.9, Z + 4.6, 0.8, 1.6], [X - 4.0, Z - 0.9, 1.6, 0.8]]) { S.box(x, 1.6, z, w, 3.6, d, L, M.STONE, 'tb'); p.block([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], -0.3, 3.4); }
    p.frame(X, 0, Z + 2.6, 0); for (let i = 0; i < 4; i++) S.quad([0.04, 0.1, 2.3 - i * 1.15], [0.04, 0.1, 1.22 - i * 1.15], [0.04, 3.3, 1.22 - i * 1.15], [0.04, 3.3, 2.3 - i * 1.15], i === 1 ? 0x33434a : g, M.WINDOW); p.frame(X - 2.0, 0, Z, Q); for (let i = 0; i < 3; i++) S.quad([0.04, 0.1, 1.7 - i * 1.15], [0.04, 0.1, 0.62 - i * 1.15], [0.04, 3.3, 0.62 - i * 1.15], [0.04, 3.3, 1.7 - i * 1.15], g, M.WINDOW); p.frame(); }
  p.frame(0, 0, -13.7, Q); for (let i = 1; i < 6; i++) win(S, 0.02, 1.2, 11.4 - i * 3.3 - 3.0, 1.2, 1.5, { cols: 2, rows: 1, trim: st, lit: i % 3 === 1 }); course(S, 4.2, 20, 0.2, 0.1, st); p.frame(x0 - 8.7, 0, -13.15, Q); for (const u of [-6.2, -2.4, 1.6, 5.6]) for (const y of [0.9, 3.2]) win(S, 0.02, y, u, 1.2, 1.2, { cols: 2, rows: 1, trim: st, lit: u === 1.6 });
  p.frame(0.3, 0, h, -Q); for (const u of [-8.2, -4.9, -1.6, 1.7, 5, 8.3]) light(S, 0.02, 2.3, u, 1.1, 2.7, { pointed: true, trim: st, tone: 1 }); p.frame();
}

/** The church at Seminary and Lill Avenues, a Tudor building of 1923 or before: one steep roof along Lill, a low square tower with a pointed cap by the door, buttresses under the eaves. The roofs are from the pictures from
 *  the air, "Tudor" is from the library of the university, brick and half timber are a guess. +x is east, +z south. */
export function seminary(k: Kit) {
  const p = k.at(-529, -914.3, 0, 6.26), S = p.draw, brick = 0x8c5a48, st = 0xd0c3a6, roof = 0x7d6f59, wood = 0x4b382b, cream = 0xd9cdb2, e = 6.2, pk = 15.4, h = 7.6, x0 = -9.9, x1 = 10.2;
  body(p, x0, x1, -h, h, e, brick); roofed(p, [x0, 0], [x1, 0], h, e, pk, roof, SH, { wall: brick, wallCode: B, over: 0.4 });
  // Seminary Avenue: a wide window under a gable of timber and plaster.
  p.frame(x1, 0, 0, 0); { const y = 10.4, w = (h * (pk - y)) / (pk - e); S.quad([0.05, y, w], [0.05, y, -w], [0.05, pk - 0.1, 0], [0.05, pk - 0.1, 0], cream, 0); S.box(0.1, y, 0, 0.2, 0.3, w * 2, wood, 0, 'k'); S.box(0.1, y + 1.7, 0, 0.14, 0.2, w * 1.3, wood, 0, 'k'); for (const u of [-1.8, -0.9, 0, 0.9, 1.8]) S.box(0.09, y + (pk - y) * (1 - Math.abs(u) / w) * 0.5, u, 0.12, (pk - y) * (1 - Math.abs(u) / w), 0.18, wood, 0, 'k'); for (const s of [1, -1]) S.beam([0.42, e - 0.2, s * (h + 0.3)], [0.42, pk + 0.1, 0], 0.3, wood); }
  for (const u of [-2.1, -0.7, 0.7, 2.1]) light(S, 0.02, 4.2, u, 1.1, u * u > 1 ? 4.2 : 5, { pointed: false, trim: st, tone: 1 }); S.box(0.08, 4.05, 0, 0.18, 0.24, 6.2, st, CUT, 'k'); for (const s of [1, -1]) { S.box(0.25, 2.9, s * 4.1, 0.5, 7.2, 0.75, brick, B, 'kb'); S.quad([0.5, 6.4, s * 4.1 + 0.4], [0.5, 6.4, s * 4.1 - 0.4], [0, 7.2, s * 4.1 - 0.4], [0, 7.2, s * 4.1 + 0.4], st, CUT); win(S, 0.02, 1.3, s * 5.8, 1.1, 1.8, { cols: 2, rows: 2, trim: st, surround: 0.16 }); } S.box(0.05, 0.4, 0, 0.12, 0.9, h * 2, st, CUT, 'k'); p.board(3.9, 0.95, name('SEMINARY AVENUE\nCOMMUNITY CHURCH'), 0.09, 3.1, 0, { on: true, cut: true, px: 95, key: 'sa-name' });
  // Lill Avenue: four windows between buttresses, then the tower with the door.
  p.frame(-3.6, 0, h, -Q); for (const u of [4.6, 1.6, -1.4, -4.2]) light(S, 0.02, 2.2, u, 1.25, 3.1, { pointed: false, trim: st, tone: 1 }); for (const u of [6.1, 3.1, 0.1, -2.8, -5.6]) { S.box(0.35, 2.4, u, 0.7, 5.4, 0.55, brick, B, 'kb'); S.quad([0.7, 5.1, u + 0.3], [0.7, 5.1, u - 0.3], [0, 6.1, u - 0.3], [0, 6.1, u + 0.3], st, CUT); }
  p.frame(); { const x = 5.1, z = 6.4, r = 2.3, T = 9.4; body(p, x - r, x + r, z - r, z + r, T, brick); stage(S, x, z, T, T + 3.5, (r + 0.35) * Math.SQRT2, 0.05, 4, roof, SH, { turn: Math.PI / 4 }); p.post(x, z, 1.4, T, T + 1.8); copperCross(p, { x, z, y: T + 3.4, h: 1.1, color: 0x4a4f4d });
    for (const a of [0, -Q, Math.PI]) { p.frame(x + Math.cos(a) * r, 0, z - Math.sin(a) * r, a); for (const u of [-0.55, 0.55]) light(S, 0.02, T - 2.6, u, 0.75, 1.9, { pointed: false, trim: st, plain: 0x4a4a44 }); S.box(0.08, T - 0.25, 0, 0.22, 0.3, r * 2 + 0.3, st, CUT, 'k'); S.box(0.06, 5.3, 0, 0.16, 0.2, r * 2 + 0.1, st, CUT, 'k'); }
    const w = k.wall(-526.2, -905.6, -521.6, -905.7, 6.26); portal(w, { w: 1.8, h: 2.6, arch: 'tudor', steps: 0.5, trim: st, door: 0x5a3626 }); }
  p.frame(0, 0, -h, Q); for (const u of [-7.6, -4.4, -1.2, 2, 5.2, 8.2]) light(S, 0.02, 2.2, u, 1.2, 3.0, { pointed: false, trim: st, tone: 1 }); p.frame();
}

/** 1754 N Clark Street, a small church of red brick of the 1870s, Hermon Baptist Church from 1904 to 2018. A dance company bought it; who is in it now is not known, so there is no name on it: a gable with a coping of stone behind a front garden with a brick walk, red shingles.
 *  Roof, coping and garden are from the pictures from the air, the pointed windows are a guess after its time. +x is east, +z south. */
export function hermon(k: Kit) {
  const p = k.at(1321, 617.1, 0, 6.49), S = p.draw, brick = 0x96503f, st = 0xd6cbb4, roof = 0x7c4038, e = 6.4, pk = 11.7, h = 5.8, x0 = -13, x1 = 13.4;
  body(p, x0, x1, -h, h, e, brick); roofed(p, [x0, 0], [x1 - 0.5, 0], h, e, pk, roof, SH, { hipA: 5.5, wall: brick, wallCode: B, over: 0.3 }); S.box(x0 + 13, pk - 1.3, -2.6, 3.4, 1.5, 2.4, 0x3b4246, M.GLASS, 'b'); S.box(x0 + 7.4, pk - 0.6, 1.9, 0.8, 4.2, 0.8, brick, B, 'b');
  // The front stands half a metre over the roof.
  p.frame(x1, 0, 0, 0); { const a = h + 0.25, y = e + 0.5, t = pk + 0.75; S.quad([0, y, a], [0, y, -a], [0, t, 0], [0, t, 0], brick, B); S.quad([-0.5, y, -a], [-0.5, y, a], [-0.5, t, 0], [-0.5, t, 0], brick, B); S.box(-0.25, y / 2 - 0.3, 0, 0.5, y + 0.6, a * 2, brick, B, 'tb'); coping(S, a - 0.1, y, t, st, 0, 0.5); for (const s of [1, -1]) { S.box(0.2, y / 2, s * (a - 0.4), 0.4, y + 1, 0.8, brick, B, 'kb'); S.box(0.1, y + 0.6, s * (a - 0.4), 0.9, 0.24, 1.05, st, CUT); } }
  light(S, 0.02, 4.7, 0, 2.7, 4.4, { pointed: true, trim: st, tone: 1 }); for (const s of [1, -1]) { light(S, 0.02, 1.9, s * 3.4, 1.15, 3.6, { pointed: true, trim: st, tone: 1 }); } S.disc(0.05, 10.4, 0, 0.5, 14, st, CUT); S.disc(0.08, 10.4, 0, 0.34, 14, 0x3d4650, M.GLASS); S.box(0.06, 0.4, 0, 0.14, 0.9, h * 2, st, CUT, 'k');
  p.frame(); portal(p, { x: x1, w: 1.8, h: 2.5, arch: 'pointed', steps: 0.4, trim: st, door: 0x2f2b28 });
  for (const s of [1, -1]) { p.frame(0.4, 0, s * h, s > 0 ? -Q : Q); for (let i = 0; i < 6; i++) { const u = -10 + i * 4; light(S, 0.02, 1.8, u, 1.05, 3.4, { pointed: true, trim: st, tone: 1 }); if (i < 5) { S.box(0.2, 2.6, u + 2, 0.4, 5.8, 0.6, brick, B, 'kb'); S.quad([0.4, 5.5, u + 2.3], [0.4, 5.5, u + 1.7], [0, 6.1, u + 1.7], [0, 6.1, u + 2.3], st, CUT); } } } p.frame();
}

/** North Side Baptist Church, 836 W Aldine Avenue: one low floor of brick with a flat white roof, two walks lead to it. The outline is from the pictures from the air, the front is a guess after its height. */
export function northSide(k: Kit) {
  const p = k.wall(-79.4, -2431.7, -62.6, -2432, 7.13), S = p.draw, st = 0xd2c8b2; S.box(0.12, 3.45, 0, 0.3, 0.3, 17, st, CUT, 'k');
  sheet(S, 0.03, 0.12, 2.75, -2.2, 2.2, 0x2c3236); win(S, 0.04, 0.14, 0, 4.2, 2.5, { cols: 4, rows: 1, sill: false, lit: true, frame: 0xb9bdbb }); S.box(0.75, 2.95, 0, 1.5, 0.2, 5.2, st, CUT); p.bump(0, 1.5, -2.6, 2.6, 2.85, 3.05); for (const s of [1, -1]) S.box(1.35, 1.4, s * 2.4, 0.1, 3, 0.1, 0x5a5f60, 0, 'tb'); S.box(0.5, 0.03, 0, 1.0, 0.14, 4.6, 0xb9b1a0, CUT, 'b');
  p.board(5.4, 0.42, name('NORTH SIDE BAPTIST CHURCH', '#3a332a'), 0.08, 2.95, 5.6, { on: true, cut: true, px: 95, key: 'nsb' }); cross(S, 0.12, -5.4, 0.95, 2.1, 0x5b4636, 0, Q);
}
/** The signs before the doors, for the houses that keep their walls. */
export function moral(k: Kit) { const p = k.wall(-3074.3, 997.8, -3074.1, 1004.2), S = p.draw; cross(S, -0.1, 0, 7.05, 1.5, 0xe6e2d6, 0, Q); p.board(3.2, 0.7, name('CHURCH', '#efe7d2'), 0.07, 3.3, 0, { on: true, cut: true, px: 80, key: 'moral' }); }
