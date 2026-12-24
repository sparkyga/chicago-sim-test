import { fingers } from './gates';
import type { P2 } from './life';
import { hall, LOOP } from './lionhouse';
import { HOUSES } from './pens';
import type { Zone } from './zones';

/** Railings along the edge of the moat: north and south of the western yard, then of the eastern one. */
const wn: P2[] = [hall(-14.02, -36.6), hall(-22, -37.4), hall(-29, -37.1), [1347.4, -184.2]], ws: P2[] = [[1338.4, -173.4], [1338.3, -169], [1338.7, -165.4], [1340.2, -161.6], [1343.4, -158.9], [1349.7, -156.9]], en: P2[] = [hall(11.95, -36.7), hall(19, -37.3), [1409.6, -188]], es: P2[] = [[1422.4, -182.2], [1425.4, -179], [1427.4, -174.8], [1427.9, -170.8], [1426.6, -166.8], [1423, -163.2], [1415, -159]];
/** Everything behind the railings, up to the glass. */
const loop = LOOP.map(([a, b]) => hall(a, b));
export const MOATS: { lionW: P2[]; lionE: P2[] } = { lionW: [...ws, ...loop.slice(0, 9).reverse(), loop[20], ...wn, [1349.7, -180.2], [1342.6, -171.7]], lionE: [...loop.slice(9, 19), ...en, [1409.5, -183.5], [1419.3, -179], ...es] };

/** The two yards on both sides of the pavilion: a rocky ridge, warm slabs, logs, and the old moat all around. */
export function lions(z: Zone) {
  const k = z.kit, rim = { style: 'glass', h: 1.2 } as const;
  for (const l of [wn, ws, en, es]) k.fence(l, rim);
  k.shelter(HOUSES.lionW as P2[], { level: 5.3, h: 3, glass: [0, 1, 2] });
  k.shelter(HOUSES.lionE as P2[], { level: 5.18, h: 3, glass: [0, 1, 5] });

  const west = z.yard('lionW', { ring: [[1350.4, -160], [1369, -160.2], [1368.2, -163.6], [1369, -167.6], [1372.4, -170.6], [1372.4, -173.2], [1352, -173], [1350.2, -168]] }), east = z.yard('lionE', { ring: [[1394.2, -160.8], [1412.8, -160.9], [1415.8, -164], [1415.2, -169.6], [1411.8, -172.6], [1392.2, -173], [1392.2, -170.6], [1394.6, -166.6], [1394.8, -163]] });
  const slab = (y: typeof west, x: number, w: number, rx: number, rz: number, turn: number) => { const r = k.rock(x, w, rx, rz, 0.42, { turn, color: 0xb09f86 }); y.steps.push({ ring: new Float32Array(r.ring.flat()), y: r.y }); return [x, w] as P2; };
  k.patch(1360, -163, 8, 3, 0xbfa070); k.patch(1404, -163.6, 8, 3, 0xbfa070); k.patch(1364, -171, 5, 2.4, 0xbfa070); k.patch(1400, -171.4, 6, 2, 0xbfa070);
  for (const [x, w, a, b, h] of [[1355.4, -167.6, 2.2, 1.5, 1.5], [1358.8, -168.2, 2.4, 1.6, 2.1], [1362, -167.4, 1.9, 1.4, 1.4], [1352.6, -169.2, 1.4, 1.2, 0.9]]) west.avoid.push(k.rock(x, w, a, b, h, { color: 0xa39278 }));
  for (const [x, w, a, b, h] of [[1401.6, -167.8, 2.1, 1.5, 1.4], [1405, -168.4, 2.5, 1.6, 2.1], [1408.6, -167.6, 2, 1.4, 1.5], [1411.4, -166.2, 1.3, 1.1, 0.8]]) east.avoid.push(k.rock(x, w, a, b, h, { color: 0xa39278 }));
  const w1 = slab(west, 1359.6, -163.8, 2.7, 1.9, 0.1), w2 = slab(west, 1366.4, -170.6, 2.5, 1.8, -0.2), e1 = slab(east, 1403.4, -163.8, 2.7, 1.9, -0.1), e2 = slab(east, 1397.2, -170.4, 2.5, 1.8, 0.2);
  k.log(1351.8, -163.6, 1355, -161.9, 0.3); west.avoid.push({ x: 1353.4, z: -162.8, r: 1.9 });
  k.log(1409.8, -163.4, 1413, -162.4, 0.3); east.avoid.push({ x: 1411.4, z: -162.9, r: 1.8 });
  k.log(1357.6, -171.4, 1361, -172.4, 0.24); west.avoid.push({ x: 1359.3, z: -171.9, r: 1.9 });
  k.log(1404.6, -171.6, 1408, -171, 0.24); east.avoid.push({ x: 1406.3, z: -171.3, r: 1.8 });

  // Sandstone-coloured rocks against the corners of the house.
  for (const [x, w, a, b, h] of [[-33, 10.3, 1.8, 2.5, 3.1], [-34.6, 11.6, 1.2, 1.4, 1.7], [-32.5, 13.3, 1.5, 1.2, 1.1], [33.9, 10.3, 1.8, 2.5, 3], [35.5, 11.4, 1.2, 1.5, 1.6], [33.4, 13.3, 1.5, 1.2, 1.2], [-31.2, -8.9, 1.5, 0.9, 2.4], [31.4, -8.9, 1.5, 0.9, 2.5]]) k.rock(...hall(x, w), a, b, h, { color: 0xb89f78 });

  k.board(hall(-24, -38.2)[0], hall(-24, -38.2)[1], 0, -1, 'lion').board(hall(16, -38.2)[0], hall(16, -38.2)[1], 0, -1, 'lion').board(1337.2, -166.6, -1, -0.1, 'lion').board(1428.9, -169, 1, 0, 'lion');
  fingers(k, 1345.5, -190.5, [['giraffes', 1342.6, -219.2], ['macaques', 1334.5, -229.8], ['carousel', 1419.9, -202], ['flamingos', 1330, -175], ['farm', 1330, -175], ['seals', 1325.5, -189.4]]);
  const see = (a: number, b: number, n = -7.3): P2[] => [hall(a, n), hall(b, n)], wl: P2[][] = [wn, ws, [[1342.6, -171.7], [1349.7, -180.2]], LOOP.slice(0, 9).map(([a, b]) => hall(a, b)), see(-31, -12.2)], el: P2[][] = [en, es, [[1409.5, -183.5], [1419.3, -179]], LOOP.slice(9, 18).map(([a, b]) => hall(a, b)), see(12.2, 31)];
  z.meet(west, {}, wl, [1336.6, -168, -Math.PI / 2]); z.meet(east, {}, el, [1429.6, -171, Math.PI / 2]);
  const [mw, me] = z.meetings;
  mw.grounds = new Float32Array(MOATS.lionW.flat()); me.grounds = new Float32Array(MOATS.lionE.flat());
  z.extra(mw, 'lion', 0, w1, 0.3, {}); z.extra(mw, 'lion', 1, w2, 2.6, {}, 0.92); z.extra(me, 'lion', 0, e1, 2.9, {}, 0.97); z.extra(me, 'lion', 1, e2, 0.5, {}, 0.94);
}
