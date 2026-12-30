import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { repave } from '../ground';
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

/** 1927 N Oakley toward Homer Street: two rows of windows in a wall of twenty metres that had none. No picture; a guess after its front. */
const OAK: Edge = [-2885.7, 332.1, -2865.2, 331.6];
function oakSide(k: Kit) { const f = new Front(k, OAK), l = f.l; for (const y of [1.5, 5]) { f.wins([2.2, 6.4, 14.1, 18.3], y, 1.5, 1.9, { cols: 2, rows: 1 }); f.wins([10.2], y + 0.5, 0.8, 1.2, { cols: 1, rows: 1 }); f.bar(0, l, y - 0.75, y - 0.6, 0.07, STONE, CUT); } }

/** 2030 to 2032 N Halsted: over the shops a deep terrace, a floor of glass in dark brown brick behind it, and one more behind a second one (street picture of 2023). */
const T2030: Edge = [107.33, 101.07, 107.06, 86.45];
function terraces(k: Kit) {
  const f = new Front(k, T2030), l = f.l, BR = 0x6f5448, rail = (x: number, y: number) => { for (const h of [0.35, 0.7, 1.05]) f.D.box(x, y + h, 0, 0.05, 0.05, l - 0.6, DARK); for (let u = 0.3; u < l; u += 1.4) f.D.box(x, y + 0.52, f.z(u), 0.05, 1.05, 0.05, DARK); };
  f.mass(0, l, 5.2, 8.9, 24, BR, B, { out: -4.4 }); f.glass(1.2, l - 1.2, 5.6, 8, 8, { x: -4.34, lit: 0.4 }); f.D.box(-4.1, 8.75, 0, 0.9, 0.3, l + 0.1, 0xb9b0a0, CUT); rail(-0.5, 5.45);
  f.mass(0, l, 8.9, 11.9, 20, BR, B, { out: -7.2 }); f.glass(1.8, l - 1.8, 9.2, 11.3, 6, { x: -7.14, lit: 0.4 }); f.D.box(-7, 11.8, 0, 0.7, 0.25, l + 0.1, 0xb9b0a0, CUT); rail(-4.7, 8.9);
}
/** 2038 N Halsted: one tall storey of red brown brick with a stone cap, the name in its parapet, a door in the shade at the left; a narrower floor set back over it (street picture of 2023). */
const N2038: Edge = [110, 77.9, 109.9, 71.1];
function now(k: Kit) {
  const f = new Front(k, N2038), l = f.l, BR = 0x7d4a3c; f.sheet(0, l, -0.4, 5.3, BR, B); f.bar(0, l, 5.15, 5.45, 0.24, STONE, CUT); f.bar(0, l, 3.35, 3.5, 0.08, 0x8f5b4b, B); for (const u of [1.5, l - 0.35]) f.bar(u - 0.35, u + 0.35, -0.3, 0.75, 0.16, STONE, CUT);
  f.sheet(0.2, 1.1, 0, 3.2, 0x1d1c1b, 0, 0.06); f.way(0.65, 0.85, 2.3, 0x2b2724); f.glass(1.9, 4.6, 0.55, 3.2, 2, { lit: 0.9 }); f.glass(4.7, 6, 0.05, 3.2, 1, { door: 5.35, lit: 1 }); f.bar(1.9, 4.6, -0.3, 0.5, 0.12, STONE, CUT); f.sign(3.6, 4.3, 3.2, 0.8, 'THE NOW', 0xf2efe6);
  f.mass(0.9, l, 5.2, 9.2, 30, BR, B, { out: -3 }); f.D.box(-2.85, 9.15, f.z((l + 0.9) / 2), 0.5, 0.25, l - 0.8, STONE, CUT); f.glass(2.6, 5.2, 5.6, 8.2, 3, { x: -2.94, lit: 0.3 }); for (const u of [1.75, 6.05]) f.glass(u - 0.4, u + 0.4, 6.2, 8.1, 1, { x: -2.94, rows: 2, lit: 0.3 }); for (const y of [5.9, 6.6]) f.D.box(-2.6, y, f.z(3.9), 0.05, 0.05, 2.8, DARK); for (let u = 2.5; u < 5.4; u += 0.18) f.D.box(-2.6, 6.25, f.z(u), 0.03, 0.7, 0.03, DARK);
}

/** 1728 W Potomac: a door on its long side on Hermitage, under a slab of steel. A guess. */
const HERM: Edge = [-1758.2, 1671, -1758.4, 1650.1];
function herm(k: Kit) { const f = new Front(k, HERM), u = f.l / 2; f.way(u, 1.15, 2.4, 0xa9794c); f.D.box(0.55, 2.75, f.z(u), 1.1, 0.14, 2.2, DARK); f.D.box(0.4, 0.02, f.z(u), 0.8, 0.2, 1.6, 0x9a948a, CUT); }

const MENDS: Drawn[] = [
  ['sm-1155n', 260, [], portal(A1155, 27.5, 5.6), A1155], ['sm-1155s', 220, [], portal(M1155, 27, 4.6), M1155], ['sm-depot', 260, [DEPOT], depot], ['sm-pub', 240, [PUB, PUBE], pub], ['sm-fire', 220, [FIRE], fireSide], ['sm-oak', 220, [], oakSide, OAK], ['sm-2030', 230, [], terraces, T2030], ['sm-2038', 230, [N2038], now], ['sm-herm', 170, [], herm, HERM],
];
/** Two courts of flats that lie across the edge of a block of the map, where the rule for courts sees only half of them: walks from the sidewalk to the doors. */
const COURTS: XZ[][] = [
  [[-496.2, -38.6], [-496.2, -37], [-522.2, -36.7], [-522.2, -33.2], [-496, -32.9], [-496, -31.3], [-523.8, -31.6], [-523.8, -38.3]],
  [[-2152.1, 1276.6], [-2153.1, 1277.8], [-2166.4, 1266.2], [-2165.4, 1265]],
];
export function southmends(g: Game) { fronts(g, MENDS); for (const r of COURTS) repave(g, r, { [C.LAWN]: C.PAVED }); }
