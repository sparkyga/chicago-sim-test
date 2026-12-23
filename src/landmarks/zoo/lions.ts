import type { P2 } from './life';
import { hall, LOOP } from './lionhouse';
import { HOUSES } from './pens';
import type { Zone } from './zones';

/** The two yards on both sides of the pavilion: a rocky ridge, warm slabs, logs, and the old moat all around. */
export function lions(z: Zone) {
  const k = z.kit, rim = { style: 'glass', h: 1.2 } as const;
  // Railings along the edge of the moat.
  k.fence([hall(-14.06, -36.4), hall(-22, -37.4), hall(-29, -37.1), [1347.4, -184.2]], rim);
  k.fence([[1338.4, -173.4], [1338.3, -169], [1338.7, -165.4], [1340.2, -161.6], [1343.4, -158.9], [1349.7, -156.9]], rim);
  k.fence([hall(11.98, -36.5), hall(19, -37.3), [1409.6, -188]], rim);
  k.fence([[1422.4, -182.2], [1425.4, -179], [1427.4, -174.8], [1427.9, -170.8], [1426.6, -166.8], [1423, -163.2], [1415, -159]], rim);
  k.shelter(HOUSES.lionW as P2[], { level: 5.3, h: 3, glass: [0, 1, 2] });
  k.shelter(HOUSES.lionE as P2[], { level: 5.18, h: 3, glass: [0, 1, 5] });

  const west = z.yard('lionW', { ring: [[1350.4, -160], [1369, -160.2], [1368.2, -163.6], [1369, -167.6], [1372.4, -170.6], [1372.4, -173.2], [1352, -173], [1350.2, -168]] }), east = z.yard('lionE', { ring: [[1394.2, -160.8], [1412.8, -160.9], [1415.8, -164], [1415.2, -169.6], [1411.8, -172.6], [1392.2, -173], [1392.2, -170.6], [1394.6, -166.6], [1394.8, -163]] });
  const gw = new Float32Array([[1341, -159.6], [1348.8, -158], ...LOOP.slice(0, 9).map(([a, b]) => hall(a, b)).reverse(), hall(-20, -36.6), hall(-28, -36.4), [1347.4, -183.9], [1349.7, -180.2], [1342.6, -171.7], [1338.8, -173.4]].flat());
  const ge = new Float32Array([...LOOP.slice(9, 18).map(([a, b]) => hall(a, b)), [1409.6, -187.6], [1409.5, -183.5], [1419.3, -179], [1421.9, -181.9], [1427, -174.6], [1427.4, -170.8], [1426.2, -167], [1416, -160.4]].flat());
  const slab = (y: typeof west, x: number, w: number, rx: number, rz: number, turn: number) => { const r = k.rock(x, w, rx, rz, 0.42, { turn, color: 0xb09f86 }); y.steps.push({ ring: new Float32Array(r.ring.flat()), y: r.y }); return [x, w] as P2; };
  k.patch(1360, -163, 8, 3, 0xbfa070); k.patch(1404, -163.6, 8, 3, 0xbfa070); k.patch(1364, -171, 5, 2.4, 0xbfa070); k.patch(1400, -171.4, 6, 2, 0xbfa070);
  for (const [x, w, a, b, h] of [[1355.4, -167.6, 2.2, 1.5, 1.5], [1358.8, -168.2, 2.4, 1.6, 2.1], [1362, -167.4, 1.9, 1.4, 1.4], [1352.6, -169.2, 1.4, 1.2, 0.9]]) west.avoid.push(k.rock(x, w, a, b, h, { color: 0xa39278 }));
  for (const [x, w, a, b, h] of [[1401.6, -167.8, 2.1, 1.5, 1.4], [1405, -168.4, 2.5, 1.6, 2.1], [1408.6, -167.6, 2, 1.4, 1.5], [1411.4, -166.2, 1.3, 1.1, 0.8]]) east.avoid.push(k.rock(x, w, a, b, h, { color: 0xa39278 }));
  const w1 = slab(west, 1359.6, -163.8, 2.7, 1.9, 0.1), w2 = slab(west, 1366.4, -170.6, 2.5, 1.8, -0.2), e1 = slab(east, 1403.4, -163.8, 2.7, 1.9, -0.1), e2 = slab(east, 1397.2, -170.4, 2.5, 1.8, 0.2);
  k.log(1351.8, -163.6, 1355, -161.9, 0.3); west.avoid.push({ x: 1353.4, z: -162.8, r: 1.9 });
  k.log(1409.8, -163.4, 1413, -162.4, 0.3); east.avoid.push({ x: 1411.4, z: -162.9, r: 1.8 });
  k.log(1357.6, -171.4, 1361, -172.4, 0.24); west.avoid.push({ x: 1359.3, z: -171.9, r: 1.9 });
  k.log(1404.6, -171.6, 1408, -171, 0.24); east.avoid.push({ x: 1406.3, z: -171.3, r: 1.8 });

  k.board(hall(-24, -38.2)[0], hall(-24, -38.2)[1], 0, -1, 'lion').board(hall(16, -38.2)[0], hall(16, -38.2)[1], 0, -1, 'lion').board(1337.2, -166.6, -1, -0.1, 'lion').board(1428.9, -169, 1, 0, 'lion');
  const see = (a: number, b: number, n = -7.3): P2[] => [hall(a, n), hall(b, n)], wl: P2[][] = [[hall(-14.06, -36.4), hall(-22, -37.4), hall(-29, -37.1), [1347.4, -184.2]], [[1338.4, -173.4], [1338.3, -169], [1338.7, -165.4], [1340.2, -161.6], [1343.4, -158.9]], [[1342.6, -171.7], [1349.7, -180.2]], LOOP.slice(0, 9).map(([a, b]) => hall(a, b)), see(-31, -12.2)], el: P2[][] = [[hall(11.98, -36.5), hall(19, -37.3), [1409.6, -188]], [[1425.4, -179], [1427.4, -174.8], [1427.9, -170.8], [1426.6, -166.8], [1423, -163.2]], [[1409.5, -183.5], [1419.3, -179]], LOOP.slice(9, 18).map(([a, b]) => hall(a, b)), see(12.2, 31)];
  z.meet(west, {}, wl, [1336.6, -168, -Math.PI / 2]); z.meet(east, {}, el, [1429.6, -171, Math.PI / 2]);
  const [mw, me] = z.meetings;
  mw.grounds = gw; me.grounds = ge;
  z.extra(mw, 'lion', 0, w1, 0.3, {}); z.extra(mw, 'lion', 1, w2, 2.6, {}, 0.92); z.extra(me, 'lion', 0, e1, 2.9, {}, 0.97); z.extra(me, 'lion', 1, e2, 0.5, {}, 0.94);
}
