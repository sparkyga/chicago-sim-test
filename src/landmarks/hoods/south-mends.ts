import type { Game } from '../../game/game';
import type { Kit } from '../exteriors/kit';
import { B, CUT, DARK, Front, STONE, fronts, type Drawn, type Edge } from './photo-kit';

/** Walls south of Fullerton that stood blank or without a door: way in, windows, what a street picture shows of them. */

/** 1155 W Armitage: a lobby behind a portal of pale stone on both of its streets, a canopy of dark steel, the number over it. No picture shows the doors; where they are is a guess. */
const A1155: Edge = [-614.8, 226.5, -672.5, 227.6], M1155: Edge = [-671.9, 258.5, -617.8, 257.6];
const portal = (e: Edge, u: number, w: number) => (k: Kit) => { const f = new Front(k, e), S = 0xc9beaa; f.sheet(u - w / 2, u + w / 2, -0.3, 3.7, S, CUT, 0.1); f.glass(u - w / 2 + 0.7, u + w / 2 - 0.7, 0.05, 2.95, 4, { door: u, lit: 1, x: 0.14, bar: 0x33383b }); for (const s of [-1, 1]) f.bar(u + s * (w / 2 - 0.3) - 0.3, u + s * (w / 2 - 0.3) + 0.3, -0.3, 3.5, 0.3, S, CUT); f.bar(u - w / 2 - 0.1, u + w / 2 + 0.1, 3.4, 3.8, 0.36, S, CUT); f.D.box(0.95, 3.1, f.z(u), 1.7, 0.16, w - 1, DARK); f.sign(u, 3.6, 1.3, 0.26, '1155', 0x3b342a, S, { x: 0.33 }); f.lamps([u - w / 2 - 0.5, u + w / 2 + 0.5], 2.2); };

/** The hardware store along North Avenue: panels of rose tan plaster, one line of orange red at two thirds of the height, lamps, a steel double door for the pumps (street picture of 2023). */
const DEPOT: Edge = [-680.6, 834.2, -756.5, 835.6];
function depot(k: Kit) {
  const f = new Front(k, DEPOT), l = f.l, C = 0xc7b3a1, O = 0xc25237, n = 9, s = l / n; f.sheet(0, l, -0.4, 8.15, C, CUT, 0.1); f.sheet(0, l, 4.95, 5.5, O, 0, 0.13); f.bar(0, l, 7.95, 8.3, 0.2, 0xb5a292, CUT);
  for (let i = 1; i < n; i++) f.sheet(i * s - 0.04, i * s + 0.04, -0.4, 7.95, 0x9d8d7e, 0, 0.14); for (let i = 0; i < n; i += 2) { const u = (i + 0.5) * s; f.D.box(0.34, 5.9, f.z(u), 0.42, 0.26, 0.6, 0x3a3d3f); f.D.box(0.4, 5.75, f.z(u), 0.3, 0.04, 0.45, 0xffe2a0, 0, 'b'); }
  f.way(s * 1.5, 2.6, 2.3, 0xb8a492, 0x9d8d7e); f.D.box(0.2, 1.1, f.z(s * 1.5), 0.03, 2.2, 0.05, 0x8d7d6e);
}

/** The pub at the Salt Shed: the brown brick of the old garage (2019), opened with three rolling doors of glass, more of them toward the river. The openings are a guess. */
const PUB: Edge = [-699.7, 1439.7, -722.2, 1440.1], PUBE: Edge = [-703.2, 1474.6, -699.7, 1439.7];
const roll = (f: Front, u: number, w: number) => { f.glass(u - w / 2, u + w / 2, 0.05, 3, 4, { rows: 4, lit: 0.95, bar: 0x2b2e30, x: 0.1 }); f.bar(u - w / 2 - 0.2, u + w / 2 + 0.2, 3, 3.3, 0.14, 0x3a332c, 0); };
function pub(k: Kit) {
  const BR = 0x8b6248; { const f = new Front(k, PUB), l = f.l; f.sheet(0, l, -0.4, 5.35, BR, B, 0.06); f.bar(0, l, 5.15, 5.55, 0.22, STONE, CUT); for (const u of [3.4, 8.6, 18.6]) roll(f, u, 4.2); f.way(13.6, 1.9, 2.6, 0x25382f); f.D.box(0.8, 2.95, f.z(13.6), 1.5, 0.14, 3, DARK); f.sign(9.6, 4.2, 9, 0.85, 'GOOSE ISLAND BEER CO.', 0xf0e6cf, 0x25382f); f.lamps([5.95, 11.5, 15.6, 21.6], 3.5); }
  { const f = new Front(k, PUBE), l = f.l; f.sheet(0, l, -0.4, 5.35, BR, B, 0.06); f.bar(0, l, 5.15, 5.55, 0.22, STONE, CUT); for (let i = 0; i < 5; i++) if (i !== 2) roll(f, 4 + i * 6.7, 4.4); f.way(17.4, 1.1, 2.3, 0x25382f); f.lamps([7.3, 14.1, 20.8, 27.4], 3.5); }
}

/** The long side of the firehouse on Haddon: brown common brick, two rows of tall windows under brick arches (street picture of 2019). */
const FIRE: Edge = [-1412.13, 1960.82, -1434.04, 1961.22];
function fireSide(k: Kit) { const f = new Front(k, FIRE), l = f.l, C = 0x80634c; f.sheet(0, l, -0.4, 9, C, B); f.bar(0, l, 8.8, 9.15, 0.14, 0x9a8a74, CUT); f.bar(0, l, 4.05, 4.2, 0.08, 0x8f745c, B); const us = [2, 5, 8, 11, 14, 17, 20]; f.wins(us, 5.1, 0.95, 2.4, { arch: true, trim: 0x8f745c, sill: true }); f.wins([5, 8, 14, 17], 1, 0.95, 2.2, { arch: true, trim: 0x8f745c }); f.way(11, 1.05, 2.3, 0x7a2f2a); f.lamps([11], 2.75); }

const MENDS: Drawn[] = [
  ['sm-1155n', 260, [], portal(A1155, 27.5, 5.6), A1155], ['sm-1155s', 220, [], portal(M1155, 27, 4.6), M1155], ['sm-depot', 260, [DEPOT], depot], ['sm-pub', 240, [PUB, PUBE], pub], ['sm-fire', 220, [FIRE], fireSide],
];
export function southmends(g: Game) { fronts(g, MENDS); }
