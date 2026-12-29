import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { clearWall, type Kit } from '../exteriors/kit';
import { repave } from '../ground';
import { houses } from './oldtown-fronts';

/** Garages in the fronts of new houses between North Park Avenue and Wieland Street, where no alley runs behind the lots, and of two on Mohawk Street. That they are there comes from the permits
 *  ("attached garage", "front driveway") and from the county's photo of 2025, which shows the paving; what the doors look like is a guess. */
type Drive = [wall: [number, number, number, number], doors: number[], color: number, frame: number];
const GREY = 0x5a5d60, BRONZE = 0x4b423b, WOOD = 0x7a5a42, PALE = 0xbdb5a5, STONE = 0xc3b8a5, DARK = 0x54504c;
/** `doors`: the middle of each door along the wall, in metres from the middle of the front, more than 0 to the reader's left. */
const DRIVES: Drive[] = [
  [[1124.73, 1156.37, 1124.89, 1163.5], [-1.75], WOOD, STONE], // 1505 N North Park
  [[1125.69, 1240.61, 1125.89, 1247.37], [-1.6], BRONZE, STONE], // 1439
  [[1125.42, 1232.43, 1125.52, 1238.91], [-1.5], PALE, STONE], // 1443
  [[1123.99, 1126.46, 1124.09, 1133.01], [-1.5], BRONZE, STONE], // 1515
  [[1095.91, 1072.58, 1095.82, 1065.88], [-1.6], WOOD, STONE], // 1534
  [[1096.43, 1064.66, 1096.33, 1058.11], [-1.5], GREY, DARK], // 1538
  [[1181.19, 1139.41, 1180.93, 1132.85], [-1.5], GREY, STONE], // 1512 N Wieland
  [[1177.77, 1078.43, 1177.72, 1071.8], [-1.55], BRONZE, STONE], // 1532
  [[1181.52, 1192.6, 1181.42, 1186.05], [-1.5], PALE, DARK], // 1456
  [[671.46, 1522.23, 671.6, 1537.77], [5.6, -5.6], WOOD, STONE], // 1323 and 1325 N Mohawk
];
const W = 2.6, H = 2.25, OUT = 8;
const front = ([w, doors, color, frame]: Drive) => (k: Kit) => {
  const p = k.wall(...w), S = p.draw; p.frame();
  for (const z of doors) {
    S.box(0.05, 1.55, z, 0.1, 3.1, W + 0.5, frame, M.CONCRETE, 'kb'); S.box(0.12, 2.98, z, 0.24, 0.16, W + 0.6, frame, 0, 'k'); // it covers the window that the wall has there
    S.box(0.11, H / 2, z, 0.04, H, W, color); for (let i = 1; i < 4; i++) S.box(0.135, (i * H) / 4, z, 0.02, 0.03, W, 0x2e2c2a, 0, 'k');
    S.box(0.14, H * 0.875, z, 0.02, 0.3, W - 0.4, 0x3b4852); S.box(0.16, 2.6, z, 0.12, 0.2, 0.16, 0xffe9c0, M.LAMP);
  }
};
export function drives(g: Game) {
  for (const d of DRIVES) {
    const [ax, az, bx, bz] = d[0], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l;
    for (const z of d[1]) { // the reader's left is where the wall begins to end: +z of the wall runs from b to a
      const m = 0.5 - z / l, at = (o: number, r: number): [number, number] => [ax + (bx - ax) * (m + o / l) + nx * r, az + (bz - az) * (m + o / l) + nz * r], h = W / 2 + 0.2, a = at(-h, 0), b = at(h, 0);
      clearWall(g, a[0], a[1], b[0], b[1], OUT, { plants: true, furniture: false, doors: false }); repave(g, [at(-h, -0.3), at(h, -0.3), at(h, OUT), at(-h, OUT)], { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED, [C.DIRT]: C.PAVED, [C.FLOWERS]: C.PAVED });
    }
    houses((ax + bx) / 2, (az + bz) / 2, front(d));
  }
}
