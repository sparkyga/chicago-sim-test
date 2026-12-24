import { M } from '../../game/art';
import { fingers } from './gates';
import type { P2 } from './life';
import { HOUSES, LET_OUT, PENS, WATER } from './pens';
import type { Zone } from './zones';

const F = (r: P2[]) => new Float32Array(r.flat());
/** Part of an outline, by corner numbers. */
const part = (r: P2[], a: number, b: number) => r.slice(a, b + 1);

/** Rhino, giraffes and zebras, polar bear, penguins. */
export function africa(z: Zone) {
  const k = z.kit;

  fingers(k, 1371.5, -322, [['giraffes', 1361.8, -333.8], ['penguins', 1383.3, -343.2], ['polar', 1383.3, -343.2], ['macaques', 1361.4, -290.9], ['lions', 1361.4, -290.9]]);
  // Rhino yard: open lawn with a mud wallow.
  const rl = PENS.rhino.fence as P2[][], rhino = z.yard('rhino');
  k.fence(rl[0], { style: 'split', inside: PENS.rhino.ring as P2[] });
  k.patch(1303, -428, 7, 5, 0x8a6a4a);
  k.patch(1284, -398, 6, 4, 0xa88a63);
  const wallow: P2[] = [[1300.4, -430], [1303, -430.6], [1305.4, -429.4], [1306, -427.4], [1304, -426], [1301.2, -426.2], [1299.8, -427.8]];
  k.pool(wallow, k.crest(wallow) + 0.05, 1.1, 0x7a5f45);
  rhino.avoid.push(k.rock(1287.5, -404.5, 2.1, 1.6, 1.3), k.rock(1285, -402, 1.2, 1.1, 0.7), k.rock(1311, -437, 1.7, 1.3, 0.9), k.snag(1312.5, -421, 4.6));
  k.log(1292, -415, 1296, -412.6, 0.3); rhino.avoid.push({ x: 1294, z: -413.8, r: 2.2 });
  k.board(1322.4, -425, 1, 0.1, 'rhino').board(1273.2, -416.6, -1, 0, 'rhino');
  z.meet(rhino, { rhino: 1 }, rl, LET_OUT.rhino);

  // Giraffes and zebras share the savanna. Ponds keep them off the railings on two sides.
  const gf = PENS.giraffe.fence[0] as P2[], savanna = z.yard('giraffe');
  k.fence(part(gf, 0, 5), { style: 'rail' }); k.fence(part(gf, 5, 12), { style: 'mesh', h: 2.5 }); k.fence(part(gf, 12, 16), { style: 'rail' }); k.fence(part(gf, 16, gf.length - 1), { style: 'mesh', h: 2.5 });
  for (const [w, bare] of [[WATER.giraffeS, [1, 2, 3, 4, 5, 6]], [WATER.giraffeN, [0, 9]]] as [P2[], number[]][]) { k.pool(w, k.crest(w) + 0.03, 1.5, undefined, [], bare); savanna.holes.push(F(w)); }
  k.patch(1346, -386, 6, 4.5); k.patch(1352, -374, 7, 3.4, 0xa88a63, 0.5); k.patch(1333, -382, 4.5, 6);
  savanna.avoid.push(k.rack(1346, -386, 3.7), k.rack(1334, -380, 3.7), k.rock(1361.5, -379, 1.8, 1.4, 1.2), k.rock(1359.5, -376.5, 1.1, 0.9, 0.6), k.rock(1351, -398.5, 1.3, 1, 0.7), k.snag(1357.5, -390, 5.2), k.snag(1329, -386, 4.4));
  savanna.avoid.push(k.mound(1336.4, -389.4, 2.5), k.mound(1362.6, -369.6, 1.9), k.mound(1349.6, -391.8, 1.6));
  k.log(1341, -374.6, 1344.4, -372.4, 0.24); savanna.avoid.push({ x: 1342.7, z: -373.5, r: 1.9 });
  k.board(1350.4, -408.9, 0, -1, 'giraffe').board(1348.6, -408.4, 0, -1, 'zebra').board(1354.9, -358.1, 0.1, 1, 'giraffe').board(1357, -358.5, 0.1, 1, 'zebra');
  // Somewhere to sit down between the giraffes and the rhino.
  k.decal(WATER.brook as P2[], 0x4d9aa3, M.POOL, 0.035);
  k.shelter(HOUSES.shade as P2[], { h: 3.1 }); k.table(1388.4, -397.2, 0.7).table(1391.4, -394.4, -0.75);
  z.meet(savanna, { giraffe: 2, zebra: 2 }, [gf], LET_OUT.giraffe);

  // Polar bear: a deep pool against a window, rocks above it.
  const L = 6.92, shore: P2[] = [[1345.15, -443], [1348.3, -443.1], [1351.2, -443.9], [1353.4, -445.8], [1354.1, -447.4], [1354, -449.7], [1360.3, -453.4], [1361.9, -451.4], [1365.8, -450.95], [1365.8, -447], [1364.6, -445], [1364.6, -437], [1361.5, -433.6], [1357.5, -433], [1357, -431.7], [1352.6, -434.8], [1349.6, -435.6], [1345.15, -435.3]], ice = z.yard('polar');
  k.flat(shore, L, 0x3f93a5, M.POOL).flat(shore, L - 0.04, 0xa6dbe0, M.POOL, false);
  k.S.quad(k.p(1345.15, L - 0.05, -443), k.p(1345.15, L - 0.05, -435.3), k.p(1345.15, L, -435.3), k.p(1345.15, L, -443), 0x3f93a5, M.POOL); // the edge between the two, at the window
  for (const [x, w] of [[1345.5, 0], [1347.6, 0], [1350.2, 0]]) k.deep.quad(k.p(x, 4.2, -435 + w), k.p(x, 4.2, -443.8 - w), k.p(x, L - 0.05, -443.8 - w), k.p(x, L - 0.05, -435 + w), 0xffffff);
  k.cliff([[1345.3, -434.9], [1349.6, -435.1], [1352.6, -434.2], [1356.6, -431.5], [1359.4, -432.9], [1362, -432.3]], 8.4, 1.2);
  k.cliff([[1345.4, -443.6], [1348.2, -443.9], [1351, -444.6], [1353, -446.6], [1353.4, -450.1]], 9.7, 1.2, { foot: 6.6 });
  for (const w of [WATER.iceC, WATER.iceD, WATER.iceE] as P2[][]) k.decal(w, 0x3f93a5, M.POOL, 0.035);
  // Through the glass one looks into the water from the side.
  const side: P2[] = [[1353.6, -449.9], [1360.3, -453.35], [1361.9, -451.35], [1365, -450.95]];
  for (const o of [0, 1.1, 2.4]) side.forEach(([x, w], i) => { if (!i) return; const [a, b] = side[i - 1]; k.deep.quad(k.p(a, 4, b + o), k.p(x, 4, w + o), k.p(x, L - 0.03, w + o), k.p(a, L - 0.03, b + o), 0xffffff); });
  for (const w of [WATER.iceA, WATER.iceB] as P2[][]) { k.decal(w, 0x3f93a5, M.POOL, 0.035); w.forEach(([x, y], i) => { if (i % 3 === 0) k.stone(x, y, 0.42, 0.16, undefined, 0xbdb8ad); }); }
  k.shelter(HOUSES.polar as P2[], { top: 8.85, glass: [2], boards: [3] }); // room to stand even on the bank at its north side: a head that touches a roof is pushed out sideways, through the wall
  ice.pools.push({ ring: F(shore), y: L });
  ice.avoid.push(k.rock(1367.5, -437, 2, 1.6, 0.9, { color: 0xbdb8ad }), k.rock(1370.5, -441, 1.5, 1.2, 1.1, { color: 0xb1aca1 }), k.rock(1366, -447.5, 1.4, 1.1, 0.8, { color: 0xbdb8ad }), k.rock(1356.5, -439, 1.5, 1.2, 0.7, { color: 0xaaa599 }), { x: 1352, z: -434.4, r: 1.2 }, { x: 1348, z: -435, r: 1.1 }, { x: 1348.2, z: -443.8, r: 1.1 }, { x: 1352.6, z: -446, r: 1.1 });
  const pf: P2[] = [[1374.2, -429.7], [1373.3, -433.9], [1374, -437], [1374.8, -437.6], [1375.8, -439.7], [1366.1, -450.9], [1361.9, -451.4], [1360.3, -453.4], [1354, -449.7]];
  k.fence(pf, { style: 'glass', h: 2.2 }).hold([[1353.4, -450.1], [1354, -449.7], [1358.2, -452.2]], 8, 12).hold([[1335.8, -443.3], [1344.9, -443.3], [1345.4, -443.6]], 7.5, 12.5); // the hill in the north is almost as high as the ends of the rocks and the roof of the shelter
  k.board(1356.8, -452.4, -0.5, -0.86, 'polar').board(1343.7, -433.7, 0, 1, 'polar').board(1373, -444.5, 0.76, -0.65, 'polar');
  z.meet(ice, { polar: 1 }, [pf, [[1345, -434.7], [1345, -443]]], LET_OUT.polar, { spots: [[1364, -441.5]] });

  // Penguins: rocks around a pool, seen from the cove.
  const cove = z.yard('penguin'), basin = WATER.penguin as P2[], pl = PENS.penguin.fence[0] as P2[];
  k.pool(basin, k.crest(basin) + 0.05, 0.9, 0x4aa3b5, [1], [0, 8, 9, 10]); cove.holes.push(F(basin));
  k.shelter(HOUSES.penguin as P2[], { h: 2.7, glass: [4], boards: [5, 6, 7] });
  k.fence(part(pl, 0, 7), { style: 'glass', h: 1.5 }); k.fence([[1380.1, -350], ...part(pl, 9, pl.length - 1)], { style: 'glass', h: 1.5 });
  cove.avoid.push(k.rock(1378.2, -359.6, 1.2, 0.9, 0.9), k.rock(1380.6, -353.4, 0.9, 0.7, 0.6), k.rock(1373.6, -365, 0.8, 0.6, 0.6));
  k.board(1384.6, -354.4, 1, -0.2, 'penguin').board(1376.8, -352.1, -0.7, 0.7, 'penguin');
  z.meet(cove, { penguin: 6 }, [pl], LET_OUT.penguin);
}

/** Snow monkeys with a hot spring, and painted dogs. */
export function forest(z: Zone) {
  const k = z.kit, y = z.yard('macaque');
  k.fence(PENS.macaque.fence[0] as P2[], { style: 'mesh', h: 3.2 }); k.fence(PENS.macaque.fence[2] as P2[], { style: 'mesh', h: 3.2 });
  k.hold([[1291.5, -223.5], [1294.2, -226.6], [1293.7, -227]], 7, 11.6); // over the low eaves between the two fences
  // Beside them the hill reaches up to the eaves. From there one could walk from roof to roof all around the yard and jump in.
  k.hold([[1297.6, -224.2], [1294.2, -227.4]], 7, 12).hold([[1296.7, -230.6], [1298.7, -229.1], [1300.7, -227.5]], 9, 12);
  // In the west the yard ends at a building, and from the mound north of it one can leap onto its roof.
  k.hold([[1285.5, -242.2], [1284.9, -262.9], [1288.5, -263], [1288.2, -272.5], [1288.2, -273.6]], 8, 11);
  k.fence([[1293.7, -227], [1296.7, -230.6], [1300.7, -227.5]], { style: 'mesh', h: 3.2 }); k.fence([[1311.9, -239.6], [1305.8, -246.2]], { style: 'glass', h: 2.6 }); k.fence([[1305.4, -263.3], [1303.4, -264.4]], { style: 'mesh', h: 3.2 });
  k.shelter(HOUSES.macaqueE as P2[], { h: 3, glass: [0] }); k.shelter(HOUSES.macaqueS as P2[], { h: 3, glass: [3] });
  const spring: P2[] = [[1297.6, -255.8], [1299.8, -256.6], [1302, -255.4], [1302.4, -253.2], [1301, -251.4], [1298.6, -251.2], [1297, -253]], at = k.crest(spring) + 0.06;
  k.pool(spring, at, 0.95, 0x5fa3a0); y.holes.push(F(spring));
  k.patch(1299, -247, 5, 4.4, 0x9a8160); k.patch(1296, -236, 4.6, 3.6, 0x9a8160);
  for (const [x, w, a, b, h] of [[1292.6, -260, 1.6, 1.3, 1.1], [1291.8, -256, 1.8, 1.5, 1.7], [1292.2, -251.4, 1.5, 1.4, 1.3], [1292.8, -246.6, 1.7, 1.3, 1.6], [1294.6, -262.6, 1.1, 1, 0.7]]) y.avoid.push(k.rock(x, w, a, b, h));
  y.avoid.push(k.snag(1297.5, -239, 4.8), k.snag(1300, -260.6, 4));
  k.log(1299.4, -243.2, 1303, -241.8, 0.2); y.avoid.push({ x: 1301.2, z: -242.5, r: 1.7 });
  k.board(1309.4, -243.4, 0.73, -0.68, 'macaque').board(1306.7, -248.2, 1, 0, 'macaque');
  z.meet(y, { macaque: 5 }, [[[1311.9, -239.6], [1305.8, -246.2], [1305.4, -263.3], [1303.4, -264.4]], [[1296.7, -230.6], [1300.7, -227.5], [1311.9, -239.6]]], LET_OUT.macaque, { spots: [[1303.4, -249.6], [1296, -254.4]] });
  // Steam over the spring when it is cold.
  let puff = 0;
  z.each.push((dt, d) => { if (d > 45 || (puff -= dt) > 0) return; puff = z.cold ? 0.35 : 1.6; z.g.fx.add(1299.8 + (Math.random() - 0.5) * 3, at + 0.1, -253.8 + (Math.random() - 0.5) * 3, 0.1, 0.35, 0.05, 3.2, 0.5, 0xf4f6f6, z.cold ? 0.2 : 0.08, 0.35, -0.04); });

  const df = PENS.dog.fence[0] as P2[], dogs = z.yard('dog');
  k.fence(part(df, 0, 4), { style: 'mesh', h: 2.6 }); k.fence(part(df, 5, 13), { style: 'glass', h: 2 }); k.fence(part(df, 13, df.length - 1), { style: 'mesh', h: 2.6 });
  k.shelter(HOUSES.dog as P2[], { h: 2.9, glass: [2] });
  k.patch(1333, -272, 6, 4, 0xb08f62); k.patch(1336, -281, 4.4, 3.2, 0xb08f62);
  for (const [x, w, h] of [[1339, -274.6, 1.5], [1328.4, -283.6, 1.2]]) { const g = k.y(x, w); k.S.tube([k.p(x, g - 0.2, w), k.p(x + 0.1, g + h * 0.5, w), k.p(x + 0.06, g + h, w)], [0.55, 0.38, 0.06], 7, 0x9c6b42, M.ROCK); k.B.post(x - k.x0, w - k.z0, 0.5, g - 0.3, g + h); dogs.avoid.push({ x, z: w, r: 0.6 }); }
  dogs.avoid.push(k.rock(1330, -270, 1.3, 1, 0.8), k.snag(1337.4, -267, 3.6));
  k.log(1331, -278.4, 1334.2, -277, 0.22); dogs.avoid.push({ x: 1332.6, z: -277.7, r: 1.7 });
  k.board(1333.4, -260.3, 0, 1, 'dog').board(1320.7, -277.7, -0.9, -0.4, 'dog');
  z.meet(dogs, { dog: 3 }, [df], LET_OUT.dog);
}
