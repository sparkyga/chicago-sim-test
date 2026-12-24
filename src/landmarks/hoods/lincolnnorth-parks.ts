import { M } from '../../game/art';
import { opening } from '../exteriors/arches';
import { rect } from '../exteriors/churches';
import { box, write, type Kit } from '../exteriors/kit';
import { inset, type XZ } from '../exteriors/roofs';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { repave } from '../ground';
import * as P from './parts';

const B = M.BRICK, Q = Math.PI / 2;

/** The field house of Wrightwood Park, 1953, after photos from the front and the back: white painted brick under one slanting roof, a row of windows right below its high edge toward
 *  the playground, dark doors at both ends, end walls that lean outward, and a red chimney on the low side. */
export function wrightwood(k: Kit) {
  const p = k.at(-1382.65, -912.3, -0.02, k.ground(-1380, -912.3)), D = p.draw, white = 0xe3dccb, dark = 0x3b322c, roof = 0x5d554d, L = 9.6, W = 13.6, HI = 5.4, LO = 2.7, at = (x: number) => LO + ((HI - LO) * (x + W)) / W;
  p.block(rect(-W, 0, -L, L), -0.5, HI - 1.3); p.block(rect(-W / 2, 0, -L, L), 2, HI - 0.4);
  // Long wall to the east between two dark strips with doors, windows over all of it.
  D.box(-0.5, (HI - 0.7) / 2, 0, 0.6, HI + 0.3, L * 2 - 0.6, dark, 0, 'tb'); D.box(-0.05, 1.85, 0, 0.5, 4.2, 11.6, white, B, 'b'); D.box(0.3, 0.5, 0, 0.5, 0.12, 11.4, 0x5b4a3c, M.BOARDS); D.box(0.25, 0.2, 0, 0.3, 0.5, 11, dark, 0, 'b');
  p.frame(-0.2); for (let i = 0; i < 9; i++) D.box(0.02, 4.45, (i - 4) * 1.32, 0.05, 0.75, 1.15, 0x55616a, M.WINDOW, 'k'); for (const s of [1, -1]) for (const e of [-0.62, 0.62]) { D.box(0.03, 1.1, s * 7.35 + e, 0.06, 2.2, 1.1, 0x4a4038, 0, 'kb'); D.box(0.07, 1.5, s * 7.35 + e, 0.04, 0.6, 0.6, 0x5d5148, 0, 'k'); D.box(0.02, 3.3, s * 7.35 + e, 0.05, 1.9, 1, 0x4c565c, M.WINDOW, 'k'); } p.frame();
  // End walls lean out by half a metre, to the east and to the west.
  for (const s of [1, -1]) { const z = s * L, t = s * (L - 0.45), a = [[-W + 0.5, -0.5, z], [0, -0.5, z], [0.85, HI + 0.12, z], [-W - 0.6, LO - 0.12, z]], b = a.map(([x, y]) => [x, y, t]); if (s > 0) { D.quad(a[0], a[1], a[2], a[3], white, B); D.quad(b[1], b[0], b[3], b[2], white, B); D.quad(a[1], b[1], b[2], a[2], white, B); D.quad(b[0], a[0], a[3], b[3], white, B); } else { D.quad(a[1], a[0], a[3], a[2], white, B); D.quad(b[0], b[1], b[2], b[3], white, B); D.quad(b[1], a[1], a[2], b[2], white, B); D.quad(a[0], b[0], b[3], a[3], white, B); } }
  // Low side: recessed, dark, white panels between the doors.
  D.box(-W + 1.2, 1, 0, 0.5, 3.4, L * 2 - 0.8, dark, 0, 'tb'); p.frame(-W + 0.95, 0, 0, Math.PI); for (const z of [-7, -2.4, 2.4, 7]) D.box(0.04, 1, z, 0.1, 2.1, 2.3, white, B, 'kb'); for (const z of [-4.7, 0, 4.7]) { opening(D, 0, 0.1, z, 1, 2, { frame: 0x2a2522, ny: 1, glass: 0x4a4038 }); } p.frame();
  // Roof: one slope, a thin dark edge, brown beams under the eaves.
  const r0 = -W - 0.75, r1 = 1.2, y = (x: number, u = 0) => at(x) + 0.16 + u, R = L + 0.35; D.quad([r0, y(r0, 0.14), R], [r1, y(r1, 0.14), R], [r1, y(r1, 0.14), -R], [r0, y(r0, 0.14), -R], roof, M.SHINGLE); D.quad([r0, y(r0, -0.08), -R], [r1, y(r1, -0.08), -R], [r1, y(r1, -0.08), R], [r0, y(r0, -0.08), R], 0xcfc4ae, M.BOARDS); D.box(r1, y(r1), 0, 0.1, 0.3, R * 2, 0x3b322c); D.box(r0, y(r0), 0, 0.1, 0.3, R * 2, 0x3b322c); for (const s of [1, -1]) D.beam([r0, y(r0), s * R], [r1, y(r1), s * R], 0.2, 0x3b322c); for (let i = 0; i < 7; i++) { const z = (i - 3) * 2.85; D.beam([-0.6, y(-0.6, -0.2), z], [r1 - 0.1, y(r1, -0.2), z], 0.2, 0x4a3a2e); }
  p.slopes([0.3, 0], [0.3 - 0.01, 0], 0.1, HI, HI); p.box(-8.6, 4.6, 3.4, 0.9, 2.6, 1.5, 0x9a4f38, B); D.box(-8.6, 5.95, 3.4, 1.05, 0.14, 1.65, 0xb9b0a0, M.CONCRETE);
  p.frame(0, 0, -L, Q); p.board(1.5, 1.05, (c, w, h) => { box(c, 0, 0, w, h, '#3a2f26'); ['Wrightwood', 'Park', 'Fieldhouse'].forEach((t, i) => write(c, t, w * 0.5, h * (0.24 + i * 0.26), w * 0.84, h * 0.18, '#efe6d2', { weight: 700 })); }, 0.06, 1.9, 1.5, { on: true, px: 64 }); p.frame();
}

/** The oval of the running track, measured. The map takes all of it for a paved square. */
const OVAL: XZ[] = [[-1457.58, -942.01], [-1456.7, -881.3], [-1454.02, -873.2], [-1449.01, -866.33], [-1437.23, -860.37], [-1428.49, -858.64], [-1420.86, -859.94], [-1413.61, -863.22], [-1400.91, -873.76], [-1399.06, -896.98], [-1399.43, -941.43], [-1410.42, -956.31], [-1417.53, -960.73], [-1426.71, -961.96], [-1435.68, -960.74], [-1443.16, -957.97], [-1449.85, -953.65]];
/** Home plate: in the southeast of the oval, looking northwest. Which corner it is in is guessed. */
const HOME: XZ = [-1411, -877], AIM = 2.15;
/** Grass inside the track, and clay where the infield is. */
export function oval(g: Game) {
  const to = (a: number, d: number): XZ => [HOME[0] + Math.cos(AIM + a) * d, HOME[1] - Math.sin(AIM + a) * d];
  repave(g, OVAL, { [C.PLAZA]: C.PATH, [C.PAVED]: C.PATH }); repave(g, inset(OVAL, 3.2), { [C.PATH]: C.GRASS });
  repave(g, [to(Math.PI, 4), to(-1.9, 4), to(-0.86, 24), to(-0.5, 28), to(-0.2, 29.5), to(0.2, 29.5), to(0.5, 28), to(0.86, 24), to(1.9, 4)], { [C.GRASS]: C.INFIELD, [C.PATH]: C.INFIELD });
}
/** What stands in Wrightwood Park: backstop, benches and bases, the playground on rubber, the railing of the pool, a sign on Greenview Avenue. */
export function wrightwoodPark(k: Kit) {
  const b = k.at(HOME[0] - Math.cos(AIM) * 4, HOME[1] + Math.sin(AIM) * 4, AIM); P.backstop(b, {}); const D = b.draw; for (const [x, z] of [[4, 0], [16.9, 12.9], [29.8, 0], [16.9, -12.9]]) { const y = b.under(x, z); D.box(x, y + 0.05, z, 0.5, 0.08, 0.5, 0xf1eee4); }
  for (const s of [1, -1]) P.bench(k.at(...spot(HOME, AIM, 5.5, s * 9.5), AIM + s * Q), { w: 4 });
  P.playground(k.at(-1356, -951.5, 0.05), { size: 2, seed: 3 }); P.ironFence(k, [[-1345.4, -919], [-1332, -919], [-1332, -902.4], [-1345.4, -902.4]], { closed: true, h: 1.8, gates: [[-1345.4, -911]] });
  P.parkSign(k.at(-1326.5, -899, 0), { name: 'WRIGHTWOOD PARK' }); P.drinkingFountain(k.at(-1372, -921)); P.bikeRack(k.at(-1376.5, -899.6, 0), { n: 3 });
}
const spot = ([x, z]: XZ, a: number, f: number, r: number): XZ => [x + Math.cos(a) * f + Math.sin(a) * r, z - Math.sin(a) * f + Math.cos(a) * r];
/** The small parks: a sign at the way in and a playground, where the map has one. */
export function supera(k: Kit) { P.playground(k.at(-744, -886, Q), { size: 1, seed: 1 }); P.parkSign(k.at(-721, -886, 0), { name: 'SUPERA PARK' }); }
export function schaefer(k: Kit) { P.playground(k.at(-1583, -637.3, 0), { size: 2, seed: 5 }); P.parkSign(k.at(-1604, -633, Math.PI), { name: 'SCHAEFER PARK' }); }
export function parkWest(k: Kit) { P.parkSign(k.at(152, -999, Q), { name: 'PARK WEST PARK' }); }
export function hartland(k: Kit) { P.playground(k.at(-1849.2, -1263.4, Q), { size: 1, seed: 2 }); P.parkSign(k.at(-1891, -1246.8, -Q), { name: 'HARTLAND PARK' }); }
export function alcottPark(k: Kit) { P.playground(k.at(308.5, -1101.5, Q), { size: 1, seed: 4 }); P.parkSign(k.at(301, -1147, Math.PI), { name: 'ALCOTT PARK' }); }
