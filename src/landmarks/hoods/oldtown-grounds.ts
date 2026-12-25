import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { box, clear, group, write, type Kit } from '../exteriors/kit';
import { lay, repave } from '../ground';
import { CHIPS, combo, dome, rim, springs, swing } from './parks-kit';
import * as P from './parts';

/** Yards of the schools and the parks of Old Town. */
type XZ = [number, number];
const N = Math.PI / 2, S = -N, W = Math.PI;

export function grounds(g: Game) {
  // LaSalle Language Academy: the flat roof over the way in at Orleans Street, iron fence along the front, as in the photos of the survey of 2018.
  group(g, 'lasalleschool', 1022, 690, 220, (k) => {
    k.cast = 60; const p = k.wall(1024.2, 721.6, 1022.8, 660.4);
    P.canopy(p, { z: -23, w: 9, d: 4.2, y: 3.2, color: 0xb7b0a0 }); for (const z of [-27, -19]) p.column(3.9, z, p.under(3.9, z), 3.2, 0.1, 0x55524c); P.nameStone(p, 'LA SALLE LANGUAGE ACADEMY', { y: 3.86, z: -9, h: 0.42 });
    P.flagpole(k.at(1028, 671)); P.schoolSign(k.at(1028.2, 692), { name: 'LA SALLE', lines: ['LANGUAGE ACADEMY', 'BIENVENUE  WELCOME'], wall: 0xb9a88d });
    P.ironFence(k, [[1029.4, 656], [1031.3, 740]], { gates: [[1029.8, 681], [1030.6, 712]], gap: 3 }); P.bikeRack(k.at(1026.6, 703));
    P.playground(k.at(968, 731, 0.3), { size: 1, seed: 2, ground: false });
  });
  // Franklin Fine Arts Center.
  group(g, 'franklinschool', 1165, 1500, 220, (k) => {
    k.cast = 60; P.flagpole(k.at(1140, 1492)); P.schoolSign(k.at(1184, 1491.4, N), { name: 'FRANKLIN', lines: ['FINE ARTS CENTER', 'SPRING CONCERT 6 PM'], trim: P.CREAM });
    P.playground(k.at(1141.8, 1568.6), { size: 1, seed: 4, ground: false }); P.playground(k.at(1166, 1567.6), { size: 1, seed: 1, ground: false, w: 11, d: 8 });
  });
  group(g, 'franklinfield', 1245, 1552, 220, (k) => { k.cast = 0; P.backstop(k.at(1260.6, 1570.2, N * 1.5)); P.bleachers(k.at(1267, 1556, W), { w: 6 }); });
  // Manierre and Newberry schools.
  group(g, 'manierre', 835, 1335, 220, (k) => { k.cast = 60; P.flagpole(k.at(838.6, 1348)); P.schoolSign(k.at(838.6, 1334), { name: 'MANIERRE', lines: ['ELEMENTARY SCHOOL', 'READ EVERY DAY'] }); P.playground(k.at(777.2, 1363.8), { size: 1, seed: 3, ground: false }); });
  group(g, 'newberry', 285, 640, 220, (k) => { k.cast = 60; P.flagpole(k.at(293, 665)); P.schoolSign(k.at(282, 666.5, S), { name: 'NEWBERRY', lines: ['MATH & SCIENCE ACADEMY', 'SCIENCE FAIR FRIDAY'], wall: 0xb09a7c }); P.playground(k.at(272, 616), { size: 1, seed: 6, ground: false }); });
  // Bauler Park.
  group(g, 'bauler', 690, 416, 200, (k) => { k.cast = 60; P.parkSign(k.at(683.8, 402.6, N), { name: 'BAULER PARK' }); for (const [x, z, a] of [[688.6, 428.4, N], [668, 428.6, N], [706, 431.6, N], [678.6, 413, W]]) P.bench(k.at(x, z, a)); });
  chess(g); park598(g);
}

/** Hudson Chess Park: concrete tables with a board let into the top, two stools each. */
function chess(g: Game) {
  const at: XZ[] = [[859.2, 568.6], [859.4, 573.2], [859.6, 577.8], [856.4, 575.4]]; for (const [x, z] of at) clear(g, x, z, 2.2);
  group(g, 'hudsonchess', 858, 572, 170, (k) => {
    k.cast = 0; P.parkSign(k.at(845.6, 591.2, S), { name: 'HUDSON CHESS PARK' });
    at.forEach(([x, z], i) => { const p = k.at(x, z, 0.4 + i * 0.7), D = p.draw, c = 0xc9c3b6; D.cyl(0, 0, -0.1, 0.72, 0.16, 0.13, 8, c, M.CONCRETE); D.box(0, 0.75, 0, 0.84, 0.08, 0.84, c, M.CONCRETE); p.post(0, 0, 0.45, -0.1, 0.78);
      for (let u = 0; u < 8; u++) for (let v = u % 2; v < 8; v += 2) { const a = -0.28 + u * 0.07, b = -0.28 + v * 0.07; D.quad([a, 0.795, b + 0.07], [a + 0.07, 0.795, b + 0.07], [a + 0.07, 0.795, b], [a, 0.795, b], 0x2f3331); }
      for (const s of [1, -1]) { D.cyl(s * 0.82, 0, -0.1, 0.44, 0.15, 0.19, 8, c, M.CONCRETE); p.post(s * 0.82, 0, 0.18, -0.1, 0.44); } });
    for (const [x, z, a] of [[867.8, 578, W], [850.6, 572, 0]]) P.bench(k.at(x, z, a));
  });
}

/** Park No. 598 on Larrabee Street, opened in August 2026. The Park District lists what there is: a lawn in the middle with a path of a fifth of a mile around it, a plaza with a
 *  roof for shade, two playgrounds on wood chips, bars for exercise, two dog areas with mounds, picnic tables, seat walls, an aspen grove. The county's aerial photo of spring 2025
 *  shows the building site: the curbs of both playgrounds in the west, the oval of the plaza at the corner of Larrabee, the dog area in the north, the lawn aslant between them.
 *  Where the bars, tables and aspens stand is a guess. */
const MID: XZ = [463.5, 1132.5], RX = 58, RZ = 31, CO = 0.82, SI = 0.572;
const SMALL: XZ[] = [[411.1, 1136.6], [417.8, 1136], [424, 1147], [419.1, 1151.2], [411.5, 1152.3]], LARGE: XZ[] = [[426.7, 1148.6], [458, 1172.6], [454.4, 1175.9], [446.3, 1178.2], [435.8, 1177.4], [426.3, 1171.7], [420.6, 1163.2], [420.2, 1154.6]], PLAZA: XZ = [528, 1181];
function park598(g: Game) {
  const E = (a: number, d: number): XZ => { const u = Math.cos(a) * (RX + d), v = Math.sin(a) * (RZ + d); return [MID[0] + u * CO - v * SI, MID[1] + u * SI + v * CO]; }, path = { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED }, strip = (a: XZ, b: XZ, w = 1.3) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (-(b[1] - a[1]) / l) * w, z = ((b[0] - a[0]) / l) * w; repave(g, [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]], path); };
  for (let q = 0; q < 8; q++) { const A = Array.from({ length: 7 }, (_, i) => ((q + i / 6) * Math.PI) / 4); repave(g, [...A.map((a) => E(a, -1.4)), ...A.reverse().map((a) => E(a, 1.4))], path); }
  repave(g, Array.from({ length: 20 }, (_, i): XZ => [PLAZA[0] + Math.cos((i * Math.PI) / 10) * 10.5, PLAZA[1] + Math.sin((i * Math.PI) / 10) * 8.6]), path);
  strip([536, 1181], [546, 1181], 2.2); strip([528, 1188], [538, 1199]); strip(E(0.1, 0), [521, 1176], 1.8); strip(E(1.05, 0), [478, 1212], 1.8); strip(E(Math.PI, 0), [393.4, 1090]); strip([506, 1110], E(-0.75, 0)); strip([425.6, 1147], [419.4, 1153], 1.2); strip(E(2.35, 0), [425, 1147.6], 1.2); strip([420, 1164], [417.6, 1180], 1.1);
  for (const R of [SMALL, LARGE]) lay(g, R, CHIPS, C.DIRT);
  group(g, 'park598', 500, 1150, 260, (k) => {
    k.cast = 80; P.parkSign(k.at(543, 1174.4, 0), { name: 'PARK NO. 598' });
    const p = k.at(...PLAZA), D = p.draw, STEEL = 0x55595b; // the roof for shade: slats on four posts, one side higher than the other
    for (const [x, z] of [[-4.2, -3], [4.2, -3], [4.2, 3], [-4.2, 3]]) p.column(x, z, p.under(x, z), 3 + (z > 0 ? 0.7 : 0), 0.1, STEEL, M.GLOSS, 8);
    for (const z of [-3, 3]) D.box(0, 3.1 + (z > 0 ? 0.7 : 0), z, 10, 0.22, 0.18, STEEL, 0); for (let i = 0; i < 17; i++) D.beam([-4.8 + i * 0.6, 3.2, -3.8], [-4.8 + i * 0.6, 4.02, 3.8], 0.16, 0xa9794f);
    for (const a of [0.7, 2.4, 3.9, 5.5]) { const q = k.at(PLAZA[0] + Math.cos(a) * 9.4, PLAZA[1] + Math.sin(a) * 7.4, -a), y = q.under(0, 0); q.box(0, y + 0.2, 0, 0.5, 0.5, 4.2, 0xbdb6a8, M.CONCRETE, 'b'); } // seat walls
    for (const [x, z] of [[525.6, 1180], [530.4, 1182]]) table(k, x, z);
  });
  g.world.clearing(LARGE, { trees: false, furniture: false, cars: false, plants: true }); g.world.clearing(SMALL, { trees: false, furniture: false, cars: false, plants: true }); clear(g, 418, 1187, 8, { plants: true });
  group(g, 'park598play', 432, 1162, 240, (k) => {
    k.cast = 80; for (const R of [SMALL, LARGE]) rim(k, R, { w: 0.36, up: 0.14, color: 0xdcd8cd });
    combo(k, 439, 1165.4, -0.64, { post: 0x3b4447, roof: [0x2f7d7a, 0x2f7d7a], slide: 0xd98b2b, decks: 3, h: 1.8, panel: 0x59636a, net: true }); swing(k, 427.6, 1160.6, 1.05, 4, 0x3b4447, 1); dome(k.at(448.6, 1172.6), 0, 0, 1.7, 0xd98b2b, true);
    combo(k, 417.4, 1146.2, 1.2, { post: 0x3b4447, roof: 0xd98b2b, hex: true, slide: 0x2f7d7a, decks: 1, h: 1.1, panel: 0x59636a }); springs(k, [[415, 1139.4, 0.5, 0x2f7d7a], [418.4, 1139.8, 2.1, 0xd98b2b]]);
    for (const [x, z, a] of [[433, 1179, N], [441.6, 1180.2, N], [409.4, 1143, 0], [409.6, 1148, 0]]) P.bench(k.at(x, z, a));
    const p = k.at(418, 1187, 0.2), D = p.draw, G = 0x3f7a94, y = p.under(0, 0); D.box(0, y + 0.03, 0, 15, 0.1, 10, 0x4b5a5e, 0, 'b'); // bars and benches for exercise on dark rubber
    for (const [x, z, h] of [[-5, -2.5, 2.4], [-5, 0, 2.1], [-5, 2.5, 1.4]] as const) { for (const s of [1, -1]) { D.cyl(x + s * 1, z, y, y + h, 0.05, 0.05, 6, G, M.GLOSS); p.post(x + s, z, 0.07, y, y + h); } D.beam([x - 1, y + h, z], [x + 1, y + h, z], 0.05, 0xd9d9d4); }
    for (const z of [-2.4, 2.4]) { for (const s of [1, -1]) { D.beam([1 + s * 0.3, y + 0.95, z - 1.1], [1 + s * 0.3, y + 0.95, z + 1.1], 0.05, G); for (const e of [1, -1]) D.beam([1 + s * 0.3, y, z + e], [1 + s * 0.3, y + 0.95, z + e], 0.05, G); } p.fence(0.7, z, 1.3, z, y, y + 0.95); }
    for (const z of [-2.5, 0, 2.5]) { D.box(5, y + 0.42, z, 1.5, 0.08, 0.4, G, M.GLOSS); D.box(5, y + 0.2, z, 0.12, 0.4, 0.2, 0x55595b); p.bump(4.25, 5.75, z - 0.2, z + 0.2, y, y + 0.46); }
    p.board(1.1, 0.8, (c, w, h) => { box(c, 0, 0, w, h, '#24513c'); write(c, 'FITNESS', w / 2, h * 0.3, w * 0.8, h * 0.22, '#f3eedc'); write(c, 'STRETCH  PULL  STEP', w / 2, h * 0.65, w * 0.84, h * 0.14, '#cfe0cf'); }, -7, y + 1.3, -4.6, { a: W, both: true, key: 'fit' }); D.beam([-7, y, -4.6], [-7, y + 0.95, -4.6], 0.08, 0x3b3f3a);
  });
  group(g, 'park598dogs', 512, 1097, 220, (k) => {
    k.cast = 0; P.ironFence(k, [[488, 1095.9], [497.5, 1106.1], [511.3, 1111], [525.4, 1107.3], [532.3, 1100.4], [538.5, 1100.4], [538.3, 1093.1], [532.1, 1092.9], [524.5, 1087], [511.5, 1082.5], [497.9, 1087.5]], { h: 1.3, closed: true, gates: [[506, 1109], [535, 1100.4]], gap: 1.8 });
    P.ironFence(k, [[523, 1086.5], [523.5, 1107.6]], { h: 1.3, gates: [[523.2, 1097]], gap: 1.8 }); // small dogs on the right
    for (const [x, z, r, h] of [[504, 1095, 3.2, 0.7], [514, 1100, 2.6, 0.55]]) { const p = k.at(x, z), y = p.under(0, 0), D = p.draw; for (let i = 0; i < 4; i++) { const e = r * Math.cos((i * Math.PI) / 8), f = r * Math.cos(((i + 1) * Math.PI) / 8), a = y + h * Math.sin((i * Math.PI) / 8), b = y + h * Math.sin(((i + 1) * Math.PI) / 8); D.cyl(0, 0, a, b, e, Math.max(f, 0.03), 14, 0x5f9a4b, M.MOWN, i === 3); } p.floors.ramp(x - r, y, z, x, y + h, z, r * 1.2).ramp(x + r, y, z, x, y + h, z, r * 1.2); }
    P.drinkingFountain(k.at(503, 1110.6)); P.parkSign(k.at(502.4, 1113, S), { name: 'DOG FRIENDLY AREA', lines: ['CLOSE THE GATE'], w: 1.9 }); for (const [x, z, a] of [[509, 1085.6, S], [529, 1104, N]]) P.bench(k.at(x, z, a));
  });
  group(g, 'park598west', 440, 1150, 260, (k) => {
    k.cast = 0; const posts: XZ[] = []; for (let i = 0; i < 8; i++) { const [x, z] = E((i + 0.5) * (Math.PI / 4), 2.6), p = k.at(x, z), y = p.under(0, 0), D = p.draw; D.cyl(0, 0, y - 0.1, y + 4.2, 0.07, 0.05, 7, 0x2c3032); D.cyl(0, 0, y + 4.2, y + 4.34, 0.34, 0.3, 10, 0x2c3032); D.cyl(0, 0, y + 4.14, y + 4.2, 0.26, 0.28, 10, 0xffe9bd, M.LAMP); p.post(0, 0, 0.09, y, y + 4); posts.push([x, z]); }
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.12, [x, z] = E(a, 2.8); P.bench(k.at(x, z, Math.atan2(-(MID[1] - z), MID[0] - x))); }
    for (const [x, z] of [[405, 1160], [402, 1168], [498, 1190], [506, 1186]]) table(k, x, z);
  });
  g.world.lamps(Array.from({ length: 8 }, (_, i) => E((i + 0.5) * (Math.PI / 4), 2.6)));
  // Young trees: aspens in the west, the others along the path and the edges, away from the playgrounds and the dogs.
  for (let i = 0; i < 14; i++) g.world.plant(398.6 + (i % 3) * 3.6 + (i % 2), 1104 + Math.floor(i / 3) * 5 + (i % 2) * 1.6, 6 + (i % 3), 1.5);
  for (let i = 0; i < 20; i++) { const a = (i + 0.25) * (Math.PI / 10), [x, z] = E(a, 6.5); if (Math.sin(a) > 0.2 && Math.cos(a) > -0.86 && Math.cos(a) < 0.45 || x > 484 && z < 1116 || Math.hypot(x - 519, z - 1175) < 9) continue; g.world.plant(x, z, 5.5 + (i % 4) * 0.7, 1.9); }
  for (const [x, z, h] of [[462, 1186, 6.2], [470, 1192, 5.6], [488, 1184, 6.6], [492, 1196, 6], [510, 1195, 5.8], [454, 1194, 6.4], [440, 1192, 5.6], [430, 1196, 6], [540, 1168, 6.4], [540, 1156, 5.8], [540, 1142, 6.6], [539, 1128, 6], [532, 1118, 5.6], [404, 1178, 6.2], [403, 1196, 6.6]]) g.world.plant(x, z, h, 1.9);
}
/** Picnic table with two benches. */
function table(k: Kit, x: number, z: number) {
  const p = k.at(x, z, (x * 7) % 3), y = p.under(0, 0), D = p.draw, c = 0x8a6a48; D.box(0, y + 0.76, 0, 0.8, 0.07, 1.9, c, M.PLANKS); for (const s of [1, -1]) { D.box(s * 0.68, y + 0.45, 0, 0.28, 0.06, 1.9, c, M.PLANKS); D.beam([-0.7, y, s * 0.7], [0.3, y + 0.74, s * 0.7], 0.07, 0x55595b); D.beam([0.7, y, s * 0.7], [-0.3, y + 0.74, s * 0.7], 0.07, 0x55595b); } p.bump(-0.8, 0.8, -0.95, 0.95, y, y + 0.78);
}
