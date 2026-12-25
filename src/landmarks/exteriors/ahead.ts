import * as THREE from 'three';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import type { World } from '../../world/world';
import { clear } from './kit';
import { flat, walls, type XZ } from './roofs';

/** What has to be known about some places before anybody is near them: where they are, what the map has to leave out for them, and what of them shows from far away. Their drawings are in files that come later. */

/** Place of the Grant Monument: +x to the drive in the east. Heights are over 4 m: the path below, the terrace, the top of the walls of the hall. */
export const GRANT: XZ = [1593.3, 271.4], TILT = 0.308, Y = 4, PATH = 0.05, TOP = 4.95, HEAD = 9.05;
export const out = (x: number, z: number): XZ => [GRANT[0] + x * Math.cos(TILT) + z * Math.sin(TILT), GRANT[1] - x * Math.sin(TILT) + z * Math.cos(TILT)];
/** The stairs on both sides: from here to there along the wall, in metres from the middle of the arch, and their heights. */
export const STAIR = { z0: 6.3, z1: 16.32, y0: 0.35, x: 1.15, w: 2.5 };
/** Low hawthorns at the ends of the terrace and at its foot: x, z, height and radius of the crown for `world.plant`. */
export const THORNS = [[1575.9, 284.5, 3, 1.5], [1577.5, 286.5, 3, 1.6], [1571.5, 271.4, 3, 1.5], [1571.6, 268.6, 3, 1.55], [1604, 278.1, 3, 1.5], [1603.7, 280.9, 3, 1.8], [1598, 259.8, 3, 1.5], [1595.8, 257.6, 3, 1.75]] as const;
/** For the ground: the way through under the terrace lies level, where the survey only saw the lawn on top, and under the stairs it stays below them. */
export const PASSAGE = { path: [0, 2.2, -2.2].flatMap((z) => { const [a, b] = z ? [-15.5, -1.6] : [-19, 0]; return Array.from({ length: Math.floor(b - a) + 1 }, (_, i) => { const [x, w] = out(a + i, z); return [x, w, Y + PATH + 0.3, 0]; }); }), ring: [[-18.6, -2.7], [1.4, -2.7], [1.4, 2.7], [-18.6, 2.7]].map(([x, z]) => out(x, z)),
  stairs: [1, -1].map((s) => [0.4, 2].flatMap((x) => Array.from({ length: 11 }, (_, i) => { const t = i / 10, [X, Z] = out(x, s * (STAIR.z0 + (STAIR.z1 - STAIR.z0) * t)); return [X, Z, Y + STAIR.y0 + (TOP - STAIR.y0) * t - 0.12, 0]; }))), flanks: [1, -1].map((s) => [[-0.8, 4.6], [3.4, 4.6], [3.4, 17.6], [-0.8, 17.6]].map(([x, z]) => out(x, s * z))) };

export const MUSEUM: XZ[] = [[1487.7, 864.2], [1521.3, 936.9], [1523, 939.1], [1525.6, 940.7], [1527.5, 941.3], [1530.3, 941.2], [1532.7, 940.1], [1534.7, 938.3], [1536.1, 935.9], [1536.6, 932.6], [1535.9, 930], [1545, 926], [1540.2, 916.2], [1547.8, 913], [1551.5, 920.9], [1561.3, 916.3], [1564.9, 917.4], [1567.8, 916.2], [1569.3, 912.6], [1578.6, 908.4], [1575.4, 901.5], [1573.9, 902.1], [1563.5, 879.5], [1568, 877.4], [1563.1, 866.9], [1559.2, 868.7], [1549, 846.8], [1550.8, 846], [1546.9, 837.6], [1518.2, 850.8], [1522.2, 859.5], [1516.2, 862.3], [1511.9, 853]];
/** Middle of the terrace with its two shelters, its turn, and the middle of the round bench east of the water. */
export const PAVILION: XZ = [1322.2, -538.4], TURN = 0.296, COUNCIL: XZ = [1348.6, -556];
/** Rainbow pylons of the Legacy Walk, in pairs along Halsted, each with a bronze plaque towards the sidewalk. */
export const PYLONS: [number, number][] = [[25.6, -3405.6], [28.4, -3271.4], [44.8, -3271.8], [30.7, -3182.2], [50.8, -3152], [49.6, -3100.4], [32.2, -3099.6], [37.3, -2964.2], [52.4, -2964.6], [53.6, -2874.3], [39, -2874], [41.2, -2771.6], [55.6, -2771.5], [43.1, -2688.4], [57.9, -2688.4], [45.9, -2563.1], [60.4, -2563.1], [63.1, -2481.9], [48.4, -2481.8], [50.5, -2365.1], [64.8, -2364.9], [71.1, -2107.3]];
/** Ways down to the Red Line at Clark and Division: place, and the way one walks down (1 is south). The trains below are not part of the map, so a chain hangs across. */
export const STAIRS: [number, number, 1 | -1][] = [[1531.1, 1805.1, 1], [1548.6, 1805, 1], [1547.6, 1769.3, -1], [1530.4, 1770.1, -1]];
export const HOLES = STAIRS.map(([x, z]) => [x, z] as const);
/** Middle of the span, and its heading: +x points at the lake. It stands a step further out than on the map, so that the trail fits under the arch. */
export const PASSERELLE = { x: 1861.12, z: 516.43, a: 0.3784 };
/** Trees and furniture that the map has under the bridge and its ramps. */
export function clearPasserelle(g: Game) {
  const { x, z, a } = PASSERELLE, c = Math.cos(a), s = Math.sin(a), at = (u: number, v: number): XZ => [x + u * c + v * s, z - u * s + v * c];
  g.world.clearing([at(-54, -4.5), at(62, -4.5), at(62, 7), at(-54, 7)], { cars: false });
}

/** Outline of the hotel above its shoulders, in the map. */
export const SHOULDERS: XZ[] = [[1779.3, 1532.8], [1779.85, 1562.8], [1787.3, 1562.8], [1787.3, 1565.6], [1812.8, 1565.1], [1812.8, 1561.8], [1819.05, 1561.8], [1818.8, 1546.8], [1796.7, 1547.3], [1796.5, 1536.3], [1794.3, 1536.3], [1794.4, 1532.6]];
/** The same block as it shows from far off, with the engine room on its roof: into a shape in map coordinates. `y` is the street. */
export function hotelTop(S: Shape, y = 6.21) { S.at(0, y, 0); walls(S, SHOULDERS, 42, 56.6, 0x73493f, M.BRICK); flat(S, SHOULDERS, 56.5, 0x8d8880); S.box(1795.5, 58.6, 1553.5, 9.5, 4.4, 8.5, 0x7d5246, M.BRICK, 'b'); S.box(1795.5, 60.9, 1553.5, 9.9, 0.25, 8.9, 0xcfc7ba); S.at(0, 0, 0); }
export const PARK = { lime: 0xddd2be, edge: 0xc9bda7, frame: 0x34343a, glass: 0x4b8296, metal: 0x4b4e53, base: 0x4d5257 };
/** The same building from far away, where the map still has three low houses. It stands inside the walls of the near one. */
export function parkFar(S: Shape) { for (const [x0, x1, z0, z1] of [[1464.8, 1507.6, 994, 1006.4], [1464.8, 1484, 1006.4, 1024]]) { S.box((x0 + x1) / 2, 23.2, (z0 + z1) / 2, x1 - x0, 33.6, z1 - z0, PARK.lime, 0, 'b'); S.box((x0 + x1) / 2, 41.9, (z0 + z1) / 2, x1 - x0 - 0.6, 3.8, z1 - z0 - 0.6, PARK.metal, 0, 'b'); } }

/** Press the boxes of the distant layer inside a ring down to `top`, where the survey has the height wrong. */
export function lowerFar(w: World, ring: XZ[], top: number) {
  const within = (x: number, z: number) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [e, f] = ring[j]; if (b > z !== f > z && x < ((e - a) * (z - b)) / (f - b) + a) c = !c; } return c; };
  const one = (o: THREE.Object3D) => {
    if (!(o instanceof THREE.Mesh) || !o.geometry.getAttribute('fst') || Math.hypot(o.position.x - ring[0][0], o.position.z - ring[0][1]) > 1500) return;
    const P = o.geometry.getAttribute('position') as THREE.BufferAttribute; let n = 0;
    for (let i = 0; i < P.count; i++) if (P.getY(i) + o.position.y > top && within(P.getX(i) + o.position.x, P.getZ(i) + o.position.z)) { P.setY(i, top - o.position.y); n++; }
    if (n) P.needsUpdate = true;
  };
  w.root.children.forEach(one); w.onFar.push(one); // some tiles come after the start
}
/** Alta Vista Terrace: rings around the mapped houses of both sides, which are left out. */
export function clearRow(g: Game) {
  for (const [a, b] of [[-558.5, -546.5], [-532, -521]]) g.world.clearing([[a, -3612.5], [a, -3466.5], [b, -3466.5], [b, -3612.5]], { trees: false, furniture: false, cars: false, buildings: true, doors: true });
  // Eight of the fourteen street trees, the tallest first: their crowns closed over the street and hid every gable.
  for (const [x, z] of [[-547.3, -3587.3], [-546.3, -3540.2], [-546.5, -3569.5], [-545.5, -3501.5], [-534.4, -3495.2], [-534.5, -3521.5], [-535.4, -3558.2], [-535.9, -3582.2]]) clear(g, x, z, 1.5, { furniture: false });
}
