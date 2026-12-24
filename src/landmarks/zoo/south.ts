import { M } from '../../game/art';
import { fingers } from './gates';
import { ASHORE, HOUSES, LET_OUT, PENS, WATER } from './pens';
import type { P2 } from './life';
import { CRAG } from './kit';
import type { Zone } from './zones';

const part = (r: P2[], a: number, b: number) => r.slice(a, b + 1);

/** Wolves, bears, otters and beavers in the children's zoo. */
export function children(z: Zone) {
  const k = z.kit;
  const wf = PENS.wolf.fence[0] as P2[], wolf = z.yard('wolf');
  k.fence(wf, { style: 'mesh', h: 2.8 });
  k.patch(1212, -156, 5, 3.4, 0x94805f); k.patch(1229, -176, 6, 3, 0x94805f);
  wolf.avoid.push(k.rock(1208.5, -158.6, 2.2, 1.7, 1.5), k.rock(1210.8, -160.6, 1.4, 1.2, 0.9), k.rock(1233, -177.4, 1.6, 1.3, 1), k.snag(1211, -135, 4.4));
  wolf.avoid.push(k.hut(1206.6, -168.4, 0.35, 2.4, 2, 1.25, 0x6f6152, 0x5a5a4c));
  k.log(1213, -150.6, 1216.4, -149, 0.26); wolf.avoid.push({ x: 1214.7, z: -149.8, r: 1.9 });
  for (const [x, w] of [[1205, -160], [1206.4, -148], [1221, -177.6], [1238, -178.4], [1214, -169.6]]) { k.bush(x, w, 0.8, 1); wolf.avoid.push({ x, z: w, r: 0.8 }); }
  k.board(1225, -156.4, 1, 0.1, 'wolf').board(1243.6, -178.4, 0.85, -0.4, 'wolf');
  z.meet(wolf, { wolf: 2 }, [wf], LET_OUT.wolf);

  const bf = PENS.bear.fence[0] as P2[], bear = z.yard('bear');
  k.fence(bf, { style: 'mesh', h: 2.8 });
  // Between the wolves and the bears stands a building, and one jump takes people from the lawn beside it onto its roof.
  k.hold([[1217.6, -122.4], [1216.9, -122.4], [1209.2, -122.8], [1208.5, -122.8]], 6, 9.6).hold([[1216.2, -94.7], [1215.5, -94.7], [1207.8, -95], [1207.1, -95]], 6, 9.6);
  const tub: P2[] = [[1217.6, -67.4], [1220, -68.4], [1222.4, -66.8], [1222.6, -64], [1220.4, -62.4], [1217.8, -63.4]];
  k.pool(tub, k.crest(tub) + 0.05, 1.2, 0x4f8f8c); bear.holes.push(new Float32Array(tub.flat()));
  k.patch(1232, -58, 6, 3.4, 0x8f7a5a); k.patch(1211, -83, 3, 5, 0x8f7a5a);
  bear.avoid.push(k.rock(1213.4, -64.6, 1.8, 1.6, 1.7), k.rock(1226.6, -58.4, 1.6, 1.3, 1), k.rock(1241.5, -55.4, 1.9, 1.5, 1.3), k.snag(1233.6, -54, 5), k.snag(1210.6, -76, 4.2));
  bear.avoid.push(k.hut(1211.4, -89, 0.1, 3, 2.6, 1.7, 0x6f6152, 0x5a5a4c));
  k.log(1243, -58.6, 1247.4, -57.6, 0.3); bear.avoid.push({ x: 1245.2, z: -58.1, r: 2.3 });
  k.board(1233.2, -68.6, 0.72, -0.7, 'bear').board(1244, -61.2, 0, -1, 'bear');
  z.meet(bear, { bear: 2 }, [bf], LET_OUT.bear);

  // Otters: a raised pool behind glass.
  const of = PENS.otter.fence[0] as P2[], otter = z.yard('otter'), run: P2[] = [[1242.7, -147], [1243.8, -150.4], [1246.8, -151.9], [1250.2, -151.4], [1251, -148.4], [1248.4, -146.2], [1245, -145.6]], ol = k.crest(run) + 0.3;
  k.fence(of, { style: 'glass', h: 1.6 });
  k.pool(run, ol, 0.8, 0x4b93a0, [1, 2, 3]); otter.pools.push({ ring: new Float32Array(run.flat()), y: ol });
  k.log(1245.6, -144.2, 1248.6, -146.8, 0.16); otter.avoid.push(k.rock(1251.4, -144.4, 0.9, 0.8, 0.8));
  k.board(1242.2, -151.7, -0.8, -0.5, 'otter');
  z.meet(otter, { otter: 2 }, [of], LET_OUT.otter);

  // Beavers: pond, dam and a lodge of sticks.
  const vf = PENS.beaver.fence[0] as P2[], beaver = z.yard('beaver'), pond: P2[] = [[1238.6, -98.8], [1240, -96], [1244, -94.8], [1248.6, -95], [1249.4, -98.2], [1246.4, -100.8], [1242, -101.4]], bl = k.crest(pond) + 0.2;
  k.fence(vf, { style: 'glass', h: 1.4 });
  k.pool(pond, bl, 0.7, 0x5a8a78, [0, 1, 6]); beaver.pools.push({ ring: new Float32Array(pond.flat()), y: bl });
  const lx = 1246.4, lz = -103.6, ly = k.y(lx, lz);
  k.S.ball(lx - k.x0, ly, lz - k.z0, 1.9, 1.35, 1.7, 9, 0x6e5740, M.BOARDS, 0, 1); k.B.post(lx - k.x0, lz - k.z0, 1.6, ly - 0.3, ly + 1.2); beaver.avoid.push({ x: lx, z: lz, r: 1.8 });
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 1.9 * Math.sqrt((i % 11) / 11), h = 1.35 * Math.sqrt(Math.max(0, 1 - (r / 1.9) ** 2)), x = lx + Math.cos(a) * r, w = lz + Math.sin(a) * r * 0.9, b = a + 1.3; k.S.beam(k.p(x - Math.cos(b) * 0.7, ly + h - 0.04, w - Math.sin(b) * 0.7), k.p(x + Math.cos(b) * 0.7, ly + h + 0.1, w + Math.sin(b) * 0.7), 0.07, i % 3 ? 0x7c6448 : 0xa08a66); }
  k.board(1236, -100.2, -0.8, 0.5, 'beaver');
  z.meet(beaver, { beaver: 2 }, [vf], LET_OUT.beaver);
}

/** Swans on their pond, flamingos on the shore of the lagoon. */
export function water(z: Zone) {
  const k = z.kit, W = z.g.world;
  const sf = PENS.swan.fence[0] as P2[], swan = z.yard('swan', { ring: WATER.swan as P2[] });
  k.fence(sf, { style: 'low' });
  k.decal(WATER.swanlet as P2[], 0x4d9aa3, M.POOL, 0.035);
  k.board(1363, -86.4, 1, 0, 'swan').board(1333, -119.6, 0, -1, 'swan').board(1320.8, -81.4, -1, 0, 'swan');
  const m = z.meet(swan, { swan: 3 }, [sf], ASHORE.swan);
  m.grounds = new Float32Array((PENS.swan.ring as P2[]).flat());

  // Half in the shallows, half on the grass.
  const shore = z.yard('flamingo', { ring: [[1357.4, -55.4], [1360.6, -54.8], [1365.2, -53.8], [1370.6, -55.6], [1374.6, -46], [1370.4, -40.4], [1367.4, -36.6], [1365, -31.6], [1361.4, -31.4], [1359.6, -36.6], [1360.6, -42], [1360, -48], [1357, -51.6]], ground: (x, y) => { const s = W.surface(x, y); return s.water ? s.y - 0.15 : s.y; } });
  for (const l of PENS.flamingo.fence as P2[][]) k.fence(l, { style: 'low' });
  // Beside the fence the lagoon reaches half a metre under the lawn, where one sank through the grass and did not get out again.
  const [n0, s0] = [k.y(1362.3, -60.2), k.y(1362.3, -59.3)]; k.B.floors.quad([1361.3, s0, -59.3], [1362.3, s0, -59.3], [1362.3, n0, -60.2], [1361.3, n0, -60.2], 0.3);
  // The flat roof beside the lagoon can be reached from the hill behind it.
  k.hold([[1361.9, -10.9], [1362.2, -14.9], [1361.9, -17.1], [1362.1, -19.3], [1363.4, -21.2], [1365, -22.6], [1365.1, -23.2], [1366.2, -29.6]], 6.6, 9.4);
  k.patch(1366, -46, 4.4, 6, 0xc7ab7c);
  shore.avoid.push(k.rock(1371.4, -50.4, 0.9, 0.7, 0.5), k.rock(1366.4, -38.2, 1, 0.8, 0.6));
  for (const [x, w] of [[1371.6, -44.4], [1368.4, -54], [1366.4, -34.4]]) { k.bush(x, w, 0.55, 0.9, 0x8fae62); shore.avoid.push({ x, z: w, r: 0.55 }); }
  k.board(1377.4, -47.4, 1, 0.1, 'flamingo').board(1373.8, -40.2, 0.7, 0.72, 'flamingo');
  const f = z.meet(shore, { flamingo: 13 }, PENS.flamingo.fence as P2[][], ASHORE.flamingo);
  f.grounds = new Float32Array((PENS.flamingo.ring as P2[]).flat());
}

/** Gorillas on their hill, chimpanzees with a climbing frame. */
export function apes(z: Zone) {
  const k = z.kit, S = k.S;
  const gf = PENS.gorilla.fence[0] as P2[], hill = z.yard('gorilla'), at = gf.findIndex(([x, w]) => x === 1435.1 && w === -32.4);
  k.fence(part(gf, 0, at), { style: 'glass', h: 2.6 }); k.fence(part(gf, at + 1, gf.length - 1), { style: 'glass', h: 2.6 });
  k.shelter(HOUSES.gorilla as P2[], { h: 3.7, glass: [2] });
  fingers(k, 1420.5, -45, [['apes', 1430.2, -39.4], ['carousel', 1426.4, -63.6], ['flamingos', 1395, -47.4], ['camels', 1413.8, -3.8], ['farm', 1413.8, -3.8]]);
  k.patch(1450, -31, 5, 4, 0x8f7a5a); k.patch(1457, -21, 4, 3, 0x8f7a5a);
  hill.avoid.push(k.rock(1449.6, -36, 2.2, 1.7, 1.3), k.rock(1447, -34.6, 1.2, 1, 0.7), k.rock(1462, -30, 1.7, 1.4, 1.1), k.rock(1444, -20, 1.4, 1.1, 0.8), k.snag(1454.6, -27, 4.8), k.snag(1463.6, -39.4, 4));
  k.log(1442, -30, 1446.6, -28.4, 0.32); hill.avoid.push({ x: 1444.3, z: -29.2, r: 2.4 });
  for (const [x, w, r] of [[1440, -38, 0.9], [1458, -41.6, 1], [1451, -14, 0.8], [1439, -18.4, 0.8], [1466, -27, 0.8]]) { k.bush(x, w, r, 1.1); hill.avoid.push({ x, z: w, r }); }
  k.board(1431.4, -37.4, -1, 0, 'gorilla').board(1441.2, -14.1, -0.3, 0.95, 'gorilla');
  z.meet(hill, { gorilla: 3 }, [gf, [[1435.6, -23], [1435.1, -32.4]]], LET_OUT.gorilla, { spots: [[1441.4, -26.4]] });

  const cf = PENS.chimp.fence[0] as P2[], frame = z.yard('chimp');
  k.fence(part(cf, 0, 8), { style: 'mesh', h: 3.6 }); k.fence(part(cf, 9, cf.length - 1), { style: 'mesh', h: 3.6 });
  k.shelter(HOUSES.chimp as P2[], { h: 2.9, glass: [3] });
  // Poles, decks and ropes.
  const poles: [number, number, number][] = [[1477, 5, 5.2], [1481.4, 7.6, 4.6], [1479, 11.4, 5], [1474.6, 9, 4.2], [1486, 11.6, 4.4]];
  /** Platform on four posts. */
  const deck = (x: number, w: number, y: number, r: number) => {
    S.box(x - k.x0, y, w - k.z0, r * 2, 0.12, r * 1.7, 0xa3835a, M.BOARDS);
    for (const u of [-1, 1]) for (const v of [-1, 1]) { const px = x + u * (r - 0.16), pz = w + v * (r * 0.85 - 0.16), g = k.y(px, pz) - 0.3; S.cyl(px - k.x0, pz - k.z0, g, y - 0.05, 0.1, 0.09, 7, 0x8b6f50, M.BOARDS, false); k.B.post(px - k.x0, pz - k.z0, 0.1, g, y); }
    frame.avoid.push({ x, z: w, r: r * 1.25 });
  };
  const top = poles.map(([x, w, h]) => { const y = k.y(x, w); S.cyl(x - k.x0, w - k.z0, y - 0.3, y + h, 0.16, 0.13, 7, 0x8b6f50, M.BOARDS); k.B.post(x - k.x0, w - k.z0, 0.17, y - 0.3, y + h); frame.avoid.push({ x, z: w, r: 0.3 }); return y + h; });
  const d0 = k.y(1478, 7.4) + 2.3;
  deck(1478.4, 7.2, d0, 1.5); deck(1480.4, 9.6, d0 + 1.15, 1.1);
  for (const [a, b, s] of [[0, 1, 0.5], [1, 2, 0.6], [2, 3, 0.5], [3, 0, 0.6], [1, 4, 0.9]] as const) { const A = poles[a], B = poles[b], y0 = top[a] - 0.25, y1 = top[b] - 0.25; S.tube([0, 0.25, 0.5, 0.75, 1].map((t) => k.p(A[0] + (B[0] - A[0]) * t, y0 + (y1 - y0) * t - s * 4 * t * (1 - t), A[1] + (B[1] - A[1]) * t)), [0.04, 0.04, 0.04, 0.04, 0.04], 4, 0xc2a874, M.FABRIC, false); }
  S.beam(k.p(1485.2, k.y(1485.2, 14.6) - 0.1, 14.6), k.p(1479.7, d0 + 0.06, 8.2), 0.2, 0x8b6f50, M.BOARDS); frame.avoid.push({ x: 1484.6, z: 13.9, r: 1.1 }); // a trunk that leans on the lower deck
  k.patch(1479, 8, 5, 4, 0x9a8160);
  frame.avoid.push(k.rock(1469, 1.4, 1.2, 1, 0.8), k.rock(1488.6, 14.8, 1, 0.8, 0.6));
  k.board(1462.6, 4.8, -1, 0.5, 'chimp').board(1476.4, 16.7, -0.4, 0.9, 'chimp');
  const m = z.meet(frame, { chimp: 3 }, [cf, [[1496.2, 12.3], [1492.9, 19.1]]], LET_OUT.chimp), high = z.yard('chimp', { ground: () => d0 + 0.06 });
  z.extra(m, 'chimp', 3, [1478.8, 7.1], 2.6, { roam: 0, acts: [['sit', 4, 8, 20], ['chew', 4, 8, 20]] }, 1.02, high);
}

/** Zebras, deer, ostriches, kangaroos and camels south of the antelope house. */
export function hoofed(z: Zone) {
  const k = z.kit, all = (id: 'grevy' | 'deer' | 'ostrich' | 'kangaroo' | 'camel') => { for (const l of PENS[id].fence as P2[][]) k.fence(l, { style: 'split', inside: PENS[id].ring as P2[], beside: (['grevy', 'deer', 'ostrich', 'kangaroo', 'camel'] as const).filter((q) => q !== id).map((q) => PENS[q].ring as P2[]) }); return PENS[id].fence as P2[][]; };
  const g = z.yard('grevy'), gl = all('grevy');
  k.patch(1455, 41, 7, 4.4, 0xb0946a); k.patch(1476, 44, 5, 4, 0xb0946a); g.avoid.push(k.rack(1455, 41, 1.3), k.rack(1476, 43.6, 1.3), k.rock(1438, 41, 1.4, 1.1, 0.8));
  k.crag([[1452.3, 53.3], [1459.2, 64.5]], 2.7, PENS.grevy.ring as P2[]); g.avoid.push(k.stumps(1445.6, 30.4), k.rock(1484.2, 47.2, 1.7, 1.2, 1.1, { color: CRAG }), k.rock(1482.6, 45.2, 0.9, 0.8, 0.6, { color: CRAG }));
  k.cobbles([[1459.6, 57.4], [1462.4, 55.6], [1466, 55.9], [1467.6, 58.4]]); k.bush(1463.4, 58.8, 1.1, 1.3, 0x6f9a4c).bush(1465.6, 58, 0.8, 0.95, 0x86ad55); g.avoid.push({ x: 1463.6, z: 58, r: 3 });
  k.board(1451, 20.7, 0, -1, 'grevy').board(1484.6, 35.6, 0.75, -0.66, 'grevy');
  z.meet(g, { grevy: 3 }, gl, LET_OUT.grevy);

  const d = z.yard('deer'), dl = all('deer');
  k.patch(1408, 47, 6, 4.4, 0xa48a62); k.patch(1434, 72, 6, 4, 0xa48a62); d.avoid.push(k.rack(1408, 47, 1.3), k.rock(1420, 60, 1.6, 1.2, 0.9));
  const mire: P2[] = [[1412, 63], [1414.6, 61.6], [1417.4, 62.6], [1418, 65.4], [1415.4, 67.4], [1412.4, 66.4]];
  k.pool(mire, k.crest(mire) + 0.05, 1.3, 0x5a8478); d.holes.push(new Float32Array(mire.flat()));
  d.avoid.push(k.hut(1414.6, 28.4, -1.5, 5, 3.2, 2.5));
  k.crag([[1440.9, 55.9], [1451.3, 73]], 2.7, PENS.deer.ring as P2[]); k.log(1404.4, 58.6, 1408, 60.8, 0.26); d.avoid.push({ x: 1406.2, z: 59.7, r: 2 }, k.rock(1438.4, 60.6, 1.5, 1.1, 1, { color: CRAG }));
  k.board(1396.6, 30.1, -0.58, -0.81, 'deer').board(1400.6, 65.6, -0.8, 0.6, 'deer');
  z.meet(d, { deer: 4 }, [...dl, [[1426, 30.8], [1428.1, 45.5]]], LET_OUT.deer);

  const o = z.yard('ostrich'), ol = all('ostrich');
  k.patch(1428, 90, 6, 4, 0xc2a676); o.avoid.push(k.rack(1440, 88, 1.5));
  o.avoid.push(k.rock(1449.4, 88.4, 1.6, 1.1, 1.2, { color: CRAG }), k.stumps(1419.4, 91.6));
  k.board(1412, 85.4, -1, 0, 'ostrich').board(1424.6, 98.7, 0, 1, 'ostrich');
  z.meet(o, { ostrich: 2 }, [...ol, [[1414.2, 80.6], [1425.2, 79.2]]], LET_OUT.ostrich);

  const r = z.yard('kangaroo'), rl = all('kangaroo');
  k.patch(1443, 118, 5, 6, 0xc08a5a); k.patch(1446, 134, 5, 4, 0xc08a5a); r.avoid.push(k.rock(1439, 134.6, 1.1, 0.9, 0.6), k.snag(1449.4, 110.6, 4.2));
  k.log(1440.6, 105, 1444.4, 106.6, 0.24); r.avoid.push({ x: 1442.5, z: 105.8, r: 2 });
  // Stumps, a forked branch, field stones around a bed of weeds, and a red ball on a chain.
  r.avoid.push(k.stumps(1450.6, 117.8), k.stumps(1440.8, 126.4)); k.cobbles([[1451.6, 100.6], [1449.2, 102.4], [1449, 105.4], [1451.4, 107.4]]); k.bush(1452, 103.6, 1.2, 1.1, 0x86ad55); r.avoid.push({ x: 1451.4, z: 104, r: 2.6 });
  { const [bx, bz] = [1446.6, 111.6], y = k.y(bx, bz); k.S.tube([k.p(1449.4, y + 3.1, 110.6), k.p(bx + 0.4, y + 3.3, bz - 0.2), k.p(bx, y + 3.2, bz)], [0.05, 0.04, 0.03], 5, 0x86705a, M.BOARDS); k.S.beam(k.p(bx, y + 3.2, bz), k.p(bx, y + 1.5, bz), 0.025, 0x4a4f4d); k.S.ball(...k.p(bx, y + 1.34, bz), 0.17, 0.17, 0.17, 9, 0xc8392c, M.GLOSS); }
  k.board(1432.9, 129.4, -1, 0.1, 'kangaroo').board(1432.2, 108.6, -1, 0.1, 'kangaroo');
  z.meet(r, { kangaroo: 5 }, rl, LET_OUT.kangaroo);

  const c = z.yard('camel'), cl = all('camel');
  k.patch(1453, 150, 6, 5, 0xc2a676); k.patch(1486, 131, 7, 5, 0xc2a676); c.avoid.push(k.rack(1453, 149, 1.7), k.rack(1488, 128, 1.7), k.rock(1494, 121, 1.4, 1.1, 0.9));
  c.avoid.push(k.hut(1455.6, 139.4, Math.PI, 5, 3.6, 3.2));
  k.crag([[1471.3, 102.1], [1471.1, 118.9]], 2.7, PENS.camel.ring as P2[]); c.avoid.push(k.rock(1474.6, 121.8, 2, 1.4, 1.5, { color: CRAG }), k.rock(1477, 119.6, 1.2, 0.9, 0.8, { color: CRAG }), k.stumps(1459.6, 132)); k.log(1478.4, 108.2, 1482, 106, 0.28); c.avoid.push({ x: 1480.2, z: 107.1, r: 2 });
  k.board(1434.2, 160, -1, 0.1, 'camel').board(1504.7, 117, 1, 0.1, 'camel').board(1465.3, 148.1, 0.9, 0.3, 'camel');
  fingers(k, 1357.5, 46.5, [['apes', 1379.5, 37.9], ['camels', 1383.6, 45], ['lions', 1331.8, 28.1], ['farm', 1365, 60]]);
  z.meet(c, { camel: 2 }, cl, LET_OUT.camel, { spots: [[1449, 156], [1486, 126]] });
}
