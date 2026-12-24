import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { box, clear, group, write, type Kit } from '../exteriors/kit';
import { repave } from '../ground';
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
  group(g, 'bauler', 690, 416, 200, (k) => { k.cast = 60; P.parkSign(k.at(683.8, 402.6, N), { name: 'BAULER PARK' }); P.playground(k.at(700.5, 414.6, 0.1), { size: 1, seed: 5, ground: false }); for (const [x, z, a] of [[688.6, 428.4, N], [668, 428.6, N], [706, 431.6, N], [678.6, 413, W]]) P.bench(k.at(x, z, a)); });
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

/** Park No. 598 on Larrabee Street, opened in 2026. The Park District lists what there is: a lawn in the middle with a path around it, a plaza with a roof for shade, a large
 *  playground, bars for exercise, two dog areas, picnic tables, seat walls, an aspen grove. The map has only its outline and the dog area, so where the rest stands is a guess. */
const MID: XZ = [462, 1150], RX = 50, RZ = 33;
function park598(g: Game) {
  const E = (a: number, d: number): XZ => [MID[0] + Math.cos(a) * (RX + d), MID[1] + Math.sin(a) * (RZ + d)], path = { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED }, strip = (a: XZ, b: XZ, w = 1.3) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (-(b[1] - a[1]) / l) * w, z = ((b[0] - a[0]) / l) * w; repave(g, [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]], path); };
  for (let q = 0; q < 8; q++) { const A = Array.from({ length: 7 }, (_, i) => ((q + i / 6) * Math.PI) / 4); repave(g, [...A.map((a) => E(a, -1.4)), ...A.reverse().map((a) => E(a, 1.4))], path); }
  repave(g, Array.from({ length: 20 }, (_, i): XZ => [524 + Math.cos((i * Math.PI) / 10) * 9.5, 1150 + Math.sin((i * Math.PI) / 10) * 9.5]), path);
  strip([532, 1150], [545, 1150], 2.2); strip([411, 1150], [393.4, 1150]); strip([506, 1118], E(-0.55, 0)); strip(E(1.2, 0), [484, 1190]); strip(E(2, 0), [441, 1192]); strip([520, 1158], [508, 1192.5]); strip([462, 1183], [462, 1213]);
  group(g, 'park598', 500, 1150, 260, (k) => {
    k.cast = 80; P.parkSign(k.at(542.4, 1144.4, 0), { name: 'PARK NO. 598' });
    const p = k.at(524, 1150), D = p.draw, STEEL = 0x55595b; // the roof for shade: slats on four posts, one side higher than the other
    for (const [x, z] of [[-4.2, -3], [4.2, -3], [4.2, 3], [-4.2, 3]]) p.column(x, z, p.under(x, z), 3 + (z > 0 ? 0.7 : 0), 0.1, STEEL, M.GLOSS, 8);
    for (const z of [-3, 3]) D.box(0, 3.1 + (z > 0 ? 0.7 : 0), z, 10, 0.22, 0.18, STEEL, 0); for (let i = 0; i < 17; i++) D.beam([-4.8 + i * 0.6, 3.2, -3.8], [-4.8 + i * 0.6, 4.02, 3.8], 0.16, 0xa9794f);
    for (const a of [0.7, 2.4, 3.9, 5.5]) { const q = k.at(524 + Math.cos(a) * 8.4, 1150 + Math.sin(a) * 8.4, -a), y = q.under(0, 0); q.box(0, y + 0.2, 0, 0.5, 0.5, 4.2, 0xbdb6a8, M.CONCRETE, 'b'); } // seat walls
    for (const [x, z] of [[521.6, 1149], [526.4, 1151]]) table(k, x, z);
  });
  group(g, 'park598play', 498, 1200, 240, (k) => {
    k.cast = 80; P.playground(k.at(498, 1200), { size: 3, seed: 2 }); for (const x of [488, 508]) P.bench(k.at(x, 1189.4, S));
    const p = k.at(441, 1200), D = p.draw, G = 0x3f7a94, y = p.under(0, 0); D.box(0, y + 0.03, 0, 15, 0.1, 10, 0x4b5a5e, 0, 'b'); // bars and benches for exercise on dark rubber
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
    for (const [x, z] of [[404, 1160], [408, 1140], [402, 1132], [480, 1194]]) table(k, x, z);
  });
  g.world.lamps(Array.from({ length: 8 }, (_, i) => E((i + 0.5) * (Math.PI / 4), 2.6)));
  // Young trees: aspens at the west end, others along the path.
  for (let i = 0; i < 12; i++) g.world.plant(398 + (i % 4) * 4.4 + (i % 3), 1094 + Math.floor(i / 4) * 5 + (i % 2) * 1.6, 6 + (i % 3), 1.5);
  for (let i = 0; i < 16; i++) { const [x, z] = E((i + 0.25) * (Math.PI / 8), 7.5); if (x < 508) g.world.plant(x, z, 5.5 + (i % 4) * 0.7, 1.9); }
}
/** Picnic table with two benches. */
function table(k: Kit, x: number, z: number) {
  const p = k.at(x, z, (x * 7) % 3), y = p.under(0, 0), D = p.draw, c = 0x8a6a48; D.box(0, y + 0.76, 0, 0.8, 0.07, 1.9, c, M.PLANKS); for (const s of [1, -1]) { D.box(s * 0.68, y + 0.45, 0, 0.28, 0.06, 1.9, c, M.PLANKS); D.beam([-0.7, y, s * 0.7], [0.3, y + 0.74, s * 0.7], 0.07, 0x55595b); D.beam([0.7, y, s * 0.7], [-0.3, y + 0.74, s * 0.7], 0.07, 0x55595b); } p.bump(-0.8, 0.8, -0.95, 0.95, y, y + 0.78);
}
