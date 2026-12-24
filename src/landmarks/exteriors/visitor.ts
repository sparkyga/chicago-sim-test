import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { repave } from '../ground';
import { vacate } from './house';
import { group, write, type Kit, type Place } from './kit';
import { Orchard } from './laflin';
import { Meadow } from './meadow';
import type { XZ } from './roofs';
import { edge, fill, type Palette } from './zoogrounds';

/** Around the visitor center at the east gate: tilted sheets of slotted bronze over the passage, the court and the houses, and red brick
 *  underneath, after photos. +x points out of the zoo, +z to the gatehouse in the south, the origin is the middle of the passage. */
const O: XZ = [1455.9, -217], TURN = 0.2474, UP = 4.75, BEAM = 0x9a9250, SLAT = [0xa88c4d, 0x99803f, 0xb79c5c, 0x8f7a43], STEEL = 0xa4aaa6, STONE = 0xcabfa6;
const world = (x: number, z: number): XZ => [O[0] + x * Math.cos(TURN) + z * Math.sin(TURN), O[1] - x * Math.sin(TURN) + z * Math.cos(TURN)];
/** Mapped roofs over the passage and the court, which these sheets replace. */
const ROOFS: XZ[][] = [[[1449.4, -222.7], [1452, -208.6], [1462.7, -211.3], [1459.8, -225.5]], [[1435.6, -225], [1435.9, -218.7], [1449.4, -222.7], [1448.2, -228.1]]];
const COURT: XZ[] = [[1435.1, -238.6], [1435.6, -225], [1448.2, -228.1], [1445.4, -239.2]], BED: XZ[] = [[1437.9, -229.7], [1438.8, -228.6], [1443.1, -230.1], [1444.5, -231.4], [1444.4, -233.7], [1443.7, -235.2], [1438.8, -235.4], [1438, -234.4]];
const PLAZA: XZ[] = ([[-17.7, -12.7], [-19, -6.4], [-30, -6.4], [-31.5, 3], [-21, 13], [-6.1, 14.8], [-5.8, 7.1], [5.2, 7.1], [11.5, 6.4], [12, -7.2], [5.9, -7.2], [-4.9, -7], [-4.7, -12.6]] as XZ[]).map(([x, z]) => world(x, z));
const SHADE: Palette = { rim: [0x7f9a5c, 0x8fae66], next: [0x9fb87a, 0x86a060], core: [0x6f8f54, 0x5f7f48], flowers: [0xf4f0e4, 0xc9b6dc] };

/** Sheet of slats from x0 to x1 and z0 to z1, with the heights of its corners: x0z0, x1z0, x1z1, x0z1. Its slats run along x or z. */
function sheet(p: Place, x0: number, x1: number, z0: number, z1: number, h: [number, number, number, number], alongZ: boolean) {
  const D = p.draw, T = p.thin, y = (x: number, z: number) => { const u = (x - x0) / (x1 - x0), v = (z - z0) / (z1 - z0); return (h[0] * (1 - u) + h[1] * u) * (1 - v) + (h[3] * (1 - u) + h[2] * u) * v; }, at = (x: number, z: number, d = 0): [number, number, number] => [x, y(x, z) + d, z];
  const [a0, a1, b0, b1] = alongZ ? [z0, z1, x0, x1] : [x0, x1, z0, z1], q = (a: number, b: number, d = 0) => (alongZ ? at(b, a, d) : at(a, b, d)), W = 0.44, n = Math.round((b1 - b0) / W), len = 2.3;
  for (let i = 0; i < n; i++) { const b = b0 + ((b1 - b0) * i) / n; for (let a = a0 - ((i * 0.77) % 1) * len; a < a1 - 0.05; a += len) { const s = Math.max(a0, a), e = Math.min(a1, a + len - 0.3); if (e - s > 0.12) T.quad(q(s, b), q(e, b), q(e, b + W * 0.68), q(s, b + W * 0.68), SLAT[(i * 3 + Math.round(a)) & 3]); } }
  const m = Math.max(2, Math.round((b1 - b0) / 3.2)); for (let j = 0; j <= m; j++) { const b = b0 + ((b1 - b0) * j) / m; D.beam(q(a0 - 0.15, b, -0.13), q(a1 + 0.15, b, -0.13), 0.2, BEAM); }
  for (const a of [a0, a1]) D.beam(q(a, b0 - 0.1, -0.08), q(a, b1 + 0.1, -0.08), 0.24, BEAM); const w = (r: [number, number, number]) => p.world(...r); p.floors.quad(w(at(x0, z1)), w(at(x1, z1)), w(at(x1, z0)), w(at(x0, z0)), 0.2);
  return y;
}

function passage(k: Kit) {
  k.cast = 120;
  const p = k.at(O[0], O[1], TURN, UP), D = p.draw, post = (x: number, z: number, y: number, r = 0.08) => { const g = p.under(x, z); D.cyl(x, z, g - 0.2, y, r, r, 8, STEEL, 0, false); p.post(x, z, r + 0.02, g - 0.3, y); };
  // One wing rises from the visitor center, the other comes down to the gatehouse. Their ends pass each other in mid-air.
  const up = sheet(p, -7.4, 7.4, -17, -1.4, [4.6, 4.6, 8.4, 8.4], true), down = sheet(p, -6.4, 6.6, -5.6, 6.7, [7.3, 7.3, 4.2, 4.2], true);
  sheet(p, -7, 6.2, 5.7, 16, [4.85, 4.85, 5.15, 5.15], false); sheet(p, -6.2, 7.2, -35, -15.6, [4.75, 5.05, 4.55, 4.35], true);
  // Over the west wing and across the open side of the court.
  sheet(p, -31.2, -17.4, -25, -4.8, [5.7, 4.35, 4.35, 5.7], false); const mid = sheet(p, -20, -4.2, -13.8, -5.4, [4.2, 5.7, 5.7, 4.2], false);
  for (const x of [-5.2, 5.3]) { post(x, -6.6, up(x, -6.6) - 0.15); post(x, -2.6, down(x, -2.6) - 0.15); post(x, 5.9, down(x, 5.9) - 0.15); } for (const x of [-17.6, -11.4]) post(x, -6.2, mid(x, -6.2) - 0.15);
  for (const x of [-5.2, 5.3]) D.beam([x, 4.4, -6.6], [x, up(x, -2.2) - 0.3, -2.2], 0.1, STEEL);
  // Beam that carries the name over the way in.
  D.beam([5.62, 4.13, -7.2], [5.62, 4.13, 7.2], 0.26, BEAM); for (const z of [-7, 7]) post(5.62, z, 4.1, 0.1);
  // Piers of split stone at the ends of the houses.
  for (const [x, z, w, d] of [[-29, -6.5, 1.9, 0.8], [-19.2, -7.9, 0.75, 3], [-5.4, 8, 0.7, 2.2]]) p.box(x, 2.1, z, w, 5, d, STONE, M.STONE, 'b');
  // Name of the house on the glass of its south end.
  p.board(3.5, 0.8, (c, W, H) => { write(c, 'Searle', W * 0.2, H * 0.27, W * 0.36, H * 0.42, '#6d5a30', { weight: 600 }); write(c, 'Visitor Center', W / 2, H * 0.74, W * 0.96, H * 0.42, '#6d5a30', { weight: 600 }); }, -2.6, 3.5, -6.98, { a: -Math.PI / 2, cut: true, px: 120 });
  for (const x of [1.2, 3.1]) { D.box(x, 1.15, -7.12, 0.08, 2.3, 0.14, 0xe4e6e2); } D.box(2.15, 2.33, -7.12, 2, 0.1, 0.14, 0xe4e6e2); D.box(2.15, 1.15, -7.1, 0.06, 2.2, 0.1, 0xe4e6e2);
}

/** Before any chunk loads. */
export function visitorCourt(g: Game) {
  for (const r of ROOFS) vacate(g, r);
  g.world.clearing(([[-33, -37], [9, -37], [9.5, 17], [-8, 17.5], [-8, 2], [-33, 2]] as XZ[]).map(([x, z]) => world(x, z)), { furniture: false, cars: false, doors: false });
  // The map has lawn under the roof of the passage. This one also counts for steps and wheels.
  repave(g, PLAZA, { [C.GRASS]: C.PLAZA, [C.LAWN]: C.PLAZA });
  const brick = { [C.PLAZA]: C.REDBRICK, [C.PATH]: C.REDBRICK, [C.GRASS]: C.REDBRICK, [C.SIDEWALK]: C.REDBRICK }; repave(g, PLAZA, brick, true); repave(g, COURT, brick, true); repave(g, BED, { [C.LAWN]: C.TIES, [C.GRASS]: C.TIES, [C.REDBRICK]: C.TIES, [C.PLAZA]: C.TIES }, true);
  group(g, 'visitorcourt', O[0], O[1], 190, passage);
  group(g, 'visitorbed', 1441, -232, 110, (k) => {
    k.cast = 60; const p = k.at(k.x, k.z, 0, 0), near = g.world.lite ? 30 : 50; edge(k, p, BED); const trees = new Orchard(k); trees.crab(1440, -231.4, 4089, 1.02).crab(1442.6, -233.2, 4095, 0.9).crab(1439.8, -234.2, 4085, 0.84).done();
    for (const fine of [true, false]) { const P = new Meadow(k.x, k.y, k.z, 31, !fine); fill(k, BED, P, 4, SHADE); const m = P.mesh(); k.extra.push(m); k.each.push((_, d) => { m.visible = d < near === fine; }); }
  });
}
